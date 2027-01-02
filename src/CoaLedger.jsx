import React, { useState } from 'react';

export default function CoaLedger({ mode = "all", coa, setCoa, projects, journals, setJournals, getAccountStats, coaCostFilter, setCoaCostFilter, importCOACSV, exportCOAExcel }) {
  const [newAcc, setNewAcc] = useState({ code: '', name: '', type: 'الأصول', balance: 0 });
  const [jeModal, setJeModal] = useState(false);
  const [jeHeader, setJeHeader] = useState({ date: new Date().toISOString().slice(0, 10), ref: '', notes: '', currency: 'SAR' });
  const [jeRows, setJeRows] = useState([
    { id: 1, accountCode: '', desc: '', project: 'الإدارة العامة', debit: '', credit: '' },
    { id: 2, accountCode: '', desc: '', project: 'الإدارة العامة', debit: '', credit: '' }
  ]);

  const totDebit = +jeRows.reduce((s, r) => s + Number(r.debit || 0), 0).toFixed(2);
  const totCredit = +jeRows.reduce((s, r) => s + Number(r.credit || 0), 0).toFixed(2);
  const diff = +(totDebit - totCredit).toFixed(2);

  const addJeRow = () => setJeRows((p) => [...p, { id: Date.now(), accountCode: '', desc: '', project: 'الإدارة العامة', debit: '', credit: '' }]);
  const updJeRow = (id, k, v) => setJeRows((p) => p.map((r) => r.id === id ? { ...r, [k]: v } : r));

  const saveMultiJournal = (status = 'منشور') => {
    if (totDebit <= 0 || Math.abs(diff) > 0.01) { alert('⚠️ يجب أن يتساوى إجمالي المدين مع إجمالي الدائن وأن يكون أكبر من صفر!'); return; }
    const validRows = jeRows.filter((r) => r.accountCode && (Number(r.debit) > 0 || Number(r.credit) > 0));
    if (validRows.length < 2) { alert('⚠️ اختر حسابين على الأقل لإتمام القيد المزدوج.'); return; }
    const jeId = 'JE-' + (366 + journals.length);
    const debits = validRows.filter((r) => Number(r.debit) > 0);
    const credits = validRows.filter((r) => Number(r.credit) > 0);
    const newEntries = [];
    debits.forEach((d, idx) => {
      const cr = credits[idx] || credits[0];
      newEntries.push({
        id: jeId + (debits.length > 1 ? '-' + (idx + 1) : ''),
        date: jeHeader.date,
        ref: jeHeader.ref || jeId,
        costCenter: d.project || 'الإدارة العامة',
        debitCode: d.accountCode,
        creditCode: cr?.accountCode || '1002',
        amount: Number(d.debit),
        desc: (jeHeader.notes ? jeHeader.notes + ' - ' : '') + (d.desc || cr?.desc || 'قيد يومية يدوي'),
        status
      });
    });
    setJournals((p) => [...newEntries, ...p]);
    setJeModal(false);
    setJeHeader({ date: new Date().toISOString().slice(0, 10), ref: '', notes: '', currency: 'SAR' });
    setJeRows([{ id: 1, accountCode: '', desc: '', project: 'الإدارة العامة', debit: '', credit: '' }, { id: 2, accountCode: '', desc: '', project: 'الإدارة العامة', debit: '', credit: '' }]);
  };
  const handleJeCsv = (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader();
    r.onload = (ev) => {
      const lines = String(ev.target?.result || '').split(/\r?\n/).filter((l) => l.trim());
      if (lines.length < 2) return;
      const parseL = (ln) => { const res = []; let cur = '', inQ = false; for (let ch of ln) { if (ch === '"') inQ = !inQ; else if (ch === ',' && !inQ) { res.push(cur.trim()); cur = ''; } else cur += ch; } res.push(cur.trim()); return res; };
      const hdr = parseL(lines[0]).map((h) => h.replace(/^\uFEFF/, '').trim().toLowerCase());
      const col = (names) => hdr.findIndex((h) => names.some((n) => h === n.toLowerCase()));
      const iNum = col(['Journal Number', 'Journal ID']);
      const iDate = col(['Journal Date', 'Date']);
      const iRef = col(['Reference Number', 'Ref']);
      const iNotes = col(['Notes', 'Description']);
      const iDesc = col(['Description', 'Notes']);
      const iProj = col(['Project Name', 'CostCenter']);
      const iDeb = col(['Debit', 'Debit (BCY)']);
      const iCred = col(['Credit', 'Credit (BCY)']);
      const iAcc = col(['Account']);
      const iAccCode = col(['Account Code']);
      const iStatus = col(['Status']);

      const findCode = (accName, accCode) => {
        if (accCode && coa.some((c) => String(c.code) === String(accCode))) return String(accCode);
        const byName = coa.find((c) => String(c.name || '').trim() === String(accName || '').trim());
        return byName ? String(byName.code) : (accCode || '5010');
      };

      const grouped = {};
      for (let i = 1; i < lines.length; i++) {
        const c = parseL(lines[i]); if (c.length < 5) continue;
        const jKey = String(c[iNum] || ('ROW-' + i)).trim();
        const deb = Number(String(c[iDeb] || '0').replace(/,/g, '')) || 0;
        const cred = Number(String(c[iCred] || '0').replace(/,/g, '')) || 0;
        if (deb <= 0 && cred <= 0) continue;
        if (!grouped[jKey]) {
          grouped[jKey] = {
            id: 'JE-' + jKey,
            date: String(c[iDate] || '2025-01-01').slice(0, 10),
            ref: c[iRef] || jKey,
            costCenter: c[iProj] || 'الإدارة العامة',
            desc: c[iNotes] || c[iDesc] || 'قيد يومية',
            status: String(c[iStatus] || '').toLowerCase() === 'draft' ? 'مسودة' : 'منشور',
            debits: [],
            credits: []
          };
        }
        const code = findCode(c[iAcc], c[iAccCode]);
        if (deb > 0) grouped[jKey].debits.push({ code, amount: deb, desc: c[iDesc] || c[iAcc] });
        if (cred > 0) grouped[jKey].credits.push({ code, amount: cred, desc: c[iDesc] || c[iAcc] });
      }

      const parsed = [];
      Object.values(grouped).forEach((g) => {
        if (g.debits.length && g.credits.length) {
          g.debits.forEach((d, idx) => {
            const cr = g.credits[idx] || g.credits[0];
            parsed.push({
              id: g.id + (g.debits.length > 1 ? '-' + (idx + 1) : ''),
              date: g.date,
              ref: g.ref,
              costCenter: g.costCenter,
              debitCode: d.code,
              creditCode: cr.code,
              amount: d.amount,
              desc: g.desc + (d.desc ? ' (' + d.desc + ')' : ''),
              status: g.status
            });
          });
        }
      });

      setJournals((p) => [...parsed, ...p]);
      alert('✓ تم استيراد ' + parsed.length + ' سطر قيد مزدوج من Zoho Books بنجاح!');
    };
    r.readAsText(f, 'UTF-8'); e.target.value = '';
  };

  const exportJeCsv = () => {
    const csv = ['JournalNumber,Date,Ref,CostCenter,DebitCode,CreditCode,Amount,Notes,Status', ...journals.map((j) => [j.id, j.date, j.ref || '', j.costCenter, j.debitCode, j.creditCode, j.amount, '"' + String(j.desc || '').replace(/"/g, '""') + '"', j.status || 'منشور'].join(','))].join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })); a.download = 'Manual_Journals.csv'; a.click();
  };
  return (
    <div className="space-y-5 text-xs">
      <div style={{ display: mode === 'journals_only' ? 'none' : 'block' }} className="bg-white p-5 rounded-3xl border shadow-sm space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-3 border-b pb-3">
          <h3 className="text-base font-black text-blue-950">شجرة الحسابات ومراكز التكلفة (COA)</h3>
          <div className="flex flex-wrap items-center gap-2">
            <label className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-3 py-2 rounded-xl font-black cursor-pointer">📥 استيراد CSV<input type="file" accept=".csv" onChange={importCOACSV} className="hidden" /></label>
            <button type="button" onClick={exportCOAExcel} className="bg-emerald-600 text-white px-3 py-2 rounded-xl font-black">📤 Excel</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead><tr className="bg-slate-50 border-y text-slate-600"><th className="p-2.5">رقم</th><th className="p-2.5">الحساب</th><th className="p-2.5">التصنيف</th><th className="p-2.5">الختامي</th></tr></thead>
            <tbody className="divide-y">{coa.map((acc) => { const st = getAccountStats(acc.code); return (<tr key={acc.code} className="hover:bg-blue-50/40"><td className="p-2.5 font-mono font-black text-blue-900">{acc.code}</td><td className="p-2.5 font-bold">{acc.name}</td><td className="p-2.5">{acc.type}</td><td className="p-2.5 font-mono font-black">{st.closing.toLocaleString()} SAR</td></tr>); })}</tbody>
          </table>
        </div>
      </div>

      {mode !== 'tree_only' && (
        <div className="bg-white p-5 rounded-3xl border shadow-sm space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-2 border-b pb-3">
            <h3 className="text-base font-black text-blue-950">كل دفتر اليومية اليدوية ({journals.length})</h3>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setJeModal(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-black">+ جديد</button>
              <label className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl font-black cursor-pointer">📥 استيراد CSV<input type="file" accept=".csv" onChange={handleJeCsv} className="hidden" /></label>
              <button type="button" onClick={exportJeCsv} className="bg-slate-800 hover:bg-slate-900 text-white px-3.5 py-2 rounded-xl font-black">📤 تصدير CSV</button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead><tr className="bg-slate-50 border-y text-slate-600"><th className="p-2.5">التاريخ</th><th className="p-2.5">رقم دفتر اليومية</th><th className="p-2.5">رقم المرجع</th><th className="p-2.5">الحالة</th><th className="p-2.5">الملاحظات / البيان</th><th className="p-2.5">المبلغ (SAR)</th><th className="p-2.5 text-center">إجراء</th></tr></thead>
              <tbody className="divide-y">
                {[...journals].sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")) || String(b.id || "").localeCompare(String(a.id || ""))).map((j) => (
                  <tr key={j.id} className="hover:bg-blue-50/40">
                    <td className="p-2.5 font-mono">{j.date}</td>
                    <td className="p-2.5 font-mono font-bold text-blue-700">{j.id}</td>
                    <td className="p-2.5 font-mono text-slate-600">{j.ref || '-'}</td>
                    <td className="p-2.5"><span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">{j.status || 'منشور'}</span></td>
                    <td className="p-2.5 font-bold">{j.desc}</td>
                    <td className="p-2.5 font-mono font-black">SAR {Number(j.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                    <td className="p-2.5 text-center"><button type="button" onClick={() => setJournals((p) => p.filter((x) => x.id !== j.id))} className="text-rose-600 font-black">🗑️</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {jeModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4" onClick={() => setJeModal(false)}>
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-5xl max-h-[92vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center p-4 border-b bg-slate-50">
              <h3 className="text-base font-black text-slate-900">دفتر يومية جديد (Manual Journal)</h3>
              <button type="button" onClick={() => setJeModal(false)} className="px-3 py-1 rounded-lg bg-slate-200 hover:bg-rose-600 hover:text-white font-black">✕</button>
            </div>
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
                <div className="grid grid-cols-3 items-center gap-2"><label className="font-bold text-rose-600">التاريخ*</label><input type="date" value={jeHeader.date} onChange={(e) => setJeHeader({ ...jeHeader, date: e.target.value })} className="col-span-2 p-2 rounded-lg border font-mono" /></div>
                <div className="grid grid-cols-3 items-center gap-2"><label className="font-bold text-slate-700">رقم المرجع</label><input type="text" placeholder="رقم المرجع..." value={jeHeader.ref} onChange={(e) => setJeHeader({ ...jeHeader, ref: e.target.value })} className="col-span-2 p-2 rounded-lg border font-mono" /></div>
                <div className="grid grid-cols-3 items-start gap-2 md:col-span-2"><label className="font-bold text-rose-600 pt-2">ملاحظات*</label><textarea rows={2} placeholder="500 حرف كحد أقصى..." value={jeHeader.notes} onChange={(e) => setJeHeader({ ...jeHeader, notes: e.target.value })} className="col-span-2 p-2 rounded-lg border" /></div>
              </div>
              <div className="border rounded-xl overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead><tr className="bg-slate-100 border-b text-slate-700"><th className="p-2.5 w-1/4">الحساب *</th><th className="p-2.5 w-1/4">الوصف</th><th className="p-2.5 w-1/5">جهة اتصال / المشروع</th><th className="p-2.5">الأرصدة المدينة</th><th className="p-2.5">الأرصدة الدائنة</th><th className="p-2.5 w-8"></th></tr></thead>
                  <tbody className="divide-y">
                    {jeRows.map((row) => (
                      <tr key={row.id}>
                        <td className="p-2"><select value={row.accountCode} onChange={(e) => updJeRow(row.id, 'accountCode', e.target.value)} className="w-full p-2 rounded-lg border bg-white font-bold"><option value="">حدد حسابا...</option>{coa.map((c) => <option key={c.code} value={c.code}>{c.code} - {c.name}</option>)}</select></td>
                        <td className="p-2"><input type="text" placeholder="الوصف" value={row.desc} onChange={(e) => updJeRow(row.id, 'desc', e.target.value)} className="w-full p-2 rounded-lg border" /></td>
                        <td className="p-2"><select value={row.project} onChange={(e) => updJeRow(row.id, 'project', e.target.value)} className="w-full p-2 rounded-lg border bg-white"><option value="الإدارة العامة">الإدارة العامة</option>{projects.map((p, i) => <option key={i} value={p.name}>{p.name}</option>)}</select></td>
                        <td className="p-2"><input type="number" step="0.01" placeholder="0.00" value={row.debit} onChange={(e) => updJeRow(row.id, 'debit', e.target.value)} className="w-full p-2 rounded-lg border font-mono text-left" /></td>
                        <td className="p-2"><input type="number" step="0.01" placeholder="0.00" value={row.credit} onChange={(e) => updJeRow(row.id, 'credit', e.target.value)} className="w-full p-2 rounded-lg border font-mono text-left" /></td>
                        <td className="p-2 text-center">{jeRows.length > 2 && <button type="button" onClick={() => setJeRows((p) => p.filter((x) => x.id !== row.id))} className="text-rose-600 font-black">✕</button>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-wrap justify-between items-start gap-4">
                <button type="button" onClick={addJeRow} className="px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-black">+ Add New Row</button>
                <div className="bg-slate-50 border rounded-xl p-4 w-72 space-y-1.5 text-xs">
                  <div className="flex justify-between"><span>المجموع الفرعي:</span><span className="font-mono font-bold">{totDebit.toFixed(2)} | {totCredit.toFixed(2)}</span></div>
                  <div className="flex justify-between font-black text-sm border-t pt-1"><span>الإجمالي (SAR):</span><span className="font-mono">{totDebit.toFixed(2)} | {totCredit.toFixed(2)}</span></div>
                  <div className={`flex justify-between font-black pt-1 ${Math.abs(diff) < 0.01 ? 'text-emerald-600' : 'text-rose-600'}`}><span>الاختلاف (الفرق):</span><span className="font-mono">{diff.toFixed(2)}</span></div>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-4 border-t">
                <button type="button" onClick={() => saveMultiJournal('منشور')} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-black">حفظ ونشر</button>
                <button type="button" onClick={() => saveMultiJournal('مسودة')} className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-2.5 rounded-xl font-black">حفظ كمسودة</button>
                <button type="button" onClick={() => setJeModal(false)} className="bg-white border border-slate-300 text-slate-700 px-4 py-2.5 rounded-xl font-bold">إلغاء</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
