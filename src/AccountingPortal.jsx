import EnterpriseModules from './EnterpriseModules';
import { formatZohoDate } from './dateFmt';
﻿import FullBillBuilder from './FullBillBuilder';
import FullContactBuilder from './FullContactBuilder';
﻿import FullInvoiceBuilder from './FullInvoiceBuilder';
import MasterDetailWorkspace from './MasterDetailWorkspace';
import FullErpSubModules from './FullErpSubModules';
import BankingAndDocs from './BankingAndDocs';
import ZohoSidebar from './ZohoSidebar';
import { buildAutoJournals } from './autoJournal';
import ProDashboard from './ProDashboard';
import SectorOperations from './SectorOperations';
import UsersAndRoles from './UsersAndRoles';
import ReportsCenter from './ReportsCenter';
import ReceivablesModule from './ReceivablesModule';
import ZohoImporter from './ZohoImporter';
import OrgSettings from './OrgSettings';
import React, { useState, useEffect } from 'react';
import { Plus, MoreVertical, Search, Printer, Trash2, FileText, Users, Briefcase, BarChart3, BookOpen, Home, X } from 'lucide-react';
import CoaLedger from './CoaLedger';


export default function AccountingPortal({ companyName, projects = [], payrollTotal = 0, subsPaidTotal = 0 }) {
  const [companyVat, setCompanyVat] = useState(() => localStorage.getItem('nas_company_vat') || '310489234500003');
  const [orgProfile, setOrgProfile] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_org_profile_v1')) || { name: companyName || 'NAS Global', industry: 'contracting', costCenterLabel: 'المشروع / الموقع', address: 'الخبر - المنطقة الشرقية', logo: '' }; } catch { return { name: companyName || 'NAS Global', industry: 'contracting', costCenterLabel: 'المشروع / الموقع', address: 'الخبر', logo: '' }; } });
  const [accTab, setAccTab] = useState(() => sessionStorage.getItem('nas_stay_tab') || 'dashboard');
  useEffect(() => { sessionStorage.setItem('nas_stay_tab', accTab); }, [accTab]);
  useEffect(() => { localStorage.setItem('nas_acc_tab', accTab); }, [accTab]);
  useEffect(() => {
    setVendors((prev) => { const m = new Map(); prev.forEach((v) => { const k = (v.name || '').trim(); if (k && !m.has(k)) m.set(k, v); }); return Array.from(m.values()); });
    setCustomers((prev) => { const m = new Map(); prev.forEach((c) => { const k = (c.name || '').trim(); if (k && !m.has(k)) m.set(k, c); }); return Array.from(m.values()); });
  }, []); // deduped_once_v1
  useEffect(() => {
    setBills((prev) => [...prev].sort((a, b) => String(b.date || '').localeCompare(String(a.date || ''))));
    setInvoices((prev) => [...prev].sort((a, b) => String(b.date || '').localeCompare(String(a.date || ''))));
  }, []); // sorted_desc_once
  const [showNewModal, setShowNewModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [prefillPartyName, setPrefillPartyName] = useState('');
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterProject, setFilterProject] = useState('');
  const [filterParty, setFilterParty] = useState('');
  const [invoices, setInvoices] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_acc_invoices_v1')) || []; } catch { return []; } });
  const [bills, setBills] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_acc_bills_v1')) || []; } catch { return []; } });
  const [vendors, setVendors] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_acc_vendors_v1')) || []; } catch { return []; } });
  const [customers, setCustomers] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_acc_customers_v1')) || []; } catch { return []; } });
  const [estimates, setEstimates] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_acc_estimates_v1')) || []; } catch { return []; } });
  const [receipts, setReceipts] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_acc_receipts_v1')) || []; } catch { return []; } });
  const [creditNotes, setCreditNotes] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_acc_credits_v1')) || []; } catch { return []; } });
  const [catalogItems, setCatalogItems] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_acc_items_v1')) || []; } catch { return []; } });
  const [newCust, setNewCust] = useState({ name: '', company: '', phone: '', email: '', vat: '' });
  const [newEst, setNewEst] = useState({ date: new Date().toISOString().slice(0, 10), client: '', project: '', desc: '', amount: 0 });
  const [newCatItem, setNewCatItem] = useState({ name: '', unit: 'متر / طن', rate: 0 });
  const [vendorPayments, setVendorPayments] = useState(() => {
    try {
      const raw = JSON.parse(localStorage.getItem('nas_vendor_payments_v1') || '[]');
      return Array.from(new Map(raw.map((v) => [String(v.date) + '_' + String(v.vendor || v.party) + '_' + Number(v.amount || 0).toFixed(2), v])).values());
    } catch { return []; }
  });
  const [coa, setCoa] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_acc_coa_v1')) || []; } catch { return []; } });
  const [journals, setJournals] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_acc_journals_v1')) || []; } catch { return []; } });
  const [coaCostFilter, setCoaCostFilter] = useState('All');
  const [selectedReportId, setSelectedReportId] = useState('pnl');
  const [newInv, setNewInv] = useState({ date: new Date().toISOString().slice(0, 10), dueDate: new Date().toISOString().slice(0, 10), invNo: '', orderNo: '', terms: 'المستحق عند الاستلام', project: '', client: '', status: 'مدفوعة', discountPct: 0, notes: '', attachmentName: '', attachmentData: '', items: [{ desc: '', qty: 1, price: 0 }] });
  const [newBill, setNewBill] = useState({ date: new Date().toISOString().slice(0, 10), dueDate: new Date().toISOString().slice(0, 10), billNo: '', terms: 'المستحق عند الاستلام', project: '', supplier: '', discountPct: 0, attachmentName: '', attachmentData: '', items: [{ desc: '', qty: 1, price: 0 }] });
  const [newVendor, setNewVendor] = useState({ name: '', vat: '', phone: '' });
  const [newPay, setNewPay] = useState({ date: new Date().toISOString().slice(0, 10), vendor: '', project: '', amount: 0, ref: '' });
  useEffect(() => { localStorage.setItem('nas_acc_tab', accTab); setShowNewModal(false); setShowMoreMenu(false); setSearchQuery(''); }, [accTab]);
  useEffect(() => { localStorage.setItem('nas_company_vat', companyVat); }, [companyVat]);
  useEffect(() => { localStorage.setItem('nas_org_profile_v1', JSON.stringify(orgProfile)); }, [orgProfile]);
  useEffect(() => { localStorage.setItem('nas_acc_invoices_v1', JSON.stringify(invoices)); }, [invoices]);
  useEffect(() => { localStorage.setItem('nas_acc_bills_v1', JSON.stringify(bills)); }, [bills]);
  useEffect(() => { localStorage.setItem('nas_acc_vendors_v1', JSON.stringify(vendors)); }, [vendors]);
  useEffect(() => { localStorage.setItem('nas_acc_customers_v1', JSON.stringify(customers)); }, [customers]);
  useEffect(() => { localStorage.setItem('nas_acc_estimates_v1', JSON.stringify(estimates)); }, [estimates]);
  useEffect(() => { localStorage.setItem('nas_acc_receipts_v1', JSON.stringify(receipts)); }, [receipts]);
  useEffect(() => { localStorage.setItem('nas_acc_credits_v1', JSON.stringify(creditNotes)); }, [creditNotes]);
  useEffect(() => { localStorage.setItem('nas_acc_items_v1', JSON.stringify(catalogItems)); }, [catalogItems]);
  useEffect(() => { localStorage.setItem('nas_vendor_payments_v1', JSON.stringify(vendorPayments)); }, [vendorPayments]);
  useEffect(() => { localStorage.setItem('nas_acc_coa_v1', JSON.stringify(coa)); }, [coa]);
  useEffect(() => { localStorage.setItem('nas_acc_journals_v1', JSON.stringify(journals)); }, [journals]);

  const calcInvTotals = (inv) => { const net = (inv.items || []).reduce((s, it) => s + Number(it.qty) * Number(it.price), 0); const vat = +(net * 0.15).toFixed(2); return { net, vat, total: +(net + vat).toFixed(2) }; };
  const totalSalesNet = invoices.reduce((s, i) => s + calcInvTotals(i).net, 0);
  const totalSalesVat = invoices.reduce((s, i) => s + calcInvTotals(i).vat, 0);
  const totalUnpaidInvoices = invoices.filter((i) => i.status !== 'Paid' && i.status !== 'مدفوعة').reduce((s, i) => s + calcInvTotals(i).total, 0);
  const totalBillsNet = bills.reduce((s, b) => s + Number(b.netAmount), 0);
  const totalBillsVat = bills.reduce((s, b) => s + Number(b.vatAmount), 0);
  const totalAllPaidToVendors = Array.from(new Map(vendorPayments.map((v) => [v.date + "_" + (v.vendor || v.party) + "_" + Number(v.amount).toFixed(2), v])).values()).reduce((s, p) => s + Number(p.amount), 0);
  const vcTotal = (() => { try { return (JSON.parse(localStorage.getItem('nas_full_erp_sub_v1') || '{}').vendor_credits || []).reduce((s, x) => s + Number(x.amount || 0), 0); } catch { return 0; } })();
  const totalUnpaidBills = Math.max(0, +(totalBillsNet + totalBillsVat - totalAllPaidToVendors - vcTotal).toFixed(2));
  const netVatPayable = +(totalSalesVat - totalBillsVat).toFixed(2);
  const netCompanyProfit = +(totalSalesNet - totalBillsNet - Number(payrollTotal) - Number(subsPaidTotal)).toFixed(2);
  const getVendorTotalBilled = (vName) => bills.filter((b) => b.supplier === vName).reduce((a, b) => a + Number(b.netAmount) + Number(b.vatAmount), 0);
  const getVendorTotalPaid = (vName) => vendorPayments.filter((p) => p.vendor === vName).reduce((a, p) => a + Number(p.amount), 0);
  const allJournals = [...buildAutoJournals({ invoices, bills, receipts, vendorPayments, creditNotes, calcInvTotals }), ...journals];
  const getAccountStats = (code) => {
    const base = coa.find((c) => c.code === code) || { balance: 0, type: 'الأصول' };
    let debit = 0, credit = 0;
    const matchCC = (cc) => coaCostFilter === 'All' || coaCostFilter === 'الكل' || (cc || 'الإدارة العامة') === coaCostFilter;
    if (code === '4101') invoices.filter((i) => matchCC(i.project)).forEach((i) => { credit += calcInvTotals(i).net; });
    if (code === '5101') bills.filter((b) => matchCC(b.project)).forEach((b) => { debit += Number(b.netAmount); });
    allJournals.filter((j) => matchCC(j.costCenter)).forEach((j) => { const dc = String(j.debitCode || j.debitAcc || ''); const cc = String(j.creditCode || j.creditAcc || ''); if (dc === String(code)) debit += Number(j.amount || 0); if (cc === String(code)) credit += Number(j.amount || 0); });
    const isDebit = /الأصول|المصروفات|asset|cash|bank|receivable|expense|cost/i.test(String(base.type || ''));
    return { debit: +debit.toFixed(2), credit: +credit.toFixed(2), closing: +((coaCostFilter === 'All' || coaCostFilter === 'الكل' ? Number(base.balance) : 0) + (isDebit ? debit - credit : credit - debit)).toFixed(2) };
  };
  const importCOACSV = (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader();
    r.onload = (ev) => {
      const lines = String(ev.target.result).split('\n').map((l) => l.trim()).filter(Boolean); if (lines.length < 2) return;
      const h = lines[0].split(/[;,\t]/).map((x) => x.replace(/^"|"$/g, '').trim());
      const nI = h.findIndex((x) => x.includes('اسم الحساب') || x.toLowerCase().includes('account name'));
      const cI = h.findIndex((x) => x.includes('رمز') || x.includes('رقم') || x.toLowerCase().includes('code'));
      const tI = h.findIndex((x) => x.includes('نوع') || x.toLowerCase().includes('type'));
      const parsed = lines.slice(1).map((line, i) => { const c = line.split(/[;,\t]/).map((x) => x.replace(/^"|"$/g, '').trim()); const nm = nI !== -1 ? c[nI] : (c[1] || c[0]); return nm ? { code: (cI !== -1 && c[cI]) ? c[cI] : String(1000 + i), name: nm, type: tI !== -1 ? (c[tI] || 'الأصول') : 'الأصول', balance: 0 } : null; }).filter(Boolean);
      if (parsed.length) { setCoa(parsed); alert('Imported ' + parsed.length + ' accounts'); }
    };
    r.readAsText(f, 'UTF-8'); e.target.value = '';
  };
  const exportCOAExcel = () => { const rows = coa.map((c) => `<tr><td>${c.code}</td><td>${c.name}</td><td>${c.type}</td><td>${getAccountStats(c.code).closing}</td></tr>`).join(''); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([`<html dir="rtl"><meta charset="utf-8"/><body><table border="1">${rows}</table></body></html>`], { type: 'application/vnd.ms-excel' })); a.download = 'ERP_Export.xls'; a.click(); };
  const printTaxInvoice = (inv) => {
    const t = calcInvTotals(inv);
    const cust = customers.find((c) => (c.name || '').trim() === (inv.client || '').trim()) || {};
    const enc = (tag, val) => { const b = new TextEncoder().encode(String(val)); return String.fromCharCode(tag, b.length) + String.fromCharCode(...b); };
    const tlv = btoa(enc(1, orgProfile?.name || companyName || 'NAS') + enc(2, companyVat || '300000000000003') + enc(3, new Date(inv.date || Date.now()).toISOString()) + enc(4, t.total.toFixed(2)) + enc(5, t.vat.toFixed(2)));
    const qrImg = 'https://qrserver.com' + encodeURIComponent(tlv);
    const rowsHtml = (inv.items || []).map((it, idx) => {
      const lineNet = Number(it.qty || 1) * Number(it.price || 0);
      const lineVat = +(lineNet * 0.15).toFixed(2);
      const lineTot = +(lineNet + lineVat).toFixed(2);
      return '<tr><td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:center">' + (idx + 1) + '</td><td style="padding:10px;border-bottom:1px solid #e2e8f0;font-weight:bold">' + (it.desc || '-') + '</td><td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:center">' + it.qty + '</td><td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:center">' + Number(it.price || 0).toLocaleString('en-US', { minimumFractionDigits: 2 }) + '</td><td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:center">' + lineVat.toLocaleString('en-US', { minimumFractionDigits: 2 }) + '</td><td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:center;font-weight:bold">' + lineTot.toLocaleString('en-US', { minimumFractionDigits: 2 }) + '</td></tr>';
    }).join('');
    const w = window.open('', '_blank');
    w.document.write(`<html dir="rtl"><head><title>فاتورة ضريبية - ${inv.id}</title><style>@page{size:A4;margin:12mm}body{font-family:Tahoma,Arial,sans-serif;color:#0f172a;margin:0;padding:0}</style></head><body>
      <div style="max-width:800px;margin:auto;border:1px solid #cbd5e1;border-radius:12px;padding:24px">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #1e3a8a;padding-bottom:16px;margin-bottom:20px">
          <div>
            <div style="font-size:22px;font-weight:900;color:#1e3a8a">${orgProfile?.name || companyName}</div>
            <div style="font-size:12px;color:#475569;margin-top:4px">${orgProfile?.address || 'المملكة العربية السعودية'}</div>
            <div style="font-size:12px;font-weight:bold;color:#0f172a;margin-top:4px">الرقم الضريبي للمنشأة: <span style="font-family:monospace">${companyVat}</span></div>
          </div>
          <div style="text-align:center">
            <div style="background:#1e3a8a;color:#fff;padding:6px 18px;border-radius:8px;font-weight:900;font-size:15px">فاتورة ضريبية / TAX INVOICE</div>
            <div style="font-family:monospace;font-size:14px;font-weight:bold;margin-top:8px;color:#1e3a8a">#${inv.id}</div>
          </div>
          <div><img src="${qrImg}" width="115" height="115" style="border:1px solid #e2e8f0;padding:4px;border-radius:8px" /></div>
        </div>
        <div style="display:flex;justify-content:space-between;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px;margin-bottom:20px;font-size:12px">
          <div style="line-height:1.9">
            <div><span style="color:#64748b">العميل / السادة:</span> <b style="font-size:14px">${inv.client}</b></div>
            <div><span style="color:#64748b">الرقم الضريبي للعميل:</span> <b style="font-family:monospace">${cust.vat || 'غير مسجل'}</b></div>
            <div><span style="color:#64748b">رقم التواصل:</span> <b style="font-family:monospace">${cust.phone || '-'}</b></div>
          </div>
          <div style="line-height:1.9;text-align:left">
            <div><span style="color:#64748b">تاريخ الإصدار:</span> <b style="font-family:monospace">${formatZohoDate(inv.date)}</b></div>
            <div><span style="color:#64748b">المشروع / الموقع:</span> <b>${inv.project || 'عام'}</b></div>
            <div><span style="color:#64748b">حالة السداد:</span> <b style="color:${inv.status === 'مدفوعة' ? '#059669' : '#d97706'}">${inv.status}</b></div>
          </div>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:20px">
          <thead><tr style="background:#1e3a8a;color:#fff"><th style="padding:10px;text-align:center">#</th><th style="padding:10px;text-align:right">البيان / الوصف</th><th style="padding:10px;text-align:center">الكمية</th><th style="padding:10px;text-align:center">سعر الوحدة</th><th style="padding:10px;text-align:center">الضريبة 15%</th><th style="padding:10px;text-align:center">الإجمالي (SAR)</th></tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>
        <div style="display:flex;justify-content:space-between;align-items:flex-end">
          <div style="font-size:11px;color:#64748b;max-width:360px;line-height:1.7">
            <b>ملاحظات وشروط:</b><br/>تم إصدار هذه الفاتورة إلكترونيا وفق متطلبات هيئة الزكاة والضريبة والجمارك (ZATCA).
          </div>
          <div style="width:270px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:12px;font-size:13px">
            <div style="display:flex;justify-content:space-between;padding:4px 0"><span>المجموع غير شامل الضريبة:</span><b>${t.net.toLocaleString('en-US', { minimumFractionDigits: 2 })} SAR</b></div>
            <div style="display:flex;justify-content:space-between;padding:4px 0"><span>ضريبة القيمة المضافة (15%):</span><b>${t.vat.toLocaleString('en-US', { minimumFractionDigits: 2 })} SAR</b></div>
            <div style="display:flex;justify-content:space-between;padding:8px 0 2px;margin-top:6px;border-top:2px solid #1e3a8a;font-size:15px;font-weight:900;color:#1e3a8a"><span>الإجمالي المستحق:</span><span>${t.total.toLocaleString('en-US', { minimumFractionDigits: 2 })} SAR</span></div>
          </div>
        </div>
      </div>
      <script>window.onload=function(){setTimeout(function(){window.print();},400);}</script>
    </body></html>`);
    w.document.close();
  };
  const NAV = [
    { id: 'sector_ops', label: 'وحدة التشغيل التخصصية', icon: Briefcase },
    { id: 'home', label: 'لوحة المعلومات (Dashboard)', icon: Home },
    { id: 'items', label: `العناصر والأصناف (${catalogItems.length})`, icon: Briefcase },
    { id: 'customers', label: `المبيعات: العملاء (${customers.length})`, icon: Users },
    { id: 'estimates', label: `المبيعات: التقديرات (${estimates.length})`, icon: FileText },
    { id: 'receipts', label: `المبيعات: القبض والمرتجعات (${receipts.length})`, icon: FileText },
    { id: 'invoices', label: `المبيعات (${invoices.length})`, icon: FileText },
    { id: 'bills', label: `المشتريات (${bills.length})`, icon: Briefcase },
    { id: 'vendors', label: `الموردون (${vendors.length})`, icon: Users },
    { id: 'coa', label: `مخطط الحسابات (${coa.length})`, icon: BookOpen },
    { id: 'reports', label: 'التقارير', icon: BarChart3 },
    { id: 'users', label: 'المستخدمون والباقات', icon: Users },
    { id: 'settings', label: 'إعدادات المنشأة', icon: Home }
  ];
  
  const adjustInventoryStock = (lineItems, direction) => {
    if (!Array.isArray(lineItems) || !lineItems.length) return;
    setCatalogItems((prev) => prev.map((cat) => {
      const matched = lineItems.filter((li) => (li.desc || '').trim() === (cat.name || '').trim() || (li.desc || '').trim() === (cat.sku || '').trim());
      if (!matched.length) return cat;
      const totalQty = matched.reduce((acc, m) => acc + (Number(m.qty) || 0), 0);
      const nextQty = Math.max(0, (Number(cat.openingQty) || 0) + (direction * totalQty));
      return { ...cat, openingQty: +nextQty.toFixed(2) };
    }));
  };

  useEffect(() => {
    if (!receipts.length || !invoices.length) return;
    const paidByClient = {};
    receipts.forEach((r) => {
      const k = (r.client || '').trim();
      if (k) paidByClient[k] = (paidByClient[k] || 0) + (Number(r.amount) || 0);
    });
    let changed = false;
    const updated = invoices.map((inv) => {
      const k = (inv.client || '').trim();
      const avail = paidByClient[k] || 0;
      const tot = calcInvTotals(inv).total;
      if (inv.status !== 'مدفوعة' && avail >= tot && tot > 0) {
        paidByClient[k] = +(avail - tot).toFixed(2);
        changed = true;
        return { ...inv, status: 'مدفوعة' };
      }
      return inv;
    });
    if (changed) setInvoices(updated);
  }, [receipts]);

  
  const getCleanProjectNames = () => {
    let imp = [];
    try { imp = JSON.parse(localStorage.getItem('nas_imported_projects_v1') || '[]'); } catch {}
    const fromImp = imp.map((x) => {
      const n = String(x.name || '').trim();
      const c = String(x.client || '').trim();
      if (/^\d{8,}$/.test(n)) return (c && c !== '-' && !/^\d{8,}$/.test(c)) ? c : '';
      return n;
    });
    const all = [...fromImp, ...projects.map((p) => p.name), ...invoices.map((i) => i.project), ...bills.map((b) => b.project)];
    return Array.from(new Set(all.map((v) => String(v || '').trim()).filter((v) => v && v !== 'عام' && v !== 'مستورد' && !/^\d{8,}$/.test(v))));
  };

  
  
  const handleDirectCsvUpload = (e) => {
    if (accTab === 'vendor_credits') {
      const f = e.target.files?.[0]; if (!f) return;
      const r = new FileReader();
      r.onload = (ev) => {
        const lines = String(ev.target?.result || '').split(/\r?\n/).filter((l) => l.trim());
        if (lines.length < 2) return;
        const parseL = (ln) => { const res = []; let cur = '', inQ = false; for (let ch of ln) { if (ch === '"') inQ = !inQ; else if (ch === ',' && !inQ) { res.push(cur.trim()); cur = ''; } else cur += ch; } res.push(cur.trim()); return res; };
        const hdr = parseL(lines[0]).map((h) => h.replace(/^\uFEFF/, '').trim().toLowerCase());
        const iVnd = hdr.findIndex((h) => h.includes('vendor') || h.includes('مورد') || h.includes('بائع'));
        const iDate = hdr.findIndex((h) => h.includes('date') || h.includes('تاريخ'));
        const iAmt = hdr.findIndex((h) => h.includes('total') || h.includes('amount') || h.includes('مبلغ'));
        const iNum = hdr.findIndex((h) => h.includes('credit') || h.includes('number') || h.includes('مرجع'));
        const parsedVc = [];
        for (let i = 1; i < lines.length; i++) {
          const c = parseL(lines[i]); if (c.length < 3) continue;
          const amt = Number(String(c[iAmt] || '0').replace(/[^0-9.-]/g, '')) || 0;
          if (amt <= 0) continue;
          parsedVc.push({ id: c[iNum] || ('VC-' + (1000 + i)), date: String(c[iDate] || '2026-01-01').slice(0, 10), party: (c[iVnd] || 'مورد').trim(), desc: 'ائتمان / مرتجع مورد - Zoho', amount: amt });
        }
        const store = JSON.parse(localStorage.getItem('nas_full_erp_sub_v1') || '{}');
        const merged = Array.from(new Map([...parsedVc, ...(store.vendor_credits || [])].map((x) => [x.date + '_' + x.party + '_' + Number(x.amount).toFixed(2), x])).values());
        store.vendor_credits = merged;
        localStorage.setItem('nas_full_erp_sub_v1', JSON.stringify(store));
        alert('✓ تم استيراد ' + parsedVc.length + ' إشعار ائتمان مورد وترحيلها بنجاح!');
        window.location.reload();
      };
      r.readAsText(f, 'UTF-8'); e.target.value = '';
      return;
    }
    if (accTab === 'vendor_payments') {
      const f = e.target.files?.[0]; if (!f) return;
      const r = new FileReader();
      r.onload = (ev) => {
        const lines = String(ev.target?.result || '').split(/\r?\n/).filter((l) => l.trim());
        if (lines.length < 2) return;
        const parseL = (ln) => { const res = []; let cur = '', inQ = false; for (let ch of ln) { if (ch === '"') inQ = !inQ; else if (ch === ',' && !inQ) { res.push(cur.trim()); cur = ''; } else cur += ch; } res.push(cur.trim()); return res; };
        const hdr = parseL(lines[0]).map((h) => h.replace(/^\uFEFF/, '').trim().toLowerCase());
        const iVnd = hdr.findIndex((h) => h.includes('vendor') || h.includes('مورد') || h.includes('بائع'));
        const iDate = hdr.findIndex((h) => h.includes('date') || h.includes('تاريخ'));
        const iAmt = hdr.findIndex((h) => h.includes('amount') || h.includes('مبلغ'));
        const iNum = hdr.findIndex((h) => h.includes('payment') || h.includes('number') || h.includes('مرجع'));
        const parsedVp = [];
        for (let i = 1; i < lines.length; i++) {
          const c = parseL(lines[i]); if (c.length < 3) continue;
          const amt = Number(String(c[iAmt] || '0').replace(/[^0-9.-]/g, '')) || 0;
          if (amt <= 0) continue;
          parsedVp.push({ id: c[iNum] || ('VP-' + (1000 + i)), date: String(c[iDate] || '2026-01-01').slice(0, 10), vendor: (c[iVnd] || 'مورد').trim(), party: (c[iVnd] || 'مورد').trim(), ref: c[iNum] || '', desc: 'سداد دفعة مورد - Zoho', amount: amt });
        }
        setVendorPayments((p) => [...parsedVp, ...p]);
        const store = JSON.parse(localStorage.getItem('nas_full_erp_sub_v1') || '{}');
        store.vendor_payments = [...parsedVp, ...(store.vendor_payments || [])];
        localStorage.setItem('nas_full_erp_sub_v1', JSON.stringify(store));
        alert('✓ تم استيراد ' + parsedVp.length + ' دفعة مورد بنجاح!');
        window.location.reload();
      };
      r.readAsText(f, 'UTF-8'); e.target.value = '';
      return;
    }
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = (ev) => {
      const text = String(ev.target.result || '').split(String.fromCharCode(13)).join('');
      const lines = text.split(String.fromCharCode(10)).filter((l) => l.trim());
      if (lines.length < 2) return alert('الملف فارغ');
      const parseRow = (line) => {
        const res = []; let cur = '', q = false;
        for (let ch of line) {
          if (ch === '"') q = !q;
          else if (ch === ',' && !q) { res.push(cur.trim()); cur = ''; }
          else cur += ch;
        }
        res.push(cur.trim());
        return res;
      };
      const hdr = parseRow(lines[0]).map((h) => h.replace(String.fromCharCode(65279), '').trim());
      const rows = lines.slice(1).map(parseRow);
      const exactPick = (cols, names) => {
        for (const n of names) {
          const idx = hdr.findIndex((h) => h.toLowerCase() === n.toLowerCase());
          if (idx !== -1 && cols[idx] !== undefined && cols[idx] !== '') return cols[idx];
        }
        for (const n of names) {
          const idx = hdr.findIndex((h) => h.toLowerCase().includes(n.toLowerCase()) && !h.toLowerCase().includes('id'));
          if (idx !== -1 && cols[idx] !== undefined && cols[idx] !== '') return cols[idx];
        }
        return '';
      };
      const numVal = (v) => parseFloat(String(v || '0').replace(/,/g, '')) || 0;

      if (accTab === 'customers') {
        const list = rows.map((c, i) => ({ id: Date.now() + i, name: exactPick(c, ['Display Name', 'Customer Name', 'اسم العميل', 'العميل']) || c[0], company: exactPick(c, ['Company Name', 'الشركة']) || c[0], vat: exactPick(c, ['Tax Registration Number', 'VAT', 'الرقم الضريبي']), phone: exactPick(c, ['Phone', 'Mobile', 'الهاتف', 'الجوال']) })).filter((x) => x.name);
        setCustomers((p) => [...list, ...p]);
        alert('✓ تم استيراد ' + list.length + ' عميل بنجاح!');
      } else if (accTab === 'vendors') {
        const list = rows.map((c, i) => ({ id: Date.now() + i, name: exactPick(c, ['Display Name', 'Vendor Name', 'اسم المورد', 'المورد']) || c[0], company: exactPick(c, ['Company Name', 'الشركة']) || c[0], vat: exactPick(c, ['Tax Registration Number', 'VAT', 'الرقم الضريبي']), phone: exactPick(c, ['Phone', 'Mobile', 'الهاتف']) })).filter((x) => x.name);
        setVendors((p) => [...list, ...p]);
        alert('✓ تم استيراد ' + list.length + ' مورد بنجاح!');
      } else if (accTab === 'items') {
        const list = rows.map((c, i) => ({ id: Date.now() + i, sku: exactPick(c, ['SKU', 'Item Code', 'الرمز']) || 'SKU-' + (100 + i), name: exactPick(c, ['Item Name', 'Name', 'اسم الصنف']) || c[0], warehouse: 'المستودع الرئيسي', costPrice: numVal(exactPick(c, ['Purchase Rate', 'Cost Price', 'التكلفة'])), rate: numVal(exactPick(c, ['Rate', 'Selling Price', 'السعر'])), openingQty: numVal(exactPick(c, ['Stock On Hand', 'Quantity', 'الكمية'])), reorderLevel: 5 })).filter((x) => x.name);
        setCatalogItems((p) => [...list, ...p]);
        alert('✓ تم استيراد ' + list.length + ' صنف بنجاح!');
      } else if (accTab === 'invoices') {
        const map = new Map();
        rows.forEach((c, i) => {
          const invNo = exactPick(c, ['Invoice Number', 'رقم الفاتورة']) || 'INV-' + (1000 + i);
          const date = (exactPick(c, ['Invoice Date', 'التاريخ']) || new Date().toISOString().slice(0, 10)).slice(0, 10);
          const client = exactPick(c, ['Customer Name', 'اسم العميل']) || 'عميل';
          const project = exactPick(c, ['Project Name', 'Project ID', 'المشروع']) || 'عام';
          const statusRaw = exactPick(c, ['Invoice Status', 'الحالة']);
          const status = /closed|paid|مدفوع/i.test(statusRaw) ? 'مدفوعة' : 'غير مدفوعة';
          const itemDesc = exactPick(c, ['Item Name', 'Item Desc', 'Subject', 'البيان']) || 'دفعة أعمال';
          const qty = numVal(exactPick(c, ['Quantity', 'الكمية'])) || 1;
          const itemTotal = numVal(exactPick(c, ['Item Total', 'SubTotal'])) || (numVal(exactPick(c, ['Total'])) / 1.15);
          const unitPrice = +(itemTotal / qty).toFixed(2);
          if (map.has(invNo)) {
            map.get(invNo).items.push({ desc: itemDesc, qty, price: unitPrice });
          } else {
            map.set(invNo, { id: invNo, date, project, client, status, accountName: exactPick(c, ['Account', 'الحساب']), items: [{ desc: itemDesc, qty, price: unitPrice }] });
          }
        });
        const list = Array.from(map.values());
        setInvoices((p) => [...list, ...p]);
        const jEntries = [];
        list.forEach((inv) => {
          const net = +inv.items.reduce((s, it) => s + it.qty * it.price, 0).toFixed(2);
          const vat = +(net * 0.15).toFixed(2);
          if (net > 0) {
            jEntries.push({ id: Date.now() + Math.random(), date: inv.date, costCenter: inv.project, debitCode: '1005', creditCode: '4000', amount: net, desc: 'فاتورة مبيعات #' + inv.id + ' - ' + inv.client });
            jEntries.push({ id: Date.now() + Math.random(), date: inv.date, costCenter: inv.project, debitCode: '1005', creditCode: '1009', amount: vat, desc: 'ضريبة مخرجات 15% #' + inv.id });
          }
        });
        setJournals((p) => [...jEntries, ...p]);
        alert('✓ تم استيراد ' + list.length + ' فاتورة مبيعات وترحيل ' + jEntries.length + ' قيد لميزان المراجعة فورا!');
      } else if (accTab === 'vendor_payments') {
      const iVnd = hdr.findIndex((h) => h.includes('vendor') || h.includes('مورد') || h.includes('بائع'));
      const iDate = hdr.findIndex((h) => h.includes('date') || h.includes('تاريخ'));
      const iAmt = hdr.findIndex((h) => h.includes('amount') || h.includes('مبلغ'));
      const iNum = hdr.findIndex((h) => h.includes('payment') || h.includes('number') || h.includes('مرجع'));
      const parsedVp = [];
      for (let i = 1; i < lines.length; i++) {
        const c = parseLine(lines[i]); if (c.length < 3) continue;
        const amt = Number(String(c[iAmt] || '0').replace(/[^0-9.-]/g, '')) || 0;
        if (amt <= 0) continue;
        parsedVp.push({ id: c[iNum] || ('VP-' + (1000 + i)), date: String(c[iDate] || '2026-01-01').slice(0, 10), party: (c[iVnd] || 'مورد').trim(), desc: 'سداد دفعة مورد - Zoho', amount: amt });
      }
      setVendorPayments((p) => [...parsedVp, ...p]);
      const store = JSON.parse(localStorage.getItem('nas_full_erp_sub_v1') || '{}');
      store.vendor_payments = [...parsedVp, ...(store.vendor_payments || [])];
      localStorage.setItem('nas_full_erp_sub_v1', JSON.stringify(store));
      alert('✓ تم استيراد ' + parsedVp.length + ' دفعة مورد وتحديث أرصدة الموردين بنجاح!');
      return;
    }
    if (accTab === 'bills') {
        const autoCoa = [...coa];
        const ensureAccount = (accName) => {
          const clean = String(accName || '').trim();
          if (!clean) return '5000';
          const hit = autoCoa.find((a) => String(a.name || '').trim().toLowerCase() === clean.toLowerCase());
          if (hit) return String(hit.code);
          const nextCode = String(Math.max(5100, ...autoCoa.map((c) => Number(c.code) || 0)) + 1);
          autoCoa.push({ code: nextCode, name: clean, type: 'Cost of Goods Sold', balance: 0 });
          return nextCode;
        };

        const list = [];
        rows.forEach((c, i) => {
          if (c.length < 5) return;
          const date = (exactPick(c, ['Bill Date', 'Date', 'التاريخ']) || '2025-01-01').slice(0, 10);
          const supplier = exactPick(c, ['Vendor Name', 'اسم المورد']) || 'مورد';
          const project = exactPick(c, ['Project Name', 'المشروع']) || 'عام';
          const accName = exactPick(c, ['Account', 'الحساب']) || 'تكلفة المشتريات والمشاريع';
          const descText = exactPick(c, ['Description', 'Item Name', 'Vendor Notes']) || accName;
          const itemNet = numVal(exactPick(c, ['Item Total', 'SubTotal']));
          const itemTax = numVal(exactPick(c, ['Tax Amount']));
          const tot = numVal(exactPick(c, ['Total']));
          const net = itemNet > 0 ? itemNet : (tot > 0 ? +(tot / 1.15).toFixed(2) : 0);
          const vat = itemTax > 0 ? itemTax : 0;
          if (net > 0) {
            list.push({ id: 'B-' + (i + 1), date, project, supplier, accountName: accName, accountCode: ensureAccount(accName), desc: descText, netAmount: net, vatAmount: vat });
          }
        });

        setCoa(autoCoa);
        setBills(list.map((b) => ({ id: b.id, date: b.date, project: b.project, supplier: b.supplier, accountCode: b.accountCode, accountName: b.accountName, desc: String(b.desc || "").slice(0, 35), netAmount: b.netAmount, vatAmount: b.vatAmount })));
        const groupedMap = {};
        list.forEach((bl) => {
          const k = bl.date.slice(0, 7) + '|' + bl.accountCode + '|' + bl.project;
          if (!groupedMap[k]) groupedMap[k] = { id: Date.now() + Math.random(), date: bl.date, costCenter: bl.project, debitCode: bl.accountCode, creditCode: '1008', amount: 0, desc: 'مشتريات ' + bl.accountName };
          groupedMap[k].amount = +(groupedMap[k].amount + bl.netAmount).toFixed(2);
          if (bl.vatAmount > 0) {
            const vk = bl.date.slice(0, 7) + '|1007|' + bl.project;
            if (!groupedMap[vk]) groupedMap[vk] = { id: Date.now() + Math.random(), date: bl.date, costCenter: bl.project, debitCode: '1007', creditCode: '1008', amount: 0, desc: 'ضريبة مدخلات 15%' };
            groupedMap[vk].amount = +(groupedMap[vk].amount + bl.vatAmount).toFixed(2);
          }
        });
        const nonBillJournals = journals.filter((j) => !String(j.desc || '').includes('مشتريات') && !String(j.desc || '').includes('فاتورة شراء') && !String(j.desc || '').includes('ضريبة مدخلات'));
        setJournals([...Object.values(groupedMap), ...nonBillJournals]);
        alert('✓ تم استيراد ' + list.length + ' بند وتوزيعها على ' + autoCoa.length + ' حساب تفصيلي بنجاح!');
      }
      e.target.value = '';
    };
    r.readAsText(f, 'UTF-8');
  };

  const exportCurrentTabCSV = () => {
    let rows = [];
    if (accTab === 'customers') rows = [['اسم العميل', 'الشركة', 'الرقم الضريبي', 'الهاتف', 'البريد'], ...customers.map((c) => [c.name, c.company || '', c.vat || '', c.phone || '', c.email || ''])];
    else if (accTab === 'vendors') rows = [['اسم المورد', 'الشركة', 'الرقم الضريبي', 'الهاتف', 'البريد'], ...vendors.map((v) => [v.name, v.company || '', v.vat || '', v.phone || '', v.email || ''])];
    else if (accTab === 'items') rows = [['رمز الصنف SKU', 'اسم الصنف', 'سعر البيع', 'سعر التكلفة', 'الكمية'], ...catalogItems.map((i) => [i.sku, i.name, i.rate, i.costPrice, i.openingQty])];
    else if (accTab === 'invoices') rows = [['رقم الفاتورة', 'التاريخ', 'العميل', 'المشروع', 'الحالة', 'الإجمالي'], ...invoices.map((i) => [i.id, i.date, i.client, i.project, i.status, calcInvTotals(i).total])];
    else if (accTab === 'bills') rows = [['رقم الفاتورة', 'التاريخ', 'المورد', 'المشروع', 'البيان', 'الإجمالي'], ...bills.map((b) => [b.id, b.date, b.supplier, b.project, b.desc, Number(b.netAmount) + Number(b.vatAmount)])];
    else if (accTab === 'receipts') rows = [['رقم السند', 'التاريخ', 'العميل', 'الحساب البنكي', 'المبلغ'], ...receipts.map((r) => [r.id, r.date, r.client, r.method, r.amount])];
    else if (accTab === 'vendor_payments') rows = [['رقم السند', 'التاريخ', 'المورد', 'الحساب البنكي', 'المبلغ'], ...vendorPayments.map((p) => [p.id, p.date, p.vendor, p.method, p.amount])];
    else return exportCOAExcel();
    const csv = '\uFEFF' + rows.map((r) => r.map((v) => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = accTab + '_export_' + new Date().toISOString().slice(0, 10) + '.csv';
    a.click();
  };

  
  const syncImportedInvoicesToJournals = () => {
    const revAcc = coa.find((a) => /المبيعات|income|revenue|إيراد/i.test(String(a.name + ' ' + a.type)))?.code || '1017';
    const arAcc = coa.find((a) => /receivable|المدينة|عملاء/i.test(String(a.name + ' ' + a.type)))?.code || '1005';
    const vatOutAcc = coa.find((a) => /المستحقة|مخرجات|other current liability/i.test(String(a.name + ' ' + a.type)))?.code || '1009';
    const nonSalesJournals = journals.filter((j) => !String(j.desc || '').includes('فاتورة مبيعات') && !String(j.desc || '').includes('ضريبة مخرجات'));
    const salesEntries = [];
    invoices.forEach((inv) => {
      const t = calcInvTotals(inv);
      if (t.total > 0) {
        salesEntries.push({ id: Date.now() + Math.random(), date: inv.date, costCenter: (projects.find((p) => String(p.id) === String(inv.project) || String(p.name) === String(inv.project))?.name) || inv.project || inv.client || 'عام', debitCode: arAcc, creditCode: revAcc, amount: t.net, desc: 'فاتورة مبيعات #' + inv.id + ' - ' + inv.client });
        if (t.vat > 0) salesEntries.push({ id: Date.now() + Math.random(), date: inv.date, costCenter: inv.project || 'عام', debitCode: arAcc, creditCode: vatOutAcc, amount: t.vat, desc: 'ضريبة مخرجات 15% #' + inv.id });
      }
    });
    setJournals([...salesEntries, ...nonSalesJournals]);
    alert('✓ تم ترحيل ' + salesEntries.length + ' قيد إيرادات مبيعات مع الحفاظ على كافة تفاصيل المشتريات!');
  };

  const curNav = NAV.find((n) => n.id === accTab) || NAV[0];
  return (
    <div className="bg-slate-50 rounded-3xl border border-slate-200 shadow-sm flex flex-col lg:flex-row  min-h-[650px]">
      <ZohoSidebar orgProfile={orgProfile} companyVat={companyVat} accTab={accTab} setAccTab={(id) => { setAccTab(id); localStorage.setItem('nas_active_acc_tab', id); localStorage.setItem('nas_acc_tab', id); setShowNewModal(false); }} onQuickNew={(id) => { setAccTab(id); localStorage.setItem('nas_acc_tab', id); setShowNewModal(true); }} counts={{ items: catalogItems.length, customers: customers.length, estimates: estimates.length, invoices: invoices.length, receipts: receipts.length, vendors: vendors.length, bills: bills.length, coa: coa.length }} />
      <div className="flex-1 flex flex-col bg-white min-w-0 ">
        <header className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-3"><h2 className="text-base font-black text-slate-900">{curNav.label}</h2> <div className="flex flex-wrap items-center gap-2">
            {['invoices', 'customers', 'estimates', 'receipts'].includes(accTab) && (
              <select value={filterParty} onChange={(e) => setFilterParty(e.target.value)} className="px-2.5 py-1.5 bg-slate-100 rounded-lg text-xs font-bold outline-none max-w-[170px]">
                <option value="">كل العملاء ({customers.length})</option>
                {customers.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
            )}
            {['bills', 'vendors'].includes(accTab) && (
              <select value={filterParty} onChange={(e) => setFilterParty(e.target.value)} className="px-2.5 py-1.5 bg-slate-100 rounded-lg text-xs font-bold outline-none max-w-[170px]">
                <option value="">كل الموردين ({vendors.length})</option>
                {vendors.map((v) => <option key={v.id} value={v.name}>{v.name}</option>)}
              </select>
            )}
            {['invoices', 'bills'].includes(accTab) && (
              <select value={filterProject} onChange={(e) => setFilterProject(e.target.value)} className="px-2.5 py-1.5 bg-slate-100 rounded-lg text-xs font-bold outline-none max-w-[170px]">
                <option value="">كل المشاريع</option>
                {Array.from(new Set([...invoices.map((i) => i.project), ...bills.map((b) => b.project)].filter((x) => x && x !== 'عام' && x !== 'مستورد' && !/^d{8,}$/.test(String(x))))).map((pr, i) => <option key={i} value={pr}>{pr}</option>)}
              </select>
            )}
            <input type="text" placeholder="بحث سريع..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs font-bold outline-none w-40" />
          </div></div>
          <div className="flex items-center gap-2 relative">
            {['customers', 'vendors', 'items', 'invoices', 'bills', 'receipts', 'vendor_payments', 'vendor_credits'].includes(accTab) && (<><button type="button" onClick={exportCurrentTabCSV} className="px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 font-black text-xs text-slate-700">📤 تصدير</button><label className="px-3 py-2 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 font-black text-xs text-emerald-800 cursor-pointer">📥 استيراد CSV<input type="file" accept=".csv" onChange={handleDirectCsvUpload} className="hidden" /></label></>)} {['invoices', 'bills', 'vendors', 'customers', 'estimates', 'items'].includes(accTab) && <button type="button" onClick={() => { setEditingRecord(null); setShowNewModal(true); }} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-xs font-black">+ جديد</button>}
            <button type="button" onClick={() => setShowMoreMenu(!showMoreMenu)} className="p-2 rounded-lg border border-slate-200"><MoreVertical className="w-4 h-4" /></button>
            {showMoreMenu && <div className="absolute left-0 top-10 w-48 bg-white border rounded-2xl shadow-xl py-1.5 z-30 text-xs"><button type="button" onClick={() => { setAccTab('coa'); setShowMoreMenu(false); }} className="w-full text-right px-4 py-2 hover:bg-blue-50 font-bold">استيراد بيانات (CSV)</button><button type="button" onClick={() => { exportCurrentTabCSV(); setShowMoreMenu(false); }} className="w-full text-right px-4 py-2 hover:bg-blue-50 font-bold">تصدير إلى Excel</button></div>}
          </div>
        </header>
        <div className="p-5 flex-1 overflow-x-auto space-y-5">
          {accTab === 'home' && (<div className="space-y-5"><ProDashboard coa={coa} getAccountStats={getAccountStats} orgProfile={orgProfile} invoices={invoices} bills={bills} receipts={receipts} vendorPayments={vendorPayments} creditNotes={creditNotes} calcInvTotals={calcInvTotals} onNavigate={(t) => setAccTab(t)} onNewAction={(t) => { setAccTab(t); setShowNewModal(true); }} /><ZohoImporter importCOACSV={importCOACSV} setCustomers={setCustomers} setVendors={setVendors} setCatalogItems={setCatalogItems} setInvoices={setInvoices} setBills={setBills} /></div>)}
          
          
          {(accTab === 'receipts' || accTab === 'credit_notes') && <ReceivablesModule orgName={orgProfile?.name || companyName} companyVat={companyVat} costCenterLabel={orgProfile?.costCenterLabel || 'المشروع'} invoices={invoices} customers={customers} projects={projects} receipts={receipts} setReceipts={setReceipts} creditNotes={creditNotes} setCreditNotes={setCreditNotes} />}
          {accTab === 'estimates' && (
            <table className="w-full text-xs text-right border-collapse">
              <thead><tr className="bg-slate-50 border-y text-slate-600"><th className="p-3">التاريخ</th><th className="p-3">رقم التقدير</th><th className="p-3">العميل</th><th className="p-3">البيان</th><th className="p-3 text-center">المبلغ</th><th className="p-3 text-center">تحويل لفاتورة</th></tr></thead>
              <tbody className="divide-y">{estimates.map((e) => (<tr key={e.id}><td className="p-3 font-mono">{e.date}</td><td className="p-3 font-mono font-bold text-blue-700">{e.id}</td><td className="p-3 font-bold">{e.client}</td><td className="p-3">{e.desc}</td><td className="p-3 text-center font-black">{Number(e.amount).toLocaleString()} SAR</td><td className="p-3 text-center"><button onClick={() => { setInvoices((p) => [{ id: `INV-${String(p.length + 1).padStart(6, '0')}`, date: new Date().toISOString().slice(0, 10), project: e.project, client: e.client, status: 'غير مدفوعة', items: [{ desc: e.desc, qty: 1, price: Number(e.amount) }] }, ...p]); setAccTab('invoices'); }} className="bg-emerald-600 text-white px-2.5 py-1 rounded text-[11px] font-black">تحويل لفاتورة</button></td></tr>))}</tbody>
            </table>
          )}
          {accTab === 'sector_ops' && <SectorOperations industry={orgProfile?.industry || 'trading'} orgName={orgProfile?.name || companyName} companyVat={companyVat} catalogItems={catalogItems} setCatalogItems={setCatalogItems} invoices={invoices} bills={bills} setInvoices={setInvoices} setBills={setBills} />}
          {showNewModal && accTab === 'invoices' ? (<FullInvoiceBuilder prefillClient={prefillPartyName} initialData={editingRecord} onClose={() => { setShowNewModal(false); setEditingRecord(null); }} onSave={(invObj) => { if (editingRecord) { setInvoices((p) => p.map((x) => x.id === editingRecord.id ? invObj : x)); setEditingRecord(null); } else { setInvoices((p) => [invObj, ...p]); adjustInventoryStock(invObj.items, -1); } setShowNewModal(false); }} customers={customers} catalogItems={catalogItems} nextNo={`INV-${String(invoices.length + 1).padStart(6, '0')}`} />) : showNewModal && accTab === 'bills' ? (<FullBillBuilder customers={customers} coa={coa} prefillSupplier={prefillPartyName} initialData={editingRecord} onClose={() => { setShowNewModal(false); setEditingRecord(null); }} onSave={(bObj) => { if (editingRecord) { setBills((p) => p.map((x) => x.id === editingRecord.id ? bObj : x)); setEditingRecord(null); } else { setBills((p) => [bObj, ...p]); adjustInventoryStock(bObj.rawItems || [], 1); } setShowNewModal(false); }} vendors={vendors} projects={projects} invoices={invoices} bills={bills} nextNo={'BILL-' + (1000 + bills.length + 1)} />) : showNewModal && (accTab === 'vendors' || accTab === 'customers') ? (<FullContactBuilder type={accTab === 'vendors' ? 'vendor' : 'customer'} onClose={() => setShowNewModal(false)} onSave={(obj) => { if (accTab === 'vendors') setVendors((p) => [obj, ...p]); else setCustomers((p) => [obj, ...p]); setShowNewModal(false); }} />) : ['customers', 'vendors', 'items', 'invoices', 'bills'].includes(accTab) && (
            <MasterDetailWorkspace
              tab={accTab}
              itemsList={
                accTab === 'customers' ? customers.filter((c) => (!searchQuery || c.name.includes(searchQuery)) && (!filterParty || c.name === filterParty)) :
                accTab === 'vendors' ? vendors.filter((v) => (!searchQuery || v.name.includes(searchQuery)) && (!filterParty || v.name === filterParty)) :
                accTab === 'items' ? catalogItems.filter((i) => !searchQuery || i.name.includes(searchQuery) || (i.sku || '').includes(searchQuery)) :
                accTab === 'invoices' ? invoices.filter((i) => (!searchQuery || i.id.includes(searchQuery) || i.client.includes(searchQuery)) && (!filterParty || i.client === filterParty) && (!filterProject || i.project === filterProject)) :
                bills.filter((b) => (!searchQuery || b.id.includes(searchQuery) || b.supplier.includes(searchQuery)) && (!filterParty || b.supplier === filterParty) && (!filterProject || b.project === filterProject))
              }
              onDelete={(id) => {
                if (accTab === 'customers') setCustomers((p) => p.filter((x) => x.id !== id));
                if (accTab === 'vendors') setVendors((p) => p.filter((x) => x.id !== id));
                if (accTab === 'items') setCatalogItems((p) => p.filter((x) => x.id !== id));
                if (accTab === 'invoices') setInvoices((p) => p.filter((x) => x.id !== id));
                if (accTab === 'bills') setBills((p) => p.filter((x) => x.id !== id));
              }}
              onEdit={(rec, tType) => { if (tType) { setAccTab(tType); localStorage.setItem('nas_acc_tab', tType); } setEditingRecord(rec); setTimeout(() => setShowNewModal(true), 20); }}
              onDeleteTx={(txId, tType) => { if (!window.confirm('هل تريد حذف هذه الفاتورة نهائيا')) return; if (tType === 'bills') setBills((p) => p.filter((x) => x.id !== txId)); else setInvoices((p) => p.filter((x) => x.id !== txId)); }}
              onNew={(targetTab, prefillParty) => { setEditingRecord(null); setPrefillPartyName(prefillParty || ''); setAccTab(targetTab); localStorage.setItem('nas_acc_tab', targetTab); setTimeout(() => setShowNewModal(true), 20); }}
              companyName={companyName} companyVat={companyVat}
              invoices={invoices} bills={bills} receipts={receipts} vendorPayments={vendorPayments}
              calcInvTotals={calcInvTotals} printTaxInvoice={printTaxInvoice}
            />
          )}
          {(accTab === 'coa' || accTab === 'coa_tree') && <CoaLedger mode={accTab === 'coa_tree' ? 'tree_only' : 'journals_only'} coa={coa} setCoa={setCoa} projects={projects} journals={journals} setJournals={setJournals} getAccountStats={getAccountStats} coaCostFilter={coaCostFilter} setCoaCostFilter={setCoaCostFilter} importCOACSV={importCOACSV} exportCOAExcel={exportCOAExcel} />}
          <FullErpSubModules tab={accTab} orgName={orgProfile?.name || companyName} companyVat={companyVat} customers={customers} vendors={vendors} coa={coa} setInvoices={setInvoices} setBills={setBills} setVendorPayments={setVendorPayments} setJournals={setJournals} />
          {accTab === 'banking' && <BankingAndDocs mode="banking" coa={coa} setCoa={setCoa} getAccountStats={getAccountStats} setJournals={setJournals} />}
          {accTab === 'documents' && <BankingAndDocs mode="documents" />}
          {accTab === 'settings' && <OrgSettings orgProfile={orgProfile} setOrgProfile={setOrgProfile} companyName={companyName} companyVat={companyVat} />}
          {accTab === 'reports' && (<ReportsCenter orgName={orgProfile?.name || companyName} companyVat={companyVat} costCenterLabel={orgProfile?.costCenterLabel || 'المشروع'} coa={coa} getAccountStats={getAccountStats} invoices={invoices} bills={bills} receipts={receipts} vendorPayments={vendorPayments} creditNotes={creditNotes} projects={projects} payrollTotal={payrollTotal} subsPaidTotal={subsPaidTotal} calcInvTotals={calcInvTotals} />)}
        </div>
      </div>
      {showNewModal && !['invoices', 'bills', 'vendors', 'customers'].includes(accTab) && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-5 space-y-3 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-2"><h3 className="font-black text-sm">+ إضافة سجل جديد</h3><button onClick={() => setShowNewModal(false)}><X className="w-4 h-4" /></button></div>
            {accTab === 'customers' && (
              <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.target); setCustomers((p) => [{ id: Date.now(), name: fd.get('name'), company: fd.get('company') || fd.get('name'), vat: fd.get('vat') || '', phone: fd.get('phone') || '' }, ...p]); setShowNewModal(false); }} className="space-y-2.5 text-xs">
                <input name="name" required placeholder="اسم العميل *" className="w-full p-2.5 rounded-xl border font-bold" />
                <input name="company" placeholder="اسم الشركة / المؤسسة" className="w-full p-2.5 rounded-xl border" />
                <input name="vat" placeholder="الرقم الضريبي (15 رقم)" className="w-full p-2.5 rounded-xl border font-mono" />
                <input name="phone" placeholder="رقم الجوال" className="w-full p-2.5 rounded-xl border font-mono" />
                <button type="submit" className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-black">حفظ العميل</button>
              </form>
            )}
            {accTab === 'items' && (
              <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.target); setCatalogItems((p) => [{ id: Date.now(), sku: fd.get('sku') || 'SKU-' + Date.now().toString().slice(-4), name: fd.get('name'), warehouse: 'المستودع الرئيسي', costPrice: Number(fd.get('cost')) || 0, rate: Number(fd.get('rate')) || 0, openingQty: Number(fd.get('qty')) || 0, reorderLevel: 5 }, ...p]); setShowNewModal(false); }} className="space-y-2.5 text-xs">
                <input name="name" required placeholder="اسم الصنف / الخدمة *" className="w-full p-2.5 rounded-xl border font-bold" />
                <input name="sku" placeholder="رمز الصنف SKU" className="w-full p-2.5 rounded-xl border font-mono" />
                <div className="grid grid-cols-3 gap-2">
                  <input name="rate" type="number" step="0.01" required placeholder="سعر البيع *" className="p-2.5 rounded-xl border font-bold" />
                  <input name="cost" type="number" step="0.01" placeholder="سعر التكلفة" className="p-2.5 rounded-xl border" />
                  <input name="qty" type="number" placeholder="الرصيد الافتتاحي" className="p-2.5 rounded-xl border" />
                </div>
                <button type="submit" className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-black">حفظ الصنف</button>
              </form>
            )}
            {accTab === 'bills' && (
              <form onSubmit={(e) => {
                e.preventDefault();
                const sub = newBill.items.reduce((a, b) => a + Number(b.qty) * Number(b.price), 0);
                const afterDisc = sub * (1 - (Number(newBill.discountPct) || 0) / 100);
                const vat = +(afterDisc * 0.15).toFixed(2);
                const summaryDesc = newBill.items.map((x) => x.desc).filter(Boolean).join(' + ') || 'مشتريات';
                setBills((p) => [{
                  id: newBill.billNo.trim() || 'BILL-' + Date.now().toString().slice(-4),
                  date: newBill.date,
                  project: newBill.project || 'عام',
                  supplier: newBill.supplier,
                  desc: summaryDesc,
                  netAmount: +afterDisc.toFixed(2),
                  vatAmount: vat,
                  attachmentName: newBill.attachmentName,
                  attachmentData: newBill.attachmentData
                }, ...p]);
                adjustInventoryStock(newBill.items, 1);
                setNewBill({ billNo: '', terms: 'المستحق عند الاستلام', date: new Date().toISOString().slice(0, 10), dueDate: new Date().toISOString().slice(0, 10), project: '', supplier: '', discountPct: 0, attachmentName: '', attachmentData: '', items: [{ desc: '', qty: 1, price: 0 }] });
                setShowNewModal(false);
              }} className="space-y-3 text-xs max-h-[75vh] overflow-y-auto px-1">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">اسم المورد *</label>
                    <input type="text" list="vendors-dl" required placeholder="اختر أو اكتب اسم المورد" value={newBill.supplier} onChange={(e) => setNewBill({ ...newBill, supplier: e.target.value })} className="w-full p-2 rounded-xl border font-bold" />
                    <datalist id="vendors-dl">{vendors.map((v) => <option key={v.id} value={v.name} />)}</datalist>
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">رقم فاتورة الشراء</label>
                    <input type="text" placeholder={'INV-' + (9000 + bills.length + 1)} value={newBill.billNo} onChange={(e) => setNewBill({ ...newBill, billNo: e.target.value })} className="w-full p-2 rounded-xl border font-mono font-bold" />
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">تاريخ الفاتورة</label>
                    <input type="date" onClick={(e) => e.target.showPicker && e.target.showPicker()} value={newBill.date} onChange={(e) => setNewBill({ ...newBill, date: e.target.value })} className="w-full p-2 rounded-xl border font-bold" />
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">تاريخ الاستحقاق</label>
                    <input type="date" onClick={(e) => e.target.showPicker && e.target.showPicker()} value={newBill.dueDate} onChange={(e) => setNewBill({ ...newBill, dueDate: e.target.value })} className="w-full p-2 rounded-xl border font-bold" />
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">شروط الدفع</label>
                    <select value={newBill.terms} onChange={(e) => setNewBill({ ...newBill, terms: e.target.value })} className="w-full p-2 rounded-xl border font-bold bg-white">
                      <option>المستحق عند الاستلام</option><option>صافي 15 يوم</option><option>صافي 30 يوم</option><option>صافي 60 يوم</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">المشروع / مركز التكلفة</label>
                    <select value={newBill.project} onChange={(e) => setNewBill({ ...newBill, project: e.target.value })} className="w-full p-2 rounded-xl border font-bold bg-white">
                      <option value="">-- اختر المشروع --</option>
                      {Array.from(new Set([
                        ...(JSON.parse(localStorage.getItem('nas_imported_projects_v1') || '[]').map((x) => (!/^\d{8,}$/.test(String(x.name).trim()) ? x.name : (x.client && x.client !== '-' ? x.client : '')))) ,
                        ...projects.map((p) => p.name),
                        ...invoices.map((i) => i.project),
                        ...bills.map((b) => b.project)
                      ].filter((x) => x && x !== 'عام' && x !== 'مستورد' && !/^\d{8,}$/.test(String(x).trim())))).map((pr, idx) => <option key={idx} value={pr}>{pr}</option>)}
                    </select>
                  </div>
                </div>
                <div className="border rounded-2xl p-3 bg-slate-50 space-y-2">
                  <div className="font-black text-slate-700">جدول العناصر</div>
                  {newBill.items.map((it, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-1.5 items-center">
                      <input type="text" required placeholder="العنصر / المادة" value={it.desc} onChange={(e) => setNewBill({ ...newBill, items: newBill.items.map((x, i) => i === idx ? { ...x, desc: e.target.value } : x) })} className="col-span-6 p-2 rounded-lg border bg-white" />
                      <input type="number" step="0.01" required placeholder="الكمية" value={it.qty} onChange={(e) => setNewBill({ ...newBill, items: newBill.items.map((x, i) => i === idx ? { ...x, qty: Number(e.target.value) } : x) })} className="col-span-2 p-2 rounded-lg border bg-white text-center" />
                      <input type="number" step="0.01" required placeholder="السعر" value={it.price || ''} onChange={(e) => setNewBill({ ...newBill, items: newBill.items.map((x, i) => i === idx ? { ...x, price: Number(e.target.value) } : x) })} className="col-span-3 p-2 rounded-lg border bg-white text-center" />
                      <button type="button" onClick={() => setNewBill({ ...newBill, items: newBill.items.filter((_, i) => i !== idx) })} className="col-span-1 text-rose-500 font-black">✕</button>
                    </div>
                  ))}
                  <button type="button" onClick={() => setNewBill({ ...newBill, items: [...newBill.items, { desc: '', qty: 1, price: 0 }] })} className="text-blue-700 font-black">+ إضافة سطر جديد</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-blue-50/70 p-3 rounded-2xl border border-blue-200 items-center">
                  <div>
                    <label className="font-black text-blue-950 block mb-1">إرفاق ملف الفاتورة (PDF / صورة)</label>
                    <input type="file" accept="image/*,.pdf" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => setNewBill((pv) => ({ ...pv, attachmentName: f.name, attachmentData: String(r.result) })); r.readAsDataURL(f); }} className="text-[11px] w-full" />
                  </div>
                  <div className="space-y-1 text-left">
                    <div className="flex justify-between"><span>المجموع الفرعي:</span><b>SAR {newBill.items.reduce((a, b) => a + Number(b.qty) * Number(b.price), 0).toLocaleString()}</b></div>
                    <div className="flex justify-between items-center"><span>خصم %:</span><input type="number" min="0" max="100" value={newBill.discountPct} onChange={(e) => setNewBill({ ...newBill, discountPct: Number(e.target.value) })} className="w-16 p-1 rounded border text-center bg-white font-bold" /></div>
                    <div className="flex justify-between text-sm font-black text-emerald-800 border-t pt-1"><span>الإجمالي:</span><span>SAR {+(newBill.items.reduce((a, b) => a + Number(b.qty) * Number(b.price), 0) * (1 - (Number(newBill.discountPct) || 0) / 100) * 1.15).toFixed(2).toLocaleString()}</span></div>
                  </div>
                </div>
                <button type="submit" className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-black">حفظ فاتورة الشراء</button>
              </form>
            )}
            {accTab === 'invoices' && (
              <form onSubmit={(e) => {
                e.preventDefault();
                const disc = (Number(newInv.discountPct) || 0) / 100;
                const cleanItems = newInv.items.map((it) => ({ desc: it.desc || 'دفعة أعمال', qty: Number(it.qty) || 1, price: +((Number(it.price) || 0) * (1 - disc)).toFixed(2) }));
                const autoId = newInv.invNo.trim() || `INV-${String(invoices.length + 1).padStart(6, '0')}`;
                setInvoices((p) => [{ id: autoId, date: newInv.date, dueDate: newInv.dueDate, orderNo: newInv.orderNo, terms: newInv.terms, project: newInv.project || 'عام', client: newInv.client, status: newInv.status, notes: newInv.notes, attachmentName: newInv.attachmentName, attachmentData: newInv.attachmentData, items: cleanItems }, ...p]);
                adjustInventoryStock(cleanItems, -1);
                setNewInv({ date: new Date().toISOString().slice(0, 10), dueDate: new Date().toISOString().slice(0, 10), invNo: '', orderNo: '', terms: 'المستحق عند الاستلام', project: '', client: '', status: 'غير مدفوعة', discountPct: 0, notes: '', attachmentName: '', attachmentData: '', items: [{ desc: '', qty: 1, price: 0 }] });
                setShowNewModal(false);
              }} className="space-y-3 text-xs max-h-[75vh] overflow-y-auto px-1">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">اسم العميل *</label>
                    <input type="text" required list="inv-cust-dl" placeholder="اختر أو اكتب اسم العميل" value={newInv.client} onChange={(e) => setNewInv({ ...newInv, client: e.target.value })} className="w-full p-2 rounded-xl border font-bold" />
                    <datalist id="inv-cust-dl">{customers.map((c) => <option key={c.id} value={c.name} />)}</datalist>
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">رقم الفاتورة</label>
                    <input type="text" placeholder={`INV-${String(invoices.length + 1).padStart(6, '0')}`} value={newInv.invNo} onChange={(e) => setNewInv({ ...newInv, invNo: e.target.value })} className="w-full p-2 rounded-xl border font-mono font-bold" />
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">المشروع / مركز التكلفة</label>
                    <select value={newInv.project} onChange={(e) => setNewInv({ ...newInv, project: e.target.value })} className="w-full p-2 rounded-xl border font-bold bg-white">
                      <option value="">-- اختر المشروع --</option>
                      {getCleanProjectNames().map((pr, idx) => <option key={idx} value={pr}>{pr}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">تاريخ الفاتورة وحالتها</label>
                    <div className="flex gap-1.5">
                      <input type="date" onClick={(e) => e.target.showPicker && e.target.showPicker()} value={newInv.date} onChange={(e) => setNewInv({ ...newInv, date: e.target.value })} className="w-1/2 p-2 rounded-xl border font-bold" />
                      <select value={newInv.status} onChange={(e) => setNewInv({ ...newInv, status: e.target.value })} className="w-1/2 p-2 rounded-xl border font-bold bg-white"><option value="غير مدفوعة">غير مدفوعة</option><option value="مدفوعة">مدفوعة</option></select>
                    </div>
                  </div>
                </div>
                <div className="border rounded-2xl p-3 bg-slate-50 space-y-2">
                  <div className="font-black text-slate-700">بنود الفاتورة</div>
                  {newInv.items.map((it, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-1.5 items-center">
                      <input type="text" required placeholder="الوصف / الصنف" value={it.desc} onChange={(e) => setNewInv({ ...newInv, items: newInv.items.map((x, i) => i === idx ? { ...x, desc: e.target.value } : x) })} className="col-span-6 p-2 rounded-lg border bg-white" />
                      <input type="number" step="0.01" required placeholder="الكمية" value={it.qty} onChange={(e) => setNewInv({ ...newInv, items: newInv.items.map((x, i) => i === idx ? { ...x, qty: Number(e.target.value) } : x) })} className="col-span-2 p-2 rounded-lg border bg-white text-center" />
                      <input type="number" step="0.01" required placeholder="السعر" value={it.price || ''} onChange={(e) => setNewInv({ ...newInv, items: newInv.items.map((x, i) => i === idx ? { ...x, price: Number(e.target.value) } : x) })} className="col-span-3 p-2 rounded-lg border bg-white text-center" />
                      <button type="button" onClick={() => setNewInv({ ...newInv, items: newInv.items.filter((_, i) => i !== idx) })} className="col-span-1 text-rose-500 font-black">✕</button>
                    </div>
                  ))}
                  <button type="button" onClick={() => setNewInv({ ...newInv, items: [...newInv.items, { desc: '', qty: 1, price: 0 }] })} className="text-blue-700 font-black">+ إضافة سطر جديد</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-blue-50/70 p-3 rounded-2xl border border-blue-200 items-center">
                  <div>
                    <label className="font-black text-blue-950 block mb-1">إرفاق ملف / مستند (PDF / صورة)</label>
                    <input type="file" accept="image/*,.pdf" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => setNewInv((pv) => ({ ...pv, attachmentName: f.name, attachmentData: String(r.result) })); r.readAsDataURL(f); }} className="text-[11px] w-full" />
                  </div>
                  <div className="space-y-1 text-left">
                    <div className="flex justify-between"><span>المجموع الفرعي:</span><b>SAR {newInv.items.reduce((a, b) => a + Number(b.qty) * Number(b.price), 0).toLocaleString()}</b></div>
                    <div className="flex justify-between items-center"><span>خصم %:</span><input type="number" min="0" max="100" value={newInv.discountPct} onChange={(e) => setNewInv({ ...newInv, discountPct: Number(e.target.value) })} className="w-16 p-1 rounded border text-center bg-white font-bold" /></div>
                    <div className="flex justify-between text-sm font-black text-blue-950 border-t pt-1"><span>الإجمالي (شامل 15%):</span><span>SAR {+(newInv.items.reduce((a, b) => a + Number(b.qty) * Number(b.price), 0) * (1 - (Number(newInv.discountPct) || 0) / 100) * 1.15).toFixed(2).toLocaleString()}</span></div>
                  </div>
                </div>
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl font-black">حفظ وإصدار فاتورة المبيعات</button>
              </form>
            )}
            {accTab === 'vendors' && <form onSubmit={(e) => { e.preventDefault(); setVendors((p) => [{ id: Date.now(), ...newVendor }, ...p]); setShowNewModal(false); }} className="space-y-2.5 text-xs"><input type="text" required placeholder="اسم المورد" value={newVendor.name} onChange={(e) => setNewVendor({ ...newVendor, name: e.target.value })} className="w-full p-2.5 rounded-xl border" /><input type="text" placeholder="الرقم الضريبي" value={newVendor.vat} onChange={(e) => setNewVendor({ ...newVendor, vat: e.target.value })} className="w-full p-2.5 rounded-xl border" /><input type="text" placeholder="رقم الجوال" value={newVendor.phone} onChange={(e) => setNewVendor({ ...newVendor, phone: e.target.value })} className="w-full p-2.5 rounded-xl border" /><button type="submit" className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-black">حفظ المورد</button></form>}
          </div>
        </div>
      )}
    </div>
  );
}








