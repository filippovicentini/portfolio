// Phone carousels: light up the dot of the card in view.
export function syncCarouselDots(scroller: HTMLElement | null, dotsRoot: Element | null) {
  if (!scroller || !dotsRoot) return;
  const dots = dotsRoot.querySelectorAll<HTMLElement>('span');
  if (!dots.length) return;
  let frame = 0;
  const update = () => {
    const items = scroller.children;
    const step = items.length > 1 ? (items[1] as HTMLElement).offsetLeft - (items[0] as HTMLElement).offsetLeft : 1;
    const atEnd = scroller.scrollLeft >= scroller.scrollWidth - scroller.clientWidth - 2;
    const active = atEnd ? dots.length - 1 : Math.round(scroller.scrollLeft / step);
    dots.forEach((d, i) => d.classList.toggle('is-active', i === active));
  };
  scroller.addEventListener(
    'scroll',
    () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    },
    { passive: true },
  );
}
