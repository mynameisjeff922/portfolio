/* ------------------------------------------------------------------
   Press & hold → full screen.
   Hovering a target shows a "Press & hold" pill that follows the
   cursor; holding fills its ring and then opens the target full
   screen until the pointer is released. Enter / Space work too.

   pressHold(el, { render, kind, onClose })
     render()  → an element to show full screen
     kind      → 'slide' (styling of the full-screen view)
     onClose() → cleanup (e.g. stop an animation)
     onTap()   → a press released before the hold completed (a click)
     sticky    → stays open after the press is released, with a Back
                 button (and Esc, or a click outside) to close it
     extras()  → more elements to show with it (class them `hold-ui`)
   closeHold() closes whatever is open (e.g. when a video is done).
   Opening/closing fires `holdview:open` / `holdview:close` on window.
------------------------------------------------------------------- */

const HOLD = 450;
let tip, view, current = null, lastFocus = null;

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
  view.addEventListener('click', (e) => { if (current?.sticky && e.target === view) close(); });
}
const backIcon = '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M9.5 3.5 5 8l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const place = (e) => (tip.style.transform = `translate3d(${e.clientX + 16}px, ${e.clientY + 18}px, 0)`);
let timer = 0, holder = null;

function open(entry) {
  clearTimeout(timer);
  tip.classList.remove('on', 'holding');
  current = entry;
  view.className = `hold-view is-${entry.kind || 'slide'}${entry.sticky ? ' is-sticky' : ''}`;
  view.replaceChildren(entry.render(), ...(entry.extras?.() ?? []));
  if (entry.sticky) {
    lastFocus = document.activeElement;
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'hold-ui hold-back';
    back.innerHTML = `${backIcon}<span>Back</span><kbd>Esc</kbd>`;
    back.addEventListener('click', close);
    view.append(back);
    setTimeout(() => current === entry && back.focus({ preventScroll: true }), 300);
  }
  requestAnimationFrame(() => view.classList.add('on'));
  view.setAttribute('aria-hidden', 'false');
  dispatchEvent(new Event('holdview:open'));
}
export const closeHold = () => close();
function close() {
  clearTimeout(timer);
  tip?.classList.remove('holding');
  if (!current) return;
  const done = current;
  current = null;
  view.classList.remove('on');
  view.setAttribute('aria-hidden', 'true');
  done.onClose?.();
  if (done.sticky && lastFocus?.isConnected && view.contains(document.activeElement)) lastFocus.focus({ preventScroll: true });
  lastFocus = null;
  setTimeout(() => { if (!current) view.replaceChildren(); }, 400);
  dispatchEvent(new Event('holdview:close'));
}
function release(e) {
  const h = holder;
  holder = null;
  const opened = !!current;
  if (!(opened && current.sticky)) close(); // a sticky view stays until Back
  // a short press on the element is a click, not a hold
  if (h && !opened && e.type === 'pointerup' && h.el.contains(e.target)) h.entry.onTap?.();
  if (h && !h.el.matches(':hover')) tip.classList.remove('on');
  if (opened) tip.classList.remove('on', 'holding');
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
    holder = { el, entry };
    tip.classList.add('on');
    requestAnimationFrame(() => tip.classList.add('holding'));
    timer = setTimeout(() => open(entry), HOLD);
  });
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  el.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); open(entry); } });
  el.addEventListener('keyup', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !current?.sticky) close(); });
}
