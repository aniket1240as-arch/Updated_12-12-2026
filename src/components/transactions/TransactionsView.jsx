import React, { useState, useEffect } from 'react';
import {
  DollarSign, FileText, Plus, Search, Filter, Printer, Download,
  CheckCircle2, Clock, AlertCircle, ArrowUpRight, ArrowDownLeft,
  Calendar, Layers, User, Building2, Briefcase, Receipt, X
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const TRANSACTION_TABS = [
  { id: 'GENERAL', label: 'LEDGER', badge: null, perms: ['PAYMENTLEDGERS_ACCESS'] },
  { id: 'EMPLOYEE', label: 'EMPLOYEE LEDGER', badge: null, perms: ['PAYMENTLEDGEREMPLOYEES_ACCESS'] },
  { id: 'VENDOR', label: 'VENDOR LEDGER', badge: null, perms: ['PAYMENTLEDGERVENDORS_ACCESS'] },
  { id: 'BUYER', label: 'BUYER LEDGER', badge: null, perms: ['PAYMENTLEDGERBUYERS_ACCESS'] },
  { id: 'SUPPLIER', label: 'SUPPLIER LEDGER', badge: null, perms: ['PAYMENTLEDGERVENDORS_ACCESS', 'ACCOUNTPAYABLES_ACCESS'] },
  { id: 'EMPLOYEE_EXPENSE', label: 'EMPLOYEE EXPENSE', badge: 1, perms: ['EXPENSES_ACCESS'] },
  { id: 'OFFICE_EXPENSE', label: 'OFFICE EXPENSE', badge: null, perms: ['EXPENSEOFFICES_ACCESS'] },
  { id: 'SALARY_PAYMENT', label: 'SALARY PAYMENT', badge: null, perms: ['PAYROLLSALARYPAYMENTS_ACCESS', 'PAYROLLSALARYS_ACCESS'] },
];

export default function TransactionsView({ initialTab = 'GENERAL' }) {
  const { hasAnyPermission, user } = useAuth();
  const visibleTabs = TRANSACTION_TABS.filter((t) => hasAnyPermission(t.perms));
  const fallbackTab = visibleTabs[0]?.id || 'GENERAL';
  const [activeTab, setActiveTab] = useState(() => {
    const req = initialTab || fallbackTab;
    return visibleTabs.some((t) => t.id === req) ? req : fallbackTab;
  });

  useEffect(() => {
    if (initialTab && visibleTabs.some((t) => t.id === initialTab)) {
      setActiveTab(initialTab);
    } else if (!visibleTabs.some((t) => t.id === activeTab) && visibleTabs[0]) {
      setActiveTab(visibleTabs[0].id);
    }
  }, [initialTab, user?.role, user?.permissions]);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await api.getTransactionsLedger(activeTab, search);
      if (data && Array.isArray(data)) {
        setEntries(data);
      }
    } catch (err) {
      console.error('Error fetching transactions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab, search]);

  const handleCreateEntry = async (entryData) => {
    try {
      await api.createLedgerEntry({ ...entryData, ledger_type: activeTab });
      setShowCreateModal(false);
      loadData();
    } catch (err) {
      console.error('Failed to create entry:', err);
    }
  };

  const handleStatusUpdate = async (entryId, newStatus) => {
    try {
      await api.updateLedgerStatus(entryId, newStatus);
      loadData();
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const totalDebit = entries.reduce((acc, it) => acc + (Number(it.debit) || 0), 0);
  const totalCredit = entries.reduce((acc, it) => acc + (Number(it.credit) || 0), 0);

  return (
    <div className="p-4 sm:p-6 space-y-6 w-full max-w-full min-w-0">
      {/* ─── TABS BAR (Screenshot 1: LEDGER to SALARY PAYMENT) ─── */}
      <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center space-x-1 overflow-x-auto py-1">
          {visibleTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-emerald-700 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-emerald-800'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-200' : 'bg-slate-400'}`}></span>
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                    isActive ? 'bg-emerald-900 text-white' : 'bg-blue-100 text-blue-700'
                  }`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center space-x-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search reference, party..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-emerald-600 w-48 sm:w-60"
            />
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center space-x-1.5 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>POST ENTRY</span>
          </button>
        </div>
      </div>

      {/* ─── STATS SUMMARY BAR ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase text-slate-400">Total Inflow / Debit</p>
            <p className="text-xl font-black text-emerald-700 pt-0.5">${totalDebit.toLocaleString()}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <ArrowDownLeft className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase text-slate-400">Total Outflow / Credit</p>
            <p className="text-xl font-black text-rose-600 pt-0.5">${totalCredit.toLocaleString()}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase text-slate-400">Net Ledger Balance</p>
            <p className="text-xl font-black text-slate-900 pt-0.5">${(totalDebit - totalCredit).toLocaleString()}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-[#1E40AF] flex items-center justify-center font-bold">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* ─── LEDGER TABLE ─── */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px]">
              <tr>
                <th className="px-4 py-3">Voucher / Entry #</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Account Code & Name</th>
                <th className="px-4 py-3">Party / Beneficiary</th>
                <th className="px-4 py-3">Reference No</th>
                <th className="px-4 py-3 text-right">Debit ($)</th>
                <th className="px-4 py-3 text-right">Credit ($)</th>
                <th className="px-4 py-3 text-right">Net Balance ($)</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={10} className="text-center py-10 text-slate-400 font-medium">
                    Loading ledger records...
                  </td>
                </tr>
              ) : entries.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center py-12 text-slate-400 font-medium">
                    No transactions registered in this ledger sub-module.
                  </td>
                </tr>
              ) : (
                entries.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3.5 font-bold text-slate-900 font-mono">
                      {item.entry_number}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{item.date}</td>
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-slate-800">{item.account_name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">CODE: {item.account_code || '1010'}</div>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-700">
                      {item.party_name || '—'}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[11px] text-emerald-800 font-bold">
                      {item.reference_no || '—'}
                    </td>
                    <td className="px-4 py-3.5 text-right font-black text-emerald-700">
                      {item.debit > 0 ? `$${Number(item.debit).toLocaleString()}` : '—'}
                    </td>
                    <td className="px-4 py-3.5 text-right font-black text-rose-600">
                      {item.credit > 0 ? `$${Number(item.credit).toLocaleString()}` : '—'}
                    </td>
                    <td className="px-4 py-3.5 text-right font-black text-slate-900">
                      ${Number(item.balance || (item.debit - item.credit)).toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold border uppercase tracking-wider ${
                        item.status === 'POSTED'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          : 'bg-amber-100 text-amber-800 border-amber-200'
                      }`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-500 text-[11px] max-w-xs truncate">
                      {item.remarks || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── CREATE ENTRY MODAL ─── */}
      {showCreateModal && (
        <CreateLedgerModal
          ledgerType={activeTab}
          onClose={() => setShowCreateModal(false)}
          onSave={handleCreateEntry}
        />
      )}
    </div>
  );
}

function CreateLedgerModal({ ledgerType, onClose, onSave }) {
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    account_name: 'Cash & Bank Operations Account',
    account_code: '1010',
    party_name: '',
    reference_no: '',
    debit: 0,
    credit: 0,
    remarks: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...form,
      debit: parseFloat(form.debit) || 0,
      credit: parseFloat(form.credit) || 0,
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <h3 className="font-black text-slate-800 text-sm uppercase">Post {ledgerType.replace(/_/g, ' ')} Entry</h3>
          <button onClick={onClose} className="p-1 hover:bg-slate-200 rounded text-slate-500">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-600 block mb-1">DATE*</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="font-bold text-slate-600 block mb-1">ACCOUNT CODE</label>
              <input
                type="text"
                value={form.account_code}
                onChange={e => setForm({ ...form, account_code: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-600 block mb-1">ACCOUNT NAME*</label>
            <input
              type="text"
              required
              value={form.account_name}
              onChange={e => setForm({ ...form, account_name: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md"
            />
          </div>

          <div>
            <label className="font-bold text-slate-600 block mb-1">PARTY / BENEFICIARY</label>
            <input
              type="text"
              value={form.party_name}
              onChange={e => setForm({ ...form, party_name: e.target.value })}
              placeholder="e.g. Joy Ma Tara Agro Oil, 18 Wonder..."
              className="w-full px-3 py-2 border border-slate-300 rounded-md"
            />
          </div>

          <div>
            <label className="font-bold text-slate-600 block mb-1">REFERENCE NO (PO/PI/VOUCHER)</label>
            <input
              type="text"
              value={form.reference_no}
              onChange={e => setForm({ ...form, reference_no: e.target.value })}
              placeholder="e.g. EXP/IV/ES/2026-130"
              className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-600 block mb-1">DEBIT ($)</label>
              <input
                type="number"
                step="0.01"
                value={form.debit}
                onChange={e => setForm({ ...form, debit: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-right font-bold text-emerald-700"
              />
            </div>
            <div>
              <label className="font-bold text-slate-600 block mb-1">CREDIT ($)</label>
              <input
                type="number"
                step="0.01"
                value={form.credit}
                onChange={e => setForm({ ...form, credit: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-right font-bold text-rose-600"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-600 block mb-1">REMARKS</label>
            <textarea
              rows={2}
              value={form.remarks}
              onChange={e => setForm({ ...form, remarks: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-md"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 text-slate-600 rounded-lg hover:bg-slate-50 font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold shadow-sm"
            >
              Post Entry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
