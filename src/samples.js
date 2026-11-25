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
  const W = 1360, H = 600, NAVY = '#1f3a6e', PINK = '#f0607a', LB = '#a9cdf7', TXT = '#2b2f38';
  const defs = shadow('pf-sh', 0.1, 6, 3) +
    grad('pf-hd', [[0, '#2a2e35'], [1, '#3d424b']], [0, 0, 1, 0]) +
    grad('pf-sd', [[0, '#4a4f58'], [1, '#202328']]) +
    grad('pf-cd', [[0, '#2f5590'], [1, '#172848']], [0, 0, 1, 1]) +
    grad('pf-ring', [[0, '#ff6aa2'], [1, '#8b5cf6']], [0, 0, 1, 1]);
  const card = (x, y, w, h) => R(x, y, w, h, '#fff', { rx: 14, stroke: '#eceef2', style: 'filter:url(#pf-sh)' });
  let s = R(0, 0, W, H, '#ffffff');
  // header
  s += R(0, 0, W, 58, 'url(#pf-hd)');
  s += `<path d="${hex(44, 29, 18)}" fill="none" stroke="${LB}" stroke-width="4"/><path d="${hex(44, 29, 10)}" fill="none" stroke="${LB}" stroke-width="2" stroke-opacity=".5"/>`;
  s += `<text x="76" y="40" font-family="${SANS}" font-size="29" font-weight="700" fill="#fff">Personal Finance <tspan font-weight="400" fill="#c9cdd3">Dashboard</tspan></text>`;
  s += `<circle cx="1158" cy="29" r="17" fill="#3a3f47" stroke="url(#pf-ring)" stroke-width="3"/>` + N(1158, 33, 'CJ', { size: 11, w: 700, fill: '#fff', a: 'middle' });
  s += N(1186, 25, 'Designed & Developed by', { size: 10.5, w: 600, fill: '#d6d9de' }) + N(1186, 40, 'Charlie Jeff Placido', { size: 11, w: 700, fill: '#fff' });
  // side panel
  s += R(18, 74, 214, 508, 'url(#pf-sd)', { rx: 18, stroke: '#5c616a' });
  s += N(125, 118, 'Net Savings', { size: 15, w: 500, fill: '#e5e7eb', a: 'middle' }) + N(125, 160, '₱804,067', { size: 33, w: 700, fill: LB, a: 'middle' });
  s += L(36, 186, 214, 186, '#9aa3ad', { w: 1.2, op: 0.7 });
  s += `<circle cx="44" cy="218" r="4" fill="#fff"/>` + N(56, 222, 'Overview', { size: 12.5, w: 700, fill: '#fff' });
  s += `<path d="M40,252 l4,-7 l4,7 Z" fill="${LB}"/>` + N(56, 252, 'Income Insights', { size: 12.5, w: 600, fill: LB });
  s += `<path d="M40,275 l4,7 l4,-7 Z" fill="${LB}"/>` + N(56, 282, 'Expense Insights', { size: 12.5, w: 600, fill: LB });
  ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'].forEach((m, i) => {
    s += N(62 + (i % 3) * 63, 362 + Math.floor(i / 3) * 38, m, { size: 11, w: 700, fill: LB, a: 'middle' });
  });
  s += L(36, 512, 214, 512, '#9aa3ad', { w: 1.2, op: 0.7 });
  [['2023', 62, 542], ['2024', 125, 542], ['2025', 188, 542], ['2026', 62, 570]].forEach(([y, x, yy]) => (s += N(x, yy, y, { size: 11, w: 700, fill: LB, a: 'middle' })));
  // bank card
  s += R(248, 74, 330, 182, 'url(#pf-cd)', { rx: 16, style: 'filter:url(#pf-sh)' });
  s += `<path d="${hex(292, 112, 22)}" fill="none" stroke="#fff" stroke-width="1.8"/>` + N(278, 116, 'RCBC', { size: 12, w: 800, fill: '#fff' }) + N(314, 116, 'Savings', { size: 12, w: 600, fill: '#fff' });
  s += R(500, 100, 46, 32, '#ead594', { rx: 7 }) + L(500, 116, 546, 116, '#c9ad5a') + L(523, 100, 523, 132, '#c9ad5a');
  s += N(312, 168, '₱154,200', { size: 27, w: 700, fill: '#fff' });
  s += T(272, 220, '**** **** **** 5003', { fam: MONO, size: 12.5, w: 700, fill: '#fff' }) + T(272, 240, 'Charlie Jeff Placido', { fam: MONO, size: 10, w: 700, fill: '#fff' });
  s += `<circle cx="520" cy="216" r="17" fill="#ef5f6b"/><circle cx="542" cy="216" r="17" fill="#f59e3b" fill-opacity=".92"/>`;
  // KPI cards
  [[592, 'Current month income', '₱59,350', '+7.9%'], [802, 'Current month expense', '₱38,576', '-52.7%']].forEach(([x, lab, val, d]) => {
    s += card(x, 74, 198, 182) + N(x + 28, 140, lab, { size: 12.5, fill: '#3c4250' }) + N(x + 28, 176, val, { size: 24, w: 700, fill: '#1f2430' });
    s += `<text x="${x + 40}" y="214" font-family="${SANS}" font-size="10.5" fill="#3c4250"><tspan font-weight="700" fill="#15803d">${d}</tspan> from last month</text>`;
  });
  // income goal gauge
  s += card(1014, 74, 328, 182) + N(1034, 104, 'Monthly Income Goal', { size: 14, w: 500, fill: TXT });
  s += `<path d="${annulus(1178, 236, 112, 70, Math.PI, 2 * Math.PI)}" fill="#efefef"/><path d="${annulus(1178, 236, 112, 70, Math.PI, Math.PI + Math.PI * 0.59)}" fill="${NAVY}"/>`;
  s += N(1178, 230, '59%', { size: 30, fill: '#5b5f66', a: 'middle', w: 300 }) + N(1060, 250, '₱0.00K', { size: 9.5, fill: '#555' }) + N(1296, 250, '₱100K', { size: 9.5, fill: '#555', a: 'end' });
  // savings progression
  s += card(248, 270, 334, 152) + N(266, 296, 'Monthly Savings Progression', { size: 13, w: 500, fill: TXT });
  {
    const P = pts([1000, 820, 800, 806, 812, 806, 815, 832, 808, 800, 798, 806, 792, 786, 790, 803, 808, 810], 300, 312, 266, 86, 740, 1020);
    s += `<path d="${smooth(P)} L566,398 L300,398 Z" fill="#dfe3ea"/><path d="${smooth(P)}" fill="none" stroke="${NAVY}" stroke-width="6" stroke-linecap="round"/>`;
    [['1,000K', 1000], ['900K', 900], ['800K', 800]].forEach(([l, v]) => (s += N(292, 398 - ((v - 740) / 280) * 86 + 3, l, { size: 8, fill: '#666', a: 'end' })));
    ['Apr 2025', 'Jul 2025', 'Oct 2025', 'Jan 2026'].forEach((l, i) => (s += N(318 + i * 76, 412, l, { size: 8, fill: '#666', a: 'middle' })));
  }
  // income / expense trend
  s += card(596, 270, 404, 152) + N(614, 296, 'Monthly Income/Expense Trend', { size: 13, w: 500, fill: TXT });
  s += `<circle cx="618" cy="308" r="3.5" fill="${NAVY}"/>` + N(624, 311, 'Total Income', { size: 8, fill: '#555' }) + `<circle cx="680" cy="308" r="3.5" fill="${PINK}"/>` + N(686, 311, 'Total Expense', { size: 8, fill: '#555' });
  {
    const inc = pts([40, 104, 72, 52, 60, 48, 62, 40, 30, 42, 62], 640, 322, 346, 78, 0, 110);
    const exp = pts([55, 62, 46, 63, 92, 98, 60, 55, 50, 46, 86], 640, 322, 346, 78, 0, 110);
    [['₱100K', 100], ['₱50K', 50], ['₱0K', 0]].forEach(([l, v]) => (s += N(632, 400 - (v / 110) * 78 + 3, l, { size: 8, fill: '#666', a: 'end' })));
    s += `<path d="${poly(inc)}" fill="none" stroke="${NAVY}" stroke-width="2"/><path d="${poly(exp)}" fill="none" stroke="${PINK}" stroke-width="2"/>`;
    ['Apr 2025', 'Jul 2025', 'Oct 2025', 'Jan 2026'].forEach((l, i) => (s += N(660 + i * 104, 412, l, { size: 8, fill: '#666', a: 'middle' })));
  }
  // income breakdown donut
  s += card(248, 436, 334, 146) + N(266, 462, 'This Month Income Breakdown', { size: 13, w: 500, fill: TXT });
  s += ring(392, 518, 36, 22, [[0.4044, NAVY], [0.5956, '#bcc9ee']]);
  s += N(352, 490, '₱24.00K (40.44%)', { size: 7.5, fill: '#555', a: 'end' }) + N(434, 552, '₱35.35K (59.56%)', { size: 7.5, fill: '#555' });
  s += N(470, 506, 'Category', { size: 9, w: 700, fill: '#333' }) + `<circle cx="474" cy="518" r="3.5" fill="#bcc9ee"/>` + N(481, 521, 'Investments', { size: 8.5, fill: '#555' }) + `<circle cx="474" cy="532" r="3.5" fill="${NAVY}"/>` + N(481, 535, 'Side Hustles', { size: 8.5, fill: '#555' });
  // expense breakdown bars
  s += card(596, 436, 404, 146) + N(614, 462, 'This Months Expense Breakdown', { size: 13, w: 500, fill: TXT });
  [['₱20K', 20], ['₱10K', 10], ['₱0K', 0]].forEach(([l, v]) => (s += N(640, 560 - (v / 21) * 84 + 3, l, { size: 8, fill: '#666', a: 'end' })));
  [['Travel', 20], ['Shopping', 9], ['Food', 5]].forEach(([l, v], i) => {
    const h = (v / 21) * 84, x = 670 + i * 104;
    s += R(x, 560 - h, 72, h, PINK) + N(x + 36, 574, l, { size: 8, fill: '#555', a: 'middle' });
  });
  // assets decomposition
  s += card(1014, 270, 328, 312);
  s += `<circle cx="1146" cy="294" r="4" fill="none" stroke="#666"/>` + N(1156, 297, 'Assets', { size: 9.5, fill: '#333', w: 600 }) + L(1142, 302, 1292, 302, NAVY, { w: 1.4 }) + N(1290, 297, '×', { size: 10, fill: '#999', a: 'end' });
  s += R(1030, 438, 120, 6, NAVY) + N(1030, 456, 'Net Savings', { size: 10.5, fill: '#222' }) + N(1030, 469, '₱804,067', { size: 8.5, fill: '#555' });
  [['Crypto', '₱396,275', 1], ['RCBC', '₱154,200', 0.39], ['BDO', '₱98,389', 0.25], ['PNB', '₱75,909', 0.19], ['RCBC Joint', '₱68,244', 0.17], ['Cash', '₱11,050', 0.03]].forEach(([n, v, p], i) => {
    const y = 332 + i * 42;
    s += `<path d="M1150,441 C1160,441 1158,${y - 8} 1168,${y - 8}" fill="none" stroke="#7b8db0" stroke-width="1" stroke-dasharray="2 2"/>`;
    s += R(1168, y - 11, 132, 6, '#e8eaee') + R(1168, y - 11, 132 * p, 6, NAVY) + N(1170, y + 6, n, { size: 10.5, fill: '#222' }) + N(1170, y + 18, v, { size: 8.5, fill: '#555' });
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
  const W = 1360, H = 620, B = '#1f73b7', BG = '#f1f8fd', BOX = '#ffffff', BR = '#cfe6f5';
  let s = R(0, 0, W, H, BG) + R(0, 0, W, 34, B) + N(680, 25, 'WESTERN STAR', { size: 22, w: 700, fill: '#fff', a: 'middle' });
  // asset + collectibles
  s += R(0, 38, 436, 20, B) + N(10, 52, 'Total Asset & Collectible Value', { size: 11, w: 700, fill: '#fff' }) + N(250, 52, 'Collectible', { size: 11, w: 700, fill: '#fff' }) + N(428, 52, 'Amount', { size: 11, w: 700, fill: '#fff', a: 'end' });
  s += N(110, 96, '₱158,794', { size: 22, w: 700, fill: B, a: 'middle' });
  [['Randy', '₱4,500'], ['Nice', '₱14,000'], ['Kuya', '₱2,600'], ['Jinho', '₱42,000']].forEach(([n, v], i) => (s += N(250, 74 + i * 18, n, { size: 10.5, fill: B }) + N(428, 74 + i * 18, v, { size: 10.5, fill: B, a: 'end' })));
  s += R(0, 112, 210, 16, B);
  [['50', '₱11,000'], ['2,642', '₱5,284'], ['4,676', '₱46,760'], ['3,500', '₱42,000']].forEach(([a, b], i) => (s += N(120, 144 + i * 18, a, { size: 10.5, fill: B, a: 'end' }) + N(200, 144 + i * 18, b, { size: 10.5, fill: B, a: 'end' })));
  s += N(250, 198, 'Total', { size: 10.5, w: 700, fill: B }) + N(428, 198, '₱63,100', { size: 10.5, w: 700, fill: B, a: 'end' });
  s += R(0, 222, 210, 18, B) + N(10, 235, 'Current week update', { size: 10.5, w: 700, fill: '#fff' });
  s += R(0, 240, 436, 18, '#d9ecf9');
  ['Date', 'Size 4', 'Size 5', 'Sold 4', 'Sold 5'].forEach((t, i) => (s += N(i ? 120 + i * 78 : 10, 253, t, { size: 10, w: 700, fill: B, a: i ? 'end' : 'start' })));
  for (let r = 0; r < 8; r++) s += L(0, 276 + r * 18, 436, 276 + r * 18, BR, { op: 0.7 });
  [0, 0, 0, 0].forEach((v, i) => (s += N(120 + (i + 1) * 78, 418, '0', { size: 10, fill: B, a: 'end' })));
  s += N(10, 436, '0', { size: 10, fill: B }) + N(150, 436, 'My Weekly Salary', { size: 10, w: 700, fill: B }) + N(320, 436, '0', { size: 10, fill: B });
  // monthly production (3D columns)
  s += R(444, 38, 740, 196, BOX, { stroke: BR }) + N(456, 62, 'Monthly Production', { size: 16, w: 700, fill: B });
  {
    const v = [2300, 4400, 7000, 4200, 3000, 4200, 3600, 3500], X = 510, Y = 74, w = 660, h = 132, slot = w / 8, bw = slot * 0.5, d = 9;
    for (let i = 0; i <= 4; i++) s += N(X - 8, Y + h - (i / 4) * h + 3, fmt(i * 2500), { size: 9, fill: '#333', a: 'end' }) + L(X, Y + h - (i / 4) * h, X + w, Y + h - (i / 4) * h, '#e3eef6');
    v.forEach((val, i) => {
      const x = X + slot * i + (slot - bw) / 2, hh = (val / 10000) * h, y = Y + h - hh;
      s += `<path d="M${f(x)},${f(y)} l${d},-${d} h${f(bw)} l-${d},${d} Z" fill="#5aa6dd"/><path d="M${f(x + bw)},${f(y)} l${d},-${d} v${f(hh)} l-${d},${d} Z" fill="#155a90"/>` + R(x, y, bw, hh, B);
      s += N(x + bw / 2, Y + h + 13, ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August'][i], { size: 9, fill: '#333', a: 'middle' });
    });
  }
  // expenses pie (3D)
  s += R(1190, 38, 166, 196, BOX, { stroke: BR }) + N(1200, 62, 'Expenses', { size: 16, w: 700, fill: B });
  {
    const cx = 1273, cy = 140, rx = 70, ry = 42, parts = [['Cement', 0.42, '#1f73b7'], ['Sand', 0.24, '#4aa3df'], ['Labor', 0.34, '#2f8fd0']];
    s += `<ellipse cx="${cx}" cy="${cy + 12}" rx="${rx}" ry="${ry}" fill="#0f4a78"/>` + R(cx - rx, cy, rx * 2, 12, '#0f4a78');
    let a = -Math.PI / 2;
    parts.forEach(([n, p, c]) => {
      const a1 = a + p * Math.PI * 2, P = (t) => `${f(cx + rx * Math.cos(t))},${f(cy + ry * Math.sin(t))}`;
      s += `<path d="M${cx},${cy} L${P(a)} A${rx},${ry} 0 ${p > 0.5 ? 1 : 0} 1 ${P(a1)} Z" fill="${c}" stroke="#fff" stroke-width="1"/>`;
      const m = (a + a1) / 2;
      s += N(cx + rx * 0.62 * Math.cos(m), cy + ry * 0.62 * Math.sin(m) + 4, n, { size: 9.5, w: 700, fill: '#fff', a: 'middle' });
      a = a1;
    });
    s += `<ellipse cx="${cx}" cy="${cy}" rx="13" ry="8" fill="#fff"/>`;
  }
  // revenue and expenses
  s += R(444, 240, 912, 198, BOX, { stroke: BR }) + N(456, 264, 'Revenue and Expenses', { size: 16, w: 700, fill: B });
  {
    const X = 514, Y = 278, w = 800, h = 132;
    for (let i = 0; i <= 5; i++) s += N(X - 8, Y + h - (i / 5) * h + 3, fmt(i * 25000), { size: 9, fill: '#333', a: 'end' }) + L(X, Y + h - (i / 5) * h, X + w, Y + h - (i / 5) * h, '#e3eef6');
    const rev = pts([11400, 80375, 100710, 36290, 56405, 50750, 53300, 14850], X, Y, w, h, 0, 125000), exp = pts([0, 47310, 46750, 55300, 103520, 36050, 73600, 50900], X, Y, w, h, 0, 125000);
    s += `<path d="${poly(rev)}" fill="none" stroke="#2b8fd6" stroke-width="1.8"/><path d="${poly(exp)}" fill="none" stroke="#e06666" stroke-width="1.8"/>`;
    ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August'].forEach((mo, i) => (s += N(X + (w * i) / 7, Y + h + 14, mo, { size: 9, fill: '#333', a: 'middle' })));
  }
  // bottom table
  const heads = ['Cement', 'Sand', 'Labor', 'Diesel', 'Other', 'CHB 4"', 'CHB 5"', 'Sold 4" value', 'Sold 4" pcs.', 'Total Revenue', 'Total Expenses', 'Total Profit'];
  s += R(0, 444, W, 20, B);
  heads.forEach((t, i) => (s += N(100 + i * 110, 458, t, { size: 10.5, w: 700, fill: '#fff', a: 'end' })));
  const rows = [
    [0, 0, 0, 0, 0, 3387, 3500, 11400, 4287, 11400, 0, 11400], [24000, 0, 21410, 1000, 900, 5629, '', 80375, 11129, 80375, 47310, 33065],
    [25500, 0, 18050, 2500, 700, 8048, '', 100710, 15678, 100710, 46750, 53960], [23650, 10000, 21650, 0, 0, 5346, '', 36290, 7996, 36290, 55300, -19010],
    [83120, 8000, 12250, 0, 150, 3678, '', 59405, 7848, 56405, 103520, -47115], [16000, 5000, 15050, 0, 0, 5331, '', 50750, 9061, 50750, 36050, 14700],
    [36000, 13500, 21250, 0, 2850, 4744, '', 53300, 8694, 53300, 73600, -20300], [13500, 12000, 13650, 0, 11750, 3695, '', 14850, 5997, 14850, 50900, -36050],
    [221770, 48500, 123310, 3500, 16350, 39858, 3500, 407080, 70690, 404080, 413430, -9350],
  ];
  rows.forEach((r, k) => {
    const y = 464 + k * 17, tot = k === rows.length - 1;
    s += R(0, y, W, 17, tot ? '#cfe6f5' : k % 2 ? '#ffffff' : '#e9f4fc');
    r.forEach((v, i) => (s += N(100 + i * 110, y + 12.5, v === '' ? '' : fmt(v), { size: 10, w: tot ? 700 : 400, fill: '#1b4f7a', a: 'end' })));
  });
  return { W, H, svg: wrap(W, H, s) };
}

/* ---------- public API ---------- */
const wrap = (W, H, body, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;

const BUILDERS = { finance: personalFinance, dubai, brewery, chocolates, westernStar, westernStarBlue };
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
