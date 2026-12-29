import React, { useState } from 'react';
import { ChevronDown, ChevronLeft, Home, Package, ShoppingCart, ShoppingBag, Clock, Landmark, UserCheck, BarChart3, FolderOpen, Settings } from 'lucide-react';

export default function ZohoSidebar({ orgProfile, companyVat, accTab, setAccTab, counts }) {
  const [open, setOpen] = useState({ sales: true, purchases: true, accountant: true, time: false, settings: false });
  const tg = (g) => setOpen((p) => ({ ...p, [g]: !p[g] }));

  const menu = [
    { id: 'home', label: 'الرئيسية', icon: Home, single: true },
    { id: 'items', label: `العناصر (${counts.items})`, icon: Package, single: true },
    {
      group: 'sales', label: 'المبيعات', icon: ShoppingCart,
      children: [
        { id: 'customers', label: 'العملاء' },
        { id: 'estimates', label: 'التقديرات' },
        { id: 'retainer_invoices', label: 'فواتير المقدم' },
        { id: 'sales_orders', label: 'طلبات المبيعات' },
        { id: 'invoices', label: 'الفواتير' },
        { id: 'recurring_invoices', label: 'فواتير متكررة' },
        { id: 'delivery_challans', label: 'نماذج تسليم' },
        { id: 'receipts', label: 'المدفوعات المستلمة' },
        { id: 'credit_notes', label: 'الإشعارات الدائنة' }
      ]
    },
    {
      group: 'purchases', label: 'المشتريات', icon: ShoppingBag,
      children: [
        { id: 'vendors', label: 'البائعون' },
        { id: 'expenses', label: 'المصروفات' },
        { id: 'recurring_expenses', label: 'المصروفات المتكررة' },
        { id: 'purchase_orders', label: 'طلبات الشراء' },
        { id: 'bills', label: 'الفواتير الشراء' },
        { id: 'recurring_bills', label: 'الفواتير الشراء المتكررة' },
        { id: 'vendor_payments', label: 'طريقة السداد' },
        { id: 'vendor_credits', label: 'ائتمانات الموردين' }
      ]
    },
    {
      group: 'time', label: 'تتبع الوقت', icon: Clock,
      children: [{ id: 'sector_ops', label: 'المشاريع والتشغيل' }]
    },
    { id: 'banking', label: 'الأعمال المصرفية', icon: Landmark, single: true },
    {
      group: 'accountant', label: 'المحاسب', icon: UserCheck,
      children: [
        { id: 'coa', label: 'دفاتر اليومية اليدوية' },
        { id: 'bulk_update', label: 'تحديث مجمع' },
        { id: 'tax_payments', label: 'مدفوعات الضرائب' },
        { id: 'tax_adjustments', label: 'تسويات الضرائب' },
        { id: 'currency_adjustments', label: 'تسويات العملة' },
        { id: 'coa_tree', label: 'مخطط الحسابات' },
        { id: 'budgets', label: 'الميزانيات' },
        { id: 'transaction_locking', label: 'تجميد المعاملة' }
      ]
    },
    { id: 'reports', label: 'التقارير', icon: BarChart3, single: true },
    { id: 'documents', label: 'مستندات', icon: FolderOpen, single: true },
    {
      group: 'settings', label: 'الإعدادات', icon: Settings,
      children: [{ id: 'users', label: 'المستخدمون والباقات' }, { id: 'settings', label: 'إعدادات المنشأة' }]
    }
  ];

  return (
    <aside className="w-full lg:w-64 bg-[#f7f8fa] border-l border-slate-200 text-slate-700 flex flex-col justify-between p-2.5 shrink-0 select-none h-[calc(100vh-88px)] overflow-y-auto">
      <div className="space-y-1">
        <div className="flex items-center justify-between px-2.5 py-2 border-b border-slate-200 mb-1.5">
          <span className="font-black text-slate-900 text-xs truncate">{orgProfile?.name || 'المنظومة السحابية'}</span>
          <span className="text-[9px] bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-mono font-bold">ZATCA</span>
        </div>
        {menu.map((item) => {
          const Icon = item.icon;
          if (item.single) {
            const active = accTab === item.id;
            return (
              <button key={item.id} type="button" onClick={() => setAccTab(item.id)} className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition ${active ? 'bg-blue-600 text-white shadow-xs' : 'hover:bg-slate-200/70 text-slate-700'}`}>
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-500'}`} /><span>{item.label}</span>
              </button>
            );
          }
          const isOpen = open[item.group];
          return (
            <div key={item.group} className="space-y-0.5">
              <button type="button" onClick={() => tg(item.group)} className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition ${isOpen ? 'border border-blue-500/70 bg-white text-blue-950 shadow-2xs' : 'hover:bg-slate-200/70 text-slate-700'}`}>
                <span className="flex items-center gap-2.5"><Icon className="w-4 h-4 shrink-0 text-slate-600" />{item.label}</span>
                {isOpen ? <ChevronDown className="w-3.5 h-3.5 text-slate-500" /> : <ChevronLeft className="w-3.5 h-3.5 text-slate-400" />}
              </button>
              {isOpen && (
                <div className="pr-5 space-y-0.5 pt-0.5">
                  {item.children.map((ch) => (
                    <button key={ch.id} type="button" onClick={() => setAccTab(ch.id)} className={`w-full text-right px-3 py-1.5 rounded-lg text-[11px] font-bold transition ${accTab === ch.id ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-200/60'}`}>
                      {ch.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="text-[10px] text-slate-400 font-mono border-t border-slate-200 pt-2 text-center mt-3">VAT: {companyVat}</div>
    </aside>
  );
}
