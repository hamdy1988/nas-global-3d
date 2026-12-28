import React, { useState, useEffect } from 'react';
import { Plus, MoreVertical, Search, Printer, Trash2, FileText, Users, Briefcase, BarChart3, BookOpen, Home, X } from 'lucide-react';
import CoaLedger from './CoaLedger';

export default function AccountingPortal({ companyName, projects = [], payrollTotal = 0, subsPaidTotal = 0 }) {
  const [companyVat, setCompanyVat] = useState(() => localStorage.getItem('nas_company_vat') || '310489234500003');
  const [accTab, setAccTab] = useState(() => sessionStorage.getItem('nas_acc_tab') || 'home');
  const [showNewModal, setShowNewModal] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [invoices, setInvoices] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_acc_invoices_v1')) || []; } catch { return []; } });
  const [bills, setBills] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_acc_bills_v1')) || []; } catch { return []; } });
  const [vendors, setVendors] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_acc_vendors_v1')) || []; } catch { return []; } });
  const [vendorPayments, setVendorPayments] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_vendor_payments_v1')) || []; } catch { return []; } });
  const [coa, setCoa] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_acc_coa_v1')) || []; } catch { return []; } });
  const [journals, setJournals] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_acc_journals_v1')) || []; } catch { return []; } });
  const [coaCostFilter, setCoaCostFilter] = useState('All');
  const [selectedReportId, setSelectedReportId] = useState('pnl');
  const [newInv, setNewInv] = useState({ date: new Date().toISOString().slice(0, 10), project: '', client: '', status: 'Paid', desc: '', price: 0 });
  const [newBill, setNewBill] = useState({ date: new Date().toISOString().slice(0, 10), project: '', supplier: '', desc: '', netAmount: 0 });
  const [newVendor, setNewVendor] = useState({ name: '', vat: '', phone: '' });
  const [newPay, setNewPay] = useState({ date: new Date().toISOString().slice(0, 10), vendor: '', project: '', amount: 0, ref: '' });
  useEffect(() => { sessionStorage.setItem('nas_acc_tab', accTab); setShowNewModal(false); setShowMoreMenu(false); setSearchQuery(''); }, [accTab]);
  useEffect(() => { localStorage.setItem('nas_company_vat', companyVat); }, [companyVat]);
  useEffect(() => { localStorage.setItem('nas_acc_invoices_v1', JSON.stringify(invoices)); }, [invoices]);
  useEffect(() => { localStorage.setItem('nas_acc_bills_v1', JSON.stringify(bills)); }, [bills]);
  useEffect(() => { localStorage.setItem('nas_acc_vendors_v1', JSON.stringify(vendors)); }, [vendors]);
  useEffect(() => { localStorage.setItem('nas_vendor_payments_v1', JSON.stringify(vendorPayments)); }, [vendorPayments]);
  useEffect(() => { localStorage.setItem('nas_acc_coa_v1', JSON.stringify(coa)); }, [coa]);
  useEffect(() => { localStorage.setItem('nas_acc_journals_v1', JSON.stringify(journals)); }, [journals]);

  const calcInvTotals = (inv) => { const net = (inv.items || []).reduce((s, it) => s + Number(it.qty) * Number(it.price), 0); const vat = +(net * 0.15).toFixed(2); return { net, vat, total: +(net + vat).toFixed(2) }; };
  const totalSalesNet = invoices.reduce((s, i) => s + calcInvTotals(i).net, 0);
  const totalSalesVat = invoices.reduce((s, i) => s + calcInvTotals(i).vat, 0);
  const totalUnpaidInvoices = invoices.filter((i) => i.status !== 'Paid' && i.status !== '\u0645\u062f\u0641\u0648\u0639\u0629').reduce((s, i) => s + calcInvTotals(i).total, 0);
  const totalBillsNet = bills.reduce((s, b) => s + Number(b.netAmount), 0);
  const totalBillsVat = bills.reduce((s, b) => s + Number(b.vatAmount), 0);
  const totalAllPaidToVendors = vendorPayments.reduce((s, p) => s + Number(p.amount), 0);
  const totalUnpaidBills = Math.max(0, +(totalBillsNet + totalBillsVat - totalAllPaidToVendors).toFixed(2));
  const netVatPayable = +(totalSalesVat - totalBillsVat).toFixed(2);
  const netCompanyProfit = +(totalSalesNet - totalBillsNet - Number(payrollTotal) - Number(subsPaidTotal)).toFixed(2);
  const getVendorTotalBilled = (vName) => bills.filter((b) => b.supplier === vName).reduce((a, b) => a + Number(b.netAmount) + Number(b.vatAmount), 0);
  const getVendorTotalPaid = (vName) => vendorPayments.filter((p) => p.vendor === vName).reduce((a, p) => a + Number(p.amount), 0);
  const getAccountStats = (code) => {
    const base = coa.find((c) => c.code === code) || { balance: 0, type: '\u0627\u0644\u0623\u0635\u0648\u0644' };
    let debit = 0, credit = 0;
    const matchCC = (cc) => coaCostFilter === 'All' || coaCostFilter === '\u0627\u0644\u0643\u0644' || (cc || '\u0627\u0644\u0625\u062f\u0627\u0631\u0629 \u0627\u0644\u0639\u0627\u0645\u0629') === coaCostFilter;
    if (code === '4101') invoices.filter((i) => matchCC(i.project)).forEach((i) => { credit += calcInvTotals(i).net; });
    if (code === '5101') bills.filter((b) => matchCC(b.project)).forEach((b) => { debit += Number(b.netAmount); });
    journals.filter((j) => matchCC(j.costCenter)).forEach((j) => { if (j.debitCode === code) debit += Number(j.amount); if (j.creditCode === code) credit += Number(j.amount); });
    const isDebit = base.type === '\u0627\u0644\u0623\u0635\u0648\u0644' || base.type === '\u0627\u0644\u0645\u0635\u0631\u0648\u0641\u0627\u062a';
    return { debit: +debit.toFixed(2), credit: +credit.toFixed(2), closing: +((coaCostFilter === 'All' || coaCostFilter === '\u0627\u0644\u0643\u0644' ? Number(base.balance) : 0) + (isDebit ? debit - credit : credit - debit)).toFixed(2) };
  };
  const importCOACSV = (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader();
    r.onload = (ev) => {
      const lines = String(ev.target.result).split('\n').map((l) => l.trim()).filter(Boolean); if (lines.length < 2) return;
      const h = lines[0].split(/[;,\t]/).map((x) => x.replace(/^"|"$/g, '').trim());
      const nI = h.findIndex((x) => x.includes('\u0627\u0633\u0645 \u0627\u0644\u062d\u0633\u0627\u0628') || x.toLowerCase().includes('account name'));
      const cI = h.findIndex((x) => x.includes('\u0631\u0645\u0632') || x.includes('\u0631\u0642\u0645') || x.toLowerCase().includes('code'));
      const tI = h.findIndex((x) => x.includes('\u0646\u0648\u0639') || x.toLowerCase().includes('type'));
      const parsed = lines.slice(1).map((line, i) => { const c = line.split(/[;,\t]/).map((x) => x.replace(/^"|"$/g, '').trim()); const nm = nI !== -1 ? c[nI] : (c[1] || c[0]); return nm ? { code: (cI !== -1 && c[cI]) ? c[cI] : String(1000 + i), name: nm, type: tI !== -1 ? (c[tI] || '\u0627\u0644\u0623\u0635\u0648\u0644') : '\u0627\u0644\u0623\u0635\u0648\u0644', balance: 0 } : null; }).filter(Boolean);
      if (parsed.length) { setCoa(parsed); alert('Imported ' + parsed.length + ' accounts'); }
    };
    r.readAsText(f, 'UTF-8'); e.target.value = '';
  };
  const exportCOAExcel = () => { const rows = coa.map((c) => `<tr><td>${c.code}</td><td>${c.name}</td><td>${c.type}</td><td>${getAccountStats(c.code).closing}</td></tr>`).join(''); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([`<html dir="rtl"><meta charset="utf-8"/><body><table border="1">${rows}</table></body></html>`], { type: 'application/vnd.ms-excel' })); a.download = 'Zoho_Export.xls'; a.click(); };
  const printTaxInvoice = (inv) => { const { vat, total } = calcInvTotals(inv); const enc = new TextEncoder(); const fields = [[1, companyName], [2, companyVat], [3, `${inv.date}T12:00:00Z`], [4, total.toFixed(2)], [5, vat.toFixed(2)]]; const chunks = []; for (const [t, v] of fields) { const b = enc.encode(String(v)); chunks.push(t, b.length, ...b); } let bin = ''; for (const x of chunks) bin += String.fromCharCode(x); const qr = `https://qrserver.com{encodeURIComponent(btoa(bin))}`; const w = window.open('', '_blank'); w.document.write(`<html dir="rtl"><body style="font-family:Tahoma;padding:15mm"><h2>${companyName} (${companyVat})</h2><img src="${qr}"/><p>${inv.id} - ${inv.client} - ${total} SAR</p><script>window.onload=function(){window.print();}</script></body></html>`); w.document.close(); };
  const NAV = [
    { id: 'home', label: '\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629', icon: Home },
    { id: 'invoices', label: `\u0627\u0644\u0645\u0628\u064a\u0639\u0627\u062a (${invoices.length})`, icon: FileText },
    { id: 'bills', label: `\u0627\u0644\u0645\u0634\u062a\u0631\u064a\u0627\u062a (${bills.length})`, icon: Briefcase },
    { id: 'vendors', label: `\u0627\u0644\u0645\u0648\u0631\u062f\u0648\u0646 (${vendors.length})`, icon: Users },
    { id: 'coa', label: `\u0645\u062e\u0637\u0637 \u0627\u0644\u062d\u0633\u0627\u0628\u0627\u062a (${coa.length})`, icon: BookOpen },
    { id: 'reports', label: '\u0627\u0644\u062a\u0642\u0627\u0631\u064a\u0631', icon: BarChart3 }
  ];
  const curNav = NAV.find((n) => n.id === accTab) || NAV[0];
  return (
    <div className="bg-slate-50 rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col lg:flex-row min-h-[650px]">
      <aside className="w-full lg:w-60 bg-slate-900 text-slate-200 shrink-0 p-3 flex flex-col justify-between">
        <div className="space-y-1">
          <div className="px-3 py-2 border-b border-white/10 mb-2 flex justify-between items-center"><span className="font-black text-white text-sm">Books ERP</span><span className="text-[10px] text-amber-300 font-mono">15% VAT</span></div>
          {NAV.map((it) => { const Icon = it.icon; return (<button key={it.id} type="button" onClick={() => setAccTab(it.id)} className={`w-full text-right px-3 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2.5 ${accTab === it.id ? 'bg-blue-600 text-white shadow' : 'hover:bg-white/10 text-slate-300'}`}><Icon className="w-4 h-4 shrink-0" /><span>{it.label}</span></button>); })}
        </div>
        <div className="p-2.5 bg-white/5 rounded-2xl border border-white/10 mt-4"><input type="text" maxLength={15} value={companyVat} onChange={(e) => setCompanyVat(e.target.value)} className="w-full bg-slate-950 text-amber-300 font-mono text-xs font-bold px-2 py-1 rounded text-center" /></div>
      </aside>
      <div className="flex-1 flex flex-col bg-white min-w-0">
        <header className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-3"><h2 className="text-base font-black text-slate-900">{curNav.label}</h2>{['invoices', 'bills', 'vendors'].includes(accTab) && <input type="text" placeholder="بحث سريع..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs font-bold outline-none w-44" />}</div>
          <div className="flex items-center gap-2 relative">
            {['invoices', 'bills', 'vendors'].includes(accTab) && <button type="button" onClick={() => setShowNewModal(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-xs font-black">+ جديد</button>}
            <button type="button" onClick={() => setShowMoreMenu(!showMoreMenu)} className="p-2 rounded-lg border border-slate-200"><MoreVertical className="w-4 h-4" /></button>
            {showMoreMenu && <div className="absolute left-0 top-10 w-48 bg-white border rounded-2xl shadow-xl py-1.5 z-30 text-xs"><button type="button" onClick={() => { setAccTab('coa'); setShowMoreMenu(false); }} className="w-full text-right px-4 py-2 hover:bg-blue-50 font-bold">Zoho CSV Import</button><button type="button" onClick={() => { exportCOAExcel(); setShowMoreMenu(false); }} className="w-full text-right px-4 py-2 hover:bg-blue-50 font-bold">Export Excel</button></div>}
          </div>
        </header>
        <div className="p-5 flex-1 overflow-x-auto space-y-5">
          {accTab === 'home' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border rounded-2xl p-4 space-y-2"><div className="flex justify-between font-black text-sm"><span>إجمالي المستحقات (العملاء)</span><button onClick={() => { setAccTab('invoices'); setShowNewModal(true); }} className="text-xs text-blue-600">+ جديد</button></div><div className="text-2xl font-black text-blue-700">{totalUnpaidInvoices.toLocaleString()} SAR</div></div>
              <div className="border rounded-2xl p-4 space-y-2"><div className="flex justify-between font-black text-sm"><span>إجمالي الذمم الدائنة (الموردون)</span><button onClick={() => { setAccTab('bills'); setShowNewModal(true); }} className="text-xs text-blue-600">+ جديد</button></div><div className="text-2xl font-black text-amber-600">{totalUnpaidBills.toLocaleString()} SAR</div></div>
            </div>
          )}
          {accTab === 'invoices' && (
            <table className="w-full text-xs text-right border-collapse">
              <thead><tr className="bg-slate-50 border-y text-slate-600"><th className="p-3">التاريخ</th><th className="p-3">رقم الفاتورة</th><th className="p-3">العميل</th><th className="p-3">المشروع</th><th className="p-3 text-center">الإجمالي</th><th className="p-3 text-center">QR PDF</th><th className="p-3 text-center">حذف</th></tr></thead>
              <tbody className="divide-y">{invoices.filter((i) => i.client.includes(searchQuery) || i.id.includes(searchQuery)).map((inv) => { const t = calcInvTotals(inv); return (<tr key={inv.id} className="hover:bg-blue-50/40"><td className="p-3 font-mono">{inv.date}</td><td className="p-3 font-mono font-bold text-blue-700">{inv.id}</td><td className="p-3 font-bold">{inv.client}</td><td className="p-3">{inv.project || '-'}</td><td className="p-3 text-center font-black">{t.total.toLocaleString()} SAR</td><td className="p-3 text-center"><button onClick={() => printTaxInvoice(inv)} className="text-blue-700"><Printer className="w-4 h-4 mx-auto" /></button></td><td className="p-3 text-center"><button onClick={() => setInvoices((l) => l.filter((x) => x.id !== inv.id))} className="text-rose-500"><Trash2 className="w-4 h-4 mx-auto" /></button></td></tr>); })}</tbody>
            </table>
          )}
          {accTab === 'bills' && (
            <table className="w-full text-xs text-right border-collapse">
              <thead><tr className="bg-slate-50 border-y text-slate-600"><th className="p-3">التاريخ</th><th className="p-3">الفاتورة#</th><th className="p-3">المورد</th><th className="p-3">المشروع</th><th className="p-3">البيان</th><th className="p-3 text-center">الإجمالي</th><th className="p-3 text-center">حذف</th></tr></thead>
              <tbody className="divide-y">{bills.filter((b) => b.supplier.includes(searchQuery) || b.desc.includes(searchQuery)).map((b) => (<tr key={b.id} className="hover:bg-blue-50/40"><td className="p-3 font-mono">{b.date}</td><td className="p-3 font-mono font-bold text-blue-700">{b.id}</td><td className="p-3 font-bold">{b.supplier}</td><td className="p-3">{b.project || '-'}</td><td className="p-3">{b.desc}</td><td className="p-3 text-center font-black">{(Number(b.netAmount) + Number(b.vatAmount)).toLocaleString()} SAR</td><td className="p-3 text-center"><button onClick={() => setBills((l) => l.filter((x) => x.id !== b.id))} className="text-rose-500"><Trash2 className="w-4 h-4 mx-auto" /></button></td></tr>))}</tbody>
            </table>
          )}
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
          {accTab === 'coa' && <CoaLedger coa={coa} setCoa={setCoa} projects={projects} journals={journals} setJournals={setJournals} getAccountStats={getAccountStats} coaCostFilter={coaCostFilter} setCoaCostFilter={setCoaCostFilter} importCOACSV={importCOACSV} exportCOAExcel={exportCOAExcel} />}
          {accTab === 'reports' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2 border-b pb-3">{[{ id: 'pnl', name: 'Profit & Loss' }, { id: 'bs', name: 'Balance Sheet' }, { id: 'proj', name: 'Project Profit' }, { id: 'vat', name: 'VAT 15%' }].map((r) => (<button key={r.id} onClick={() => setSelectedReportId(r.id)} className={`px-3.5 py-2 rounded-lg text-xs font-black ${selectedReportId === r.id ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}>{r.name}</button>))}</div>
              {selectedReportId === 'pnl' && <div className="p-4 border rounded-2xl text-sm space-y-2"><div>Revenue: <b>{totalSalesNet.toLocaleString()} SAR</b></div><div>Bills: <b>-{totalBillsNet.toLocaleString()} SAR</b></div><div>Payroll & Subs: <b>-{(Number(payrollTotal) + Number(subsPaidTotal)).toLocaleString()} SAR</b></div><div className="text-emerald-700 font-black">Net Profit: {netCompanyProfit.toLocaleString()} SAR</div></div>}
              {selectedReportId === 'bs' && <div className="p-4 border rounded-2xl text-sm space-y-2"><div>Receivables: <b>{totalUnpaidInvoices.toLocaleString()} SAR</b></div><div>Payables: <b>{totalUnpaidBills.toLocaleString()} SAR</b></div><div className="text-blue-900 font-black">Retained Earnings: {netCompanyProfit.toLocaleString()} SAR</div></div>}
              {selectedReportId === 'proj' && <table className="w-full text-xs text-right border-collapse"><thead><tr className="bg-slate-50 border-y"><th className="p-2">Project</th><th className="p-2">Revenue</th><th className="p-2">Cost</th><th className="p-2">Profit</th></tr></thead><tbody>{projects.map((p) => { const r = invoices.filter((i) => i.project === p.name).reduce((a, b) => a + calcInvTotals(b).net, 0); const c = bills.filter((b) => b.project === p.name).reduce((a, b) => a + Number(b.netAmount), 0); return (<tr key={p.id}><td className="p-2 font-bold">{p.name}</td><td className="p-2">{r.toLocaleString()}</td><td className="p-2">{c.toLocaleString()}</td><td className="p-2 font-black text-emerald-700">{(r - c).toLocaleString()}</td></tr>); })}</tbody></table>}
              {selectedReportId === 'vat' && <div className="p-4 border rounded-2xl text-sm space-y-2"><div>Output VAT: <b>{totalSalesVat.toLocaleString()} SAR</b></div><div>Input VAT: <b>-{totalBillsVat.toLocaleString()} SAR</b></div><div className="text-amber-700 font-black">Net VAT: {netVatPayable.toLocaleString()} SAR</div></div>}
            </div>
          )}
        </div>
      </div>
      {showNewModal && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 space-y-3 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-2"><h3 className="font-black text-sm">+ إضافة سجل جديد</h3><button onClick={() => setShowNewModal(false)}><X className="w-4 h-4" /></button></div>
            {accTab === 'invoices' && <form onSubmit={(e) => { e.preventDefault(); setInvoices((p) => [{ id: `INV-${Date.now().toString().slice(-4)}`, ...newInv, items: [{ desc: newInv.desc || 'مستخلص', qty: 1, price: Number(newInv.price) }] }, ...p]); setShowNewModal(false); }} className="space-y-2.5 text-xs"><select value={newInv.project} onChange={(e) => setNewInv({ ...newInv, project: e.target.value })} className="w-full p-2.5 rounded-xl border"><option value="">-- اختر المشروع --</option>{projects.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}</select><input type="text" required placeholder="اسم العميل" value={newInv.client} onChange={(e) => setNewInv({ ...newInv, client: e.target.value })} className="w-full p-2.5 rounded-xl border" /><input type="text" required placeholder="البيان" value={newInv.desc} onChange={(e) => setNewInv({ ...newInv, desc: e.target.value })} className="w-full p-2.5 rounded-xl border" /><input type="number" required placeholder="المبلغ قبل الضريبة" value={newInv.price || ''} onChange={(e) => setNewInv({ ...newInv, price: Number(e.target.value) })} className="w-full p-2.5 rounded-xl border" /><button type="submit" className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-black">حفظ الفاتورة</button></form>}
            {accTab === 'bills' && <form onSubmit={(e) => { e.preventDefault(); const net = Number(newBill.netAmount); setBills((p) => [{ id: `BILL-${Date.now().toString().slice(-4)}`, ...newBill, netAmount: net, vatAmount: +(net * 0.15).toFixed(2) }, ...p]); setShowNewModal(false); }} className="space-y-2.5 text-xs"><select required value={newBill.supplier} onChange={(e) => setNewBill({ ...newBill, supplier: e.target.value })} className="w-full p-2.5 rounded-xl border"><option value="">-- اختر المورد --</option>{vendors.map((v) => <option key={v.id} value={v.name}>{v.name}</option>)}</select><select value={newBill.project} onChange={(e) => setNewBill({ ...newBill, project: e.target.value })} className="w-full p-2.5 rounded-xl border"><option value="">-- المشروع --</option>{projects.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}</select><input type="text" required placeholder="المادة / البيان" value={newBill.desc} onChange={(e) => setNewBill({ ...newBill, desc: e.target.value })} className="w-full p-2.5 rounded-xl border" /><input type="number" required placeholder="المبلغ قبل الضريبة" value={newBill.netAmount || ''} onChange={(e) => setNewBill({ ...newBill, netAmount: Number(e.target.value) })} className="w-full p-2.5 rounded-xl border" /><button type="submit" className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-black">حفظ الفاتورة</button></form>}
            {accTab === 'vendors' && <form onSubmit={(e) => { e.preventDefault(); setVendors((p) => [{ id: Date.now(), ...newVendor }, ...p]); setShowNewModal(false); }} className="space-y-2.5 text-xs"><input type="text" required placeholder="اسم المورد" value={newVendor.name} onChange={(e) => setNewVendor({ ...newVendor, name: e.target.value })} className="w-full p-2.5 rounded-xl border" /><input type="text" placeholder="الرقم الضريبي" value={newVendor.vat} onChange={(e) => setNewVendor({ ...newVendor, vat: e.target.value })} className="w-full p-2.5 rounded-xl border" /><input type="text" placeholder="رقم الجوال" value={newVendor.phone} onChange={(e) => setNewVendor({ ...newVendor, phone: e.target.value })} className="w-full p-2.5 rounded-xl border" /><button type="submit" className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-black">حفظ المورد</button></form>}
          </div>
        </div>
      )}
    </div>
  );
}
