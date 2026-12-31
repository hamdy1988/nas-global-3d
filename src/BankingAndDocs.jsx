import React, { useState } from 'react';
import { Landmark, Wallet, Plus, ArrowLeftRight, FileCheck2, ShieldCheck, Upload } from 'lucide-react';

export default function BankingAndDocs({ mode = 'banking', coa = [], setCoa, getAccountStats, setJournals }) {
  const [bankForm, setBankForm] = useState({ name: '', type: 'Bank', opening: 0 });
  const [txForm, setTxForm] = useState({ fromCode: '', toCode: '', amount: '', note: '' });
  const [docs, setDocs] = useState(() => {
    try { return JSON.parse(localStorage.getItem('nas_docs_archive_v1')) || [
      { id: 1, title: 'السجل التجاري للمنشأة', type: 'مستند رسمي', date: '2026-01-01', size: '1.2 MB' },
      { id: 2, title: 'شهادة التسجيل في ضريبة القيمة المضافة ZATCA', type: 'شهادة ضريبية', date: '2026-01-01', size: '840 KB' }
    ]; } catch { return []; }
  });

  if (mode === 'banking') {
    const bankAndCashAccounts = coa.filter((a) => {
      const t = String(a.type || '').toLowerCase();
      const n = String(a.name || '').toLowerCase();
      if (t.includes('expense') || t.includes('مصروف') || n.includes('رسوم')) return false;
      return /cash|bank|نقد|بنك|مصرف|عهدة|صندوق|أموال|المبالغ|الإنماء/i.test(t + ' ' + n);
    });

    const rows = bankAndCashAccounts.map((acc) => {
      const stats = getAccountStats ? getAccountStats(acc.code) : { closing: Number(acc.balance || 0) };
      const isCash = /cash|نقد|عهدة|صندوق|أموال|المبالغ/i.test(String(acc.type + ' ' + acc.name)) && !/بنك|مصرف|الإنماء|البلاد|الجزيرة|الراجحي/i.test(String(acc.name));
      return { ...acc, closing: stats.closing, isCash };
    });

    const totalCash = rows.filter((r) => r.isCash).reduce((s, r) => s + r.closing, 0);
    const totalBank = rows.filter((r) => !r.isCash).reduce((s, r) => s + r.closing, 0);

    return (
      <div className="space-y-4 text-xs">
        <div className="flex flex-wrap justify-between items-center gap-3 bg-white border border-slate-200 p-4 rounded-2xl">
          <div>
            <h3 className="text-base font-black text-slate-900">نظرة عامة حول الأعمال المصرفية</h3>
            <p className="text-[11px] text-slate-500">تعديل مباشر للأرصدة الافتتاحية وتحويل الأموال بين البنوك والعهد ({rows.length} حساب نشط)</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl flex items-center gap-3">
              <div className="p-2 rounded-lg bg-slate-200 text-slate-700"><Wallet className="w-4 h-4" /></div>
              <div><span className="text-[10px] text-slate-500 block">رصيد النقدية والعهد</span><b className="text-sm font-black font-mono text-slate-900">SAR {totalCash.toLocaleString('en-US', { minimumFractionDigits: 2 })}</b></div>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-xl flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-600 text-white"><Landmark className="w-4 h-4" /></div>
              <div><span className="text-[10px] text-emerald-700 block">الرصيد المصرفي (البنوك)</span><b className="text-sm font-black font-mono text-emerald-900">SAR {totalBank.toLocaleString('en-US', { minimumFractionDigits: 2 })}</b></div>
            </div>
          </div>
        </div>

        {setJournals && (
          <form onSubmit={(e) => {
            e.preventDefault();
            const amt = Number(txForm.amount);
            if (!txForm.fromCode || !txForm.toCode || txForm.fromCode === txForm.toCode || amt <= 0) return alert('يرجى اختيار حسابين مختلفين ومبلغ صحيح');
            const fromName = rows.find((x) => x.code === txForm.fromCode)?.name || txForm.fromCode;
            const toName = rows.find((x) => x.code === txForm.toCode)?.name || txForm.toCode;
            setJournals((p) => [{ id: Date.now(), date: new Date().toISOString().slice(0, 10), costCenter: 'الإدارة العامة', debitCode: txForm.toCode, creditCode: txForm.fromCode, amount: amt, desc: 'تحويل بنكي/عهدة من ' + fromName + ' إلى ' + toName + (txForm.note ? ' - ' + txForm.note : '') }, ...p]);
            setTxForm({ fromCode: '', toCode: '', amount: '', note: '' });
            alert('✓ تم تسجيل التحويل البنكي وتحديث الأرصدة فورا!');
          }} className="grid grid-cols-1 md:grid-cols-5 gap-2 bg-blue-50/70 p-3 rounded-2xl border border-blue-200 items-center">
            <select value={txForm.fromCode} onChange={(e) => setTxForm({ ...txForm, fromCode: e.target.value })} className="p-2 rounded-xl border bg-white font-bold"><option value="">من حساب (المحول)...</option>{rows.map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}</select>
            <select value={txForm.toCode} onChange={(e) => setTxForm({ ...txForm, toCode: e.target.value })} className="p-2 rounded-xl border bg-white font-bold"><option value="">إلى حساب (المستلم)...</option>{rows.map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}</select>
            <input type="number" step="0.01" placeholder="المبلغ (SAR) *" value={txForm.amount} onChange={(e) => setTxForm({ ...txForm, amount: e.target.value })} className="p-2 rounded-xl border bg-white font-mono font-bold" />
            <input type="text" placeholder="ملاحظة التحويل" value={txForm.note} onChange={(e) => setTxForm({ ...txForm, note: e.target.value })} className="p-2 rounded-xl border bg-white" />
            <button type="submit" className="bg-slate-900 hover:bg-slate-800 text-white py-2 px-3 rounded-xl font-black flex items-center justify-center gap-1"><ArrowLeftRight className="w-3.5 h-3.5" /> تنفيذ التحويل</button>
          </form>
        )}

        <form onSubmit={(e) => {
          e.preventDefault();
          if (!bankForm.name.trim() || !setCoa) return;
          const nextCode = String(Math.max(1170, ...coa.map((c) => Number(c.code) || 0)) + 1);
          setCoa((p) => [...p, { code: nextCode, name: bankForm.name.trim(), type: bankForm.type, balance: Number(bankForm.opening) || 0 }]);
          setBankForm({ name: '', type: 'Bank', opening: 0 });
        }} className="grid grid-cols-1 md:grid-cols-4 gap-2 bg-slate-50 p-3 rounded-2xl border">
          <input type="text" required placeholder="اسم البنك أو الصندوق الجديد *" value={bankForm.name} onChange={(e) => setBankForm({ ...bankForm, name: e.target.value })} className="p-2 rounded-xl border bg-white font-bold" />
          <select value={bankForm.type} onChange={(e) => setBankForm({ ...bankForm, type: e.target.value })} className="p-2 rounded-xl border bg-white font-bold"><option value="Bank">حساب بنكي (Bank)</option><option value="Cash">صندوق نقدي / عهدة (Cash)</option></select>
          <input type="number" step="0.01" placeholder="الرصيد الافتتاحي" value={bankForm.opening || ''} onChange={(e) => setBankForm({ ...bankForm, opening: Number(e.target.value) })} className="p-2 rounded-xl border bg-white font-mono" />
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black flex items-center justify-center gap-1"><Plus className="w-4 h-4" /> إضافة بنك / صندوق</button>
        </form>
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <table className="w-full text-right border-collapse">
            <thead><tr className="bg-slate-50 border-b text-slate-500 text-[11px]"><th className="p-3">تفاصيل الحساب</th><th className="p-3 text-center">رمز الحساب</th><th className="p-3 text-center">النوع</th><th className="p-3 text-center">الرصيد الافتتاحي (تعديل مباشر)</th><th className="p-3 text-center">الرصيد الختامي في النظام</th></tr></thead>
            <tbody className="divide-y">
              {rows.map((r) => (
                <tr key={r.code} className="hover:bg-blue-50/40">
                  <td className="p-3.5 font-black text-blue-700 flex items-center gap-2.5">
                    <span className={`p-1.5 rounded-lg ${r.isCash ? 'bg-amber-50 text-amber-700' : 'bg-blue-50 text-blue-700'}`}>{r.isCash ? <Wallet className="w-4 h-4" /> : <Landmark className="w-4 h-4" />}</span>
                    <span>{r.name}</span>
                  </td>
                  <td className="p-3.5 text-center font-mono text-slate-500">{r.code}</td>
                  <td className="p-3.5 text-center"><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${r.isCash ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'}`}>{r.isCash ? 'نقدية / عهدة' : 'حساب بنكي'}</span></td>
                  <td className="p-3.5 text-center">
                    {setCoa && <input type="number" step="0.01" value={Number(r.balance || 0)} onChange={(e) => { const v = Number(e.target.value); setCoa((p) => p.map((x) => x.code === r.code ? { ...x, balance: v } : x)); }} className="w-32 p-1.5 rounded-lg border border-slate-300 text-center font-mono font-bold bg-slate-50 focus:bg-white focus:border-blue-500 outline-none" />}
                  </td>
                  <td className={`p-3.5 text-center font-black font-mono ${r.closing < 0 ? 'text-rose-600' : 'text-slate-900'}`}>SAR {r.closing.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 text-xs">
      <div className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl border">
        <div><h3 className="font-black text-sm text-slate-900">أرشيف المستندات السحابي (Documents)</h3><p className="text-[11px] text-slate-500">حفظ السجلات التجارية الشهادات الضريبية والعقود</p></div>
        <label className="bg-blue-600 text-white px-4 py-2 rounded-xl font-black cursor-pointer inline-flex items-center gap-1"><Upload className="w-3.5 h-3.5" /> رفع مستند<input type="file" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const next = [{ id: Date.now(), title: f.name, type: 'مرفق رسمي', date: new Date().toISOString().slice(0, 10), size: Math.max(1, Math.round(f.size / 1024)) + ' KB' }, ...docs]; setDocs(next); localStorage.setItem('nas_docs_archive_v1', JSON.stringify(next)); }} className="hidden" /></label>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {docs.map((d) => (
          <div key={d.id} className="bg-white border rounded-2xl p-4 flex justify-between items-center">
            <div className="flex items-center gap-3"><FileCheck2 className="w-5 h-5 text-emerald-600" /><div><div className="font-black text-slate-900">{d.title}</div><div className="text-[10px] text-slate-500">{d.type} • {d.date} • {d.size}</div></div></div>
            <ShieldCheck className="w-4 h-4 text-blue-600" />
          </div>
        ))}
      </div>
    </div>
  );
}
