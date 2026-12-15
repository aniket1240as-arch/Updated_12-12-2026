# Soliexlifesciences ERP — Operations & Fleet Driver Printable 1-Page SOP

**Assigned Roles:** `OPERATIONS`, `DRIVER` | **Department:** Export/Import Logistics & Fleet Transport  
**Printable Department Handout** — *Full Master Guide: [docs/ERP_SOP_MANUAL.md](../ERP_SOP_MANUAL.md)*

---

## 1. Key Screens in Your Left Sidebar
- **For Logistics Operations (`OPERATIONS`):**
  - **`TRANSACTION -> EXPORT -> OPERATIONS`**: `CONTAINER BOOKING`, `BL MANIFEST`, `SHIPPING TRACKING`, `LOADING & PACKING`
  - **`TRANSACTION -> EXPORT`**: `FINAL DOCUMENT`, `AWB DOCUMENT`
  - **`TRANSACTION -> IMPORT -> OPERATION`**: `EXECUTION`, `DOCUMENT SUBMISSION`, `DELIVERY CLAIM`
- **For Fleet Drivers (`DRIVER`):**
  - **`REPORTS -> DRIVER ENTRY`** (Log truck, container, route, and trip expenses)
  - **`EMPLOYEE PORTAL`** (Own hours & leave requests)

---

## 2. Plain-English Definitions
- **BL / AWB (Bill of Lading / Air Waybill):** Carrier title/shipping receipt proving cargo was loaded onto the vessel or aircraft; needed for destination customs release and final buyer payment.
- **Order Execution & Document Submission:** Tracking milestones from PO confirmation -> port stuffing -> submitting Certificate of Origin, Packing List, Invoice, Phytosanitary, and BL.

---

## 3. Daily Operations & Fleet Working Flow
### A. Operations Coordinators (`OPERATIONS`)
1. **Book & Load (`CONTAINER BOOKING` / `LOADING & PACKING`):** Assign container numbers, carrier (`MSC`, `Maersk`), Port of Loading/Discharge, `ETD`/`ETA`, seal numbers, gross/net weights, and temperature (`°C`).
2. **Track Transit (`BL MANIFEST` / `SHIPPING TRACKING`):** Update container status (`LOADED` -> `IN_TRANSIT` -> `CUSTOMS_INSPECTION` -> `CLEARED`).
3. **Submit Trade Docs (`FINAL DOCUMENT` / `AWB DOCUMENT`):** Upload/track all clearance paperwork on time to avoid port demurrage fines.
4. **Manage Claims (`DELIVERY CLAIM`):** Log quantity/quality claims cleanly for Finance credit/debit adjustment.

### B. Fleet Drivers (`DRIVER`)
1. Open **`REPORTS -> DRIVER ENTRY`** -> click **NEW DRIVER ENTRY**.
2. Enter **Date, Vehicle Plate No, Container No, BL No, Route** (e.g., *Warehouse -> Port Terminal*), **Cargo**, and **Trip Expense (USD)**.
3. Update status (`PENDING_GATE_IN` -> `IN_TRANSIT` -> `DELIVERED`) as the container gates into the port.

---

## 4. Golden Rules & Security Scope
- **Do:** Verify physical container seal numbers match the BL Manifest byte-for-byte before gate-out.
- **Blocked Access (Security):** Drivers see ONLY `DRIVER ENTRY` and self-service hours (`403` on Trade pricing, Finance, Payroll, and Admin).
