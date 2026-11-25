/* ------------------------------------------------------------------
   Procedural dashboard + chart generator (pure SVG strings).
   Used for: the hero report mockup, the report strip, and the
   textures on the 3D gallery cards. Swap in real screenshots via
   src/data.js whenever you have them.
------------------------------------------------------------------- */

const FONT = "Geist, 'Segoe UI', Inter, Arial, sans-serif";

export const THEMES = {
  midnight: {
    bg: '#0b0e14', head: '#0f131b', card: '#121722', line: 'rgba(255,255,255,0.07)', ink: '#e8edf5',
    muted: '#7c8799', grid: 'rgba(255,255,255,0.06)', good: '#34d399', bad: '#fb7185',
    series: ['#3b8cff', '#22d3ee', '#f5b544', '#34d399', '#fb7185'], r: 10,
  },
  paper: {
    bg: '#eef1f5', head: '#ffffff', card: '#ffffff', line: 'rgba(15,23,42,0.07)', ink: '#0f172a',
    muted: '#64748b', grid: 'rgba(15,23,42,0.07)', good: '#059669', bad: '#e11d48',
    series: ['#2563eb', '#0ea5e9', '#f59e0b', '#10b981', '#f43f5e'], r: 10,
  },
  sand: {
    bg: '#efe9de', head: '#f7f3ec', card: '#fbf8f2', line: 'rgba(60,40,20,0.08)', ink: '#221b14',
    muted: '#8a7f70', grid: 'rgba(60,40,20,0.08)', good: '#3f7d58', bad: '#b4432f',
    series: ['#c2562a', '#2f6f6a', '#d39b2c', '#3d5a99', '#8e3b57'], r: 8,
  },
  graphite: {
    bg: '#0d0d0d', head: '#121212', card: '#171717', line: 'rgba(255,255,255,0.07)', ink: '#f2f2f2',
    muted: '#8b8b8b', grid: 'rgba(255,255,255,0.06)', good: '#a3e635', bad: '#f97316',
    series: ['#facc15', '#e5e5e5', '#737373', '#fb923c', '#38bdf8'], r: 6,
  },
  ocean: {
    bg: '#06213a', head: '#082a49', card: '#0b3152', line: 'rgba(255,255,255,0.08)', ink: '#e3f2ff',
    muted: '#86a9c7', grid: 'rgba(255,255,255,0.07)', good: '#5eead4', bad: '#fda4af',
    series: ['#38bdf8', '#5eead4', '#fbbf24', '#f472b6', '#a3e635'], r: 12,
  },
  forest: {
    bg: '#0b1712', head: '#0f1e17', card: '#13261d', line: 'rgba(255,255,255,0.07)', ink: '#e6f4ec',
    muted: '#7f9f8d', grid: 'rgba(255,255,255,0.06)', good: '#86efac', bad: '#fca5a5',
    series: ['#34d399', '#a3e635', '#fbbf24', '#60a5fa', '#f87171'], r: 10,
  },
};

/* ---------- small helpers ---------- */
const f = (n) => Math.round(n * 10) / 10;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

let UID = 0;
const uid = () => `g${(UID++).toString(36)}`;

export function T(x, y, s, o = {}) {
  const { size = 11, fill = '#000', w = 400, a = 'start', op, ls, cls, fam = FONT, it } = o;
  return `<text x="${f(x)}" y="${f(y)}" font-family="${fam}" font-size="${size}" font-weight="${w}" fill="${fill}" text-anchor="${a}"${it ? ' font-style="italic"' : ''}${op != null ? ` fill-opacity="${op}"` : ''}${ls != null ? ` letter-spacing="${ls}"` : ''}${cls ? ` class="${cls}"` : ''}>${esc(s)}</text>`;
}
export { f, esc };
export const R = (x, y, w, h, fill, o = {}) =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(0, w))}" height="${f(Math.max(0, h))}" rx="${o.rx ?? 0}" fill="${fill}"${o.op != null ? ` fill-opacity="${o.op}"` : ''}${o.stroke ? ` stroke="${o.stroke}"` : ''}${o.cls ? ` class="${o.cls}"` : ''}${o.style ? ` style="${o.style}"` : ''}/>`;
export const L = (x1, y1, x2, y2, stroke, o = {}) =>
  `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${stroke}" stroke-width="${o.w ?? 1}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op != null ? ` stroke-opacity="${o.op}"` : ''}/>`;

export function smooth(pts) {
  if (!pts.length) return '';
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const k = 0.17;
    d += ` C${f(p1[0] + (p2[0] - p0[0]) * k)},${f(p1[1] + (p2[1] - p0[1]) * k)} ${f(p2[0] - (p3[0] - p1[0]) * k)},${f(p2[1] - (p3[1] - p1[1]) * k)} ${f(p2[0])},${f(p2[1])}`;
  }
  return d;
}

function walk(r, n, { base = 100, vol = 0.09, trend = 0.012, season = 0.1 } = {}) {
  const out = [];
  let v = base;
  const ph = r() * 6.28;
  for (let i = 0; i < n; i++) {
    v *= 1 + trend + (r() - 0.5) * vol;
    out.push(v * (1 + Math.sin((i / n) * Math.PI * 3 + ph) * season));
  }
  return out;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const STORES = ['Denver', 'Boulder', 'Seattle', 'Portland', 'Austin', 'Phoenix', 'Salt Lake', 'Boise', 'Reno', 'Tahoe'];
const CATS = ['Footwear', 'Apparel', 'Packs', 'Camping', 'Climbing', 'Accessories', 'Optics', 'Bikes'];
const PRODUCTS = ['Trail Runner 2', 'Alpine Shell Jacket', 'Summit 45L Pack', 'Basecamp Tent 3P', 'Merino Base Layer', 'Ridge Trek Boots', 'Down Sleeping Bag', 'Carbon Trek Poles'];
const fmtK = (v) => (v >= 1000 ? `${f(v / 1000)}k` : `${Math.round(v)}`);

/* ---------- chrome ---------- */
function panel(c, x, y, w, h, title, sub) {
  const t = c.t;
  let s = R(x, y, w, h, t.card, { rx: t.r, stroke: t.line });
  if (title) s += T(x + 16, y + 27, title, { size: 12.5, fill: t.ink, w: 600, ls: -0.1 });
  if (sub) s += T(x + w - 16, y + 27, sub, { size: 10.5, fill: t.muted, a: 'end' });
  const top = title ? 46 : 16;
  return { s, b: { x: x + 16, y: y + top, w: w - 32, h: h - top - 14 } };
}

function kpi(c, x, y, w, h, [label, value, delta, up]) {
  const t = c.t;
  let s = R(x, y, w, h, t.card, { rx: t.r, stroke: t.line });
  s += T(x + 16, y + 25, label, { size: 11, fill: t.muted, w: 500 });
  const vs = Math.min(30, h * 0.28);
  s += T(x + 16, y + 25 + vs * 1.35, value, { size: vs, fill: t.ink, w: 600, ls: -0.6, cls: 'ch-fade' });
  if (delta) {
    const col = up ? t.good : t.bad;
    const dw = delta.length * 6.2 + 34;
    s += R(x + 16, y + h - 32, dw, 19, col, { rx: 9.5, op: 0.14 });
    s += T(x + 26, y + h - 19, `${up ? '▲' : '▼'} ${delta}`, { size: 10, fill: col, w: 600 });
  }
  // sparkline
  const sp = walk(c.r, 12, { vol: 0.14, trend: up ? 0.02 : -0.01 });
  const mn = Math.min(...sp), mx = Math.max(...sp);
  const sx = x + w * 0.58, sw = w * 0.42 - 16, sy = y + h - 46, sh = 26;
  const pts = sp.map((v, i) => [sx + (sw * i) / (sp.length - 1), sy + sh - ((v - mn) / (mx - mn || 1)) * sh]);
  s += `<path d="${smooth(pts)}" fill="none" stroke="${t.series[0]}" stroke-width="1.6" stroke-linecap="round" pathLength="1" class="ch-draw"/>`;
  return s;
}

function header(c, W, title, sub, x0 = 0) {
  const t = c.t, a = t.series[0];
  let s = R(x0, 0, W - x0, 58, t.head) + L(x0, 58, W, 58, t.line);
  s += R(x0 + 20, 17, 24, 24, a, { rx: 6 });
  s += R(x0 + 26, 31, 3, 6, '#fff', { rx: 1 }) + R(x0 + 30.5, 27, 3, 10, '#fff', { rx: 1 }) + R(x0 + 35, 23, 3, 14, '#fff', { rx: 1 });
  s += T(x0 + 56, 31, title, { size: 15, fill: t.ink, w: 600, ls: -0.2 });
  s += T(x0 + 56, 46, sub, { size: 10.5, fill: t.muted });
  const pills = ['Jan 2025 – Nov 2026', 'All regions', 'All channels'];
  let px = W - 20;
  for (let i = pills.length - 1; i >= 0; i--) {
    const pw = pills[i].length * 5.9 + 34;
    px -= pw;
    s += R(px, 17, pw, 24, t.card, { rx: 12, stroke: t.line });
    s += T(px + 14, 33, pills[i], { size: 10.5, fill: t.ink, w: 500 });
    s += `<path d="M${f(px + pw - 15)},${27} l3,3 l3,-3" fill="none" stroke="${t.muted}" stroke-width="1.2"/>`;
    px -= 8;
  }
  return s;
}

/* ---------- widgets: each draws inside box b = {x,y,w,h} ---------- */
function axisGrid(c, x0, y0, w, h, mn, mx, labels = true) {
  const t = c.t;
  let s = '';
  for (let i = 0; i <= 4; i++) {
    const y = y0 + (h * i) / 4;
    s += L(x0, y, x0 + w, y, t.grid);
    if (labels) s += T(x0 - 6, y + 3.5, fmtK(mx - ((mx - mn) * i) / 4), { size: 9, fill: t.muted, a: 'end' });
  }
  return s;
}

function lineChart(c, b, o = {}) {
  const t = c.t, r = c.r, n = o.n ?? 18;
  const a = walk(r, n, { base: 2400 }), ly = o.single ? null : walk(r, n, { base: 2050, trend: 0.007 });
  const all = a.concat(ly || []);
  const mn = Math.min(...all) * 0.88, mx = Math.max(...all) * 1.06;
  const ax = 32, X0 = b.x + ax, W = b.w - ax, Y0 = b.y + 4, H = b.h - 22;
  const px = (i) => X0 + (W * i) / (n - 1), py = (v) => Y0 + H - ((v - mn) / (mx - mn)) * H;
  const id = uid();
  let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.series[0]}" stop-opacity="0.32"/><stop offset="1" stop-color="${t.series[0]}" stop-opacity="0"/></linearGradient></defs>`;
  s += axisGrid(c, X0, Y0, W, H, mn, mx);
  const P = a.map((v, i) => [px(i), py(v)]);
  const d = smooth(P);
  s += `<path d="${d} L${f(px(n - 1))},${f(Y0 + H)} L${f(X0)},${f(Y0 + H)} Z" fill="url(#${id})" class="ch-fade"/>`;
  if (ly) s += `<path d="${smooth(ly.map((v, i) => [px(i), py(v)]))}" fill="none" stroke="${t.muted}" stroke-width="1.5" stroke-dasharray="4 4" stroke-opacity="0.8"/>`;
  s += `<path d="${d}" fill="none" stroke="${t.series[0]}" stroke-width="2.4" stroke-linecap="round" pathLength="1" class="ch-draw"/>`;
  const last = P[P.length - 1];
  s += `<circle cx="${f(last[0])}" cy="${f(last[1])}" r="4.5" fill="${t.series[0]}" stroke="${t.card}" stroke-width="2.5" class="ch-fade"/>`;
  const step = Math.max(1, Math.round(n / 7));
  for (let i = 0; i < n; i += step) s += T(px(i), Y0 + H + 16, MONTHS[i % 12], { size: 9, fill: t.muted, a: 'middle' });
  return s;
}

function columns(c, b, o = {}) {
  const t = c.t, r = c.r, n = o.n ?? 12, two = !!o.two;
  const a = walk(r, n, { base: 300, vol: 0.25 }), ly = two ? walk(r, n, { base: 260, vol: 0.25 }) : null;
  const mx = Math.max(...a.concat(ly || [])) * 1.1;
  const ax = 30, X0 = b.x + ax, W = b.w - ax, Y0 = b.y + 4, H = b.h - 22, slot = W / n;
  let s = axisGrid(c, X0, Y0, W, H, 0, mx);
  for (let i = 0; i < n; i++) {
    const bw = slot * (two ? 0.3 : 0.56);
    const x = X0 + slot * i + (slot - bw * (two ? 2.15 : 1)) / 2;
    const h1 = (a[i] / mx) * H;
    s += R(x, Y0 + H - h1, bw, h1, t.series[0], { rx: 2, cls: 'ch-grow', style: `--i:${i}` });
    if (two) {
      const h2 = (ly[i] / mx) * H;
      s += R(x + bw * 1.15, Y0 + H - h2, bw, h2, t.series[1], { rx: 2, op: 0.75, cls: 'ch-grow', style: `--i:${i}` });
    }
    if (n <= 14 || i % 2 === 0) s += T(X0 + slot * i + slot / 2, Y0 + H + 16, MONTHS[i % 12], { size: 9, fill: t.muted, a: 'middle' });
  }
  return s;
}

function stacked(c, b, o = {}) {
  const t = c.t, r = c.r, n = o.n ?? 8, k = 3;
  const data = Array.from({ length: n }, () => Array.from({ length: k }, () => 40 + r() * 80));
  const mx = Math.max(...data.map((d) => d.reduce((p, q) => p + q, 0))) * 1.08;
  const ax = 30, X0 = b.x + ax, W = b.w - ax, Y0 = b.y + 4, H = b.h - 22, slot = W / n, bw = slot * 0.52;
  let s = axisGrid(c, X0, Y0, W, H, 0, mx);
  data.forEach((d, i) => {
    let y = Y0 + H;
    const x = X0 + slot * i + (slot - bw) / 2;
    d.forEach((v, j) => {
      const h = (v / mx) * H;
      y -= h;
      s += R(x, y, bw, h - 1.5, t.series[j], { rx: 1.5, op: 1 - j * 0.18, cls: 'ch-grow', style: `--i:${i}` });
    });
    s += T(x + bw / 2, Y0 + H + 16, `Q${(i % 4) + 1}`, { size: 9, fill: t.muted, a: 'middle' });
  });
  return s;
}

function hbars(c, b, o = {}) {
  const t = c.t, r = c.r;
  const names = o.names ?? STORES;
  const n = Math.min(o.n ?? 6, names.length, Math.max(3, Math.floor(b.h / 24)));
  const lw = Math.min(90, b.w * 0.26), X0 = b.x + lw, W = b.w - lw - 44;
  const rowH = b.h / n, bh = Math.min(14, rowH * 0.5);
  let s = '';
  const vals = Array.from({ length: n }, () => 0.45 + r() * 0.55).sort((p, q) => q - p);
  vals.forEach((v, i) => {
    const y = b.y + rowH * i + (rowH - bh) / 2;
    s += T(b.x, y + bh / 2 + 3.5, names[i], { size: 10.5, fill: t.ink, op: 0.85 });
    s += R(X0, y, W, bh, t.grid, { rx: bh / 2 });
    s += R(X0, y, W * v, bh, t.series[0], { rx: bh / 2, cls: 'ch-growx', style: `--i:${i}` });
    if (o.target !== false) {
      const tx = X0 + W * Math.min(1, v + (r() - 0.35) * 0.25);
      s += L(tx, y - 3, tx, y + bh + 3, t.series[2], { w: 2 });
    }
    s += T(X0 + W + 8, y + bh / 2 + 3.5, `${Math.round(v * 100)}%`, { size: 10, fill: t.muted, w: 500 });
  });
  return s;
}

function donut(c, b, o = {}) {
  const t = c.t, r = c.r;
  const labels = o.labels ?? ['Online', 'Retail', 'Marketplace', 'Wholesale'];
  const raw = labels.map((_, i) => (i === 0 ? 1.6 : 0.5 + r()));
  const sum = raw.reduce((p, q) => p + q, 0);
  const fr = raw.map((v) => v / sum);
  const legend = b.w > b.h * 1.5;
  const Rr = Math.min(b.h / 2 - 4, (legend ? b.w * 0.42 : b.w) / 2 - 4);
  const cx = legend ? b.x + Rr + 6 : b.x + b.w / 2, cy = b.y + b.h / 2;
  const sw = Rr * 0.3, rr = Rr - sw / 2, C = 2 * Math.PI * rr;
  let s = `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(rr)}" fill="none" stroke="${t.grid}" stroke-width="${f(sw)}"/>`;
  let off = 0;
  fr.forEach((p, i) => {
    const len = Math.max(0, p * C - 3);
    s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(rr)}" fill="none" stroke="${t.series[i % 5]}" stroke-width="${f(sw)}" stroke-dasharray="${f(len)} ${f(C)}" stroke-dashoffset="${f(-off)}" transform="rotate(-90 ${f(cx)} ${f(cy)})" class="ch-fade"/>`;
    off += p * C;
  });
  s += T(cx, cy + 2, `${Math.round(fr[0] * 100)}%`, { size: Math.max(12, Rr * 0.34), fill: t.ink, w: 600, a: 'middle', ls: -0.5 });
  s += T(cx, cy + Rr * 0.26 + 4, labels[0], { size: 9.5, fill: t.muted, a: 'middle' });
  if (legend) {
    const lx = cx + Rr + 22, lh = Math.min(22, b.h / labels.length);
    const ly0 = cy - (lh * labels.length) / 2 + lh / 2;
    labels.forEach((lab, i) => {
      const y = ly0 + lh * i;
      s += R(lx, y - 4, 8, 8, t.series[i % 5], { rx: 2 });
      s += T(lx + 14, y + 3.5, lab, { size: 10.5, fill: t.ink, op: 0.85 });
      s += T(b.x + b.w, y + 3.5, `${Math.round(fr[i] * 100)}%`, { size: 10.5, fill: t.muted, a: 'end', w: 500 });
    });
  }
  return s;
}

function table(c, b, o = {}) {
  const t = c.t, r = c.r;
  const names = o.names ?? PRODUCTS;
  const cols = o.cols ?? ['Product', 'Units', 'Revenue', 'vs LY'];
  const rowH = Math.min(30, (b.h - 22) / 5.2);
  const n = Math.min(names.length, Math.floor((b.h - 22) / rowH));
  const cx = [b.x, b.x + b.w * 0.46, b.x + b.w * 0.62, b.x + b.w];
  let s = '';
  cols.forEach((col, i) => (s += T(cx[i] + (i === 3 ? 0 : 0), b.y + 10, col.toUpperCase(), { size: 8.5, fill: t.muted, w: 600, ls: 0.6, a: i === 3 ? 'end' : 'start' })));
  s += L(b.x, b.y + 18, b.x + b.w, b.y + 18, t.line);
  const rows = Array.from({ length: n }, () => ({ u: 200 + r() * 1800, v: 0.3 + r() * 0.7, d: (r() - 0.3) * 30 })).sort((p, q) => q.v - p.v);
  rows.forEach((row, i) => {
    const y = b.y + 18 + rowH * (i + 1);
    s += T(cx[0], y - rowH / 2 + 4, names[i], { size: 10.5, fill: t.ink, op: 0.9 });
    s += T(cx[1], y - rowH / 2 + 4, Math.round(row.u).toLocaleString('en-US'), { size: 10.5, fill: t.ink, op: 0.75 });
    const bwid = (cx[3] - cx[2] - 56) * row.v;
    s += R(cx[2], y - rowH / 2 - 4, bwid, 8, t.series[0], { rx: 2, op: 0.85, cls: 'ch-growx', style: `--i:${i}` });
    s += T(cx[2] + bwid + 6, y - rowH / 2 + 3.5, `$${f(row.v * 180)}k`, { size: 9.5, fill: t.muted });
    s += T(cx[3], y - rowH / 2 + 4, `${row.d >= 0 ? '+' : ''}${f(row.d)}%`, { size: 10.5, fill: row.d >= 0 ? t.good : t.bad, w: 600, a: 'end' });
    if (i < n - 1) s += L(b.x, y, b.x + b.w, y, t.line);
  });
  return s;
}

function heatmap(c, b, o = {}) {
  const t = c.t, r = c.r, rows = 7, cols = o.cols ?? 24;
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const lw = 30, cw = (b.w - lw) / cols, ch = (b.h - 14) / rows;
  let s = '';
  for (let d = 0; d < rows; d++) {
    s += T(b.x, b.y + ch * d + ch / 2 + 3.5, days[d], { size: 9, fill: t.muted });
    for (let h = 0; h < cols; h++) {
      const hh = (h / cols) * 24;
      const v = Math.max(0, Math.exp(-((hh - 12.5) ** 2) / 10) * 0.8 + Math.exp(-((hh - 19) ** 2) / 6) * (d >= 4 ? 1 : 0.7) + (r() - 0.5) * 0.25);
      s += R(b.x + lw + cw * h + 1, b.y + ch * d + 1, cw - 2, ch - 2, t.series[0], { rx: 2, op: f(Math.min(1, 0.07 + v * 0.85)) });
    }
  }
  for (let h = 0; h < cols; h += Math.ceil(cols / 6)) s += T(b.x + lw + cw * h + cw / 2, b.y + b.h, `${String(Math.round((h / cols) * 24)).padStart(2, '0')}h`, { size: 8.5, fill: t.muted, a: 'middle' });
  return s;
}

function scatter(c, b) {
  const t = c.t, r = c.r;
  const ax = 30, X0 = b.x + ax, W = b.w - ax, Y0 = b.y + 4, H = b.h - 22;
  let s = axisGrid(c, X0, Y0, W, H, 0, 60, false);
  for (let i = 0; i <= 4; i++) s += T(X0 - 6, Y0 + (H * i) / 4 + 3.5, `${60 - i * 15}%`, { size: 9, fill: t.muted, a: 'end' });
  for (let i = 0; i < 46; i++) {
    const xv = r(), yv = Math.min(0.95, Math.max(0.05, 0.25 + xv * 0.5 + (r() - 0.5) * 0.4));
    s += `<circle cx="${f(X0 + xv * W)}" cy="${f(Y0 + H - yv * H)}" r="${f(2.5 + r() * 5)}" fill="${t.series[i % 4]}" fill-opacity="0.72" class="ch-fade"/>`;
  }
  s += L(X0, Y0 + H * 0.78, X0 + W, Y0 + H * 0.22, t.ink, { dash: '5 5', op: 0.35, w: 1.4 });
  s += T(X0, Y0 + H + 16, 'Low price', { size: 9, fill: t.muted }) + T(X0 + W, Y0 + H + 16, 'High price', { size: 9, fill: t.muted, a: 'end' });
  return s;
}

function funnel(c, b) {
  const t = c.t, r = c.r;
  const st = ['Visits', 'Product views', 'Add to cart', 'Checkout', 'Orders'];
  let v = 1;
  const vals = st.map((_, i) => (i === 0 ? 1 : (v *= 0.42 + r() * 0.3)));
  const rowH = b.h / st.length, cx = b.x + b.w / 2;
  let s = '';
  vals.forEach((p, i) => {
    const w = Math.max(b.w * 0.18, b.w * p);
    const y = b.y + rowH * i + 2;
    s += R(cx - w / 2, y, w, rowH - 6, t.series[0], { rx: 5, op: f(1 - i * 0.15), cls: 'ch-growx', style: `--i:${i};transform-origin:50% 50%` });
    s += T(b.x, y + rowH / 2, st[i], { size: 10, fill: t.ink, op: 0.85 });
    s += T(b.x + b.w, y + rowH / 2, `${f(p * 100)}%`, { size: 10, fill: t.muted, a: 'end', w: 600 });
  });
  return s;
}

function waterfall(c, b) {
  const t = c.t;
  const steps = [['Revenue', 100, 'total'], ['Returns', -8], ['COGS', -42], ['Opex', -24], ['Other', 6], ['Net', 32, 'total']];
  const ax = 30, X0 = b.x + ax, W = b.w - ax, Y0 = b.y + 4, H = b.h - 22, slot = W / steps.length, bw = slot * 0.56;
  let s = axisGrid(c, X0, Y0, W, H, 0, 110, false);
  let run = 0;
  const py = (v) => Y0 + H - (v / 110) * H;
  steps.forEach(([lab, v, kind], i) => {
    const x = X0 + slot * i + (slot - bw) / 2;
    let top, bot, col;
    if (kind === 'total') { top = v; bot = 0; col = t.series[0]; run = v; }
    else { top = Math.max(run, run + v); bot = Math.min(run, run + v); col = v >= 0 ? t.good : t.bad; run += v; }
    s += R(x, py(top), bw, py(bot) - py(top), col, { rx: 2, cls: 'ch-grow', style: `--i:${i}` });
    if (i < steps.length - 1) s += L(x + bw, py(run), x + slot, py(run), t.muted, { dash: '3 3', op: 0.6 });
    s += T(x + bw / 2, py(top) - 6, kind === 'total' ? `$${v}k` : `${v > 0 ? '+' : ''}${v}k`, { size: 9.5, fill: t.ink, a: 'middle', w: 600, op: 0.85 });
    s += T(x + bw / 2, Y0 + H + 16, lab, { size: 9, fill: t.muted, a: 'middle' });
  });
  return s;
}

function arcPath(cx, cy, rr, a0, a1) {
  const p0 = [cx + rr * Math.cos(a0), cy + rr * Math.sin(a0)], p1 = [cx + rr * Math.cos(a1), cy + rr * Math.sin(a1)];
  return `M${f(p0[0])},${f(p0[1])} A${f(rr)},${f(rr)} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${f(p1[0])},${f(p1[1])}`;
}

function gauge(c, b, o = {}) {
  const t = c.t, v = o.value ?? 0.86;
  const Rr = Math.min(b.w / 2 - 6, b.h * 0.86), cx = b.x + b.w / 2, cy = b.y + b.h * 0.5 + Rr * 0.5;
  const sw = Rr * 0.17, rr = Rr - sw / 2;
  let s = `<path d="${arcPath(cx, cy, rr, Math.PI, 2 * Math.PI)}" fill="none" stroke="${t.grid}" stroke-width="${f(sw)}" stroke-linecap="round"/>`;
  s += `<path d="${arcPath(cx, cy, rr, Math.PI, Math.PI + Math.PI * v)}" fill="none" stroke="${t.series[0]}" stroke-width="${f(sw)}" stroke-linecap="round" pathLength="1" class="ch-draw"/>`;
  const ta = Math.PI + Math.PI * 0.92;
  s += L(cx + (rr - sw * 0.75) * Math.cos(ta), cy + (rr - sw * 0.75) * Math.sin(ta), cx + (rr + sw * 0.75) * Math.cos(ta), cy + (rr + sw * 0.75) * Math.sin(ta), t.series[2], { w: 2.5 });
  s += T(cx, cy - Rr * 0.12, `${Math.round(v * 100)}%`, { size: Math.max(14, Rr * 0.36), fill: t.ink, w: 600, a: 'middle', ls: -0.8 });
  s += T(cx, cy + 4, 'of target', { size: 10, fill: t.muted, a: 'middle' });
  return s;
}

function treemap(c, b) {
  const t = c.t, r = c.r;
  const items = CATS.map((n) => ({ n, v: 0.2 + r() })).sort((p, q) => q.v - p.v);
  let s = '', k = 0;
  const split = (arr, x, y, w, h) => {
    if (arr.length === 1) {
      const it = arr[0];
      s += R(x + 1.5, y + 1.5, w - 3, h - 3, t.series[k % 5], { rx: 4, op: f(0.92 - (k % 3) * 0.16), cls: 'ch-fade' });
      if (w > 64 && h > 34) {
        s += T(x + 10, y + 20, it.n, { size: 10.5, fill: '#fff', w: 600 });
        s += T(x + 10, y + 34, `$${f(it.v * 420)}k`, { size: 9.5, fill: '#fff', op: 0.8 });
      }
      k++;
      return;
    }
    const total = arr.reduce((p, q) => p + q.v, 0);
    let acc = 0, cut = 1;
    for (let i = 0; i < arr.length - 1; i++) { acc += arr[i].v; if (acc >= total / 2) { cut = i + 1; break; } }
    const a = arr.slice(0, cut), bb = arr.slice(cut), fa = a.reduce((p, q) => p + q.v, 0) / total;
    if (w >= h) { split(a, x, y, w * fa, h); split(bb, x + w * fa, y, w * (1 - fa), h); }
    else { split(a, x, y, w, h * fa); split(bb, x, y + h * fa, w, h * (1 - fa)); }
  };
  split(items, b.x, b.y, b.w, b.h);
  return s;
}

function map(c, b) {
  const t = c.t, r = c.r;
  const blobs = [[0.2, 0.33, 0.13, 0.17], [0.29, 0.7, 0.065, 0.17], [0.49, 0.28, 0.07, 0.1], [0.52, 0.58, 0.085, 0.17], [0.7, 0.34, 0.17, 0.16], [0.83, 0.74, 0.07, 0.07], [0.33, 0.12, 0.06, 0.05]];
  const gap = Math.max(6, b.w / 70);
  let s = '';
  for (let y = b.y + gap / 2; y < b.y + b.h; y += gap) {
    for (let x = b.x + gap / 2; x < b.x + b.w; x += gap) {
      const u = (x - b.x) / b.w, v = (y - b.y) / b.h;
      if (blobs.some(([bx, by, rx, ry]) => ((u - bx) / rx) ** 2 + ((v - by) / ry) ** 2 < 1 - r() * 0.25)) s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(gap * 0.2)}" fill="${t.muted}" fill-opacity="0.45"/>`;
    }
  }
  const pins = [[0.2, 0.34, 1], [0.15, 0.27, 0.55], [0.5, 0.27, 0.7], [0.71, 0.36, 0.6], [0.3, 0.68, 0.4], [0.83, 0.73, 0.35]];
  pins.forEach(([u, v, m], i) => {
    const x = b.x + u * b.w, y = b.y + v * b.h, rr = gap * (1 + m * 2.2);
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="${t.series[0]}" fill-opacity="0.22" class="ch-fade"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(gap * 0.5)}" fill="${t.series[0]}"/>`;
    if (i < 3) s += T(x + rr + 4, y + 3.5, ['Denver', 'Seattle', 'Berlin'][i], { size: 9.5, fill: t.ink, op: 0.8, w: 500 });
  });
  return s;
}

function matrix(c, b) {
  const t = c.t, r = c.r;
  const rows = ['North', 'South', 'East', 'West', 'Central', 'Online'];
  const cols = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Total'];
  const lw = Math.min(80, b.w * 0.16), cw = (b.w - lw) / cols.length;
  const n = Math.min(rows.length, Math.floor((b.h - 20) / 22));
  const rh = (b.h - 20) / n;
  let s = '';
  cols.forEach((col, i) => (s += T(b.x + lw + cw * i + cw - 8, b.y + 10, col.toUpperCase(), { size: 8.5, fill: t.muted, w: 600, a: 'end', ls: 0.5 })));
  for (let i = 0; i < n; i++) {
    const y = b.y + 18 + rh * i;
    s += T(b.x, y + rh / 2 + 3.5, rows[i], { size: 10.5, fill: t.ink, op: 0.85 });
    let tot = 0;
    for (let j = 0; j < cols.length; j++) {
      const isTot = j === cols.length - 1;
      const v = isTot ? tot : 20 + r() * 80;
      if (!isTot) tot += v;
      const op = isTot ? 0 : f(0.08 + (v / 100) * 0.6);
      s += R(b.x + lw + cw * j + 1.5, y + 1.5, cw - 3, rh - 3, t.series[0], { rx: 3, op });
      s += T(b.x + lw + cw * j + cw - 8, y + rh / 2 + 3.5, isTot ? `$${f(v / 10)}k` : `${f(v)}`, { size: 10, fill: t.ink, w: isTot ? 700 : 400, a: 'end', op: 0.9 });
    }
  }
  return s;
}

function cohort(c, b) {
  const t = c.t, r = c.r, n = 8;
  const lw = 34, cw = (b.w - lw) / n, ch = (b.h - 18) / n;
  let s = '';
  for (let j = 0; j < n; j++) s += T(b.x + lw + cw * j + cw / 2, b.y + 10, `M${j}`, { size: 8.5, fill: t.muted, a: 'middle', w: 600 });
  for (let i = 0; i < n; i++) {
    s += T(b.x, b.y + 18 + ch * i + ch / 2 + 3.5, MONTHS[i], { size: 9, fill: t.muted });
    for (let j = 0; j < n - i; j++) {
      const v = j === 0 ? 100 : Math.max(8, 100 * Math.pow(0.78 + r() * 0.06, j) - j * 2);
      s += R(b.x + lw + cw * j + 1.5, b.y + 18 + ch * i + 1.5, cw - 3, ch - 3, t.series[0], { rx: 3, op: f(0.1 + (v / 100) * 0.85), cls: 'ch-fade' });
      if (cw > 30 && ch > 16) s += T(b.x + lw + cw * j + cw / 2, b.y + 18 + ch * i + ch / 2 + 3.5, `${Math.round(v)}%`, { size: 9, fill: v > 55 ? '#fff' : t.ink, a: 'middle', op: 0.92 });
    }
  }
  return s;
}

function forecast(c, b) {
  const t = c.t, r = c.r, n = 24, cut = 16;
  const a = walk(r, n, { base: 1800, trend: 0.018 });
  const mn = Math.min(...a) * 0.75, mx = Math.max(...a) * 1.25;
  const ax = 32, X0 = b.x + ax, W = b.w - ax, Y0 = b.y + 4, H = b.h - 22;
  const px = (i) => X0 + (W * i) / (n - 1), py = (v) => Y0 + H - ((v - mn) / (mx - mn)) * H;
  let s = axisGrid(c, X0, Y0, W, H, mn, mx);
  const up = [], dn = [];
  for (let i = cut - 1; i < n; i++) { const sp = (i - cut + 1) * 0.022 * a[i]; up.push([px(i), py(a[i] + sp)]); dn.push([px(i), py(a[i] - sp)]); }
  s += `<path d="${smooth(up)} L${dn.slice().reverse().map((p) => `${f(p[0])},${f(p[1])}`).join(' L')} Z" fill="${t.series[0]}" fill-opacity="0.16" class="ch-fade"/>`;
  s += `<path d="${smooth(a.slice(0, cut).map((v, i) => [px(i), py(v)]))}" fill="none" stroke="${t.series[0]}" stroke-width="2.4" stroke-linecap="round" pathLength="1" class="ch-draw"/>`;
  s += `<path d="${smooth(a.slice(cut - 1).map((v, i) => [px(i + cut - 1), py(v)]))}" fill="none" stroke="${t.series[0]}" stroke-width="2" stroke-dasharray="5 5"/>`;
  s += L(px(cut - 1), Y0, px(cut - 1), Y0 + H, t.muted, { dash: '2 4' }) + T(px(cut - 1) + 6, Y0 + 12, 'Forecast', { size: 9.5, fill: t.muted, w: 500 });
  for (let i = 0; i < n; i += 4) s += T(px(i), Y0 + H + 16, MONTHS[i % 12], { size: 9, fill: t.muted, a: 'middle' });
  return s;
}

function pareto(c, b) {
  const t = c.t, r = c.r, n = 10;
  const vals = Array.from({ length: n }, (_, i) => 100 * Math.pow(0.72, i) * (0.85 + r() * 0.3)).sort((p, q) => q - p);
  const sum = vals.reduce((p, q) => p + q, 0);
  const ax = 30, X0 = b.x + ax, W = b.w - ax - 26, Y0 = b.y + 4, H = b.h - 22, slot = W / n, bw = slot * 0.6;
  let s = axisGrid(c, X0, Y0, W, H, 0, vals[0] * 1.1, false);
  let cum = 0;
  const pts = [];
  vals.forEach((v, i) => {
    const h = (v / (vals[0] * 1.1)) * H, x = X0 + slot * i + (slot - bw) / 2;
    s += R(x, Y0 + H - h, bw, h, t.series[0], { rx: 2, cls: 'ch-grow', style: `--i:${i}` });
    cum += v;
    pts.push([x + bw / 2, Y0 + H - (cum / sum) * H]);
    s += T(x + bw / 2, Y0 + H + 16, `#${i + 1}`, { size: 9, fill: t.muted, a: 'middle' });
  });
  s += L(X0, Y0 + H * 0.2, X0 + W, Y0 + H * 0.2, t.series[2], { dash: '4 4', op: 0.7 }) + T(X0 + W + 4, Y0 + H * 0.2 + 3.5, '80%', { size: 9, fill: t.series[2], w: 600 });
  s += `<path d="${smooth(pts)}" fill="none" stroke="${t.series[2]}" stroke-width="2" pathLength="1" class="ch-draw"/>`;
  pts.forEach((p) => (s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="2.6" fill="${t.series[2]}" class="ch-fade"/>`));
  return s;
}

function area(c, b) {
  const t = c.t, r = c.r, n = 14, k = 3;
  const raw = Array.from({ length: k }, (_, j) => walk(r, n, { base: 100 - j * 25, vol: 0.18 }));
  const X0 = b.x + 30, W = b.w - 30, Y0 = b.y + 4, H = b.h - 22;
  let s = axisGrid(c, X0, Y0, W, H, 0, 100, false);
  for (let i = 0; i <= 4; i++) s += T(X0 - 6, Y0 + (H * i) / 4 + 3.5, `${100 - i * 25}%`, { size: 9, fill: t.muted, a: 'end' });
  const tops = [];
  for (let i = 0; i < n; i++) {
    const tot = raw.reduce((p, q) => p + q[i], 0);
    let acc = 0;
    tops.push(raw.map((q) => (acc += q[i] / tot)));
  }
  const px = (i) => X0 + (W * i) / (n - 1), py = (v) => Y0 + H - v * H;
  for (let j = k - 1; j >= 0; j--) {
    const top = tops.map((tp, i) => [px(i), py(tp[j])]);
    const d = smooth(top);
    s += `<path d="${d} L${f(px(n - 1))},${f(Y0 + H)} L${f(X0)},${f(Y0 + H)} Z" fill="${t.series[j]}" fill-opacity="${f(0.85 - j * 0.2)}" class="ch-fade"/>`;
  }
  for (let i = 0; i < n; i += 3) s += T(px(i), Y0 + H + 16, MONTHS[i % 12], { size: 9, fill: t.muted, a: 'middle' });
  return s;
}

function kpiGrid(c, b, o = {}) {
  const set = KPIS[o.set ?? 'retail'];
  const g = 12, w = (b.w - g) / 2, h = (b.h - g) / 2;
  return set.map((k, i) => kpi(c, b.x + (i % 2) * (w + g), b.y + Math.floor(i / 2) * (h + g), w, h, k)).join('');
}

const WIDGETS = { line: lineChart, columns, stacked, hbars, donut, table, heatmap, scatter, funnel, waterfall, gauge, treemap, map, matrix, cohort, forecast, pareto, area, kpis: kpiGrid };

/* ---------- dashboard layouts ---------- */
const KPIS = {
  retail: [['Revenue', '$4.82M', '12.4% vs LY', true], ['Orders', '31,742', '8.1% vs LY', true], ['Avg order value', '$151.90', '3.9% vs LY', true], ['Gross margin', '41.6%', '1.2 pts', true]],
  finance: [['Net revenue', '$12.6M', '6.2% vs LY', true], ['Gross profit', '$5.1M', '4.8% vs LY', true], ['Opex', '$3.2M', '2.1% vs budget', false], ['EBITDA margin', '15.4%', '0.9 pts', true]],
  marketing: [['Sessions', '1.24M', '18% vs LY', true], ['Conversion', '3.1%', '0.4 pts', true], ['CAC', '$38.20', '6.5% lower', true], ['ROAS', '4.6×', '0.3 vs LY', true]],
  ops: [['Stock value', '$2.3M', '3.2% lower', true], ['Fill rate', '97.8%', '0.6 pts', true], ['Backorders', '214', '12 vs LW', false], ['Days of cover', '41', '4 days', true]],
  hr: [['Headcount', '486', '22 vs LY', true], ['Attrition', '9.8%', '1.1 pts lower', true], ['Open roles', '17', '3 vs LM', false], ['Avg tenure', '3.6 yrs', '0.2 yrs', true]],
  returns: [['Return rate', '6.4%', '0.8 pts lower', true], ['Refunds', '$214K', '5.1% lower', true], ['Exchanges', '1,284', '9% vs LY', true], ['Restock rate', '72%', '4 pts', true]],
};

export const LAYOUTS = {
  exec: { title: 'Executive Overview', sub: 'Summit Gear Co. · Sales', kpis: 'retail', rows: [[0.43, [[0.64, 'line', 'Revenue trend', 'This year vs last year', { n: 22 }], [0.36, 'donut', 'Channel mix', 'Share of revenue']]], [0.37, [[0.5, 'hbars', 'Revenue vs target by store'], [0.5, 'table', 'Top products']]]] },
  stores: { title: 'Stores & Regions', sub: 'Summit Gear Co. · Attainment', kpis: 'retail', rows: [[0.8, [[0.5, 'hbars', 'Attainment by store', 'vs monthly target', { n: 10 }], [0.5, 'stack', [[0.45, 'gauge', 'Overall attainment'], [0.55, 'map', 'Sales by region']]]]]] },
  finance: { title: 'Finance P&L', sub: 'FY2026 · Monthly pack', kpis: 'finance', rows: [[0.42, [[0.5, 'waterfall', 'Profit bridge', 'FY2026, $k'], [0.5, 'forecast', 'Revenue forecast', 'Next 8 months']]], [0.38, [[1, 'matrix', 'Revenue by region × month']]]] },
  marketing: { title: 'Marketing Funnel', sub: 'All channels · Last 12 months', kpis: 'marketing', rows: [[0.42, [[0.36, 'funnel', 'Conversion funnel'], [0.64, 'area', 'Traffic mix', 'Share of sessions']]], [0.38, [[0.5, 'scatter', 'Spend vs return', 'By campaign'], [0.5, 'columns', 'Leads by month', '', { two: true }]]]] },
  ops: { title: 'Inventory & Supply', sub: '3 warehouses · Live', kpis: 'ops', rows: [[0.42, [[0.66, 'heatmap', 'Picks by weekday & hour'], [0.34, 'gauge', 'Fill rate', '', { value: 0.94 }]]], [0.38, [[0.5, 'stacked', 'Units shipped by warehouse'], [0.5, 'table', 'Low stock', '', { cols: ['SKU', 'On hand', 'Cover', 'vs LW'] }]]]] },
  cohort: { title: 'Customer Cohorts', sub: 'Loyalty & retention', kpis: 'retail', rows: [[0.5, [[0.64, 'cohort', 'Monthly cohort retention'], [0.36, 'donut', 'Customers by tier', '', { labels: ['Gold', 'Silver', 'Bronze', 'New'] }]]], [0.3, [[1, 'area', 'New vs returning', 'Share of orders']]]] },
  trends: { title: 'Sales Trends', sub: 'Weekly · This year vs last year', kpis: 'retail', rows: [[0.45, [[1, 'line', 'Weekly revenue', 'This year vs last year', { n: 40 }]]], [0.35, [[0.5, 'columns', 'Monthly orders', '', { two: true }], [0.5, 'heatmap', 'Seasonality', 'Orders by day & hour']]]] },
  returns: { title: 'Returns Analysis', sub: 'Summit Gear Co. · Returns', kpis: 'returns', rows: [[0.42, [[0.38, 'hbars', 'Return rate by category', '', { names: CATS, target: false }], [0.62, 'pareto', 'Top return reasons']]], [0.38, [[1, 'table', 'Returns by product']]]] },
  hr: { title: 'HR Headcount', sub: 'People analytics', kpis: 'hr', rows: [[0.42, [[0.34, 'donut', 'Headcount by dept', '', { labels: ['Retail', 'Ops', 'Office', 'Online'] }], [0.66, 'columns', 'Hires vs leavers', '', { two: true }]]], [0.38, [[0.5, 'treemap', 'Cost by department'], [0.5, 'table', 'Team overview', '', { names: ['Retail floor', 'Warehouse', 'Customer care', 'E-commerce', 'Finance', 'Marketing', 'People'], cols: ['Team', 'People', 'Cost', 'vs LY'] }]]]] },
  promo: { title: 'Promotions Impact', sub: 'Campaign uplift', kpis: 'marketing', rows: [[0.42, [[0.64, 'columns', 'Sales during vs outside promotions', '', { two: true }], [0.36, 'funnel', 'Promo funnel']]], [0.38, [[0.5, 'line', 'Discount cost', '', { single: true }], [0.5, 'scatter', 'Discount vs uplift']]]] },
};

function cellSvg(c, x, y, w, h, kind, title, sub, opts) {
  const p = panel(c, x, y, w, h, title, sub);
  return p.s + WIDGETS[kind](c, p.b, opts || {});
}

/** Full dashboard page. */
export function dashboardSVG(layoutKey, themeKey = 'midnight', { W = 1200, H = 750, seed, nav = false } = {}) {
  const lay = LAYOUTS[layoutKey] ?? LAYOUTS.exec;
  const t = THEMES[themeKey] ?? THEMES.midnight;
  const c = { t, r: rng(seed ?? hash(layoutKey + themeKey)) };
  const navW = nav ? 56 : 0;
  let s = R(0, 0, W, H, t.bg);
  if (nav) {
    s += R(0, 0, navW, H, t.head) + L(navW, 0, navW, H, t.line);
    s += R(16, 17, 24, 24, t.series[0], { rx: 6 });
    for (let i = 0; i < 5; i++) s += R(19, 80 + i * 44, 18, 18, i === 0 ? t.series[0] : t.muted, { rx: 5, op: i === 0 ? 0.9 : 0.35 });
  }
  s += header(c, W, lay.title, lay.sub, navW);
  const gap = 14, X = navW + 20, Y = 74, CW = W - X - 20, CH = H - Y - 20;
  const kh = Math.min(116, CH * 0.2);
  // KPI row
  const kw = (CW - gap * 3) / 4;
  KPIS[lay.kpis].forEach((k, i) => (s += kpi(c, X + i * (kw + gap), Y, kw, kh, k)));
  // rows
  const rest = CH - kh - gap * lay.rows.length;
  const fsum = lay.rows.reduce((p, q) => p + q[0], 0);
  let y = Y + kh + gap;
  lay.rows.forEach(([hf, cells]) => {
    const rh = (rest * hf) / fsum;
    let x = X;
    const avail = CW - gap * (cells.length - 1);
    cells.forEach(([wf, kind, title, sub, opts]) => {
      const cw = avail * wf;
      if (kind === 'stack') {
        let yy = y;
        const sub2 = title; // nested rows live in the title slot
        const ah = rh - gap * (sub2.length - 1);
        sub2.forEach(([hf2, k2, t2, s2, o2]) => {
          const hh = ah * hf2;
          s += cellSvg(c, x, yy, cw, hh, k2, t2, s2, o2);
          yy += hh + gap;
        });
      } else s += cellSvg(c, x, y, cw, rh, kind, title, sub, opts);
      x += cw + gap;
    });
    y += rh + gap;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice">${s}</svg>`;
}

/** Single chart "card" — used for the 3D gallery. */
export function chartSVG(kind, title, themeKey = 'midnight', { W = 800, H = 500, seed } = {}) {
  if (kind.startsWith('dash:')) return dashboardSVG(kind.slice(5), themeKey, { W: 1200, H: 750, seed });
  const t = THEMES[themeKey] ?? THEMES.midnight;
  const c = { t, r: rng(seed ?? hash(kind + title)) };
  let s = R(0, 0, W, H, t.bg);
  s += T(32, 50, title, { size: 22, fill: t.ink, w: 600, ls: -0.5 });
  s += T(32, 72, 'Summit Gear Co. · FY2026', { size: 12, fill: t.muted });
  // legend chips
  const leg = ['This year', 'Last year'];
  let lx = W - 32;
  for (let i = leg.length - 1; i >= 0; i--) {
    const w = leg[i].length * 6.4 + 30;
    lx -= w;
    s += R(lx, 34, w, 24, t.card, { rx: 12, stroke: t.line }) + R(lx + 11, 43, 7, 7, i ? t.muted : t.series[0], { rx: 3.5 }) + T(lx + 23, 50, leg[i], { size: 11, fill: t.ink, op: 0.85 });
    lx -= 8;
  }
  const b = { x: 32, y: 96, w: W - 64, h: H - 124 };
  const card = R(16, 86, W - 32, H - 102, t.card, { rx: t.r + 4, stroke: t.line });
  const inner = { x: b.x + 14, y: b.y + 12, w: b.w - 28, h: b.h - 20 };
  s += kind === 'kpis' ? kpiGrid(c, { x: 16, y: 86, w: W - 32, h: H - 102 }) : card + WIDGETS[kind](c, inner, {});
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${s}</svg>`;
}
