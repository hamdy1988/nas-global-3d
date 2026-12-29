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
    </div>
  );
}
