import os
from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Dict, Any
from ....repositories import get_repository
from ....core.config import settings
from ....core.database import db_manager
from ....core.deps import require_permissions
from ....models.common import ApiResponse

router = APIRouter(prefix="/admin", tags=["Administrative Masters & System"])
fac_repo = get_repository("admin_facilities")

@router.get("/facilities", response_model=ApiResponse[List[Dict[str, Any]]])
def get_facilities():
    facilities = fac_repo.get_all(limit=100)
    return ApiResponse(data=facilities)

@router.get("/system-info", response_model=ApiResponse[Dict[str, Any]], dependencies=[Depends(require_permissions("SYSTEM_AUDIT_LOGS_ACCESS", "ROLES_ACCESS"))])
def get_system_info():
    # Database stats and migration status
    file_size_bytes = 0
    if os.path.exists(settings.DUCKDB_PATH):
        file_size_bytes = os.path.getsize(settings.DUCKDB_PATH)

    table_counts = {}
    tables = ["products", "partners", "trade_contracts", "trade_shipments", "containers", "employees", "attendance_logs", "payroll_records", "calendar_events", "workspace_tasks", "admin_facilities"]
    for t in tables:
        cnt = db_manager.execute_one(f"SELECT COUNT(*) as c FROM {t}")
        table_counts[t] = cnt["c"] if cnt else 0

    return ApiResponse(
        message="System runtime diagnostics",
        data={
            "databaseType": settings.DATABASE_TYPE,
            "databaseFile": settings.DUCKDB_PATH,
            "databaseSizeBytes": file_size_bytes,
            "databaseSizeMB": round(file_size_bytes / (1024 * 1024), 2),
            "tableCounts": table_counts,
            "migrationReady": True,
            "supportedTargets": ["PostgreSQL 16", "MySQL 8.4", "SQL Server"]
        }
    )

# ─── IAM User Management ──────────────────────────────────────────────────────
from pydantic import BaseModel
from typing import Optional
import time
from fastapi import HTTPException

class UserCreateRequest(BaseModel):
    name: str
    email: str
    password: str
    role: str = "EMPLOYEE"
    department: Optional[str] = None
    parent_head: Optional[str] = None
    secondary_roles: Optional[str] = None
    employee_id: Optional[str] = None
    status: str = "ACTIVE"

class UserUpdateRequest(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    password: Optional[str] = None
    role: Optional[str] = None
    department: Optional[str] = None
    parent_head: Optional[str] = None
    secondary_roles: Optional[str] = None
    employee_id: Optional[str] = None
    status: Optional[str] = None

class BulkUserImportRequest(BaseModel):
    csv_text: str
    default_password: str = "ivicl@123"

@router.get("/users", dependencies=[Depends(require_permissions("USERS_ACCESS", "EMPLOYEES_ACCESS"))])
def get_admin_users():
    users = db_manager.execute_query(
        """SELECT u.id, u.name, u.email, u.role, u.department, u.parent_head, u.secondary_roles,
                  u.status, u.employee_id, u.created_at,
                  e.employee_code, e.branch, e.designation
           FROM users u
           LEFT JOIN employees e ON u.employee_id = e.id OR LOWER(u.email) = LOWER(e.email)
           ORDER BY u.status ASC, u.name ASC"""
    )
    return ApiResponse(data=users)

@router.post("/users", status_code=201, dependencies=[Depends(require_permissions("USERS_CREATE"))])
def create_admin_user(data: UserCreateRequest):
    from ....core.security import get_password_hash
    clean_email = "".join(data.email.split()).lower()
    existing = db_manager.execute_one("SELECT id FROM users WHERE LOWER(email) = ?", [clean_email])
    if existing:
        raise HTTPException(status_code=400, detail="User with this email already exists")

    new_id = f"USR-{int(time.time() * 1000) % 100000:05d}"
    hashed_pwd = get_password_hash(data.password)

    db_manager.execute_write(
        """INSERT INTO users (id, name, email, role, department, hashed_password, status, employee_id, parent_head, secondary_roles)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        [
            new_id,
            data.name.strip(),
            clean_email,
            data.role,
            data.department,
            hashed_pwd,
            data.status,
            data.employee_id,
            data.parent_head,
            data.secondary_roles,
        ]
    )

    created = db_manager.execute_one(
        "SELECT id, name, email, role, department, parent_head, secondary_roles, status, employee_id, created_at FROM users WHERE id = ?",
        [new_id],
    )
    return ApiResponse(message="IAM user created successfully", data=created)

@router.patch("/users/{id}", dependencies=[Depends(require_permissions("USERS_EDIT"))])
def update_admin_user(id: str, data: UserUpdateRequest):
    from ....core.security import get_password_hash
    existing = db_manager.execute_one("SELECT * FROM users WHERE id = ?", [id])
    if not existing:
        raise HTTPException(status_code=404, detail="User not found")

    updates = data.model_dump(exclude_unset=True)
    if "password" in updates and updates["password"]:
        updates["hashed_password"] = get_password_hash(updates.pop("password"))
    elif "password" in updates:
        updates.pop("password")
    if "email" in updates and updates["email"]:
        updates["email"] = "".join(updates["email"].split()).lower()

    merged = {**existing, **{k: v for k, v in updates.items() if v is not None}}
    db_manager.execute_write(
        """UPDATE users SET name = ?, email = ?, role = ?, department = ?, hashed_password = ?,
                            status = ?, employee_id = ?, parent_head = ?, secondary_roles = ?
           WHERE id = ?""",
        [
            merged.get("name"),
            merged.get("email"),
            merged.get("role"),
            merged.get("department"),
            merged.get("hashed_password"),
            merged.get("status"),
            merged.get("employee_id"),
            merged.get("parent_head"),
            merged.get("secondary_roles"),
            id
        ]
    )

    updated = db_manager.execute_one(
        "SELECT id, name, email, role, department, parent_head, secondary_roles, status, employee_id, created_at FROM users WHERE id = ?",
        [id],
    )
    return ApiResponse(message="IAM user updated", data=updated)

@router.post("/users/bulk-import", dependencies=[Depends(require_permissions("USERS_CREATE"))])
def bulk_import_users(req: BulkUserImportRequest):
    import csv
    import io
    from ....core.security import get_password_hash
    from ....core.permissions import normalize_role_input, DEFAULT_ROLES

    role_dept_map = {r["role_key"]: r["department"] for r in DEFAULT_ROLES}
    db_roles = db_manager.execute_query("SELECT role_key, department FROM roles")
    for r in db_roles:
        role_dept_map[r["role_key"]] = r["department"]

    reader = csv.reader(io.StringIO(req.csv_text.strip()))
    rows = list(reader)
    if not rows:
        raise HTTPException(status_code=400, detail="CSV input is empty")

    # Skip header row if detected
    start_idx = 1 if rows[0] and rows[0][0].strip().lower() == "name" and "email" in ",".join(rows[0]).lower() else 0
    merged = {}
    for row in rows[start_idx:]:
        if len(row) < 2:
            continue
        raw_name = row[0].strip()
        clean_email = "".join(row[1].split()).lower()
        if not clean_email or "@" not in clean_email:
            continue
        raw_parent = row[2].strip() if len(row) > 2 else "CEO"
        raw_role = row[3].strip() if len(row) > 3 else "Employee"
        raw_status = row[4].strip() if len(row) > 4 else "Yes"

        norm_role = normalize_role_input(raw_role)
        status_val = "ACTIVE" if raw_status.lower() in ("yes", "active", "true", "1") else "INACTIVE"
        if clean_email not in merged:
            merged[clean_email] = {
                "name": " ".join(raw_name.split()),
                "email": clean_email,
                "parent_head": raw_parent,
                "role": norm_role,
                "secondary_roles": [],
                "status": status_val,
            }
        else:
            ent = merged[clean_email]
            if raw_name and raw_name not in ent["name"]:
                ent["name"] = f"{ent['name']} / {raw_name}"
            if norm_role != ent["role"] and norm_role not in ent["secondary_roles"]:
                ent["secondary_roles"].append(norm_role)
            if status_val == "ACTIVE":
                ent["status"] = "ACTIVE"

    created_count = 0
    updated_count = 0
    default_hash = get_password_hash(req.default_password or "ivicl@123")
    ts_base = int(time.time() * 100) % 100000
    for idx, (_, u) in enumerate(merged.items(), start=1):
        sec_str = ",".join(u["secondary_roles"]) if u["secondary_roles"] else None
        dept = role_dept_map.get(u["role"], "General Staff (Self-Service)")
        existing = db_manager.execute_one("SELECT id FROM users WHERE LOWER(email) = ?", [u["email"]])
        if existing:
            db_manager.execute_write(
                """UPDATE users SET name = ?, role = ?, department = ?, status = ?, parent_head = ?, secondary_roles = ?
                   WHERE id = ?""",
                [u["name"], u["role"], dept, u["status"], u["parent_head"], sec_str, existing["id"]],
            )
            updated_count += 1
        else:
            new_id = f"USR-CSV-{ts_base:05d}-{idx:02d}"
            db_manager.execute_write(
                """INSERT INTO users (id, name, email, role, department, hashed_password, status, employee_id, parent_head, secondary_roles)
                   VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)""",
                [new_id, u["name"], u["email"], u["role"], dept, default_hash, u["status"], u["parent_head"], sec_str],
            )
            created_count += 1

    return ApiResponse(
        message=f"Imported {created_count} new users and updated {updated_count} existing users.",
        data={"created": created_count, "updated": updated_count, "totalUnique": len(merged)},
    )

@router.delete("/users/{id}", dependencies=[Depends(require_permissions("USERS_DELETE"))])
def delete_admin_user(id: str):
    existing = db_manager.execute_one("SELECT * FROM users WHERE id = ?", [id])
    if not existing:
        raise HTTPException(status_code=404, detail="User not found")
    if existing.get("role") == "ADMIN" and existing.get("email") == "admin@soilexlifescience.com":
        raise HTTPException(status_code=400, detail="Root Executive Admin account cannot be deleted")

    db_manager.execute_write("DELETE FROM users WHERE id = ?", [id])
    return ApiResponse(message="User deleted successfully", data={"id": id})


# ─── RBAC Roles & Permissions Matrix (User Management) ────────────────────────
import json
import re
from ....core.permissions import (
    PERMISSION_MODULES,
    ALL_PERMISSION_CODES,
    ROLE_ALIASES,
    MODULE_NAME_DEPARTMENT_MAP,
)

class RoleCreateRequest(BaseModel):
    title: str
    role_key: Optional[str] = None
    department: str = "Operations & Supply"
    description: Optional[str] = None
    permissions: List[str] = []
    status: str = "ACTIVE"

class RoleUpdateRequest(BaseModel):
    title: Optional[str] = None
    department: Optional[str] = None
    description: Optional[str] = None
    permissions: Optional[List[str]] = None
    status: Optional[str] = None

def _format_role_row(row: Dict[str, Any], user_counts: Dict[str, int] = None) -> Dict[str, Any]:
    perms_raw = row.get("permissions") or "[]"
    if isinstance(perms_raw, str):
        try:
            perms_list = json.loads(perms_raw)
        except Exception:
            perms_list = []
    else:
        perms_list = list(perms_raw)

    rkey = row.get("role_key", "")
    cnt = 0
    if user_counts:
        cnt = user_counts.get(rkey, 0)
        # Count aliased users too (e.g. HR_MANAGER -> HR)
        for alias, target in ROLE_ALIASES.items():
            if target == rkey:
                cnt += user_counts.get(alias, 0)

    return {
        "id": row["id"],
        "role_key": rkey,
        "title": row.get("title", rkey),
        "department": row.get("department", "General"),
        "description": row.get("description") or "",
        "permissions": perms_list,
        "permission_count": len(perms_list),
        "is_system": bool(row.get("is_system", False)),
        "status": row.get("status", "ACTIVE"),
        "user_count": cnt,
        "created_at": str(row.get("created_at") or ""),
        "updated_at": str(row.get("updated_at") or ""),
    }

@router.get("/permissions-catalog", dependencies=[Depends(require_permissions("PERMISSIONS_ACCESS", "ROLES_ACCESS", "ROLES_CREATE", "ROLES_EDIT"))])
def get_permissions_catalog():
    rows = db_manager.execute_query(
        "SELECT * FROM permissions WHERE COALESCE(status, 'ACTIVE') = 'ACTIVE' ORDER BY id ASC"
    )
    if not rows:
        return ApiResponse(
            message="Enterprise RBAC permissions catalog",
            data={
                "modules": PERMISSION_MODULES,
                "allCodes": ALL_PERMISSION_CODES,
                "totalCount": len(ALL_PERMISSION_CODES),
            },
        )

    preferred_order = [
        "USER MANAGEMENT",
        "DASHBOARD",
        "REPORTS",
        "EXPORT PROCESS",
        "IMPORT PROCESS",
        "QC & INSPECTION",
        "DRIVER ENTRY",
        "WAREHOUSE",
        "ACCOUNTS",
        "HR MANAGEMENT",
        "TASK MANAGEMENT",
        "MASTERS",
    ]
    grouped: Dict[str, List[Dict[str, Any]]] = {}
    all_codes: List[str] = []

    for r in rows:
        code = str(r["title"]).strip().upper()
        mod_name = str(r["module_name"]).strip().upper()
        display_label = str(r["display_label"]).strip().upper()
        action = str(r.get("action") or "ACCESS").strip().upper()
        all_codes.append(code)
        grouped.setdefault(mod_name, []).append(
            {
                "id": int(r["id"]),
                "code": code,
                "label": display_label,
                "action": action,
            }
        )

    ordered_keys = [m for m in preferred_order if m in grouped] + sorted(
        [m for m in grouped if m not in preferred_order]
    )
    modules_out = [
        {
            "module": mod_key,
            "department": MODULE_NAME_DEPARTMENT_MAP.get(mod_key, "Enterprise Module"),
            "permissions": grouped[mod_key],
        }
        for mod_key in ordered_keys
    ]

    return ApiResponse(
        message="Enterprise RBAC permissions catalog",
        data={
            "modules": modules_out,
            "allCodes": all_codes,
            "totalCount": len(all_codes),
        },
    )


class PermissionCreateRequest(BaseModel):
    title: str
    module_name: str
    display_label: str
    action: str = "ACCESS"
    status: str = "ACTIVE"


class PermissionUpdateRequest(BaseModel):
    title: Optional[str] = None
    module_name: Optional[str] = None
    display_label: Optional[str] = None
    action: Optional[str] = None
    status: Optional[str] = None


def _normalize_permission_code(raw: str) -> str:
    cleaned = re.sub(r"[^A-Z0-9_]+", "_", str(raw or "").strip().upper())
    return re.sub(r"_+", "_", cleaned).strip("_")


def _build_role_perm_map() -> Dict[str, List[str]]:
    role_rows = db_manager.execute_query("SELECT title, permissions FROM roles")
    mapping: Dict[str, List[str]] = {}
    for rr in role_rows:
        rtitle = str(rr.get("title") or "").strip()
        try:
            perms = json.loads(rr.get("permissions") or "[]")
        except Exception:
            perms = []
        for p in perms:
            code = str(p).strip().upper()
            if code:
                mapping.setdefault(code, []).append(rtitle)
    for k in mapping:
        mapping[k] = sorted(list(set(mapping[k])))
    return mapping


def _format_permission_row(row: Dict[str, Any], role_map: Optional[Dict[str, List[str]]] = None) -> Dict[str, Any]:
    title = str(row.get("title") or "").strip().upper()
    roles_holding = (role_map or {}).get(title, [])
    return {
        "id": int(row["id"]),
        "title": title,
        "module_name": str(row.get("module_name") or "").strip().upper(),
        "display_label": str(row.get("display_label") or "").strip().upper(),
        "action": str(row.get("action") or "ACCESS").strip().upper(),
        "is_system": bool(row.get("is_system", False)),
        "status": str(row.get("status") or "ACTIVE").strip().upper(),
        "roles": roles_holding,
        "role_count": len(roles_holding),
        "created_at": str(row.get("created_at") or ""),
        "updated_at": str(row.get("updated_at") or ""),
    }


@router.get("/permissions", dependencies=[Depends(require_permissions("PERMISSIONS_ACCESS"))])
def get_admin_permissions():
    rows = db_manager.execute_query("SELECT * FROM permissions ORDER BY id DESC")
    role_map = _build_role_perm_map()
    formatted = [_format_permission_row(r, role_map) for r in rows]
    return ApiResponse(data=formatted)


@router.post("/permissions", status_code=201, dependencies=[Depends(require_permissions("PERMISSIONS_CREATE"))])
def create_admin_permission(data: PermissionCreateRequest):
    clean_title = _normalize_permission_code(data.title)
    clean_module = str(data.module_name or "").strip().upper()
    clean_label = str(data.display_label or "").strip().upper()
    clean_action = str(data.action or "ACCESS").strip().upper() or "ACCESS"
    clean_status = str(data.status or "ACTIVE").strip().upper() or "ACTIVE"

    if not clean_title:
        raise HTTPException(status_code=400, detail="Permission title code is required")
    if not clean_module:
        raise HTTPException(status_code=400, detail="Module name is required")
    if not clean_label:
        raise HTTPException(status_code=400, detail="Display label is required")

    dup = db_manager.execute_one("SELECT id FROM permissions WHERE UPPER(title) = ?", [clean_title])
    if dup:
        raise HTTPException(status_code=400, detail=f"Permission '{clean_title}' already exists")

    max_row = db_manager.execute_one("SELECT COALESCE(MAX(id), 1442) as max_id FROM permissions")
    next_id = max(int(max_row["max_id"]) if max_row else 1442, 1442) + 1

    db_manager.execute_write(
        """INSERT INTO permissions (id, title, module_name, display_label, action, is_system, status)
           VALUES (?, ?, ?, ?, ?, FALSE, ?)""",
        [next_id, clean_title, clean_module, clean_label, clean_action, clean_status],
    )

    # Grant newly created permission to ADMIN and IV_ADMIN automatically
    for sys_key in ("ADMIN", "IV_ADMIN"):
        rrow = db_manager.execute_one("SELECT id, permissions FROM roles WHERE role_key = ?", [sys_key])
        if rrow:
            try:
                cur_perms = json.loads(rrow.get("permissions") or "[]")
            except Exception:
                cur_perms = []
            if clean_title not in cur_perms:
                cur_perms.append(clean_title)
                db_manager.execute_write(
                    "UPDATE roles SET permissions = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                    [json.dumps(sorted(list(set(cur_perms)))), rrow["id"]],
                )

    created = db_manager.execute_one("SELECT * FROM permissions WHERE id = ?", [next_id])
    role_map = _build_role_perm_map()
    return ApiResponse(
        message=f"Permission '{clean_title}' created successfully",
        data=_format_permission_row(created, role_map),
    )


@router.patch("/permissions/{perm_id}", dependencies=[Depends(require_permissions("PERMISSIONS_EDIT"))])
def update_admin_permission(perm_id: int, data: PermissionUpdateRequest):
    existing = db_manager.execute_one("SELECT * FROM permissions WHERE id = ?", [perm_id])
    if not existing:
        raise HTTPException(status_code=404, detail="Permission not found")

    updates = data.model_dump(exclude_unset=True)
    old_title = str(existing["title"]).strip().upper()
    new_title = _normalize_permission_code(updates["title"]) if updates.get("title") else old_title
    new_module = str(updates.get("module_name") if updates.get("module_name") is not None else existing["module_name"]).strip().upper()
    new_label = str(updates.get("display_label") if updates.get("display_label") is not None else existing["display_label"]).strip().upper()
    new_action = str(updates.get("action") if updates.get("action") is not None else existing.get("action", "ACCESS")).strip().upper()
    new_status = str(updates.get("status") if updates.get("status") is not None else existing.get("status", "ACTIVE")).strip().upper()

    if not new_title or not new_module or not new_label:
        raise HTTPException(status_code=400, detail="Title, module name, and display label are required")

    if new_title != old_title:
        dup = db_manager.execute_one("SELECT id FROM permissions WHERE UPPER(title) = ? AND id != ?", [new_title, perm_id])
        if dup:
            raise HTTPException(status_code=400, detail=f"Permission '{new_title}' already exists")

    db_manager.execute_write(
        """UPDATE permissions
           SET title = ?, module_name = ?, display_label = ?, action = ?, status = ?, updated_at = CURRENT_TIMESTAMP
           WHERE id = ?""",
        [new_title, new_module, new_label, new_action, new_status, perm_id],
    )

    if new_title != old_title:
        role_rows = db_manager.execute_query("SELECT id, permissions FROM roles")
        for rr in role_rows:
            try:
                cur_perms = json.loads(rr.get("permissions") or "[]")
            except Exception:
                cur_perms = []
            if old_title in cur_perms:
                next_perms = sorted(list({new_title if p == old_title else p for p in cur_perms}))
                db_manager.execute_write(
                    "UPDATE roles SET permissions = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                    [json.dumps(next_perms), rr["id"]],
                )

    updated = db_manager.execute_one("SELECT * FROM permissions WHERE id = ?", [perm_id])
    role_map = _build_role_perm_map()
    return ApiResponse(
        message=f"Permission '{new_title}' updated successfully",
        data=_format_permission_row(updated, role_map),
    )


@router.delete("/permissions/{perm_id}", dependencies=[Depends(require_permissions("PERMISSIONS_DELETE"))])
def delete_admin_permission(perm_id: int):
    existing = db_manager.execute_one("SELECT * FROM permissions WHERE id = ?", [perm_id])
    if not existing:
        raise HTTPException(status_code=404, detail="Permission not found")

    code = str(existing["title"]).strip().upper()
    protected_codes = {"PERMISSIONS_ACCESS", "ROLES_ACCESS", "USERS_ACCESS", "USER_SIGNIN_ACCESS"}
    if code in protected_codes:
        raise HTTPException(status_code=400, detail=f"Core security permission '{code}' cannot be deleted")

    db_manager.execute_write("DELETE FROM permissions WHERE id = ?", [perm_id])

    # Remove deleted code from any roles referencing it
    role_rows = db_manager.execute_query("SELECT id, permissions FROM roles")
    for rr in role_rows:
        try:
            cur_perms = json.loads(rr.get("permissions") or "[]")
        except Exception:
            cur_perms = []
        if code in cur_perms:
            next_perms = [p for p in cur_perms if p != code]
            db_manager.execute_write(
                "UPDATE roles SET permissions = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                [json.dumps(next_perms), rr["id"]],
            )

    return ApiResponse(message=f"Permission '{code}' deleted successfully", data={"id": perm_id, "title": code})

@router.get("/roles", dependencies=[Depends(require_permissions("ROLES_ACCESS", "USERS_ACCESS", "USERS_CREATE", "USERS_EDIT"))])
def get_admin_roles():
    rows = db_manager.execute_query("SELECT * FROM roles ORDER BY id DESC")
    users = db_manager.execute_query("SELECT role, secondary_roles FROM users")
    counts: Dict[str, int] = {}
    for u in users:
        r_primary = str(u.get("role") or "").strip().upper()
        if r_primary:
            counts[r_primary] = counts.get(r_primary, 0) + 1
        sec = str(u.get("secondary_roles") or "")
        for s in sec.split(","):
            s_clean = s.strip().upper()
            if s_clean:
                counts[s_clean] = counts.get(s_clean, 0) + 1
    formatted = [_format_role_row(r, counts) for r in rows]
    return ApiResponse(data=formatted)

@router.post("/roles", status_code=201, dependencies=[Depends(require_permissions("ROLES_CREATE"))])
def create_admin_role(data: RoleCreateRequest):
    clean_title = data.title.strip().upper()
    role_key = (data.role_key or clean_title).strip().upper().replace(" ", "_")
    if not clean_title:
        raise HTTPException(status_code=400, detail="Role title is required")

    dup = db_manager.execute_one("SELECT id FROM roles WHERE UPPER(role_key) = ? OR UPPER(title) = ?", [role_key, clean_title])
    if dup:
        raise HTTPException(status_code=400, detail=f"Role '{clean_title}' already exists")

    max_row = db_manager.execute_one("SELECT COALESCE(MAX(id), 15) as max_id FROM roles")
    next_id = int(max_row["max_id"]) + 1 if max_row else 16

    perms_json = json.dumps(sorted(list(set(data.permissions))))
    db_manager.execute_write(
        """INSERT INTO roles (id, role_key, title, department, description, permissions, is_system, status)
           VALUES (?, ?, ?, ?, ?, ?, FALSE, ?)""",
        [next_id, role_key, clean_title, data.department, data.description or "", perms_json, data.status or "ACTIVE"],
    )
    created = db_manager.execute_one("SELECT * FROM roles WHERE id = ?", [next_id])
    return ApiResponse(message=f"Role '{clean_title}' created successfully", data=_format_role_row(created))

@router.patch("/roles/{role_id}", dependencies=[Depends(require_permissions("ROLES_EDIT"))])
def update_admin_role(role_id: int, data: RoleUpdateRequest):
    existing = db_manager.execute_one("SELECT * FROM roles WHERE id = ?", [role_id])
    if not existing:
        raise HTTPException(status_code=404, detail="Role not found")

    updates = data.model_dump(exclude_unset=True)
    new_title = (updates.get("title") or existing["title"]).strip().upper()
    new_dept = updates.get("department") if updates.get("department") is not None else existing["department"]
    new_desc = updates.get("description") if updates.get("description") is not None else existing.get("description", "")
    new_status = updates.get("status") or existing.get("status", "ACTIVE")

    if "permissions" in updates and updates["permissions"] is not None:
        perms_json = json.dumps(sorted(list(set(updates["permissions"]))))
    else:
        perms_json = existing["permissions"]

    db_manager.execute_write(
        """UPDATE roles
           SET title = ?, department = ?, description = ?, permissions = ?, status = ?, updated_at = CURRENT_TIMESTAMP
           WHERE id = ?""",
        [new_title, new_dept, new_desc, perms_json, new_status, role_id],
    )
    updated = db_manager.execute_one("SELECT * FROM roles WHERE id = ?", [role_id])
    users = db_manager.execute_query("SELECT role, COUNT(*) as cnt FROM users GROUP BY role")
    counts = {u["role"]: u["cnt"] for u in users if u.get("role")}
    return ApiResponse(message=f"Role '{new_title}' updated successfully", data=_format_role_row(updated, counts))

@router.delete("/roles/{role_id}", dependencies=[Depends(require_permissions("ROLES_DELETE"))])
def delete_admin_role(role_id: int):
    existing = db_manager.execute_one("SELECT * FROM roles WHERE id = ?", [role_id])
    if not existing:
        raise HTTPException(status_code=404, detail="Role not found")
    if existing.get("role_key") == "ADMIN":
        raise HTTPException(status_code=400, detail="Root ADMIN role cannot be deleted")

    assigned = db_manager.execute_one("SELECT COUNT(*) as c FROM users WHERE role = ?", [existing["role_key"]])
    if assigned and assigned["c"] > 0:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot delete role '{existing['title']}' while {assigned['c']} user(s) are assigned to it"
        )

    db_manager.execute_write("DELETE FROM roles WHERE id = ?", [role_id])
    return ApiResponse(message="Role deleted successfully", data={"id": role_id})



# ─── Extended Masters: Banks, Ports, QC Parties, Notify Parties, Payees ───────

bank_repo = get_repository("admin_banks")
port_repo = get_repository("admin_ports")
qc_repo = get_repository("admin_qc_parties")
np_repo = get_repository("admin_notify_parties")
payee_repo = get_repository("admin_payees")

@router.get("/banks")
def get_admin_banks():
    banks = bank_repo.get_all(limit=100)
    return ApiResponse(data=banks)

@router.post("/banks", status_code=201, dependencies=[Depends(require_permissions("BANKMASTERS_CREATE", "COMMON_MASTERS_ACCESS"))])
def create_admin_bank(data: Dict[str, Any]):
    new_id = f"BNK-{int(time.time() * 1000) % 100000:05d}"
    data["id"] = new_id
    created = bank_repo.create(data)
    return ApiResponse(message="Bank created successfully", data=created)

@router.delete("/banks/{id}", dependencies=[Depends(require_permissions("BANKMASTERS_DELETE", "COMMON_MASTERS_ACCESS"))])
def delete_admin_bank(id: str):
    bank_repo.delete(id)
    return ApiResponse(message="Bank deleted", data={"id": id})

@router.get("/ports")
def get_admin_ports():
    ports = port_repo.get_all(limit=100)
    return ApiResponse(data=ports)

@router.post("/ports", status_code=201, dependencies=[Depends(require_permissions("PORTMASTERS_CREATE", "COMMON_MASTERS_ACCESS"))])
def create_admin_port(data: Dict[str, Any]):
    new_id = f"PRT-{int(time.time() * 1000) % 100000:05d}"
    data["id"] = new_id
    created = port_repo.create(data)
    return ApiResponse(message="Port created successfully", data=created)

@router.delete("/ports/{id}", dependencies=[Depends(require_permissions("PORTMASTERS_ACCESS", "COMMON_MASTERS_ACCESS"))])
def delete_admin_port(id: str):
    port_repo.delete(id)
    return ApiResponse(message="Port deleted", data={"id": id})

@router.get("/qc-parties")
def get_admin_qc_parties():
    qc_parties = qc_repo.get_all(limit=100)
    return ApiResponse(data=qc_parties)

@router.post("/qc-parties", status_code=201, dependencies=[Depends(require_permissions("EXPORTLOADINGQCS_CREATE", "COMMON_MASTERS_ACCESS"))])
def create_admin_qc_party(data: Dict[str, Any]):
    new_id = f"QC-{int(time.time() * 1000) % 100000:05d}"
    data["id"] = new_id
    created = qc_repo.create(data)
    return ApiResponse(message="QC Party created successfully", data=created)

@router.delete("/qc-parties/{id}", dependencies=[Depends(require_permissions("EXPORTLOADINGQCS_DELETE", "COMMON_MASTERS_ACCESS"))])
def delete_admin_qc_party(id: str):
    qc_repo.delete(id)
    return ApiResponse(message="QC Party deleted", data={"id": id})

@router.get("/notify-parties")
def get_admin_notify_parties():
    notify_parties = np_repo.get_all(limit=100)
    return ApiResponse(data=notify_parties)

@router.post("/notify-parties", status_code=201, dependencies=[Depends(require_permissions("COMMON_MASTERS_ACCESS"))])
def create_admin_notify_party(data: Dict[str, Any]):
    new_id = f"NP-{int(time.time() * 1000) % 100000:05d}"
    data["id"] = new_id
    created = np_repo.create(data)
    return ApiResponse(message="Notify Party created successfully", data=created)

@router.delete("/notify-parties/{id}", dependencies=[Depends(require_permissions("COMMON_MASTERS_ACCESS"))])
def delete_admin_notify_party(id: str):
    np_repo.delete(id)
    return ApiResponse(message="Notify Party deleted", data={"id": id})

@router.get("/payees")
def get_admin_payees():
    payees = payee_repo.get_all(limit=100)
    return ApiResponse(data=payees)

@router.post("/payees", status_code=201, dependencies=[Depends(require_permissions("PAYMENTPAYEES_CREATE", "COMMON_MASTERS_ACCESS"))])
def create_admin_payee(data: Dict[str, Any]):
    new_id = f"PY-{int(time.time() * 1000) % 100000:05d}"
    data["id"] = new_id
    created = payee_repo.create(data)
    return ApiResponse(message="Payee created successfully", data=created)

@router.delete("/payees/{id}", dependencies=[Depends(require_permissions("PAYMENTPAYEES_DELETE", "COMMON_MASTERS_ACCESS"))])
def delete_admin_payee(id: str):
    payee_repo.delete(id)
    return ApiResponse(message="Payee deleted", data={"id": id})



# ─────────────────────────────────────────────────────────────
# Complete Live Master Module Endpoints
# ─────────────────────────────────────────────────────────────

comp_repo = get_repository("admin_company_profiles")
branch_repo = get_repository("admin_branches")
wh_master_repo = get_repository("admin_master_warehouses")
loc_master_repo = get_repository("admin_master_locations")
exp_cat_repo = get_repository("admin_expense_categories")
vendor_repo = get_repository("admin_vendors")
setting_repo = get_repository("admin_global_settings")
common_page_repo = get_repository("admin_common_pages")
log_repo = get_repository("admin_access_logs")

@router.get("/company-profiles")
def get_admin_company_profiles():
    return ApiResponse(data=comp_repo.get_all(limit=50))

@router.post("/company-profiles", status_code=201, dependencies=[Depends(require_permissions("EXPORTERS_CREATE", "EXPORTERS_EDIT", "COMMON_MASTERS_ACCESS"))])
def create_admin_company_profile(data: Dict[str, Any]):
    new_id = f"COMP-{int(time.time() * 1000) % 100000:05d}"
    data["id"] = new_id
    created = comp_repo.create(data)
    return ApiResponse(message="Company Profile saved", data=created)

@router.get("/branches")
def get_admin_branches():
    return ApiResponse(data=branch_repo.get_all(limit=100))

@router.post("/branches", status_code=201, dependencies=[Depends(require_permissions("BRANCHS_CREATE", "COMMON_MASTERS_ACCESS"))])
def create_admin_branch(data: Dict[str, Any]):
    new_id = f"BR-{int(time.time() * 1000) % 100000:05d}"
    data["id"] = new_id
    created = branch_repo.create(data)
    return ApiResponse(message="Branch saved", data=created)

@router.get("/master-warehouses")
def get_admin_master_warehouses():
    return ApiResponse(data=wh_master_repo.get_all(limit=100))

@router.post("/master-warehouses", status_code=201, dependencies=[Depends(require_permissions("WAREHOUSES_ACCESS", "COMMON_MASTERS_ACCESS"))])
def create_admin_master_warehouse(data: Dict[str, Any]):
    new_id = f"WH-{int(time.time() * 1000) % 100000:05d}"
    data["id"] = new_id
    created = wh_master_repo.create(data)
    return ApiResponse(message="Warehouse Hub saved", data=created)

@router.get("/master-locations")
def get_admin_master_locations():
    return ApiResponse(data=loc_master_repo.get_all(limit=200))

@router.post("/master-locations", status_code=201, dependencies=[Depends(require_permissions("BRANCHS_CREATE", "COMMON_MASTERS_ACCESS"))])
def create_admin_master_location(data: Dict[str, Any]):
    new_id = f"LOC-{int(time.time() * 1000) % 100000:05d}"
    data["id"] = new_id
    created = loc_master_repo.create(data)
    return ApiResponse(message="Storage location saved", data=created)

@router.get("/expense-categories")
def get_admin_expense_categories():
    return ApiResponse(data=exp_cat_repo.get_all(limit=100))

@router.post("/expense-categories", status_code=201, dependencies=[Depends(require_permissions("EXPENSECATEGORYS_CREATE", "COMMON_MASTERS_ACCESS"))])
def create_admin_expense_category(data: Dict[str, Any]):
    new_id = f"EXP-{int(time.time() * 1000) % 100000:05d}"
    data["id"] = new_id
    created = exp_cat_repo.create(data)
    return ApiResponse(message="Expense category saved", data=created)

@router.get("/vendors")
def get_admin_vendors():
    return ApiResponse(data=vendor_repo.get_all(limit=200))

@router.post("/vendors", status_code=201, dependencies=[Depends(require_permissions("VENDORS_CREATE", "COMMON_MASTERS_ACCESS"))])
def create_admin_vendor(data: Dict[str, Any]):
    new_id = f"VND-{int(time.time() * 1000) % 100000:05d}"
    data["id"] = new_id
    created = vendor_repo.create(data)
    return ApiResponse(message="Service vendor saved", data=created)

@router.get("/settings")
def get_admin_settings():
    return ApiResponse(data=setting_repo.get_all(limit=200))

@router.post("/settings", status_code=201, dependencies=[Depends(require_permissions("ROLES_EDIT", "COMMON_MASTERS_ACCESS"))])
def create_admin_setting(data: Dict[str, Any]):
    new_id = f"SET-{int(time.time() * 1000) % 100000:05d}"
    data["id"] = new_id
    created = setting_repo.create(data)
    return ApiResponse(message="Global setting saved", data=created)

@router.get("/common-pages")
def get_admin_common_pages():
    return ApiResponse(data=common_page_repo.get_all(limit=100))

@router.post("/common-pages", status_code=201, dependencies=[Depends(require_permissions("COMMON_MASTERS_ACCESS"))])
def create_admin_common_page(data: Dict[str, Any]):
    new_id = f"CP-{int(time.time() * 1000) % 100000:05d}"
    data["id"] = new_id
    created = common_page_repo.create(data)
    return ApiResponse(message="Contract boilerplate saved", data=created)

@router.get("/access-logs", dependencies=[Depends(require_permissions("SYSTEM_AUDIT_LOGS_ACCESS", "ROLES_ACCESS"))])
def get_admin_access_logs():
    return ApiResponse(data=log_repo.get_all(limit=500))

transporter_repo = get_repository("admin_transporters")
country_repo = get_repository("admin_countries")

@router.get("/transporters")
def get_admin_transporters():
    return ApiResponse(data=transporter_repo.get_all(limit=100))

@router.post("/transporters", status_code=201, dependencies=[Depends(require_permissions("TRANSPORTERS_CREATE", "COMMON_MASTERS_ACCESS"))])
def create_admin_transporter(data: Dict[str, Any]):
    new_id = f"TRP-{int(time.time() * 1000) % 100000:05d}"
    data["id"] = new_id
    created = transporter_repo.create(data)
    return ApiResponse(message="Transporter created successfully", data=created)

@router.delete("/transporters/{id}", dependencies=[Depends(require_permissions("TRANSPORTERS_EDIT", "COMMON_MASTERS_ACCESS"))])
def delete_admin_transporter(id: str):
    transporter_repo.delete(id)
    return ApiResponse(message="Transporter deleted", data={"id": id})

@router.get("/countries")
def get_admin_countries():
    return ApiResponse(data=country_repo.get_all(limit=250))

@router.post("/countries", status_code=201, dependencies=[Depends(require_permissions("COMMON_MASTERS_ACCESS"))])
def create_admin_country(data: Dict[str, Any]):
    new_id = f"CTY-{int(time.time() * 1000) % 100000:05d}"
    data["id"] = new_id
    created = country_repo.create(data)
    return ApiResponse(message="Country created successfully", data=created)

@router.delete("/countries/{id}", dependencies=[Depends(require_permissions("COMMON_MASTERS_ACCESS"))])
def delete_admin_country(id: str):
    country_repo.delete(id)
    return ApiResponse(message="Country deleted", data={"id": id})
