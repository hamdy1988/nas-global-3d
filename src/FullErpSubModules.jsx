import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Printer, ArrowRightLeft, Lock, CheckCircle2 } from 'lucide-react';

export default function FullErpSubModules({ tab, orgName, companyVat, customers = [], vendors = [], coa = [], setInvoices, setBills, setVendorPayments, setJournals }) {
  const [records, setRecords] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_full_erp_sub_v1')) || {}; } catch { return {}; } });
  const [form, setForm] = useState({ date: new Date().toISOString().slice(0, 10), party: '', desc: '', amount: 0, cycle: 'شهري', ref: '' });
  const [lockDate, setLockDate] = useState(() => localStorage.getItem('nas_erp_lock_date') || '');
  const [editExpId, setEditExpId] = useState(null);
  const [expVat, setExpVat] = useState(0);
  const [expAcc, setExpAcc] = useState('مصروفات تشغيلية');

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

  if (tab === 'expenses') {
    const saveExpItem = (e) => {
      e.preventDefault();
      if (!form.desc || !form.amount) return;
      const net = Number(form.amount || 0);
      const vat = Number(expVat || 0);
      const tot = +(net + vat).toFixed(2);
      if (editExpId) {
        setRecords((p) => ({ ...p, expenses: (p.expenses || []).map((x) => x.id === editExpId ? { ...x, date: form.date, party: form.party, desc: form.desc, accountName: expAcc, netAmount: net, vatAmount: vat, amount: tot } : x) }));
        setEditExpId(null);
      } else {
        const id = 'EXP-' + Date.now().toString().slice(-5);
        setRecords((p) => ({ ...p, expenses: [{ id, date: form.date, party: form.party || 'مصروف', desc: form.desc, accountName: expAcc, netAmount: net, vatAmount: vat, amount: tot }, ...(p.expenses || [])] }));
      }
      setForm({ date: new Date().toISOString().slice(0, 10), party: '', desc: '', amount: 0, cycle: 'شهري', ref: '' });
      setExpVat(0);
    };
    const importExpCsv = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const lines = String(ev.target?.result || '').split(/\r?\n/).filter((l) => l.trim());
        if (lines.length < 2) return;
        const parseLine = (ln) => { const r = []; let cur = '', inQ = false; for (let ch of ln) { if (ch === '"') inQ = !inQ; else if (ch === ',' && !inQ) { r.push(cur.trim()); cur = ''; } else cur += ch; } r.push(cur.trim()); return r; };
        const hdr = parseLine(lines[0]).map((h) => h.replace(/^\uFEFF/, '').trim());
        const idxOf = (names) => hdr.findIndex((h) => names.some((n) => h.toLowerCase() === n.toLowerCase()));
        const iDate = idxOf(['Expense Date', 'Date', 'التاريخ']), iDesc = idxOf(['Expense Description', 'Description', 'البيان']), iAcc = idxOf(['Expense Account', 'Account']), iPaid = idxOf(['Paid Through']), iVnd = idxOf(['Vendor']), iProj = idxOf(['Project Name']), iTax = idxOf(['Tax Amount']), iNet = idxOf(['Expense Amount']), iTot = idxOf(['Total']), iRef = idxOf(['Reference#', 'Entry Number']);
        const parsed = [];
        for (let i = 1; i < lines.length; i++) {
          const c = parseLine(lines[i]);
          if (c.length < 5) continue;
          const net = Number(String(c[iNet] || '0').replace(/,/g, '')) || 0;
          const vat = Number(String(c[iTax] || '0').replace(/,/g, '')) || 0;
          const tot = Number(String(c[iTot] || '0').replace(/,/g, '')) || +(net + vat).toFixed(2);
          if (tot <= 0 && net <= 0) continue;
          parsed.push({ id: c[iRef] || ('EXP-' + (1000 + i)), date: String(c[iDate] || '2025-01-01').slice(0, 10), party: c[iVnd] || c[iPaid] || 'مصروف', accountName: c[iAcc] || 'مصروفات تشغيلية', project: c[iProj] || 'عام', desc: c[iDesc] || c[iAcc] || 'مصروف', netAmount: net > 0 ? net : +(tot - vat).toFixed(2), vatAmount: vat, amount: tot });
        }
        setRecords((p) => ({ ...p, expenses: parsed }));
        alert('✓ تم استيراد ' + parsed.length + ' مصروف تشغيلي وضرائبها بنجاح!');
      };
      reader.readAsText(file, 'UTF-8');
      e.target.value = '';
    };
    const exportExpCsv = () => {
      const csv = ['Reference,Date,Party,Account,Project,Description,NetAmount,VatAmount,Total', ...list.map((x) => [x.id, x.date, x.party, x.accountName || '', x.project || '', '"' + String(x.desc || '').replace(/"/g, '""') + '"', x.netAmount || x.amount, x.vatAmount || 0, x.amount].join(','))].join('\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })); a.download = 'Expenses_Export.csv'; a.click();
    };
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <h3 className="text-sm font-black text-slate-900">المصروفات التشغيلية (Expenses) — ({list.length})</h3>
          <div className="flex items-center gap-2 text-xs">
            <label className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl font-black cursor-pointer">📥 استيراد CSV<input type="file" accept=".csv" onChange={importExpCsv} className="hidden" /></label>
            <button type="button" onClick={exportExpCsv} className="bg-slate-800 hover:bg-slate-900 text-white px-3.5 py-2 rounded-xl font-black">📤 تصدير CSV</button>
          </div>
        </div>
        <form onSubmit={saveExpItem} className="grid grid-cols-2 md:grid-cols-7 gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-200 text-xs">
          <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="p-2 rounded-xl border bg-white font-mono" />
          <input type="text" placeholder="جهة الصرف / البائع" value={form.party} onChange={(e) => setForm({ ...form, party: e.target.value })} className="p-2 rounded-xl border bg-white" />
          <input type="text" placeholder="الحساب / البند" value={expAcc} onChange={(e) => setExpAcc(e.target.value)} className="p-2 rounded-xl border bg-white" />
          <input type="text" placeholder="البيان / التفاصيل *" value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} className="p-2 rounded-xl border bg-white" />
          <input type="number" step="0.01" placeholder="المبلغ قبل الضريبة *" value={form.amount || ''} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="p-2 rounded-xl border bg-white font-mono" />
          <input type="number" step="0.01" placeholder="الضريبة 15%" value={expVat || ''} onChange={(e) => setExpVat(e.target.value)} className="p-2 rounded-xl border bg-white font-mono" />
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black">{editExpId ? '✓ حفظ التعديل' : '+ حفظ'}</button>
        </form>
        <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
          <table className="w-full text-right border-collapse text-xs">
            <thead><tr className="bg-slate-50 border-b text-slate-600"><th className="p-2.5">المرجع</th><th className="p-2.5">التاريخ</th><th className="p-2.5">جهة الصرف</th><th className="p-2.5">الحساب</th><th className="p-2.5">البيان</th><th className="p-2.5">الضريبة</th><th className="p-2.5">الإجمالي</th><th className="p-2.5 text-center">إجراءات</th></tr></thead>
            <tbody className="divide-y">
              {[...list].sort((a, b) => String(b.date || '').localeCompare(String(a.date || ''))).slice(0, 150).map((ex) => (
                <tr key={ex.id} className="hover:bg-slate-50">
                  <td className="p-2.5 font-mono font-bold text-blue-700">{ex.id}</td>
                  <td className="p-2.5 font-mono">{ex.date}</td>
                  <td className="p-2.5 font-bold">{ex.party}</td>
                  <td className="p-2.5 text-slate-600">{ex.accountName || '-'}</td>
                  <td className="p-2.5">{ex.desc}</td>
                  <td className="p-2.5 font-mono text-amber-700">{Number(ex.vatAmount || 0).toLocaleString()}</td>
                  <td className="p-2.5 font-mono font-black">{Number(ex.amount || 0).toLocaleString()} SAR</td>
                  <td className="p-2.5 text-center space-x-1 space-x-reverse">
                    <button type="button" onClick={() => { setEditExpId(ex.id); setForm({ ...form, date: ex.date, party: ex.party || '', desc: ex.desc || '', amount: ex.netAmount || ex.amount }); setExpAcc(ex.accountName || ''); setExpVat(ex.vatAmount || 0); }} className="px-2 py-1 rounded bg-amber-100 hover:bg-amber-200 text-amber-900 font-black text-[10px]">✏️ تحرير</button>
                    <button type="button" onClick={() => setRecords((p) => ({ ...p, expenses: (p.expenses || []).filter((x) => x.id !== ex.id) }))} className="px-2 py-1 rounded bg-rose-100 hover:bg-rose-200 text-rose-700 font-black text-[10px]">🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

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
