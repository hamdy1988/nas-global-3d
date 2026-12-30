import React, { useState } from 'react';
import { X, Building2, User, Upload } from 'lucide-react';

export default function FullContactBuilder({ type = 'vendor', onClose, onSave }) {
  const isVendor = type === 'vendor';
  const [subTab, setSubTab] = useState('other');
  const [form, setForm] = useState({
    salutation: 'السادة',
    firstName: '',
    lastName: '',
    company: '',
    displayName: '',
    email: '',
    workPhone: '',
    mobile: '',
    taxTreatment: 'مسجل في ضريبة القيمة المضافة',
    vat: '',
    sourceOfSupply: 'المنطقة الشرقية',
    currency: 'SAR - Saudi Riyal',
    openingBalance: 0,
    terms: 'المستحق عند الاستلام',
    city: 'الخبر',
    district: '',
    postalCode: '',
    contactPerson: '',
    notes: '',
    docName: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalName = (form.displayName || form.company || `${form.firstName} ${form.lastName}`).trim();
    if (!finalName) return alert('يرجى إدخال اسم العرض أو اسم الشركة');
    onSave({
      id: Date.now(),
      name: finalName,
      company: form.company || finalName,
      vat: form.vat.trim(),
      phone: form.mobile || form.workPhone || '-',
      email: form.email,
      city: form.city,
      terms: form.terms,
      openingBalance: Number(form.openingBalance) || 0
    });
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-xs flex flex-col justify-between text-xs">
      <form onSubmit={handleSubmit}>
        <div className="p-6 space-y-5">
          <div className="flex justify-between items-center border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              {isVendor ? <Building2 className="w-5 h-5 text-slate-700" /> : <User className="w-5 h-5 text-blue-600" />}
              <h2 className="text-lg font-black text-slate-900">{isVendor ? 'مورد جديد' : 'عميل جديد'}</h2>
            </div>
            <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"><X className="w-5 h-5" /></button>
          </div>

          <div className="space-y-3.5 max-w-3xl">
            <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
              <label className="md:col-span-3 text-slate-600 font-bold">جهة الاتصال الرئيسية</label>
              <div className="md:col-span-9 grid grid-cols-3 gap-2">
                <select value={form.salutation} onChange={(e) => setForm({ ...form, salutation: e.target.value })} className="p-2 rounded-lg border border-slate-300 bg-white font-bold"><option>السادة</option><option>السيد</option><option>مؤسسة</option><option>شركة</option></select>
                <input type="text" placeholder="الاسم الأول" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className="p-2 rounded-lg border border-slate-300" />
                <input type="text" placeholder="اسم العائلة" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className="p-2 rounded-lg border border-slate-300" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
              <label className="md:col-span-3 text-slate-600 font-bold">اسم الشركة</label>
              <input type="text" placeholder="الاسم التجاري المسجل في السجل" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value, displayName: form.displayName || e.target.value })} className="md:col-span-9 p-2 rounded-lg border border-slate-300 font-bold" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
              <label className="md:col-span-3 text-rose-600 font-bold">Display Name*</label>
              <input type="text" required placeholder="الاسم الذي سيظهر في الفواتير والكشوف..." value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} className="md:col-span-9 p-2 rounded-lg border border-blue-400 font-bold" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
              <label className="md:col-span-3 text-slate-600 font-bold">عنوان البريد الإلكتروني</label>
              <input type="email" placeholder="info@company.sa" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="md:col-span-9 p-2 rounded-lg border border-slate-300 font-mono" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
              <label className="md:col-span-3 text-slate-600 font-bold">الهاتف</label>
              <div className="md:col-span-9 grid grid-cols-2 gap-2">
                <div className="flex"><span className="px-2.5 py-2 bg-slate-100 border border-l-0 border-slate-300 rounded-r-lg font-mono text-slate-600">966+</span><input type="text" placeholder="هاتف العمل" value={form.workPhone} onChange={(e) => setForm({ ...form, workPhone: e.target.value })} className="w-full p-2 rounded-l-lg border border-slate-300 font-mono" /></div>
                <div className="flex"><span className="px-2.5 py-2 bg-slate-100 border border-l-0 border-slate-300 rounded-r-lg font-mono text-slate-600">966+</span><input type="text" placeholder="الهاتف المحمول" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} className="w-full p-2 rounded-l-lg border border-slate-300 font-mono" /></div>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-200 pt-4 space-y-4">
            <div className="flex flex-wrap gap-5 border-b border-slate-200 font-black">
              {[{ id: 'other', label: 'تفاصيل أخرى' }, { id: 'address', label: 'العنوان' }, { id: 'persons', label: 'الأشخاص المسؤولون' }, { id: 'notes', label: 'ملاحظات' }].map((t) => (
                <button key={t.id} type="button" onClick={() => setSubTab(t.id)} className={`pb-2.5 px-1 border-b-2 transition ${subTab === t.id ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>{t.label}</button>
              ))}
            </div>

            {subTab === 'other' && (
              <div className="space-y-3.5 max-w-2xl">
                <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
                  <label className="md:col-span-4 text-rose-600 font-bold">المعاملة الضريبية*</label>
                  <select value={form.taxTreatment} onChange={(e) => setForm({ ...form, taxTreatment: e.target.value })} className="md:col-span-8 p-2 rounded-lg border border-slate-300 bg-white font-bold">
                    <option>مسجل في ضريبة القيمة المضافة</option>
                    <option>غير مسجل في ضريبة القيمة المضافة</option>
                    <option>مورد / عميل دولي (GCC / خارجي)</option>
                  </select>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
                  <label className="md:col-span-4 text-slate-600 font-bold">الرقم الضريبي (15 رقم)</label>
                  <input type="text" placeholder="300000000000003" value={form.vat} onChange={(e) => setForm({ ...form, vat: e.target.value })} className="md:col-span-8 p-2 rounded-lg border border-slate-300 font-mono font-bold" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
                  <label className="md:col-span-4 text-rose-600 font-bold">Source of Supply*</label>
                  <select value={form.sourceOfSupply} onChange={(e) => setForm({ ...form, sourceOfSupply: e.target.value })} className="md:col-span-8 p-2 rounded-lg border border-slate-300 bg-white font-bold">
                    <option>المنطقة الشرقية</option><option>الرياض</option><option>مكة المكرمة</option><option>المدينة المنورة</option><option>القصيم</option><option>عسير</option><option>تبوك</option>
                  </select>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
                  <label className="md:col-span-4 text-slate-600 font-bold">العملة</label>
                  <input type="text" readOnly value={form.currency} className="md:col-span-8 p-2 rounded-lg border border-slate-200 bg-slate-50 font-mono font-bold text-slate-600" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
                  <label className="md:col-span-4 text-slate-600 font-bold">الرصيد الافتتاحي</label>
                  <div className="md:col-span-8 flex"><span className="px-3 py-2 bg-slate-100 border border-l-0 border-slate-300 rounded-r-lg font-mono font-bold">SAR</span><input type="number" step="0.01" value={form.openingBalance} onChange={(e) => setForm({ ...form, openingBalance: e.target.value })} className="w-full p-2 rounded-l-lg border border-slate-300 font-mono font-bold" /></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
                  <label className="md:col-span-4 text-slate-600 font-bold">شروط الدفع</label>
                  <select value={form.terms} onChange={(e) => setForm({ ...form, terms: e.target.value })} className="md:col-span-8 p-2 rounded-lg border border-slate-300 bg-white font-bold">
                    <option>المستحق عند الاستلام</option><option>صافي 15 يوم</option><option>صافي 30 يوم</option><option>صافي 60 يوم</option>
                  </select>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
                  <label className="md:col-span-4 text-slate-600 font-bold">مستندات (السجل / الضريبة)</label>
                  <div className="md:col-span-8 flex items-center gap-2">
                    <label className="px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 font-bold cursor-pointer inline-flex items-center gap-1"><Upload className="w-3.5 h-3.5" /> تحميل ملف<input type="file" accept="image/*,.pdf" onChange={(e) => { const f = e.target.files?.[0]; if (f) setForm({ ...form, docName: f.name }); }} className="hidden" /></label>
                    {form.docName && <span className="text-emerald-700 font-bold">{form.docName}</span>}
                  </div>
                </div>
              </div>
            )}

            {subTab === 'address' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 max-w-2xl">
                <div><label className="font-bold text-slate-600 block mb-1">المدينة</label><input type="text" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full p-2 rounded-lg border border-slate-300 font-bold" /></div>
                <div><label className="font-bold text-slate-600 block mb-1">الحي</label><input type="text" placeholder="الثقبة / العقربية..." value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} className="w-full p-2 rounded-lg border border-slate-300" /></div>
                <div><label className="font-bold text-slate-600 block mb-1">الرمز البريدي</label><input type="text" placeholder="34624" value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} className="w-full p-2 rounded-lg border border-slate-300 font-mono" /></div>
              </div>
            )}

            {subTab === 'persons' && (
              <div className="max-w-xl"><label className="font-bold text-slate-600 block mb-1">اسم المسؤول المالي / المندوب</label><input type="text" placeholder="الاسم والمنصب ورقم التواصل..." value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} className="w-full p-2.5 rounded-lg border border-slate-300 font-bold" /></div>
            )}

            {subTab === 'notes' && (
              <div className="max-w-xl"><label className="font-bold text-slate-600 block mb-1">ملاحظات داخلية</label><textarea rows={3} placeholder="أي ملاحظات خاصة بالتعامل أو التوريد..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full p-2.5 rounded-lg border border-slate-300" /></div>
            )}
          </div>
        </div>

        <div className="bg-slate-50 border-t border-slate-200 px-6 py-3.5 rounded-b-2xl flex items-center gap-2">
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-black shadow-xs">حفظ</button>
          <button type="button" onClick={onClose} className="bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 px-5 py-2 rounded-lg font-bold">إلغاء</button>
        </div>
      </form>
    </div>
  );
}
