import React from 'react';
import { TrendingUp, TrendingDown, Wallet, Receipt, PlusCircle, FileText, Users, Package } from 'lucide-react';

export default function ProDashboard({ orgProfile, invoices, bills, receipts, vendorPayments, creditNotes, calcInvTotals, onNavigate, onNewAction }) {
  const salesTotal = invoices.reduce((s, i) => s + calcInvTotals(i).total, 0);
  const creditsTotal = creditNotes.reduce((s, c) => s + Number(c.netAmount || 0) + Number(c.vatAmount || 0), 0);
  const billsTotal = bills.reduce((s, b) => s + Number(b.netAmount || 0) + Number(b.vatAmount || 0), 0);
  const collected = receipts.reduce((s, r) => s + Number(r.amount || 0), 0);
  const paidOut = vendorPayments.reduce((s, p) => s + Number(p.amount || 0), 0);
  const netCash = collected - paidOut;
  const maxBar = Math.max(salesTotal, billsTotal, collected, 1);

  return (
    <div className="space-y-6 text-xs">
      <div className="flex flex-wrap justify-between items-center gap-3 bg-gradient-to-l from-slate-900 to-blue-950 text-white p-5 rounded-3xl shadow-sm">
        <div>
          <span className="text-[11px] text-blue-300 font-bold">لوحة القيادة المالية والتشغيلية</span>
          <h2 className="text-lg font-black mt-0.5">{orgProfile?.name || 'منشأتك'} — نظرة عامة حية</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => onNewAction('invoices')} className="bg-blue-600 hover:bg-blue-500 text-white px-3.5 py-2 rounded-xl font-black flex items-center gap-1.5"><PlusCircle className="w-4 h-4" /> فاتورة ضريبية</button>
          <button type="button" onClick={() => onNavigate('receipts')} className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-3.5 py-2 rounded-xl font-black flex items-center gap-1.5"><Receipt className="w-4 h-4" /> سند قبض</button>
          <button type="button" onClick={() => onNavigate('reports')} className="bg-white/10 hover:bg-white/20 text-white px-3.5 py-2 rounded-xl font-black flex items-center gap-1.5"><FileText className="w-4 h-4" /> ميزان المراجعة</button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-1.5">
          <div className="flex justify-between text-slate-500 font-bold"><span>إجمالي المبيعات (شامل الضريبة)</span><TrendingUp className="w-4 h-4 text-blue-600" /></div>
          <div className="text-xl font-black text-slate-900">{(salesTotal - creditsTotal).toLocaleString()} <span className="text-xs font-bold text-slate-400">ر.س</span></div>
          <div className="text-[11px] text-blue-600 font-bold">{invoices.length} فاتورة مصدرة</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-1.5">
          <div className="flex justify-between text-slate-500 font-bold"><span>المتحصلات النقدية والبنكية</span><Wallet className="w-4 h-4 text-emerald-600" /></div>
          <div className="text-xl font-black text-emerald-700">{collected.toLocaleString()} <span className="text-xs font-bold text-slate-400">ر.س</span></div>
          <div className="text-[11px] text-emerald-600 font-bold">الذمم المتبقية: {Math.max(0, salesTotal - creditsTotal - collected).toLocaleString()} ر.س</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-1.5">
          <div className="flex justify-between text-slate-500 font-bold"><span>إجمالي المشتريات والمصروفات</span><TrendingDown className="w-4 h-4 text-rose-600" /></div>
          <div className="text-xl font-black text-rose-700">{billsTotal.toLocaleString()} <span className="text-xs font-bold text-slate-400">ر.س</span></div>
          <div className="text-[11px] text-slate-500 font-bold">{bills.length} فاتورة شراء مسجلة</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-1.5">
          <div className="flex justify-between text-slate-500 font-bold"><span>صافي التدفق النقدي</span><Package className="w-4 h-4 text-amber-600" /></div>
          <div className={`text-xl font-black ${netCash >= 0 ? 'text-slate-900' : 'text-rose-600'}`}>{netCash.toLocaleString()} <span className="text-xs font-bold text-slate-400">ر.س</span></div>
          <div className="text-[11px] text-amber-700 font-bold">متوافق مع متطلبات ZATCA</div>
        </div>
      </div>

      <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
        <div className="font-black text-sm text-slate-900">التحليل البياني للتدفقات المالية (الإيرادات مقابل التحصيل والمصروفات)</div>
        <div className="space-y-3">
          {[
            { label: 'صافي المبيعات المفوترة', val: Math.max(0, salesTotal - creditsTotal), color: 'bg-blue-600' },
            { label: 'التحصيل الفعلي من العملاء', val: collected, color: 'bg-emerald-500' },
            { label: 'إجمالي فواتير المشتريات', val: billsTotal, color: 'bg-amber-500' },
            { label: 'المدفوعات للموردين', val: paidOut, color: 'bg-rose-500' }
          ].map((b) => (
            <div key={b.label} className="space-y-1">
              <div className="flex justify-between font-bold text-slate-700"><span>{b.label}</span><span>{b.val.toLocaleString()} ر.س</span></div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden"><div className={`h-full ${b.color} rounded-full transition-all duration-500`} style={{ width: `${Math.min(100, Math.round((b.val / maxBar) * 100))}%` }} /></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
