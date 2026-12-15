# Soliexlifesciences ERP — Warehouse & QC Team Printable 1-Page SOP

**Assigned Roles:** `WAREHOUSE_MANAGER`, `QC` | **Department:** Warehouse, Inventory & Quality Assurance  
**Printable Department Handout** — *Full Master Guide: [docs/ERP_SOP_MANUAL.md](../ERP_SOP_MANUAL.md)*

---

## 1. Key Screens in Your Left Sidebar
- **For Quality Control (`QC`):**
  - **`TRANSACTION -> EXPORT -> QC`**: `QC INSPECTION` (Loading & cargo inspections), `QC REPORTS`
  - **`MASTER -> PRODUCTS`** (Grade & moisture benchmarks) & **`REPORTS`**
- **For Warehouse (`WAREHOUSE`):**
  - **`TRANSACTION -> IMPORT -> INVENTORY`**:
    1. `CURRENT STOCK & LOTS` (Stock MT, allocated vs available MT, USD valuation)
    2. `STOCK IN (GRN)` (Goods Receipt Notes for incoming deliveries)
    3. `WH DELIVERY` & `WH DELIVERY NOTE` (Outbound stock dispatches)
    4. `WH DELIVERY RETURN` (Returned stock re-entry)
    5. `WAREHOUSE DAMAGE & LOSS` (Moisture damage, broken bags, shrinkage)

---

## 2. Plain-English Definitions
- **QC (Quality Control):** Laboratory & container loading checks (moisture %, grading e.g. `550 G/L`, ISO 22000 / HACCP / FSSAI checks, seal verification) proving cargo meets buyer and customs law.
- **GRN (Goods Receipt Note):** Physical warehouse count receipt created when goods unload from a supplier truck into our warehouse.

---

## 3. Daily Warehouse & QC Working Flow
### A. Warehouse Staff (`WAREHOUSE`)
1. **Unloading (`STOCK IN (GRN)`):** Physically count bags/weight when supplier delivers -> record GRN in ERP against the PO & Warehouse Hub -> stock increases automatically.
2. **Dispatching (`WH DELIVERY` & `DELIVERY NOTE`):** Log outbound releases and print/save the Delivery Note for the vehicle/container.
3. **Exceptions (`RETURNS` & `DAMAGE & LOSS`):** Immediately log damaged/spoiled cargo or buyer returns so book stock matches real warehouse racks.

### B. Quality Officers (`QC`)
1. **Pre-Loading Assay (`QC INSPECTION`):** Sample lots for moisture, cleanliness, and grade before container stuffing.
2. **Clearance & Seal Sign-Off:** Record pass/fail results and container seal verification; export **`QC REPORTS`** for audit compliance (`ISO 22000`, `HACCP`).

---

## 4. Golden Rules & Security Scope
- **Do:** Never mark a GRN received without physically counting weight/bags; never clear a container with high moisture or broken seals.
- **Blocked Access (Security):** Warehouse & QC roles cannot access Employee Salaries, CFO Treasury Transfers, or User Role Administration.
