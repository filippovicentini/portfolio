import { gsap } from 'gsap';

/** Dot + trailing ring cursor. Grows over interactive elements and shows a label on [data-cursor]. */
export function initCursor() {
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.querySelector<HTMLElement>('[data-cursor-root]');
  if (!fine || reduced || !root) return;

  const dot = root.querySelector<HTMLElement>('.cursor-dot')!;
  const ring = root.querySelector<HTMLElement>('.cursor-ring')!;
  const label = root.querySelector<HTMLElement>('.cursor-label')!;
  document.documentElement.classList.add('has-cursor');

  gsap.set([dot, ring], { xPercent: -50, yPercent: -50 });
  const dx = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3' });
  const dy = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3' });
  const rx = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3' });
  const ry = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3' });

  window.addEventListener(
    'pointermove',
    (e) => {
      root.classList.add('is-visible');
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
    },
    { passive: true },
  );
  document.addEventListener('pointerleave', () => root.classList.remove('is-visible'));
  window.addEventListener('pointerdown', () => root.classList.add('is-down'));
  window.addEventListener('pointerup', () => root.classList.remove('is-down'));

  const interactive = 'a, button, [role="button"], input, label, [data-cursor]';
  document.addEventListener('pointerover', (e) => {
    const target = (e.target as Element).closest<HTMLElement>(interactive);
    root.classList.toggle('is-hover', !!target);
    const text = target?.closest<HTMLElement>('[data-cursor]')?.dataset.cursor;
    root.classList.toggle('has-label', !!text);
    label.textContent = text || '';
  });
}
