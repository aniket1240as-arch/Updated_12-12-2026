# Soliexlifesciences ERP — Sales Team Printable 1-Page SOP

**Assigned Role:** `SALES` | **Department:** Sales & Export  
**Printable Department Handout** — *Full Master Guide: [docs/ERP_SOP_MANUAL.md](../ERP_SOP_MANUAL.md)*

---

## 1. Key Screens in Your Left Sidebar
- **`DASHBOARDS`** -> Sales overview cards, revenue vs contract donuts, top buyers & commodities
- **`TRANSACTION -> EXPORT -> SALES`**:
  - **`PROFORMA INVOICE`** (Create, Edit, Print/PDF export PIs)
  - **`PI CONFIRM`** (Confirm buyer acceptance / close short orders)
  - **`SALES ORDERS`** (Track order lifecycle from Confirmed to Paid)
- **`REPORTS -> VISITS`** -> Log client meetings and pre-shipment buyer audit visits
- **`MASTER -> BUYERS`** -> Register/view buyer KYC status, Tier, Credit Limit, and Payment Terms

---

## 2. Plain-English Definitions
- **Proforma Invoice (PI):** Formal quotation & payment commitment sent to a buyer *before* loading/shipping so they can send an advance or open an LC.
- **PI Confirm:** Internal sign-off proving the buyer agreed to price/quantity so Purchase can buy stock safely.
- **Sales Order (SO):** Internal fulfillment order moving through `DRAFT -> CONFIRMED -> PARTIALLY_DELIVERED -> FULLY_DELIVERED -> INVOICED -> PAID`.

---

## 3. Daily Sales Working Flow (5 Steps)
1. **Verify Buyer (`MASTER -> BUYERS`):** Confirm Buyer exists, `KYC Status = VERIFIED`, Credit Limit, and Payment Terms are set. Never quote an unverified buyer without manager approval.
2. **Create PI (`TRANSACTION -> EXPORT -> PROFORMA INVOICE`):** Click **New Proforma Invoice** -> select Exporter, Buyer, Bank, Exchange Rate -> add Product lines (`KGS` / `MT` / `CBM`), Price, and Advance Amount -> **Save** & **Print/PDF** to send to buyer.
3. **Confirm Commitment (`PI CONFIRM`):** Once buyer signs PI or sends advance deposit, transition PI status to Confirmed (`EXPORTPIS_CONFIRM_ACCESS`).
4. **Progress Sales Order (`SALES ORDERS`):** Open the confirmed Sales Order and track delivery/invoicing stages alongside Operations & Finance.
5. **Log Visits (`REPORTS -> VISITS`):** Record buyer visits, compliance audit ratings, and notes.

---

## 4. Golden Rules & Security Scope
- **Do:** Double-check Buyer credit limit and check with Finance on overdue balances before confirming large new orders.
- **Blocked Access (Security):** Sales logins cannot access Supplier Purchase Approvals, Payroll Runs, Bank Salary CSVs, or User Management (`403 Forbidden`).
