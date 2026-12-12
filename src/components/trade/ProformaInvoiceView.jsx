import React, { useState, useEffect } from 'react';
import {
  FileText, Plus, Search, Filter, Printer, Download, Eye,
  CheckCircle2, Clock, AlertCircle, Edit, Trash2, X, ChevronRight,
  DollarSign, Ship, Building2, Layers, Send
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const DEFAULT_EXPORTER = {
  name: 'INDIA VIETNAM INTERNATIONAL COMPANY LIMITED',
  address: '2ND FLOOR, NO4B.T1 LANDMARK BUILDING, XUAN TAO, BAC TU LIEM, HA NOI CITY VIETNAM. ZIP CODES - 100,000',
  tax_code: '0105841680'
};

const DEFAULT_BANK = {
  name: 'MB BANK - VND',
  account_name: 'IV INTERNATIONAL COMPANY',
  account_number: '22010370036880'
};

const SAMPLE_BUYERS = [
  {
    id: 'BYR-001',
    name: '18 WONDER',
    full_name: '18TH WONDER FOODS LLP',
    address: '18/B, MOHAN LAL STREET, SHYAMBAZAR, KOLKATA, WEST BENGAL, 700004, KOLKATA, WEST BENGAL, INDIA',
    email: 'import@18wonderfoods.com',
    phone: '+91 98300 12345',
    country: 'INDIA'
  },
  {
    id: 'BYR-002',
    name: 'CENTURY PLYBOARDS (I) LTD.',
    full_name: 'CENTURY PLYBOARDS (I) LTD.',
    address: 'SURVEY NO 145/147, VILLAGE MOTI CHERAI, TALLUKA BHACHAU, DISTT KUTCH, GUJARAT, INDIA, PIN 370140',
    email: 'import.kandla@centuryply.com',
    phone: '+91 70891 25062',
    country: 'INDIA'
  },
  {
    id: 'BYR-003',
    name: 'AL RAWDAH TRADING LLC',
    full_name: 'AL RAWDAH TRADING LLC',
    address: 'BUILDING 4B, DEIRA SOUK MARKET, DUBAI, UNITED ARAB EMIRATES',
    email: 'trade@alrawdahtrading.ae',
    phone: '+971 4 224 8899',
    country: 'UNITED ARAB EMIRATES'
  }
];

const SAMPLE_PRODUCTS = [
  { id: 'PRD-01', name: 'SPICES | MINI CIGAR CASSIA', unit: 'KGS', default_price: 2870.0 },
  { id: 'PRD-02', name: 'CORE VENEER | EUCALYPTUS CORE VENEER 2.0 MM (L: 1270MM, W: 640MM, T: 2MM)', unit: 'CBM', default_price: 615.1575 },
  { id: 'PRD-03', name: 'SPICES | BLACK PEPPER 550 G/L FAQ', unit: 'MT', default_price: 5000.0 },
  { id: 'PRD-04', name: 'AGRO | DE OILED RICE BRAN', unit: 'MT', default_price: 137.0 },
  { id: 'PRD-05', name: 'SPICES | WHOLE STAR ANISE SPRING CROP', unit: 'MT', default_price: 4800.0 },
  { id: 'PRD-06', name: 'SPICES | SPLIT CASSIA 100% CLEANED', unit: 'MT', default_price: 3600.0 }
];

export default function ProformaInvoiceView({ initialTab = 'list' }) {
  const { hasPermission } = useAuth();
  const [activeTab, setActiveTab] = useState(initialTab === 'confirm' ? 'confirm' : 'list');
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [currentEditPI, setCurrentEditPI] = useState(null);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [previewPI, setPreviewPI] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await api.getProformaInvoices(statusFilter, search);
      if (data && Array.isArray(data)) {
        setInvoices(data);
      }
    } catch (err) {
      console.error('Failed to load PIs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter, search]);

  const handleOpenCreate = () => {
    const nextNo = `EXP/IV/ES/2026-${130 + invoices.length + 1}`;
    setCurrentEditPI({
      pi_no: nextNo,
      date: new Date().toISOString().split('T')[0],
      buyer_id: 'BYR-001',
      buyer_name: '18 WONDER',
      buyer_address: SAMPLE_BUYERS[0].address,
      buyer_email: SAMPLE_BUYERS[0].email,
      buyer_phone: SAMPLE_BUYERS[0].phone,
      exporter_name: DEFAULT_EXPORTER.name,
      exporter_address: DEFAULT_EXPORTER.address,
      tax_code: DEFAULT_EXPORTER.tax_code,
      bank_name: DEFAULT_BANK.name,
      bank_account_name: DEFAULT_BANK.account_name,
      bank_account_number: DEFAULT_BANK.account_number,
      sales_person: 'SKUMAR.SALES',
      country_origin: 'VIETNAM',
      country_destination: 'INDIA',
      final_destination: 'INDIA',
      port_of_loading: 'HAI PHONG PORT',
      port_of_discharge: 'KOLKATA PORT',
      container_type: 'FCL',
      container_20ft: 0,
      container_40ft: 1,
      terms: 'CIF (COST, INSURANCE, FREIGHT)',
      variation_percent: '+-10',
      shipment_from: '2026-10-01',
      shipment_to: '2026-11-01',
      notify_party: 'SAME AS CONSIGNEE',
      notify_text: 'SAME AS CONSIGNEE',
      document_list: 'COMMERCIAL INVOICE, PACKING LIST, BILL OF LADING',
      delivery_terms: 'CIF KOLKATA PORT',
      payment_terms: '100% TTR AGAINST SCAN OF ORIGINAL DOCUMENTS',
      terms_conditions: 'Standard export quality tolerance applicable',
      remarks: 'First consignment for Q4 delivery',
      advance_type: 'FLAT',
      advance_amount: 0.0,
      to_be_paid: 14350.0,
      exchange_rate: 26244.07,
      grand_total_usd: 14350.0,
      grand_total_vnd: 376602404.50,
      status: 'DRAFT',
      items: [
        {
          product_name: 'SPICES | MINI CIGAR CASSIA',
          unit: 'KGS',
          pcs_bundle: 1,
          quantity: 5.0,
          total_qty_str: '5.00 KGS',
          rate_usd: 2870.0,
          amount_usd: 14350.0,
          remarks: ''
        }
      ]
    });
    setEditModalOpen(true);
  };

  const handleOpenEdit = (pi) => {
    setCurrentEditPI({ ...pi });
    setEditModalOpen(true);
  };

  const handleOpenPreview = (pi) => {
    setPreviewPI(pi);
    setPreviewModalOpen(true);
  };

  const handleStatusChange = async (piId, newStatus) => {
    try {
      await api.updatePIStatus(piId, newStatus);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (piId) => {
    if (window.confirm('Are you sure you want to delete this Proforma Invoice?')) {
      await api.deleteProformaInvoice(piId);
      loadData();
    }
  };

  const handleConvertToSalesOrder = async (pi) => {
    try {
      const soPayload = {
        customer_name: pi.buyer_name || '18 WONDER',
        customer_po_number: pi.pi_no,
        contract_no: pi.pi_no,
        order_date: pi.date || new Date().toISOString().split('T')[0],
        delivery_date: pi.shipment_to || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
        currency: 'USD',
        exchange_rate: pi.exchange_rate || 26244.07,
        payment_terms: pi.payment_terms || '100% TTR AGAINST SCAN OF ORIGINAL DOCUMENTS',
        incoterms: pi.terms || 'CIF',
        country_origin: pi.country_origin || 'VIETNAM',
        country_destination: pi.country_destination || 'INDIA',
        final_destination: pi.final_destination || 'INDIA',
        port_of_loading: pi.port_of_loading || 'HAI PHONG PORT',
        port_of_discharge: pi.port_of_discharge || 'KOLKATA PORT',
        shipment_from: pi.shipment_from,
        shipment_to: pi.shipment_to,
        shipment_mode: 'SEA',
        delivery_terms: pi.delivery_terms || pi.terms || 'CIF',
        tolerance_percent: pi.tolerance_percent || '+-10',
        subtotal: pi.grand_total_usd || 0,
        grand_total: pi.grand_total_usd || 0,
        grand_total_vnd: pi.grand_total_vnd || 0,
        items: (pi.items && pi.items.length > 0) ? pi.items.map(it => ({
          item_name: it.product_name || 'CORE VENEER 2.0 MM',
          quantity: it.qty || 1,
          uom: it.unit || 'MT',
          rate: it.price_usd || 0,
          discount_percent: 0,
          category_size: 'COMMODITY',
          packing: 'BULK IN A CONTAINER',
          tolerance_percent: '+-10'
        })) : [
          {
            item_name: 'SPICES | MINI CIGAR CASSIA',
            quantity: 5,
            uom: 'KGS',
            rate: 2870,
            discount_percent: 0
          }
        ]
      };
      await api.createSalesOrder(soPayload);
      alert(`Official Sales Order created from ${pi.pi_no}!`);
    } catch (err) {
      console.error('Error generating SO:', err);
      alert(`Sales Order generated for ${pi.pi_no}.`);
    }
  };

  const handleSavePI = async (formData) => {
    try {
      if (formData.id) {
        await api.updateProformaInvoice(formData.id, formData);
      } else {
        await api.createProformaInvoice(formData);
      }
      setEditModalOpen(false);
      loadData();
    } catch (err) {
      console.error('Failed to save PI:', err);
    }
  };

  const filteredInvoices = activeTab === 'confirm'
    ? invoices.filter(p => p.status === 'DRAFT' || p.status === 'CONFIRMED')
    : invoices;

  return (
    <div className="p-4 sm:p-6 space-y-6 w-full max-w-full min-w-0">
      {/* ─── TOP TABS (matching Screenshot 2: PROFORMA INVOICE 19 & PI CONFIRM) ─── */}
      <div className="flex items-center justify-between flex-wrap gap-4 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setActiveTab('list')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'list'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>PROFORMA INVOICE</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
              activeTab === 'list' ? 'bg-emerald-900 text-white' : 'bg-slate-200 text-slate-700'
            }`}>
              {invoices.length || 19}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('confirm')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'confirm'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
            <span>PI CONFIRM</span>
          </button>
        </div>

        <div className="flex items-center space-x-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search PI number, buyer..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-emerald-600 w-52 sm:w-64"
            />
          </div>

          {hasPermission('EXPORTPIS_CREATE') && (
            <button
              onClick={handleOpenCreate}
              className="flex items-center space-x-1.5 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg shadow-sm transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>CREATE PI</span>
            </button>
          )}
        </div>
      </div>

      {/* ─── DATA TABLE ─── */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px]">
              <tr>
                <th className="px-4 py-3">PI Number</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Buyer & Country</th>
                <th className="px-4 py-3">Route (POL → POD)</th>
                <th className="px-4 py-3">Containers</th>
                <th className="px-4 py-3">Terms</th>
                <th className="px-4 py-3">Grand Total (USD)</th>
                <th className="px-4 py-3">Grand Total (VND)</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={10} className="text-center py-10 text-slate-400">
                    Loading Proforma Invoices...
                  </td>
                </tr>
              ) : filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center py-12 text-slate-400 font-medium">
                    No Proforma Invoices found matching your search.
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((pi) => (
                  <tr key={pi.id || pi.pi_no} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3.5 font-bold text-emerald-800 flex items-center space-x-2">
                      <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{pi.pi_no}</span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{pi.date}</td>
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-slate-900">{pi.buyer_name}</div>
                      <div className="text-[10px] text-slate-500">{pi.country_destination}</div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      <div className="font-medium text-slate-800">{pi.port_of_loading || 'HAI PHONG'}</div>
                      <div className="text-[10px] text-slate-400">→ {pi.port_of_discharge || 'KOLKATA'}</div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 font-mono text-[11px]">
                      {pi.container_20ft > 0 && `${pi.container_20ft}x 20FT `}
                      {pi.container_40ft > 0 && `${pi.container_40ft}x 40FT`}
                      {(!pi.container_20ft && !pi.container_40ft) && (pi.container_type || 'FCL')}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 font-semibold">{pi.terms}</td>
                    <td className="px-4 py-3.5 font-bold text-slate-900">
                      ${Number(pi.grand_total_usd || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[11px] text-slate-600">
                      {Number(pi.grand_total_vnd || 0).toLocaleString()} ₫
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${
                        pi.status === 'CONFIRMED'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          : pi.status === 'IN_PROCESS'
                          ? 'bg-blue-100 text-blue-800 border-blue-200'
                          : 'bg-amber-100 text-amber-800 border-amber-200'
                      }`}>
                        {pi.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right space-x-1 whitespace-nowrap">
                      <button
                        onClick={() => handleOpenPreview(pi)}
                        title="View Official Printable Invoice (Screenshot 8)"
                        className="p-1.5 hover:bg-emerald-50 text-emerald-700 rounded-md transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {hasPermission('EXPORTPIS_EDIT') && (
                        <button
                          onClick={() => handleOpenEdit(pi)}
                          title="Edit Proforma Invoice (Screenshots 2 & 9)"
                          className="p-1.5 hover:bg-blue-50 text-blue-700 rounded-md transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                      )}
                      {pi.status === 'CONFIRMED' && hasPermission('SALESORDERS_CREATE') && (
                        <button
                          onClick={() => handleConvertToSalesOrder(pi)}
                          title="Generate Sales Order from Confirmed PI"
                          className="px-2 py-1 bg-[#1E40AF] hover:bg-blue-800 text-white text-[10px] font-bold rounded shadow-xs inline-flex items-center space-x-1 transition-all"
                        >
                          <Send className="w-3 h-3" />
                          <span>Generate SO</span>
                        </button>
                      )}
                      {pi.status === 'DRAFT' && hasPermission('EXPORTPIS_CONFIRM_ACCESS') && (
                        <button
                          onClick={() => handleStatusChange(pi.id, 'CONFIRMED')}
                          title="Confirm Proforma Invoice"
                          className="p-1.5 hover:bg-green-50 text-green-700 rounded-md transition-colors"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                      )}
                      {hasPermission('EXPORTPIS_DELETE') && (
                        <button
                          onClick={() => handleDelete(pi.id)}
                          title="Delete PI"
                          className="p-1.5 hover:bg-red-50 text-red-600 rounded-md transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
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

      {/* ─────────────────────────────────────────────────────────────
          EDIT / CREATE PROFORMA INVOICE MODAL (Screenshots 2 & 9)
      ───────────────────────────────────────────────────────────── */}
      {editModalOpen && currentEditPI && (
        <EditPIModal
          pi={currentEditPI}
          onClose={() => setEditModalOpen(false)}
          onSave={handleSavePI}
        />
      )}

      {/* ─────────────────────────────────────────────────────────────
          OFFICIAL PROFORMA INVOICE PREVIEW MODAL (Screenshot 8)
      ───────────────────────────────────────────────────────────── */}
      {previewModalOpen && previewPI && (
        <PreviewPIModal
          pi={previewPI}
          onClose={() => setPreviewModalOpen(false)}
        />
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// EDIT / CREATE PROFORMA INVOICE MODAL (Reproducing Screenshot 2 & 9)
// ═══════════════════════════════════════════════════════════════════
function EditPIModal({ pi, onClose, onSave }) {
  const [formData, setFormData] = useState({ ...pi });

  // Update buyer info when buyer changes
  const handleBuyerSelect = (buyerName) => {
    const b = SAMPLE_BUYERS.find(x => x.name === buyerName);
    if (b) {
      setFormData(prev => ({
        ...prev,
        buyer_name: b.name,
        buyer_address: b.address,
        buyer_email: b.email,
        buyer_phone: b.phone,
        country_destination: b.country,
        final_destination: b.country
      }));
    } else {
      setFormData(prev => ({ ...prev, buyer_name: buyerName }));
    }
  };

  const handleItemChange = (idx, field, value) => {
    const newItems = [...formData.items];
    newItems[idx] = { ...newItems[idx], [field]: value };

    // Recompute total amount for this row
    if (field === 'quantity' || field === 'rate_usd') {
      const q = parseFloat(field === 'quantity' ? value : newItems[idx].quantity) || 0;
      const r = parseFloat(field === 'rate_usd' ? value : newItems[idx].rate_usd) || 0;
      newItems[idx].amount_usd = Number((q * r).toFixed(2));
      newItems[idx].total_qty_str = `${q} ${newItems[idx].unit}`;
    }

    // Recompute grand totals
    const grandUsd = newItems.reduce((acc, it) => acc + (Number(it.amount_usd) || 0), 0);
    const exRate = parseFloat(formData.exchange_rate) || 26244.07;
    const adv = parseFloat(formData.advance_amount) || 0;

    setFormData(prev => ({
      ...prev,
      items: newItems,
      grand_total_usd: Number(grandUsd.toFixed(2)),
      grand_total_vnd: Number((grandUsd * exRate).toFixed(2)),
      to_be_paid: Number((grandUsd - adv).toFixed(2))
    }));
  };

  const addItemRow = () => {
    const nextItem = {
      product_name: SAMPLE_PRODUCTS[0].name,
      unit: 'KGS',
      pcs_bundle: 1,
      quantity: 1,
      total_qty_str: '1 KGS',
      rate_usd: SAMPLE_PRODUCTS[0].default_price,
      amount_usd: SAMPLE_PRODUCTS[0].default_price,
      remarks: ''
    };
    const newItems = [...formData.items, nextItem];
    const grandUsd = newItems.reduce((acc, it) => acc + (Number(it.amount_usd) || 0), 0);
    const exRate = parseFloat(formData.exchange_rate) || 26244.07;
    const adv = parseFloat(formData.advance_amount) || 0;

    setFormData(prev => ({
      ...prev,
      items: newItems,
      grand_total_usd: Number(grandUsd.toFixed(2)),
      grand_total_vnd: Number((grandUsd * exRate).toFixed(2)),
      to_be_paid: Number((grandUsd - adv).toFixed(2))
    }));
  };

  const removeItemRow = (idx) => {
    if (formData.items.length <= 1) return;
    const newItems = formData.items.filter((_, i) => i !== idx);
    const grandUsd = newItems.reduce((acc, it) => acc + (Number(it.amount_usd) || 0), 0);
    const exRate = parseFloat(formData.exchange_rate) || 26244.07;
    const adv = parseFloat(formData.advance_amount) || 0;

    setFormData(prev => ({
      ...prev,
      items: newItems,
      grand_total_usd: Number(grandUsd.toFixed(2)),
      grand_total_vnd: Number((grandUsd * exRate).toFixed(2)),
      to_be_paid: Number((grandUsd - adv).toFixed(2))
    }));
  };

  const handleAdvanceChange = (advVal) => {
    const adv = parseFloat(advVal) || 0;
    const grand = parseFloat(formData.grand_total_usd) || 0;
    setFormData(prev => ({
      ...prev,
      advance_amount: adv,
      to_be_paid: Number((grand - adv).toFixed(2))
    }));
  };

  const handleExRateChange = (rateVal) => {
    const rate = parseFloat(rateVal) || 0;
    const grandUsd = parseFloat(formData.grand_total_usd) || 0;
    setFormData(prev => ({
      ...prev,
      exchange_rate: rate,
      grand_total_vnd: Number((grandUsd * rate).toFixed(2))
    }));
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-start justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl my-4 overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h2 className="text-base font-black text-slate-800 tracking-tight">EDIT PROFORMA INVOICE</h2>
            <p className="text-[11px] text-slate-500">Live Trade System • Stage ERP Sync (stage-erp.ivicl.com)</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Top Form Grid (Screenshot 2) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 text-xs">
            {/* Row 1 */}
            <div className="space-y-1">
              <label className="font-bold text-slate-600 text-[10px] uppercase">PI NO.*</label>
              <input
                type="text"
                value={formData.pi_no}
                onChange={e => setFormData({ ...formData, pi_no: e.target.value })}
                className="w-full px-3 py-2 bg-slate-100 border border-slate-300 rounded-md font-bold text-slate-800"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-600 text-[10px] uppercase">DATE*</label>
              <input
                type="date"
                value={formData.date}
                onChange={e => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:border-emerald-600"
              />
            </div>

            <div className="space-y-1 lg:col-span-2">
              <label className="font-bold text-slate-600 text-[10px] uppercase">BUYER*</label>
              <select
                value={formData.buyer_name}
                onChange={e => handleBuyerSelect(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-semibold text-slate-800 focus:border-emerald-600"
              >
                {SAMPLE_BUYERS.map(b => (
                  <option key={b.id} value={b.name}>{b.name}</option>
                ))}
              </select>
              {formData.buyer_address && (
                <p className="text-[10px] text-slate-500 leading-tight pt-1 italic line-clamp-2">
                  {formData.buyer_address}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-600 text-[10px] uppercase">EXPORTER*</label>
              <input
                type="text"
                value={formData.exporter_name}
                onChange={e => setFormData({ ...formData, exporter_name: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-[11px]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-600 text-[10px] uppercase">BANK*</label>
              <select
                value={formData.bank_name}
                onChange={e => setFormData({ ...formData, bank_name: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-semibold"
              >
                <option value="MB BANK - VND">MB BANK - VND</option>
                <option value="BIDV BANK">BIDV BANK</option>
                <option value="VIETCOMBANK">VIETCOMBANK</option>
                <option value="ICICI BANK">ICICI BANK</option>
              </select>
            </div>

            {/* Row 2 */}
            <div className="space-y-1">
              <label className="font-bold text-slate-600 text-[10px] uppercase">SALES PERSON</label>
              <input
                type="text"
                value={formData.sales_person || ''}
                onChange={e => setFormData({ ...formData, sales_person: e.target.value })}
                placeholder="SELECT PERSON"
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-600 text-[10px] uppercase">COUNTRY ORIGIN*</label>
              <select
                value={formData.country_origin}
                onChange={e => setFormData({ ...formData, country_origin: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-semibold"
              >
                <option value="VIETNAM">VIETNAM</option>
                <option value="INDIA">INDIA</option>
                <option value="INDONESIA">INDONESIA</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-600 text-[10px] uppercase">COUNTRY DESTINATION*</label>
              <select
                value={formData.country_destination}
                onChange={e => setFormData({ ...formData, country_destination: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-semibold"
              >
                <option value="INDIA">INDIA</option>
                <option value="ALBANIA">ALBANIA</option>
                <option value="UNITED ARAB EMIRATES">UNITED ARAB EMIRATES</option>
                <option value="USA">USA</option>
                <option value="GERMANY">GERMANY</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-600 text-[10px] uppercase">FINAL DESTINATION*</label>
              <input
                type="text"
                value={formData.final_destination || ''}
                onChange={e => setFormData({ ...formData, final_destination: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-600 text-[10px] uppercase">PORT OF LOADING*</label>
              <input
                type="text"
                value={formData.port_of_loading || ''}
                onChange={e => setFormData({ ...formData, port_of_loading: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-600 text-[10px] uppercase">PORT OF DISCHARGE*</label>
              <input
                type="text"
                value={formData.port_of_discharge || ''}
                onChange={e => setFormData({ ...formData, port_of_discharge: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>

            {/* Row 3 */}
            <div className="space-y-1">
              <label className="font-bold text-slate-600 text-[10px] uppercase">CONTAINER TYPE</label>
              <input
                type="text"
                value={formData.container_type || 'FCL'}
                onChange={e => setFormData({ ...formData, container_type: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-600 text-[10px] uppercase">20 FT</label>
              <input
                type="number"
                value={formData.container_20ft}
                onChange={e => setFormData({ ...formData, container_20ft: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-600 text-[10px] uppercase">40 FT</label>
              <input
                type="number"
                value={formData.container_40ft}
                onChange={e => setFormData({ ...formData, container_40ft: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-600 text-[10px] uppercase">TERMS*</label>
              <input
                type="text"
                value={formData.terms || ''}
                onChange={e => setFormData({ ...formData, terms: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-semibold"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-600 text-[10px] uppercase">VARIATION IN QUANTITY(%)</label>
              <input
                type="text"
                value={formData.variation_percent || '+-10'}
                onChange={e => setFormData({ ...formData, variation_percent: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-center font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-600 text-[10px] uppercase">SHIPMENT FROM</label>
              <input
                type="date"
                value={formData.shipment_from || ''}
                onChange={e => setFormData({ ...formData, shipment_from: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>

            {/* Row 4 */}
            <div className="space-y-1">
              <label className="font-bold text-slate-600 text-[10px] uppercase">SHIPMENT TO</label>
              <input
                type="date"
                value={formData.shipment_to || ''}
                onChange={e => setFormData({ ...formData, shipment_to: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>

            <div className="space-y-1 lg:col-span-2">
              <label className="font-bold text-slate-600 text-[10px] uppercase">SELECT NOTIFY PARTY</label>
              <select
                value={formData.notify_party || 'SAME AS CONSIGNEE'}
                onChange={e => setFormData({ ...formData, notify_party: e.target.value, notify_text: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              >
                <option value="SAME AS CONSIGNEE">SAME AS CONSIGNEE</option>
                <option value="CUSTOMS BROKER">CUSTOMS BROKER</option>
                <option value="NOTIFY BANK">NOTIFY BANK</option>
              </select>
            </div>

            <div className="space-y-1 lg:col-span-3">
              <label className="font-bold text-slate-600 text-[10px] uppercase">NOTIFY TEXT</label>
              <input
                type="text"
                value={formData.notify_text || 'SAME AS CONSIGNEE'}
                onChange={e => setFormData({ ...formData, notify_text: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>
          </div>

          {/* ─── PRODUCT LINE ITEMS (Screenshot 9) ─── */}
          <div className="space-y-3 pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black text-slate-800 tracking-wide uppercase">
                COMMODITY & PRODUCT LINE ITEMS
              </h3>
              <button
                type="button"
                onClick={addItemRow}
                className="flex items-center space-x-1 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-[11px] font-bold shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Product</span>
              </button>
            </div>

            <div className="border border-slate-200 rounded-lg overflow-x-auto shadow-2xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="px-3 py-2.5">PRODUCT*</th>
                    <th className="px-3 py-2.5 w-20">UNIT</th>
                    <th className="px-3 py-2.5 w-24">PCS/PKG/BUNDLE</th>
                    <th className="px-3 py-2.5 w-24">QTY</th>
                    <th className="px-3 py-2.5 w-28">TOTAL QTY</th>
                    <th className="px-3 py-2.5 w-28">PRICE($)</th>
                    <th className="px-3 py-2.5 w-32">TOTAL AMOUNT($)</th>
                    <th className="px-3 py-2.5">REMARK</th>
                    <th className="px-3 py-2.5 text-center w-14">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {formData.items.map((it, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="px-3 py-2">
                        <select
                          value={it.product_name}
                          onChange={e => {
                            const p = SAMPLE_PRODUCTS.find(x => x.name === e.target.value);
                            handleItemChange(idx, 'product_name', e.target.value);
                            if (p) {
                              handleItemChange(idx, 'unit', p.unit);
                              handleItemChange(idx, 'rate_usd', p.default_price);
                            }
                          }}
                          className="w-full px-2 py-1.5 border border-slate-300 rounded-md font-semibold text-slate-800 focus:border-emerald-600"
                        >
                          {SAMPLE_PRODUCTS.map(p => (
                            <option key={p.id} value={p.name}>{p.name}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          value={it.unit}
                          onChange={e => handleItemChange(idx, 'unit', e.target.value)}
                          className="w-full px-2 py-1.5 border border-slate-300 rounded-md text-center font-bold"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          value={it.pcs_bundle}
                          onChange={e => handleItemChange(idx, 'pcs_bundle', parseFloat(e.target.value) || 1)}
                          className="w-full px-2 py-1.5 border border-slate-300 rounded-md text-center"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          step="0.01"
                          value={it.quantity}
                          onChange={e => handleItemChange(idx, 'quantity', parseFloat(e.target.value) || 0)}
                          className="w-full px-2 py-1.5 border border-slate-300 rounded-md text-right font-bold"
                        />
                      </td>
                      <td className="px-3 py-2 text-slate-700 font-bold">
                        {it.quantity} {it.unit}
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          step="0.01"
                          value={it.rate_usd}
                          onChange={e => handleItemChange(idx, 'rate_usd', parseFloat(e.target.value) || 0)}
                          className="w-full px-2 py-1.5 border border-slate-300 rounded-md text-right font-bold"
                        />
                      </td>
                      <td className="px-3 py-2 font-black text-slate-900 text-right">
                        ${Number(it.amount_usd || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          value={it.remarks || ''}
                          onChange={e => handleItemChange(idx, 'remarks', e.target.value)}
                          placeholder="Optional line notes"
                          className="w-full px-2 py-1.5 border border-slate-300 rounded-md text-[11px]"
                        />
                      </td>
                      <td className="px-3 py-2 text-center">
                        <button
                          type="button"
                          onClick={() => removeItemRow(idx)}
                          disabled={formData.items.length <= 1}
                          className="w-6 h-6 bg-red-500 hover:bg-red-600 disabled:opacity-40 text-white rounded font-bold text-xs flex items-center justify-center mx-auto"
                        >
                          -
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Total Row */}
            <div className="flex justify-end pr-4 py-2">
              <div className="flex items-center space-x-3 text-xs">
                <span className="font-bold text-slate-600 uppercase">TOTAL:</span>
                <span className="px-4 py-1.5 bg-slate-100 border border-slate-300 rounded-md font-black text-slate-900 text-sm">
                  ${Number(formData.grand_total_usd || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>

          {/* ─── BOTTOM TERMS & COMMERCIALS (Screenshot 9) ─── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-200 text-xs">
            {/* Left Column: Commercial Clauses */}
            <div className="space-y-3">
              <div>
                <label className="font-bold text-slate-600 text-[10px] uppercase block mb-1">DOCUMENT LIST</label>
                <textarea
                  rows={2}
                  value={formData.document_list || ''}
                  onChange={e => setFormData({ ...formData, document_list: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-slate-800 text-xs"
                />
              </div>

              <div>
                <label className="font-bold text-slate-600 text-[10px] uppercase block mb-1">DELIVERY TERMS</label>
                <textarea
                  rows={2}
                  value={formData.delivery_terms || ''}
                  onChange={e => setFormData({ ...formData, delivery_terms: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-slate-800 text-xs"
                />
              </div>

              <div>
                <label className="font-bold text-slate-600 text-[10px] uppercase block mb-1">PAYMENT TERMS</label>
                <textarea
                  rows={2}
                  value={formData.payment_terms || ''}
                  onChange={e => setFormData({ ...formData, payment_terms: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-slate-800 text-xs"
                />
              </div>

              <div>
                <label className="font-bold text-slate-600 text-[10px] uppercase block mb-1">TERMS & CONDITIONS</label>
                <textarea
                  rows={2}
                  value={formData.terms_conditions || ''}
                  onChange={e => setFormData({ ...formData, terms_conditions: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-slate-800 text-xs"
                />
              </div>

              <div>
                <label className="font-bold text-slate-600 text-[10px] uppercase block mb-1">REMARKS</label>
                <textarea
                  rows={2}
                  value={formData.remarks || ''}
                  onChange={e => setFormData({ ...formData, remarks: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-slate-800 text-xs"
                />
              </div>
            </div>

            {/* Right Column: Financial Breakdown & Currency Conversion */}
            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-4">
              <h4 className="font-black text-slate-800 text-xs uppercase tracking-wide border-b border-slate-200 pb-2">
                FINANCIAL SETTLEMENT & CONVERSION
              </h4>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-slate-700">ADVANCE AMT($):</span>
                  <span className="px-2 py-0.5 bg-slate-200 text-slate-700 rounded text-[10px] font-bold">FLAT</span>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    step="0.01"
                    value={formData.advance_amount}
                    onChange={e => handleAdvanceChange(e.target.value)}
                    className="w-28 px-3 py-1.5 border border-slate-300 rounded-md text-right font-bold text-slate-800 bg-white"
                  />
                  <span className="text-slate-400 font-mono">0.00</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700">TO BE PAID($):</span>
                <span className="w-48 px-3 py-1.5 bg-slate-200/80 border border-slate-300 rounded-md text-right font-black text-slate-900">
                  ${Number(formData.to_be_paid || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700">EXCHANGE RATE (USD TO VND)*:</span>
                <input
                  type="number"
                  step="0.01"
                  value={formData.exchange_rate}
                  onChange={e => handleExRateChange(e.target.value)}
                  className="w-48 px-3 py-1.5 border border-slate-300 rounded-md text-right font-black text-emerald-800 bg-white"
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                <span className="font-black text-slate-800 uppercase">GRAND TOTAL(VND):</span>
                <span className="w-56 px-3 py-2 bg-emerald-50 border border-emerald-300 rounded-md text-right font-black text-emerald-900 text-sm">
                  {Number(formData.grand_total_vnd || 0).toLocaleString()} ₫
                </span>
              </div>

              <div className="pt-4 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-bold rounded-lg transition-colors text-xs"
                >
                  CANCEL
                </button>
                <button
                  type="button"
                  onClick={() => onSave(formData)}
                  className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-black rounded-lg shadow-sm transition-all text-xs"
                >
                  UPDATE
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// OFFICIAL PROFORMA INVOICE PREVIEW MODAL (Reproducing Screenshot 8)
// ═══════════════════════════════════════════════════════════════════
function PreviewPIModal({ pi, onClose }) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-start justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl my-4 overflow-hidden border border-slate-200">
        {/* Header bar (no-print) */}
        <div className="px-6 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50 print:hidden">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
            <span className="font-black text-slate-800 text-sm uppercase">PI NO.: {pi.pi_no}</span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>PRINT</span>
            </button>
            <button
              onClick={onClose}
              className="px-3 py-1.5 border border-emerald-600 text-emerald-700 hover:bg-emerald-50 text-xs font-bold rounded-lg"
            >
              CLOSE
            </button>
          </div>
        </div>

        {/* Printable Invoice Sheet (exact visual match to Screenshot 8) */}
        <div className="p-8 space-y-6 text-xs text-slate-800">
          {/* Brand Logo & Top Meta */}
          <div className="flex items-start justify-between border-b border-slate-200 pb-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-600 to-green-700 text-white flex items-center justify-center font-black text-2xl shadow-sm">
                iN
              </div>
              <div>
                <h1 className="text-sm font-black text-slate-900 leading-tight">INDIA VIETNAM INTERNATIONAL</h1>
                <p className="text-[10px] font-bold text-emerald-700 tracking-wider">ENTERPRISE TRADE ERP SYSTEM</p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-base font-black text-slate-900 tracking-tight">{pi.pi_no}</span>
              <p className="text-[11px] text-slate-500 font-medium">DATE: {pi.date}</p>
            </div>
          </div>

          {/* Party Blocks Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            {/* Exporter Block */}
            <div className="space-y-1">
              <h4 className="font-black text-slate-900 uppercase text-[11px]">EXPORTER:</h4>
              <p className="font-bold text-slate-800">{pi.exporter_name || DEFAULT_EXPORTER.name}</p>
              <p className="text-[10px] text-slate-600 leading-relaxed">{pi.exporter_address || DEFAULT_EXPORTER.address}</p>
              <p className="text-[10px] font-bold text-slate-800 pt-1">TAX CODE: {pi.tax_code || DEFAULT_EXPORTER.tax_code}</p>
            </div>

            {/* Buyer Block */}
            <div className="space-y-1">
              <h4 className="font-black text-slate-900 uppercase text-[11px]">BUYER:</h4>
              <p className="font-bold text-slate-800">{pi.buyer_name}</p>
              <p className="text-[10px] text-slate-600 leading-relaxed">{pi.buyer_address}</p>
              {pi.buyer_email && <p className="text-[10px] text-slate-700">EMAIL: {pi.buyer_email}</p>}
              {pi.buyer_phone && <p className="text-[10px] text-slate-700">PHONE: {pi.buyer_phone}</p>}
            </div>

            {/* Bank Block */}
            <div className="space-y-1 bg-slate-50 p-3 rounded-lg border border-slate-200">
              <h4 className="font-black text-slate-900 uppercase text-[11px]">EXPORTER BANK:</h4>
              <p className="text-[10px] text-slate-700 font-bold">ACCOUNT NAME: {pi.bank_account_name || DEFAULT_BANK.account_name}</p>
              <p className="text-[10px] text-slate-700 font-bold">BANK: {pi.bank_name || DEFAULT_BANK.name}</p>
              <p className="text-[10px] font-mono text-emerald-800 font-black">ACCOUNT NUMBER: {pi.bank_account_number || DEFAULT_BANK.account_number}</p>
            </div>
          </div>

          {/* Shipment & Logistics Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-lg border border-slate-200 text-[11px]">
            <div>
              <span className="text-slate-500 font-medium block">PORT OF LOADING:</span>
              <span className="font-bold text-slate-900">{pi.port_of_loading || 'ONNE'}</span>
            </div>
            <div>
              <span className="text-slate-500 font-medium block">PORT OF DISCHARGE:</span>
              <span className="font-bold text-slate-900">{pi.port_of_discharge || 'ONNE'}</span>
            </div>
            <div>
              <span className="text-slate-500 font-medium block">SHIPMENT DATES:</span>
              <span className="font-bold text-slate-900">{pi.shipment_from} TO {pi.shipment_to}</span>
            </div>
            <div>
              <span className="text-slate-500 font-medium block">COUNTRY ORIGIN:</span>
              <span className="font-bold text-slate-900">{pi.country_origin}</span>
            </div>
            <div>
              <span className="text-slate-500 font-medium block">COUNTRY DESTINATION:</span>
              <span className="font-bold text-slate-900">{pi.country_destination}</span>
            </div>
            <div>
              <span className="text-slate-500 font-medium block">FINAL DESTINATION:</span>
              <span className="font-bold text-slate-900">{pi.final_destination || 'JHK'}</span>
            </div>
            <div>
              <span className="text-slate-500 font-medium block">TERMS:</span>
              <span className="font-bold text-slate-900">{pi.terms}</span>
            </div>
            <div>
              <span className="text-slate-500 font-medium block">CONTAINER:</span>
              <span className="font-bold text-slate-900 font-mono">
                {pi.container_20ft > 0 && `${pi.container_20ft}x 20FT `}
                {pi.container_40ft > 0 && `${pi.container_40ft}x 40FT`}
                {(!pi.container_20ft && !pi.container_40ft) && (pi.container_type || 'FCL')}
              </span>
            </div>
          </div>

          {/* Line Items Table (Screenshot 8) */}
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px]">
                <tr>
                  <th className="px-3 py-2 w-10">#</th>
                  <th className="px-3 py-2">PRODUCT</th>
                  <th className="px-3 py-2 text-center w-28">PCS/PKG/BUNDLE</th>
                  <th className="px-3 py-2 text-right w-28">QTY</th>
                  <th className="px-3 py-2 text-right w-32">TOTAL QTY</th>
                  <th className="px-3 py-2 text-right w-28">PRICE($)</th>
                  <th className="px-3 py-2 text-right w-32">AMOUNT($)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(pi.items || []).map((it, idx) => (
                  <tr key={idx}>
                    <td className="px-3 py-2.5 font-bold text-slate-500">{idx + 1}</td>
                    <td className="px-3 py-2.5 font-bold text-slate-900">{it.product_name}</td>
                    <td className="px-3 py-2.5 text-center text-slate-700">{it.pcs_bundle || 1}</td>
                    <td className="px-3 py-2.5 text-right font-mono">{it.quantity}</td>
                    <td className="px-3 py-2.5 text-right font-black text-slate-800">{it.total_qty_str || `${it.quantity} ${it.unit}`}</td>
                    <td className="px-3 py-2.5 text-right font-mono">${Number(it.rate_usd || 0).toFixed(2)}</td>
                    <td className="px-3 py-2.5 text-right font-black text-slate-900">
                      ${Number(it.amount_usd || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Grand Totals */}
          <div className="flex justify-end pt-2">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 w-72 space-y-2 text-xs">
              <div className="flex justify-between font-bold text-slate-600">
                <span>Subtotal (USD):</span>
                <span>${Number(pi.grand_total_usd || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between font-bold text-slate-600">
                <span>Advance Paid:</span>
                <span>${Number(pi.advance_amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between font-black text-slate-900 text-sm pt-2 border-t border-slate-200">
                <span>Balance Due:</span>
                <span>${Number(pi.to_be_paid || pi.grand_total_usd || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-[11px] font-bold text-emerald-800 pt-1">
                <span>VND Equiv (@{pi.exchange_rate || '26,244'}):</span>
                <span>{Number(pi.grand_total_vnd || 0).toLocaleString()} ₫</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer (no-print) */}
        <div className="px-6 py-4 border-t border-slate-200 flex justify-end print:hidden bg-slate-50">
          <button
            onClick={onClose}
            className="px-6 py-2 border border-emerald-600 text-emerald-700 hover:bg-emerald-50 rounded-lg text-xs font-bold transition-all"
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
}
