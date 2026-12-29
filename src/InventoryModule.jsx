import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';

export default function InventoryModule({ catalogItems, setCatalogItems, invoices, bills }) {
  const [newItem, setNewItem] = useState({ sku: '', name: '', warehouse: 'المستودع الرئيسي', unit: 'حبة / وحدة', costPrice: 0, rate: 0, openingQty: 0, reorderLevel: 5 });
  const [whFilter, setWhFilter] = useState('الكل');

  const getStockStats = (item) => {
    const sold = invoices.reduce((sum, inv) => sum + (inv.items || []).filter((it) => it.desc === item.name).reduce((a, b) => a + Number(b.qty || 0), 0), 0);
    const bought = bills.reduce((sum, b) => sum + (b.items || []).filter((it) => it.desc === item.name).reduce((a, b) => a + Number(b.qty || 0), 0), 0);
    const current = +(Number(item.openingQty || 0) + bought - sold).toFixed(2);
    return { sold, bought, current, value: +(current * Number(item.costPrice || item.rate || 0)).toFixed(2) };
  };

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap justify-between items-center gap-2 border-b pb-3">
        <div>
          <h3 className="text-base font-black text-slate-900">إدارة المخزون والمستودعات (Inventory & Warehouses)</h3>
          <p className="text-slate-500">تتبع الكميات الواردة من المشتريات والمنصرفة بالمبيعات آليا مع تنبيهات نقص المخزون</p>
        </div>
        <select value={whFilter} onChange={(e) => setWhFilter(e.target.value)} className="p-2 rounded-xl border bg-blue-50 font-black text-blue-950">
          <option value="الكل">كل المستودعات والفروع</option>
          {[...new Set(['المستودع الرئيسي', ...catalogItems.map((i) => i.warehouse).filter(Boolean)])].map((w, idx) => <option key={idx} value={w}>{w}</option>)}
        </select>
      </div>
