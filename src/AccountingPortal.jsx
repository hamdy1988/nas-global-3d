import CoaLedger from './CoaLedger';
﻿import React, { useState, useEffect } from 'react';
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
const INIT_VENDORS = [
  { id: 1, name: 'مصنع الراجحي للحديد', vat: '300112233400003', phone: '0501234567', category: 'حديد تسليح' },
  { id: 2, name: 'خرسانة الشرقية الجاهزة', vat: '300998877600003', phone: '0559876543', category: 'خرسانة جاهزة' }
];

const SAUDI_CONSTRUCTION_MATERIALS = [
  'حديد تسليح (8 - 25 ملم)',
  'خرسانة جاهزة (نظافة / 30 / 35 / 40 نيوتن)',
  'أسمنت بورتلاندي عادي / مقاوم للكبريتات',
  'رمل أحمر / بطحاء / صلوخ (بحص)',
  'دفان نظيف / صبيز (تربة إحلال)',
  'مبيد النمل الأبيض ونايلون عزل',
  'أخشاب شدات (بليود / مرابيع / قمط)',
  'بلوك بركاني معزول / بلوك أسمنتي (15-20 سم)',
  'عزل مائي (لفائف بيتومين / دهان مطاطي)',
  'عزل حراري (ألواح بولسترين / جفالي)',
  'مواد لياسة (شبك حديد / زوايا / طرطشة)',
  'مواد سباكة (مواسير حراري PPR / صرف UPVC)',
  'مواد كهرباء (أسلاك / كابلات / علب / طبلونات)',
  'جبس بورد وألواح أسمنتية واكسسواراتها',
  'بورسلان / سيراميك / رخام / غراء وترويبة',
  'دهانات داخلية وخارجية وبروفايل (جوتن / الجزيرة)',
  'أبواب خشب / WPC / حديد وشبابيك ألمنيوم',
  'أدوات صحية وخلاطات وسخانات',
  'وحدات تكييف ودكتات وتأسيس نحاس',
  'إيجار معدات (رافعة / بوكلين / رصاصة / مولد)'
];

const INIT_COA = [
  { code: '1101', name: 'الصندوق والنقدية بالخزينة', type: 'الأصول', balance: 50000 },
  { code: '1102', name: 'البنك الأهلي / مصرف الراجحي (جاري)', type: 'الأصول', balance: 250000 },
  { code: '1201', name: 'ذمم العملاء والمستخلصات قيد التحصيل', type: 'الأصول', balance: 0 },
  { code: '1301', name: 'مخزون المواد بالمواقع', type: 'الأصول', balance: 0 },
  { code: '2101', name: 'ذمم الموردين (حديد وخرسانة ومواد)', type: 'الخصوم', balance: 0 },
  { code: '2102', name: 'مستحقات مقاولي الباطن', type: 'الخصوم', balance: 0 },
  { code: '2201', name: 'ضريبة القيمة المضافة المستحقة (ZATCA 15%)', type: 'الخصوم', balance: 0 },
  { code: '3101', name: 'رأس مال الشركة', type: 'حقوق الملكية', balance: 300000 },
  { code: '4101', name: 'إيرادات عقود المقاولات والمستخلصات', type: 'الإيرادات', balance: 0 },
  { code: '4102', name: 'إيرادات مطالبات فروق الأسعار', type: 'الإيرادات', balance: 0 },
  { code: '5101', name: 'تكلفة مواد البناء المباشرة', type: 'المصروفات', balance: 0 },
  { code: '5102', name: 'تكلفة مقاولي الباطن والمصنعيات', type: 'المصروفات', balance: 0 },
  { code: '5201', name: 'رواتب وأجور المهندسين والعمالة', type: 'المصروفات', balance: 0 },
  { code: '5202', name: 'رسوم الإقامات ورخص العمل والتأمينات', type: 'المصروفات', balance: 0 }
];

export default function AccountingPortal({ companyName, projects = [], payrollTotal = 0, subsPaidTotal = 0 }) {
  const [companyVat, setCompanyVat] = useState(() => localStorage.getItem('nas_company_vat') || '310489234500003');
  
  const [selectedReportId, setSelectedReportId] = useState(() => sessionStorage.getItem('nas_rep_id') || 'pnl_full');
  useEffect(() => { sessionStorage.setItem('nas_rep_id', selectedReportId); }, [selectedReportId]);
  const [reportProjectFilter, setReportProjectFilter] = useState('الكل');
  
  const [selectedCat, setSelectedCat] = useState('الكل');
  const exportCurrentReportExcel = () => {
    const tbl = document.getElementById('zoho-active-report-table');
    if (!tbl) return window.print();
    const html = '<html dir="rtl"><head><meta charset="utf-8"/></head><body><h2>' + companyName + '</h2>' + tbl.outerHTML + '</body></html>';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8;' }));
    a.download = 'Report_' + selectedReportId + '_' + new Date().toISOString().slice(0, 10) + '.xls';
    a.click();
  };

  const [reportSearch, setReportSearch] = useState('');

  const [accTab, setAccTab] = useState(() => sessionStorage.getItem('nas_acc_tab') || 'invoices');
  useEffect(() => { sessionStorage.setItem('nas_acc_tab', accTab); }, [accTab]);
  const [invoices, setInvoices] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_acc_invoices_v1')) || INIT_INVOICES; } catch { return INIT_INVOICES; } });
  const [bills, setBills] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_acc_bills_v1')) || INIT_BILLS; } catch { return INIT_BILLS; } });
  const [vendors, setVendors] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_acc_vendors_v1')) || INIT_VENDORS; } catch { return INIT_VENDORS; } });
  const [coa, setCoa] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_acc_coa_v1')) || INIT_COA; } catch { return INIT_COA; } });
  const [newAcc, setNewAcc] = useState({ code: '', name: '', type: 'الأصول', balance: 0 });
  const [selectedVendorFilter, setSelectedVendorFilter] = useState('الكل');
  const [newVendor, setNewVendor] = useState({ name: '', vat: '', phone: '', category: 'حديد تسليح' });

  const [newInv, setNewInv] = useState({ date: new Date().toISOString().slice(0, 10), project: '', client: '', clientVat: '', status: 'مدفوعة', desc: '', qty: 1, price: 0 });
  const [newBill, setNewBill] = useState({ date: new Date().toISOString().slice(0, 10), project: '', supplier: '', supplierVat: '', desc: '', netAmount: 0, includeVat: true, status: 'مدفوعة' });

  useEffect(() => { localStorage.setItem('nas_company_vat', companyVat); }, [companyVat]);
  useEffect(() => { localStorage.setItem('nas_acc_invoices_v1', JSON.stringify(invoices)); }, [invoices]);
  useEffect(() => { localStorage.setItem('nas_acc_bills_v1', JSON.stringify(bills)); }, [bills]);
  useEffect(() => { localStorage.setItem('nas_acc_vendors_v1', JSON.stringify(vendors)); }, [vendors]);
  useEffect(() => { localStorage.setItem('nas_acc_coa_v1', JSON.stringify(coa)); }, [coa]);

  
  const [vendorPayments, setVendorPayments] = useState(() => {
    try { return JSON.parse(localStorage.getItem('nas_vendor_payments_v1')) || []; } catch { return []; }
  });
  const [newPay, setNewPay] = useState({ date: new Date().toISOString().slice(0, 10), vendor: '', project: '', amount: 0, method: 'تحويل بنكي', ref: '' });
  useEffect(() => { localStorage.setItem('nas_vendor_payments_v1', JSON.stringify(vendorPayments)); }, [vendorPayments]);
  const getVendorTotalBilled = (vName) => bills.filter((b) => b.supplier === vName).reduce((a, b) => a + Number(b.netAmount) + Number(b.vatAmount), 0);
  const getVendorTotalPaid = (vName) => vendorPayments.filter((p) => p.vendor === vName).reduce((a, p) => a + Number(p.amount), 0);
  const printPaymentVoucher = (pm) => {
    const w = window.open('', '_blank');
    w.document.write(`<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"/><title>${pm.id}</title><style>@page{size:A4;margin:0}body{font-family:Tahoma,Arial,sans-serif;padding:22mm 18mm;color:#0f172a;font-size:14px;line-height:1.8}.box{border:2px solid #1e3a8a;border-radius:14px;padding:20px}</style></head><body><div class="box"><div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #1e3a8a;padding-bottom:12px;margin-bottom:16px"><div style="display:flex;align-items:center;gap:10px"><img src="/logo.png" onerror="this.style.display='none'" style="height:70px"/><div><div style="font-size:18px;font-weight:900;color:#1e3a8a">${companyName}</div><div>${companyVat}</div></div></div><div style="text-align:center"><div style="font-size:18px;font-weight:900;color:#b91c1c">سند صرف دفعة مورد</div><div style="font-family:monospace;font-weight:bold">${pm.id}</div></div></div><div><b>التاريخ:</b> ${pm.date} | <b>الطريقة:</b> ${pm.method} ${pm.ref}</div><div style="background:#f8fafc;padding:14px;border-radius:10px;border:1px solid #cbd5e1;margin:14px 0"><div><b>المورد:</b> ${pm.vendor}</div><div><b>المبلغ:</b> <b>${Number(pm.amount).toLocaleString()} ر.س</b></div><div><b>المشروع:</b> ${pm.project || '-'}</div></div><div style="display:flex;justify-content:space-between;margin-top:40px;font-weight:bold"><div>المحاسب</div><div>المدير العام</div><div>المستلم</div></div></div><script>window.onload=function(){window.print();}</script></body></html>`);
    w.document.close();
  };

  
  
  const [journals, setJournals] = useState(() => {
    try { return JSON.parse(localStorage.getItem('nas_acc_journals_v1')) || [
      { id: 'JE-2026-001', date: '2026-12-20', costCenter: 'الإدارة العامة', debitCode: '5202', creditCode: '1102', amount: 4800, desc: 'سداد رسوم تجديد إقامات ورخص عمل' }
    ]; } catch { return []; }
  });
  const [newJe, setNewJe] = useState({ date: new Date().toISOString().slice(0, 10), costCenter: 'الإدارة العامة', debitCode: '5202', creditCode: '1102', amount: 0, desc: '' });
  const [coaCostFilter, setCoaCostFilter] = useState('الكل');

  useEffect(() => { localStorage.setItem('nas_acc_journals_v1', JSON.stringify(journals)); }, [journals]);

  const getAccountStats = (code) => {
    const base = coa.find((c) => c.code === code) || { balance: 0, type: 'الأصول' };
    let debit = 0;
    let credit = 0;
    const matchCC = (cc) => coaCostFilter === 'الكل' || (cc || 'الإدارة العامة') === coaCostFilter;

    if (code === '4101') {
      invoices.filter((i) => matchCC(i.project)).forEach((i) => { credit += calcInvTotals(i).net; });
    }
    if (code === '1201') {
      invoices.filter((i) => matchCC(i.project)).forEach((i) => {
        const tot = calcInvTotals(i).total;
        debit += tot;
        if (i.status === 'مدفوعة') credit += tot;
      });
    }
    if (code === '5101') {
      bills.filter((b) => matchCC(b.project)).forEach((b) => { debit += Number(b.netAmount); });
    }
    if (code === '2101') {
      bills.filter((b) => matchCC(b.project)).forEach((b) => { credit += Number(b.netAmount) + Number(b.vatAmount); });
      vendorPayments.filter((p) => matchCC(p.project)).forEach((p) => { debit += Number(p.amount); });
    }
    if (code === '2201') {
      invoices.filter((i) => matchCC(i.project)).forEach((i) => { credit += calcInvTotals(i).vat; });
      bills.filter((b) => matchCC(b.project)).forEach((b) => { debit += Number(b.vatAmount); });
    }
    if (code === '5102' && coaCostFilter === 'الكل') { debit += Number(subsPaidTotal); }
    if (code === '5201' && coaCostFilter === 'الكل') { debit += Number(payrollTotal); }
    if (code === '1102') {
      invoices.filter((i) => matchCC(i.project) && i.status === 'مدفوعة').forEach((i) => { debit += calcInvTotals(i).total; });
      vendorPayments.filter((p) => matchCC(p.project)).forEach((p) => { credit += Number(p.amount); });
      if (coaCostFilter === 'الكل') credit += Number(subsPaidTotal) + Number(payrollTotal);
    }

    journals.filter((j) => matchCC(j.costCenter)).forEach((j) => {
      if (j.debitCode === code) debit += Number(j.amount);
      if (j.creditCode === code) credit += Number(j.amount);
    });

    const isDebitNormal = base.type === 'الأصول' || base.type === 'المصروفات';
    const closing = (coaCostFilter === 'الكل' ? Number(base.balance) : 0) + (isDebitNormal ? (debit - credit) : (credit - debit));
    return { debit: +debit.toFixed(2), credit: +credit.toFixed(2), closing: +closing.toFixed(2) };
  };

  const exportCOAExcel = () => {
    const rows = coa.map((c) => '<tr><td>' + c.code + '</td><td>' + c.name + '</td><td>' + c.type + '</td><td>' + Number(c.balance).toLocaleString() + '</td></tr>').join('');
    const html = '<html dir="rtl"><head><meta charset="utf-8"/></head><body><h2>' + companyName + ' - شجرة الحسابات</h2><table border="1"><thead><tr><th>رقم الحساب</th><th>اسم الحساب</th><th>التصنيف</th><th>الرصيد الافتتاحي</th></tr></thead><tbody>' + rows + '</tbody></table></body></html>';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8;' }));
    a.download = 'Chart_Of_Accounts_' + new Date().toISOString().slice(0, 10) + '.xls';
    a.click();
  };

  const importCOACSV = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const lines = String(ev.target.result).split(/\r?\n/).filter((l) => l.trim());
      if (lines.length < 2) return alert('الملف فارغ');
      const headers = lines[0].split(/[;,\t]/).map((h) => h.replace(/^"|"$/g, '').trim());
      const nameIdx = headers.findIndex((h) => h.includes('اسم الحساب') || h.toLowerCase().includes('account name'));
      const codeIdx = headers.findIndex((h) => h.includes('رمز الحساب') || h.includes('رقم الحساب') || h.toLowerCase().includes('code'));
      const typeIdx = headers.findIndex((h) => h.includes('نوع الحساب') || h.toLowerCase().includes('type'));
      const parsed = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(/[;,\t]/).map((x) => x.replace(/^"|"$/g, '').trim());
        const accName = nameIdx !== -1 ? cols[nameIdx] : (cols[1] || cols[0]);
        const accCode = codeIdx !== -1 && cols[codeIdx] ? cols[codeIdx] : String(1000 + i);
        const rawType = typeIdx !== -1 ? (cols[typeIdx] || '') : (cols[2] || '');
        if (!accName) continue;
        let mappedType = 'الأصول';
        if (rawType.includes('خصوم') || rawType.includes('دائنة') || rawType.includes('التزامات') || rawType.toLowerCase().includes('liability')) mappedType = 'الخصوم';
        else if (rawType.includes('ملكية') || rawType.includes('رأس') || rawType.toLowerCase().includes('equity')) mappedType = 'حقوق الملكية';
        else if (rawType.includes('إيراد') || rawType.includes('مبيعات') || rawType.toLowerCase().includes('income') || rawType.toLowerCase().includes('revenue')) mappedType = 'الإيرادات';
        else if (rawType.includes('مصروف') || rawType.includes('تكلفة') || rawType.toLowerCase().includes('expense') || rawType.toLowerCase().includes('cost')) mappedType = 'المصروفات';
        parsed.push({ code: accCode, name: accName, type: mappedType, balance: 0 });
      }
      if (parsed.length > 0) {
        setCoa(parsed);
        alert('✓ تم استيراد ' + parsed.length + ' حساب من مخطط حسابات Zoho Books بنجاح!');
      } else {
        alert('لم يتم العثور على حسابات صالحة في الملف.');
      }
    };
    reader.readAsText(file, 'UTF-8');
    e.target.value = '';
  };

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
  const totalAllPaidToVendors = vendorPayments.reduce((s, p) => s + Number(p.amount), 0);
  const totalUnpaidBills = Math.max(0, +(totalBillsNet + totalBillsVat - totalAllPaidToVendors).toFixed(2));

  const netVatPayable = +(totalSalesVat - totalBillsVat).toFixed(2);
  const netCompanyProfit = +(totalSalesNet - totalBillsNet - Number(payrollTotal) - Number(subsPaidTotal)).toFixed(2);

  const printVendorStatement = (vendorName) => {
    const vInfo = vendors.find((v) => v.name === vendorName) || { name: vendorName, vat: '-', phone: '-', category: '-' };
    const vBills = bills.filter((b) => b.supplier === vendorName);
    const totNet = vBills.reduce((a, b) => a + Number(b.netAmount), 0);
    const totVat = vBills.reduce((a, b) => a + Number(b.vatAmount), 0);
    const totPaid = getVendorTotalPaid(typeof v !== "undefined" ? v.name : vendorName);
    const totDue = +(totNet + totVat - totPaid).toFixed(2);
    const rowsHtml = vBills.map((b) => `<tr><td>${b.id}</td><td>${b.date}</td><td>${b.project || 'عام'}</td><td>${b.desc}</td><td>${Number(b.netAmount).toLocaleString()}</td><td>${Number(b.vatAmount).toLocaleString()}</td><td><b>${(Number(b.netAmount) + Number(b.vatAmount)).toLocaleString()}</b></td><td>${b.status}</td></tr>`).join('');
    const w = window.open('', '_blank');
    w.document.write(`<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"/><title>كشف حساب مورد - ${vendorName}</title>
    <style>@page{size:A4;margin:0}body{font-family:Tahoma,Arial,sans-serif;padding:18mm 16mm;color:#0f172a;font-size:12px}table{width:100%;border-collapse:collapse;margin:14px 0;text-align:center}th{background:#1e3a8a;color:#fff;padding:7px 4px;border:1px solid #cbd5e1}td{padding:6px 4px;border:1px solid #cbd5e1}</style></head><body>
    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #1e3a8a;padding-bottom:10px;margin-bottom:14px">
      <div style="display:flex;align-items:center;gap:10px"><img src="/logo.png" onerror="this.style.display='none'" style="height:68px"/><div><div style="font-size:17px;font-weight:900;color:#1e3a8a">${companyName}</div><div>الرقم الضريبي: ${companyVat}</div></div></div>
      <div style="text-align:left"><b>كشف حساب مورد (Vendor Statement)</b><br/>التاريخ: ${new Date().toISOString().slice(0, 10)}</div>
    </div>
    <div style="background:#f8fafc;border:1px solid #cbd5e1;padding:10px;border-radius:8px;margin-bottom:12px">
      <b>المورد:</b> ${vInfo.name} &nbsp;|&nbsp; <b>التصنيف:</b> ${vInfo.category} &nbsp;|&nbsp; <b>الرقم الضريبي:</b> ${vInfo.vat || '-'} &nbsp;|&nbsp; <b>الجوال:</b> ${vInfo.phone || '-'}
    </div>
    <table><thead><tr><th>رقم الفاتورة</th><th>التاريخ</th><th>المشروع</th><th>البيان</th><th>قبل الضريبة</th><th>الضريبة 15%</th><th>الإجمالي</th><th>الحالة</th></tr></thead><tbody>${rowsHtml}</tbody></table>
    <div style="background:#fffbeb;border:1px solid #fde68a;padding:12px;border-radius:8px;font-weight:bold">
      إجمالي التعاملات: ${(totNet + totVat).toLocaleString()} ر.س &nbsp;|&nbsp; المسدد: ${totPaid.toLocaleString()} ر.س &nbsp;|&nbsp; الرصيد المتبقي للمورد: <span style="color:#b91c1c">${totDue.toLocaleString()} ر.س</span>
    </div>
    <script>window.onload=function(){window.print();}</script></body></html>`);
    w.document.close();
  };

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
    <div className="space-y-5 w-full overflow-x-hidden">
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

      <div className="flex flex-wrap gap-2 bg-slate-100 p-2 rounded-2xl border">
        <button onClick={() => setAccTab('invoices')} className={`flex-1 min-w-[155px] flex-1 min-w-[130px] py-2.5 px-3 rounded-xl text-xs font-black transition ${accTab === 'invoices' ? 'bg-blue-950 text-white shadow' : 'bg-white text-slate-800'}`}>🧾 فواتير العملاء الضريبية ({invoices.length})</button>
        <button onClick={() => setAccTab('bills')} className={`flex-1 min-w-[155px] flex-1 min-w-[130px] py-2.5 px-3 rounded-xl text-xs font-black transition ${accTab === 'bills' ? 'bg-blue-950 text-white shadow' : 'bg-white text-slate-800'}`}>📦 فواتير الموردين ({bills.length})</button>
        <button onClick={() => setAccTab('vendors')} className={`flex-1 min-w-[155px] flex-1 min-w-[130px] py-2.5 px-3 rounded-xl text-xs font-black transition ${accTab === 'vendors' ? 'bg-blue-950 text-white shadow' : 'bg-white text-slate-800'}`}>🏢 الموردون وكشوف الحساب ({vendors.length})</button>
        <button onClick={() => setAccTab('vat')} className={`flex-1 min-w-[155px] flex-1 min-w-[130px] py-2.5 px-3 rounded-xl text-xs font-black transition ${accTab === 'vat' ? 'bg-amber-500 text-slate-950 shadow' : 'bg-white text-slate-800'}`}>🏛️ إقرار ضريبة القيمة المضافة</button>
        <button onClick={() => setAccTab('reports')} className={`flex-1 min-w-[155px] flex-1 min-w-[130px] py-2.5 px-3 rounded-xl text-xs font-black transition ${accTab === 'reports' ? 'bg-indigo-700 text-white shadow' : 'bg-indigo-50 text-indigo-950 border border-indigo-200'}`}>🏛️ الميزانية والتقارير الشاملة</button>
        <button onClick={() => setAccTab('coa')} className={`flex-1 min-w-[130px] py-2.5 px-3 rounded-xl text-xs font-black transition ${accTab === 'coa' ? 'bg-slate-900 text-amber-300 shadow' : 'bg-white text-slate-800'}`}>🌳 شجرة الحسابات ({coa.length})</button>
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
          <div className="flex flex-wrap items-center justify-between gap-2 bg-blue-50/70 p-2.5 rounded-2xl border border-blue-200 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-black text-blue-950">فلترة الفواتير حسب المورد:</span>
              <select value={selectedVendorFilter} onChange={(e) => setSelectedVendorFilter(e.target.value)} className="p-1.5 rounded-xl border border-blue-300 font-bold bg-white">
                <option value="الكل">جميع الموردين ({bills.length})</option>
                {vendors.map((v) => <option key={v.id} value={v.name}>{v.name}</option>)}
              </select>
            </div>
            {selectedVendorFilter !== 'الكل' && (
              <button type="button" onClick={() => printVendorStatement(selectedVendorFilter)} className="bg-blue-950 text-amber-300 px-3.5 py-1.5 rounded-xl font-bold">🖨️ طباعة كشف حساب: {selectedVendorFilter}</button>
            )}
          </div>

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
            <select required value={newBill.supplier} onChange={(e) => { const vName = e.target.value; const found = vendors.find((v) => v.name === vName); setNewBill({ ...newBill, supplier: vName, supplierVat: found ? found.vat : newBill.supplierVat }); }} className="p-2 rounded-xl border font-bold bg-white"><option value="">-- اختر المورد --</option>{vendors.map((v) => <option key={v.id} value={v.name}>{v.name}</option>)}</select>
            <input type="text" placeholder="الرقم الضريبي للمورد" value={newBill.supplierVat} onChange={(e) => setNewBill({ ...newBill, supplierVat: e.target.value })} className="p-2 rounded-xl border font-bold" />
            <><input type="text" list="saudi-materials-list" required placeholder="اختر أو اكتب المادة..." value={newBill.desc} onChange={(e) => setNewBill({ ...newBill, desc: e.target.value })} className="p-2 rounded-xl border font-bold" /><datalist id="saudi-materials-list">{SAUDI_CONSTRUCTION_MATERIALS.map((m, idx) => <option key={idx} value={m} />)}</datalist></>
            <input type="number" required placeholder="المبلغ قبل الضريبة" value={newBill.netAmount || ''} onChange={(e) => setNewBill({ ...newBill, netAmount: Number(e.target.value) || 0 })} className="p-2 rounded-xl border font-bold" />
            <label className="flex items-center justify-center gap-1.5 font-bold bg-white border rounded-xl px-2"><input type="checkbox" checked={newBill.includeVat} onChange={(e) => setNewBill({ ...newBill, includeVat: e.target.checked })} /> شاملة 15% VAT</label>
            <button type="submit" className="bg-blue-950 text-white rounded-xl font-black p-2">+ تسجيل فاتورة مورد</button>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right border-collapse">
              <thead><tr className="bg-slate-100 text-slate-700"><th className="p-2.5">رقم القيد</th><th className="p-2.5">التاريخ</th><th className="p-2.5">المشروع</th><th className="p-2.5">المورد</th><th className="p-2.5">البيان</th><th className="p-2.5 text-center">قبل الضريبة</th><th className="p-2.5 text-center">ضريبة مدخلات</th><th className="p-2.5 text-center">الإجمالي</th><th className="p-2.5 text-center">السداد</th><th className="p-2.5 text-center">حذف</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {bills.filter((b) => selectedVendorFilter === 'الكل' || b.supplier === selectedVendorFilter).map((b) => (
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

            {accTab === 'vendors' && (
        <div className="space-y-4">
          <form onSubmit={(e) => {
            e.preventDefault();
            if (!newVendor.name.trim()) return;
            setVendors((prev) => [{ ...newVendor, id: Date.now() }, ...prev]);
            setNewVendor({ name: '', vat: '', phone: '', category: 'حديد تسليح' });
          }} className="bg-white p-4 rounded-3xl border shadow-sm grid grid-cols-1 md:grid-cols-5 gap-2 text-xs">
            <input type="text" required placeholder="اسم المورد / المصنع / الشركة" value={newVendor.name} onChange={(e) => setNewVendor({ ...newVendor, name: e.target.value })} className="p-2 rounded-xl border font-bold" />
            <select value={newVendor.category} onChange={(e) => setNewVendor({ ...newVendor, category: e.target.value })} className="p-2 rounded-xl border font-bold bg-slate-50">
              <option value="حديد تسليح">حديد تسليح</option>
              <option value="خرسانة جاهزة">خرسانة جاهزة</option>
              <option value="أسمنت ورمل ودفان">أسمنت ورمل ودفان</option>
              <option value="بلوك معزول وأسمنتي">بلوك معزول وأسمنتي</option>
              <option value="عزل مائي وحراري">عزل مائي وحراري</option>
              <option value="أخشاب ومواد شدات">أخشاب ومواد شدات</option>
              <option value="مواد لياسة وبناء">مواد لياسة وبناء</option>
              <option value="مواد كهرباء وكابلات">مواد كهرباء وكابلات</option>
              <option value="مواد سباكة ومواسير">مواد سباكة ومواسير</option>
              <option value="جبس بورد وديكور">جبس بورد وديكور</option>
              <option value="بلاط وبورسلان ورخام">بلاط وبورسلان ورخام</option>
              <option value="دهانات وبروفايل">دهانات وبروفايل</option>
              <option value="ألمنيوم وأبواب">ألمنيوم وأبواب</option>
              <option value="تكييف وتبريد">تكييف وتبريد</option>
              <option value="إيجار معدات وآليات">إيجار معدات وآليات</option>
            </select>
            <input type="text" placeholder="الرقم الضريبي للمورد (15 رقم)" value={newVendor.vat} onChange={(e) => setNewVendor({ ...newVendor, vat: e.target.value })} className="p-2 rounded-xl border font-bold" />
            <input type="text" placeholder="رقم جوال المندوب / المبيعات" value={newVendor.phone} onChange={(e) => setNewVendor({ ...newVendor, phone: e.target.value })} className="p-2 rounded-xl border font-bold" />
            <button type="submit" className="bg-blue-950 text-white rounded-xl font-black p-2">+ إضافة مورد جديد</button>
          </form>

                    <div className="bg-emerald-50/70 p-4 rounded-3xl border border-emerald-200 space-y-3">
            <div className="text-xs font-black text-emerald-950">💸 تسجيل سند صرف دفعة لمورد (جزئية أو كاملة)</div>
            <form onSubmit={(e) => {
              e.preventDefault();
              if (!newPay.vendor || !newPay.amount) return;
              const nextPv = `PV-2026-${String(vendorPayments.length + 1).padStart(3, '0')}`;
              setVendorPayments((prev) => [{ id: nextPv, ...newPay, amount: Number(newPay.amount) }, ...prev]);
              setNewPay({ date: new Date().toISOString().slice(0, 10), vendor: '', project: '', amount: 0, method: 'تحويل بنكي', ref: '' });
            }} className="grid grid-cols-1 md:grid-cols-7 gap-2 text-xs">
              <input type="date" value={newPay.date} onChange={(e) => setNewPay({ ...newPay, date: e.target.value })} className="p-2 rounded-xl border font-bold bg-white" />
              <select required value={newPay.vendor} onChange={(e) => setNewPay({ ...newPay, vendor: e.target.value })} className="p-2 rounded-xl border font-bold bg-white">
                <option value="">-- اختر المورد --</option>
                {vendors.map((v) => <option key={v.id} value={v.name}>{v.name} (متبقي: {Math.max(0, getVendorTotalBilled(v.name) - getVendorTotalPaid(v.name)).toLocaleString()})</option>)}
              </select>
              <select value={newPay.project} onChange={(e) => setNewPay({ ...newPay, project: e.target.value })} className="p-2 rounded-xl border font-bold bg-white">
                <option value="">-- المشروع --</option>
                {projects.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
              </select>
              <input type="number" step="0.01" required placeholder="مبلغ الدفعة (ر.س)" value={newPay.amount || ''} onChange={(e) => setNewPay({ ...newPay, amount: Number(e.target.value) || 0 })} className="p-2 rounded-xl border font-bold bg-white" />
              <select value={newPay.method} onChange={(e) => setNewPay({ ...newPay, method: e.target.value })} className="p-2 rounded-xl border font-bold bg-white">
                <option value="تحويل بنكي">تحويل بنكي</option>
                <option value="شيك">شيك</option>
                <option value="نقدي">نقدي</option>
              </select>
              <input type="text" placeholder="رقم الحوالة / الشيك" value={newPay.ref} onChange={(e) => setNewPay({ ...newPay, ref: e.target.value })} className="p-2 rounded-xl border font-bold bg-white" />
              <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black p-2">+ إصدار سند صرف</button>
            </form>
            {vendorPayments.length > 0 && (
              <div className="overflow-x-auto bg-white rounded-2xl border p-2">
                <table className="w-full text-xs text-right border-collapse">
                  <thead><tr className="bg-slate-100 text-slate-700"><th className="p-2">رقم السند</th><th className="p-2">التاريخ</th><th className="p-2">المورد</th><th className="p-2">المشروع</th><th className="p-2 text-center">المبلغ</th><th className="p-2 text-center">الطريقة</th><th className="p-2 text-center">PDF</th><th className="p-2 text-center">حذف</th></tr></thead>
                  <tbody className="divide-y">
                    {vendorPayments.map((pm) => (
                      <tr key={pm.id}>
                        <td className="p-2 font-mono font-black text-emerald-800">{pm.id}</td>
                        <td className="p-2 font-mono">{pm.date}</td>
                        <td className="p-2 font-bold">{pm.vendor}</td>
                        <td className="p-2 text-slate-600">{pm.project || '-'}</td>
                        <td className="p-2 text-center font-black text-emerald-700">{Number(pm.amount).toLocaleString()} ر.س</td>
                        <td className="p-2 text-center">{pm.method} {pm.ref}</td>
                        <td className="p-2 text-center"><button type="button" onClick={() => printPaymentVoucher(pm)} className="bg-blue-950 text-amber-300 px-2.5 py-1 rounded-lg text-[10px] font-bold">🖨️ PDF</button></td>
                        <td className="p-2 text-center"><button type="button" onClick={() => setVendorPayments((list) => list.filter((x) => x.id !== pm.id))} className="text-rose-500"><Trash2 className="w-3.5 h-3.5 mx-auto" /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {vendors.map((v) => {
              const vBills = bills.filter((b) => b.supplier === v.name);
              const totGross = vBills.reduce((a, b) => a + Number(b.netAmount) + Number(b.vatAmount), 0);
              const totPaid = getVendorTotalPaid(v ? v.name : vendorName);
              const totDue = +(totGross - totPaid).toFixed(2);
              return (
                <div key={v.id} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
                  <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                    <div>
                      <span className="bg-blue-100 text-blue-950 text-[10px] font-black px-2.5 py-0.5 rounded-full">{v.category} • جوال: {v.phone || '-'}</span>
                      <h4 className="text-base font-black text-blue-950 mt-1">{v.name}</h4>
                      <div className="text-[11px] font-mono text-slate-500">الرقم الضريبي: {v.vat || 'غير مسجل'}</div>
                    </div>
                    <div className="flex gap-1.5">
                      <button type="button" onClick={() => printVendorStatement(v.name)} className="bg-blue-950 hover:bg-blue-900 text-amber-300 px-3 py-1.5 rounded-xl text-[11px] font-bold">🖨️ كشف حساب PDF</button>
                      <button type="button" onClick={() => setVendors((list) => list.filter((x) => x.id !== v.id))} className="text-rose-500 p-1.5"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="bg-slate-50 p-2 rounded-xl border"><div className="text-[10px] text-slate-500">إجمالي المشتريات</div><div className="font-black text-blue-950">{totGross.toLocaleString()} ر.س</div></div>
                    <div className="bg-emerald-50 p-2 rounded-xl border border-emerald-200"><div className="text-[10px] text-emerald-700">المسدد للمورد</div><div className="font-black text-emerald-800">{totPaid.toLocaleString()} ر.س</div></div>
                    <div className="bg-rose-50 p-2 rounded-xl border border-rose-200"><div className="text-[10px] text-rose-700">المتبقي للمورد</div><div className="font-black text-rose-800">{totDue.toLocaleString()} ر.س</div></div>
                  </div>
                  <div className="text-[11px] text-slate-600 font-bold">عدد الفواتير المسجلة: {vBills.length} فاتورة</div>
                </div>
              );
            })}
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

      {accTab === 'reports' && (() => {
        const REPORT_CATALOG = [
          { id: 'pnl_full', cat: 'نظرة عامة على الأعمال', title: 'قائمة الأرباح والخسائر (Profit & Loss)', desc: 'تحليل الإيرادات والمصروفات وصافي الربح' },
          { id: 'cashflow', cat: 'نظرة عامة على الأعمال', title: 'قائمة التدفقات النقدية (Cash Flow)', desc: 'حركة النقد الداخل والخارج والرصيد المتاح' },
          { id: 'balance_sheet', cat: 'نظرة عامة على الأعمال', title: 'الميزانية العمومية (Balance Sheet)', desc: 'الأصول والخصوم وحقوق الملكية حتى اليوم' },
          { id: 'proj_profit', cat: 'المشاريع والمقاولات', title: 'تقرير ربحية المشاريع (Project Profitability)', desc: 'إيرادات وتكاليف وصافي ربح كل مشروع' },
          { id: 'proj_milestones', cat: 'المشاريع والمقاولات', title: 'حالة العقود والمستخلصات لكل مشروع', desc: 'قيمة العقد والمحصل والمتبقي والإنجاز' },
          { id: 'ar_aging', cat: 'المبيعات والحسابات المدينة', title: 'ذمم العملاء والفواتير (Receivables)', desc: 'الفواتير المحصلة والمستحقة على العملاء' },
          { id: 'ap_summary', cat: 'المشتريات والحسابات الدائنة', title: 'أرصدة الموردين وسندات الصرف (Payables)', desc: 'إجمالي مشتريات كل مورد والمسدد والمتبقي' },
          { id: 'vat_detail', cat: 'الضرائب والزكاة (ZATCA)', title: 'إقرار ضريبة القيمة المضافة (15% VAT)', desc: 'ضريبة المخرجات والمدخلات وصافي المستحق' }
        ];
        const categories = ["الكل", ...Array.from(new Set(REPORT_CATALOG.map((x) => x.cat)))];
        const filteredCatalog = REPORT_CATALOG.filter((r) => (selectedCat === "الكل" || r.cat === selectedCat) && (r.title.includes(reportSearch) || r.cat.includes(reportSearch)));
        const activeMeta = REPORT_CATALOG.find((r) => r.id === selectedReportId) || REPORT_CATALOG[0];
        const fInvoices = reportProjectFilter === 'الكل' ? invoices : invoices.filter((i) => i.project === reportProjectFilter);
        const fBills = reportProjectFilter === 'الكل' ? bills : bills.filter((b) => b.project === reportProjectFilter);
        const fSalesNet = fInvoices.reduce((a, b) => a + calcInvTotals(b).net, 0);
        const fSalesVat = fInvoices.reduce((a, b) => a + calcInvTotals(b).vat, 0);
        const fBillsNet = fBills.reduce((a, b) => a + Number(b.netAmount), 0);
        const fBillsVat = fBills.reduce((a, b) => a + Number(b.vatAmount), 0);

        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-4 xl:col-span-3 bg-white p-5 rounded-3xl border border-slate-200 shadow-md space-y-4 h-fit">
              <div className="flex items-center justify-between border-b pb-2">
                <span className="font-black text-blue-950 text-sm">📊 Reports Center</span>
                <span className="bg-blue-100 text-blue-950 text-[10px] font-black px-2 py-0.5 rounded-full">{REPORT_CATALOG.length}</span>
              </div>
              <div className="flex flex-wrap gap-1">{categories.map((c) => <button key={c} type="button" onClick={() => setSelectedCat(c)} className={`px-2 py-1 rounded-lg text-[10px] font-bold ${selectedCat === c ? "bg-blue-950 text-white" : "bg-slate-100 text-slate-700"}`}>{c}</button>)}</div>
              <input type="text" placeholder="ابحث في التقارير..." value={reportSearch} onChange={(e) => setReportSearch(e.target.value)} className="w-full p-2 rounded-xl border text-xs font-bold bg-slate-50" />
              <div className="space-y-1.5">
                {filteredCatalog.map((rep) => (
                  <button key={rep.id} type="button" onClick={() => setSelectedReportId(rep.id)} className={`w-full text-right p-2.5 rounded-2xl border transition block ${selectedReportId === rep.id ? 'bg-blue-950 text-white border-blue-950 shadow' : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-100'}`}>
                    <div className={`text-[10px] font-bold ${selectedReportId === rep.id ? 'text-amber-300' : 'text-blue-700'}`}>{rep.cat}</div>
                    <div className="text-xs font-black mt-0.5">{rep.title}</div>
                  </button>
                ))}
              </div>
            </div>
            <div id="zoho-active-report-table" className="lg:col-span-8 xl:col-span-9 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
              <div className="flex flex-wrap justify-between items-center gap-3 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[11px] font-bold text-blue-700">{activeMeta.cat}</span>
                  <h3 className="text-lg font-black text-blue-950">{activeMeta.title}</h3>
                  <p className="text-xs text-slate-500">{activeMeta.desc}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select value={reportProjectFilter} onChange={(e) => setReportProjectFilter(e.target.value)} className="p-2 rounded-xl border border-blue-200 bg-blue-50 text-xs font-black text-blue-950">
                    <option value="الكل">جميع المشاريع</option>
                    {projects.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
                  </select>
                  <button type="button" onClick={exportCurrentReportExcel} className="bg-emerald-600 text-white px-3.5 py-2 rounded-xl text-xs font-black">📊 Excel</button>
                  <button type="button" onClick={() => window.print()} className="bg-blue-950 text-amber-300 px-4 py-2 rounded-xl text-xs font-black">🖨️ PDF</button>
                </div>
              </div>
              
              {selectedReportId === 'pnl_full' && (
                <table className="w-full text-xs text-right border-collapse">
                  <thead><tr className="bg-slate-100"><th className="p-3">البند ({reportProjectFilter})</th><th className="p-3 text-left">القيمة (ر.س)</th></tr></thead>
                  <tbody className="divide-y">
                    <tr><td className="p-3 font-bold text-blue-950">إجمالي الإيرادات والمستخلصات</td><td className="p-3 text-left font-black text-blue-950">{fSalesNet.toLocaleString()} ر.س</td></tr>
                    <tr><td className="p-3 font-bold text-rose-700">(-) تكلفة المواد والموردين</td><td className="p-3 text-left font-bold text-rose-700">- {fBillsNet.toLocaleString()} ر.س</td></tr>
                    {reportProjectFilter === 'الكل' && <tr><td className="p-3 font-bold text-rose-700">(-) دفعات مقاولي الباطن</td><td className="p-3 text-left font-bold text-rose-700">- {Number(subsPaidTotal).toLocaleString()} ر.س</td></tr>}
                    {reportProjectFilter === 'الكل' && <tr><td className="p-3 font-bold text-rose-700">(-) مسير الرواتب والأجور</td><td className="p-3 text-left font-bold text-rose-700">- {Number(payrollTotal).toLocaleString()} ر.س</td></tr>}
                    <tr className="bg-emerald-50 font-black text-sm"><td className="p-3 text-emerald-950">صافي الربح التشغيلي</td><td className="p-3 text-left text-emerald-800">{(fSalesNet - fBillsNet - (reportProjectFilter === 'الكل' ? Number(subsPaidTotal) + Number(payrollTotal) : 0)).toLocaleString()} ر.س</td></tr>
                  </tbody>
                </table>
              )}

              {selectedReportId === 'cashflow' && (
                <table className="w-full text-xs text-right border-collapse">
                  <thead><tr className="bg-slate-100"><th className="p-3">حركة التدفقات النقدية</th><th className="p-3 text-left">المبلغ (ر.س)</th></tr></thead>
                  <tbody className="divide-y">
                    <tr><td className="p-3 font-bold text-emerald-800">(+) النقد الداخل من الفواتير المحصلة</td><td className="p-3 text-left font-black text-emerald-700">{(totalSalesGross - totalUnpaidInvoices).toLocaleString()} ر.س</td></tr>
                    <tr><td className="p-3 font-bold text-rose-700">(-) سندات صرف الموردين</td><td className="p-3 text-left font-bold text-rose-700">- {totalAllPaidToVendors.toLocaleString()} ر.س</td></tr>
                    <tr><td className="p-3 font-bold text-rose-700">(-) دفعات مقاولي الباطن</td><td className="p-3 text-left font-bold text-rose-700">- {Number(subsPaidTotal).toLocaleString()} ر.س</td></tr>
                    <tr><td className="p-3 font-bold text-rose-700">(-) الرواتب والأجور</td><td className="p-3 text-left font-bold text-rose-700">- {Number(payrollTotal).toLocaleString()} ر.س</td></tr>
                    <tr className="bg-blue-50 font-black text-sm"><td className="p-3 text-blue-950">صافي الرصيد النقدي المتاح</td><td className="p-3 text-left text-blue-950">{(totalSalesGross - totalUnpaidInvoices - totalAllPaidToVendors - Number(subsPaidTotal) - Number(payrollTotal)).toLocaleString()} ر.س</td></tr>
                  </tbody>
                </table>
              )}

              {selectedReportId === 'balance_sheet' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="border rounded-2xl overflow-hidden">
                    <div className="bg-blue-950 text-white p-3 font-black">الأصول (Assets)</div>
                    <div className="p-3 space-y-2 divide-y">
                      <div className="flex justify-between pt-1"><span>النقدية والأرصدة</span><b>{(totalSalesGross - totalUnpaidInvoices - totalAllPaidToVendors - Number(payrollTotal) - Number(subsPaidTotal)).toLocaleString()} ر.س</b></div>
                      <div className="flex justify-between pt-2"><span>ذمم العملاء قيد التحصيل</span><b className="text-amber-700">{totalUnpaidInvoices.toLocaleString()} ر.س</b></div>
                      <div className="flex justify-between pt-2 bg-blue-50 p-2 rounded-lg font-black text-blue-950"><span>إجمالي الأصول</span><span>{(totalSalesGross - totalAllPaidToVendors - Number(payrollTotal) - Number(subsPaidTotal)).toLocaleString()} ر.س</span></div>
                    </div>
                  </div>
                  <div className="border rounded-2xl overflow-hidden">
                    <div className="bg-slate-800 text-white p-3 font-black">الخصوم وحقوق الملكية</div>
                    <div className="p-3 space-y-2 divide-y">
                      <div className="flex justify-between pt-1"><span>ذمم الموردين الدائنة</span><b className="text-rose-700">{totalUnpaidBills.toLocaleString()} ر.س</b></div>
                      <div className="flex justify-between pt-2"><span>مخصص الضريبة (15%)</span><b className="text-amber-700">{Math.max(0, netVatPayable).toLocaleString()} ر.س</b></div>
                      <div className="flex justify-between pt-2 bg-emerald-50 p-2 rounded-lg font-black text-emerald-900"><span>صافي الأرباح وحقوق الملكية</span><span>{netCompanyProfit.toLocaleString()} ر.س</span></div>
                    </div>
                  </div>
                </div>
              )}
              
              {selectedReportId === 'proj_profit' && (
                <table className="w-full text-xs text-right border-collapse">
                  <thead><tr className="bg-slate-100"><th className="p-2.5">المشروع</th><th className="p-2.5">العميل</th><th className="p-2.5 text-center">إيرادات الفواتير</th><th className="p-2.5 text-center">مشتريات المواد</th><th className="p-2.5 text-center">صافي ربح المشروع</th><th className="p-2.5 text-center">هامش الربح %</th></tr></thead>
                  <tbody className="divide-y">
                    {projects.filter((p) => reportProjectFilter === 'الكل' || p.name === reportProjectFilter).map((p) => {
                      const rev = invoices.filter((i) => i.project === p.name).reduce((a, b) => a + calcInvTotals(b).net, 0);
                      const cost = bills.filter((b) => b.project === p.name).reduce((a, b) => a + Number(b.netAmount), 0);
                      const prof = rev - cost;
                      const mrg = rev > 0 ? Math.round((prof / rev) * 100) : 0;
                      return (<tr key={p.id}><td className="p-2.5 font-black text-blue-950">{p.name}</td><td className="p-2.5">{p.client}</td><td className="p-2.5 text-center font-bold">{rev.toLocaleString()} ر.س</td><td className="p-2.5 text-center text-rose-700 font-bold">{cost.toLocaleString()} ر.س</td><td className="p-2.5 text-center font-black text-emerald-700">{prof.toLocaleString()} ر.س</td><td className="p-2.5 text-center font-black">{mrg}%</td></tr>);
                    })}
                  </tbody>
                </table>
              )}

              {selectedReportId === 'proj_milestones' && (
                <table className="w-full text-xs text-right border-collapse">
                  <thead><tr className="bg-slate-100"><th className="p-2.5">المشروع</th><th className="p-2.5">المالك</th><th className="p-2.5 text-center">قيمة العقد</th><th className="p-2.5 text-center">المحصل</th><th className="p-2.5 text-center">المتبقي</th><th className="p-2.5 text-center">الإنجاز %</th></tr></thead>
                  <tbody className="divide-y">
                    {projects.filter((p) => reportProjectFilter === 'الكل' || p.name === reportProjectFilter).map((p) => {
                      const col = (p.milestones || []).filter((m) => m.paid).reduce((a, b) => a + Number(b.amount), 0);
                      return (<tr key={p.id}><td className="p-2.5 font-black text-blue-950">{p.name}</td><td className="p-2.5">{p.client}</td><td className="p-2.5 text-center font-bold">{Number(p.contractValue).toLocaleString()} ر.س</td><td className="p-2.5 text-center font-bold text-emerald-700">{col.toLocaleString()} ر.س</td><td className="p-2.5 text-center font-bold text-amber-700">{(Number(p.contractValue) - col).toLocaleString()} ر.س</td><td className="p-2.5 text-center font-black">{p.progress}%</td></tr>);
                    })}
                  </tbody>
                </table>
              )}

              {selectedReportId === 'ar_aging' && (
                <table className="w-full text-xs text-right border-collapse">
                  <thead><tr className="bg-slate-100"><th className="p-2.5">رقم الفاتورة</th><th className="p-2.5">التاريخ</th><th className="p-2.5">العميل</th><th className="p-2.5">المشروع</th><th className="p-2.5 text-center">الإجمالي</th><th className="p-2.5 text-center">الحالة</th></tr></thead>
                  <tbody className="divide-y">
                    {fInvoices.map((inv) => {
                      const t = calcInvTotals(inv);
                      return (<tr key={inv.id}><td className="p-2.5 font-mono font-bold">{inv.id}</td><td className="p-2.5 font-mono">{inv.date}</td><td className="p-2.5 font-black">{inv.client}</td><td className="p-2.5">{inv.project || '-'}</td><td className="p-2.5 text-center font-black">{t.total.toLocaleString()} ر.س</td><td className="p-2.5 text-center font-bold">{inv.status}</td></tr>);
                    })}
                  </tbody>
                </table>
              )}

              {selectedReportId === 'ap_summary' && (
                <table className="w-full text-xs text-right border-collapse">
                  <thead><tr className="bg-slate-100"><th className="p-2.5">المورد</th><th className="p-2.5">التصنيف</th><th className="p-2.5 text-center">إجمالي الفواتير</th><th className="p-2.5 text-center">المسدد</th><th className="p-2.5 text-center">المتبقي له</th></tr></thead>
                  <tbody className="divide-y">
                    {vendors.map((v) => {
                      const bTot = getVendorTotalBilled(v.name);
                      const pTot = getVendorTotalPaid(v.name);
                      return (<tr key={v.id}><td className="p-2.5 font-black text-blue-950">{v.name}</td><td className="p-2.5">{v.category}</td><td className="p-2.5 text-center font-bold">{bTot.toLocaleString()} ر.س</td><td className="p-2.5 text-center font-bold text-emerald-700">{pTot.toLocaleString()} ر.س</td><td className="p-2.5 text-center font-black text-rose-700">{Math.max(0, bTot - pTot).toLocaleString()} ر.س</td></tr>);
                    })}
                  </tbody>
                </table>
              )}

              {selectedReportId === 'vat_detail' && (
                <table className="w-full text-xs text-right border-collapse">
                  <thead><tr className="bg-slate-100"><th className="p-3">البند الضريبي ({reportProjectFilter})</th><th className="p-3 text-center">المبلغ الأساسي</th><th className="p-3 text-left">الضريبة 15%</th></tr></thead>
                  <tbody className="divide-y">
                    <tr><td className="p-3 font-bold">ضريبة المخرجات (فواتير العملاء)</td><td className="p-3 text-center font-bold">{fSalesNet.toLocaleString()} ر.س</td><td className="p-3 text-left font-black text-blue-950">{fSalesVat.toLocaleString()} ر.س</td></tr>
                    <tr><td className="p-3 font-bold">ضريبة المدخلات (فواتير الموردين)</td><td className="p-3 text-center font-bold">{fBillsNet.toLocaleString()} ر.س</td><td className="p-3 text-left font-black text-emerald-700">- {fBillsVat.toLocaleString()} ر.س</td></tr>
                    <tr className="bg-amber-50 font-black text-sm"><td className="p-3 text-blue-950">صافي الضريبة المستحقة</td><td className="p-3 text-center">-</td><td className="p-3 text-left text-amber-800">{(fSalesVat - fBillsVat).toLocaleString()} ر.س</td></tr>
                  </tbody>
                </table>
              )}
            </div>
          </div>
        );
      })()}
    {accTab === 'coa' && <CoaLedger coa={coa} setCoa={setCoa} projects={projects} journals={journals} setJournals={setJournals} getAccountStats={getAccountStats} coaCostFilter={coaCostFilter} setCoaCostFilter={setCoaCostFilter} importCOACSV={importCOACSV} exportCOAExcel={exportCOAExcel} />}
</div>
  );
}
