/* The hero's report-editor mockup: a Power BI–style window with
   pages on the left, a live report canvas, and the visualizations /
   data panes on the right. Pages auto-advance like a slideshow. */
import { sampleURL, sampleSize } from './samples.js';
import { createOffice } from './office.js';
import { pressHold } from './hold.js';
import { VIZ_ICONS, mark } from './icons.js';

/* Reports shown in the editor. A page with `image` shows a screenshot (16:10);
   a page with `sample` shows a vector recreation from src/samples.js. */
const REPORTS = [
  {
    name: 'Web Apps', owner: 'Web Apps',
    pages: [
      { name: 'Dashboard', image: '/work/finance-dashboard.webp', file: 'Finance Tracker — Dashboard', alt: 'Finance tracker web app dashboard: net worth, income, expenses and trends', viz: 2 },
      { name: 'Financial Insights', image: '/work/finance-insights.webp', file: 'Finance Tracker — Insights', alt: 'Finance tracker financial insights with a cash-flow Sankey chart, amounts hidden', viz: 17 },
      // `office: true` = the live Agents Office animation (src/office.js).
      // To use your own recording instead, replace it with: video: '/work/agents-office.mp4'
      { name: 'Agents Office', office: true, file: 'Agents Office — clip studio agents', viz: 15 },
    ],
  },
  {
    name: 'Power BI', owner: 'Power BI',
    pages: [
      { name: 'Real Estate Leads', sample: 'realEstate', file: 'Real Estate Lead Gen.pbip', viz: 0 },
      { name: 'Western Star', sample: 'westernStarBlue', file: 'Western Star.pbip', viz: 0 },
      { name: 'Personal Finance', sample: 'finance', file: 'Personal Finance.pbip', viz: 10 },
    ],
  },
  {
    name: 'Excel', owner: 'Excel',
    pages: [
      { name: 'Dubai Properties', sample: 'dubai', file: 'Dubai Properties.xlsx', viz: 0 },
      { name: 'Comparative', sample: 'brewery', file: 'Comparative Dashboard.xlsx', viz: 0 },
    ],
  },
];
const PAGES = REPORTS.flatMap((report) => report.pages.map((p) => ({ ...p, report })));

const pageIcon = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="2.5" y="2.5" width="11" height="11" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M5 10.5V8m3 2.5V5.5m3 5V7" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>`;
const ico = (d, extra = '') => `<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true" ${extra}>${d}</svg>`;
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

export function buildEditor(root, { reduce }) {
  const live = PAGES.filter((p) => p.sample || p.image || p.office || p.video);
  const slide = (p) => {
    if (p.office) return `<canvas class="office-canvas" width="1200" height="750" role="img" aria-label="Agents Office: AI agents that pick, edit, design, tag and publish stream clips"></canvas>`;
    if (p.video) return `<video src="${p.video}" autoplay muted loop playsinline aria-label="${p.name}"></video>`;
    if (p.image) return `<img src="${p.image}" alt="${p.alt ?? p.name}" />`;
    return `<img src="${sampleURL(p.sample)}" alt="${p.name} dashboard by Charlie Jeff Placido" />`;
  };
  const ratio = (p) => {
    if (!p.sample) return '16 / 10';
    const { W, H } = sampleSize(p.sample);
    return `${W} / ${H}`;
  };
  let k = 0;
  const pageList = REPORTS.map((r) =>
    `<li class="grp" style="--k:${k++}">${pageIcon}<span>${r.name}</span><i class="chev">⌄</i></li>` +
    r.pages.map((p) => {
      const full = PAGES.find((q) => q.report === r && q.name === p.name);
      const idx = live.indexOf(full);
      return `<li data-page="${idx}" style="--k:${k++}" class="${idx === 0 ? 'on' : ''}${idx < 0 ? ' muted' : ''}">${pageIcon}<span>${p.name}</span></li>`;
    }).join('')
  ).join('');
  root.innerHTML = `
    <div class="ed-top">
      <div class="ed-top-l">
        <span class="ed-logo">${mark()}</span>
        <span class="ed-crumb"><span data-owner>${live[0].report.owner}</span> <i>/</i> <b data-file>${live[0].file}</b></span>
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
        <div class="ed-tabs"><span class="on">Pages</span><span>Bookmarks</span><span>Filters</span></div>
        <ul class="ed-pages">${pageList}</ul>
      </aside>
      <div class="ed-canvas">
        <div class="ed-track">
          ${[0, 1, 2].map((copy) => live.map((p, i) => `<div class="ed-slide is-img${copy === 1 && i === 0 ? ' on' : ''}" data-slide="${i}"${copy === 1 ? '' : ' aria-hidden="true"'} style="aspect-ratio:${ratio(p)}">${slide(p)}</div>`).join('')).join('')}
        </div>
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
    </div>`;

  const track = root.querySelector('.ed-track');
  const slides = [...root.querySelectorAll('.ed-slide')]; // three copies of every page, for a seamless loop
  const N = live.length;
  const items = [...root.querySelectorAll('.ed-pages li[data-page]')];
  const ownerEl = root.querySelector('[data-owner]'), fileEl = root.querySelector('[data-file]');
  const vizzes = [...root.querySelectorAll('.ed-viz span')];
  const canvas = root.querySelector('.ed-canvas');

  /* ---- continuous loop ----------------------------------------------
     The track drifts left at SPEED px/s. `pos` is the track position at
     the centre of the canvas; it stays inside the middle copy, so the
     copies either side make the wrap invisible. It keeps moving under
     the mouse; clicking a page glides to it and rests there briefly, and
     it waits while a slide is held open full screen. */
  const SPEED = 56;
  let pos = 0, setW = 1, centres = [], speed = 0, raf = 0, last = 0;
  let visible = false, holding = false, glide = null, cur = -1, restUntil = 0;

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
  function setCurrent(k) {
    if (k === cur) return;
    slides[cur]?.classList.remove('on', 'is-live');
    cur = k;
    const s = slides[k], p = live[k % N];
    s.classList.add('on', 'is-live');
    items.forEach((li) => li.classList.toggle('on', +li.dataset.page === k % N));
    vizzes.forEach((el, i) => el.classList.toggle('on', i === p.viz));
    ownerEl.textContent = p.report.owner;
    fileEl.textContent = p.file;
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
  const run = () => { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(tick); } };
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

  items.forEach((li) => li.addEventListener('click', () => { const p = +li.dataset.page; if (p >= 0) goTo(p); }));
  addEventListener('holdview:open', () => (holding = true));
  addEventListener('holdview:close', () => (holding = false));
  new ResizeObserver(() => { const k = cur; measure(); if (k >= 0) { pos = centres[k]; render(); } }).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible && !reduce ? run() : halt(); }, { threshold: 0.05 }).observe(root);
  measure();

  // press & hold a slide to see it full screen
  slides.forEach((el, i) => {
    const p = live[i % N];
    let office = null;
    pressHold(el, {
      kind: 'slide',
      render: () => {
        if (p.office) {
          const cv = Object.assign(document.createElement('canvas'), { width: 1920, height: 1200 });
          office = createOffice(cv);
          office.frame(3.6);
          if (!reduce) office.start();
          return cv;
        }
        if (p.video) return Object.assign(document.createElement('video'), { src: p.video, autoplay: true, muted: true, loop: true, playsInline: true });
        return Object.assign(document.createElement('img'), { src: p.image || sampleURL(p.sample), alt: p.alt ?? p.name });
      },
      onClose: () => { office?.stop(); office = null; },
    });
    if (el.getAttribute('aria-hidden')) el.tabIndex = -1; // loop copies stay out of the tab order
  });

  // animate the Agents Office canvas only while it's on screen
  root.querySelectorAll('.office-canvas').forEach((cv) => {
    const office = createOffice(cv);
    office.frame(3.6);
    if (reduce) return;
    new IntersectionObserver(([e]) => (e.isIntersecting ? office.start() : office.stop()), { threshold: 0.05 }).observe(cv);
  });
}
