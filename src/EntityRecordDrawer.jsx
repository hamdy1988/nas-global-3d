import React, { useState } from 'react';
import { X, Printer, FileText, CreditCard, Package, User, Building2 } from 'lucide-react';

export default function EntityRecordDrawer({ entity, onClose, companyName, companyVat, invoices = [], bills = [], receipts = [], vendorPayments = [], calcInvTotals, printTaxInvoice }) {
  const [tab, setTab] = useState('overview');
  if (!entity) return null;

  const { type, data } = entity;

  if (type === 'customer') {
    const cInvs = invoices.filter((i) => (i.client || '').trim() === (data.name || '').trim());
    const cRecs = receipts.filter((r) => (r.client || '').trim() === (data.name || '').trim());
    const totalBilled = cInvs.reduce((s, i) => s + calcInvTotals(i).total, 0);
    const totalPaid = cRecs.reduce((s, r) => s + Number(r.amount || 0), 0);
    const balance = Math.max(0, totalBilled - totalPaid);

    return (
      <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-50 flex justify-end">
        <div className="bg-white w-full max-w-3xl h-full overflow-y-auto shadow-2xl border-r flex flex-col justify-between p-6 text-xs">
          <div className="space-y-4">
            <div className="flex justify-between items-start border-b pb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center font-black"><User className="w-5 h-5" /></div>
                <div>
                  <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-bold">ملف العميل</span>
                  <h3 className="text-lg font-black text-slate-900 mt-0.5">{data.name}</h3>
                  <p className="text-slate-500 font-mono">الرقم الضريبي: {data.vat || 'غير مسجل'} | الجوال: {data.phone || '-'}</p>
                </div>
              </div>
              <button type="button" onClick={onClose} className="p-2 rounded-xl bg-slate-100 hover:bg-rose-100 text-slate-700"><X className="w-4 h-4" /></button>
            </div>

            <div className="flex gap-2 border-b pb-2">
              {[{ id: 'overview', label: 'نظرة عامة وكشف الحساب' }, { id: 'invoices', label: `الفواتير (${cInvs.length})` }, { id: 'payments', label: `المدفوعات المستلمة (${cRecs.length})` }].map((t) => (
                <button key={t.id} type="button" onClick={() => setTab(t.id)} className={`px-3.5 py-2 rounded-xl font-black ${tab === t.id ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}>{t.label}</button>
              ))}
            </div>

            {tab === 'overview' && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-slate-50 p-3.5 rounded-2xl border"><span className="text-slate-500 block">إجمالي المفوتر</span><b className="text-sm text-slate-900">{totalBilled.toLocaleString()} ر.س</b></div>
                  <div className="bg-emerald-50 p-3.5 rounded-2xl border border-emerald-200"><span className="text-emerald-700 block">إجمالي المسدد</span><b className="text-sm text-emerald-800">{totalPaid.toLocaleString()} ر.س</b></div>
                  <div className="bg-amber-50 p-3.5 rounded-2xl border border-amber-200"><span className="text-amber-800 block">الرصيد المستحق</span><b className="text-sm text-amber-950">{balance.toLocaleString()} ر.س</b></div>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl border space-y-2">
                  <div className="font-black text-slate-800">ملخص بيانات العميل</div>
                  <div className="grid grid-cols-2 gap-2 text-slate-600">
                    <div>اسم الشركة: <b className="text-slate-900">{data.company || data.name}</b></div>
                    <div>العملة الافتراضية: <b className="text-slate-900">SAR - ريال سعودي</b></div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'invoices' && (
              <table className="w-full text-right border-collapse">
                <thead><tr className="bg-slate-50 border-y"><th className="p-2.5">رقم الفاتورة</th><th className="p-2.5">التاريخ</th><th className="p-2.5">المشروع</th><th className="p-2.5">الإجمالي</th><th className="p-2.5">طباعة</th></tr></thead>
                <tbody className="divide-y">{cInvs.map((inv) => (<tr key={inv.id}><td className="p-2.5 font-mono font-bold text-blue-700">{inv.id}</td><td className="p-2.5">{inv.date}</td><td className="p-2.5">{inv.project}</td><td className="p-2.5 font-black">{calcInvTotals(inv).total.toLocaleString()} ر.س</td><td className="p-2.5"><button onClick={() => printTaxInvoice(inv)} className="text-blue-600"><Printer className="w-4 h-4" /></button></td></tr>))}</tbody>
              </table>
            )}

            {tab === 'payments' && (
              <table className="w-full text-right border-collapse">
                <thead><tr className="bg-slate-50 border-y"><th className="p-2.5">المرجع</th><th className="p-2.5">التاريخ</th><th className="p-2.5">طريقة الدفع</th><th className="p-2.5">المبلغ</th></tr></thead>
                <tbody className="divide-y">{cRecs.map((rc) => (<tr key={rc.id}><td className="p-2.5 font-mono">{rc.id}</td><td className="p-2.5">{rc.date}</td><td className="p-2.5">{rc.method}</td><td className="p-2.5 font-black text-emerald-700">{Number(rc.amount).toLocaleString()} ر.س</td></tr>))}</tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    );
  }
