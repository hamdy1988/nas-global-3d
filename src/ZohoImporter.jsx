import React from 'react';
export default function CSVImporter({ importCOACSV }) {
  const parseCSV = (txt) => txt.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => l.split(/[;,\t]/).map((c) => c.replace(/^"|"$/g, '').trim()));
  const onFile = (type) => (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader();
    r.onload = (ev) => {
      const rows = parseCSV(String(ev.target.result)); if (rows.length < 2) return;
      const h = rows[0];
      if (type === 'vendors') {
        const nI = h.findIndex((x) => x.includes('اسم المورد') || x.includes('Vendor Name') || x.includes('Display Name'));
        const vI = h.findIndex((x) => x.includes('الضريبي') || x.includes('VAT') || x.includes('Tax'));
        const pI = h.findIndex((x) => x.includes('الجوال') || x.includes('الهاتف') || x.includes('Phone') || x.includes('Mobile'));
        const list = rows.slice(1).map((c, i) => ({ id: Date.now() + i, name: nI !== -1 ? c[nI] : c[0], vat: vI !== -1 ? c[vI] : '', phone: pI !== -1 ? c[pI] : '', category: 'مورد CSV' })).filter((x) => x.name);
        localStorage.setItem('nas_acc_vendors_v1', JSON.stringify(list)); alert('✓ تم استيراد ' + list.length + ' مورد'); window.location.reload();
      } else if (type === 'invoices') {
        const idI = h.findIndex((x) => x.includes('رقم الفاتورة') || x.includes('Invoice Number'));
        const dtI = h.findIndex((x) => x.includes('تاريخ') || x.includes('Date'));
        const clI = h.findIndex((x) => x.includes('اسم العميل') || x.includes('Customer Name'));
        const totI = h.findIndex((x) => x.includes('المجموع الفرعي') || x.includes('SubTotal') || x.includes('Total'));
        const stI = h.findIndex((x) => x.includes('الحالة') || x.includes('Status'));
        const list = rows.slice(1).map((c, i) => ({ id: (idI !== -1 && c[idI]) ? c[idI] : 'INV-' + i, date: (dtI !== -1 && c[dtI]) ? c[dtI] : '2026-01-01', project: 'عام', client: clI !== -1 ? c[clI] : c[2], clientVat: '', status: (stI !== -1 && (c[stI]?.includes('مدفوع') || c[stI]?.includes('Paid'))) ? 'مدفوعة' : 'غير مدفوعة (آجل)', items: [{ desc: 'فاتورة CSV', qty: 1, price: parseFloat((totI !== -1 ? c[totI] : c[4] || '0').replace(/[^0-9.-]/g, '')) || 0 }] })).filter((x) => x.client);
        localStorage.setItem('nas_acc_invoices_v1', JSON.stringify(list)); alert('✓ تم استيراد ' + list.length + ' فاتورة عميل'); window.location.reload();
      } else if (type === 'bills') {
        const idI = h.findIndex((x) => x.includes('رقم الفاتورة') || x.includes('Bill Number'));
        const dtI = h.findIndex((x) => x.includes('تاريخ') || x.includes('Date'));
        const vnI = h.findIndex((x) => x.includes('اسم المورد') || x.includes('Vendor Name'));
        const totI = h.findIndex((x) => x.includes('المجموع الفرعي') || x.includes('SubTotal') || x.includes('Total'));
        const stI = h.findIndex((x) => x.includes('الحالة') || x.includes('Status'));
        const list = rows.slice(1).map((c, i) => { const net = parseFloat((totI !== -1 ? c[totI] : c[4] || '0').replace(/[^0-9.-]/g, '')) || 0; return { id: (idI !== -1 && c[idI]) ? c[idI] : 'BILL-' + i, date: (dtI !== -1 && c[dtI]) ? c[dtI] : '2026-01-01', project: 'عام', supplier: vnI !== -1 ? c[vnI] : c[2], supplierVat: '', desc: 'فاتورة مورد CSV', netAmount: net, vatAmount: +(net * 0.15).toFixed(2), status: (stI !== -1 && (c[stI]?.includes('مدفوع') || c[stI]?.includes('Paid'))) ? 'مدفوعة' : 'آجل (مستحقة)' }; }).filter((x) => x.supplier);
        localStorage.setItem('nas_acc_bills_v1', JSON.stringify(list)); alert('✓ تم استيراد ' + list.length + ' فاتورة مورد'); window.location.reload();
      }
    };
    r.readAsText(f, 'UTF-8');
  };
  return (
    <div className="bg-gradient-to-l from-blue-950 to-slate-900 text-white p-4 rounded-3xl shadow-md space-y-3">
      <div className="flex flex-wrap justify-between items-center gap-2 border-b border-white/15 pb-2">
        <div><span className="text-[10px] font-bold text-amber-300">مركز ترحيل البيانات من النظام المحاسبي</span><h3 className="text-sm font-black">انقل شركتك من النظام المحاسبي إلى موقعك بضغطة زر</h3></div>
        <button type="button" onClick={() => { if (window.confirm('هل تريد مسح جميع البيانات التجريبية بالكامل (المشاريع الموظفون المقاولون الفواتير الموردون والحسابات) للبدء على نظافة 100%')) { ['nas_acc_invoices_v1', 'nas_acc_bills_v1', 'nas_vendor_payments_v1', 'nas_acc_journals_v1', 'nas_acc_vendors_v1', 'nas_acc_coa_v1', 'nas_projects_v1', 'nas_staff_v1', 'nas_subs_v1', 'nas_expenses_v1', 'nas_hr_expenses_v1'].forEach((k) => localStorage.setItem(k, JSON.stringify([]))); alert('✓ تم تصفير النظام بالكامل (أصفار 100%)!'); window.location.reload(); } }} className="bg-rose-600 text-white px-3 py-1.5 rounded-xl text-xs font-black">🧹 1. تصفير البيانات</button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
        <label className="bg-amber-400 text-slate-950 p-2.5 rounded-xl font-black text-center cursor-pointer">🌳 2. شجرة الحسابات<input type="file" accept=".csv,.txt" onChange={importCOACSV} className="hidden" /></label>
        <label className="bg-sky-400 text-slate-950 p-2.5 rounded-xl font-black text-center cursor-pointer">🏢 3. الموردون<input type="file" accept=".csv,.txt" onChange={onFile('vendors')} className="hidden" /></label>
        <label className="bg-emerald-400 text-slate-950 p-2.5 rounded-xl font-black text-center cursor-pointer">🧾 4. فواتير العملاء<input type="file" accept=".csv,.txt" onChange={onFile('invoices')} className="hidden" /></label>
        <label className="bg-purple-400 text-slate-950 p-2.5 rounded-xl font-black text-center cursor-pointer">📦 5. فواتير الموردين<input type="file" accept=".csv,.txt" onChange={onFile('bills')} className="hidden" /></label>
      </div>
    </div>
  );
}
