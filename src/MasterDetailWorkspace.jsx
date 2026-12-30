import React, { useState } from 'react';
import { Printer, Trash2, User, Building2, FileText, Package, Plus } from 'lucide-react';

export default function MasterDetailWorkspace({
  tab, itemsList = [], onDelete, onNew,
  companyName, companyVat, invoices = [], bills = [], receipts = [], vendorPayments = [], calcInvTotals, printTaxInvoice
}) {
  const [selectedId, setSelectedId] = useState(null);
  const [detailTab, setDetailTab] = useState('overview');

  const selected = itemsList.find((x) => x.id === selectedId) || itemsList[0] || null;

  const printStatement = (title, rows, opening = 0) => {
    let bal = opening;
    const trs = rows.map((r) => {
      bal += (r.debit || 0) - (r.credit || 0);
      return `<tr><td style="border:1px solid #ddd;padding:6px">${r.date}</td><td style="border:1px solid #ddd;padding:6px">${r.ref}</td><td style="border:1px solid #ddd;padding:6px">${r.desc}</td><td style="border:1px solid #ddd;padding:6px">${(r.debit || 0).toLocaleString()}</td><td style="border:1px solid #ddd;padding:6px">${(r.credit || 0).toLocaleString()}</td><td style="border:1px solid #ddd;padding:6px;font-weight:bold">${bal.toLocaleString()}</td></tr>`;
    }).join('');
    const w = window.open('', '_blank');
    w.document.write(`<html dir="rtl"><body style="font-family:Tahoma;padding:15mm"><h2>${companyName} (${companyVat})</h2><h3>كشف حساب تفصيلي: ${title}</h3><table style="width:100%;border-collapse:collapse;text-align:right"><thead><tr style="background:#f3f4f6"><th style="border:1px solid #ddd;padding:6px">التاريخ</th><th style="border:1px solid #ddd;padding:6px">المرجع</th><th style="border:1px solid #ddd;padding:6px">البيان</th><th style="border:1px solid #ddd;padding:6px">مدين (+)</th><th style="border:1px solid #ddd;padding:6px">دائن (-)</th><th style="border:1px solid #ddd;padding:6px">الرصيد</th></tr></thead><tbody>${trs}</tbody></table><script>window.onload=function(){window.print();}</script></body></html>`);
    w.document.close();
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
    <div className="grid grid-cols-1 lg:grid-cols-12 border border-slate-200 rounded-2xl overflow-hidden bg-white min-h-[540px] text-xs">
      {/* القائمة الجانبية المضغوطة (Right List Pane) */}
      <div className="lg:col-span-4 border-l border-slate-200 bg-[#fbfcfd] divide-y divide-slate-100 max-h-[620px] overflow-y-auto">
        {itemsList.map((row) => {
          const isSel = selected?.id === row.id;
          const title = row.name || row.id;
          const sub = tab === 'invoices' ? row.client : tab === 'bills' ? row.supplier : tab === 'items' ? `SKU: ${row.sku}` : (row.vat || row.phone || '-');
          const amount = tab === 'invoices' ? calcInvTotals(row).total : tab === 'bills' ? (Number(row.netAmount || 0) + Number(row.vatAmount || 0)) : tab === 'items' ? Number(row.rate || 0) : null;
          return (
            <div key={row.id} onClick={() => { setSelectedId(row.id); setDetailTab('overview'); }} className={`p-3.5 cursor-pointer transition flex justify-between items-center ${isSel ? 'bg-blue-50 border-r-4 border-blue-600' : 'hover:bg-slate-100/70'}`}>
              <div className="min-w-0">
                <div className={`font-black truncate ${isSel ? 'text-blue-900' : 'text-slate-900'}`}>{title}</div>
                <div className="text-[11px] text-slate-500 truncate mt-0.5">{sub}</div>
              </div>
              {amount !== null && <div className="font-black text-slate-800 shrink-0 mr-2">SAR {amount.toLocaleString()}</div>}
            </div>
          );
        })}
      </div>

      {/* لوحة التفاصيل الكاملة (Left Detail Workspace) */}
      <div className="lg:col-span-8 p-5 bg-white flex flex-col justify-between">
        {selected && (() => {
          if (tab === 'customers') {
            const cInvs = invoices.filter((i) => (i.client || '').trim() === (selected.name || '').trim());
            const cRecs = receipts.filter((r) => (r.client || '').trim() === (selected.name || '').trim());
            const billed = cInvs.reduce((s, i) => s + calcInvTotals(i).total, 0);
            const paid = cRecs.reduce((s, r) => s + Number(r.amount || 0), 0);
            const stmtRows = [
              ...cInvs.map((i) => ({ date: i.date, ref: i.id, desc: `فاتورة مبيعات (${i.project || 'عام'})`, debit: calcInvTotals(i).total, credit: 0 })),
              ...cRecs.map((r) => ({ date: r.date, ref: r.id, desc: `سند قبض (${r.method})`, debit: 0, credit: Number(r.amount || 0) }))
            ].sort((a, b) => a.date.localeCompare(b.date));

            return (
              <div className="space-y-4">
                <div className="flex flex-wrap justify-between items-center gap-2 border-b pb-3">
                  <div className="flex items-center gap-2.5"><div className="p-2.5 rounded-xl bg-blue-100 text-blue-700"><User className="w-5 h-5" /></div><div><h3 className="text-base font-black text-slate-900">{selected.name}</h3><span className="text-[11px] text-slate-500 font-mono">VAT: {selected.vat || 'غير مسجل'} | {selected.phone || '-'}</span></div></div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => printStatement(selected.name, stmtRows)} className="bg-slate-900 text-white px-3 py-1.5 rounded-lg font-bold flex items-center gap-1"><Printer className="w-3.5 h-3.5" /> طباعة كشف حساب</button>
                    <button type="button" onClick={() => onDelete(selected.id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
                <div className="flex gap-2 border-b pb-2">
                  {[{ id: 'overview', label: 'نظرة عامة' }, { id: 'tx', label: `المعاملات (${cInvs.length + cRecs.length})` }, { id: 'stmt', label: 'كشف الحساب' }].map((t) => (
                    <button key={t.id} type="button" onClick={() => setDetailTab(t.id)} className={`px-3 py-1.5 rounded-lg font-black ${detailTab === t.id ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}>{t.label}</button>
                  ))}
                </div>
                {detailTab === 'overview' && (
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="bg-slate-50 p-3.5 rounded-xl border"><span className="text-slate-500 block">إجمالي المبيعات</span><b className="text-sm">SAR {billed.toLocaleString()}</b></div>
                    <div className="bg-emerald-50 p-3.5 rounded-xl border border-emerald-200"><span className="text-emerald-700 block">المقبوضات</span><b className="text-sm text-emerald-800">SAR {paid.toLocaleString()}</b></div>
                    <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-200"><span className="text-amber-800 block">الرصيد المستحق</span><b className="text-sm text-amber-950">SAR {Math.max(0, billed - paid).toLocaleString()}</b></div>
                  </div>
                )}
                {detailTab === 'tx' && (
                  <table className="w-full text-right border-collapse"><thead><tr className="bg-slate-50 border-y"><th className="p-2">المرجع</th><th className="p-2">التاريخ</th><th className="p-2">المشروع</th><th className="p-2">المبلغ</th></tr></thead><tbody className="divide-y">{cInvs.map((inv) => (<tr key={inv.id}><td className="p-2 font-mono font-bold text-blue-700">{inv.id}</td><td className="p-2">{inv.date}</td><td className="p-2">{inv.project}</td><td className="p-2 font-black">{calcInvTotals(inv).total.toLocaleString()} SAR</td></tr>))}</tbody></table>
                )}
                {detailTab === 'stmt' && (
                  <table className="w-full text-right border-collapse"><thead><tr className="bg-slate-50 border-y"><th className="p-2">التاريخ</th><th className="p-2">المرجع</th><th className="p-2">البيان</th><th className="p-2">مدين</th><th className="p-2">دائن</th></tr></thead><tbody className="divide-y">{stmtRows.map((r, i) => (<tr key={i}><td className="p-2">{r.date}</td><td className="p-2 font-mono">{r.ref}</td><td className="p-2">{r.desc}</td><td className="p-2 font-bold">{r.debit.toLocaleString()}</td><td className="p-2 text-emerald-700 font-bold">{r.credit.toLocaleString()}</td></tr>))}</tbody></table>
                )}
              </div>
            );
          }
          if (tab === 'vendors') {
            const vBills = bills.filter((b) => (b.supplier || '').trim() === (selected.name || '').trim());
            const vPays = vendorPayments.filter((p) => (p.vendor || '').trim() === (selected.name || '').trim());
            const totalB = vBills.reduce((s, b) => s + Number(b.netAmount || 0) + Number(b.vatAmount || 0), 0);
            const totalP = vPays.reduce((s, p) => s + Number(p.amount || 0), 0);
            const stmtRows = [
              ...vBills.map((b) => ({ date: b.date, ref: b.id, desc: `فاتورة شراء: ${b.desc}`, debit: 0, credit: Number(b.netAmount || 0) + Number(b.vatAmount || 0) })),
              ...vPays.map((p) => ({ date: p.date, ref: p.id, desc: `سند صرف (${p.ref || 'تحويل'})`, debit: Number(p.amount || 0), credit: 0 }))
            ].sort((a, b) => a.date.localeCompare(b.date));

            return (
              <div className="space-y-4">
                <div className="flex flex-wrap justify-between items-center gap-2 border-b pb-3">
                  <div className="flex items-center gap-2.5"><div className="p-2.5 rounded-xl bg-amber-100 text-amber-800"><Building2 className="w-5 h-5" /></div><div><h3 className="text-base font-black text-slate-900">{selected.name}</h3><span className="text-[11px] text-slate-500 font-mono">VAT: {selected.vat || 'غير مسجل'} | {selected.phone || '-'}</span></div></div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => printStatement(selected.name, stmtRows)} className="bg-slate-900 text-white px-3 py-1.5 rounded-lg font-bold flex items-center gap-1"><Printer className="w-3.5 h-3.5" /> طباعة كشف حساب</button>
                    <button type="button" onClick={() => onDelete(selected.id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-slate-50 p-3.5 rounded-xl border"><span className="text-slate-500 block">إجمالي المشتريات</span><b className="text-sm">SAR {totalB.toLocaleString()}</b></div>
                  <div className="bg-emerald-50 p-3.5 rounded-xl border border-emerald-200"><span className="text-emerald-700 block">المدفوع للمورد</span><b className="text-sm text-emerald-800">SAR {totalP.toLocaleString()}</b></div>
                  <div className="bg-rose-50 p-3.5 rounded-xl border border-rose-200"><span className="text-rose-700 block">المستحق للمورد</span><b className="text-sm text-rose-800">SAR {Math.max(0, totalB - totalP).toLocaleString()}</b></div>
                </div>
                <table className="w-full text-right border-collapse"><thead><tr className="bg-slate-50 border-y"><th className="p-2">المرجع</th><th className="p-2">التاريخ</th><th className="p-2">المشروع</th><th className="p-2">البيان</th><th className="p-2">الإجمالي</th></tr></thead><tbody className="divide-y">{vBills.map((bl) => (<tr key={bl.id}><td className="p-2 font-mono font-bold">{bl.id}</td><td className="p-2">{bl.date}</td><td className="p-2">{bl.project}</td><td className="p-2">{bl.desc}</td><td className="p-2 font-black text-rose-700">{(Number(bl.netAmount || 0) + Number(bl.vatAmount || 0)).toLocaleString()} SAR</td></tr>))}</tbody></table>
              </div>
            );
          }

          if (tab === 'items') {
            return (
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b pb-3">
                  <div className="flex items-center gap-2.5"><div className="p-2.5 rounded-xl bg-blue-100 text-blue-700"><Package className="w-5 h-5" /></div><div><h3 className="text-base font-black text-slate-900">{selected.name}</h3><span className="text-[11px] font-mono text-slate-500">SKU: {selected.sku} | {selected.warehouse}</span></div></div>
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
                  <div><span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-bold">{selected.status}</span><h3 className="text-base font-black text-slate-900 mt-1">فاتورة ضريبية #{selected.id}</h3></div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => printTaxInvoice(selected)} className="bg-blue-600 text-white px-3.5 py-1.5 rounded-lg font-bold flex items-center gap-1"><Printer className="w-3.5 h-3.5" /> طباعة PDF / QR</button>
                    <button type="button" onClick={() => onDelete(selected.id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
                <div className="border rounded-2xl p-5 bg-[#fcfcfd] space-y-4">
                  <div className="flex justify-between border-b pb-3">
                    <div><div className="font-black text-sm">{companyName}</div><div className="font-mono text-slate-500">VAT: {companyVat}</div></div>
                    <div className="text-left"><div>العميل: <b>{selected.client}</b></div><div>المشروع: <b>{selected.project || 'عام'}</b></div><div>التاريخ: <b className="font-mono">{selected.date}</b></div></div>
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
                <div className="flex items-center gap-2"><FileText className="w-5 h-5 text-rose-600" /><h3 className="text-base font-black">فاتورة شراء #{selected.id}</h3></div>
                <button type="button" onClick={() => onDelete(selected.id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600"><Trash2 className="w-4 h-4" /></button>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border space-y-2">
                <div>المورد: <b>{selected.supplier}</b> | التاريخ: <b className="font-mono">{selected.date}</b></div>
                <div>المشروع: <b>{selected.project || 'عام'}</b></div>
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
