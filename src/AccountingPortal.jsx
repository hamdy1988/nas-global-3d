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
  const [accTab, setAccTab] = useState(() => sessionStorage.getItem('nas_acc_tab') || 'home');
  const [showNewModal, setShowNewModal] = useState(false);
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
  const [vendorPayments, setVendorPayments] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_vendor_payments_v1')) || []; } catch { return []; } });
  const [coa, setCoa] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_acc_coa_v1')) || []; } catch { return []; } });
  const [journals, setJournals] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_acc_journals_v1')) || []; } catch { return []; } });
  const [coaCostFilter, setCoaCostFilter] = useState('All');
  const [selectedReportId, setSelectedReportId] = useState('pnl');
  const [newInv, setNewInv] = useState({ date: new Date().toISOString().slice(0, 10), dueDate: new Date().toISOString().slice(0, 10), invNo: '', orderNo: '', terms: 'المستحق عند الاستلام', project: '', client: '', status: 'مدفوعة', discountPct: 0, notes: '', attachmentName: '', attachmentData: '', items: [{ desc: '', qty: 1, price: 0 }] });
  const [newBill, setNewBill] = useState({ date: new Date().toISOString().slice(0, 10), dueDate: new Date().toISOString().slice(0, 10), billNo: '', terms: 'المستحق عند الاستلام', project: '', supplier: '', discountPct: 0, attachmentName: '', attachmentData: '', items: [{ desc: '', qty: 1, price: 0 }] });
  const [newVendor, setNewVendor] = useState({ name: '', vat: '', phone: '' });
  const [newPay, setNewPay] = useState({ date: new Date().toISOString().slice(0, 10), vendor: '', project: '', amount: 0, ref: '' });
  useEffect(() => { sessionStorage.setItem('nas_acc_tab', accTab); setShowNewModal(false); setShowMoreMenu(false); setSearchQuery(''); }, [accTab]);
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
  const totalAllPaidToVendors = vendorPayments.reduce((s, p) => s + Number(p.amount), 0);
  const totalUnpaidBills = Math.max(0, +(totalBillsNet + totalBillsVat - totalAllPaidToVendors).toFixed(2));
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
    allJournals.filter((j) => matchCC(j.costCenter)).forEach((j) => { if (j.debitCode === code) debit += Number(j.amount); if (j.creditCode === code) credit += Number(j.amount); });
    const isDebit = base.type === 'الأصول' || base.type === 'المصروفات';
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
  const printTaxInvoice = (inv) => { const { vat, total } = calcInvTotals(inv); const enc = new TextEncoder(); const fields = [[1, companyName], [2, companyVat], [3, `${inv.date}T12:00:00Z`], [4, total.toFixed(2)], [5, vat.toFixed(2)]]; const chunks = []; for (const [t, v] of fields) { const b = enc.encode(String(v)); chunks.push(t, b.length, ...b); } let bin = ''; for (const x of chunks) bin += String.fromCharCode(x); const qr = `https://qrserver.com{encodeURIComponent(btoa(bin))}`; const w = window.open('', '_blank'); w.document.write(`<html dir="rtl"><body style="font-family:Tahoma;padding:15mm"><h2>${companyName} (${companyVat})</h2><img src="${qr}"/><p>${inv.id} - ${inv.client} - ${total} SAR</p><script>window.onload=function(){window.print();}</script></body></html>`); w.document.close(); };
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
  const curNav = NAV.find((n) => n.id === accTab) || NAV[0];
  return (
    <div className="bg-slate-50 rounded-3xl border border-slate-200 shadow-sm flex flex-col lg:flex-row  min-h-[650px]">
      <ZohoSidebar orgProfile={orgProfile} companyVat={companyVat} accTab={accTab} setAccTab={(id) => { setAccTab(id); sessionStorage.setItem('nas_acc_tab', id); setShowNewModal(false); }} onQuickNew={(id) => { setAccTab(id); sessionStorage.setItem('nas_acc_tab', id); setShowNewModal(true); }} counts={{ items: catalogItems.length, customers: customers.length, estimates: estimates.length, invoices: invoices.length, receipts: receipts.length, vendors: vendors.length, bills: bills.length, coa: coa.length }} />
      <div className="flex-1 flex flex-col bg-white min-w-0 ">
        <header className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-3"><h2 className="text-base font-black text-slate-900">{curNav.label}</h2>{['vendors', 'customers', 'invoices', 'bills', 'items', 'estimates', 'receipts', 'sector_ops'].includes(accTab) && (
            <label className="bg-amber-400 hover:bg-amber-500 text-slate-950 px-3.5 py-2 rounded-lg text-xs font-black cursor-pointer shadow-xs">
              📥 استيراد من ملف CSV (CSV)
              <input type="file" accept=".csv,.txt" onChange={(e) => {
                const f = e.target.files?.[0]; if (!f) return;
                const r = new FileReader();
                r.onload = (ev) => {
                  const lines = String(ev.target.result).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
                  if (lines.length < 2) return alert('الملف فارغ');
                  const splitL = (row) => { const res = []; let cur = ''; let q = false; for (let i = 0; i < row.length; i++) { const c = row[i]; if (c === '"') q = !q; else if ((c === ',' || c === ';' || c === '\t') && !q) { res.push(cur.trim()); cur = ''; } else cur += c; } res.push(cur.trim()); return res; };
                  const h = splitL(lines[0]);
                  const pick = (cols, keys) => { const idx = h.findIndex((x) => keys.some((k) => x.toLowerCase().includes(k.toLowerCase()))); return idx !== -1 ? (cols[idx] || '') : ''; };
                  const rows = lines.slice(1).map(splitL);
                  if (accTab === 'vendors') {
                    const list = rows.map((c, i) => ({ id: Date.now() + i, name: pick(c, ['Display Name', 'Vendor Name', 'اسم المورد', 'البائع']) || c[0], vat: pick(c, ['Tax', 'VAT', 'الضريبي']), phone: pick(c, ['Phone', 'Mobile', 'الجوال']) })).filter((x) => x.name);
                    setVendors((p) => [...list, ...p]); alert('✓ تم استيراد ' + list.length + ' مورد بنجاح!');
                  } else if (accTab === 'customers') {
                    const list = rows.map((c, i) => ({ id: Date.now() + i, name: pick(c, ['Display Name', 'Customer Name', 'اسم العميل', 'الاسم']) || c[0], company: pick(c, ['Company', 'الشركة']), vat: pick(c, ['Tax', 'VAT', 'الضريبي']), phone: pick(c, ['Phone', 'Mobile', 'الجوال']) })).filter((x) => x.name);
                    setCustomers((p) => [...list, ...p]); alert('✓ تم استيراد ' + list.length + ' عميل بنجاح!');
                  } else if (accTab === 'items') {
                    const list = rows.map((c, i) => ({ id: Date.now() + i, sku: pick(c, ['SKU', 'Code', 'الرمز']) || 'SKU-' + (100 + i), name: pick(c, ['Item Name', 'Name', 'اسم الصنف', 'العنصر']) || c[0], warehouse: 'المستودع الرئيسي', costPrice: parseFloat(pick(c, ['Purchase', 'Cost', 'الشراء']).replace(/,/g, '')) || 0, rate: parseFloat(pick(c, ['Rate', 'Price', 'Selling', 'البيع', 'السعر']).replace(/,/g, '')) || 0, openingQty: parseFloat(pick(c, ['Stock', 'Qty', 'الكمية']).replace(/,/g, '')) || 0, reorderLevel: 5 })).filter((x) => x.name);
                    setCatalogItems((p) => [...list, ...p]); alert('✓ تم استيراد ' + list.length + ' صنف بنجاح!');
                  } else if (accTab === 'invoices') {
                    const map = new Map();
                    rows.forEach((c, i) => {
                      const id = pick(c, ['Invoice Number', 'Invoice#', 'رقم الفاتورة']) || 'INV-' + (1000 + i);
                      const tot = parseFloat(pick(c, ['Total', 'Item Total', 'SubTotal', 'Amount', 'الإجمالي', 'المبلغ']).replace(/,/g, '')) || 0;
                      const net = +(tot / 1.15).toFixed(2);
                      const proj = pick(c, ['Project Name', 'Project', 'المشروع', 'مركز التكلفة', 'Branch', 'الفرع']) || 'عام';
                      const clName = pick(c, ['Customer Name', 'Display Name', 'اسم العميل', 'العميل']) || 'عميل';
                      const itemDesc = pick(c, ['Item Name', 'Description', 'البيان', 'الوصف']) || 'بند مبيعات';
                      if (map.has(id)) {
                        map.get(id).items.push({ desc: itemDesc, qty: 1, price: net });
                      } else {
                        map.set(id, { id, date: (pick(c, ['Invoice Date', 'Date', 'التاريخ']) || new Date().toISOString().slice(0, 10)).slice(0, 10), project: proj, client: clName, status: pick(c, ['Invoice Status', 'Status', 'الحالة']).toLowerCase().includes('paid') ? 'مدفوعة' : 'غير مدفوعة', items: [{ desc: itemDesc, qty: 1, price: net }] });
                      }
                    });
                    const list = Array.from(map.values());
                    setInvoices((p) => [...list, ...p]); alert('✓ تم استيراد ' + list.length + ' فاتورة مبيعات مع أسماء المشاريع والعملاء!');
                  } else if (accTab === 'bills') {
                    const list = rows.map((c, i) => {
                      const tot = parseFloat(pick(c, ['Total', 'Amount', 'الإجمالي', 'المبلغ']).replace(/,/g, '')) || 0;
                      const net = +(tot / 1.15).toFixed(2);
                      const proj = pick(c, ['Project Name', 'Project', 'المشروع', 'مركز التكلفة', 'Branch', 'الفرع']) || 'عام';
                      const supName = pick(c, ['Vendor Name', 'Display Name', 'اسم المورد', 'المورد', 'البائع']) || 'مورد';
                      return { id: pick(c, ['Bill Number', 'Bill#', 'رقم الفاتورة']) || 'BILL-' + (1000 + i), date: (pick(c, ['Bill Date', 'Date', 'التاريخ']) || new Date().toISOString().slice(0, 10)).slice(0, 10), project: proj, supplier: supName, desc: pick(c, ['Item Name', 'Description', 'Notes', 'البيان']) || 'مشتريات', netAmount: net, vatAmount: +(tot - net).toFixed(2) };
                    });
                    setBills((p) => [...list, ...p]); alert('✓ تم استيراد ' + list.length + ' فاتورة شراء مع أسماء المشاريع والموردين!');
                  } else if (accTab === 'estimates') {
                    const list = rows.map((c, i) => { const tot = parseFloat(pick(c, ['Total', 'Amount', 'الإجمالي']).replace(/,/g, '')) || 0; return { id: pick(c, ['Estimate Number', 'رقم']) || 'EST-' + (1000 + i), date: (pick(c, ['Date', 'التاريخ']) || new Date().toISOString().slice(0, 10)).slice(0, 10), client: pick(c, ['Customer', 'العميل']) || 'عميل', items: [{ desc: pick(c, ['Description', 'البيان']) || 'عرض سعر مستورد', qty: 1, price: +(tot / 1.15).toFixed(2) }] }; });
                    setEstimates((p) => [...list, ...p]); alert('✓ تم استيراد ' + list.length + ' تقدير بنجاح!');
                  } else if (accTab === 'receipts') {
                    const list = rows.map((c, i) => ({ id: pick(c, ['Payment Number', 'المرجع']) || 'REC-' + (1000 + i), date: (pick(c, ['Date', 'التاريخ']) || new Date().toISOString().slice(0, 10)).slice(0, 10), client: pick(c, ['Customer', 'العميل']) || 'عميل', method: pick(c, ['Mode', 'الطريقة']) || 'تحويل بنكي', amount: parseFloat(pick(c, ['Amount', 'المبلغ']).replace(/,/g, '')) || 0 }));
                    setReceipts((p) => [...list, ...p]); alert('✓ تم استيراد ' + list.length + ' دفعة مستلمة بنجاح!');
                  }
                };
                r.readAsText(f, 'UTF-8'); e.target.value = '';
              }} className="hidden" />
            </label>
          )} {['invoices', 'bills', 'vendors', 'customers', 'estimates', 'items'].includes(accTab) && <input type="text" placeholder="بحث سريع..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs font-bold outline-none w-44" />}</div>
          <div className="flex items-center gap-2 relative">
            {['invoices', 'bills', 'vendors', 'customers', 'estimates', 'items'].includes(accTab) && <button type="button" onClick={() => setShowNewModal(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-xs font-black">+ جديد</button>}
            <button type="button" onClick={() => setShowMoreMenu(!showMoreMenu)} className="p-2 rounded-lg border border-slate-200"><MoreVertical className="w-4 h-4" /></button>
            {showMoreMenu && <div className="absolute left-0 top-10 w-48 bg-white border rounded-2xl shadow-xl py-1.5 z-30 text-xs"><button type="button" onClick={() => { setAccTab('coa'); setShowMoreMenu(false); }} className="w-full text-right px-4 py-2 hover:bg-blue-50 font-bold">Zoho CSV Import</button><button type="button" onClick={() => { exportCOAExcel(); setShowMoreMenu(false); }} className="w-full text-right px-4 py-2 hover:bg-blue-50 font-bold">Export Excel</button></div>}
          </div>
        </header>
        <div className="p-5 flex-1 overflow-x-auto space-y-5">
          {accTab === 'home' && (<div className="space-y-5"><ProDashboard orgProfile={orgProfile} invoices={invoices} bills={bills} receipts={receipts} vendorPayments={vendorPayments} creditNotes={creditNotes} calcInvTotals={calcInvTotals} onNavigate={(t) => setAccTab(t)} onNewAction={(t) => { setAccTab(t); setShowNewModal(true); }} /><ZohoImporter importCOACSV={importCOACSV} setCustomers={setCustomers} setVendors={setVendors} setCatalogItems={setCatalogItems} setInvoices={setInvoices} setBills={setBills} /></div>)}
          
          {accTab === 'customers' && (
            <table className="w-full text-xs text-right border-collapse">
              <thead><tr className="bg-slate-50 border-y text-slate-600"><th className="p-3">اسم العميل</th><th className="p-3">اسم الشركة</th><th className="p-3">الهاتف</th><th className="p-3">الرقم الضريبي</th><th className="p-3 text-center">المستحق</th></tr></thead>
              <tbody className="divide-y">{customers.filter((c) => c.name.includes(searchQuery)).map((c) => { const due = invoices.filter((i) => i.client === c.name && i.status !== 'مدفوعة').reduce((a, b) => a + calcInvTotals(b).total, 0); return (<tr key={c.id} className="hover:bg-blue-50/40"><td className="p-3 font-bold text-blue-700">{c.name}</td><td className="p-3">{c.company || '-'}</td><td className="p-3 font-mono">{c.phone || '-'}</td><td className="p-3 font-mono">{c.vat || '-'}</td><td className="p-3 text-center font-black">{due.toLocaleString()} SAR</td></tr>); })}</tbody>
            </table>
          )}
          {(accTab === 'receipts' || accTab === 'credit_notes') && <ReceivablesModule orgName={orgProfile?.name || companyName} companyVat={companyVat} costCenterLabel={orgProfile?.costCenterLabel || 'المشروع'} invoices={invoices} customers={customers} projects={projects} receipts={receipts} setReceipts={setReceipts} creditNotes={creditNotes} setCreditNotes={setCreditNotes} />}
          {accTab === 'estimates' && (
            <table className="w-full text-xs text-right border-collapse">
              <thead><tr className="bg-slate-50 border-y text-slate-600"><th className="p-3">التاريخ</th><th className="p-3">رقم التقدير</th><th className="p-3">العميل</th><th className="p-3">البيان</th><th className="p-3 text-center">المبلغ</th><th className="p-3 text-center">تحويل لفاتورة</th></tr></thead>
              <tbody className="divide-y">{estimates.map((e) => (<tr key={e.id}><td className="p-3 font-mono">{e.date}</td><td className="p-3 font-mono font-bold text-blue-700">{e.id}</td><td className="p-3 font-bold">{e.client}</td><td className="p-3">{e.desc}</td><td className="p-3 text-center font-black">{Number(e.amount).toLocaleString()} SAR</td><td className="p-3 text-center"><button onClick={() => { setInvoices((p) => [{ id: `INV-${String(p.length + 1).padStart(6, '0')}`, date: new Date().toISOString().slice(0, 10), project: e.project, client: e.client, status: 'غير مدفوعة', items: [{ desc: e.desc, qty: 1, price: Number(e.amount) }] }, ...p]); setAccTab('invoices'); }} className="bg-emerald-600 text-white px-2.5 py-1 rounded text-[11px] font-black">تحويل لفاتورة</button></td></tr>))}</tbody>
            </table>
          )}
          {accTab === 'sector_ops' && <SectorOperations industry={orgProfile?.industry || 'trading'} orgName={orgProfile?.name || companyName} companyVat={companyVat} catalogItems={catalogItems} setCatalogItems={setCatalogItems} invoices={invoices} bills={bills} setInvoices={setInvoices} setBills={setBills} />}
          {accTab === 'items' && (
            <table className="w-full text-xs text-right border-collapse">
              <thead><tr className="bg-slate-50 border-y text-slate-600"><th className="p-3">اسم الصنف / البند</th><th className="p-3 text-center">الوحدة</th><th className="p-3 text-center">السعر (SAR)</th></tr></thead>
              <tbody className="divide-y">{catalogItems.map((it) => (<tr key={it.id}><td className="p-3 font-bold">{it.name}</td><td className="p-3 text-center">{it.unit}</td><td className="p-3 text-center font-black">{Number(it.rate).toLocaleString()}</td></tr>))}</tbody>
            </table>
          )}
          {accTab === 'invoices' && (
            <table className="w-full text-xs text-right border-collapse">
              <thead><tr className="bg-slate-50 border-y text-slate-600"><th className="p-3">التاريخ</th><th className="p-3">رقم الفاتورة</th><th className="p-3">العميل</th><th className="p-3">{orgProfile.costCenterLabel}</th><th className="p-3 text-center">الإجمالي</th><th className="p-3 text-center">QR PDF</th><th className="p-3 text-center">حذف</th></tr></thead>
              <tbody className="divide-y">{invoices.filter((i) => i.client.includes(searchQuery) || i.id.includes(searchQuery)).map((inv) => { const t = calcInvTotals(inv); return (<tr key={inv.id} className="hover:bg-blue-50/40"><td className="p-3 font-mono">{inv.date}</td><td className="p-3 font-mono font-bold text-blue-700">{inv.id}</td><td className="p-3 font-bold">{inv.client}</td><td className="p-3">{inv.project || '-'} {inv.attachmentData && <a href={inv.attachmentData} download={inv.attachmentName || 'invoice'} className="mr-1.5 inline-block bg-amber-100 text-amber-900 px-2 py-0.5 rounded font-black text-[10px]">📎 تحميل</a>}</td><td className="p-3 text-center font-black">{t.total.toLocaleString()} SAR</td><td className="p-3 text-center"><button onClick={() => printTaxInvoice(inv)} className="text-blue-700"><Printer className="w-4 h-4 mx-auto" /></button></td><td className="p-3 text-center flex justify-center gap-2"><label title="إرفاق أو استبدال ملف الفاتورة" className="cursor-pointer text-blue-700 font-black text-xs">📎<input type="file" accept="image/*,.pdf" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => setInvoices((l) => l.map((x) => x.id === inv.id ? { ...x, attachmentName: f.name, attachmentData: String(r.result) } : x)); r.readAsDataURL(f); }} className="hidden" /></label><button title="حذف الفاتورة" onClick={() => { if (window.confirm('هل تريد حذف هذه الفاتورة')) setInvoices((l) => l.filter((x) => x.id !== inv.id)); }} className="text-rose-500"><Trash2 className="w-4 h-4" /></button></td></tr>); })}</tbody>
            </table>
          )}
          {accTab === 'bills' && (
            <table className="w-full text-xs text-right border-collapse">
              <thead><tr className="bg-slate-50 border-y text-slate-600"><th className="p-3">التاريخ</th><th className="p-3">الفاتورة#</th><th className="p-3">المورد</th><th className="p-3">المشروع</th><th className="p-3">البيان</th><th className="p-3 text-center">الإجمالي</th><th className="p-3 text-center">حذف</th></tr></thead>
              <tbody className="divide-y">{bills.filter((b) => b.supplier.includes(searchQuery) || b.desc.includes(searchQuery)).map((b) => (<tr key={b.id} className="hover:bg-blue-50/40"><td className="p-3 font-mono">{b.date}</td><td className="p-3 font-mono font-bold text-blue-700">{b.id}</td><td className="p-3 font-bold">{b.supplier}</td><td className="p-3">{b.project || '-'}</td><td className="p-3">{b.desc} {b.attachmentData && <a href={b.attachmentData} download={b.attachmentName || "bill"} className="mr-1.5 inline-block bg-amber-100 text-amber-900 px-2 py-0.5 rounded font-black text-[10px]">تحميل المرفق</a>}</td><td className="p-3 text-center font-black">{(Number(b.netAmount) + Number(b.vatAmount)).toLocaleString()} SAR</td><td className="p-3 text-center flex justify-center gap-2"><label title="استبدال/رفع ملف الفاتورة" className="cursor-pointer text-blue-700 font-black text-[11px]">📎<input type="file" accept="image/*,.pdf" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => setBills((l) => l.map((x) => x.id === b.id ? { ...x, attachmentName: f.name, attachmentData: String(r.result) } : x)); r.readAsDataURL(f); }} className="hidden" /></label><button title="حذف الفاتورة" onClick={() => { if(window.confirm('حذف هذه الفاتورة')) setBills((l) => l.filter((x) => x.id !== b.id)); }} className="text-rose-500"><Trash2 className="w-4 h-4" /></button></td></tr>))}</tbody>
            </table>
          )}
          {accTab === 'customers' && <form onSubmit={(e) => { e.preventDefault(); setCustomers((p) => [{ id: Date.now(), ...newCust }, ...p]); setShowNewModal(false); }} className="space-y-2.5 text-xs"><input type="text" required placeholder="اسم العميل" value={newCust.name} onChange={(e) => setNewCust({ ...newCust, name: e.target.value })} className="w-full p-2.5 rounded-xl border" /><input type="text" placeholder="اسم الشركة" value={newCust.company} onChange={(e) => setNewCust({ ...newCust, company: e.target.value })} className="w-full p-2.5 rounded-xl border" /><input type="text" placeholder="الهاتف" value={newCust.phone} onChange={(e) => setNewCust({ ...newCust, phone: e.target.value })} className="w-full p-2.5 rounded-xl border" /><input type="text" placeholder="الرقم الضريبي" value={newCust.vat} onChange={(e) => setNewCust({ ...newCust, vat: e.target.value })} className="w-full p-2.5 rounded-xl border" /><button type="submit" className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-black">حفظ العميل</button></form>}
            {accTab === 'estimates' && <form onSubmit={(e) => { e.preventDefault(); setEstimates((p) => [{ id: `EST-${String(p.length + 1).padStart(4, '0')}`, ...newEst }, ...p]); setShowNewModal(false); }} className="space-y-2.5 text-xs"><input type="text" required placeholder="اسم العميل" value={newEst.client} onChange={(e) => setNewEst({ ...newEst, client: e.target.value })} className="w-full p-2.5 rounded-xl border" /><input type="text" required placeholder="بيان عرض السعر" value={newEst.desc} onChange={(e) => setNewEst({ ...newEst, desc: e.target.value })} className="w-full p-2.5 rounded-xl border" /><input type="number" required placeholder="المبلغ" value={newEst.amount || ''} onChange={(e) => setNewEst({ ...newEst, amount: Number(e.target.value) })} className="w-full p-2.5 rounded-xl border" /><button type="submit" className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-black">حفظ التقدير</button></form>}
            {accTab === 'items' && <form onSubmit={(e) => { e.preventDefault(); setCatalogItems((p) => [{ id: Date.now(), ...newCatItem }, ...p]); setShowNewModal(false); }} className="space-y-2.5 text-xs"><input type="text" required placeholder="اسم الصنف / البند" value={newCatItem.name} onChange={(e) => setNewCatItem({ ...newCatItem, name: e.target.value })} className="w-full p-2.5 rounded-xl border" /><input type="text" placeholder="الوحدة" value={newCatItem.unit} onChange={(e) => setNewCatItem({ ...newCatItem, unit: e.target.value })} className="w-full p-2.5 rounded-xl border" /><input type="number" placeholder="السعر" value={newCatItem.rate || ''} onChange={(e) => setNewCatItem({ ...newCatItem, rate: Number(e.target.value) })} className="w-full p-2.5 rounded-xl border" /><button type="submit" className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-black">حفظ الصنف</button></form>}
            {accTab === 'vendors' && (
            <div className="space-y-4">
              <form onSubmit={(e) => { e.preventDefault(); if (!newPay.vendor || !newPay.amount) return; setVendorPayments((p) => [{ id: `PV-${Date.now().toString().slice(-4)}`, ...newPay, amount: Number(newPay.amount) }, ...p]); setNewPay({ date: new Date().toISOString().slice(0, 10), vendor: '', project: '', amount: 0, ref: '' }); }} className="grid grid-cols-1 md:grid-cols-6 gap-2 text-xs bg-emerald-50 p-3 rounded-2xl border">
                <input type="date" value={newPay.date} onChange={(e) => setNewPay({ ...newPay, date: e.target.value })} className="p-2 rounded-lg border bg-white" />
                <select required value={newPay.vendor} onChange={(e) => setNewPay({ ...newPay, vendor: e.target.value })} className="p-2 rounded-lg border bg-white font-bold"><option value="">-- Vendor --</option>{vendors.map((v) => <option key={v.id} value={v.name}>{v.name}</option>)}</select>
                <select value={newPay.project} onChange={(e) => setNewPay({ ...newPay, project: e.target.value })} className="p-2 rounded-lg border bg-white"><option value="">-- Project --</option>{projects.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}</select>
                <input type="number" step="0.01" required placeholder="Amount" value={newPay.amount || ''} onChange={(e) => setNewPay({ ...newPay, amount: Number(e.target.value) || 0 })} className="p-2 rounded-lg border bg-white font-bold" />
                <input type="text" placeholder="Ref#" value={newPay.ref} onChange={(e) => setNewPay({ ...newPay, ref: e.target.value })} className="p-2 rounded-lg border bg-white" />
                <button type="submit" className="bg-emerald-600 text-white rounded-lg font-black p-2">+ Pay</button>
              </form>
              <table className="w-full text-xs text-right border-collapse">
                <thead><tr className="bg-slate-50 border-y"><th className="p-3">Vendor</th><th className="p-3">VAT</th><th className="p-3 text-center">Billed</th><th className="p-3 text-center">Paid</th><th className="p-3 text-center">Balance</th></tr></thead>
                <tbody className="divide-y">{vendors.filter((v) => v.name.includes(searchQuery)).map((v) => { const b = getVendorTotalBilled(v.name), p = getVendorTotalPaid(v.name); return (<tr key={v.id}><td className="p-3 font-bold text-blue-700">{v.name}</td><td className="p-3 font-mono">{v.vat || '-'}</td><td className="p-3 text-center">{b.toLocaleString()}</td><td className="p-3 text-center text-emerald-700">{p.toLocaleString()}</td><td className="p-3 text-center font-black text-rose-700">{Math.max(0, b - p).toLocaleString()} SAR</td></tr>); })}</tbody>
              </table>
            </div>
          )}
          {accTab === 'users' && <UsersAndRoles orgProfile={orgProfile} setOrgProfile={setOrgProfile} />}
          {accTab === 'settings' && <OrgSettings orgProfile={orgProfile} setOrgProfile={setOrgProfile} companyVat={companyVat} setCompanyVat={setCompanyVat} setCoa={setCoa} />}
          
          {accTab === 'coa' && <CoaLedger coa={coa} setCoa={setCoa} projects={projects} journals={journals} setJournals={setJournals} getAccountStats={getAccountStats} coaCostFilter={coaCostFilter} setCoaCostFilter={setCoaCostFilter} importCOACSV={importCOACSV} exportCOAExcel={exportCOAExcel} />}
          <FullErpSubModules tab={accTab} orgName={orgProfile?.name || companyName} companyVat={companyVat} customers={customers} vendors={vendors} coa={coa} setInvoices={setInvoices} setBills={setBills} setVendorPayments={setVendorPayments} setJournals={setJournals} />
          {accTab === 'banking' && <BankingAndDocs mode="banking" />}
          {accTab === 'documents' && <BankingAndDocs mode="documents" />}
          {accTab === 'reports' && <ReportsCenter orgName={orgProfile?.name || companyName} companyVat={companyVat} costCenterLabel={orgProfile?.costCenterLabel || 'المشروع'} coa={coa} getAccountStats={getAccountStats} invoices={invoices} bills={bills} receipts={receipts} vendorPayments={vendorPayments} creditNotes={creditNotes} projects={projects} payrollTotal={payrollTotal} subsPaidTotal={subsPaidTotal} calcInvTotals={calcInvTotals} />}
        </div>
      </div>
      {showNewModal && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-5 space-y-3 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-2"><h3 className="font-black text-sm">+ إضافة سجل جديد</h3><button onClick={() => setShowNewModal(false)}><X className="w-4 h-4" /></button></div>
            {accTab === 'invoices' && (
              <form onSubmit={(e) => {
                e.preventDefault();
                const disc = (Number(newInv.discountPct) || 0) / 100;
                const cleanItems = newInv.items.map((it) => ({ desc: it.desc || 'دفعة أعمال', qty: Number(it.qty) || 1, price: +((Number(it.price) || 0) * (1 - disc)).toFixed(2) }));
                const autoId = newInv.invNo.trim() || `INV-${String(invoices.length + 1).padStart(6, '0')}`;
                setInvoices((p) => [{ id: autoId, date: newInv.date, dueDate: newInv.dueDate, orderNo: newInv.orderNo, terms: newInv.terms, project: newInv.project, client: newInv.client, status: newInv.status, notes: newInv.notes, attachmentName: newInv.attachmentName, attachmentData: newInv.attachmentData, items: cleanItems }, ...p]);
                setNewInv({ date: new Date().toISOString().slice(0, 10), dueDate: new Date().toISOString().slice(0, 10), invNo: '', orderNo: '', terms: 'المستحق عند الاستلام', project: '', client: '', status: 'مدفوعة', discountPct: 0, notes: '', attachmentName: '', attachmentData: '', items: [{ desc: '', qty: 1, price: 0 }] });
                setShowNewModal(false);
              }} className="space-y-3 text-xs max-h-[75vh] overflow-hidden px-1">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <div><label className="font-bold text-slate-600 block mb-1">اسم العميل *</label><input type="text" required placeholder="اسم العميل أو المالك" value={newInv.client} onChange={(e) => setNewInv({ ...newInv, client: e.target.value })} className="w-full p-2 rounded-xl border font-bold" /></div>
                  <div><label className="font-bold text-slate-600 block mb-1">رقم الفاتورة</label><input type="text" placeholder={`INV-${String(invoices.length + 1).padStart(6, '0')}`} value={newInv.invNo} onChange={(e) => setNewInv({ ...newInv, invNo: e.target.value })} className="w-full p-2 rounded-xl border font-mono font-bold" /></div>
                  <div><label className="font-bold text-slate-600 block mb-1">رقم الطلب / الدفعة</label><input type="text" placeholder="مثال: دفعة رقم 6 سقف الأرضي" value={newInv.orderNo} onChange={(e) => setNewInv({ ...newInv, orderNo: e.target.value })} className="w-full p-2 rounded-xl border font-bold" /></div>
                  <div><label className="font-bold text-slate-600 block mb-1">المشروع</label><select value={newInv.project} onChange={(e) => { const f = projects.find((x) => x.name === e.target.value); setNewInv({ ...newInv, project: e.target.value, client: f ? f.client : newInv.client }); }} className="w-full p-2 rounded-xl border font-bold bg-white"><option value="">-- اختر المشروع --</option>{projects.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}</select></div>
                  <div><label className="font-bold text-slate-600 block mb-1">تاريخ الفاتورة</label><input type="date" value={newInv.date} onChange={(e) => setNewInv({ ...newInv, date: e.target.value })} className="w-full p-2 rounded-xl border font-bold" /></div>
                  <div><label className="font-bold text-slate-600 block mb-1">تاريخ الاستحقاق</label><input type="date" value={newInv.dueDate} onChange={(e) => setNewInv({ ...newInv, dueDate: e.target.value })} className="w-full p-2 rounded-xl border font-bold" /></div>
                </div>
                <div className="border rounded-2xl overflow-hidden">
                  <div className="bg-slate-100 px-3 py-2 font-black flex justify-between items-center"><span>جدول العنصر</span><button type="button" onClick={() => setNewInv({ ...newInv, items: [...newInv.items, { desc: '', qty: 1, price: 0 }] })} className="text-blue-700 font-black">+ Add New Row</button></div>
                  <div className="p-2 space-y-2 bg-slate-50">
                    {newInv.items.map((it, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-1.5 items-center">
                        <input type="text" required placeholder="تفاصيل العنصر" value={it.desc} onChange={(e) => { const a = [...newInv.items]; a[idx].desc = e.target.value; setNewInv({ ...newInv, items: a }); }} className="col-span-6 p-1.5 rounded-lg border bg-white font-bold" />
                        <input type="number" step="0.01" required placeholder="الكمية" value={it.qty} onChange={(e) => { const a = [...newInv.items]; a[idx].qty = Number(e.target.value); setNewInv({ ...newInv, items: a }); }} className="col-span-2 p-1.5 rounded-lg border bg-white text-center font-bold" />
                        <input type="number" step="0.01" required placeholder="السعر" value={it.price || ''} onChange={(e) => { const a = [...newInv.items]; a[idx].price = Number(e.target.value); setNewInv({ ...newInv, items: a }); }} className="col-span-3 p-1.5 rounded-lg border bg-white text-center font-bold" />
                        <button type="button" onClick={() => newInv.items.length > 1 && setNewInv({ ...newInv, items: newInv.items.filter((_, j) => j !== idx) })} className="col-span-1 text-rose-500 font-black text-center">X</button>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center bg-blue-50/60 p-3 rounded-2xl border border-blue-100">
                  <div>
                    <label className="font-black text-blue-950 block mb-1">إرفاق ملف الفاتورة (PDF / صورة)</label>
                    <input type="file" accept="image/*,.pdf" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => setNewInv((pv) => ({ ...pv, attachmentName: f.name, attachmentData: String(r.result) })); r.readAsDataURL(f); }} className="text-[11px] w-full" />
                  </div>
                  <div className="space-y-1 text-left">
                    <div className="flex justify-between"><span>المجموع الفرعي:</span><b>{newInv.items.reduce((a, b) => a + Number(b.qty) * Number(b.price), 0).toLocaleString()} SAR</b></div>
                    <div className="flex justify-between items-center"><span>خصم %:</span><input type="number" min="0" max="100" value={newInv.discountPct} onChange={(e) => setNewInv({ ...newInv, discountPct: Number(e.target.value) })} className="w-16 p-1 rounded border text-center bg-white font-bold" /></div>
                    <div className="flex justify-between text-sm font-black text-emerald-800 border-t pt-1"><span>الإجمالي:</span><span>{+(newInv.items.reduce((a, b) => a + Number(b.qty) * Number(b.price), 0) * (1 - (Number(newInv.discountPct) || 0) / 100) * 1.15).toFixed(2).toLocaleString()} SAR</span></div>
                  </div>
                </div>
                <button type="submit" className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-black">حفظ وإصدار الفاتورة</button>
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
                  id: newBill.billNo.trim() || `BILL-${Date.now().toString().slice(-4)}`,
                  date: newBill.date,
                  dueDate: newBill.dueDate,
                  terms: newBill.terms,
                  project: newBill.project,
                  supplier: newBill.supplier,
                  desc: summaryDesc,
                  items: newBill.items,
                  netAmount: +afterDisc.toFixed(2),
                  vatAmount: vat,
                  attachmentName: newBill.attachmentName,
                  attachmentData: newBill.attachmentData
                }, ...p]);
                setNewBill({ date: new Date().toISOString().slice(0, 10), dueDate: new Date().toISOString().slice(0, 10), billNo: '', terms: 'المستحق عند الاستلام', project: '', supplier: '', discountPct: 0, attachmentName: '', attachmentData: '', items: [{ desc: '', qty: 1, price: 0 }] });
                setShowNewModal(false);
              }} className="space-y-3 text-xs max-h-[75vh] overflow-hidden px-1">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">اسم المورد *</label>
                    <input type="text" list="zoho-v-list" required placeholder="اختر أو اكتب اسم المورد" value={newBill.supplier} onChange={(e) => setNewBill({ ...newBill, supplier: e.target.value })} className="w-full p-2 rounded-xl border font-bold" />
                    <datalist id="zoho-v-list">{vendors.map((v) => <option key={v.id} value={v.name} />)}</datalist>
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">رقم فاتورة الشراء</label>
                    <input type="text" placeholder="INV-9042" value={newBill.billNo} onChange={(e) => setNewBill({ ...newBill, billNo: e.target.value })} className="w-full p-2 rounded-xl border font-mono font-bold" />
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">تاريخ الفاتورة</label>
                    <input type="date" value={newBill.date} onChange={(e) => setNewBill({ ...newBill, date: e.target.value })} className="w-full p-2 rounded-xl border font-bold" />
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">تاريخ الاستحقاق</label>
                    <input type="date" value={newBill.dueDate} onChange={(e) => setNewBill({ ...newBill, dueDate: e.target.value })} className="w-full p-2 rounded-xl border font-bold" />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">شروط الدفع</label>
                    <select value={newBill.terms} onChange={(e) => setNewBill({ ...newBill, terms: e.target.value })} className="w-full p-2 rounded-xl border font-bold bg-white">
                      <option value="المستحق عند الاستلام">المستحق عند الاستلام</option>
                      <option value="آجل 15 يوم">آجل 15 يوم</option>
                      <option value="آجل 30 يوم">آجل 30 يوم</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">المشروع</label>
                    <select value={newBill.project} onChange={(e) => setNewBill({ ...newBill, project: e.target.value })} className="w-full p-2 rounded-xl border font-bold bg-white">
                      <option value="">-- عام --</option>
                      {projects.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
                    </select>
                  </div>
                </div>
                <div className="border rounded-2xl overflow-hidden">
                  <div className="bg-slate-100 px-3 py-2 font-black flex justify-between items-center">
                    <span>جدول العناصر</span>
                    <button type="button" onClick={() => setNewBill({ ...newBill, items: [...newBill.items, { desc: '', qty: 1, price: 0 }] })} className="text-blue-700 font-black">+ Add New Row</button>
                  </div>
                  <div className="p-2 space-y-2 bg-slate-50">
                    {newBill.items.map((it, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-1.5 items-center">
                        <input type="text" required placeholder="العنصر / المادة" value={it.desc} onChange={(e) => { const arr = [...newBill.items]; arr[idx].desc = e.target.value; setNewBill({ ...newBill, items: arr }); }} className="col-span-6 p-1.5 rounded-lg border bg-white font-bold" />
                        <input type="number" step="0.01" required placeholder="الكمية" value={it.qty} onChange={(e) => { const arr = [...newBill.items]; arr[idx].qty = Number(e.target.value); setNewBill({ ...newBill, items: arr }); }} className="col-span-2 p-1.5 rounded-lg border bg-white text-center font-bold" />
                        <input type="number" step="0.01" required placeholder="السعر" value={it.price || ''} onChange={(e) => { const arr = [...newBill.items]; arr[idx].price = Number(e.target.value); setNewBill({ ...newBill, items: arr }); }} className="col-span-3 p-1.5 rounded-lg border bg-white text-center font-bold" />
                        <button type="button" onClick={() => newBill.items.length > 1 && setNewBill({ ...newBill, items: newBill.items.filter((_, j) => j !== idx) })} className="col-span-1 text-rose-500 font-black text-center">X</button>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center bg-blue-50/60 p-3 rounded-2xl border border-blue-100">
                  <div>
                    <label className="font-black text-blue-950 block mb-1">إرفاق ملف الفاتورة (PDF / صورة)</label>
                    <input type="file" accept="image/*,.pdf" onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const reader = new FileReader();
                      reader.onload = () => setNewBill((prev) => ({ ...prev, attachmentName: f.name, attachmentData: String(reader.result) }));
                      reader.readAsDataURL(f);
                    }} className="text-[11px] w-full" />
                    {newBill.attachmentName && <div className="text-[10px] text-emerald-700 font-bold mt-1 flex items-center gap-2"><span>✓ {newBill.attachmentName}</span><button type="button" onClick={() => setNewBill((pv) => ({ ...pv, attachmentName: '', attachmentData: '' }))} className="text-rose-600 underline font-black">✕ إلغاء الملف</button></div>}
                  </div>
                  <div className="space-y-1 text-left">
                    <div className="flex justify-between"><span>المجموع الفرعي:</span><b>{newBill.items.reduce((a, b) => a + Number(b.qty) * Number(b.price), 0).toLocaleString()} SAR</b></div>
                    <div className="flex justify-between items-center"><span>خصم %:</span><input type="number" min="0" max="100" value={newBill.discountPct} onChange={(e) => setNewBill({ ...newBill, discountPct: Number(e.target.value) })} className="w-16 p-1 rounded border text-center bg-white font-bold" /></div>
                    <div className="flex justify-between text-sm font-black text-emerald-800 border-t pt-1"><span>الإجمالي:</span><span>{+(newBill.items.reduce((a, b) => a + Number(b.qty) * Number(b.price), 0) * (1 - (Number(newBill.discountPct) || 0) / 100) * 1.15).toFixed(2).toLocaleString()} SAR</span></div>
                  </div>
                </div>
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl font-black shadow">حفظ فاتورة الشراء</button>
              </form>
            )}
            {accTab === 'vendors' && <form onSubmit={(e) => { e.preventDefault(); setVendors((p) => [{ id: Date.now(), ...newVendor }, ...p]); setShowNewModal(false); }} className="space-y-2.5 text-xs"><input type="text" required placeholder="اسم المورد" value={newVendor.name} onChange={(e) => setNewVendor({ ...newVendor, name: e.target.value })} className="w-full p-2.5 rounded-xl border" /><input type="text" placeholder="الرقم الضريبي" value={newVendor.vat} onChange={(e) => setNewVendor({ ...newVendor, vat: e.target.value })} className="w-full p-2.5 rounded-xl border" /><input type="text" placeholder="رقم الجوال" value={newVendor.phone} onChange={(e) => setNewVendor({ ...newVendor, phone: e.target.value })} className="w-full p-2.5 rounded-xl border" /><button type="submit" className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-black">حفظ المورد</button></form>}
          </div>
        </div>
      )}
    </div>
  );
}
