import React, { useState, useEffect } from 'react';
import {
  Home,
  ShoppingCart,
  FileText,
  DollarSign,
  BarChart2,
  Handshake,
  Users,
  User,
  UserPlus,
  Fingerprint,
  Receipt,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Boxes,
  ListChecks,
  Car,
  Gauge,
  Calendar,
  CalendarCheck,
  CalendarDays,
  Building2,
  ShieldCheck,
  Ship,
  FileSpreadsheet,
  Warehouse,
  UserCheck,
  CheckSquare,
  Sun,
  UserCog,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

function SectionDivider({ label, isCollapsed }) {
  if (isCollapsed) {
    return <div className="my-2 mx-3 border-t border-slate-200/80" />;
  }
  return (
    <div className="flex items-center space-x-2 pt-3 pb-1.5 pr-3 select-none">
      <span className="w-3 h-[1px] bg-slate-300 shrink-0" />
      <span className="text-[10px] font-bold uppercase tracking-[0.09em] text-slate-400">
        {label}
      </span>
    </div>
  );
}

function SoliexBrandLogo({ isCollapsed }) {
  return (
    <div className="flex items-center justify-center space-x-2.5">
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#38BDF8] via-[#0284C7] to-[#2563EB] flex items-center justify-center shadow-sm ring-2 ring-sky-100 shrink-0 transition-transform duration-200 group-hover:scale-105">
        <svg
          viewBox="0 0 36 36"
          className="w-5 h-5"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Soliexlifesciences Logo"
        >
          <path
            d="M11 11.5C11 9.5 13 8 16.5 8C19.5 8 21.5 9.4 22 11.2M22 21.5C22 24 19.5 25.5 16 25.5C12.5 25.5 10.5 24 10 22M11 11.5C11 16 22 15.5 22 21.5"
            stroke="white"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M19 10V26H27"
            stroke="#BAE6FD"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!isCollapsed && (
        <div className="flex flex-col text-left leading-tight">
          <span className="text-[14px] font-display font-extrabold tracking-tight bg-gradient-to-r from-[#0369A1] via-[#0284C7] to-[#2563EB] bg-clip-text text-transparent">
            Soliexlifesciences
          </span>
          <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-sky-600/80 mt-0.5">
            ENTERPRISE ERP
          </span>
        </div>
      )}
    </div>
  );
}

export default function Sidebar({
  activeTab,
  activeSubTab,
  onSelectTab,
  isCollapsed,
  onToggleCollapse,
}) {
  const { user, normalizedRole, canAccessTab, hasPermission, hasAnyPermission } = useAuth();
  const isInactiveUser = String(user?.status || 'ACTIVE').toUpperCase() === 'INACTIVE';
  const isAdmin =
    !isInactiveUser &&
    (normalizedRole === 'ADMIN' ||
      normalizedRole === 'IV_ADMIN' ||
      String(user?.secondary_roles || '')
        .toUpperCase()
        .split(',')
        .map((s) => s.trim())
        .some((s) => s === 'ADMIN' || s === 'IV_ADMIN'));
  const isMinimalSelfService =
    !isInactiveUser &&
    !isAdmin &&
    ['EMPLOYEE', 'DRIVER'].includes(normalizedRole) &&
    !String(user?.secondary_roles || '').trim();

  const isAllowed = (perms) => {
    if (isInactiveUser) return false;
    if (isAdmin) return true;
    if (!perms || perms.length === 0) return true;
    return hasAnyPermission(perms);
  };

  // Start clean & compact matching the 3 reference snips; auto-expand active group when clicked
  const [openDropdowns, setOpenDropdowns] = useState({
    import: false,
    export: false,
    transactions: false,
    accounts: false,
    reports: false,
    employees: false,
    attendance: false,
    payroll: false,
    assets: false,
    workspace: false,
    products: false,
    masters: false,
    user_mgmt: activeTab === 'user_mgmt',
  });

  useEffect(() => {
    if (activeTab === 'user_mgmt') {
      setOpenDropdowns((prev) => ({ ...prev, user_mgmt: true }));
    } else if (activeTab === 'masters') {
      setOpenDropdowns((prev) => ({ ...prev, masters: true }));
    } else if (activeTab === 'transactions') {
      setOpenDropdowns((prev) => ({ ...prev, transactions: true }));
    } else if (activeTab === 'accounts') {
      setOpenDropdowns((prev) => ({ ...prev, accounts: true }));
    }
  }, [activeTab]);

  const [openNested, setOpenNested] = useState({
    imp_purchase: true,
    imp_operation: false,
    imp_sales: false,
    imp_inventory: false,
    imp_account: false,
    exp_sales: true,
    exp_purchase: true,
    exp_qc: false,
    exp_ops: false,
    exp_accounts: false,
    acc_export: true,
    acc_import: false,
  });

  const toggleDropdown = (key, e) => {
    if (e) e.stopPropagation();
    if (isCollapsed) onToggleCollapse();
    setOpenDropdowns((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleNested = (key, e) => {
    if (e) e.stopPropagation();
    if (isCollapsed) onToggleCollapse();
    setOpenNested((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleItemClick = (tabId, subTabId = null) => {
    if (isCollapsed) onToggleCollapse();
    onSelectTab(tabId, subTabId);
  };

  // ─── TRANSACTION SUBMENUS ───────────────────────────────────────
  const importSections = [
    { id: 'import_dashboard', label: 'DASHBOARD', icon: BarChart2, target: 'import_dashboard', subTab: null, isLeaf: true, perms: ['IMPORTDASHBOARDS_ACCESS'] },
    { id: 'imp_purchase', label: 'PURCHASE', icon: ShoppingCart, isLeaf: false, items: [{ id: 'imp_po', label: 'PURCHASE ORDER', target: 'procurement', subTab: 'purchase_orders', perms: ['IMPORTPURCHASEORDERS_ACCESS', 'EXPORTPURCHASEORDERS_ACCESS'] }] },
    {
      id: 'imp_operation',
      label: 'OPERATION',
      icon: Ship,
      isLeaf: false,
      items: [
        { id: 'imp_exec', label: 'EXECUTION', target: 'operations', subTab: 'executions', perms: ['ORDEREXECUTIONS_ACCESS', 'IMPORTEXECUTIONS_ACCESS'] },
        { id: 'imp_doc', label: 'DOCUMENT SUBMISSION', target: 'operations', subTab: 'documents', perms: ['ORDERDOCUMENTSUBMISSIONS_ACCESS', 'IMPORTDOCUMENTSUBMISSIONS_ACCESS'] },
      ],
    },
    {
      id: 'imp_sales',
      label: 'SALES',
      icon: FileText,
      isLeaf: false,
      items: [
        { id: 'imp_claim', label: 'DELIVERY CLAIM', target: 'operations', subTab: 'claims', perms: ['EXPORTINVOICECLAIMS_ACCESS', 'IMPORTCLAIMS_ACCESS'] },
        { id: 'imp_del_note', label: 'DELIVERY NOTE', target: 'inventory', subTab: 'delivery_note', perms: ['WHDELIVERIES_ACCESS'] },
        { id: 'imp_invoice', label: 'SALES INVOICE', target: 'finance', subTab: 'invoices', perms: ['ACCOUNTRECEIVABLES_ACCESS', 'SALESORDERS_ACCESS'] },
      ],
    },
    {
      id: 'imp_inventory',
      label: 'INVENTORY',
      icon: Warehouse,
      isLeaf: false,
      items: [
        { id: 'imp_stock', label: 'CURRENT STOCK & LOTS', target: 'inventory', subTab: 'stock', perms: ['WAREHOUSES_ACCESS', 'STOCKLOTS_ACCESS'] },
        { id: 'imp_stock_in', label: 'STOCK IN (GRN)', target: 'inventory', subTab: 'stock_in', perms: ['STOCKIN_GRN_ACCESS'] },
        { id: 'imp_wh_delivery', label: 'WH DELIVERY', target: 'inventory', subTab: 'delivery', perms: ['WHDELIVERIES_ACCESS'] },
        { id: 'imp_wh_return', label: 'WH DELIVERY RETURN', target: 'inventory', subTab: 'returns', perms: ['WHDELIVERYRETURNS_ACCESS'] },
        { id: 'imp_wh_note', label: 'WH DELIVERY NOTE', target: 'inventory', subTab: 'delivery_note', perms: ['WHDELIVERIES_ACCESS'] },
        { id: 'imp_damage', label: 'WAREHOUSE DAMAGE & LOSS', target: 'inventory', subTab: 'damages', perms: ['WHDAMAGELOSS_ACCESS'] },
      ],
    },
    {
      id: 'imp_account',
      label: 'ACCOUNT',
      icon: DollarSign,
      isLeaf: false,
      items: [
        { id: 'imp_cr_note', label: 'IMPORT CREDIT NOTE', target: 'finance', subTab: 'notes', perms: ['ACCOUNTRECEIVABLES_ACCESS', 'ACCOUNTPAYABLES_ACCESS'] },
        { id: 'imp_dr_note', label: 'IMPORT DEBIT NOTE', target: 'finance', subTab: 'notes', perms: ['ACCOUNTRECEIVABLES_ACCESS', 'ACCOUNTPAYABLES_ACCESS'] },
        { id: 'imp_pay', label: 'IMPORT PAYMENTS', target: 'finance', subTab: 'payments', perms: ['ACCOUNTPAYABLES_ACCESS', 'PAYMENTLEDGERS_ACCESS'] },
        { id: 'imp_supp_pay', label: 'SUPPLIER PAYMENTS', target: 'finance', subTab: 'payments', perms: ['ACCOUNTPAYABLES_ACCESS', 'PAYMENTLEDGERVENDORS_ACCESS'] },
        { id: 'imp_ledger', label: 'LEDGER SUPPLIER', target: 'finance', subTab: 'general_ledger', perms: ['PAYMENTLEDGERS_ACCESS', 'PAYMENTLEDGERVENDORS_ACCESS'] },
      ],
    },
    { id: 'imp_expense', label: 'EXPENSE', icon: Receipt, target: 'masters', subTab: 'expense_categories', isLeaf: true, perms: ['EXPENSECATEGORYS_ACCESS'] },
    { id: 'imp_reports', label: 'REPORTS', icon: BarChart2, target: 'reports', subTab: null, isLeaf: true, perms: ['REPORTS_ACCESS'] },
  ];

  const exportSections = [
    { id: 'exp_sales_dash', label: 'SALES DASHBOARD', icon: BarChart2, target: 'main', subTab: null, isLeaf: true, perms: ['EXPORTSALESDASHBOARDS_ACCESS', 'EXPORTDASHBOARDS_ACCESS'] },
    { id: 'exp_purch_dash', label: 'PURCHASE DASHBOARD', icon: ShoppingCart, target: 'procurement', subTab: 'dashboard', isLeaf: true, perms: ['EXPORTPURCHASEDASHBOARDS_ACCESS'] },
    { id: 'exp_ops_dash', label: 'OPERATION DASHBOARD', icon: Ship, target: 'operations', subTab: 'executions', isLeaf: true, perms: ['EXPORTOPERATIONDASHBOARDS_ACCESS'] },
    { id: 'exp_admin_dash', label: 'ADMIN DASHBOARD', icon: Home, target: 'main', subTab: null, isLeaf: true, perms: ['ROLES_ACCESS'] },
    {
      id: 'exp_sales',
      label: 'SALES',
      icon: FileText,
      isLeaf: false,
      items: [
        { id: 'exp_pi', label: 'PROFORMA INVOICE', target: 'proforma_invoice', subTab: 'list', badge: 19, perms: ['EXPORTPIS_ACCESS', 'EXPORTPIS_CREATE'] },
        { id: 'exp_pi_confirm', label: 'PI CONFIRM', target: 'proforma_invoice', subTab: 'confirm', perms: ['EXPORTPIS_CONFIRM_ACCESS', 'EXPORTPIS_ACCESS'] },
        { id: 'exp_so', label: 'SALES ORDERS', target: 'finance', subTab: 'sales_orders', perms: ['SALESORDERS_ACCESS'] },
      ],
    },
    {
      id: 'exp_purchase',
      label: 'PURCHASE',
      icon: ShoppingCart,
      isLeaf: false,
      items: [
        { id: 'exp_pi_purchase', label: 'PI FOR PURCHASE', target: 'procurement', subTab: 'pi_purchase', perms: ['EXPORTPIPURCHASES_ACCESS'] },
        { id: 'exp_po', label: 'PURCHASE ORDER', target: 'procurement', subTab: 'purchase_orders', perms: ['EXPORTPURCHASEORDERS_ACCESS', 'EXPORTPURCHASEORDERS_ACCESS_OWN'] },
        { id: 'exp_prod_plan', label: 'PRODUCTION PLAN', target: 'procurement', subTab: 'production_plan', perms: ['EXPORTPRODUCTIONS_ACCESS', 'EXPORTCONFIRMPRODUCTIONS_ACCESS'] },
      ],
    },
    {
      id: 'exp_qc',
      label: 'QC',
      icon: ShieldCheck,
      isLeaf: false,
      items: [
        { id: 'exp_qc_inspect', label: 'QC INSPECTION', target: 'masters', subTab: 'qc_parties', perms: ['EXPORTLOADINGQCS_ACCESS'] },
        { id: 'exp_qc_reports', label: 'QC REPORTS', target: 'reports', subTab: null, perms: ['EXPORTLOADINGQCS_ACCESS'] },
      ],
    },
    {
      id: 'exp_ops',
      label: 'OPERATIONS',
      icon: Ship,
      isLeaf: false,
      items: [
        { id: 'exp_booking', label: 'CONTAINER BOOKING', target: 'export', subTab: 'SHIPMENTS', perms: ['EXPORTCONTAINERBOOKS_ACCESS', 'EXPORTCONTAINERBOOKS_ACCESS_OWN'] },
        { id: 'exp_bl', label: 'BL MANIFEST', target: 'export', subTab: 'SHIPMENTS', perms: ['EXPORTINVOICES_ACCESS', 'ORDEREXECUTIONS_ACCESS'] },
        { id: 'exp_tracking', label: 'SHIPPING TRACKING', target: 'export', subTab: 'CONTAINERS', perms: ['EXPORTDISPATCHPLANS_ACCESS', 'EXPORTCONTAINERBOOKS_ACCESS'] },
        { id: 'exp_loading', label: 'LOADING & PACKING', target: 'operations', subTab: 'loading', perms: ['EXPORTINVOICEPACKINGS_ACCESS', 'EXPORTLOADINGQCS_ACCESS', 'ORDEREXECUTIONS_ACCESS'] },
      ],
    },
    { id: 'exp_final_doc', label: 'FINAL DOCUMENT', icon: FileText, target: 'operations', subTab: 'documents', isLeaf: true, perms: ['ORDERDOCUMENTSUBMISSIONS_ACCESS', 'EXPORTINVOICES_ACCESS'] },
    { id: 'exp_awb_doc', label: 'AWB DOCUMENT', icon: FileSpreadsheet, target: 'operations', subTab: 'documents', isLeaf: true, perms: ['EXPORTINVOICEAWBDOCUMENTS_ACCESS'] },
  ];

  const transactionItems = [
    { id: 'tx_ledger', label: 'LEDGER', target: 'transactions', subTab: 'GENERAL', perms: ['PAYMENTLEDGERS_ACCESS'] },
    { id: 'tx_emp_ledger', label: 'EMPLOYEE LEDGER', target: 'transactions', subTab: 'EMPLOYEE', perms: ['PAYMENTLEDGEREMPLOYEES_ACCESS'] },
    { id: 'tx_vnd_ledger', label: 'VENDOR LEDGER', target: 'transactions', subTab: 'VENDOR', perms: ['PAYMENTLEDGERVENDORS_ACCESS'] },
    { id: 'tx_byr_ledger', label: 'BUYER LEDGER', target: 'transactions', subTab: 'BUYER', perms: ['PAYMENTLEDGERBUYERS_ACCESS'] },
    { id: 'tx_sup_ledger', label: 'SUPPLIER LEDGER', target: 'transactions', subTab: 'SUPPLIER', perms: ['PAYMENTLEDGERVENDORS_ACCESS', 'ACCOUNTPAYABLES_ACCESS'] },
    { id: 'tx_emp_expense', label: 'EMPLOYEE EXPENSE', target: 'transactions', subTab: 'EMPLOYEE_EXPENSE', badge: 1, perms: ['EXPENSES_ACCESS'] },
    { id: 'tx_off_expense', label: 'OFFICE EXPENSE', target: 'transactions', subTab: 'OFFICE_EXPENSE', perms: ['EXPENSEOFFICES_ACCESS'] },
    { id: 'tx_sal_payment', label: 'SALARY PAYMENT', target: 'transactions', subTab: 'SALARY_PAYMENT', perms: ['PAYROLLSALARYPAYMENTS_ACCESS', 'PAYROLLSALARYS_ACCESS'] },
  ];

  const accountsSections = [
    {
      id: 'acc_import',
      label: 'IMPORT',
      isLeaf: false,
      items: [
        { id: 'acc_imp_exp', label: 'EXPENSE', target: 'accounts', subTab: 'IMPORT_EXPENSE', perms: ['EXPENSES_ACCESS', 'EXPENSEOFFICES_ACCESS', 'ACCOUNTS_EXPORT_EXPENSES_ACCESS'] },
        { id: 'acc_imp_pay', label: 'IMPORT PAYMENTS', target: 'accounts', subTab: 'IMPORT_PAYMENTS', perms: ['ACCOUNTPAYABLES_ACCESS', 'ACCOUNTS_EXPORT_ALL_PAYMENT_ACCESS'] },
      ],
    },
    {
      id: 'acc_export',
      label: 'EXPORT',
      isLeaf: false,
      items: [
        { id: 'acc_exp_expense', label: 'EXPENSE', target: 'accounts', subTab: 'EXPORT_EXPENSE', perms: ['ACCOUNTS_EXPORT_EXPENSES_ACCESS', 'EXPORTPIEXPENSES_ACCESS'] },
        { id: 'acc_exp_rec', label: 'INVOICE RECEIVABLE', target: 'accounts', subTab: 'INVOICE_RECEIVABLE', perms: ['ACCOUNTS_EXPORT_INVOICE_RECEIVABLE_ACCESS', 'ACCOUNTRECEIVABLES_ACCESS'] },
        { id: 'acc_exp_adv_pi', label: 'ADVANCE PAYMENT PI', target: 'accounts', subTab: 'ADVANCE_PAYMENT_PI', perms: ['ACCOUNTS_EXPORT_ADVANCE_PAYMENT_PI_ACCESS'] },
        { id: 'acc_exp_pur_pay', label: 'PURCHASE PAYABLE', target: 'accounts', subTab: 'PURCHASE_PAYABLE', perms: ['ACCOUNTS_EXPORT_PURCHASE_PAYABLE_ACCESS', 'ACCOUNTPAYABLES_ACCESS'] },
        { id: 'acc_exp_adv_po', label: 'ADVANCE PAYMENT PO', target: 'accounts', subTab: 'ADVANCE_PAYMENT_PO', perms: ['ACCOUNTS_EXPORT_ADVANCE_PAYMENT_PO_ACCESS'] },
        { id: 'acc_exp_truck', label: 'TRUCKING PAYMENT', target: 'accounts', subTab: 'TRUCKING_PAYMENT', perms: ['ACCOUNTS_EXPORT_TRUCKING_PAYMENT_ACCESS'] },
        { id: 'acc_exp_cnt', label: 'CONTAINER PAYMENT', target: 'accounts', subTab: 'CONTAINER_PAYMENT', perms: ['ACCOUNTS_EXPORT_CONTAINER_PAYMENT_ACCESS'] },
        { id: 'acc_exp_all', label: 'ALL PAYMENT', target: 'accounts', subTab: 'ALL_PAYMENT', perms: ['ACCOUNTS_EXPORT_ALL_PAYMENT_ACCESS'] },
      ],
    },
  ];

  const masterSections = [
    { id: 'company_profile', label: 'COMPANY PROFILE', target: 'masters', subTab: 'company_profile', perms: ['COMMON_MASTERS_ACCESS', 'EXPORTERS_ACCESS'] },
    { id: 'branches', label: 'BRANCH', target: 'masters', subTab: 'branches', perms: ['BRANCHS_ACCESS'] },
    { id: 'vendors', label: 'VENDORS', target: 'masters', subTab: 'vendors', perms: ['VENDORS_ACCESS'] },
    { id: 'warehouses', label: 'WAREHOUSE', target: 'masters', subTab: 'warehouses', perms: ['WAREHOUSES_ACCESS'] },
    { id: 'transporters', label: 'TRANSPORTERS', target: 'masters', subTab: 'transporters', perms: ['TRANSPORTERS_ACCESS'] },
    { id: 'qc_parties', label: 'QC PARTY', target: 'masters', subTab: 'qc_parties', perms: ['EXPORTLOADINGQCS_ACCESS'] },
    { id: 'notify_parties', label: 'NOTIFY PARTY', target: 'masters', subTab: 'notify_parties', perms: ['COMMON_MASTERS_ACCESS'] },
    { id: 'locations', label: 'LOCATION', target: 'masters', subTab: 'locations', perms: ['COMMON_MASTERS_ACCESS', 'BRANCHS_ACCESS'] },
    { id: 'expense_categories', label: 'EXPENSE CATEGORY', target: 'masters', subTab: 'expense_categories', perms: ['EXPENSECATEGORYS_ACCESS'] },
    { id: 'ports', label: 'PORTMASTERS', target: 'masters', subTab: 'ports', perms: ['PORTMASTERS_ACCESS'] },
    { id: 'payees', label: 'PAYMENT PAYEE', target: 'masters', subTab: 'payees', perms: ['PAYMENTPAYEES_ACCESS'] },
    { id: 'banks', label: 'BANKS', target: 'masters', subTab: 'banks', perms: ['BANKMASTERS_ACCESS'] },
    { id: 'modules', label: 'MODULES', target: 'masters', subTab: 'settings', perms: ['ROLES_ACCESS'] },
    { id: 'countries', label: 'COUNTRY', target: 'masters', subTab: 'countries', perms: ['COMMON_MASTERS_ACCESS'] },
  ];

  const visibleImportSections = importSections
    .map((sec) => (sec.isLeaf ? (isAllowed(sec.perms) ? sec : null) : { ...sec, items: sec.items.filter((s) => isAllowed(s.perms)) }))
    .filter((sec) => sec && (sec.isLeaf || sec.items.length > 0));

  const visibleExportSections = exportSections
    .map((sec) => (sec.isLeaf ? (isAllowed(sec.perms) ? sec : null) : { ...sec, items: sec.items.filter((s) => isAllowed(s.perms)) }))
    .filter((sec) => sec && (sec.isLeaf || sec.items.length > 0));

  const visibleMasterSections = masterSections.filter((sec) => isAllowed(sec.perms));
  const visibleTransactionItems = transactionItems.filter((sec) => isAllowed(sec.perms));
  const visibleAccountsSections = accountsSections
    .map((sec) => ({ ...sec, items: sec.items.filter((s) => isAllowed(s.perms)) }))
    .filter((sec) => sec.items.length > 0);

  const employeeMenuGroups = [
    {
      label: 'SELF-SERVICE & MY DESK',
      items: [
        { id: 'employee_portal', label: 'MY HOURS & PORTAL', icon: UserCheck },
        { id: 'todo', label: 'TODO DASHBOARD', icon: CheckSquare },
        { id: 'calendar', label: 'MY CALENDER', icon: Calendar },
        { id: 'my_day', label: 'MY DAY', icon: Sun },
        { id: 'driver_entry', label: 'DRIVER ENTRY', icon: Car },
      ],
    },
    {
      label: 'WORKFORCE DIRECTORY',
      items: [{ id: 'employees', label: 'EMPLOYEES', icon: Users }],
    },
  ];

  const isImportActive =
    activeTab === 'import_dashboard' ||
    (activeTab === 'procurement' && activeSubTab === 'purchase_orders') ||
    (activeTab === 'operations' && ['executions', 'documents', 'claims'].includes(activeSubTab)) ||
    activeTab === 'inventory' ||
    (activeTab === 'finance' && ['notes', 'payments'].includes(activeSubTab));

  const isExportActive =
    activeTab === 'export' ||
    activeTab === 'proforma_invoice' ||
    (activeTab === 'finance' && activeSubTab === 'sales_orders');

  const showReportsSection = isAdmin || canAccessTab('reports') || canAccessTab('visits') || canAccessTab('driver_entry');
  const showHrSection = isAdmin || canAccessTab('hr_dashboard') || canAccessTab('employees') || canAccessTab('attendance') || canAccessTab('payroll') || canAccessTab('assets');
  const showTaskSection = isAdmin || canAccessTab('todo') || canAccessTab('my_day') || canAccessTab('next_7_days') || canAccessTab('workspace') || canAccessTab('calendar');
  const showMasterSection = isAdmin || canAccessTab('buyers') || canAccessTab('suppliers') || canAccessTab('brokers') || canAccessTab('products') || visibleMasterSections.length > 0;
  const showUserMgmtSection = isAdmin || hasPermission('PERMISSIONS_ACCESS') || hasPermission('ROLES_ACCESS') || hasPermission('USERS_ACCESS');

  const navItemClass = (isActive) =>
    `w-full flex items-center justify-between px-3 py-2 rounded-lg text-[12px] transition-all duration-150 ${
      isActive
        ? 'bg-[var(--erp-primary-soft)] text-[var(--erp-primary-text)] font-bold shadow-2xs border-l-[3px] border-[var(--erp-primary)]'
        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 font-medium'
    } ${isCollapsed ? 'justify-center px-2' : ''}`;

  const iconClass = (isActive) =>
    `w-[17px] h-[17px] shrink-0 transition-transform duration-150 ${
      isActive ? 'text-[var(--erp-primary)] scale-105' : 'text-[var(--erp-primary)] opacity-90'
    }`;

  return (
    <aside
      style={{ backgroundColor: 'var(--erp-sidebar-bg)', borderColor: 'var(--erp-border)' }}
      className={`fixed top-0 left-0 h-screen border-r z-50 flex flex-col transition-all duration-300 shadow-[2px_0_12px_rgba(15,23,42,0.03)] ${
        isCollapsed ? 'w-[72px]' : 'w-[258px]'
      }`}
    >
      {/* ─── 1. BRAND LOGO & CIRCULAR GREEN COLLAPSE HANDLE ─────────── */}
      <div className="h-[68px] flex items-center justify-between px-3.5 relative shrink-0 border-b border-slate-100/80">
        <button
          onClick={() => handleItemClick(isMinimalSelfService ? 'employee_portal' : 'main')}
          className="flex items-center justify-center group focus:outline-none"
          title="Soliexlifesciences ERP Home"
        >
          <SoliexBrandLogo isCollapsed={isCollapsed} />
        </button>

        <button
          onClick={onToggleCollapse}
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          style={{ backgroundColor: 'var(--erp-primary)' }}
          className="absolute -right-3 top-6 w-6 h-6 text-white rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-all z-20 border-2 border-white"
        >
          {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* ─── 2. SCROLLABLE NAVIGATION MATCHING 3 REFERENCE SNIPS ────── */}
      <nav className="flex-1 overflow-y-auto pb-4 px-2.5 space-y-0.5">
        {isInactiveUser && (
          <div className="p-3 m-1 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 space-y-1">
            <div className="text-[11px] font-black uppercase">Account Inactive</div>
            {!isCollapsed && (
              <p className="text-[10px] leading-relaxed text-rose-700">
                Status is <strong>INACTIVE</strong>. Access for <strong>{normalizedRole}</strong> is suspended.
              </p>
            )}
          </div>
        )}

        {!isInactiveUser && isMinimalSelfService && (
          employeeMenuGroups.map((group, idx) => (
            <div key={idx} className="space-y-0.5">
              <SectionDivider label={group.label} isCollapsed={isCollapsed} />
              {group.items
                .filter((it) => canAccessTab(it.id))
                .map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleItemClick(item.id)}
                      title={isCollapsed ? item.label : undefined}
                      className={navItemClass(isActive)}
                    >
                      <div className="flex items-center space-x-3 min-w-0">
                        <Icon className={iconClass(isActive)} />
                        {!isCollapsed && <span className="truncate tracking-wide uppercase text-[11.5px]">{item.label}</span>}
                      </div>
                    </button>
                  );
                })}
            </div>
          ))
        )}

        {!isInactiveUser && !isMinimalSelfService && (
          <>
            {/* ─── TOP ITEM: DASHBOARDS ─────────────────────────────── */}
            {(isAdmin || canAccessTab('main') || canAccessTab('import_dashboard')) && (
              <button
                onClick={() => handleItemClick('main')}
                title={isCollapsed ? 'DASHBOARDS' : undefined}
                className={navItemClass(activeTab === 'main')}
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <Home className={iconClass(activeTab === 'main')} />
                  {!isCollapsed && (
                    <span className="truncate tracking-wide uppercase text-[11.5px]">DASHBOARDS</span>
                  )}
                </div>
              </button>
            )}

            {/* ─── SECTION: TRANSACTION ─────────────────────────────── */}
            {(visibleImportSections.length > 0 ||
              visibleExportSections.length > 0 ||
              visibleTransactionItems.length > 0 ||
              visibleAccountsSections.length > 0) && (
              <div className="space-y-0.5">
                <SectionDivider label="TRANSACTION" isCollapsed={isCollapsed} />

                {/* IMPORT > */}
                {visibleImportSections.length > 0 && (
                  <div>
                    <button
                      onClick={(e) => toggleDropdown('import', e)}
                      title={isCollapsed ? 'IMPORT' : undefined}
                      className={navItemClass(isImportActive && !openDropdowns.import)}
                    >
                      <div className="flex items-center space-x-3 min-w-0">
                        <ShoppingCart className={iconClass(isImportActive || openDropdowns.import)} />
                        {!isCollapsed && <span className="truncate tracking-wide uppercase text-[11.5px]">IMPORT</span>}
                      </div>
                      {!isCollapsed && (
                        openDropdowns.import ? <ChevronDown className="w-3.5 h-3.5 text-slate-400" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </button>
                    {!isCollapsed && openDropdowns.import && (
                      <div className="mt-0.5 pl-2.5 pr-1 space-y-0.5 border-l-2 border-sky-200 ml-4 py-1">
                        {visibleImportSections.map((sec) => {
                          if (sec.isLeaf) {
                            const isLeafActive = activeTab === sec.target && (!sec.subTab || activeSubTab === sec.subTab);
                            return (
                              <button
                                key={sec.id}
                                onClick={() => handleItemClick(sec.target, sec.subTab)}
                                className={`w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-md text-[11px] font-semibold transition-all ${
                                  isLeafActive
                                    ? 'bg-sky-100/80 text-sky-950 font-bold'
                                    : 'text-slate-600 hover:bg-sky-50/70 hover:text-sky-800'
                                }`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isLeafActive ? 'bg-[#0284C7]' : 'bg-slate-400'}`} />
                                <span className="truncate">{sec.label}</span>
                              </button>
                            );
                          }
                          const isNestedOpen = !!openNested[sec.id];
                          return (
                            <div key={sec.id} className="space-y-0.5">
                              <button
                                onClick={(e) => toggleNested(sec.id, e)}
                                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[11px] font-semibold text-slate-700 hover:bg-sky-50/70"
                              >
                                <div className="flex items-center space-x-2">
                                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                                  <span>{sec.label}</span>
                                </div>
                                {isNestedOpen ? <ChevronDown className="w-3 h-3 text-slate-400" /> : <ChevronRight className="w-3 h-3 text-slate-400" />}
                              </button>
                              {isNestedOpen && (
                                <div className="pl-3.5 pr-1 space-y-0.5 border-l border-sky-100 ml-3">
                                  {sec.items.map((sub) => {
                                    const isSubActive = activeTab === sub.target && activeSubTab === sub.subTab;
                                    return (
                                      <button
                                        key={sub.id}
                                        onClick={() => handleItemClick(sub.target, sub.subTab)}
                                        className={`w-full flex items-center space-x-2 px-2 py-1.5 rounded text-[11px] font-medium transition-all ${
                                          isSubActive ? 'bg-sky-100 text-sky-950 font-bold' : 'text-slate-600 hover:bg-slate-100'
                                        }`}
                                      >
                                        <span className={`w-1 h-1 rounded-full ${isSubActive ? 'bg-[#0284C7]' : 'bg-slate-300'}`} />
                                        <span className="truncate">{sub.label}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* EXPORT > */}
                {visibleExportSections.length > 0 && (
                  <div>
                    <button
                      onClick={(e) => toggleDropdown('export', e)}
                      title={isCollapsed ? 'EXPORT' : undefined}
                      className={navItemClass(isExportActive && !openDropdowns.export)}
                    >
                      <div className="flex items-center space-x-3 min-w-0">
                        <FileText className={iconClass(isExportActive || openDropdowns.export)} />
                        {!isCollapsed && <span className="truncate tracking-wide uppercase text-[11.5px]">EXPORT</span>}
                      </div>
                      {!isCollapsed && (
                        openDropdowns.export ? <ChevronDown className="w-3.5 h-3.5 text-slate-400" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </button>
                    {!isCollapsed && openDropdowns.export && (
                      <div className="mt-0.5 pl-2.5 pr-1 space-y-0.5 border-l-2 border-sky-200 ml-4 py-1">
                        {visibleExportSections.map((sec) => {
                          if (sec.isLeaf) {
                            const isLeafActive = activeTab === sec.target && (!sec.subTab || activeSubTab === sec.subTab);
                            return (
                              <button
                                key={sec.id}
                                onClick={() => handleItemClick(sec.target, sec.subTab)}
                                className={`w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-md text-[11px] font-semibold transition-all ${
                                  isLeafActive ? 'bg-sky-100/80 text-sky-950 font-bold' : 'text-slate-600 hover:bg-sky-50/70'
                                }`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isLeafActive ? 'bg-[#0284C7]' : 'bg-slate-400'}`} />
                                <span className="truncate">{sec.label}</span>
                              </button>
                            );
                          }
                          const isNestedOpen = !!openNested[sec.id];
                          return (
                            <div key={sec.id} className="space-y-0.5">
                              <button
                                onClick={(e) => toggleNested(sec.id, e)}
                                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[11px] font-semibold text-slate-700 hover:bg-sky-50/70"
                              >
                                <div className="flex items-center space-x-2">
                                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                                  <span>{sec.label}</span>
                                </div>
                                {isNestedOpen ? <ChevronDown className="w-3 h-3 text-slate-400" /> : <ChevronRight className="w-3 h-3 text-slate-400" />}
                              </button>
                              {isNestedOpen && (
                                <div className="pl-3.5 pr-1 space-y-0.5 border-l border-sky-100 ml-3">
                                  {sec.items.map((sub) => {
                                    const isSubActive = activeTab === sub.target && activeSubTab === sub.subTab;
                                    return (
                                      <button
                                        key={sub.id}
                                        onClick={() => handleItemClick(sub.target, sub.subTab)}
                                        className={`w-full flex items-center space-x-2 px-2 py-1.5 rounded text-[11px] font-medium transition-all ${
                                          isSubActive ? 'bg-sky-100 text-sky-950 font-bold' : 'text-slate-600 hover:bg-slate-100'
                                        }`}
                                      >
                                        <span className={`w-1 h-1 rounded-full ${isSubActive ? 'bg-[#0284C7]' : 'bg-slate-300'}`} />
                                        <span className="truncate">{sub.label}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* TRANSACTIONS [1] > */}
                {visibleTransactionItems.length > 0 && (
                  <div>
                    <button
                      onClick={(e) => toggleDropdown('transactions', e)}
                      title={isCollapsed ? 'TRANSACTIONS' : undefined}
                      className={navItemClass(activeTab === 'transactions' && !openDropdowns.transactions)}
                    >
                      <div className="flex items-center space-x-3 min-w-0">
                        <span
                          style={{ backgroundColor: 'var(--erp-primary)' }}
                          className="w-[18px] h-[14px] rounded-[3px] text-white text-[9px] font-black flex items-center justify-center shrink-0"
                        >
                          $=
                        </span>
                        {!isCollapsed && <span className="truncate tracking-wide uppercase text-[11.5px]">TRANSACTIONS</span>}
                      </div>
                      {!isCollapsed && (
                        <div className="flex items-center space-x-1.5 shrink-0">
                          <span
                            style={{ backgroundColor: 'var(--erp-badge-bg)', color: 'var(--erp-badge-text)' }}
                            className="w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center"
                          >
                            1
                          </span>
                          {openDropdowns.transactions ? <ChevronDown className="w-3.5 h-3.5 text-slate-400" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-400" />}
                        </div>
                      )}
                    </button>
                    {!isCollapsed && openDropdowns.transactions && (
                      <div className="mt-0.5 pl-2.5 pr-1 space-y-0.5 border-l-2 border-sky-200 ml-4 py-1">
                        {visibleTransactionItems.map((sec) => {
                          const isSecActive = activeTab === 'transactions' && activeSubTab === sec.subTab;
                          return (
                            <button
                              key={sec.id}
                              onClick={() => handleItemClick(sec.target, sec.subTab)}
                              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[11px] font-semibold transition-all ${
                                isSecActive ? 'bg-sky-100/80 text-sky-950 font-bold' : 'text-slate-600 hover:bg-sky-50/70'
                              }`}
                            >
                              <div className="flex items-center space-x-2 truncate">
                                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isSecActive ? 'bg-[#0284C7]' : 'bg-slate-400'}`} />
                                <span className="truncate uppercase">{sec.label}</span>
                              </div>
                              {sec.badge && (
                                <span
                                  style={{ backgroundColor: 'var(--erp-badge-bg)', color: 'var(--erp-badge-text)' }}
                                  className="w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0"
                                >
                                  {sec.badge}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* ACCOUNTS > */}
                {visibleAccountsSections.length > 0 && (
                  <div>
                    <button
                      onClick={(e) => toggleDropdown('accounts', e)}
                      title={isCollapsed ? 'ACCOUNTS' : undefined}
                      className={navItemClass(activeTab === 'accounts' && !openDropdowns.accounts)}
                    >
                      <div className="flex items-center space-x-3 min-w-0">
                        <FileSpreadsheet className={iconClass(activeTab === 'accounts' || openDropdowns.accounts)} />
                        {!isCollapsed && <span className="truncate tracking-wide uppercase text-[11.5px]">ACCOUNTS</span>}
                      </div>
                      {!isCollapsed && (
                        openDropdowns.accounts ? <ChevronDown className="w-3.5 h-3.5 text-slate-400" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </button>
                    {!isCollapsed && openDropdowns.accounts && (
                      <div className="mt-0.5 pl-2.5 pr-1 space-y-1 border-l-2 border-sky-200 ml-4 py-1">
                        {visibleAccountsSections.map((sec) => {
                          const isNestedOpen = !!openNested[sec.id];
                          return (
                            <div key={sec.id} className="space-y-0.5">
                              <button
                                onClick={(e) => toggleNested(sec.id, e)}
                                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[11px] font-bold text-slate-700 hover:bg-sky-50/70 uppercase"
                              >
                                <div className="flex items-center space-x-2">
                                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                                  <span>{sec.label}</span>
                                </div>
                                {isNestedOpen ? <ChevronDown className="w-3 h-3 text-slate-400" /> : <ChevronRight className="w-3 h-3 text-slate-400" />}
                              </button>
                              {isNestedOpen && (
                                <div className="pl-3.5 pr-1 space-y-0.5 border-l border-sky-100 ml-3">
                                  {sec.items.map((sub) => {
                                    const isSubActive = activeTab === 'accounts' && activeSubTab === sub.subTab;
                                    return (
                                      <button
                                        key={sub.id}
                                        onClick={() => handleItemClick('accounts', sub.subTab)}
                                        className={`w-full flex items-center space-x-2 px-2 py-1.5 rounded text-[11px] font-medium transition-all ${
                                          isSubActive ? 'bg-sky-100 text-sky-950 font-bold' : 'text-slate-600 hover:bg-slate-100'
                                        }`}
                                      >
                                        <span className={`w-1 h-1 rounded-full ${isSubActive ? 'bg-[#0284C7]' : 'bg-slate-300'}`} />
                                        <span className="truncate uppercase">{sub.label}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ─── SECTION: REPORTS ─────────────────────────────────── */}
            {showReportsSection && (
              <div className="space-y-0.5">
                <SectionDivider label="REPORTS" isCollapsed={isCollapsed} />

                {(isAdmin || canAccessTab('reports')) && (
                  <div>
                    <button
                      onClick={(e) => {
                        toggleDropdown('reports', e);
                        handleItemClick('reports');
                      }}
                      title={isCollapsed ? 'REPORTS' : undefined}
                      className={navItemClass(activeTab === 'reports')}
                    >
                      <div className="flex items-center space-x-3 min-w-0">
                        <BarChart2 className={iconClass(activeTab === 'reports')} />
                        {!isCollapsed && <span className="truncate tracking-wide uppercase text-[11.5px]">REPORTS</span>}
                      </div>
                      {!isCollapsed && (
                        openDropdowns.reports ? <ChevronDown className="w-3.5 h-3.5 text-slate-400" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </button>
                    {!isCollapsed && openDropdowns.reports && (
                      <div className="mt-0.5 pl-2.5 pr-1 space-y-0.5 border-l-2 border-sky-200 ml-4 py-1">
                        <button
                          onClick={() => handleItemClick('reports', 'analytics')}
                          className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-md text-[11px] font-semibold text-slate-600 hover:bg-sky-50/70"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[#0284C7]" />
                          <span className="truncate uppercase">BI &amp; EXPORT REPORTS</span>
                        </button>
                        <button
                          onClick={() => handleItemClick('reports', 'shipment_status')}
                          className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-md text-[11px] font-semibold text-slate-600 hover:bg-sky-50/70"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                          <span className="truncate uppercase">SHIPMENT STATUS</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {(isAdmin || canAccessTab('visits')) && (
                  <button
                    onClick={() => handleItemClick('visits')}
                    title={isCollapsed ? 'VISITS' : undefined}
                    className={navItemClass(activeTab === 'visits')}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <Handshake className={iconClass(activeTab === 'visits')} />
                      {!isCollapsed && <span className="truncate tracking-wide uppercase text-[11.5px]">VISITS</span>}
                    </div>
                  </button>
                )}

                {(isAdmin || canAccessTab('driver_entry')) && (
                  <button
                    onClick={() => handleItemClick('driver_entry')}
                    title={isCollapsed ? 'DRIVER ENTRY' : undefined}
                    className={navItemClass(activeTab === 'driver_entry')}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <Car className={iconClass(activeTab === 'driver_entry')} />
                      {!isCollapsed && <span className="truncate tracking-wide uppercase text-[11.5px]">DRIVER ENTRY</span>}
                    </div>
                  </button>
                )}
              </div>
            )}

            {/* ─── SECTION: HR MANAGEMENT ───────────────────────────── */}
            {showHrSection && (
              <div className="space-y-0.5">
                <SectionDivider label="HR MANAGEMENT" isCollapsed={isCollapsed} />

                {(isAdmin || canAccessTab('hr_dashboard')) && (
                  <button
                    onClick={() => handleItemClick('hr_dashboard')}
                    title={isCollapsed ? 'HR DASHBOARD' : undefined}
                    className={navItemClass(activeTab === 'hr_dashboard' || activeTab === 'hr_dashboard_tab')}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <Gauge className={iconClass(activeTab === 'hr_dashboard' || activeTab === 'hr_dashboard_tab')} />
                      {!isCollapsed && <span className="truncate tracking-wide uppercase text-[11.5px]">HR DASHBOARD</span>}
                    </div>
                  </button>
                )}

                {(isAdmin || canAccessTab('employees')) && (
                  <div>
                    <button
                      onClick={(e) => {
                        toggleDropdown('employees', e);
                        handleItemClick('employees');
                      }}
                      title={isCollapsed ? 'EMPLOYEES' : undefined}
                      className={navItemClass(activeTab === 'employees' || activeTab === 'performance' || activeTab === 'recruitment')}
                    >
                      <div className="flex items-center space-x-3 min-w-0">
                        <User className={iconClass(activeTab === 'employees')} />
                        {!isCollapsed && <span className="truncate tracking-wide uppercase text-[11.5px]">EMPLOYEES</span>}
                      </div>
                      {!isCollapsed && (
                        openDropdowns.employees ? <ChevronDown className="w-3.5 h-3.5 text-slate-400" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </button>
                    {!isCollapsed && openDropdowns.employees && (
                      <div className="mt-0.5 pl-2.5 pr-1 space-y-0.5 border-l-2 border-sky-200 ml-4 py-1">
                        <button
                          onClick={() => handleItemClick('employees')}
                          className={`w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-md text-[11px] font-semibold ${
                            activeTab === 'employees' ? 'bg-sky-100/80 text-sky-950 font-bold' : 'text-slate-600 hover:bg-sky-50/70'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${activeTab === 'employees' ? 'bg-[#0284C7]' : 'bg-slate-400'}`} />
                          <span className="truncate uppercase">EMPLOYEE DIRECTORY</span>
                        </button>
                        <button
                          onClick={() => handleItemClick('performance')}
                          className={`w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-md text-[11px] font-semibold ${
                            activeTab === 'performance' ? 'bg-sky-100/80 text-sky-950 font-bold' : 'text-slate-600 hover:bg-sky-50/70'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${activeTab === 'performance' ? 'bg-[#0284C7]' : 'bg-slate-400'}`} />
                          <span className="truncate uppercase">PERFORMANCE &amp; OKRS</span>
                        </button>
                        <button
                          onClick={() => handleItemClick('recruitment')}
                          className={`w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-md text-[11px] font-semibold ${
                            activeTab === 'recruitment' ? 'bg-sky-100/80 text-sky-950 font-bold' : 'text-slate-600 hover:bg-sky-50/70'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${activeTab === 'recruitment' ? 'bg-[#0284C7]' : 'bg-slate-400'}`} />
                          <span className="truncate uppercase">RECRUITMENT</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {(isAdmin || canAccessTab('attendance')) && (
                  <button
                    onClick={() => handleItemClick('attendance')}
                    title={isCollapsed ? 'ATTENDANCE' : undefined}
                    className={navItemClass(activeTab === 'attendance')}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <Fingerprint className={iconClass(activeTab === 'attendance')} />
                      {!isCollapsed && <span className="truncate tracking-wide uppercase text-[11.5px]">ATTENDANCE</span>}
                    </div>
                    {!isCollapsed && <ChevronRight className="w-3.5 h-3.5 text-slate-400" />}
                  </button>
                )}

                {(isAdmin || canAccessTab('payroll')) && (
                  <button
                    onClick={() => handleItemClick('payroll')}
                    title={isCollapsed ? 'PAYROLL' : undefined}
                    className={navItemClass(activeTab === 'payroll')}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <Receipt className={iconClass(activeTab === 'payroll')} />
                      {!isCollapsed && <span className="truncate tracking-wide uppercase text-[11.5px]">PAYROLL</span>}
                    </div>
                    {!isCollapsed && <ChevronRight className="w-3.5 h-3.5 text-slate-400" />}
                  </button>
                )}

                {(isAdmin || canAccessTab('assets')) && (
                  <button
                    onClick={() => handleItemClick('assets')}
                    title={isCollapsed ? 'ASSETS' : undefined}
                    className={navItemClass(activeTab === 'assets')}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <Building2 className={iconClass(activeTab === 'assets')} />
                      {!isCollapsed && <span className="truncate tracking-wide uppercase text-[11.5px]">ASSETS</span>}
                    </div>
                    {!isCollapsed && <ChevronRight className="w-3.5 h-3.5 text-slate-400" />}
                  </button>
                )}
              </div>
            )}

            {/* ─── SECTION: TASK MANAGEMENT ─────────────────────────── */}
            {showTaskSection && (
              <div className="space-y-0.5">
                <SectionDivider label="TASK MANAGEMENT" isCollapsed={isCollapsed} />

                {(isAdmin || canAccessTab('todo')) && (
                  <button
                    onClick={() => handleItemClick('todo')}
                    title={isCollapsed ? 'TODO DASHBOARD' : undefined}
                    className={navItemClass(activeTab === 'todo')}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <Gauge className={iconClass(activeTab === 'todo')} />
                      {!isCollapsed && <span className="truncate tracking-wide uppercase text-[11.5px]">TODO DASHBOARD</span>}
                    </div>
                  </button>
                )}

                {(isAdmin || canAccessTab('my_day')) && (
                  <button
                    onClick={() => handleItemClick('my_day')}
                    title={isCollapsed ? 'MY DAY' : undefined}
                    className={navItemClass(activeTab === 'my_day')}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <CalendarCheck className={iconClass(activeTab === 'my_day')} />
                      {!isCollapsed && <span className="truncate tracking-wide uppercase text-[11.5px]">MY DAY</span>}
                    </div>
                  </button>
                )}

                {(isAdmin || canAccessTab('next_7_days')) && (
                  <button
                    onClick={() => handleItemClick('next_7_days')}
                    title={isCollapsed ? 'NEXT 7 DAYS' : undefined}
                    className={navItemClass(activeTab === 'next_7_days')}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <CalendarDays className={iconClass(activeTab === 'next_7_days')} />
                      {!isCollapsed && <span className="truncate tracking-wide uppercase text-[11.5px]">NEXT 7 DAYS</span>}
                    </div>
                  </button>
                )}

                {(isAdmin || canAccessTab('workspace')) && (
                  <div>
                    <button
                      onClick={() => handleItemClick('workspace')}
                      title={isCollapsed ? 'WORKSPACE' : undefined}
                      className={navItemClass(activeTab === 'workspace')}
                    >
                      <div className="flex items-center space-x-3 min-w-0">
                        <FileText className={iconClass(activeTab === 'workspace')} />
                        {!isCollapsed && <span className="truncate tracking-wide uppercase text-[11.5px]">WORKSPACE</span>}
                      </div>
                      {!isCollapsed && <ChevronRight className="w-3.5 h-3.5 text-slate-400" />}
                    </button>
                  </div>
                )}

                {(isAdmin || canAccessTab('calendar')) && (
                  <button
                    onClick={() => handleItemClick('calendar')}
                    title={isCollapsed ? 'MY CALENDER' : undefined}
                    className={navItemClass(activeTab === 'calendar')}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <Calendar className={iconClass(activeTab === 'calendar')} />
                      {!isCollapsed && <span className="truncate tracking-wide uppercase text-[11.5px]">MY CALENDER</span>}
                    </div>
                  </button>
                )}
              </div>
            )}

            {/* ─── SECTION: MASTER ──────────────────────────────────── */}
            {showMasterSection && (
              <div className="space-y-0.5">
                <SectionDivider label="MASTER" isCollapsed={isCollapsed} />

                {(isAdmin || canAccessTab('buyers')) && (
                  <button
                    onClick={() => handleItemClick('buyers')}
                    title={isCollapsed ? 'BUYERS' : undefined}
                    className={navItemClass(activeTab === 'buyers')}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <Handshake className={iconClass(activeTab === 'buyers')} />
                      {!isCollapsed && <span className="truncate tracking-wide uppercase text-[11.5px]">BUYERS</span>}
                    </div>
                  </button>
                )}

                {(isAdmin || canAccessTab('suppliers')) && (
                  <button
                    onClick={() => handleItemClick('suppliers')}
                    title={isCollapsed ? 'SUPPLIERS' : undefined}
                    className={navItemClass(activeTab === 'suppliers')}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <Users className={iconClass(activeTab === 'suppliers')} />
                      {!isCollapsed && <span className="truncate tracking-wide uppercase text-[11.5px]">SUPPLIERS</span>}
                    </div>
                  </button>
                )}

                {(isAdmin || canAccessTab('brokers')) && (
                  <button
                    onClick={() => handleItemClick('brokers')}
                    title={isCollapsed ? 'BROKERS' : undefined}
                    className={navItemClass(activeTab === 'brokers')}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <UserPlus className={iconClass(activeTab === 'brokers')} />
                      {!isCollapsed && <span className="truncate tracking-wide uppercase text-[11.5px]">BROKERS</span>}
                    </div>
                  </button>
                )}

                {(isAdmin || canAccessTab('products')) && (
                  <div>
                    <button
                      onClick={(e) => {
                        toggleDropdown('products', e);
                        handleItemClick('products');
                      }}
                      title={isCollapsed ? 'PRODUCTS' : undefined}
                      className={navItemClass(activeTab === 'products')}
                    >
                      <div className="flex items-center space-x-3 min-w-0">
                        <Boxes className={iconClass(activeTab === 'products')} />
                        {!isCollapsed && <span className="truncate tracking-wide uppercase text-[11.5px]">PRODUCTS</span>}
                      </div>
                      {!isCollapsed && (
                        openDropdowns.products ? <ChevronDown className="w-3.5 h-3.5 text-slate-400" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </button>
                    {!isCollapsed && openDropdowns.products && (
                      <div className="mt-0.5 pl-2.5 pr-1 space-y-0.5 border-l-2 border-sky-200 ml-4 py-1">
                        <button
                          onClick={() => handleItemClick('products')}
                          className={`w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-md text-[11px] font-semibold ${
                            activeTab === 'products' ? 'bg-sky-100/80 text-sky-950 font-bold' : 'text-slate-600 hover:bg-sky-50/70'
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[#0284C7]" />
                          <span className="truncate uppercase">SPICES &amp; COMMODITIES</span>
                        </button>
                        <button
                          onClick={() => handleItemClick('inventory', 'stock')}
                          className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-md text-[11px] font-semibold text-slate-600 hover:bg-sky-50/70"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                          <span className="truncate uppercase">STOCK &amp; LOTS</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {visibleMasterSections.length > 0 && (
                  <div>
                    <button
                      onClick={(e) => toggleDropdown('masters', e)}
                      title={isCollapsed ? 'MASTERS' : undefined}
                      className={navItemClass(activeTab === 'masters' && !openDropdowns.masters)}
                    >
                      <div className="flex items-center space-x-3 min-w-0">
                        <ListChecks className={iconClass(activeTab === 'masters' || openDropdowns.masters)} />
                        {!isCollapsed && <span className="truncate tracking-wide uppercase text-[11.5px]">MASTERS</span>}
                      </div>
                      {!isCollapsed && (
                        openDropdowns.masters ? <ChevronDown className="w-3.5 h-3.5 text-slate-400" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </button>
                    {!isCollapsed && openDropdowns.masters && (
                      <div className="mt-0.5 pl-2.5 pr-1 space-y-0.5 border-l-2 border-sky-200 ml-4 py-1">
                        {visibleMasterSections.map((sec) => {
                          const isSecActive = activeTab === 'masters' && activeSubTab === sec.subTab;
                          return (
                            <button
                              key={sec.id}
                              onClick={() => handleItemClick(sec.target, sec.subTab)}
                              className={`w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-md text-[11px] font-semibold transition-all ${
                                isSecActive ? 'bg-sky-100/80 text-sky-950 font-bold' : 'text-slate-600 hover:bg-sky-50/70'
                              }`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isSecActive ? 'bg-[#0284C7]' : 'bg-slate-400'}`} />
                              <span className="truncate">{sec.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ─── SECTION: USER MANAGEMENT ─────────────────────────── */}
            {showUserMgmtSection && (
              <div className="space-y-0.5 pb-2">
                <SectionDivider label="USER MANAGEMENT" isCollapsed={isCollapsed} />

                <div>
                  <button
                    onClick={(e) => toggleDropdown('user_mgmt', e)}
                    title={isCollapsed ? 'USER MANAGEMENT' : undefined}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[11.5px] font-bold transition-all ${
                      openDropdowns.user_mgmt
                        ? 'bg-[var(--erp-primary)] text-white shadow-sm'
                        : activeTab === 'user_mgmt'
                        ? 'bg-[var(--erp-primary-soft)] text-[var(--erp-primary-text)] border-l-[3px] border-[var(--erp-primary)]'
                        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                    } ${isCollapsed ? 'justify-center px-2' : ''}`}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <UserCog className={`w-[17px] h-[17px] shrink-0 ${openDropdowns.user_mgmt ? 'text-white' : 'text-[var(--erp-primary)]'}`} />
                      {!isCollapsed && <span className="truncate tracking-wide uppercase">USER MANAGEMENT</span>}
                    </div>
                    {!isCollapsed && (
                      openDropdowns.user_mgmt ? <ChevronDown className="w-3.5 h-3.5 text-white/90" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    )}
                  </button>

                  {!isCollapsed && openDropdowns.user_mgmt && (
                    <div className="mt-1 pl-2.5 pr-1 space-y-0.5 border-l-2 border-sky-200 ml-4 py-1">
                      {(isAdmin || hasPermission('PERMISSIONS_ACCESS')) && (
                        <button
                          onClick={() => handleItemClick('user_mgmt', 'permissions')}
                          className={`w-full flex items-center space-x-2.5 px-2.5 py-1.5 rounded-md text-[11px] font-semibold transition-all ${
                            activeTab === 'user_mgmt' && (!activeSubTab || activeSubTab === 'permissions')
                              ? 'bg-sky-100/90 text-sky-950 font-bold'
                              : 'text-slate-600 hover:bg-sky-50/70'
                          }`}
                        >
                          <span className={`w-2 h-2 rounded-full shrink-0 ${activeTab === 'user_mgmt' && (!activeSubTab || activeSubTab === 'permissions') ? 'bg-[#0284C7]' : 'bg-slate-400'}`} />
                          <span className="truncate uppercase">PERMISSIONS</span>
                        </button>
                      )}
                      {(isAdmin || hasPermission('ROLES_ACCESS')) && (
                        <button
                          onClick={() => handleItemClick('user_mgmt', 'roles')}
                          className={`w-full flex items-center space-x-2.5 px-2.5 py-1.5 rounded-md text-[11px] font-semibold transition-all ${
                            activeTab === 'user_mgmt' && activeSubTab === 'roles'
                              ? 'bg-sky-100/90 text-sky-950 font-bold'
                              : 'text-slate-600 hover:bg-sky-50/70'
                          }`}
                        >
                          <span className={`w-2 h-2 rounded-full shrink-0 ${activeTab === 'user_mgmt' && activeSubTab === 'roles' ? 'bg-[#0284C7]' : 'bg-slate-400'}`} />
                          <span className="truncate uppercase">ROLES</span>
                        </button>
                      )}
                      {(isAdmin || hasPermission('USERS_ACCESS')) && (
                        <button
                          onClick={() => handleItemClick('user_mgmt', 'users')}
                          className={`w-full flex items-center space-x-2.5 px-2.5 py-1.5 rounded-md text-[11px] font-semibold transition-all ${
                            activeTab === 'user_mgmt' && activeSubTab === 'users'
                              ? 'bg-sky-100/90 text-sky-950 font-bold'
                              : 'text-slate-600 hover:bg-sky-50/70'
                          }`}
                        >
                          <span className={`w-2 h-2 rounded-full shrink-0 ${activeTab === 'user_mgmt' && activeSubTab === 'users' ? 'bg-[#0284C7]' : 'bg-slate-400'}`} />
                          <span className="truncate uppercase">USERS</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </nav>

      {/* ─── 3. COMPACT FOOTER ─────────────────────────────────────── */}
      {!isCollapsed && (
        <div
          style={{ borderColor: 'var(--erp-border)' }}
          className="px-3 py-2.5 border-t bg-slate-50/60 space-y-1.5 shrink-0"
        >
          {!isAdmin && (
            <div className="px-2.5 py-1 bg-sky-50 border border-sky-200 rounded-md text-[10px] text-sky-900 font-bold flex items-center justify-between">
              <span>ROLE: {normalizedRole}</span>
              <span className="uppercase text-[9px] bg-sky-200/70 px-1.5 py-0.5 rounded font-mono">Scoped</span>
            </div>
          )}
          <div className="flex items-center justify-between text-[10.5px] text-slate-500 font-medium">
            <span className="font-semibold text-slate-600">Soliexlifesciences</span>
            <span className="flex items-center space-x-1.5" style={{ color: 'var(--erp-primary)' }}>
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
              <span className="font-bold text-[10px]">ISO 22000</span>
            </span>
          </div>
        </div>
      )}
    </aside>
  );
}
