import { formatZohoDate } from './dateFmt';
﻿import React, { useState } from 'react';
import { Printer } from 'lucide-react';

export default function ReportsCenter({ orgName, companyVat, costCenterLabel, coa, getAccountStats, invoices, bills, receipts, vendorPayments, creditNotes, projects, payrollTotal, subsPaidTotal, calcInvTotals }) {
  const [datePreset, setDatePreset] = useState(() => sessionStorage.getItem('nas_pnl_preset') || 'all');
  const [showCustomPop, setShowCustomPop] = useState(false);
  const [drillAccount, setDrillAccount] = useState(null);
  const [draftFromDate, setDraftFromDate] = useState(() => sessionStorage.getItem('nas_pnl_from') || '');
  const [draftToDate, setDraftToDate] = useState(() => sessionStorage.getItem('nas_pnl_to') || '');
  const [draftProject, setDraftProject] = useState(() => sessionStorage.getItem('nas_pnl_proj') || 'All');
  const [pnlFromDate, setPnlFromDate] = useState(() => sessionStorage.getItem('nas_pnl_from') || '');
  const [pnlToDate, setPnlToDate] = useState(() => sessionStorage.getItem('nas_pnl_to') || '');
  const [bsProject, setBsProject] = useState('All');
  const [bsPreset, setBsPreset] = useState('all');
  const [vatPreset, setVatPreset] = useState('all');
  const [pnlProject, setPnlProject] = useState(() => sessionStorage.getItem('nas_pnl_proj') || 'All');
  const [repTab, setRepTab] = useState(() => localStorage.getItem('nas_active_rep_tab') || 'pnl');
  const [stmtType, setStmtType] = useState('client');
  const [showStmtNow, setShowStmtNow] = useState(true);
  const applyStmtPreset = (preset) => {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const fmt = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    const y = now.getFullYear(), m = now.getMonth(), day = now.getDate();
    if (preset === 'all') { setStmtFrom(''); setStmtTo(''); }
    else if (preset === 'today') { const s = fmt(now); setStmtFrom(s); setStmtTo(s); }
    else if (preset === 'yesterday') { const d = new Date(y, m, day - 1); const s = fmt(d); setStmtFrom(s); setStmtTo(s); }
    else if (preset === 'this_week') { const d1 = new Date(y, m, day - now.getDay()); const d2 = new Date(y, m, day + (6 - now.getDay())); setStmtFrom(fmt(d1)); setStmtTo(fmt(d2)); }
    else if (preset === 'last_week') { const d1 = new Date(y, m, day - now.getDay() - 7); const d2 = new Date(y, m, day - now.getDay() - 1); setStmtFrom(fmt(d1)); setStmtTo(fmt(d2)); }
    else if (preset === 'this_month') { setStmtFrom(fmt(new Date(y, m, 1))); setStmtTo(fmt(new Date(y, m + 1, 0))); }
    else if (preset === 'last_month') { setStmtFrom(fmt(new Date(y, m - 1, 1))); setStmtTo(fmt(new Date(y, m, 0))); }
    else if (preset === 'this_quarter') { const q = Math.floor(m / 3) * 3; setStmtFrom(fmt(new Date(y, q, 1))); setStmtTo(fmt(new Date(y, q + 3, 0))); }
    else if (preset === 'last_quarter') { const q = Math.floor(m / 3) * 3 - 3; setStmtFrom(fmt(new Date(y, q, 1))); setStmtTo(fmt(new Date(y, q + 3, 0))); }
    else if (preset === 'this_year') { setStmtFrom(y + '-01-01'); setStmtTo(y + '-12-31'); }
    else if (preset === 'last_year') { setStmtFrom((y - 1) + '-01-01'); setStmtTo((y - 1) + '-12-31'); }
  };
  const [stmtPreset, setStmtPreset] = useState('all');
  const [stmtFrom, setStmtFrom] = useState('');
  const [stmtTo, setStmtTo] = useState('');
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
    rows.sort((a, b) => String(a.date || "").localeCompare(String(b.date || "")));
    let bal = 0;
    const trs = rows.map((r) => { bal += (r.debit - r.credit); return `<tr><td>${r.date}</td><td>${r.ref}</td><td>${r.desc}</td><td>${r.debit.toLocaleString()}</td><td>${r.credit.toLocaleString()}</td><td><b>${bal.toLocaleString()}</b></td></tr>`; }).join('');
    w.document.write(`<html dir="rtl"><body style="font-family:Tahoma;padding:15mm"><h2>${orgName} (${companyVat})</h2><h3>${title}</h3><table border="1" style="width:100%;border-collapse:collapse;text-align:center"><tr><th>التاريخ</th><th>المرجع</th><th>البيان</th><th>مدين</th><th>دائن</th><th>الرصيد</th></tr>${trs}</table><script>window.onload=function(){window.print();}</script></body></html>`);
    w.document.close();
  };
  const clientsList = [...new Set([...invoices.map((i) => String(i.client || '').trim()), ...receipts.map((r) => String(r.client || '').trim())])].filter((n) => n && !/^\d+$/.test(n)).sort((a, b) => a.localeCompare(b, 'ar'));
  const vendorsList = [...new Set([...bills.map((b) => String(b.supplier || '').trim()), ...vendorPayments.map((p) => String(p.vendor || p.party || '').trim())])].filter((n) => n && !/^\d+$/.test(n)).sort((a, b) => a.localeCompare(b, 'ar'));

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
            <button key={t.id} type="button" onClick={() => { setRepTab(t.id); localStorage.setItem('nas_active_rep_tab', t.id); }} className={`px-3 py-2 rounded-xl font-black ${repTab === t.id ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}>{t.name}</button>
          ))}
        </div>
        <button type="button" onClick={() => window.print()} className="bg-slate-900 text-white px-3.5 py-2 rounded-xl font-black flex items-center gap-1.5"><Printer className="w-3.5 h-3.5" /> طباعة التقرير</button>
      </div>

      {repTab === 'trial' && (
        <table className="w-full text-right border-collapse">
          <thead><tr className="bg-slate-50 border-y text-slate-600"><th className="p-3 whitespace-nowrap">رمز الحساب</th><th className="p-3 whitespace-nowrap">اسم الحساب</th><th className="p-3 whitespace-nowrap">التصنيف</th><th className="p-3 whitespace-nowrap text-center">مدين</th><th className="p-3 whitespace-nowrap text-center">دائن</th><th className="p-3 whitespace-nowrap text-center">الرصيد الختامي</th></tr></thead>
          <tbody className="divide-y">{coa.map((c) => { const st = getAccountStats(c.code); return (<tr key={c.code}><td className="p-3 font-mono font-bold">{c.code}</td><td className="p-3 font-bold">{c.name}</td><td className="p-3">{c.type}</td><td className="p-3 text-center text-rose-700 font-bold">{st.debit.toLocaleString()}</td><td className="p-3 text-center text-emerald-700 font-bold">{st.credit.toLocaleString()}</td><td className="p-3 text-center font-black text-blue-950">{st.closing.toLocaleString()} ر.س</td></tr>); })}</tbody>
                    <tfoot>
                      <tr className="bg-slate-900 text-white font-black text-xs">
                        <td colSpan={3} className="p-3 text-right">إجمالي الرصيد المستحق</td>
                        <td className="p-3 font-mono text-left whitespace-nowrap text-emerald-300">{totDeb.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                        <td className="p-3 font-mono text-left whitespace-nowrap text-rose-300">{totCred.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                        <td className="p-3 font-mono text-left whitespace-nowrap text-amber-300 text-sm">SAR {finalDue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                      </tr>
                    </tfoot>
        </table>
      )}

      {repTab === 'aging' && (
        <table className="w-full text-right border-collapse">
          <thead><tr className="bg-slate-50 border-y text-slate-600"><th className="p-3 whitespace-nowrap">العميل</th><th className="p-3 whitespace-nowrap text-center">إجمالي الفواتير</th><th className="p-3 whitespace-nowrap text-center">المحصل</th><th className="p-3 whitespace-nowrap text-center">المستحق المتبقي</th></tr></thead>
          <tbody className="divide-y">{clientsList.map((cl) => { const billed = invoices.filter((i) => i.client === cl).reduce((a, b) => a + calcInvTotals(b).total, 0); const paid = receipts.filter((r) => r.client === cl).reduce((a, b) => a + Number(b.amount), 0); return (<tr key={cl}><td className="p-3 font-bold">{cl}</td><td className="p-3 text-center">{billed.toLocaleString()}</td><td className="p-3 text-center text-emerald-700">{paid.toLocaleString()}</td><td className="p-3 text-center font-black text-rose-700">{Math.max(0, billed - paid).toLocaleString()} ر.س</td></tr>); })}</tbody>
        </table>
      )}
      {repTab === 'stmt' && (
        <div className="bg-slate-50 p-4 rounded-2xl border space-y-3 max-w-xl">
          <div className="font-black text-sm">طباعة كشف حساب رسمي معتمد (PDF)</div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            <select value={stmtType} onChange={(e) => { setStmtType(e.target.value); setStmtEntity(''); }} className="p-2.5 rounded-xl border bg-white font-bold"><option value="client">كشف حساب عميل</option><option value="vendor">كشف حساب مورد</option></select>
            <select value={stmtEntity} onChange={(e) => setStmtEntity(e.target.value)} className="p-2.5 rounded-xl border bg-white font-bold"><option value="">-- اختر الاسم --</option>{(stmtType === 'client' ? clientsList : vendorsList).map((n) => <option key={n} value={n}>{n}</option>)}</select>
            <button type="button" onClick={printStatement} className="bg-blue-600 text-white rounded-xl font-black p-2.5">🖨️ طباعة كشف الحساب</button><button type="button" onClick={() => setShowStmtNow(true)} className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg font-black text-[11px]">▶ تشغيل</button>
            <div className="flex flex-wrap items-center justify-center gap-2 mt-3 pt-3 border-t border-slate-200 text-xs">
              <div className="relative flex items-center border border-slate-300 rounded-xl bg-white px-3 py-1.5 shadow-2xs">
                <span className="ml-1.5 text-slate-600">📅</span>
                <select value={stmtPreset} onChange={(e) => { setStmtPreset(e.target.value); applyStmtPreset(e.target.value); }} className="bg-transparent font-black text-slate-800 outline-none cursor-pointer pr-1">
                  <option value="all">كل الفترات</option>
                  <option value="today">اليوم</option>
                  <option value="this_week">هذا الأسبوع</option>
                  <option value="this_month">هذا الشهر</option>
                  <option value="this_quarter">ربع العام هذا</option>
                  <option value="this_year">هذا العام</option>
                  <option value="yesterday">أمس</option>
                  <option value="last_week">الأسبوع السابق</option>
                  <option value="last_month">الشهر السابق</option>
                  <option value="last_quarter">ربع العام السابق</option>
                  <option value="last_year">العام السابق</option>
                  <option value="custom">مخصص</option>
                </select>
              </div>
              {stmtPreset === 'custom' && (
                <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1 rounded-xl border border-slate-200">
                  <input type="date" onClick={(e) => e.target.showPicker?.()} value={stmtFrom} onChange={(e) => setStmtFrom(e.target.value)} className="px-2 py-1 rounded-lg border border-slate-300 font-mono font-bold bg-white" />
                  <span className="font-bold text-slate-500">إلى</span>
                  <input type="date" onClick={(e) => e.target.showPicker?.()} value={stmtTo} onChange={(e) => setStmtTo(e.target.value)} className="px-2 py-1 rounded-lg border border-slate-300 font-mono font-bold bg-white" />
                </div>
              )}
            </div>
          </div>
          {stmtEntity && (() => {
            const openBal = (() => {
              try {
                const list = JSON.parse(localStorage.getItem(stmtType === 'client' ? 'nas_acc_customers_v1' : 'nas_acc_vendors_v1') || '[]');
                const found = list.find((x) => String(x.name || '').trim() === String(stmtEntity || '').trim());
                return Number(found?.openingBalance || found?.opening_balance || 0);
              } catch { return 0; }
            })();
            const openRow = openBal !== 0 ? [{ date: '2025-01-01', ref: 'OPEN-BAL', desc: 'الرصيد الافتتاحي', debit: stmtType === 'client' && openBal > 0 ? openBal : (stmtType !== 'client' && openBal < 0 ? Math.abs(openBal) : 0), credit: stmtType !== 'client' && openBal > 0 ? openBal : (stmtType === 'client' && openBal < 0 ? Math.abs(openBal) : 0) }] : [];
            const cnRows = stmtType === 'client'
              ? (creditNotes || []).filter((c) => String(c.client || '').trim() === String(stmtEntity || '').trim()).map((c) => ({ date: String(c.date || ''), ref: c.id, desc: 'إشعار دائن عميل', debit: 0, credit: Number(c.netAmount || 0) + Number(c.vatAmount || 0) }))
              : (() => {
                  try {
                    const sub = JSON.parse(localStorage.getItem('nas_full_erp_sub_v1') || '{}');
                    const vcs = (sub.vendor_credits || []).filter((c) => String(c.party || c.vendor || '').trim() === String(stmtEntity || '').trim()).map((c) => ({ date: String(c.date || ''), ref: c.id, desc: 'إشعار ائتمان / مرتجع مورد', debit: Number(c.amount || 0), credit: 0 }));
                    const subs = JSON.parse(localStorage.getItem('nas_subcontractors_v1') || '[]').filter((s) => String(s.name || '').trim() === String(stmtEntity || '').trim()).map((s) => ({ date: String(s.date || '2026-01-01'), ref: 'SUB-' + (s.id || ''), desc: 'مستخلص مقاول باطن: ' + (s.project || ''), debit: Number(s.paid || 0), credit: Number(s.contractAmount || 0) }));
                    return [...vcs, ...subs];
                  } catch { return []; }
                })();
            let bal = 0;
            const rawRows = stmtType === 'client'
              ? [
                  ...openRow,
                  ...(invoices || []).filter((i) => String(i.client || '').trim() === String(stmtEntity || '').trim()).map((i) => ({ date: String(i.date || ''), ref: i.id, desc: 'فاتورة مبيعات ضريبية', debit: calcInvTotals(i).total, credit: 0 })),
                  ...(receipts || []).filter((r) => String(r.client || '').trim() === String(stmtEntity || '').trim()).map((r) => ({ date: String(r.date || ''), ref: r.id, desc: 'سند قبض (' + (r.method || 'تحويل') + ')', debit: 0, credit: Number(r.amount || 0) })),
                  ...cnRows
                ]
              : [
                  ...openRow,
                  ...(bills || []).filter((b) => String(b.supplier || '').trim() === String(stmtEntity || '').trim()).map((b) => ({ date: String(b.date || ''), ref: b.id, desc: 'فاتورة مشتريات: ' + (b.desc || ''), debit: 0, credit: Number(b.netAmount || 0) + Number(b.vatAmount || 0) })),
                  ...(vendorPayments || []).filter((p) => (String(p.vendor || '').trim() === String(stmtEntity || '').trim() || String(p.party || '').trim() === String(stmtEntity || '').trim())).map((p) => ({ date: String(p.date || ''), ref: p.id, desc: 'سند صرف (' + (p.ref || '-') + ')', debit: Number(p.amount || 0), credit: 0 })),
                  ...cnRows
                ];
                return vcs.filter((c) => String(c.party || c.vendor || '').trim() === String(stmtEntity || '').trim()).map((c) => ({ date: String(c.date || ''), ref: c.id, desc: 'إشعار ائتمان / مرتجع مورد', debit: Number(c.amount || 0), credit: 0 }));
              } catch { return []; }
            })();
            let bal = stmtType === 'client' ? openBal : -openBal;
            const rawRows = stmtType === 'client'
              ? [
                  ...(invoices || []).filter((i) => i.client === stmtEntity).map((i) => ({ date: String(i.date || ''), ref: i.id, desc: 'فاتورة مبيعات ضريبية', debit: calcInvTotals(i).total, credit: 0 })),
                  ...(receipts || []).filter((r) => r.client === stmtEntity).map((r) => ({ date: String(r.date || ''), ref: r.id, desc: 'سند قبض (' + (r.method || 'تحويل') + ')', debit: 0, credit: Number(r.amount || 0) }))
                ]
              : [
                  ...(bills || []).filter((b) => b.supplier === stmtEntity).map((b) => ({ date: String(b.date || ''), ref: b.id, desc: 'فاتورة مشتريات: ' + (b.desc || ''), debit: 0, credit: Number(b.netAmount || 0) + Number(b.vatAmount || 0) })),
                  ...(vendorPayments || []).filter((p) => (p.vendor === stmtEntity || p.party === stmtEntity)).map((p) => ({ date: String(p.date || ''), ref: p.id, desc: 'سند صرف (' + (p.ref || '-') + ')', debit: Number(p.amount || 0), credit: 0 })),
                  ...vcRows
                ];
            const filteredRaw = rawRows.filter((r) => (!stmtFrom || r.date >= stmtFrom) && (!stmtTo || r.date <= stmtTo));
            filteredRaw.sort((a, b) => a.date.localeCompare(b.date));
            const chron = filteredRaw.map((r) => { bal += (r.debit - r.credit); return { ...r, balance: bal }; });
            const rows = [...chron].reverse();
            const totDeb = rows.reduce((s, x) => s + Number(x.debit || 0), 0);
            const totCred = rows.reduce((s, x) => s + Number(x.credit || 0), 0);
            const finalDue = Math.abs(rows.reduce((s, x) => s + (Number(x.debit || 0) - Number(x.credit || 0)), 0));
            return (
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs mt-4 w-full">
                <div className="bg-slate-50 px-5 py-3 border-b flex justify-between items-center">
                  <h4 className="font-black text-slate-900 text-sm">كشف حساب تفصيلي: {stmtEntity} ({stmtType === 'customer' ? 'عميل' : 'مورد'})</h4>
                  <span className="font-mono font-black text-blue-900">عدد الحركات: {rows.length}</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-right border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 border-b text-slate-700 font-black">
                        <th className="p-3 whitespace-nowrap">التاريخ</th>
                        <th className="p-3 whitespace-nowrap">رقم المستند</th>
                        <th className="p-3 whitespace-nowrap">البيان / التفاصيل</th>
                        <th className="p-3 whitespace-nowrap text-left">مدين (SAR)</th>
                        <th className="p-3 whitespace-nowrap text-left">دائن (SAR)</th>
                        <th className="p-3 whitespace-nowrap text-left">الرصيد التراكمي</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {rows.map((r, idx) => (
                        <tr key={idx} className="hover:bg-blue-50/40">
                          <td className="p-3 font-mono whitespace-nowrap">{r.date}</td>
                          <td className="p-3 font-mono font-bold text-blue-700 whitespace-nowrap">{r.ref}</td>
                          <td className="p-3 font-bold text-slate-800">{r.desc}</td>
                          <td className="p-3 font-mono text-left whitespace-nowrap font-bold text-emerald-700">{Number(r.debit || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                          <td className="p-3 font-mono text-left whitespace-nowrap font-bold text-rose-700">{Number(r.credit || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                          <td className="p-3 font-mono text-left whitespace-nowrap font-black text-slate-900">{Number(r.balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                        </tr>
                      ))}
                      {rows.length === 0 && (
                        <tr><td colSpan={6} className="p-6 text-center text-slate-400 font-bold">لا توجد حركات مسجلة لهذا الاسم حتى الآن.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="bg-slate-900 text-white px-5 py-3.5 flex flex-wrap justify-between items-center gap-4 text-xs font-black">
                  <span className="text-sm">إجمالي الرصيد المستحق ({stmtEntity})</span>
                  <div className="flex flex-wrap items-center gap-6 font-mono">
                    <span>إجمالي المدين: <strong className="text-emerald-300">{rows.reduce((s, x) => s + Number(x.debit || 0), 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong></span>
                    <span>إجمالي الدائن: <strong className="text-rose-300">{rows.reduce((s, x) => s + Number(x.credit || 0), 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong></span>
                    <span className="text-sm bg-amber-500 text-slate-950 px-3 py-1 rounded-lg">الرصيد المستحق: SAR {Math.abs(rows.reduce((s, x) => s + (Number(x.debit || 0) - Number(x.credit || 0)), 0)).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {repTab === 'pnl' && (() => {
        const readStore = (suffix, fallback = []) => {
          let all = Array.isArray(fallback) && fallback.length ? fallback : [];
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && k.startsWith('nas_') && k.endsWith(suffix)) {
              try { const arr = JSON.parse(localStorage.getItem(k) || '[]'); if (Array.isArray(arr) && arr.length > all.length) all = arr; } catch {}
            }
          }
          return all;
        };
        const allJ = readStore('_journals_v1');
        const allB = Array.isArray(bills) && bills.length ? bills : readStore('_bills_v1');
        const allI = Array.isArray(invoices) && invoices.length ? invoices : readStore('_invoices_v1');

        const resolveProj = (val) => {
          const s = String(val || 'عام').trim();
          const hit = (projects || []).find((p) => String(p.id) === s || String(p.code) === s || String(p.name).trim() === s);
          return hit ? hit.name : (/^21354\d+$/.test(s) ? 'مشروع (' + s.slice(-4) + ')' : s);
        };
        const matchSmartProject = (targetProj, candProj, extraText) => {
          if (targetProj === 'All') return true;
          const cleanWords = (str) => String(str || '').replace(/المكرم|المكرمة|السيد|السيدة|فيلا|مشروع|تعاقد|كمبوند|\/|\\|-/g, ' ').trim().split(/\s+/).filter((w) => w.length > 2);
          const tWords = cleanWords(targetProj);
          const hay = String(candProj || '') + ' ' + String(extraText || '');
          if (hay.includes(targetProj)) return true;
          return tWords.length > 0 && tWords.every((w) => hay.includes(w));
        };

        const revByAcc = {};
        allI.forEach((inv) => {
          const d = String(inv.date || '').trim().slice(0, 10);
          if (pnlFromDate && d < pnlFromDate) return;
          if (pnlToDate && d > pnlToDate) return;
          const pObj = (projects || []).find((p) => String(p.name || '').trim() === pnlProject || String(p.id) === pnlProject);
          const pId = pObj ? String(pObj.id) : '';
          const pClient = pObj ? String(pObj.client || pObj.customer || '').trim() : '';
          const hay = (resolveProj(inv.project) + ' ' + (inv.project || '') + ' ' + (inv.client || '') + ' ' + (inv.items || []).map((x) => x.desc).join(' ')).toLowerCase();
          const words = String(pnlProject + ' ' + pClient).replace(/المكرم|المكرمة|السيد|السيدة|فيلا|مشروع|تعاقد|كمبوند|شركة|مؤسسة|بلاط|\/|\\|-/g, ' ').trim().split(/\s+/).filter((w) => w.length > 2);
          const isMatch = pnlProject === 'All' || (pId && String(inv.project) === pId) || hay.includes(pnlProject.toLowerCase()) || (pClient && hay.includes(pClient.toLowerCase())) || (words.length > 0 && words.some((w) => hay.includes(w.toLowerCase())));
          if (!isMatch) return;
          const net = typeof calcInvTotals === 'function' ? Number(calcInvTotals(inv).net || 0) : Number(inv.netAmount || inv.total || 0);
          if (net > 0) {
            const accLabel = String(inv.accountName || '').trim() || 'المبيعات';
            revByAcc[accLabel] = +((revByAcc[accLabel] || 0) + net).toFixed(2);
          }
        });
        const revRows = Object.entries(revByAcc).map(([name, val], idx) => {
          const hit = coa.find((a) => String(a.name || '').trim() === name);
          return { code: hit ? hit.code : String(1017 + idx), name, val };
        });

        const jList = allJ.filter((j) => {
          const d = String(j.date || '').trim().slice(0, 10);
          if (pnlFromDate && d < pnlFromDate) return false;
          if (pnlToDate && d > pnlToDate) return false;
          if (!matchSmartProject(pnlProject, resolveProj(j.costCenter), j.desc)) return false;
          return true;
        });

        const getExpNet = (acc) => {
          let dr = 0, cr = 0;
          jList.forEach((j) => {
            if (String(j.debitCode) === String(acc.code)) dr += Number(j.amount || 0);
            if (String(j.creditCode) === String(acc.code)) cr += Number(j.amount || 0);
          });
          return +(dr - cr).toFixed(2);
        };

        const cogsRows = coa.filter((a) => /cost of goods|cogs|تكلفة البضاعة|تكاليف/i.test(String(a.type)) || (/expense|مصروف/i.test(String(a.type)) && /حديد|خرسانة|سلك|شبك|طابوق|رمل|اسمنت|لياسة|سيراميك|رخام|جبس|دهان|عازل|حفر|دفان|مصنعيات|مواد|ايجار معدات|مقاول/i.test(String(a.name)))).map((a) => ({ ...a, val: getExpNet(a) })).filter((a) => Math.abs(a.val) > 0.001);
        const cogsCodes = new Set(cogsRows.map((x) => String(x.code)));
        const opExRows = coa.filter((a) => /expense|مصروف/i.test(String(a.type)) && !cogsCodes.has(String(a.code))).map((a) => ({ ...a, val: getExpNet(a) })).filter((a) => Math.abs(a.val) > 0.001);

        const totRev = +revRows.reduce((s, r) => s + r.val, 0).toFixed(2);
        const totCogs = +cogsRows.reduce((s, r) => s + r.val, 0).toFixed(2);
        const grossProfit = +(totRev - totCogs).toFixed(2);
        const totOpEx = +opExRows.reduce((s, r) => s + r.val, 0).toFixed(2);
        const netProfit = +(grossProfit - totOpEx).toFixed(2);
        const projOpts = Array.from(new Set([...allJ.map((j) => resolveProj(j.costCenter)), ...allI.map((i) => resolveProj(i.project))].filter((x) => x && x !== 'عام' && !x.startsWith('مشروع ('))));

        const applyPreset = (v) => {
          setDatePreset(v);
          sessionStorage.setItem('nas_pnl_preset', v);
          if (v === 'custom') { setShowCustomPop(true); return; }
          setShowCustomPop(false);
          const now = new Date();
          const y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
          const fmt = (dt) => dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
          const today = fmt(now);
          let f = '', t = '';
          if (v === 'today') { f = today; t = today; }
          else if (v === 'this_week') { const s = new Date(y, m, d - now.getDay()); const e = new Date(y, m, d - now.getDay() + 6); f = fmt(s); t = fmt(e); }
          else if (v === 'this_month') { f = fmt(new Date(y, m, 1)); t = fmt(new Date(y, m + 1, 0)); }
          else if (v === 'mtd') { f = fmt(new Date(y, m, 1)); t = today; }
          else if (v === 'this_quarter') { const q = Math.floor(m / 3) * 3; f = fmt(new Date(y, q, 1)); t = fmt(new Date(y, q + 3, 0)); }
          else if (v === 'qtd') { const q = Math.floor(m / 3) * 3; f = fmt(new Date(y, q, 1)); t = today; }
          else if (v === 'this_year') { f = y + '-01-01'; t = y + '-12-31'; }
          else if (v === 'ytd') { f = y + '-01-01'; t = today; }
          else if (v === 'prev_day') { const pd = new Date(y, m, d - 1); f = fmt(pd); t = fmt(pd); }
          else if (v === 'prev_week') { const s = new Date(y, m, d - now.getDay() - 7); const e = new Date(y, m, d - now.getDay() - 1); f = fmt(s); t = fmt(e); }
          else if (v === 'prev_month') { f = fmt(new Date(y, m - 1, 1)); t = fmt(new Date(y, m, 0)); }
          else if (v === 'prev_quarter') { const q = Math.floor(m / 3) * 3; f = fmt(new Date(y, q - 3, 1)); t = fmt(new Date(y, q, 0)); }
          else if (v === 'prev_year') { f = (y - 1) + '-01-01'; t = (y - 1) + '-12-31'; }
          else if (v === 'y2025') { f = '2025-01-01'; t = '2025-12-31'; }
          setDraftFromDate(f); setDraftToDate(t);
        };
        return (
          <div className="space-y-4">
            <div className="relative flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-200">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded-xl px-3 py-1.5 shadow-2xs">
                  <span className="text-slate-500 font-bold">نطاق التاريخ :</span>
                  <select value={datePreset} onChange={(e) => applyPreset(e.target.value)} className="font-black text-slate-900 bg-transparent outline-none cursor-pointer">
                    <option value="all">كل الفترات (All Time)</option>
                    <option value="today">Today (اليوم)</option>
                    <option value="this_week">This Week (هذا الأسبوع)</option>
                    <option value="this_month">This Month (هذا الشهر)</option>
                    <option value="mtd">Month To Date (من بداية الشهر حتى اليوم)</option>
                    <option value="this_quarter">This Quarter (هذا الربع)</option>
                    <option value="qtd">Quarter To Date (من بداية الربع حتى اليوم)</option>
                    <option value="this_year">This Year (هذا العام)</option>
                    <option value="ytd">من بداية العام حتى اليوم</option>
                    <option value="prev_day">Previous Day (أمس)</option>
                    <option value="prev_week">Previous Week (الأسبوع السابق)</option>
                    <option value="prev_month">Previous Month (الشهر السابق)</option>
                    <option value="prev_quarter">Previous Quarter (الربع السابق)</option>
                    <option value="prev_year">Previous Year (العام السابق)</option>
                    <option value="y2025">سنة 2025 (2025/01/01 - 2025/12/31)</option>
                    <option value="custom">مخصص (Custom...)</option>
                  </select>
                  {datePreset === 'custom' && (
                    <button type="button" onClick={() => setShowCustomPop(!showCustomPop)} className="mr-1 px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-mono text-[11px] font-bold">
                      {draftFromDate || 'YYYY-MM-DD'} → {draftToDate || 'YYYY-MM-DD'}
                    </button>
                  )}
                </div>

                {showCustomPop && (
                  <div className="absolute top-14 right-3 z-50 bg-white border border-slate-300 rounded-2xl shadow-2xl p-4 w-80 space-y-3">
                    <div className="flex justify-between items-center border-b pb-2"><span className="font-black text-slate-800">نطاق تاريخ مخصص (سنة-شهر-يوم)</span><button type="button" onClick={() => setShowCustomPop(false)} className="text-slate-400 hover:text-slate-700 font-black">✕</button></div>
                    <div className="grid grid-cols-2 gap-2">
                      <div><label className="block text-[10px] text-slate-500 mb-1">من تاريخ</label><input type="date" onClick={(e) => e.target.showPicker && e.target.showPicker()} onClick={(e) => e.target.showPicker && e.target.showPicker()} value={draftFromDate} onChange={(e) => setDraftFromDate(e.target.value)} className="w-full p-1.5 rounded-lg border font-mono text-xs" /></div>
                      <div><label className="block text-[10px] text-slate-500 mb-1">إلى تاريخ</label><input type="date" onClick={(e) => e.target.showPicker && e.target.showPicker()} onClick={(e) => e.target.showPicker && e.target.showPicker()} value={draftToDate} onChange={(e) => setDraftToDate(e.target.value)} className="w-full p-1.5 rounded-lg border font-mono text-xs" /></div>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t">
                      <span className="font-mono text-[10px] text-slate-500">{draftFromDate || '----'} - {draftToDate || '----'}</span>
                      <button type="button" onClick={() => setShowCustomPop(false)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg font-black text-xs">Apply</button>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded-xl px-3 py-1.5">
                  <span className="text-blue-600 font-black">+</span>
                  <select value={draftProject} onChange={(e) => setDraftProject(e.target.value)} className="font-bold text-slate-800 bg-transparent outline-none max-w-[210px]">
                    <option value="All">More Filters: كل المشاريع</option>
                    {projOpts.map((pr, i) => <option key={i} value={pr}>{pr}</option>)}
                  </select>
                </div>

                <button type="button" onClick={() => { setShowCustomPop(false); setPnlFromDate(draftFromDate); setPnlToDate(draftToDate); setPnlProject(draftProject); sessionStorage.setItem('nas_pnl_from', draftFromDate); sessionStorage.setItem('nas_pnl_to', draftToDate); sessionStorage.setItem('nas_pnl_proj', draftProject); }} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-black shadow-xs">▶ تشغيل التقرير</button>
              </div>
              <button type="button" onClick={() => window.print()} className="bg-slate-900 text-white px-4 py-2 rounded-xl font-black">🖨️ تصدير / طباعة</button>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
              <div className="text-center border-b pb-4">
                <div className="flex justify-between items-center border-b-2 border-slate-900 pb-4 mb-2">
                  <div className="flex items-center gap-3">
                    {localStorage.getItem('nas_company_logo') ? <img src={localStorage.getItem('nas_company_logo')} alt="Logo" className="h-14 w-auto object-contain rounded-lg" /> : <div className="h-12 w-12 rounded-xl bg-slate-900 text-white flex items-center justify-center font-black text-lg">{String(orgName || 'N').charAt(0)}</div>}
                    <div className="text-right">
                      <div className="text-base font-black text-slate-900">{orgName}</div>
                      <div className="text-[11px] text-slate-500 font-bold">المملكة العربية السعودية • الخبر</div>
                    </div>
                  </div>
                  <div className="text-left text-[11px] font-mono text-slate-600 space-y-0.5">
                    <div>الرقم الضريبي: <b className="text-slate-900">{companyVat || '300680474700003'}</b></div>
                    <div>تاريخ الطباعة: <b>{new Date().toISOString().slice(0, 10)}</b></div>
                  </div>
                </div>
                <h2 className="text-lg font-black text-slate-900 mt-0.5">قائمة الأرباح والخسائر التفصيلية (Profit & Loss)</h2>
                <div className="text-[11px] text-slate-500 mt-1">أساس الاستحقاق • {pnlFromDate ? pnlFromDate.replace(/-/g, '/') : 'البداية'} إلى {pnlToDate ? pnlToDate.replace(/-/g, '/') : 'حتى تاريخه'} {pnlProject !== 'All' ? `• المشروع: ${pnlProject}` : ''} • العملة: SAR</div>
              </div>

              <table className="w-full text-right border-collapse text-xs">
                <thead><tr className="border-b-2 border-slate-300 text-slate-500"><th className="py-2">الحساب</th><th className="py-2 text-center w-28">رمز الحساب</th><th className="py-2 text-left w-44">TOTAL (SAR)</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  <tr className="bg-slate-50/80"><td colSpan={3} className="py-2 px-2 font-black text-slate-900">إيرادات التشغيل</td></tr>
                  {revRows.map((r) => (<tr key={r.code} className="hover:bg-blue-50/30"><td className="py-2 pr-6"><button type="button" onClick={() => setDrillAccount({ code: r.code, name: r.name, kind: 'rev' })} className="text-blue-700 hover:underline font-bold cursor-pointer">{r.name}</button></td><td className="py-2 text-center font-mono text-slate-500">{r.code}</td><td className="py-2 text-left font-mono font-bold text-blue-700">{r.val.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td></tr>))}
                  <tr className="bg-emerald-50/60 font-black border-t border-slate-300"><td className="py-2.5 px-2 text-emerald-950">إجمالي إيرادات التشغيل</td><td></td><td className="py-2.5 text-left font-mono text-emerald-900">{totRev.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td></tr>

                  <tr className="bg-slate-50/80"><td colSpan={3} className="py-2 px-2 font-black text-slate-900">تكلفة البضاعة المباعة وتكاليف المشاريع المباشرة</td></tr>
                  {cogsRows.map((r) => (<tr key={r.code} className="hover:bg-blue-50/30"><td className="py-2 pr-6"><button type="button" onClick={() => setDrillAccount({ code: r.code, name: r.name, kind: 'exp' })} className="text-blue-700 hover:underline font-bold cursor-pointer">{r.name}</button></td><td className="py-2 text-center font-mono text-slate-500">{r.code}</td><td className="py-2 text-left font-mono font-bold">{r.val.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td></tr>))}
                  <tr className="bg-amber-50/60 font-black border-t border-slate-300"><td className="py-2.5 px-2 text-amber-950">إجمالي تكلفة البضاعة المباعة والتكاليف المباشرة</td><td></td><td className="py-2.5 text-left font-mono text-amber-900">{totCogs.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td></tr>

                  <tr className="bg-slate-100 font-black text-sm border-y-2 border-slate-300"><td className="py-3 px-2">إجمالي الربح (Gross Profit)</td><td></td><td className="py-3 text-left font-mono">{grossProfit.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td></tr>

                  <tr className="bg-slate-50/80"><td colSpan={3} className="py-2 px-2 font-black text-slate-900">مصروفات التشغيل</td></tr>
                  {opExRows.map((r) => (<tr key={r.code} className="hover:bg-blue-50/30"><td className="py-2 pr-6"><button type="button" onClick={() => setDrillAccount({ code: r.code, name: r.name, kind: 'exp' })} className="text-blue-700 hover:underline font-bold cursor-pointer">{r.name}</button></td><td className="py-2 text-center font-mono text-slate-500">{r.code}</td><td className="py-2 text-left font-mono font-bold">{r.val.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td></tr>))}
                  <tr className="bg-rose-50/60 font-black border-t border-slate-300"><td className="py-2.5 px-2 text-rose-950">إجمالي مصروفات التشغيل</td><td></td><td className="py-2.5 text-left font-mono text-rose-900">{totOpEx.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td></tr>

                  <tr className={`font-black text-base border-t-2 border-slate-900 ${netProfit >= 0 ? 'bg-emerald-100/70 text-emerald-950' : 'bg-rose-100/70 text-rose-950'}`}><td className="py-3.5 px-2">صافي الربح / الخسارة (Net Profit / Loss)</td><td></td><td className="py-3.5 text-left font-mono">{netProfit.toLocaleString('en-US', { minimumFractionDigits: 2 })} SAR</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}
      
      {drillAccount && (() => {
        const readStore = (suffix, fallback = []) => {
          let all = Array.isArray(fallback) && fallback.length ? fallback : [];
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && k.startsWith('nas_') && k.endsWith(suffix)) {
              try { const arr = JSON.parse(localStorage.getItem(k) || '[]'); if (Array.isArray(arr) && arr.length > all.length) all = arr; } catch {}
            }
          }
          return all;
        };
        const allI = Array.isArray(invoices) && invoices.length ? invoices : readStore('_invoices_v1');
        const allB = readStore('_bills_v1');
        const resolveProj = (val) => {
          const s = String(val || 'عام').trim();
          const hit = (projects || []).find((p) => String(p.id) === s || String(p.code) === s || String(p.name).trim() === s);
          return hit ? hit.name : s;
        };
        const txs = drillAccount.kind === 'rev'
          ? allI.filter((inv) => {
              const d = String(inv.date || '').trim().slice(0, 10);
              if (pnlFromDate && d < pnlFromDate) return false;
              if (pnlToDate && d > pnlToDate) return false;
              if (pnlProject !== 'All') {
                const hay = (resolveProj(inv.project) + ' ' + (inv.project || '') + ' ' + (inv.client || '')).toLowerCase();
                if (!hay.includes(pnlProject.toLowerCase())) return false;
              }
              return (String(inv.accountName || '').trim() || 'المبيعات') === drillAccount.name;
            }).map((inv) => ({
              id: inv.id, date: inv.date, party: inv.client, project: resolveProj(inv.project),
              desc: Array.isArray(inv.items) && inv.items.length ? inv.items.map((x) => x.desc).join(' - ') : 'فاتورة مبيعات',
              amount: typeof calcInvTotals === 'function' ? Number(calcInvTotals(inv).net || 0) : Number(inv.netAmount || 0)
            }))
          : allB.filter((bl) => {
              const d = String(bl.date || '').trim().slice(0, 10);
              if (pnlFromDate && d < pnlFromDate) return false;
              if (pnlToDate && d > pnlToDate) return false;
              if (pnlProject !== 'All') {
                const hay = (resolveProj(bl.project) + ' ' + (bl.project || '') + ' ' + (bl.desc || '')).toLowerCase();
                if (!hay.includes(pnlProject.toLowerCase())) return false;
              }
              return String(bl.accountCode || '') === String(drillAccount.code) || String(bl.accountName || '').trim() === drillAccount.name;
            }).map((bl) => ({
              id: bl.id, date: bl.date, party: bl.supplier, project: resolveProj(bl.project),
              desc: bl.desc || drillAccount.name, amount: Number(bl.netAmount || 0)
            }));

        const sumTx = txs.reduce((s, x) => s + Number(x.amount || 0), 0);
        return (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4" onClick={() => setDrillAccount(null)}>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[82vh] flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-center p-4 bg-slate-900 text-white">
                <div>
                  <h3 className="font-black text-sm">دفتر معاملات الحساب: {drillAccount.name} ({drillAccount.code})</h3>
                  <p className="text-[11px] text-slate-300">{pnlFromDate || 'البداية'} إلى {pnlToDate || 'حتى تاريخه'} {pnlProject !== 'All' ? `• المشروع: ${pnlProject}` : ''} • العدد: {txs.length} معاملة</p>
                </div>
                <button type="button" onClick={() => setDrillAccount(null)} className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-rose-600 text-xs font-black">✕ إغلاق</button>
              </div>
              <div className="overflow-y-auto p-4">
                <table className="w-full text-right border-collapse text-xs">
                  <thead><tr className="bg-slate-50 border-b text-slate-600"><th className="p-2.5">التاريخ</th><th className="p-2.5">المرجع</th><th className="p-2.5">{drillAccount.kind === 'rev' ? 'العميل' : 'المورد'}</th><th className="p-2.5">المشروع</th><th className="p-2.5">البيان / التفاصيل</th><th className="p-2.5 text-left">المبلغ الصافي (SAR)</th></tr></thead>
                  <tbody className="divide-y">
                    {txs.length ? txs.map((t, idx) => (
                      <tr key={idx} className="hover:bg-blue-50/40">
                        <td className="p-2.5 font-mono">{formatZohoDate(t.date)}</td>
                        <td className="p-2.5 font-mono font-bold text-blue-700">{t.id}</td>
                        <td className="p-2.5 font-bold">{t.party}</td>
                        <td className="p-2.5 text-slate-600">{t.project}</td>
                        <td className="p-2.5">{t.desc}</td>
                        <td className="p-2.5 text-left font-mono font-black">{Number(t.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                      </tr>
                    )) : <tr><td colSpan={6} className="p-6 text-center text-slate-400 font-bold">لا توجد فواتير تفصيلية مسجلة لهذا الحساب في النطاق المختار</td></tr>}
                  </tbody>
                  {txs.length > 0 && <tfoot><tr className="bg-slate-100 font-black border-t-2 border-slate-300"><td colSpan={5} className="p-3">الإجمالي التفصيلي للحساب</td><td className="p-3 text-left font-mono text-sm">{sumTx.toLocaleString('en-US', { minimumFractionDigits: 2 })} SAR</td></tr></tfoot>}
                </table>
              </div>
            </div>
          </div>
        );
      })()}

      {repTab === 'bs' && (() => {
        const readStore = (suffix) => {
          let all = [];
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && k.startsWith('nas_') && k.endsWith(suffix)) {
              try { const arr = JSON.parse(localStorage.getItem(k) || '[]'); if (Array.isArray(arr) && arr.length > all.length) all = arr; } catch {}
            }
          }
          return all;
        };
        const allJ = readStore('_journals_v1');
        const bsAsOf = pnlToDate || '';
        const bsProjList = Array.from(new Set(allJ.map((j) => String(j.costCenter || '').trim()).filter((x) => x && x !== 'عام' && !/^21354\d+$/.test(x))));
        const jFiltered = allJ.filter((j) => { if (bsAsOf && String(j.date || '').slice(0, 10) > bsAsOf) return false; if (bsProject !== 'All') { const cc = String(j.costCenter || '').trim(); const ds = String(j.desc || ''); if (!cc.includes(bsProject) && !bsProject.includes(cc) && !ds.includes(bsProject)) return false; } return true; });

        const getBal = (acc) => {
          let dr = 0, cr = 0;
          jFiltered.forEach((j) => {
            if (String(j.debitCode) === String(acc.code)) dr += Number(j.amount || 0);
            if (String(j.creditCode) === String(acc.code)) cr += Number(j.amount || 0);
          });
          const op = bsProject === 'All' ? Number(acc.balance || 0) : 0;
          const isAssetOrExp = /asset|أصل|نقد|بنك|مصرف|عهدة|مدين|سلف|مخزون|ثابت/i.test(String(acc.type + ' ' + acc.name));
          return +(isAssetOrExp ? (op + dr - cr) : (op + cr - dr)).toFixed(2);
        };

        const activeCoa = coa.map((a) => ({ ...a, val: getBal(a) }));
        const cashRows = activeCoa.filter((a) => /cash|نقد|عهدة|المبالغ|صندوق/i.test(String(a.type + ' ' + a.name)) && !/bank|بنك|مصرف/i.test(String(a.type + ' ' + a.name)) && Math.abs(a.val) > 0.001);
        const bankRows = activeCoa.filter((a) => /bank|بنك|مصرف|الإنماء|الراجحي|البلاد|الجزيرة/i.test(String(a.type + ' ' + a.name)) && Math.abs(a.val) > 0.001);
        const arRows = activeCoa.filter((a) => /accounts receivable|الحسابات المدينة/i.test(String(a.type + ' ' + a.name)) && !/أرصدة مدينة/i.test(String(a.name)));
        const custRecRows = activeCoa.filter((a) => /رصيد مدين|أرصدة مدينة/i.test(String(a.name)) && Math.abs(a.val) > 0.001);
        const empAdvRows = activeCoa.filter((a) => /سلف|عهد الموظفين/i.test(String(a.name)) && Math.abs(a.val) > 0.001);
        const otherCurrAssets = activeCoa.filter((a) => /other current asset|أصول متداولة أخرى|ضريبة مدفوعة|مخزون/i.test(String(a.type + ' ' + a.name)) && !/رصيد مدين|سلف|عهدة/i.test(String(a.name)) && Math.abs(a.val) > 0.001);
        const fixedAssets = activeCoa.filter((a) => /fixed asset|أصول ثابتة|معدات|سيارات|أثاث|مباني/i.test(String(a.type + ' ' + a.name)) && Math.abs(a.val) > 0.001);

        const currLiabRows = activeCoa.filter((a) => /payable|liability|التزامات|دائنة|ضريبة|مستحقة/i.test(String(a.type + ' ' + a.name)) && !/long term|طويلة/i.test(String(a.type + ' ' + a.name)) && Math.abs(a.val) > 0.001);
        const longLiabRows = activeCoa.filter((a) => /long term|طويلة الأمد|قروض طويلة/i.test(String(a.type + ' ' + a.name)) && Math.abs(a.val) > 0.001);
        const equityRows = activeCoa.filter((a) => /equity|حقوق الملكية|رأس المال|جاري المالك/i.test(String(a.type + ' ' + a.name)) && Math.abs(a.val) > 0.001);

        const sum = (arr) => +arr.reduce((s, r) => s + r.val, 0).toFixed(2);
        const totCash = sum(cashRows), totBank = sum(bankRows), totCashEquiv = +(totCash + totBank).toFixed(2);
        const totAR = sum(arRows), totCustRec = sum(custRecRows), totEmpAdv = sum(empAdvRows);
        const totOtherCA = +(totCustRec + totEmpAdv + sum(otherCurrAssets)).toFixed(2);
        const totCurrAssets = +(totCashEquiv + totAR + totOtherCA).toFixed(2);
        const totFixedAssets = sum(fixedAssets);
        const totAssets = +(totCurrAssets + totFixedAssets).toFixed(2);

        const totCurrLiab = sum(currLiabRows), totLongLiab = sum(longLiabRows), totLiab = +(totCurrLiab + totLongLiab).toFixed(2);
        const totEquityBase = sum(equityRows);
        const retainedEarnings = +(totAssets - totLiab - totEquityBase).toFixed(2);
        const totEquity = +(totEquityBase + retainedEarnings).toFixed(2);
        const totLiabAndEq = +(totLiab + totEquity).toFixed(2);
        const fmtN = (n) => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2 });
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-200 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-black text-slate-600">عوامل التصفية :</span>
                <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded-xl px-3 py-1.5">
                  <span className="text-slate-500 font-bold">اعتبارا من :</span>
                  <select value={bsPreset} onChange={(e) => {
                    const v = e.target.value;
                    setBsPreset(v);
                    const now = new Date();
                    const y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
                    const fmt = (dt) => dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
                    if (v === 'all') setDraftToDate('');
                    else if (v === 'today') setDraftToDate(fmt(now));
                    else if (v === 'this_week') setDraftToDate(fmt(new Date(y, m, d - now.getDay() + 6)));
                    else if (v === 'this_month') setDraftToDate(fmt(new Date(y, m + 1, 0)));
                    else if (v === 'this_quarter') { const q = Math.floor(m / 3) * 3; setDraftToDate(fmt(new Date(y, q + 3, 0))); }
                    else if (v === 'this_year') setDraftToDate(y + '-12-31');
                    else if (v === 'yesterday') setDraftToDate(fmt(new Date(y, m, d - 1)));
                    else if (v === 'prev_week') setDraftToDate(fmt(new Date(y, m, d - now.getDay() - 1)));
                    else if (v === 'prev_month') setDraftToDate(fmt(new Date(y, m, 0)));
                    else if (v === 'prev_quarter') { const q = Math.floor(m / 3) * 3; setDraftToDate(fmt(new Date(y, q, 0))); }
                    else if (v === 'prev_year') setDraftToDate((y - 1) + '-12-31');
                  }} className="font-black text-slate-900 bg-transparent outline-none">
                    <option value="all">حتى تاريخه (الكل)</option>
                    <option value="today">اليوم</option>
                    <option value="this_week">هذا الأسبوع</option>
                    <option value="this_month">هذا الشهر</option>
                    <option value="this_quarter">ربع العام هذا</option>
                    <option value="this_year">هذا العام</option>
                    <option value="yesterday">أمس</option>
                    <option value="prev_week">الأسبوع السابق</option>
                    <option value="prev_month">الشهر السابق</option>
                    <option value="prev_quarter">ربع العام السابق</option>
                    <option value="prev_year">العام السابق</option>
                    <option value="custom">مخصص</option>
                  </select>
                  {bsPreset === 'custom' && <input type="date" onClick={(e) => e.target.showPicker && e.target.showPicker()} onClick={(e) => e.target.showPicker && e.target.showPicker()} value={draftToDate} onChange={(e) => setDraftToDate(e.target.value)} className="mr-1 p-1 rounded border font-mono text-[11px]" />}
                </div>
                <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded-xl px-3 py-1.5">
                  <span className="text-blue-600 font-black">+</span>
                  <select value={draftProject} onChange={(e) => setDraftProject(e.target.value)} className="font-bold text-slate-800 bg-transparent outline-none max-w-[200px]">
                    <option value="All">More Filters: كل المشاريع</option>
                    {bsProjList.map((pr, i) => <option key={i} value={pr}>{pr}</option>)}
                  </select>
                </div>
                <button type="button" onClick={() => { setPnlToDate(draftToDate); setBsProject(draftProject); }} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-xl font-black">▶ تشغيل التقرير</button>
              </div>
              <button type="button" onClick={() => window.print()} className="bg-slate-900 text-white px-4 py-1.5 rounded-xl font-black">🖨️ تصدير / طباعة</button>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
              <div className="text-center border-b pb-4">
                <div className="flex justify-between items-center border-b-2 border-slate-900 pb-4 mb-2">
                  <div className="flex items-center gap-3">
                    {localStorage.getItem('nas_company_logo') ? <img src={localStorage.getItem('nas_company_logo')} alt="Logo" className="h-14 w-auto object-contain rounded-lg" /> : <div className="h-12 w-12 rounded-xl bg-slate-900 text-white flex items-center justify-center font-black text-lg">{String(orgName || 'N').charAt(0)}</div>}
                    <div className="text-right">
                      <div className="text-base font-black text-slate-900">{orgName}</div>
                      <div className="text-[11px] text-slate-500 font-bold">المملكة العربية السعودية • الخبر</div>
                    </div>
                  </div>
                  <div className="text-left text-[11px] font-mono text-slate-600 space-y-0.5">
                    <div>الرقم الضريبي: <b className="text-slate-900">{companyVat || '300680474700003'}</b></div>
                    <div>تاريخ الطباعة: <b>{new Date().toISOString().slice(0, 10)}</b></div>
                  </div>
                </div>
                <h2 className="text-lg font-black text-slate-900 mt-0.5">الميزانية العمومية التفصيلية (Balance Sheet)</h2>
                <div className="text-[11px] text-slate-500 mt-1">أساس الاستحقاق • اعتبارا من {pnlToDate ? pnlToDate.replace(/-/g, '/') : 'حتى تاريخه'} • العملة: SAR</div>
              </div>
              <table className="w-full text-right border-collapse text-xs">
                <thead><tr className="border-b-2 border-slate-300 text-slate-500"><th className="py-2">الحساب</th><th className="py-2 text-center w-28">رمز الحساب</th><th className="py-2 text-left w-44">TOTAL (SAR)</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  <tr className="bg-slate-900 text-white"><td colSpan={3} className="py-2 px-3 font-black">الأصول (Assets)</td></tr>
                  <tr className="bg-slate-100"><td colSpan={3} className="py-1.5 px-3 font-black text-slate-800">النقد وما في حكمه (Cash and Cash Equivalents)</td></tr>
                  {cashRows.map((r) => (<tr key={r.code}><td className="py-1.5 pr-6 text-blue-700 font-bold">{r.name}</td><td className="py-1.5 text-center font-mono text-slate-500">{r.code}</td><td className="py-1.5 text-left font-mono font-bold">{fmtN(r.val)}</td></tr>))}
                  <tr className="bg-slate-50 font-black"><td className="py-2 pr-4">إجمالي النقد والعهد</td><td></td><td className="py-2 text-left font-mono">{fmtN(totCash)}</td></tr>
                  {bankRows.map((r) => (<tr key={r.code}><td className="py-1.5 pr-6 text-blue-700 font-bold">{r.name}</td><td className="py-1.5 text-center font-mono text-slate-500">{r.code}</td><td className="py-1.5 text-left font-mono font-bold">{fmtN(r.val)}</td></tr>))}
                  <tr className="bg-slate-50 font-black"><td className="py-2 pr-4">إجمالي المصارف</td><td></td><td className="py-2 text-left font-mono">{fmtN(totBank)}</td></tr>
                  <tr className="bg-blue-50/70 font-black border-t border-slate-300"><td className="py-2 px-3 text-blue-950">إجمالي Cash and Cash Equivalents</td><td></td><td className="py-2 text-left font-mono text-blue-900">{fmtN(totCashEquiv)}</td></tr>
                  <tr className="bg-slate-100"><td colSpan={3} className="py-1.5 px-3 font-black text-slate-800">الحسابات المدينة والأصول المتداولة الأخرى</td></tr>
                  {arRows.map((r) => (<tr key={r.code}><td className="py-1.5 pr-6 text-blue-700 font-bold">{r.name}</td><td className="py-1.5 text-center font-mono text-slate-500">{r.code}</td><td className="py-1.5 text-left font-mono font-bold">{fmtN(r.val)}</td></tr>))}
                  {custRecRows.map((r) => (<tr key={r.code}><td className="py-1.5 pr-6 text-blue-700 font-bold">{r.name}</td><td className="py-1.5 text-center font-mono text-slate-500">{r.code}</td><td className="py-1.5 text-left font-mono font-bold">{fmtN(r.val)}</td></tr>))}
                  {custRecRows.length > 0 && <tr className="bg-slate-50 font-black"><td className="py-2 pr-4">إجمالي أرصدة مدينة على العملاء</td><td></td><td className="py-2 text-left font-mono">{fmtN(totCustRec)}</td></tr>}
                  {empAdvRows.map((r) => (<tr key={r.code}><td className="py-1.5 pr-6 text-blue-700 font-bold">{r.name}</td><td className="py-1.5 text-center font-mono text-slate-500">{r.code}</td><td className="py-1.5 text-left font-mono font-bold">{fmtN(r.val)}</td></tr>))}
                  {empAdvRows.length > 0 && <tr className="bg-slate-50 font-black"><td className="py-2 pr-4">إجمالي سلفة الموظفين</td><td></td><td className="py-2 text-left font-mono">{fmtN(totEmpAdv)}</td></tr>}
                  {otherCurrAssets.map((r) => (<tr key={r.code}><td className="py-1.5 pr-6 text-blue-700 font-bold">{r.name}</td><td className="py-1.5 text-center font-mono text-slate-500">{r.code}</td><td className="py-1.5 text-left font-mono font-bold">{fmtN(r.val)}</td></tr>))}
                  <tr className="bg-emerald-50/70 font-black border-t border-slate-300"><td className="py-2.5 px-3 text-emerald-950">إجمالي الأصول الحالية</td><td></td><td className="py-2.5 text-left font-mono text-emerald-900">{fmtN(totCurrAssets)}</td></tr>
                  {fixedAssets.map((r) => (<tr key={r.code}><td className="py-1.5 pr-6 text-blue-700 font-bold">{r.name}</td><td className="py-1.5 text-center font-mono text-slate-500">{r.code}</td><td className="py-1.5 text-left font-mono font-bold">{fmtN(r.val)}</td></tr>))}
                  <tr className="bg-emerald-100/80 font-black text-sm border-y-2 border-slate-900"><td className="py-3 px-3">إجمالي الأصول (Total Assets)</td><td></td><td className="py-3 text-left font-mono">{fmtN(totAssets)} SAR</td></tr>
                  <tr className="bg-slate-900 text-white"><td colSpan={3} className="py-2 px-3 font-black">الالتزامات وحقوق الملكية (Liabilities & Equity)</td></tr>
                  {currLiabRows.map((r) => (<tr key={r.code}><td className="py-1.5 pr-6 text-blue-700 font-bold">{r.name}</td><td className="py-1.5 text-center font-mono text-slate-500">{r.code}</td><td className="py-1.5 text-left font-mono font-bold">{fmtN(r.val)}</td></tr>))}
                  <tr className="bg-rose-50/60 font-black border-t border-slate-300"><td className="py-2.5 px-3 text-rose-950">إجمالي الالتزامات الحالية</td><td></td><td className="py-2.5 text-left font-mono text-rose-900">{fmtN(totCurrLiab)}</td></tr>
                  {longLiabRows.map((r) => (<tr key={r.code}><td className="py-1.5 pr-6 text-blue-700 font-bold">{r.name}</td><td className="py-1.5 text-center font-mono text-slate-500">{r.code}</td><td className="py-1.5 text-left font-mono font-bold">{fmtN(r.val)}</td></tr>))}
                  <tr className="bg-slate-100 font-black"><td className="py-2 px-3">إجمالي الالتزامات</td><td></td><td className="py-2 text-left font-mono">{fmtN(totLiab)}</td></tr>
                  <tr className="bg-slate-100"><td colSpan={3} className="py-1.5 px-3 font-black text-slate-800">حقوق الملكية والأسهم (Equity)</td></tr>
                  {equityRows.map((r) => (<tr key={r.code}><td className="py-1.5 pr-6 text-blue-700 font-bold">{r.name}</td><td className="py-1.5 text-center font-mono text-slate-500">{r.code}</td><td className="py-1.5 text-left font-mono font-bold">{fmtN(r.val)}</td></tr>))}
                  <tr><td className="py-1.5 pr-6 text-slate-800 font-bold">الأرباح المحتجزة وصافي دخل الفترة (Retained Earnings)</td><td className="py-1.5 text-center font-mono text-slate-400">3900</td><td className="py-1.5 text-left font-mono font-bold">{fmtN(retainedEarnings)}</td></tr>
                  <tr className="bg-slate-50 font-black"><td className="py-2 px-3">إجمالي حقوق الملكية</td><td></td><td className="py-2 text-left font-mono">{fmtN(totEquity)}</td></tr>
                  <tr className="bg-blue-100/80 font-black text-sm border-y-2 border-slate-900"><td className="py-3 px-3">إجمالي الخصوم والأسهم (Total Liabilities & Equity)</td><td></td><td className="py-3 text-left font-mono">{fmtN(totLiabAndEq)} SAR</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}
      {repTab === 'vat' && (() => {
        const readStore = (suffix, fallback = []) => {
          let all = Array.isArray(fallback) && fallback.length ? fallback : [];
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && k.startsWith('nas_') && k.endsWith(suffix)) {
              try { const arr = JSON.parse(localStorage.getItem(k) || '[]'); if (Array.isArray(arr) && arr.length > all.length) all = arr; } catch {}
            }
          }
          return all;
        };
        const normIso = (raw) => {
          const s = String(raw || '').trim().slice(0, 10);
          if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
          const m = s.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);
          if (m) return m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
          return s;
        };
        const allI = Array.isArray(invoices) && invoices.length ? invoices : readStore('_invoices_v1');
        const allB = Array.isArray(bills) && bills.length ? bills : readStore('_bills_v1');
        const allJ = readStore('_journals_v1');

        const resolveProj = (val) => {
          const s = String(val || 'عام').trim();
          const hit = (projects || []).find((p) => String(p.id) === s || String(p.code) === s || String(p.name).trim() === s);
          return hit ? hit.name : s;
        };
        const matchProj = (target, candProj, extra) => {
          if (target === 'All') return true;
          const hay = (String(candProj || '') + ' ' + String(extra || '')).toLowerCase();
          const words = String(target).replace(/المكرم|المكرمة|السيد|فيلا|مشروع|تعاقد|كمبوند|\/|\\|-/g, ' ').trim().split(/\s+/).filter((w) => w.length > 2);
          return hay.includes(target.toLowerCase()) || (words.length > 0 && words.some((w) => hay.includes(w.toLowerCase())));
        };

        let sNet = 0, sVat = 0, pNet = 0, pVat = 0;
        const seenInvIds = new Set();
        allI.forEach((inv) => {
          const d = normIso(inv.date);
          if (pnlFromDate && d < pnlFromDate) return;
          if (pnlToDate && d > pnlToDate) return;
          if (!matchProj(pnlProject, resolveProj(inv.project), (inv.project || '') + ' ' + (inv.client || ''))) return;
          if (inv.id && seenInvIds.has(String(inv.id))) return;
          if (inv.id) seenInvIds.add(String(inv.id));
          const t = typeof calcInvTotals === 'function' ? calcInvTotals(inv) : { net: Number(inv.netAmount || 0), vat: Number(inv.vatAmount || 0) };
          sNet += Number(t.net || 0); sVat += Number(t.vat || 0);
        });

        allB.forEach((bl) => {
          const d = normIso(bl.date);
          if (pnlFromDate && d < pnlFromDate) return;
          if (pnlToDate && d > pnlToDate) return;
          if (!matchProj(pnlProject, resolveProj(bl.project), (bl.project || '') + ' ' + (bl.supplier || ''))) return;
          pNet += Number(bl.netAmount || 0); pVat += Number(bl.vatAmount || 0);
        });

        (JSON.parse(localStorage.getItem('nas_full_erp_sub_v1') || '{}').expenses || []).forEach((ex) => { const d = normIso(ex.date); if (pnlFromDate && d < pnlFromDate) return; if (pnlToDate && d > pnlToDate) return; if (!matchProj(pnlProject, resolveProj(ex.project || ex.costCenter), ex.desc)) return; const v = Number(ex.vatAmount || 0); const n = Number(ex.netAmount || (Number(ex.amount || 0) - v)); if (v > 0) { pVat += v; pNet += n; } });
        if (pNet === 0 && pVat === 0) {
          allJ.forEach((j) => {
            const d = normIso(j.date);
            if (pnlFromDate && d < pnlFromDate) return;
            if (pnlToDate && d > pnlToDate) return;
            if (!matchProj(pnlProject, resolveProj(j.costCenter), j.desc)) return;
            const dsc = String(j.desc || '');
            if (dsc.includes('ضريبة مدخلات') || String(j.debitCode) === '1007') pVat += Number(j.amount || 0);
            else if (dsc.includes('مشتريات') || dsc.includes('فاتورة شراء')) pNet += Number(j.amount || 0);
          });
        }
        const netDue = +(sVat - pVat).toFixed(2);
        const fmtN = (n) => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2 });
        const vatProjs = Array.from(new Set([...allI.map((x) => resolveProj(x.project)), ...allB.map((x) => resolveProj(x.project))].filter((x) => x && x !== 'عام' && !/^21354\d+$/.test(x))));

        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-200 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-black text-slate-600">عوامل التصفية :</span>
                <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded-xl px-3 py-1.5">
                  <span className="text-slate-500 font-bold">الفترة الضريبية :</span>
                  <select value={vatPreset} onChange={(e) => {
                    const v = e.target.value;
                    setVatPreset(v);
                    const now = new Date();
                    const y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
                    const fmt = (dt) => dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
                    const today = fmt(now);
                    if (v === 'all') { setDraftFromDate(''); setDraftToDate(''); }
                    else if (v === 'today') { setDraftFromDate(today); setDraftToDate(today); }
                    else if (v === 'this_week') { setDraftFromDate(fmt(new Date(y, m, d - now.getDay()))); setDraftToDate(fmt(new Date(y, m, d - now.getDay() + 6))); }
                    else if (v === 'this_month') { setDraftFromDate(fmt(new Date(y, m, 1))); setDraftToDate(fmt(new Date(y, m + 1, 0))); }
                    else if (v === 'this_quarter') { const q = Math.floor(m / 3) * 3; setDraftFromDate(fmt(new Date(y, q, 1))); setDraftToDate(fmt(new Date(y, q + 3, 0))); }
                    else if (v === 'this_year') { setDraftFromDate(y + '-01-01'); setDraftToDate(y + '-12-31'); }
                    else if (v === 'yesterday') { const yd = fmt(new Date(y, m, d - 1)); setDraftFromDate(yd); setDraftToDate(yd); }
                    else if (v === 'prev_week') { setDraftFromDate(fmt(new Date(y, m, d - now.getDay() - 7))); setDraftToDate(fmt(new Date(y, m, d - now.getDay() - 1))); }
                    else if (v === 'prev_month') { setDraftFromDate(fmt(new Date(y, m - 1, 1))); setDraftToDate(fmt(new Date(y, m, 0))); }
                    else if (v === 'prev_quarter') { const q = Math.floor(m / 3) * 3; setDraftFromDate(fmt(new Date(y, q - 3, 1))); setDraftToDate(fmt(new Date(y, q, 0))); }
                    else if (v === 'prev_year') { setDraftFromDate((y - 1) + '-01-01'); setDraftToDate((y - 1) + '-12-31'); }
                  }} className="font-black text-slate-900 bg-transparent outline-none cursor-pointer">
                    <option value="all">كل الفترات (الكل)</option>
                    <option value="today">اليوم</option>
                    <option value="this_week">هذا الأسبوع</option>
                    <option value="this_month">هذا الشهر</option>
                    <option value="this_quarter">ربع العام هذا</option>
                    <option value="this_year">هذا العام</option>
                    <option value="yesterday">أمس</option>
                    <option value="prev_week">الأسبوع السابق</option>
                    <option value="prev_month">الشهر السابق</option>
                    <option value="prev_quarter">ربع العام السابق</option>
                    <option value="prev_year">العام السابق</option>
                    <option value="custom">مخصص</option>
                  </select>
                </div>
                {vatPreset === 'custom' && (
                  <div className="flex items-center gap-1.5">
                    <input type="date" onClick={(e) => e.target.showPicker && e.target.showPicker()} onClick={(e) => e.target.showPicker && e.target.showPicker()} value={draftFromDate} onClick={(e) => e.target.showPicker && e.target.showPicker()} onChange={(e) => setDraftFromDate(e.target.value)} className="p-1.5 rounded-lg border bg-white font-mono cursor-pointer" />
                    <span>إلى</span>
                    <input type="date" onClick={(e) => e.target.showPicker && e.target.showPicker()} onClick={(e) => e.target.showPicker && e.target.showPicker()} value={draftToDate} onClick={(e) => e.target.showPicker && e.target.showPicker()} onChange={(e) => setDraftToDate(e.target.value)} className="p-1.5 rounded-lg border bg-white font-mono cursor-pointer" />
                  </div>
                )}
                <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded-xl px-3 py-1.5">
                  <span className="text-blue-600 font-black">+</span>
                  <select value={draftProject} onChange={(e) => setDraftProject(e.target.value)} className="font-bold text-slate-800 bg-transparent outline-none max-w-[200px]">
                    <option value="All">More Filters: كل المشاريع</option>
                    {vatProjs.map((pr, i) => <option key={i} value={pr}>{pr}</option>)}
                  </select>
                </div>
                <button type="button" onClick={() => { setPnlFromDate(draftFromDate); setPnlToDate(draftToDate); setPnlProject(draftProject); }} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-xl font-black">▶ تشغيل التقرير</button>
              </div>
              <button type="button" onClick={() => window.print()} className="bg-slate-900 text-white px-4 py-1.5 rounded-xl font-black">🖨️ طباعة الإقرار</button>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
              <div className="text-center border-b pb-4">
                <div className="flex justify-between items-center border-b-2 border-slate-900 pb-4 mb-2">
                  <div className="flex items-center gap-3">
                    {localStorage.getItem('nas_company_logo') ? <img src={localStorage.getItem('nas_company_logo')} alt="Logo" className="h-14 w-auto object-contain rounded-lg" /> : <div className="h-12 w-12 rounded-xl bg-slate-900 text-white flex items-center justify-center font-black text-lg">{String(orgName || 'N').charAt(0)}</div>}
                    <div className="text-right">
                      <div className="text-base font-black text-slate-900">{orgName}</div>
                      <div className="text-[11px] text-slate-500 font-bold">المملكة العربية السعودية • الخبر</div>
                    </div>
                  </div>
                  <div className="text-left text-[11px] font-mono text-slate-600 space-y-0.5">
                    <div>الرقم الضريبي: <b className="text-slate-900">{companyVat || '300680474700003'}</b></div>
                    <div>تاريخ الطباعة: <b>{new Date().toISOString().slice(0, 10)}</b></div>
                  </div>
                </div>
                <h2 className="text-lg font-black text-slate-900 mt-0.5">تقرير إقرار ضريبة القيمة المضافة التفصيلي (ZATCA 15% VAT Return)</h2>
                <div className="text-[11px] text-slate-500 mt-1">الفترة: {pnlFromDate ? pnlFromDate.replace(/-/g, '/') : 'البداية'} إلى {pnlToDate ? pnlToDate.replace(/-/g, '/') : 'حتى تاريخه'} {pnlProject !== 'All' ? `• المشروع: ${pnlProject}` : ''} • العملة: SAR</div>
              </div>
              <table className="w-full text-right border-collapse text-xs">
                <thead><tr className="bg-slate-100 border-y-2 border-slate-300 text-slate-700"><th className="p-3 whitespace-nowrap">البند الضريبي (هيئة الزكاة والضريبة والجمارك)</th><th className="p-3 whitespace-nowrap text-left w-44">المبلغ الخاضع (قبل الضريبة)</th><th className="p-3 whitespace-nowrap text-left w-44">قيمة الضريبة 15% (SAR)</th></tr></thead>
                <tbody className="divide-y divide-slate-200">
                  <tr className="bg-blue-50/40 font-bold"><td className="p-3 text-blue-950">1. المبيعات والإيرادات الخاضعة للنسبة الأساسية (15%) — ضريبة المخرجات</td><td className="p-3 text-left font-mono">{fmtN(sNet)}</td><td className="p-3 text-left font-mono font-black text-blue-700">{fmtN(sVat)}</td></tr>
                  <tr className="bg-amber-50/40 font-bold"><td className="p-3 text-amber-950">2. المشتريات والمصروفات المحلية الخاضعة للنسبة الأساسية (15%) — ضريبة المدخلات</td><td className="p-3 text-left font-mono">{fmtN(pNet)}</td><td className="p-3 text-left font-mono font-black text-amber-700">{fmtN(pVat)}</td></tr>
                  <tr className={`font-black text-sm border-t-2 border-slate-900 ${netDue >= 0 ? 'bg-rose-50 text-rose-950' : 'bg-emerald-50 text-emerald-950'}`}><td className="p-3.5">3. صافي ضريبة القيمة المضافة المستحقة الدفع / (القابلة للاسترداد)</td><td className="p-3.5 text-left font-mono">{fmtN(sNet - pNet)}</td><td className="p-3.5 text-left font-mono text-base">{fmtN(netDue)} SAR</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}
    </div>
  );
}