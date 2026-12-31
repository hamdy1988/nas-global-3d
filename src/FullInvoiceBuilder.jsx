import React, { useState } from 'react';
import { Plus, X, Search, Upload, FileText } from 'lucide-react';

export default function FullInvoiceBuilder({ onClose, onSave, customers = [], catalogItems = [], nextNo, initialData = null, prefillClient = "" }) {
  const [projects] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_imported_projects_v1') || '[]'); } catch { return []; } });
  const cleanProjects = Array.from(new Set(projects.map((x) => (!/^\d{8,}$/.test(String(x.name || '').trim()) ? x.name : (x.client && x.client !== '-' ? x.client : ''))).filter((v) => v && v !== 'عام' && !/^\d{8,}$/.test(String(v)))));

  const [form, setForm] = useState(initialData ? { client: initialData.client || '', invNo: initialData.id || nextNo, orderNo: initialData.orderNo || '', date: initialData.date || new Date().toISOString().slice(0, 10), terms: 'المستحق عند الاستلام', dueDate: initialData.dueDate || initialData.date || new Date().toISOString().slice(0, 10), supplyDate: initialData.date || new Date().toISOString().slice(0, 10), txType: 'فاتورة ضريبية (B2B)', project: initialData.project || '', subject: '', status: initialData.status || 'مدفوعة', notes: 'شكرا لتعاملكم معنا.', termsText: 'تدفع الفاتورة خلال المدة المحددة أعلاه.', attachmentName: '', attachmentData: '', items: (initialData.items || []).map((it) => ({ desc: it.desc, qty: it.qty, price: it.price, discount: 0, taxRate: 15 })) } : {
    client: prefillClient || '',
    invNo: nextNo,
    orderNo: '',
    date: new Date().toISOString().slice(0, 10),
    terms: 'المستحق عند الاستلام',
    dueDate: new Date().toISOString().slice(0, 10),
    supplyDate: new Date().toISOString().slice(0, 10),
    txType: 'فاتورة ضريبية (B2B)',
    project: '',
    subject: '',
    status: 'مدفوعة',
    notes: 'شكرا لتعاملكم معنا.',
    termsText: 'تدفع الفاتورة خلال المدة المحددة أعلاه.',
    attachmentName: '',
    attachmentData: '',
    items: [{ desc: '', qty: 1, price: 0, discount: 0, taxRate: 15 }]
  });

  const addRow = () => setForm((p) => ({ ...p, items: [...p.items, { desc: '', qty: 1, price: 0, discount: 0, taxRate: 15 }] }));
  const delRow = (idx) => setForm((p) => ({ ...p, items: p.items.filter((_, i) => i !== idx) }));
  const updateRow = (idx, field, val) => setForm((p) => ({
    ...p,
    items: p.items.map((it, i) => {
      if (i !== idx) return it;
      if (field === 'desc') {
        const found = catalogItems.find((c) => c.name === val);
        return found ? { ...it, desc: found.name, price: Number(found.rate || 0) } : { ...it, desc: val };
      }
      return { ...it, [field]: val };
    })
  }));

  const rowNet = (it) => +(((Number(it.qty) || 0) * (Number(it.price) || 0)) * (1 - (Number(it.discount) || 0) / 100)).toFixed(2);
  const subTotal = +form.items.reduce((s, it) => s + rowNet(it), 0).toFixed(2);
  const totalTax = +form.items.reduce((s, it) => s + (rowNet(it) * ((Number(it.taxRate) || 0) / 100)), 0).toFixed(2);
  const grandTotal = +(subTotal + totalTax).toFixed(2);

  const handleSave = (statusOverride) => {
    if (!form.client.trim()) return alert('يرجى اختيار أو كتابة اسم العميل أولا');
    const cleanItems = form.items.map((it) => ({
      desc: it.desc || form.subject || 'دفعة أعمال',
      qty: Number(it.qty) || 1,
      price: +(Number(it.price || 0) * (1 - (Number(it.discount) || 0) / 100)).toFixed(2)
    }));
    onSave({
      id: form.invNo.trim() || nextNo,
      date: form.date,
      dueDate: form.dueDate,
      orderNo: form.orderNo,
      project: form.project || 'عام',
      client: form.client.trim(),
      status: statusOverride || form.status,
      attachmentName: form.attachmentName,
      attachmentData: form.attachmentData,
      items: cleanItems
    });
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-xs flex flex-col justify-between text-xs">
      <div className="p-6 space-y-5">
        <div className="flex justify-between items-center border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2"><FileText className="w-5 h-5 text-slate-700" /><h2 className="text-lg font-black text-slate-900">فاتورة جديدة</h2></div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"><X className="w-5 h-5" /></button>
        </div>

        <div className="bg-[#f8f9fb] p-4 rounded-xl border border-slate-200/80 grid grid-cols-1 md:grid-cols-12 items-center gap-3">
          <label className="md:col-span-2 font-bold text-rose-600">اسم العميل*</label>
          <div className="md:col-span-7 flex items-center">
            <input type="text" list="zb-cust-list" placeholder="اختر أو أضف عميلا..." value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })} className="w-full p-2.5 rounded-r-lg border border-blue-400 bg-white font-bold outline-none" />
            <span className="bg-blue-600 text-white p-2.5 rounded-l-lg border border-blue-600"><Search className="w-4 h-4" /></span>
            <datalist id="zb-cust-list">{customers.map((c) => <option key={c.id} value={c.name} />)}</datalist>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-3 max-w-4xl">
          <div className="grid grid-cols-3 items-center gap-2"><label className="text-rose-600 font-bold">فاتورة رقم*</label><input type="text" value={form.invNo} onChange={(e) => setForm({ ...form, invNo: e.target.value })} className="col-span-2 p-2 rounded-lg border border-slate-300 font-mono font-bold" /></div>
          <div className="grid grid-cols-3 items-center gap-2"><label className="text-slate-600 font-bold">رقم الطلب</label><input type="text" placeholder="مثال: دفعة رقم 6" value={form.orderNo} onChange={(e) => setForm({ ...form, orderNo: e.target.value })} className="col-span-2 p-2 rounded-lg border border-slate-300 font-bold" /></div>
          <div className="grid grid-cols-3 items-center gap-2"><label className="text-rose-600 font-bold">تاريخ الفاتورة*</label><input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="col-span-2 p-2 rounded-lg border border-slate-300 font-mono" /></div>
          <div className="grid grid-cols-3 items-center gap-2"><label className="text-slate-600 font-bold">الشروط</label><select value={form.terms} onChange={(e) => setForm({ ...form, terms: e.target.value })} className="col-span-2 p-2 rounded-lg border border-slate-300 bg-white font-bold"><option>المستحق عند الاستلام</option><option>صافي 15 يوم</option><option>صافي 30 يوم</option></select></div>
          <div className="grid grid-cols-3 items-center gap-2"><label className="text-slate-600 font-bold">تاريخ الاستحقاق</label><input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="col-span-2 p-2 rounded-lg border border-slate-300 font-mono" /></div>
          <div className="grid grid-cols-3 items-center gap-2"><label className="text-slate-600 font-bold">Supply Date</label><input type="date" value={form.supplyDate} onChange={(e) => setForm({ ...form, supplyDate: e.target.value })} className="col-span-2 p-2 rounded-lg border border-slate-300 font-mono" /></div>
          <div className="grid grid-cols-3 items-center gap-2"><label className="text-rose-600 font-bold">نوع المعاملة*</label><select value={form.txType} onChange={(e) => setForm({ ...form, txType: e.target.value })} className="col-span-2 p-2 rounded-lg border border-slate-300 bg-white font-bold"><option>فاتورة ضريبية (B2B)</option><option>فاتورة ضريبية مبسطة (B2C)</option></select></div>
          <div className="grid grid-cols-3 items-center gap-2"><label className="text-slate-600 font-bold">المشروع</label><select value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} className="col-span-2 p-2 rounded-lg border border-slate-300 bg-white font-bold"><option value="">-- اختر المشروع --</option>{cleanProjects.map((pr, i) => <option key={i} value={pr}>{pr}</option>)}</select></div>
          <div className="md:col-span-2 grid grid-cols-6 items-center gap-2"><label className="text-slate-600 font-bold">الموضوع</label><input type="text" placeholder="دع عميلك يعرف ما سبب وجود الفاتورة..." value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="col-span-5 p-2 rounded-lg border border-slate-300" /></div>
        </div>
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <div className="bg-[#f8f9fb] px-4 py-2 border-b font-black text-slate-800">جدول العنصر</div>
          <table className="w-full text-right border-collapse">
            <thead><tr className="bg-slate-50 border-b text-slate-500 text-[11px]"><th className="p-2.5">تفاصيل العنصر</th><th className="p-2.5 w-24 text-center">الكمية</th><th className="p-2.5 w-28 text-center">السعر</th><th className="p-2.5 w-24 text-center">خصم %</th><th className="p-2.5 w-28 text-center">ضريبة</th><th className="p-2.5 w-28 text-center">المبلغ</th><th className="p-2.5 w-8"></th></tr></thead>
            <tbody className="divide-y">
              {form.items.map((it, idx) => (
                <tr key={idx}>
                  <td className="p-2"><input type="text" list="zb-it-dl" placeholder="اكتب أو انقر لتحديد عنصر ما..." value={it.desc} onChange={(e) => updateRow(idx, 'desc', e.target.value)} className="w-full p-2 rounded border border-slate-200 font-bold" /><datalist id="zb-it-dl">{catalogItems.map((ci) => <option key={ci.id} value={ci.name} />)}</datalist></td>
                  <td className="p-2"><input type="number" step="0.01" value={it.qty} onChange={(e) => updateRow(idx, 'qty', e.target.value)} className="w-full p-2 rounded border border-slate-200 text-center font-mono" /></td>
                  <td className="p-2"><input type="number" step="0.01" value={it.price} onChange={(e) => updateRow(idx, 'price', e.target.value)} className="w-full p-2 rounded border border-slate-200 text-center font-mono" /></td>
                  <td className="p-2"><input type="number" min="0" max="100" value={it.discount} onChange={(e) => updateRow(idx, 'discount', e.target.value)} className="w-full p-2 rounded border border-slate-200 text-center font-mono" /></td>
                  <td className="p-2"><select value={it.taxRate} onChange={(e) => updateRow(idx, 'taxRate', e.target.value)} className="w-full p-2 rounded border border-slate-200 bg-white text-center font-bold"><option value={15}>ضريبة 15%</option><option value={0}>معفى 0%</option></select></td>
                  <td className="p-2 text-center font-mono font-black">{rowNet(it).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                  <td className="p-2 text-center">{form.items.length > 1 && <button type="button" onClick={() => delRow(idx)} className="text-rose-500">✕</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-3 bg-slate-50 border-t"><button type="button" onClick={addRow} className="text-blue-600 font-black flex items-center gap-1"><Plus className="w-4 h-4" /> Add New Row</button></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-6 space-y-3">
            <div><label className="font-bold text-slate-700 block mb-1">ملاحظات العميل</label><textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-300" /></div>
            <div><label className="font-bold text-slate-700 block mb-1">البنود والشروط</label><textarea rows={2} value={form.termsText} onChange={(e) => setForm({ ...form, termsText: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-300" /></div>
            <div className="flex items-center gap-3 pt-1">
              <span className="font-bold text-slate-700">إرفاق الملف (الملفات) بـ الفاتورة:</span>
              <label className="px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 font-bold cursor-pointer inline-flex items-center gap-1"><Upload className="w-3.5 h-3.5" /> تحميل ملف<input type="file" accept="image/*,.pdf" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => setForm((p) => ({ ...p, attachmentName: f.name, attachmentData: String(r.result) })); r.readAsDataURL(f); }} className="hidden" /></label>
            </div>
          </div>
          <div className="md:col-span-6 bg-[#f8f9fb] p-5 rounded-2xl border border-slate-200 space-y-2.5">
            <div className="flex justify-between text-slate-600"><span>المجموع الفرعي</span><b className="font-mono">{subTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</b></div>
            <div className="flex justify-between text-slate-600"><span>ضريبة القيمة المضافة (15%)</span><b className="font-mono">{totalTax.toLocaleString('en-US', { minimumFractionDigits: 2 })}</b></div>
            <div className="flex justify-between text-base font-black text-slate-900 border-t border-slate-300 pt-2.5"><span>الإجمالي ( SAR )</span><span className="font-mono">{grandTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span></div>
          </div>
        </div>
      </div>

      <div className="bg-slate-50 border-t border-slate-200 px-6 py-3.5 rounded-b-2xl flex flex-wrap justify-between items-center gap-3">
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => handleSave('مدفوعة')} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-black shadow-xs">حفظ وإصدار (مدفوع)</button>
          <button type="button" onClick={() => handleSave('غير مدفوعة')} className="bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 px-4 py-2 rounded-lg font-bold">حفظ كمسودة / آجل</button>
          <button type="button" onClick={onClose} className="text-slate-600 hover:text-slate-900 px-3 py-2 font-bold">إلغاء</button>
        </div>
        <div className="text-xs text-slate-600">المبلغ الإجمالي: <b className="text-sm font-black text-slate-900 font-mono">SAR {grandTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</b></div>
      </div>
    </div>
  );
}
