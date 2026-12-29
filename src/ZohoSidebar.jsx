import React, { useState } from 'react';
import { ChevronDown, ChevronLeft, Home, Briefcase, FileText, BookOpen, BarChart3, Settings, ShoppingCart, Layers } from 'lucide-react';
export default function ZohoSidebar({ orgProfile, companyVat, accTab, setAccTab, counts }) {
  const [open, setOpen] = useState({ sales: true, purchases: true, accounting: true, settings: true });
  const tg = (g) => setOpen((p) => ({ ...p, [g]: !p[g] }));
  const groups = [
    { id: 'home', label: 'لوحة المعلومات', icon: Home, single: true },
    { id: 'sector_ops', label: 'وحدة التشغيل التخصصية', icon: Layers, single: true },
    { id: 'items', label: `الأصناف والمخزون (${counts.items})`, icon: Briefcase, single: true },
    { group: 'sales', label: 'المبيعات', icon: FileText, children: [{ id: 'customers', label: `العملاء (${counts.customers})` }, { id: 'estimates', label: `التقديرات (${counts.estimates})` }, { id: 'invoices', label: `الفواتير الضريبية (${counts.invoices})` }, { id: 'receipts', label: `القبض والمرتجعات (${counts.receipts})` }] },
    { group: 'purchases', label: 'المشتريات', icon: ShoppingCart, children: [{ id: 'vendors', label: `الموردون (${counts.vendors})` }, { id: 'bills', label: `فواتير الشراء (${counts.bills})` }] },
    { group: 'accounting', label: 'المحاسبة', icon: BookOpen, children: [{ id: 'coa', label: `مخطط الحسابات والقيود (${counts.coa})` }] },
    { id: 'reports', label: 'التقارير والميزانية', icon: BarChart3, single: true },
    { group: 'settings', label: 'الإعدادات', icon: Settings, children: [{ id: 'users', label: 'المستخدمون والباقات' }, { id: 'settings', label: 'إعدادات المنشأة' }] }
  ];
  return (
    <aside className="w-full md:w-64 bg-[#1e2638] text-slate-300 flex flex-col justify-between p-3.5 shrink-0 select-none">
      <div className="space-y-1">
        <div className="flex items-center justify-between px-2 py-2.5 border-b border-slate-700/70 mb-2"><span className="font-black text-white text-sm truncate">{orgProfile?.name || 'Books ERP'}</span><span className="text-[10px] bg-blue-600/30 text-blue-300 px-2 py-0.5 rounded font-mono">ZATCA</span></div>
        {groups.map((item) => {
          const Icon = item.icon;
          if (item.single) return (<button key={item.id} type="button" onClick={() => setAccTab(item.id)} className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition ${accTab === item.id ? 'bg-blue-600 text-white shadow' : 'hover:bg-slate-800/80 text-slate-300'}`}><Icon className="w-4 h-4 shrink-0" /><span>{item.label}</span></button>);
          const isOpen = open[item.group];
          return (<div key={item.group} className="space-y-0.5"><button type="button" onClick={() => tg(item.group)} className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold hover:bg-slate-800/80 text-slate-200"><span className="flex items-center gap-2.5"><Icon className="w-4 h-4 shrink-0 text-blue-400" />{item.label}</span>{isOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}</button>{isOpen && (<div className="pr-6 space-y-0.5 border-r border-slate-700 mr-4">{item.children.map((ch) => (<button key={ch.id} type="button" onClick={() => setAccTab(ch.id)} className={`w-full text-right px-3 py-2 rounded-lg text-[11px] font-bold transition ${accTab === ch.id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}>{ch.label}</button>))}</div>)}</div>);
        })}
      </div>
      <div className="text-[10px] text-slate-400 font-mono border-t border-slate-700/70 pt-2.5 text-center mt-4">VAT: {companyVat}</div>
    </aside>
  );
}
