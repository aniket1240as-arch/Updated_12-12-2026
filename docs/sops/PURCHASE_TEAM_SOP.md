# Soliexlifesciences ERP — Purchase & Procurement Printable 1-Page SOP

**Assigned Roles:** `PURCHASE`, `IMPORT_PURCHASE` | **Department:** Procurement & Production  
**Printable Department Handout** — *Full Master Guide: [docs/ERP_SOP_MANUAL.md](../ERP_SOP_MANUAL.md)*

---

## 1. Key Screens in Your Left Sidebar
- **`TRANSACTION -> EXPORT -> PURCHASE`** / **`TRANSACTION -> IMPORT -> PURCHASE`**:
  - **`PI FOR PURCHASE`** (Review Supplier Proforma Invoices before buying)
  - **`PURCHASE ORDER`** (Create, approve, send, download PDF, and track PO Credit Notes)
  - **`PRODUCTION PLAN`** (Schedule milling, cleaning, grading & packing plans)
  - **`PURCHASE DASHBOARD`** (Total PO value, Pending BOG approval, Monthly PO vs Loading)
- **`MASTER`**: `SUPPLIERS`, `PRODUCTS`, `PORTMASTERS`, `TRANSPORTERS`

---

## 2. Plain-English Definitions
- **PI for Purchase (Supplier PI):** Vendor's formal quotation detailing quantity, rate, currency, and delivery promise before we issue a PO.
- **Purchase Order (PO):** Our legally binding commitment to buy goods from a supplier under explicit **Incoterms** (`FOB`, `CIF`, `CFR`, `EXW`, `DDP`, `FCA`) and Payment Terms (`LC at Sight`, `TT Wire`, `Advance / Escrow`, `Net 30/60`, `CAD`).
- **BOG Approval:** Management / Board of Governors sign-off required before high-value POs can be sent or paid.

---

## 3. Daily Procurement Working Flow (5 Steps)
1. **Check Confirmed Demand (`PI FOR PURCHASE`):** Verify confirmed buyer PIs / production needs and review Supplier PIs before raising a PO.
2. **Create PO (`PURCHASE ORDER`):** Select Supplier, Incoterms, Currency (`USD`/`VND`/`INR`/`EUR`/`AED`), Payment Terms, and Product items -> save as `DRAFT` or `PENDING_APPROVAL`.
3. **Approve & Issue:** Authorized approver clicks **Approve** -> `APPROVED` -> **Send** to Supplier (`SENT`), then download **PO PDF**.
4. **Track Production (`PRODUCTION PLAN`):** Create/confirm processing and packing timelines so stock is ready before container booking cutoff.
5. **Handle Shortages / Credits:** If supplier short-delivers, create/approve PO Credit Notes cleanly before Warehouse/Accounts finalizes payout.

---

## 4. Golden Rules & Security Scope
- **Do:** Never accept supplier goods or authorize vendor advances without an `APPROVED` PO in the ERP.
- **Blocked Access (Security):** Purchase logins cannot view HR Salary Structures, generate Payroll, or modify System Roles/Permissions (`403 Forbidden`).
