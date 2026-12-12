import React, { useState } from 'react';
import { X, Upload, Save, CheckSquare } from 'lucide-react';

export default function LoadingExecutionModal({ onClose, onSave }) {
  const [form, setForm] = useState({
    date: '2026-11-18',
    loading_no: 'EXP/IV/ELP/2026-338',
    suppliers: 'Cochin Spices, Mekong Millers',
    po_numbers: 'PO-2026-00101, PO-2026-00102',
    transports: 'MSC Overland Logistics',
    driver_name: 'Nguyen Van Minh',
    vehicle_no: '29C-882.14',
    driver_mobile: '+84 912 345 678',
    container_type: 'FCL',
    container_size: '40 FT',
    container_no: 'MSCU-884102-3',
    booking_no: 'BK-HPH-2026-091',
    line_seal: 'SLX-7801-MSC',
    self_seal: 'SLX-QC-09',
    lr_no: 'LR-2026-9921',
  });

  const [products, setProducts] = useState([
    {
      selected: true,
      product: 'CORE VENEER | EUCALYPTUS CORE VENEER 2.0 MM',
      pcs: 1,
      pi_qty: 100.0,
      variance: '+10%',
      total_loadable: 110,
      already_dispatched: 0,
      source_po: 'PO-2026-00101',
      load_qty: 100,
      per_container: 28500,
      net_weight: 90.00,
      gross_weight: 94.50
    }
  ]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSave) onSave({ ...form, products });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-start justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl my-4 overflow-hidden border border-slate-200">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <h2 className="text-base font-black text-slate-800 tracking-tight uppercase">
            LOADING & CONTAINER PACKING (EXP/IV/ELP)
          </h2>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-200 rounded text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 text-xs text-slate-800">
          {/* Top Form Grid (Screenshot 7) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="font-bold text-slate-600 uppercase text-[10px] block mb-1">DATE*</label>
              <input
                type="date"
                value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="font-bold text-slate-600 uppercase text-[10px] block mb-1">LOADING NO.*</label>
              <input
                type="text"
                value={form.loading_no}
                onChange={e => setForm({ ...form, loading_no: e.target.value })}
                className="w-full px-3 py-2 bg-slate-100 border border-slate-300 rounded-md font-bold"
              />
            </div>
            <div>
              <label className="font-bold text-slate-600 uppercase text-[10px] block mb-1">SUPPLIER(S)</label>
              <input
                type="text"
                value={form.suppliers}
                onChange={e => setForm({ ...form, suppliers: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>
            <div className="lg:col-span-2">
              <label className="font-bold text-slate-600 uppercase text-[10px] block mb-1">PO NUMBER(S)</label>
              <input
                type="text"
                value={form.po_numbers}
                onChange={e => setForm({ ...form, po_numbers: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono"
              />
              <p className="text-[9px] text-slate-400 mt-0.5 leading-tight">
                SELECT EVERY PO YOU'LL BE LOADING FROM - EACH ROW BELOW CAN THEN BE SOURCED FROM ANY OF THESE POS.
              </p>
            </div>
          </div>

          {/* Row 2: Transporter & Driver Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="font-bold text-slate-600 uppercase text-[10px] block mb-1">TRANSPORTS</label>
              <select
                value={form.transports}
                onChange={e => setForm({ ...form, transports: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-semibold"
              >
                <option value="MSC Overland Logistics">MSC Overland Logistics</option>
                <option value="Maersk Intermodal Vietnam">Maersk Intermodal Vietnam</option>
                <option value="Saigon Newport Transport">Saigon Newport Transport</option>
              </select>
            </div>
            <div>
              <label className="font-bold text-slate-600 uppercase text-[10px] block mb-1">DRIVER NAME</label>
              <input
                type="text"
                value={form.driver_name}
                onChange={e => setForm({ ...form, driver_name: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="font-bold text-slate-600 uppercase text-[10px] block mb-1">VEHICLE NO</label>
              <input
                type="text"
                value={form.vehicle_no}
                onChange={e => setForm({ ...form, vehicle_no: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono font-bold"
              />
            </div>
            <div>
              <label className="font-bold text-slate-600 uppercase text-[10px] block mb-1">DRIVER MOBILE NO.</label>
              <input
                type="text"
                value={form.driver_mobile}
                onChange={e => setForm({ ...form, driver_mobile: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>
          </div>

          {/* Row 3: Container Specs (Screenshot 7) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
            <div>
              <label className="font-bold text-slate-600 uppercase text-[10px] block mb-1">CONTAINER TYPE</label>
              <input
                type="text"
                value={form.container_type}
                onChange={e => setForm({ ...form, container_type: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-600 uppercase text-[10px] block mb-1">CONTAINER SIZE</label>
              <div className="flex items-center space-x-3 pt-2">
                <label className="flex items-center space-x-1 cursor-pointer">
                  <input
                    type="radio"
                    name="c_size"
                    checked={form.container_size === '20 FT'}
                    onChange={() => setForm({ ...form, container_size: '20 FT' })}
                  />
                  <span>20 FT</span>
                </label>
                <label className="flex items-center space-x-1 cursor-pointer">
                  <input
                    type="radio"
                    name="c_size"
                    checked={form.container_size === '40 FT'}
                    onChange={() => setForm({ ...form, container_size: '40 FT' })}
                  />
                  <span>40 FT</span>
                </label>
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-600 uppercase text-[10px] block mb-1">CONTAINER NO.*</label>
              <input
                type="text"
                value={form.container_no}
                onChange={e => setForm({ ...form, container_no: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono font-bold text-blue-700"
              />
            </div>

            <div>
              <label className="font-bold text-slate-600 uppercase text-[10px] block mb-1">CONTAINER BOOKING NO.</label>
              <input
                type="text"
                value={form.booking_no}
                onChange={e => setForm({ ...form, booking_no: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono"
              />
            </div>

            <div>
              <label className="font-bold text-slate-600 uppercase text-[10px] block mb-1">LINE SEAL*</label>
              <input
                type="text"
                value={form.line_seal}
                onChange={e => setForm({ ...form, line_seal: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono"
              />
            </div>

            <div>
              <label className="font-bold text-slate-600 uppercase text-[10px] block mb-1">SELF SEAL</label>
              <input
                type="text"
                value={form.self_seal}
                onChange={e => setForm({ ...form, self_seal: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono"
              />
            </div>
          </div>

          {/* Table of Products (Screenshot 7) */}
          <div className="border border-slate-200 rounded-lg overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px]">
                <tr>
                  <th className="px-3 py-2.5 w-8"></th>
                  <th className="px-3 py-2.5">PRODUCT</th>
                  <th className="px-3 py-2.5 text-center">PCS/PKG/BUNDLE</th>
                  <th className="px-3 py-2.5 text-right">PI QTY</th>
                  <th className="px-3 py-2.5 text-center">ALREADY DISPATCHED</th>
                  <th className="px-3 py-2.5">SOURCE PO(S)</th>
                  <th className="px-3 py-2.5 text-right w-24">LOAD QTY</th>
                  <th className="px-3 py-2.5 text-right w-28">PER CONTAINER</th>
                  <th className="px-3 py-2.5 text-right w-24">NET WEIGHT</th>
                  <th className="px-3 py-2.5 text-right w-24">GROSS WEIGHT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="px-3 py-3 text-center">
                      <input
                        type="checkbox"
                        checked={p.selected}
                        onChange={e => {
                          const n = [...products];
                          n[idx].selected = e.target.checked;
                          setProducts(n);
                        }}
                      />
                    </td>
                    <td className="px-3 py-3 font-bold text-slate-900">{p.product}</td>
                    <td className="px-3 py-3 text-center">{p.pcs}</td>
                    <td className="px-3 py-3 text-right">
                      <div className="font-bold text-slate-900">{p.pi_qty.toFixed(2)}</div>
                      <div className="text-[9px] text-slate-400">VARIANCE: {p.variance} TOTAL LOADABLE: {p.total_loadable}</div>
                    </td>
                    <td className="px-3 py-3 text-center text-slate-600">{p.already_dispatched}</td>
                    <td className="px-3 py-3">
                      <input
                        type="text"
                        value={p.source_po}
                        onChange={e => {
                          const n = [...products];
                          n[idx].source_po = e.target.value;
                          setProducts(n);
                        }}
                        className="w-full px-2 py-1 border border-slate-300 rounded font-mono text-[11px]"
                      />
                    </td>
                    <td className="px-3 py-3">
                      <input
                        type="number"
                        value={p.load_qty}
                        onChange={e => {
                          const n = [...products];
                          n[idx].load_qty = parseFloat(e.target.value) || 0;
                          setProducts(n);
                        }}
                        className="w-full px-2 py-1 border border-slate-300 rounded text-right font-bold"
                      />
                    </td>
                    <td className="px-3 py-3">
                      <span className="w-full block px-2 py-1 bg-slate-100 border border-slate-200 rounded text-right font-mono">
                        {p.per_container}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <input
                        type="number"
                        step="0.01"
                        value={p.net_weight}
                        onChange={e => {
                          const n = [...products];
                          n[idx].net_weight = parseFloat(e.target.value) || 0;
                          setProducts(n);
                        }}
                        className="w-full px-2 py-1 border border-slate-300 rounded text-right font-bold"
                      />
                    </td>
                    <td className="px-3 py-3">
                      <input
                        type="number"
                        step="0.01"
                        value={p.gross_weight}
                        onChange={e => {
                          const n = [...products];
                          n[idx].gross_weight = parseFloat(e.target.value) || 0;
                          setProducts(n);
                        }}
                        className="w-full px-2 py-1 border border-slate-300 rounded text-right font-bold"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Action buttons (Screenshot 7: SAVE green, CANCEL white) */}
          <div className="flex items-center space-x-3 pt-4 border-t border-slate-200">
            <button
              type="submit"
              className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-black shadow-sm uppercase tracking-wide"
            >
              SAVE
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 border border-emerald-600 text-emerald-800 hover:bg-emerald-50 rounded-lg text-xs font-bold uppercase tracking-wide"
            >
              CANCEL
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
