# Soliexlifesciences ERP — Complete Standard Operating Procedure (SOP) & User Reference Manual

**Document Purpose:** Standard Operating Procedure & Complete Training Guide  
**Audience:** Any employee, new hire, department manager, auditor, or client founder — **no prior ERP or import/export knowledge required.**  
**System Covered:** Soliexlifesciences Enterprise Resource Planning (ERP) Platform (`https://localhost:3000`)

---

## Table of Contents
1. [ERP 101 & Beginner's Business Glossary (PI, PO, QC, GRN, BL, AR/AP, RBAC)](#1-erp-101--beginners-business-glossary)
2. [How the Whole ERP Connects (Master End-to-End Working Flow)](#2-how-the-whole-erp-connects-master-working-flow)
3. [Top Navigation Bar, Themes & AI Copilot SOP](#3-top-navigation-bar-themes--ai-copilot)
4. [Module 1: Executive Intelligence (`DASHBOARDS` & `IMPORT DASHBOARD`)](#4-module-1-executive-intelligence-dashboards)
5. [Module 2: `TRANSACTION -> EXPORT` (Sales, PI, PO, QC & Container Logistics)](#5-module-2-transaction--export)
6. [Module 3: `TRANSACTION -> IMPORT` & `WAREHOUSE INVENTORY`](#6-module-3-transaction--import--warehouse-inventory)
7. [Module 4: `TRANSACTION -> TRANSACTIONS` (Ledgers & Expense Approvals)](#7-module-4-transaction--transactions)
8. [Module 5: `TRANSACTION -> ACCOUNTS` & `FINANCE`](#8-module-5-transaction--accounts--finance)
9. [Module 6: `REPORTS` (`REPORTS`, `VISITS`, `DRIVER ENTRY`)](#9-module-6-reports-visits--driver-entry)
10. [Module 7: `HR MANAGEMENT` & `EMPLOYEE PORTAL`](#10-module-7-hr-management--employee-portal)
11. [Module 8: `TASK MANAGEMENT` (`TODO`, `MY DAY`, `NEXT 7 DAYS`, `WORKSPACE`, `MY CALENDER`)](#11-module-8-task-management)
12. [Module 9: `MASTER` (`BUYERS`, `SUPPLIERS`, `BROKERS`, `PRODUCTS`, `MASTERS`)](#12-module-9-master-data-registries)
13. [Module 10: `USER MANAGEMENT` (`PERMISSIONS`, `ROLES`, `USERS`)](#13-module-10-user-management--rbac-security)

---

## 1. ERP 101 & Beginner's Business Glossary

Before opening any screen, learn these **15 essential trade and finance terms** used throughout the ERP:

| Term / Acronym | Full Meaning | Plain-English Definition | Why It Matters |
| :--- | :--- | :--- | :--- |
| **ERP** | Enterprise Resource Planning | One shared software connecting every department (Sales, Purchase, Warehouse, Shipping, Accounting, HR) to one database. | Eliminates disconnected spreadsheets, duplicate typing, and conflicting numbers across teams. |
| **PI** | **Proforma Invoice** | A preliminary official quotation/commitment document sent to a buyer (or received from a supplier) **before** shipment happens. It states product, quantity, price, bank details, and shipping terms so the buyer can pay an advance or open a bank Letter of Credit. | Locks in price and terms before you spend money buying raw material or booking ships. Note: A PI is *not* a final tax invoice yet. |
| **PO** | **Purchase Order** | A legally binding order issued **by our company to a supplier/farmer/vendor** saying *"Please supply X tons of goods at $Y price under Z delivery terms."* | Stops staff from informally buying unapproved goods on WhatsApp and proves what price/quantity was agreed when the supplier sends a bill. |
| **SO** | **Sales Order** | An internal confirmed order created after a Buyer accepts our PI, authorizing Operations and Warehouse to fulfill the shipment. | Tracks order progress from `DRAFT` to `CONFIRMED` -> `DELIVERED` -> `INVOICED` -> `PAID`. |
| **QC** | **Quality Control** | Testing and inspecting products (moisture level, spice grade, cleanliness, packaging weight, container seal) at the lab or port before loading. | Prevents entire containers from being rejected by overseas customs or buyers (a single rejected shipment can cost tens of thousands of dollars + ISO/FSSAI compliance penalties). |
| **GRN** | **Goods Receipt Note** | A formal warehouse proof document confirming *"We physically counted X bags / Y MT entering Warehouse Z today from Supplier/PO #123."* | Without GRN, Accounting might pay a supplier bill for 50 MT when only 42 MT actually arrived at the warehouse. |
| **BL / AWB** | **Bill of Lading / Air Waybill** | The official transport receipt & title document issued by a shipping line (e.g., MSC, Maersk) or airline proving cargo was loaded onto the vessel/plane. | Buyers normally pay the remaining balance against BL copy; customs cannot release cargo at destination without it. |
| **Incoterms** | International Commercial Terms (`FOB`, `CIF`, `CFR`, `EXW`, `DDP`, `FCA`) | Global standard 3-letter codes deciding **who pays freight & insurance and where risk transfers** between seller and buyer. | Prevents arguments over who pays sea freight or port damage (`FOB` = buyer pays ocean freight; `CIF` = seller pays freight + insurance to destination port). |
| **UOM** | Unit of Measure (`KGS`, `MT`, `CBM`) | How goods are measured: Kilograms (`KGS`), Metric Tons (`MT` = 1,000 kg), or Cubic Meters (`CBM` volume). | Keeps pricing and container capacity accurate across spices, grains, feed, and timber/veneer. |
| **AR / AP** | Accounts Receivable / Accounts Payable | **AR** = Money buyers owe **us**. **AP** = Money **we** owe to suppliers, truckers, and vendors. | Protects company cash flow — ensures we collect AR on time while scheduling AP payouts responsibly. |
| **Buyer Aging** | Overdue Invoice Buckets (`0-30`, `31-60`, `61-90`, `90+ Days`) | A report showing how many days buyers have delayed paying their invoices. | Prevents Sales from accidentally shipping *more* goods to a buyer who is already 90+ days overdue. |
| **Debit / Credit Note** | Post-Invoice Adjustment | **Credit Note** reduces what a buyer owes us (e.g., short-weight/claim). **Debit Note** increases what is owed or charges a supplier back for damaged goods. | Adjusts accounting legally without deleting or faking already-issued official invoices. |
| **GL / COA** | General Ledger / Chart of Accounts | **COA** = master list of accounting buckets (`Asset`, `Liability`, `Equity`, `Income`, `Expense`). **GL** = complete permanent record of every Debit & Credit entry. | Required by auditors and CFOs to generate Profit & Loss and Balance Sheets. |
| **CTC / F&F** | Cost to Company / Full & Final Settlement | **CTC** = full employee salary package (Basic + Allowances - PF/Tax). **F&F** = final payout calculated when an employee resigns (unpaid days + leave encashment - loans). | Ensures error-free monthly salary runs and clean legal offboarding clearances. |
| **RBAC** | Role-Based Access Control | Security rules linking **Permissions** (actions) -> **Roles** (job titles) -> **Users** (people). | Ensures a Fleet Driver never sees CFO bank ledgers, and Sales cannot alter Payroll or delete admin roles. |

---

## 2. How the Whole ERP Connects (Master Working Flow)

Every business transaction in Soliexlifesciences ERP follows a logical chain so no data is ever typed twice:

```mermaid
flowchart TD
    S0["1. MASTER SETUP (Company, Branches, Warehouses, Products, Buyers, Suppliers, Ports, Banks)"] --> S1["2. COMMERCIAL SALES (Buyer Inquiry -> Proforma Invoice (PI) -> PI Confirm -> Sales Order)"]
    S1 --> S2["3. PROCUREMENT & PRODUCTION (PI for Purchase -> Purchase Order (PO Approval) -> Production Plan)"]
    S2 --> S3["4. QUALITY & WAREHOUSE (QC Inspection -> Stock In GRN -> Current Stock & Lots)"]
    S3 --> S4["5. LOGISTICS & FLEET (Container Booking -> Loading & Packing -> BL / AWB Final Docs -> Driver Entry)"]
    S4 --> S5["6. ACCOUNTS & FINANCE (Advance PI/PO -> Trucking & Container Payments -> Invoicing AR -> Debit/Credit Notes -> Aging)"]
    S5 --> S6["7. LEDGERS & REPORTING (Transactions Ledgers -> COA & GL -> Executive & Import Dashboards -> Audit Logs)"]
    HR["HR LIFECYCLE (Recruitment -> Onboarding -> Attendance & Leaves -> Payroll -> Performance -> Assets -> Exit F&F)"] --> S6
    SEC["USER MANAGEMENT (Permissions -> Roles -> Users RBAC Lock)"] -. Protects Every Step .-> S1
    SEC -. Protects Every Step .-> S5
    SEC -. Protects Every Step .-> HR
```

---

## 3. Top Navigation Bar, Themes & AI Copilot

**Location:** Sticky top header (`Navbar.jsx`) + floating bottom-right button (`AppShell.jsx`).

### Components & Working Flow
1. **Sidebar Toggle (`☰`) & Collapse Handle (`<`):** Shrinks the left menu to icon-only mode (`72px`) for wide tables, or expands (`258px`) to read labels.
2. **Module Quick-Switcher Pill (Blue Gradient Dropdown):** Jump instantly between dashboards and core workspaces (`EXPORT DASHBOARD`, `IMPORT DASHBOARD`, `PROFORMA INVOICES`, `ORDER EXECUTION`, `WAREHOUSE & INVENTORY`, `ACCOUNTS PIPELINE`, `HR WORKFORCE`, `MY SELF-SERVICE PORTAL`). Only modules permitted by your Role appear here.
3. **Commodity & Fiscal Year Filters:** Context selectors for commodity category (`Whole Spices`, `Perfumed Rice DT 8`, `Tea`, `Feed Meals`) and Fiscal Year (`FY 2026-27` / `FY 2025-26`).
4. **Live Work Session Timer:** Toggleable stopwatch pill tracking active session duration.
5. **Theme Switcher (`Palette` Icon):** Lets any user switch appearance live across 3 persisted themes:
   - **Aurora Blue Modern** (Default clean light workspace)
   - **Executive Indigo** (Deep royal indigo enterprise palette)
   - **Midnight Aurora Dark** (Low-glare dark mode across all cards, tables, and forms)
6. **Account / Role Switcher (`Switch:` Dropdown — Dev / Admin Only):** Allows admins and testers to preview the ERP as any employee/role (`CFO`, `SALES`, `QC`, `DRIVER`, `HR`, `EMPLOYEE`, etc.) without logging out. Automatically hidden for standard users in production.
7. **User Chip, Notifications & Logout:** Displays your logged-in name, role badge, notification count, and secure Sign Out (`logout`) clearing your JWT session.
8. **Soliexlifesciences Copilot (`SOILEX Copilot` Drawer):** Slide-out executive summary panel showing topic briefings across **Active Shipments & Transit Logistics**, **Buyer Receivables & Overdue Risk**, and **Cryogenic Warehouse Stock & Reorder Points**, plus an **AI Architecture** view.

---

## 4. Module 1: Executive Intelligence (`DASHBOARDS` & `IMPORT DASHBOARD`)

### 4.1 Export Master Dashboard (`DASHBOARDS` -> `MainDashboard.jsx`)
- **Definition:** The central command screen displaying real-time business health across Sales, Procurement, Logistics, Partners, Inventory SKUs, and HR Workforce.
- **Use:** Allows founders, directors, and managers to check KPIs and drill into any module with one click.
- **Sub-Components:**
  - **Corporate Hero & Ticker Bar:** Displays YTD Export Volume (`MT`), Gross Export Revenue (`USD`), Raw Farm Sourcing spend, and Active Workforce headcount/retention.
  - **KPI Action Cards:** `SALES ORDERS` (BOG pending, awaiting buyer sign, in process, completed), `SPICES & AGRO CONTRACTS`, `COMMERCIAL SALES INVOICE`, `RAW MATERIAL PROCUREMENT`, `TOTAL PURCHASE VOLUME`, `CONTAINER LOGISTICS`, `BUYERS & FARM SUPPLIERS`, `COMMODITIES & SPICES SKUS`, and `HR & WORKFORCE HEADCOUNT`.
  - **Segmented Module Switcher & Interactive Donut Charts (`PieDonutChart`):** Switch between `ALL MODULES OVERVIEW`, `SALES & EXPORT`, `PURCHASE & SOURCING`, and `HR & WORKFORCE`.
  - **Executive Presentation Mode & PDF Export:** Toggles boardroom slide mode and triggers clean print/PDF export (`EXPORT PDF`).
- **Working Flow (SOP):**
  1. Log in as an authorized executive/manager -> lands on `DASHBOARDS`.
  2. Click a segment tab (`SALES & EXPORT`, `PURCHASE & SOURCING`, `HR & WORKFORCE`) to inspect chart breakdowns.
  3. Click any KPI card to jump straight to that operational module, or click **EXPORT PDF** before a board meeting.
- **Significance:** Eliminates manual end-of-month status compilation and exposes bottlenecks (e.g., 28 POs waiting for BOG approval) immediately.

### 4.2 Import Dashboard (`IMPORT -> DASHBOARD` -> `ImportDashboard.jsx`)
- **Definition:** A dedicated analytics board specifically for inbound import operations, warehouse stock sales, and supplier payables.
- **Use:** Tracks Warehouse Sales (Today/Month/Year MT), Direct Sales Invoices, Purchase Orders (Total vs Pending), Active Shipments, Containers in Transit, Arrived Shipments, Pending Customs Clearance, and Supplier Payment breakdown (Paid, Pending, Overdue, Advance Paid).
- **Working Flow (SOP):** Filter by Category or Fiscal Year, inspect Customs/Overdue alerts, and click **Export Summary CSV** for offline reporting.
- **Significance:** Separates import supply-chain risks (stuck customs, overdue supplier advances) from export metrics.

---

## 5. Module 2: `TRANSACTION -> EXPORT`

Located under `TRANSACTION -> EXPORT` in the left sidebar.

### 5.1 Dashboard Shortcuts
- `SALES DASHBOARD`, `PURCHASE DASHBOARD`, `OPERATION DASHBOARD`, `ADMIN DASHBOARD` — role-gated shortcuts taking department managers straight to their operational cockpit.

### 5.2 `SALES` Sub-Module (`ProformaInvoiceView.jsx` & `FinanceView.jsx`)
1. **`PROFORMA INVOICE` (`list`)**
   - **Definition:** Screen for creating, viewing, printing, and managing formal Export Proforma Invoices (`PI`).
   - **Use:** Captures Exporter, Consignee/Buyer, Bank account, Exchange Rate, Product line items (`unit`, `quantity`, `rate_usd`, `amount_usd`), Advance Amount, and Remaining Balance (`to_be_paid`).
   - **Working Flow (SOP):** Click **New Proforma Invoice** -> select Buyer, Exporter, Bank & Products -> verify auto-calculated USD/VND totals -> Save -> Print/PDF to send to Buyer.
   - **Significance:** Establishes an unambiguous commercial contract basis before production or procurement begins.
2. **`PI CONFIRM` (`confirm`)**
   - **Definition:** Approval/confirmation gate separating draft quotations from confirmed export commitments.
   - **Working Flow (SOP):** Sales/Management reviews buyer acceptance or advance deposit receipt -> transitions PI status to Confirmed (`EXPORTPIS_CONFIRM_ACCESS`) or Close Short (`EXPORTSALESPIS_CLOSE_SHORT`).
   - **Significance:** Stops Procurement from buying raw material for unconfirmed "maybe" quotes.
3. **`SALES ORDERS` (`FinanceView` -> `sales_orders`)**
   - **Definition:** Confirmed customer orders progressing through fulfillment milestones.
   - **Working Flow (SOP):** Create/inspect Sales Order -> progress lifecycle stages (`DRAFT` -> `CONFIRMED` -> `PARTIALLY_DELIVERED` -> `FULLY_DELIVERED` -> `INVOICED` -> `PAID`).
   - **Significance:** Links buyer demand to physical deliveries and commercial billing.

### 5.3 `PURCHASE` Sub-Module (`ProcurementView.jsx`)
1. **`PI FOR PURCHASE` (`pi_purchase`)**
   - **Definition:** Supplier Proforma Invoices (`SPI`) received from upstream vendors/farms before issuing our formal PO.
   - **Use:** Compares vendor offers, pricing, and delivery commitments prior to commitment.
2. **`PURCHASE ORDER` (`purchase_orders`)**
   - **Definition:** Our legally binding order issued to suppliers.
   - **Use:** Records Supplier, **Incoterms** (`FOB`, `CIF`, `CFR`, `EXW`, `DDP`, `FCA`), Currency (`USD`, `EUR`, `INR`, `VND`, `AED`), Payment Terms (`Net 30`, `Net 60`, `Advance / Escrow`, `CAD`, `LC at Sight`, `TT Wire`), line items, and totals.
   - **Working Flow (SOP):**
     1. Buyer/Purchase creates PO (`DRAFT` or `PENDING_APPROVAL`).
     2. Authorized Approver (`EXPORTPURCHASEORDERS_APPROVE_ACCESS`) reviews & clicks **Approve** -> `APPROVED` -> **Send** to Supplier (`SENT`).
     3. Print/Download official **PO PDF**.
     4. Record Credit Note approval when vendor short-ships (`EXPORTPURCHASEORDERS_CREDITNOTE_CREATE / APPROVE`).
     5. Receive goods via **GRN** (`PARTIALLY_RECEIVED` -> `FULLY_RECEIVED` -> `CLOSED`).
   - **Significance:** Prevents unauthorized spending, locks supplier pricing, and enforces 3-way matching (`PO vs GRN vs Bill`).
3. **`PRODUCTION PLAN` (`production_plan`)**
   - **Definition:** Scheduling of milling, cleaning, grading, and packing batches needed to fulfill confirmed export orders.
   - **Working Flow (SOP):** Create production schedule tied to orders -> confirm production readiness -> hand off finished goods for QC & loading.
   - **Significance:** Prevents container booking delays caused by uncleaned/unpacked raw stock.

### 5.4 `QC` Sub-Module (`QC INSPECTION` & `QC REPORTS`)
- **Definition:** Quality Control inspection registry (`QC Party` master + Export Loading QC checks).
- **Use:** Tracks lab/loading inspections (moisture percentage, aflatoxin/microbiological safety, ASTA grading, container seal integrity, ISO 22000 / HACCP / FSSAI compliance).
- **Working Flow (SOP):** QC Officer inspects cargo prior to container stuffing -> logs QC clearance/rejection under `QC INSPECTION` -> managers review `QC REPORTS` before vessel sailing.
- **Significance:** **Why QC is critical:** One contaminated spice lot or wrong moisture level results in destination port destruction, massive buyer claims, and loss of export licenses.

### 5.5 `OPERATIONS` & Final Trade Documents (`TradeView.jsx` & `OrderExecutionView.jsx`)
1. **`CONTAINER BOOKING` / `BL MANIFEST` / `SHIPPING TRACKING` (`TradeView.jsx`)**
   - **Definition:** Sea/air freight container allocation, carrier Bill of Lading (`BL`) registry, and live container milestone tracking.
   - **Use:** Tracks Contract No, Carrier (`MSC`, `Maersk`), Port of Loading/Discharge, `ETD`/`ETA`, Container No, Seal No, Gross/Net Weight (kg), Temperature (`°C`), and Status (`LOADED`, `IN_TRANSIT`, `CUSTOMS_INSPECTION`, `CLEARED`, `PENDING_CUSTOMS`).
2. **`LOADING & PACKING` (`LoadingExecutionModal` & `OrderExecutionView`)**
   - **Definition:** Tracks stuffing execution, PO milestone execution (`executions`), and post-shipment `Delivery Claims` (`claims`).
3. **`FINAL DOCUMENT` & `AWB DOCUMENT` (`OrderExecutionView` -> `documents`)**
   - **Definition:** Repository & tracking checklist for mandatory customs and banking trade paperwork (Commercial Invoice, Packing List, Certificate of Origin, Phytosanitary Certificate, BL/AWB).
   - **Significance:** Delayed or inaccurate documents hold buyer payments at banks (`LC` discrepancies) and trap containers at port.

---

## 6. Module 3: `TRANSACTION -> IMPORT` & `WAREHOUSE INVENTORY`

Located under `TRANSACTION -> IMPORT` in the left sidebar.

### Sub-Modules Covered
1. **`DASHBOARD`:** Opens `ImportDashboard` (inbound KPIs, customs queue, supplier payment summary).
2. **`PURCHASE -> PURCHASE ORDER`:** Manages inbound/import POs (`IMPORTPURCHASEORDERS_*`).
3. **`OPERATION` -> `EXECUTION` & `DOCUMENT SUBMISSION`:** Tracks import PO milestones and customs clearance document submissions (`OrderExecutionView`).
4. **`SALES` -> `DELIVERY CLAIM`, `DELIVERY NOTE`, `SALES INVOICE`:** Handles damaged/short delivery claims, outbound delivery notes, and domestic sales billing from imported stock.
5. **`INVENTORY` (`WarehouseInventory.jsx`) — All 6 Warehouse Sub-Modules:**
   - **`Current Stock & Lots` (`stock`):** Live inventory balance per Warehouse Hub and batch/lot (`MT` total stock, allocated vs available MT, USD valuation).
   - **`Stock In (GRN)` (`stock_in`):** Records Goods Receipt Notes when containers/trucks unload into our warehouse, increasing stock balances.
   - **`WH Delivery` (`delivery`):** Logs physical stock dispatch out of the warehouse to buyers or processing units.
   - **`Delivery Notes` (`delivery_note`):** Printable dispatch slips accompanying outbound vehicles.
   - **`Delivery Returns` (`returns`):** Logs stock returned by buyers or internal transfers back into inventory.
   - **`Damage & Loss` (`damages`):** Records spoilage, moisture damage, torn bags, or shrinkage so book stock always matches physical shelf stock.
   - **Significance of Inventory:** Stops phantom stock promises (selling stock already reserved for someone else) and exposes warehouse theft or spoilage early.
6. **`ACCOUNT` (`IMPORT CREDIT NOTE`, `IMPORT DEBIT NOTE`, `IMPORT PAYMENTS`, `SUPPLIER PAYMENTS`, `LEDGER SUPPLIER`), `EXPENSE`, `REPORTS`:** Routes to dedicated import finance, supplier payout, expense category, and analytics tabs.

---

## 7. Module 4: `TRANSACTION -> TRANSACTIONS`

**Component:** `TransactionsView.jsx` | **Pending Indicator:** Shows badge count (e.g., `1`) for items needing review.

### All 8 Ledger & Expense Sub-Modules
| Sub-Module | Definition & Use | Working Flow (SOP) | Significance |
| :--- | :--- | :--- | :--- |
| **`LEDGER`** (`GENERAL`) | Master company journal of debit/credit financial postings. | Accountants post/verify entries (`DEBIT`, `CREDIT`, `BALANCE`, `STATUS: POSTED`) and search by entry number or account. | Maintains complete double-entry auditability. |
| **`EMPLOYEE LEDGER`** | Running financial balance per employee (advances given vs expenses settled). | Review advances issued to field staff vs approved bills submitted. | Prevents unrecovered cash advances when staff travel or resign. |
| **`VENDOR LEDGER`** | Running payable/payment ledger for service vendors (customs brokers, freight forwarders, labs). | Track bills vs payments for non-commodity service vendors. | Ensures accurate vendor reconciliation at month-end. |
| **`BUYER LEDGER`** | Running receivable/receipt statement per buyer. | View all invoices vs advance/final payments received per buyer. | Single-screen statement to email buyers during collection follow-ups. |
| **`SUPPLIER LEDGER`** | Running payable statement per farm/commodity supplier. | Track purchase bills vs advances and final settlements per supplier. | Prevents duplicate payments to suppliers. |
| **`EMPLOYEE EXPENSE`** | Claims submitted by staff (travel, meals, port handling, client visits). | Employee submits expense -> Manager Admin-approves (`EXPENSES_ADMIN_APPROVE`) -> Accountant Account-approves/edits/reverts (`EXPENSES_ACCOUNT_APPROVE`). | Eliminates lost paper receipts and stops unapproved cash claims. |
| **`OFFICE EXPENSE`** | Overhead expenses (branch rent, utilities, stationery, courier). | Admin/Accounts logs office bill (`EXPENSEOFFICES_CREATE`) -> Finance approves -> Posts to ledger. | Keeps branch overhead tracked separately from product COGS. |
| **`SALARY PAYMENT`** | Salary payout disbursement entries tied to payroll runs. | Finance records bank salary payouts per monthly payroll cycle. | Reconciles bank outflows against HR payroll totals. |

---

## 8. Module 5: `TRANSACTION -> ACCOUNTS` & `FINANCE`

### 8.1 `ACCOUNTS` Pipeline (`AccountsView.jsx`)
Supports both **`EXPORT`** and **`IMPORT`** scopes across **8 dedicated trade payment pipelines**:
1. **`EXPENSE`:** Port expenses, QC expenses, SL expenses, customs & trucking expenses tied to specific PIs (`EXPORTPIEXPENSES_*`, lock/confirm/revert controls).
2. **`INVOICE RECEIVABLE`:** Tracks buyer invoice collections coming in.
3. **`ADVANCE PAYMENT PI`:** Tracks upfront deposits received from buyers against confirmed Proforma Invoices.
4. **`PURCHASE PAYABLE`:** Tracks amounts payable to suppliers for received POs.
5. **`ADVANCE PAYMENT PO`:** Tracks advance deposits paid out to suppliers (with Account Approve / Revert controls).
6. **`TRUCKING PAYMENT`:** Dedicated payout tracking for inland container transport (`EXPORTPITRUCKINGPAYMENTS_*`).
7. **`CONTAINER PAYMENT`:** Ocean freight & shipping line container fee settlements (`EXPORTCONTAINERPAYMENTS_*`).
8. **`ALL PAYMENT`:** Consolidated view across every payable and receivable pipeline.

**Working Flow (SOP):** Select Pipeline Tab -> Search by Payment No / Party / Bank / Reference -> Create Payment Entry or Approve/Revert Pending Payments.  
**Significance:** In international trade, every shipment has separate bills for **supplier, trucker, shipping line, customs, and buyer**. Separating them stops missed container fees that cause port holds.

### 8.2 `FINANCE` Suite (`FinanceView.jsx` — 7 Sub-Tabs)
1. **`Financial Overview` (`dashboard`):** High-level cash, receivables, payables, and overdue metrics.
2. **`Sales Orders` (`sales_orders`):** End-to-end commercial sales order lifecycle management.
3. **`Invoicing & AR` (`invoices`):** Final commercial sales invoices issued to buyers and payment status tracking.
4. **`Debit & Credit Notes` (`DebitCreditNotesView.jsx`):** Formal credit/debit note issuance for claims, quality rebates, or rate corrections.
5. **`Buyer Aging Report` (`BuyerAgingReportView.jsx`):** Categorizes unpaid buyer receivables into `0-30`, `31-60`, `61-90`, and `90+ Days` overdue buckets with credit-hold warnings.
6. **`Chart of Accounts & GL` (`coa` & `gl`):** Manages `Asset`, `Liability`, `Equity`, `Income`, and `Expense` accounts and inspects general journal entries.
7. **`Payment Entries` (`payments`):** Direct incoming/outgoing payment entry ledger linked to invoices and bills.

---

## 9. Module 6: `REPORTS`, `VISITS` & `DRIVER ENTRY`

Located under `REPORTS` in the left sidebar.

1. **`REPORTS` (`ReportsView.jsx` — Tabs: `REVENUE`, `VISITS`, `LOGS`):**
   - **`REVENUE`:** Commodity-wise revenue share and regional CBM distribution analytics (`EXPORT REVENUE` & `IMPORT TOTAL`).
   - **`LOGS` (`SYSTEM_AUDIT_LOGS`):** Immutable security & compliance log showing which user performed critical actions (invoice generation, FSSAI lab approval, container seal verification) with timestamp and facility.
   - **Significance:** Required for financial audits, ISO/FSSAI traceability, and internal fraud prevention.
2. **`VISITS` (`ReportsView` -> `VISITS` tab):**
   - **Definition & Use:** Records Buyer Visits and Third-Party Quality/Compliance Audits (`ISO 22000`, `HACCP`, `SGS`, buyer factory visits) with lead auditor, scope, grade (`GRADE A`), and findings.
   - **Significance:** Proves compliance readiness when onboarding strict EU, US, or GCC buyers.
3. **`DRIVER ENTRY` (`DriverEntryView.jsx`):**
   - **Definition & Use:** Fleet haulage log for company/contracted truck drivers.
   - **Working Flow (SOP):** Driver or Transport Coordinator clicks **NEW DRIVER ENTRY** -> enters Trip Date, Driver Name, Truck Plate No, Container No, BL No, Route (`Origin -> Port Terminal`), Cargo summary, and Trip Expense (`USD`) -> filters status (`IN_TRANSIT`, `DELIVERED`, `PENDING_GATE_IN`) -> exports CSV log.
   - **Significance:** Gives drivers their own clean mobile-friendly trip screen (`DRIVER` role sees ONLY self-service/driver entry) and ties haulage costs directly to container numbers.

---

## 10. Module 7: `HR MANAGEMENT` & `EMPLOYEE PORTAL`

Located under `HR MANAGEMENT` in the left sidebar. Manages the entire **Hire-to-Retire** lifecycle.

1. **`HR DASHBOARD` (`HrDashboard.jsx`):**
   - **Use:** Live headcount across branches, daily attendance status (`Present`, `Late`, `Leave`, `Absent`), and department distribution.
2. **`EMPLOYEES` (`EmployeeList.jsx`, `EmployeeProfile.jsx`, `DocumentGeneratorModal.jsx`):**
   - **Definition:** Central staff master database (`Employee Code`, `Designation`, `Department`, `Branch`, `Join Date`, `Status`).
   - **`EmployeeProfile` (8 Detailed Tabs):** `Overview`, `Attendance`, `Leave History`, `Payroll`, `Onboarding` (IT/contract/training checklist), `Compliance & Health` (ISO 22000/HACCP food-safety fitness & medical expiry), `Exit & Settlement` (IT/Finance/Admin clearances + F&F settlement trigger), `Employment History` (promotions/transfers), plus **Document Generator** (`Offer Letter`, `Experience Letter`, etc.).
   - **Sub-Modules under `EMPLOYEES` Accordion:**
     - **`PERFORMANCE & OKRS` (`PerformanceView.jsx` — Tabs: `GOALS`, `REVIEWS`, `MATRIX`):** Tracks quarterly **OKRs** (`Goals`), weighted Competency + Potential appraisals (`40% OKR + 25% Quality + 20% Collaboration + 15% Innovation`), and a visual **9-Box Talent Matrix** (`Top Performer` down to `Developing`).
     - **`RECRUITMENT` (`RecruitmentView.jsx` — Tabs: `JOB_REQUISITIONS`, `CANDIDATE_PIPELINE`):** Manages approved Job Requisitions (budget, min experience, branch) and moves applicants across hiring stages (`APPLIED -> SHORTLISTED -> INTERVIEW -> OFFER -> JOINED`).
3. **`ATTENDANCE` (`AttendanceView.jsx` — 7 Sub-Tabs):**
   - `WEEKLY_TIMESHEETS`: Project/charge-code weekly hour sheets with manager approval & automatic >40h overtime bridging.
   - `DAILY_LOGS`: Live clock-in/clock-out logs (`BIOMETRIC_DEVICE`, `MOBILE_GEO`, `DESKTOP_PUNCH`).
   - `REGULARIZATIONS`: Missed punch / field-duty correction requests with approval.
   - `SHIFT_ROSTER`: Assign morning/rotational shifts per staff member.
   - `LEAVE_MGMT`: Leave balance check + Approve/Reject employee leave requests.
   - `HOLIDAY_CAL`: Branch-specific National & Company Holiday setup.
   - `OVERTIME`: Extra-hours logging and manager approval feeding directly into Payroll.
4. **`PAYROLL` (`PayrollView.jsx` — 4 Sub-Tabs):**
   - `SALARY_SLIPS`: Generates monthly salary slips (automatically excluding `SETTLED` exits and respecting joining-month rules).
   - `CTC_MASTER`: Configures each employee's Salary Structure (`Basic`, `HRA`, `Transport`, `Medical`, `Special Allowance`, `PF`, `Professional Tax`).
   - `PAYROLL_RUNS`: Monthly batch generation -> Manager/CFO **Approve Run** -> **Disburse** (marks slips `PAID`) -> **Download Bank Transfer CSV** formatted by branch bank (`Vietcombank`, `SBI`, `Techcombank`, `Emirates NBD`).
   - `FNF_SETTLEMENTS`: Full & Final exit settlement calculations (unpaid salary days + leave encashment - loans).
5. **`ASSETS` (`AssetManagement.jsx` — 2 Sub-Tabs: `assets`, `types`):**
   - Tracks company laptops, lab instruments, vehicles (`Asset Types`, depreciation rate, branch, allocated employee vs in-stock status).
   - **Significance:** Stops equipment loss when employees leave (clearance checks whether assets were returned!).
6. **`EMPLOYEE PORTAL` (`EmployeePortal.jsx` — Self-Service Desk for `EMPLOYEE` / `DRIVER`):**
   - 6 focused personal tabs: `WEEKLY TIMESHEET & HOURS`, `OVERTIME LOGS & CLAIMS`, `LEAVE BALANCES & APPLICATIONS`, `SALARY STRUCTURE & PAYSLIPS`, `FOOD SAFETY & ISO 22000 HEALTH`, and `RESIGNATION`.
   - Protected by **Anti-IDOR backend enforcement**: employees can view/submit ONLY their own records and cannot access other staff salaries or admin modules.

---

## 11. Module 8: `TASK MANAGEMENT`

Located under `TASK MANAGEMENT` in the left sidebar (`TodoPlanner.jsx` & `RealtimeCalendar.jsx`).

1. **`TODO DASHBOARD`:** Operations Kanban/list board across departments (`Operations`, `Compliance`, `HR & Payroll`, `Maintenance`, `Finance`) with Priorities (`URGENT`, `HIGH`, `MEDIUM`, `LOW`).
2. **`MY DAY`:** Focused daily checklist organizing tasks into time slots (`Morning Focus`, `Afternoon Operations`, `Wrap-up & Audits`).
3. **`NEXT 7 DAYS`:** Upcoming weekly lookahead to prevent missed shipment or compliance deadlines.
4. **`WORKSPACE`:** Collaborative task execution supporting explicit **`Hold Reasons`** (*Awaiting Client Response*, *Awaiting 3rd Party Docs*, *Blocked by Upstream Dependency*), **`Resolution Codes`**, and comment threads.
5. **`MY CALENDER`:** Interactive company & operational calendar auto-syncing corporate Holidays alongside scheduled meetings, audits, and container deadlines.

---

## 12. Module 9: `MASTER` (Foundation Data Registries)

**Rule:** Set up Master records **before** creating any orders or payments so staff pick standardized records from dropdowns instead of typing conflicting spellings.

1. **`BUYERS` / `SUPPLIERS` / `BROKERS` (`PartnersView.jsx`):**
   - Central directory of trade counterparties with **KYC Status** (`VERIFIED`, `PENDING`, `REJECTED`), **Partner Tier** (`TIER_1`, `TIER_2`), **Credit Limit**, **Payment Terms**, Country, and Contact info.
2. **`PRODUCTS` (`ProductCatalog.jsx`):**
   - SKU master with Category (`Whole Spices`, `Commodities & Grains`, `Animal Feed Ingredients`), Grade (`550 G/L`, `8mm+`, `5% Broken`), Origin, Packaging spec, Current Stock (`MT`), and Benchmark Price (`USD/MT`). Plus shortcut to `Stock & Lots`.
3. **`MASTERS` (`MastersAdminView.jsx` — 17 Administrative Registries):**
   - `COMPANY PROFILE`: Legal entity names, addresses, tax/registration codes printed on PIs and POs.
   - `BRANCH`: Facility hubs (e.g., Hanoi HQ, Kochi Terminal, Hai Phong Hub, Dubai Office).
   - `VENDORS`: Non-commodity service vendors.
   - `WAREHOUSE` & `LOCATION`: Physical storage warehouses and aisle/cold-room zones.
   - `TRANSPORTERS`: Logistics & trucking partners.
   - `QC PARTY`: External inspection agencies (SGS, Intertek) & internal QA labs.
   - `NOTIFY PARTY`: Consignee notify contacts required on Bills of Lading.
   - `EXPENSE CATEGORY` & `PAYMENT PAYEE`: Standardized expense heads and recurring payees.
   - `PORTMASTERS` & `COUNTRY`: Standardized sea/air loading & discharge ports and destination countries.
   - `BANKS`: Beneficiary & company bank accounts (`SWIFT`/`IFSC`/Account No) shown on PIs & used in payroll bank files.
   - `MODULES / GLOBAL SETTINGS`, `COMMON PAGES` (reusable contract clauses/terms), `ACCESS LOGS`, `USERS`.

---

## 13. Module 10: `USER MANAGEMENT` (RBAC Security & Access Control)

Located under `USER MANAGEMENT` -> **`PERMISSIONS`**, **`ROLES`**, **`USERS`** (`UserManagementView.jsx`).

### Why User Management Is Required
In a company with 60–200 employees, **every user must see only what their job requires**. Both the **UI** (`rbac.js`) and the **Backend API** (`deps.py` JWT + `require_permissions(...)`) enforce these rules—unauthorized API requests are blocked with `401 Unauthorized` or `403 Forbidden`.

### Sub-Module 1: `PERMISSIONS` (`PERMISSION LIST`)
- **Definition:** The master catalog of `400+` granular action rights across 12 modules (`REPORTS`, `EXPORT PROCESS`, `IMPORT PROCESS`, `ACCOUNTS`, `DRIVER ENTRY`, `USER MANAGEMENT`, `DASHBOARD`, `QC & INSPECTION`, `WAREHOUSE`, `HR MANAGEMENT`, `TASK MANAGEMENT`, `MASTERS`).
- **Naming Pattern:** `<FEATURE>_<ACTION>` (e.g., `EXPORTPURCHASEORDERS_APPROVE_ACCESS`, `EMPLOYEES_SALARY_ACCESS`, `DRIVERENTRIES_ACCESS_OWN`).
- **Working Flow (SOP):**
  1. Open `USER MANAGEMENT -> PERMISSIONS`.
  2. Search by ID, Title, Module, or Display Label, filter by Module/Action, or export CSV.
  3. Click **Eye** to inspect which Roles currently hold a permission, **Pencil** to edit (renaming cascades automatically to Roles), **Trash** to remove custom permissions (core security permissions are protected against deletion), or **ADD PERMISSION** to register a new action (instantly synced to `ROLES`).

### Sub-Module 2: `ROLES` (`ROLE LIST`)
- **Definition:** Named job-function templates grouping permissions for each department.
- **16 Built-in Enterprise Roles:**
  - **Executive / Admin:** `ADMIN`, `IV_ADMIN` (unrestricted full system control)
  - **Finance:** `CFO`, `ACCOUNTANT`, `ACCOUNT_EXPENSE`, `ACCOUNT_PAYMENT`
  - **Commercial & Procurement:** `SALES`, `PURCHASE`, `IMPORT_PURCHASE`, `IMPORT` (`IMPORT_MANAGER`)
  - **Logistics, Quality & Storage:** `OPERATIONS`, `WAREHOUSE` (`WAREHOUSE_MANAGER`), `QC`, `DRIVER`
  - **Workforce:** `HR`, `EMPLOYEE` (Self-Service only)
- **Working Flow (SOP):**
  1. Click **ADD ROLE** (or **Pencil** on an existing role) -> enter Title & Department -> check/uncheck permissions by module -> Save.
  2. Permission changes apply to backend API checks on next request and refresh in user sessions.

### Sub-Module 3: `USERS` (`USERS` Directory & Bulk Onboarding)
- **Definition:** Login accounts linking real employees (`employee_id`) to their **Primary Role**, optional **Secondary Roles** (comma-separated for cross-department managers), **Parent Head** (reporting hierarchy), and **Status** (`ACTIVE` / `INACTIVE`).
- **Working Flow (SOP):**
  1. **Single User:** Click **ADD USER** -> enter Name, Email, Password, Primary Role, Secondary Roles, Department, Parent Head, Status -> Save.
  2. **Bulk Onboarding (60–200 Staff in Seconds):** Click **IMPORT CSV / EXCEL** -> upload/paste `Name,Email,Parent Head,Roles,Status` CSV -> click **IMPORT & ASSIGN ROLES**.
  3. **Instant Offboarding Lockout:** When an employee leaves, change Status to `INACTIVE` -> backend immediately blocks their login and active Bearer tokens (`403 User account is INACTIVE`).
  4. **Verification (`Test Role`):** Admins can click **Test Role** next to any user in development/admin mode to verify their exact sidebar and screen boundaries before issuing credentials.

---

## Appendix: Quick Role-to-Module Responsibility Matrix

| Role | Daily Screens Used | Primary Operational Responsibility | Blocked From |
| :--- | :--- | :--- | :--- |
| **`ADMIN` / `IV_ADMIN`** | All Modules + `USER MANAGEMENT` | System governance, users, roles, permissions, master oversight | — |
| **`SALES`** | `DASHBOARDS`, `BUYERS`, `PROFORMA INVOICE`, `SALES ORDERS`, `VISITS` | Quoting buyers, confirming PIs, managing buyer relationships | Payroll, Purchase Approvals, User Management |
| **`PURCHASE` / `IMPORT_PURCHASE`** | `PURCHASE ORDERS`, `PI FOR PURCHASE`, `PRODUCTION PLAN`, `SUPPLIERS` | Sourcing goods, issuing/approving POs, supplier onboarding | Payroll, CFO Treasury Ledgers, Admin Security |
| **`QC`** | `QC INSPECTION`, `PRODUCTS`, `REPORTS`, `EMPLOYEE PORTAL` | Inspecting cargo moisture/grading, loading QC clearance | Finance, Sales Pricing, HR Payroll |
| **`WAREHOUSE`** | `WAREHOUSE INVENTORY` (GRN, Stock, Delivery, Returns, Damage) | Physical stock counts, GRN receipts, warehouse dispatches | Payroll, Financial Approvals, User Management |
| **`OPERATIONS`** | `CONTAINER BOOKING`, `BL MANIFEST`, `ORDER EXECUTION`, `AWB / FINAL DOCS` | Vessel booking, stuffing, customs documents, execution milestones | HR Salaries, Admin Security |
| **`DRIVER`** | `DRIVER ENTRY`, `EMPLOYEE PORTAL` | Logging container haulage trips, trip expenses, own hours/leaves | All Trade Pricing, Finance, Payroll, Other Staff Data |
| **`ACCOUNT_EXPENSE` / `ACCOUNT_PAYMENT` / `ACCOUNTANT` / `CFO`** | `ACCOUNTS`, `TRANSACTIONS`, `FINANCE`, `BUYER AGING` | Approving expenses, PI/PO advances, trucking/container payments, GL & Aging | User Role Administration (unless Admin) |
| **`HR`** | `HR DASHBOARD`, `EMPLOYEES`, `ATTENDANCE`, `PAYROLL`, `RECRUITMENT`, `PERFORMANCE`, `ASSETS` | Hiring, attendance, leave/OT approvals, salary runs, F&F exits | Trade Contracts, Container Logistics, Admin Security |
| **`EMPLOYEE`** | `EMPLOYEE PORTAL`, `MY DAY`, `TODO`, `MY CALENDER` | Own timesheets, clock-in, leave applications, own salary slips & expenses | Company Trade, Finance Ledgers, Other Employees' HR Data |
