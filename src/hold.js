/* ------------------------------------------------------------------
   Press & hold → full screen.
   Hovering a target shows a "Press & hold" pill that follows the
   cursor; holding fills its ring and then opens the target full
   screen until the pointer is released. Enter / Space work too.

   pressHold(el, { render, kind, onClose })
     render()  → an element to show full screen
     kind      → 'photo' | 'slide' (styling of the full-screen view)
     onClose() → cleanup (e.g. stop an animation)
   Opening/closing fires `holdview:open` / `holdview:close` on window.
------------------------------------------------------------------- */

const HOLD = 450;
let tip, view, current = null;

function ensure() {
  if (tip) return;
  tip = document.createElement('div');
  tip.className = 'hold-tip';
  tip.setAttribute('aria-hidden', 'true');
  tip.innerHTML = '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" class="track"/><circle cx="10" cy="10" r="8" class="prog" pathLength="1"/></svg><span>Press &amp; hold</span>';
  view = document.createElement('div');
  view.className = 'hold-view';
  view.setAttribute('aria-hidden', 'true');
  document.body.append(tip, view);
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  addEventListener('keydown', (e) => e.key === 'Escape' && close());
}

const place = (e) => (tip.style.transform = `translate3d(${e.clientX + 16}px, ${e.clientY + 18}px, 0)`);
let timer = 0, holder = null;

function open(entry) {
  clearTimeout(timer);
  tip.classList.remove('on', 'holding');
  current = entry;
  view.className = `hold-view is-${entry.kind || 'slide'}`;
  view.replaceChildren(entry.render());
  requestAnimationFrame(() => view.classList.add('on'));
  view.setAttribute('aria-hidden', 'false');
  dispatchEvent(new Event('holdview:open'));
}
function close() {
  clearTimeout(timer);
  tip?.classList.remove('holding');
  if (!current) return;
  const done = current;
  current = null;
  view.classList.remove('on');
  view.setAttribute('aria-hidden', 'true');
  done.onClose?.();
  setTimeout(() => { if (!current) view.replaceChildren(); }, 400);
  dispatchEvent(new Event('holdview:close'));
}
function release() {
  const h = holder;
  holder = null;
  close();
  if (h && !h.el.matches(':hover')) tip.classList.remove('on');
}

export function pressHold(el, entry) {
  ensure();
  el.classList.add('holdable');
  el.tabIndex = 0;
  el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { place(e); tip.classList.add('on'); } });
  el.addEventListener('pointermove', place);
  el.addEventListener('pointerleave', () => { if (!current) { tip.classList.remove('on', 'holding'); clearTimeout(timer); } });
  el.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    place(e);
    holder = { el };
    tip.classList.add('on');
    requestAnimationFrame(() => tip.classList.add('holding'));
    timer = setTimeout(() => open(entry), HOLD);
  });
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  el.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); open(entry); } });
  el.addEventListener('keyup', (e) => { if (e.key === 'Enter' || e.key === ' ') close(); });
}
