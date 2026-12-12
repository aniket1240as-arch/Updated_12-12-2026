import React, { useState, useEffect } from 'react';
import {
  CreditCard, DollarSign, FileText, Plus, Search, Filter, Printer, Download,
  CheckCircle2, Clock, AlertCircle, ArrowUpRight, ArrowDownLeft,
  Truck, Ship, Container, Receipt, Layers, X
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const ACCOUNTS_EXPORT_TABS = [
  { id: 'EXPORT_EXPENSE', label: 'EXPENSE', icon: Receipt, perms: ['ACCOUNTS_EXPORT_EXPENSES_ACCESS', 'EXPORTPIEXPENSES_ACCESS', 'EXPENSES_ACCESS'] },
  { id: 'INVOICE_RECEIVABLE', label: 'INVOICE RECEIVABLE', icon: FileText, perms: ['ACCOUNTS_EXPORT_INVOICE_RECEIVABLE_ACCESS', 'ACCOUNTRECEIVABLES_ACCESS'] },
  { id: 'ADVANCE_PAYMENT_PI', label: 'ADVANCE PAYMENT PI', icon: DollarSign, perms: ['ACCOUNTS_EXPORT_ADVANCE_PAYMENT_PI_ACCESS'] },
  { id: 'PURCHASE_PAYABLE', label: 'PURCHASE PAYABLE', icon: CreditCard, perms: ['ACCOUNTS_EXPORT_PURCHASE_PAYABLE_ACCESS', 'ACCOUNTPAYABLES_ACCESS'] },
  { id: 'ADVANCE_PAYMENT_PO', label: 'ADVANCE PAYMENT PO', icon: DollarSign, perms: ['ACCOUNTS_EXPORT_ADVANCE_PAYMENT_PO_ACCESS'] },
  { id: 'TRUCKING_PAYMENT', label: 'TRUCKING PAYMENT', icon: Truck, perms: ['ACCOUNTS_EXPORT_TRUCKING_PAYMENT_ACCESS'] },
  { id: 'CONTAINER_PAYMENT', label: 'CONTAINER PAYMENT', icon: Container, perms: ['ACCOUNTS_EXPORT_CONTAINER_PAYMENT_ACCESS'] },
  { id: 'ALL_PAYMENT', label: 'ALL PAYMENT', icon: Layers, perms: ['ACCOUNTS_EXPORT_ALL_PAYMENT_ACCESS'] },
];

export default function AccountsView({ initialTab = 'EXPORT_EXPENSE', initialDirection = 'EXPORT' }) {
  const { hasAnyPermission, user } = useAuth();
  const visibleTabs = ACCOUNTS_EXPORT_TABS.filter((t) => hasAnyPermission(t.perms));
  const fallbackTab = visibleTabs[0]?.id || 'EXPORT_EXPENSE';
  const [tradeScope, setTradeScope] = useState(initialDirection || 'EXPORT');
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
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const typeParam = activeTab === 'ALL_PAYMENT' ? null : activeTab;
      const data = await api.getAccountsPayments(typeParam, null, null, search);
      if (data && Array.isArray(data)) {
        setPayments(data);
      }
    } catch (err) {
      console.error('Error fetching payments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab, tradeScope, search]);

  const handleCreatePayment = async (formData) => {
    try {
      await api.createAccountPayment({ ...formData, type: activeTab });
      setShowCreateModal(false);
      loadData();
    } catch (err) {
      console.error('Failed to create payment:', err);
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await api.updatePaymentStatus(id, newStatus);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const totalAmount = payments.reduce((acc, it) => acc + (Number(it.amount) || 0), 0);

  return (
    <div className="p-4 sm:p-6 space-y-6 w-full max-w-full min-w-0">
      {/* ─── IMPORT / EXPORT TOGGLE & SUB-TABS (Screenshot 4) ─── */}
      <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs space-y-3">
        {/* Scope Toggle */}
        <div className="flex items-center justify-between flex-wrap gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setTradeScope('EXPORT')}
              className={`px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all ${
                tradeScope === 'EXPORT'
                  ? 'bg-[#1E40AF] text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              EXPORT ACCOUNTS
            </button>
            <button
              onClick={() => setTradeScope('IMPORT')}
              className={`px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all ${
                tradeScope === 'IMPORT'
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              IMPORT ACCOUNTS
            </button>
          </div>

          <div className="flex items-center space-x-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search reference, party, bank..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-600 w-48 sm:w-60"
              />
            </div>

            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center space-x-1.5 px-3.5 py-2 bg-[#1E40AF] hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>RECORD PAYMENT</span>
            </button>
          </div>
        </div>

        {/* Sub-Tabs (Screenshot 4: EXPENSE, INVOICE RECEIVABLE, ADVANCE PI, etc.) */}
        <div className="flex items-center space-x-1 overflow-x-auto py-1">
          {visibleTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-blue-50 text-[#1E40AF] border border-blue-200 shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#1E40AF]' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── DATA TABLE ─── */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px]">
              <tr>
                <th className="px-4 py-3">Payment #</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Party / Beneficiary</th>
                <th className="px-4 py-3">Reference (PI / PO / BL)</th>
                <th className="px-4 py-3">Bank Account</th>
                <th className="px-4 py-3 text-right">Amount (USD)</th>
                <th className="px-4 py-3 text-center">Flow</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={10} className="text-center py-10 text-slate-400">
                    Loading account settlement records...
                  </td>
                </tr>
              ) : payments.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center py-12 text-slate-400 font-medium">
                    No payment records in this category.
                  </td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3.5 font-bold text-slate-900 font-mono">
                      {p.payment_no}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 font-semibold text-[11px]">
                      {p.type.replace(/_/g, ' ')}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{p.date}</td>
                    <td className="px-4 py-3.5 font-bold text-slate-800">{p.party_name}</td>
                    <td className="px-4 py-3.5 font-mono text-[11px] text-blue-700 font-bold">
                      {p.reference_no || '—'}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 text-[11px]">{p.bank_name || 'MB BANK - VND'}</td>
                    <td className="px-4 py-3.5 text-right font-black text-slate-900">
                      ${Number(p.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                        p.direction === 'INFLOW'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}>
                        {p.direction}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold border uppercase tracking-wider ${
                        p.status === 'SETTLED' || p.status === 'CONFIRMED'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          : 'bg-amber-100 text-amber-800 border-amber-200'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right space-x-1">
                      {p.status !== 'SETTLED' && (
                        <button
                          onClick={() => handleStatusUpdate(p.id, 'SETTLED')}
                          className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-bold shadow-2xs"
                        >
                          Settle
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── CREATE PAYMENT MODAL ─── */}
      {showCreateModal && (
        <CreatePaymentModal
          paymentType={activeTab}
          onClose={() => setShowCreateModal(false)}
          onSave={handleCreatePayment}
        />
      )}
    </div>
  );
}

function CreatePaymentModal({ paymentType, onClose, onSave }) {
  const isInflow = paymentType.includes('RECEIVABLE') || paymentType.includes('ADVANCE_PAYMENT_PI');
  const [form, setForm] = useState({
    direction: isInflow ? 'INFLOW' : 'OUTFLOW',
    date: new Date().toISOString().split('T')[0],
    party_name: '',
    reference_no: '',
    amount: 0,
    currency: 'USD',
    exchange_rate: 1.0,
    bank_name: 'MB BANK - VND',
    payment_mode: 'WIRE_TRANSFER',
    status: 'CONFIRMED',
    remarks: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...form,
      amount: parseFloat(form.amount) || 0
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <h3 className="font-black text-slate-800 text-sm uppercase">Record {paymentType.replace(/_/g, ' ')}</h3>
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
              <label className="font-bold text-slate-600 block mb-1">FLOW DIRECTION</label>
              <select
                value={form.direction}
                onChange={e => setForm({ ...form, direction: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-bold"
              >
                <option value="OUTFLOW">OUTFLOW (PAYMENT)</option>
                <option value="INFLOW">INFLOW (RECEIPT)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-600 block mb-1">PARTY / BENEFICIARY*</label>
            <input
              type="text"
              required
              value={form.party_name}
              onChange={e => setForm({ ...form, party_name: e.target.value })}
              placeholder="e.g. Joy Ma Tara Agro Oil, MSC Line..."
              className="w-full px-3 py-2 border border-slate-300 rounded-md font-semibold"
            />
          </div>

          <div>
            <label className="font-bold text-slate-600 block mb-1">REFERENCE (PI / PO / BL / TRUCK LR)</label>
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
              <label className="font-bold text-slate-600 block mb-1">AMOUNT ($)*</label>
              <input
                type="number"
                step="0.01"
                required
                value={form.amount}
                onChange={e => setForm({ ...form, amount: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-right font-black text-slate-900"
              />
            </div>
            <div>
              <label className="font-bold text-slate-600 block mb-1">BANK ACCOUNT</label>
              <select
                value={form.bank_name}
                onChange={e => setForm({ ...form, bank_name: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              >
                <option value="MB BANK - VND">MB BANK - VND</option>
                <option value="BIDV BANK">BIDV BANK</option>
                <option value="VIETCOMBANK">VIETCOMBANK</option>
              </select>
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
              className="px-5 py-2 bg-[#1E40AF] hover:bg-blue-800 text-white rounded-lg font-bold shadow-sm"
            >
              Save Payment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
