import json
from typing import Any, Dict, List, Optional, Set
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from .database import db_manager
from .permissions import ALL_PERMISSION_CODES, DEFAULT_ROLES, ROLE_ALIASES, normalize_role_input
from .security import decode_access_token

bearer_scheme = HTTPBearer(auto_error=False)


def _get_single_role_permissions(role_name: str) -> List[str]:
    if not role_name:
        return []
    key = normalize_role_input(role_name)
    key = ROLE_ALIASES.get(key, key)
    if key == "ADMIN":
        row = db_manager.execute_one("SELECT permissions FROM roles WHERE UPPER(role_key) = 'ADMIN'")
        if row and row.get("permissions"):
            try:
                return json.loads(row["permissions"])
            except Exception:
                pass
        return list(ALL_PERMISSION_CODES)

    row = db_manager.execute_one(
        "SELECT permissions FROM roles WHERE UPPER(role_key) = ? OR UPPER(title) = ?",
        [key, key],
    )
    if row and row.get("permissions"):
        try:
            return json.loads(row["permissions"])
        except Exception:
            pass

    for r in DEFAULT_ROLES:
        if r["role_key"] == key:
            return list(r["permissions"])
    return []


def resolve_role_permissions(
    role_name: str,
    secondary_roles: Optional[str] = None,
    user_status: str = "ACTIVE",
) -> List[str]:
    if str(user_status or "ACTIVE").upper() != "ACTIVE":
        return []
    combined: List[str] = []
    seen: Set[str] = set()
    role_list = [role_name] if role_name else []
    if secondary_roles:
        for sr in str(secondary_roles).split(","):
            if sr.strip():
                role_list.append(sr.strip())
    for rk in role_list:
        for p in _get_single_role_permissions(rk):
            if p not in seen:
                seen.add(p)
                combined.append(p)
    return combined


def is_super_admin_user(
    role_name: str,
    secondary_roles: Optional[str] = None,
    user_status: str = "ACTIVE",
) -> bool:
    if str(user_status or "ACTIVE").upper() != "ACTIVE":
        return False
    primary = ROLE_ALIASES.get(normalize_role_input(role_name), normalize_role_input(role_name))
    if primary in ("ADMIN", "IV_ADMIN"):
        return True
    if secondary_roles:
        for sr in str(secondary_roles).split(","):
            if sr.strip():
                rk = ROLE_ALIASES.get(normalize_role_input(sr), normalize_role_input(sr))
                if rk in ("ADMIN", "IV_ADMIN"):
                    return True
    return False


def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
) -> Dict[str, Any]:
    if not credentials or credentials.scheme.lower() != "bearer" or not credentials.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required. Provide a valid Bearer token.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    payload = decode_access_token(credentials.credentials)
    if not payload or not payload.get("sub"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired access token.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = db_manager.execute_one("SELECT * FROM users WHERE id = ?", [payload["sub"]])
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authenticated user account no longer exists.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user_status = str(user.get("status") or "ACTIVE").upper()
    if user_status != "ACTIVE":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is INACTIVE. Access revoked.",
        )

    emp_id = user.get("employee_id")
    if not emp_id and user.get("email"):
        emp = db_manager.execute_one(
            "SELECT id FROM employees WHERE LOWER(email) = ?",
            [user["email"].strip().lower()],
        )
        if emp:
            emp_id = emp["id"]

    perms = resolve_role_permissions(user["role"], user.get("secondary_roles"), user_status)
    super_admin = is_super_admin_user(user["role"], user.get("secondary_roles"), user_status)

    return {
        "id": user["id"],
        "name": user["name"],
        "email": user["email"],
        "role": user["role"],
        "department": user.get("department"),
        "parent_head": user.get("parent_head"),
        "secondary_roles": user.get("secondary_roles"),
        "status": user_status,
        "employee_id": emp_id,
        "permissions": perms,
        "permissions_set": set(perms),
        "is_super_admin": super_admin,
    }


def require_permissions(*perm_codes: str):
    """FastAPI dependency requiring at least one of the listed permission codes (or ADMIN/IV_ADMIN)."""

    def _guard(current_user: Dict[str, Any] = Depends(get_current_user)) -> Dict[str, Any]:
        if current_user.get("is_super_admin"):
            return current_user
        if not perm_codes:
            return current_user
        perms_set: Set[str] = current_user.get("permissions_set", set())
        if any(code in perms_set for code in perm_codes):
            return current_user
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Permission denied. Required one of: {', '.join(perm_codes)}",
        )

    return _guard


def assert_self_or_permissions(
    current_user: Dict[str, Any],
    target_employee_id: str,
    *perm_codes: str,
) -> None:
    """Prevents IDOR: permits access only if caller owns the target employee_id or holds one of perm_codes."""
    if current_user.get("is_super_admin"):
        return
    if current_user.get("employee_id") and str(current_user["employee_id"]) == str(target_employee_id):
        return
    perms_set: Set[str] = current_user.get("permissions_set", set())
    if any(code in perms_set for code in perm_codes):
        return
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Access denied: you may only access your own employee record unless granted HR/Admin permission.",
    )
