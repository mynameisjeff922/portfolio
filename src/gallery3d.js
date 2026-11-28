/* "Selected Visuals" — chart cards wrapped on a helix that spins and
   rises as you scroll, over a field of glowing light strands.
   Two canvases so the section title can sit between them. */
import * as THREE from 'three';
import { chartSVG } from './charts.js';
import { sampleSVG, sampleURL } from './samples.js';
import { createOffice, officeCanvas } from './office.js';

const svgFor = (item) => (item.sample ? sampleSVG(item.sample, item.crop) : chartSVG(item.kind, item.title, item.theme));

export const KIND_LABEL = {
  line: 'Line chart', donut: 'Donut chart', hbars: 'Bar chart', table: 'Table', heatmap: 'Heatmap',
  scatter: 'Scatter plot', funnel: 'Funnel', waterfall: 'Waterfall', gauge: 'Gauge', treemap: 'Treemap',
  map: 'Map', matrix: 'Matrix', stacked: 'Stacked columns', cohort: 'Cohort grid', columns: 'Column chart',
  forecast: 'Forecast', pareto: 'Pareto', kpis: 'KPI cards', area: '100% area',
};
export const kindLabel = (k = '') => (k.startsWith('dash:') ? 'Full report page' : KIND_LABEL[k] ?? 'Visual');

const BG_FRAG = /* glsl */ `
precision highp float;
uniform float uTime; uniform vec2 uRes; uniform float uScroll;
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float strand(vec2 p, float k, float amp, float freq, float spd){
  float y = sin(p.x * freq + uTime * spd + k * 2.1) * amp
          + sin(p.x * freq * 2.3 - uTime * spd * 0.6 + k * 1.3) * amp * 0.22;
  float d = abs(p.y - y);
  float w = 0.0034 + 0.0026 * sin(p.x * 1.4 + k * 3.0 + uTime * 0.2);
  return 0.0015 / (d + w);
}
void main(){
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float a = 0.0;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    a += strand(rot(0.55 + fi * 0.2 + uScroll * 0.4) * p + vec2(0.0, -0.34 + fi * 0.31), fi, 0.3 - fi * 0.04, 1.25 + fi * 0.22, 0.2);
    a += strand(rot(-0.5 - fi * 0.16 - uScroll * 0.35) * p + vec2(0.0, -0.3 + fi * 0.29), fi + 3.0, 0.32 - fi * 0.05, 1.1 + fi * 0.25, 0.16);
  }
  vec3 col = vec3(0.02, 0.3, 1.0) * a + vec3(0.6, 0.85, 1.0) * a * a * 0.22;
  col = 1.0 - exp(-col * 1.15);
  float vig = smoothstep(1.35, 0.2, length(p * vec2(0.8, 1.0)));
  gl_FragColor = vec4(col * vig, 1.0);
}`;

const CARD_VERT = /* glsl */ `
varying vec2 vUv; varying float vDepth;
void main(){
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;

const CARD_FRAG = /* glsl */ `
uniform sampler2D map; uniform float uHas; uniform float uHover; uniform float uAspect; uniform vec2 uDepth;
varying vec2 vUv; varying float vDepth;
float rbox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
void main(){
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
  float d = rbox(p, vec2(uAspect * 0.5, 0.5), 0.05);
  float a = 1.0 - smoothstep(-0.006, 0.0, d);
  if (a < 0.01) discard;
  vec3 col = uHas > 0.5 ? texture2D(map, vUv).rgb : vec3(0.07, 0.08, 0.1);
  float near = smoothstep(uDepth.y, uDepth.x, vDepth);
  float shade = mix(0.26, 1.0, near);
  if (!gl_FrontFacing) shade *= 0.42;
  col *= shade * (1.0 + uHover * 0.14);
  col += vec3(0.55, 0.75, 1.0) * smoothstep(-0.012, -0.002, d) * (0.12 + uHover * 0.5);
  gl_FragColor = vec4(col, a);
}`;

async function textureFor(item, renderer) {
  const src = item.image || URL.createObjectURL(new Blob([svgFor(item)], { type: 'image/svg+xml' }));
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
  await img.decode();
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 640;
  const ctx = cv.getContext('2d');
  // cover-fit (real screenshots may not be 16:10); a screenshot's `crop` is
  // [x, y, w, h] in its own pixels, cover-fitted the same way
  const [sx, sy, sw, sh] = item.image && item.crop ? item.crop : [0, 0, img.naturalWidth, img.naturalHeight];
  const s = Math.max(cv.width / sw, cv.height / sh);
  const w = sw * s, h = sh * s;
  ctx.drawImage(img, sx, sy, sw, sh, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
  if (!item.image) URL.revokeObjectURL(src);
  const tex = new THREE.CanvasTexture(cv);
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  return tex;
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

export function initGallery(section, items, { reduce = false } = {}) {
  const stage = section.querySelector('.vis-stage');
  const bgCanvas = section.querySelector('.vis-bg');
  const cardCanvas = section.querySelector('.vis-cards');
  const isSmall = matchMedia('(max-width: 760px)').matches;
  const list = isSmall ? items.slice(0, 14) : items;
  section.querySelector('[data-vis-count]').textContent = items.length;

  if (!hasWebGL()) return fallback(section, items);

  let bgR, cR;
  try {
    bgR = new THREE.WebGLRenderer({ canvas: bgCanvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
    cR = new THREE.WebGLRenderer({ canvas: cardCanvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return fallback(section, items);
  }
  bgR.setPixelRatio(0.6);
  cR.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmall ? 1.5 : 1.75));
  cR.setClearColor(0x000000, 0);

  /* background strands */
  const bgScene = new THREE.Scene();
  const bgCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const bgU = { uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uScroll: { value: 0 } };
  bgScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: bgU, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: BG_FRAG,
    depthTest: false, depthWrite: false,
  })));

  /* the helix of cards */
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
  const RADIUS = 3.6, CW = 2.15, CH = CW / 1.6, PITCH = isSmall ? 0.78 : 0.6, STEP = (Math.PI * 2) / 6.4;
  const geo = new THREE.PlaneGeometry(CW, CH, 48, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const a = pos.getX(i) / RADIUS;
    pos.setX(i, Math.sin(a) * RADIUS);
    pos.setZ(i, Math.cos(a) * RADIUS - RADIUS);
  }
  pos.needsUpdate = true;
  geo.computeBoundingSphere();

  const tilt = new THREE.Group();
  const group = new THREE.Group();
  tilt.add(group);
  scene.add(tilt);
  tilt.rotation.set(0.14, 0, -0.22);

  const N = list.length, span = (N - 1) * PITCH;
  const depthU = new THREE.Vector2(9, 17);
  const meshes = list.map((item, i) => {
    const mat = new THREE.ShaderMaterial({
      uniforms: { map: { value: null }, uHas: { value: 0 }, uHover: { value: 0 }, uAspect: { value: 1.6 }, uDepth: { value: depthU } },
      vertexShader: CARD_VERT, fragmentShader: CARD_FRAG, transparent: true, side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(geo, mat);
    const th = i * STEP;
    m.position.set(Math.sin(th) * RADIUS, span / 2 - i * PITCH, Math.cos(th) * RADIUS);
    m.rotation.y = th;
    m.userData.item = item;
    group.add(m);
    return m;
  });

  // textures load progressively so nothing blocks the main thread for long
  (async () => {
    for (const m of meshes) {
      try {
        if (m.userData.item.office) {
          // live card: redraw the Agents Office into its texture a few times a second
          const cv = document.createElement('canvas');
          cv.width = 1024; cv.height = 640;
          const office = createOffice(cv);
          office.frame(3.6);
          const tex = new THREE.CanvasTexture(cv);
          tex.minFilter = THREE.LinearFilter;
          tex.generateMipmaps = false;
          m.userData.live = { office, tex, last: 0 };
          m.material.uniforms.map.value = tex;
          m.material.uniforms.uHas.value = 1;
          continue;
        }
        const tex = await textureFor(m.userData.item, cR);
        m.material.uniforms.map.value = tex;
        m.material.uniforms.uHas.value = 1;
      } catch (e) { /* keep the blank card */ }
      await new Promise((r) => setTimeout(r, 16));
    }
  })();

  /* the section title lives inside the scene at the helix centre, so cards
     behind it pass behind the words and cards in front pass over them */
  const titleEl = section.querySelector('.vis-title');
  let titleMesh = null;
  function buildTitle() {
    const cs = getComputedStyle(titleEl);
    const fs = parseFloat(cs.fontSize);
    const em = titleEl.querySelector('em');
    const part1 = titleEl.firstChild.textContent;
    const part2 = em ? em.textContent : '';
    const f1 = `500 ${fs}px Geist, sans-serif`, f2 = f1;
    const ls1 = `${-0.055 * fs}px`, ls2 = ls1;
    const c = document.createElement('canvas');
    let ctx = c.getContext('2d');
    ctx.font = f1; ctx.letterSpacing = ls1;
    const w1 = ctx.measureText(part1).width;
    ctx.font = f2; ctx.letterSpacing = ls2;
    const w2 = ctx.measureText(part2).width;
    const pad = fs * 0.25, W = w1 + w2 + pad * 2, H = fs * 1.5, S = 2;
    c.width = Math.ceil(W * S);
    c.height = Math.ceil(H * S);
    ctx = c.getContext('2d');
    ctx.scale(S, S);
    ctx.fillStyle = '#fff';
    const base = H / 2 + fs * 0.35;
    ctx.font = f1; ctx.letterSpacing = ls1; ctx.fillText(part1, pad, base);
    ctx.font = f2; ctx.letterSpacing = ls2; ctx.fillText(part2, pad + w1, base);
    const tex = new THREE.CanvasTexture(c);
    tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    const perPx = (2 * cam.position.z * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))) / stage.clientHeight;
    if (titleMesh) { scene.remove(titleMesh); titleMesh.geometry.dispose(); titleMesh.material.map.dispose(); titleMesh.material.dispose(); }
    titleMesh = new THREE.Mesh(new THREE.PlaneGeometry(W * perPx, H * perPx), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    scene.add(titleMesh);
    section.classList.add('gl-title');
  }

  /* sizing */
  let titleTimer = 0;
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    bgR.setSize(w, h, false);
    cR.setSize(w, h, false);
    bgU.uRes.value.set(bgCanvas.width, bgCanvas.height);
    cam.aspect = w / h;
    const z = w / h < 0.8 ? 17.5 : w / h < 1.2 ? 15 : 13;
    cam.position.set(0, 0, z);
    depthU.set(z - RADIUS - 0.4, z + RADIUS);
    cam.updateProjectionMatrix();
    clearTimeout(titleTimer);
    titleTimer = setTimeout(() => document.fonts.ready.then(buildTitle), titleMesh ? 150 : 0);
  }
  resize();
  new ResizeObserver(resize).observe(stage);

  /* pointer / hover */
  const ray = new THREE.Raycaster();
  const tmpV = new THREE.Vector3();
  const ndc = new THREE.Vector2(9, 9);
  const mouse = { x: 0, y: 0, cx: 0, cy: 0, inside: false };
  let hovered = null;
  const canHover = matchMedia('(hover: hover)').matches;
  if (canHover) {
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      ndc.set((mouse.x / r.width) * 2 - 1, -(mouse.y / r.height) * 2 + 1);
      mouse.inside = true;
    });
    stage.addEventListener('pointerleave', () => { mouse.inside = false; ndc.set(9, 9); });
  }

  /* loop */
  let raf = 0, p = 0, last = performance.now(), time = 0;
  const progress = () => {
    const r = section.getBoundingClientRect();
    return Math.min(1, Math.max(0, -r.top / (r.height - window.innerHeight)));
  };
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!reduce) time += dt;
    const target = progress();
    p += (target - p) * (reduce ? 1 : 0.075);

    group.position.y = -span / 2 + 2.3 + p * (span - 4.6);
    group.rotation.y = -p * Math.PI * 1.7 - time * 0.035;

    // hover pick
    let hit = null;
    if (canHover && mouse.inside) {
      ray.setFromCamera(ndc, cam);
      // only cards on the near side of the helix respond to hover
      const h = ray.intersectObjects(meshes, false).find((x) => x.object.getWorldPosition(tmpV).z > 0.4);
      hit = h ? h.object : null;
    }
    if (hit !== hovered) {
      hovered = hit;
      // no hover label — cards just lift slightly
    }

    for (const m of meshes) {
      const u = m.material.uniforms.uHover;
      u.value += ((m === hovered ? 1 : 0) - u.value) * 0.14;
      const s = 1 + u.value * 0.06;
      m.scale.setScalar(s);
      const live = m.userData.live;
      if (live && !reduce && now - live.last > 90) {
        live.last = now;
        live.office.frame(now / 1000);
        live.tex.needsUpdate = true;
      }
    }

    bgU.uTime.value = time;
    bgU.uScroll.value = p;
    bgR.render(bgScene, bgCam);
    cR.render(scene, cam);
  }

  new IntersectionObserver(([e]) => {
    cancelAnimationFrame(raf);
    if (e.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }, { rootMargin: '200px 0px' }).observe(section);
}

function fallback(section, items) {
  section.classList.add('no-gl');
  const ul = section.querySelector('[data-vis-fallback]');
  ul.innerHTML = items.map((it) => {
    const src = (it.office && officeCanvas(960, 600).toDataURL('image/png')) || it.image || (it.sample ? sampleURL(it.sample, it.crop) : `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgFor(it))}`);
    return `<li><img src="${src}" alt="${it.title}" loading="lazy" /><span>${it.title}</span></li>`;
  }).join('');
}
