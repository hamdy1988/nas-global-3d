export function buildAutoJournals({ invoices = [], bills = [], receipts = [], vendorPayments = [], creditNotes = [], calcInvTotals }) {
  const entries = [];
  invoices.forEach((inv) => {
    const t = calcInvTotals(inv);
    entries.push({ id: `JE-${inv.id}`, date: inv.date, desc: `قيد مبيعات آلي - فاتورة ${inv.id} (${inv.client})`, debitAcc: '1201', creditAcc: '4101', amount: t.net, auto: true });
    if (t.vat > 0) entries.push({ id: `JEV-${inv.id}`, date: inv.date, desc: `ضريبة مخرجات 15% - ${inv.id}`, debitAcc: '1201', creditAcc: '2201', amount: t.vat, auto: true });
    if (inv.status === 'مدفوعة') entries.push({ id: `JEP-INV-${inv.id}`, date: inv.date, desc: `تحصيل آلي لفاتورة مدفوعة - ${inv.id} (${inv.client})`, debitAcc: '1102', creditAcc: '1201', amount: t.total, auto: true });
  });
  bills.forEach((b) => {
    entries.push({ id: `JEB-${b.id}`, date: b.date, desc: `قيد مشتريات آلي - ${b.id} (${b.supplier})`, debitAcc: '5101', creditAcc: '2101', amount: Number(b.netAmount || 0), auto: true });
    if (Number(b.vatAmount || 0) > 0) entries.push({ id: `JEBV-${b.id}`, date: b.date, desc: `ضريبة مدخلات 15% - ${b.id}`, debitAcc: '2201', creditAcc: '2101', amount: Number(b.vatAmount), auto: true });
  });
  receipts.forEach((r) => {
    entries.push({ id: `JER-${r.id}`, date: r.date, desc: `قيد سند قبض آلي - ${r.id} (${r.client})`, debitAcc: '1102', creditAcc: '1201', amount: Number(r.amount || 0), auto: true });
  });
  vendorPayments.forEach((p) => {
    entries.push({ id: `JEP-${p.id}`, date: p.date, desc: `قيد سند صرف آلي - ${p.id} (${p.vendor})`, debitAcc: '2101', creditAcc: '1102', amount: Number(p.amount || 0), auto: true });
  });
  creditNotes.forEach((c) => {
    const tot = Number(c.netAmount || 0) + Number(c.vatAmount || 0);
    entries.push({ id: `JEC-${c.id}`, date: c.date, desc: `قيد إشعار دائن آلي - ${c.id} (${c.client})`, debitAcc: '4101', creditAcc: '1201', amount: tot, auto: true });
  });
  return entries;
}
