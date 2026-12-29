import React, { useState } from 'react';
import { Printer } from 'lucide-react';

export default function ReportsCenter({ orgName, companyVat, costCenterLabel, coa, getAccountStats, invoices, bills, receipts, vendorPayments, creditNotes, projects, payrollTotal, subsPaidTotal, calcInvTotals }) {
  const [repTab, setRepTab] = useState('trial');
  const [stmtType, setStmtType] = useState('client');
  const [stmtEntity, setStmtEntity] = useState('');

  const salesNet = invoices.reduce((s, i) => s + calcInvTotals(i).net, 0);
  const salesVat = invoices.reduce((s, i) => s + calcInvTotals(i).vat, 0);
  const creditsNet = creditNotes.reduce((s, c) => s + Number(c.netAmount || 0), 0);
  const creditsVat = creditNotes.reduce((s, c) => s + Number(c.vatAmount || 0), 0);
  const billsNet = bills.reduce((s, b) => s + Number(b.netAmount || 0), 0);
  const billsVat = bills.reduce((s, b) => s + Number(b.vatAmount || 0), 0);
  const totalReceipts = receipts.reduce((s, r) => s + Number(r.amount || 0), 0);
  const totalVendorPaid = vendorPayments.reduce((s, p) => s + Number(p.amount || 0), 0);
  const netProfit = +((salesNet - creditsNet) - billsNet - Number(payrollTotal) - Number(subsPaidTotal)).toFixed(2);
  const netVat = +((salesVat - creditsVat) - billsVat).toFixed(2);

  const printStatement = () => {
    if (!stmtEntity) return;
    const w = window.open('', '_blank');
    const title = stmtType === 'client' ? `كشف حساب عميل: ${stmtEntity}` : `كشف حساب مورد: ${stmtEntity}`;
    const rows = stmtType === 'client'
      ? [
          ...invoices.filter((i) => i.client === stmtEntity).map((i) => ({ date: i.date, ref: i.id, desc: 'فاتورة مبيعات ضريبية', debit: calcInvTotals(i).total, credit: 0 })),
          ...receipts.filter((r) => r.client === stmtEntity).map((r) => ({ date: r.date, ref: r.id, desc: `سند قبض (${r.method})`, debit: 0, credit: Number(r.amount) })),
          ...creditNotes.filter((c) => c.client === stmtEntity).map((c) => ({ date: c.date, ref: c.id, desc: `إشعار دائن: ${c.reason}`, debit: 0, credit: Number(c.netAmount) + Number(c.vatAmount) }))
        ]
      : [
          ...bills.filter((b) => b.supplier === stmtEntity).map((b) => ({ date: b.date, ref: b.id, desc: `فاتورة مشتريات: ${b.desc}`, debit: 0, credit: Number(b.netAmount) + Number(b.vatAmount) })),
          ...vendorPayments.filter((p) => p.vendor === stmtEntity).map((p) => ({ date: p.date, ref: p.id, desc: `سند صرف (${p.ref || '-'})`, debit: Number(p.amount), credit: 0 }))
        ];
    rows.sort((a, b) => a.date.localeCompare(b.date));
    let bal = 0;
    const trs = rows.map((r) => { bal += (r.debit - r.credit); return `<tr><td>${r.date}</td><td>${r.ref}</td><td>${r.desc}</td><td>${r.debit.toLocaleString()}</td><td>${r.credit.toLocaleString()}</td><td><b>${bal.toLocaleString()}</b></td></tr>`; }).join('');
    w.document.write(`<html dir="rtl"><body style="font-family:Tahoma;padding:15mm"><h2>${orgName} (${companyVat})</h2><h3>${title}</h3><table border="1" style="width:100%;border-collapse:collapse;text-align:center"><tr><th>التاريخ</th><th>المرجع</th><th>البيان</th><th>مدين</th><th>دائن</th><th>الرصيد</th></tr>${trs}</table><script>window.onload=function(){window.print();}</script></body></html>`);
    w.document.close();
  };
  const clientsList = [...new Set([...invoices.map((i) => i.client), ...receipts.map((r) => r.client)])].filter(Boolean);
  const vendorsList = [...new Set([...bills.map((b) => b.supplier), ...vendorPayments.map((p) => p.vendor)])].filter(Boolean);

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap justify-between items-center gap-2 border-b pb-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'trial', name: 'ميزان المراجعة (Trial Balance)' },
            { id: 'pnl', name: 'الأرباح والخسائر' },
            { id: 'bs', name: 'الميزانية العمومية' },
            { id: 'aging', name: 'أعمار الديون' },
            { id: 'stmt', name: 'كشف حساب عميل/مورد' },
            { id: 'vat', name: 'إقرار الضريبة 15%' }
          ].map((t) => (
            <button key={t.id} type="button" onClick={() => setRepTab(t.id)} className={`px-3 py-2 rounded-xl font-black ${repTab === t.id ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}>{t.name}</button>
          ))}
        </div>
        <button type="button" onClick={() => window.print()} className="bg-slate-900 text-white px-3.5 py-2 rounded-xl font-black flex items-center gap-1.5"><Printer className="w-3.5 h-3.5" /> طباعة التقرير</button>
      </div>

      {repTab === 'trial' && (
        <table className="w-full text-right border-collapse">
          <thead><tr className="bg-slate-50 border-y text-slate-600"><th className="p-3">رمز الحساب</th><th className="p-3">اسم الحساب</th><th className="p-3">التصنيف</th><th className="p-3 text-center">مدين</th><th className="p-3 text-center">دائن</th><th className="p-3 text-center">الرصيد الختامي</th></tr></thead>
          <tbody className="divide-y">{coa.map((c) => { const st = getAccountStats(c.code); return (<tr key={c.code}><td className="p-3 font-mono font-bold">{c.code}</td><td className="p-3 font-bold">{c.name}</td><td className="p-3">{c.type}</td><td className="p-3 text-center text-rose-700 font-bold">{st.debit.toLocaleString()}</td><td className="p-3 text-center text-emerald-700 font-bold">{st.credit.toLocaleString()}</td><td className="p-3 text-center font-black text-blue-950">{st.closing.toLocaleString()} ر.س</td></tr>); })}</tbody>
        </table>
      )}

      {repTab === 'aging' && (
        <table className="w-full text-right border-collapse">
          <thead><tr className="bg-slate-50 border-y text-slate-600"><th className="p-3">العميل</th><th className="p-3 text-center">إجمالي الفواتير</th><th className="p-3 text-center">المحصل</th><th className="p-3 text-center">المستحق المتبقي</th></tr></thead>
          <tbody className="divide-y">{clientsList.map((cl) => { const billed = invoices.filter((i) => i.client === cl).reduce((a, b) => a + calcInvTotals(b).total, 0); const paid = receipts.filter((r) => r.client === cl).reduce((a, b) => a + Number(b.amount), 0); return (<tr key={cl}><td className="p-3 font-bold">{cl}</td><td className="p-3 text-center">{billed.toLocaleString()}</td><td className="p-3 text-center text-emerald-700">{paid.toLocaleString()}</td><td className="p-3 text-center font-black text-rose-700">{Math.max(0, billed - paid).toLocaleString()} ر.س</td></tr>); })}</tbody>
        </table>
      )}
      {repTab === 'stmt' && (
        <div className="bg-slate-50 p-4 rounded-2xl border space-y-3 max-w-xl">
          <div className="font-black text-sm">طباعة كشف حساب رسمي معتمد (PDF)</div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            <select value={stmtType} onChange={(e) => { setStmtType(e.target.value); setStmtEntity(''); }} className="p-2.5 rounded-xl border bg-white font-bold"><option value="client">كشف حساب عميل</option><option value="vendor">كشف حساب مورد</option></select>
            <select value={stmtEntity} onChange={(e) => setStmtEntity(e.target.value)} className="p-2.5 rounded-xl border bg-white font-bold"><option value="">-- اختر الاسم --</option>{(stmtType === 'client' ? clientsList : vendorsList).map((n) => <option key={n} value={n}>{n}</option>)}</select>
            <button type="button" onClick={printStatement} className="bg-blue-600 text-white rounded-xl font-black p-2.5">🖨️ طباعة كشف الحساب</button>
          </div>
        </div>
      )}

      {repTab === 'pnl' && (
        <div className="p-4 border rounded-2xl space-y-2 max-w-lg">
          <div className="flex justify-between"><span>صافي الإيرادات (بعد المرتجعات):</span><b>{(salesNet - creditsNet).toLocaleString()} ر.س</b></div>
          <div className="flex justify-between text-rose-700"><span>(-) تكلفة المشتريات:</span><b>-{billsNet.toLocaleString()} ر.س</b></div>
          <div className="flex justify-between text-rose-700"><span>(-) الرواتب ومقاولي الباطن:</span><b>-{(Number(payrollTotal) + Number(subsPaidTotal)).toLocaleString()} ر.س</b></div>
          <div className="flex justify-between font-black text-emerald-800 border-t pt-2 text-sm"><span>صافي الربح:</span><span>{netProfit.toLocaleString()} ر.س</span></div>
        </div>
      )}

      {repTab === 'bs' && (
        <div className="p-4 border rounded-2xl space-y-2 max-w-lg">
          <div className="flex justify-between"><span>النقدية المحصلة:</span><b>{(totalReceipts - totalVendorPaid - Number(payrollTotal) - Number(subsPaidTotal)).toLocaleString()} ر.س</b></div>
          <div className="flex justify-between"><span>ذمم العملاء المتبقية:</span><b>{Math.max(0, salesNet + salesVat - creditsNet - creditsVat - totalReceipts).toLocaleString()} ر.س</b></div>
          <div className="flex justify-between text-rose-700"><span>ذمم الموردين المستحقة:</span><b>{Math.max(0, billsNet + billsVat - totalVendorPaid).toLocaleString()} ر.س</b></div>
          <div className="flex justify-between font-black text-blue-950 border-t pt-2 text-sm"><span>الأرباح المحتجزة:</span><span>{netProfit.toLocaleString()} ر.س</span></div>
        </div>
      )}

      {repTab === 'vat' && (
        <div className="p-4 border rounded-2xl space-y-2 max-w-lg">
          <div className="flex justify-between"><span>ضريبة المخرجات (صافي بعد المرتجعات):</span><b>{(salesVat - creditsVat).toLocaleString()} ر.س</b></div>
          <div className="flex justify-between text-emerald-700"><span>(-) ضريبة المدخلات (المشتريات):</span><b>-{billsVat.toLocaleString()} ر.س</b></div>
          <div className="flex justify-between font-black text-amber-800 border-t pt-2 text-sm"><span>صافي الضريبة المستحقة لهيئة الزكاة:</span><span>{netVat.toLocaleString()} ر.س</span></div>
        </div>
      )}
    </div>
  );
}
