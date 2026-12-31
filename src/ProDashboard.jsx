import React from 'react';
import { Plus } from 'lucide-react';

export default function ProDashboard({ coa = [], getAccountStats, orgProfile, invoices, bills, receipts, vendorPayments, creditNotes, calcInvTotals, onNavigate, onNewAction }) {
  const salesTotal = invoices.reduce((s, i) => s + calcInvTotals(i).total, 0);
  const paidInvoicesTotal = invoices.filter((i) => i.status === 'مدفوعة').reduce((s, i) => s + calcInvTotals(i).total, 0);
  const creditsTotal = creditNotes.reduce((s, c) => s + Number(c.netAmount || 0) + Number(c.vatAmount || 0), 0);
  const receiptsTotal = receipts.reduce((s, r) => s + Number(r.amount || 0), 0);
  const collected = Math.max(paidInvoicesTotal, receiptsTotal);
  const unpaidRec = Math.max(0, salesTotal - creditsTotal - collected);

  const billsTotal = bills.reduce((s, b) => s + Number(b.netAmount || 0) + Number(b.vatAmount || 0), 0);
  const paidOut = vendorPayments.reduce((s, p) => s + Number(p.amount || 0), 0);
  const openingAP = Number(orgProfile?.openingPayables || 0);
  const unpaidPay = billsTotal > paidOut ? +(billsTotal - paidOut).toFixed(2) : openingAP;
  const bankCashAccs = coa.filter((a) => {
    const t = String(a.type || '').toLowerCase();
    const n = String(a.name || '').toLowerCase();
    if (t.includes('expense') || t.includes('مصروف') || n.includes('رسوم')) return false;
    return /cash|bank|نقد|بنك|مصرف|عهدة|صندوق|أموال|المبالغ|الإنماء/i.test(t + ' ' + n);
  });
  const endingCash = bankCashAccs.length
    ? +bankCashAccs.reduce((sum, a) => sum + Number(a.balance || 0), 0).toFixed(2)
    : (collected - paidOut);

  return (
    <div className="space-y-5 text-xs">
      <div className="flex flex-wrap justify-between items-center gap-3 border-b border-slate-200 pb-3">
        <div>
          <h2 className="text-base font-black text-slate-900">مرحبا {orgProfile?.name || 'إدارة المنشأة'}</h2>
          <p className="text-[11px] text-slate-500">نظرة عامة حية ومرحلة تلقائيا من الفواتير والقيود</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => onNavigate('reports')} className="px-3 py-1.5 rounded-lg border bg-white hover:bg-slate-50 font-bold text-slate-700">مركز التقارير</button>
          <button type="button" onClick={() => onNavigate('sector_ops')} className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold">وحدة التشغيل</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
          <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
            <span className="font-black text-sm text-slate-800">إجمالي الحسابات المدينة</span>
            <button type="button" onClick={() => onNewAction('invoices')} className="text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1"><Plus className="w-3.5 h-3.5" /> جديد</button>
          </div>
          <div className="text-[11px] text-slate-500">إجمالي الفواتير غير المدفوعة: <b className="text-slate-900 text-sm mr-1">SAR {unpaidRec.toLocaleString()}</b></div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-amber-400 rounded-full" style={{ width: salesTotal > 0 ? `${Math.min(100, Math.round((unpaidRec / salesTotal) * 100))}%` : '0%' }} /></div>
          <div className="grid grid-cols-2 pt-1 border-t border-slate-100 text-[11px]">
            <div><span className="text-blue-600 font-bold block">حالي (غير محصل)</span><b className="text-slate-900">SAR {unpaidRec.toLocaleString()}</b></div>
            <div className="border-r pr-3"><span className="text-emerald-600 font-bold block">محصل فعليا</span><b className="text-emerald-800">SAR {collected.toLocaleString()}</b></div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
          <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
            <span className="font-black text-sm text-slate-800">إجمالي الحسابات الدائنة</span>
            <button type="button" onClick={() => onNewAction('bills')} className="text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1"><Plus className="w-3.5 h-3.5" /> جديد</button>
          </div>
          <div className="text-[11px] text-slate-500">إجمالي فواتير الشراء غير المدفوعة: <b className="text-slate-900 text-sm mr-1">SAR {unpaidPay.toLocaleString()}</b></div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-orange-500 rounded-full" style={{ width: billsTotal > 0 ? `${Math.min(100, Math.round((unpaidPay / billsTotal) * 100))}%` : '0%' }} /></div>
          <div className="grid grid-cols-2 pt-1 border-t border-slate-100 text-[11px]">
            <div><span className="text-blue-600 font-bold block">حالي (مستحق)</span><b className="text-slate-900">SAR {unpaidPay.toLocaleString()}</b></div>
            <div className="border-r pr-3"><span className="text-emerald-600 font-bold block">مسدد للموردين</span><b className="text-emerald-800">SAR {paidOut.toLocaleString()}</b></div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
          <span className="font-black text-sm text-slate-800">تدفق النقد (Cash Flow)</span>
          <span className="text-[11px] text-slate-500 font-bold">السنة المالية الحالية 2026</span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-center">
          <div className="lg:col-span-3 bg-slate-50/70 rounded-xl p-4 border border-slate-100">
            <svg viewBox="0 0 600 160" className="w-full h-40 overflow-visible">
              <line x1="0" y1="130" x2="600" y2="130" stroke="#e2e8f0" strokeWidth="1" />
              <line x1="0" y1="80" x2="600" y2="80" stroke="#e2e8f0" strokeDasharray="4" strokeWidth="1" />
              <line x1="0" y1="30" x2="600" y2="30" stroke="#e2e8f0" strokeDasharray="4" strokeWidth="1" />
              <path d="M 10 115 Q 110 105, 200 85 T 390 45 T 590 55" fill="none" stroke="#2563eb" strokeWidth="3" />
              {[10, 110, 200, 300, 390, 490, 590].map((cx, idx) => (<circle key={idx} cx={cx} cy={[115, 108, 85, 70, 45, 52, 55][idx]} r="4" fill="#ffffff" stroke="#2563eb" strokeWidth="2.5" />))}
            </svg>
            <div className="flex justify-between text-[10px] text-slate-400 font-bold pt-1"><span>يناير</span><span>مارس</span><span>مايو</span><span>يوليو</span><span>سبتمبر</span><span>نوفمبر</span><span>ديسمبر</span></div>
          </div>
          <div className="space-y-3 border-r pr-4 text-left">
            <div><span className="text-[11px] text-slate-500 block">النقد الافتتاحي</span><b className="text-sm text-slate-900">SAR 0</b></div>
            <div><span className="text-[11px] text-emerald-600 font-bold block">وارد (+)</span><b className="text-sm text-emerald-700">SAR {collected.toLocaleString()}</b></div>
            <div><span className="text-[11px] text-rose-600 font-bold block">صادر (-)</span><b className="text-sm text-rose-700">SAR {paidOut.toLocaleString()}</b></div>
            <div className="border-t pt-2"><span className="text-[11px] text-blue-600 font-bold block">النقد الختامي (=)</span><b className="text-base text-slate-900">SAR {endingCash.toLocaleString()}</b></div>
          </div>
        </div>
      </div>
    </div>
  );
}
