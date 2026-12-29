import React, { useState } from 'react';

export default function SectorOperations({ industry = 'trading', catalogItems = [], setCatalogItems = () => {}, setInvoices = () => {}, setBills = () => {} }) {
  const [cart, setCart] = useState([]);
  const [orderType, setOrderType] = useState('محلي (صالة)');
  const [posSearch, setPosSearch] = useState('');
  const [patientForm, setPatientForm] = useState({ fileNo: 'MRN-101', name: '', doctor: '', insurance: 'نقدي', coverage: 0, fee: 150 });
  const [patients, setPatients] = useState([]);
  const [mfgForm, setMfgForm] = useState({ rawItem: '', rawQty: 1, prodItem: '', prodQty: 1 });
  const [tripForm, setTripForm] = useState({ truck: '', driver: '', route: '', client: '', revenue: 0, fuelCost: 0 });
  const [contracts, setContracts] = useState([]);
  const [contractForm, setContractForm] = useState({ client: '', service: '', cycle: 'شهري', amount: 0 });

  const items = Array.isArray(catalogItems) ? catalogItems : [];
  const addToCart = (it) => setCart((p) => p.some((x) => x.id === it.id) ? p.map((x) => x.id === it.id ? { ...x, qty: x.qty + 1 } : x) : [...p, { id: it.id, desc: it.name, qty: 1, price: Number(it.rate || 0) }]);
  const checkoutPOS = () => {
    if (!cart.length) return;
    const id = `POS-${Date.now().toString().slice(-5)}`;
    setInvoices((p) => [{ id, date: new Date().toISOString().slice(0, 10), project: orderType, client: `عميل كاشير (${orderType})`, status: 'مدفوعة', items: cart }, ...p]);
    setCart([]);
    alert(`✓ تم إصدار فاتورة الكاشير (${id}) بنجاح!`);
  };

  if (industry === 'trading' || industry === 'restaurants') {
    const sub = cart.reduce((a, b) => a + b.qty * b.price, 0);
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
        <div className="lg:col-span-2 space-y-3 bg-slate-50 p-4 rounded-3xl border">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <h3 className="font-black text-sm">{industry === 'restaurants' ? '🍽️ كاشير المطاعم والطلبات (POS)' : '🖥️ نقطة البيع السريعة والباركود (POS)'}</h3>
            {industry === 'restaurants' && <div className="flex gap-1">{['محلي (صالة)', 'سفري', 'تطبيقات توصيل'].map((t) => (<button key={t} type="button" onClick={() => setOrderType(t)} className={`px-2.5 py-1 rounded-lg font-black ${orderType === t ? 'bg-amber-500 text-slate-950' : 'bg-white border'}`}>{t}</button>))}</div>}
          </div>
          <input type="text" placeholder="ابحث بالاسم أو امسح الباركود SKU..." value={posSearch} onChange={(e) => setPosSearch(e.target.value)} className="w-full p-2.5 rounded-xl border bg-white font-bold" />
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {items.filter((i) => i.name.includes(posSearch) || (i.sku || '').includes(posSearch)).map((it) => (
              <button key={it.id} type="button" onClick={() => addToCart(it)} className="p-3 bg-white hover:bg-blue-50 border rounded-2xl text-right space-y-1 shadow-sm">
                <div className="font-black text-slate-900">{it.name}</div>
                <div className="text-blue-700 font-black">{Number(it.rate).toLocaleString()} ر.س</div>
              </button>
            ))}
          </div>
        </div>
        <div className="bg-slate-900 text-white p-4 rounded-3xl flex flex-col justify-between space-y-3">
          <div className="space-y-2"><div className="font-black text-sm border-b border-white/10 pb-2">سلة المبيعات الفورية</div>{cart.map((c, idx) => (<div key={idx} className="flex justify-between bg-white/10 p-2 rounded-xl"><span>{c.desc} × {c.qty}</span><b>{(c.qty * c.price).toLocaleString()} ر.س</b></div>))}</div>
          <div className="border-t border-white/10 pt-3 space-y-2">
            <div className="flex justify-between text-base font-black text-amber-400"><span>الإجمالي شامل الضريبة:</span><span>{(sub * 1.15).toFixed(2)} ر.س</span></div>
            <button type="button" onClick={checkoutPOS} className="w-full bg-emerald-500 text-slate-950 py-3 rounded-xl font-black">تحصيل وإصدار الفاتورة 🖨️</button>
          </div>
        </div>
      </div>
    );
  }
  if (industry === 'medical') {
    return (
      <div className="space-y-4 text-xs">
        <h3 className="font-black text-sm">🏥 سجل المرضى والتأمين الطبي</h3>
        <form onSubmit={(e) => { e.preventDefault(); const share = +(patientForm.fee * (1 - patientForm.coverage / 100)).toFixed(2); setPatients((p) => [{ id: Date.now(), ...patientForm, share }, ...p]); setInvoices((p) => [{ id: `CLN-${Date.now().toString().slice(-4)}`, date: new Date().toISOString().slice(0, 10), project: patientForm.doctor, client: `${patientForm.name} (${patientForm.insurance})`, status: 'مدفوعة', items: [{ desc: `كشفية طبية - ملف ${patientForm.fileNo}`, qty: 1, price: share }] }, ...p]); }} className="grid grid-cols-1 md:grid-cols-6 gap-2 bg-blue-50 p-3 rounded-2xl border">
          <input type="text" placeholder="رقم الملف" value={patientForm.fileNo} onChange={(e) => setPatientForm({ ...patientForm, fileNo: e.target.value })} className="p-2 rounded-lg border bg-white font-mono" />
          <input type="text" required placeholder="اسم المريض *" value={patientForm.name} onChange={(e) => setPatientForm({ ...patientForm, name: e.target.value })} className="p-2 rounded-lg border bg-white font-bold" />
          <input type="text" placeholder="العيادة / الطبيب" value={patientForm.doctor} onChange={(e) => setPatientForm({ ...patientForm, doctor: e.target.value })} className="p-2 rounded-lg border bg-white font-bold" />
          <input type="text" placeholder="شركة التأمين" value={patientForm.insurance} onChange={(e) => setPatientForm({ ...patientForm, insurance: e.target.value })} className="p-2 rounded-lg border bg-white" />
          <input type="number" placeholder="تحمل التأمين %" value={patientForm.coverage} onChange={(e) => setPatientForm({ ...patientForm, coverage: Number(e.target.value) })} className="p-2 rounded-lg border bg-white text-center" />
          <button type="submit" className="bg-blue-600 text-white rounded-lg font-black p-2">+ تسجيل وفاتورة</button>
        </form>
        <table className="w-full text-right border-collapse"><thead><tr className="bg-slate-50 border-y"><th className="p-2">الملف</th><th className="p-2">المريض</th><th className="p-2">العيادة</th><th className="p-2">التأمين</th><th className="p-2">حصة المريض</th></tr></thead><tbody className="divide-y">{patients.map((pt) => (<tr key={pt.id}><td className="p-2 font-mono">{pt.fileNo}</td><td className="p-2 font-bold">{pt.name}</td><td className="p-2">{pt.doctor}</td><td className="p-2">{pt.insurance} ({pt.coverage}%)</td><td className="p-2 font-black text-emerald-700">{pt.share} ر.س</td></tr>))}</tbody></table>
      </div>
    );
  }

  if (industry === 'manufacturing') {
    return (
      <div className="space-y-4 text-xs">
        <h3 className="font-black text-sm">🏭 أوامر التصنيع والإنتاج</h3>
        <form onSubmit={(e) => { e.preventDefault(); setCatalogItems((list) => list.map((it) => it.name === mfgForm.rawItem ? { ...it, openingQty: Number(it.openingQty || 0) - Number(mfgForm.rawQty) } : it.name === mfgForm.prodItem ? { ...it, openingQty: Number(it.openingQty || 0) + Number(mfgForm.prodQty) } : it)); alert('✓ تم تنفيذ أمر التصنيع وتحديث المخزون!'); }} className="grid grid-cols-1 md:grid-cols-5 gap-2 bg-amber-50 p-3 rounded-2xl border">
          <select required value={mfgForm.rawItem} onChange={(e) => setMfgForm({ ...mfgForm, rawItem: e.target.value })} className="p-2 rounded-lg border bg-white font-bold"><option value="">-- المادة الخام --</option>{items.map((i) => <option key={i.id} value={i.name}>{i.name}</option>)}</select>
          <input type="number" step="0.01" placeholder="كمية الخام" value={mfgForm.rawQty} onChange={(e) => setMfgForm({ ...mfgForm, rawQty: Number(e.target.value) })} className="p-2 rounded-lg border bg-white text-center font-bold" />
          <select required value={mfgForm.prodItem} onChange={(e) => setMfgForm({ ...mfgForm, prodItem: e.target.value })} className="p-2 rounded-lg border bg-white font-bold"><option value="">-- المنتج التام --</option>{items.map((i) => <option key={i.id} value={i.name}>{i.name}</option>)}</select>
          <input type="number" step="0.01" placeholder="الكمية المنتجة" value={mfgForm.prodQty} onChange={(e) => setMfgForm({ ...mfgForm, prodQty: Number(e.target.value) })} className="p-2 rounded-lg border bg-white text-center font-bold" />
          <button type="submit" className="bg-slate-900 text-amber-400 rounded-lg font-black p-2">⚙️ تنفيذ أمر التصنيع</button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-4 text-xs">
      <h3 className="font-black text-sm">{industry === 'logistics' ? '🚚 إدارة الأسطول وبوليصات الشحن' : '🏢 الفواتير الدورية وعقود الخدمات والاشتراكات'}</h3>
      {industry === 'logistics' ? (
        <form onSubmit={(e) => { e.preventDefault(); setInvoices((p) => [{ id: `TRP-${Date.now().toString().slice(-4)}`, date: new Date().toISOString().slice(0, 10), project: tripForm.truck, client: tripForm.client, status: 'غير مدفوعة', items: [{ desc: `بوليصة نقل: ${tripForm.route} (${tripForm.driver})`, qty: 1, price: Number(tripForm.revenue) }] }, ...p]); alert('✓ تم إصدار بوليصة الشحن والفاتورة!'); }} className="grid grid-cols-1 md:grid-cols-6 gap-2 bg-slate-50 p-3 rounded-2xl border">
          <input type="text" required placeholder="رقم الشاحنة *" value={tripForm.truck} onChange={(e) => setTripForm({ ...tripForm, truck: e.target.value })} className="p-2 rounded-lg border bg-white font-bold" />
          <input type="text" placeholder="السائق" value={tripForm.driver} onChange={(e) => setTripForm({ ...tripForm, driver: e.target.value })} className="p-2 rounded-lg border bg-white" />
          <input type="text" required placeholder="خط السير" value={tripForm.route} onChange={(e) => setTripForm({ ...tripForm, route: e.target.value })} className="p-2 rounded-lg border bg-white" />
          <input type="text" required placeholder="العميل *" value={tripForm.client} onChange={(e) => setTripForm({ ...tripForm, client: e.target.value })} className="p-2 rounded-lg border bg-white font-bold" />
          <input type="number" required placeholder="قيمة الشحنة" value={tripForm.revenue || ''} onChange={(e) => setTripForm({ ...tripForm, revenue: Number(e.target.value) })} className="p-2 rounded-lg border bg-white font-bold" />
          <button type="submit" className="bg-blue-600 text-white rounded-lg font-black p-2">+ بوليصة وفاتورة</button>
        </form>
      ) : (
        <div className="space-y-3">
          <form onSubmit={(e) => { e.preventDefault(); setContracts((p) => [{ id: Date.now(), ...contractForm }, ...p]); }} className="grid grid-cols-1 md:grid-cols-5 gap-2 bg-slate-50 p-3 rounded-2xl border">
            <input type="text" required placeholder="العميل *" value={contractForm.client} onChange={(e) => setContractForm({ ...contractForm, client: e.target.value })} className="p-2 rounded-lg border bg-white font-bold" />
            <input type="text" required placeholder="الخدمة / العقد الدوري" value={contractForm.service} onChange={(e) => setContractForm({ ...contractForm, service: e.target.value })} className="p-2 rounded-lg border bg-white font-bold" />
            <select value={contractForm.cycle} onChange={(e) => setContractForm({ ...contractForm, cycle: e.target.value })} className="p-2 rounded-lg border bg-white font-bold"><option value="شهري">شهري</option><option value="ربع سنوي">ربع سنوي</option><option value="سنوي">سنوي</option></select>
            <input type="number" required placeholder="قيمة الدفعة" value={contractForm.amount || ''} onChange={(e) => setContractForm({ ...contractForm, amount: Number(e.target.value) })} className="p-2 rounded-lg border bg-white font-bold" />
            <button type="submit" className="bg-blue-600 text-white rounded-lg font-black p-2">+ إضافة عقد</button>
          </form>
          <div className="space-y-2">{contracts.map((ct) => (<div key={ct.id} className="p-3 border rounded-2xl flex justify-between items-center bg-white"><div><b>{ct.client}</b> — {ct.service} ({ct.cycle}: {Number(ct.amount).toLocaleString()} ر.س)</div><button type="button" onClick={() => { setInvoices((p) => [{ id: `REC-${Date.now().toString().slice(-4)}`, date: new Date().toISOString().slice(0, 10), project: ct.service, client: ct.client, status: 'غير مدفوعة', items: [{ desc: `${ct.service} (${ct.cycle})`, qty: 1, price: Number(ct.amount) }] }, ...p]); alert('✓ تم إصدار فاتورة الدورة!'); }} className="bg-emerald-600 text-white px-3 py-1.5 rounded-xl font-black">إصدار فاتورة الآن</button></div>))}</div>
        </div>
      )}
    </div>
  );
}
