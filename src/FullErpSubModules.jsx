import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Printer, ArrowRightLeft, Lock, CheckCircle2 } from 'lucide-react';

export default function FullErpSubModules({ tab, orgName, companyVat, customers = [], vendors = [], coa = [], setInvoices, setBills, setVendorPayments, setJournals }) {
  const [records, setRecords] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_full_erp_sub_v1')) || {}; } catch { return {}; } });
  const [form, setForm] = useState({ date: new Date().toISOString().slice(0, 10), party: '', desc: '', amount: 0, cycle: 'شهري', ref: '' });
  const [lockDate, setLockDate] = useState(() => localStorage.getItem('nas_erp_lock_date') || '');

  useEffect(() => { localStorage.setItem('nas_full_erp_sub_v1', JSON.stringify(records)); }, [records]);

  const list = records[tab] || [];
  const addRec = (e) => {
    e.preventDefault();
    if (!form.amount && tab !== 'transaction_locking') return;
    const id = `${tab.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}`;
    const item = { id, ...form, amount: Number(form.amount) };
    setRecords((p) => ({ ...p, [tab]: [item, ...(p[tab] || [])] }));
    if (tab === 'vendor_payments') setVendorPayments((p) => [{ id, date: form.date, vendor: form.party || 'مورد', amount: Number(form.amount), ref: form.ref || 'سداد' }, ...p]);
    if (['tax_payments', 'tax_adjustments', 'currency_adjustments'].includes(tab)) {
      setJournals((p) => [{ id, date: form.date, desc: `${form.desc} (${form.party || tab})`, debitAcc: '2201', creditAcc: '1102', amount: Number(form.amount) }, ...p]);
    }
    setForm({ date: new Date().toISOString().slice(0, 10), party: '', desc: '', amount: 0, cycle: 'شهري', ref: '' });
  };

  const TITLES = {
    inventory_adjustments: { title: 'تسويات المخزون والجرد (Inventory Adjustments)', partyLabel: 'الصنف / المستودع' },
    timesheets: { title: 'الجدول الزمني وساعات العمل (Timesheets)', partyLabel: 'المشروع / الموظف' },
    retainer_invoices: { title: 'فواتير المقدم (Retainer Invoices)', partyLabel: 'العميل', hasConvert: true },
    sales_orders: { title: 'طلبات المبيعات (Sales Orders)', partyLabel: 'العميل', hasConvert: true },
    recurring_invoices: { title: 'فواتير متكررة (Recurring Invoices)', partyLabel: 'العميل', hasConvert: true, hasCycle: true },
    delivery_challans: { title: 'نماذج تسليم البضاعة (Delivery Challans)', partyLabel: 'العميل المستلم', hasPrint: true },
    expenses: { title: 'المصروفات التشغيلية (Expenses)', partyLabel: 'جهة الصرف / البائع', toBill: true },
    recurring_expenses: { title: 'المصروفات المتكررة (Recurring Expenses)', partyLabel: 'جهة الصرف', hasCycle: true, toBill: true },
    purchase_orders: { title: 'طلبات الشراء (Purchase Orders)', partyLabel: 'المورد / البائع', toBill: true },
    recurring_bills: { title: 'فواتير الشراء المتكررة (Recurring Bills)', partyLabel: 'المورد', hasCycle: true, toBill: true },
    vendor_payments: { title: 'طريقة السداد والمدفوعات للموردين', partyLabel: 'المورد / البائع' },
    vendor_credits: { title: 'ائتمانات ومرتجعات الموردين (Vendor Credits)', partyLabel: 'المورد' },
    bulk_update: { title: 'التحديث المجمع للحسابات والقيود (Bulk Update)', partyLabel: 'الحساب' },
    tax_payments: { title: 'مدفوعات الضرائب (ZATCA Tax Payments)', partyLabel: 'هيئة الزكاة والضريبة' },
    tax_adjustments: { title: 'تسويات الضرائب (Tax Adjustments)', partyLabel: 'البند الضريبي' },
    currency_adjustments: { title: 'تسويات فروق العملة (Currency Adjustments)', partyLabel: 'العملة (USD/EUR)' },
    budgets: { title: 'الميزانيات التقديرية (Budgets)', partyLabel: 'بند الميزانية / الحساب' },
    transaction_locking: { title: 'تجميد المعاملات المحاسبية (Transaction Locking)', partyLabel: '' }
  };
  const cfg = TITLES[tab];
  if (!cfg) return null;

  if (tab === 'transaction_locking') {
    return (
      <div className="max-w-lg bg-slate-50 p-5 rounded-3xl border space-y-3 text-xs">
        <div className="flex items-center gap-2 font-black text-sm text-slate-900"><Lock className="w-4 h-4 text-rose-600" /> {cfg.title}</div>
        <p className="text-slate-600">منع إضافة أو تعديل أو حذف أي معاملات محاسبية قبل تاريخ الإقفال المالي المعتمد.</p>
        <div className="flex gap-2">
          <input type="date" value={lockDate} onChange={(e) => setLockDate(e.target.value)} className="p-2.5 rounded-xl border bg-white font-bold flex-1" />
          <button type="button" onClick={() => { localStorage.setItem('nas_erp_lock_date', lockDate); alert('✓ تم تفعيل تجميد المعاملات حتى تاريخ: ' + lockDate); }} className="bg-rose-600 text-white px-4 py-2 rounded-xl font-black">تفعيل التجميد</button>
        </div>
        {lockDate && <div className="text-emerald-700 font-black flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> الفترة مجمدة ومقفلة حتى: {lockDate}</div>}
      </div>
    );
  }

  return (
    <div className="space-y-4 text-xs">
      <div className="border-b pb-3"><h3 className="text-base font-black text-slate-900">{cfg.title}</h3></div>
      <form onSubmit={addRec} className="grid grid-cols-1 md:grid-cols-6 gap-2 bg-slate-50 p-3 rounded-2xl border">
        <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="p-2 rounded-lg border bg-white font-bold" />
        <input type="text" list="parties-dl" required placeholder={cfg.partyLabel + ' *'} value={form.party} onChange={(e) => setForm({ ...form, party: e.target.value })} className="p-2 rounded-lg border bg-white font-bold" />
        <datalist id="parties-dl">{[...customers.map((c) => c.name), ...vendors.map((v) => v.name), ...coa.map((a) => a.name)].map((n, i) => <option key={i} value={n} />)}</datalist>
        <input type="text" required placeholder="البيان / التفاصيل *" value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} className="p-2 rounded-lg border bg-white font-bold md:col-span-2" />
        <input type="number" step="0.01" required placeholder="المبلغ (ر.س)" value={form.amount || ''} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} className="p-2 rounded-lg border bg-white font-bold" />
        <button type="submit" className="bg-blue-600 text-white rounded-lg font-black p-2 flex items-center justify-center gap-1"><Plus className="w-3.5 h-3.5" /> حفظ</button>
      </form>
      <table className="w-full text-right border-collapse">
        <thead><tr className="bg-slate-50 border-y text-slate-600"><th className="p-3">المرجع</th><th className="p-3">التاريخ</th><th className="p-3">{cfg.partyLabel}</th><th className="p-3">البيان</th><th className="p-3 text-center">المبلغ</th><th className="p-3 text-center">إجراءات</th></tr></thead>
        <tbody className="divide-y">{list.map((r) => (
          <tr key={r.id} className="hover:bg-blue-50/40">
            <td className="p-3 font-mono font-bold text-blue-700">{r.id}</td><td className="p-3 font-mono">{r.date}</td><td className="p-3 font-bold">{r.party}</td><td className="p-3">{r.desc}</td>
            <td className="p-3 text-center font-black">{Number(r.amount).toLocaleString()} ر.س</td>
            <td className="p-3 text-center flex justify-center gap-2">
              {cfg.hasConvert && <button type="button" title="تحويل إلى فاتورة مبيعات" onClick={() => { setInvoices((p) => [{ id: `INV-${Date.now().toString().slice(-4)}`, date: new Date().toISOString().slice(0, 10), project: r.id, client: r.party, status: 'غير مدفوعة', items: [{ desc: r.desc, qty: 1, price: Number(r.amount) }] }, ...p]); alert('✓ تم التحويل إلى فاتورة ضريبية!'); }} className="text-emerald-700 font-bold flex items-center gap-0.5"><ArrowRightLeft className="w-3.5 h-3.5" /> لفاتورة</button>}
              {cfg.toBill && <button type="button" title="تحويل إلى فاتورة شراء" onClick={() => { setBills((p) => [{ id: `BILL-${Date.now().toString().slice(-4)}`, date: new Date().toISOString().slice(0, 10), project: r.id, supplier: r.party, desc: r.desc, netAmount: Number(r.amount), vatAmount: +(Number(r.amount) * 0.15).toFixed(2) }, ...p]); alert('✓ تم الترحيل لفواتير الشراء!'); }} className="text-amber-700 font-bold flex items-center gap-0.5"><ArrowRightLeft className="w-3.5 h-3.5" /> ترحيل</button>}
              {cfg.hasPrint && <button type="button" onClick={() => { const w = window.open('', '_blank'); w.document.write(`<html dir="rtl"><body style="font-family:Tahoma;padding:15mm"><h2>${orgName} (${companyVat})</h2><h3>نموذج تسليم بضاعة #${r.id}</h3><p><b>المستلم:</b> ${r.party} | <b>التاريخ:</b> ${r.date}</p><p><b>الأصناف المسلمة:</b> ${r.desc}</p><script>window.onload=function(){window.print();}</script></body></html>`); w.document.close(); }} className="text-blue-700"><Printer className="w-4 h-4" /></button>}
              <button type="button" onClick={() => setRecords((p) => ({ ...p, [tab]: p[tab].filter((x) => x.id !== r.id) }))} className="text-rose-500"><Trash2 className="w-4 h-4" /></button>
            </td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}
