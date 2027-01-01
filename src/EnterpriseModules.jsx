import React, { useState, useEffect } from 'react';
import { Lock, ShieldCheck, Landmark, Truck, Users, Plus, CheckCircle2, Trash2 } from 'lucide-react';

export default function EnterpriseModules({ tab, coa = [], journals = [], setJournals, orgName }) {
  const [lockDate, setLockDate] = useState(() => localStorage.getItem('nas_erp_lock_date') || '');
  const [auditLogs, setAuditLogs] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_audit_logs_v1')) || []; } catch { return []; } });
  const [bankAcc, setBankAcc] = useState('بنك الإنماء 001');
  const [stmtBal, setStmtBal] = useState('');
  const [reconciledIds, setReconciledIds] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_reconciled_ids_v1')) || []; } catch { return []; } });
  const [assets, setAssets] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_fixed_assets_v1')) || []; } catch { return []; } });
  const [assetForm, setAssetForm] = useState({ name: '', category: 'سيارات ومعدات', date: '2026-01-01', cost: '', years: '5', salvage: '0' });
  const [payroll, setPayroll] = useState(() => { try { return JSON.parse(localStorage.getItem('nas_wps_payroll_v1')) || [{ id: 'EMP-1', name: 'مهندس مشروع', basic: 8000, housing: 2000, transport: 800, advance: 0 }]; } catch { return []; } });
  const [empForm, setEmpForm] = useState({ name: '', basic: '', housing: '', transport: '', advance: '0' });

  useEffect(() => { localStorage.setItem('nas_audit_logs_v1', JSON.stringify(auditLogs)); }, [auditLogs]);
  useEffect(() => { localStorage.setItem('nas_reconciled_ids_v1', JSON.stringify(reconciledIds)); }, [reconciledIds]);
  useEffect(() => { localStorage.setItem('nas_fixed_assets_v1', JSON.stringify(assets)); }, [assets]);
  useEffect(() => { localStorage.setItem('nas_wps_payroll_v1', JSON.stringify(payroll)); }, [payroll]);

  const logAction = (action, details) => {
    setAuditLogs((p) => [{ id: Date.now(), time: new Date().toLocaleString('ar-SA'), user: orgName || 'المدير المالي', action, details }, ...p]);
  };

  if (tab === 'period_lock') {
    return (
      <div className="space-y-5 text-xs">
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-600 text-white rounded-xl"><Lock className="w-5 h-5" /></div>
            <div>
              <h3 className="text-sm font-black text-amber-950">إقفال الفترات المالية والضريبية (Period Locking)</h3>
              <p className="text-amber-800 mt-0.5">يمنع تعديل أو حذف أي فاتورة أو قيد بتاريخ يسبق أو يساوي تاريخ الإقفال لحماية الإقرارات الضريبية المعتمدة.</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input type="date" value={lockDate} onChange={(e) => setLockDate(e.target.value)} className="p-2 rounded-xl border bg-white font-mono font-bold" />
            <button type="button" onClick={() => { localStorage.setItem('nas_erp_lock_date', lockDate); logAction('تحديث قفل الفترة', 'تم إقفال الفترات حتى تاريخ: ' + (lockDate || 'مفتوح')); alert('✓ تم تفعيل قفل الفترة المالية بنجاح!'); }} className="bg-slate-900 text-white px-4 py-2 rounded-xl font-black">حفظ القفل</button>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="p-3.5 bg-slate-50 border-b font-black text-slate-800 flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-600" /> سجل التدقيق والرقابة المالية (Audit Log) — ({auditLogs.length})</div>
          <table className="w-full text-right border-collapse">
            <thead><tr className="border-b text-slate-500"><th className="p-2.5">الوقت والتاريخ</th><th className="p-2.5">المستخدم</th><th className="p-2.5">نوع الإجراء</th><th className="p-2.5">التفاصيل</th></tr></thead>
            <tbody className="divide-y">
              {auditLogs.length ? auditLogs.map((l) => (<tr key={l.id}><td className="p-2.5 font-mono text-slate-500">{l.time}</td><td className="p-2.5 font-bold">{l.user}</td><td className="p-2.5 font-black text-blue-700">{l.action}</td><td className="p-2.5">{l.details}</td></tr>)) : <tr><td colSpan={4} className="p-6 text-center text-slate-400">لا توجد عمليات مسجلة في سجل التدقيق بعد</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    );
  }
  if (tab === 'bank_recon') {
    const bankCoa = coa.find((a) => String(a.name).includes(bankAcc));
    const bookBal = Number(bankCoa?.balance || 0);
    const diff = +(Number(stmtBal || 0) - bookBal).toFixed(2);
    return (
      <div className="space-y-4 text-xs">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div><label className="block font-bold text-slate-600 mb-1">الحساب البنكي</label><select value={bankAcc} onChange={(e) => setBankAcc(e.target.value)} className="w-full p-2.5 rounded-xl border font-bold bg-slate-50"><option value="بنك الإنماء 001">بنك الإنماء 001</option><option value="الإنماء 004">الإنماء 004</option><option value="بنك الراجحي">بنك الراجحي</option><option value="بنك البلاد">بنك البلاد</option></select></div>
          <div><label className="block font-bold text-slate-600 mb-1">رصيد كشف البنك الفعلي (SAR)</label><input type="number" step="0.01" placeholder="أدخل رصيد كشف البنك..." value={stmtBal} onChange={(e) => setStmtBal(e.target.value)} className="w-full p-2.5 rounded-xl border font-mono font-black" /></div>
          <div className="p-2.5 rounded-xl bg-slate-50 border"><div className="text-[11px] text-slate-500">الرصيد الدفتري بالنظام</div><div className="font-mono font-black text-sm text-slate-900">{bookBal.toLocaleString()} SAR</div></div>
          <div className={`p-2.5 rounded-xl border ${Math.abs(diff) < 0.01 ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'}`}><div className="text-[11px]">فرق التسوية</div><div className="font-mono font-black text-sm">{diff.toLocaleString()} SAR</div></div>
        </div>
        {Math.abs(diff) >= 0.01 && stmtBal !== '' && (
          <div className="flex justify-end"><button type="button" onClick={() => { setJournals((p) => [{ id: Date.now(), date: new Date().toISOString().slice(0, 10), costCenter: 'عام', debitCode: diff > 0 ? (bankCoa?.code || '1002') : '5090', creditCode: diff > 0 ? '4090' : (bankCoa?.code || '1002'), amount: Math.abs(diff), desc: 'قيد تسوية فروقات بنكية - ' + bankAcc }, ...p]); logAction('تسوية بنكية', 'ترحيل فرق تسوية بقيمة ' + diff + ' لحساب ' + bankAcc); alert('✓ تم ترحيل قيد التسوية البنكية بنجاح!'); }} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-black">✓ ترحيل قيد تسوية الفرق ({Math.abs(diff).toLocaleString()} SAR)</button></div>
        )}
      </div>
    );
  }

  if (tab === 'fixed_assets') {
    const addAsset = (e) => {
      e.preventDefault();
      if (!assetForm.name || !assetForm.cost) return;
      const cost = Number(assetForm.cost || 0), years = Number(assetForm.years || 5), salvage = Number(assetForm.salvage || 0);
      const monthlyDep = +((cost - salvage) / (years * 12)).toFixed(2);
      setAssets((p) => [{ id: 'AST-' + Date.now().toString().slice(-4), ...assetForm, cost, years, salvage, monthlyDep, accDep: 0 }, ...p]);
      logAction('إضافة أصل ثابت', assetForm.name + ' بتكلفة ' + cost + ' SAR');
      setAssetForm({ name: '', category: 'سيارات ومعدات', date: '2026-01-01', cost: '', years: '5', salvage: '0' });
    };
    const runMonthlyDep = () => {
      const totDep = +assets.reduce((s, a) => s + Number(a.monthlyDep || 0), 0).toFixed(2);
      if (totDep <= 0) return;
      setAssets((p) => p.map((a) => ({ ...a, accDep: +(Number(a.accDep || 0) + Number(a.monthlyDep || 0)).toFixed(2) })));
      setJournals((p) => [{ id: Date.now(), date: new Date().toISOString().slice(0, 10), costCenter: 'عام', debitCode: '5080', creditCode: '1590', amount: totDep, desc: 'قسط الإهلاك الشهري للأصول الثابتة' }, ...p]);
      logAction('ترحيل إهلاك شهري', 'قيد إهلاك آلي بمبلغ ' + totDep + ' SAR');
      alert('✓ تم احتساب وترحيل قيد الإهلاك الشهري (' + totDep.toLocaleString() + ' SAR) للأرباح والخسائر والميزانية!');
    };
    return (
      <div className="space-y-4 text-xs">
        <div className="flex justify-between items-center"><h3 className="text-sm font-black text-slate-900">سجل الأصول الثابتة والإهلاك الآلي ({assets.length})</h3><button type="button" onClick={runMonthlyDep} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl font-black">⚡ تشغيل وترحيل الإهلاك الشهري</button></div>
        <form onSubmit={addAsset} className="grid grid-cols-2 md:grid-cols-6 gap-2 bg-slate-50 p-3 rounded-2xl border">
          <input type="text" placeholder="اسم الأصل (مثال: رافعة / سيارة) *" value={assetForm.name} onChange={(e) => setAssetForm({ ...assetForm, name: e.target.value })} className="p-2 rounded-xl border bg-white" />
          <input type="date" value={assetForm.date} onChange={(e) => setAssetForm({ ...assetForm, date: e.target.value })} className="p-2 rounded-xl border bg-white font-mono" />
          <input type="number" placeholder="تكلفة الشراء (SAR) *" value={assetForm.cost} onChange={(e) => setAssetForm({ ...assetForm, cost: e.target.value })} className="p-2 rounded-xl border bg-white font-mono" />
          <input type="number" placeholder="العمر (سنوات)" value={assetForm.years} onChange={(e) => setAssetForm({ ...assetForm, years: e.target.value })} className="p-2 rounded-xl border bg-white font-mono" />
          <input type="number" placeholder="قيمة الخردة" value={assetForm.salvage} onChange={(e) => setAssetForm({ ...assetForm, salvage: e.target.value })} className="p-2 rounded-xl border bg-white font-mono" />
          <button type="submit" className="bg-blue-600 text-white rounded-xl font-black">+ إضافة أصل</button>
        </form>
        <table className="w-full text-right border-collapse bg-white border rounded-2xl overflow-hidden">
          <thead><tr className="bg-slate-50 border-b"><th className="p-2.5">الرمز</th><th className="p-2.5">الأصل</th><th className="p-2.5">التكلفة</th><th className="p-2.5">الإهلاك الشهري</th><th className="p-2.5">مجمع الإهلاك</th><th className="p-2.5">القيمة الدفترية</th></tr></thead>
          <tbody className="divide-y">
            {assets.map((a) => (<tr key={a.id}><td className="p-2.5 font-mono font-bold text-blue-700">{a.id}</td><td className="p-2.5 font-bold">{a.name}</td><td className="p-2.5 font-mono">{Number(a.cost).toLocaleString()}</td><td className="p-2.5 font-mono text-amber-700">{Number(a.monthlyDep).toLocaleString()}</td><td className="p-2.5 font-mono text-rose-700">{Number(a.accDep || 0).toLocaleString()}</td><td className="p-2.5 font-mono font-black text-emerald-800">{(Number(a.cost) - Number(a.accDep || 0)).toLocaleString()} SAR</td></tr>))}
          </tbody>
        </table>
      </div>
    );
  }
  if (tab === 'wps_payroll') {
    const addEmp = (e) => {
      e.preventDefault();
      if (!empForm.name || !empForm.basic) return;
      setPayroll((p) => [...p, { id: 'EMP-' + (p.length + 1), name: empForm.name, basic: Number(empForm.basic), housing: Number(empForm.housing || 0), transport: Number(empForm.transport || 0), advance: Number(empForm.advance || 0) }]);
      setEmpForm({ name: '', basic: '', housing: '', transport: '', advance: '0' });
    };
    const totNetPay = +payroll.reduce((s, m) => s + (Number(m.basic) + Number(m.housing) + Number(m.transport) - Number(m.advance || 0)), 0).toFixed(2);
    const postPayroll = () => {
      if (totNetPay <= 0) return;
      setJournals((p) => [{ id: Date.now(), date: new Date().toISOString().slice(0, 10), costCenter: 'عام', debitCode: '5010', creditCode: '1002', amount: totNetPay, desc: 'ترحيل مسير الرواتب الشهري (WPS Payroll)' }, ...p]);
      logAction('ترحيل مسير رواتب', 'صرف وترحيل مسير رواتب بمبلغ ' + totNetPay + ' SAR');
      alert('✓ تم ترحيل قيد مسير الرواتب الشهري (' + totNetPay.toLocaleString() + ' SAR) بنجاح!');
    };
    const exportWps = () => {
      const csv = ['EmpID,Name,Basic,Housing,Transport,AdvanceDeduction,NetSalary', ...payroll.map((m) => [m.id, m.name, m.basic, m.housing, m.transport, m.advance || 0, (Number(m.basic) + Number(m.housing) + Number(m.transport) - Number(m.advance || 0))].join(','))].join('\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })); a.download = 'WPS_Payroll.csv'; a.click();
    };
    return (
      <div className="space-y-4 text-xs">
        <div className="flex flex-wrap justify-between items-center gap-2"><h3 className="text-sm font-black text-slate-900">مسير الرواتب والأجور وحماية الأجور (WPS Payroll)</h3><div className="flex gap-2"><button type="button" onClick={exportWps} className="bg-slate-800 text-white px-3.5 py-2 rounded-xl font-black">📤 تصدير ملف WPS</button><button type="button" onClick={postPayroll} className="bg-emerald-600 text-white px-4 py-2 rounded-xl font-black">✓ ترحيل قيد الرواتب ({totNetPay.toLocaleString()} SAR)</button></div></div>
        <form onSubmit={addEmp} className="grid grid-cols-2 md:grid-cols-6 gap-2 bg-slate-50 p-3 rounded-2xl border">
          <input type="text" placeholder="اسم الموظف *" value={empForm.name} onChange={(e) => setEmpForm({ ...empForm, name: e.target.value })} className="p-2 rounded-xl border bg-white" />
          <input type="number" placeholder="الراتب الأساسي *" value={empForm.basic} onChange={(e) => setEmpForm({ ...empForm, basic: e.target.value })} className="p-2 rounded-xl border bg-white font-mono" />
          <input type="number" placeholder="بدل سكن" value={empForm.housing} onChange={(e) => setEmpForm({ ...empForm, housing: e.target.value })} className="p-2 rounded-xl border bg-white font-mono" />
          <input type="number" placeholder="بدل نقل" value={empForm.transport} onChange={(e) => setEmpForm({ ...empForm, transport: e.target.value })} className="p-2 rounded-xl border bg-white font-mono" />
          <input type="number" placeholder="استقطاع سلفة" value={empForm.advance} onChange={(e) => setEmpForm({ ...empForm, advance: e.target.value })} className="p-2 rounded-xl border bg-white font-mono" />
          <button type="submit" className="bg-blue-600 text-white rounded-xl font-black">+ إضافة موظف</button>
        </form>
        <table className="w-full text-right border-collapse bg-white border rounded-2xl overflow-hidden">
          <thead><tr className="bg-slate-50 border-b"><th className="p-2.5">الرقم</th><th className="p-2.5">الموظف</th><th className="p-2.5">الأساسي</th><th className="p-2.5">سكن</th><th className="p-2.5">نقل</th><th className="p-2.5">خصم سلفة</th><th className="p-2.5">صافي الراتب</th></tr></thead>
          <tbody className="divide-y">
            {payroll.map((m) => (<tr key={m.id}><td className="p-2.5 font-mono text-blue-700 font-bold">{m.id}</td><td className="p-2.5 font-bold">{m.name}</td><td className="p-2.5 font-mono">{Number(m.basic).toLocaleString()}</td><td className="p-2.5 font-mono">{Number(m.housing).toLocaleString()}</td><td className="p-2.5 font-mono">{Number(m.transport).toLocaleString()}</td><td className="p-2.5 font-mono text-rose-600">{Number(m.advance || 0).toLocaleString()}</td><td className="p-2.5 font-mono font-black text-emerald-800">{(Number(m.basic) + Number(m.housing) + Number(m.transport) - Number(m.advance || 0)).toLocaleString()} SAR</td></tr>))}
          </tbody>
        </table>
      </div>
    );
  }
  return null;
}
