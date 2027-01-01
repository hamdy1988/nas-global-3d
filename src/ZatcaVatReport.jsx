import React, { useState } from 'react';

export default function ZatcaVatReport({ orgName, invoices = [], projects = [], calcInvTotals }) {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [proj, setProj] = useState('All');
  const [applied, setApplied] = useState({ f: '', t: '', p: 'All' });

  const readStore = (suffix, fb = []) => {
    let all = Array.isArray(fb) && fb.length ? fb : [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('nas_') && k.endsWith(suffix)) {
        try { const a = JSON.parse(localStorage.getItem(k) || '[]'); if (Array.isArray(a) && a.length > all.length) all = a; } catch {}
      }
    }
    return all;
  };
  const allI = Array.isArray(invoices) && invoices.length ? invoices : readStore('_invoices_v1');
  const allB = readStore('_bills_v1');
  const resolveProj = (v) => {
    const s = String(v || 'عام').trim();
    const h = (projects || []).find((p) => String(p.id) === s || String(p.code) === s || String(p.name).trim() === s);
    return h ? h.name : s;
  };
  const matchP = (target, cp, ex) => {
    if (target === 'All') return true;
    const hay = (String(cp || '') + ' ' + String(ex || '')).toLowerCase();
    const words = String(target).replace(/المكرم|المكرمة|السيد|فيلا|مشروع|تعاقد|كمبوند|\/|\\|-/g, ' ').trim().split(/\s+/).filter((w) => w.length > 2);
    return hay.includes(target.toLowerCase()) || (words.length > 0 && words.some((w) => hay.includes(w.toLowerCase())));
  };

  let sNet = 0, sVat = 0, pNet = 0, pVat = 0;
  allI.forEach((inv) => {
    const d = String(inv.date || '').trim().slice(0, 10);
    if (applied.f && d < applied.f) return;
    if (applied.t && d > applied.t) return;
    if (!matchP(applied.p, resolveProj(inv.project), (inv.project || '') + ' ' + (inv.client || ''))) return;
    const t = typeof calcInvTotals === 'function' ? calcInvTotals(inv) : { net: Number(inv.netAmount || 0), vat: Number(inv.vatAmount || 0) };
    sNet += Number(t.net || 0); sVat += Number(t.vat || 0);
  });
  allB.forEach((bl) => {
    const d = String(bl.date || '').trim().slice(0, 10);
    if (applied.f && d < applied.f) return;
    if (applied.t && d > applied.t) return;
    if (!matchP(applied.p, resolveProj(bl.project), (bl.project || '') + ' ' + (bl.supplier || ''))) return;
    pNet += Number(bl.netAmount || 0); pVat += Number(bl.vatAmount || 0);
  });
  const netDue = +(sVat - pVat).toFixed(2);
  const fmt = (n) => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2 });
  const projOpts = Array.from(new Set([...allI.map((x) => resolveProj(x.project)), ...allB.map((x) => resolveProj(x.project))].filter((x) => x && x !== 'عام' && !/^21354\d+$/.test(x))));
