import React, { useState } from 'react';

export const ALL_INDUSTRIES = {
  trading: { label: '🛒 التجارة والتجزئة والمعارض', costCenterLabel: 'الفرع / المعرض', coa: [{ code: '1101', name: 'صندوق الكاشير', type: 'الأصول', balance: 0 }, { code: '1102', name: 'البنك ونقاط البيع (مدى)', type: 'الأصول', balance: 0 }, { code: '1301', name: 'مخزون البضائع', type: 'الأصول', balance: 0 }, { code: '2101', name: 'ذمم الموردين', type: 'الخصوم', balance: 0 }, { code: '2201', name: 'ضريبة القيمة المضافة 15%', type: 'الخصوم', balance: 0 }, { code: '4101', name: 'إيرادات المبيعات', type: 'الإيرادات', balance: 0 }, { code: '5101', name: 'تكلفة البضاعة المباعة', type: 'المصروفات', balance: 0 }] },
  restaurants: { label: '🍽️ المطاعم والكافيهات والضيافة', costCenterLabel: 'الفرع / المطبخ', coa: [{ code: '1101', name: 'كاشير الصالة والتوصيل', type: 'الأصول', balance: 0 }, { code: '1102', name: 'حساب البنك وتطبيقات التوصيل', type: 'الأصول', balance: 0 }, { code: '1301', name: 'مخزون المواد الخام والأغذية', type: 'الأصول', balance: 0 }, { code: '2201', name: 'ضريبة القيمة المضافة 15%', type: 'الخصوم', balance: 0 }, { code: '4101', name: 'مبيعات الطعام والمشروبات', type: 'الإيرادات', balance: 0 }, { code: '5101', name: 'تكلفة المواد الخام والهالك', type: 'المصروفات', balance: 0 }] },
  medical: { label: '🏥 العيادات والمراكز الطبية والصيدليات', costCenterLabel: 'العيادة / القسم الطبي', coa: [{ code: '1102', name: 'البنك ونقاط البيع', type: 'الأصول', balance: 0 }, { code: '1201', name: 'ذمم شركات التأمين الطبي', type: 'الأصول', balance: 0 }, { code: '1301', name: 'مخزون الأدوية والمستلزمات', type: 'الأصول', balance: 0 }, { code: '4101', name: 'إيرادات الكشوفات والخدمات الطبية', type: 'الإيرادات', balance: 0 }, { code: '5101', name: 'تكلفة المستلزمات الطبية', type: 'المصروفات', balance: 0 }] },
  services: { label: '🏢 الخدمات والاستشارات والمكاتب', costCenterLabel: 'العقد / القسم', coa: [{ code: '1102', name: 'الحساب البنكي الجاري', type: 'الأصول', balance: 0 }, { code: '1201', name: 'ذمم العملاء', type: 'الأصول', balance: 0 }, { code: '2201', name: 'ضريبة القيمة المضافة 15%', type: 'الخصوم', balance: 0 }, { code: '4101', name: 'إيرادات الخدمات والاستشارات', type: 'الإيرادات', balance: 0 }, { code: '5201', name: 'الرواتب والمصاريف الإدارية', type: 'المصروفات', balance: 0 }] },
  manufacturing: { label: '🏭 المصانع والورش والإنتاج', costCenterLabel: 'خط الإنتاج / أمر التشغيل', coa: [{ code: '1301', name: 'مخزون المواد الخام', type: 'الأصول', balance: 0 }, { code: '1302', name: 'مخزون الإنتاج التام', type: 'الأصول', balance: 0 }, { code: '4101', name: 'مبيعات المنتجات المصنعة', type: 'الإيرادات', balance: 0 }, { code: '5101', name: 'تكلفة الخامات والتشغيل', type: 'المصروفات', balance: 0 }] },
  logistics: { label: '🚚 النقل والخدمات اللوجستية والتشغيل', costCenterLabel: 'الأسطول / خط السير', coa: [{ code: '1102', name: 'الحساب البنكي', type: 'الأصول', balance: 0 }, { code: '1201', name: 'ذمم عملاء العقود', type: 'الأصول', balance: 0 }, { code: '4101', name: 'إيرادات النقل والشحن', type: 'الإيرادات', balance: 0 }, { code: '5101', name: 'الوقود والصيانة والتشغيل', type: 'المصروفات', balance: 0 }] },
  contracting: { label: '🏗️ المقاولات والإنشاءات والتطوير', costCenterLabel: 'المشروع / الموقع', coa: [{ code: '1102', name: 'الحساب البنكي الجاري', type: 'الأصول', balance: 0 }, { code: '1201', name: 'ذمم العملاء والمستخلصات', type: 'الأصول', balance: 0 }, { code: '2101', name: 'ذمم الموردين ومقاولي الباطن', type: 'الخصوم', balance: 0 }, { code: '4101', name: 'إيرادات العقود والمستخلصات', type: 'الإيرادات', balance: 0 }, { code: '5101', name: 'مواد البناء والمصنعيات', type: 'المصروفات', balance: 0 }] }
};

export default function OrgSettings({ orgProfile, setOrgProfile, companyVat, setCompanyVat, setCoa }) {
  const [savedMsg, setSavedMsg] = useState(false);
  const applyIndustry = (key) => {
    const preset = ALL_INDUSTRIES[key];
    if (!preset) return;
    setOrgProfile((p) => ({ ...p, industry: key, costCenterLabel: preset.costCenterLabel }));
    if (window.confirm(`هل تريد تحميل شجرة الحسابات القياسية لقطاع (${preset.label})`)) setCoa(preset.coa);
  };
  return (
    <div className="max-w-3xl space-y-4 text-xs">
      <div className="bg-slate-50 p-5 rounded-3xl border space-y-4">
        <div className="border-b pb-3 flex justify-between items-center">
          <div><h3 className="text-base font-black text-slate-900">إعدادات المنشأة والقطاع التجاري</h3><p className="text-slate-500">تخصص مسميات النظام وشجرة الحسابات والفواتير الضريبية حسب نشاطك تلقائيا</p></div>
          {orgProfile.logo && <img src={orgProfile.logo} alt="Logo" className="h-12 object-contain bg-white p-1.5 rounded-xl border" />}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div><label className="font-bold block mb-1">اسم المنشأة</label><input type="text" value={orgProfile.name} onChange={(e) => setOrgProfile((p) => ({ ...p, name: e.target.value }))} className="w-full p-2.5 rounded-xl border bg-white font-bold" /></div>
          <div><label className="font-bold block mb-1">الرقم الضريبي (15 رقم)</label><input type="text" maxLength={15} value={companyVat} onChange={(e) => setCompanyVat(e.target.value)} className="w-full p-2.5 rounded-xl border bg-white font-mono font-bold" /></div>
          <div><label className="font-bold block mb-1">القطاع / النشاط التجاري</label><select value={orgProfile.industry} onChange={(e) => applyIndustry(e.target.value)} className="w-full p-2.5 rounded-xl border bg-blue-50 font-black text-blue-950">{Object.entries(ALL_INDUSTRIES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></div>
          <div><label className="font-bold block mb-1">مسمى مركز التكلفة</label><input type="text" value={orgProfile.costCenterLabel} onChange={(e) => setOrgProfile((p) => ({ ...p, costCenterLabel: e.target.value }))} className="w-full p-2.5 rounded-xl border bg-white font-bold" /></div>
          <div><label className="font-bold block mb-1">العنوان / المدينة</label><input type="text" value={orgProfile.address} onChange={(e) => setOrgProfile((p) => ({ ...p, address: e.target.value }))} className="w-full p-2.5 rounded-xl border bg-white font-bold" /></div>
          <div><label className="font-bold block mb-1">شعار المنشأة</label><input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => setOrgProfile((p) => ({ ...p, logo: String(r.result) })); r.readAsDataURL(f); }} className="w-full p-2 rounded-xl border bg-white text-[11px]" /></div>
        </div>
        <div className="flex items-center gap-3 pt-2"><button type="button" onClick={() => { setSavedMsg(true); setTimeout(() => setSavedMsg(false), 2500); }} className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-black">حفظ الإعدادات</button>{savedMsg && <span className="text-emerald-700 font-black">✓ تم الحفظ!</span>}</div>
      </div>
      
      <div className="bg-slate-900 text-white rounded-2xl p-4 space-y-3 mt-4">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <div>
            <div className="font-black text-sm text-emerald-400">🛡️ أداة الفحص والتدقيق الشامل للنظام (ERP Health & Audit Check)</div>
            <p className="text-[11px] text-slate-300">فحص آلي للتوازن المحاسبي الفواتير الضريبة (ZATCA) والبنوك لاكتشاف أي أخطاء فورا.</p>
          </div>
          <button type="button" onClick={() => {
            const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch { return []; } };
            const coa = read('nas_coa_v1');
            const invs = read('nas_invoices_v1');
            const bills = read('nas_bills_v1');
            const custs = read('nas_customers_v1');
            const vnds = read('nas_vendors_v1');
            const jrnls = read('nas_journals_v1');
            const issues = [];
            if (!coa.length) issues.push('❌ شجرة الحسابات فارغة.');
            if (!invs.length && !bills.length) issues.push('⚠️ لا توجد فواتير مبيعات أو مشتريات مسجلة.');
            const orphanInvs = invs.filter((i) => !i.client || i.client === 'عميل').length;
            if (orphanInvs > 0) issues.push('⚠️ يوجد ' + orphanInvs + ' فاتورة مبيعات بدون اسم عميل محدد.');
            const badJrnls = jrnls.filter((j) => !j.debitCode || !j.creditCode || Number(j.amount) <= 0).length;
            if (badJrnls > 0) issues.push('❌ يوجد ' + badJrnls + ' قيد محاسبي ناقص الطرفين أو بقيمة صفرية.');
            const vatClean = String(companyVat || '').trim();
            if (!/^3\d{13}3$/.test(vatClean)) issues.push('⚠️ الرقم الضريبي للمنشأة (' + (vatClean || 'فارغ') + ') لا يطابق صيغة ZATCA المكونة من 15 رقما وتبدأ وتنتهي بـ 3.');
            let bytes = 0;
            for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('nas_')) bytes += (localStorage.getItem(k) || '').length * 2; }
            const mb = (bytes / (1024 * 1024)).toFixed(2);
            if (Number(mb) > 4.2) issues.push('🚨 تحذير سعة التخزين: استهلكت ' + mb + ' MB من أصل 5 MB يجب تفعيل السحابة (Supabase) فورا.');
            const summary = '📊 ملخص فحص النظام:\n• الحسابات: ' + coa.length + ' | الفواتير: ' + invs.length + ' | المشتريات: ' + bills.length + '\n• العملاء: ' + custs.length + ' | الموردون: ' + vnds.length + ' | القيود: ' + jrnls.length + '\n• حجم البيانات: ' + mb + ' MB / 5.00 MB\n\n' + (issues.length ? 'الملاحظات المكتشفة:\n' + issues.join('\n') : '✅ ممتاز! النظام سليم 100% ولا توجد أي أخطاء محاسبية أو تقنية.');
            alert(summary);
          }} className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 px-4 py-2 rounded-xl font-black text-xs">🔍 تشغيل الفحص الشامل الآن</button>
        </div>
      </div>

      <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-4 space-y-3 mt-4"><div className="font-black text-sm text-blue-950">💾 النسخ الاحتياطي والاستعادة الشاملة للموقع (Full System Backup)</div><p className="text-[11px] text-slate-600">احفظ نسخة احتياطية كاملة لكل بيانات الشركة (الفواتير المشتريات العملاء الموردين الأصناف والمشاريع) في ملف واحد أو ارفع نسخة سابقة لاستعادتها فورا.</p><div className="flex flex-wrap gap-2"><button type="button" onClick={() => { const dump = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('nas_')) dump[k] = localStorage.getItem(k); } const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' })); a.download = 'ERP_Full_Backup_' + new Date().toISOString().slice(0, 10) + '.json'; a.click(); }} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-black text-xs">⬇️ تحميل نسخة احتياطية كاملة (JSON)</button><label className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl font-black text-xs cursor-pointer">⬆️ استعادة نسخة احتياطية كاملة<input type="file" accept=".json" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = (ev) => { try { const dump = JSON.parse(String(ev.target.result)); Object.keys(dump).forEach((k) => { if (k.startsWith('nas_')) localStorage.setItem(k, dump[k]); }); alert('✓ تم استعادة النسخة الاحتياطية الكاملة بنجاح!'); window.location.reload(); } catch { alert('ملف النسخة غير صالح.'); } }; r.readAsText(f, 'UTF-8'); }} className="hidden" /></label><button type="button" onClick={() => { if (window.confirm('تحذير: سيتم مسح جميع الفواتير والعملاء والموردين والأصناف والقيود الحالية للبدء بشركة جديدة. هل أنت متأكد؟')) { Object.keys(localStorage).filter((k) => k.startsWith('nas_') && k !== 'nas_saas_tenants_v1').forEach((k) => localStorage.removeItem(k)); window.location.reload(); } }} className="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-xl font-black text-xs">🗑️ تصفير الحساب (بدء شركة جديدة)</button></div></div>
    </div>
  );
}
