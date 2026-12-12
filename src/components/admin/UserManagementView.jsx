import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ShieldCheck, Users, Plus, Eye, Pencil, Trash2, Search, Filter,
  Download, Upload, Columns, Check, X, ChevronDown, ChevronRight, Lock,
  Building2, CheckCircle2, AlertCircle, Key, UserPlus, RefreshCw, Copy,
  ArrowUpDown, Layers
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const DEPARTMENTS = [
  'Executive Management',
  'Sales & Export',
  'Procurement & Production',
  'Operations & Supply',
  'Finance & Accounts',
  'Human Resources',
  'Quality Assurance',
  'Warehouse & Inventory',
  'Import & Customs',
  'Fleet & Transport',
  'Administration',
];

const ACTION_BADGE_COLORS = {
  ACCESS: 'bg-teal-50 text-teal-700 border-teal-200',
  ACCESS_OWN: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  CREATE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  EDIT: 'bg-blue-50 text-blue-700 border-blue-200',
  DELETE: 'bg-rose-50 text-rose-700 border-rose-200',
  APPROVE: 'bg-amber-50 text-amber-800 border-amber-200',
  CONFIRM: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  REVERT: 'bg-orange-50 text-orange-700 border-orange-200',
  PDF: 'bg-purple-50 text-purple-700 border-purple-200',
};

export default function UserManagementView({ initialSubTab = 'permissions', onSwitchSuccess }) {
  const { user: currentUser, hasPermission, refreshProfile, switchUser } = useAuth();

  const resolveAllowedSubTab = useCallback((requested) => {
    const req = requested || 'permissions';
    if (req === 'permissions' && hasPermission('PERMISSIONS_ACCESS')) return 'permissions';
    if (req === 'roles' && hasPermission('ROLES_ACCESS')) return 'roles';
    if (req === 'users' && hasPermission('USERS_ACCESS')) return 'users';
    if (hasPermission('PERMISSIONS_ACCESS')) return 'permissions';
    if (hasPermission('ROLES_ACCESS')) return 'roles';
    if (hasPermission('USERS_ACCESS')) return 'users';
    return 'permissions';
  }, [hasPermission]);

  const [activeSubTab, setActiveSubTab] = useState(() => resolveAllowedSubTab(initialSubTab));

  useEffect(() => {
    if (initialSubTab === 'permissions' || initialSubTab === 'roles' || initialSubTab === 'users') {
      setActiveSubTab(resolveAllowedSubTab(initialSubTab));
    }
  }, [initialSubTab, resolveAllowedSubTab]);

  const [permissionsList, setPermissionsList] = useState([]);
  const [roles, setRoles] = useState([]);
  const [users, setUsers] = useState([]);
  const [catalogModules, setCatalogModules] = useState([]);
  const [allCodes, setAllCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  // Permission List UI Controls (matching staging ERP PERMISSION LIST screenshots)
  const [permPageSize, setPermPageSize] = useState(50);
  const [permCurrentPage, setPermCurrentPage] = useState(1);
  const [permSearchInput, setPermSearchInput] = useState('');
  const [appliedPermSearch, setAppliedPermSearch] = useState('');
  const [permModuleFilter, setPermModuleFilter] = useState('ALL');
  const [permActionFilter, setPermActionFilter] = useState('ALL');
  const [showPermFilters, setShowPermFilters] = useState(false);
  const [showPermExtraCols, setShowPermExtraCols] = useState(false);
  const [permSort, setPermSort] = useState({ field: 'id', dir: 'desc' });
  const [viewingPermission, setViewingPermission] = useState(null);
  const [editingPermission, setEditingPermission] = useState(null);
  const [showPermissionModal, setShowPermissionModal] = useState(false);

  // Role List UI Controls (matching Screenshot 1)
  const [pageSize, setPageSize] = useState(50);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [showFilters, setShowFilters] = useState(false);
  const [compactPills, setCompactPills] = useState(false);
  const [expandedRoles, setExpandedRoles] = useState({});

  // Role Modals
  const [viewingRole, setViewingRole] = useState(null);
  const [editingRole, setEditingRole] = useState(null);
  const [showRoleModal, setShowRoleModal] = useState(false);

  // User Modals & Filters
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('ALL');
  const [showUserModal, setShowUserModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const notify = (type, msg) => {
    setNotification({ type, msg });
    setTimeout(() => setNotification(null), 4000);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [permsData, rolesData, usersData, catData] = await Promise.all([
        api.getPermissions(),
        api.getRoles(),
        api.getUsers(),
        api.getPermissionsCatalog(),
      ]);
      if (Array.isArray(permsData)) setPermissionsList(permsData);
      if (Array.isArray(rolesData)) setRoles(rolesData);
      if (Array.isArray(usersData)) setUsers(usersData);
      if (catData?.modules) {
        setCatalogModules(catData.modules);
        setAllCodes(catData.allCodes || []);
      }
    } catch (err) {
      console.error('Error loading IAM User Management data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Unique module names for Permissions filter dropdown
  const permModuleOptions = useMemo(() => {
    const set = new Set();
    permissionsList.forEach((p) => {
      if (p.module_name) set.add(p.module_name);
    });
    return Array.from(set).sort();
  }, [permissionsList]);

  // Filter & sort permissions
  const filteredPermissions = useMemo(() => {
    const q = (appliedPermSearch || permSearchInput).trim().toLowerCase();
    const list = permissionsList.filter((p) => {
      if (permModuleFilter !== 'ALL' && p.module_name !== permModuleFilter) return false;
      if (permActionFilter !== 'ALL' && p.action !== permActionFilter) return false;
      if (!q) return true;
      return (
        String(p.id).includes(q) ||
        (p.title || '').toLowerCase().includes(q) ||
        (p.module_name || '').toLowerCase().includes(q) ||
        (p.display_label || '').toLowerCase().includes(q)
      );
    });

    const { field, dir } = permSort;
    const mul = dir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      if (field === 'id') return (Number(a.id) - Number(b.id)) * mul;
      return String(a[field] || '').localeCompare(String(b[field] || '')) * mul;
    });
  }, [permissionsList, appliedPermSearch, permSearchInput, permModuleFilter, permActionFilter, permSort]);

  const paginatedPermissions = useMemo(() => {
    const start = (permCurrentPage - 1) * permPageSize;
    return filteredPermissions.slice(start, start + permPageSize);
  }, [filteredPermissions, permCurrentPage, permPageSize]);

  const permTotalPages = Math.max(1, Math.ceil(filteredPermissions.length / permPageSize));

  const togglePermSort = (field) => {
    setPermSort((prev) =>
      prev.field === field
        ? { field, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { field, dir: field === 'id' ? 'desc' : 'asc' }
    );
  };

  const handleOpenAddPermission = () => {
    setEditingPermission(null);
    setShowPermissionModal(true);
  };

  const handleOpenEditPermission = (perm) => {
    setEditingPermission(perm);
    setShowPermissionModal(true);
  };

  const handleSavePermission = async (payload) => {
    const res = editingPermission
      ? await api.updatePermission(editingPermission.id, payload)
      : await api.createPermission(payload);

    if (!res.ok) {
      notify('error', res.error || 'Failed to save permission.');
      return;
    }
    notify('success', res.message || `Permission ${payload.title} saved successfully.`);
    setShowPermissionModal(false);
    setEditingPermission(null);
    await loadData();
    await refreshProfile();
    window.dispatchEvent(new Event('soilex:roles_updated'));
  };

  const handleDeletePermission = async (perm) => {
    if (!window.confirm(`Delete permission "${perm.title}" (ID: ${perm.id})? This will also unassign it from any roles.`)) return;
    const res = await api.deletePermission(perm.id);
    if (!res.ok) {
      notify('error', res.error || 'Failed to delete permission.');
      return;
    }
    notify('success', `Permission "${perm.title}" deleted.`);
    await loadData();
    await refreshProfile();
    window.dispatchEvent(new Event('soilex:roles_updated'));
  };

  const handleExportPermissionsCSV = () => {
    if (!filteredPermissions.length) return;
    const headers = ['ID', 'Title', 'Module Name', 'Display Label', 'Action', 'Status', 'Roles Count'];
    const rows = filteredPermissions.map((p) => [
      p.id,
      `"${p.title}"`,
      `"${p.module_name}"`,
      `"${(p.display_label || '').replace(/"/g, '""')}"`,
      `"${p.action || 'ACCESS'}"`,
      `"${p.status || 'ACTIVE'}"`,
      p.role_count || 0,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SOILEX_ERP_Permissions_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify('success', `Exported ${filteredPermissions.length} permissions to CSV.`);
  };

  // Filter roles
  const filteredRoles = useMemo(() => {
    const q = (appliedSearch || searchInput).trim().toLowerCase();
    return roles.filter((r) => {
      const matchDept = departmentFilter === 'ALL' || r.department === departmentFilter;
      if (!matchDept) return false;
      if (!q) return true;
      const inTitle = (r.title || '').toLowerCase().includes(q) || String(r.id).includes(q);
      const inDept = (r.department || '').toLowerCase().includes(q);
      const inPerms = (r.permissions || []).some((p) => p.toLowerCase().includes(q));
      return inTitle || inDept || inPerms;
    });
  }, [roles, appliedSearch, searchInput, departmentFilter]);

  const paginatedRoles = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRoles.slice(start, start + pageSize);
  }, [filteredRoles, currentPage, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredRoles.length / pageSize));

  // Filter users
  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      const matchRole = userRoleFilter === 'ALL' || (u.role || '').toUpperCase() === userRoleFilter;
      if (!matchRole) return false;
      if (!q) return true;
      return (
        (u.name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.role || '').toLowerCase().includes(q) ||
        (u.department || '').toLowerCase().includes(q)
      );
    });
  }, [users, userSearch, userRoleFilter]);

  const handleOpenAddRole = () => {
    setEditingRole(null);
    setShowRoleModal(true);
  };

  const handleOpenEditRole = (role) => {
    setEditingRole(role);
    setShowRoleModal(true);
  };

  const handleSaveRole = async (payload) => {
    const res = editingRole
      ? await api.updateRole(editingRole.id, payload)
      : await api.createRole(payload);

    if (!res.ok) {
      notify('error', res.error || 'Failed to save role.');
      return;
    }

    notify('success', res.message || `Role ${payload.title} saved successfully.`);
    setShowRoleModal(false);
    setEditingRole(null);
    await loadData();
    await refreshProfile();
    window.dispatchEvent(new Event('soilex:roles_updated'));
  };

  const handleDeleteRole = async (role) => {
    if (role.role_key === 'ADMIN') {
      notify('error', 'Root ADMIN role cannot be deleted.');
      return;
    }
    if (!window.confirm(`Delete role "${role.title}" (ID: ${role.id})?`)) return;
    const res = await api.deleteRole(role.id);
    if (!res.ok) {
      notify('error', res.error || 'Failed to delete role.');
      return;
    }
    notify('success', `Role "${role.title}" deleted.`);
    await loadData();
  };

  const handleExportRolesCSV = () => {
    if (!filteredRoles.length) return;
    const headers = ['ID', 'Title', 'Role Key', 'Department', 'User Count', 'Permission Count', 'Permissions'];
    const rows = filteredRoles.map((r) => [
      r.id,
      `"${r.title}"`,
      `"${r.role_key}"`,
      `"${r.department}"`,
      r.user_count || 0,
      (r.permissions || []).length,
      `"${(r.permissions || []).join(' ')}"`,
    ]);
    const csv = '\uFEFF' + [headers.join(','), ...rows.map((x) => x.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `soilex_erp_roles_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    notify('success', `Exported ${filteredRoles.length} roles to CSV.`);
  };

  const handleSaveUser = async (payload) => {
    let result;
    if (editingUser) {
      result = await api.updateUser(editingUser.id, payload);
    } else {
      result = await api.createUser(payload);
    }
    if (!result) {
      notify('error', 'Failed to save user. Check if email already exists.');
      return;
    }
    notify('success', editingUser ? `Updated user ${payload.name} (${payload.role})` : `Created user ${payload.name} (${payload.role})`);
    setShowUserModal(false);
    setEditingUser(null);
    await loadData();
    window.dispatchEvent(new Event('soilex:employee_updated'));
    if (editingUser?.email === currentUser?.email) {
      await refreshProfile();
    }
  };

  const handleDeleteUser = async (u) => {
    if (u.email === 'admin@soilexlifescience.com') {
      notify('error', 'Root Executive Admin cannot be deleted.');
      return;
    }
    if (!window.confirm(`Delete user "${u.name}" (${u.email})?`)) return;
    const res = await api.deleteUser(u.id);
    if (res) {
      notify('success', `Deleted user ${u.name}.`);
      loadData();
      window.dispatchEvent(new Event('soilex:employee_updated'));
    } else {
      notify('error', 'Could not delete user.');
    }
  };

  const handleImpersonateUser = async (u) => {
    const res = await switchUser(u.email);
    if (res?.success) {
      notify('success', `Switched active session to ${u.name} (${u.role})`);
      if (onSwitchSuccess) onSwitchSuccess(res.user);
    }
  };

  const toggleExpandRole = (roleId) => {
    setExpandedRoles((prev) => ({ ...prev, [roleId]: !prev[roleId] }));
  };

  const canCreatePermission = hasPermission('PERMISSIONS_CREATE');
  const canEditPermission = hasPermission('PERMISSIONS_EDIT');
  const canDeletePermission = hasPermission('PERMISSIONS_DELETE');
  const canCreateRole = hasPermission('ROLES_CREATE');
  const canEditRole = hasPermission('ROLES_EDIT');
  const canDeleteRole = hasPermission('ROLES_DELETE');
  const canCreateUser = hasPermission('USERS_CREATE');
  const canEditUser = hasPermission('USERS_EDIT');
  const canDeleteUser = hasPermission('USERS_DELETE');

  return (
    <div className="p-4 sm:p-6 space-y-5 w-full max-w-full min-w-0">
      {/* Notification Toast */}
      {notification && (
        <div
          className={`fixed bottom-6 right-6 z-[110] px-4 py-3 rounded-xl shadow-xl border flex items-center space-x-2.5 text-xs font-bold ${
            notification.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {notification.type === 'error' ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{notification.msg}</span>
        </div>
      )}

      {/* Top Module Switcher & Primary Action Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center space-x-2 bg-white p-1.5 rounded-xl border border-slate-200 shadow-xs">
          {hasPermission('PERMISSIONS_ACCESS') && (
            <button
              onClick={() => setActiveSubTab('permissions')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeSubTab === 'permissions'
                  ? 'bg-[#0284C7] text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Key className="w-4 h-4" />
              <span>PERMISSIONS</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${activeSubTab === 'permissions' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>
                {permissionsList.length}
              </span>
            </button>
          )}

          {hasPermission('ROLES_ACCESS') && (
            <button
              onClick={() => setActiveSubTab('roles')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeSubTab === 'roles'
                  ? 'bg-[#0284C7] text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>ROLES</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${activeSubTab === 'roles' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>
                {roles.length}
              </span>
            </button>
          )}

          {hasPermission('USERS_ACCESS') && (
            <button
              onClick={() => setActiveSubTab('users')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeSubTab === 'users'
                  ? 'bg-[#1E40AF] text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>USERS</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${activeSubTab === 'users' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>
                {users.length}
              </span>
            </button>
          )}
        </div>

        <div className="flex items-center space-x-2">
          {activeSubTab === 'permissions' && canCreatePermission && (
            <button
              onClick={handleOpenAddPermission}
              className="flex items-center space-x-1.5 px-4 py-2.5 bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold rounded-lg shadow-sm transition uppercase tracking-wide"
            >
              <Plus className="w-4 h-4" />
              <span>ADD PERMISSION</span>
            </button>
          )}
          {activeSubTab === 'roles' && canCreateRole && (
            <button
              onClick={handleOpenAddRole}
              className="flex items-center space-x-1.5 px-4 py-2.5 bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold rounded-lg shadow-sm transition uppercase tracking-wide"
            >
              <Plus className="w-4 h-4" />
              <span>ADD ROLE</span>
            </button>
          )}
          {activeSubTab === 'users' && canCreateUser && (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowImportModal(true)}
                className="flex items-center space-x-1.5 px-3.5 py-2.5 bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold rounded-lg shadow-sm transition uppercase tracking-wide"
              >
                <Upload className="w-4 h-4" />
                <span>IMPORT CSV / EXCEL</span>
              </button>
              <button
                onClick={() => { setEditingUser(null); setShowUserModal(true); }}
                className="flex items-center space-x-1.5 px-4 py-2.5 bg-[#1E40AF] hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-sm transition uppercase tracking-wide"
              >
                <UserPlus className="w-4 h-4" />
                <span>ADD USER</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          TAB 0: PERMISSION LIST (Matching Uploaded PERMISSIONS Screenshots)
         ═══════════════════════════════════════════════════════════════════════ */}
      {activeSubTab === 'permissions' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Card Header */}
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-800 tracking-wide uppercase">PERMISSION LIST</h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Manage granular ERP action permissions across modules linked to Roles &amp; User Access
              </p>
            </div>

            {/* Right Toolbar Green Icon Buttons (Filter, Columns, Excel Export) */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowPermFilters((v) => !v)}
                title="Filter by Module Name or Action"
                className={`p-2 rounded-md text-white transition shadow-xs ${
                  showPermFilters || permModuleFilter !== 'ALL' || permActionFilter !== 'ALL'
                    ? 'bg-sky-800 ring-2 ring-sky-300'
                    : 'bg-[#0284C7] hover:bg-[#0369A1]'
                }`}
              >
                <Filter className="w-4 h-4" />
              </button>
              <button
                onClick={() => setShowPermExtraCols((v) => !v)}
                title="Toggle Action & Role Assignment Columns"
                className={`p-2 rounded-md text-white transition shadow-xs ${
                  showPermExtraCols ? 'bg-sky-800 ring-2 ring-sky-300' : 'bg-[#0284C7] hover:bg-[#0369A1]'
                }`}
              >
                <Columns className="w-4 h-4" />
              </button>
              <button
                onClick={handleExportPermissionsCSV}
                title="Export Permission List to Excel / CSV"
                className="p-2 rounded-md bg-[#0284C7] hover:bg-[#0369A1] text-white transition shadow-xs"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Expandable Module & Action Filter Strip */}
          {showPermFilters && (
            <div className="px-6 py-3 bg-sky-50/70 border-b border-sky-100 flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center space-x-2 flex-wrap gap-y-2">
                <span className="text-[11px] font-bold text-sky-900 uppercase">Module:</span>
                <button
                  onClick={() => { setPermModuleFilter('ALL'); setPermCurrentPage(1); }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition ${
                    permModuleFilter === 'ALL'
                      ? 'bg-[#0284C7] text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  All ({permissionsList.length})
                </button>
                {permModuleOptions.map((mod) => (
                  <button
                    key={mod}
                    onClick={() => { setPermModuleFilter(mod); setPermCurrentPage(1); }}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition ${
                      permModuleFilter === mod
                        ? 'bg-[#0284C7] text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {mod}
                  </button>
                ))}
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-[11px] font-bold text-sky-900 uppercase">Action:</span>
                <select
                  value={permActionFilter}
                  onChange={(e) => { setPermActionFilter(e.target.value); setPermCurrentPage(1); }}
                  className="px-2.5 py-1 bg-white border border-slate-300 rounded text-[11px] font-semibold text-slate-700"
                >
                  <option value="ALL">ALL ACTIONS</option>
                  {Object.keys(ACTION_BADGE_COLORS).map((act) => (
                    <option key={act} value={act}>{act}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Controls Row: SHOW [50] ENTRIES & PRESS ENTER TO SEARCH */}
          <div className="px-6 py-3.5 border-b border-slate-100 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500 uppercase">
              <span>SHOW</span>
              <select
                value={permPageSize}
                onChange={(e) => { setPermPageSize(Number(e.target.value)); setPermCurrentPage(1); }}
                className="px-2.5 py-1.5 border border-slate-200 rounded-md bg-white text-slate-800 font-bold focus:ring-2 focus:ring-sky-500 focus:outline-none"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span>ENTRIES</span>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={permSearchInput}
                onChange={(e) => { setPermSearchInput(e.target.value); setPermCurrentPage(1); }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setAppliedPermSearch(permSearchInput);
                    setPermCurrentPage(1);
                  }
                }}
                placeholder="PRESS ENTER TO SEARCH"
                className="w-full pl-9 pr-8 py-1.5 border border-slate-200 rounded-md text-xs text-slate-700 placeholder:text-slate-400 placeholder:text-[11px] focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-600"
              />
              {(permSearchInput || appliedPermSearch) && (
                <button
                  onClick={() => { setPermSearchInput(''); setAppliedPermSearch(''); setPermCurrentPage(1); }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Permissions Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-white text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                  <th
                    onClick={() => togglePermSort('id')}
                    className="px-5 py-3.5 w-20 cursor-pointer hover:text-emerald-700 select-none"
                  >
                    <span className="inline-flex items-center space-x-1">
                      <span>ID</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </span>
                  </th>
                  <th
                    onClick={() => togglePermSort('title')}
                    className="px-5 py-3.5 cursor-pointer hover:text-emerald-700 select-none"
                  >
                    <span className="inline-flex items-center space-x-1">
                      <span>TITLE</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </span>
                  </th>
                  <th
                    onClick={() => togglePermSort('module_name')}
                    className="px-5 py-3.5 w-48 cursor-pointer hover:text-emerald-700 select-none"
                  >
                    <span className="inline-flex items-center space-x-1">
                      <span>MODULE NAME</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </span>
                  </th>
                  <th
                    onClick={() => togglePermSort('display_label')}
                    className="px-5 py-3.5 cursor-pointer hover:text-emerald-700 select-none"
                  >
                    <span className="inline-flex items-center space-x-1">
                      <span>DISPLAY LABEL</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </span>
                  </th>
                  {showPermExtraCols && (
                    <>
                      <th className="px-4 py-3.5 w-28">ACTION</th>
                      <th className="px-4 py-3.5 w-28">ROLES</th>
                    </>
                  )}
                  <th className="px-5 py-3.5 text-right w-28"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {loading && permissionsList.length === 0 ? (
                  <tr>
                    <td colSpan={showPermExtraCols ? 7 : 5} className="px-6 py-12 text-center text-slate-400">
                      <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-sky-600" />
                      Loading permissions catalog...
                    </td>
                  </tr>
                ) : paginatedPermissions.length === 0 ? (
                  <tr>
                    <td colSpan={showPermExtraCols ? 7 : 5} className="px-6 py-12 text-center text-slate-400">
                      No permissions match your current search or module filter.
                    </td>
                  </tr>
                ) : (
                  paginatedPermissions.map((perm, idx) => (
                    <tr
                      key={perm.id}
                      className={`${idx % 2 === 0 ? 'bg-slate-50/70' : 'bg-white'} hover:bg-sky-50/40 transition-colors`}
                    >
                      <td className="px-5 py-3.5 font-mono text-slate-600 align-middle">
                        {perm.id}
                      </td>
                      <td className="px-5 py-3.5 font-medium text-slate-700 tracking-wide uppercase align-middle break-all">
                        {perm.title}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 font-medium uppercase align-middle whitespace-nowrap">
                        {perm.module_name}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 uppercase align-middle">
                        {perm.display_label}
                      </td>
                      {showPermExtraCols && (
                        <>
                          <td className="px-4 py-3.5 align-middle">
                            <span className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase ${ACTION_BADGE_COLORS[perm.action] || 'bg-slate-50 text-slate-700 border-slate-200'}`}>
                              {perm.action || 'ACCESS'}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 align-middle">
                            <button
                              onClick={() => setViewingPermission(perm)}
                              className="text-[11px] font-bold text-[#0284C7] hover:underline"
                            >
                              {perm.role_count || 0} Role(s)
                            </button>
                          </td>
                        </>
                      )}
                      <td className="px-5 py-3.5 text-right whitespace-nowrap align-middle">
                        <div className="inline-flex items-center space-x-2">
                          <button
                            onClick={() => setViewingPermission(perm)}
                            title="View Permission Details & Roles Holding Access"
                            className="p-1.5 text-[#0284C7] hover:bg-sky-50 rounded-md transition"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {canEditPermission && (
                            <button
                              onClick={() => handleOpenEditPermission(perm)}
                              title="Edit Permission"
                              className="p-1.5 text-[#0284C7] hover:bg-sky-50 rounded-md transition"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                          )}
                          {canDeletePermission && (
                            <button
                              onClick={() => handleDeletePermission(perm)}
                              title="Delete Permission"
                              className="p-1.5 text-[#0284C7] hover:text-rose-600 hover:bg-rose-50 rounded-md transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/40 flex items-center justify-between flex-wrap gap-2 text-xs text-slate-500">
            <div>
              Showing <span className="font-bold text-slate-700">{filteredPermissions.length ? (permCurrentPage - 1) * permPageSize + 1 : 0}</span> to{' '}
              <span className="font-bold text-slate-700">{Math.min(permCurrentPage * permPageSize, filteredPermissions.length)}</span> of{' '}
              <span className="font-bold text-slate-700">{filteredPermissions.length}</span> entries
            </div>
            <div className="flex items-center space-x-1">
              <button
                disabled={permCurrentPage <= 1}
                onClick={() => setPermCurrentPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1 rounded border border-slate-200 bg-white text-slate-600 disabled:opacity-40 hover:bg-slate-50 font-semibold"
              >
                Previous
              </button>
              {Array.from({ length: permTotalPages }, (_, i) => i + 1)
                .slice(Math.max(0, permCurrentPage - 3), Math.min(permTotalPages, permCurrentPage + 2))
                .map((p) => (
                  <button
                    key={p}
                    onClick={() => setPermCurrentPage(p)}
                    className={`px-2.5 py-1 rounded border font-bold ${
                      p === permCurrentPage
                        ? 'bg-[#0284C7] text-white border-[#0284C7]'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              <button
                disabled={permCurrentPage >= permTotalPages}
                onClick={() => setPermCurrentPage((p) => Math.min(permTotalPages, p + 1))}
                className="px-2.5 py-1 rounded border border-slate-200 bg-white text-slate-600 disabled:opacity-40 hover:bg-slate-50 font-semibold"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          TAB 1: ROLE LIST (Matching User Screenshots 1 - 7)
         ═══════════════════════════════════════════════════════════════════════ */}
      {activeSubTab === 'roles' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Card Header */}
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-800 tracking-wide uppercase">ROLE LIST</h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Configure department roles and module/action permissions controlling ERP access
              </p>
            </div>

            {/* Right Green Utility Buttons matching Screenshot 1 */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowFilters((v) => !v)}
                title="Filter Roles by Department"
                className={`p-2 rounded-lg text-white transition shadow-xs ${showFilters ? 'bg-sky-800 ring-2 ring-sky-300' : 'bg-[#0284C7] hover:bg-[#0369A1]'}`}
              >
                <Filter className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCompactPills((v) => !v)}
                title={compactPills ? 'Expand All Permission Pills' : 'Compact Pill View'}
                className={`p-2 rounded-lg text-white transition shadow-xs ${compactPills ? 'bg-teal-700' : 'bg-[#0284C7] hover:bg-[#0369A1]'}`}
              >
                <Columns className="w-4 h-4" />
              </button>
              <button
                onClick={handleExportRolesCSV}
                title="Export Role Matrix CSV"
                className="p-2 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white transition shadow-xs"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Optional Department Filter Strip */}
          {showFilters && (
            <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex items-center flex-wrap gap-2">
              <span className="text-[10px] font-bold text-slate-500 uppercase mr-1">Department:</span>
              <button
                onClick={() => { setDepartmentFilter('ALL'); setCurrentPage(1); }}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition ${
                  departmentFilter === 'ALL' ? 'bg-[#0284C7] text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                All Departments ({roles.length})
              </button>
              {Array.from(new Set(roles.map((r) => r.department))).map((dept) => (
                <button
                  key={dept}
                  onClick={() => { setDepartmentFilter(dept); setCurrentPage(1); }}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition ${
                    departmentFilter === dept ? 'bg-[#0284C7] text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {dept}
                </button>
              ))}
            </div>
          )}

          {/* Table Controls Row (SHOW 50 ENTRIES & PRESS ENTER TO SEARCH) */}
          <div className="px-6 py-3.5 border-b border-slate-100 flex items-center justify-between flex-wrap gap-3 bg-white">
            <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500 uppercase">
              <span>SHOW</span>
              <select
                value={pageSize}
                onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
                className="border border-slate-300 rounded-md px-2.5 py-1.5 text-xs font-bold text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {[10, 25, 50, 100].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
              <span>ENTRIES</span>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => { setSearchInput(e.target.value); setCurrentPage(1); }}
                onKeyDown={(e) => { if (e.key === 'Enter') { setAppliedSearch(searchInput); setCurrentPage(1); } }}
                placeholder="PRESS ENTER TO SEARCH"
                className="pl-8 pr-7 py-1.5 border border-slate-300 rounded-md text-xs text-slate-700 placeholder:text-slate-400 w-60 sm:w-72 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              {searchInput && (
                <button
                  onClick={() => { setSearchInput(''); setAppliedSearch(''); }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Role List Data Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="px-5 py-3 w-16">ID</th>
                  <th className="px-4 py-3 w-48">TITLE</th>
                  <th className="px-4 py-3">PERMISSIONS</th>
                  <th className="px-5 py-3 w-28 text-right">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="py-16 text-center text-xs text-slate-400">
                      Loading roles & permissions matrix...
                    </td>
                  </tr>
                ) : paginatedRoles.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-16 text-center text-xs text-slate-400">
                      No roles found matching your filter.
                    </td>
                  </tr>
                ) : (
                  paginatedRoles.map((role, idx) => {
                    const perms = role.permissions || [];
                    const isExpanded = !!expandedRoles[role.id];
                    const maxInitial = compactPills ? 12 : 42;
                    const visiblePerms = isExpanded || perms.length <= maxInitial ? perms : perms.slice(0, maxInitial);
                    const hiddenCount = perms.length - visiblePerms.length;
                    const searchLower = searchInput.trim().toLowerCase();

                    return (
                      <tr
                        key={role.id}
                        className={`align-top transition-colors ${
                          idx % 2 === 0 ? 'bg-slate-50/60 hover:bg-slate-100/70' : 'bg-white hover:bg-slate-50/80'
                        }`}
                      >
                        <td className="px-5 py-4 text-xs font-mono font-bold text-slate-600">{role.id}</td>
                        <td className="px-4 py-4">
                          <div className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                            {role.title}
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1">
                            <span className="inline-flex items-center px-2 py-0.5 rounded bg-slate-200/70 text-slate-700 text-[10px] font-semibold">
                              <Building2 className="w-2.5 h-2.5 mr-1 text-slate-500" />
                              {role.department}
                            </span>
                          </div>
                          <div className="mt-1.5 text-[10px] text-slate-500 font-medium">
                            {perms.length} permissions • {role.user_count || 0} user(s)
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex flex-wrap gap-1.5">
                            {visiblePerms.map((code) => {
                              const isMatched = searchLower && code.toLowerCase().includes(searchLower);
                              return (
                                <span
                                  key={code}
                                  className={`inline-block px-2.5 py-1 rounded text-[10px] font-bold tracking-tight uppercase transition-all ${
                                    isMatched
                                      ? 'bg-amber-500 text-white ring-2 ring-amber-300 shadow-xs'
                                      : 'bg-[#0891b2] hover:bg-[#0e7490] text-white'
                                  }`}
                                >
                                  {code}
                                </span>
                              );
                            })}
                            {hiddenCount > 0 && (
                              <button
                                onClick={() => toggleExpandRole(role.id)}
                                className="inline-flex items-center px-2.5 py-1 rounded text-[10px] font-bold bg-slate-200 hover:bg-slate-300 text-slate-800 transition"
                              >
                                +{hiddenCount} MORE PERMISSIONS
                              </button>
                            )}
                            {isExpanded && perms.length > maxInitial && (
                              <button
                                onClick={() => toggleExpandRole(role.id)}
                                className="inline-flex items-center px-2.5 py-1 rounded text-[10px] font-bold bg-slate-200 hover:bg-slate-300 text-slate-700 transition"
                              >
                                SHOW LESS
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center space-x-2">
                            <button
                              onClick={() => setViewingRole(role)}
                              title="View Full Role Permissions & Assigned Users"
                              className="p-1.5 text-[#0284C7] hover:bg-sky-50 rounded-md transition"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            {canEditRole && (
                              <button
                                onClick={() => handleOpenEditRole(role)}
                                title="Edit Role Permissions"
                                className="p-1.5 text-[#0284C7] hover:bg-sky-50 rounded-md transition"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                            )}
                            {canDeleteRole && role.role_key !== 'ADMIN' && (
                              <button
                                onClick={() => handleDeleteRole(role)}
                                title="Delete Role"
                                className="p-1.5 text-[#0284C7] hover:text-rose-600 hover:bg-rose-50 rounded-md transition"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="px-6 py-3 border-t border-slate-200 bg-slate-50/60 flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing {filteredRoles.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} to{' '}
              {Math.min(currentPage * pageSize, filteredRoles.length)} of {filteredRoles.length} roles
            </span>
            <div className="flex items-center space-x-1">
              <button
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => p - 1)}
                className="px-3 py-1 border border-slate-300 rounded bg-white text-slate-700 disabled:opacity-40 font-semibold"
              >
                Prev
              </button>
              <span className="px-2 font-mono font-bold text-slate-700">
                {currentPage} / {totalPages}
              </span>
              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
                className="px-3 py-1 border border-slate-300 rounded bg-white text-slate-700 disabled:opacity-40 font-semibold"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          TAB 2: USERS DIRECTORY (Department & Role Assignment)
         ═══════════════════════════════════════════════════════════════════════ */}
      {activeSubTab === 'users' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-800 uppercase tracking-wide">ERP USERS & ACCESS ASSIGNMENT</h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Assign department roles to user accounts to determine module & action permissions across the ERP
              </p>
            </div>
            <div className="flex items-center space-x-2 flex-wrap gap-y-2">
              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white"
              >
                <option value="ALL">All Roles ({users.length})</option>
                {roles.map((r) => (
                  <option key={r.role_key} value={r.role_key}>
                    {r.title} ({r.department})
                  </option>
                ))}
              </select>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search user name, email, dept..."
                  className="pl-8 pr-3 py-1.5 border border-slate-300 rounded-lg text-xs w-56 sm:w-64"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="px-5 py-3">USER / ACCOUNT</th>
                  <th className="px-4 py-3">EMAIL / LOGIN ID</th>
                  <th className="px-4 py-3">PARENT HEAD</th>
                  <th className="px-4 py-3">DEPARTMENT</th>
                  <th className="px-4 py-3">ASSIGNED ROLE(S)</th>
                  <th className="px-4 py-3">PERMISSIONS</th>
                  <th className="px-4 py-3">STATUS</th>
                  <th className="px-5 py-3 text-right">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => {
                  const matchedRole = roles.find(
                    (r) =>
                      r.role_key === String(u.role || '').toUpperCase() ||
                      (u.role === 'HR_MANAGER' && r.role_key === 'HR') ||
                      (u.role === 'QUALITY_MANAGER' && r.role_key === 'QC')
                  );
                  const secRoleList = String(u.secondary_roles || '').split(',').map(s => s.trim()).filter(Boolean);
                  const permCount = matchedRole ? matchedRole.permissions?.length || 0 : 0;
                  const isCurrent = currentUser?.email?.toLowerCase() === u.email?.toLowerCase();
                  const isInactive = String(u.status || 'ACTIVE').toUpperCase() === 'INACTIVE';

                  return (
                    <tr key={u.id} className={`hover:bg-slate-50/80 transition ${isInactive ? 'bg-rose-50/20 opacity-85' : ''}`}>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center space-x-2">
                          <div className={`w-8 h-8 rounded-full text-white font-bold flex items-center justify-center text-xs shrink-0 ${isInactive ? 'bg-slate-400' : 'bg-[#1E40AF]'}`}>
                            {(u.name || 'U').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 flex items-center space-x-1.5">
                              <span>{u.name}</span>
                              {isCurrent && (
                                <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[9px] font-black uppercase">
                                  YOU
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono">{u.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-blue-700">{u.email}</td>
                      <td className="px-4 py-3.5 text-slate-600 text-[11px] font-medium">
                        {u.parent_head || 'CEO'}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-semibold text-[11px]">
                          {u.department || matchedRole?.department || 'General'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-1">
                          <span className="inline-flex items-center px-2.5 py-1 rounded bg-[#0891b2] text-white font-bold text-[10px] uppercase tracking-wide">
                            {u.role}
                          </span>
                          {secRoleList.map(sr => (
                            <span key={sr} className="inline-flex items-center px-2 py-1 rounded bg-indigo-600 text-white font-bold text-[10px] uppercase">
                              +{sr}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        {isInactive ? (
                          <span className="text-[10px] font-bold text-rose-600">Suspended (Inactive)</span>
                        ) : matchedRole ? (
                          <button
                            onClick={() => setViewingRole(matchedRole)}
                            className="text-[11px] font-bold text-teal-700 hover:underline flex items-center space-x-1"
                          >
                            <Key className="w-3 h-3" />
                            <span>{permCount} Permissions</span>
                          </button>
                        ) : (
                          <span className="text-slate-400 text-[11px]">Default</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            !isInactive
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {u.status || 'ACTIVE'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-1.5">
                        <button
                          onClick={() => handleImpersonateUser(u)}
                          title="Switch Session to Test This User's Role Access"
                          className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded text-[10px] font-bold transition"
                        >
                          Test Role
                        </button>
                        {canEditUser && (
                          <button
                            onClick={() => { setEditingUser(u); setShowUserModal(true); }}
                            title="Edit User Role & Department"
                            className="p-1.5 text-[#0284C7] hover:bg-sky-50 rounded transition"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {canDeleteUser && u.email !== 'admin@soilexlifescience.com' && (
                          <button
                            onClick={() => handleDeleteUser(u)}
                            title="Delete User"
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          MODAL 0: VIEW & ADD/EDIT PERMISSION MODALS
         ═══════════════════════════════════════════════════════════════════════ */}
      {viewingPermission && (
        <ViewPermissionModal
          permission={viewingPermission}
          roles={roles.filter((r) => (r.permissions || []).includes(viewingPermission.title))}
          onClose={() => setViewingPermission(null)}
          onEdit={canEditPermission ? () => { const p = viewingPermission; setViewingPermission(null); handleOpenEditPermission(p); } : null}
        />
      )}

      {showPermissionModal && (
        <PermissionEditorModal
          permission={editingPermission}
          moduleOptions={permModuleOptions}
          onClose={() => { setShowPermissionModal(false); setEditingPermission(null); }}
          onSave={handleSavePermission}
        />
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          MODAL 1: VIEW ROLE DETAILS & MODULAR PERMISSIONS
         ═══════════════════════════════════════════════════════════════════════ */}
      {viewingRole && (
        <ViewRoleModal
          role={viewingRole}
          users={users.filter((u) => {
            const rUpper = String(u.role || '').toUpperCase();
            const secs = String(u.secondary_roles || '').toUpperCase().split(',').map((s) => s.trim());
            return (
              rUpper === viewingRole.role_key ||
              secs.includes(viewingRole.role_key) ||
              (rUpper === 'HR_MANAGER' && viewingRole.role_key === 'HR') ||
              (rUpper === 'QUALITY_MANAGER' && viewingRole.role_key === 'QC')
            );
          })}
          catalogModules={catalogModules}
          onClose={() => setViewingRole(null)}
          onEdit={canEditRole ? () => { const r = viewingRole; setViewingRole(null); handleOpenEditRole(r); } : null}
        />
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          MODAL 2: ADD / EDIT ROLE WITH INTERACTIVE PERMISSION MATRIX
         ═══════════════════════════════════════════════════════════════════════ */}
      {showRoleModal && (
        <RoleEditorModal
          role={editingRole}
          existingRoles={roles}
          catalogModules={catalogModules}
          allCodes={allCodes}
          onClose={() => { setShowRoleModal(false); setEditingRole(null); }}
          onSave={handleSaveRole}
        />
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          MODAL 3: ADD / EDIT USER ACCOUNT & ROLE ASSIGNMENT
         ═══════════════════════════════════════════════════════════════════════ */}
      {showUserModal && (
        <UserEditorModal
          user={editingUser}
          roles={roles}
          onClose={() => { setShowUserModal(false); setEditingUser(null); }}
          onSave={handleSaveUser}
        />
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          MODAL 4: BULK IMPORT CSV / EXCEL USERS
         ═══════════════════════════════════════════════════════════════════════ */}
      {showImportModal && (
        <BulkImportUsersModal
          onClose={() => setShowImportModal(false)}
          onImported={async (msg) => {
            notify('success', msg);
            setShowImportModal(false);
            await loadData();
            window.dispatchEvent(new Event('soilex:employee_updated'));
          }}
          onError={(err) => notify('error', err)}
        />
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   VIEW ROLE MODAL
   ───────────────────────────────────────────────────────────────────────────── */
function ViewRoleModal({ role, users, catalogModules, onClose, onEdit }) {
  const permSet = new Set(role.permissions || []);

  return (
    <div className="fixed inset-0 z-[120] bg-slate-900/60 backdrop-blur-xs flex items-start justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl my-6 border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 bg-slate-200 text-slate-700 font-mono text-xs font-bold rounded">
                ID #{role.id}
              </span>
              <h3 className="text-base font-black text-slate-900 uppercase">{role.title}</h3>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                {role.department}
              </span>
            </div>
            {role.description && <p className="text-xs text-slate-500 mt-1">{role.description}</p>}
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[72vh] overflow-y-auto">
          {/* Assigned Users */}
          <div>
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Assigned Department Users ({users.length})
            </h4>
            {users.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No active user accounts currently assigned to this role.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {users.map((u) => (
                  <div key={u.id} className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span className="font-bold text-slate-800">{u.name}</span>
                    <span className="font-mono text-[11px] text-slate-500">({u.email})</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Permissions Grouped by Module */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Granted Permissions by ERP Module ({permSet.size} Total)
            </h4>
            {catalogModules.map((mod) => {
              const matched = mod.permissions.filter((p) => permSet.has(p.code));
              if (matched.length === 0) return null;
              return (
                <div key={mod.module} className="border border-slate-200 rounded-xl overflow-hidden">
                  <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">{mod.module}</span>
                    <span className="text-[10px] font-mono font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                      {matched.length} / {mod.permissions.length}
                    </span>
                  </div>
                  <div className="p-3 flex flex-wrap gap-1.5">
                    {matched.map((p) => (
                      <span
                        key={p.code}
                        title={p.label}
                        className="px-2.5 py-1 rounded bg-[#0891b2] text-white text-[10px] font-bold uppercase"
                      >
                        {p.code}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end space-x-3">
          {onEdit && (
            <button
              onClick={onEdit}
              className="px-4 py-2 bg-[#0284C7] hover:bg-[#0369A1] text-white rounded-lg text-xs font-bold flex items-center space-x-1.5"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit Role Permissions</span>
            </button>
          )}
          <button
            onClick={onClose}
            className="px-5 py-2 border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-bold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   ROLE EDITOR MODAL (CREATE / EDIT ROLE + MODULE PERMISSION MATRIX)
   ───────────────────────────────────────────────────────────────────────────── */
function RoleEditorModal({ role, existingRoles, catalogModules, allCodes, onClose, onSave }) {
  const [title, setTitle] = useState(role?.title || '');
  const [department, setDepartment] = useState(role?.department || 'Operations & Supply');
  const [description, setDescription] = useState(role?.description || '');
  const [selectedPerms, setSelectedPerms] = useState(() => new Set(role?.permissions || []));
  const [permSearch, setPermSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('ALL');
  const [openModules, setOpenModules] = useState(() => {
    const initial = {};
    catalogModules.forEach((m, i) => { initial[m.module] = i < 3; });
    return initial;
  });
  const [saving, setSaving] = useState(false);

  const togglePermission = (code) => {
    setSelectedPerms((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  };

  const toggleModuleAll = (modPerms) => {
    const codes = modPerms.map((p) => p.code);
    const allSelected = codes.every((c) => selectedPerms.has(c));
    setSelectedPerms((prev) => {
      const next = new Set(prev);
      codes.forEach((c) => {
        if (allSelected) next.delete(c);
        else next.add(c);
      });
      return next;
    });
  };

  const applyTemplate = (templateRoleKey) => {
    if (!templateRoleKey) return;
    const tpl = existingRoles.find((r) => r.role_key === templateRoleKey);
    if (tpl) {
      setSelectedPerms(new Set(tpl.permissions || []));
      if (!department) setDepartment(tpl.department);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await onSave({
        title: title.trim().toUpperCase(),
        department,
        description,
        permissions: Array.from(selectedPerms),
      });
    } finally {
      setSaving(false);
    }
  };

  const q = permSearch.trim().toLowerCase();

  return (
    <div className="fixed inset-0 z-[120] bg-slate-900/60 backdrop-blur-xs flex items-start justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl my-4 border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-base font-black text-slate-800 uppercase tracking-tight">
              {role ? `Edit Role: ${role.title} (ID #${role.id})` : 'Create New ERP Role'}
            </h3>
            <p className="text-[11px] text-slate-500">
              Select department scope and granular module/action permissions
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Top Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">ROLE TITLE *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value.toUpperCase())}
                placeholder="e.g. EXPORT_MANAGER"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold uppercase focus:ring-2 focus:ring-sky-600"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">DEPARTMENT *</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-semibold"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                CLONE FROM ROLE TEMPLATE (OPTIONAL)
              </label>
              <select
                defaultValue=""
                onChange={(e) => applyTemplate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-700"
              >
                <option value="">-- Select Template to Clone --</option>
                {existingRoles.map((r) => (
                  <option key={r.role_key} value={r.role_key}>
                    {r.title} ({r.permissions?.length || 0} perms)
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">ROLE DESCRIPTION</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe which department users and actions this role authorizes..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          {/* Permission Matrix Toolbar */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center space-x-2 flex-wrap gap-y-1.5">
              <span className="text-xs font-bold text-slate-700 mr-1">
                PERMISSIONS ({selectedPerms.size} / {allCodes.length})
              </span>
              <button
                type="button"
                onClick={() => setSelectedPerms(new Set(allCodes))}
                className="px-2.5 py-1 bg-emerald-700 text-white rounded text-[10px] font-bold hover:bg-emerald-800"
              >
                Select All
              </button>
              <button
                type="button"
                onClick={() => setSelectedPerms(new Set())}
                className="px-2.5 py-1 bg-white border border-slate-300 text-slate-700 rounded text-[10px] font-bold hover:bg-slate-100"
              >
                Clear All
              </button>
              <div className="h-4 w-px bg-slate-300 mx-1" />
              {['ALL', 'ACCESS', 'CREATE', 'EDIT', 'DELETE', 'APPROVE', 'CONFIRM'].map((act) => (
                <button
                  key={act}
                  type="button"
                  onClick={() => setActionFilter(act)}
                  className={`px-2 py-1 rounded text-[10px] font-bold transition ${
                    actionFilter === act
                      ? 'bg-[#0891b2] text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {act}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={permSearch}
                onChange={(e) => setPermSearch(e.target.value)}
                placeholder="Filter permissions..."
                className="pl-8 pr-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white w-52"
              />
            </div>
          </div>

          {/* Modular Permission Checkboxes */}
          <div className="max-h-[45vh] overflow-y-auto space-y-3 pr-1">
            {catalogModules.map((mod) => {
              const visiblePerms = mod.permissions.filter((p) => {
                const matchAct = actionFilter === 'ALL' || p.action === actionFilter;
                const matchQ =
                  !q || p.code.toLowerCase().includes(q) || p.label.toLowerCase().includes(q) || mod.module.toLowerCase().includes(q);
                return matchAct && matchQ;
              });

              if (visiblePerms.length === 0) return null;
              const selectedCount = mod.permissions.filter((p) => selectedPerms.has(p.code)).length;
              const allModSelected = selectedCount === mod.permissions.length;
              const isOpen = q || actionFilter !== 'ALL' ? true : !!openModules[mod.module];

              return (
                <div key={mod.module} className="border border-slate-200 rounded-xl overflow-hidden">
                  <div
                    onClick={() => setOpenModules((prev) => ({ ...prev, [mod.module]: !prev[mod.module] }))}
                    className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between cursor-pointer hover:bg-slate-100/80"
                  >
                    <div className="flex items-center space-x-2">
                      {isOpen ? <ChevronDown className="w-4 h-4 text-slate-500" /> : <ChevronRight className="w-4 h-4 text-slate-500" />}
                      <span className="text-xs font-bold text-slate-800 uppercase">{mod.module}</span>
                      <span className="text-[10px] text-slate-500 font-medium">({mod.department})</span>
                    </div>
                    <div className="flex items-center space-x-2" onClick={(e) => e.stopPropagation()}>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
                        {selectedCount} / {mod.permissions.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleModuleAll(mod.permissions)}
                        className={`px-2.5 py-1 rounded text-[10px] font-bold transition ${
                          allModSelected
                            ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                            : 'bg-[#0891b2] text-white hover:bg-[#0e7490]'
                        }`}
                      >
                        {allModSelected ? 'Uncheck Module' : 'Select Module'}
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 bg-white">
                      {visiblePerms.map((p) => {
                        const checked = selectedPerms.has(p.code);
                        return (
                          <label
                            key={p.code}
                            className={`flex items-start space-x-2 p-2 rounded-lg border cursor-pointer transition-all text-xs ${
                              checked
                                ? 'bg-teal-50/70 border-teal-300 shadow-2xs'
                                : 'bg-white border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => togglePermission(p.code)}
                              className="mt-0.5 rounded text-teal-600 focus:ring-teal-500"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="font-mono text-[10px] font-bold text-slate-800 break-all">{p.code}</div>
                              <div className="flex items-center justify-between mt-0.5 gap-1">
                                <span className="text-[10px] text-slate-500 truncate">{p.label}</span>
                                <span
                                  className={`px-1.5 py-0.2 rounded text-[9px] font-bold border shrink-0 ${
                                    ACTION_BADGE_COLORS[p.action] || 'bg-slate-100 text-slate-600 border-slate-200'
                                  }`}
                                >
                                  {p.action}
                                </span>
                              </div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-bold hover:bg-slate-100"
            >
              CANCEL
            </button>
            <button
              type="submit"
              disabled={saving || !title.trim()}
              className="px-6 py-2 bg-[#0284C7] hover:bg-[#0369A1] text-white rounded-lg text-xs font-bold shadow-sm disabled:opacity-50"
            >
              {saving ? 'SAVING...' : role ? 'UPDATE ROLE' : 'CREATE ROLE'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   USER EDITOR MODAL (PROVISION USER & ASSIGN DEPARTMENT ROLE)
   ───────────────────────────────────────────────────────────────────────────── */
function UserEditorModal({ user, roles, onClose, onSave }) {
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    password: '',
    role: user?.role || 'EMPLOYEE',
    secondary_roles: user?.secondary_roles || '',
    department: user?.department || 'Sales & Export',
    parent_head: user?.parent_head || 'CEO',
    status: user?.status || 'ACTIVE',
  });
  const [saving, setSaving] = useState(false);

  const selectedRoleObj = roles.find(
    (r) =>
      r.role_key === String(form.role).toUpperCase() ||
      (form.role === 'HR_MANAGER' && r.role_key === 'HR') ||
      (form.role === 'QUALITY_MANAGER' && r.role_key === 'QC')
  );

  const handleRoleChange = (newRoleKey) => {
    const rObj = roles.find((r) => r.role_key === newRoleKey);
    setForm((prev) => ({
      ...prev,
      role: newRoleKey,
      department: rObj?.department || prev.department,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        role: form.role,
        secondary_roles: form.secondary_roles || null,
        department: form.department,
        parent_head: form.parent_head || null,
        status: form.status,
      };
      if (!user) {
        payload.password = form.password || 'emp123';
      } else if (form.password.trim()) {
        payload.password = form.password.trim();
      }
      await onSave(payload);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[120] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-base font-black text-slate-800 uppercase">
            {user ? `Edit User Account: ${user.name}` : 'Add New ERP User'}
          </h3>
          <button onClick={onClose} className="p-1 hover:bg-slate-200 rounded-lg text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">FULL NAME *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              placeholder="e.g. Aniket Sharma"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">WORK EMAIL (LOGIN ID) *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
              placeholder="e.g. purchase@ivicl.com"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">ASSIGNED ERP ROLE *</label>
              <select
                value={form.role}
                onChange={(e) => handleRoleChange(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold text-slate-800"
              >
                {roles.map((r) => (
                  <option key={r.role_key} value={r.role_key}>
                    {r.title} ({r.permissions?.length || 0} perms)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">DEPARTMENT *</label>
              <select
                value={form.department}
                onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-semibold"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                {user ? 'NEW PASSWORD (OPTIONAL)' : 'PASSWORD *'}
              </label>
              <input
                type="password"
                required={!user}
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                placeholder={user ? 'Leave blank to keep unchanged' : 'Min 6 chars'}
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">STATUS</label>
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">PARENT HEAD</label>
              <input
                type="text"
                value={form.parent_head}
                onChange={(e) => setForm((f) => ({ ...f, parent_head: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                placeholder="e.g. CEO / Đoàn Thị Nhung"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">SECONDARY ROLES (COMMA-SEP)</label>
              <input
                type="text"
                value={form.secondary_roles}
                onChange={(e) => setForm((f) => ({ ...f, secondary_roles: e.target.value.toUpperCase() }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                placeholder="e.g. QC, ADMIN"
              />
            </div>
          </div>

          {selectedRoleObj && (
            <div className="p-3 bg-teal-50/70 border border-teal-200 rounded-xl space-y-1">
              <div className="text-[10px] font-bold text-teal-900 uppercase">
                Effective Access via Role: {selectedRoleObj.title} ({selectedRoleObj.permissions?.length || 0} Permissions)
              </div>
              <p className="text-[11px] text-teal-800">{selectedRoleObj.description}</p>
            </div>
          )}

          <div className="flex justify-end space-x-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg font-bold hover:bg-slate-100"
            >
              CANCEL
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 bg-[#1E40AF] hover:bg-blue-800 text-white rounded-lg font-bold shadow-sm disabled:opacity-50"
            >
              {saving ? 'SAVING...' : user ? 'SAVE CHANGES' : 'CREATE USER'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   BULK IMPORT CSV / EXCEL MODAL
   ───────────────────────────────────────────────────────────────────────────── */
function BulkImportUsersModal({ onClose, onImported, onError }) {
  const [csvText, setCsvText] = useState('Name,Email,Parent Head,Roles,Status\n');
  const [defaultPwd, setDefaultPwd] = useState('ivicl@123');
  const [importing, setImporting] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setCsvText(String(ev.target?.result || ''));
    reader.readAsText(file);
  };

  const handleImport = async (e) => {
    e.preventDefault();
    setImporting(true);
    try {
      const res = await api.bulkImportUsers(csvText, defaultPwd);
      if (!res.ok) {
        onError(res.error || 'Import failed');
      } else {
        onImported(res.message || `Imported ${res.data?.totalUnique || 0} users.`);
      }
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[120] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-base font-black text-slate-800 uppercase">Bulk Import Users (CSV / Excel Export)</h3>
            <p className="text-[11px] text-slate-500">Format: Name,Email,Parent Head,Roles,Status (Yes/No)</p>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-slate-200 rounded-lg text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleImport} className="p-6 space-y-4 text-xs">
          <div className="flex items-center justify-between gap-3">
            <label className="text-[11px] font-bold text-slate-700 cursor-pointer bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-lg border border-slate-300">
              <span>Upload .csv File</span>
              <input type="file" accept=".csv,.txt" onChange={handleFileChange} className="hidden" />
            </label>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Default Password:</span>
              <input
                type="text"
                value={defaultPwd}
                onChange={(e) => setDefaultPwd(e.target.value)}
                className="px-2.5 py-1.5 border border-slate-300 rounded font-mono text-xs w-32"
              />
            </div>
          </div>

          <textarea
            rows={10}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            className="w-full p-3 border border-slate-300 rounded-xl font-mono text-[11px] focus:ring-2 focus:ring-sky-600"
            placeholder="Name,Email,Parent Head,Roles,Status"
            required
          />

          <div className="flex justify-end space-x-3 pt-3 border-t border-slate-200">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-slate-300 rounded-lg font-bold text-slate-600">
              CANCEL
            </button>
            <button
              type="submit"
              disabled={importing}
              className="px-5 py-2 bg-sky-700 hover:bg-sky-800 text-white rounded-lg font-bold shadow-sm disabled:opacity-50"
            >
              {importing ? 'IMPORTING...' : 'IMPORT & ASSIGN ROLES'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   VIEW PERMISSION MODAL
   ───────────────────────────────────────────────────────────────────────────── */
function ViewPermissionModal({ permission, roles, onClose, onEdit }) {
  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-r from-[#0284C7] to-[#1D4ED8] text-white flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-2">
              <Key className="w-5 h-5 text-sky-200" />
              <h3 className="font-bold text-base tracking-wide uppercase">Permission Details</h3>
              <span className="px-2 py-0.5 rounded bg-white/20 text-[10px] font-mono">ID #{permission.id}</span>
            </div>
            <p className="text-xs text-sky-100 mt-0.5 font-mono">{permission.title}</p>
          </div>
          <div className="flex items-center space-x-2">
            {onEdit && (
              <button
                onClick={onEdit}
                className="px-3 py-1.5 bg-white text-[#0284C7] rounded-lg text-xs font-bold hover:bg-sky-50 flex items-center space-x-1"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>EDIT PERMISSION</span>
              </button>
            )}
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/20">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Title (Code)</span>
              <span className="font-mono font-bold text-slate-800 break-all">{permission.title}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Module Name</span>
              <span className="font-bold text-emerald-700">{permission.module_name}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Display Label</span>
              <span className="font-semibold text-slate-700">{permission.display_label}</span>
            </div>
            <div className="flex items-center space-x-4">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Action</span>
                <span className={`inline-block mt-0.5 px-2 py-0.5 rounded border text-[10px] font-bold ${ACTION_BADGE_COLORS[permission.action] || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                  {permission.action || 'ACCESS'}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Status</span>
                <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                  {permission.status || 'ACTIVE'}
                </span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-slate-700 uppercase tracking-wider mb-2">
              Roles Holding This Permission ({roles.length})
            </h4>
            {roles.length === 0 ? (
              <p className="text-slate-400 italic">No roles are currently assigned this permission.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {roles.map((r) => (
                  <span
                    key={r.id}
                    className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold text-[11px]"
                  >
                    {r.title} <span className="text-sky-600/70 font-normal">({r.department})</span>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   ADD / EDIT PERMISSION MODAL
   ───────────────────────────────────────────────────────────────────────────── */
const DEFAULT_MODULE_NAMES = [
  'REPORTS',
  'EXPORT PROCESS',
  'IMPORT PROCESS',
  'ACCOUNTS',
  'DRIVER ENTRY',
  'USER MANAGEMENT',
  'DASHBOARD',
  'QC & INSPECTION',
  'WAREHOUSE',
  'HR MANAGEMENT',
  'TASK MANAGEMENT',
  'MASTERS',
];

function PermissionEditorModal({ permission, moduleOptions, onClose, onSave }) {
  const isEdit = Boolean(permission);
  const allModules = useMemo(() => {
    const merged = new Set([...DEFAULT_MODULE_NAMES, ...(moduleOptions || [])]);
    return Array.from(merged).sort();
  }, [moduleOptions]);

  const [title, setTitle] = useState(permission?.title || '');
  const [moduleName, setModuleName] = useState(permission?.module_name || 'EXPORT PROCESS');
  const [customModule, setCustomModule] = useState('');
  const [useCustomModule, setUseCustomModule] = useState(false);
  const [displayLabel, setDisplayLabel] = useState(permission?.display_label || '');
  const [action, setAction] = useState(permission?.action || 'ACCESS');
  const [status, setStatus] = useState(permission?.status || 'ACTIVE');
  const [saving, setSaving] = useState(false);

  const normalizedTitle = title
    .toUpperCase()
    .replace(/[^A-Z0-9_]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const resolvedModule = (useCustomModule ? customModule : moduleName).trim().toUpperCase();
    const resolvedLabel = (displayLabel || normalizedTitle.replace(/_/g, ' ')).trim().toUpperCase();
    if (!normalizedTitle || !resolvedModule || !resolvedLabel) return;

    setSaving(true);
    try {
      await onSave({
        title: normalizedTitle,
        module_name: resolvedModule,
        display_label: resolvedLabel,
        action,
        status,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[105] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-r from-[#0284C7] to-[#1D4ED8] text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Key className="w-5 h-5 text-sky-200" />
            <h3 className="font-bold text-base uppercase">
              {isEdit ? `Edit Permission: ${permission.title}` : 'Add New Permission'}
            </h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/20">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
              Permission Title (Code) *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value.toUpperCase().replace(/\s+/g, '_'))}
              placeholder="e.g. REPORT_SHIPMENT_STATUS_ACCESS"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-bold uppercase focus:ring-2 focus:ring-sky-600 focus:outline-none"
            />
            {normalizedTitle && (
              <p className="text-[10px] text-slate-400 mt-1">
                Normalized Code: <span className="font-mono font-bold text-emerald-700">{normalizedTitle}</span>
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-bold text-slate-600 uppercase">
                  Module Name *
                </label>
                <button
                  type="button"
                  onClick={() => setUseCustomModule((v) => !v)}
                  className="text-[10px] font-bold text-[#0284C7] hover:underline"
                >
                  {useCustomModule ? 'Choose Existing' : '+ Custom Module'}
                </button>
              </div>
              {useCustomModule ? (
                <input
                  type="text"
                  required
                  value={customModule}
                  onChange={(e) => setCustomModule(e.target.value.toUpperCase())}
                  placeholder="e.g. CUSTOM MODULE"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-semibold uppercase focus:ring-2 focus:ring-sky-600 focus:outline-none"
                />
              ) : (
                <select
                  value={moduleName}
                  onChange={(e) => setModuleName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-semibold focus:ring-2 focus:ring-sky-600 focus:outline-none"
                >
                  {allModules.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Action Type
              </label>
              <select
                value={action}
                onChange={(e) => setAction(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-semibold focus:ring-2 focus:ring-sky-600 focus:outline-none"
              >
                {Object.keys(ACTION_BADGE_COLORS).map((act) => (
                  <option key={act} value={act}>{act}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
              Display Label *
            </label>
            <input
              type="text"
              required
              value={displayLabel}
              onChange={(e) => setDisplayLabel(e.target.value.toUpperCase())}
              placeholder="e.g. REPORT SHIPMENT STATUS ACCESS"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg uppercase font-semibold focus:ring-2 focus:ring-sky-600 focus:outline-none"
            />
          </div>

          {isEdit && (
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-semibold"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>
          )}

          {!isEdit && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-[11px] text-sky-900">
              New permissions become immediately available in <strong>USER MANAGEMENT &rarr; ROLES</strong> for department assignment and are auto-granted to Executive Admin roles.
            </div>
          )}

          <div className="flex justify-end space-x-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 rounded-lg font-bold text-slate-600 hover:bg-slate-50"
            >
              CANCEL
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 bg-[#0284C7] hover:bg-[#0369A1] text-white rounded-lg font-bold shadow-sm disabled:opacity-50"
            >
              {saving ? 'SAVING...' : isEdit ? 'UPDATE PERMISSION' : 'SAVE PERMISSION'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
