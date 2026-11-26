// RumahKas — charts drawn by hand as inline SVG. No library, no network.
import { fmtRp } from './format.js';

function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// A donut of how one month's spending splits across categories.
export function donutChart(segments, size) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  if (!total) return '<p class="muted">No spending recorded this month yet.</p>';
  const r = 62;
  const cx = 100;
  const cy = 100;
  const circumference = 2 * Math.PI * r;
  let offset = 0;
  let arcs = '';
  for (const s of segments) {
    const frac = s.value / total;
    const len = Math.max(0, frac * circumference - 1.5);
    arcs += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + s.color +
      '" stroke-width="30" stroke-dasharray="' + len.toFixed(1) + ' ' + (circumference - len).toFixed(1) +
      '" stroke-dashoffset="' + (-offset).toFixed(1) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')" />\n';
    offset += frac * circumference;
  }
  const hole = '<text x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#22302a">' +
    fmtRp(total) + '</text>' +
    '<text x="' + cx + '" y="' + (cy + 14) + '" text-anchor="middle" font-size="11" fill="#6b7a72">spent this month</text>';
  const legend = segments.map((s) =>
    '<span><i style="background:' + s.color + '"></i>' + esc(s.label) + ' · ' +
    Math.round((s.value / total) * 100) + '%</span>').join('');
  return '<div class="chart-wrap"><svg width="' + size + '" height="' + size + '" viewBox="0 0 200 200" role="img" ' +
    'aria-label="Spending by category, total ' + fmtRp(total) + '">' + arcs + hole + '</svg>' +
    '<div class="legend">' + legend + '</div></div>';
}

// Grouped bars: income beside spending for each month in the series.
export function barsChart(rows) {
  const w = 640;
  const h = 260;
  const padL = 58;
  const padB = 30;
  const padT = 14;
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.spent)), 1);
  const plotW = w - padL - 12;
  const plotH = h - padT - padB;
  const slot = plotW / rows.length;
  const barW = Math.min(26, slot * 0.32);
  let bars = '';
  let labels = '';
  rows.forEach((r, i) => {
    const x0 = padL + i * slot + slot / 2;
    const hIn = (r.income / max) * plotH;
    const hSp = (r.spent / max) * plotH;
    bars += '<rect x="' + (x0 - barW - 2).toFixed(1) + '" y="' + (padT + plotH - hIn).toFixed(1) +
      '" width="' + barW + '" height="' + hIn.toFixed(1) + '" rx="3" fill="#1e5c46"><title>' +
      esc(r.label) + ' income ' + fmtRp(r.income) + '</title></rect>\n';
    bars += '<rect x="' + (x0 + 2).toFixed(1) + '" y="' + (padT + plotH - hSp).toFixed(1) +
      '" width="' + barW + '" height="' + hSp.toFixed(1) + '" rx="3" fill="#c96f4a"><title>' +
      esc(r.label) + ' spending ' + fmtRp(r.spent) + '</title></rect>\n';
    labels += '<text x="' + x0.toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle" font-size="12" fill="#6b7a72">' +
      esc(r.label) + '</text>\n';
  });
  const grid = [0.25, 0.5, 0.75, 1].map((f) => {
    const y = padT + plotH * (1 - f);
    return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (w - 12) + '" y2="' + y.toFixed(1) +
      '" stroke="#e4dccb" stroke-width="1" />' +
      '<text x="' + (padL - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#6b7a72">' +
      Math.round((max * f) / 1000000) + ' jt</text>';
  }).join('\n');
  return '<div class="chart-wrap"><svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" role="img" ' +
    'aria-label="Income and spending by month">' + grid + bars + labels + '</svg>' +
    '<div class="legend"><span><i style="background:#1e5c46"></i>Income</span>' +
    '<span><i style="background:#c96f4a"></i>Spending</span></div></div>';
}
