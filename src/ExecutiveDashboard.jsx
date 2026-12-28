import React, { useState } from 'react';
import { TrendingUp, AlertTriangle, Briefcase, DollarSign, ArrowUpRight, Filter } from 'lucide-react';

export default function ExecutiveDashboard({ projects = [], staff = [], subs = [], onNavigate }) {
  const [selectedProj, setSelectedProj] = useState('الكل');
  const invoices = (() => { try { return JSON.parse(localStorage.getItem('nas_acc_invoices_v1')) || []; } catch { return []; } })();
  const bills = (() => { try { return JSON.parse(localStorage.getItem('nas_acc_bills_v1')) || []; } catch { return []; } })();
  const vendorPayments = (() => { try { return JSON.parse(localStorage.getItem('nas_vendor_payments_v1')) || []; } catch { return []; } })();

  const fProjects = selectedProj === 'الكل' ? projects : projects.filter((p) => p.name === selectedProj);
  const fInvoices = selectedProj === 'الكل' ? invoices : invoices.filter((i) => i.project === selectedProj);
  const fBills = selectedProj === 'الكل' ? bills : bills.filter((b) => b.project === selectedProj);
  const fStaff = selectedProj === 'الكل' ? staff : staff.filter((s) => s.site === selectedProj);

  const totalRev = fInvoices.reduce((a, inv) => a + (inv.items || []).reduce((x, y) => x + Number(y.qty) * Number(y.price), 0), 0);
  const totalMaterials = fBills.reduce((a, b) => a + Number(b.netAmount), 0);
  const totalSubs = subs.filter((x) => selectedProj === 'الكل' || x.site === selectedProj).reduce((a, sb) => a + (sb.payments ? sb.payments.filter((m) => m.paid).reduce((x, y) => x + Number(y.amount), 0) : Number(sb.paid || 0)), 0);
  const totalSalaries = fStaff.reduce((a, e) => a + (Number(e.basic) + Number(e.allowance) + Number(e.overtime) - Number(e.deduction)), 0);
  const netProfit = totalRev - totalMaterials - totalSubs - totalSalaries;
  const profitMargin = totalRev > 0 ? Math.round((netProfit / totalRev) * 100) : 0;

  const urgentIqamas = staff.filter((e) => Math.ceil((new Date(e.expiry) - new Date()) / 86400000) <= 30);
  const unpaidInvoices = fInvoices.filter((i) => i.status !== 'مدفوعة');
  const totalBilledGross = fBills.reduce((a, b) => a + Number(b.netAmount) + Number(b.vatAmount), 0);
  const totalVendorPaid = vendorPayments.filter((p) => selectedProj === 'الكل' || p.project === selectedProj).reduce((a, p) => a + Number(p.amount), 0);
  const vendorsDue = Math.max(0, totalBilledGross - totalVendorPaid);

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm flex flex-wrap justify-between items-center gap-3">
        <div>
          <h3 className="text-lg font-black text-blue-950">لوحة القيادة التنفيذية (Executive KPIs)</h3>
          <p className="text-xs text-slate-500">نظرة شاملة على الأرباح وتقدم المشاريع والتنبيهات</p>
        </div>
        <div className="flex items-center gap-2 bg-blue-50 px-3 py-2 rounded-2xl border border-blue-200">
          <Filter className="w-4 h-4 text-blue-900" />
          <span className="text-xs font-black text-blue-950">فلتر المشروع:</span>
          <select value={selectedProj} onChange={(e) => setSelectedProj(e.target.value)} className="bg-white border border-blue-200 rounded-xl px-3 py-1 text-xs font-black text-blue-950">
            <option value="الكل">جميع المشاريع ({projects.length})</option>
            {projects.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex justify-between items-center"><span className="text-xs font-bold text-slate-500">إجمالي الإيرادات</span><span className="w-9 h-9 rounded-2xl bg-blue-50 text-blue-900 flex items-center justify-center"><TrendingUp className="w-5 h-5" /></span></div>
          <div className="text-2xl font-black text-blue-950">{totalRev.toLocaleString()} <span className="text-xs font-bold">ر.س</span></div>
          <div className="text-[11px] text-emerald-700 font-bold flex items-center gap-1"><ArrowUpRight className="w-3.5 h-3.5" /> {fInvoices.length} فاتورة</div>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex justify-between items-center"><span className="text-xs font-bold text-slate-500">التكاليف التشغيلية</span><span className="w-9 h-9 rounded-2xl bg-rose-50 text-rose-700 flex items-center justify-center"><DollarSign className="w-5 h-5" /></span></div>
          <div className="text-2xl font-black text-rose-700">{(totalMaterials + totalSubs + totalSalaries).toLocaleString()} <span className="text-xs font-bold">ر.س</span></div>
          <div className="text-[11px] text-slate-500 font-bold">مواد: {totalMaterials.toLocaleString()} • باطن: {totalSubs.toLocaleString()}</div>
        </div>
        <div className="bg-gradient-to-bl from-blue-950 to-slate-900 text-white p-5 rounded-3xl shadow-md space-y-2">
          <div className="flex justify-between items-center"><span className="text-xs font-bold text-sky-200">صافي الربح</span><span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-black">{profitMargin}%</span></div>
          <div className="text-2xl font-black text-emerald-400">{netProfit.toLocaleString()} <span className="text-xs font-bold">ر.س</span></div>
          <div className="text-[11px] text-sky-200">بعد خصم كافة التكاليف</div>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex justify-between items-center"><span className="text-xs font-bold text-slate-500">ذمم الموردين</span><span className="w-9 h-9 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center"><Briefcase className="w-5 h-5" /></span></div>
          <div className="text-2xl font-black text-amber-700">{vendorsDue.toLocaleString()} <span className="text-xs font-bold">ر.س</span></div>
          <div className="text-[11px] text-slate-500 font-bold">العمالة: {fStaff.length}</div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b pb-3">
            <h4 className="font-black text-blue-950 text-sm">📊 متابعة تقدم المشاريع والتحصيل</h4>
            <button onClick={() => onNavigate('projects')} className="text-xs font-bold text-blue-700 hover:underline">إدارة المشاريع</button>
          </div>
          <div className="space-y-4">
            {fProjects.map((p) => {
              const collected = (p.milestones || []).filter((m) => m.paid).reduce((a, b) => a + Number(b.amount), 0);
              const colPct = p.contractValue > 0 ? Math.min(100, Math.round((collected / p.contractValue) * 100)) : 0;
              return (
                <div key={p.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2.5">
                  <div className="flex justify-between items-center text-xs">
                    <div><span className="font-black text-blue-950 text-sm">{p.name}</span> <span className="text-slate-500">({p.client})</span></div>
                    <span className="font-black text-blue-900">{Number(p.contractValue).toLocaleString()} ر.س</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                    <div>
                      <div className="flex justify-between font-bold mb-1"><span>الإنجاز الهندسي</span><span className="text-blue-900">{p.progress}%</span></div>
                      <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden"><div className="h-full bg-blue-900 rounded-full" style={{ width: `${p.progress}%` }} /></div>
                    </div>
                    <div>
                      <div className="flex justify-between font-bold mb-1"><span>التحصيل المالي</span><span className="text-emerald-700">{colPct}%</span></div>
                      <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden"><div className="h-full bg-emerald-500 rounded-full" style={{ width: `${colPct}%` }} /></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h4 className="font-black text-blue-950 text-sm border-b pb-3 flex items-center gap-1.5"><AlertTriangle className="w-4 h-4 text-amber-500" /> التنبيهات العاجلة</h4>
          <div className="space-y-2.5 text-xs">
            <div onClick={() => onNavigate('staff')} className="p-3 rounded-2xl bg-rose-50 border border-rose-200 cursor-pointer hover:bg-rose-100 transition font-bold text-rose-900">🪪 تنبيهات الإقامات ({urgentIqamas.length})</div>
            <div onClick={() => onNavigate('accounting')} className="p-3 rounded-2xl bg-amber-50 border border-amber-200 cursor-pointer hover:bg-amber-100 transition font-bold text-amber-950">🧾 فواتير غير محصلة ({unpaidInvoices.length})</div>
            <div onClick={() => onNavigate('steel')} className="p-3 rounded-2xl bg-blue-50 border border-blue-200 cursor-pointer hover:bg-blue-100 transition font-bold text-blue-950">⚖️ مطالبات فرق الحديد (PDF)</div>
          </div>
        </div>
      </div>
    </div>
  );
}
