/* The hero's report-editor mockup: a Power BI–style window with a
   View / Projects switch on the left, the report canvas in the middle,
   and the visualizations / data panes on the right.
   View     — the reports roll past in a continuous carousel.
   Projects — every project in a grid; hover lifts, lights and tilts a
              card, a click opens it in View.
   Press & hold any report (slide or card) to see it full screen. One
   with a walkthrough plays it and stays open (Back, Esc or a click
   outside closes it), closing by itself after PLAYS plays; the rest
   show their still only while held. */
import { sampleURL, sampleSize } from './samples.js';
import { createOffice } from './office.js';
import { pressHold, closeHold } from './hold.js';
import { VIZ_ICONS, mark } from './icons.js';

/* Reports shown in the editor, grouped by tool.
   image  — still shown in the carousel and on the card (its pixel size in `size`)
   video  — walkthrough looped full screen on press & hold (its pixel size in `vsize`)
   sample — vector recreation from src/samples.js
   office — the live Agents Office animation (src/office.js)
   grid: false keeps a report out of the Projects grid. */
const REPORTS = [
  {
    name: 'Web Apps', icon: 'web',
    pages: [
      { name: 'Retail Analytics', client: 'Summit Gear Co.', image: '/work/summit-gear.webp', size: [1920, 968], video: '/work/summit-gear.mp4', vsize: [1920, 1080], file: 'Summit Gear Co. — Retail Analytics', alt: 'Summit Gear Co. retail analytics web app: revenue, stores and products', viz: 2 },
      { name: 'Operations', client: 'Western Star', image: '/work/western-star-web.webp', size: [1920, 902], video: '/work/western-star-web.mp4', vsize: [1920, 980], file: 'Western Star — Operations (web)', alt: 'Western Star Enterprises operations web app: revenue, profit, collections and cash flow', viz: 0 },
      { name: 'Finance Tracker', client: 'Personal finance app', image: '/work/finance-tracker.webp', size: [1920, 1006], video: '/work/finance-tracker.mp4', vsize: [1920, 980], file: 'Finance Tracker — Next.js + Supabase', alt: 'Finance tracker web app dashboard: net worth, income, expenses and trends', viz: 17 },
      { name: 'Agents Office', client: 'AI clip studio', office: true, file: 'Agents Office — clip studio agents', viz: 15 },
    ],
  },
  {
    name: 'Power BI', icon: 'pbi',
    pages: [
      { name: 'Real Estate Leads', client: 'Lead generation', image: '/work/real-estate.webp', size: [1795, 1010], video: '/work/real-estate.mp4', vsize: [1920, 1078], file: 'Real Estate Lead Gen.pbip', alt: 'Real estate lead generation Power BI report: leads, cost per lead and funnel', viz: 0 },
      { name: 'Operations', client: 'Western Star', image: '/work/western-star-pbi.webp', size: [1920, 1074], video: '/work/western-star-pbi.mp4', vsize: [1920, 1074], file: 'Western Star Operations.pbip', alt: 'Western Star Enterprises operations Power BI report', viz: 0 },
      { name: 'Personal Finance', client: 'Personal budget', sample: 'finance', file: 'Personal Finance.pbip', viz: 10, grid: false },
    ],
  },
  {
    name: 'Excel', icon: 'xls',
    pages: [
      { name: 'Dubai Properties', client: 'Real estate client', sample: 'dubai', file: 'Dubai Properties.xlsx', viz: 0 },
      { name: 'Sales Comparison', client: 'Craft brewery', sample: 'brewery', file: 'Sales Comparison.xlsx', viz: 0 },
    ],
  },
];
const PAGES = REPORTS.flatMap((report) => report.pages.map((p) => ({ ...p, report })));
const KIND = { 'Web Apps': 'Web app', 'Power BI': 'Power BI', Excel: 'Excel' };

const ico = (d, extra = '') => `<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true" ${extra}>${d}</svg>`;
const GROUP_ICONS = {
  web: ico('<rect x="1.8" y="2.5" width="12.4" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M1.8 5.6h12.4" stroke="currentColor" stroke-width="1.3"/><circle cx="4" cy="4.05" r=".6" fill="currentColor"/><circle cx="5.8" cy="4.05" r=".6" fill="currentColor"/>'),
  pbi: ico('<rect x="2.5" y="7.5" width="2.6" height="6" rx=".8" fill="currentColor" opacity=".55"/><rect x="6.7" y="5" width="2.6" height="8.5" rx=".8" fill="currentColor" opacity=".8"/><rect x="10.9" y="2.5" width="2.6" height="11" rx=".8" fill="currentColor"/>'),
  xls: ico('<rect x="2.5" y="2.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M2.5 6.2h11M2.5 9.8h11M6.6 2.5v11" stroke="currentColor" stroke-width="1.1" opacity=".8"/>'),
};
const pageIcon = ico('<rect x="2.5" y="2.5" width="11" height="11" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M5 10.5V8m3 2.5V5.5m3 5V7" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>');
const playIcon = (s = 9) => `<svg viewBox="0 0 10 10" width="${s}" height="${s}" aria-hidden="true"><path d="M2.6 1.6v6.8L8.4 5z" fill="currentColor"/></svg>`;
const viewIcon = ico('<rect x="1.5" y="3.5" width="9" height="9" rx="1.8" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M12.5 5v6M14.5 6.2v3.6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>');
const gridIcon = ico('<rect x="2" y="2" width="5" height="5" rx="1.3" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="9" y="2" width="5" height="5" rx="1.3" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="2" y="9" width="5" height="5" rx="1.3" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="9" y="9" width="5" height="5" rx="1.3" fill="none" stroke="currentColor" stroke-width="1.3"/>');
const allIcon = ico('<path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>');
const holdIcon = ico('<circle cx="8" cy="8" r="5.6" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".35"/><path d="M8 2.4A5.6 5.6 0 0 1 13.6 8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="8" cy="8" r="1.6" fill="currentColor"/>');
const TOOL_ICONS = [
  ico('<path d="M4 2.5 12.5 8l-3.8.9L7 12.6z" fill="currentColor"/>'),
  ico('<path d="M5.5 8V4.2a1 1 0 0 1 2 0V7m0-3.5V3a1 1 0 0 1 2 0v4m0-3a1 1 0 0 1 2 0v4.5m0-2.5a1 1 0 0 1 2 0V10c0 2.5-2 4-4.2 4-1.6 0-2.6-.6-3.6-2L3.6 9.6a1 1 0 0 1 1.6-1.2L5.5 9" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>'),
  ico('<circle cx="7" cy="7" r="4.2" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="m10.2 10.2 3.3 3.3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>'),
  '<b>1×</b>',
  ico('<path d="M5.5 4 2.5 7l3 3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 7h6.5a4 4 0 0 1 0 8H8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>'),
  ico('<path d="M3 3.5h10v7H7l-3 2.5v-2.5H3z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>'),
];

const field = (name, on, sigma = true) =>
  `<div class="ed-field"><span class="cb${on ? ' on' : ''}"></span>${sigma ? '<i class="sig">Σ</i>' : '<i class="sig cal">◷</i>'}<span>${name}</span></div>`;

const PLAYS = 2;
const still = (p) => p.image || (p.sample ? sampleURL(p.sample) : '');

/* One <video> per report, made on first hover so a hold opens on a loaded,
   already-buffering clip, then reused by every slide and card. */
const videos = new Map();
function videoFor(p) {
  let v = videos.get(p);
  if (!v) {
    v = document.createElement('video');
    Object.assign(v, { src: p.video, poster: p.image, muted: true, defaultMuted: true, loop: false, playsInline: true, preload: 'auto' });
    v.setAttribute('aria-label', `${p.name} — ${p.client}: video walkthrough`);
    v.className = 'hold-video';
    v.style.setProperty('--ar', `${p.vsize[0]} / ${p.vsize[1]}`);
    videos.set(p, v);
  }
  return v;
}

export function buildEditor(root, { reduce }) {
  const live = PAGES;
  const N = live.length;
  const cards = live.filter((p) => p.grid !== false);

  const slide = (p) => {
    if (p.office) return `<canvas class="office-canvas" width="1200" height="750" role="img" aria-label="Agents Office: AI agents that pick, edit, design, tag and publish stream clips"></canvas>`;
    return `<img src="${still(p)}" alt="${p.alt ?? `${p.name} dashboard by Charlie Jeff Placido`}" />`;
  };
  const ratio = (p) => {
    if (p.size) return `${p.size[0]} / ${p.size[1]}`;
    if (p.sample) { const { W, H } = sampleSize(p.sample); return `${W} / ${H}`; }
    return '16 / 10';
  };

  let k = 0;
  const pageList = REPORTS.map((r) =>
    `<li class="grp" style="--k:${k++}">${pageIcon}<span>${r.name}</span><i class="chev">⌄</i></li>` +
    r.pages.map((p) => {
      const i = live.findIndex((q) => q.report === r && q.name === p.name);
      return `<li data-page="${i}" role="button" tabindex="0" style="--k:${k++}" class="${i === 0 ? 'on' : ''}">${pageIcon}<span class="pg-txt"><span class="pg-name">${p.name}</span><small>${p.client}</small></span>${p.video ? `<i class="vid" title="Video walkthrough">${playIcon()}</i>` : ''}</li>`;
    }).join('')
  ).join('');

  const groups = [{ key: 'all', name: 'All projects', icon: allIcon }]
    .concat(REPORTS.map((r) => ({ key: r.name, name: r.name, icon: GROUP_ICONS[r.icon] })));
  const collections = groups.map((g, i) =>
    `<li data-filter="${g.key}" role="button" tabindex="0" class="${i === 0 ? 'on' : ''}">${g.icon}<span>${g.name}</span></li>`).join('');

  const cardHTML = cards.map((p, n) => {
    const i = live.indexOf(p);
    const media = p.office
      ? `<canvas class="office-canvas" width="640" height="400" aria-hidden="true"></canvas>`
      : `<img src="${still(p)}" alt="" />`;
    const glow = p.office ? '' : ` style="background-image:url('${still(p)}')"`;
    return `<div class="ed-card" data-card="${i}" data-group="${p.report.name}" style="--n:${n}" aria-label="${p.name} — ${p.client}. Click to open, hold for full screen">
      <span class="ed-card-glow${p.office ? ' is-office' : ''}"${glow}></span>
      <span class="ed-card-face">
        <span class="ed-card-media">${media}${p.video ? `<i class="ed-card-play">${playIcon(10)}<span>Video</span></i>` : ''}</span>
        <span class="ed-card-txt"><b>${p.name}</b><small>${p.client} · ${KIND[p.report.name]}</small></span>
      </span>
    </div>`;
  }).join('');

  root.innerHTML = `
    <div class="ed-top">
      <div class="ed-top-l">
        <span class="ed-logo">${mark()}</span>
        <span class="ed-crumb"><span data-owner>${live[0].report.name}</span> <i>/</i> <b data-file>${live[0].file}</b></span>
      </div>
      <div class="ed-top-c">
        <div class="ed-seg" role="presentation">
          <span class="on">${ico('<rect x="2" y="3" width="12" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M5 10V8m3 2V6m3 4V7.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>')}</span>
          <span>${ico('<rect x="2" y="3" width="12" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M2 6.5h12M6 3v10" stroke="currentColor" stroke-width="1.3"/>')}</span>
          <span>${ico('<rect x="1.5" y="2.5" width="5" height="4" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="9.5" y="9.5" width="5" height="4" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M6.5 4.5h2.5v5h.5" fill="none" stroke="currentColor" stroke-width="1.2"/>')}</span>
        </div>
        <span class="ed-zoom mono"><i>W</i> 1280px <span class="sep"></span> ${ico('<circle cx="7" cy="7" r="4" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="m10 10 3 3" stroke="currentColor" stroke-width="1.3"/>', 'class="z"')} 100%</span>
      </div>
      <div class="ed-top-r">
        <span class="ed-sync"><i class="pulse"></i>Refreshed 2m ago</span>
        <span class="ed-avatars"><span>CJ</span></span>
      </div>
    </div>
    <div class="ed-body">
      <aside class="ed-left">
        <div class="ed-tabs" role="tablist" aria-label="Report view">
          <button type="button" role="tab" aria-selected="true" data-mode="view" class="on">${viewIcon}<span>View</span></button>
          <button type="button" role="tab" aria-selected="false" data-mode="projects">${gridIcon}<span>Projects</span></button>
        </div>
        <div class="ed-panel" data-panel="view">
          <ul class="ed-pages">${pageList}</ul>
        </div>
        <div class="ed-panel" data-panel="projects" hidden>
          <p class="ed-label">Collections</p>
          <ul class="ed-pages ed-cols">${collections}</ul>
        </div>
      </aside>
      <div class="ed-canvas">
        <div class="ed-track">
          ${[0, 1, 2].map((copy) => live.map((p, i) => `<div class="ed-slide is-img${copy === 1 && i === 0 ? ' on' : ''}" data-slide="${i}"${copy === 1 ? '' : ' aria-hidden="true"'} style="aspect-ratio:${ratio(p)}">${slide(p)}${p.video ? `<i class="ed-slide-play">${playIcon(10)}<span>Hold to play</span></i>` : ''}</div>`).join('')).join('')}
        </div>
        <div class="ed-grid" aria-label="Projects" hidden>${cardHTML}</div>
        <div class="ed-tools">${TOOL_ICONS.map((t, i) => `<span class="${i === 0 ? 'on' : ''}">${t}</span>`).join('')}</div>
      </div>
      <aside class="ed-right">
        <div class="ed-sec">
          <h6>Visualizations <i>»</i></h6>
          <div class="ed-viz">${VIZ_ICONS.map((v, i) => `<span data-viz="${i}"><svg viewBox="0 0 16 16">${v}</svg></span>`).join('')}</div>
        </div>
        <div class="ed-sec">
          <h6>Data</h6>
          <div class="ed-search mono">Search</div>
          <div class="ed-tbl">▾ Sales</div>
          ${field('Revenue', true)}${field('Orders', true)}${field('Gross margin %', true)}${field('Units', false)}
          <div class="ed-tbl">▾ Date</div>
          ${field('Month', true, false)}${field('Year', false, false)}
        </div>
        <div class="ed-sec ed-props">
          <h6>Format</h6>
          <div class="ed-prop"><span>Width</span><b>1fr</b><b>Fill</b></div>
          <div class="ed-prop"><span>Height</span><b>Auto</b><b>Fit</b></div>
          <div class="ed-prop"><span>Theme</span><b class="wide"><i class="sw"></i>Summit</b></div>
        </div>
      </aside>
    </div>
    <div class="ed-status">
      <span class="ed-status-l mono" data-status>Page 1 of ${N}</span>
      <span class="ed-status-r">
        <span><i class="vid">${playIcon()}</i>Video walkthrough</span>
        <span class="sep"></span>
        <span>${holdIcon}Hold a report for full screen</span>
      </span>
    </div>`;

  const track = root.querySelector('.ed-track');
  const slides = [...root.querySelectorAll('.ed-slide')]; // three copies of every page, for a seamless loop
  const items = [...root.querySelectorAll('.ed-pages li[data-page]')];
  const list = root.querySelector('[data-panel="view"] .ed-pages');
  const ownerEl = root.querySelector('[data-owner]'), fileEl = root.querySelector('[data-file]');
  const statusEl = root.querySelector('[data-status]');
  const vizzes = [...root.querySelectorAll('.ed-viz span')];
  const canvas = root.querySelector('.ed-canvas');
  const grid = root.querySelector('.ed-grid');
  const cardEls = [...grid.querySelectorAll('.ed-card')];
  const tabs = [...root.querySelectorAll('.ed-tabs [data-mode]')];
  const panels = [...root.querySelectorAll('.ed-panel')];
  const filters = [...root.querySelectorAll('.ed-cols li')];

  /* ---- continuous loop ----------------------------------------------
     The track drifts left at SPEED px/s. `pos` is the track position at
     the centre of the canvas; it stays inside the middle copy, so the
     copies either side make the wrap invisible. It keeps moving under
     the mouse; clicking a page glides to it and rests there briefly, and
     it waits while a slide is held open full screen. */
  const SPEED = 56;
  let pos = 0, setW = 1, centres = [], speed = 0, raf = 0, last = 0;
  let visible = false, holding = false, glide = null, cur = -1, restUntil = 0, mode = 'view';

  function measure() {
    const first = slides[0].offsetLeft, startB = slides[N].offsetLeft;
    setW = startB - first;
    centres = slides.map((s) => s.offsetLeft + s.offsetWidth / 2);
    if (!pos) pos = centres[N]; // start centred on the first page of the middle copy
    render();
  }
  const wrap = () => {
    const a = slides[N].offsetLeft, b = a + setW;
    if (pos >= b) pos -= setW;
    else if (pos < a) pos += setW;
  };
  function render() {
    const cw = canvas.clientWidth;
    track.style.transform = `translate3d(${(cw / 2 - pos).toFixed(2)}px,0,0)`;
    // fade by distance from centre; the closest slide is the "current" page
    let best = 0, bestD = Infinity;
    const sw = slides[N].offsetWidth || 1;
    slides.forEach((s, k) => {
      const d = Math.abs(centres[k] - pos);
      if (d < bestD) { bestD = d; best = k; }
      // full brightness through the middle of the canvas, dimmer towards the edges
      s.style.opacity = (1 - 0.6 * Math.min(1, Math.max(0, d - sw * 0.3) / (sw * 0.45))).toFixed(3);
    });
    setCurrent(best);
  }
  function show(p) {
    vizzes.forEach((el, i) => el.classList.toggle('on', i === p.viz));
    ownerEl.textContent = p.report.name;
    fileEl.textContent = p.file;
    statusEl.textContent = `Page ${live.indexOf(p) + 1} of ${N}`;
  }
  function setCurrent(k) {
    if (k === cur) return;
    slides[cur]?.classList.remove('on', 'is-live');
    cur = k;
    const s = slides[k], p = live[k % N];
    s.classList.add('on', 'is-live');
    items.forEach((li) => li.classList.toggle('on', +li.dataset.page === k % N));
    // keep the current page in sight in the list, without scrolling the page itself
    const li = items.find((el) => +el.dataset.page === k % N);
    if (li && list.scrollHeight > list.clientHeight) {
      const top = li.offsetTop - list.offsetTop, bottom = top + li.offsetHeight;
      if (top < list.scrollTop + 24) list.scrollTo({ top: Math.max(0, top - 60), behavior: reduce ? 'auto' : 'smooth' });
      else if (bottom > list.scrollTop + list.clientHeight - 24) list.scrollTo({ top: bottom - list.clientHeight + 60, behavior: reduce ? 'auto' : 'smooth' });
    }
    if (mode === 'view') show(p);
  }
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (glide) {
      const t = Math.min(1, (now - glide.t0) / glide.dur), e = 1 - Math.pow(1 - t, 3);
      pos = glide.from + (glide.to - glide.from) * e;
      if (t >= 1) { glide = null; speed = 0; restUntil = now + 2500; }
    } else {
      const target = holding || reduce || now < restUntil ? 0 : SPEED;
      speed += (target - speed) * Math.min(1, dt * 4);
      pos += speed * dt;
    }
    if (!glide) wrap();
    render();
    raf = requestAnimationFrame(tick);
  }
  const run = () => { if (!raf && visible && mode === 'view') { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const halt = () => { cancelAnimationFrame(raf); raf = 0; };

  function goTo(page) {
    // the copy of that page whose centre is nearest ahead of the current position
    const cand = [page, page + N, page + 2 * N].map((k) => centres[k]);
    let to = cand.find((c) => c >= pos - 1) ?? cand[cand.length - 1];
    if (to - pos > setW / 2) to -= setW;
    if (reduce) { pos = to; wrap(); render(); return; }
    glide = { from: pos, to, t0: performance.now(), dur: 900 };
    run();
  }

  /* ---- View / Projects --------------------------------------------- */
  function setMode(next, { focusTab = false } = {}) {
    if (next === mode) return;
    mode = next;
    root.classList.toggle('is-projects', mode === 'projects');
    tabs.forEach((t) => { const on = t.dataset.mode === mode; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focusTab) t.focus(); });
    panels.forEach((el) => (el.hidden = el.dataset.panel !== mode));
    track.setAttribute('aria-hidden', mode === 'projects');
    if (mode === 'projects') {
      halt();
      grid.hidden = false;
      grid.scrollTop = 0;
      replay();
      ownerEl.textContent = 'Projects';
      fileEl.textContent = statusEl.textContent = `${visibleCards().length} reports`;
      vizzes.forEach((el) => el.classList.remove('on'));
    } else {
      grid.hidden = true;
      measure();
      show(live[cur % N]);
      run();
    }
  }
  tabs.forEach((t) => {
    t.addEventListener('click', () => setMode(t.dataset.mode));
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      setMode(mode === 'view' ? 'projects' : 'view', { focusTab: true });
    });
  });
  tabs[1].tabIndex = -1;

  // cards enter one after another whenever the grid is shown or filtered
  const visibleCards = () => cardEls.filter((c) => !c.hidden);
  function replay() {
    grid.classList.remove('is-in');
    visibleCards().forEach((c, n) => c.style.setProperty('--n', n));
    void grid.offsetWidth;
    grid.classList.add('is-in');
  }
  function filter(key) {
    filters.forEach((li) => li.classList.toggle('on', li.dataset.filter === key));
    cardEls.forEach((c) => (c.hidden = key !== 'all' && c.dataset.group !== key));
    fileEl.textContent = statusEl.textContent = `${visibleCards().length} reports`;
    ownerEl.textContent = key === 'all' ? 'Projects' : key;
    replay();
  }
  const activate = (el, fn) => {
    el.addEventListener('click', fn);
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
  };
  filters.forEach((li) => activate(li, () => filter(li.dataset.filter)));
  items.forEach((li) => activate(li, () => goTo(+li.dataset.page)));

  addEventListener('holdview:open', () => (holding = true));
  addEventListener('holdview:close', () => (holding = false));
  new ResizeObserver(() => { if (mode !== 'view') return; const k = cur; measure(); if (k >= 0) { pos = centres[k]; render(); } }).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible && !reduce ? run() : halt(); }, { threshold: 0.05 }).observe(root);
  measure();

  /* ---- press & hold → full screen -----------------------------------
     A report with a walkthrough plays it on a loop; the rest show their
     still (or the live Agents Office) as before. */
  function holdEntry(p, onTap) {
    let office = null, plays = 0, bar = null, raf = 0;
    // the walkthrough plays PLAYS times, then the view closes by itself
    const ended = () => {
      const v = videoFor(p);
      if (++plays < PLAYS) { v.currentTime = 0; v.play().catch(() => {}); } else closeHold();
    };
    const progress = () => {
      const v = videoFor(p);
      if (bar && v.duration) bar.style.setProperty('--p', Math.min(1, (plays + v.currentTime / v.duration) / PLAYS).toFixed(4));
      raf = requestAnimationFrame(progress);
    };
    return {
      kind: 'slide',
      sticky: !!p.video,
      onTap,
      extras: () => {
        if (!p.video) return [];
        const el = document.createElement('div');
        el.className = 'hold-ui hold-progress';
        el.setAttribute('aria-hidden', 'true');
        el.innerHTML = '<i></i>';
        bar = el.firstChild;
        return [el];
      },
      render: () => {
        if (p.video) {
          const v = videoFor(p);
          plays = 0;
          v.currentTime = 0;
          v.addEventListener('ended', ended);
          v.play().catch(() => {});
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(progress);
          return v;
        }
        if (p.office) {
          const cv = Object.assign(document.createElement('canvas'), { width: 1920, height: 1200 });
          office = createOffice(cv);
          office.frame(3.6);
          if (!reduce) office.start();
          return cv;
        }
        return Object.assign(document.createElement('img'), { src: still(p), alt: p.alt ?? p.name });
      },
      onClose: () => {
        office?.stop(); office = null;
        if (p.video) {
          const v = videoFor(p);
          v.removeEventListener('ended', ended);
          cancelAnimationFrame(raf);
          setTimeout(() => { if (!v.isConnected) v.pause(); }, 450);
        }
      },
    };
  }
  // start buffering a walkthrough as soon as the pointer or focus reaches its report
  const warm = (el, p) => { if (!p.video) return; const go = () => videoFor(p); el.addEventListener('pointerenter', go, { once: true }); el.addEventListener('focus', go, { once: true }); };

  slides.forEach((el, i) => {
    const p = live[i % N];
    pressHold(el, holdEntry(p));
    warm(el, p);
    if (el.getAttribute('aria-hidden')) el.tabIndex = -1; // loop copies stay out of the tab order
  });

  cardEls.forEach((el) => {
    const p = live[+el.dataset.card];
    pressHold(el, holdEntry(p, () => { setMode('view'); goTo(+el.dataset.card); }));
    el.setAttribute('role', 'button');
    warm(el, p);
    // tilt towards the pointer, with a highlight that follows it
    if (reduce) return;
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--rx', `${((0.5 - y) * 9).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${((x - 0.5) * 12).toFixed(2)}deg`);
      el.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
      el.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
    });
    el.addEventListener('pointerleave', () => ['--rx', '--ry', '--gx', '--gy'].forEach((k) => el.style.removeProperty(k)));
  });

  // animate the Agents Office canvases only while they're on screen
  root.querySelectorAll('.office-canvas').forEach((cv) => {
    const office = createOffice(cv);
    office.frame(3.6);
    if (reduce) return;
    new IntersectionObserver(([e]) => (e.isIntersecting && cv.offsetParent ? office.start() : office.stop()), { threshold: 0.05 }).observe(cv);
  });
}
