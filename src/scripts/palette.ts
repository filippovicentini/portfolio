/** Command palette (Ctrl/Cmd + K): fuzzy-ish filtering and keyboard navigation. */
export function initPalette() {
  const dialog = document.querySelector<HTMLDialogElement>('[data-palette]');
  if (!dialog) return;
  const input = dialog.querySelector<HTMLInputElement>('input')!;
  const empty = dialog.querySelector<HTMLElement>('[data-palette-empty]')!;
  const items = Array.from(dialog.querySelectorAll<HTMLAnchorElement>('[data-palette-item]'));
  const groups = Array.from(dialog.querySelectorAll<HTMLElement>('[data-palette-group]'));
  let active = 0;

  const visible = () => items.filter((i) => !i.hidden);

  const setActive = (index: number) => {
    const list = visible();
    if (!list.length) return;
    active = (index + list.length) % list.length;
    items.forEach((i) => i.classList.remove('is-active'));
    list[active].classList.add('is-active');
    list[active].scrollIntoView({ block: 'nearest' });
  };

  const filter = () => {
    const q = input.value.trim().toLowerCase();
    const terms = q.split(/\s+/).filter(Boolean);
    items.forEach((item) => {
      const hay = `${item.textContent} ${item.dataset.keywords || ''}`.toLowerCase();
      item.hidden = !terms.every((t) => hay.includes(t));
    });
    groups.forEach((g) => (g.hidden = !g.querySelector('[data-palette-item]:not([hidden])')));
    empty.hidden = visible().length > 0;
    setActive(0);
  };

  const open = () => {
    if (dialog.open) return;
    input.value = '';
    filter();
    dialog.showModal();
    window.__lenis?.stop();
    requestAnimationFrame(() => input.focus());
  };
  const close = () => {
    if (!dialog.open) return;
    dialog.classList.add('is-closing');
    setTimeout(() => {
      dialog.classList.remove('is-closing');
      dialog.close();
    }, 180);
  };
  dialog.addEventListener('close', () => window.__lenis?.start());

  document.querySelectorAll('[data-palette-open]').forEach((b) => b.addEventListener('click', open));
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) close();
  });
  input.addEventListener('input', filter);
  items.forEach((item, i) => {
    item.addEventListener('pointermove', () => setActive(visible().indexOf(items[i])));
    item.addEventListener('click', () => close());
  });

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      dialog.open ? close() : open();
      return;
    }
    if (!dialog.open) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive(active + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(active - 1);
    } else if (e.key === 'Enter') {
      const target = visible()[active];
      if (target) {
        e.preventDefault();
        target.click();
      }
    }
  });

  // Show the right modifier key
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  document.querySelectorAll('[data-mod-key]').forEach((el) => (el.textContent = isMac ? '⌘' : 'Ctrl'));
}
