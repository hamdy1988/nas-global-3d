import React, { useState } from 'react';
import { X } from 'lucide-react';

export default function FullBillBuilder({ onClose, onSave, vendors = [], customers = [], projects = [], invoices = [], bills = [], coa = [], nextNo, initialData = null, prefillSupplier = "" }) {
  const [form, setForm] = useState(initialData ? {
    supplier: initialData.supplier || '',
    billNo: initialData.id || nextNo,
    date: initialData.date || new Date().toISOString().slice(0, 10),
    dueDate: initialData.date || new Date().toISOString().slice(0, 10),
    terms: 'المستحق عند الاستلام',
    clientOwner: initialData.clientOwner || '',
    project: initialData.project || '',
    attachmentName: initialData.attachmentName || '',
    attachmentData: initialData.attachmentData || '',
    items: initialData.rawItems || [{ desc: initialData.desc || '', qty: 1, price: Number(initialData.netAmount || 0), taxRate: Number(initialData.vatAmount) > 0 ? 15 : 0 }]
  } : {
    supplier: prefillSupplier || '', billNo: nextNo, date: new Date().toISOString().slice(0, 10), dueDate: new Date().toISOString().slice(0, 10),
    terms: 'المستحق عند الاستلام', clientOwner: '', project: '', attachmentName: '', attachmentData: '',
    items: [{ desc: '', qty: 1, price: 0, taxRate: 15 }]
  });

  let imp = []; try { imp = JSON.parse(localStorage.getItem('nas_imported_projects_v1') || '[]'); } catch {}
  const allProjs = [
    ...imp.map((x) => ({ name: (!/^\d{8,}$/.test(String(x.name || '').trim()) ? x.name : (x.client && x.client !== '-' ? x.client : '')), client: String(x.client || '').trim() })),
    ...projects.map((p) => ({ name: p.name, client: String(p.client || '').trim() })),
    ...invoices.map((i) => ({ name: i.project, client: String(i.client || '').trim() }))
  ].filter((x) => x.name && x.name !== 'عام' && x.name !== 'مستورد' && !/^\d{8,}$/.test(String(x.name).trim()));

  const filteredProjs = Array.from(new Set(
    allProjs.filter((p) => !form.clientOwner || p.client === form.clientOwner || p.name.includes(form.clientOwner)).map((p) => p.name)
  ));

  const selectedVendorObj = vendors.find((v) => (v.name || "").trim() === (form.supplier || "").trim());
  const sub = +form.items.reduce((a, b) => a + Number(b.qty || 0) * Number(b.price || 0), 0).toFixed(2);
  const vat = +form.items.reduce((a, b) => a + (Number(b.qty || 0) * Number(b.price || 0) * ((Number(b.taxRate ?? 15)) / 100)), 0).toFixed(2);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-xs text-xs">
      <div className="p-6 space-y-5">
        <div className="flex justify-between items-center border-b pb-3"><h2 className="text-lg font-black text-slate-900">{initialData ? 'تعديل فاتورة شراء #' + initialData.id : 'فاتورة شراء جديدة'}</h2><button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100"><X className="w-5 h-5" /></button></div>
        <div className="bg-[#f8f9fb] p-4 rounded-xl border grid grid-cols-1 md:grid-cols-12 items-center gap-3">
          <label className="md:col-span-2 font-bold text-rose-600">اسم المورد*</label>
          <div className="md:col-span-7"><input type="text" list="fb-vnd-dl" required placeholder="اختر أو أضف موردا..." value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} className="w-full p-2.5 rounded-lg border border-blue-400 bg-white font-bold" /><datalist id="fb-vnd-dl">{vendors.map((v) => <option key={v.id} value={v.name} />)}</datalist>{selectedVendorObj && <div className="mt-1.5 text-[11px] text-emerald-700 font-bold">✓ المعاملة الضريبية: مسجل في ضريبة القيمة المضافة {selectedVendorObj.vat ? `| الرقم الضريبي: ${selectedVendorObj.vat}` : ""}</div>}</div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-3 max-w-4xl">
          <div className="grid grid-cols-3 items-center gap-2"><label className="text-rose-600 font-bold">رقم الفاتورة*</label><input type="text" value={form.billNo} onChange={(e) => setForm({ ...form, billNo: e.target.value })} className="col-span-2 p-2 rounded-lg border font-mono font-bold" /></div>
          <div className="grid grid-cols-3 items-center gap-2"><label className="text-slate-600 font-bold">شروط الدفع</label><select value={form.terms} onChange={(e) => setForm({ ...form, terms: e.target.value })} className="col-span-2 p-2 rounded-lg border bg-white font-bold"><option>المستحق عند الاستلام</option><option>صافي 15 يوم</option><option>صافي 30 يوم</option></select></div>
          <div className="grid grid-cols-3 items-center gap-2"><label className="text-rose-600 font-bold">تاريخ الفاتورة*</label><input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="col-span-2 p-2 rounded-lg border font-mono" /></div>
          <div className="grid grid-cols-3 items-center gap-2"><label className="text-slate-600 font-bold">تاريخ الاستحقاق</label><input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="col-span-2 p-2 rounded-lg border font-mono" /></div>
          <div className="grid grid-cols-3 items-center gap-2">
            <label className="text-blue-700 font-bold">العميل / المالك</label>
            <select value={form.clientOwner} onChange={(e) => setForm({ ...form, clientOwner: e.target.value, project: '' })} className="col-span-2 p-2 rounded-lg border border-blue-300 bg-blue-50/40 font-bold">
              <option value="">-- كل العملاء --</option>
              {customers.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-3 items-center gap-2">
            <label className="text-slate-700 font-bold">المشروع التابع له</label>
            <select value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} className="col-span-2 p-2 rounded-lg border bg-white font-bold">
              <option value="">-- اختر المشروع ({filteredProjs.length}) --</option>
              {filteredProjs.map((pr, i) => <option key={i} value={pr}>{pr}</option>)}
            </select>
          </div>
        </div>
        <div className="border rounded-xl overflow-hidden">
          <div className="bg-[#f8f9fb] px-4 py-2 border-b font-black">جدول العناصر والضريبة</div>
          <table className="w-full text-right border-collapse">
            <thead><tr className="bg-slate-50 border-b text-slate-500"><th className="p-2.5">تفاصيل العنصر</th><th className="p-2.5 w-48">الحساب (شجرة الحسابات)</th><th className="p-2.5 w-24 text-center">الكمية</th><th className="p-2.5 w-28 text-center">السعر</th><th className="p-2.5 w-28 text-center">الضريبة</th><th className="p-2.5 w-28 text-center">الإجمالي</th><th className="p-2.5 w-8"></th></tr></thead>
            <tbody className="divide-y">{form.items.map((it, idx) => {
              const rSub = Number(it.qty || 0) * Number(it.price || 0);
              const rTot = rSub * (1 + ((Number(it.taxRate ?? 15)) / 100));
              return (<tr key={idx}>
                <td className="p-2"><input type="text" required placeholder="اكتب اسم المادة أو الخدمة..." value={it.desc} onChange={(e) => setForm({ ...form, items: form.items.map((x, i) => i === idx ? { ...x, desc: e.target.value } : x) })} className="w-full p-2 rounded border font-bold" /></td>
                <td className="p-2"><select value={it.accountCode || ""} onChange={(e) => setForm({ ...form, items: form.items.map((x, i) => i === idx ? { ...x, accountCode: e.target.value } : x) })} className="w-full p-2 rounded border bg-white font-bold text-slate-800"><option value="">-- اختر الحساب --</option>{coa.map((c) => <option key={c.code} value={c.code}>{c.name} ({c.type})</option>)}</select></td><td className="p-2"><input type="number" step="0.01" value={it.qty} onChange={(e) => setForm({ ...form, items: form.items.map((x, i) => i === idx ? { ...x, qty: Number(e.target.value) } : x) })} className="w-full p-2 rounded border text-center font-mono" /></td>
                <td className="p-2"><input type="number" step="0.01" value={it.price} onChange={(e) => setForm({ ...form, items: form.items.map((x, i) => i === idx ? { ...x, price: Number(e.target.value) } : x) })} className="w-full p-2 rounded border text-center font-mono" /></td>
                <td className="p-2"><select value={it.taxRate ?? 15} onChange={(e) => setForm({ ...form, items: form.items.map((x, i) => i === idx ? { ...x, taxRate: Number(e.target.value) } : x) })} className="w-full p-2 rounded border bg-white text-center font-bold"><option value={15}>ضريبة 15%</option><option value={0}>معفى 0%</option></select></td>
                <td className="p-2 text-center font-mono font-black">{rTot.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                <td className="p-2 text-center">{form.items.length > 1 && <button type="button" onClick={() => setForm({ ...form, items: form.items.filter((_, i) => i !== idx) })} className="text-rose-500">✕</button>}</td>
              </tr>);
            })}</tbody>
          </table>
          <div className="p-3 bg-slate-50 border-t"><button type="button" onClick={() => setForm({ ...form, items: [...form.items, { desc: '', qty: 1, price: 0, taxRate: 15 }] })} className="text-blue-600 font-black">+ إضافة سطر جديد</button></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div><label className="font-bold text-slate-700 block mb-1">إرفاق ملف الفاتورة (PDF / صورة)</label><input type="file" accept="image/*,.pdf" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => setForm((p) => ({ ...p, attachmentName: f.name, attachmentData: String(r.result) })); r.readAsDataURL(f); }} /></div>
          <div className="bg-[#f8f9fb] p-4 rounded-2xl border space-y-2">
            <div className="flex justify-between"><span>المجموع الفرعي:</span><b className="font-mono">{sub.toLocaleString('en-US', { minimumFractionDigits: 2 })} SAR</b></div>
            <div className="flex justify-between"><span>إجمالي الضريبة:</span><b className="font-mono">{vat.toLocaleString('en-US', { minimumFractionDigits: 2 })} SAR</b></div>
            <div className="flex justify-between text-base font-black text-slate-900 border-t pt-2"><span>الإجمالي شامل الضريبة (SAR):</span><span className="font-mono">{(sub + vat).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span></div>
          </div>
        </div>
      </div>
      <div className="bg-slate-50 border-t px-6 py-3.5 rounded-b-2xl flex gap-2">
        <button type="button" onClick={() => { if (!form.supplier.trim()) return alert('يرجى إدخال اسم المورد'); onSave({ id: form.billNo.trim() || nextNo, date: form.date, clientOwner: form.clientOwner, project: form.project || 'عام', supplier: form.supplier.trim(), desc: form.items.map((x) => x.desc).filter(Boolean).join(' + ') || 'مشتريات', netAmount: sub, vatAmount: vat, attachmentName: form.attachmentName, attachmentData: form.attachmentData, rawItems: form.items }); }} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-black">حفظ فاتورة الشراء</button>
        <button type="button" onClick={onClose} className="bg-white border px-5 py-2 rounded-lg font-bold">إلغاء</button>
      </div>
    </div>
  );
}
