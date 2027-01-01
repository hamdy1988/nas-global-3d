import { formatZohoDate } from './dateFmt';
﻿import React, { useState } from 'react';
import { Printer, Trash2, User, Building2, FileText, Package, Plus } from 'lucide-react';

export default function MasterDetailWorkspace({
  tab, itemsList = [], onDelete, onNew, onEdit, onDeleteTx,
  companyName, companyVat, invoices = [], bills = [], receipts = [], vendorPayments = [], calcInvTotals, printTaxInvoice
}) {
  const [openTxDrop, setOpenTxDrop] = useState(false);
  const [txDateFrom, setTxDateFrom] = useState('');
  const [txDateTo, setTxDateTo] = useState('');
  const [txProjFilter, setTxProjFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(null);
  const [detailTab, setDetailTab] = useState('overview');
  const [commentsMap, setCommentsMap] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_entity_comments_v1')) || {}; } catch { return {}; } });
  const [commentText, setCommentText] = useState('');

  
  const resolveProjName = (val) => {
    const v = String(val || '').trim();
    if (!v || v === 'عام' || v === 'مستورد') return 'عام';
    if (!/^\d{8,}$/.test(v)) return v;
    try {
      const imp = JSON.parse(localStorage.getItem('nas_imported_projects_v1') || '[]');
      const found = imp.find((p) => String(p.name).trim() === v || String(p.id).trim() === v);
      if (found) {
        const clean = String(found.client || found.name || '').trim();
        if (clean && clean !== '-' && !/^\d{8,}$/.test(clean)) return clean;
      }
    } catch {}
    return 'مشروع مسجل';
  };

  const selected = itemsList.find((x) => x.id === selectedId) || itemsList[0] || null;

  const getCustBalance = (custName) => {
    const cInvs = invoices.filter((i) => (i.client || '').trim() === (custName || '').trim());
    const cRecs = receipts.filter((r) => (r.client || '').trim() === (custName || '').trim());
    const billed = cInvs.reduce((s, i) => s + calcInvTotals(i).total, 0);
    const paid = cRecs.reduce((s, r) => s + Number(r.amount || 0), 0);
    return { cInvs, cRecs, billed, paid, bal: Math.max(0, billed - paid) };
  };

  if (!itemsList.length) {
      return (
      <div className="bg-slate-50 border border-dashed border-slate-300 rounded-2xl p-10 text-center space-y-3 text-xs">
        <div className="text-slate-500 font-bold">لا توجد سجلات في هذا القسم حتى الآن</div>
        <button type="button" onClick={onNew} className="bg-blue-600 text-white px-4 py-2 rounded-xl font-black inline-flex items-center gap-1"><Plus className="w-4 h-4" /> إنشاء أول سجل</button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 border border-slate-200 rounded-2xl overflow-hidden bg-white min-h-[600px] text-xs">
      <div className="lg:col-span-3 border-l border-slate-200 bg-[#fbfcfd] divide-y divide-slate-100 max-h-[760px] overflow-y-auto">
        {itemsList.map((row) => {
          const isSel = selected?.id === row.id;
          const title = row.name || row.id;
          let rightBadge = null;
          let sub = '';
          if (tab === 'customers') {
            const { bal } = getCustBalance(row.name);
            sub = `SAR ${bal.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
          } else if (tab === 'invoices') {
            sub = row.client;
            rightBadge = `SAR ${calcInvTotals(row).total.toLocaleString()}`;
          } else if (tab === 'bills') {
            sub = row.supplier;
            rightBadge = `SAR ${(Number(row.netAmount || 0) + Number(row.vatAmount || 0)).toLocaleString()}`;
          } else if (tab === 'items') {
            sub = `SKU: ${row.sku}`;
            rightBadge = `SAR ${Number(row.rate || 0).toLocaleString()}`;
          } else {
            sub = row.vat || row.phone || '-';
          }
          return (
            <div key={row.id} onClick={() => { setSelectedId(row.id); setDetailTab('overview'); }} className={`p-3 cursor-pointer transition flex justify-between items-center ${isSel ? 'bg-blue-50/90 border-r-4 border-blue-600' : 'hover:bg-slate-100/70'}`}>
              <div className="min-w-0">
                <div className={`font-black truncate ${isSel ? 'text-blue-900' : 'text-slate-900'}`}>{title}</div>
                <div className="text-[11px] text-slate-500 font-mono mt-0.5 truncate">{sub}</div>
              </div>
              {rightBadge && <div className="font-black text-slate-800 shrink-0 mr-2 text-[11px]">{rightBadge}</div>}
            </div>
          );
        })}
      </div>

      <div className="lg:col-span-9 p-5 bg-white">
        {selected && (() => {
          if (tab === 'customers') {
            const { cInvs, cRecs, billed, paid, bal } = getCustBalance(selected.name);
            const entComments = commentsMap[selected.id] || [];
            const stmtRows = [
              ...cInvs.map((i) => ({ date: i.date, ref: i.id, desc: `فاتورة مبيعات (${i.project || 'عام'})`, debit: calcInvTotals(i).total, credit: 0 })),
              ...cRecs.map((r) => ({ date: r.date, ref: r.id, desc: `مدفوعات العميل (${r.method})`, debit: 0, credit: Number(r.amount || 0) }))
            ].sort((a, b) => a.date.localeCompare(b.date));

            return (
              <div className="space-y-4">
                <div className="flex flex-wrap justify-between items-center gap-2 border-b pb-3">
                  <div className="flex items-center gap-2.5"><div className="p-2 rounded-xl bg-blue-100 text-blue-700"><User className="w-5 h-5" /></div><div><h3 className="text-base font-black text-slate-900">{selected.name}</h3><span className="text-[11px] text-slate-500">{selected.company || selected.name}</span></div></div>
                  <div className="flex gap-2">
                    <div className="flex flex-wrap gap-1.5">
    <button type="button" onClick={() => onNew('invoices', selected.name)} className="bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1.5 rounded-lg font-bold">+ فاتورة</button>
    <button type="button" onClick={() => onNew('estimates', selected.name)} className="bg-slate-800 hover:bg-slate-900 text-white px-2.5 py-1.5 rounded-lg font-bold">+ تقدير</button>
    <button type="button" onClick={() => onNew('receipts', selected.name)} className="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 rounded-lg font-bold">+ سند قبض</button>
  </div>
                    <div className="flex items-center gap-2"><button type="button" onClick={() => onEdit && onEdit(selected)} className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-3 py-1.5 rounded-lg font-black text-xs">✏️ تحرير</button><button type="button" onClick={() => onDelete(selected.id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600"><Trash2 className="w-4 h-4" /></button></div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 border-b border-slate-200 text-xs font-black">
                  {[{ id: 'overview', label: 'نظرة عامة' }, { id: 'comments', label: `تعليقات (${entComments.length})` }, { id: 'tx', label: 'المعاملات' }, { id: 'stmt', label: 'كشف حساب' }].map((t) => (
                    <button key={t.id} type="button" onClick={() => setDetailTab(t.id)} className={`pb-2.5 px-1 border-b-2 transition ${detailTab === t.id ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>{t.label}</button>
                  ))}
                </div>

                {detailTab === 'overview' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    <div className="lg:col-span-4 bg-slate-50/80 border rounded-2xl p-4 space-y-3">
                      <div className="font-black text-slate-900 border-b pb-2">{selected.name}</div>
                      <div className="space-y-2 text-[11px]">
                        <div className="flex justify-between"><span className="text-slate-500">نوع العميل:</span><b>عمل / شركة</b></div>
                        <div className="flex justify-between"><span className="text-slate-500">العملة الافتراضية:</span><b>SAR - ريال سعودي</b></div>
                        <div className="flex justify-between"><span className="text-slate-500">الرقم الضريبي:</span><b className="font-mono">{selected.vat || 'غير مسجل'}</b></div>
                        <div className="flex justify-between"><span className="text-slate-500">رقم التواصل:</span><b className="font-mono">{selected.phone || '-'}</b></div>
                        <div className="flex justify-between"><span className="text-slate-500">فترة الاستحقاق:</span><b>المستحق عند الاستلام</b></div>
                      </div>
                    </div>
                    <div className="lg:col-span-8 space-y-4">
                      <div className="grid grid-cols-2 gap-3 bg-white border rounded-2xl p-4">
                        <div><span className="text-[11px] text-slate-500 block">حسابات مدينة مستحقة</span><b className="text-base text-slate-900">SAR {bal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</b></div>
                        <div className="border-r pr-4"><span className="text-[11px] text-slate-500 block">إجمالي المدفوعات المستلمة</span><b className="text-base text-emerald-700">SAR {paid.toLocaleString('en-US', { minimumFractionDigits: 2 })}</b></div>
                      </div>
                      <div className="bg-white border rounded-2xl p-4 space-y-2">
                        <div className="flex justify-between items-center"><span className="font-black text-slate-800">الدخل (آخر 6 أشهر)</span><b className="text-blue-700">إجمالي الدخل: SAR {billed.toLocaleString()}</b></div>
                        <div className="flex items-end gap-3 h-24 pt-3 px-2 border-b">
                          {['يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'].map((m, idx) => (
                            <div key={m} className="flex-1 flex flex-col items-center gap-1">
                              <div className="w-full bg-amber-400/90 rounded-t" style={{ height: idx === 5 && billed > 0 ? '56px' : `${Math.min(45, (idx + 1) * 6)}px` }} />
                              <span className="text-[10px] text-slate-400">{m}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="bg-slate-50 border rounded-2xl p-4 space-y-2">
                        <div className="font-black text-slate-800">سجل النشاط والجدول الزمني</div>
                        {stmtRows.length ? stmtRows.slice(0, 5).map((st, idx) => (
                          <div key={idx} className="flex items-center gap-3 bg-white p-2.5 rounded-xl border text-[11px]">
                            <span className="font-mono text-slate-400">{st.date}</span>
                            <span className="w-2 h-2 rounded-full bg-blue-600" />
                            <span className="font-bold text-slate-800">{st.desc} — <b>{st.ref}</b></span>
                          </div>
                        )) : <div className="text-slate-400 text-[11px]">لا توجد حركات مسجلة بعد</div>}
                      </div>
                    </div>
                  </div>
                )}
                {detailTab === 'comments' && (
                  <div className="space-y-3 max-w-xl">
                    <div className="flex gap-2">
                      <input type="text" placeholder="أضف تعليقا أو ملاحظة داخلية حول العميل..." value={commentText} onChange={(e) => setCommentText(e.target.value)} className="flex-1 p-2.5 rounded-xl border font-bold" />
                      <button type="button" onClick={() => { if (!commentText.trim()) return; const next = { ...commentsMap, [selected.id]: [{ text: commentText, date: new Date().toLocaleString('ar-SA') }, ...entComments] }; setCommentsMap(next); localStorage.setItem('nas_entity_comments_v1', JSON.stringify(next)); setCommentText(''); }} className="bg-blue-600 text-white px-4 py-2 rounded-xl font-black">إضافة تعليق</button>
                    </div>
                    {entComments.map((cm, i) => (<div key={i} className="bg-slate-50 p-3 rounded-xl border flex justify-between"><span className="font-bold">{cm.text}</span><span className="text-[10px] text-slate-400 font-mono">{cm.date}</span></div>))}
                  </div>
                )}

                {detailTab === 'tx' && (
                  <div className="space-y-4">
                    <div className="border rounded-2xl overflow-hidden">
                      <div className="bg-slate-50 px-4 py-2.5 border-b font-black text-slate-800 flex justify-between items-center"><span>الفواتير ({cInvs.length})</span><button type="button" onClick={onNew} className="text-blue-600 font-bold">+ جديد</button></div>
                      <table className="w-full text-right border-collapse">
                        <thead><tr className="border-b text-slate-500 text-[11px]"><th className="p-2.5">التاريخ</th><th className="p-2.5">رقم الفاتورة</th><th className="p-2.5">المشروع</th><th className="p-2.5">المبلغ</th><th className="p-2.5">الحالة</th></tr></thead>
                        <tbody className="divide-y">{cInvs.length ? cInvs.map((inv) => (<tr key={inv.id}><td className="p-2.5 font-mono">{formatZohoDate(inv.date)}</td><td className="p-2.5 font-mono font-bold text-blue-700">{inv.id}</td><td className="p-2.5">{resolveProjName(inv.project)}</td><td className="p-2.5 font-black">SAR {calcInvTotals(inv).total.toLocaleString()}</td><td className="p-2.5">{inv.status}</td></tr>)) : <tr><td colSpan={5} className="p-4 text-center text-slate-400">لا توجد أي فواتير</td></tr>}</tbody>
                      </table>
                    </div>
                    <div className="border rounded-2xl overflow-hidden">
                      <div className="bg-slate-50 px-4 py-2.5 border-b font-black text-slate-800">مدفوعات العميل ({cRecs.length})</div>
                      <table className="w-full text-right border-collapse">
                        <thead><tr className="border-b text-slate-500 text-[11px]"><th className="p-2.5">التاريخ</th><th className="p-2.5">رقم المرجع</th><th className="p-2.5">وضع الدفع</th><th className="p-2.5">المبلغ</th></tr></thead>
                        <tbody className="divide-y">{cRecs.length ? cRecs.map((rc) => (<tr key={rc.id}><td className="p-2.5 font-mono">{formatZohoDate(rc.date)}</td><td className="p-2.5 font-mono">{rc.id}</td><td className="p-2.5">{rc.method}</td><td className="p-2.5 font-black text-emerald-700">SAR {Number(rc.amount).toLocaleString()}</td></tr>)) : <tr><td colSpan={4} className="p-4 text-center text-slate-400">لم يتم استلام أي مدفوعات بعد</td></tr>}</tbody>
                      </table>
                    </div>
                  </div>
                )}

                {detailTab === 'stmt' && (
                  <div className="space-y-3">
                    <div className="flex justify-end"><button type="button" onClick={() => window.print()} className="bg-slate-900 text-white px-4 py-2 rounded-xl font-black flex items-center gap-1.5"><Printer className="w-4 h-4" /> طباعة / حفظ كشف الحساب PDF</button></div>
                    <div className="border-2 border-slate-200 rounded-2xl p-6 bg-white shadow-xs space-y-5">
                      <div className="flex justify-between items-start border-b pb-4">
                        <div><div className="text-base font-black text-slate-900">{companyName}</div><div className="font-mono text-slate-500">الرقم الضريبي: {companyVat}</div></div>
                        <div className="text-left"><div className="text-lg font-black text-slate-800">كشف حسابات عميل</div><div className="text-slate-600 mt-1">إلى: <b>{selected.name}</b></div></div>
                      </div>
                      <div className="flex justify-end">
                        <div className="w-64 bg-slate-50 border rounded-xl p-3 space-y-1.5 text-[11px]">
                          <div className="font-black border-b pb-1 text-slate-800">ملخص الحساب</div>
                          <div className="flex justify-between"><span>الرصيد الافتتاحي:</span><b>SAR 0.00</b></div>
                          <div className="flex justify-between"><span>المبلغ المفوتر:</span><b>SAR {billed.toLocaleString('en-US', { minimumFractionDigits: 2 })}</b></div>
                          <div className="flex justify-between"><span>المبلغ المدفوع:</span><b>SAR {paid.toLocaleString('en-US', { minimumFractionDigits: 2 })}</b></div>
                          <div className="flex justify-between font-black text-blue-900 border-t pt-1"><span>الرصيد المستحق:</span><span>SAR {bal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span></div>
                        </div>
                      </div>
                      <table className="w-full text-right border-collapse">
                        <thead><tr className="bg-slate-800 text-white"><th className="p-2.5">التاريخ</th><th className="p-2.5">المعاملات</th><th className="p-2.5">التفاصيل</th><th className="p-2.5">المبلغ</th><th className="p-2.5">المدفوعات</th><th className="p-2.5">الرصيد</th></tr></thead>
                        <tbody className="divide-y">
                          <tr><td className="p-2.5">01 يناير 2026</td><td className="p-2.5">*** الرصيد الافتتاحي ***</td><td className="p-2.5">-</td><td className="p-2.5">0.00</td><td className="p-2.5">0.00</td><td className="p-2.5 font-bold">0.00</td></tr>
                          {(() => { let run = 0; return stmtRows.map((r, i) => { run += (r.debit - r.credit); return (<tr key={i}><td className="p-2.5 font-mono">{r.date}</td><td className="p-2.5 font-mono font-bold">{r.ref}</td><td className="p-2.5">{r.desc}</td><td className="p-2.5">{r.debit.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td><td className="p-2.5 text-emerald-700">{r.credit.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td><td className="p-2.5 font-black">{run.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td></tr>); }); })()}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            );
          }
          if (tab === 'vendors') {
            const vBills = bills.filter((b) => (b.supplier || '').trim() === (selected.name || '').trim());
            const vPays = vendorPayments.filter((p) => (p.vendor || '').trim() === (selected.name || '').trim());
            const totalB = vBills.reduce((s, b) => s + Number(b.netAmount || 0) + Number(b.vatAmount || 0), 0);
            const totalP = vPays.reduce((s, p) => s + Number(p.amount || 0), 0);
            const balV = Math.max(0, totalB - totalP);
            return (
              <div className="space-y-4">
                <div className="flex flex-wrap justify-between items-center gap-2 border-b pb-3">
                  <div className="flex items-center gap-2.5"><div className="p-2 rounded-xl bg-amber-100 text-amber-800"><Building2 className="w-5 h-5" /></div><div><h3 className="text-base font-black text-slate-900">{selected.name}</h3><span className="text-[11px] font-mono text-slate-500">VAT: {selected.vat || 'غير مسجل'} | {selected.phone || '-'}</span></div></div>
                  <div className="flex gap-2">
                    <div className="relative inline-block">
  <button type="button" onClick={() => setOpenTxDrop(!openTxDrop)} className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-xl font-black text-xs">معاملة جديدة ▼</button>
  {openTxDrop && (
    <div className="absolute left-0 mt-1 w-48 bg-white border border-slate-200 rounded-xl shadow-2xl z-50 py-1 text-right text-xs font-bold">
      {tab === 'vendors' ? (<>
        <button type="button" onClick={() => { setOpenTxDrop(false); onNew && onNew('bills', selected.name); }} className="w-full px-3.5 py-2 hover:bg-blue-600 hover:text-white text-right">📄 فاتورة شراء</button>
        <button type="button" onClick={() => { setOpenTxDrop(false); onNew && onNew('vendor_payments', selected.name); }} className="w-full px-3.5 py-2 hover:bg-blue-600 hover:text-white text-right">💸 دفع فاتورة الشراء</button>
        <button type="button" onClick={() => { setOpenTxDrop(false); onNew && onNew('expenses', selected.name); }} className="w-full px-3.5 py-2 hover:bg-blue-600 hover:text-white text-right">🧾 مصروف جديد</button>
        <button type="button" onClick={() => { setOpenTxDrop(false); onNew && onNew('purchase_orders', selected.name); }} className="w-full px-3.5 py-2 hover:bg-blue-600 hover:text-white text-right">📋 طلب شراء</button>
      </>) : (<>
        <button type="button" onClick={() => { setOpenTxDrop(false); onNew && onNew('invoices', selected.name); }} className="w-full px-3.5 py-2 hover:bg-blue-600 hover:text-white text-right">🧾 فاتورة ضريبية</button>
        <button type="button" onClick={() => { setOpenTxDrop(false); onNew && onNew('receipts', selected.name); }} className="w-full px-3.5 py-2 hover:bg-blue-600 hover:text-white text-right">💰 دفعة مستلمة</button>
        <button type="button" onClick={() => { setOpenTxDrop(false); onNew && onNew('estimates', selected.name); }} className="w-full px-3.5 py-2 hover:bg-blue-600 hover:text-white text-right">📑 عرض سعر</button>
      </>)}
    </div>
  )}
</div><button type="button" onClick={() => window.print()} className="bg-slate-900 text-white px-3 py-1.5 rounded-lg font-bold flex items-center gap-1"><Printer className="w-3.5 h-3.5" /> طباعة كشف حساب</button>
                    <button type="button" onClick={() => onDelete(selected.id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-slate-50 p-3.5 rounded-xl border"><span className="text-slate-500 block">إجمالي المشتريات</span><b className="text-sm">SAR {totalB.toLocaleString()}</b></div>
                  <div className="bg-emerald-50 p-3.5 rounded-xl border border-emerald-200"><span className="text-emerald-700 block">المدفوع للمورد</span><b className="text-sm text-emerald-800">SAR {totalP.toLocaleString()}</b></div>
                  <div className="bg-rose-50 p-3.5 rounded-xl border border-rose-200"><span className="text-rose-700 block">المستحق للمورد</span><b className="text-sm text-rose-800">SAR {balV.toLocaleString()}</b></div>
                </div>
                <div className="flex flex-wrap items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200 mb-2 text-xs">
  <span className="font-black text-slate-700">تصفية:</span>
  <input type="date" onClick={(e) => e.target.showPicker && e.target.showPicker()} value={txDateFrom} onChange={(e) => setTxDateFrom(e.target.value)} className="p-1.5 rounded-lg border bg-white font-mono" title="من تاريخ" />
  <span className="text-slate-400">←</span>
  <input type="date" onClick={(e) => e.target.showPicker && e.target.showPicker()} value={txDateTo} onChange={(e) => setTxDateTo(e.target.value)} className="p-1.5 rounded-lg border bg-white font-mono" title="إلى تاريخ" />
  <select value={txProjFilter} onChange={(e) => setTxProjFilter(e.target.value)} className="p-1.5 rounded-lg border bg-white font-bold max-w-[200px]">
    <option value="All">كل المشاريع</option>
    {Array.from(new Set(vBills.map((x) => resolveProjName(x.project)).filter(Boolean))).map((pr, idx) => <option key={idx} value={pr}>{pr}</option>)}
  </select>
  {(txDateFrom || txDateTo || txProjFilter !== 'All') && <button type="button" onClick={() => { setTxDateFrom(''); setTxDateTo(''); setTxProjFilter('All'); }} className="text-rose-600 font-black px-2">✕ مسح</button>}
</div><table className="w-full text-right border-collapse"><thead><tr className="bg-slate-50 border-y"><th className="p-2.5">المرجع</th><th className="p-2.5">التاريخ</th><th className="p-2.5">المشروع</th><th className="p-2.5">البيان</th><th className="p-2.5">الإجمالي</th></tr></thead><tbody className="divide-y">{[...vBills]
  .filter((bl) => {
    const d = String(bl.date || '').trim().slice(0, 10);
    if (txDateFrom && d < txDateFrom) return false;
    if (txDateTo && d > txDateTo) return false;
    if (txProjFilter !== 'All' && resolveProjName(bl.project) !== txProjFilter) return false;
    return true;
  })
  .sort((a, b) => String(b.date || '').trim().localeCompare(String(a.date || '').trim()))
  .map((bl) => (<tr key={bl.id + '_' + bl.date} className="hover:bg-slate-50"><td className="p-2.5 font-mono font-bold">{bl.id}</td><td className="p-2.5 font-mono">{formatZohoDate(bl.date)}</td><td className="p-2.5">{resolveProjName(bl.project)}</td><td className="p-2.5">{bl.desc}</td><td className="p-2.5 font-black text-rose-700"><div className="flex items-center justify-between gap-2"><span>{(Number(bl.netAmount || 0) + Number(bl.vatAmount || 0)).toLocaleString()} SAR</span><span className="flex items-center gap-1"><button type="button" onClick={() => onEdit && onEdit(bl, "bills")} className="px-2 py-0.5 rounded bg-amber-100 hover:bg-amber-200 text-amber-900 text-[10px] font-black">✏️ تحرير</button><button type="button" onClick={() => onDeleteTx && onDeleteTx(bl.id, "bills")} className="px-2 py-0.5 rounded bg-rose-100 hover:bg-rose-200 text-rose-700 text-[10px] font-black">🗑️</button></span></div></td></tr>))}</tbody></table>
              </div>
            );
          }

          if (tab === 'items') {
            return (
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b pb-3">
                  <div className="flex items-center gap-2.5"><div className="p-2 rounded-xl bg-blue-100 text-blue-700"><Package className="w-5 h-5" /></div><div><h3 className="text-base font-black text-slate-900">{selected.name}</h3><span className="text-[11px] font-mono text-slate-500">SKU: {selected.sku} | {selected.warehouse}</span></div></div>
                  <button type="button" onClick={() => onDelete(selected.id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600"><Trash2 className="w-4 h-4" /></button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
                  <div className="bg-slate-50 p-3 rounded-xl border"><span className="text-slate-500 block">سعر البيع</span><b className="text-blue-700 text-sm">SAR {Number(selected.rate || 0).toLocaleString()}</b></div>
                  <div className="bg-slate-50 p-3 rounded-xl border"><span className="text-slate-500 block">سعر التكلفة</span><b className="text-sm">SAR {Number(selected.costPrice || 0).toLocaleString()}</b></div>
                  <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200"><span className="text-emerald-700 block">الرصيد المتاح</span><b className="text-emerald-800 text-sm">{selected.openingQty}</b></div>
                  <div className="bg-amber-50 p-3 rounded-xl border border-amber-200"><span className="text-amber-800 block">حد إعادة الطلب</span><b className="text-amber-900 text-sm">{selected.reorderLevel}</b></div>
                </div>
              </div>
            );
          }

          if (tab === 'invoices') {
            const totals = calcInvTotals(selected);
            return (
              <div className="space-y-4">
                <div className="flex flex-wrap justify-between items-center gap-2 border-b pb-3">
                  <div><span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-bold">{selected.status}</span><h3 className="text-base font-black text-slate-900 mt-1">فاتورة ضريبية #{selected.id}</h3><button type="button" onClick={() => onEdit && onEdit(selected)} className="mt-1 bg-amber-400 hover:bg-amber-500 text-slate-950 px-3 py-1 rounded-lg font-black text-xs">✏️ تحرير</button></div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => onEdit && onEdit(selected)} className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-3 py-1.5 rounded-lg font-black">✏️ تحرير</button><button type="button" onClick={() => printTaxInvoice(selected)} className="bg-blue-600 text-white px-3.5 py-1.5 rounded-lg font-bold flex items-center gap-1"><Printer className="w-3.5 h-3.5" /> طباعة PDF / QR</button>
                    <button type="button" onClick={() => onDelete(selected.id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
                <div className="border rounded-2xl p-5 bg-[#fcfcfd] space-y-4">
                  <div className="flex justify-between border-b pb-3">
                    <div><div className="font-black text-sm">{companyName}</div><div className="font-mono text-slate-500">VAT: {companyVat}</div></div>
                    <div className="text-left"><div>العميل: <b>{selected.client}</b></div><div>المشروع: <b>{resolveProjName(selected.project)}</b></div><div>التاريخ: <b className="font-mono">{selected.date}</b></div></div>
                  </div>
                  <table className="w-full text-right border-collapse"><thead><tr className="bg-slate-100 border-y"><th className="p-2">البند</th><th className="p-2 text-center">الكمية</th><th className="p-2 text-center">السعر</th><th className="p-2 text-center">الإجمالي</th></tr></thead><tbody className="divide-y">{(selected.items || []).map((it, idx) => (<tr key={idx}><td className="p-2 font-bold">{it.desc}</td><td className="p-2 text-center">{it.qty}</td><td className="p-2 text-center">{Number(it.price).toLocaleString()}</td><td className="p-2 text-center font-black">{(Number(it.qty) * Number(it.price)).toLocaleString()}</td></tr>))}</tbody></table>
                  <div className="flex justify-end"><div className="w-56 space-y-1 border-t pt-2"><div className="flex justify-between"><span>الصافي:</span><b>SAR {totals.net.toLocaleString()}</b></div><div className="flex justify-between"><span>الضريبة 15%:</span><b>SAR {totals.vat.toLocaleString()}</b></div><div className="flex justify-between text-sm font-black text-blue-900 border-t pt-1"><span>الإجمالي:</span><span>SAR {totals.total.toLocaleString()}</span></div></div></div>
                </div>
              </div>
            );
          }

          return (
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b pb-3">
                <div className="flex items-center gap-2"><FileText className="w-5 h-5 text-rose-600" /><h3 className="text-base font-black">فاتورة شراء #{selected.id}</h3><button type="button" onClick={() => onEdit && onEdit(selected)} className="mr-3 bg-amber-400 hover:bg-amber-500 text-slate-950 px-3 py-1 rounded-lg font-black text-xs">✏️ تحرير</button></div>
                <button type="button" onClick={() => onDelete(selected.id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600"><Trash2 className="w-4 h-4" /></button>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border space-y-2">
                <div>المورد: <b>{selected.supplier}</b> | التاريخ: <b className="font-mono">{selected.date}</b></div>
                <div>المشروع: <b>{resolveProjName(selected.project)}</b></div>
                <div>البيان: <b>{selected.desc}</b></div>
                <div className="pt-2 border-t font-black text-sm text-rose-700">الإجمالي شامل الضريبة: SAR {(Number(selected.netAmount || 0) + Number(selected.vatAmount || 0)).toLocaleString()}</div>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}

