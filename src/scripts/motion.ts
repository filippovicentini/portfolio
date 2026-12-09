import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

declare global {
  interface Window {
    __lenis?: Lenis;
    __motionReady?: boolean;
  }
}

/* ---------------------------------------------------------
   Smooth scroll
   --------------------------------------------------------- */
function initLenis() {
  if (reduced) return;
  const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, anchors: { offset: -90 } });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ---------------------------------------------------------
   Text: split headings into lines/chars and reveal
   --------------------------------------------------------- */
function initSplits() {
  document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
    const mode = el.dataset.split || 'lines';
    const immediate = el.hasAttribute('data-split-now');
    const delay = parseFloat(el.dataset.delay || '0');

    SplitText.create(el, {
      type: mode === 'chars' ? 'lines,chars' : 'lines',
      linesClass: 'split-line',
      mask: 'lines',
      autoSplit: true,
      onSplit(self) {
        gsap.set(el, { visibility: 'visible' });
        const targets = mode === 'chars' ? self.chars : self.lines;
        return gsap.from(targets, {
          yPercent: 115,
          rotate: mode === 'chars' ? 6 : 2,
          duration: mode === 'chars' ? 1.25 : 1.1,
          ease: 'expo.out',
          stagger: mode === 'chars' ? 0.035 : 0.09,
          delay,
          scrollTrigger: immediate ? undefined : { trigger: el, start: 'top 88%', once: true },
        });
      },
    });
  });
}

/* ---------------------------------------------------------
   Generic reveals
   --------------------------------------------------------- */
function initReveals() {
  gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 48, filter: 'blur(8px)' },
      {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 1.2,
        ease: 'expo.out',
        delay: parseFloat(el.dataset.delay || '0'),
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        clearProps: 'filter',
      },
    );
  });

  gsap.utils.toArray<HTMLElement>('[data-reveal-stagger]').forEach((group) => {
    gsap.fromTo(
      group.children,
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: 'expo.out',
        stagger: 0.08,
        scrollTrigger: { trigger: group, start: 'top 88%', once: true },
      },
    );
  });
}

/* ---------------------------------------------------------
   Manifesto: words light up as you scroll through
   --------------------------------------------------------- */
function initScrubWords() {
  document.querySelectorAll<HTMLElement>('[data-scrub-words]').forEach((el) => {
    // The markup already pairs the element with a screen-reader copy, so SplitText
    // must not add its own aria-label (not allowed on a generic span/p).
    const split = SplitText.create(el, { type: 'words', wordsClass: 'scrub-word', aria: 'none' });
    gsap.fromTo(
      split.words,
      { opacity: 0.14 },
      {
        opacity: 1,
        ease: 'none',
        stagger: 0.1,
        scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 45%', scrub: true },
      },
    );
  });
}

/* ---------------------------------------------------------
   Counters
   --------------------------------------------------------- */
function initCounters() {
  document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
    const target = parseFloat(el.dataset.count || '0');
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    const state = { v: 0 };
    const render = () => (el.textContent = state.v.toFixed(decimals) + suffix);
    render();
    gsap.to(state, {
      v: target,
      duration: 2.2,
      ease: 'expo.out',
      onUpdate: render,
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
    });
  });
}

/* ---------------------------------------------------------
   Parallax media
   --------------------------------------------------------- */
function initParallax() {
  gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
    const amount = parseFloat(el.dataset.parallax || '12');
    gsap.fromTo(
      el,
      { yPercent: -amount },
      {
        yPercent: amount,
        ease: 'none',
        scrollTrigger: { trigger: el.parentElement || el, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
  });

  // Clip-path wipe for media frames
  gsap.utils.toArray<HTMLElement>('[data-wipe]').forEach((el) => {
    gsap.fromTo(
      el,
      { clipPath: 'inset(18% 12% 18% 12% round 28px)' },
      {
        clipPath: 'inset(0% 0% 0% 0% round 22px)',
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 35%', scrub: 0.6 },
      },
    );
  });
}

/* ---------------------------------------------------------
   Velocity-reactive marquees
   --------------------------------------------------------- */
function initMarquees() {
  document.querySelectorAll<HTMLElement>('[data-marquee]').forEach((root) => {
    const track = root.querySelector<HTMLElement>('[data-marquee-track]');
    if (!track) return;
    const base = parseFloat(root.dataset.speed || '40'); // px per second
    let direction = root.dataset.direction === 'right' ? 1 : -1;
    let x = 0;
    let boost = 0;
    let half = track.scrollWidth / 2;
    new ResizeObserver(() => (half = track.scrollWidth / 2)).observe(track);

    gsap.ticker.add((_t, delta) => {
      const velocity = window.__lenis?.velocity ?? 0;
      if (Math.abs(velocity) > 0.1) direction = velocity > 0 ? -1 : 1;
      boost += (Math.min(Math.abs(velocity) * 2.2, 40) - boost) * 0.08;
      const speed = reduced ? 0 : base + boost * 18;
      x += (direction * speed * delta) / 1000;
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      track.style.transform = `translate3d(${x}px,0,0) skewX(${(-direction * boost) / 6}deg)`;
    });
  });
}

/* ---------------------------------------------------------
   Magnetic elements + spotlight surfaces
   --------------------------------------------------------- */
function initPointerFx() {
  if (!finePointer) return;

  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    const strength = parseFloat(el.dataset.magnetic || '0.35');
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    });
    el.addEventListener('pointerleave', () => {
      xTo(0);
      yTo(0);
    });
  });

  document.querySelectorAll<HTMLElement>('[data-spotlight]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
    const max = parseFloat(el.dataset.tilt || '6');
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.8, ease: 'power3.out' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.8, ease: 'power3.out' });
    gsap.set(el, { transformPerspective: 1200 });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * max);
      rx(-((e.clientY - r.top) / r.height - 0.5) * max);
    });
    el.addEventListener('pointerleave', () => {
      rx(0);
      ry(0);
    });
  });
}

/* ---------------------------------------------------------
   Scroll progress + nav hide/show
   --------------------------------------------------------- */
function initChrome() {
  const bar = document.querySelector<HTMLElement>('[data-progress]');
  const nav = document.querySelector<HTMLElement>('[data-nav]');
  let lastY = window.scrollY;
  // On phones the nav stays visible: hiding it on scroll-down left no way to reach the menu.
  const phone = window.matchMedia('(max-width: 767px)');

  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate(self) {
      if (bar) bar.style.transform = `scaleX(${self.progress})`;
      if (!nav) return;
      const y = window.scrollY;
      nav.classList.toggle('is-scrolled', y > 40);
      if (!nav.classList.contains('is-open')) {
        nav.classList.toggle('is-hidden', !phone.matches && y > lastY && y > 400);
      }
      lastY = y;
    },
  });

  // Highlight the nav link of the section in view
  document.querySelectorAll<HTMLElement>('main section[id]').forEach((section) => {
    const link = document.querySelector<HTMLElement>(`[data-nav-link="${section.id}"]`);
    if (!link) return;
    ScrollTrigger.create({
      trigger: section,
      start: 'top 50%',
      end: 'bottom 50%',
      onToggle: ({ isActive }) => link.classList.toggle('is-active', isActive),
    });
  });
}

/* ---------------------------------------------------------
   Boot
   --------------------------------------------------------- */
export function initMotion() {
  initLenis();
  initChrome();
  initMarquees();
  initPointerFx();

  if (reduced) {
    window.__motionReady = true;
    document.documentElement.classList.add('motion-failed');
    document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
      const d = parseInt(el.dataset.decimals || '0', 10);
      el.textContent = parseFloat(el.dataset.count || '0').toFixed(d) + (el.dataset.suffix || '');
    });
    return;
  }

  initReveals();
  initScrubWords();
  initCounters();
  initParallax();

  // Fonts change line breaks: split once they're ready.
  document.fonts.ready.then(() => {
    initSplits();
    window.__motionReady = true;
    ScrollTrigger.refresh();
  });
  window.__motionReady = true;
}

export { gsap, ScrollTrigger, reduced, finePointer };
