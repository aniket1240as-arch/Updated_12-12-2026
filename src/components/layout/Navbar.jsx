import React, { useState, useEffect, useCallback } from 'react';
import { 
  ChevronDown, 
  Clock, 
  Bell, 
  Wheat, 
  Phone, 
  LogOut,
  UserCheck,
  Shield,
  Sparkles,
  Building,
  CheckCircle2,
  Menu,
  Palette,
  Check
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { getDefaultLandingTab, isSuperAdmin } from '../../utils/rbac';
import api from '../../services/api';

const DEFAULT_ACCOUNTS = [
  { label: 'Executive Admin (ADMIN)', email: 'admin@soilexlifescience.com', role: 'ADMIN' },
  { label: 'Priya Nair (HR)', email: 'priya.n@soilexlifescience.com', role: 'HR' },
  { label: 'Rajesh Sharma (QC)', email: 'rajesh.s@soilexlifescience.com', role: 'QC' },
  { label: 'Hoàng Minh (OPERATIONS)', email: 'operations@ivicl.com', role: 'OPERATIONS' },
  { label: 'Vũ Quốc Khánh (CFO)', email: 'cfo@ivicl.com', role: 'CFO' },
  { label: 'Suresh Kumar (PURCHASE)', email: 'purchase@ivicl.com', role: 'PURCHASE' },
  { label: 'Minh Anh (SALES)', email: 'sales@ivicl.com', role: 'SALES' },
  { label: 'Đặng Hải Nam (IMPORT)', email: 'import@ivicl.com', role: 'IMPORT_MANAGER' },
  { label: 'Lê Văn Tài (DRIVER)', email: 'driver@ivicl.com', role: 'DRIVER' },
  { label: 'Vũ Thị Hoan (EMPLOYEE)', email: 'hoan.vu@soilexlifescience.com', role: 'EMPLOYEE' },
];

export default function Navbar({ currentModule, onSelectModule, isSidebarCollapsed, onToggleSidebar }) {
  const { user, authConfig, switchUser, logout, canAccessTab } = useAuth();
  const canSwitchAccount = Boolean(authConfig?.allowDemoSwitch || isSuperAdmin(user));
  const { theme, setTheme, themes, activeThemeMeta } = useTheme();
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [timerRunning, setTimerRunning] = useState(true);
  const [seconds, setSeconds] = useState(0);
  const [selectedYear, setSelectedYear] = useState('2026');
  const [availableAccounts, setAvailableAccounts] = useState(DEFAULT_ACCOUNTS);
  const [isSwitching, setIsSwitching] = useState(false);

  // Load live IAM users & employees from backend (only when user switching is permitted)
  const loadUsers = useCallback(async () => {
    if (!canSwitchAccount) return;
    try {
      const data = await api.getAvailableUsers();
      if (Array.isArray(data) && data.length > 0) {
        const formatted = data.map(u => {
          const roleUpper = (u.role || 'EMPLOYEE').toUpperCase();
          const roleLabels = {
            ADMIN: 'ADMIN',
            IV_ADMIN: 'IV_ADMIN',
            CFO: 'CFO',
            HR: 'HR',
            HR_MANAGER: 'HR',
            QC: 'QC',
            QUALITY_MANAGER: 'QC',
            PURCHASE: 'PURCHASE',
            IMPORT_PURCHASE: 'IMPORT_PURCHASE',
            OPERATIONS: 'OPERATIONS',
            SALES: 'SALES',
            ACCOUNT_EXPENSE: 'ACCOUNT_EXPENSE',
            ACCOUNT_PAYMENT: 'ACCOUNT_PAYMENT',
            ACCOUNTANT: 'ACCOUNTANT',
            WAREHOUSE_MANAGER: 'WAREHOUSE',
            IMPORT_MANAGER: 'IMPORT',
            DRIVER: 'DRIVER',
            EMPLOYEE: 'EMPLOYEE',
          };
          const baseRole = roleLabels[roleUpper] || roleUpper;
          const secRoles = u.secondary_roles ? `+${u.secondary_roles}` : '';
          const statusTag = String(u.status || 'ACTIVE').toUpperCase() === 'INACTIVE' ? ' [INACTIVE]' : '';
          const codeSuffix = u.employee_code ? ` [${u.employee_code}]` : '';
          return {
            label: `${u.name} (${baseRole}${secRoles})${statusTag}${codeSuffix}`,
            email: u.email,
            role: u.role,
            name: u.name,
            department: u.department,
            status: u.status,
          };
        });
        setAvailableAccounts(formatted);
      }
    } catch {
      // Keep defaults
    }
  }, [canSwitchAccount]);

  useEffect(() => {
    loadUsers();

    // Listen for employee additions or updates anywhere in the app
    const handleUpdate = () => loadUsers();
    window.addEventListener('soilex:employee_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener('soilex:employee_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [loadUsers]);

  const handleSwitchAccount = async (e) => {
    const targetEmail = e.target.value;
    if (!targetEmail || targetEmail === user?.email) return;

    setIsSwitching(true);
    try {
      const res = await switchUser(targetEmail);
      if (res?.success) {
        onSelectModule(getDefaultLandingTab(res.user));
      }
    } finally {
      setIsSwitching(false);
    }
  };

  useEffect(() => {
    let interval = null;
    if (timerRunning) {
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else if (!timerRunning && seconds !== 0) {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timerRunning, seconds]);

  const formatTime = (totalSeconds) => {
    const hrs = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
    const mins = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
    const secs = (totalSeconds % 60).toString().padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  };

  const displayName = user?.fullName?.toUpperCase() || user?.name?.toUpperCase() || user?.email?.split('@')[0]?.toUpperCase() || 'SOILEX ADMIN';

  return (
    <header
      style={{ backgroundColor: 'var(--erp-navbar-bg)', borderColor: 'var(--erp-border)' }}
      className="sticky top-0 z-40 h-[68px] backdrop-blur-xl border-b px-4 sm:px-6 flex items-center justify-between shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-all min-w-0 w-full max-w-full"
    >
      {/* ─────────────────────────────────────────────────────────────
          LEFT: MODULE BREADCRUMB & COMMODITY CONTEXT
      ───────────────────────────────────────────────────────────── */}
      <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 shrink">
        {/* Sidebar Toggle Hamburger */}
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            title={isSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            className="p-1.5 sm:p-2 text-slate-600 hover:text-[#1E40AF] hover:bg-slate-100 rounded-lg transition-colors shrink-0 focus:outline-none"
            aria-label="Toggle Sidebar Navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        {/* Live Staging Dashboard Switcher Pill */}
        <div className="relative shrink-0">
          <select
            value={
              currentModule.includes('IMPORT') ? 'import_dashboard' :
              currentModule.includes('WAREHOUSE') || currentModule.includes('INVENTORY') ? 'inventory' :
              currentModule.includes('EXECUTION') ? 'operations' :
              currentModule.includes('PROCUREMENT') ? 'procurement' :
              currentModule.includes('FINANCE') ? 'finance' :
              currentModule.includes('SYSTEM MASTERS') ? 'masters' :
              currentModule.includes('HR') ? 'hr_dashboard' :
              currentModule.includes('PROFORMA') ? 'proforma_invoice' :
              currentModule.includes('TRANSACTIONS') ? 'transactions' :
              currentModule.includes('ACCOUNTS') ? 'accounts' :
              currentModule.includes('SELF SERVICE') ? 'employee_portal' :
              'main'
            }
            onChange={(e) => onSelectModule(e.target.value)}
            className="flex items-center space-x-2 bg-gradient-to-r from-[#0284C7] via-[#0EA5E9] to-[#2563EB] text-white text-xs font-bold uppercase px-3 py-2 pr-7 rounded-lg shadow-sm border border-sky-700/20 cursor-pointer appearance-none focus:outline-none focus:ring-2 focus:ring-sky-400 max-w-[170px] sm:max-w-[210px] truncate"
          >
            {[
              { val: 'main', label: 'EXPORT DASHBOARD ▾' },
              { val: 'import_dashboard', label: 'IMPORT DASHBOARD ▾' },
              { val: 'proforma_invoice', label: 'PROFORMA INVOICES ▾' },
              { val: 'export', label: 'EXPORT OPERATIONS ▾' },
              { val: 'procurement', label: 'PROCUREMENT & PO ▾' },
              { val: 'operations', label: 'ORDER EXECUTION ▾' },
              { val: 'inventory', label: 'WAREHOUSE & INVENTORY ▾' },
              { val: 'transactions', label: 'TRANSACTIONS LEDGER ▾' },
              { val: 'accounts', label: 'ACCOUNTS PIPELINE ▾' },
              { val: 'finance', label: 'FINANCE & COMMERCIAL GL ▾' },
              { val: 'masters', label: 'SYSTEM MASTERS ▾' },
              { val: 'hr_dashboard', label: 'HR WORKFORCE ▾' },
              { val: 'employee_portal', label: 'MY SELF-SERVICE PORTAL ▾' },
            ]
              .filter(opt => canAccessTab(opt.val))
              .map(opt => (
                <option key={opt.val} value={opt.val} className="bg-slate-900 text-white font-bold">
                  {opt.label}
                </option>
              ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-white/90 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Commodity Category Dropdown */}
        <div className="relative hidden xl:block shrink-0">
          <select 
            aria-label="Commodities & Spices Category"
            className="text-xs uppercase font-semibold text-slate-700 bg-slate-50/80 hover:bg-slate-100/70 border border-slate-200 rounded-lg px-3 py-2 pr-8 focus:outline-none focus:border-[#1E40AF] focus:ring-1 focus:ring-[#1E40AF] cursor-pointer appearance-none shadow-xs transition-colors max-w-[200px] truncate"
          >
            <option>ALL COMMODITIES & SPICES</option>
            <option>WHOLE SPICES (EXPORT & IMPORT)</option>
            <option>PERFUMED RICE & GRAINS (DT 8)</option>
            <option>INDIAN AROMATIC TEA (DOOARS)</option>
            <option>FEED MEALS (RICE/CORN DDGS)</option>
            <option>GLOBAL CONTAINER SHIPMENTS</option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Fiscal Year Selector */}
        <div className="relative hidden 2xl:block shrink-0">
          <select 
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            aria-label="Fiscal Year"
            className="text-xs font-bold text-slate-700 bg-slate-50/80 hover:bg-slate-100/70 border border-slate-200 rounded-lg px-2.5 py-2 pr-7 focus:outline-none focus:border-[#1E40AF] cursor-pointer appearance-none shadow-xs transition-colors"
          >
            <option value="2026">FY 2026-27</option>
            <option value="2025">FY 2025-26</option>
          </select>
          <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          RIGHT: DYNAMIC IAM SWITCHER, TIMER, PROFILE & ACTIONS
      ───────────────────────────────────────────────────────────── */}
      <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
        {/* Live session timer with toggle */}
        <div className="hidden lg:flex items-center space-x-2 bg-slate-50/90 border border-slate-200/80 rounded-full px-3 py-1 shadow-xs shrink-0">
          <button 
            onClick={() => setTimerRunning(!timerRunning)}
            title="Toggle Live Session Timer"
            style={{ backgroundColor: timerRunning ? 'var(--erp-primary)' : '#cbd5e1' }}
            className="w-7 h-3.5 flex items-center rounded-full p-0.5 transition-colors"
          >
            <div className={`bg-white w-2.5 h-2.5 rounded-full shadow transform transition-transform ${timerRunning ? 'translate-x-3.5' : 'translate-x-0'}`} />
          </button>
          <span className="font-mono text-xs font-semibold text-slate-700 select-none tabular-nums">
            {formatTime(seconds)}
          </span>
        </div>

        {/* Modern ERP Theme Switcher */}
        <div className="relative shrink-0">
          <button
            onClick={() => setShowThemeMenu((v) => !v)}
            title={`Theme: ${activeThemeMeta.name}`}
            className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200/90 bg-slate-50/90 hover:bg-slate-100 text-xs font-bold text-slate-700 transition-colors shadow-xs"
          >
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0 ring-2 ring-white shadow-xs"
              style={{ backgroundColor: activeThemeMeta.swatch }}
            />
            <Palette className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden md:inline text-[11px]">{activeThemeMeta.short}</span>
          </button>

          {showThemeMenu && (
            <div
              style={{ backgroundColor: 'var(--erp-surface)', borderColor: 'var(--erp-border)' }}
              className="absolute right-0 mt-2 w-64 rounded-xl border shadow-xl p-2 z-50 space-y-1"
            >
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Frontend ERP Theme
              </div>
              {themes.map((t) => {
                const isSelected = theme === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => {
                      setTheme(t.id);
                      setShowThemeMenu(false);
                    }}
                    className={`w-full flex items-start justify-between p-2 rounded-lg text-left transition-colors ${
                      isSelected ? 'bg-[var(--erp-primary-soft)]' : 'hover:bg-slate-100/70'
                    }`}
                  >
                    <div className="flex items-start space-x-2.5">
                      <span
                        className="w-3.5 h-3.5 rounded-full mt-0.5 shrink-0 border border-white shadow-xs"
                        style={{ backgroundColor: t.swatch }}
                      />
                      <div>
                        <div className="text-xs font-bold text-slate-800">{t.name}</div>
                        <div className="text-[10px] text-slate-500 leading-tight mt-0.5">{t.description}</div>
                      </div>
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[var(--erp-primary)] shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Dynamic IAM Role Switcher (Development Demo or Executive Admin only) */}
        {canSwitchAccount && (
          <div className="relative shrink-0">
            <select
              value={user?.email || ''}
              onChange={handleSwitchAccount}
              disabled={isSwitching}
              aria-label="Switch IAM Login Role"
              className="text-xs font-bold text-slate-900 bg-gradient-to-r from-sky-50 to-indigo-50/40 hover:from-sky-100/70 hover:to-indigo-100/50 border border-sky-200/90 rounded-lg px-2.5 py-2 pr-7 focus:outline-none focus:border-[#0284C7] focus:ring-1 focus:ring-[#0284C7] cursor-pointer appearance-none shadow-xs transition-all max-w-[140px] sm:max-w-[180px] md:max-w-[210px] truncate"
            >
              {availableAccounts.map(acc => (
                <option key={acc.email} value={acc.email}>
                  Switch: {acc.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#0284C7] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        )}

        {/* Logged-in User Chip with Role Badge */}
        <div className="hidden 2xl:flex items-center space-x-2 px-3 py-1.5 bg-slate-50/80 border border-slate-200/80 rounded-lg shadow-xs shrink-0">
          <span className="text-xs uppercase font-bold text-slate-800 tracking-wide">{displayName}</span>
          {user?.role && (
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
              user.role === 'ADMIN'
                ? 'bg-blue-100/80 text-[#1E40AF] border-blue-200'
                : user.role === 'HR_MANAGER'
                ? 'bg-amber-100/80 text-amber-900 border-amber-200'
                : user.role === 'QUALITY_MANAGER'
                ? 'bg-sky-100/80 text-sky-900 border-sky-200'
                : 'bg-emerald-100/80 text-emerald-900 border-emerald-200'
            }`}>
              {user.role === 'EMPLOYEE' ? 'EMPLOYEE (PORTAL)' : user.role}
            </span>
          )}
        </div>

        {/* User avatar with status indicator */}
        <div 
          onClick={() => onSelectModule(user?.role === 'EMPLOYEE' ? 'employee_portal' : 'main')}
          className="relative flex items-center cursor-pointer group shrink-0"
          title="Profile & Workspace"
        >
          <div className="w-8 h-8 rounded-full border-2 border-[#1E40AF] bg-white p-0.5 shadow-sm overflow-hidden flex items-center justify-center font-black text-xs text-[#1E40AF]">
            <img 
              src="/favicon.png" 
              alt="User" 
              className="w-full h-full object-contain"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          </div>
          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#D97706] border-2 border-white rounded-full"></span>
        </div>

        {/* Notification Bell */}
        <button 
          title="Enterprise Notifications"
          className="relative p-2 text-slate-500 hover:text-[#1E40AF] hover:bg-blue-50/70 rounded-lg transition-colors shrink-0"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-3.5 h-3.5 bg-[#D97706] text-white text-[9px] font-bold rounded-full flex items-center justify-center shadow-xs">
            3
          </span>
        </button>

        {/* Logout */}
        <button
          onClick={logout}
          title="Sign Out"
          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50/80 rounded-lg transition-colors shrink-0"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
