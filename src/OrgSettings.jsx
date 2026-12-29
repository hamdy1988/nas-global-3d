import React, { useState } from 'react';

const INDUSTRY_PRESETS = {
  contracting: {
    label: 'المقاولات والإنشاءات',
    costCenterLabel: 'المشروع / الموقع',
    coa: [
      { code: '1101', name: 'النقدية بالخزينة', type: 'الأصول', balance: 0 },
      { code: '1102', name: 'الحساب البنكي الجاري', type: 'الأصول', balance: 0 },
      { code: '1201', name: 'ذمم العملاء والمستخلصات', type: 'الأصول', balance: 0 },
      { code: '2101', name: 'ذمم الموردين ومقاولي الباطن', type: 'الخصوم', balance: 0 },
      { code: '2201', name: 'ضريبة القيمة المضافة (15%)', type: 'الخصوم', balance: 0 },
      { code: '3101', name: 'رأس المال', type: 'حقوق الملكية', balance: 0 },
      { code: '4101', name: 'إيرادات عقود المقاولات والمستخلصات', type: 'الإيرادات', balance: 0 },
      { code: '5101', name: 'تكلفة مواد البناء والمصنعيات', type: 'المصروفات', balance: 0 },
      { code: '5201', name: 'الرواتب والأجور والإقامات', type: 'المصروفات', balance: 0 }
    ]
  },
  trading: {
    label: 'التجارة والتجزئة والمعارض',
    costCenterLabel: 'الفرع / المعرض',
    coa: [
      { code: '1101', name: 'صندوق الكاشير', type: 'الأصول', balance: 0 },
      { code: '1102', name: 'البنك ونقاط البيع (مدى)', type: 'الأصول', balance: 0 },
      { code: '1301', name: 'مخزون البضائع', type: 'الأصول', balance: 0 },
      { code: '2101', name: 'ذمم الموردين', type: 'الخصوم', balance: 0 },
      { code: '2201', name: 'ضريبة القيمة المضافة (15%)', type: 'الخصوم', balance: 0 },
      { code: '4101', name: 'إيرادات المبيعات', type: 'الإيرادات', balance: 0 },
      { code: '5101', name: 'تكلفة البضاعة المباعة', type: 'المصروفات', balance: 0 },
      { code: '5201', name: 'إيجارات المعارض والرواتب', type: 'المصروفات', balance: 0 }
    ]
  },
  services: {
    label: 'الخدمات والاستشارات والمكاتب',
    costCenterLabel: 'العقد / القسم',
    coa: [
      { code: '1102', name: 'الحساب البنكي الجاري', type: 'الأصول', balance: 0 },
      { code: '1201', name: 'ذمم العملاء', type: 'الأصول', balance: 0 },
      { code: '2201', name: 'ضريبة القيمة المضافة (15%)', type: 'الخصوم', balance: 0 },
      { code: '4101', name: 'إيرادات الخدمات والاستشارات', type: 'الإيرادات', balance: 0 },
      { code: '5201', name: 'الرواتب والمصاريف الإدارية والتسويق', type: 'المصروفات', balance: 0 }
    ]
  }
};

export default function OrgSettings({ orgProfile, setOrgProfile, companyVat, setCompanyVat, setCoa }) {
  const [savedMsg, setSavedMsg] = useState(false);

  const handleLogoUpload = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => setOrgProfile((p) => ({ ...p, logo: String(r.result) }));
    r.readAsDataURL(f);
  };

  const applyIndustryPreset = (key) => {
    const preset = INDUSTRY_PRESETS[key];
    if (!preset) return;
    setOrgProfile((p) => ({ ...p, industry: key, costCenterLabel: preset.costCenterLabel }));
    if (window.confirm(`هل تريد تحميل شجرة الحسابات القياسية لنشاط (${preset.label}) تلقائيا`)) {
      setCoa(preset.coa);
    }
  };

  return (
    <div className="max-w-3xl space-y-5 text-xs">
      <div className="bg-slate-50 p-5 rounded-3xl border space-y-4">
        <div className="border-b pb-3 flex justify-between items-center">
          <div>
            <h3 className="text-base font-black text-slate-900">إعدادات المنشأة والنشاط التجاري (Organization Profile)</h3>
            <p className="text-slate-500">تطبق هذه البيانات تلقائيا على جميع الفواتير الضريبية والتقارير ومسميات مراكز التكلفة</p>
          </div>
          {orgProfile.logo && <img src={orgProfile.logo} alt="Logo" className="h-12 object-contain bg-white p-1.5 rounded-xl border" />}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="font-bold text-slate-700 block mb-1">اسم المنشأة الرسمي</label>
            <input type="text" value={orgProfile.name} onChange={(e) => setOrgProfile((p) => ({ ...p, name: e.target.value }))} className="w-full p-2.5 rounded-xl border bg-white font-bold" />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">الرقم الضريبي (ZATCA VAT - 15 رقم)</label>
            <input type="text" maxLength={15} value={companyVat} onChange={(e) => setCompanyVat(e.target.value)} className="w-full p-2.5 rounded-xl border bg-white font-mono font-bold" />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">نوع النشاط التجاري (يضبط النظام تلقائيا)</label>
            <select value={orgProfile.industry} onChange={(e) => applyIndustryPreset(e.target.value)} className="w-full p-2.5 rounded-xl border bg-blue-50 border-blue-300 text-blue-950 font-black">
              <option value="contracting">🏗️ المقاولات والإنشاءات</option>
              <option value="trading">🛒 التجارة والتجزئة والمعارض</option>
              <option value="services">🏢 الخدمات والاستشارات والمكاتب</option>
            </select>
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">مسمى مركز التكلفة في النظام</label>
            <input type="text" value={orgProfile.costCenterLabel} onChange={(e) => setOrgProfile((p) => ({ ...p, costCenterLabel: e.target.value }))} className="w-full p-2.5 rounded-xl border bg-white font-bold" />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">العنوان / المدينة</label>
            <input type="text" value={orgProfile.address} onChange={(e) => setOrgProfile((p) => ({ ...p, address: e.target.value }))} className="w-full p-2.5 rounded-xl border bg-white font-bold" />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">شعار المنشأة (يظهر على الفواتير PDF)</label>
            <input type="file" accept="image/*" onChange={handleLogoUpload} className="w-full p-2 rounded-xl border bg-white text-[11px]" />
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button type="button" onClick={() => { setSavedMsg(true); setTimeout(() => setSavedMsg(false), 2500); }} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-black shadow">حفظ إعدادات المنشأة</button>
          {savedMsg && <span className="text-emerald-700 font-black">✓ تم الحفظ وتحديث هوية النظام بنجاح!</span>}
        </div>
      </div>
    </div>
  );
}
