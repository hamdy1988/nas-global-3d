import React, { useState } from 'react';
import { Plus, Trash2, X, FileCheck2 } from 'lucide-react';

export default function FullInvoiceBuilder({ onClose, onSave, customers = [], catalogItems = [], nextNo }) {
  const [projects] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_imported_projects_v1') || '[]'); } catch { return []; } });
  const [form, setForm] = useState({
    invNo: nextNo,
    date: new Date().toISOString().slice(0, 10),
    dueDate: new Date().toISOString().slice(0, 10),
    client: '',
    project: '',
    status: 'غير مدفوعة',
    discountPct: 0,
    notes: 'شكرا لتعاملكم معنا.',
    items: [{ desc: '', qty: 1, price: 0 }]
  });

  const addRow = () => setForm((p) => ({ ...p, items: [...p.items, { desc: '', qty: 1, price: 0 }] }));
  const delRow = (idx) => setForm((p) => ({ ...p, items: p.items.filter((_, i) => i !== idx) }));
  const updateRow = (idx, field, val) => setForm((p) => ({
    ...p,
    items: p.items.map((it, i) => {
      if (i !== idx) return it;
      if (field === 'catalogSelect') {
        const found = catalogItems.find((c) => c.name === val);
        return found ? { ...it, desc: found.name, price: Number(found.rate || 0) } : { ...it, desc: val };
      }
      return { ...it, [field]: val };
    })
  }));

  const subTotal = form.items.reduce((a, b) => a + (Number(b.qty) || 0) * (Number(b.price) || 0), 0);
  const discVal = +(subTotal * ((Number(form.discountPct) || 0) / 100)).toFixed(2);
  const net = +(subTotal - discVal).toFixed(2);
  const vat = +(net * 0.15).toFixed(2);
  const grandTotal = +(net + vat).toFixed(2);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.client.trim()) return alert('يرجى اختيار أو كتابة اسم العميل');
    const cleanItems = form.items.map((it) => ({
      desc: it.desc || 'بند مبيعات',
      qty: Number(it.qty) || 1,
      price: +((Number(it.price) || 0) * (1 - (Number(form.discountPct) || 0) / 100)).toFixed(2)
    }));
    onSave({
      id: form.invNo.trim() || nextNo,
      date: form.date,
      project: form.project || 'عام',
      client: form.client.trim(),
      status: form.status,
      items: cleanItems
    });
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5 text-xs">
      <div className="flex justify-between items-center border-b pb-3">
        <div className="flex items-center gap-2"><FileCheck2 className="w-5 h-5 text-blue-600" /><h3 className="text-base font-black text-slate-900">فاتورة ضريبية جديدة (ZATCA)</h3></div>
        <button type="button" onClick={onClose} className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-100 text-slate-700"><X className="w-4 h-4" /></button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-2xl border">
          <div>
            <label className="font-bold text-slate-600 block mb-1">اسم العميل *</label>
            <input type="text" list="z-cust-list" required placeholder="اختر أو اكتب العميل..." value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })} className="w-full p-2 rounded-lg border bg-white font-bold" />
            <datalist id="z-cust-list">{customers.map((c) => <option key={c.id} value={c.name} />)}</datalist>
          </div>
          <div>
            <label className="font-bold text-slate-600 block mb-1">رقم الفاتورة #</label>
            <input type="text" value={form.invNo} onChange={(e) => setForm({ ...form, invNo: e.target.value })} className="w-full p-2 rounded-lg border bg-white font-mono font-bold" />
          </div>
          <div>
            <label className="font-bold text-slate-600 block mb-1">المشروع / مركز التكلفة</label>
            <input type="text" list="z-proj-list" placeholder="اختر المشروع..." value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} className="w-full p-2 rounded-lg border bg-white font-bold" />
            <datalist id="z-proj-list">{projects.map((p, i) => <option key={i} value={p.name} />)}</datalist>
          </div>
          <div>
            <label className="font-bold text-slate-600 block mb-1">تاريخ الفاتورة وحالتها</label>
            <div className="flex gap-1.5">
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-1/2 p-2 rounded-lg border bg-white font-mono" />
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-1/2 p-2 rounded-lg border bg-white font-bold">
                <option value="غير مدفوعة">غير مدفوعة</option>
                <option value="مدفوعة">مدفوعة</option>
              </select>
            </div>
          </div>
        </div>

        <div className="border rounded-2xl overflow-hidden">
          <table className="w-full text-right border-collapse">
            <thead><tr className="bg-slate-100 border-b text-slate-700"><th className="p-2.5">تفاصيل الصنف / الخدمة</th><th className="p-2.5 w-24 text-center">الكمية</th><th className="p-2.5 w-32 text-center">السعر (SAR)</th><th className="p-2.5 w-32 text-center">المبلغ</th><th className="p-2.5 w-10"></th></tr></thead>
            <tbody className="divide-y">
              {form.items.map((it, idx) => (
                <tr key={idx}>
                  <td className="p-2">
                    <input type="text" list="z-items-list" required placeholder="اكتب الوصف أو اختر صنفا..." value={it.desc} onChange={(e) => updateRow(idx, 'catalogSelect', e.target.value)} className="w-full p-2 rounded-lg border font-bold" />
                    <datalist id="z-items-list">{catalogItems.map((ci) => <option key={ci.id} value={ci.name} />)}</datalist>
                  </td>
                  <td className="p-2"><input type="number" step="0.01" min="0.01" value={it.qty} onChange={(e) => updateRow(idx, 'qty', e.target.value)} className="w-full p-2 rounded-lg border text-center font-bold" /></td>
                  <td className="p-2"><input type="number" step="0.01" value={it.price} onChange={(e) => updateRow(idx, 'price', e.target.value)} className="w-full p-2 rounded-lg border text-center font-bold" /></td>
                  <td className="p-2 text-center font-black text-slate-900">{((Number(it.qty) || 0) * (Number(it.price) || 0)).toLocaleString()}</td>
                  <td className="p-2 text-center">{form.items.length > 1 && <button type="button" onClick={() => delRow(idx)} className="text-rose-500"><Trash2 className="w-4 h-4" /></button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-2.5 bg-slate-50 border-t"><button type="button" onClick={addRow} className="text-blue-700 font-black flex items-center gap-1"><Plus className="w-4 h-4" /> إضافة سطر جديد</button></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <div><label className="font-bold text-slate-600 block mb-1">ملاحظات العميل</label><textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full p-2.5 rounded-xl border bg-slate-50" /></div>
          <div className="bg-slate-50 p-4 rounded-2xl border space-y-2">
            <div className="flex justify-between"><span>المجموع الفرعي:</span><b>SAR {subTotal.toLocaleString()}</b></div>
            <div className="flex justify-between items-center"><span>الخصم (%):</span><input type="number" min="0" max="100" value={form.discountPct} onChange={(e) => setForm({ ...form, discountPct: e.target.value })} className="w-20 p-1 rounded border bg-white text-center font-bold" /></div>
            <div className="flex justify-between"><span>ضريبة القيمة المضافة (15%):</span><b>SAR {vat.toLocaleString()}</b></div>
            <div className="flex justify-between text-base font-black text-blue-950 border-t pt-2"><span>الإجمالي النهائي:</span><span>SAR {grandTotal.toLocaleString()}</span></div>
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-black">حفظ وإصدار الفاتورة الضريبية</button>
          <button type="button" onClick={onClose} className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 py-2.5 rounded-xl font-bold">إلغاء</button>
        </div>
      </form>
    </div>
  );
}
