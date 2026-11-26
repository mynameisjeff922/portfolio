/* ------------------------------------------------------------------
   Agents Office — a looping isometric "clip studio" at night.
   Five AI agents turn a live stream into short clips:
     Content Picker → Video Editor → Thumbnail → SEO → Publisher
   while a Producer walks each clip down the corridor, the clip board
   updates, cars drive past and the servers blink.

   Everything is drawn with canvas 2D in a 1200×750 space (scaled to
   the canvas size).

   createOffice(canvas).start() / .stop() / .frame(t)
   officeCanvas(w, h, t)  → a canvas holding one frame (for textures)
------------------------------------------------------------------- */

const S = 36;                 // px per world unit
const CX = 0.8660254;         // cos 30°
const OX = 478, OY = 112;     // screen position of world (0,0,0)
const FONT = 'Geist, Inter, "Segoe UI", system-ui, sans-serif';
const MONO = '"Geist Mono", ui-monospace, Consolas, monospace';

const proj = (x, y, z = 0) => ({ x: OX + (x - y) * CX * S, y: OY + (x + y) * 0.5 * S - z * S });

/* ---------- colour helpers ---------- */
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const shadeCache = new Map();
function shade(h, f) {
  const key = h + f;
  let v = shadeCache.get(key);
  if (!v) {
    const [r, g, b] = hex(h);
    v = `rgb(${Math.round(r * f)},${Math.round(g * f)},${Math.round(b * f)})`;
    shadeCache.set(key, v);
  }
  return v;
}

/* ---------- the team ---------- */
const ROOMS = [
  {
    role: 'Content Picker', color: '#22c3a6', shirt: '#1fae95', hair: '#2b1d16',
    msgs: ['Watching the live stream', 'Chat spike at 1:42:10 — clip it', 'Picked 3 moments ✓'],
  },
  {
    role: 'Video Editor', color: '#8b7bff', shirt: '#7a68f0', hair: '#141414',
    msgs: ['Waiting for the next clip', 'Cutting clip #N to 9:16', 'Captions synced ✓'],
  },
  {
    role: 'Thumbnail', color: '#ff7aa8', shirt: '#f0648f', hair: '#6b3f22',
    msgs: ['Sketching thumbnail ideas', 'Thumbnail for #N: face + bold text', 'Variant B wins ✓'],
  },
  {
    role: 'SEO', color: '#f5b544', shirt: '#e8a33a', hair: '#3a2a1e',
    msgs: ['Researching trending searches', 'Writing title + tags for #N', 'Hook score 92 ✓'],
  },
  {
    role: 'Publisher', color: '#4f9bff', shirt: '#3f86ea', hair: '#22160f',
    msgs: ['Queue: 4 clips scheduled', 'Posting #N to Shorts · TikTok · Reels', 'Posted ✓ +2.1k views'],
  },
];
const STEPS = ['Stream', 'Pick', 'Edit', 'Thumbnail', 'SEO', 'Publish'];

/* Producer timeline: pause at each room's door, walk to the next,
   then walk back to the start. */
const PAUSE = 1.7, HOP = 1.4, BACK = 4;
const LOOP = ROOMS.length * PAUSE + (ROOMS.length - 1) * HOP + BACK;
const door = (i) => ({ x: 4 * i + 2, y: 5.85 });
function producerAt(t) {
  const lt = ((t % LOOP) + LOOP) % LOOP;
  let acc = 0;
  for (let i = 0; i < ROOMS.length; i++) {
    if (lt < acc + PAUSE) return { ...door(i), stage: i, moving: 0 };
    acc += PAUSE;
    if (i < ROOMS.length - 1) {
      if (lt < acc + HOP) {
        const k = ease((lt - acc) / HOP);
        return { x: door(i).x + 4 * k, y: 5.85, stage: i, moving: 1, phase: lt - acc };
      }
      acc += HOP;
    }
  }
  const k = ease((lt - acc) / BACK);
  return { x: door(4).x - 16 * k, y: 5.85 + Math.sin(k * Math.PI) * 0.7, stage: 5, moving: -1, phase: lt - acc };
}
const ease = (k) => k * k * (3 - 2 * k);
const clipNo = (t) => 12 + Math.floor(t / LOOP);

/* ================================================================== */
export function createOffice(canvas) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height, K = W / 1200;

  /* ---------- primitives ---------- */
  const poly = (pts, fill, stroke) => {
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
  };
  const quad = (x, y, w, d, z, fill) =>
    poly([proj(x, y, z), proj(x + w, y, z), proj(x + w, y + d, z), proj(x, y + d, z)], fill);

  /** an axis-aligned box; `c` is the top colour, sides are shaded from it */
  function box(x, y, z, w, d, h, c, o = {}) {
    const top = o.top || c, right = o.right || shade(c, 0.72), front = o.front || shade(c, 0.86);
    // +x face
    poly([proj(x + w, y, z), proj(x + w, y + d, z), proj(x + w, y + d, z + h), proj(x + w, y, z + h)], right);
    // +y face
    poly([proj(x, y + d, z), proj(x + w, y + d, z), proj(x + w, y + d, z + h), proj(x, y + d, z + h)], front);
    // top
    poly([proj(x, y, z + h), proj(x + w, y, z + h), proj(x + w, y + d, z + h), proj(x, y + d, z + h)], top);
  }

  /** draw on a +y facing plane: local units are 1/100 world unit, v grows downward */
  function faceY(x, y, zTop, fn) {
    const p = proj(x, y, zTop);
    ctx.save();
    ctx.transform((CX * S) / 100, (0.5 * S) / 100, 0, S / 100, p.x, p.y);
    fn();
    ctx.restore();
  }
  /** draw on a +x facing plane, reading left → right on screen */
  function faceX(x, yFar, zTop, fn) {
    const p = proj(x, yFar, zTop);
    ctx.save();
    ctx.transform((-CX * S) / 100, (0.5 * S) / 100, 0, S / 100, p.x, p.y);
    ctx.scale(-1, 1);
    fn();
    ctx.restore();
  }
  const rr = (x, y, w, h, r) => {
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h);
  };

  /* ---------- people ---------- */
  function seated(x, y, a, t, typing = true) {
    const p = proj(x, y, 0.46);
    const bob = typing ? Math.sin(t * 9 + x) * 0.8 : Math.sin(t * 1.6 + x) * 0.6;
    // body (seen from behind)
    ctx.fillStyle = a.shirt;
    rr(p.x - 10, p.y - 24 + bob * 0.3, 20, 25, 7); ctx.fill();
    ctx.fillStyle = shade(a.shirt, 0.8);
    rr(p.x - 10, p.y - 6, 20, 7, 3); ctx.fill();
    // arms reaching to the keyboard
    ctx.fillStyle = shade(a.shirt, 0.88);
    rr(p.x - 14, p.y - 20 + bob, 6, 14, 3); ctx.fill();
    rr(p.x + 8, p.y - 20 - bob, 6, 14, 3); ctx.fill();
    head(p.x, p.y - 33 + bob * 0.4, a, false);
  }
  function head(x, y, a, face) {
    ctx.fillStyle = '#f1c7a1';
    ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = a.hair;
    ctx.beginPath();
    if (face) {
      ctx.arc(x, y - 1, 11.4, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
      ctx.fillStyle = '#2a1a12';
      ctx.fillRect(x - 5, y + 1, 2.4, 3); ctx.fillRect(x + 2.6, y + 1, 2.4, 3);
      ctx.fillStyle = 'rgba(240,120,120,.45)';
      ctx.fillRect(x - 8, y + 5, 3, 2); ctx.fillRect(x + 5, y + 5, 3, 2);
    } else {
      ctx.arc(x, y - 1, 11.6, Math.PI * 0.82, Math.PI * 2.18); ctx.fill();
    }
  }
  function standing(x, y, a, t, face, walking) {
    const p = proj(x, y, 0);
    const sw = walking ? Math.sin(t * 11) * 4 : 0;
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
    // legs
    ctx.fillStyle = '#2b3140';
    rr(p.x - 7 + sw * 0.5, p.y - 16, 6, 16, 2.5); ctx.fill();
    rr(p.x + 1 - sw * 0.5, p.y - 16, 6, 16, 2.5); ctx.fill();
    // body
    ctx.fillStyle = a.shirt;
    rr(p.x - 10, p.y - 38, 20, 25, 7); ctx.fill();
    // arms + the clip being carried
    ctx.fillStyle = shade(a.shirt, 0.85);
    rr(p.x - 14, p.y - 34, 6, 15, 3); ctx.fill();
    rr(p.x + 8, p.y - 34, 6, 15, 3); ctx.fill();
    head(p.x, p.y - 48, a, face);
    return p;
  }

  /* ---------- furniture ---------- */
  function monitor(x, y, z, w, h, drawScreen) {
    box(x + w / 2 - 0.06, y + 0.02, z, 0.12, 0.08, 0.2, '#2a2f3b');
    box(x, y, z + 0.18, w, 0.07, h, '#1a1e29');
    faceY(x + 0.04, y + 0.07, z + 0.18 + h - 0.04, () => {
      const sw = (w - 0.08) * 100, sh = (h - 0.08) * 100;
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, sw, sh); ctx.clip();
      drawScreen(sw, sh);
      ctx.restore();
    });
  }
  function chair(x, y, color = '#2b303c') {
    box(x - 0.28, y - 0.25, 0.32, 0.56, 0.5, 0.12, color);
    box(x - 0.04, y - 0.05, 0, 0.08, 0.08, 0.32, '#1c2029');
  }
  function chairBack(x, y, color = '#2b303c') {
    box(x - 0.28, y + 0.22, 0.4, 0.56, 0.1, 0.55, color);
  }
  function plant(x, y, h = 0.9) {
    box(x - 0.2, y - 0.2, 0, 0.4, 0.4, 0.38, '#c9b8a3');
    const p = proj(x, y, 0.38 + h * 0.5);
    ctx.fillStyle = '#2f7a4a';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(p.x + Math.cos(i * 1.3) * 6, p.y - i * 4, 6, 11, (i - 2) * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#3f9a5e';
    ctx.beginPath(); ctx.ellipse(p.x + 2, p.y - 14, 5, 9, 0.3, 0, Math.PI * 2); ctx.fill();
  }
  function tree(x, y) {
    box(x - 0.1, y - 0.1, 0, 0.2, 0.2, 1.1, '#3b2c22');
    const p = proj(x, y, 1.9);
    ctx.fillStyle = '#1d3b2a';
    ctx.beginPath(); ctx.arc(p.x, p.y, 25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#28553a';
    ctx.beginPath(); ctx.arc(p.x - 6, p.y - 7, 16, 0, Math.PI * 2); ctx.fill();
  }
  function lamp(x, y) {
    box(x - 0.05, y - 0.05, 0, 0.1, 0.1, 2.3, '#222936');
    const p = proj(x, y, 2.35);
    ctx.fillStyle = '#fff6dc';
    rr(p.x - 6, p.y - 3, 12, 5, 2); ctx.fill();
  }

  /* ---------- screens ---------- */
  const scr = {
    stream(w, h, t, big) {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#2a1f5c'); g.addColorStop(1, '#0f3a5a');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      // a streamer at a desk, gameplay behind
      ctx.fillStyle = '#5fd4ff22';
      for (let i = 0; i < 4; i++) ctx.fillRect(((t * 40 + i * w / 3) % (w + 40)) - 40, h * 0.18 + i * 7, 30, 4);
      ctx.fillStyle = '#f1c7a1';
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.48, h * 0.17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1a1a1a';
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.44, h * 0.18, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#ff5c7a';
      ctx.fillRect(w * 0.32, h * 0.66, w * 0.36, h * 0.34);
      // LIVE badge
      ctx.fillStyle = '#ff2d55';
      rr(5, 5, big ? 34 : 26, big ? 13 : 10, 3); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = `700 ${big ? 9 : 7}px ${FONT}`;
      ctx.fillText('LIVE', 10, big ? 15 : 13);
    },
    chat(w, h, t) {
      ctx.fillStyle = '#121624'; ctx.fillRect(0, 0, w, h);
      const cols = ['#ff7aa8', '#5fd4ff', '#f5b544', '#7ee2b8', '#c3a6ff'];
      const off = (t * 14) % 9;
      for (let i = 0; i < 9; i++) {
        const y = h - 6 - i * 9 + off;
        ctx.fillStyle = cols[(i + Math.floor(t * 1.55)) % 5];
        ctx.fillRect(5, y, 10, 4);
        ctx.fillStyle = '#ffffff55';
        ctx.fillRect(18, y, 18 + ((i * 17 + Math.floor(t * 1.55) * 7) % 30), 4);
      }
    },
    hype(w, h, t, active) {
      ctx.fillStyle = '#121624'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#22c3a6'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= 30; i++) {
        const x = (i / 30) * w;
        const spike = active ? Math.exp(-Math.pow((i - 22) / 2.2, 2)) * 0.55 : 0;
        const v = 0.25 + 0.12 * Math.sin(i * 0.9 + t * 2) + spike;
        i ? ctx.lineTo(x, h - v * h) : ctx.moveTo(x, h - v * h);
      }
      ctx.stroke();
      if (active) {
        ctx.fillStyle = '#ff2d55';
        ctx.beginPath(); ctx.arc((22 / 30) * w, h - 0.92 * h, 3.5, 0, Math.PI * 2); ctx.fill();
      }
    },
    timeline(w, h, t, active) {
      ctx.fillStyle = '#141826'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#202638'; ctx.fillRect(0, 0, w, h * 0.5);
      ctx.fillStyle = '#8b7bff55'; ctx.fillRect(w * 0.3, h * 0.08, w * 0.4, h * 0.34);
      const tracks = [['#8b7bff', 0.05, 0.42], ['#5fd4ff', 0.48, 0.3], ['#ff7aa8', 0.8, 0.16]];
      tracks.forEach(([c, x0, len], r) => {
        ctx.fillStyle = c;
        ctx.fillRect(w * x0, h * (0.56 + r * 0.14), w * len, h * 0.09);
      });
      ctx.fillStyle = '#7ee2b8';
      ctx.fillRect(w * 0.05, h * 0.98 - 4, w * 0.9, 3);
      const ph = active ? (t * 0.35) % 1 : 0.42;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(w * (0.04 + ph * 0.92), h * 0.5, 2, h * 0.5);
    },
    vertical(w, h, t) {
      ctx.fillStyle = '#0c0f18'; ctx.fillRect(0, 0, w, h);
      const vw = h * 0.56, vx = (w - vw) / 2;
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#2a1f5c'); g.addColorStop(1, '#5a1f3a');
      ctx.fillStyle = g; ctx.fillRect(vx, 3, vw, h - 6);
      ctx.fillStyle = '#f1c7a1';
      ctx.beginPath(); ctx.arc(w / 2, h * 0.36, vw * 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      const words = Math.floor(t * 2.5) % 3;
      for (let i = 0; i <= words; i++) ctx.fillRect(vx + 5 + i * (vw / 3.4), h * 0.72, vw / 4, 5);
    },
    thumb(w, h, t, active) {
      const k = active ? Math.min(1, (t % 3) / 1.6) : 1;
      ctx.fillStyle = '#ffcf3f'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ff5c4d';
      ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(w * 0.55, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h); ctx.fill();
      if (k > 0.25) {
        ctx.fillStyle = '#f1c7a1';
        ctx.beginPath(); ctx.arc(w * 0.72, h * 0.55, h * 0.27, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(w * 0.64, h * 0.48, 4, 5); ctx.fillRect(w * 0.76, h * 0.48, 4, 5);
        ctx.beginPath(); ctx.arc(w * 0.71, h * 0.66, 5, 0, Math.PI); ctx.fill();
      }
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#111'; ctx.lineWidth = 2;
      const bars = Math.ceil(k * 2);
      for (let i = 0; i < bars; i++) { ctx.strokeRect(6, 8 + i * 15, w * 0.42, 11); ctx.fillRect(6, 8 + i * 15, w * 0.42, 11); }
    },
    palette(w, h) {
      ctx.fillStyle = '#161a26'; ctx.fillRect(0, 0, w, h);
      ['#ffcf3f', '#ff5c4d', '#ff7aa8', '#4f9bff', '#7ee2b8', '#ffffff'].forEach((c, i) => {
        ctx.fillStyle = c; ctx.fillRect(5 + (i % 3) * (w / 3.2), 6 + Math.floor(i / 3) * (h / 2.4), w / 4, h / 3);
      });
    },
    seo(w, h, t, active) {
      ctx.fillStyle = '#f7f8fb'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#e8a33a'; ctx.fillRect(5, 5, w * 0.5, 5);
      const n = active ? 1 + (Math.floor(t * 2) % 5) : 5;
      for (let i = 0; i < n; i++) {
        ctx.fillStyle = '#9aa3b5';
        ctx.fillRect(5, 15 + i * 7, 12 + ((i * 23) % 26), 3.5);
        ctx.fillStyle = '#3fbf7f';
        ctx.fillRect(w - 6 - (10 + ((i * 31) % 22)), 15 + i * 7, 10 + ((i * 31) % 22), 3.5);
      }
    },
    trend(w, h, t) {
      ctx.fillStyle = '#f7f8fb'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#e8a33a'; ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= 12; i++) {
        const v = 0.15 + (i / 12) * 0.6 + Math.sin(i * 1.4 + t) * 0.06;
        const x = 4 + (i / 12) * (w - 8);
        i ? ctx.lineTo(x, h - v * h) : ctx.moveTo(x, h - v * h);
      }
      ctx.stroke();
    },
    upload(w, h, t, active, done) {
      ctx.fillStyle = '#121624'; ctx.fillRect(0, 0, w, h);
      const plats = [['#ff2d2d', 'YT'], ['#ffffff', 'TT'], ['#3f86ea', 'FB']];
      const prog = done ? 1 : active ? Math.min(1, (t % PAUSE) / (PAUSE * 0.85)) : 0;
      plats.forEach(([c], i) => {
        const y = 7 + i * (h / 3.4);
        ctx.fillStyle = c; rr(5, y, 11, 9, 2); ctx.fill();
        ctx.fillStyle = '#ffffff22'; ctx.fillRect(21, y + 3, w - 28, 4);
        ctx.fillStyle = prog >= 1 ? '#3ddc84' : '#4f9bff';
        ctx.fillRect(21, y + 3, (w - 28) * Math.max(0, Math.min(1, prog * 1.3 - i * 0.15)), 4);
      });
    },
    calendar(w, h, t) {
      ctx.fillStyle = '#f7f8fb'; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 12; i++) {
        const on = (i * 5 + Math.floor(t / LOOP)) % 4 === 0;
        ctx.fillStyle = on ? '#4f9bff' : '#dfe3ea';
        ctx.fillRect(5 + (i % 4) * ((w - 10) / 4), 6 + Math.floor(i / 4) * ((h - 10) / 3), (w - 10) / 4 - 3, (h - 10) / 3 - 3);
      }
    },
  };

  /* ---------- the scene (rebuilt every frame, then depth-sorted) ---------- */
  function scene(t) {
    const pr = producerAt(t);
    const stage = pr.stage;
    const N = clipNo(t);
    const items = [];
    const add = (k, fn) => items.push({ k, fn });

    /* outer walls (back + left), split into 1-unit pieces for sorting */
    for (let x = 0; x < 20; x++) add(x + 0.5 - 0.6, () => box(x, -0.25, 0, 1, 0.25, 2.5, '#e6e2da', { top: '#cfc9bf' }));
    for (let y = 0; y < 12; y++) add(y + 0.5 - 0.6, () => box(-0.25, y, 0, 0.25, 1, 2.5, '#e6e2da', { top: '#cfc9bf', right: '#d9d4cb' }));

    /* front + right low exterior walls (dark, like a fence) */
    for (let x = 0; x < 20; x++) if (x !== 9 && x !== 10) add(x + 0.5 + 12.1, () => box(x, 12, 0, 1, 0.2, 0.5, '#253048'));
    for (let y = 0; y < 12; y++) add(20.1 + y + 0.5, () => box(20, y, 0, 0.2, 1, 0.5, '#253048'));

    /* back rooms */
    ROOMS.forEach((r, i) => {
      const x0 = 4 * i;
      // glass partitions between rooms
      if (i > 0) for (let y = 0; y < 5; y++) add(x0 + y + 0.5, () => {
        box(x0 - 0.04, y, 0, 0.08, 1, 1.25, '#c9ced6', { top: '#c9ced6', right: 'rgba(170,205,230,.38)', front: '#b7bec8' });
      });
      // front half-walls with a doorway in the middle
      for (const sx of [0, 0.5, 2.9, 3.4]) add(x0 + sx + 0.3 + 5.1, () => box(x0 + sx, 5, 0, sx === 0 || sx === 3.4 ? 0.6 : 0.5, 0.14, 0.85, '#eeebe5', { top: '#d9d4cb' }));

      // desk + monitors + chair + agent
      const dx = x0 + 0.7, dy = 2.35;
      add(dx + 1.3 + dy + 0.45, () => {
        box(dx, dy, 0, 2.6, 0.9, 0.74, i % 2 ? '#f2efe9' : '#d3a676', { front: i % 2 ? '#dcd7ce' : '#b78a5d' });
        const active = stage === i, done = stage > i;
        if (i === 0) {
          monitor(dx + 0.25, dy + 0.12, 0.74, 1.05, 0.62, (w, h) => scr.stream(w, h, t, false));
          monitor(dx + 1.4, dy + 0.12, 0.74, 0.9, 0.62, (w, h) => scr.hype(w, h, t, active));
        } else if (i === 1) {
          monitor(dx + 0.2, dy + 0.12, 0.74, 1.35, 0.66, (w, h) => scr.timeline(w, h, t, active));
          monitor(dx + 1.65, dy + 0.12, 0.74, 0.7, 0.66, (w, h) => scr.vertical(w, h, t));
        } else if (i === 2) {
          monitor(dx + 0.3, dy + 0.12, 0.74, 1.2, 0.68, (w, h) => scr.thumb(w, h, t, active));
          monitor(dx + 1.6, dy + 0.12, 0.74, 0.7, 0.5, (w, h) => scr.palette(w, h));
        } else if (i === 3) {
          monitor(dx + 0.3, dy + 0.12, 0.74, 1.0, 0.62, (w, h) => scr.seo(w, h, t, active));
          monitor(dx + 1.4, dy + 0.12, 0.74, 0.9, 0.62, (w, h) => scr.trend(w, h, t));
        } else {
          monitor(dx + 0.3, dy + 0.12, 0.74, 1.0, 0.62, (w, h) => scr.upload(w, h, t, active, done || stage === 5));
          monitor(dx + 1.4, dy + 0.12, 0.74, 0.9, 0.62, (w, h) => scr.calendar(w, h, t));
        }
        // keyboard + mug
        box(dx + 1.0, dy + 0.62, 0.74, 0.7, 0.18, 0.03, '#3a4050');
        box(dx + 2.2, dy + 0.5, 0.74, 0.14, 0.14, 0.16, r.color);
      });
      add(dx + 1.3 + 3.55, () => { chair(dx + 1.3, 3.65); });
      add(dx + 1.3 + 3.62, () => seated(dx + 1.3, 3.62, r, t, stage === i || (i === 0)));
      add(dx + 1.3 + 3.9, () => chairBack(dx + 1.3, 3.65));
      // a plant in alternating corners
      if (i % 2 === 0) add(x0 + 3.5 + 0.6, () => plant(x0 + 3.5, 0.55, 0.9));
    });

    /* Content Picker wall: a bank of live screens (on the back wall) */
    add(3.6, () => {
      faceY(0.4, 0, 2.25, () => {
        ctx.fillStyle = '#151924'; ctx.fillRect(0, 0, 320, 115);
        ctx.save(); ctx.translate(8, 8); ctx.beginPath(); ctx.rect(0, 0, 190, 99); ctx.clip(); scr.stream(190, 99, t, true); ctx.restore();
        ctx.save(); ctx.translate(206, 8); ctx.beginPath(); ctx.rect(0, 0, 106, 47); ctx.clip(); scr.chat(106, 47, t); ctx.restore();
        ctx.save(); ctx.translate(206, 60); ctx.beginPath(); ctx.rect(0, 0, 106, 47); ctx.clip(); scr.hype(106, 47, t, stage === 0); ctx.restore();
      });
    });
    /* wall art for the other rooms */
    add(7.0, () => faceY(4.6, 0, 2.05, () => { // editor: storyboard frames
      ['#8b7bff', '#5fd4ff', '#ff7aa8', '#7ee2b8'].forEach((c, k) => {
        ctx.fillStyle = '#ffffff'; ctx.fillRect(k * 62, 0, 54, 72);
        ctx.fillStyle = c; ctx.fillRect(k * 62 + 5, 5, 44, 44);
        ctx.fillStyle = '#c8ccd6'; ctx.fillRect(k * 62 + 5, 55, 30, 5);
      });
    }));
    add(11.2, () => faceY(8.7, 0, 2.05, () => { // thumbnail: pinned variants
      ctx.fillStyle = '#c79a66'; ctx.fillRect(0, 0, 250, 95);
      [['#ffcf3f', '#ff5c4d'], ['#4f9bff', '#ffffff'], ['#ff7aa8', '#ffcf3f'], ['#7ee2b8', '#141826'], ['#ffffff', '#ff5c4d'], ['#141826', '#ffcf3f']].forEach(([a, b], k) => {
        const x = 10 + (k % 3) * 80, y = 9 + Math.floor(k / 3) * 43;
        ctx.fillStyle = a; ctx.fillRect(x, y, 70, 37);
        ctx.fillStyle = b; ctx.fillRect(x + 5, y + 6, 32, 8);
        ctx.fillStyle = '#d13c3c'; ctx.beginPath(); ctx.arc(x + 35, y + 2, 3, 0, Math.PI * 2); ctx.fill();
      });
    }));
    add(15.3, () => faceY(12.6, 0, 2.1, () => { // seo: whiteboard
      ctx.fillStyle = '#fbfbfd'; ctx.fillRect(0, 0, 270, 100);
      ctx.strokeStyle = '#9aa3b5'; ctx.lineWidth = 3; ctx.strokeRect(0, 0, 270, 100);
      ctx.strokeStyle = '#3fbf7f'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(15, 85); ctx.lineTo(70, 70); ctx.lineTo(120, 74); ctx.lineTo(170, 45); ctx.lineTo(230, 20); ctx.stroke();
      ctx.fillStyle = '#e8a33a'; ctx.font = `700 15px ${FONT}`; ctx.fillText('#shorts  #clips', 14, 24);
    }));
    add(19.3, () => faceY(16.5, 0, 2.15, () => { // publisher: platform tiles
      [['#ff2d2d', 'YouTube'], ['#121212', 'TikTok'], ['#3f86ea', 'Reels']].forEach(([c, n], k) => {
        ctx.fillStyle = c; rr(k * 96, 0, 86, 60, 10); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.moveTo(k * 96 + 36, 18); ctx.lineTo(k * 96 + 54, 30); ctx.lineTo(k * 96 + 36, 42); ctx.fill();
        ctx.fillStyle = '#e6e9ef'; ctx.font = `600 14px ${FONT}`; ctx.fillText(n, k * 96 + 10, 84);
      });
    }));

    /* ---- front half: lounge, clip board + meeting table, servers ---- */
    // lounge: TV on a cabinet, couch, coffee table
    add(1.6 + 7.4, () => {
      box(0.6, 7.0, 0, 2.4, 0.5, 0.5, '#b3835a');
      monitor(0.75, 7.12, 0.5, 2.1, 1.05, (w, h) => scr.stream(w, h, t + 3, true));
    });
    add(1.8 + 8.9, () => box(1.1, 8.5, 0, 1.4, 0.8, 0.32, '#d9d4cb'));
    add(1.6 + 10.35, () => {
      box(0.4, 9.9, 0, 2.8, 0.9, 0.42, '#4b6fae');
      box(0.4, 10.55, 0.42, 2.8, 0.25, 0.5, '#3f5f99');
    });
    add(1.9 + 10.2, () => {
      const lounger = { shirt: '#9b6bd6', hair: '#3a2416' };
      const p = proj(1.9, 10.2, 0.42);
      ctx.fillStyle = lounger.shirt; rr(p.x - 10, p.y - 24, 20, 25, 7); ctx.fill();
      head(p.x, p.y - 33 + Math.sin(t * 1.3) * 0.8, lounger, false);
    });
    add(1.6 + 10.8, () => box(0.4, 10.75, 0.42, 2.8, 0.15, 0.55, '#3a5a92'));
    add(4.2 + 7.5, () => plant(4.2, 7.3, 1.1));

    // coffee bar
    add(5.6 + 10.9, () => {
      box(4.7, 10.5, 0, 1.9, 0.8, 0.9, '#efece6', { front: '#cdbfae' });
      box(5.0, 10.6, 0.9, 0.45, 0.4, 0.5, '#2a2f3b');
      const p = proj(5.22, 10.8, 1.5);
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2;
      for (let k = 0; k < 2; k++) {
        const ph = (t * 0.8 + k * 0.5) % 1;
        ctx.globalAlpha = 1 - ph;
        ctx.beginPath(); ctx.moveTo(p.x + k * 5, p.y - ph * 18); ctx.quadraticCurveTo(p.x + 6 + k * 5, p.y - 6 - ph * 18, p.x + k * 5, p.y - 12 - ph * 18); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      box(5.8, 10.65, 0.9, 0.16, 0.16, 0.18, '#ff7aa8');
    });

    // clip board (kanban) standing in the corridor-facing meeting area
    add(10.5 + 7.4, () => {
      box(8.2, 7.1, 0, 4.6, 0.12, 1.75, '#dfe3ea', { top: '#c9ced6' });
      faceY(8.3, 7.22, 1.67, () => {
        ctx.fillStyle = '#fbfbfd'; ctx.fillRect(0, 0, 440, 150);
        const cols = ['Picked', 'Editing', 'Thumb', 'SEO', 'Posted'];
        ctx.font = `700 14px ${FONT}`;
        cols.forEach((c, k) => {
          ctx.fillStyle = ROOMS[k].color; ctx.fillRect(6 + k * 87, 6, 81, 4);
          ctx.fillStyle = '#4a5163'; ctx.fillText(c, 9 + k * 87, 28);
          // backlog cards
          const n = k === 4 ? 3 : k === 0 ? 2 : 0;
          for (let j = 0; j < n; j++) { ctx.fillStyle = '#e6e9ef'; ctx.fillRect(9 + k * 87, 92 + j * 18 - (k === 4 ? 0 : 0), 75, 14); }
        });
        // the moving card for the current clip
        const col = Math.min(4, stage);
        ctx.fillStyle = ROOMS[col].color;
        rr(9 + col * 87, 38, 75, 44, 5); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = `700 15px ${FONT}`;
        ctx.fillText(`Clip #${N}`, 16 + col * 87, 58);
        ctx.font = `500 12px ${FONT}`; ctx.fillText(stage === 5 ? 'live ✓' : '0:41 · 9:16', 16 + col * 87, 75);
      });
    });
    // meeting table + chairs
    add(10.5 + 9.6, () => {
      for (const cx of [9.2, 10.4, 11.6]) chair(cx, 8.75, '#3a4050');
    });
    add(10.5 + 9.95, () => {
      box(8.6, 9.2, 0, 3.8, 1.3, 0.74, '#7a4b2c', { top: '#8f5a36' });
      box(9.1, 9.5, 0.74, 0.7, 0.45, 0.04, '#e6e9ef');
      box(11.0, 9.6, 0.74, 0.5, 0.35, 0.04, '#e6e9ef');
    });
    add(10.5 + 11.1, () => { for (const cx of [9.2, 10.4, 11.6]) chair(cx, 10.85, '#3a4050'); });

    // server racks (the Publisher's render + upload boxes)
    for (let k = 0; k < 3; k++) {
      const sx = 15.4 + k * 1.05;
      add(sx + 0.45 + 7.8, () => {
        box(sx, 7.2, 0, 0.9, 1.0, 1.9, '#1d2230');
        faceY(sx + 0.06, 8.2, 1.82, () => {
          for (let j = 0; j < 9; j++) {
            ctx.fillStyle = '#2b3243'; ctx.fillRect(3, 4 + j * 19, 72, 14);
            const on = Math.sin(t * (3 + j * 0.7 + k) + j * 2 + k) > 0.1;
            ctx.fillStyle = on ? (j % 3 ? '#3ddc84' : '#4f9bff') : '#1a1f2b';
            ctx.fillRect(60, 8 + j * 19, 6, 5);
            ctx.fillStyle = on && j % 4 === 0 ? '#f5b544' : '#1a1f2b';
            ctx.fillRect(50, 8 + j * 19, 6, 5);
          }
        });
      });
    }
    add(19.3 + 11.2, () => plant(19.3, 11.2, 1.1));
    add(14.4 + 11.3, () => plant(14.4, 11.3, 0.9));

    /* producer */
    add(pr.x + pr.y + 0.2, () => {
      const prod = { shirt: '#f5f5f7', hair: '#1c1c1c' };
      const p = standing(pr.x, pr.y, prod, t, pr.moving >= 0, pr.moving !== 0);
      if (pr.stage < 5) {
        // the clip being carried
        ctx.fillStyle = ROOMS[Math.min(4, pr.stage)].color;
        rr(p.x + 4, p.y - 34, 18, 13, 3); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.moveTo(p.x + 10, p.y - 31); ctx.lineTo(p.x + 17, p.y - 27.5); ctx.lineTo(p.x + 10, p.y - 24); ctx.fill();
      }
    });

    /* outside: lamps, trees, cars */
    for (const lx of [1.5, 6.5, 11.5, 16.5]) add(lx + 13.1, () => lamp(lx, 13.1));
    for (const tx of [4, 9, 14, 19]) add(tx + 13.2, () => tree(tx, 13.2));
    for (const ly of [1, 6, 11]) add(21 + ly, () => lamp(21, ly));
    for (const ty of [3.5, 8.5]) add(21.1 + ty, () => tree(21.1, ty));

    const c1 = ((t * 4.2) % 52) - 16; // car along the front road (+x)
    add(c1 + 1.1 + 15.6, () => car(c1, 15.1, '#c8323c', 1));
    const c2 = 26 - ((t * 3.4 + 20) % 46); // car along the side road (−y)
    add(23.3 + c2 + 1, () => carY(23.0, c2, '#e9edf3'));

    items.sort((a, b) => a.k - b.k);
    return { items, pr, stage, N };
  }

  function car(x, y, c) {
    box(x, y, 0.12, 2.3, 1.0, 0.42, c);
    box(x + 0.55, y + 0.08, 0.54, 1.15, 0.84, 0.36, '#1d2433', { top: shade(c, 0.9) });
    const p = proj(x + 2.3, y + 0.5, 0.33);
    ctx.fillStyle = '#fff3c4'; ctx.fillRect(p.x - 3, p.y - 2, 5, 4);
  }
  function carY(x, y, c) {
    box(x, y, 0.12, 1.0, 2.3, 0.42, c);
    box(x + 0.08, y + 0.6, 0.54, 0.84, 1.15, 0.36, '#1d2433', { top: shade(c, 0.9) });
  }

  /* ---------- ground layer ---------- */
  function ground() {
    ctx.fillStyle = '#0d121c'; ctx.fillRect(0, 0, 1200, 750);
    // lot behind the building (parking lines)
    quad(-8, -9, 30, 8.5, 0, '#121927');
    ctx.strokeStyle = 'rgba(160,175,200,.22)'; ctx.lineWidth = 1.5;
    for (let k = 0; k < 9; k++) {
      const a = proj(-2 + k * 2.4, -4.5), b = proj(-2 + k * 2.4, -1.3);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    box(5.3, -4.2, 0.1, 1.0, 2.2, 0.42, '#3a1e24');
    box(5.38, -3.65, 0.52, 0.84, 1.1, 0.34, '#1a1f2a', { top: '#2a1a1f' });
    // left lot
    quad(-9, -0.5, 8.5, 13, 0, '#111724');
    // sidewalks
    quad(-12, 12.25, 34.2, 1.75, 0, '#222a3a');
    quad(20.25, -9, 1.75, 23, 0, '#222a3a');
    // roads
    quad(-14, 14, 36, 3.6, 0, '#171d29');
    quad(22, -10, 3.6, 24, 0, '#171d29');
    quad(22, 14, 3.6, 3.6, 0, '#171d29');
    ctx.fillStyle = 'rgba(220,226,236,.35)';
    for (let k = -12; k < 22; k += 2.2) quad(k, 15.75, 1.1, 0.12, 0, 'rgba(220,226,236,.32)');
    for (let k = -9; k < 14; k += 2.2) quad(23.75, k, 0.12, 1.1, 0, 'rgba(220,226,236,.32)');
    for (let k = 0; k < 6; k++) quad(-3.2 + k * 0.5, 14.2, 0.28, 3.2, 0, 'rgba(220,226,236,.28)');
    // building floor + room floors
    quad(0, 0, 20, 12, 0, '#c9ccd1');
    ROOMS.forEach((r, i) => quad(4 * i + 0.05, 0.05, 3.9, 4.95, 0, i % 2 ? '#d7d9dd' : '#cfd2d7'));
    quad(0, 6.6, 7.2, 5.4, 0, '#a77a50'); // lounge wood
    ctx.strokeStyle = 'rgba(70,40,20,.25)'; ctx.lineWidth = 1;
    for (let k = 0; k < 11; k++) {
      const a = proj(0, 6.6 + k * 0.5), b = proj(7.2, 6.6 + k * 0.5);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    quad(0.9, 8.3, 2.0, 1.3, 0.001, '#c7b8a2'); // rug
    quad(8.0, 8.2, 5.0, 3.6, 0, '#bfc4cc');   // meeting carpet
    // corridor line glow strip
    quad(0.2, 5.55, 19.6, 0.6, 0, '#d3d6db');
  }

  /* ---------- light pass ---------- */
  function glows(t) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const glow = (p, r, c, a) => {
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      g.addColorStop(0, c.replace('A', a)); g.addColorStop(1, c.replace('A', 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
    };
    for (const lx of [1.5, 6.5, 11.5, 16.5]) glow(proj(lx, 13.2, 0), 70, 'rgba(255,214,150,A)', 0.16);
    for (const ly of [1, 6, 11]) glow(proj(21, ly, 0), 70, 'rgba(255,214,150,A)', 0.14);
    ROOMS.forEach((r, i) => glow(proj(4 * i + 2, 2.8, 1.2), 95, 'rgba(120,170,255,A)', 0.07));
    glow(proj(1.8, 7.6, 1.2), 90, 'rgba(140,120,255,A)', 0.1);
    // car headlights
    const c1 = ((t * 4.2) % 52) - 16;
    glow(proj(c1 + 3.2, 15.6, 0), 55, 'rgba(255,240,190,A)', 0.22);
    ctx.restore();
  }

  /* ---------- labels + bubbles (always on top) ---------- */
  function pill(x, y, text, o = {}) {
    const size = o.size || 15;
    ctx.font = `${o.weight || 600} ${size}px ${o.mono ? MONO : FONT}`;
    const pad = size * 0.75, dot = o.dot ? size * 0.9 : 0;
    const w = ctx.measureText(text).width + pad * 2 + dot, h = size * 1.9;
    const bx = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2;
    ctx.fillStyle = o.bg || 'rgba(62,68,82,.88)';
    rr(bx, y - h / 2, w, h, h / 2); ctx.fill();
    ctx.strokeStyle = o.border || 'rgba(255,255,255,.22)'; ctx.lineWidth = 1; ctx.stroke();
    if (o.tail) {
      ctx.fillStyle = o.bg || 'rgba(62,68,82,.88)';
      ctx.beginPath(); ctx.moveTo(x - 6, y + h / 2 - 1); ctx.lineTo(x, y + h / 2 + 7); ctx.lineTo(x + 6, y + h / 2 - 1); ctx.fill();
    }
    if (o.dot) {
      ctx.fillStyle = o.dot;
      ctx.beginPath(); ctx.arc(bx + pad + size * 0.3, y, size * 0.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = o.fg || '#f4f6fa';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + pad + dot, y + 1);
    ctx.textBaseline = 'alphabetic';
    return w;
  }

  function overlay(t, pr, stage, N) {
    // room name plates along the top of the back wall
    ROOMS.forEach((r, i) => {
      const p = proj(4 * i + 2, 0, 2.5);
      pill(p.x, p.y - 6, r.role.toUpperCase(), { size: 11.5, weight: 700, mono: true, dot: r.color, bg: 'rgba(16,20,30,.82)' });
    });
    // agent bubbles
    ROOMS.forEach((r, i) => {
      const msg = (stage === i ? r.msgs[1] : stage > i ? r.msgs[2] : r.msgs[i === 0 ? 0 : 0]).replace('#N', `#${N}`);
      const p = proj(4 * i + 2, 3.62, 0.46);
      const active = stage === i;
      pill(p.x, p.y - 66, i === 0 && stage !== 0 ? r.msgs[0] : msg, {
        size: 14, tail: true,
        bg: active ? 'rgba(255,255,255,.96)' : 'rgba(62,68,82,.86)',
        fg: active ? '#141826' : '#f4f6fa',
        dot: active ? r.color : null,
      });
    });
    // lounge + producer bubbles
    const lp = proj(1.9, 10.2, 0.42);
    pill(lp.x, lp.y - 62, Math.floor(t / 5) % 2 ? 'Watching the stream' : 'Chilling', { size: 14, tail: true });
    if (pr.moving === 1) {
      const pp = proj(pr.x, pr.y, 0);
      pill(pp.x, pp.y - 78, `Clip #${N} → ${ROOMS[pr.stage + 1].role}`, { size: 13, tail: true, bg: 'rgba(16,20,30,.9)' });
    }

    // HUD
    pill(28, 34, 'Agents Office · live', { align: 'left', size: 15, dot: '#ff2d55', bg: 'rgba(10,13,22,.85)' });
    ctx.font = `600 13px ${FONT}`;
    let x = 1172;
    for (let k = STEPS.length - 1; k >= 0; k--) {
      const on = k === Math.min(5, stage + 1) || (k === 0);
      const done = k <= stage;
      const w = pill(x, 34, STEPS[k], {
        align: 'right', size: 13,
        bg: k === stage + 1 ? '#ffffff' : done ? 'rgba(61,220,132,.18)' : 'rgba(10,13,22,.85)',
        fg: k === stage + 1 ? '#141826' : done ? '#9ff0c4' : '#aab2c3',
        border: on ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.14)',
      });
      x -= w + 8;
    }
    pill(28, 716, `6 agents · clip #${N} · ${stage === 5 ? 'posted ✓' : 'in progress'}`, { align: 'left', size: 14, dot: '#3ddc84', bg: 'rgba(10,13,22,.85)' });
  }

  function frame(t) {
    ctx.setTransform(K, 0, 0, K, 0, 0);
    ctx.textAlign = 'left';
    ground();
    const { items, pr, stage, N } = scene(t);
    for (const it of items) it.fn();
    glows(t);
    // vignette
    const g = ctx.createRadialGradient(600, 380, 260, 600, 380, 760);
    g.addColorStop(0, 'rgba(5,7,14,0)'); g.addColorStop(1, 'rgba(5,7,14,.55)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1200, 750);
    overlay(t, pr, stage, N);
  }

  let raf = 0, t0 = 0, running = false;
  const loop = (now) => { frame((now - t0) / 1000 + 4.5); raf = requestAnimationFrame(loop); };
  return {
    frame,
    start() { if (running) return; running = true; t0 = performance.now(); raf = requestAnimationFrame(loop); },
    stop() { running = false; cancelAnimationFrame(raf); },
  };
}

/** A canvas holding one frame of the office (for 3D textures). */
export function officeCanvas(w = 1200, h = 750, t = 6.4) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  createOffice(c).frame(t);
  return c;
}
