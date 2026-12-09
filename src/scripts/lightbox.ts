// Project-page lightbox with real zoom:
// - phones: pinch with two fingers, drag with one, double-tap to zoom in/out;
// - computers: trackpad pinch (wheel + ctrlKey in Chrome/Edge/Firefox, gesture events in Safari),
//   two-finger scroll or wheel to pan, double-click to zoom;
// - keyboard: + / - / 0 and arrow keys; Esc closes (native <dialog>).
// The browser's own pinch is turned off on the stage (touch-action: none), so a pinch
// zooms the image, not the page.

const MIN = 1;
// Upper zoom limit: about 2 screen px per image px, between 2x and 6x (beyond that it only blurs).
const MAX_CAP = 6;
const STEP = 1.6;

type Point = { x: number; y: number };

export function initLightbox(box: HTMLDialogElement, reduced: boolean) {
  const stage = box.querySelector<HTMLElement>('[data-lb-stage]')!;
  const img = box.querySelector<HTMLImageElement>('[data-lb-img]')!;
  const level = box.querySelector<HTMLElement>('[data-lb-level]');
  const btnIn = box.querySelector<HTMLButtonElement>('[data-lb-in]');
  const btnOut = box.querySelector<HTMLButtonElement>('[data-lb-out]');
  const btnClose = box.querySelector<HTMLButtonElement>('[data-lb-close]');

  // Fitted size and offset of the image at scale 1; then the zoom state.
  let base = { x: 0, y: 0, w: 0, h: 0 };
  let MAX = MAX_CAP;
  let s = 1;
  let t: Point = { x: 0, y: 0 };

  const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);

  const fit = () => {
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    const nw = img.naturalWidth || 1;
    const nh = img.naturalHeight || 1;
    const k = Math.min((W * 0.94) / nw, (H * 0.86) / nh, 1.5);
    const w = nw * k;
    const h = nh * k;
    base = { x: (W - w) / 2, y: (H - h) / 2, w, h };
    MAX = clamp((2 * nw) / w, 2, MAX_CAP);
    img.style.width = `${w}px`;
    img.style.height = `${h}px`;
  };

  // Keep the image on screen: centred while smaller than the stage, edges never past the stage edges.
  const bound = () => {
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    const axis = (size: number, view: number, b: number, v: number) =>
      size <= view ? (view - size) / 2 - b : clamp(v, view - size - b, -b);
    t = { x: axis(base.w * s, W, base.x, t.x), y: axis(base.h * s, H, base.y, t.y) };
  };

  const render = (animate = false) => {
    bound();
    img.classList.toggle('is-animating', animate && !reduced);
    img.style.transform = `translate(${base.x + t.x}px, ${base.y + t.y}px) scale(${s})`;
    stage.classList.toggle('is-zoomed', s > 1.01);
    if (level) level.textContent = `${Math.round(s * 100)}%`;
    if (btnOut) btnOut.disabled = s <= MIN + 0.001;
    if (btnIn) btnIn.disabled = s >= MAX - 0.001;
  };

  // Zoom to `next` keeping the image point under screen point `p` (stage coordinates) still.
  const zoomAt = (next: number, p: Point, animate = false) => {
    next = clamp(next, MIN, MAX);
    const q = { x: (p.x - base.x - t.x) / s, y: (p.y - base.y - t.y) / s };
    s = next;
    t = { x: p.x - base.x - s * q.x, y: p.y - base.y - s * q.y };
    render(animate);
  };

  const local = (e: { clientX: number; clientY: number }): Point => {
    const r = stage.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const centre = (): Point => ({ x: stage.clientWidth / 2, y: stage.clientHeight / 2 });
  const onImage = (p: Point) =>
    p.x >= base.x + t.x && p.x <= base.x + t.x + base.w * s && p.y >= base.y + t.y && p.y <= base.y + t.y + base.h * s;

  /* ---------- Pointer gestures (touch, pen, mouse) ---------- */
  const pointers = new Map<number, Point>();
  let pinch: { d: number; s: number; m: Point; t: Point } | null = null;
  let drag: { p: Point; t: Point } | null = null;
  let down: { p: Point; time: number; moved: boolean } | null = null;
  let lastTap = { time: 0, p: { x: 0, y: 0 } };

  const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
  const mid = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    closeOnClick = false;
    stage.setPointerCapture(e.pointerId);
    const p = local(e);
    pointers.set(e.pointerId, p);
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinch = { d: dist(a, b), s, m: mid(a, b), t: { ...t } };
      drag = null;
      down = null;
    } else if (pointers.size === 1) {
      drag = { p, t: { ...t } };
      down = { p, time: performance.now(), moved: false };
    }
  });

  stage.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    const p = local(e);
    pointers.set(e.pointerId, p);
    if (down && dist(p, down.p) > 8) down.moved = true;

    if (pinch && pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      const m = mid(a, b);
      const next = clamp((pinch.s * dist(a, b)) / Math.max(pinch.d, 1), MIN * 0.85, MAX);
      // Image point that was under the fingers at the start follows their midpoint.
      const q = { x: (pinch.m.x - base.x - pinch.t.x) / pinch.s, y: (pinch.m.y - base.y - pinch.t.y) / pinch.s };
      s = next;
      t = { x: m.x - base.x - s * q.x, y: m.y - base.y - s * q.y };
      render();
    } else if (drag && s > 1.01) {
      stage.classList.add('is-dragging');
      t = { x: drag.t.x + p.x - drag.p.x, y: drag.t.y + p.y - drag.p.y };
      render();
    }
  });

  const end = (e: PointerEvent) => {
    if (!pointers.has(e.pointerId)) return;
    const p = local(e);
    pointers.delete(e.pointerId);
    stage.classList.remove('is-dragging');

    if (pinch) {
      if (pointers.size < 2) {
        pinch = null;
        if (s < MIN) zoomAt(MIN, centre(), true);
        // The finger still down continues as a drag.
        const rest = [...pointers.values()][0];
        drag = rest ? { p: rest, t: { ...t } } : null;
      }
      return;
    }
    drag = null;

    if (e.type === 'pointerup' && down && !down.moved && performance.now() - down.time < 350) {
      const now = performance.now();
      if (now - lastTap.time < 320 && dist(p, lastTap.p) < 30) {
        // Double tap / double click: zoom in on that point, or back out.
        zoomAt(s > 1.01 ? MIN : 2.5, p, true);
        lastTap.time = 0;
      } else {
        lastTap = { time: now, p };
        // A tap outside the image closes, like before. It closes on the click that follows,
        // so that click cannot land on the page underneath (it reopened another figure on phones).
        closeOnClick = !onImage(p) && s <= 1.01;
      }
    }
    down = null;
  };
  let closeOnClick = false;
  stage.addEventListener('click', () => {
    if (closeOnClick) box.close();
    closeOnClick = false;
  });
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);

  /* ---------- Trackpad and mouse wheel ---------- */
  stage.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      if (e.ctrlKey) {
        // Trackpad pinch (Chrome, Edge, Firefox) or Ctrl + wheel.
        zoomAt(s * Math.exp(-e.deltaY * 0.01), local(e));
      } else if (s > 1.01) {
        // Two-finger scroll or wheel pans the zoomed image.
        t = { x: t.x - e.deltaX, y: t.y - e.deltaY };
        render();
      }
    },
    { passive: false },
  );

  // Safari on Mac reports trackpad pinch as gesture events (on iPhone they come with touches:
  // there the pointer handler above does the work, these are only cancelled).
  let gestureStart = 1;
  type GestureEventLike = Event & { scale: number; clientX: number; clientY: number };
  stage.addEventListener('gesturestart', (e) => {
    e.preventDefault();
    gestureStart = s;
  });
  stage.addEventListener('gesturechange', (e) => {
    e.preventDefault();
    if (pointers.size >= 2) return;
    const g = e as GestureEventLike;
    zoomAt(gestureStart * g.scale, local(g));
  });
  stage.addEventListener('gestureend', (e) => e.preventDefault());

  /* ---------- Buttons and keys ---------- */
  btnIn?.addEventListener('click', () => zoomAt(s * STEP, centre(), true));
  btnOut?.addEventListener('click', () => zoomAt(s / STEP, centre(), true));
  btnClose?.addEventListener('click', () => box.close());
  // On the document: a click on the image can leave the focus outside the dialog.
  document.addEventListener('keydown', (e) => {
    if (!box.open) return;
    const pan = 80;
    const keys: Record<string, () => void> = {
      '+': () => zoomAt(s * STEP, centre(), true),
      '=': () => zoomAt(s * STEP, centre(), true),
      '-': () => zoomAt(s / STEP, centre(), true),
      '0': () => zoomAt(MIN, centre(), true),
      ArrowLeft: () => ((t.x += pan), render(true)),
      ArrowRight: () => ((t.x -= pan), render(true)),
      ArrowUp: () => ((t.y += pan), render(true)),
      ArrowDown: () => ((t.y -= pan), render(true)),
    };
    const run = keys[e.key];
    if (run && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      run();
    }
  });

  /* ---------- Open / close ---------- */
  // keepZoom: the sharper original replaces the preview (same aspect ratio), so the zoom stays.
  let keepZoom = false;
  const layout = () => {
    fit();
    if (!keepZoom) {
      s = 1;
      t = { x: 0, y: 0 };
    }
    keepZoom = false;
    render();
  };
  img.addEventListener('load', layout);
  window.addEventListener('resize', () => box.open && layout());

  const open = (preview: string, full: string, alt: string) => {
    img.alt = alt;
    const same = img.src === new URL(preview, location.href).href;
    img.src = preview;
    box.showModal();
    window.__lenis?.stop();
    if (same && img.complete) layout();
    if (full && full !== preview) {
      const hi = new Image();
      hi.onload = () => {
        if (!box.open || img.alt !== alt) return;
        keepZoom = true;
        img.src = full;
      };
      hi.src = full;
    }
  };
  box.addEventListener('close', () => {
    window.__lenis?.start();
    pointers.clear();
    pinch = drag = down = null;
  });

  return { open };
}
