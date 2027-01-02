import React, { useState } from 'react';
export default function CoaLedger({ mode = "all", coa, setCoa, projects, journals, setJournals, getAccountStats, coaCostFilter, setCoaCostFilter, importCOACSV, exportCOAExcel }) {
  const [newAcc, setNewAcc] = useState({ code: '', name: '', type: 'الأصول', balance: 0 });
  const [newJe, setNewJe] = useState({ date: new Date().toISOString().slice(0, 10), costCenter: 'الإدارة العامة', debitCode: '5202', creditCode: '1102', amount: 0, desc: '' });
  return (
    <div className="space-y-5">
      <div style={{ display: mode === "journals_only" ? "none" : "block" }} className="bg-white p-5 rounded-3xl border shadow-sm space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-3 border-b pb-3">
          <h3 className="text-base font-black text-blue-950">شجرة الحسابات ومراكز التكلفة (COA)</h3>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => { if(window.confirm('هل تريد مسح جميع البيانات التجريبية (الفواتير الموردين القيود والأرصدة) للبدء ببيانات شركتك الحقيقية')) { localStorage.removeItem('nas_acc_invoices_v1'); localStorage.removeItem('nas_acc_bills_v1'); localStorage.removeItem('nas_vendor_payments_v1'); localStorage.removeItem('nas_acc_journals_v1'); setCoa([]); setJournals([]); alert('✓ تم تصفير الحسابات بنجاح! يمكنك الآن استيراد ملف Zoho Books.'); window.location.reload(); } }} className="bg-rose-600 hover:bg-rose-700 text-white px-3 py-2 rounded-xl text-xs font-black">🧹 تصفير البيانات التجريبية</button>
            <select value={coaCostFilter} onChange={(e) => setCoaCostFilter(e.target.value)} className="p-2 rounded-xl border border-blue-300 bg-blue-50 text-xs font-black text-blue-950">
              <option value="الكل">كل مراكز التكلفة</option>
              <option value="الإدارة العامة">الإدارة العامة</option>
              {projects.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
            </select>
            <label className="bg-amber-400 text-slate-950 px-3 py-2 rounded-xl text-xs font-black cursor-pointer">CSV<input type="file" accept=".csv,.txt" onChange={importCOACSV} className="hidden" /></label>
            <button type="button" onClick={exportCOAExcel} className="bg-emerald-600 text-white px-3 py-2 rounded-xl text-xs font-black">Excel</button>
          </div>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); if (!newAcc.code.trim() || !newAcc.name.trim()) return; setCoa((prev) => [...prev, { ...newAcc, balance: Number(newAcc.balance) || 0 }].sort((a, b) => a.code.localeCompare(b.code))); setNewAcc({ code: '', name: '', type: 'الأصول', balance: 0 }); }} className="grid grid-cols-1 md:grid-cols-5 gap-2 text-xs bg-slate-50 p-3 rounded-2xl border">
          <input type="text" required placeholder="رقم الحساب" value={newAcc.code} onChange={(e) => setNewAcc({ ...newAcc, code: e.target.value })} className="p-2 rounded-xl border font-mono font-bold" />
          <input type="text" required placeholder="اسم الحساب" value={newAcc.name} onChange={(e) => setNewAcc({ ...newAcc, name: e.target.value })} className="p-2 rounded-xl border font-bold" />
          <select value={newAcc.type} onChange={(e) => setNewAcc({ ...newAcc, type: e.target.value })} className="p-2 rounded-xl border font-bold bg-white"><option value="الأصول">الأصول</option><option value="الخصوم">الخصوم</option><option value="حقوق الملكية">حقوق الملكية</option><option value="الإيرادات">الإيرادات</option><option value="المصروفات">المصروفات</option></select>
          <input type="number" placeholder="افتتاحي" value={newAcc.balance || ''} onChange={(e) => setNewAcc({ ...newAcc, balance: Number(e.target.value) || 0 })} className="p-2 rounded-xl border font-bold" />
          <button type="submit" className="bg-blue-950 text-white rounded-xl font-black p-2">+ إضافة</button>
        </form>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right border-collapse">
            <thead><tr className="bg-slate-100"><th className="p-2">رقم</th><th className="p-2">الحساب</th><th className="p-2">التصنيف</th><th className="p-2">افتتاحي</th><th className="p-2">مدين</th><th className="p-2">دائن</th><th className="p-2">ختامي</th></tr></thead>
            <tbody className="divide-y">{coa.map((c, idx) => { const st = getAccountStats(c.code); return (<tr key={idx}><td className="p-2 font-mono font-bold">{c.code}</td><td className="p-2 font-bold">{c.name}</td><td className="p-2">{c.type}</td><td className="p-2">{(coaCostFilter === 'الكل' ? Number(c.balance) : 0).toLocaleString()}</td><td className="p-2 text-rose-700 font-bold">{st.debit.toLocaleString()}</td><td className="p-2 text-emerald-700 font-bold">{st.credit.toLocaleString()}</td><td className="p-2 font-black text-blue-950">{st.closing.toLocaleString()}</td></tr>); })}</tbody>
          </table>
        </div>
      </div>
      {mode !== "tree_only" && (<div className="bg-white p-5 rounded-3xl border shadow-sm space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
        <div className="flex flex-wrap justify-between items-center gap-2 mb-3"><h3 className="text-base font-black text-blue-950">دفتر القيود اليومية ومراكز التكلفة (Journal Entries)</h3><div className="flex items-center gap-2 text-xs"><label className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl font-black cursor-pointer">📥 استيراد قيود CSV<input type="file" accept=".csv" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = (ev) => { const lines = String(ev.target?.result || "").split(/\r?\n/).filter((l) => l.trim()); if (lines.length < 2) return; const hdr = lines[0].split(",").map((h) => h.replace(/^\uFEFF/, "").trim().toLowerCase()); const iDate = hdr.findIndex((h) => h.includes("date") || h.includes("تاريخ")); const iDesc = hdr.findIndex((h) => h.includes("desc") || h.includes("note") || h.includes("بيان")); const iAmt = hdr.findIndex((h) => h.includes("amount") || h.includes("debit") || h.includes("مبلغ") || h.includes("مدين")); const iProj = hdr.findIndex((h) => h.includes("project") || h.includes("cost") || h.includes("مشروع")); const parsed = []; for (let i = 1; i < lines.length; i++) { const c = lines[i].split(","); if (c.length < 3) continue; const amt = Number(String(c[iAmt] || "0").replace(/[^0-9.-]/g, "")) || 0; if (amt <= 0) continue; parsed.push({ id: "JE-" + (1000 + i), date: String(c[iDate] || "2026-01-01").slice(0, 10), costCenter: (c[iProj] || "الإدارة العامة").trim(), debitCode: "5010", creditCode: "1002", amount: amt, desc: (c[iDesc] || "قيد مستورد").trim() }); } setJournals((p) => [...parsed, ...p]); alert("✓ تم استيراد " + parsed.length + " قيد يومية بنجاح!"); }; r.readAsText(f, "UTF-8"); e.target.value = ""; }} className="hidden" /></label><button type="button" onClick={() => { const csv = ["ID,Date,CostCenter,DebitCode,CreditCode,Amount,Description", ...journals.map((j) => [j.id, j.date, j.costCenter, j.debitCode, j.creditCode, j.amount, String(j.desc || "").replace(/,/g, " ")].join(","))].join("\n"); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" })); a.download = "Journal_Entries.csv"; a.click(); }} className="bg-slate-800 hover:bg-slate-900 text-white px-3.5 py-2 rounded-xl font-black">📤 تصدير CSV</button></div></div>
        <div className="flex items-center gap-2 text-xs">
          <label className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl font-black cursor-pointer">📥 استيراد قيود CSV<input type="file" accept=".csv" onChange={(e) => {
            const f = e.target.files?.[0]; if (!f) return;
            const r = new FileReader();
            r.onload = (ev) => {
              const lines = String(ev.target?.result || '').split(/?
/).filter((l) => l.trim());
              if (lines.length < 2) return;
              const parseL = (ln) => { const res = []; let cur = '', inQ = false; for (let ch of ln) { if (ch === '"') inQ = !inQ; else if (ch === ',' && !inQ) { res.push(cur.trim()); cur = ''; } else cur += ch; } res.push(cur.trim()); return res; };
              const hdr = parseL(lines[0]).map((h) => h.replace(/^﻿/, '').trim().toLowerCase());
              const iDate = hdr.findIndex((h) => h.includes('date') || h.includes('تاريخ'));
              const iDesc = hdr.findIndex((h) => h.includes('desc') || h.includes('note') || h.includes('بيان'));
              const iAmt = hdr.findIndex((h) => h.includes('amount') || h.includes('debit') || h.includes('مبلغ') || h.includes('مدين'));
              const iProj = hdr.findIndex((h) => h.includes('project') || h.includes('cost') || h.includes('مشروع'));
              const parsed = [];
              for (let i = 1; i < lines.length; i++) {
                const c = parseL(lines[i]); if (c.length < 3) continue;
                const amt = Number(String(c[iAmt] || '0').replace(/,/g, '')) || 0;
                if (amt <= 0) continue;
                parsed.push({ id: 'JE-' + (1000 + i), date: String(c[iDate] || '2026-01-01').slice(0, 10), costCenter: c[iProj] || 'الإدارة العامة', debitCode: '5010', creditCode: '1002', amount: amt, desc: c[iDesc] || 'قيد مستورد' });
              }
              setJournals((p) => [...parsed, ...p]);
              alert('✓ تم استيراد ' + parsed.length + ' قيد يومية بنجاح!');
            };
            r.readAsText(f, 'UTF-8'); e.target.value = '';
          }} className="hidden" /></label>
          <button type="button" onClick={() => {
            const csv = ['ID,Date,CostCenter,DebitCode,CreditCode,Amount,Description', ...journals.map((j) => [j.id, j.date, j.costCenter, j.debitCode, j.creditCode, j.amount, '"' + String(j.desc || '').replace(/"/g, '""') + '"'].join(','))].join('
');
            const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })); a.download = 'Journal_Entries.csv'; a.click();
          }} className="bg-slate-800 hover:bg-slate-900 text-white px-3.5 py-2 rounded-xl font-black">📤 تصدير CSV</button>
        </div>
      </div>
        <form onSubmit={(e) => { e.preventDefault(); if (!newJe.amount) return; const nextJe = `JE-2026-${String(journals.length + 1).padStart(3, '0')}`; setJournals((prev) => [{ id: nextJe, ...newJe, amount: Number(newJe.amount) }, ...prev]); setNewJe({ date: new Date().toISOString().slice(0, 10), costCenter: 'الإدارة العامة', debitCode: '5202', creditCode: '1102', amount: 0, desc: '' }); }} className="grid grid-cols-1 md:grid-cols-7 gap-2 text-xs bg-slate-50 p-3 rounded-2xl border">
          <input type="date" value={newJe.date} onChange={(e) => setNewJe({ ...newJe, date: e.target.value })} className="p-2 rounded-xl border font-bold bg-white" />
          <select value={newJe.costCenter} onChange={(e) => setNewJe({ ...newJe, costCenter: e.target.value })} className="p-2 rounded-xl border font-bold bg-white"><option value="الإدارة العامة">الإدارة العامة</option>{projects.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}</select>
          <select value={newJe.debitCode} onChange={(e) => setNewJe({ ...newJe, debitCode: e.target.value })} className="p-2 rounded-xl border font-bold bg-white">{coa.map((c) => <option key={c.code} value={c.code}>{c.code} - {c.name}</option>)}</select>
          <select value={newJe.creditCode} onChange={(e) => setNewJe({ ...newJe, creditCode: e.target.value })} className="p-2 rounded-xl border font-bold bg-white">{coa.map((c) => <option key={c.code} value={c.code}>{c.code} - {c.name}</option>)}</select>
          <input type="number" step="0.01" required placeholder="المبلغ" value={newJe.amount || ''} onChange={(e) => setNewJe({ ...newJe, amount: Number(e.target.value) || 0 })} className="p-2 rounded-xl border font-bold bg-white" />
          <input type="text" required placeholder="البيان" value={newJe.desc} onChange={(e) => setNewJe({ ...newJe, desc: e.target.value })} className="p-2 rounded-xl border font-bold bg-white" />
          <button type="submit" className="bg-emerald-600 text-white rounded-xl font-black p-2">+ ترحيل</button>
        </form>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right border-collapse">
            <thead><tr className="bg-slate-100"><th className="p-2">القيد</th><th className="p-2">التاريخ</th><th className="p-2">مركز التكلفة</th><th className="p-2">مدين</th><th className="p-2">دائن</th><th className="p-2">المبلغ</th><th className="p-2">البيان</th></tr></thead>
            <tbody className="divide-y">{journals.map((j) => (<tr key={j.id}><td className="p-2 font-mono font-bold">{j.id}</td><td className="p-2">{j.date}</td><td className="p-2 font-bold">{j.costCenter}</td><td className="p-2 text-rose-700">{j.debitCode}</td><td className="p-2 text-emerald-700">{j.creditCode}</td><td className="p-2 font-black">{Number(j.amount).toLocaleString()}</td><td className="p-2">{j.desc}</td></tr>))}</tbody>
          </table>
        </div>
      </div>)}
    </div>
  );
}
