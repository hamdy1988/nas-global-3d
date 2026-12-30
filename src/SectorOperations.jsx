import React, { useState } from 'react';

export default function SectorOperations({ industry = 'trading', catalogItems = [], invoices = [], bills = [], setCatalogItems = () => {}, setInvoices = () => {}, setBills = () => {} }) {
  const [sub, setSub] = useState('tab1');
  const [cart, setCart] = useState([]);
  const [orderType, setOrderType] = useState('محلي (صالة)');
  const [tables, setTables] = useState(Array.from({ length: 8 }, (_, i) => ({ id: i + 1, status: 'متاحة', guests: 0, total: 0 })));
  const [shiftCash, setShiftCash] = useState({ opening: 500, actual: 0 });
  const [patients, setPatients] = useState([]);
  const [ptForm, setPtForm] = useState({ fileNo: 'MRN-101', name: '', doctor: 'الباطنية', apptDate: new Date().toISOString().slice(0, 10), insurance: 'بوبا العربية', coverage: 80, fee: 200 });
  const [boms, setBoms] = useState([]);
  const [bomForm, setBomForm] = useState({ product: '', raw: '', qtyPerUnit: 1, laborCost: 10 });
  const [trucks, setTrucks] = useState([{ plate: 'أ ب ج 1234', driver: 'محمد سالم', expiry: '2027-03-15', rev: 0, cost: 0 }]);
  const [truckForm, setTruckForm] = useState({ plate: '', driver: '', expiry: '' });
  const [tripForm, setTripForm] = useState({ truck: '', route: '', client: '', revenue: 0, fuel: 0 });
  const [contracts, setContracts] = useState([]);
  const [selectedProj, setSelectedProj] = useState(null);
  const [ctForm, setCtForm] = useState({ client: '', service: '', cycle: 'شهري', amount: 0, hours: 10 });

  const items = Array.isArray(catalogItems) ? catalogItems : [];
  const addToCart = (it) => setCart((p) => p.some((x) => x.id === it.id) ? p.map((x) => x.id === it.id ? { ...x, qty: x.qty + 1 } : x) : [...p, { id: it.id, desc: it.name, qty: 1, price: Number(it.rate || 0) }]);
  const checkoutPOS = () => {
    if (!cart.length) return;
    const id = `POS-${Date.now().toString().slice(-5)}`;
    setInvoices((p) => [{ id, date: new Date().toISOString().slice(0, 10), project: orderType, client: `عميل (${orderType})`, status: 'مدفوعة', items: cart }, ...p]);
    setCart([]);
    alert(`✓ تم إصدار الفاتورة الضريبية (${id}) وترحيلها!`);
  };
  if (industry === 'restaurants' || industry === 'trading') {
    const subTotal = cart.reduce((a, b) => a + b.qty * b.price, 0);
    return (
      <div className="space-y-4 text-xs">
        <div className="flex gap-2 border-b pb-2">
          <button type="button" onClick={() => setSub('tab1')} className={`px-3.5 py-2 rounded-xl font-black ${sub === 'tab1' ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>{industry === 'restaurants' ? '🍽️ كاشير الطلبات (POS)' : '🖥️ نقطة البيع السريعة (POS)'}</button>
          <button type="button" onClick={() => setSub('tab2')} className={`px-3.5 py-2 rounded-xl font-black ${sub === 'tab2' ? 'bg-amber-500 text-slate-950' : 'bg-slate-100'}`}>{industry === 'restaurants' ? '🪑 إدارة الطاولات (Tables)' : '🏷️ ملصقات الباركود والأسعار'}</button>
          <button type="button" onClick={() => setSub('tab3')} className={`px-3.5 py-2 rounded-xl font-black ${sub === 'tab3' ? 'bg-slate-900 text-white' : 'bg-slate-100'}`}>💰 إقفال الوردية والجرد</button>
        </div>
        {sub === 'tab1' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 bg-slate-50 p-4 rounded-3xl border space-y-3">
              {industry === 'restaurants' && <div className="flex gap-1">{['محلي (صالة)', 'سفري', 'تطبيقات توصيل'].map((t) => (<button key={t} type="button" onClick={() => setOrderType(t)} className={`px-3 py-1.5 rounded-lg font-black ${orderType === t ? 'bg-amber-500 text-slate-950' : 'bg-white border'}`}>{t}</button>))}</div>}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">{items.map((it) => (<button key={it.id} type="button" onClick={() => addToCart(it)} className="p-3 bg-white hover:bg-blue-50 border rounded-2xl text-right shadow-sm"><div className="font-black">{it.name}</div><div className="text-blue-700 font-black">{Number(it.rate).toLocaleString()} ر.س</div></button>))}</div>
            </div>
            <div className="bg-slate-900 text-white p-4 rounded-3xl flex flex-col justify-between space-y-3">
              <div className="space-y-1.5"><div className="font-black border-b border-white/10 pb-2">سلة الطلبات</div>{cart.map((c, i) => (<div key={i} className="flex justify-between bg-white/10 p-2 rounded-xl"><span>{c.desc} × {c.qty}</span><b>{(c.qty * c.price).toLocaleString()} ر.س</b></div>))}</div>
              <div className="border-t border-white/10 pt-2 space-y-2"><div className="flex justify-between font-black text-amber-400 text-sm"><span>الإجمالي + الضريبة:</span><span>{(subTotal * 1.15).toFixed(2)} ر.س</span></div><button type="button" onClick={checkoutPOS} className="w-full bg-emerald-500 text-slate-950 py-2.5 rounded-xl font-black">تحصيل وإصدار الفاتورة 🖨️</button></div>
            </div>
          </div>
        )}
        {sub === 'tab2' && industry === 'restaurants' && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{tables.map((tb) => (<div key={tb.id} className={`p-4 rounded-2xl border-2 text-center space-y-2 ${tb.status === 'مشغولة' ? 'border-amber-500 bg-amber-50' : 'border-emerald-300 bg-emerald-50/40'}`}><div className="font-black text-sm">طاولة #{tb.id}</div><div className="font-bold">{tb.status}</div><button type="button" onClick={() => setTables((l) => l.map((x) => x.id === tb.id ? { ...x, status: x.status === 'متاحة' ? 'مشغولة' : 'متاحة' } : x))} className="bg-slate-900 text-white px-3 py-1 rounded-lg font-black">{tb.status === 'متاحة' ? 'حجز الطاولة' : 'إخلاء الطاولة'}</button></div>))}</div>
        )}
        {sub === 'tab2' && industry === 'trading' && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{items.map((it) => (<div key={it.id} className="p-3 border-2 border-dashed rounded-xl text-center bg-white space-y-1"><div className="font-black">{it.name}</div><div className="font-mono text-[10px] tracking-widest bg-slate-100 py-1">|||| {it.sku || it.id} ||||</div><div className="font-black text-blue-800">{Number(it.rate).toLocaleString()} SAR</div></div>))}</div>
        )}
        {sub === 'tab3' && (
          <div className="max-w-md bg-slate-50 p-4 rounded-2xl border space-y-3"><div className="font-black text-sm">إقفال وردية الصندوق (Shift Z-Report)</div><div className="flex justify-between"><span>عهدة بداية الوردية:</span><input type="number" value={shiftCash.opening} onChange={(e) => setShiftCash({ ...shiftCash, opening: Number(e.target.value) })} className="w-28 p-1.5 border rounded bg-white text-center font-bold" /></div><div className="flex justify-between"><span>الجرد الفعلي بالدرج:</span><input type="number" value={shiftCash.actual} onChange={(e) => setShiftCash({ ...shiftCash, actual: Number(e.target.value) })} className="w-28 p-1.5 border rounded bg-white text-center font-bold" /></div><div className="flex justify-between font-black text-blue-900 border-t pt-2"><span>الفرق (زيادة / عجز):</span><span>{(shiftCash.actual - shiftCash.opening).toLocaleString()} ر.س</span></div></div>
        )}
      </div>
    );
  }
  if (industry === 'medical') {
    return (
      <div className="space-y-4 text-xs">
        <div className="flex gap-2 border-b pb-2">
          <button type="button" onClick={() => setSub('tab1')} className={`px-3.5 py-2 rounded-xl font-black ${sub === 'tab1' ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>🩺 استقبال المرضى والمواعيد</button>
          <button type="button" onClick={() => setSub('tab2')} className={`px-3.5 py-2 rounded-xl font-black ${sub === 'tab2' ? 'bg-amber-500 text-slate-950' : 'bg-slate-100'}`}>🛡️ مطالبات شركات التأمين</button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); const patientShare = +(ptForm.fee * (1 - ptForm.coverage / 100)).toFixed(2); const insShare = +(ptForm.fee - patientShare).toFixed(2); setPatients((p) => [{ id: Date.now(), ...ptForm, patientShare, insShare }, ...p]); setInvoices((p) => [{ id: `CLN-${Date.now().toString().slice(-4)}`, date: ptForm.apptDate, project: ptForm.doctor, client: `${ptForm.name} (${ptForm.fileNo})`, status: 'مدفوعة', items: [{ desc: `كشفية طبية - عيادة ${ptForm.doctor}`, qty: 1, price: patientShare }] }, ...p]); }} className="grid grid-cols-1 md:grid-cols-7 gap-2 bg-blue-50 p-3 rounded-2xl border">
          <input type="text" placeholder="رقم الملف" value={ptForm.fileNo} onChange={(e) => setPtForm({ ...ptForm, fileNo: e.target.value })} className="p-2 rounded-lg border bg-white font-mono" />
          <input type="text" required placeholder="اسم المريض *" value={ptForm.name} onChange={(e) => setPtForm({ ...ptForm, name: e.target.value })} className="p-2 rounded-lg border bg-white font-bold" />
          <input type="text" placeholder="العيادة / الطبيب" value={ptForm.doctor} onChange={(e) => setPtForm({ ...ptForm, doctor: e.target.value })} className="p-2 rounded-lg border bg-white font-bold" />
          <input type="date" value={ptForm.apptDate} onChange={(e) => setPtForm({ ...ptForm, apptDate: e.target.value })} className="p-2 rounded-lg border bg-white" />
          <input type="text" placeholder="شركة التأمين" value={ptForm.insurance} onChange={(e) => setPtForm({ ...ptForm, insurance: e.target.value })} className="p-2 rounded-lg border bg-white" />
          <input type="number" placeholder="تحمل التأمين %" value={ptForm.coverage} onChange={(e) => setPtForm({ ...ptForm, coverage: Number(e.target.value) })} className="p-2 rounded-lg border bg-white text-center" />
          <button type="submit" className="bg-blue-600 text-white rounded-lg font-black p-2">+ حجز وفاتورة</button>
        </form>
        <table className="w-full text-right border-collapse"><thead><tr className="bg-slate-50 border-y"><th className="p-2">الملف</th><th className="p-2">المريض</th><th className="p-2">العيادة والموعد</th><th className="p-2">التأمين</th><th className="p-2">حصة المريض</th><th className="p-2">مطالبة التأمين</th></tr></thead><tbody className="divide-y">{patients.map((pt) => (<tr key={pt.id}><td className="p-2 font-mono">{pt.fileNo}</td><td className="p-2 font-bold">{pt.name}</td><td className="p-2">{pt.doctor} ({pt.apptDate})</td><td className="p-2">{pt.insurance} ({pt.coverage}%)</td><td className="p-2 font-black text-emerald-700">{pt.patientShare} ر.س</td><td className="p-2 font-black text-blue-700">{pt.insShare} ر.س</td></tr>))}</tbody></table>
            {selectedProj && (() => {
        const pInvs = (invoices || []).filter((x) => (x.project || '').includes(selectedProj.name) || selectedProj.name.includes(x.project || '___'));
        const pBills = (bills || []).filter((x) => (x.project || '').includes(selectedProj.name) || selectedProj.name.includes(x.project || '___'));
        const rev = pInvs.reduce((s, i) => s + (i.items || []).reduce((a, b) => a + Number(b.qty) * Number(b.price), 0), 0);
        const cost = pBills.reduce((s, b) => s + Number(b.netAmount || 0), 0);
        return (
          <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-4 space-y-3 mt-3">
            <div className="flex justify-between items-center border-b border-blue-200 pb-2">
              <div className="font-black text-sm text-blue-950">📊 المركز المالي للمشروع: {selectedProj.name}</div>
              <button type="button" onClick={() => setSelectedProj(null)} className="text-xs font-black text-rose-600">✕ إغلاق</button>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-white p-2.5 rounded-xl border"><span className="text-[10px] text-slate-500 block">إيرادات المشروع ({pInvs.length} فاتورة)</span><b className="text-emerald-700 text-sm">{rev.toLocaleString()} ر.س</b></div>
              <div className="bg-white p-2.5 rounded-xl border"><span className="text-[10px] text-slate-500 block">تكاليف ومشتريات ({pBills.length} فاتورة)</span><b className="text-rose-700 text-sm">{cost.toLocaleString()} ر.س</b></div>
              <div className="bg-white p-2.5 rounded-xl border"><span className="text-[10px] text-slate-500 block">صافي ربح المشروع</span><b className="text-blue-900 text-sm">{(rev - cost).toLocaleString()} ر.س</b></div>
            </div>
          </div>
        );
      })()}
      </div>
    );
  }

  if (industry === 'manufacturing') {
    return (
      <div className="space-y-4 text-xs">
        <div className="font-black text-sm">🏭 التصنيع وقائمة مكونات المنتج (MRP & BOM)</div>
        <form onSubmit={(e) => { e.preventDefault(); setBoms((p) => [{ id: Date.now(), ...bomForm }, ...p]); }} className="grid grid-cols-1 md:grid-cols-5 gap-2 bg-amber-50 p-3 rounded-2xl border">
          <select required value={bomForm.product} onChange={(e) => setBomForm({ ...bomForm, product: e.target.value })} className="p-2 rounded-lg border bg-white font-bold"><option value="">-- المنتج النهائي --</option>{items.map((i) => <option key={i.id} value={i.name}>{i.name}</option>)}</select>
          <select required value={bomForm.raw} onChange={(e) => setBomForm({ ...bomForm, raw: e.target.value })} className="p-2 rounded-lg border bg-white font-bold"><option value="">-- المادة الخام --</option>{items.map((i) => <option key={i.id} value={i.name}>{i.name}</option>)}</select>
          <input type="number" step="0.01" placeholder="كمية الخام للوحدة" value={bomForm.qtyPerUnit} onChange={(e) => setBomForm({ ...bomForm, qtyPerUnit: Number(e.target.value) })} className="p-2 rounded-lg border bg-white text-center font-bold" />
          <input type="number" placeholder="تكلفة التشغيل للوحدة" value={bomForm.laborCost} onChange={(e) => setBomForm({ ...bomForm, laborCost: Number(e.target.value) })} className="p-2 rounded-lg border bg-white text-center" />
          <button type="submit" className="bg-slate-900 text-amber-400 rounded-lg font-black p-2">+ حفظ وصفة التصنيع</button>
        </form>
        <div className="space-y-2">{boms.map((b) => (<div key={b.id} className="p-3 border rounded-2xl flex justify-between items-center bg-white"><div><b>{b.product}</b> ← يستهلك {b.qtyPerUnit} من <b>{b.raw}</b> (تكلفة تشغيل: {b.laborCost} ر.س)</div><button type="button" onClick={() => { setCatalogItems((list) => list.map((it) => it.name === b.raw ? { ...it, openingQty: Number(it.openingQty || 0) - Number(b.qtyPerUnit) } : it.name === b.product ? { ...it, openingQty: Number(it.openingQty || 0) + 1 } : it)); alert('✓ تم إنتاج وحدة وتحديث المخزون!'); }} className="bg-emerald-600 text-white px-3 py-1.5 rounded-xl font-black">⚙️ إنتاج 1 وحدة الآن</button></div>))}</div>
      </div>
    );
  }
  return (
    <div className="space-y-4 text-xs">
      {industry === 'logistics' ? (
        <div className="space-y-4">
          <div className="flex gap-2 border-b pb-2"><button type="button" onClick={() => setSub('tab1')} className={`px-3.5 py-2 rounded-xl font-black ${sub === 'tab1' ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>🚚 بوليصات الشحن</button><button type="button" onClick={() => setSub('tab2')} className={`px-3.5 py-2 rounded-xl font-black ${sub === 'tab2' ? 'bg-amber-500 text-slate-950' : 'bg-slate-100'}`}>🛠️ الأسطول وتنبيهات الاستمارة</button></div>
          {sub === 'tab1' ? (
            <form onSubmit={(e) => { e.preventDefault(); setInvoices((p) => [{ id: `TRP-${Date.now().toString().slice(-4)}`, date: new Date().toISOString().slice(0, 10), project: tripForm.truck, client: tripForm.client, status: 'غير مدفوعة', items: [{ desc: `بوليصة نقل: ${tripForm.route}`, qty: 1, price: Number(tripForm.revenue) }] }, ...p]); setTrucks((l) => l.map((t) => t.plate === tripForm.truck ? { ...t, rev: t.rev + Number(tripForm.revenue), cost: t.cost + Number(tripForm.fuel) } : t)); alert('✓ تم إصدار البوليصة والفاتورة!'); }} className="grid grid-cols-1 md:grid-cols-6 gap-2 bg-slate-50 p-3 rounded-2xl border">
              <select required value={tripForm.truck} onChange={(e) => setTripForm({ ...tripForm, truck: e.target.value })} className="p-2 rounded-lg border bg-white font-bold"><option value="">-- اختر الشاحنة --</option>{trucks.map((t) => <option key={t.plate} value={t.plate}>{t.plate} ({t.driver})</option>)}</select>
              <input type="text" required placeholder="خط السير" value={tripForm.route} onChange={(e) => setTripForm({ ...tripForm, route: e.target.value })} className="p-2 rounded-lg border bg-white" />
              <input type="text" required placeholder="العميل *" value={tripForm.client} onChange={(e) => setTripForm({ ...tripForm, client: e.target.value })} className="p-2 rounded-lg border bg-white font-bold" />
              <input type="number" required placeholder="أجرة الشحنة" value={tripForm.revenue || ''} onChange={(e) => setTripForm({ ...tripForm, revenue: Number(e.target.value) })} className="p-2 rounded-lg border bg-white font-bold" />
              <input type="number" placeholder="الديزل والصيانة" value={tripForm.fuel || ''} onChange={(e) => setTripForm({ ...tripForm, fuel: Number(e.target.value) })} className="p-2 rounded-lg border bg-white" />
              <button type="submit" className="bg-blue-600 text-white rounded-lg font-black p-2">+ إصدار بوليصة</button>
            </form>
          ) : (
            <div className="space-y-3">
              <form onSubmit={(e) => { e.preventDefault(); setTrucks((p) => [...p, { ...truckForm, rev: 0, cost: 0 }]); setTruckForm({ plate: '', driver: '', expiry: '' }); }} className="grid grid-cols-1 md:grid-cols-4 gap-2 bg-slate-50 p-3 rounded-2xl border"><input type="text" required placeholder="رقم اللوحة" value={truckForm.plate} onChange={(e) => setTruckForm({ ...truckForm, plate: e.target.value })} className="p-2 rounded-lg border bg-white font-bold" /><input type="text" required placeholder="اسم السائق" value={truckForm.driver} onChange={(e) => setTruckForm({ ...truckForm, driver: e.target.value })} className="p-2 rounded-lg border bg-white" /><input type="date" value={truckForm.expiry} onChange={(e) => setTruckForm({ ...truckForm, expiry: e.target.value })} className="p-2 rounded-lg border bg-white" /><button type="submit" className="bg-slate-900 text-white rounded-lg font-black p-2">+ إضافة شاحنة</button></form>
              <table className="w-full text-right border-collapse"><thead><tr className="bg-slate-50 border-y"><th className="p-2">الشاحنة</th><th className="p-2">السائق</th><th className="p-2">انتهاء الاستمارة</th><th className="p-2">الإيراد</th><th className="p-2">المصاريف</th><th className="p-2">صافي الربح</th></tr></thead><tbody className="divide-y">{trucks.map((t) => (<tr key={t.plate}><td className="p-2 font-bold">{t.plate}</td><td className="p-2">{t.driver}</td><td className="p-2 font-mono">{t.expiry}</td><td className="p-2 text-emerald-700 font-bold">{t.rev}</td><td className="p-2 text-rose-700">{t.cost}</td><td className="p-2 font-black">{t.rev - t.cost} ر.س</td></tr>))}</tbody></table>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="font-black text-sm">🏢 العقود الدورية والاشتراكات</div>
          <form onSubmit={(e) => { e.preventDefault(); setContracts((p) => [{ id: Date.now(), ...ctForm }, ...p]); }} className="grid grid-cols-1 md:grid-cols-5 gap-2 bg-slate-50 p-3 rounded-2xl border"><input type="text" required placeholder="العميل *" value={ctForm.client} onChange={(e) => setCtForm({ ...ctForm, client: e.target.value })} className="p-2 rounded-lg border bg-white font-bold" /><input type="text" required placeholder="الخدمة / العقد" value={ctForm.service} onChange={(e) => setCtForm({ ...ctForm, service: e.target.value })} className="p-2 rounded-lg border bg-white font-bold" /><select value={ctForm.cycle} onChange={(e) => setCtForm({ ...ctForm, cycle: e.target.value })} className="p-2 rounded-lg border bg-white font-bold"><option value="شهري">شهري</option><option value="ربع سنوي">ربع سنوي</option><option value="سنوي">سنوي</option></select><input type="number" required placeholder="قيمة الدورة" value={ctForm.amount || ''} onChange={(e) => setCtForm({ ...ctForm, amount: Number(e.target.value) })} className="p-2 rounded-lg border bg-white font-bold" /><button type="submit" className="bg-blue-600 text-white rounded-lg font-black p-2">+ إضافة عقد</button></form>
          <div className="space-y-2">{contracts.map((ct) => (<div key={ct.id} className="p-3 border rounded-2xl flex justify-between items-center bg-white"><div><b>{ct.client}</b> — {ct.service} ({ct.cycle}: {Number(ct.amount).toLocaleString()} ر.س)</div><button type="button" onClick={() => { setInvoices((p) => [{ id: `REC-${Date.now().toString().slice(-4)}`, date: new Date().toISOString().slice(0, 10), project: ct.service, client: ct.client, status: 'غير مدفوعة', items: [{ desc: `${ct.service} (${ct.cycle})`, qty: 1, price: Number(ct.amount) }] }, ...p]); alert('✓ تم إصدار فاتورة الدورة!'); }} className="bg-emerald-600 text-white px-3 py-1.5 rounded-xl font-black">إصدار فاتورة الآن</button></div>))}</div>
        </div>
      )}

      {(() => {
        let imp = [];
        try { imp = JSON.parse(localStorage.getItem('nas_imported_projects_v1') || '[]'); } catch {}
        
        return (
          <div className="bg-white border rounded-2xl p-4 space-y-2 mt-4">
            <div className="flex justify-between items-center"><div className="font-black text-sm text-slate-900">المشاريع ومراكز التكلفة ({imp.length})</div><label className="bg-amber-400 hover:bg-amber-500 text-slate-950 px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer">📥 رفع ملف المشاريع (CSV)<input type="file" accept=".csv,.txt" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = (ev) => { const lines = String(ev.target.result).split(/\r?\n/).map((l) => l.trim()).filter(Boolean); if (lines.length < 2) return; const h = lines[0].split(/[;,\t]/).map((x) => x.replace(/^"|"$/g, '').trim()); const nI = h.findIndex((x) => /project name|اسم المشروع|مشروع/i.test(x) && !/id|رقم/i.test(x));
                const cI = h.findIndex((x) => /customer|client|عميل/i.test(x)); const bI = h.findIndex((x) => /budget|cost|amount|قيمة|ميزانية/i.test(x)); const list = lines.slice(1).map((ln, i) => { const cols = ln.split(/[;,\t]/).map((x) => x.replace(/^"|"$/g, '').trim()); const rawName = nI !== -1 ? cols[nI] : (cols.find((v) => v && !/^\d+$/.test(v)) || cols[0]);
                  return { id: Date.now() + i, name: rawName || '', client: cI !== -1 ? (cols[cI] || '-') : '-', budget: bI !== -1 ? (parseFloat((cols[bI] || '0').replace(/,/g, '')) || 0) : 0, status: 'نشط' }; }).filter((x) => x.name); const prev = JSON.parse(localStorage.getItem('nas_imported_projects_v1') || '[]'); localStorage.setItem('nas_imported_projects_v1', JSON.stringify([...list, ...prev])); alert('✓ تم استيراد ' + list.length + ' مشروع بنجاح!'); setContracts((c) => [...c]); }; r.readAsText(f, 'UTF-8'); e.target.value = ''; }} className="hidden" /></label></div>
            <table className="w-full text-right border-collapse">
              <thead><tr className="bg-slate-50 border-y text-slate-600"><th className="p-2.5">اسم المشروع</th><th className="p-2.5">العميل</th><th className="p-2.5 text-center">الميزانية / القيمة</th><th className="p-2.5 text-center">الحالة</th></tr></thead>
              <tbody className="divide-y">{imp.map((pr, idx) => (<tr key={pr.id || idx} className="hover:bg-blue-50/40"><td className="p-2.5 font-bold text-blue-700 underline cursor-pointer" onClick={() => setSelectedProj(pr)}>{pr.name}</td><td className="p-2.5 text-slate-600">{pr.client || '-'}</td><td className="p-2.5 text-center font-black text-blue-800">{Number(pr.budget || 0).toLocaleString()} ر.س</td><td className="p-2.5 text-center"><span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full text-[10px] font-bold">{pr.status || 'نشط'}</span></td></tr>))}</tbody>
            </table>
          </div>
        );
      })()}

      {(() => {
        let imp = [];
        try { imp = JSON.parse(localStorage.getItem('nas_imported_projects_v1') || '[]'); } catch {}
        if (!imp.length) return null;
        return (
          <div className="bg-white border rounded-2xl p-4 space-y-2 mt-4">
            <div className="font-black text-sm text-slate-900">المشاريع ومراكز التكلفة المستوردة ({imp.length})</div>
            <table className="w-full text-right border-collapse">
              <thead><tr className="bg-slate-50 border-y text-slate-600"><th className="p-2.5">اسم المشروع</th><th className="p-2.5">العميل</th><th className="p-2.5 text-center">الميزانية / القيمة</th><th className="p-2.5 text-center">الحالة</th></tr></thead>
              <tbody className="divide-y">{imp.map((pr, idx) => (<tr key={pr.id || idx} className="hover:bg-blue-50/40"><td className="p-2.5 font-bold text-slate-900">{pr.name}</td><td className="p-2.5 text-slate-600">{pr.client || '-'}</td><td className="p-2.5 text-center font-black text-blue-800">{Number(pr.budget || 0).toLocaleString()} ر.س</td><td className="p-2.5 text-center"><span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full text-[10px] font-bold">{pr.status || 'نشط'}</span></td></tr>))}</tbody>
            </table>
          </div>
        );
      })()}
    </div>
  );
}
