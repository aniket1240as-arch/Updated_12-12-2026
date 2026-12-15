# Soliexlifesciences ERP — HR & System Admin Printable 1-Page SOP

**Assigned Roles:** `HR`, `ADMIN`, `IV_ADMIN` | **Departments:** Human Resources & Administration  
**Printable Department Handout** — *Full Master Guide: [docs/ERP_SOP_MANUAL.md](../ERP_SOP_MANUAL.md)*

---

## 1. Key Screens in Your Left Sidebar
- **`HR MANAGEMENT`**:
  - `HR DASHBOARD` -> Active headcount & daily attendance overview
  - `EMPLOYEES` -> Directory, 8-tab Employee Profile, `PERFORMANCE & OKRS`, `RECRUITMENT`
  - `ATTENDANCE` -> Weekly Timesheets, Daily Logs, Regularizations, Shift Roster, Leave Mgmt, Holidays, Overtime
  - `PAYROLL` -> Salary Slips, CTC Master, Payroll Runs + Bank Transfer CSV, F&F Settlements
  - `ASSETS` -> Asset Allocation, Asset Types & Depreciation
- **`MASTER`**: `MASTERS` (17 registries: Company Profile, Branches, Warehouses, Banks, Ports, Countries, Vendors, Expense Categories, etc.)
- **`USER MANAGEMENT`** *(Admin Only)*: `PERMISSIONS`, `ROLES`, `USERS` (`IMPORT CSV / EXCEL`)

---

## 2. Daily HR Working Flow (`HR` Role)
1. **Hiring & Onboarding (`RECRUITMENT` -> `EMPLOYEES`):** Move candidates `APPLIED -> SHORTLISTED -> INTERVIEW -> OFFER -> JOINED` -> create Employee record -> complete `Onboarding` checklist & `Compliance & Health` (`ISO 22000/HACCP`).
2. **Daily Attendance & Leaves (`ATTENDANCE`):** Review biometric/geo punches -> approve/reject **`LEAVE_MGMT`**, **`REGULARIZATIONS`**, **`OVERTIME`**, and **`WEEKLY_TIMESHEETS`** before month-end.
3. **Monthly Payroll Run (`PAYROLL`):** Verify **`CTC_MASTER`** -> generate **`PAYROLL_RUNS`** -> CFO/HR **Approve** -> **Disburse** (`PAID`) -> export **Bank Transfer CSV**.
4. **Offboarding (`EmployeeProfile -> Exit & Settlement` + `FNF_SETTLEMENTS`):** Confirm IT (`ASSETS`), Finance, and Admin clearances -> settle F&F -> mark user `INACTIVE`.

---

## 3. System Admin & RBAC Security Flow (`ADMIN` / `IV_ADMIN`)
1. **Onboarding Staff (`USER MANAGEMENT -> USERS`):** Use **IMPORT CSV / EXCEL** (`Name,Email,Parent Head,Roles,Status`) to provision 60–200 staff in one batch, or click **ADD USER** individually.
2. **Configuring Roles (`ROLES` & `PERMISSIONS`):** Assign minimal permissions per job role (`SALES`, `PURCHASE`, `QC`, `WAREHOUSE`, `DRIVER`, `ACCOUNT_EXPENSE`, `ACCOUNT_PAYMENT`, `HR`, `EMPLOYEE`).
3. **Instant Termination Lock:** On employee exit, set User Status to `INACTIVE` immediately — backend APIs reject logins and active tokens at once (`403 Forbidden`).
