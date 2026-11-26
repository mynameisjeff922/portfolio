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
      { name: 'Real Estate Leads', sample: 'realEstate', file: 'Real Estate Lead Gen.pbix', viz: 0 },
      { name: 'Western Star', sample: 'westernStarBlue', file: 'Western Star.pbix', viz: 0 },
      { name: 'Personal Finance', sample: 'finance', file: 'Personal Finance.pbix', viz: 10 },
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
          ${live.map((p, i) => `<div class="ed-slide is-img${i === 0 ? ' on' : ''}" data-slide="${i}" style="aspect-ratio:${ratio(p)}">${slide(p)}</div>`).join('')}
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
  const slides = [...root.querySelectorAll('.ed-slide')];
  const items = [...root.querySelectorAll('.ed-pages li[data-page]')];
  const ownerEl = root.querySelector('[data-owner]'), fileEl = root.querySelector('[data-file]');
  const vizzes = [...root.querySelectorAll('.ed-viz span')];
  const canvas = root.querySelector('.ed-canvas');
  let cur = 0, timer = 0, visible = false, hovering = false;

  function layout() {
    const cw = canvas.clientWidth;
    const sw = slides[0].getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 18;
    track.style.transform = `translate3d(${(cw - sw) / 2 - cur * (sw + gap)}px,0,0)`;
  }
  function go(i) {
    cur = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle('on', k === cur));
    slides.forEach((s, k) => k !== cur && s.classList.remove('is-live'));
    items.forEach((li) => li.classList.toggle('on', +li.dataset.page === cur));
    const v = live[cur].viz;
    vizzes.forEach((el, k) => el.classList.toggle('on', k === v));
    ownerEl.textContent = live[cur].report.owner;
    fileEl.textContent = live[cur].file;
    layout();
    // replay the chart build once the slide has arrived
    setTimeout(() => slides[cur].classList.add('is-live'), reduce ? 0 : 450);
  }
  function schedule() {
    clearTimeout(timer);
    if (reduce || !visible || hovering) return;
    timer = setTimeout(() => { go(cur + 1); schedule(); }, 5200);
  }

  items.forEach((li) => li.addEventListener('click', () => { const p = +li.dataset.page; if (p >= 0) { go(p); schedule(); } }));
  root.addEventListener('pointerenter', () => { hovering = true; schedule(); });
  root.addEventListener('pointerleave', () => { hovering = false; schedule(); });
  new ResizeObserver(layout).observe(canvas);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !slides[cur].classList.contains('is-live')) setTimeout(() => slides[cur].classList.add('is-live'), 900);
    schedule();
  }, { threshold: 0.05 }).observe(root);

  vizzes[live[0].viz]?.classList.add('on');
  layout();

  // press & hold a slide to see it full screen
  slides.forEach((el, i) => {
    const p = live[i];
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
  });

  // animate the Agents Office canvas only while it's on screen
  root.querySelectorAll('.office-canvas').forEach((cv) => {
    const office = createOffice(cv);
    office.frame(3.6);
    if (reduce) return;
    new IntersectionObserver(([e]) => (e.isIntersecting ? office.start() : office.stop()), { threshold: 0.05 }).observe(cv);
  });
}
