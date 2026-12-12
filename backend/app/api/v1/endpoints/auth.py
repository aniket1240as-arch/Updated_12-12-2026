from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from ....core.config import settings
from ....core.database import db_manager
from ....core.deps import get_current_user, resolve_role_permissions
from ....core.security import verify_password, create_access_token, get_password_hash
from ....models.common import ApiResponse

router = APIRouter(prefix="/auth", tags=["Authentication"])


class LoginRequest(BaseModel):
    email: str
    password: str


class SwitchUserRequest(BaseModel):
    email: str


class UserProfile(BaseModel):
    id: str
    name: str
    email: str
    role: str
    department: Optional[str] = None
    parent_head: Optional[str] = None
    secondary_roles: Optional[str] = None
    status: str
    employee_id: Optional[str] = None
    permissions: List[str] = []


class LoginResponse(BaseModel):
    accessToken: str
    tokenType: str = "Bearer"
    user: UserProfile


def _to_user_profile(user: Dict[str, Any], emp_id: Optional[str], perms: List[str]) -> UserProfile:
    return UserProfile(
        id=user["id"],
        name=user["name"],
        email=user["email"],
        role=user["role"],
        department=user.get("department"),
        parent_head=user.get("parent_head"),
        secondary_roles=user.get("secondary_roles"),
        status=user.get("status", "ACTIVE"),
        employee_id=emp_id,
        permissions=perms,
    )


@router.get("/config")
def get_auth_config():
    """Public UI feature flags so production builds hide demo credentials/impersonation automatically."""
    return ApiResponse(
        data={
            "env": settings.ENV,
            "exposeDemoLogin": settings.EXPOSE_DEMO_LOGIN,
            "allowDemoSwitch": settings.ALLOW_DEMO_SWITCH,
        }
    )


@router.post("/login", response_model=ApiResponse[LoginResponse])
def login(creds: LoginRequest):
    user = db_manager.execute_one(
        "SELECT * FROM users WHERE LOWER(email) = ?",
        ["".join(creds.email.split()).lower()],
    )
    if not user or not verify_password(creds.password, user.get("hashed_password") or ""):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    if str(user.get("status", "ACTIVE")).upper() != "ACTIVE":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is INACTIVE (Status: No). Contact Executive Admin.",
        )

    emp_id = user.get("employee_id")
    if not emp_id:
        emp = db_manager.execute_one("SELECT id FROM employees WHERE LOWER(email) = ?", [user["email"].strip().lower()])
        if emp:
            emp_id = emp["id"]

    token = create_access_token(subject=user["id"], role=user["role"])
    perms = resolve_role_permissions(user["role"], user.get("secondary_roles"), user.get("status", "ACTIVE"))
    return ApiResponse(
        message="Login successful",
        data=LoginResponse(
            accessToken=token,
            user=_to_user_profile(user, emp_id, perms),
        ),
    )


@router.post("/switch", response_model=ApiResponse[LoginResponse])
def switch_user(
    req: SwitchUserRequest,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    """
    Authenticated session switch:
    - In development (`ALLOW_DEMO_SWITCH=True`), an authenticated user can switch roles for testing.
    - In production (`ALLOW_DEMO_SWITCH=False`), strictly restricted to ADMIN / IV_ADMIN.
    """
    if not settings.ALLOW_DEMO_SWITCH and not current_user.get("is_super_admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Role switching is restricted to Executive Administrators.",
        )

    email_clean = req.email.strip().lower()
    user = db_manager.execute_one("SELECT * FROM users WHERE LOWER(email) = ?", [email_clean])

    if not user:
        emp = db_manager.execute_one("SELECT * FROM employees WHERE LOWER(email) = ?", [email_clean])
        if emp:
            new_uid = f"USR-{emp['id']}"
            hashed = get_password_hash("emp123")
            role_to_assign = "EMPLOYEE"
            dept = emp.get("department") or "Operations"
            if "HR" in dept or "Human" in dept:
                role_to_assign = "HR"
            elif "Quality" in dept or "QA" in dept:
                role_to_assign = "QC"
            elif "Admin" in dept or "Executive" in dept:
                role_to_assign = "ADMIN"
            elif "Purchase" in dept or "Procurement" in dept:
                role_to_assign = "PURCHASE"
            elif "Finance" in dept or "Account" in dept:
                role_to_assign = "CFO"
            elif "Operation" in dept or "Supply" in dept:
                role_to_assign = "OPERATIONS"

            db_manager.execute_write(
                "INSERT INTO users (id, name, email, role, department, hashed_password, status, employee_id) VALUES (?, ?, ?, ?, ?, ?, 'ACTIVE', ?)",
                [new_uid, emp["full_name"], emp["email"], role_to_assign, dept, hashed, emp["id"]],
            )
            user = db_manager.execute_one("SELECT * FROM users WHERE LOWER(email) = ?", [email_clean])
        else:
            raise HTTPException(
                status_code=404,
                detail=f"User or employee with email {req.email} not found",
            )

    if str(user.get("status", "ACTIVE")).upper() != "ACTIVE":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Cannot switch to INACTIVE user '{user['email']}'.",
        )

    emp_id = user.get("employee_id")
    if not emp_id:
        emp = db_manager.execute_one("SELECT id FROM employees WHERE LOWER(email) = ?", [email_clean])
        if emp:
            emp_id = emp["id"]

    token = create_access_token(subject=user["id"], role=user["role"])
    perms = resolve_role_permissions(user["role"], user.get("secondary_roles"), user.get("status", "ACTIVE"))
    return ApiResponse(
        message=f"Switched session to {user['name']} ({user['role']})",
        data=LoginResponse(
            accessToken=token,
            user=_to_user_profile(user, emp_id, perms),
        ),
    )


@router.get("/users", response_model=ApiResponse[List[Dict[str, Any]]])
def get_available_users(current_user: Dict[str, Any] = Depends(get_current_user)):
    """Returns registered users directory (requires auth + ADMIN/USERS_ACCESS/EMPLOYEES_ACCESS or dev ALLOW_DEMO_SWITCH)."""
    perms_set = current_user.get("permissions_set", set())
    if (
        not settings.ALLOW_DEMO_SWITCH
        and not current_user.get("is_super_admin")
        and "USERS_ACCESS" not in perms_set
        and "EMPLOYEES_ACCESS" not in perms_set
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied: USERS_ACCESS or EMPLOYEES_ACCESS required.",
        )

    query = """
        SELECT u.id, u.name, u.email, u.role, u.department, u.parent_head, u.secondary_roles,
               u.status, u.employee_id, e.employee_code, e.designation, e.branch
        FROM users u
        LEFT JOIN employees e ON u.employee_id = e.id OR LOWER(u.email) = LOWER(e.email)
        ORDER BY 
            CASE WHEN UPPER(COALESCE(u.status, 'ACTIVE')) = 'ACTIVE' THEN 0 ELSE 1 END,
            CASE UPPER(u.role)
                WHEN 'ADMIN' THEN 1 
                WHEN 'IV_ADMIN' THEN 2
                WHEN 'CFO' THEN 3
                WHEN 'HR' THEN 4
                WHEN 'HR_MANAGER' THEN 4 
                WHEN 'ACCOUNT_EXPENSE' THEN 5
                WHEN 'ACCOUNT_PAYMENT' THEN 6
                WHEN 'ACCOUNTANT' THEN 7
                WHEN 'SALES' THEN 8
                WHEN 'PURCHASE' THEN 9
                WHEN 'IMPORT_PURCHASE' THEN 10
                WHEN 'OPERATIONS' THEN 11
                WHEN 'QC' THEN 12
                WHEN 'QUALITY_MANAGER' THEN 12
                WHEN 'WAREHOUSE_MANAGER' THEN 13
                WHEN 'DRIVER' THEN 14
                ELSE 15 
            END,
            u.name ASC
    """
    users = db_manager.execute_query(query)

    existing_emails = {u["email"].lower() for u in users if u.get("email")}
    all_emps = db_manager.execute_query(
        "SELECT id, employee_code, full_name, email, department, designation, branch FROM employees WHERE status = 'ACTIVE'"
    )

    for emp in all_emps:
        if emp.get("email") and emp["email"].lower() not in existing_emails:
            users.append(
                {
                    "id": f"USR-{emp['id']}",
                    "name": emp["full_name"],
                    "email": emp["email"],
                    "role": "EMPLOYEE",
                    "department": emp.get("department"),
                    "status": "ACTIVE",
                    "employee_id": emp["id"],
                    "employee_code": emp.get("employee_code"),
                    "designation": emp.get("designation"),
                    "branch": emp.get("branch"),
                }
            )
            existing_emails.add(emp["email"].lower())

    return ApiResponse(data=users)


@router.get("/me", response_model=ApiResponse[UserProfile])
def get_me(current_user: Dict[str, Any] = Depends(get_current_user)):
    """Strictly returns the currently authenticated user's live profile & permissions."""
    return ApiResponse(
        data=UserProfile(
            id=current_user["id"],
            name=current_user["name"],
            email=current_user["email"],
            role=current_user["role"],
            department=current_user.get("department"),
            parent_head=current_user.get("parent_head"),
            secondary_roles=current_user.get("secondary_roles"),
            status=current_user["status"],
            employee_id=current_user.get("employee_id"),
            permissions=current_user["permissions"],
        )
    )
