import './styles.css';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { profile, socials, tools, highlights, certificate, experience, projects, visuals, reviews, reviewStats, upworkUrl, otherExperience, footerColumns } from './data.js';
import { icon, mark } from './icons.js';
import { dashboardSVG } from './charts.js';
import { sampleURL, sampleSize } from './samples.js';
import { buildEditor } from './editor.js';
import { pressHold } from './hold.js';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
root.classList.add('app'); // tells the fail-safe in index.html that the script is running
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const escAttr = (s) => String(s).replace(/"/g, '&quot;');

/* ------------------------------------------------------------------
   1. Render content from data.js
------------------------------------------------------------------- */
$$('[data-mark]').forEach((el) => (el.outerHTML = mark()));
$$('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)));

// portrait — real photo if provided, otherwise an art-directed placeholder
$('[data-portrait]').innerHTML = profile.photo
  ? `<img src="${profile.photo}" alt="Portrait of ${escAttr(profile.name)}" />`
  : `<div class="ph" role="img" aria-label="Portrait placeholder">
       <span class="ph-letter">C</span>
       <span class="ph-tag mono">Photo · 4:5</span>
       <svg class="ph-chart" viewBox="0 0 120 40" preserveAspectRatio="none" aria-hidden="true">
         <path d="M0 34 C12 30 18 22 30 24 S48 34 60 22 S82 6 96 12 S112 8 120 4" fill="none" stroke="currentColor" stroke-width="1.2" vector-effect="non-scaling-stroke"/>
       </svg>
     </div>`;

// press & hold the portrait to view it full screen (release to close)
if (profile.photo) {
  const fig = $('.portrait');
  fig.setAttribute('aria-label', `Portrait of ${profile.name} — press and hold to view full screen`);
  pressHold(fig, {
    kind: 'photo',
    render: () => Object.assign(document.createElement('img'), { src: profile.photoFull || profile.photo, alt: `Portrait of ${profile.name}` }),
  });
}
addEventListener('holdview:open', () => lenis?.stop());
addEventListener('holdview:close', () => lenis?.start());

// hero light bars — a bar chart of light behind everything
{
  const wrap = $('.bars');
  const n = innerWidth < 760 ? 12 : 24;
  const heights = Array.from({ length: n }, (_, i) => {
    const c = (n - 1) / 2;
    const v = Math.abs(i - c) / c; // 0 centre → 1 edges
    return 0.3 + Math.pow(v, 1.35) * 0.62 + Math.sin(i * 1.7) * 0.035;
  });
  wrap.innerHTML = heights
    .map((h, i) => `<span class="bar" style="--h:${(h * 100).toFixed(1)}%;--i:${Math.abs(i - (n - 1) / 2).toFixed(1)}"></span>`)
    .join('');
}

// tools
$('[data-tools]').innerHTML = tools
  .map((t, i) => `<li class="tool" data-reveal style="--d:${i * 50}ms">${icon(t.icon)}<span>${t.name}</span></li>`)
  .join('');

// background: certificate + experience
$('[data-cert-link]').href = certificate.verify;
$('[data-cert-img]').src = certificate.image;
$('[data-cert-meta]').innerHTML = `<span>${certificate.issuer}</span><span>${certificate.date}</span><a href="${certificate.verify}" target="_blank" rel="noopener">Verify on Coursera ↗</a>`;
$('[data-highlights]').innerHTML = highlights.map((h) => `<div><dt>${h.value}</dt><dd>${h.label}</dd></div>`).join('');
$('[data-experience]').innerHTML = experience
  .map((e) => `<li data-reveal><span class="tl-when mono">${e.when}</span><div><h3>${e.role}</h3><p class="tl-org">${e.org}</p><p class="tl-text">${e.text}</p></div></li>`)
  .join('');

// report strip — two rows (real screenshots keep their own proportions)
{
  const rows = [projects.slice(0, Math.ceil(projects.length / 2)), projects.slice(Math.ceil(projects.length / 2))];
  rows.forEach((list, r) => {
    $(`[data-row="${r}"]`).innerHTML = list
      .map((p) => {
        let media, ar = 1.6;
        if (p.image) {
          media = `<img src="${p.image}" alt="${escAttr(p.title)}" loading="lazy" />`;
          ar = p.ratio || 1.6;
        } else if (p.sample) {
          media = `<img src="${sampleURL(p.sample)}" alt="${escAttr(p.title)} — dashboard by Charlie Jeff Placido" />`;
          const { W, H } = sampleSize(p.sample);
          ar = W / H;
        } else media = dashboardSVG(p.layout, p.theme, { W: 1200, H: 750 });
        ar = ar.toFixed(3);
        return `<figure class="tile" style="--ar:${ar}">${media}</figure>`;
      })
      .join('');
  });
}

// reviews
$('[data-rev-stats]').innerHTML = reviewStats
  .map((s, i) => `<div>${i === 0 ? `<span class="stars sm">${icon('star').repeat(5)}</span>` : ''}<dt>${s.value}</dt><dd class="mono">${s.label}</dd></div>`)
  .join('');
{
  const stars = `<span class="stars" aria-label="Rated 5.0 out of 5">${icon('star').repeat(5)}<b>5.0</b></span>`;
  const tags = (r) => `<ul class="rev-tags">${r.tags.map((t) => `<li>${t}</li>`).join('')}</ul>`;
  $('[data-reviews]').innerHTML = reviews
    .map((r) => (r.quote
      ? `<article class="review" data-reveal>
          ${stars}
          <blockquote>“${r.quote}”</blockquote>
          ${tags(r)}
          <footer class="rev-who">
            <span class="rev-meta"><b>${r.job}</b><span>${r.dates}</span></span>
            <span class="rev-badge mono">${icon('upwork')}Upwork</span>
          </footer>
        </article>`
      : `<article class="review review-job" data-reveal>
          <div class="rj-top">${stars}<span class="rev-badge mono">${icon('upwork')}Completed</span></div>
          <h3>${r.job}</h3>
          <p class="rj-meta mono">${r.dates}${r.badge ? ` · ${r.badge}` : ''}</p>
          ${tags(r)}
        </article>`))
    .join('');
  $('[data-upwork]').href = upworkUrl;
}

// other experience — each card gets a small live UI that shows the skill
{
  const code = [
    '<span class="k">const</span> revenue = <span class="k">await</span> sql`',
    '  <span class="k">SELECT</span> region, <span class="f">SUM</span>(amount) <span class="k">AS</span> revenue',
    '  <span class="k">FROM</span> sales <span class="k">GROUP BY</span> region`;',
    '',
    '<span class="k">return</span> <span class="t">&lt;BarChart</span> <span class="a">data</span>={revenue} <span class="t">/&gt;</span>;<span class="cursor"></span>',
  ];
  const bars = [['North', 0.62], ['South', 0.88], ['East', 0.74], ['West', 1], ['Online', 0.81]];
  const flow = [['clock', 'Every Monday 7am'], ['sheets', 'Pull the sheet'], ['filter', 'Summarise'], ['mail', 'Email the team']];
  const clips = [18, 26, 14, 22, 20];
  const caps = [10, 16, 12, 18, 14, 12];
  const wave = Array.from({ length: 64 }, (_, i) => 20 + Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.21)) * 80);
  const VIS = {
    apps: () => `
      <div class="vz-app">
        <div class="vz-code">
          <div class="vz-bar"><span class="dots"><i></i><i></i><i></i></span><span class="mono">app/revenue/page.jsx</span></div>
          <pre class="mono"><code>${code.map((l, i) => `<span class="ln" style="--l:${i}">${l || ' '}</span>`).join('')}</code></pre>
        </div>
        <div class="vz-out">
          <div class="vz-bar"><span class="mono">localhost:3000/revenue</span><span class="vz-ok mono"><i></i>Live</span></div>
          <div class="vz-out-body">
            <p>Revenue by region</p>
            <div class="vz-bars">${bars.map(([n, v], i) => `<span style="--v:${v};--i:${i}"><i></i><b class="mono">${n}</b></span>`).join('')}</div>
          </div>
        </div>
      </div>`,
    automation: () => `
      <div class="vz-flow">
        ${flow.map(([ic, label], i) => `${i ? `<i class="wire" style="--n:${i - 1}"></i>` : ''}<div class="node" style="--n:${i}"><span class="node-ico">${icon(ic)}</span><span class="node-label mono">${label}</span></div>`).join('')}
      </div>
      <div class="vz-runlog mono"><span><i class="pulse"></i>Scenario active</span><span>Last run 07:00 · 1.2s</span></div>`,
    media: () => `
      <div class="vz-edit">
        <div class="vz-preview"><span class="vz-cap">Clean data, <em>clear</em> decisions.</span><span class="vz-tc mono">00:12 / 00:30</span></div>
        <div class="vz-tracks">
          <div class="vz-ruler mono"><span>00:00</span><span>00:10</span><span>00:20</span><span>00:30</span></div>
          <div class="trk trk-v">${clips.map((w) => `<span style="--w:${w}"></span>`).join('')}</div>
          <div class="trk trk-t">${caps.map((w) => `<span style="--w:${w}"></span>`).join('')}</div>
          <div class="trk trk-a">${wave.map((h) => `<i style="--h:${h.toFixed(0)}%"></i>`).join('')}</div>
          <i class="playhead"></i>
        </div>
      </div>`,
  };
  $('[data-more]').innerHTML = otherExperience
    .map((x) => `
      <article class="more-card more-${x.key}" data-reveal>
        <div class="more-visual">${VIS[x.key] ? VIS[x.key]() : ''}</div>
        <div class="more-body">
          <p class="eyebrow mono">${x.label}</p>
          <h3>${x.title}</h3>
          <p class="more-text">${x.text}</p>
          <ul class="chips">${x.tools.map((t) => `<li>${icon(t.icon)}${t.name}</li>`).join('')}</ul>
        </div>
      </article>`)
    .join('');
}

// footer
$('[data-socials]').style.setProperty('--n', socials.length);
$('[data-socials]').innerHTML = socials
  .map((s) => `<li><a href="${s.href}" ${s.href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}>${icon(s.icon)}<span>${s.label}</span>${icon('arrow', 'arrow')}</a></li>`)
  .join('');
$('[data-foot-cols]').innerHTML =
  footerColumns
    .map((c) => `<div><h4>${c.title}</h4>${c.links.map((l) => `<a href="${l.href}" ${l.href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}>${l.label}</a>`).join('')}</div>`)
    .join('') +
  `<div><h4>Contact</h4><a href="mailto:${profile.email}">${profile.email}</a><p>${profile.availability}</p><p>${profile.location}</p></div>`;
$$('[data-email]').forEach((a) => (a.href = `mailto:${profile.email}`));
$$('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));

// hero editor + 3D gallery
buildEditor($('#dashboard'), { reduce });
// Three.js is the heaviest dependency: load the 3D gallery only as it approaches the viewport
{
  const vis = $('#visuals');
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    import('./gallery3d.js').then((m) => m.initGallery(vis, visuals, { reduce }));
  }, { rootMargin: '150% 0px' });
  io.observe(vis);
}

/* ------------------------------------------------------------------
   2. Motion
------------------------------------------------------------------- */
// smooth scrolling
let lenis = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
$$('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    const el = id === '#top' ? document.body : $(id);
    if (!el) return;
    e.preventDefault();
    closeMenu();
    if (lenis) lenis.scrollTo(id === '#top' ? 0 : el, { offset: id === '#visuals' ? 0 : -24, duration: 1.4 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  })
);

// nav: floating pill after scrolling + active link
const nav = $('#nav');
const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 40);
addEventListener('scroll', onScroll, { passive: true });
onScroll();
{
  const links = $$('.nav-links a');
  const map = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.remove('active'));
      map.get(e.target.id)?.classList.add('active');
    }),
    { rootMargin: '-45% 0px -50% 0px' }
  );
  ['about', 'work', 'visuals', 'reviews', 'more', 'contact', 'top'].forEach((id) => $(`#${id}`) && io.observe($(`#${id}`)));
}

// mobile menu
const burger = $('.nav-burger'), menu = $('#menu');
function closeMenu() {
  if (menu.hidden) return;
  menu.hidden = true;
  burger.setAttribute('aria-expanded', 'false');
  root.classList.remove('menu-open');
  lenis?.start();
}
burger.addEventListener('click', () => {
  const open = menu.hidden;
  menu.hidden = !open;
  burger.setAttribute('aria-expanded', String(open));
  root.classList.toggle('menu-open', open);
  open ? lenis?.stop() : lenis?.start();
});
addEventListener('keydown', (e) => e.key === 'Escape' && closeMenu());
addEventListener('resize', () => innerWidth > 900 && closeMenu());

// reveal on scroll (staggered within each parent)
{
  const els = $$('[data-reveal]');
  const groups = new Map();
  els.forEach((el) => {
    const g = el.parentElement;
    const i = groups.get(g) ?? 0;
    groups.set(g, i + 1);
    if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', `${i * 90}ms`);
  });
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }),
    { threshold: 0.15, rootMargin: '0px 0px -6% 0px' }
  );
  els.forEach((el) => io.observe(el));
}

// typed greeting
{
  const el = $('[data-type]');
  const text = el.dataset.type;
  if (!reduce) {
    el.textContent = '';
    let i = 0;
    setTimeout(function tick() {
      el.textContent = text.slice(0, ++i);
      if (i < text.length) setTimeout(tick, 75);
    }, 450);
  }
}

// report strip drifts sideways with scroll
if (!reduce) {
  gsap.fromTo('[data-row="0"]', { x: 0 }, { x: () => -innerWidth * 0.16, ease: 'none', scrollTrigger: { trigger: '.work', start: 'top bottom', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true } });
  gsap.fromTo('[data-row="1"]', { x: () => -innerWidth * 0.2 }, { x: 0, ease: 'none', scrollTrigger: { trigger: '.work', start: 'top bottom', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true } });

  // hero bars sink as you scroll away
  gsap.to('.bars', { yPercent: 12, opacity: 0.55, ease: 'none', scrollTrigger: { trigger: '.stage', start: 'top top', end: 'bottom top', scrub: true } });

  // footer mark draws itself in
  gsap.fromTo('.giant-arc', { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.foot-mark', start: 'top 95%', end: 'bottom 75%', scrub: 0.8 } });
  gsap.fromTo('.giant-dot', { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, ease: 'back.out(2)', scrollTrigger: { trigger: '.foot-mark', start: 'top 60%', toggleActions: 'play none none reverse' } });
} else {
  gsap.set('.giant-arc', { strokeDashoffset: 0 });
}

// hero entrance — start once fonts are ready so lines don't reflow mid-animation
const start = () => root.classList.add('booted');
Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(start);
addEventListener('load', () => ScrollTrigger.refresh());
