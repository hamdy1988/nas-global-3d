import React, { useState, useEffect } from 'react';
import { FileText, ShoppingBag, Percent, TrendingUp, Plus, Trash2, Printer, Download, Building2, CheckCircle2 } from 'lucide-react';

function buildZatcaTLVBase64(sellerName, vatNumber, timestamp, totalWithVat, vatAmount) {
  const enc = new TextEncoder();
  const fields = [
    [1, sellerName],
    [2, vatNumber],
    [3, timestamp],
    [4, Number(totalWithVat).toFixed(2)],
    [5, Number(vatAmount).toFixed(2)]
  ];
  const chunks = [];
  for (const [tag, val] of fields) {
    const bytes = enc.encode(String(val));
    chunks.push(tag, bytes.length, ...bytes);
  }
  let bin = '';
  for (const b of chunks) bin += String.fromCharCode(b);
  return btoa(bin);
}

const INIT_INVOICES = [
  {
    id: 'INV-2026-001',
    date: '2026-12-15',
    project: 'مشروع فيلا العزيزية - الخبر',
    client: 'أ. خالد الدوسري',
    clientVat: '300458912300003',
    status: 'مدفوعة',
    items: [
      { desc: 'مستخلص أعمال العظم والخرسانة - الدفعة الثانية', qty: 1, price: 315217.39 }
    ]
  }
];

const INIT_BILLS = [
  {
    id: 'BILL-2026-001',
    date: '2026-12-18',
    project: 'مشروع فيلا العزيزية - الخبر',
    supplier: 'مصنع الراجحي للحديد',
    supplierVat: '300112233400003',
    desc: 'توريد 15 طن حديد تسليح سابك',
    netAmount: 42750,
    vatAmount: 6412.5,
    status: 'مدفوعة'
  },
  {
    id: 'BILL-2026-002',
    date: '2026-12-22',
    project: 'مشروع دوبلكسات الشاطئ - الدمام',
    supplier: 'خرسانة الشرقية الجاهزة',
    supplierVat: '300998877600003',
    desc: 'صبة خرسانة جاهزة مقاومة 35 نيوتن (45 م³)',
    netAmount: 19000,
    vatAmount: 2850,
    status: 'آجل (مستحقة)'
  }
];
export default function AccountingPortal({ companyName, projects = [], payrollTotal = 0, subsPaidTotal = 0 }) {
  const [companyVat, setCompanyVat] = useState(() => localStorage.getItem('nas_company_vat') || '310489234500003');
  const [accTab, setAccTab] = useState('invoices');
  const [invoices, setInvoices] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_acc_invoices_v1')) || INIT_INVOICES; } catch { return INIT_INVOICES; } });
  const [bills, setBills] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_acc_bills_v1')) || INIT_BILLS; } catch { return INIT_BILLS; } });

  const [newInv, setNewInv] = useState({ date: new Date().toISOString().slice(0, 10), project: '', client: '', clientVat: '', status: 'مدفوعة', desc: '', qty: 1, price: 0 });
  const [newBill, setNewBill] = useState({ date: new Date().toISOString().slice(0, 10), project: '', supplier: '', supplierVat: '', desc: '', netAmount: 0, includeVat: true, status: 'مدفوعة' });

  useEffect(() => { localStorage.setItem('nas_company_vat', companyVat); }, [companyVat]);
  useEffect(() => { localStorage.setItem('nas_acc_invoices_v1', JSON.stringify(invoices)); }, [invoices]);
  useEffect(() => { localStorage.setItem('nas_acc_bills_v1', JSON.stringify(bills)); }, [bills]);

  const calcInvTotals = (inv) => {
    const net = (inv.items || []).reduce((s, it) => s + Number(it.qty) * Number(it.price), 0);
    const vat = +(net * 0.15).toFixed(2);
    const total = +(net + vat).toFixed(2);
    return { net, vat, total };
  };

  const totalSalesNet = invoices.reduce((s, i) => s + calcInvTotals(i).net, 0);
  const totalSalesVat = invoices.reduce((s, i) => s + calcInvTotals(i).vat, 0);
  const totalSalesGross = totalSalesNet + totalSalesVat;
  const totalUnpaidInvoices = invoices.filter((i) => i.status !== 'مدفوعة').reduce((s, i) => s + calcInvTotals(i).total, 0);

  const totalBillsNet = bills.reduce((s, b) => s + Number(b.netAmount), 0);
  const totalBillsVat = bills.reduce((s, b) => s + Number(b.vatAmount), 0);
  const totalUnpaidBills = bills.filter((b) => b.status !== 'مدفوعة').reduce((s, b) => s + Number(b.netAmount) + Number(b.vatAmount), 0);

  const netVatPayable = +(totalSalesVat - totalBillsVat).toFixed(2);
  const netCompanyProfit = +(totalSalesNet - totalBillsNet - Number(payrollTotal) - Number(subsPaidTotal)).toFixed(2);

  const printTaxInvoice = (inv) => {
    const { net, vat, total } = calcInvTotals(inv);
    const tlv = buildZatcaTLVBase64(companyName, companyVat, `${inv.date}T12:00:00Z`, total, vat);
    const qrUrl = `https://qrserver.com{encodeURIComponent(tlv)}`;
    const rowsHtml = (inv.items || []).map((it, idx) => {
      const lineNet = Number(it.qty) * Number(it.price);
      const lineVat = +(lineNet * 0.15).toFixed(2);
      return `<tr><td>${idx + 1}</td><td style="text-align:right">${it.desc}</td><td>${it.qty}</td><td>${Number(it.price).toLocaleString()}</td><td>${lineNet.toLocaleString()}</td><td>${lineVat.toLocaleString()}</td><td><b>${(lineNet + lineVat).toLocaleString()}</b></td></tr>`;
    }).join('');

    const w = window.open('', '_blank');
    w.document.write(`<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"/><title>فاتورة ضريبية - ${inv.id}</title>
    <style>
      @page{size:A4;margin:0}
      body{font-family:Tahoma,Arial,sans-serif;padding:18mm 16mm;color:#0f172a;font-size:13px;line-height:1.6}
      .top{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #1e3a8a;padding-bottom:12px;margin-bottom:16px}
      .box-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px}
      .box{background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:10px}
      table{width:100%;border-collapse:collapse;margin:14px 0;text-align:center}
      th{background:#1e3a8a;color:#fff;padding:8px 5px;border:1px solid #cbd5e1}
      td{padding:7px 5px;border:1px solid #cbd5e1}
      .totals{width:320px;margin-right:auto;border-collapse:collapse}
      .totals td{padding:7px 10px;border:1px solid #cbd5e1;text-align:right}
      .grand{background:#fef3c7;font-weight:900;font-size:14px}
    </style></head><body>
    <div class="top">
      <div style="display:flex;align-items:center;gap:12px">
        <img src="/logo.png" onerror="this.style.display='none'" style="height:75px;object-fit:contain" />
        <div><div style="font-size:18px;font-weight:900;color:#1e3a8a">${companyName}</div><div>الرقم الضريبي: <b>${companyVat}</b></div></div>
      </div>
      <div style="text-align:center">
        <div style="font-size:18px;font-weight:900;color:#1e3a8a">فاتورة ضريبية</div>
        <div style="font-size:11px;color:#64748b">Tax Invoice (ZATCA Compliant QR)</div>
        <img src="${qrUrl}" style="width:110px;height:110px;margin-top:6px;border:1px solid #e2e8f0;padding:3px" />
      </div>
    </div>
    <div class="box-grid">
      <div class="box"><div><b>رقم الفاتورة:</b> ${inv.id}</div><div><b>تاريخ الإصدار:</b> ${inv.date}</div><div><b>حالة السداد:</b> ${inv.status}</div></div>
      <div class="box"><div><b>العميل:</b> ${inv.client}</div><div><b>الرقم الضريبي للعميل:</b> ${inv.clientVat || 'غير مسجل'}</div><div><b>المشروع:</b> ${inv.project || 'عام'}</div></div>
    </div>
    <table><thead><tr><th>#</th><th>البيان / وصف الأعمال</th><th>الكمية</th><th>سعر الوحدة</th><th>المبلغ الخاضع للضريبة</th><th>الضريبة (15%)</th><th>الإجمالي شامل الضريبة</th></tr></thead><tbody>${rowsHtml}</tbody></table>
    <table class="totals">
      <tr><td>الإجمالي غير شامل الضريبة:</td><td><b>${net.toLocaleString()} ر.س</b></td></tr>
      <tr><td>ضريبة القيمة المضافة (15%):</td><td><b>${vat.toLocaleString()} ر.س</b></td></tr>
      <tr class="grand"><td>الإجمالي المستحق شامل الضريبة:</td><td>${total.toLocaleString()} ر.س</td></tr>
    </table>
    <div style="margin-top:34px;display:flex;justify-content:space-between;font-weight:bold"><div>المحاسب / الإدارة المالية</div><div>الختم الرسمي</div></div>
    <script>window.onload=function(){window.print();}</script></body></html>`);
    w.document.close();
  };
  return (
    <div className="space-y-5">
      <div className="bg-gradient-to-l from-slate-900 to-blue-950 text-white p-5 rounded-3xl flex flex-wrap justify-between items-center gap-4 shadow-md">
        <div>
          <span className="text-xs text-amber-300 font-bold">نظام المحاسبة المالية والضريبية المتكامل (ZATCA Ready)</span>
          <h3 className="text-lg font-black mt-0.5">الإدارة المالية والفواتير الضريبية والتقارير المحاسبية</h3>
        </div>
        <div className="flex items-center gap-2 bg-white/10 p-2 rounded-2xl border border-white/15 text-xs">
          <span className="text-sky-200 font-bold">الرقم الضريبي للشركة (15 رقم):</span>
          <input type="text" maxLength={15} value={companyVat} onChange={(e) => setCompanyVat(e.target.value)} className="bg-slate-950 text-amber-300 font-mono font-black px-3 py-1.5 rounded-xl border border-amber-400/40 w-44 text-center" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border shadow-sm">
          <div className="text-xs text-slate-500 font-bold">إجمالي الفواتير الصادرة (شامل VAT)</div>
          <div className="text-2xl font-black text-blue-950 mt-1">{totalSalesGross.toLocaleString()} ر.س</div>
          <div className="text-[11px] text-amber-700 font-bold mt-0.5">ذمم عملاء غير محصلة: {totalUnpaidInvoices.toLocaleString()} ر.س</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border shadow-sm">
          <div className="text-xs text-slate-500 font-bold">فواتير الموردين والمشتريات</div>
          <div className="text-2xl font-black text-rose-700 mt-1">{(totalBillsNet + totalBillsVat).toLocaleString()} ر.س</div>
          <div className="text-[11px] text-slate-500 mt-0.5">ذمم موردين آجلة: {totalUnpaidBills.toLocaleString()} ر.س</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border shadow-sm">
          <div className="text-xs text-slate-500 font-bold">صافي ضريبة القيمة المضافة (15%)</div>
          <div className="text-2xl font-black text-amber-700 mt-1">{netVatPayable.toLocaleString()} ر.س</div>
          <div className="text-[11px] text-slate-500 mt-0.5">مخرجات {totalSalesVat.toLocaleString()} − مدخلات {totalBillsVat.toLocaleString()}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border shadow-sm">
          <div className="text-xs text-slate-500 font-bold">صافي ربح الشركة التشغيلي</div>
          <div className={`text-2xl font-black mt-1 ${netCompanyProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>{netCompanyProfit.toLocaleString()} ر.س</div>
          <div className="text-[11px] text-slate-500 mt-0.5">بعد خصم المواد والرواتب ومقاولي الباطن</div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 bg-slate-100 p-2 rounded-2xl border">
        <button onClick={() => setAccTab('invoices')} className={`py-2.5 px-3 rounded-xl text-xs font-black transition ${accTab === 'invoices' ? 'bg-blue-950 text-white shadow' : 'bg-white text-slate-800'}`}>🧾 فواتير العملاء الضريبية ({invoices.length})</button>
        <button onClick={() => setAccTab('bills')} className={`py-2.5 px-3 rounded-xl text-xs font-black transition ${accTab === 'bills' ? 'bg-blue-950 text-white shadow' : 'bg-white text-slate-800'}`}>📦 فواتير الموردين ({bills.length})</button>
        <button onClick={() => setAccTab('vat')} className={`py-2.5 px-3 rounded-xl text-xs font-black transition ${accTab === 'vat' ? 'bg-amber-500 text-slate-950 shadow' : 'bg-white text-slate-800'}`}>🏛️ إقرار ضريبة القيمة المضافة</button>
        <button onClick={() => setAccTab('pnl')} className={`py-2.5 px-3 rounded-xl text-xs font-black transition ${accTab === 'pnl' ? 'bg-emerald-600 text-white shadow' : 'bg-white text-slate-800'}`}>📈 قائمة الأرباح والخسائر</button>
      </div>

      {accTab === 'invoices' && (
        <div className="bg-white p-5 rounded-3xl border shadow-sm space-y-4">
          <form onSubmit={(e) => {
            e.preventDefault();
            if (!newInv.client.trim() || !newInv.price) return;
            const nextNum = `INV-2026-${String(invoices.length + 1).padStart(3, '0')}`;
            setInvoices((prev) => [{
              id: nextNum,
              date: newInv.date,
              project: newInv.project,
              client: newInv.client,
              clientVat: newInv.clientVat,
              status: newInv.status,
              items: [{ desc: newInv.desc || 'مستخلص أعمال مقاولات', qty: Number(newInv.qty) || 1, price: Number(newInv.price) || 0 }]
            }, ...prev]);
            setNewInv({ date: new Date().toISOString().slice(0, 10), project: '', client: '', clientVat: '', status: 'مدفوعة', desc: '', qty: 1, price: 0 });
          }} className="grid grid-cols-1 md:grid-cols-7 gap-2 text-xs bg-slate-50 p-3.5 rounded-2xl border">
            <select value={newInv.project} onChange={(e) => {
              const pName = e.target.value;
              const found = projects.find((p) => p.name === pName);
              setNewInv({ ...newInv, project: pName, client: found ? found.client : newInv.client });
            }} className="p-2 rounded-xl border font-bold bg-white">
              <option value="">-- اختر المشروع --</option>
              {projects.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
            </select>
            <input type="text" required placeholder="اسم العميل" value={newInv.client} onChange={(e) => setNewInv({ ...newInv, client: e.target.value })} className="p-2 rounded-xl border font-bold" />
            <input type="text" placeholder="الرقم الضريبي للعميل" value={newInv.clientVat} onChange={(e) => setNewInv({ ...newInv, clientVat: e.target.value })} className="p-2 rounded-xl border font-bold" />
            <input type="text" required placeholder="بيان المستخلص / الفاتورة" value={newInv.desc} onChange={(e) => setNewInv({ ...newInv, desc: e.target.value })} className="p-2 rounded-xl border font-bold" />
            <input type="number" required placeholder="المبلغ قبل الضريبة" value={newInv.price || ''} onChange={(e) => setNewInv({ ...newInv, price: Number(e.target.value) || 0 })} className="p-2 rounded-xl border font-bold" />
            <select value={newInv.status} onChange={(e) => setNewInv({ ...newInv, status: e.target.value })} className="p-2 rounded-xl border font-bold bg-white">
              <option value="مدفوعة">مدفوعة</option>
              <option value="غير مدفوعة (آجل)">غير مدفوعة (آجل)</option>
            </select>
            <button type="submit" className="bg-blue-950 text-white rounded-xl font-black p-2">+ إصدار فاتورة QR</button>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right border-collapse">
              <thead><tr className="bg-slate-100 text-slate-700"><th className="p-2.5">رقم الفاتورة</th><th className="p-2.5">التاريخ</th><th className="p-2.5">المشروع</th><th className="p-2.5">العميل</th><th className="p-2.5 text-center">قبل الضريبة</th><th className="p-2.5 text-center">الضريبة 15%</th><th className="p-2.5 text-center">الإجمالي</th><th className="p-2.5 text-center">الحالة</th><th className="p-2.5 text-center">طباعة QR</th><th className="p-2.5 text-center">حذف</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => {
                  const t = calcInvTotals(inv);
                  return (
                    <tr key={inv.id} className="hover:bg-slate-50">
                      <td className="p-2.5 font-mono font-black text-blue-950">{inv.id}</td>
                      <td className="p-2.5 font-mono">{inv.date}</td>
                      <td className="p-2.5 font-bold">{inv.project || 'عام'}</td>
                      <td className="p-2.5 font-black">{inv.client}</td>
                      <td className="p-2.5 text-center font-bold">{t.net.toLocaleString()}</td>
                      <td className="p-2.5 text-center text-amber-700 font-bold">{t.vat.toLocaleString()}</td>
                      <td className="p-2.5 text-center font-black text-emerald-800">{t.total.toLocaleString()} ر.س</td>
                      <td className="p-2.5 text-center">
                        <button onClick={() => setInvoices((list) => list.map((x) => x.id === inv.id ? { ...x, status: x.status === 'مدفوعة' ? 'غير مدفوعة (آجل)' : 'مدفوعة' } : x))} className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${inv.status === 'مدفوعة' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>{inv.status}</button>
                      </td>
                      <td className="p-2.5 text-center"><button onClick={() => printTaxInvoice(inv)} className="bg-blue-950 text-amber-300 px-3 py-1 rounded-lg text-[11px] font-bold">🖨️ فاتورة PDF</button></td>
                      <td className="p-2.5 text-center"><button onClick={() => setInvoices((list) => list.filter((x) => x.id !== inv.id))} className="text-rose-500"><Trash2 className="w-4 h-4 mx-auto" /></button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {accTab === 'bills' && (
        <div className="bg-white p-5 rounded-3xl border shadow-sm space-y-4">
          <form onSubmit={(e) => {
            e.preventDefault();
            if (!newBill.supplier.trim() || !newBill.netAmount) return;
            const net = Number(newBill.netAmount) || 0;
            const vat = newBill.includeVat ? +(net * 0.15).toFixed(2) : 0;
            const nextId = `BILL-2026-${String(bills.length + 1).padStart(3, '0')}`;
            setBills((prev) => [{ id: nextId, date: newBill.date, project: newBill.project, supplier: newBill.supplier, supplierVat: newBill.supplierVat, desc: newBill.desc || 'توريد مواد بناء', netAmount: net, vatAmount: vat, status: newBill.status }, ...prev]);
            setNewBill({ date: new Date().toISOString().slice(0, 10), project: '', supplier: '', supplierVat: '', desc: '', netAmount: 0, includeVat: true, status: 'مدفوعة' });
          }} className="grid grid-cols-1 md:grid-cols-7 gap-2 text-xs bg-slate-50 p-3.5 rounded-2xl border">
            <select value={newBill.project} onChange={(e) => setNewBill({ ...newBill, project: e.target.value })} className="p-2 rounded-xl border font-bold bg-white">
              <option value="">-- المشروع --</option>
              {projects.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
            </select>
            <input type="text" required placeholder="اسم المورد / المصنع" value={newBill.supplier} onChange={(e) => setNewBill({ ...newBill, supplier: e.target.value })} className="p-2 rounded-xl border font-bold" />
            <input type="text" placeholder="الرقم الضريبي للمورد" value={newBill.supplierVat} onChange={(e) => setNewBill({ ...newBill, supplierVat: e.target.value })} className="p-2 rounded-xl border font-bold" />
            <input type="text" required placeholder="بيان المشتريات" value={newBill.desc} onChange={(e) => setNewBill({ ...newBill, desc: e.target.value })} className="p-2 rounded-xl border font-bold" />
            <input type="number" required placeholder="المبلغ قبل الضريبة" value={newBill.netAmount || ''} onChange={(e) => setNewBill({ ...newBill, netAmount: Number(e.target.value) || 0 })} className="p-2 rounded-xl border font-bold" />
            <label className="flex items-center justify-center gap-1.5 font-bold bg-white border rounded-xl px-2"><input type="checkbox" checked={newBill.includeVat} onChange={(e) => setNewBill({ ...newBill, includeVat: e.target.checked })} /> شاملة 15% VAT</label>
            <button type="submit" className="bg-blue-950 text-white rounded-xl font-black p-2">+ تسجيل فاتورة مورد</button>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right border-collapse">
              <thead><tr className="bg-slate-100 text-slate-700"><th className="p-2.5">رقم القيد</th><th className="p-2.5">التاريخ</th><th className="p-2.5">المشروع</th><th className="p-2.5">المورد</th><th className="p-2.5">البيان</th><th className="p-2.5 text-center">قبل الضريبة</th><th className="p-2.5 text-center">ضريبة مدخلات</th><th className="p-2.5 text-center">الإجمالي</th><th className="p-2.5 text-center">السداد</th><th className="p-2.5 text-center">حذف</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {bills.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50">
                    <td className="p-2.5 font-mono font-bold text-slate-600">{b.id}</td>
                    <td className="p-2.5 font-mono">{b.date}</td>
                    <td className="p-2.5 font-bold">{b.project || 'عام'}</td>
                    <td className="p-2.5 font-black text-blue-950">{b.supplier}</td>
                    <td className="p-2.5">{b.desc}</td>
                    <td className="p-2.5 text-center font-bold">{Number(b.netAmount).toLocaleString()}</td>
                    <td className="p-2.5 text-center text-emerald-700 font-bold">{Number(b.vatAmount).toLocaleString()}</td>
                    <td className="p-2.5 text-center font-black text-rose-700">{(Number(b.netAmount) + Number(b.vatAmount)).toLocaleString()} ر.س</td>
                    <td className="p-2.5 text-center">
                      <button onClick={() => setBills((list) => list.map((x) => x.id === b.id ? { ...x, status: x.status === 'مدفوعة' ? 'آجل (مستحقة)' : 'مدفوعة' } : x))} className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${b.status === 'مدفوعة' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>{b.status}</button>
                    </td>
                    <td className="p-2.5 text-center"><button onClick={() => setBills((list) => list.filter((x) => x.id !== b.id))} className="text-rose-500"><Trash2 className="w-4 h-4 mx-auto" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {accTab === 'vat' && (
        <div className="bg-white p-6 rounded-3xl border shadow-sm max-w-3xl mx-auto space-y-4">
          <div className="border-b pb-3 flex justify-between items-center">
            <div>
              <h3 className="text-base font-black text-blue-950">ملخص إقرار ضريبة القيمة المضافة (15% VAT)</h3>
              <p className="text-xs text-slate-500">الرقم الضريبي للمنشأة: {companyVat}</p>
            </div>
            <button onClick={() => window.print()} className="bg-blue-950 text-amber-300 px-4 py-2 rounded-xl text-xs font-bold">🖨️ طباعة الإقرار</button>
          </div>
          <table className="w-full text-xs text-right border-collapse">
            <thead><tr className="bg-slate-100"><th className="p-3">البند الضريبي</th><th className="p-3 text-center">المبلغ الأساسي (ر.س)</th><th className="p-3 text-left">مبلغ الضريبة 15% (ر.س)</th></tr></thead>
            <tbody className="divide-y">
              <tr><td className="p-3 font-bold">1. المبيعات والمستخلصات الخاضعة للنسبة الأساسية (15%)</td><td className="p-3 text-center font-bold">{totalSalesNet.toLocaleString()}</td><td className="p-3 text-left font-black text-blue-950">{totalSalesVat.toLocaleString()}</td></tr>
              <tr><td className="p-3 font-bold">2. المشتريات وفواتير الموردين الخاضعة للضريبة (ضريبة المدخلات)</td><td className="p-3 text-center font-bold">{totalBillsNet.toLocaleString()}</td><td className="p-3 text-left font-black text-emerald-700">- {totalBillsVat.toLocaleString()}</td></tr>
              <tr className="bg-amber-50 font-black text-sm"><td className="p-3 text-blue-950">صافي ضريبة القيمة المضافة المستحقة لهيئة الزكاة والضريبة</td><td className="p-3 text-center">-</td><td className="p-3 text-left text-amber-800">{netVatPayable.toLocaleString()} ر.س</td></tr>
            </tbody>
          </table>
        </div>
      )}

      {accTab === 'pnl' && (
        <div className="bg-white p-6 rounded-3xl border shadow-sm max-w-3xl mx-auto space-y-4">
          <div className="border-b pb-3 flex justify-between items-center">
            <div>
              <h3 className="text-base font-black text-blue-950">قائمة الأرباح والخسائر التشغيلية (Income Statement)</h3>
              <p className="text-xs text-slate-500">{companyName} — ملخص الأداء المالي الشامل</p>
            </div>
            <button onClick={() => window.print()} className="bg-blue-950 text-amber-300 px-4 py-2 rounded-xl text-xs font-bold">🖨️ طباعة القائمة</button>
          </div>
          <table className="w-full text-xs text-right border-collapse">
            <thead><tr className="bg-slate-100"><th className="p-3">البيان المالي</th><th className="p-3 text-left">القيمة (ر.س)</th></tr></thead>
            <tbody className="divide-y">
              <tr><td className="p-3 font-bold text-blue-950">إجمالي إيرادات الفواتير والمستخلصات (صافي بدون ضريبة)</td><td className="p-3 text-left font-black text-blue-950">{totalSalesNet.toLocaleString()} ر.س</td></tr>
              <tr><td className="p-3 font-bold text-rose-700">(-) تكلفة المشتريات والمواد (فواتير الموردين بدون ضريبة)</td><td className="p-3 text-left font-bold text-rose-700">- {totalBillsNet.toLocaleString()} ر.س</td></tr>
              <tr><td className="p-3 font-bold text-rose-700">(-) دفعات مقاولي الباطن المسددة</td><td className="p-3 text-left font-bold text-rose-700">- {Number(subsPaidTotal).toLocaleString()} ر.س</td></tr>
              <tr><td className="p-3 font-bold text-rose-700">(-) مسير الرواتب والأجور الشهري</td><td className="p-3 text-left font-bold text-rose-700">- {Number(payrollTotal).toLocaleString()} ر.س</td></tr>
              <tr className="bg-emerald-50 font-black text-sm"><td className="p-3 text-emerald-950">صافي الربح التشغيلي للشركة</td><td className="p-3 text-left text-emerald-800">{netCompanyProfit.toLocaleString()} ر.س</td></tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
