import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import MainDashboard from '../dashboard/MainDashboard';
import ImportDashboard from '../dashboard/ImportDashboard';
import HrDashboard from '../hr/HrDashboard';
import EmployeeList from '../employees/EmployeeList';
import TradeView from '../trade/TradeView';
import RealtimeCalendar from '../calendar/RealtimeCalendar';
import ProductCatalog from '../products/ProductCatalog';
import PartnersView from '../partners/PartnersView';
import AttendanceView from '../attendance/AttendanceView';
import PayrollView from '../payroll/PayrollView';
import TodoPlanner from '../workspace/TodoPlanner';
import ReportsView from '../analytics/ReportsView';
import MastersAdminView from '../admin/MastersAdminView';
import UserManagementView from '../admin/UserManagementView';
import RecruitmentView from '../recruitment/RecruitmentView';
import PerformanceView from '../performance/PerformanceView';
import EmployeePortal from '../portal/EmployeePortal';
import { useAuth } from '../../context/AuthContext';
import { getDefaultLandingTab } from '../../utils/rbac';
import ErrorBoundary from '../common/ErrorBoundary';
import ProcurementView from '../procurement/ProcurementView';
import FinanceView from '../finance/FinanceView';
import AssetManagement from '../assets/AssetManagement';
import WarehouseInventory from '../inventory/WarehouseInventory';
import OrderExecutionView from '../operations/OrderExecutionView';
import ProformaInvoiceView from '../trade/ProformaInvoiceView';
import TransactionsView from '../transactions/TransactionsView';
import AccountsView from '../accounts/AccountsView';
import DriverEntryView from '../operations/DriverEntryView';
import AiCopilotDrawer from '../copilot/AiCopilotDrawer';
import { Sparkles } from 'lucide-react';

export default function AppShell() {
  const { user, normalizedRole, permissions, canAccessTab } = useAuth();
  const [activeTab, setActiveTab] = useState(() => getDefaultLandingTab(user));
  const [activeSubTab, setActiveSubTab] = useState(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < 1200;
    }
    return false;
  });
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024 && !isSidebarCollapsed) {
        setIsSidebarCollapsed(true);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isSidebarCollapsed]);

  useEffect(() => {
    if (user && !canAccessTab(activeTab)) {
      setActiveTab(getDefaultLandingTab(user));
      setActiveSubTab(null);
    }
  }, [user?.id, user?.role, user?.secondary_roles, user?.status]);

  const handleSelectTab = (tab, subTab = null) => {
    setActiveTab(tab);
    setActiveSubTab(subTab);
  };

  const getModuleTitle = (tab) => {
    switch (tab) {
      case 'employee_portal': return 'EMPLOYEE SELF SERVICE & DAILY HOURS PORTAL';
      case 'main': return 'EXPORT ADMIN DASHBOARD';
      case 'import_dashboard': return 'IMPORT ENTERPRISE DASHBOARD';
      case 'hr_dashboard':
      case 'hr_dashboard_tab': return 'HR & WORKFORCE DASHBOARD';
      case 'employees': return 'SOLEX EMPLOYEE DIRECTORY';
      case 'export': return 'GLOBAL EXPORT OPERATIONS';
      case 'procurement': return 'PROCUREMENT & PURCHASE ORDERS';
      case 'finance':
      case 'sales_orders': return 'FINANCE & GENERAL LEDGER';
      case 'import': return 'RAW PROCUREMENT & SOURCING';
      case 'transactions': return 'TRANSACTIONS & FINANCIAL LEDGER';
      case 'accounts': return 'ACCOUNTS & PAYMENTS PIPELINE';
      case 'proforma_invoice': return 'PROFORMA INVOICES & EXPORT ORDERS';
      case 'attendance': return 'ATTENDANCE & LEAVE MASTER';
      case 'payroll': return 'PAYROLL & SALARY SLIPS';
      case 'assets': return 'ENTERPRISE ASSET MANAGEMENT';
      case 'inventory': return 'MULTI-HUB WAREHOUSE & COMMODITY INVENTORY';
      case 'operations': return 'OPERATIONS & ORDER EXECUTION';
      case 'buyers': return 'GLOBAL BUYERS & CONSIGNEES';
      case 'suppliers': return 'CERTIFIED FARMS & SUPPLIERS';
      case 'brokers': return 'TRADE BROKERS NETWORK';
      case 'products': return 'SPICES & AGRO PRODUCT CATALOG';
      case 'masters': return 'SYSTEM MASTERS & BIO-HUBS';
      case 'reports': return 'BUSINESS INTELLIGENCE & REPORTS';
      case 'visits': return 'CLIENT VISITS & TRADE AUDITS';
      case 'driver_entry': return 'FLEET & DRIVER HAULAGE ENTRIES';
      case 'todo': return 'TODO & OPERATIONS BOARD';
      case 'next_7_days': return 'NEXT 7 DAYS SCHEDULE';
      case 'calendar': return 'REAL-TIME SCIENTIFIC CALENDAR';
      case 'my_day': return 'MY DAILY AGENDA';
      case 'workspace': return 'ENTERPRISE WORKSPACE';
      case 'user_mgmt': return 'USER MANAGEMENT — ROLES & PERMISSIONS';
      case 'recruitment': return 'TALENT ACQUISITION & RECRUITMENT';
      case 'performance': return 'PERFORMANCE & APPRAISALS';
      default: return 'SOILEX LIFE SCIENCE';
    }
  };

  const renderContent = () => {
    if (String(user?.status || 'ACTIVE').toUpperCase() === 'INACTIVE') {
      return (
        <div className="p-8 max-w-xl mx-auto my-12 bg-white rounded-xl border border-rose-200 shadow-sm text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center mx-auto text-xl font-bold">
            ⛔
          </div>
          <h2 className="text-base font-bold text-slate-900 uppercase tracking-wide">
            Account Inactive (Status: No)
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            User <strong>{user?.name}</strong> (<code>{user?.email}</code> • Assigned Role: <strong>{normalizedRole}</strong>) is currently marked <strong>INACTIVE</strong>. All ERP module permissions are suspended until an <strong>ADMIN</strong> sets Status to <strong>ACTIVE</strong> in <strong>User Management → Users</strong>.
          </p>
        </div>
      );
    }

    if (!canAccessTab(activeTab)) {
      const safeLanding = getDefaultLandingTab(user);
      return (
        <div className="p-8 max-w-xl mx-auto my-12 bg-white rounded-xl border border-amber-200 shadow-sm text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto text-xl font-bold">
            🔒
          </div>
          <h2 className="text-base font-bold text-slate-900 uppercase tracking-wide">
            Role-Based Access Restriction
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Your active role (<strong>{normalizedRole}</strong> • Department: <strong>{user?.department || 'General'}</strong>,{' '}
            <span className="font-mono">{permissions?.length || 0}</span> permission(s)) does not authorize access to{' '}
            <strong className="uppercase">{getModuleTitle(activeTab)}</strong>. Contact an <strong>ADMIN</strong> in{' '}
            <strong>User Management → Roles</strong> to grant permissions for this module.
          </p>
          <div className="flex items-center justify-center space-x-3 pt-2">
            <button
              onClick={() => handleSelectTab(safeLanding)}
              className="px-4 py-2 bg-[#1E40AF] hover:bg-blue-800 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
            >
              Open My Department Workspace
            </button>
            <button
              onClick={() => handleSelectTab('employee_portal')}
              className="px-4 py-2 border border-[#E2E8F0] hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold transition-colors"
            >
              Self-Service Portal
            </button>
          </div>
        </div>
      );
    }

    switch (activeTab) {
      case 'employee_portal':
        return <EmployeePortal onNavigate={handleSelectTab} />;
      case 'calendar':
        return <RealtimeCalendar />;
      case 'main':
        return <MainDashboard onNavigate={handleSelectTab} />;
      case 'import_dashboard':
        return <ImportDashboard onNavigate={handleSelectTab} />;
      case 'hr_dashboard':
      case 'hr_dashboard_tab':
        return <HrDashboard onNavigate={handleSelectTab} />;
      case 'employees':
        return <EmployeeList />;
      case 'export':
        return <TradeView type="export" initialTab={activeSubTab} />;
      case 'procurement':
        return <ProcurementView initialSubTab={activeSubTab} />;
      case 'finance':
      case 'sales_orders':
        return <FinanceView initialSubTab={activeSubTab} />;
      case 'import':
        return <TradeView type="import" initialTab={activeSubTab} />;
      case 'proforma_invoice':
        return <ProformaInvoiceView initialTab={activeSubTab} />;
      case 'transactions':
        return <TransactionsView initialTab={activeSubTab} />;
      case 'accounts':
        return <AccountsView initialTab={activeSubTab} />;
      case 'products':
        return <ProductCatalog />;
      case 'buyers':
        return <PartnersView defaultType="BUYER" />;
      case 'suppliers':
        return <PartnersView defaultType="SUPPLIER" />;
      case 'brokers':
        return <PartnersView defaultType="BROKER" />;
      case 'attendance':
        return <AttendanceView />;
      case 'payroll':
        return <PayrollView />;
      case 'assets':
        return <AssetManagement />;
      case 'inventory':
        return <WarehouseInventory initialTab={activeSubTab} />;
      case 'operations':
        return <OrderExecutionView initialTab={activeSubTab} />;
      case 'todo':
      case 'next_7_days':
      case 'workspace':
        return <TodoPlanner isMyDay={false} />;
      case 'my_day':
        return <TodoPlanner isMyDay={true} />;
      case 'reports':
        return <ReportsView isVisits={false} />;
      case 'visits':
        return <ReportsView isVisits={true} />;
      case 'driver_entry':
        return <DriverEntryView />;
      case 'masters':
        return <MastersAdminView viewType="masters" initialTab={activeSubTab} />;
      case 'user_mgmt':
        return <UserManagementView initialSubTab={activeSubTab || 'permissions'} onSwitchSuccess={(u) => handleSelectTab(getDefaultLandingTab(u))} />;
      case 'recruitment':
        return <RecruitmentView onNavigate={handleSelectTab} />;
      case 'performance':
        return <PerformanceView onNavigate={handleSelectTab} />;
      default:
        return <MainDashboard onNavigate={handleSelectTab} />;
    }
  };

  return (
    <div style={{ backgroundColor: 'var(--erp-bg)' }} className="min-h-screen flex w-full max-w-full overflow-x-hidden transition-colors duration-200">
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab}
        activeSubTab={activeSubTab}
        onSelectTab={handleSelectTab}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />

      {/* Main Content Area */}
      <div 
        className={`flex-1 flex flex-col min-h-screen min-w-0 w-full max-w-full overflow-x-hidden transition-all duration-300 ${
          isSidebarCollapsed ? 'ml-[72px]' : 'ml-[258px]'
        }`}
      >
        <Navbar 
          currentModule={getModuleTitle(activeTab)}
          onSelectModule={handleSelectTab}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        />

        <main className="flex-1 min-w-0 w-full max-w-full overflow-x-hidden">
          <ErrorBoundary
            key={`${activeTab}-${activeSubTab || 'root'}`}
            fallbackMessage="An unexpected issue occurred while rendering this module. You can reload or navigate back to the home overview."
            onNavigateHome={() => handleSelectTab(user?.role === 'EMPLOYEE' ? 'employee_portal' : 'main')}
          >
            {renderContent()}
          </ErrorBoundary>
        </main>
      </div>

      {/* Floating AI Copilot Trigger Pill */}
      <div className="fixed bottom-5 right-5 z-40">
        <button
          onClick={() => setIsCopilotOpen(true)}
          style={{ background: 'linear-gradient(135deg, #0369a1 0%, #0284c7 50%, #2563eb 100%)' }}
          className="group flex items-center space-x-2.5 px-4 py-2.5 text-white rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all border border-sky-300/40"
          title="Open Soliexlifesciences Executive AI Copilot"
        >
          <div className="w-6 h-6 rounded-full bg-amber-400/20 text-amber-300 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xs font-bold tracking-wide flex items-center gap-1.5">
              SOILEX Copilot
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-400/20 text-amber-300 font-mono font-normal">
                AI
              </span>
            </span>
            <span className="text-[9px] text-blue-200">
              {user?.role === 'ADMIN' ? 'Executive Clearance' : `${user?.role || 'User'} Scope`}
            </span>
          </div>
        </button>
      </div>

      {/* AI Copilot Drawer */}
      <AiCopilotDrawer 
        isOpen={isCopilotOpen} 
        onClose={() => setIsCopilotOpen(false)} 
      />
    </div>
  );
}
