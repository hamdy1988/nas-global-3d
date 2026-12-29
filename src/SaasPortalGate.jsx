import { syncTenantToCloud, fetchAllTenantsFromCloud } from './cloudSync';
import { ALL_INDUSTRIES } from './OrgSettings';
﻿import React, { useState, useEffect } from 'react';
import { Building2, LogOut, Shield, CheckCircle2 } from 'lucide-react';
import AccountingPortal from './AccountingPortal';

export default function SaasPortalGate({ onBackToMain }) {
  const [tenants, setTenants] = useState(() => {
    try { return JSON.parse(localStorage.getItem('nas_saas_tenants_v1')) || [{ id: 'demo-1', company: 'شركة الأفق للتجارة والمقاولات', email: 'demo@company.sa', industry: 'trading', vat: '310000000000003', plan: 'pro', status: 'تجريبي (14 يوم)' }]; }
    catch { return []; }
  });
  const [currentUser, setCurrentUser] = useState(() => { try { return JSON.parse(sessionStorage.getItem('nas_saas_session')); } catch { return null; } });
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ company: '', email: '', password: '', industry: 'trading', vat: '' });

  useEffect(() => { localStorage.setItem('nas_saas_tenants_v1', JSON.stringify(tenants)); }, [tenants]);
  useEffect(() => { fetchAllTenantsFromCloud().then((list) => { if (list && list.length) setTenants(list); }); }, []);
  useEffect(() => { if (currentUser) sessionStorage.setItem('nas_saas_session', JSON.stringify(currentUser)); else sessionStorage.removeItem('nas_saas_session'); }, [currentUser]);

  const handleAuth = (e) => {
    e.preventDefault();
    if (form.email.trim().toLowerCase() === 'admin@nas.sa') {
      setCurrentUser({ id: 'super-admin', company: 'إدارة المنصة السحابية (Super Admin)', email: 'admin@nas.sa', isAdmin: true });
      return;
    }
    if (mode === 'signup') {
      const created = { id: 't-' + Date.now(), company: form.company, email: form.email, industry: form.industry, vat: form.vat || '310000000000003', plan: 'pro', status: 'تجريبي (14 يوم)' };
      setTenants((p) => [created, ...p]);
      syncTenantToCloud(created);
      const preset = ALL_INDUSTRIES[form.industry] || ALL_INDUSTRIES.trading;
      localStorage.setItem('nas_company_vat', created.vat);
      localStorage.setItem('nas_org_profile_v1', JSON.stringify({ name: created.company, industry: form.industry, costCenterLabel: preset.costCenterLabel, address: 'المملكة العربية السعودية', logo: '' }));
      localStorage.setItem('nas_acc_coa_v1', JSON.stringify(preset.coa));
      ['nas_acc_invoices_v1','nas_acc_bills_v1','nas_acc_vendors_v1','nas_acc_vpayments_v1','nas_acc_journals_v1','nas_acc_customers_v1','nas_acc_estimates_v1','nas_acc_receipts_v1','nas_acc_credits_v1','nas_acc_items_v1'].forEach((k) => localStorage.setItem(k, '[]'));
      setCurrentUser(created);
    } else {
      const found = tenants.find((t) => t.email.toLowerCase() === form.email.trim().toLowerCase());
      if (!found) return alert('البريد غير مسجل. اختر "إنشاء حساب شركة جديدة" لبدء تجربتك المجانية.');
      setCurrentUser(found);
    }
  };
  if (currentUser?.isAdmin) {
    return (
      <div className="max-w-5xl mx-auto p-6 space-y-5 text-xs" dir="rtl">
        <div className="bg-slate-900 text-white p-5 rounded-3xl flex justify-between items-center">
          <div className="flex items-center gap-2"><Shield className="w-5 h-5 text-amber-400" /><h2 className="text-base font-black">لوحة تحكم مالك المنصة (Super Admin - إدارة الاشتراكات)</h2></div>
          <button onClick={() => setCurrentUser(null)} className="bg-rose-600 px-3.5 py-2 rounded-xl font-black flex items-center gap-1"><LogOut className="w-3.5 h-3.5" /> خروج</button>
        </div>
        <table className="w-full text-right border-collapse bg-white rounded-2xl overflow-hidden border">
          <thead><tr className="bg-slate-100 border-b"><th className="p-3">اسم المنشأة</th><th className="p-3">البريد الإلكتروني</th><th className="p-3">النشاط</th><th className="p-3">الباقة</th><th className="p-3">الحالة</th><th className="p-3 text-center">إجراء</th></tr></thead>
          <tbody className="divide-y">{tenants.map((t) => (<tr key={t.id}><td className="p-3 font-bold">{t.company}</td><td className="p-3 font-mono">{t.email}</td><td className="p-3">{t.industry}</td><td className="p-3 font-bold text-blue-700">{t.plan}</td><td className="p-3 font-bold text-emerald-700">{t.status}</td><td className="p-3 text-center"><button onClick={() => setTenants((l) => l.map((x) => { if (x.id !== t.id) return x; const updated = { ...x, status: x.status.includes('مفعل') ? 'موقوف' : 'مفعل (مدفوع)' }; syncTenantToCloud(updated); return updated; }))} className="bg-slate-900 text-white px-2.5 py-1 rounded-lg font-black">تبديل الحالة</button></td></tr>))}</tbody>
        </table>
      </div>
    );
  }

  if (currentUser) {
    return (
      <div className="max-w-7xl mx-auto p-4 space-y-3" dir="rtl">
        <div className="bg-slate-900 text-white px-4 py-2.5 rounded-2xl flex justify-between items-center text-xs">
          <div className="flex items-center gap-2"><Building2 className="w-4 h-4 text-blue-400" /><span className="font-black">{currentUser.company}</span><span className="bg-emerald-600/30 text-emerald-300 px-2 py-0.5 rounded-full text-[10px]">{currentUser.status}</span></div>
          <button onClick={() => setCurrentUser(null)} className="bg-white/10 hover:bg-rose-600 px-3 py-1 rounded-lg font-bold flex items-center gap-1"><LogOut className="w-3.5 h-3.5" /> تسجيل خروج</button>
        </div>
        <AccountingPortal companyName={currentUser.company} projects={[]} payrollTotal={0} subsPaidTotal={0} />
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto my-10 bg-white p-6 rounded-3xl border shadow-xl space-y-4 text-xs" dir="rtl">
      <div className="text-center space-y-1">
        <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-black text-[10px]">منصة محاسبة وإدارة أعمال سحابية (ZATCA)</span>
        <h2 className="text-lg font-black text-slate-900 pt-1">{mode === 'login' ? 'تسجيل الدخول إلى حساب منشأتك' : 'ابدأ تجربتك المجانية (14 يوما)'}</h2>
      </div>
      <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl font-black">
        <button type="button" onClick={() => setMode('login')} className={`py-2 rounded-lg ${mode === 'login' ? 'bg-white shadow text-blue-700' : 'text-slate-600'}`}>تسجيل الدخول</button>
        <button type="button" onClick={() => setMode('signup')} className={`py-2 rounded-lg ${mode === 'signup' ? 'bg-white shadow text-blue-700' : 'text-slate-600'}`}>حساب شركة جديد</button>
      </div>
      <form onSubmit={handleAuth} className="space-y-3">
        {mode === 'signup' && (
          <>
            <input type="text" required placeholder="اسم الشركة أو المؤسسة *" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="w-full p-2.5 rounded-xl border font-bold" />
            <select value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} className="w-full p-2.5 rounded-xl border font-bold bg-white">{Object.entries(ALL_INDUSTRIES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
            <input type="text" maxLength={15} placeholder="الرقم الضريبي (15 رقم)" value={form.vat} onChange={(e) => setForm({ ...form, vat: e.target.value })} className="w-full p-2.5 rounded-xl border font-mono" />
          </>
        )}
        <input type="email" required placeholder="البريد الإلكتروني (للمالك: admin@nas.sa)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full p-2.5 rounded-xl border font-mono" />
        <input type="password" required placeholder="كلمة المرور" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full p-2.5 rounded-xl border" />
        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-black flex items-center justify-center gap-1.5"><CheckCircle2 className="w-4 h-4" /> {mode === 'login' ? 'دخول للنظام' : 'إنشاء الحساب والبدء فورا'}</button>
      </form>
      <button type="button" onClick={onBackToMain} className="w-full text-center text-slate-500 hover:text-slate-900 font-bold pt-2 border-t">← العودة إلى الموقع الرئيسي</button>
    </div>
  );
}
