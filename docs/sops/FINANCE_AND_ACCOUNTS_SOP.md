# Soliexlifesciences ERP — Finance & Accounts Printable 1-Page SOP

**Assigned Roles:** `CFO`, `ACCOUNTANT`, `ACCOUNT_EXPENSE`, `ACCOUNT_PAYMENT` | **Department:** Finance & Accounts  
**Printable Department Handout** — *Full Master Guide: [docs/ERP_SOP_MANUAL.md](../ERP_SOP_MANUAL.md)*

---

## 1. Key Screens in Your Left Sidebar
- **`TRANSACTION -> TRANSACTIONS`** (`LEDGER`, `EMPLOYEE LEDGER`, `VENDOR LEDGER`, `BUYER LEDGER`, `SUPPLIER LEDGER`, `EMPLOYEE EXPENSE`, `OFFICE EXPENSE`, `SALARY PAYMENT`)
- **`TRANSACTION -> ACCOUNTS`** (`IMPORT` & `EXPORT` scopes: `EXPENSE`, `INVOICE RECEIVABLE`, `ADVANCE PAYMENT PI`, `PURCHASE PAYABLE`, `ADVANCE PAYMENT PO`, `TRUCKING PAYMENT`, `CONTAINER PAYMENT`, `ALL PAYMENT`)
- **`FINANCE` (Quick Switcher)**: `Financial Overview`, `Sales Orders`, `Invoicing & AR`, `Debit & Credit Notes`, `Buyer Aging Report`, `Chart of Accounts & GL`, `Payment Entries`

---

## 2. Plain-English Definitions
- **AR / AP:** Accounts Receivable (cash buyers owe us) vs Accounts Payable (cash we owe suppliers/truckers/vendors).
- **Buyer Aging (`0-30 / 31-60 / 61-90 / 90+`):** Tracks how late buyers are on unpaid invoices; `90+` triggers a Credit Hold warning.
- **Debit / Credit Note:** Official accounting adjustment for post-shipment claims, quality deductions, or short-shipped weight.

---

## 3. Daily Finance & Accounts Working Flow
### A. Expense Team (`ACCOUNT_EXPENSE`)
1. Review pending **`EMPLOYEE EXPENSE`** & **`OFFICE EXPENSE`** (`TRANSACTIONS`) and **`PI EXPENSES`** (`ACCOUNTS -> EXPENSE`).
2. Verify receipts -> **Approve** or **Revert** (`EXPENSES_ACCOUNT_APPROVE / REVERT`); lock confirmed PI costs before margin calculation.

### B. Payment & Treasury Team (`ACCOUNT_PAYMENT` / `ACCOUNTANT` / `CFO`)
1. **Collect Receivables:** Log buyer deposits under **`ADVANCE PAYMENT PI`** and final settlements under **`INVOICE RECEIVABLE`**.
2. **Release Approved Payables:** Process **`ADVANCE PAYMENT PO`**, **`PURCHASE PAYABLE`**, **`TRUCKING PAYMENT`**, and **`CONTAINER PAYMENT`** only after PO/GRN verification.
3. **Monitor Risk (`BUYER AGING REPORT`):** Flag any buyer crossing 60–90+ days overdue immediately to Sales & Executive Management.
4. **Reconcile GL (`CHART OF ACCOUNTS & GL`):** Ensure journal entries stay balanced (`Total Debits == Total Credits`) before month-end close.

---

## 4. Golden Rules & Security Scope
- **Do:** Never release a Supplier/Trucking/Container payout without matching PO, GRN, or PI expense approval.
- **Blocked Access (Security):** Expense & Payment sub-roles are isolated from User Management (`ROLES`/`PERMISSIONS`) and non-finance HR actions.
