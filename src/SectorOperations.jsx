import React, { useState } from 'react';

export default function SectorOperations({ industry = "trading", orgName = "", companyVat = "", catalogItems = [], setCatalogItems = () => {}, setInvoices = () => {}, setBills = () => {} }) {
  const [cart, setCart] = useState([]);
  const [orderType, setOrderType] = useState('محلي (صالة)');
  const [posSearch, setPosSearch] = useState('');
  const [patientForm, setPatientForm] = useState({ fileNo: 'MRN-101', name: '', doctor: '', insurance: 'نقدي (بدون تأمين)', coverage: 0, fee: 150 });
  const [patients, setPatients] = useState([]);
  const [mfgForm, setMfgForm] = useState({ rawItem: '', rawQty: 1, prodItem: '', prodQty: 1 });
  const [trips, setTrips] = useState([]);
  const [tripForm, setTripForm] = useState({ truck: '', driver: '', route: '', client: '', revenue: 0, fuelCost: 0 });
  const [contracts, setContracts] = useState([]);
  const [contractForm, setContractForm] = useState({ client: '', service: '', cycle: 'شهري', amount: 0 });

  const addToCart = (item) => {
    setCart((prev) => {
      const ex = prev.find((x) => x.id === item.id);
      return ex ? prev.map((x) => x.id === item.id ? { ...x, qty: x.qty + 1 } : x) : [...prev, { id: item.id, desc: item.name, qty: 1, price: Number(item.rate || 0) }];
    });
  };

  const checkoutPOS = () => {
    if (!cart.length) return;
    const invId = `POS-${Date.now().toString().slice(-5)}`;
    setInvoices((p) => [{ id: invId, date: new Date().toISOString().slice(0, 10), project: orderType, client: `عميل كاشير (${orderType})`, status: 'مدفوعة', items: cart }, ...p]);
    setCart([]);
    alert(`✓ تم إصدار إيصال الكاشير (${invId}) وترحيله للمبيعات والمخزون!`);
  };
  if (industry === 'trading' || industry === 'restaurants') {
    const sub = cart.reduce((a, b) => a + b.qty * b.price, 0);
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
        <div className="lg:col-span-2 space-y-3 bg-slate-50 p-4 rounded-3xl border">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <h3 className="font-black text-sm">{industry === 'restaurants' ? '🍽️ كاشير المطاعم والطلبات (Restaurant POS)' : '🖥️ نقطة البيع السريعة والباركود (Retail POS)'}</h3>
            {industry === 'restaurants' && <div className="flex gap-1">{['محلي (صالة)', 'سفري (Takeaway)', 'تطبيقات التوصيل'].map((t) => (<button key={t} type="button" onClick={() => setOrderType(t)} className={`px-2.5 py-1 rounded-lg font-black ${orderType === t ? 'bg-amber-500 text-slate-950' : 'bg-white border'}`}>{t}</button>))}</div>}
          </div>
          <input type="text" placeholder="ابحث بالاسم أو امسح الباركود SKU..." value={posSearch} onChange={(e) => setPosSearch(e.target.value)} className="w-full p-2.5 rounded-xl border bg-white font-bold" />
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {(catalogItems || []).filter((i) => i.name.includes(posSearch) || (i.sku || '').includes(posSearch)).map((it) => (
              <button key={it.id} type="button" onClick={() => addToCart(it)} className="p-3 bg-white hover:bg-blue-50 border rounded-2xl text-right space-y-1 shadow-sm">
                <div className="font-black text-slate-900">{it.name}</div>
                <div className="text-blue-700 font-black">{Number(it.rate).toLocaleString()} ر.س</div>
              </button>
            ))}
          </div>
        </div>
        <div className="bg-slate-900 text-white p-4 rounded-3xl flex flex-col justify-between space-y-3">
          <div className="space-y-2"><div className="font-black text-sm border-b border-white/10 pb-2">سلة المبيعات الفورية</div>{cart.map((c, idx) => (<div key={idx} className="flex justify-between items-center bg-white/10 p-2 rounded-xl"><span>{c.desc} × {c.qty}</span><b>{(c.qty * c.price).toLocaleString()} ر.س</b></div>))}</div>
          <div className="border-t border-white/10 pt-3 space-y-2">
            <div className="flex justify-between"><span>الضريبة 15%:</span><b>{(sub * 0.15).toFixed(2)} ر.س</b></div>
            <div className="flex justify-between text-base font-black text-amber-400"><span>الإجمالي:</span><span>{(sub * 1.15).toFixed(2)} ر.س</span></div>
            <button type="button" onClick={checkoutPOS} className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 py-3 rounded-xl font-black">تحصيل وإصدار الفاتورة 🖨️</button>
          </div>
        </div>
      </div>
    );
  }
  if (industry === 'medical') {
    return (
      <div className="space-y-4 text-xs">
        <h3 className="font-black text-sm">🏥 سجل المرضى والتأمين الطبي (Clinic & Insurance)</h3>
        <form onSubmit={(e) => { e.preventDefault(); const patientShare = +(patientForm.fee * (1 - patientForm.coverage / 100)).toFixed(2); setPatients((p) => [{ id: Date.now(), ...patientForm, patientShare }, ...p]); setInvoices((p) => [{ id: `CLN-${Date.now().toString().slice(-4)}`, date: new Date().toISOString().slice(0, 10), project: patientForm.doctor, client: `${patientForm.name} (${patientForm.insurance})`, status: 'مدفوعة', items: [{ desc: `كشفية طبية - ملف ${patientForm.fileNo}`, qty: 1, price: patientShare }] }, ...p]); }} className="grid grid-cols-1 md:grid-cols-6 gap-2 bg-blue-50 p-3 rounded-2xl border">
          <input type="text" placeholder="رقم الملف" value={patientForm.fileNo} onChange={(e) => setPatientForm({ ...patientForm, fileNo: e.target.value })} className="p-2 rounded-lg border bg-white font-mono" />
          <input type="text" required placeholder="اسم المريض *" value={patientForm.name} onChange={(e) => setPatientForm({ ...patientForm, name: e.target.value })} className="p-2 rounded-lg border bg-white font-bold" />
          <input type="text" placeholder="العيادة / الطبيب" value={patientForm.doctor} onChange={(e) => setPatientForm({ ...patientForm, doctor: e.target.value })} className="p-2 rounded-lg border bg-white font-bold" />
          <input type="text" placeholder="شركة التأمين" value={patientForm.insurance} onChange={(e) => setPatientForm({ ...patientForm, insurance: e.target.value })} className="p-2 rounded-lg border bg-white" />
          <input type="number" placeholder="تحمل التأمين %" value={patientForm.coverage} onChange={(e) => setPatientForm({ ...patientForm, coverage: Number(e.target.value) })} className="p-2 rounded-lg border bg-white text-center" />
          <button type="submit" className="bg-blue-600 text-white rounded-lg font-black p-2">+ تسجيل وفاتورة</button>
        </form>
        <table className="w-full text-right border-collapse"><thead><tr className="bg-slate-50 border-y"><th className="p-2">الملف</th><th className="p-2">المريض</th><th className="p-2">العيادة</th><th className="p-2">التأمين</th><th className="p-2">حصة المريض</th></tr></thead><tbody className="divide-y">{patients.map((pt) => (<tr key={pt.id}><td className="p-2 font-mono">{pt.fileNo}</td><td className="p-2 font-bold">{pt.name}</td><td className="p-2">{pt.doctor}</td><td className="p-2">{pt.insurance} ({pt.coverage}%)</td><td className="p-2 font-black text-emerald-700">{pt.patientShare} ر.س</td></tr>))}</tbody></table>
      </div>
    );
  }

  if (industry === 'manufacturing') {
    return (
      <div className="space-y-4 text-xs">
        <h3 className="font-black text-sm">🏭 أوامر التصنيع والإنتاج (تحويل الخامات إلى منتج تام)</h3>
        <form onSubmit={(e) => { e.preventDefault(); setCatalogItems((items) => items.map((it) => it.name === mfgForm.rawItem ? { ...it, openingQty: Number(it.openingQty || 0) - Number(mfgForm.rawQty) } : it.name === mfgForm.prodItem ? { ...it, openingQty: Number(it.openingQty || 0) + Number(mfgForm.prodQty) } : it)); alert('✓ تم تنفيذ أمر التصنيع وتحديث أرصدة الخامات والمنتج التام!'); }} className="grid grid-cols-1 md:grid-cols-5 gap-2 bg-amber-50 p-3 rounded-2xl border">
          <select required value={mfgForm.rawItem} onChange={(e) => setMfgForm({ ...mfgForm, rawItem: e.target.value })} className="p-2 rounded-lg border bg-white font-bold"><option value="">-- المادة الخام المستهلكة --</option>{(catalogItems || []).map((i) => <option key={i.id} value={i.name}>{i.name}</option>)}</select>
          <input type="number" step="0.01" placeholder="كمية الخام" value={mfgForm.rawQty} onChange={(e) => setMfgForm({ ...mfgForm, rawQty: Number(e.target.value) })} className="p-2 rounded-lg border bg-white text-center font-bold" />
          <select required value={mfgForm.prodItem} onChange={(e) => setMfgForm({ ...mfgForm, prodItem: e.target.value })} className="p-2 rounded-lg border bg-white font-bold"><option value="">-- المنتج التام المصنع --</option>{(catalogItems || []).map((i) => <option key={i.id} value={i.name}>{i.name}</option>)}</select>
          <input type="number" step="0.01" placeholder="الكمية المنتجة" value={mfgForm.prodQty} onChange={(e) => setMfgForm({ ...mfgForm, prodQty: Number(e.target.value) })} className="p-2 rounded-lg border bg-white text-center font-bold" />
          <button type="submit" className="bg-slate-900 text-amber-400 rounded-lg font-black p-2">⚙️ تنفيذ أمر التصنيع</button>
        </form>
      </div>
    );
  }
