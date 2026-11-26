/* ------------------------------------------------------------------
   Vector recreations of Charlie's own dashboards (from the old
   portfolio): same layouts, colours, fonts and numbers, redrawn
   crisp so they stay sharp at any size.

   sampleSVG(key)           → the full dashboard
   sampleSVG(key, [x,y,w,h]) → a crop of it (used for the 3D gallery)
------------------------------------------------------------------- */
import { T, R, L, smooth, f } from './charts.js';

const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "'Segoe UI', Geist, Inter, Arial, sans-serif";
const MONO = "Consolas, 'Courier New', monospace";
const S = (x, y, s, o = {}) => T(x, y, s, { fam: SERIF, ...o });
const N = (x, y, s, o = {}) => T(x, y, s, { fam: SANS, ...o });
const fmt = (n, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

const shadow = (id, op = 0.12, blur = 5, dy = 3) =>
  `<filter id="${id}" x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="${dy}" stdDeviation="${blur}" flood-color="#0f172a" flood-opacity="${op}"/></filter>`;
const grad = (id, stops, [x1, y1, x2, y2] = [0, 0, 0, 1]) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;

function pts(vals, x, y, w, h, min, max) {
  const n = vals.length;
  return vals.map((v, i) => (v == null ? null : [x + (w * i) / (n - 1), y + h - ((v - min) / (max - min)) * h]));
}
const poly = (P) => P.filter(Boolean).map((p, i) => `${i ? 'L' : 'M'}${f(p[0])},${f(p[1])}`).join(' ');

function ring(cx, cy, r, sw, parts, track) {
  const C = 2 * Math.PI * r;
  let s = track ? `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="none" stroke="${track}" stroke-width="${sw}"/>` : '';
  let off = 0;
  for (const [p, col] of parts) {
    s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-dasharray="${f(p * C)} ${f(C)}" stroke-dashoffset="${f(-off)}" transform="rotate(-90 ${f(cx)} ${f(cy)})"/>`;
    off += p * C;
  }
  return s;
}
function annulus(cx, cy, r1, r0, a0, a1) {
  const p = (r, a) => `${f(cx + r * Math.cos(a))},${f(cy + r * Math.sin(a))}`;
  const lg = a1 - a0 > Math.PI ? 1 : 0;
  return `M${p(r1, a0)} A${r1},${r1} 0 ${lg} 1 ${p(r1, a1)} L${p(r0, a1)} A${r0},${r0} 0 ${lg} 0 ${p(r0, a0)} Z`;
}
function hex(cx, cy, r) {
  return 'M' + Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${f(cx + r * Math.cos(a))},${f(cy + r * Math.sin(a))}`;
  }).join(' L') + ' Z';
}

/* =================================================================
   1. Personal Finance (Power BI)
================================================================= */
function personalFinance() {
  // Personal Finance report (Power BI). Same layout and figures as the original,
  // with a richer finish: slicer tiles, KPI trend areas, gridlines, data labels and colour scales.
  const W = 1360, H = 600, NAVY = '#1f3a6e', NAVY2 = '#3b5fa8', PINK = '#f0607a', LB = '#a9cdf7', TXT = '#2b2f38', MU = '#6b7280', GRID = '#eef0f4', GRN = '#15803d';
  const defs = shadow('pf-sh', 0.09, 7, 3) +
    grad('pf-hd', [[0, '#1d2230'], [0.6, '#2c3446'], [1, '#1f3a6e']], [0, 0, 1, 0]) +
    grad('pf-sd', [[0, '#2c3446'], [1, '#161a24']]) +
    grad('pf-cd', [[0, '#3a68b0'], [0.55, '#21447e'], [1, '#132a52']], [0, 0, 1, 1]) +
    grad('pf-ring', [[0, '#ff6aa2'], [1, '#8b5cf6']], [0, 0, 1, 1]) +
    grad('pf-gauge', [[0, '#3b5fa8'], [1, NAVY]], [0, 0, 1, 0]) +
    grad('pf-sav', [[0, NAVY2, 0.35], [1, NAVY2, 0.02]]) +
    grad('pf-inc', [[0, NAVY2, 0.22], [1, NAVY2, 0]]) +
    grad('pf-exp', [[0, PINK, 0.2], [1, PINK, 0]]) +
    grad('pf-kpi-g', [[0, '#22c55e', 0.22], [1, '#22c55e', 0]]) +
    grad('pf-kpi-r', [[0, PINK, 0.22], [1, PINK, 0]]);
  const card = (x, y, w, h, title) => R(x, y, w, h, '#fff', { rx: 14, stroke: '#e6e9ef', style: 'filter:url(#pf-sh)' }) +
    (title ? N(x + 18, y + 27, title, { size: 13.5, w: 700, fill: TXT }) : '');
  const dot = (x, y, c, r = 4) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${c}"/>`;

  let s = R(0, 0, W, H, '#f3f5f9');

  /* header */
  s += R(0, 0, W, 58, 'url(#pf-hd)');
  s += `<path d="${hex(44, 29, 18)}" fill="none" stroke="${LB}" stroke-width="4"/><path d="${hex(44, 29, 10)}" fill="${LB}" fill-opacity=".25" stroke="${LB}" stroke-width="2" stroke-opacity=".6"/>`;
  s += `<text x="76" y="40" font-family="${SANS}" font-size="29" font-weight="700" fill="#fff">Personal Finance <tspan font-weight="400" fill="#c9cdd3">Dashboard</tspan></text>`;
  // dropdown slicers
  [['Account', 'All'], ['Category', 'All']].forEach(([lab, val], i) => {
    const x = 760 + i * 170;
    s += N(x, 20, lab, { size: 9.5, w: 600, fill: '#aeb6c4' });
    s += R(x, 26, 156, 24, '#ffffff', { rx: 4, op: 0.1, stroke: '#5b6577' }) + N(x + 9, 42, val, { size: 11, fill: '#fff' });
    s += `<path d="M${x + 140},35 l4,4 4,-4" fill="none" stroke="#c9cdd3" stroke-width="1.4"/>`;
  });
  s += `<circle cx="1158" cy="29" r="17" fill="#3a3f47" stroke="url(#pf-ring)" stroke-width="3"/>` + N(1158, 33, 'CJ', { size: 11, w: 700, fill: '#fff', a: 'middle' });
  s += N(1186, 25, 'Designed & Developed by', { size: 10.5, w: 600, fill: '#d6d9de' }) + N(1186, 40, 'Charlie Jeff Placido', { size: 11, w: 700, fill: '#fff' });

  /* side panel: net savings, navigation, month + year slicer tiles */
  s += R(18, 74, 214, 508, 'url(#pf-sd)', { rx: 18, stroke: '#3c4456' });
  s += N(125, 112, 'NET SAVINGS', { size: 11, w: 700, fill: '#9aa6ba', a: 'middle', ls: 1.2 }) + N(125, 152, '₱804,067', { size: 33, w: 700, fill: LB, a: 'middle' });
  s += R(70, 164, 110, 20, '#22c55e', { rx: 10, op: 0.16 }) + N(125, 178, '▲ 12.4% this year', { size: 10.5, w: 700, fill: '#4ade80', a: 'middle' });
  s += L(36, 198, 214, 198, '#4a5366', { w: 1 });
  [['Overview', true], ['Income Insights'], ['Expense Insights']].forEach(([t, on], i) => {
    const y = 226 + i * 30;
    if (on) s += R(30, y - 15, 190, 26, '#ffffff', { rx: 8, op: 0.1 }) + R(30, y - 15, 3, 26, LB);
    s += dot(48, y - 2, on ? '#fff' : LB, 3.5) + N(60, y + 2, t, { size: 12.5, w: on ? 700 : 600, fill: on ? '#fff' : LB });
  });
  s += N(36, 330, 'MONTH', { size: 9.5, w: 700, fill: '#8792a6', ls: 1 });
  ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'].forEach((m, i) => {
    const x = 36 + (i % 3) * 61, y = 340 + Math.floor(i / 3) * 34, on = m === 'NOV';
    s += R(x, y, 55, 26, on ? LB : '#ffffff', { rx: 6, op: on ? 1 : 0.06 }) + N(x + 27.5, y + 17, m, { size: 10.5, w: 700, fill: on ? '#16213a' : LB, a: 'middle' });
  });
  s += N(36, 494, 'YEAR', { size: 9.5, w: 700, fill: '#8792a6', ls: 1 });
  ['2023', '2024', '2025', '2026'].forEach((y, i) => {
    const x = 36 + (i % 2) * 92, yy = 504 + Math.floor(i / 2) * 34, on = y === '2026';
    s += R(x, yy, 86, 26, on ? LB : '#ffffff', { rx: 6, op: on ? 1 : 0.06 }) + N(x + 43, yy + 17, y, { size: 10.5, w: 700, fill: on ? '#16213a' : LB, a: 'middle' });
  });

  /* bank card */
  s += R(248, 74, 330, 182, 'url(#pf-cd)', { rx: 16, style: 'filter:url(#pf-sh)' });
  s += `<circle cx="540" cy="90" r="90" fill="#fff" fill-opacity=".05"/><circle cx="600" cy="250" r="110" fill="#fff" fill-opacity=".04"/>`;
  s += `<path d="${hex(292, 112, 22)}" fill="none" stroke="#fff" stroke-width="1.8"/>` + N(278, 116, 'RCBC', { size: 12, w: 800, fill: '#fff' }) + N(314, 116, 'Savings', { size: 12, w: 600, fill: '#fff' });
  s += R(500, 100, 46, 32, '#ead594', { rx: 7 }) + L(500, 116, 546, 116, '#c9ad5a') + L(523, 100, 523, 132, '#c9ad5a');
  s += N(272, 152, 'Available balance', { size: 10, fill: '#c7d6f0' }) + N(272, 182, '₱154,200', { size: 28, w: 700, fill: '#fff' });
  s += T(272, 220, '**** **** **** 5003', { fam: MONO, size: 12.5, w: 700, fill: '#fff' }) + T(272, 240, 'Charlie Jeff Placido', { fam: MONO, size: 10, w: 700, fill: '#dfe7f5' });
  s += `<circle cx="520" cy="216" r="17" fill="#ef5f6b"/><circle cx="542" cy="216" r="17" fill="#f59e3b" fill-opacity=".92"/>`;

  /* KPI cards with icon, delta pill and trend area */
  [
    [592, 'Current month income', '₱59,350', '+7.9%', true, [30, 42, 38, 52, 47, 55, 59], '↗', '#e7efff', NAVY2],
    [802, 'Current month expense', '₱38,576', '-52.7%', true, [70, 92, 98, 60, 55, 86, 38], '↘', '#ffe8ec', PINK],
  ].forEach(([x, lab, val, d, good, series, arrow, bg, col]) => {
    s += card(x, 74, 198, 182);
    s += `<circle cx="${x + 36}" cy="106" r="16" fill="${bg}"/>` + N(x + 36, 112, arrow, { size: 16, w: 700, fill: col, a: 'middle' });
    s += N(x + 18, 150, lab, { size: 12, fill: MU, w: 600 }) + N(x + 18, 182, val, { size: 25, w: 700, fill: '#1f2430' });
    s += R(x + 18, 192, 52, 18, good ? '#dcfce7' : '#ffe4e6', { rx: 9 }) + N(x + 44, 205, d, { size: 10, w: 700, fill: good ? GRN : '#be123c', a: 'middle' }) + N(x + 76, 205, 'vs last month', { size: 10, fill: MU });
    const P = pts(series, x + 1, 218, 196, 32, 0, Math.max(...series));
    s += `<path d="${poly(P)} L${x + 197},254 L${x + 1},254 Z" fill="url(#${col === PINK ? 'pf-kpi-r' : 'pf-kpi-g'})"/><path d="${poly(P)}" fill="none" stroke="${col === PINK ? PINK : '#22c55e'}" stroke-width="1.6"/>`;
  });

  /* income goal gauge */
  s += card(1014, 74, 328, 182, 'Monthly Income Goal');
  s += `<path d="${annulus(1178, 228, 104, 70, Math.PI, 2 * Math.PI)}" fill="#edf0f5"/><path d="${annulus(1178, 228, 104, 70, Math.PI, Math.PI + Math.PI * 0.59)}" fill="url(#pf-gauge)"/>`;
  {
    const a = Math.PI + Math.PI * 0.59;
    s += L(1178 + Math.cos(a) * 64, 228 + Math.sin(a) * 64, 1178 + Math.cos(a) * 110, 228 + Math.sin(a) * 110, PINK, { w: 3 });
  }
  s += N(1178, 214, '59%', { size: 30, fill: '#1f2430', a: 'middle', w: 700 }) + N(1178, 232, '₱59.35K of ₱100K', { size: 10, fill: MU, a: 'middle' });
  s += N(1074, 246, '₱0K', { size: 9.5, fill: MU, a: 'middle' }) + N(1282, 246, '₱100K', { size: 9.5, fill: MU, a: 'middle' });

  /* savings progression */
  s += card(248, 270, 334, 152, 'Monthly Savings Progression');
  {
    const vals = [1000, 820, 800, 806, 812, 806, 815, 832, 808, 800, 798, 806, 792, 786, 790, 803, 808, 810];
    const P = pts(vals, 300, 312, 262, 82, 740, 1020);
    [['1,000K', 1000], ['900K', 900], ['800K', 800]].forEach(([l, v]) => {
      const y = 394 - ((v - 740) / 280) * 82;
      s += L(300, y, 562, y, GRID) + N(292, y + 3, l, { size: 8.5, fill: MU, a: 'end' });
    });
    s += `<path d="${smooth(P)} L562,394 L300,394 Z" fill="url(#pf-sav)"/><path d="${smooth(P)}" fill="none" stroke="${NAVY}" stroke-width="3.5" stroke-linecap="round"/>`;
    const last = P[P.length - 1];
    s += dot(last[0], last[1], '#fff', 5) + `<circle cx="${f(last[0])}" cy="${f(last[1])}" r="5" fill="none" stroke="${NAVY}" stroke-width="2.4"/>`;
    s += R(last[0] - 50, last[1] - 30, 46, 18, NAVY, { rx: 5 }) + N(last[0] - 27, last[1] - 17, '₱810K', { size: 9.5, w: 700, fill: '#fff', a: 'middle' });
    ['Apr 2025', 'Jul 2025', 'Oct 2025', 'Jan 2026'].forEach((l, i) => (s += N(318 + i * 76, 410, l, { size: 8.5, fill: MU, a: 'middle' })));
  }

  /* income / expense trend */
  s += card(596, 270, 404, 152, 'Monthly Income/Expense Trend');
  s += dot(850, 293, NAVY) + N(858, 297, 'Income', { size: 9.5, fill: MU }) + dot(916, 293, PINK) + N(924, 297, 'Expense', { size: 9.5, fill: MU });
  {
    const inc = pts([40, 104, 72, 52, 60, 48, 62, 40, 30, 42, 62], 640, 316, 344, 78, 0, 110);
    const exp = pts([55, 62, 46, 63, 92, 98, 60, 55, 50, 46, 86], 640, 316, 344, 78, 0, 110);
    [['₱100K', 100], ['₱50K', 50], ['₱0K', 0]].forEach(([l, v]) => {
      const y = 394 - (v / 110) * 78;
      s += L(640, y, 984, y, GRID) + N(632, y + 3, l, { size: 8.5, fill: MU, a: 'end' });
    });
    s += `<path d="${poly(inc)} L984,394 L640,394 Z" fill="url(#pf-inc)"/><path d="${poly(exp)} L984,394 L640,394 Z" fill="url(#pf-exp)"/>`;
    s += `<path d="${poly(inc)}" fill="none" stroke="${NAVY}" stroke-width="2.4"/><path d="${poly(exp)}" fill="none" stroke="${PINK}" stroke-width="2.4"/>`;
    inc.forEach((p) => (s += dot(p[0], p[1], NAVY, 2.6)));
    exp.forEach((p) => (s += dot(p[0], p[1], PINK, 2.6)));
    ['Apr 2025', 'Jul 2025', 'Oct 2025', 'Jan 2026'].forEach((l, i) => (s += N(660 + i * 104, 410, l, { size: 8.5, fill: MU, a: 'middle' })));
  }

  /* income breakdown donut */
  s += card(248, 436, 334, 146, 'This Month Income Breakdown');
  {
    const cx = 330, cy = 518, r1 = 44, r0 = 28;
    const a0 = -Math.PI / 2, a1 = a0 + Math.PI * 2 * 0.4044;
    s += `<path d="${annulus(cx, cy, r1, r0, a0, a1 - 0.02)}" fill="${NAVY}"/><path d="${annulus(cx, cy, r1, r0, a1, a0 + Math.PI * 2 - 0.02)}" fill="#9fb4e6"/>`;
    s += N(cx, cy + 1, '₱59.35K', { size: 11.5, w: 700, fill: TXT, a: 'middle' }) + N(cx, cy + 13, 'total', { size: 8.5, fill: MU, a: 'middle' });
    [['Investments', '₱35.35K', '59.6%', '#9fb4e6'], ['Side Hustles', '₱24.00K', '40.4%', NAVY]].forEach(([n, v, p], i) => {
      const y = 494 + i * 40;
      s += R(398, y - 9, 10, 10, i ? NAVY : '#9fb4e6', { rx: 2 }) + N(414, y, n, { size: 11.5, w: 600, fill: TXT }) + N(564, y, p, { size: 11, w: 700, fill: TXT, a: 'end' });
      s += N(414, y + 15, v, { size: 10, fill: MU });
    });
  }

  /* expense breakdown — columns with a colour scale */
  s += card(596, 436, 404, 146, 'This Month Expense Breakdown');
  {
    const cats = [['Travel', 20], ['Shopping', 9], ['Food', 5], ['Bills', 3.2], ['Transport', 1.4]];
    const base = 560, sc = 76 / 21;
    [['₱20K', 20], ['₱10K', 10], ['₱0K', 0]].forEach(([l, v]) => (s += L(640, base - v * sc, 984, base - v * sc, GRID) + N(632, base - v * sc + 3, l, { size: 8.5, fill: MU, a: 'end' })));
    const shades = ['#e0405f', '#ec6680', '#f28ea2', '#f6aebd', '#f9c9d3'];
    cats.forEach(([l, v], i) => {
      const h = v * sc, x = 652 + i * 66;
      s += R(x, base - h, 48, h, shades[i]) + N(x + 24, base - h - 5, `₱${v}K`, { size: 9, w: 700, fill: TXT, a: 'middle' }) + N(x + 24, 574, l, { size: 9, fill: MU, a: 'middle' });
    });
  }

  /* assets — decomposition tree */
  s += card(1014, 270, 328, 312, 'Assets Breakdown');
  s += N(1324, 297, 'Decomposition tree', { size: 9.5, fill: MU, a: 'end' });
  s += R(1030, 428, 118, 26, '#eef3ff', { rx: 6, stroke: '#cfdaf5' }) + R(1030, 428, 4, 26, NAVY) + N(1042, 445, 'Net Savings', { size: 10.5, w: 700, fill: TXT });
  s += N(1030, 470, '₱804,067', { size: 11, w: 700, fill: NAVY });
  const assets = [['Crypto', '₱396,275', 1, '#1f3a6e'], ['RCBC', '₱154,200', 0.39, '#2f4f8f'], ['BDO', '₱98,389', 0.25, '#4a6fb5'], ['PNB', '₱75,909', 0.19, '#6d8ccb'], ['RCBC Joint', '₱68,244', 0.17, '#93abdc'], ['Cash', '₱11,050', 0.03, '#b9c9ea']];
  assets.forEach(([n, v, p, c], i) => {
    const y = 330 + i * 42;
    s += `<path d="M1148,441 C1160,441 1156,${y - 8} 1168,${y - 8}" fill="none" stroke="#9fb0d0" stroke-width="1.2"/>`;
    s += R(1168, y - 12, 150, 8, '#edf0f5') + R(1168, y - 12, 150 * p, 8, c);
    s += N(1170, y + 6, n, { size: 10.5, w: 600, fill: TXT }) + N(1318, y + 6, v, { size: 10, fill: MU, a: 'end' });
  });
  return { W, H, svg: wrap(W, H, s, defs) };
}

/* =================================================================
   2. Dubai Properties (Excel)
================================================================= */
function dubai() {
  const W = 1360, H = 510, K = '#8a7c58', NV = '#0d1b2e', CR = '#f5f3ed', BG = '#e7e3da', G = '#d6d6d6';
  const defs = shadow('du-sh', 0.14, 3, 2) + grad('du-ar', [[0, K, 0.95], [1, K, 0.08]]);
  const panel = (x, y, w, h, title) => R(x, y, w, h, CR, { rx: 6, style: 'filter:url(#du-sh)' }) + (title ? R(x + 4, y + 4, w - 8, 25, K, { rx: 5 }) + S(x + w / 2, y + 22, title, { size: 14, w: 700, fill: '#fff', a: 'middle' }) : '');
  let s = R(0, 0, W, H, BG);
  // logo
  s += R(6, 6, 182, 76, K, { rx: 6 });
  s += R(20, 30, 30, 44, '#fff') + R(56, 42, 52, 32, '#fff') + `<path d="M54,42 L82,24 L110,42 Z" fill="#fff"/>` + R(114, 22, 30, 52, '#fff') + R(150, 36, 24, 38, '#fff');
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) s += R(25 + j * 12, 36 + i * 9, 7, 5, K);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) s += R(119 + j * 12, 28 + i * 9, 7, 5, K);
  s += R(76, 56, 12, 18, K);
  // month slicer
  s += panel(6, 88, 182, 124) + S(16, 108, 'Month', { size: 14, w: 700, fill: '#2b2b2b' });
  ['January', 'Febru…', 'March', 'April', 'May', 'June', 'July', 'August', 'Septe…', 'October', 'Nove…', 'Dece…'].forEach((m, i) => {
    const x = 12 + (i % 3) * 57, y = 116 + Math.floor(i / 3) * 23;
    s += R(x, y, 54, 19, K, { rx: 2 }) + S(x + 27, y + 13, m, { size: 8.5, fill: '#fff', a: 'middle' });
  });
  // property slicer
  const props = ['52|42 2 205', 'Beachside Cottage 102', 'Cityscape Retreat 809', 'Damac Heights 2709', 'Desert Hideaway 307', 'Downtown Loft 606', 'Harbor View Studio 504', 'Mada Residence 2011', 'No.9 1602', 'Palm Tree Villa 101', 'RP Heights 1304'];
  s += panel(6, 218, 182, 286) + S(16, 240, 'Property', { size: 14, w: 700, fill: '#2b2b2b' });
  props.forEach((p, i) => (s += R(12, 250 + i * 22.5, 170, 19, K, { rx: 2 }) + S(18, 263 + i * 22.5, p, { size: 9.5, w: 700, fill: '#fff' })));
  // title + KPIs
  s += R(194, 6, 566, 36, K, { rx: 5 }) + S(206, 32, 'Dubai Properties', { size: 23, w: 700, fill: '#fff' });
  [['Total Sales', 'AED 989,375.84'], ['Total Properties', '11'], ['Total Bookings', '151']].forEach(([t, v], i) => {
    const x = 196 + i * 190;
    s += panel(x, 48, 180, 82, t) + S(x + (i ? 76 : 12), 100, v, { size: i ? 24 : 14, w: 700, fill: '#111', a: i ? 'middle' : 'start' });
    const ix = x + (i ? 118 : 132), iy = 82;
    if (i === 0) s += R(ix, iy, 36, 22, NV, { rx: 3 }) + `<circle cx="${ix + 18}" cy="${iy + 11}" r="6" fill="#fff"/>` + R(ix + 4, iy + 22, 28, 3, NV);
    if (i === 1) s += `<path d="M${ix},${iy + 14} L${ix + 18},${iy} L${ix + 36},${iy + 14} L${ix + 31},${iy + 14} L${ix + 31},${iy + 30} L${ix + 5},${iy + 30} L${ix + 5},${iy + 14} Z" fill="${NV}"/>` + R(ix + 14, iy + 19, 8, 11, CR);
    if (i === 2) for (let k = 0; k < 3; k++) s += R(ix + (k % 2) * 3, iy + k * 9, 34, 8, NV, { rx: 3 });
  });
  // bookings per month
  s += panel(196, 136, 562, 188, 'Bookings Per Month');
  {
    const vals = [5, 11, 23, 18, 15, 13, 10, 14, 20, 13, 4, 5], X = 232, Y = 176, w = 494, h = 118;
    const P = pts(vals, X, Y, w, h, 0, 25);
    for (let i = 0; i <= 5; i++) s += N(X - 8, Y + h - (i / 5) * h + 3, String(i * 5), { size: 8, fill: '#555', a: 'end' });
    s += `<path d="${poly(P)} L${X + w},${Y + h} L${X},${Y + h} Z" fill="url(#du-ar)"/><path d="${poly(P)}" fill="none" stroke="#5c5138" stroke-width="1"/>`;
    P.forEach((p, i) => (s += N(p[0], p[1] - 6, String(vals[i]), { size: 8.5, fill: '#333', a: 'middle' })));
    ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].forEach((m, i) => (s += N(X + (w * i) / 11, Y + h + 13, m, { size: 7.5, fill: '#444', a: 'middle' })));
  }
  // donuts
  [['Net Income %', 0.71], ['Commission %', 0.14], ['Channel Fees %', 0.15]].forEach(([t, v], i) => {
    const x = 196 + i * 190;
    s += panel(x, 330, 180, 174, t) + ring(x + 90, 424, 46, 22, [[v, NV]], G) + S(x + 90, 431, `${Math.round(v * 100)}%`, { size: 20, w: 700, fill: '#111', a: 'middle' });
  });
  // booking status
  s += panel(766, 6, 588, 282, 'Booking Status Chart');
  s += R(938, 42, 9, 9, NV) + N(951, 50, 'Nights Booked', { size: 9, w: 700, fill: '#222' }) + R(1036, 42, 9, 9, G) + N(1049, 50, 'Nights not booked', { size: 9, fill: '#444' });
  {
    const tot = [340, 305, 340, 330, 335, 330, 340, 330, 325, 340, 330, 340], pc = [13, 28, 57, 67, 53, 61, 65, 45, 68, 68, 12, 9];
    const X = 806, Y = 62, w = 536, h = 196, slot = w / 12, bw = slot * 0.62;
    for (let i = 0; i <= 8; i++) s += N(X - 8, Y + h - (i / 8) * h + 3, String(i * 50), { size: 8, fill: '#555', a: 'end' });
    tot.forEach((t, i) => {
      const x = X + slot * i + (slot - bw) / 2, th = (t / 400) * h, nh = th * (pc[i] / 100);
      s += R(x, Y + h - th, bw, th, G) + R(x, Y + h - nh, bw, nh, NV);
      s += N(x + bw / 2, Y + h - Math.max(nh, 16) + 11, `${pc[i]}%`, { size: 8, w: 700, fill: '#fff', a: 'middle' });
      s += N(x + bw / 2, Y + h + 12, ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][i], { size: 7, fill: '#444', a: 'middle' });
    });
  }
  // income per property
  s += panel(766, 294, 588, 210, 'Income per Property');
  [[141821.89, 'Downtown Loft 606'], [139305.8, 'Palm Tree Villa 101'], [126655.79, 'Beachside Cottage 102'], [101348.61, '52|42 2 205'], [94184.1, 'RP Heights 1304'], [90792, 'Mada Residence 2011'], [87852, 'Damac Heights 2709'], [75032.45, 'No.9 1602'], [74411, 'Harbor View Studio 504'], [33024, 'Cityscape Retreat 809'], [24948.2, 'Desert Hideaway 307']].forEach(([v, n], i) => {
    const y = 332 + i * 15.4, bw = (v / 141821.89) * 360;
    s += N(886, y + 8, n, { size: 8.5, w: 700, fill: '#222', a: 'end' }) + R(892, y, bw, 10, NV) + N(898 + bw, y + 8.5, `AED ${fmt(v, 2)}`, { size: 8, w: 700, fill: '#222' });
  });
  return { W, H, svg: wrap(W, H, s, defs) };
}

/* =================================================================
   3. Comparative Dashboard — brewery (Excel)
================================================================= */
function brewery() {
  const W = 1360, H = 595, O = '#f7a400', SL = '#2b394d', BX = '#10141c';
  const defs = grad('br-acc', [[0, '#4d5563'], [0.42, '#f3f3f3'], [0.6, '#ffe0a3'], [0.72, O], [1, O]]) + grad('br-vol', [[0, '#f5f5f5', 0.9], [1, '#6b7280', 0.25]]);
  const box = (x, y, w, h, title) => R(x, y, w, h, BX, { rx: 6, stroke: '#1d2431' }) + (title ? R(x + 6, y + 6, w - 12, 21, SL, { rx: 3 }) + S(x + 14, y + 21, title, { size: 12.5, w: 700, fill: O }) : '');
  const btn = (x, y, w, t) => R(x, y, w, 17, '#2e3b4f', { rx: 3 }) + N(x + w / 2, y + 12, t, { size: 8.5, fill: '#e8e8e8', a: 'middle' });
  let s = R(0, 0, W, H, '#000');
  // header
  s += S(16, 50, 'Comparative Dashboard', { size: 27, w: 700, fill: '#fff' });
  s += `<path d="M8,60 L462,60 L472,72 L8,72 Z" fill="${O}"/><path d="M470,60 L496,24 L1352,24 L1352,60 Z" fill="${O}"/>`;
  s += R(404, 30, 18, 24, '#f2b84b', { rx: 3 }) + R(402, 26, 22, 8, '#fff', { rx: 4 }) + `<path d="M422,36 h6 a4,4 0 0 1 4,4 v6 a4,4 0 0 1 -4,4 h-6" fill="none" stroke="#f2b84b" stroke-width="2.5"/>`;
  s += R(434, 32, 18, 22, '#e9a12e', { rx: 3 }) + R(432, 28, 22, 8, '#fff', { rx: 4 });
  // slicers
  s += box(8, 78, 182, 72) + S(16, 96, 'Packaging', { size: 12, w: 700, fill: O });
  ['1/2 BBL', '1/6 BBL', '4/6 12oz C', '6/4 16oz C'].forEach((t, i) => (s += btn(14 + (i % 2) * 86, 104 + Math.floor(i / 2) * 21, 80, t)));
  s += box(198, 78, 194, 72) + S(206, 96, 'Month', { size: 12, w: 700, fill: O });
  ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'].forEach((t, i) => (s += btn(204 + (i % 5) * 37, 104 + Math.floor(i / 5) * 21, 34, t)));
  s += box(398, 78, 104, 72) + `<rect x="426" y="86" width="48" height="56" rx="18" fill="#a06a33"/><rect x="426" y="96" width="48" height="5" fill="#3d2814"/><rect x="426" y="127" width="48" height="5" fill="#3d2814"/><ellipse cx="450" cy="114" rx="8" ry="11" fill="#c08a4a"/><circle cx="450" cy="114" r="2.5" fill="#3d2814"/>`;
  s += box(508, 78, 186, 76, 'TOTAL SALES') + S(601, 136, '$668,590', { size: 28, w: 700, fill: '#fff', a: 'middle' });
  s += box(8, 156, 182, 160) + S(16, 174, 'Brand', { size: 12, w: 700, fill: O });
  ['CirtusBurst', 'EmberBrew', 'EmberGlow', 'Frothwave', 'Nebula', 'Nimbus', 'PilsnerBloom', 'RogueRed', 'Solaris', 'Velvetine', 'WhiskerPale'].forEach((t, i) => (s += btn(14 + (i % 2) * 86, 182 + Math.floor(i / 2) * 21, 80, t)));
  // volume by month
  s += box(198, 160, 496, 156, 'Volume By Month');
  {
    const v = [1820.7, 2167.07, 2476.15, 2298.93, 2276.07, 2457.78, 2243.19, 2117.41, 1890], X = 244, Y = 196, w = 440, h = 94;
    const P = pts(v, X, Y, w, h, 0, 3000);
    for (let i = 0; i <= 6; i++) s += N(X - 6, Y + h - (i / 6) * h + 3, fmt(i * 500, 2), { size: 6.5, fill: '#9aa0a6', a: 'end' });
    s += `<path d="${poly(P)} L${X + w},${Y + h} L${X},${Y + h} Z" fill="url(#br-vol)"/><path d="${poly(P)}" fill="none" stroke="#d1d5db" stroke-width="1.2"/>`;
    P.forEach((p, i) => (s += N(p[0], p[1] + 16, fmt(v[i], 2), { size: 7, fill: '#1f2937', a: i === 0 ? 'start' : i === v.length - 1 ? 'end' : 'middle' })));
    ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'].forEach((m, i) => (s += N(X + (w * i) / 8, Y + h + 12, m, { size: 7, fill: '#9aa0a6', a: 'middle' })));
  }
  // monthly account trends
  s += box(702, 72, 650, 272, 'Monthly Account Trends');
  s += R(930, 110, 7, 7, O) + N(941, 117, 'Total Draft per Month', { size: 7.5, fill: '#bbb' }) + R(1040, 110, 7, 7, '#9ca3af') + N(1051, 117, 'Total Accounts per Month', { size: 7.5, fill: '#bbb' });
  {
    const acc = [236, 245, 269, 273, 279, 319, 332, 320], dr = [95, 100, 114, 114, 118, 115, 115, 116];
    const X = 736, Y = 126, w = 600, h = 192, slot = w / 8, bw = slot * 0.55;
    acc.forEach((a, i) => {
      const x = X + slot * i + (slot - bw) / 2, ah = (a / 345) * h;
      s += R(x, Y + h - ah, bw, ah, 'url(#br-acc)', { rx: 3 });
      s += N(x + bw / 2, Y + h - ah + 18, String(a), { size: 9, w: 700, fill: O, a: 'middle' });
      s += N(x + bw / 2, Y + h - 14, String(dr[i]), { size: 9, w: 700, fill: '#fff', a: 'middle' });
      s += N(x + bw / 2, Y + h + 13, ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'][i], { size: 7.5, fill: '#bbb', a: 'middle' });
    });
  }
  // monthly by packaging
  s += box(8, 322, 488, 236, 'Monthly By Packaging');
  {
    const ser = [['6/4 16oz C', '#ffffff', [null, null, null, null, 20, 25, 10, 10, 10]], ['4/6 12oz C', '#f07a2a', [650, 790, 830, 810, 770, 970, 880, 850, 740]], ['1/6 BBL', '#b5b5b5', [480, 530, 580, 590, 560, 560, 540, 500, 490]], ['1/2 BBL', '#f7c600', [690, 850, 1050, 870, 920, 890, 820, 760, 650]]];
    const X = 58, Y = 372, w = 420, h = 158;
    ser.forEach(([n, c], i) => (s += `<circle cx="${130 + i * 72}" cy="${358}" r="3.5" fill="${c}"/>` + N(137 + i * 72, 361, n, { size: 7.5, fill: '#ccc' })));
    for (let i = 0; i <= 6; i++) s += N(X - 6, Y + h - (i / 6) * h + 3, fmt(i * 200, 2), { size: 7, fill: '#f7c600', a: 'end' });
    for (let i = 0; i < 9; i++) s += L(X + (w * i) / 8, Y, X + (w * i) / 8, Y + h, '#ffffff', { op: 0.12 });
    ser.forEach(([, c, v]) => {
      const P = pts(v, X, Y, w, h, 0, 1200);
      s += `<path d="${poly(P)}" fill="none" stroke="${c}" stroke-width="1.8"/>` + P.filter(Boolean).map((p) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="2.2" fill="${c}"/>`).join('');
    });
    ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'].forEach((m, i) => (s += N(X + (w * i) / 8, Y + h + 13, m, { size: 7.5, fill: '#f7c600', a: 'middle' })));
  }
  // total brands
  s += box(504, 322, 190, 236, 'Total Brands');
  [['EmberBrew', 14667.67], ['WhiskerPale', 2497.41], ['Velvetine', 644.37], ['Solaris', 631.26], ['Frothwave', 459.26], ['RogueRed', 235.41], ['EmberGlow', 192.89], ['CirtusBurst', 160.44], ['Nimbus', 130.89], ['Nebula', 82.67], ['PilsnerBloom', 40]].forEach(([n, v], i) => {
    const y = 364 + i * 17.5, bw = Math.max(2, (v / 14667.67) * 100);
    s += N(566, y + 7, n, { size: 7.5, w: 700, fill: '#f7c600', a: 'end' }) + R(572, y, bw, 9, '#fff') + (i === 0 ? N(568 + bw, y + 7.5, fmt(v, 2), { size: 7, w: 700, fill: '#111', a: 'end' }) : N(576 + bw, y + 7.5, fmt(v, 2), { size: 7, w: 700, fill: '#f7c600' }));
  });
  // depletions
  s += box(702, 350, 650, 208, 'Depletions By Account');
  s += R(950, 386, 7, 7, '#e5e7eb') + N(961, 393, 'ON PREM', { size: 7.5, fill: '#bbb' }) + R(1010, 386, 7, 7, O) + N(1021, 393, 'OFF PREM', { size: 7.5, fill: '#bbb' });
  {
    const on = [2020, 1706, 1906, 1555, 1611, 1544, 1586, 1452], off = [806, 705, 800, 904, 985, 785, 854, 899];
    const X = 740, Y = 404, w = 600, h = 128, slot = w / 8, bw = slot * 0.3;
    for (let i = 0; i <= 5; i++) s += N(X - 6, Y + h - (i / 5) * h + 3, String(i * 500), { size: 7, fill: '#bbb', a: 'end' });
    on.forEach((v, i) => {
      const x = X + slot * i + slot * 0.18, h1 = (v / 2500) * h, h2 = (off[i] / 2500) * h;
      s += R(x, Y + h - h1, bw, h1, '#e5e7eb') + R(x + bw + 4, Y + h - h2, bw, h2, O);
      s += N(x + bw / 2, Y + h - h1 - 4, String(v), { size: 7.5, w: 700, fill: '#fff', a: 'middle' }) + N(x + bw * 1.5 + 4, Y + h - h2 - 4, String(off[i]), { size: 7.5, w: 700, fill: '#fff', a: 'middle' });
      s += N(x + bw + 2, Y + h + 13, ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG'][i], { size: 7.5, fill: '#bbb', a: 'middle' });
    });
  }
  s += S(680, 585, 'BY: CHARLIE JEFF PLACIDO', { size: 15, w: 700, fill: O, a: 'middle', ls: 1.5 });
  return { W, H, svg: wrap(W, H, s, defs) };
}

/* =================================================================
   4. Awesome Chocolates (Excel)
================================================================= */
// stylised North America outline, drawn in a 420×300 box
const NA = 'M18,96 L44,70 L78,62 L104,74 L128,58 L160,48 L190,38 L214,46 L236,32 L262,28 L286,44 L302,30 L326,38 L342,58 L332,78 L346,92 L366,98 L372,118 L356,132 L340,140 L332,150 L320,166 L302,180 L292,198 L282,214 L272,230 L264,248 L270,270 L260,274 L250,252 L232,246 L206,250 L190,262 L178,272 L166,262 L150,250 L130,246 L116,232 L102,214 L94,190 L86,166 L80,142 L70,122 L56,116 L40,112 L26,108 Z';
const MX = 'M118,236 L150,252 L166,264 L178,274 L196,290 L216,306 L228,320 L214,324 L192,308 L166,292 L142,268 L126,252 Z';
const GL = 'M332,6 L372,2 L404,10 L410,30 L392,52 L366,62 L348,50 L336,30 Z';
function chocolates() {
  const W = 1360, H = 550, NV = '#2f5597', MB = '#8faadc', LB = '#d6e0f2';
  const frame = (x, y, w, h, title) => R(x, y, w, h, '#fff', { stroke: NV }) + (title ? N(x + w / 2, y + 20, title, { size: 12, w: 700, fill: NV, a: 'middle' }) : '');
  let s = R(0, 0, W, H, '#fff');
  s += R(4, 4, 1352, 40, NV) + N(680, 33, 'Awesome Chocolates Dashboard', { size: 26, w: 700, fill: '#fff', a: 'middle' });
  s += `<path d="M418,14 l14,6 l10,-8 l6,10 l12,2 l-6,10 l-14,4 l-18,-4 z" fill="#c9a227"/>`;
  // slicers
  s += frame(4, 52, 462, 158);
  const ico = (x, y, hi) => R(x, y, 12, 12, hi ? '#f2c94c' : '#fff', { stroke: hi ? '#c99a06' : '#bbb' }) + R(x + 16, y, 12, 12, '#fff', { stroke: '#bbb' });
  s += N(12, 72, 'Quarterly Sales', { size: 11.5, w: 700, fill: '#1f2a44' }) + ico(118, 62);
  ['Qtr1', 'Qtr2', 'Qtr3', 'Qtr4'].forEach((q, i) => (s += R(12, 82 + i * 22, 118, 18, NV, { rx: 2 }) + N(18, 95 + i * 22, q, { size: 10.5, fill: '#fff' })));
  s += N(162, 72, 'Salesperson', { size: 11.5, w: 700, fill: '#1f2a44' }) + ico(258, 62);
  ['Andria Kimpton', 'Barr Faughny', 'Beverie Moffet', 'Brien Boise', 'Camilla Castle', 'Ches Bonnell'].forEach((n, i) => (s += R(162, 82 + i * 20, 118, 17, NV, { rx: 2 }) + N(168, 94 + i * 20, n, { size: 10, fill: '#fff' })));
  s += R(285, 82, 6, 116, '#eee') + R(285, 84, 6, 34, '#c4c4c4', { rx: 3 });
  s += N(318, 72, 'Country', { size: 11.5, w: 700, fill: '#1f2a44' }) + ico(424, 62, true);
  ['Australia', 'Canada', 'India', 'New Zealand', 'UK', 'USA'].forEach((n, i) => {
    const sel = n === 'Canada' || n === 'USA';
    s += (sel ? R(318, 82 + i * 20, 136, 18, NV, { rx: 2 }) : '') + N(326, 95 + i * 20, n, { size: 10.5, fill: sel ? '#fff' : '#222' });
  });
  // map
  s += frame(4, 218, 462, 328, 'Sales by Country');
  s += `<g transform="translate(46,246) scale(0.9)"><path d="${GL}" fill="#d9d9d9"/><path d="${MX}" fill="#d9d9d9"/><path d="${NA}" fill="${NV}"/><path d="M82,144 L210,150 L300,166" fill="none" stroke="#fff" stroke-width="1.2"/><path d="M104,74 L112,104 L84,112" fill="none" stroke="#fff" stroke-width="1"/><path d="M8,200 l6,2 l-2,6 z" fill="${NV}"/></g>`;
  // monthly sales
  s += frame(474, 52, 624, 210, 'Monthly Sales');
  {
    const v = [1.02, 1.0, 1.1, 0.98, 0.92, 0.92, 0.93, 0.94, 0.66, 0.95, 0.85, 0.8, 1.76, 0.71, 0.78];
    const X = 556, Y = 80, w = 528, h = 136;
    for (let i = 0; i <= 4; i++) s += N(X - 8, Y + h - (i / 4) * h + 3, i ? `$${fmt(i * 500000)}` : '$-', { size: 8, fill: '#333', a: 'end' });
    const P = pts(v, X, Y, w, h, 0, 2);
    s += `<path d="${poly(P)} L${X + w},${Y + h} L${X},${Y + h} Z" fill="#f1f3f7"/><path d="${poly(P)}" fill="none" stroke="${NV}" stroke-width="2"/>`;
    P.forEach((p) => (s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="3" fill="${NV}"/>`));
    ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'].forEach((m, i) => (s += N(X + (w * i) / 14, Y + h + 13, m, { size: 7.5, fill: '#333', a: 'middle' })));
    s += L(X + (w * 11.5) / 14, Y + h + 4, X + (w * 11.5) / 14, Y + h + 32, '#ccc') + N(X + (w * 5.5) / 14, Y + h + 28, '2021', { size: 8, fill: '#333', a: 'middle' }) + N(X + (w * 13) / 14, Y + h + 28, '2022', { size: 8, fill: '#333', a: 'middle' });
  }
  // category donut
  s += frame(1106, 52, 250, 210, 'Sales by Category') + ring(1194, 162, 52, 30, [[0.5, NV], [0.33, MB], [0.17, LB]]);
  [['Bars', NV], ['Bites', MB], ['Other', LB]].forEach(([n, c], i) => (s += R(1272, 132 + i * 22, 7, 7, c) + N(1284, 139 + i * 22, n, { size: 9.5, fill: '#333' })));
  // top 10s
  const hb = (x0, names, vals, base, max, money, lx, bw0) =>
    names.map((n, i) => {
      const y = x0[1] + i * 24.5, bw = ((vals[i] - base) / (max - base)) * bw0;
      return N(lx, y + 8, n, { size: 9.5, fill: '#333', a: 'end' }) + R(lx + 8, y, bw, 12, NV) + N(lx + 14 + bw, y + 9.5, money ? `$${fmt(vals[i])}` : String(vals[i]), { size: 9, fill: '#333' });
    }).join('');
  s += frame(474, 270, 468, 276, 'Top 10 Products') + L(642, 292, 642, 540, '#bbb');
  s += hb([0, 300], ['Organic Choco Syrup', '50% Dark Bites', 'After Nines', 'Fruit & Nut Bars', '99% Dark & Pure', 'Raspberry Choco', 'Milk Bars', '85% Dark Bars', 'Mint Chip Choco', 'Caramel Stuffed Bars'], [726502, 708491, 704081, 690809, 680232, 665448, 662123, 659827, 658063, 656383], 600000, 730000, true, 634, 232);
  s += frame(950, 270, 406, 276, 'Top 10 Sales Person') + L(1092, 292, 1092, 540, '#bbb');
  s += hb([0, 300], ['Barr Faughny', 'Wilone O’Kielt', 'Madelene Upcott', 'Gunar Cockshoot', 'Ches Bonnell', 'Camilla Castle', 'Roddy Speechley', 'Dennison Crosswaite', 'Van Tuxwell', 'Oby Sorrel'], [646905, 641809, 634319, 630042, 625863, 619885, 619738, 617064, 606732, 603806], 590000, 650000, false, 1084, 200);
  return { W, H, svg: wrap(W, H, s) };
}

/* =================================================================
   5. Western Star Enterprises (Excel, orange)
================================================================= */
function westernStar() {
  const W = 1360, H = 590, OR = '#f7941d', PK = '#f0607a', TL = '#5ccfd3';
  const defs = shadow('ws-sh', 0.1, 6, 3) + `<filter id="ws-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>`;
  let s = R(0, 0, W, H, '#e2e2e2', { rx: 24 }) + R(6, 6, W - 12, H - 12, '#f6f6f6', { rx: 20 });
  // header: mountains + truck
  let m = 'M6,80 L6,48';
  for (let x = 6; x <= W - 6; x += 22) m += ` L${x + 11},${44 + ((x * 37) % 23) * 0.6} L${x + 22},${58 + ((x * 13) % 17) * 0.8}`;
  s += `<path d="${m} L${W - 6},80 Z" fill="#a3a3a3" fill-opacity=".75"/>` + R(6, 38, W - 12, 7, '#6e6e6e');
  s += R(360, 12, 72, 34, '#4b4b4b', { rx: 3 }) + R(432, 18, 34, 28, OR, { rx: 4 }) + R(440, 22, 16, 10, '#d9eef5', { rx: 2 }) + R(356, 40, 114, 6, '#333');
  [380, 404, 452].forEach((x) => (s += `<circle cx="${x}" cy="50" r="7" fill="#111"/><circle cx="${x}" cy="50" r="3" fill="#777"/>`));
  s += S(486, 34, 'Western Star Enterprises', { size: 25, w: 700, fill: OR });
  // left panel
  s += R(30, 52, 216, 510, '#050505', { rx: 20 });
  s += `<circle cx="138" cy="162" r="66" fill="none" stroke="${OR}" stroke-width="10" stroke-opacity=".55" filter="url(#ws-glow)"/><circle cx="138" cy="162" r="64" fill="#0d0d0d" stroke="${OR}" stroke-width="6"/>`;
  for (let i = 0; i < 26; i++) s += `<circle cx="${f(138 + Math.cos(i * 2.4) * (20 + (i * 7) % 38))}" cy="${f(162 + Math.sin(i * 2.4) * (20 + (i * 11) % 38))}" r="0.9" fill="#f7c27a" fill-opacity=".6"/>`;
  s += S(138, 146, 'TOTAL NET WORTH', { size: 10, w: 700, fill: '#fff', a: 'middle' }) + S(138, 176, '206K', { size: 27, w: 700, fill: '#fff', a: 'middle' }) + S(138, 198, 'PHP', { size: 12, w: 700, fill: '#fff', a: 'middle' });
  s += R(46, 300, 176, 132, '#3a3a3a');
  ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].forEach((mo, i) => (s += R(52 + (i % 2) * 84, 306 + Math.floor(i / 2) * 20.5, 80, 17, '#6b6b6b', { rx: 3 }) + S(58 + (i % 2) * 84, 318 + Math.floor(i / 2) * 20.5, mo, { size: 10, fill: '#eee' })));
  // cash card + inventory
  s += R(282, 124, 282, 132, '#fff', { rx: 14, style: 'filter:url(#ws-sh)' });
  s += S(330, 162, 'Cash balance', { size: 12, fill: '#555' }) + S(326, 190, '₱ 124,330', { size: 17, fill: '#222' }) + S(302, 228, 'Current Week', { size: 11, fill: '#666' }) + S(302, 242, 'Commission:', { size: 11, fill: '#666' }) + S(402, 240, '4,270', { size: 15, fill: OR });
  s += S(590, 160, 'Inventory', { size: 13, fill: '#222' }) + L(590, 166, 660, 166, '#999');
  [['4" blocks', 'Cement', 190], ['2587', '26', 206], ['5" blocks', 'Sand', 222], ['2632', '2243', 238]].forEach(([a, b, y], i) => (s += S(590, y, a, { size: 10.5, fill: i % 2 ? '#111' : '#666', w: i % 2 ? 700 : 400 }) + S(676, y, b, { size: 10.5, fill: i % 2 ? '#111' : '#666', w: i % 2 ? 700 : 400 })));
  // commission goal
  s += S(300, 292, 'Commission Goal', { size: 11, fill: '#666' }) + S(300, 305, 'Progress to month', { size: 11, fill: '#666' });
  s += S(598, 300, '90,216', { size: 11, fill: '#222', a: 'end' }) + S(612, 300, '/   360,000', { size: 11, fill: '#666' });
  s += R(296, 314, 366, 9, '#d6d6d6', { rx: 4.5 }) + R(296, 314, 92, 9, '#151515', { rx: 4.5 });
  // weekly update table
  s += S(318, 364, 'Weekly update', { size: 12.5, fill: '#222' });
  const cols = [[310, 'Date', 'start'], [432, 'Size 4', 'end'], [498, 'Size 5', 'end'], [578, 'Sold 4', 'end'], [652, 'Sold 5', 'end']];
  cols.forEach(([x, t, a]) => (s += S(x, 392, t, { size: 10.5, fill: '#222', a })));
  [['14-May', 300, 0, 100, 0], ['15-May', 200, 0, 100, 0], ['16-May', 80, 0, 100, 0], ['17-May', 370, 0, 1000, 0], ['18-May', 220, 0, 85, 0], ['19-May', 420, 0, 500, 0], ['20-May', 140, 0, 200, 0], ['', 0, 0, 0, 0], ['Total', 1730, 0, 2135, 0]].forEach((r, i) => {
    const y = 412 + i * 17.5;
    r.forEach((v, j) => (s += S(cols[j][0], y, String(v), { size: 10, fill: '#222', a: cols[j][2] })));
  });
  // income & expense
  s += S(798, 140, 'Income & Expense', { size: 12.5, fill: '#222' });
  s += S(1100, 130, '77920', { size: 10.5, fill: '#222', a: 'middle' }) + S(1100, 143, 'Max. Expenses', { size: 10.5, fill: PK, a: 'middle' }) + S(1192, 130, '106710', { size: 10.5, fill: '#222', a: 'middle' }) + S(1192, 143, 'Max. Income', { size: 10.5, fill: TL, a: 'middle' });
  {
    const X = 836, Y = 166, w = 452, h = 150;
    for (let i = 0; i <= 6; i++) {
      const y = Y + h - (i / 6) * h;
      s += L(X, y, X + w, y, '#e3e3e3') + S(X - 8, y + 3, `${i * 20}K`, { size: 8.5, fill: '#666', a: 'end' });
    }
    const inc = pts([47, 80, 107, 35, 55, 80, 65, 40, 22, 50, 65, 79], X, Y, w, h, 0, 120), exp = pts([3, 55, 55, 60, 78, 76, 78, 63, 42, 27, 20, 33], X, Y, w, h, 0, 120);
    s += `<path d="${smooth(exp)}" fill="none" stroke="${PK}" stroke-width="2.4"/><path d="${smooth(inc)}" fill="none" stroke="${TL}" stroke-width="2.4"/>`;
    ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].forEach((mo, i) => (s += S(X + (w * i) / 11, Y + h + 14, mo, { size: 9, fill: '#666', a: 'middle' })));
  }
  // expenses bars
  s += S(798, 372, 'Expenses', { size: 12.5, fill: '#222' });
  [['Cement', 212050, PK, 862], ['Sand', 103450, OR, 1002], ['Labor', 192550, TL, 1142]].forEach(([n, v, c, x]) => {
    const h = (v / 212050) * 172;
    s += R(x, 568 - h, 86, h, c) + S(x + 43, 562 - h, String(v), { size: 9.5, w: 700, fill: c, a: 'middle' }) + S(x + 43, 556, n, { size: 10, fill: '#fff', a: 'middle' });
    const iy = 516;
    if (n === 'Cement') s += R(x + 33, iy, 20, 24, '#fff', { rx: 1 }) + [0, 1, 2].map((k) => R(x + 37, iy + 4 + k * 7, 4, 4, c) + R(x + 45, iy + 4 + k * 7, 4, 4, c)).join('');
    if (n === 'Sand') s += `<path d="M${x + 26},${iy + 24} L${x + 40},${iy + 4} L${x + 48},${iy + 14} L${x + 52},${iy + 9} L${x + 62},${iy + 24} Z" fill="#fff"/>`;
    if (n === 'Labor') s += `<path d="M${x + 30},${iy + 24} C${x + 30},${iy + 12} ${x + 36},${iy + 6} ${x + 44},${iy + 6} C${x + 50},${iy + 6} ${x + 54},${iy + 2} ${x + 56},${iy + 8} C${x + 58},${iy + 14} ${x + 52},${iy + 16} ${x + 48},${iy + 14} C${x + 46},${iy + 18} ${x + 50},${iy + 24} ${x + 56},${iy + 24} Z" fill="#fff"/>`;
  });
  return { W, H, svg: wrap(W, H, s, defs) };
}

/* =================================================================
   6. Western Star (Excel, blue)
================================================================= */
function westernStarBlue() {
  // Redesigned "Western Star" production & profit dashboard (same figures as the original Excel file).
  // Bars are square and the header filters are Power BI–style dropdown slicers.
  const W = 1360, H = 620, B = '#1f73b7', BL = '#5aa6dd', INK = '#14263a', MU = '#6a7f94', RED = '#e0565b', GRN = '#2fa36b';
  const defs = shadow('wsb-sh', 0.08, 8, 3) +
    grad('wsb-hd', [[0, '#1f73b7'], [1, '#0f4a78']], [0, 0, 1, 0]) +
    grad('wsb-bar', [[0, '#6cb6ff'], [1, '#1f73b7']]) +
    grad('wsb-rev', [[0, '#2b8fd6', 0.32], [1, '#2b8fd6', 0]]) +
    grad('wsb-exp', [[0, RED, 0.22], [1, RED, 0]]);
  const card = (x, y, w, h, title, sub) => R(x, y, w, h, '#fff', { rx: 14, stroke: '#e3ebf3', style: 'filter:url(#wsb-sh)' }) +
    (title ? N(x + 18, y + 28, title, { size: 14, w: 700, fill: INK }) : '') + (sub ? N(x + w - 18, y + 28, sub, { size: 11, fill: MU, a: 'end' }) : '');
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
  const rev = [11400, 80375, 100710, 36290, 56405, 50750, 53300, 14850];
  const exp = [0, 47310, 46750, 55300, 103520, 36050, 73600, 50900];
  const prof = rev.map((v, i) => v - exp[i]);
  const prod = [2300, 4400, 7000, 4200, 3000, 4200, 3600, 3500];
  const k = (v) => (Math.abs(v) >= 1000 ? `${(v / 1000).toFixed(v % 1000 ? 1 : 0)}k` : String(v));

  let s = R(0, 0, W, H, '#eef4fa');
  // header
  s += R(0, 0, W, 64, 'url(#wsb-hd)');
  s += `<path d="M34,16 l4.7,9.6 10.6,1.5 -7.7,7.5 1.8,10.5 -9.4,-5 -9.4,5 1.8,-10.5 -7.7,-7.5 10.6,-1.5 Z" fill="#fff"/>`;
  s += N(60, 31, 'Western Star', { size: 22, w: 700, fill: '#fff' }) + N(60, 49, 'Production & profit · Jan – Aug', { size: 11.5, fill: '#cfe3f5' });
  // Power BI dropdown slicers (label above, white box with a chevron)
  [['Month', 'All'], ['Product', 'All'], ['Customer', 'All']].forEach(([lab, val], i) => {
    const w = 150, x = W - 20 - (3 - i) * (w + 10) + 10;
    s += N(x, 21, lab, { size: 10, w: 600, fill: '#cfe3f5' });
    s += R(x, 27, w, 26, '#ffffff', { stroke: '#c8c6c4' }) + N(x + 9, 44, val, { size: 11.5, fill: '#252423' });
    s += `<path d="M${x + w - 18},37 l4,4 4,-4" fill="none" stroke="#605e5c" stroke-width="1.4"/>`;
  });

  // KPI cards
  const kpis = [
    ['Total revenue', '₱404,080', 'Blocks sold, 8 months', rev, B],
    ['Total expenses', '₱413,430', 'Cement is 54% of costs', exp, RED],
    ['Net profit', '-₱9,350', 'Losses in Apr, May, Jul, Aug', prof, RED],
    ['Blocks sold', '70,690 pcs', '₱407,080 sales value', prod, B],
    ['Collectibles', '₱63,100', 'Asset value ₱158,794', null, GRN],
  ];
  const kw = (W - 32 - 4 * 12) / 5;
  kpis.forEach(([lab, val, sub, series, col], i) => {
    const x = 16 + i * (kw + 12), y = 78;
    s += card(x, y, kw, 98) + N(x + 18, y + 26, lab, { size: 12, fill: MU, w: 600 });
    s += N(x + 18, y + 58, val, { size: 25, w: 700, fill: i === 2 ? RED : INK, ls: -0.5 }) + N(x + 18, y + 80, sub, { size: 10.5, fill: MU });
    if (series) {
      const mn = Math.min(...series), mx = Math.max(...series);
      const P = series.map((v, j) => [x + kw - 92 + (j * 74) / (series.length - 1), y + 62 - ((v - mn) / (mx - mn || 1)) * 30]);
      s += `<path d="${smooth(P)}" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round"/>`;
    } else {
      s += ring(x + kw - 50, y + 48, 20, 8, [[0.4, GRN]], '#e7eef5');
    }
  });

  // monthly production
  s += card(16, 188, 520, 232, 'Monthly production', 'blocks made');
  {
    const X = 52, Y = 236, w = 466, h = 150, slot = w / 8, bw = slot * 0.56;
    for (let i = 0; i <= 4; i++) s += L(X, Y + h - (i / 4) * h, X + w, Y + h - (i / 4) * h, '#edf2f7') + N(X - 8, Y + h - (i / 4) * h + 3, k(i * 2000), { size: 9, fill: MU, a: 'end' });
    prod.forEach((v, i) => {
      const bh = (v / 8000) * h, x = X + slot * i + (slot - bw) / 2;
      s += R(x, Y + h - bh, bw, bh, 'url(#wsb-bar)') + N(x + bw / 2, Y + h - bh - 6, k(v), { size: 10, w: 700, fill: INK, a: 'middle' });
      s += N(x + bw / 2, Y + h + 16, MONTHS[i], { size: 10, fill: MU, a: 'middle' });
    });
  }

  // revenue vs expenses
  s += card(548, 188, 520, 232, 'Revenue vs expenses');
  s += R(842, 208, 8, 8, B, { rx: 4 }) + N(855, 216, 'Revenue', { size: 10.5, fill: MU }) + R(924, 208, 8, 8, RED, { rx: 4 }) + N(937, 216, 'Expenses', { size: 10.5, fill: MU });
  {
    const X = 590, Y = 236, w = 460, h = 150;
    for (let i = 0; i <= 5; i++) s += L(X, Y + h - (i / 5) * h, X + w, Y + h - (i / 5) * h, '#edf2f7') + N(X - 8, Y + h - (i / 5) * h + 3, k(i * 25000), { size: 9, fill: MU, a: 'end' });
    const PR = pts(rev, X, Y, w, h, 0, 125000), PE = pts(exp, X, Y, w, h, 0, 125000);
    s += `<path d="${smooth(PR)} L${X + w},${Y + h} L${X},${Y + h} Z" fill="url(#wsb-rev)"/><path d="${smooth(PE)} L${X + w},${Y + h} L${X},${Y + h} Z" fill="url(#wsb-exp)"/>`;
    s += `<path d="${smooth(PR)}" fill="none" stroke="${B}" stroke-width="2.6" stroke-linecap="round"/><path d="${smooth(PE)}" fill="none" stroke="${RED}" stroke-width="2.6" stroke-linecap="round"/>`;
    PR.forEach((p) => (s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="3.2" fill="#fff" stroke="${B}" stroke-width="2"/>`));
    MONTHS.forEach((m, i) => (s += N(X + (w * i) / 7, Y + h + 16, m, { size: 10, fill: MU, a: 'middle' })));
  }

  // expense mix donut
  s += card(1080, 188, 264, 232, 'Expense mix');
  {
    const parts = [['Cement', 221770, B], ['Labor', 123310, BL], ['Sand', 48500, '#9cc9ef'], ['Other', 16350, '#f5b544'], ['Diesel', 3500, RED]];
    const tot = 413430;
    s += ring(1150, 312, 50, 20, parts.map(([, v, c]) => [v / tot, c]));
    s += N(1150, 310, '₱413k', { size: 15, w: 700, fill: INK, a: 'middle' }) + N(1150, 325, 'expenses', { size: 9.5, fill: MU, a: 'middle' });
    parts.forEach(([n, v, c], i) => {
      const y = 262 + i * 22;
      s += R(1218, y - 8, 8, 8, c, { rx: 2 }) + N(1232, y, n, { size: 10.5, fill: INK }) + N(1330, y, `${Math.round((v / tot) * 100)}%`, { size: 10.5, fill: MU, a: 'end', w: 600 });
    });
  }

  // profit by month (diverging)
  s += card(16, 432, 520, 172, 'Profit by month', 'net = revenue − expenses');
  {
    const X = 40, mid = 528, w = 480, slot = w / 8, bw = slot * 0.5, sc = 42 / 54000;
    s += L(X, mid, X + w, mid, '#cfd9e3');
    prof.forEach((v, i) => {
      const x = X + slot * i + (slot - bw) / 2, bh = Math.abs(v) * sc;
      s += R(x, v >= 0 ? mid - bh : mid, bw, bh, v >= 0 ? GRN : RED);
      s += N(x + bw / 2, v >= 0 ? mid - bh - 5 : mid + bh + 12, `${v < 0 ? '−' : '+'}${k(Math.abs(v))}`, { size: 9.5, w: 700, fill: v >= 0 ? GRN : RED, a: 'middle' });
      s += N(x + bw / 2, 594, MONTHS[i], { size: 10, fill: MU, a: 'middle' });
    });
  }

  // collectibles
  s += card(548, 432, 380, 172, 'Collectibles', 'owed · ₱63,100');
  [['Jinho', 42000], ['Nice', 14000], ['Randy', 4500], ['Kuya', 2600]].forEach(([n, v], i) => {
    const y = 478 + i * 30, bw = (v / 42000) * 210;
    s += N(566, y + 10, n, { size: 12, fill: INK, w: 600 }) + R(630, y, 210, 12, '#edf2f7') + R(630, y, bw, 12, B) + N(910, y + 10, `₱${fmt(v)}`, { size: 11.5, fill: INK, a: 'end', w: 700 });
  });

  // monthly P&L table
  s += card(940, 432, 404, 172, 'Monthly P&L');
  const cols = [[958, 'Month', 'start'], [1104, 'Revenue', 'end'], [1210, 'Expenses', 'end'], [1326, 'Profit', 'end']];
  cols.forEach(([x, t, a]) => (s += N(x, 478, t.toUpperCase(), { size: 9, w: 700, fill: MU, a, ls: 0.6 })));
  MONTHS.forEach((m, i) => {
    const y = 495 + i * 13.4;
    if (i % 2 === 0) s += R(950, y - 9.6, 384, 13.4, '#f4f8fc', { rx: 3 });
    s += N(958, y, m, { size: 10, fill: INK }) + N(1104, y, fmt(rev[i]), { size: 10, fill: INK, a: 'end' }) + N(1210, y, fmt(exp[i]), { size: 10, fill: INK, a: 'end' });
    s += N(1326, y, `${prof[i] < 0 ? '−' : ''}${fmt(Math.abs(prof[i]))}`, { size: 10, w: 700, fill: prof[i] < 0 ? RED : GRN, a: 'end' });
  });
  return { W, H, svg: wrap(W, H, s, defs) };
}

/* =================================================================
   Real Estate Lead Generation (Power BI) — represents the Real Estate
   Data Analyst work: Google Ads + direct-mail lead gen for a home-buying
   investor. Illustrative figures; every total is derived from the same
   base data below, so all visuals reconcile.
================================================================= */
const RE = (() => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const gaSpendM = 21000, dmSpendM = 16500, piecesM = 22000;          // per month
  const gaLeads = [178, 186, 195, 204, 210, 214, 218, 222, 224, 226, 230, 213];
  const dmLeads = [92, 98, 104, 108, 112, 110, 114, 116, 118, 120, 116, 112];
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const ga = { spend: gaSpendM * 12, leads: sum(gaLeads), deals: 24, fee: 21000, clicks: 31500, impressions: 562500 };
  const dm = { spend: dmSpendM * 12, leads: sum(dmLeads), deals: 19, fee: 24000, pieces: piecesM * 12 };
  const spend = ga.spend + dm.spend, leads = ga.leads + dm.leads, deals = ga.deals + dm.deals;
  const fees = ga.deals * ga.fee + dm.deals * dm.fee;
  const funnel = [['Leads', leads], ['Qualified', 1459], ['Appointments', 584], ['Offers made', 226], ['Under contract', 61], ['Closed deals', deals]];
  const motivation = [['Pre-foreclosure', 1012], ['Liens', 896], ['Tax delinquent', 672], ['Death of joint tenant', 538], ['Vacant', 418], ['Tired landlord', 304]];
  const campaigns = [ // [channel, name, spend, leads, deals]
    ['GA', 'Search · “We buy houses”', 118000, 1240, 12],
    ['GA', 'Search · “Sell house fast”', 82000, 830, 8],
    ['DM', 'Pre-foreclosure letters', 76000, 560, 8],
    ['DM', 'Lien postcards', 68000, 440, 6],
    ['DM', 'Tax-delinquent yellow letters', 54000, 320, 5],
    ['GA', 'Search · “Inherited house”', 52000, 450, 4],
  ];
  const prior = { leads: 3254, cpl: 150.24, qualRate: 0.253 }; // 2024
  return { months, gaSpendM, dmSpendM, piecesM, gaLeads, dmLeads, ga, dm, spend, leads, deals, fees, funnel, motivation, campaigns, prior, sum };
})();
export const realEstateData = RE;

function realEstate() {
  const W = 1360, H = 620, D = RE;
  const INK = '#1b2534', MU = '#627084', GRID = '#e8edf3', BD = '#e0e6ee';
  const NAVY = '#163a66', GA = '#2f6fed', DM = '#7cc4f4', ACC = '#f0a43a', GRN = '#16a34a', RED = '#dc2626';
  const defs = shadow('re-sh', 0.07, 5, 2) + grad('re-hd', [[0, '#0e2440'], [1, '#1d4f86']], [0, 0, 1, 0]);
  const vis = (x, y, w, h, title, sub) => R(x, y, w, h, '#fff', { rx: 8, stroke: BD, style: 'filter:url(#re-sh)' }) +
    N(x + 16, y + 26, title, { size: 13.5, w: 700, fill: INK }) + (sub ? N(x + w - 16, y + 26, sub, { size: 10.5, fill: MU, a: 'end' }) : '');
  const legend = (x, y, items) => {
    let lx = x, out = '';
    for (const [t, c, line] of items) {
      out += line ? L(lx, y - 4, lx + 12, y - 4, c, { w: 2.4 }) : R(lx, y - 9, 10, 10, c);
      out += N(lx + 16, y, t, { size: 10.5, fill: MU });
      lx += t.length * 6.1 + 32;
    }
    return out;
  };
  const money = (v, d = 0) => `$${fmt(v, d)}`;
  const pct = (a, b, d = 0) => `${((a / b) * 100).toFixed(d)}%`;
  const kfmt = (v) => `$${(v / 1000).toFixed(v % 1000 ? 1 : 0)}K`;
  const cplAll = D.spend / D.leads;

  let s = R(0, 0, W, H, '#f1f4f8');

  /* header + slicers */
  s += R(0, 0, W, 64, 'url(#re-hd)');
  s += `<path d="M22,36 L38,21 L54,36 M27,32 V46 H49 V32" fill="none" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/><rect x="35" y="37" width="6" height="9" fill="${ACC}"/>`;
  s += N(66, 31, 'Real Estate Lead Generation', { size: 21, w: 700, fill: '#fff' }) + N(66, 50, 'Google Ads + direct mail · motivated-seller leads · Jan – Dec 2025 · sample data, client figures kept private', { size: 11.5, fill: '#b8cde6' });
  [['Channel', 'All'], ['Market', 'All'], ['Year', '2025']].forEach(([lab, val], i) => {
    const w = 150, x = W - 20 - (3 - i) * (w + 10) + 10;
    s += N(x, 21, lab, { size: 10, w: 600, fill: '#b8cde6' });
    s += R(x, 27, w, 26, '#ffffff', { stroke: '#c8c6c4' }) + N(x + 9, 44, val, { size: 11.5, fill: '#252423' });
    s += `<path d="M${x + w - 18},37 l4,4 4,-4" fill="none" stroke="#605e5c" stroke-width="1.4"/>`;
  });

  /* KPI cards */
  const qual = D.funnel[1][1] / D.leads;
  const kpis = [
    ['Ad spend', kfmt(D.spend), `Google Ads ${kfmt(D.ga.spend)} · Mail ${kfmt(D.dm.spend)}`, null],
    ['Leads', fmt(D.leads), `+${((D.leads / D.prior.leads - 1) * 100).toFixed(0)}% vs 2024`, true],
    ['Cost per lead', money(cplAll, 2), `−${((1 - cplAll / D.prior.cpl) * 100).toFixed(0)}% vs 2024`, true],
    ['Qualified lead rate', pct(D.funnel[1][1], D.leads, 1), `+${((qual / D.prior.qualRate - 1) * 100).toFixed(0)}% vs 2024`, true],
    ['Deals closed', String(D.deals), `${money(D.spend / D.deals)} cost per deal`, null],
    ['Return on ad spend', `${(D.fees / D.spend).toFixed(1)}x`, `${kfmt(D.fees)} in assignment fees`, true],
  ];
  const kw = (W - 32 - 5 * 10) / 6;
  kpis.forEach(([lab, val, sub, up], i) => {
    const x = 16 + i * (kw + 10), y = 76;
    s += R(x, y, kw, 86, '#fff', { rx: 8, stroke: BD, style: 'filter:url(#re-sh)' }) + R(x, y + 8, 3, 70, i % 2 ? GA : NAVY);
    s += N(x + 16, y + 24, lab, { size: 11.5, w: 600, fill: MU }) + N(x + 16, y + 54, val, { size: 25, w: 700, fill: INK, ls: -0.4 });
    s += N(x + 16, y + 74, sub, { size: 10, w: up ? 700 : 400, fill: up ? GRN : MU });
  });

  /* Leads & cost per lead by month — stacked column + line (CPL = monthly spend ÷ monthly leads) */
  {
    const x0 = 16, y0 = 174, w0 = 560, h0 = 232;
    s += vis(x0, y0, w0, h0, 'Leads and Cost per Lead by Month');
    s += legend(x0 + 16, y0 + 46, [['Google Ads leads', GA], ['Direct mail leads', DM], ['Cost per lead', ACC, true]]);
    const X = x0 + 44, Y = y0 + 60, w = w0 - 96, h = 136, slot = w / 12, bw = slot * 0.62, max = 600;
    const cMin = 0, cMax = 160; // separate axes keep the CPL line clear of the columns
    for (let i = 0; i <= 4; i++) {
      const y = Y + h - (i / 4) * h;
      s += L(X, y, X + w, y, i ? GRID : '#c8cdd3', { dash: i ? '3 3' : null }) + N(X - 8, y + 3, String((i * max) / 4), { size: 9.5, fill: MU, a: 'end' });
      s += N(X + w + 8, y + 3, `$${cMin + (i * (cMax - cMin)) / 4}`, { size: 9.5, fill: '#b9770e' });
    }
    const P = [];
    D.gaLeads.forEach((g, i) => {
      const d = D.dmLeads[i], x = X + slot * i + (slot - bw) / 2;
      const hg = (g / max) * h, hd = (d / max) * h;
      s += R(x, Y + h - hg, bw, hg, GA) + R(x, Y + h - hg - hd, bw, hd, DM);
      s += N(x + bw / 2, Y + h - hg - hd - 4, String(g + d), { size: 8.5, w: 600, fill: INK, a: 'middle' });
      s += N(x + bw / 2, Y + h + 14, D.months[i], { size: 9.5, fill: MU, a: 'middle' });
      const c = (D.gaSpendM + D.dmSpendM) / (g + d);
      P.push([X + slot * i + slot / 2, Y + h - ((c - cMin) / (cMax - cMin)) * h]);
    });
    s += `<path d="${poly(P)}" fill="none" stroke="${ACC}" stroke-width="2.4"/>`;
    P.forEach((p) => (s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="3" fill="#fff" stroke="${ACC}" stroke-width="2"/>`));
  }

  /* Lead funnel */
  {
    const x0 = 586, y0 = 174, w0 = 330, h0 = 232;
    s += vis(x0, y0, w0, h0, 'Lead Funnel', 'step conversion');
    const shades = ['#163a66', '#1f4f8c', '#2f6fed', '#5a8ff2', '#8fb3f6', '#c1d5fa'];
    const cx = x0 + 176, maxW = 200;
    D.funnel.forEach(([n, v], i) => {
      const y = y0 + 44 + i * 30, bw = Math.max(18, Math.sqrt(v / D.leads) * maxW);
      s += R(cx - bw / 2, y, bw, 24, shades[i]) + N(cx, y + 16, fmt(v), { size: 11, w: 700, fill: i < 4 ? '#fff' : INK, a: 'middle' });
      s += N(x0 + 14, y + 16, n, { size: 10.5, fill: INK });
      if (i) s += N(x0 + w0 - 14, y + 16, pct(v, D.funnel[i - 1][1]), { size: 10.5, w: 700, fill: NAVY, a: 'end' });
    });
  }

  /* Channel comparison — matrix with data bars */
  {
    const x0 = 926, y0 = 174, w0 = 418, h0 = 232, ga = D.ga, dm = D.dm;
    s += vis(x0, y0, w0, h0, 'Google Ads vs Direct Mail');
    s += R(x0 + 190, y0 + 40, 10, 10, GA) + N(x0 + 206, y0 + 49, 'Google Ads', { size: 10.5, w: 700, fill: INK });
    s += R(x0 + 302, y0 + 40, 10, 10, DM) + N(x0 + 318, y0 + 49, 'Direct mail', { size: 10.5, w: 700, fill: INK });
    s += L(x0 + 14, y0 + 58, x0 + w0 - 14, y0 + 58, '#c8cdd3');
    const rows = [
      ['Spend', ga.spend, dm.spend, money(ga.spend), money(dm.spend)],
      ['Leads', ga.leads, dm.leads, fmt(ga.leads), fmt(dm.leads)],
      ['Cost per lead', ga.spend / ga.leads, dm.spend / dm.leads, money(ga.spend / ga.leads, 2), money(dm.spend / dm.leads, 2)],
      ['CTR / response rate', null, null, `${pct(ga.clicks, ga.impressions, 1)} CTR`, `${pct(dm.leads, dm.pieces, 2)} resp.`],
      ['Deals closed', ga.deals, dm.deals, String(ga.deals), String(dm.deals)],
      ['Cost per deal', ga.spend / ga.deals, dm.spend / dm.deals, money(ga.spend / ga.deals), money(dm.spend / dm.deals)],
      ['ROAS', (ga.deals * ga.fee) / ga.spend, (dm.deals * dm.fee) / dm.spend, `${((ga.deals * ga.fee) / ga.spend).toFixed(1)}x`, `${((dm.deals * dm.fee) / dm.spend).toFixed(1)}x`],
    ];
    rows.forEach(([lab, a, b, ta, tb], i) => {
      const y = y0 + 78 + i * 21.5;
      if (i % 2) s += R(x0 + 10, y - 14, w0 - 20, 21.5, '#f5f8fb');
      s += N(x0 + 16, y, lab, { size: 10.5, fill: INK });
      if (a != null) {
        const mx = Math.max(a, b);
        s += R(x0 + 190, y - 10, (a / mx) * 64, 12, GA, { op: 0.2 }) + R(x0 + 302, y - 10, (b / mx) * 64, 12, DM, { op: 0.35 });
      }
      s += N(x0 + 194, y, ta, { size: 10.5, w: 600, fill: INK }) + N(x0 + 306, y, tb, { size: 10.5, w: 600, fill: INK });
    });
  }

  /* Leads by seller motivation — bar */
  {
    const x0 = 16, y0 = 416, w0 = 380, h0 = 190;
    s += vis(x0, y0, w0, h0, 'Leads by Seller Motivation');
    const top = D.motivation[0][1];
    D.motivation.forEach(([n, v], i) => {
      const y = y0 + 44 + i * 24, bw = (v / top) * 170;
      s += N(x0 + 136, y + 13, n, { size: 10.5, fill: INK, a: 'end' }) + R(x0 + 144, y + 2, bw, 16, NAVY) + N(x0 + 150 + bw, y + 14, fmt(v), { size: 10, w: 600, fill: INK });
    });
  }

  /* Direct-mail response rate by month — column + target line (leads ÷ pieces mailed) */
  {
    const x0 = 406, y0 = 416, w0 = 400, h0 = 190, target = 0.5;
    s += vis(x0, y0, w0, h0, 'Direct Mail Response Rate');
    s += legend(x0 + w0 - 168, y0 + 26, [[`Target ${target.toFixed(1)}%`, ACC, true]]);
    const X = x0 + 44, base = y0 + 160, h = 96, w = w0 - 60, slot = w / 12, bw = slot * 0.64, sc = h / 0.6;
    for (let v = 0; v <= 0.61; v += 0.2) s += L(X, base - v * sc, X + w, base - v * sc, v ? GRID : '#c8cdd3', { dash: v ? '3 3' : null }) + N(X - 8, base - v * sc + 3, `${v.toFixed(1)}%`, { size: 9.5, fill: MU, a: 'end' });
    D.dmLeads.forEach((l, i) => {
      const r = (l / D.piecesM) * 100, x = X + slot * i + (slot - bw) / 2;
      s += R(x, base - r * sc, bw, r * sc, r >= target ? DM : '#c6e3f7') + N(x + bw / 2, base - r * sc - 5, r.toFixed(2), { size: 8, w: 600, fill: INK, a: 'middle' });
      s += N(x + bw / 2, base + 14, D.months[i], { size: 9, fill: MU, a: 'middle' });
    });
    s += L(X, base - target * sc, X + w, base - target * sc, ACC, { w: 1.6, dash: '6 4' });
    s += N(x0 + 16, y0 + 46, `${fmt(D.piecesM)} pieces a month · $${(D.dmSpendM / D.piecesM).toFixed(2)} each`, { size: 10, fill: MU });
  }

  /* Top campaigns — table with conditional formatting */
  {
    const x0 = 816, y0 = 416, w0 = 528, h0 = 190;
    s += vis(x0, y0, w0, h0, 'Top Campaigns');
    const cols = [[x0 + 16, 'Campaign', 'start'], [x0 + 300, 'Spend', 'end'], [x0 + 368, 'Leads', 'end'], [x0 + 436, 'CPL', 'end'], [x0 + 512, 'Deals', 'end']];
    cols.forEach(([x, t, a]) => (s += N(x, y0 + 48, t, { size: 10.5, w: 700, fill: INK, a })));
    s += L(x0 + 12, y0 + 55, x0 + w0 - 12, y0 + 55, '#c8cdd3');
    const maxDeals = Math.max(...D.campaigns.map((c) => c[4]));
    D.campaigns.forEach(([ch, n, sp, ld, dl], i) => {
      const y = y0 + 73 + i * 18, c = sp / ld;
      if (i % 2) s += R(x0 + 12, y - 12.5, w0 - 24, 18, '#f5f8fb');
      s += R(x0 + 16, y - 9, 22, 12, ch === 'GA' ? GA : DM) + N(x0 + 27, y, ch, { size: 8.5, w: 700, fill: ch === 'GA' ? '#fff' : NAVY, a: 'middle' });
      s += N(x0 + 46, y, n, { size: 10.5, fill: INK });
      s += N(x0 + 300, y, money(sp), { size: 10.5, fill: INK, a: 'end' }) + N(x0 + 368, y, fmt(ld), { size: 10.5, fill: INK, a: 'end' });
      s += N(x0 + 436, y, money(c, 2), { size: 10.5, w: 700, fill: c < 105 ? GRN : c > 140 ? RED : INK, a: 'end' });
      s += R(x0 + 466, y - 10, (dl / maxDeals) * 30, 12, NAVY, { op: 0.22 }) + N(x0 + 512, y, String(dl), { size: 10.5, w: 700, fill: INK, a: 'end' });
    });
    const ty = y0 + 73 + 6 * 18 + 3;
    s += L(x0 + 12, ty - 13, x0 + w0 - 12, ty - 13, '#c8cdd3');
    s += N(x0 + 46, ty, 'Total', { size: 10.5, w: 700, fill: INK }) + N(x0 + 300, ty, money(D.spend), { size: 10.5, w: 700, fill: INK, a: 'end' }) + N(x0 + 368, ty, fmt(D.leads), { size: 10.5, w: 700, fill: INK, a: 'end' }) + N(x0 + 436, ty, money(cplAll, 2), { size: 10.5, w: 700, fill: INK, a: 'end' }) + N(x0 + 512, ty, String(D.deals), { size: 10.5, w: 700, fill: INK, a: 'end' });
  }
  return { W, H, svg: wrap(W, H, s, defs) };
}

/* ---------- public API ---------- */
const wrap = (W, H, body, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;

const BUILDERS = { realEstate, finance: personalFinance, dubai, brewery, chocolates, westernStar, westernStarBlue };
const cache = new Map();
function build(key) {
  if (!cache.has(key)) cache.set(key, (BUILDERS[key] ?? BUILDERS.finance)());
  return cache.get(key);
}

/** Size of a recreated dashboard: { W, H } */
export function sampleSize(key) {
  const { W, H } = build(key);
  return { W, H };
}

/** SVG markup of a recreated dashboard, optionally cropped to [x, y, w, h]. */
export function sampleSVG(key, crop) {
  const { W, H, svg } = build(key);
  if (!crop) return svg;
  const [x, y, w, h] = crop;
  return svg.replace(`viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"`, `viewBox="${x} ${y} ${w} ${h}" width="${w * 2}" height="${h * 2}" preserveAspectRatio="xMidYMid slice"`);
}

/** data: URL for use in <img src>. */
export const sampleURL = (key, crop) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sampleSVG(key, crop))}`;
