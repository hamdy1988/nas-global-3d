import React, { useState, useEffect } from 'react';
import { Trash2, ShieldCheck } from 'lucide-react';

export default function UsersAndRoles({ orgProfile, setOrgProfile }) {
  const [users, setUsers] = useState(() => {
    try { return JSON.parse(localStorage.getItem('nas_erp_users_v1')) || [{ id: 1, name: 'المدير العام (المالك)', email: 'admin@company.sa', role: 'مدير عام (كامل الصلاحيات)', active: true }]; }
    catch { return []; }
  });
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'محاسب (فواتير وقيود وتقارير)' });

  useEffect(() => { localStorage.setItem('nas_erp_users_v1', JSON.stringify(users)); }, [users]);

  const PLANS = [
    { id: 'starter', name: 'الباقة الأساسية', price: '99 ر.س / شهريا', usersLimit: 'حتى 2 مستخدمين', desc: 'فواتير ضريبية QR غير محدودة + شجرة حسابات' },
    { id: 'pro', name: 'الباقة الاحترافية (Pro)', price: '249 ر.س / شهريا', usersLimit: 'حتى 10 مستخدمين', desc: 'المخزون + مراكز التكلفة + التقارير المتقدمة' },
    { id: 'enterprise', name: 'باقة الشركات (Enterprise)', price: '499 ر.س / شهريا', usersLimit: 'مستخدمون غير محدودين', desc: 'تعدد الفروع والمستودعات + API الربط الضريبي' }
  ];
  return (
    <div className="space-y-6 text-xs">
      <div className="bg-slate-50 p-4 rounded-3xl border space-y-3">
        <div className="flex items-center gap-2 font-black text-sm text-slate-900"><ShieldCheck className="w-4 h-4 text-blue-600" /> إدارة المستخدمين والصلاحيات (Users & Roles)</div>
        <form onSubmit={(e) => { e.preventDefault(); if (!newUser.name || !newUser.email) return; setUsers((p) => [...p, { id: Date.now(), ...newUser, active: true }]); setNewUser({ name: '', email: '', role: 'محاسب (فواتير وقيود وتقارير)' }); }} className="grid grid-cols-1 md:grid-cols-4 gap-2">
          <input type="text" required placeholder="اسم الموظف *" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} className="p-2 rounded-xl border bg-white font-bold" />
          <input type="email" required placeholder="البريد الإلكتروني للدخول *" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} className="p-2 rounded-xl border bg-white font-mono" />
          <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })} className="p-2 rounded-xl border bg-white font-bold">
            <option value="مدير عام (كامل الصلاحيات)">مدير عام (كامل الصلاحيات)</option>
            <option value="محاسب (فواتير وقيود وتقارير)">محاسب (فواتير وقيود وتقارير)</option>
            <option value="أمين مستودع (مخزون ومشتريات)">أمين مستودع (مخزون ومشتريات)</option>
            <option value="كاشير / مبيعات (إصدار فواتير فقط)">كاشير / مبيعات (إصدار فواتير فقط)</option>
          </select>
          <button type="submit" className="bg-blue-600 text-white rounded-xl font-black p-2">+ إضافة مستخدم</button>
        </form>
        <table className="w-full text-right border-collapse bg-white rounded-2xl overflow-hidden border">
          <thead><tr className="bg-slate-100 border-b text-slate-600"><th className="p-3">الموظف</th><th className="p-3">البريد الإلكتروني</th><th className="p-3">الدور والصلاحية</th><th className="p-3 text-center">الحالة</th><th className="p-3 text-center">حذف</th></tr></thead>
          <tbody className="divide-y">{users.map((u) => (<tr key={u.id}><td className="p-3 font-bold">{u.name}</td><td className="p-3 font-mono text-slate-600">{u.email}</td><td className="p-3 font-bold text-blue-800">{u.role}</td><td className="p-3 text-center"><span className="bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-black">نشط</span></td><td className="p-3 text-center">{u.id !== 1 && <button onClick={() => setUsers((l) => l.filter((x) => x.id !== u.id))} className="text-rose-500"><Trash2 className="w-4 h-4 mx-auto" /></button>}</td></tr>))}</tbody>
        </table>
      </div>

      <div className="space-y-3">
        <div className="font-black text-sm text-slate-900">باقات الاشتراك السحابي (SaaS Subscription Plans)</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {PLANS.map((pl) => {
            const active = (orgProfile?.plan || 'enterprise') === pl.id;
            return (
              <div key={pl.id} className={`p-4 rounded-2xl border-2 space-y-2 ${active ? 'border-blue-600 bg-blue-50/40' : 'border-slate-200 bg-white'}`}>
                <div className="flex justify-between items-center"><span className="font-black text-sm">{pl.name}</span>{active && <span className="bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded-full font-black">الباقة الحالية</span>}</div>
                <div className="text-lg font-black text-blue-900">{pl.price}</div>
                <div className="text-emerald-700 font-bold">{pl.usersLimit}</div>
                <p className="text-slate-600">{pl.desc}</p>
                <button type="button" onClick={() => setOrgProfile((p) => ({ ...p, plan: pl.id }))} className={`w-full py-2 rounded-xl font-black ${active ? 'bg-slate-900 text-white' : 'bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-800'}`}>{active ? '✓ مفعلة' : 'اختيار الباقة'}</button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
