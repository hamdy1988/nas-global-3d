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
    const [expModalOpen, setExpModalOpen] = useState(false);
    const [expSearch, setExpSearch] = useState('');
    const [expForm, setExpForm] = useState({ id: '', date: new Date().toISOString().slice(0, 10), accountName: '', netAmount: '', paidThrough: 'بنك الإنماء 001', party: '', vatTreatment: 'standard', vatAmount: '0', ref: '', client: '', project: '', desc: '' });

    const openNewExp = () => {
      setEditExpId(null);
      setExpForm({ id: '', date: new Date().toISOString().slice(0, 10), accountName: '', netAmount: '', paidThrough: 'بنك الإنماء 001', party: '', vatTreatment: 'standard', vatAmount: '0', ref: '', client: '', project: '', desc: '' });
      setExpModalOpen(true);
    };

    const openEditExp = (ex) => {
      setEditExpId(ex.id);
      const net = Number(ex.netAmount || (Number(ex.amount || 0) - Number(ex.vatAmount || 0)) || 0);
      const vat = Number(ex.vatAmount || 0);
      setExpForm({
        id: ex.id,
        date: String(ex.date || '').slice(0, 10),
        accountName: ex.accountName || '',
        netAmount: String(net),
        paidThrough: ex.paidThrough || 'بنك الإنماء 001',
        party: ex.party || '',
        vatTreatment: vat > 0 ? 'standard' : 'out_of_scope',
        vatAmount: String(vat),
        ref: ex.ref || ex.id || '',
        client: ex.client || '',
        project: ex.project || '',
        desc: ex.desc || ''
      });
      setExpModalOpen(true);
    };

    const saveExpPro = (e, addAnother = false) => {
      e.preventDefault();
      const net = Number(expForm.netAmount || 0);
      if (!net) return;
      const vat = expForm.vatTreatment === 'standard' ? +(net * 0.15).toFixed(2) : Number(expForm.vatAmount || 0);
      const tot = +(net + vat).toFixed(2);
      const rec = { ...expForm, id: editExpId || ('EXP-' + Date.now().toString().slice(-5)), netAmount: net, vatAmount: vat, amount: tot };
      if (editExpId) {
        setRecords((p) => ({ ...p, expenses: (p.expenses || []).map((x) => x.id === editExpId ? rec : x) }));
      } else {
        setRecords((p) => ({ ...p, expenses: [rec, ...(p.expenses || [])] }));
      }
      if (addAnother) { openNewExp(); } else { setExpModalOpen(false); setEditExpId(null); }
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
        const iDate = idxOf(['Expense Date', 'Date']), iDesc = idxOf(['Expense Description', 'Description']), iAcc = idxOf(['Expense Account', 'Account']), iPaid = idxOf(['Paid Through']), iVnd = idxOf(['Vendor']), iProj = idxOf(['Project Name']), iTax = idxOf(['Tax Amount']), iNet = idxOf(['Expense Amount']), iTot = idxOf(['Total']), iRef = idxOf(['Reference#', 'Entry Number']), iCust = idxOf(['Customer Name']);
        const parsed = [];
        for (let i = 1; i < lines.length; i++) {
          const c = parseLine(lines[i]);
          if (c.length < 5) continue;
          const net = Number(String(c[iNet] || '0').replace(/,/g, '')) || 0;
          const vat = Number(String(c[iTax] || '0').replace(/,/g, '')) || 0;
          const tot = Number(String(c[iTot] || '0').replace(/,/g, '')) || +(net + vat).toFixed(2);
          if (tot <= 0 && net <= 0) continue;
          parsed.push({ id: c[iRef] || ('EXP-' + (1000 + i)), date: String(c[iDate] || '2025-01-01').slice(0, 10), party: c[iVnd] || c[iPaid] || 'مصروف', paidThrough: c[iPaid] || 'بنك الإنماء 001', accountName: c[iAcc] || 'مصروفات تشغيلية', client: c[iCust] || '', project: c[iProj] || 'عام', desc: c[iDesc] || c[iAcc] || 'مصروف', netAmount: net > 0 ? net : +(tot - vat).toFixed(2), vatAmount: vat, amount: tot });
        }
        setRecords((p) => ({ ...p, expenses: parsed }));
        alert('✓ تم استيراد ' + parsed.length + ' مصروف تشغيلي بنجاح!');
      };
      reader.readAsText(file, 'UTF-8');
      e.target.value = '';
    };
    const exportExpCsv = () => {
      const csv = ['Reference,Date,Party,PaidThrough,Account,Project,Description,NetAmount,VatAmount,Total', ...list.map((x) => [x.id, x.date, x.party, x.paidThrough || '', x.accountName || '', x.project || '', '"' + String(x.desc || '').replace(/"/g, '""') + '"', x.netAmount || x.amount, x.vatAmount || 0, x.amount].join(','))].join('\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })); a.download = 'Expenses_Export.csv'; a.click();
    };
    const filteredExp = [...list].filter((x) => !expSearch || JSON.stringify(x).toLowerCase().includes(expSearch.toLowerCase())).sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <h3 className="text-sm font-black text-slate-900">المصروفات التشغيلية (Expenses) — ({list.length})</h3>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <input type="text" placeholder="🔍 بحث في المصروفات..." value={expSearch} onChange={(e) => setExpSearch(e.target.value)} className="p-2 rounded-xl border bg-white w-48" />
            <button type="button" onClick={openNewExp} className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-xl font-black">+ مصروف جديد</button>
            <label className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl font-black cursor-pointer">📥 استيراد CSV<input type="file" accept=".csv" onChange={importExpCsv} className="hidden" /></label>
            <button type="button" onClick={exportExpCsv} className="bg-slate-800 hover:bg-slate-900 text-white px-3.5 py-2 rounded-xl font-black">📤 تصدير CSV</button>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
          <table className="w-full text-right border-collapse text-xs">
            <thead><tr className="bg-slate-50 border-b text-slate-600"><th className="p-2.5">المرجع</th><th className="p-2.5">التاريخ</th><th className="p-2.5">حساب المصروفات</th><th className="p-2.5">البائع / دفع عبر</th><th className="p-2.5">المشروع</th><th className="p-2.5">الضريبة</th><th className="p-2.5">المبلغ</th><th className="p-2.5 text-center">إجراءات</th></tr></thead>
            <tbody className="divide-y">
              {filteredExp.slice(0, 150).map((ex) => (
                <tr key={ex.id} className="hover:bg-blue-50/30">
                  <td className="p-2.5 font-mono font-bold text-blue-700">{ex.id}</td>
                  <td className="p-2.5 font-mono">{ex.date}</td>
                  <td className="p-2.5 font-bold text-slate-900">{ex.accountName || '-'}</td>
                  <td className="p-2.5 text-slate-600">{ex.party}</td>
                  <td className="p-2.5 text-slate-600">{ex.project || '-'}</td>
                  <td className="p-2.5 font-mono text-amber-700">{Number(ex.vatAmount || 0).toLocaleString()}</td>
                  <td className="p-2.5 font-mono font-black">{Number(ex.amount || 0).toLocaleString()} SAR</td>
                  <td className="p-2.5 text-center space-x-1 space-x-reverse">
                    <button type="button" onClick={() => openEditExp(ex)} className="px-2.5 py-1 rounded bg-amber-100 hover:bg-amber-200 text-amber-900 font-black text-[10px]">✏️ تحرير</button>
                    <button type="button" onClick={() => setRecords((p) => ({ ...p, expenses: (p.expenses || []).filter((x) => x.id !== ex.id) }))} className="px-2 py-1 rounded bg-rose-100 hover:bg-rose-200 text-rose-700 font-black text-[10px]">🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {expModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4" onClick={() => setExpModalOpen(false)}>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-center p-4 border-b bg-slate-50">
                <h3 className="text-base font-black text-slate-900">{editExpId ? 'تحرير المصروفات (' + editExpId + ')' : 'تسجيل مصروف تشغيلي جديد'}</h3>
                <button type="button" onClick={() => setExpModalOpen(false)} className="px-3 py-1 rounded-lg bg-slate-200 hover:bg-rose-600 hover:text-white font-black text-xs">✕</button>
              </div>
              <form onSubmit={(e) => saveExpPro(e, false)} className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                <div className="md:col-span-2 space-y-3">
                  <div className="grid grid-cols-3 items-center gap-2"><label className="font-bold text-rose-600">التاريخ*</label><input type="date" required value={expForm.date} onChange={(e) => setExpForm({ ...expForm, date: e.target.value })} className="col-span-2 p-2 rounded-lg border font-mono" /></div>
                  <div className="grid grid-cols-3 items-center gap-2"><label className="font-bold text-rose-600">حساب المصروفات*</label><input list="exp-coa-list" required value={expForm.accountName} onChange={(e) => setExpForm({ ...expForm, accountName: e.target.value })} className="col-span-2 p-2 rounded-lg border font-bold" placeholder="اختر أو اكتب حساب المصروف..." /><datalist id="exp-coa-list">{coa.map((c) => <option key={c.code} value={c.name} />)}</datalist></div>
                  <div className="grid grid-cols-3 items-center gap-2"><label className="font-bold text-rose-600">المبلغ (قبل الضريبة)*</label><div className="col-span-2 flex"><span className="px-3 py-2 bg-slate-100 border border-l-0 rounded-r-lg font-mono font-bold">SAR</span><input type="number" step="0.01" required value={expForm.netAmount} onChange={(e) => setExpForm({ ...expForm, netAmount: e.target.value })} className="w-full p-2 rounded-l-lg border font-mono font-bold" /></div></div>
                  <div className="grid grid-cols-3 items-center gap-2"><label className="font-bold text-rose-600">دفع عبر*</label><input list="paid-list" value={expForm.paidThrough} onChange={(e) => setExpForm({ ...expForm, paidThrough: e.target.value })} className="col-span-2 p-2 rounded-lg border" /><datalist id="paid-list"><option value="بنك الإنماء 001" /><option value="الإنماء 004" /><option value="بنك الراجحي" /><option value="بنك البلاد" /><option value="عهدة علي" /><option value="عهدة كمال" /><option value="تعويضات الموظفين" /></datalist></div>
                  <div className="grid grid-cols-3 items-center gap-2"><label className="font-bold text-slate-700">بائع / مورد</label><input list="vnd-list" value={expForm.party} onChange={(e) => setExpForm({ ...expForm, party: e.target.value })} className="col-span-2 p-2 rounded-lg border" /><datalist id="vnd-list">{vendors.map((v) => <option key={v.id} value={v.name} />)}</datalist></div>
                  <div className="grid grid-cols-3 items-center gap-2"><label className="font-bold text-rose-600">المعالجة الضريبية*</label><select value={expForm.vatTreatment} onChange={(e) => setExpForm({ ...expForm, vatTreatment: e.target.value })} className="col-span-2 p-2 rounded-lg border bg-white font-bold"><option value="standard">خاضع للضريبة الأساسية (15%)</option><option value="out_of_scope">خارج النطاق (Out of Scope - 0%)</option></select></div>
                  <div className="grid grid-cols-3 items-center gap-2"><label className="font-bold text-slate-700">رقم المرجع</label><input type="text" value={expForm.ref} onChange={(e) => setExpForm({ ...expForm, ref: e.target.value })} className="col-span-2 p-2 rounded-lg border font-mono" /></div>
                  <div className="grid grid-cols-3 items-center gap-2"><label className="font-bold text-slate-700">اسم العميل</label><input list="cust-list" value={expForm.client} onChange={(e) => setExpForm({ ...expForm, client: e.target.value })} className="col-span-2 p-2 rounded-lg border" /><datalist id="cust-list">{customers.map((c) => <option key={c.id} value={c.name} />)}</datalist></div>
                  <div className="grid grid-cols-3 items-center gap-2"><label className="font-bold text-slate-700">المشروعات</label><input type="text" value={expForm.project} onChange={(e) => setExpForm({ ...expForm, project: e.target.value })} className="col-span-2 p-2 rounded-lg border" /></div>
                  <div className="grid grid-cols-3 items-start gap-2"><label className="font-bold text-slate-700 pt-2">ملاحظات</label><textarea rows={2} value={expForm.desc} onChange={(e) => setExpForm({ ...expForm, desc: e.target.value })} className="col-span-2 p-2 rounded-lg border" /></div>
                </div>
                <div className="border-2 border-dashed border-slate-300 rounded-2xl p-6 flex flex-col items-center justify-center text-center bg-slate-50 space-y-2">
                  <div className="text-3xl">📎</div>
                  <div className="font-black text-slate-800">إرفاق الإيصال / الفاتورة</div>
                  <div className="text-[11px] text-slate-500">الحد الأقصى لحجم الملف 10 ميجابايت (PDF, JPG, PNG)</div>
                  <label className="mt-2 px-4 py-2 bg-white border border-slate-300 rounded-xl font-bold cursor-pointer hover:bg-slate-100">Upload your Files<input type="file" className="hidden" /></label>
                </div>
                <div className="md:col-span-3 flex items-center gap-2 pt-4 border-t">
                  <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-black">حفظ (Alt+S)</button>
                  <button type="button" onClick={(e) => saveExpPro(e, true)} className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-2.5 rounded-xl font-black">حفظ وبدء ملف جديد (Alt+N)</button>
                  <button type="button" onClick={() => setExpModalOpen(false)} className="bg-white border border-slate-300 text-slate-700 px-4 py-2.5 rounded-xl font-bold">إلغاء</button>
                </div>
              </form>
            </div>
          </div>
        )}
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
        <datalist id="parties-dl">{(cfg.partyLabel.includes('المورد') || cfg.partyLabel.includes('البائع') || cfg.partyLabel.includes('جهة الصرف') ? vendors.map((v) => v.name) : cfg.partyLabel.includes('الحساب') ? coa.map((a) => a.name) : customers.map((c) => c.name)).map((n, i) => <option key={i} value={n} />)}</datalist>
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
