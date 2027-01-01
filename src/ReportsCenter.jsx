import React, { useState } from 'react';
import { Printer } from 'lucide-react';

export default function ReportsCenter({ orgName, companyVat, costCenterLabel, coa, getAccountStats, invoices, bills, receipts, vendorPayments, creditNotes, projects, payrollTotal, subsPaidTotal, calcInvTotals }) {
  const [datePreset, setDatePreset] = useState(() => sessionStorage.getItem('nas_pnl_preset') || 'all');
  const [showCustomPop, setShowCustomPop] = useState(false);
  const [draftFromDate, setDraftFromDate] = useState(() => sessionStorage.getItem('nas_pnl_from') || '');
  const [draftToDate, setDraftToDate] = useState(() => sessionStorage.getItem('nas_pnl_to') || '');
  const [draftProject, setDraftProject] = useState(() => sessionStorage.getItem('nas_pnl_proj') || 'All');
  const [pnlFromDate, setPnlFromDate] = useState(() => sessionStorage.getItem('nas_pnl_from') || '');
  const [pnlToDate, setPnlToDate] = useState(() => sessionStorage.getItem('nas_pnl_to') || '');
  const [pnlProject, setPnlProject] = useState(() => sessionStorage.getItem('nas_pnl_proj') || 'All');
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
            <button key={t.id} type="button" onClick={() => { setRepTab(t.id); sessionStorage.setItem('nas_rep_tab', t.id); }} className={`px-3 py-2 rounded-xl font-black ${repTab === t.id ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}>{t.name}</button>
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

      {repTab === 'pnl' && (() => {
        const readAllJournals = () => {
          let all = [];
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && k.startsWith('nas_') && k.endsWith('_journals_v1')) {
              try { const arr = JSON.parse(localStorage.getItem(k) || '[]'); if (Array.isArray(arr) && arr.length > all.length) all = arr; } catch {}
            }
          }
          return all;
        };
        
        const resolveProj = (val) => {
          const s = String(val || 'عام').trim();
          const hit = (projects || []).find((p) => String(p.id) === s || String(p.code) === s || String(p.name).trim() === s);
          return hit ? hit.name : (/^21354\d+$/.test(s) ? 'مشروع غير مسمى (' + s.slice(-4) + ')' : s);
        };
        
        const matchSmartProject = (targetProj, candProj, candClientOrDesc) => {
          if (targetProj === 'All') return true;
          const cleanWords = (str) => String(str || '').replace(/المكرم|المكرمة|السيد|السيدة|فيلا|مشروع|تعاقد|كمبوند|\/|\\|-/g, ' ').trim().split(/\s+/).filter((w) => w.length > 2);
          const tWords = cleanWords(targetProj);
          const hay = String(candProj || '') + ' ' + String(candClientOrDesc || '');
          if (hay.includes(targetProj)) return true;
          return tWords.length > 0 && tWords.every((w) => hay.includes(w));
        };

        const fmtDMY = (iso) => {
          if (!iso || !iso.includes('-')) return iso;
          return iso.replace(/-/g, '/');
        };

        const jList = readAllJournals().filter((j) => {
          const d = String(j.date || '').slice(0, 10);
          if (pnlFromDate && d < pnlFromDate) return false;
          if (pnlToDate && d > pnlToDate) return false;
          if (!matchSmartProject(pnlProject, resolveProj(j.costCenter), j.desc)) return false;
          return true;
        });

        const getPeriodNet = (acc) => {
          let dr = 0, cr = 0;
          jList.forEach((j) => {
            if (String(j.debitCode) === String(acc.code)) dr += Number(j.amount || 0);
            if (String(j.creditCode) === String(acc.code)) cr += Number(j.amount || 0);
          });
          const isRev = /income|revenue|إيراد|مبيعات/i.test(String(acc.type + ' ' + acc.name));
          return +(isRev ? (cr - dr) : (dr - cr)).toFixed(2);
        };

        const readAllInvoices = () => {
          let all = Array.isArray(invoices) && invoices.length ? invoices : [];
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && k.startsWith('nas_') && k.endsWith('_invoices_v1')) {
              try { const arr = JSON.parse(localStorage.getItem(k) || '[]'); if (Array.isArray(arr) && arr.length > all.length) all = arr; } catch {}
            }
          }
          return all;
        };
        const revByAcc = {};
        readAllInvoices().forEach((inv) => {
          const d = String(inv.date || '').trim().slice(0, 10);
          if (pnlFromDate && d < pnlFromDate) return;
          if (pnlToDate && d > pnlToDate) return;
          if (!matchSmartProject(pnlProject, resolveProj(inv.project), (inv.client || '') + ' ' + (inv.items || []).map((x) => x.desc).join(' '))) return;
          const net = calcInvTotals ? calcInvTotals(inv).net : Number(inv.netAmount || 0);
          if (net > 0) {
            const accLabel = String(inv.accountName || '').trim() || 'المبيعات';
            revByAcc[accLabel] = +((revByAcc[accLabel] || 0) + net).toFixed(2);
          }
        });
        const revRows = Object.entries(revByAcc).map(([name, val], idx) => {
          const hit = coa.find((a) => String(a.name || '').trim() === name);
          return { code: hit ? hit.code : String(1017 + idx), name, type: 'Income', val };
        });
        const cogsRows = coa.filter((a) => /cost of goods|cogs|تكلفة البضاعة|تكاليف/i.test(String(a.type)) || (/expense|مصروف/i.test(String(a.type)) && /حديد|خرسانة|سلك|شبك|طابوق|رمل|اسمنت|لياسة|سيراميك|رخام|جبس|دهان|عازل|حفر|دفان|مصنعيات|مواد|ايجار معدات|مقاول/i.test(String(a.name)))).map((a) => ({ ...a, val: getPeriodNet(a) })).filter((a) => Math.abs(a.val) > 0.001);
        const cogsCodes = new Set(cogsRows.map((x) => String(x.code)));
        const opExRows = coa.filter((a) => /expense|مصروف/i.test(String(a.type)) && !cogsCodes.has(String(a.code))).map((a) => ({ ...a, val: getPeriodNet(a) })).filter((a) => Math.abs(a.val) > 0.001);

        const totRev = +revRows.reduce((s, r) => s + r.val, 0).toFixed(2);
        const totCogs = +cogsRows.reduce((s, r) => s + r.val, 0).toFixed(2);
        const grossProfit = +(totRev - totCogs).toFixed(2);
        const totOpEx = +opExRows.reduce((s, r) => s + r.val, 0).toFixed(2);
        const netProfit = +(grossProfit - totOpEx).toFixed(2);
        const projOpts = Array.from(new Set(readAllJournals().map((j) => resolveProj(j.costCenter)).filter((x) => x && !x.startsWith('مشروع غير مسمى'))));

        return (
          <div className="space-y-4">
            <div className="relative flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-200">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded-xl px-3 py-1.5 shadow-2xs">
                  <span className="text-slate-500 font-bold">نطاق التاريخ:</span>
                  <select value={datePreset} onChange={(e) => {
                    const v = e.target.value;
                    setDatePreset(v);
                    sessionStorage.setItem('nas_pnl_preset', v);
                    const now = new Date();
                    const y = now.getFullYear(), m = String(now.getMonth() + 1).padStart(2, '0'), d = String(now.getDate()).padStart(2, '0');
                    const today = y + '-' + m + '-' + d;
                    if (v === 'custom') { setShowCustomPop(true); return; }
                    setShowCustomPop(false);
                    if (v === 'all') { setDraftFromDate(''); setDraftToDate(''); }
                    else if (v === 'today') { setDraftFromDate(today); setDraftToDate(today); }
                    else if (v === 'this_month') { setDraftFromDate(y + '-' + m + '-01'); setDraftToDate(y + '-' + m + '-31'); }
                    else if (v === 'mtd') { setDraftFromDate(y + '-' + m + '-01'); setDraftToDate(today); }
                    else if (v === 'this_year') { setDraftFromDate(y + '-01-01'); setDraftToDate(y + '-12-31'); }
                    else if (v === 'ytd') { setDraftFromDate(y + '-01-01'); setDraftToDate(today); }
                    else if (v === 'y2026') { setDraftFromDate('2026-01-01'); setDraftToDate('2026-12-31'); } else if (v === 'y2025') { setDraftFromDate('2025-01-01'); setDraftToDate('2025-12-31'); }
                  }} className="font-black text-slate-900 bg-transparent outline-none cursor-pointer">
                    <option value="all">كل الفترات (All Time)</option>
                    <option value="today">اليوم (Today)</option>
                    <option value="this_month">هذا الشهر (This Month)</option>
                    <option value="mtd">من بداية الشهر حتى اليوم (Month To Date)</option>
                    <option value="this_year">هذا العام (This Year)</option>
                    <option value="ytd">من بداية العام حتى اليوم (Year To Date)</option>
                    <option value="y2026">سنة 2026 (01/01/2026 - 31/12/2026)</option>
                    <option value="y2025">سنة 2025 (01/01/2025 - 31/12/2025)</option>
                    <option value="custom">مخصص (Custom Range...)</option>
                  </select>
                  {datePreset === 'custom' && (
                    <button type="button" onClick={() => setShowCustomPop(!showCustomPop)} className="mr-1 px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-mono text-[11px] font-bold">
                      {draftFromDate || 'YYYY-MM-DD'} → {draftToDate || 'YYYY-MM-DD'}
                    </button>
                  )}
                </div>

                {showCustomPop && (
                  <div className="absolute top-14 right-3 z-50 bg-white border border-slate-300 rounded-2xl shadow-2xl p-4 w-80 space-y-3">
                    <div className="flex justify-between items-center border-b pb-2"><span className="font-black text-slate-800">تحديد نطاق مخصص (سنة-شهر-يوم)</span><button type="button" onClick={() => setShowCustomPop(false)} className="text-slate-400 hover:text-slate-700 font-black">✕</button></div>
                    <div className="grid grid-cols-2 gap-2">
                      <div><label className="block text-[10px] text-slate-500 mb-1">من تاريخ</label><input type="date" value={draftFromDate} onChange={(e) => setDraftFromDate(e.target.value)} className="w-full p-1.5 rounded-lg border font-mono text-xs" /></div>
                      <div><label className="block text-[10px] text-slate-500 mb-1">إلى تاريخ</label><input type="date" value={draftToDate} onChange={(e) => setDraftToDate(e.target.value)} className="w-full p-1.5 rounded-lg border font-mono text-xs" /></div>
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
                    <option value="All">كل المشاريع (More Filters)</option>
                    {projOpts.map((pr, i) => <option key={i} value={pr}>{pr}</option>)}
                  </select>
                </div>

                <button type="button" onClick={() => { setShowCustomPop(false); setPnlFromDate(draftFromDate); setPnlToDate(draftToDate); setPnlProject(draftProject); sessionStorage.setItem('nas_pnl_from', draftFromDate); sessionStorage.setItem('nas_pnl_to', draftToDate); sessionStorage.setItem('nas_pnl_proj', draftProject); }} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-black shadow-xs">▶ تشغيل التقرير</button>
              </div>
              <button type="button" onClick={() => window.print()} className="bg-slate-900 text-white px-4 py-2 rounded-xl font-black">🖨️ تصدير / طباعة</button>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
              <div className="text-center border-b pb-4">
                <div className="text-xs text-slate-500 font-bold">{orgName}</div>
                <h2 className="text-lg font-black text-slate-900 mt-0.5">قائمة الأرباح والخسائر التفصيلية (Profit & Loss)</h2>
                <div className="text-[11px] text-slate-500 mt-1">أساس الاستحقاق • {pnlFromDate ? fmtDMY(pnlFromDate) : 'البداية'} إلى {pnlToDate ? fmtDMY(pnlToDate) : 'حتى تاريخه'} {pnlProject !== 'All' ? `• المشروع: ${pnlProject}` : ''} • العملة: SAR</div>
              </div>

              <table className="w-full text-right border-collapse text-xs">
                <thead><tr className="border-b-2 border-slate-300 text-slate-500"><th className="py-2">الحساب</th><th className="py-2 text-center w-28">رمز الحساب</th><th className="py-2 text-left w-44">الإجمالي (SAR)</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  <tr className="bg-slate-50/80"><td colSpan={3} className="py-2 px-2 font-black text-slate-900">إيرادات التشغيل</td></tr>
                  {revRows.map((r) => (<tr key={r.code} className="hover:bg-blue-50/30"><td className="py-2 pr-6 text-blue-700 font-bold">{r.name}</td><td className="py-2 text-center font-mono text-slate-500">{r.code}</td><td className="py-2 text-left font-mono font-bold">{r.val.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td></tr>))}
                  <tr className="bg-emerald-50/60 font-black border-t border-slate-300"><td className="py-2.5 px-2 text-emerald-950">إجمالي إيرادات التشغيل</td><td></td><td className="py-2.5 text-left font-mono text-emerald-900">{totRev.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td></tr>

                  <tr className="bg-slate-50/80"><td colSpan={3} className="py-2 px-2 font-black text-slate-900">تكلفة البضاعة المباعة وتكاليف المشاريع المباشرة</td></tr>
                  {cogsRows.map((r) => (<tr key={r.code} className="hover:bg-blue-50/30"><td className="py-2 pr-6 text-blue-700 font-bold">{r.name}</td><td className="py-2 text-center font-mono text-slate-500">{r.code}</td><td className="py-2 text-left font-mono font-bold">{r.val.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td></tr>))}
                  <tr className="bg-amber-50/60 font-black border-t border-slate-300"><td className="py-2.5 px-2 text-amber-950">إجمالي تكلفة البضاعة المباعة والتكاليف المباشرة</td><td></td><td className="py-2.5 text-left font-mono text-amber-900">{totCogs.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td></tr>

                  <tr className="bg-slate-100 font-black text-sm border-y-2 border-slate-300"><td className="py-3 px-2">إجمالي الربح (Gross Profit)</td><td></td><td className="py-3 text-left font-mono">{grossProfit.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td></tr>

                  <tr className="bg-slate-50/80"><td colSpan={3} className="py-2 px-2 font-black text-slate-900">مصروفات التشغيل</td></tr>
                  {opExRows.map((r) => (<tr key={r.code} className="hover:bg-blue-50/30"><td className="py-2 pr-6 text-blue-700 font-bold">{r.name}</td><td className="py-2 text-center font-mono text-slate-500">{r.code}</td><td className="py-2 text-left font-mono font-bold">{r.val.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td></tr>))}
                  <tr className="bg-rose-50/60 font-black border-t border-slate-300"><td className="py-2.5 px-2 text-rose-950">إجمالي مصروفات التشغيل</td><td></td><td className="py-2.5 text-left font-mono text-rose-900">{totOpEx.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td></tr>

                  <tr className={`font-black text-base border-t-2 border-slate-900 ${netProfit >= 0 ? 'bg-emerald-100/70 text-emerald-950' : 'bg-rose-100/70 text-rose-950'}`}><td className="py-3.5 px-2">صافي الربح / الخسارة (Net Profit / Loss)</td><td></td><td className="py-3.5 text-left font-mono">{netProfit.toLocaleString('en-US', { minimumFractionDigits: 2 })} SAR</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}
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
