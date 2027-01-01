export function formatZohoDate(raw) {
  const s = String(raw || '').trim().slice(0, 10);
  const m = s.match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})$/);
  if (!m) return s;
  const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const mo = months[Number(m[2]) - 1] || m[2];
  return m[3].padStart(2, '0') + ' ' + mo + ' ' + m[1];
}
