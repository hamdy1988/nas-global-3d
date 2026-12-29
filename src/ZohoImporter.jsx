import React, { useState } from 'react';
import { Upload, CheckCircle2 } from 'lucide-react';

export default function ZohoImporter({ importCOACSV, setCustomers, setVendors, setCatalogItems, setInvoices, setBills }) {
  const [msg, setMsg] = useState('');

  const parseCSV = (text) => {
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) return [];
    const splitLine = (row) => {
      const res = []; let cur = ''; let inQ = false;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === '"') { inQ = !inQ; }
        else if ((ch === ',' || ch === ';' || ch === '\t') && !inQ) { res.push(cur.trim()); cur = ''; }
        else { cur += ch; }
      }
      res.push(cur.trim());
      return res;
    };
    const headers = splitLine(lines[0]);
    return lines.slice(1).map((line) => {
      const cols = splitLine(line);
      const obj = {};
      headers.forEach((h, idx) => { obj[h] = cols[idx] || ''; });
      return obj;
    });
  };

  const pick = (row, keys) => {
    const found = Object.keys(row).find((k) => keys.some((x) => k.toLowerCase().includes(x.toLowerCase())));
    return found ? row[found] : '';
  };

  const handleImport = (type, file) => {
    if (!file) return;
    const r = new FileReader();
    r.onload = (ev) => {
      const rows = parseCSV(String(ev.target.result));
      if (!rows.length) return alert('الملف فارغ أو غير صالح.');
      if (type === 'customers' && setCustomers) {
        const list = rows.map((rw, i) => ({ id: Date.now() + i, name: pick(rw, ['Display Name', 'Customer Name', 'اسم العميل', 'الاسم']) || `عميل ${i + 1}`, vat: pick(rw, ['Tax', 'VAT', 'الضريبي']), phone: pick(rw, ['Phone', 'Mobile', 'الجوال']) }));
        setCustomers((p) => [...list, ...p]); setMsg(`✓ تم استيراد ${list.length} عميل`);
      } else if (type === 'vendors' && setVendors) {
        const list = rows.map((rw, i) => ({ id: Date.now() + i, name: pick(rw, ['Display Name', 'Vendor Name', 'اسم المورد', 'البائع']) || `مورد ${i + 1}`, vat: pick(rw, ['Tax', 'VAT', 'الضريبي']), phone: pick(rw, ['Phone', 'Mobile', 'الجوال']) }));
        setVendors((p) => [...list, ...p]); setMsg(`✓ تم استيراد ${list.length} مورد`);
      } else if (type === 'items' && setCatalogItems) {
        const list = rows.map((rw, i) => ({ id: Date.now() + i, sku: pick(rw, ['SKU', 'Code', 'الرمز']) || `SKU-${100 + i}`, name: pick(rw, ['Item Name', 'Name', 'اسم الصنف', 'العنصر']) || `صنف ${i + 1}`, warehouse: 'المستودع الرئيسي', costPrice: parseFloat(pick(rw, ['Purchase', 'Cost', 'الشراء']).replace(/,/g, '')) || 0, rate: parseFloat(pick(rw, ['Rate', 'Price', 'Selling', 'البيع', 'السعر']).replace(/,/g, '')) || 0, openingQty: parseFloat(pick(rw, ['Stock', 'Qty', 'الكمية']).replace(/,/g, '')) || 0, reorderLevel: 5 }));
        setCatalogItems((p) => [...list, ...p]); setMsg(`✓ تم استيراد ${list.length} صنف للمخزون`);
      } else if (type === 'invoices' && setInvoices) {
        const list = rows.map((rw, i) => {
          const total = parseFloat(pick(rw, ['Total', 'Amount', 'الإجمالي', 'المبلغ']).replace(/,/g, '')) || 0;
          const net = +(total / 1.15).toFixed(2);
          return { id: pick(rw, ['Invoice Number', 'Invoice#', 'رقم الفاتورة']) || `INV-${1000 + i}`, date: (pick(rw, ['Invoice Date', 'Date', 'التاريخ']) || new Date().toISOString().slice(0, 10)).slice(0, 10), project: 'مستورد', client: pick(rw, ['Customer Name', 'Customer', 'العميل']) || 'عميل مستورد', status: pick(rw, ['Status', 'الحالة']).toLowerCase().includes('paid') ? 'مدفوعة' : 'غير مدفوعة', items: [{ desc: pick(rw, ['Item Name', 'Description', 'البيان']) || 'مبيعات مستوردة', qty: 1, price: net }] };
        });
        setInvoices((p) => [...list, ...p]); setMsg(`✓ تم استيراد ${list.length} فاتورة مبيعات وترحيل قيودها!`);
      } else if (type === 'bills' && setBills) {
        const list = rows.map((rw, i) => {
          const total = parseFloat(pick(rw, ['Total', 'Amount', 'الإجمالي', 'المبلغ']).replace(/,/g, '')) || 0;
          const net = +(total / 1.15).toFixed(2);
          return { id: pick(rw, ['Bill Number', 'Bill#', 'رقم الفاتورة']) || `BILL-${1000 + i}`, date: (pick(rw, ['Bill Date', 'Date', 'التاريخ']) || new Date().toISOString().slice(0, 10)).slice(0, 10), project: 'مستورد', supplier: pick(rw, ['Vendor Name', 'Vendor', 'المورد', 'البائع']) || 'مورد مستورد', desc: pick(rw, ['Description', 'Notes', 'البيان']) || 'مشتريات مستوردة', netAmount: net, vatAmount: +(total - net).toFixed(2) };
        });
        setBills((p) => [...list, ...p]); setMsg(`✓ تم استيراد ${list.length} فاتورة شراء وترحيل قيودها!`);
      }
    };
    r.readAsText(file, 'UTF-8');
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3 text-xs">
      <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-100 pb-2">
        <div><h3 className="font-black text-sm text-slate-900">مركز نقل واستيراد بيانات الشركات (CSV Data Migration)</h3><p className="text-[11px] text-slate-500">ارفع ملفات CSV المصدرة من أي نظام محاسبي ليتم بناء الحسابات والمخزون والتقارير تلقائيا</p></div>
        {msg && <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full font-black flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> {msg}</span>}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        <label className="p-2.5 rounded-xl border border-dashed border-blue-300 bg-blue-50/50 hover:bg-blue-100/60 text-center cursor-pointer font-black text-blue-900 flex flex-col items-center gap-1"><Upload className="w-4 h-4 text-blue-600" /><span>1. مخطط الحسابات</span><input type="file" accept=".csv,.txt" onChange={importCOACSV} className="hidden" /></label>
        {[
          { key: 'customers', label: '2. العملاء (CSV)' },
          { key: 'vendors', label: '3. الموردون (CSV)' },
          { key: 'items', label: '4. الأصناف (CSV)' },
          { key: 'invoices', label: '5. فواتير المبيعات' },
          { key: 'bills', label: '6. فواتير الشراء' }
        ].map((btn) => (
          <label key={btn.key} className="p-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-blue-50 text-center cursor-pointer font-bold text-slate-800 flex flex-col items-center gap-1"><Upload className="w-4 h-4 text-slate-600" /><span>{btn.label}</span><input type="file" accept=".csv,.txt" onChange={(e) => { handleImport(btn.key, e.target.files?.[0]); e.target.value = ''; }} className="hidden" /></label>
        ))}
      </div>
    </div>
  );
}
