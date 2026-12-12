import React from 'react';
import { Printer, X, FileText, Ship, Package, CheckCircle2 } from 'lucide-react';

export default function OrderExecutionModal({ order, onClose }) {
  if (!order) return null;

  const handlePrint = () => {
    window.print();
  };

  const isSO = Boolean(order.so_number || order.customer_name);
  const docLabel = isSO ? 'SO NUMBER' : 'PO NUMBER';
  const docNumber = order.so_number || order.po_number || 'IMP/IV/PO/2026-4';
  const partyLabel = isSO ? 'BUYER / CUSTOMER' : 'SUPPLIER';
  const partyName = order.customer_name || order.buyer_name || order.supplier_name || 'JOY MA TARA AGRO OIL';
  const managerLabel = isSO ? 'SALES MANAGER' : 'PURCHASE MANAGER';
  const managerName = order.salesperson || order.purchase_manager || 'SKUMAR.PURCHASE';
  const contractNo = order.contract_no || order.customer_po_number || 'JMT-D29-25-26';

  const defaultContainers = [
    { id: 1, net: '28.63', containerNo: 'BSIU9576695', sealNo: 'OOLKHJ5283', gross: '28.68' },
    { id: 2, net: '28.64', containerNo: 'OOCU6981532', sealNo: 'OOLKHJ5281', gross: '28.69' },
    { id: 3, net: '28.70', containerNo: 'TOPU7730997', sealNo: 'OOLKHJ5285', gross: '28.82' },
    { id: 4, net: '28.60', containerNo: 'OOCU9501030', sealNo: 'OOLKHJ5284', gross: '28.65' },
    { id: 5, net: '28.62', containerNo: 'OOCU8252566', sealNo: 'OOLKHJ5280', gross: '28.67' },
    { id: 6, net: '28.62', containerNo: 'CSNU7523087', sealNo: 'OOLKHJ5282', gross: '28.68' },
    { id: 7, net: '28.62', containerNo: 'CSLU6043635', sealNo: 'OOLKHJ5286', gross: '28.67' },
  ];

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-start justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl my-4 overflow-hidden border border-slate-200">
        {/* Header bar (no-print) */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-white print:hidden">
          <h2 className="text-base font-black text-slate-800 tracking-tight uppercase">ORDER DETAILS</h2>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Order Details Body (Exact Match to Screenshots 5, 6, 10) */}
        <div className="p-8 space-y-8 text-xs text-slate-800">
          {/* ─── SECTION 1: PO / SO HEADER (Screenshot 6) ─── */}
          <div className="space-y-4">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">{isSO ? 'SO:' : 'PO:'}</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-4 gap-x-6 text-[11px]">
              <div>
                <span className="font-bold text-slate-500 uppercase block">{docLabel}</span>
                <span className="font-bold text-slate-900">{docNumber}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">DATE</span>
                <span className="font-bold text-slate-900">{order.order_date || '05-01-2026'}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">{partyLabel}</span>
                <span className="font-bold text-slate-900">{partyName}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">{managerLabel}</span>
                <span className="font-bold text-slate-900">{managerName}</span>
              </div>

              <div>
                <span className="font-bold text-slate-500 uppercase block">CONTRACT NO.</span>
                <span className="font-bold text-slate-900">{contractNo}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">COUNTRY ORIGIN</span>
                <span className="font-bold text-slate-900">{order.country_origin || 'INDIA'}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">COUNTRY DESTINATION</span>
                <span className="font-bold text-slate-900">{order.country_destination || 'VIETNAM'}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">SHIPMENT FROM</span>
                <span className="font-bold text-slate-900">{order.shipment_from || '06-01-2026'}</span>
              </div>

              <div>
                <span className="font-bold text-slate-500 uppercase block">SHIPMENT TO</span>
                <span className="font-bold text-slate-900">{order.shipment_to || '31-01-2026'}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">SHIPMENT MODE</span>
                <span className="font-bold text-slate-900">{order.shipment_mode || 'SEA'}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">PAYMENT TERMS</span>
                <span className="font-bold text-slate-900">{order.payment_terms || 'DA'}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">DELIVERY TERMS</span>
                <span className="font-bold text-slate-900">{order.delivery_terms || 'CFR'}</span>
              </div>
            </div>
          </div>

          {/* ─── SECTION 2: PRODUCTS 1: (Screenshot 6) ─── */}
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">PRODUCTS 1:</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-4 gap-x-6 text-[11px]">
              <div>
                <span className="font-bold text-slate-500 uppercase block">PRODUCT</span>
                <span className="font-bold text-slate-900">
                  {order.items && order.items[0]?.item_name ? order.items[0].item_name : 'DE OILED RICE BRAN'}
                </span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">CATEGORY/SIZE</span>
                <span className="font-bold text-slate-900">{order.category_size || 'COMMODITY'}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">QTY</span>
                <span className="font-bold text-slate-900">
                  {order.items && order.items[0]?.quantity ? order.items[0].quantity : '200.00'}
                </span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">UNIT</span>
                <span className="font-bold text-slate-900">{order.items && order.items[0]?.uom ? order.items[0].uom : 'MT'}</span>
              </div>

              <div>
                <span className="font-bold text-slate-500 uppercase block">PACKING</span>
                <span className="font-bold text-slate-900">{order.packing || 'BULK IN A CONTAINER'}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">PRICE(USD)</span>
                <span className="font-bold text-slate-900">
                  {order.items && order.items[0]?.rate ? order.items[0].rate : '137.00'}
                </span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">TOLERANCE(%)</span>
                <span className="font-bold text-slate-900">{order.tolerance_percent || '+-10'}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">INVOICE VALUE(USD)</span>
                <span className="font-black text-slate-900">
                  ${Number(order.grand_total || 27400.00).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="sm:col-span-2">
                <span className="font-bold text-slate-500 uppercase block">PORT OF DISCHARGE</span>
                <span className="font-bold text-slate-900">{order.port_of_discharge || 'HAI PHONG PORT VIETNAM'}</span>
              </div>
            </div>
          </div>

          {/* ─── SECTION 3: EXECUTION 1: (Screenshot 5) ─── */}
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">EXECUTION 1:</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-4 gap-x-6 text-[11px]">
              <div>
                <span className="font-bold text-slate-500 uppercase block">EXECUTION NUMBER</span>
                <span className="font-bold text-slate-900">IMP/IV/OE/2026-3</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">DATE</span>
                <span className="font-bold text-slate-900">07-04-2026</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">CONTRACT/PI NO.</span>
                <span className="font-bold text-slate-900">{contractNo}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">BL NUMBER</span>
                <span className="font-bold text-slate-900">2319762640</span>
              </div>

              <div>
                <span className="font-bold text-slate-500 uppercase block">INVOICE NUMBER</span>
                <span className="font-bold text-slate-900">JMXP-061//25-26</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">PACKING LIST NO.</span>
                <span className="font-bold text-slate-900">JMXP-061//25-26</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">ETA DATE</span>
                <span className="font-bold text-slate-900">08-02-2026</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">ETD DATE</span>
                <span className="font-bold text-slate-900">27-01-2026</span>
              </div>

              <div>
                <span className="font-bold text-slate-500 uppercase block">SHIPPING LINE</span>
                <span className="font-bold text-slate-900">COSCO</span>
              </div>
              <div className="sm:col-span-3">
                <span className="font-bold text-slate-500 uppercase block">SHIPPING DOCUMENT (PDF)</span>
                <a href="#pdf" onClick={e => e.preventDefault()} className="text-blue-600 font-bold hover:underline">
                  Download COSCO_Bill_of_Lading_2319762640.pdf
                </a>
              </div>
            </div>
          </div>

          {/* ─── SECTION 4: CONTAINERS 1 to 7: (Screenshots 5 & 10) ─── */}
          <div className="space-y-4 pt-4 border-t border-slate-200">
            {defaultContainers.map((c) => (
              <div key={c.id} className="space-y-2">
                <h4 className="text-xs font-black text-slate-800 uppercase">CONTAINER {c.id}:</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-2 gap-x-6 text-[11px] bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <div>
                    <span className="font-bold text-slate-500 uppercase block">NET WEIGHT</span>
                    <span className="font-bold text-slate-900">{c.net} MT</span>
                  </div>
                  <div>
                    <span className="font-bold text-slate-500 uppercase block">CONTAINER NO.</span>
                    <span className="font-mono font-bold text-blue-700">{c.containerNo}</span>
                  </div>
                  <div>
                    <span className="font-bold text-slate-500 uppercase block">SEAL NO.</span>
                    <span className="font-mono font-bold text-slate-800">{c.sealNo}</span>
                  </div>
                  <div>
                    <span className="font-bold text-slate-500 uppercase block">GROSS WEIGHT</span>
                    <span className="font-bold text-slate-900">{c.gross} MT</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ─── SECTION 5: DOCUMENT SUBMISSION: (Screenshot 10) ─── */}
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">DOCUMENT SUBMISSION:</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-4 gap-x-6 text-[11px]">
              <div>
                <span className="font-bold text-slate-500 uppercase block">DOC SUBMISSION NUMBER</span>
                <span className="font-bold text-slate-900">IMP/IV/OCL/2026-3</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">DATE</span>
                <span className="font-bold text-slate-900">13-02-2026</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">AWB NUMBER</span>
                <span className="font-mono font-bold text-slate-900">9950686373</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">DISPATCHED DATE</span>
                <span className="font-bold text-slate-900">09-02-2026</span>
              </div>

              <div>
                <span className="font-bold text-slate-500 uppercase block">ETA DATE</span>
                <span className="font-bold text-slate-900">13-02-2026</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block">RECEIVED DATE</span>
                <span className="font-bold text-slate-900">13-02-2026</span>
              </div>
              <div className="sm:col-span-2">
                <span className="font-bold text-slate-500 uppercase block">DRAFT DOCUMENT APPROVAL</span>
                <span className="font-bold text-emerald-700 flex items-center space-x-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>03-02-2026 (APPROVED)</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Action Buttons (Screenshot 5, 6, 10: PRINT purple, CLOSE green) */}
        <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-end space-x-3 bg-slate-50 print:hidden">
          <button
            onClick={handlePrint}
            className="flex items-center space-x-2 px-5 py-2.5 bg-[#6366F1] hover:bg-indigo-600 text-white rounded-lg text-xs font-bold transition shadow-sm"
          >
            <Printer className="w-4 h-4" />
            <span>PRINT</span>
          </button>
          <button
            onClick={onClose}
            className="px-6 py-2.5 border border-emerald-600 text-emerald-700 hover:bg-emerald-50 rounded-lg text-xs font-bold transition"
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
}
