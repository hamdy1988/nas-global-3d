import ExecutiveDashboard from './ExecutiveDashboard';
import AccountingPortal from './AccountingPortal';
﻿import React, { useState, useEffect } from 'react';
import { Users, DollarSign, Trash2, Download, Lock, Briefcase, Receipt, KeyRound } from 'lucide-react';

const INIT_STAFF = [
  { id: 1, name: 'أحمد العتيبي', role: 'مدير مشاريع', dept: 'الإدارة', site: 'المكتب الرئيسي', iqama: '2458910234', expiry: '2027-05-15', basic: 8500, allowance: 1500, overtime: 0, deduction: 0 },
  { id: 2, name: 'محمود السيد', role: 'محاسب مالي', dept: 'الإدارة', site: 'المكتب الرئيسي', iqama: '2390128475', expiry: '2027-01-12', basic: 5500, allowance: 1000, overtime: 200, deduction: 0 },
  { id: 3, name: 'سارة القحطاني', role: 'منسق عقود ومشتريات', dept: 'الإدارة', site: 'المكتب الرئيسي', iqama: '1089234712', expiry: '2029-08-20', basic: 6000, allowance: 1200, overtime: 0, deduction: 0 },
  { id: 4, name: 'محمد خان', role: 'فورمان / مراقب عمال', dept: 'عمال المواقع', site: 'مشروع فيلا العزيزية - الخبر', iqama: '2411223344', expiry: '2027-01-10', basic: 3200, allowance: 600, overtime: 450, deduction: 200 },
  { id: 5, name: 'راجيش كومار', role: 'نجار مسلح', dept: 'عمال المواقع', site: 'مشروع فيلا العزيزية - الخبر', iqama: '2455667788', expiry: '2026-12-20', basic: 2200, allowance: 400, overtime: 300, deduction: 0 },
  { id: 6, name: 'طارق حسين', role: 'حداد مسلح', dept: 'عمال المواقع', site: 'مشروع دوبلكسات الشاطئ - الدمام', iqama: '2499887766', expiry: '2027-06-18', basic: 2300, allowance: 400, overtime: 350, deduction: 150 }
];

const INIT_PROJ = [
  {
    id: 101, name: 'مشروع فيلا العزيزية - الخبر', client: 'أ. خالد الدوسري', contractValue: 1450000, progress: 65,
    milestones: [
      { title: 'الدفعة 1 (توقيع العقد والحفر 20%)', amount: 290000, paid: true },
      { title: 'الدفعة 2 (صب سقف الأرضي 25%)', amount: 362500, paid: true },
      { title: 'الدفعة 3 (إنهاء العظم والبلوك 25%)', amount: 362500, paid: true },
      { title: 'الدفعة 4 (اللياسة والبلاط 20%)', amount: 290000, paid: false },
      { title: 'الدفعة 5 (التشطيب والتسليم 10%)', amount: 145000, paid: false }
    ]
  },
  {
    id: 102, name: 'مشروع دوبلكسات الشاطئ - الدمام', client: 'مجموعة الشرقية العقارية', contractValue: 2200000, progress: 45,
    milestones: [
      { title: 'الدفعة 1 (توقيع العقد والحفر 20%)', amount: 440000, paid: true },
      { title: 'الدفعة 2 (صب سقف الأرضي 25%)', amount: 550000, paid: true },
      { title: 'الدفعة 3 (إنهاء العظم والبلوك 25%)', amount: 550000, paid: false },
      { title: 'الدفعة 4 (اللياسة والبلاط 20%)', amount: 440000, paid: false },
      { title: 'الدفعة 5 (التشطيب والتسليم 10%)', amount: 220000, paid: false }
    ]
  }
];

const INIT_EXP = [
  { id: 201, date: '2026-12-25', site: 'مشروع فيلا العزيزية - الخبر', item: 'توريد 15 طن حديد سابك (16 مم)', supplier: 'مصنع الراجحي للحديد', amount: 44250 },
  { id: 202, date: '2026-12-27', site: 'مشروع دوبلكسات الشاطئ - الدمام', item: 'خرسانة جاهزة صبة سقف الأرضي (45 م³)', supplier: 'خرسانة الشرقية', amount: 21825 }
];

const INIT_SUBS = [
  {
    id: 301, name: 'مؤسسة النور للكهرباء', trade: 'كهربائي', site: 'مشروع فيلا العزيزية - الخبر', totalAgreed: 45000,
    payments: [
      { title: 'دفعة 1 (تأسيس الدور الأرضي)', date: '2026-11-15', amount: 15000, paid: true },
      { title: 'دفعة 2 (تأسيس الدور الأول)', date: '2026-12-10', amount: 10000, paid: true },
      { title: 'دفعة 3 (سحب الأسلاك والطبلون)', date: '2027-01-15', amount: 20000, paid: false }
    ]
  },
  {
    id: 302, name: 'مقاول سباكة - أبو أحمد', trade: 'سباك', site: 'مشروع فيلا العزيزية - الخبر', totalAgreed: 38000,
    payments: [
      { title: 'دفعة 1 (تأسيس الصرف والمجاري)', date: '2026-11-20', amount: 20000, paid: true },
      { title: 'دفعة 2 (تمديد الحراري والاختبار)', date: '2027-01-20', amount: 18000, paid: false }
    ]
  }
];
const INIT_STEEL_CLAIM = {
  date: '2026-10-26',
  project: 'كمبوند سكنى ملك المكرم / عبدالله الغامدى',
  stage: 'تغيير سعر الحديد فى مرحلة حديد سقف الدور الارضى',
  clientName: 'عبدالله الغامدى',
  landDetails: 'القطعة رقم 1,2,3,4 بحي الراكة الجنوبية مخطط رقم 38/2 بلك رقم 284 بمدينة الخبر',
  tolerancePct: 10,
  vatPct: 15,
  managerName: 'م/ وائل حمدي',
      rows: [
    { dia: 'حديد 8 ملم', qty: 0, contractPrice: 0, currentPrice: 0 },
    { dia: 'حديد 10 ملم', qty: 0, contractPrice: 0, currentPrice: 0 },
    { dia: 'حديد 12 ملم', qty: 0, contractPrice: 0, currentPrice: 0 },
    { dia: 'حديد 14 ملم', qty: 0, contractPrice: 0, currentPrice: 0 },
    { dia: 'حديد 16 ملم', qty: 0, contractPrice: 0, currentPrice: 0 },
    { dia: 'حديد 18 ملم', qty: 0, contractPrice: 0, currentPrice: 0 },
    { dia: 'حديد 20 ملم', qty: 0, contractPrice: 0, currentPrice: 0 },
    { dia: 'حديد 25 ملم', qty: 0, contractPrice: 0, currentPrice: 0 }
  ]
};

export default function HRPortal({ onClose, companyName }) {
  const [adminPin, setAdminPin] = useState(() => localStorage.getItem('nas_admin_pin') || '2026');
  const [pinInput, setPinInput] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(() => sessionStorage.getItem('nas_hr_unlocked') === '1');
  useEffect(() => { sessionStorage.setItem('nas_hr_unlocked', isUnlocked ? '1' : '0'); }, [isUnlocked]);
  const [activeTab, setActiveTab] = useState(() => sessionStorage.getItem('nas_hr_tab') || 'dashboard');
  useEffect(() => { sessionStorage.setItem('nas_hr_tab', activeTab); }, [activeTab]);
  const [staff, setStaff] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_hr_staff_v2')) || INIT_STAFF; } catch { return INIT_STAFF; } });
  const [projects, setProjects] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_hr_projects_v2')) || INIT_PROJ; } catch { return INIT_PROJ; } });
  const [expenses, setExpenses] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_hr_expenses_v2')) || INIT_EXP; } catch { return INIT_EXP; } });
  const [subs, setSubs] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_hr_subs_v2')) || INIT_SUBS; } catch { return INIT_SUBS; } });
  const [steelClaim, setSteelClaim] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('nas_steel_claim_v2'));
      const map = JSON.parse(localStorage.getItem('nas_steel_claims_map_v2') || '{}');
      const active = (saved && saved.project && map[saved.project]) ? map[saved.project] : (saved || INIT_STEEL_CLAIM);
      if (active.rows && !active.rows.some((r) => r.dia.includes('20'))) {
        active.rows = [...active.rows, { dia: 'حديد 20 ملم', qty: 0, contractPrice: 2280, currentPrice: 2850 }, { dia: 'حديد 25 ملم', qty: 0, contractPrice: 2280, currentPrice: 2850 }];
      }
      return active;
    } catch {
      return INIT_STEEL_CLAIM;
    }
  });
  const [filterDept, setFilterDept] = useState('الكل');
  const [searchTerm, setSearchTerm] = useState('');
  const [newEmp, setNewEmp] = useState({ name: '', role: '', dept: 'عمال المواقع', site: '', iqama: '', expiry: '2027-08-01', basic: 1800, allowance: 300, overtime: 0, deduction: 0 });
  const [newProj, setNewProj] = useState({ name: '', client: '', contractValue: 0, progress: 10 });
  const [newExp, setNewExp] = useState({ date: new Date().toISOString().slice(0, 10), site: '', item: '', supplier: '', amount: 0 });
  const [newSub, setNewSub] = useState({ name: '', trade: 'كهربائي', site: '', totalAgreed: 0, paid: 0, notes: '' });

  useEffect(() => { document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = ''; }; }, []);
  useEffect(() => { localStorage.setItem('nas_hr_staff_v2', JSON.stringify(staff)); }, [staff]);
  useEffect(() => { localStorage.setItem('nas_hr_projects_v2', JSON.stringify(projects)); }, [projects]);
  useEffect(() => { localStorage.setItem('nas_hr_expenses_v2', JSON.stringify(expenses)); }, [expenses]);
  useEffect(() => { localStorage.setItem('nas_hr_subs_v2', JSON.stringify(subs)); }, [subs]);
  useEffect(() => { localStorage.setItem('nas_steel_claim_v1', JSON.stringify(steelClaim));
    if (steelClaim.project) { const m = JSON.parse(localStorage.getItem('nas_steel_claims_map') || '{}'); m[steelClaim.project] = steelClaim; localStorage.setItem('nas_steel_claims_map', JSON.stringify(m)); } if (steelClaim.project) { const m = JSON.parse(localStorage.getItem('nas_steel_claims_map') || '{}'); m[steelClaim.project] = steelClaim; localStorage.setItem('nas_steel_claims_map', JSON.stringify(m)); } }, [steelClaim]);

  const getIqamaStatus = (d) => {
    const diff = Math.ceil((new Date(d) - new Date()) / 86400000);
    if (diff < 0) return { label: `منتهية منذ ${Math.abs(diff)} يوم`, color: 'bg-rose-100 text-rose-800 border-rose-200', urgent: true };
    if (diff <= 30) return { label: `تنتهي خلال ${diff} يوم`, color: 'bg-amber-100 text-amber-800 border-amber-200', urgent: true };
    return { label: `سارية (${diff} يوم)`, color: 'bg-emerald-100 text-emerald-800 border-emerald-200', urgent: false };
  };

  const totalPayroll = staff.reduce((s, e) => s + (Number(e.basic) + Number(e.allowance) + Number(e.overtime) - Number(e.deduction)), 0);
  const urgentIqamas = staff.filter((e) => getIqamaStatus(e.expiry).urgent).length;
  const totalContracts = projects.reduce((s, p) => s + Number(p.contractValue), 0);
  const totalCollected = projects.reduce((s, p) => s + (p.milestones || []).filter((m) => m.paid).reduce((a, b) => a + Number(b.amount), 0), 0);
  const totalExpenses = expenses.reduce((s, x) => s + Number(x.amount), 0);
  const getSubPaid = (sb) => sb.payments ? sb.payments.filter((m) => m.paid).reduce((a, b) => a + Number(b.amount), 0) : Number(sb.paid || 0);
  const totalSubsPaid = subs.reduce((s, x) => s + getSubPaid(x), 0);

  const printSteelClaimPDF = () => {
    const calcRows = steelClaim.rows.map((r) => {
      const add10 = +(r.contractPrice * (steelClaim.tolerancePct / 100)).toFixed(2);
      const after10 = +(r.contractPrice + add10).toFixed(2);
      const diff = Math.max(0, +(r.currentPrice - after10).toFixed(2));
      const totalNoVat = +(r.qty * diff).toFixed(2);
      const totalWithVat = +(totalNoVat * (1 + steelClaim.vatPct / 100)).toFixed(2);
      return { ...r, add10, after10, diff, totalNoVat, totalWithVat };
    });
    const sumQty = +calcRows.reduce((a, b) => a + Number(b.qty), 0).toFixed(2);
    const sumNoVat = +calcRows.reduce((a, b) => a + b.totalNoVat, 0).toFixed(2);
    const sumWithVat = Math.round(calcRows.reduce((a, b) => a + b.totalWithVat, 0));
    const trs = calcRows.filter((r) => Number(r.qty) > 0 && r.diff > 0).map((r) => `<tr><td>${r.dia}</td><td>${r.qty}</td><td>${r.contractPrice}</td><td>${r.add10}</td><td>${r.after10}</td><td>${r.currentPrice}</td><td><b>${r.diff}</b></td><td>${r.totalNoVat}</td><td><b>${r.totalWithVat}</b></td></tr>`).join('');
    const w = window.open('', '_blank');
    w.document.write(`<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"/><title>مطالبة فرق سعر الحديد - ${steelClaim.clientName}</title>
    <style>
      body{font-family:'Traditional Arabic','Times New Roman',Tahoma,Arial,sans-serif;padding:30px 36px;color:#000;line-height:1.5;font-size:14px}
      .top-logo{text-align:left;margin-bottom:8px;min-height:48px}
      .date-line{text-align:right;font-weight:bold;font-size:15px;margin-bottom:6px}
      .center-title{text-align:center;font-weight:bold;font-size:17px;margin:6px 0 18px 0;line-height:1.6}
      .salutation{font-weight:bold;font-size:16px;margin-bottom:6px}
      table{width:100%;border-collapse:collapse;margin:14px 0;font-size:13px;text-align:center;font-family:Tahoma,Arial,sans-serif}
      th{background:#f1f5f9;color:#000;font-weight:bold;padding:7px 4px;border:1px solid #000}
      td{padding:6px 4px;border:1px solid #000}
      .total-row{background:#f8fafc;font-weight:bold;font-size:14px}
      .sig-block{display:flex;justify-content:space-between;margin-top:18px;font-weight:bold;font-size:14px;page-break-inside:avoid}
      @page{size:A4;margin:0}@media print{body{padding:12mm 16mm}}
    </style></head><body>
    <div class="top-logo"><img src="/logo.png" onerror="this.style.display='none'" style="height:95px;object-fit:contain" /></div>
    <div class="date-line">التاريخ : &nbsp; ${steelClaim.date}</div>
    <div class="center-title">
      <div>المشروع : ${steelClaim.project}</div>
      <div>( ${steelClaim.stage} )</div>
    </div>
    <div class="salutation">عناية المكرم / ${steelClaim.clientName} &nbsp;&nbsp;&nbsp;&nbsp; ............................................. المحترم</div>
    <div style="font-weight:bold;margin-bottom:4px">تحية طيبة وبعد :</div>
    <div style="font-weight:bold;font-size:16px">بالإشارة إلى المشروع الخاص بكم على ${steelClaim.landDetails} تم تغيير أسعار الحديد المتفق عليها في العقد وهي كالتالي :</div>
    <table>
      <thead><tr><th>قطر السيخ</th><th>الكمية</th><th>سعر التعاقد</th><th>الـ ${steelClaim.tolerancePct}% التغيير في أسعار المواد المذكورة في العقد</th><th>إجمالي سعر التعاقد بعد إضافة الـ ${steelClaim.tolerancePct}%</th><th>السعر الحالي للحديد</th><th>الفرق لصالح المؤسسة</th><th>الإجمالي بدون الضريبة</th><th>الإجمالي بعد إضافة الضريبة</th></tr></thead>
      <tbody>${trs}<tr class="total-row"><td>الإجمالي</td><td>${sumQty}</td><td></td><td></td><td></td><td></td><td></td><td>${sumNoVat.toLocaleString()}</td><td>${sumWithVat.toLocaleString()}</td></tr></tbody>
    </table>
    <div style="font-weight:bold;margin-top:12px">وبذلك يكون إجمالي الفرق في تغيير الحديد لـ ${steelClaim.stage} مبلغ وقدره ( ${sumWithVat.toLocaleString()} ريال ) شامل ضريبة القيمة المضافة .</div>
    <div class="sig-block">
      <div>مدير المشاريع<br/>${steelClaim.managerName}<br/>التاريخ : ${steelClaim.date}</div>
      <div style="padding-left:40px">الختم</div>
    </div>
    <script>window.onload=function(){window.print();}</script>
    </body></html>`);
    w.document.close();
  };

  
  const [savedNotice, setSavedNotice] = useState(false);

  const handleManualSave = () => {
    localStorage.setItem('nas_hr_staff_v2', JSON.stringify(staff));
    localStorage.setItem('nas_hr_projects_v2', JSON.stringify(projects));
    localStorage.setItem('nas_hr_expenses_v2', JSON.stringify(expenses));
    localStorage.setItem('nas_hr_subs_v2', JSON.stringify(subs));
    localStorage.setItem('nas_steel_claim_v1', JSON.stringify(steelClaim));
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const downloadBackup = () => {
    const data = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      staff,
      projects,
      expenses,
      subs,
      steelClaim,
      steelClaimsMap: JSON.parse(localStorage.getItem('nas_steel_claims_map') || '{}')
    };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    a.download = `NAS_Backup_${companyName}_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };

  const restoreBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const d = JSON.parse(ev.target.result);
        if (d.staff) setStaff(d.staff);
        if (d.projects) setProjects(d.projects);
        if (d.expenses) setExpenses(d.expenses);
        if (d.subs) setSubs(d.subs);
        if (d.steelClaim) setSteelClaim(d.steelClaim);
        if (d.steelClaimsMap) localStorage.setItem('nas_steel_claims_map', JSON.stringify(d.steelClaimsMap));
        alert('✓ تم استعادة جميع بيانات الشركة والمشاريع والموظفين بنجاح!');
      } catch {
        alert('ملف النسخة الاحتياطية غير صالح.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const exportCSV = () => {
    const staffRows = staff.map((e) => {
      const net = Number(e.basic) + Number(e.allowance) + Number(e.overtime) - Number(e.deduction);
      return `<tr><td>${e.name}</td><td>${e.role}</td><td>${e.dept}</td><td>${e.site || '-'}</td><td>${e.iqama}</td><td>${e.expiry}</td><td>${e.basic}</td><td>${e.allowance}</td><td>${e.overtime}</td><td>${e.deduction}</td><td><b>${net}</b></td></tr>`;
    }).join('');

    const projRows = projects.map((p) => {
      const col = (p.milestones || []).filter((m) => m.paid).reduce((a, b) => a + Number(b.amount), 0);
      return `<tr><td>${p.name}</td><td>${p.client}</td><td>${p.contractValue}</td><td>${col}</td><td>${Number(p.contractValue) - col}</td><td>${p.progress}%</td></tr>`;
    }).join('');

    const subRows = subs.map((sb) => {
      const paid = getSubPaid(sb);
      return `<tr><td>${sb.name}</td><td>${sb.trade}</td><td>${sb.site || '-'}</td><td>${sb.totalAgreed}</td><td>${paid}</td><td>${Number(sb.totalAgreed) - paid}</td></tr>`;
    }).join('');

    const expRows = expenses.map((ex) => `<tr><td>${ex.date}</td><td>${ex.site || '-'}</td><td>${ex.item}</td><td>${ex.supplier || '-'}</td><td>${ex.amount}</td></tr>`).join('');

    const html = `<html dir="rtl" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8" /></head><body>
      <h2>${companyName} - التقرير الإداري والمالي الشامل (${new Date().toISOString().slice(0, 10)})</h2>
      <h3>1. كشف الموظفين والإقامات ومسيرات الرواتب (الإجمالي: ${(nasWps.length ? realWpsPay : totalPayroll).toLocaleString("en-US", { maximumFractionDigits: 0 })} ر.س)</h3>
      <table border="1"><thead><tr style="background:#1e3a8a;color:#fff"><th>الاسم</th><th>المهنة</th><th>القسم</th><th>المشروع</th><th>رقم الإقامة</th><th>انتهاء الإقامة</th><th>الأساسي</th><th>البدلات</th><th>الإضافي</th><th>الخصم</th><th>صافي الراتب</th></tr></thead><tbody>${staffRows}</tbody></table>
      <br/><h3>2. كشف المشاريع ومستخلصات العملاء</h3>
      <table border="1"><thead><tr style="background:#1e3a8a;color:#fff"><th>المشروع</th><th>العميل</th><th>قيمة العقد</th><th>المقبوضات</th><th>المتبقي</th><th>نسبة الإنجاز</th></tr></thead><tbody>${projRows}</tbody></table>
      <br/><h3>3. كشف مقاولي الباطن والدفعات</h3>
      <table border="1"><thead><tr style="background:#1e3a8a;color:#fff"><th>مقاول الباطن</th><th>التخصص</th><th>المشروع</th><th>إجمالي الاتفاق</th><th>المدفوع</th><th>المتبقي</th></tr></thead><tbody>${subRows}</tbody></table>
      <br/><h3>4. سجل مصروفات المواد والمواقع (الإجمالي: ${(nasBills.length || nasExps.length ? realMaterialsAndExp : totalExpenses).toLocaleString("en-US", { maximumFractionDigits: 0 })} ر.س)</h3>
      <table border="1"><thead><tr style="background:#1e3a8a;color:#fff"><th>التاريخ</th><th>المشروع</th><th>البيان</th><th>المورد</th><th>المبلغ</th></tr></thead><tbody>${expRows}</tbody></table>
    </body></html>`;

    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8;' }));
    a.download = `تقرير_${companyName}_${new Date().toISOString().slice(0, 10)}.xls`;
    a.click();
  };

  if (!isUnlocked) {
    const readNasStore = (suffix) => {
    let best = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('nas_') && k.endsWith(suffix)) {
        try { const arr = JSON.parse(localStorage.getItem(k) || '[]'); if (Array.isArray(arr) && arr.length > best.length) best = arr; } catch {}
      }
    }
    return best;
  };
  const nasInvs = readNasStore('_invoices_v1');
  const nasBills = readNasStore('_bills_v1');
  const nasRecs = readNasStore('_receipts_v1');
  const nasProjs = readNasStore('_projects_v1');
  const nasVnds = readNasStore('_vendors_v1');
  const nasExps = (JSON.parse(localStorage.getItem('nas_full_erp_sub_v1') || '{}').expenses || []);
  const nasWps = (JSON.parse(localStorage.getItem('nas_wps_payroll_v1') || '[]'));

  const effCollected = nasInvs.length ? (nasRecs.length ? nasRecs.reduce((s, r) => s + Number(r.amount || 0), 0) : nasInvs.reduce((s, inv) => s + Number(inv.total || inv.netAmount || 0), 0)) : totalCollected;
  const effContracts = nasInvs.length ? nasInvs.reduce((s, inv) => s + Number(inv.total || inv.netAmount || (Array.isArray(inv.items) ? inv.items.reduce((a, it) => a + Number(it.qty || 1) * Number(it.price || 0) * 1.15, 0) : 0)), 0) : totalContracts;
  const effExpenses = (nasBills.length || nasExps.length) ? (nasBills.reduce((s, b) => s + Number(b.netAmount || 0) + Number(b.vatAmount || 0), 0) + nasExps.reduce((s, e) => s + Number(e.amount || 0), 0)) : totalExpenses;
  const effPayroll = nasWps.length ? nasWps.reduce((s, m) => s + Number(m.basic || 0) + Number(m.housing || 0) + Number(m.transport || 0) - Number(m.advance || 0), 0) : totalPayroll;
  const effProjects = nasProjs.length ? nasProjs : projects;
  const effSubs = nasVnds.length ? nasVnds : subs;

  return (
      <div dir="rtl" className="fixed inset-0 z-[200] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl text-center space-y-4">
          <div className="w-14 h-14 bg-blue-950 text-amber-400 rounded-2xl flex items-center justify-center mx-auto"><Lock className="w-7 h-7" /></div>
          <h3 className="text-xl font-black text-blue-950">بوابة الإدارة وشؤون المقاولات (ERP)</h3>
          <p className="text-xs text-slate-500">أدخل الرقم السري للإدارة (الافتراضي: 2026)</p>
          <input type="password" value={pinInput} onChange={(e) => setPinInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && pinInput === adminPin && setIsUnlocked(true)} placeholder="••••" className="w-40 mx-auto block p-3 text-center text-xl font-black tracking-widest rounded-xl border-2 border-blue-900" />
          <div className="flex gap-2 justify-center">
            <button onClick={() => (pinInput === adminPin ? setIsUnlocked(true) : alert('الرقم السري غير صحيح'))} className="bg-blue-950 text-white px-6 py-2.5 rounded-xl text-xs font-bold">دخول الإدارة</button>
            <button onClick={onClose} className="bg-slate-100 text-slate-700 px-5 py-2.5 rounded-xl text-xs font-bold">إغلاق</button>
          </div>
        </div>
      </div>
    );
  }

  const filteredStaff = staff.filter((e) => (filterDept === 'الكل' || e.dept === filterDept) && (e.name.includes(searchTerm) || e.iqama.includes(searchTerm) || e.site.includes(searchTerm)));

  return (
    <div dir="rtl" className="fixed inset-0 z-[200] bg-slate-100 overflow-y-auto overflow-x-hidden p-3 md:p-5">
      <div className="max-w-[1600px] w-full mx-auto space-y-5">
        <div className="bg-blue-950 text-white rounded-3xl p-5 flex flex-wrap justify-between items-center gap-4 shadow-lg">
          <div>
            <span className="text-xs text-amber-300 font-bold">نظام إدارة المشاريع والموارد البشرية (ERP)</span>
            <h2 className="text-xl font-black mt-0.5">{companyName} — لوحة الإدارة المتكاملة</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => { const p = prompt('الرقم السري الجديد:', adminPin); if (p && p.trim().length >= 4) { setAdminPin(p.trim()); localStorage.setItem('nas_admin_pin', p.trim()); alert('تم التحديث!'); } }} className="bg-white/10 text-amber-300 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1"><KeyRound className="w-4 h-4" /> تغيير الرمز</button>
            <button onClick={handleManualSave} className="bg-sky-500 hover:bg-sky-600 text-slate-950 px-3.5 py-2 rounded-xl text-xs font-black transition">{savedNotice ? '✓ تم الحفظ (Saved)' : '💾 Save حفظ'}</button>
            <button onClick={downloadBackup} className="bg-amber-400 hover:bg-amber-500 text-slate-950 px-3.5 py-2 rounded-xl text-xs font-black transition">📥 نسخة احتياطية (Backup)</button>
            <label className="bg-white/15 hover:bg-white/25 text-white px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition">📂 استعادة نسخة<input type="file" accept=".json" onChange={restoreBackup} className="hidden" /></label>
            <button onClick={exportCSV} className="bg-emerald-500 text-slate-950 px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1"><Download className="w-4 h-4" /> تصدير Excel</button>
            <button onClick={() => { setIsUnlocked(false); setPinInput(''); }} className="bg-rose-600 hover:bg-rose-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold">🔒 قفل البوابة</button>
            <button onClick={onClose} className="bg-white/15 text-white px-4 py-2 rounded-xl text-xs font-bold">✕ العودة للموقع</button>
          </div>
        </div>

          const readNasStore = (suffix) => {
    let best = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('nas_') && k.endsWith(suffix)) {
        try { const arr = JSON.parse(localStorage.getItem(k) || '[]'); if (Array.isArray(arr) && arr.length > best.length) best = arr; } catch {}
      }
    }
    return best;
  };
  const nasInvs = readNasStore('_invoices_v1');
  const nasBills = readNasStore('_bills_v1');
  const nasRecs = readNasStore('_receipts_v1');
  const nasExps = (JSON.parse(localStorage.getItem('nas_full_erp_sub_v1') || '{}').expenses || []);
  const nasWps = (JSON.parse(localStorage.getItem('nas_wps_payroll_v1') || '[]'));

  const realContracts = nasInvs.reduce((s, inv) => s + Number(inv.total || inv.netAmount || (Array.isArray(inv.items) ? inv.items.reduce((a, it) => a + Number(it.qty || 1) * Number(it.price || 0) * 1.15, 0) : 0)), 0);
  const realCollected = nasRecs.length ? nasRecs.reduce((s, r) => s + Number(r.amount || 0), 0) : nasInvs.filter((x) => String(x.status || '').includes('مدفوع') || String(x.status || '').toLowerCase() === 'closed').reduce((s, inv) => s + Number(inv.total || inv.netAmount || 0), 0);
  const realMaterialsAndExp = nasBills.reduce((s, b) => s + Number(b.netAmount || 0) + Number(b.vatAmount || 0), 0) + nasExps.reduce((s, e) => s + Number(e.amount || 0), 0);
  const realWpsPay = nasWps.reduce((s, m) => s + Number(m.basic || 0) + Number(m.housing || 0) + Number(m.transport || 0) - Number(m.advance || 0), 0);

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-2xl border shadow-sm"><div className="text-xs text-slate-500 font-bold flex items-center gap-1"><Briefcase className="w-4 h-4 text-blue-900" /> المقبوضات من المشاريع</div><div className="text-2xl font-black text-blue-950 mt-1">{(nasInvs.length ? realCollected : totalCollected).toLocaleString("en-US", { maximumFractionDigits: 0 })} ر.س</div><div className="text-[11px] text-slate-500">من أصل {(nasInvs.length ? realContracts : totalContracts).toLocaleString("en-US", { maximumFractionDigits: 0 })} ر.س</div></div>
          <div className="bg-white p-4 rounded-2xl border shadow-sm"><div className="text-xs text-slate-500 font-bold flex items-center gap-1"><DollarSign className="w-4 h-4 text-emerald-600" /> الرواتب + مقاولي الباطن</div><div className="text-2xl font-black text-emerald-700 mt-1">{((nasWps.length ? realWpsPay : totalPayroll) + totalSubsPaid).toLocaleString("en-US", { maximumFractionDigits: 0 })} ر.س</div><div className="text-[11px] text-slate-500">رواتب: {(nasWps.length ? realWpsPay : totalPayroll).toLocaleString("en-US", { maximumFractionDigits: 0 })} • باطن: {totalSubsPaid.toLocaleString()}</div></div>
          <div className="bg-white p-4 rounded-2xl border shadow-sm"><div className="text-xs text-slate-500 font-bold flex items-center gap-1"><Receipt className="w-4 h-4 text-amber-600" /> مصروفات المواد</div><div className="text-2xl font-black text-amber-700 mt-1">{(nasBills.length || nasExps.length ? realMaterialsAndExp : totalExpenses).toLocaleString("en-US", { maximumFractionDigits: 0 })} ر.س</div><div className="text-[11px] text-emerald-700 font-bold">صافي السيولة: {((nasInvs.length ? realCollected : totalCollected) - (nasBills.length || nasExps.length ? realMaterialsAndExp : totalExpenses) - (nasWps.length ? realWpsPay : totalPayroll) - totalSubsPaid).toLocaleString("en-US", { maximumFractionDigits: 0 })} ر.س</div></div>
          <div className="bg-white p-4 rounded-2xl border shadow-sm"><div className="text-xs text-slate-500 font-bold flex items-center gap-1"><Users className="w-4 h-4 text-rose-600" /> العمالة والإقامات</div><div className="text-2xl font-black text-blue-950 mt-1">{staff.length} موظف وعامل</div><div className="text-[11px] text-rose-600 font-bold">تنبيهات الإقامات: {urgentIqamas}</div></div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3 bg-white p-3 rounded-3xl border border-slate-200 shadow-md">
          <button onClick={() => setActiveTab('dashboard')} className={`py-3.5 px-4 rounded-2xl text-sm font-black transition flex items-center justify-center gap-2 ${activeTab === 'dashboard' ? 'bg-amber-400 text-slate-950 shadow-lg scale-[1.01]' : 'bg-amber-50 text-amber-950 hover:bg-amber-100 border border-amber-300'}`}>📈 لوحة القيادة</button>
          <button onClick={() => setActiveTab('projects')} className={`py-3.5 px-4 rounded-2xl text-sm font-black transition flex items-center justify-center gap-2 ${activeTab === 'projects' ? 'bg-blue-950 text-white shadow-lg scale-[1.01]' : 'bg-slate-50 text-slate-800 hover:bg-slate-100 border border-slate-200'}`}>📁 ملفات المشاريع ({effProjects.length})</button>
          <button onClick={() => setActiveTab('staff')} className={`py-3.5 px-4 rounded-2xl text-sm font-black transition flex items-center justify-center gap-2 ${activeTab === 'staff' ? 'bg-blue-950 text-white shadow-lg scale-[1.01]' : 'bg-slate-50 text-slate-800 hover:bg-slate-100 border border-slate-200'}`}>👷 الموظفون والرواتب ({staff.length})</button>
          <button onClick={() => setActiveTab('subs')} className={`py-3.5 px-4 rounded-2xl text-sm font-black transition flex items-center justify-center gap-2 ${activeTab === 'subs' ? 'bg-blue-950 text-white shadow-lg scale-[1.01]' : 'bg-slate-50 text-slate-800 hover:bg-slate-100 border border-slate-200'}`}>🤝 مقاولو الباطن ({effSubs.length})</button>
          <button onClick={() => setActiveTab('steel')} className={`py-3.5 px-4 rounded-2xl text-sm font-black transition flex items-center justify-center gap-2 col-span-2 md:col-span-1 ${activeTab === 'steel' ? 'bg-amber-500 text-slate-950 shadow-lg scale-[1.01]' : 'bg-amber-50 text-amber-950 hover:bg-amber-100 border border-amber-300'}`}>⚖️ فرق الحديد (PDF)</button>
          <button onClick={() => setActiveTab('accounting')} className={`py-3.5 px-4 rounded-2xl text-sm font-black transition flex items-center justify-center gap-2 ${activeTab === 'accounting' ? 'bg-emerald-600 text-white shadow-lg scale-[1.01]' : 'bg-emerald-50 text-emerald-950 hover:bg-emerald-100 border border-emerald-300'}`}>📊 الحسابات والفواتير</button>
        </div>

        {activeTab === 'dashboard' && <ExecutiveDashboard projects={effProjects} staff={staff} subs={effSubs} onNavigate={setActiveTab} />}

        {activeTab === 'projects' && (
          <div className="space-y-4">
            <form onSubmit={(e) => {
              e.preventDefault();
              if (!newProj.name.trim()) return;
              const v = Number(newProj.contractValue) || 0;
              const milestones = [
                { title: 'الدفعة 1 (توقيع العقد والحفر 20%)', amount: Math.round(v * 0.20), paid: false },
                { title: 'الدفعة 2 (صب سقف الأرضي 25%)', amount: Math.round(v * 0.25), paid: false },
                { title: 'الدفعة 3 (إنهاء العظم والبلوك 25%)', amount: Math.round(v * 0.25), paid: false },
                { title: 'الدفعة 4 (اللياسة والبلاط 20%)', amount: Math.round(v * 0.20), paid: false },
                { title: 'الدفعة 5 (التشطيب والتسليم 10%)', amount: Math.round(v * 0.10), paid: false }
              ];
              setProjects((p) => [{ ...newProj, id: Date.now(), contractValue: v, milestones }, ...p]);
              setNewProj({ name: '', client: '', contractValue: 0, progress: 0 });
            }} className="bg-white p-4 rounded-3xl border shadow-sm grid grid-cols-1 md:grid-cols-4 gap-2 text-xs">
              <input type="text" required placeholder="اسم المشروع / الحي" value={newProj.name} onChange={(e) => setNewProj({ ...newProj, name: e.target.value })} className="p-2 rounded-xl border font-bold" />
              <input type="text" required placeholder="اسم العميل / المالك" value={newProj.client} onChange={(e) => setNewProj({ ...newProj, client: e.target.value })} className="p-2 rounded-xl border font-bold" />
              <input type="number" required placeholder="قيمة العقد الإجمالية (ر.س)" value={newProj.contractValue || ''} onChange={(e) => setNewProj({ ...newProj, contractValue: Number(e.target.value) || 0 })} className="p-2 rounded-xl border font-bold" />
              <button type="submit" className="bg-blue-950 text-white rounded-xl font-bold p-2">+ فتح ملف مشروع وجدول دفعات</button>
            </form>

            {projects.map((p) => {
              const pCollected = (p.milestones || []).filter((m) => m.paid).reduce((a, b) => a + Number(b.amount), 0);
              const pRemaining = Number(p.contractValue) - pCollected;
              const pExpenses = expenses.filter((x) => x.site === p.name).reduce((a, b) => a + Number(b.amount), 0);
              const pSubs = subs.filter((x) => x.site === p.name).reduce((a, b) => a + getSubPaid(b), 0);
              const pWorkersCount = staff.filter((x) => x.site === p.name).length;
              return (
                <div key={p.id} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex flex-wrap justify-between items-start gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <span className="bg-blue-100 text-blue-950 text-[10px] font-black px-2.5 py-0.5 rounded-full">المالك: {p.client} • عمال الموقع: {pWorkersCount}</span>
                      <h3 className="text-lg font-black text-blue-950 mt-1">{p.name}</h3>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <label className="font-bold text-slate-600">نسبة الإنجاز: <input type="number" min="0" max="100" value={p.progress} onChange={(e) => setProjects((list) => list.map((it) => it.id === p.id ? { ...it, progress: Number(e.target.value) || 0 } : it))} className="w-16 p-1 text-center rounded-lg border font-black text-blue-950" /> %</label>
                      <button onClick={() => setProjects((list) => list.filter((it) => it.id !== p.id))} className="text-rose-500 hover:text-rose-700"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-center text-xs">
                    <div className="bg-slate-50 p-2.5 rounded-xl border"><div className="text-slate-500 text-[10px]">قيمة العقد</div><div className="font-black text-blue-950 mt-0.5">{Number(p.contractValue).toLocaleString()} ر.س</div></div>
                    <div className="bg-emerald-50 p-2.5 rounded-xl border border-emerald-200"><div className="text-emerald-700 text-[10px]">المقبوضات المحصلة</div><div className="font-black text-emerald-800 mt-0.5">{pCollected.toLocaleString()} ر.س</div></div>
                    <div className="bg-amber-50 p-2.5 rounded-xl border border-amber-200"><div className="text-amber-700 text-[10px]">المتبقي لدى العميل</div><div className="font-black text-amber-800 mt-0.5">{pRemaining.toLocaleString()} ر.س</div></div>
                    <div className="bg-rose-50 p-2.5 rounded-xl border border-rose-200"><div className="text-rose-700 text-[10px]">مصروفات المواد والباطن</div><div className="font-black text-rose-800 mt-0.5">{(pExpenses + pSubs).toLocaleString()} ر.س</div></div>
                    <div className="bg-blue-950 text-white p-2.5 rounded-xl"><div className="text-sky-200 text-[10px]">صافي ربح المشروع الحالي</div><div className="font-black text-emerald-400 mt-0.5">{(pCollected - pExpenses - pSubs).toLocaleString()} ر.س</div></div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-black text-slate-700">جدول دفعات العقد (اكتب اسم الدفعة والمبلغ يدويا واضغط على الحالة لتأكيد الاستلام):</span>
                      <button type="button" onClick={() => setProjects((list) => list.map((it) => it.id === p.id ? { ...it, milestones: [...(it.milestones || []), { title: 'دفعة إضافية', amount: 0, date: new Date().toISOString().slice(0, 10), paid: false }] } : it))} className="bg-blue-50 hover:bg-blue-100 text-blue-950 px-2.5 py-1 rounded-lg text-[11px] font-bold border border-blue-200">+ إضافة دفعة</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-2 text-xs">
                      {(p.milestones || []).map((m, idx) => (
                        <div key={idx} className={`p-2.5 rounded-xl border space-y-1.5 transition ${m.paid ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50 border-slate-200'}`}>
                          <input type="text" value={m.title} onChange={(e) => setProjects((list) => list.map((it) => it.id === p.id ? { ...it, milestones: it.milestones.map((ms, j) => j === idx ? { ...ms, title: e.target.value } : ms) } : it))} className="w-full p-1 rounded border border-slate-200 text-[11px] font-bold bg-white" />
                          <input type="date" value={m.date || ""} onChange={(e) => setProjects((list) => list.map((it) => it.id === p.id ? { ...it, milestones: it.milestones.map((ms, j) => j === idx ? { ...ms, date: e.target.value } : ms) } : it))} className="w-full p-1 rounded border border-slate-200 text-[10px] font-bold bg-white text-slate-600" />
                          <div className="flex items-center gap-1">
                            <input type="number" value={m.amount} onChange={(e) => setProjects((list) => list.map((it) => it.id === p.id ? { ...it, milestones: it.milestones.map((ms, j) => j === idx ? { ...ms, amount: Number(e.target.value) || 0 } : ms) } : it))} className="w-full p-1 rounded border border-slate-200 font-black text-blue-950 bg-white text-center" />
                            <span className="text-[10px] font-bold text-slate-500">ر.س</span>
                          </div>
                          <button type="button" onClick={() => setProjects((list) => list.map((it) => it.id === p.id ? { ...it, milestones: it.milestones.map((ms, j) => j === idx ? { ...ms, paid: !ms.paid } : ms) } : it))} className={`w-full py-1 rounded-lg text-[10px] font-bold ${m.paid ? 'bg-emerald-600 text-white' : 'bg-amber-200 text-amber-900 hover:bg-amber-300'}`}>{m.paid ? '✓ تم التحصيل' : '⏳ اضغط لتأكيد الاستلام'}</button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {activeTab === 'staff' && (
          <div className="space-y-4">
            <form onSubmit={(e) => { e.preventDefault(); if (!newEmp.name.trim()) return; setStaff((p) => [{ ...newEmp, id: Date.now() }, ...p]); setNewEmp({ name: '', role: '', dept: 'عمال المواقع', site: '', iqama: '', expiry: '2027-08-01', basic: 1800, allowance: 300, overtime: 0, deduction: 0 }); }} className="bg-white p-4 rounded-3xl border shadow-sm grid grid-cols-2 md:grid-cols-6 gap-2 text-xs">
              <input type="text" required placeholder="الاسم الكامل" value={newEmp.name} onChange={(e) => setNewEmp({ ...newEmp, name: e.target.value })} className="p-2 rounded-xl border font-bold" />
              <select value={newEmp.role} onChange={(e) => setNewEmp({ ...newEmp, role: e.target.value })} className="p-2 rounded-xl border font-bold bg-slate-50">
                <option value="">-- اختر المهنة --</option>
                <option value="مدير مشاريع">مدير مشاريع</option>
                <option value="مهندس موقع">مهندس موقع</option>
                <option value="محاسب مالي">محاسب مالي</option>
                <option value="منسق عقود ومشتريات">منسق عقود ومشتريات</option>
                <option value="فورمان / مراقب عمال">فورمان / مراقب عمال</option>
                <option value="نجار مسلح">نجار مسلح</option>
                <option value="حداد مسلح">حداد مسلح</option>
                <option value="بناء">بناء</option>
                <option value="مليس">مليس</option>
                <option value="مبلط / فني رخام">مبلط / فني رخام</option>
                <option value="كهربائي">كهربائي</option>
                <option value="سباك">سباك</option>
                <option value="دهان / جبس">دهان / جبس</option>
                <option value="سائق معدات / شاحنة">سائق معدات / شاحنة</option>
                <option value="عامل موقع / تحميل">عامل موقع / تحميل</option>
              </select>
              <select value={newEmp.dept} onChange={(e) => setNewEmp({ ...newEmp, dept: e.target.value })} className="p-2 rounded-xl border font-bold bg-slate-50"><option value="عمال المواقع">عمال المواقع</option><option value="الإدارة">الإدارة</option></select>
              <select value={newEmp.site} onChange={(e) => setNewEmp({ ...newEmp, site: e.target.value })} className="p-2 rounded-xl border font-bold bg-slate-50">
                <option value="">-- اختر المشروع --</option>
                <option value="المكتب الرئيسي">المكتب الرئيسي</option>
                {projects.map((pr) => <option key={pr.id} value={pr.name}>{pr.name}</option>)}
              </select>
              <input type="text" placeholder="رقم الإقامة" value={newEmp.iqama} onChange={(e) => setNewEmp({ ...newEmp, iqama: e.target.value })} className="p-2 rounded-xl border font-bold" />
              <div className="flex gap-1"><input type="date" value={newEmp.expiry} onChange={(e) => setNewEmp({ ...newEmp, expiry: e.target.value })} className="p-2 rounded-xl border font-bold w-full" /><button type="submit" className="bg-blue-950 text-white px-3 rounded-xl font-bold">+ أضف</button></div>
            </form>

            <div className="bg-white p-4 rounded-3xl border shadow-sm overflow-x-auto space-y-3">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <div className="flex gap-1.5">{['الكل', 'الإدارة', 'عمال المواقع'].map((t) => <button key={t} onClick={() => setFilterDept(t)} className={`px-3 py-1 rounded-xl text-xs font-bold ${filterDept === t ? 'bg-blue-950 text-white' : 'bg-slate-100'}`}>{t}</button>)}</div>
                <input type="text" placeholder="بحث بالاسم أو الإقامة أو المشروع..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="px-3 py-1.5 rounded-xl border text-xs font-bold w-60" />
              </div>
              <table className="w-full text-xs text-right border-collapse">
                <thead><tr className="bg-slate-100 text-slate-700"><th className="p-2">الموظف</th><th className="p-2">المشروع</th><th className="p-2">الإقامة</th><th className="p-2">انتهاء الإقامة</th><th className="p-2 text-center">الأساسي</th><th className="p-2 text-center">البدلات</th><th className="p-2 text-center">الإضافي</th><th className="p-2 text-center">الخصم</th><th className="p-2 text-left">الصافي</th><th className="p-2 text-center">حذف</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStaff.map((emp) => {
                    const st = getIqamaStatus(emp.expiry);
                    const net = Number(emp.basic) + Number(emp.allowance) + Number(emp.overtime) - Number(emp.deduction);
                    return (
                      <tr key={emp.id}>
                        <td className="p-2"><div className="font-black">{emp.name}</div><div className="text-[10px] text-slate-500">{emp.role}</div></td>
                        <td className="p-2">
                          <select value={emp.site} onChange={(e) => setStaff((p) => p.map((x) => x.id === emp.id ? { ...x, site: e.target.value } : x))} className="w-36 p-1 rounded border text-[11px] font-bold bg-white">
                            <option value="">بدون مشروع</option>
                            <option value="المكتب الرئيسي">المكتب الرئيسي</option>
                            {projects.map((pr) => <option key={pr.id} value={pr.name}>{pr.name}</option>)}
                          </select>
                        </td>
                        <td className="p-2 font-mono font-bold">{emp.iqama}</td>
                        <td className="p-2"><input type="date" value={emp.expiry} onChange={(e) => setStaff((p) => p.map((x) => x.id === emp.id ? { ...x, expiry: e.target.value } : x))} className="p-1 rounded border text-[11px] block mb-1" /><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${st.color}`}>{st.label}</span></td>
                        <td className="p-1 text-center"><input type="number" value={emp.basic} onChange={(e) => setStaff((p) => p.map((x) => x.id === emp.id ? { ...x, basic: Number(e.target.value) || 0 } : x))} className="w-16 p-1 text-center rounded border font-bold" /></td>
                        <td className="p-1 text-center"><input type="number" value={emp.allowance} onChange={(e) => setStaff((p) => p.map((x) => x.id === emp.id ? { ...x, allowance: Number(e.target.value) || 0 } : x))} className="w-14 p-1 text-center rounded border font-bold" /></td>
                        <td className="p-1 text-center"><input type="number" value={emp.overtime} onChange={(e) => setStaff((p) => p.map((x) => x.id === emp.id ? { ...x, overtime: Number(e.target.value) || 0 } : x))} className="w-14 p-1 text-center rounded border bg-emerald-50 font-bold" /></td>
                        <td className="p-1 text-center"><input type="number" value={emp.deduction} onChange={(e) => setStaff((p) => p.map((x) => x.id === emp.id ? { ...x, deduction: Number(e.target.value) || 0 } : x))} className="w-14 p-1 text-center rounded border bg-rose-50 font-bold" /></td>
                        <td className="p-2 text-left font-black text-blue-950">{net.toLocaleString()} ر.س</td>
                        <td className="p-2 text-center"><button onClick={() => setStaff((p) => p.filter((x) => x.id !== emp.id))} className="text-rose-500"><Trash2 className="w-4 h-4 mx-auto" /></button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {activeTab === 'subs' && (
          <div className="space-y-4">
            <form onSubmit={(e) => {
              e.preventDefault();
              if (!newSub.name.trim()) return;
              const v = Number(newSub.totalAgreed) || 0;
              const p1 = Number(newSub.paid) || 0;
              const payments = p1 > 0
                ? [{ title: 'دفعة مقدمة / أولى', date: new Date().toISOString().slice(0, 10), amount: p1, paid: true }, { title: 'دفعة ثانية', date: '', amount: Math.max(0, v - p1), paid: false }]
                : [{ title: 'دفعة 1', date: '', amount: v, paid: false }];
              setSubs((p) => [{ id: Date.now(), name: newSub.name, trade: newSub.trade, site: newSub.site, totalAgreed: v, payments }, ...p]);
              setNewSub({ name: '', trade: 'كهربائي', site: '', totalAgreed: 0, paid: 0, notes: '' });
            }} className="bg-white p-4 rounded-3xl border shadow-sm grid grid-cols-1 md:grid-cols-5 gap-2 text-xs">
              <input type="text" required placeholder="اسم مقاول الباطن / المؤسسة" value={newSub.name} onChange={(e) => setNewSub({ ...newSub, name: e.target.value })} className="p-2 rounded-xl border font-bold" />
              <select value={newSub.trade} onChange={(e) => setNewSub({ ...newSub, trade: e.target.value })} className="p-2 rounded-xl border font-bold bg-slate-50">
                <option value="كهربائي">كهربائي</option>
                <option value="سباك">سباك</option>
                <option value="لياسة">لياسة</option>
                <option value="جبس وديكور">جبس وديكور</option>
                <option value="بلاط ورخام">بلاط ورخام</option>
                <option value="تكييف">تكييف</option>
                <option value="ألمنيوم وزجاج">ألمنيوم وزجاج</option>
                <option value="عزل مائي وحراري">عزل مائي وحراري</option>
                <option value="أخرى">أخرى</option>
              </select>
              <select value={newSub.site} onChange={(e) => setNewSub({ ...newSub, site: e.target.value })} className="p-2 rounded-xl border font-bold bg-slate-50">
                <option value="">-- اختر المشروع --</option>
                {projects.map((pr) => <option key={pr.id} value={pr.name}>{pr.name}</option>)}
              </select>
              <input type="number" required placeholder="إجمالي الاتفاق (ر.س)" value={newSub.totalAgreed || ''} onChange={(e) => setNewSub({ ...newSub, totalAgreed: Number(e.target.value) || 0 })} className="p-2 rounded-xl border font-bold" />
              <button type="submit" className="bg-blue-950 text-white rounded-xl font-bold p-2">+ فتح حساب مقاول باطن</button>
            </form>

            {subs.map((sb) => {
              const sPaid = getSubPaid(sb);
              const sRem = Number(sb.totalAgreed) - sPaid;
              return (
                <div key={sb.id} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex flex-wrap justify-between items-start gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <span className="bg-amber-100 text-amber-950 text-[10px] font-black px-2.5 py-0.5 rounded-full">التخصص: {sb.trade} • المشروع: {sb.site || 'عام'}</span>
                      <h3 className="text-lg font-black text-blue-950 mt-1">{sb.name}</h3>
                    </div>
                    <button onClick={() => setSubs((list) => list.filter((it) => it.id !== sb.id))} className="text-rose-500 hover:text-rose-700"><Trash2 className="w-4 h-4" /></button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-center text-xs">
                    <div className="bg-slate-50 p-2.5 rounded-xl border"><div className="text-slate-500 text-[10px]">إجمالي قيمة الاتفاق</div><div className="font-black text-blue-950 mt-0.5">{Number(sb.totalAgreed).toLocaleString()} ر.س</div></div>
                    <div className="bg-emerald-50 p-2.5 rounded-xl border border-emerald-200"><div className="text-emerald-700 text-[10px]">الدفعات المسددة للمقاول</div><div className="font-black text-emerald-800 mt-0.5">{sPaid.toLocaleString()} ر.س</div></div>
                    <div className="bg-rose-50 p-2.5 rounded-xl border border-rose-200"><div className="text-rose-700 text-[10px]">المتبقي له في ذمة الشركة</div><div className="font-black text-rose-800 mt-0.5">{sRem.toLocaleString()} ر.س</div></div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-black text-slate-700">سجل دفعات المقاول (عدل المبلغ أو التاريخ واضغط لتأكيد الصرف):</span>
                      <button type="button" onClick={() => setSubs((list) => list.map((it) => it.id === sb.id ? { ...it, payments: [...(it.payments || []), { title: 'دفعة جديدة', date: new Date().toISOString().slice(0, 10), amount: 0, paid: false }] } : it))} className="bg-blue-50 hover:bg-blue-100 text-blue-950 px-2.5 py-1 rounded-lg text-[11px] font-bold border border-blue-200">+ إضافة دفعة</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-2 text-xs">
                      {(sb.payments || []).map((pm, idx) => (
                        <div key={idx} className={`p-2.5 rounded-xl border space-y-1.5 ${pm.paid ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50 border-slate-200'}`}>
                          <input type="text" value={pm.title} onChange={(e) => setSubs((list) => list.map((it) => it.id === sb.id ? { ...it, payments: it.payments.map((x, j) => j === idx ? { ...x, title: e.target.value } : x) } : it))} className="w-full p-1 rounded border text-[11px] font-bold bg-white" />
                          <input type="date" value={pm.date || ''} onChange={(e) => setSubs((list) => list.map((it) => it.id === sb.id ? { ...it, payments: it.payments.map((x, j) => j === idx ? { ...x, date: e.target.value } : x) } : it))} className="w-full p-1 rounded border text-[10px] font-bold bg-white text-slate-600" />
                          <div className="flex items-center gap-1">
                            <input type="number" value={pm.amount} onChange={(e) => setSubs((list) => list.map((it) => it.id === sb.id ? { ...it, payments: it.payments.map((x, j) => j === idx ? { ...x, amount: Number(e.target.value) || 0 } : x) } : it))} className="w-full p-1 rounded border font-black text-blue-950 bg-white text-center" />
                            <span className="text-[10px] font-bold text-slate-500">ر.س</span>
                          </div>
                          <button type="button" onClick={() => setSubs((list) => list.map((it) => it.id === sb.id ? { ...it, payments: it.payments.map((x, j) => j === idx ? { ...x, paid: !x.paid } : x) } : it))} className={`w-full py-1 rounded-lg text-[10px] font-bold ${pm.paid ? 'bg-emerald-600 text-white' : 'bg-amber-200 text-amber-900'}`}>{pm.paid ? '✓ تم الصرف' : '⏳ اضغط لتأكيد الصرف'}</button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'accounting' && <AccountingPortal companyName={companyName} projects={projects} payrollTotal={totalPayroll} subsPaidTotal={totalSubsPaid} />}

        {activeTab === 'expenses' && (
          <div className="bg-white p-4 rounded-3xl border shadow-sm space-y-3 overflow-x-auto">
            <form onSubmit={(e) => { e.preventDefault(); if (!newExp.item.trim()) return; setExpenses((p) => [{ ...newExp, id: Date.now() }, ...p]); setNewExp({ date: new Date().toISOString().slice(0, 10), site: '', item: '', supplier: '', amount: 0 }); }} className="grid grid-cols-1 md:grid-cols-5 gap-2 text-xs">
              <input type="date" value={newExp.date} onChange={(e) => setNewExp({ ...newExp, date: e.target.value })} className="p-2 rounded-xl border font-bold" />
              <select value={newExp.site} onChange={(e) => setNewExp({ ...newExp, site: e.target.value })} className="p-2 rounded-xl border font-bold bg-slate-50">
                <option value="">-- اختر المشروع --</option>
                {projects.map((pr) => <option key={pr.id} value={pr.name}>{pr.name}</option>)}
              </select>
              <input type="text" required placeholder="بيان المصروف" value={newExp.item} onChange={(e) => setNewExp({ ...newExp, item: e.target.value })} className="p-2 rounded-xl border font-bold" />
              <input type="text" placeholder="المورد" value={newExp.supplier} onChange={(e) => setNewExp({ ...newExp, supplier: e.target.value })} className="p-2 rounded-xl border font-bold" />
              <div className="flex gap-1"><input type="number" required placeholder="المبلغ" value={newExp.amount || ''} onChange={(e) => setNewExp({ ...newExp, amount: Number(e.target.value) || 0 })} className="p-2 rounded-xl border font-bold w-full" /><button type="submit" className="bg-blue-950 text-white px-3 rounded-xl font-bold shrink-0">+ حفظ</button></div>
            </form>
            <table className="w-full text-xs text-right border-collapse">
              <thead><tr className="bg-slate-100"><th className="p-2">التاريخ</th><th className="p-2">المشروع</th><th className="p-2">البيان</th><th className="p-2">المورد</th><th className="p-2 text-left">المبلغ</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {expenses.map((ex) => (
                  <tr key={ex.id}><td className="p-2 font-mono">{ex.date}</td><td className="p-2 font-bold">{ex.site}</td><td className="p-2">{ex.item}</td><td className="p-2 text-slate-500">{ex.supplier}</td><td className="p-2 text-left font-black text-rose-700">{Number(ex.amount).toLocaleString()} ر.س</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
        {activeTab === 'steel' && (
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-3 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-black text-blue-950">خطاب ومطالبة فرق سعر حديد التسليح الرسمي</h3>
                <p className="text-xs text-slate-500">يحسب الفرق تلقائيا بعد خصم نسبة التحمل التعاقدية ({steelClaim.tolerancePct}%) ويصدر خطابا رسميا بشعار الشركة للطباعة أو الحفظ PDF</p>
              </div>
              <button type="button" onClick={() => setSteelClaim({ ...steelClaim, rows: steelClaim.rows.map((r) => ({ ...r, qty: 0, contractPrice: 0, currentPrice: 0 })) })} className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-3.5 py-2.5 rounded-xl text-xs font-bold border border-slate-300">🔄 تصفير الجدول</button>
              <button type="button" onClick={printSteelClaimPDF} className="bg-blue-950 hover:bg-blue-900 text-amber-300 px-5 py-2.5 rounded-xl text-xs font-black shadow">🖨️ طباعة / تصدير PDF بشعار الشركة</button>
            </div>

            <div className="bg-blue-50/70 p-3 rounded-2xl border border-blue-200 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-black text-blue-950">اختر المشروع لتخصيص مطالبة الحديد له:</span>
                <select
                  value={steelClaim.project}
                  onChange={(e) => {
                    const selName = e.target.value;
                    const found = projects.find((pr) => pr.name === selName);
                    const savedAll = JSON.parse(localStorage.getItem('nas_steel_claims_map') || '{}');
                    if (savedAll[selName]) {
                      setSteelClaim(savedAll[selName]);
                    } else {
                      setSteelClaim({
                        ...INIT_STEEL_CLAIM,
                        project: selName,
                        clientName: found ? found.client : steelClaim.clientName
                      });
                    }
                  }}
                  className="p-2 rounded-xl border border-blue-300 font-black bg-white text-blue-950"
                >
                  <option value="">-- اختر من مشاريع الشركة --</option>
                  {projects.map((pr) => <option key={pr.id} value={pr.name}>{pr.name} ({pr.client})</option>)}
                </select>
              </div>
              <span className="text-[11px] font-bold text-emerald-700">✓ يتم حفظ جدول الحديد لكل مشروع بشكل مستقل تلقائيا</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5 text-xs">
              <div><label className="text-[10px] font-bold text-slate-500">التاريخ</label><input type="text" value={steelClaim.date} onChange={(e) => setSteelClaim({ ...steelClaim, date: e.target.value })} className="w-full p-2 rounded-xl border font-bold" /></div>
              <div><label className="text-[10px] font-bold text-slate-500">عناية المكرم / العميل</label><input type="text" value={steelClaim.clientName} onChange={(e) => setSteelClaim({ ...steelClaim, clientName: e.target.value })} className="w-full p-2 rounded-xl border font-bold" /></div>
              <div><label className="text-[10px] font-bold text-slate-500">اسم المشروع</label><input type="text" value={steelClaim.project} onChange={(e) => setSteelClaim({ ...steelClaim, project: e.target.value })} className="w-full p-2 rounded-xl border font-bold" /></div>
              <div><label className="text-[10px] font-bold text-slate-500">مدير المشاريع (التوقيع)</label><input type="text" value={steelClaim.managerName} onChange={(e) => setSteelClaim({ ...steelClaim, managerName: e.target.value })} className="w-full p-2 rounded-xl border font-bold" /></div>
              <div className="md:col-span-2"><label className="text-[10px] font-bold text-slate-500">المرحلة (مثلا: حديد سقف الدور الأرضي)</label><input type="text" value={steelClaim.stage} onChange={(e) => setSteelClaim({ ...steelClaim, stage: e.target.value })} className="w-full p-2 rounded-xl border font-bold" /></div>
              <div className="md:col-span-2"><label className="text-[10px] font-bold text-slate-500">بيانات الأرض والحي والمخطط</label><input type="text" value={steelClaim.landDetails} onChange={(e) => setSteelClaim({ ...steelClaim, landDetails: e.target.value })} className="w-full p-2 rounded-xl border font-bold" /></div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-center border-collapse">
                <thead>
                  <tr className="bg-blue-950 text-white">
                    <th className="p-2">قطر السيخ</th>
                    <th className="p-2">الكمية (طن)</th>
                    <th className="p-2">سعر التعاقد</th>
                    <th className="p-2">الـ {steelClaim.tolerancePct}% التغيير بالعقد</th>
                    <th className="p-2">سعر التعاقد + {steelClaim.tolerancePct}%</th>
                    <th className="p-2">السعر الحالي للحديد</th>
                    <th className="p-2">الفرق لصالح المؤسسة</th>
                    <th className="p-2">الإجمالي بدون الضريبة</th>
                    <th className="p-2">الإجمالي شامل الضريبة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {steelClaim.rows.map((r, idx) => {
                    const add10 = +(r.contractPrice * (steelClaim.tolerancePct / 100)).toFixed(2);
                    const after10 = +(r.contractPrice + add10).toFixed(2);
                    const diff = Math.max(0, +(r.currentPrice - after10).toFixed(2));
                    const noVat = +(r.qty * diff).toFixed(2);
                    const withVat = +(noVat * (1 + steelClaim.vatPct / 100)).toFixed(2);
                    return (
                      <tr key={idx}>
                        <td className="p-2 font-black text-blue-950">{r.dia}</td>
                        <td className="p-1.5"><input type="number" step="0.1" value={r.qty} onChange={(e) => setSteelClaim({ ...steelClaim, rows: steelClaim.rows.map((x, j) => j === idx ? { ...x, qty: Number(e.target.value) || 0 } : x) })} className="w-16 p-1 text-center rounded border font-bold" /></td>
                        <td className="p-1.5"><input type="number" value={r.contractPrice} onChange={(e) => setSteelClaim({ ...steelClaim, rows: steelClaim.rows.map((x, j) => j === idx ? { ...x, contractPrice: Number(e.target.value) || 0 } : x) })} className="w-20 p-1 text-center rounded border font-bold" /></td>
                        <td className="p-2 text-slate-600">{add10}</td>
                        <td className="p-2 font-bold">{after10}</td>
                        <td className="p-1.5"><input type="number" value={r.currentPrice} onChange={(e) => setSteelClaim({ ...steelClaim, rows: steelClaim.rows.map((x, j) => j === idx ? { ...x, currentPrice: Number(e.target.value) || 0 } : x) })} className="w-20 p-1 text-center rounded border border-amber-300 bg-amber-50 font-black text-amber-900" /></td>
                        <td className="p-2 font-black text-emerald-700">{diff}</td>
                        <td className="p-2 font-bold">{noVat.toLocaleString()}</td>
                        <td className="p-2 font-black text-blue-950">{withVat.toLocaleString()}</td>
                      </tr>
                    );
                  })}
                  <tr className="bg-amber-100 font-black text-blue-950">
                    <td className="p-2.5">الإجمالي</td>
                    <td className="p-2.5">{+steelClaim.rows.reduce((a, b) => a + Number(b.qty), 0).toFixed(2)} طن</td>
                    <td className="p-2.5">-</td>
                    <td className="p-2.5">-</td>
                    <td className="p-2.5">-</td>
                    <td className="p-2.5">-</td>
                    <td className="p-2.5">-</td>
                    <td className="p-2.5">{(+steelClaim.rows.reduce((a, r) => a + r.qty * Math.max(0, r.currentPrice - r.contractPrice * (1 + steelClaim.tolerancePct / 100)), 0).toFixed(2)).toLocaleString()}</td>
                    <td className="p-2.5 text-emerald-800">{Math.round(steelClaim.rows.reduce((a, r) => a + r.qty * Math.max(0, r.currentPrice - r.contractPrice * (1 + steelClaim.tolerancePct / 100)) * (1 + steelClaim.vatPct / 100), 0)).toLocaleString()} ر.س</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
    </div>
  );
}
