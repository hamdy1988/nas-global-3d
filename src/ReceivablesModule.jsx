import React, { useState } from 'react';
import { Printer, Trash2 } from 'lucide-react';

export default function ReceivablesModule({ orgName, companyVat, costCenterLabel, invoices, customers, projects, receipts, setReceipts, creditNotes, setCreditNotes }) {
  const [subTab, setSubTab] = useState('receipts');
  const [newRec, setNewRec] = useState({ date: new Date().toISOString().slice(0, 10), client: '', invoiceId: '', project: '', amount: 0, method: 'تحويل بنكي', ref: '' });
  const [newCn, setNewCn] = useState({ date: new Date().toISOString().slice(0, 10), client: '', invoiceId: '', reason: '', netAmount: 0 });

  const printReceipt = (r) => {
    const w = window.open('', '_blank');
    w.document.write(`<html dir="rtl"><body style="font-family:Tahoma;padding:18mm;border:2px solid #1e3a8a;margin:10mm"><h2>${orgName} (${companyVat})</h2><h3>سند قبض عميل (Receipt Voucher)</h3><p><b>رقم السند:</b> ${r.id} | <b>التاريخ:</b> ${r.date}</p><p><b>استلمنا من السادة:</b> ${r.client}</p><p><b>مبلغ وقدره:</b> ${Number(r.amount).toLocaleString()} ر.س | <b>طريقة الدفع:</b> ${r.method} (${r.ref || '-'})</p><p><b>مقابل الفاتورة / البيان:</b> ${r.invoiceId || 'دفعة تحت الحساب'} - ${r.project || ''}</p><script>window.onload=function(){window.print();}</script></body></html>`);
    w.document.close();
  };
  return (
    <div className="space-y-4 text-xs">
      <div className="flex gap-2 border-b pb-3">
        <button type="button" onClick={() => setSubTab('receipts')} className={`px-4 py-2 rounded-xl font-black ${subTab === 'receipts' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}>سندات القبض ({receipts.length})</button>
        <button type="button" onClick={() => setSubTab('credits')} className={`px-4 py-2 rounded-xl font-black ${subTab === 'credits' ? 'bg-amber-500 text-slate-950' : 'bg-slate-100 text-slate-700'}`}>إشعارات الدائن والمرتجعات ({creditNotes.length})</button>
      </div>

      {subTab === 'receipts' && (
        <div className="space-y-4">
          <form onSubmit={(e) => { e.preventDefault(); if (!newRec.client || !newRec.amount) return; setReceipts((p) => [{ id: `RV-${Date.now().toString().slice(-5)}`, ...newRec, amount: Number(newRec.amount) }, ...p]); setNewRec({ date: new Date().toISOString().slice(0, 10), client: '', invoiceId: '', project: '', amount: 0, method: 'تحويل بنكي', ref: '' }); }} className="grid grid-cols-1 md:grid-cols-7 gap-2 bg-blue-50/70 p-3 rounded-2xl border border-blue-200">
            <input type="date" value={newRec.date} onChange={(e) => setNewRec({ ...newRec, date: e.target.value })} className="p-2 rounded-lg border bg-white font-bold" />
            <input type="text" list="rec-clients" required placeholder="اسم العميل *" value={newRec.client} onChange={(e) => setNewRec({ ...newRec, client: e.target.value })} className="p-2 rounded-lg border bg-white font-bold" />
            <datalist id="rec-clients">{[...new Set([...customers.map((c) => c.name), ...invoices.map((i) => i.client)])].map((nm, i) => <option key={i} value={nm} />)}</datalist>
            <select value={newRec.invoiceId} onChange={(e) => setNewRec({ ...newRec, invoiceId: e.target.value })} className="p-2 rounded-lg border bg-white font-bold"><option value="">-- الفاتورة (اختياري) --</option>{invoices.map((i) => <option key={i.id} value={i.id}>{i.id} ({i.client})</option>)}</select>
            <select value={newRec.project} onChange={(e) => setNewRec({ ...newRec, project: e.target.value })} className="p-2 rounded-lg border bg-white"><option value="">-- {costCenterLabel} --</option>{projects.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}</select>
            <input type="number" step="0.01" required placeholder="المبلغ المحصل" value={newRec.amount || ''} onChange={(e) => setNewRec({ ...newRec, amount: Number(e.target.value) || 0 })} className="p-2 rounded-lg border bg-white font-bold" />
            <select value={newRec.method} onChange={(e) => setNewRec({ ...newRec, method: e.target.value })} className="p-2 rounded-lg border bg-white font-bold"><option value="تحويل بنكي">تحويل بنكي</option><option value="نقدي">نقدي</option><option value="شبكة / مدى">شبكة / مدى</option></select>
            <button type="submit" className="bg-blue-600 text-white rounded-lg font-black p-2">+ سند قبض</button>
          </form>
          <table className="w-full text-right border-collapse">
            <thead><tr className="bg-slate-50 border-y text-slate-600"><th className="p-3">رقم السند</th><th className="p-3">التاريخ</th><th className="p-3">العميل</th><th className="p-3">الفاتورة</th><th className="p-3">الطريقة</th><th className="p-3 text-center">المبلغ</th><th className="p-3 text-center">إجراءات</th></tr></thead>
            <tbody className="divide-y">{receipts.map((r) => (<tr key={r.id} className="hover:bg-blue-50/40"><td className="p-3 font-mono font-bold text-blue-700">{r.id}</td><td className="p-3 font-mono">{r.date}</td><td className="p-3 font-bold">{r.client}</td><td className="p-3 font-mono">{r.invoiceId || 'دفعة عامة'}</td><td className="p-3">{r.method}</td><td className="p-3 text-center font-black text-emerald-700">{Number(r.amount).toLocaleString()} ر.س</td><td className="p-3 text-center flex justify-center gap-2"><button onClick={() => printReceipt(r)} className="text-blue-700"><Printer className="w-4 h-4" /></button><button onClick={() => setReceipts((l) => l.filter((x) => x.id !== r.id))} className="text-rose-500"><Trash2 className="w-4 h-4" /></button></td></tr>))}</tbody>
          </table>
        </div>
      )}
      {subTab === 'credits' && (
        <div className="space-y-4">
          <form onSubmit={(e) => { e.preventDefault(); if (!newCn.client || !newCn.netAmount) return; const net = Number(newCn.netAmount); setCreditNotes((p) => [{ id: `CN-${Date.now().toString().slice(-5)}`, ...newCn, netAmount: net, vatAmount: +(net * 0.15).toFixed(2) }, ...p]); setNewCn({ date: new Date().toISOString().slice(0, 10), client: '', invoiceId: '', reason: '', netAmount: 0 }); }} className="grid grid-cols-1 md:grid-cols-6 gap-2 bg-amber-50 p-3 rounded-2xl border border-amber-200">
            <input type="date" value={newCn.date} onChange={(e) => setNewCn({ ...newCn, date: e.target.value })} className="p-2 rounded-lg border bg-white font-bold" />
            <input type="text" list="rec-clients" required placeholder="اسم العميل *" value={newCn.client} onChange={(e) => setNewCn({ ...newCn, client: e.target.value })} className="p-2 rounded-lg border bg-white font-bold" />
            <select value={newCn.invoiceId} onChange={(e) => setNewCn({ ...newCn, invoiceId: e.target.value })} className="p-2 rounded-lg border bg-white"><option value="">-- الفاتورة المرتجعة --</option>{invoices.map((i) => <option key={i.id} value={i.id}>{i.id}</option>)}</select>
            <input type="text" required placeholder="سبب الإشعار / المرتجع" value={newCn.reason} onChange={(e) => setNewCn({ ...newCn, reason: e.target.value })} className="p-2 rounded-lg border bg-white font-bold" />
            <input type="number" step="0.01" required placeholder="المبلغ قبل الضريبة" value={newCn.netAmount || ''} onChange={(e) => setNewCn({ ...newCn, netAmount: Number(e.target.value) || 0 })} className="p-2 rounded-lg border bg-white font-bold" />
            <button type="submit" className="bg-amber-500 text-slate-950 rounded-lg font-black p-2">+ إشعار دائن</button>
          </form>
          <table className="w-full text-right border-collapse">
            <thead><tr className="bg-slate-50 border-y text-slate-600"><th className="p-3">رقم الإشعار</th><th className="p-3">التاريخ</th><th className="p-3">العميل</th><th className="p-3">السبب</th><th className="p-3 text-center">الصافي</th><th className="p-3 text-center">الضريبة 15%</th><th className="p-3 text-center">حذف</th></tr></thead>
            <tbody className="divide-y">{creditNotes.map((c) => (<tr key={c.id}><td className="p-3 font-mono font-bold text-amber-700">{c.id}</td><td className="p-3 font-mono">{c.date}</td><td className="p-3 font-bold">{c.client}</td><td className="p-3">{c.reason}</td><td className="p-3 text-center">{Number(c.netAmount).toLocaleString()}</td><td className="p-3 text-center font-bold">{Number(c.vatAmount).toLocaleString()}</td><td className="p-3 text-center"><button onClick={() => setCreditNotes((l) => l.filter((x) => x.id !== c.id))} className="text-rose-500"><Trash2 className="w-4 h-4 mx-auto" /></button></td></tr>))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
