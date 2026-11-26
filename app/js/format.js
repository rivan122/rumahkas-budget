// RumahKas — small formatting helpers, one job: present money and dates.
export function fmtRp(amount) {
  const sign = amount < 0 ? '−' : '';
  // Non-breaking space keeps "Rp" glued to its number on narrow screens.
  return sign + 'Rp ' + Math.abs(Math.round(amount)).toLocaleString('id-ID');
}

export function fmtSigned(amount) {
  return (amount >= 0 ? '+' : '−') + 'Rp ' + Math.abs(Math.round(amount)).toLocaleString('id-ID');
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function monthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return MONTHS[m - 1] + ' ' + y;
}

export function monthShort(ym) {
  const [y, m] = ym.split('-').map(Number);
  return MONTHS_SHORT[m - 1] + ' ' + String(y).slice(2);
}

export function dateLabel(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return d + ' ' + MONTHS_SHORT[m - 1] + ' ' + y;
}

export function todayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + d;
}

export function clampMonth(iso) {
  return iso.slice(0, 7);
}

export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}
