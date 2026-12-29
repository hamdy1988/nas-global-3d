import React, { useState, useEffect } from 'react';
import { Landmark, Upload, FileText, Trash2, Plus } from 'lucide-react';

export default function BankingAndDocs({ mode = 'banking' }) {
  const [banks, setBanks] = useState(() => {
    try { return JSON.parse(localStorage.getItem('nas_erp_banks_v1')) || [{ id: 1, name: 'مصرف الإنماء - الحساب الجاري', iban: 'SA88050000682000000001', balance: 0 }, { id: 2, name: 'مصرف الراجحي - نقاط البيع', iban: 'SA44800000006080100002', balance: 0 }, { id: 3, name: 'صندوق العهدة النقدية', iban: 'CASH-01', balance: 0 }]; }
    catch { return []; }
  });
  const [newBank, setNewBank] = useState({ name: '', iban: '', balance: 0 });
  const [docs, setDocs] = useState(() => {
    try { return JSON.parse(localStorage.getItem('nas_erp_docs_v1')) || []; }
    catch { return []; }
  });

  useEffect(() => { localStorage.setItem('nas_erp_banks_v1', JSON.stringify(banks)); }, [banks]);
  useEffect(() => { localStorage.setItem('nas_erp_docs_v1', JSON.stringify(docs)); }, [docs]);

  if (mode === 'banking') {
    const totalBank = banks.reduce((a, b) => a + Number(b.balance || 0), 0);
    return (
      <div className="space-y-4 text-xs">
        <div className="flex flex-wrap justify-between items-center gap-3 border-b pb-3">
          <div><h3 className="text-base font-black text-slate-900">نظرة عامة حول الأعمال المصرفية</h3><p className="text-slate-500">إدارة الحسابات البنكية والصناديق النقدية ومطابقة الأرصدة</p></div>
          <div className="bg-blue-50 border border-blue-200 px-4 py-2 rounded-xl text-left"><span className="text-[10px] text-blue-700 font-bold block">إجمالي الرصيد المصرفي</span><b className="text-sm font-black text-blue-950">SAR {totalBank.toLocaleString()}</b></div>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); if (!newBank.name) return; setBanks((p) => [...p, { id: Date.now(), ...newBank }]); setNewBank({ name: '', iban: '', balance: 0 }); }} className="grid grid-cols-1 md:grid-cols-4 gap-2 bg-slate-50 p-3 rounded-2xl border">
          <input type="text" required placeholder="اسم البنك / الصندوق *" value={newBank.name} onChange={(e) => setNewBank({ ...newBank, name: e.target.value })} className="p-2 rounded-lg border bg-white font-bold" />
          <input type="text" placeholder="رقم الآيبان IBAN" value={newBank.iban} onChange={(e) => setNewBank({ ...newBank, iban: e.target.value })} className="p-2 rounded-lg border bg-white font-mono" />
          <input type="number" step="0.01" placeholder="الرصيد الحالي" value={newBank.balance || ''} onChange={(e) => setNewBank({ ...newBank, balance: Number(e.target.value) })} className="p-2 rounded-lg border bg-white font-bold" />
          <button type="submit" className="bg-blue-600 text-white rounded-lg font-black p-2 flex items-center justify-center gap-1"><Plus className="w-3.5 h-3.5" /> إضافة حساب بنكي</button>
        </form>
        <table className="w-full text-right border-collapse">
          <thead><tr className="bg-slate-50 border-y text-slate-600"><th className="p-3">تفاصيل الحساب</th><th className="p-3">رقم الآيبان / المرجع</th><th className="p-3 text-center">الرصيد في النظام</th><th className="p-3 text-center">حذف</th></tr></thead>
          <tbody className="divide-y">{banks.map((b) => (<tr key={b.id} className="hover:bg-blue-50/40"><td className="p-3 font-bold flex items-center gap-2"><Landmark className="w-4 h-4 text-blue-600" />{b.name}</td><td className="p-3 font-mono text-slate-500">{b.iban || '-'}</td><td className="p-3 text-center font-black text-slate-900">SAR {Number(b.balance).toLocaleString()}</td><td className="p-3 text-center"><button onClick={() => setBanks((l) => l.filter((x) => x.id !== b.id))} className="text-rose-500"><Trash2 className="w-4 h-4 mx-auto" /></button></td></tr>))}</tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap justify-between items-center gap-3 border-b pb-3">
        <div><h3 className="text-base font-black text-slate-900">أرشيف المستندات والملفات السحابي</h3><p className="text-slate-500">حفظ العقود والفواتير الممسوحة ضوئيا ومرفقات المنشأة</p></div>
        <label className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-black cursor-pointer flex items-center gap-1.5"><Upload className="w-4 h-4" /> تحميل ملف (PDF / صورة)<input type="file" accept="image/*,.pdf" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => setDocs((p) => [{ id: Date.now(), name: f.name, date: new Date().toISOString().slice(0, 10), data: String(r.result) }, ...p]); r.readAsDataURL(f); e.target.value = ''; }} className="hidden" /></label>
      </div>
      <table className="w-full text-right border-collapse">
        <thead><tr className="bg-slate-50 border-y text-slate-600"><th className="p-3">اسم الملف</th><th className="p-3">تاريخ التحميل</th><th className="p-3 text-center">معاينة / حذف</th></tr></thead>
        <tbody className="divide-y">{docs.map((d) => (<tr key={d.id}><td className="p-3 font-bold flex items-center gap-2"><FileText className="w-4 h-4 text-blue-600" />{d.name}</td><td className="p-3 font-mono">{d.date}</td><td className="p-3 text-center flex justify-center gap-3"><a href={d.data} download={d.name} className="text-blue-600 font-bold underline">تحميل</a><button onClick={() => setDocs((l) => l.filter((x) => x.id !== d.id))} className="text-rose-500"><Trash2 className="w-4 h-4" /></button></td></tr>))}</tbody>
      </table>
    </div>
  );
}
