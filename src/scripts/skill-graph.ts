// Skills as a small neural network.
// The markup is the plain list of skill areas (h3 + tool chips); this script lays the same
// elements out as a graph and draws the edges in an SVG behind them. Without JS the list
// stays as it is (grid on desktop, carousel on phones).
//
// - radial (>= 1024px): areas on an inner ring, tools on two outer rings in their area's
//   sector; a tool shared by two areas sits between them. Hover or focus an area to light
//   its tools; hover a tool to light its areas. Click pins the selection.
// - neuron (< 1024px): one area at a time, in the centre, with its tools on an arc above
//   and below it. Arrows, dots or a sideways swipe move to the next area. The other areas
//   are only transparent, so screen readers still read the whole list.

import { gsap, ScrollTrigger } from './motion';

type Area = { hub: HTMLElement; button: HTMLButtonElement; tools: Tool[]; hue: number };
type Tool = { el: HTMLElement; areas: Area[] };
type Edge = { path: SVGPathElement; area: Area; tool: Tool };
type Point = { x: number; y: number };

const SVG = 'http://www.w3.org/2000/svg';

export function initSkillGraph(root: HTMLElement, reduced: boolean) {
  const items = [...root.querySelectorAll<HTMLElement>(':scope > li')];
  if (!items.length) return;

  /* ---------- Model: areas, unique tools, edges ---------- */
  const tools = new Map<string, Tool>();
  const areas: Area[] = items.map((li, i) => {
    const hub = li.querySelector<HTMLElement>('h3')!;
    // The area title becomes a button: same text, now focusable and pressable.
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'graph-hub';
    button.setAttribute('aria-pressed', 'false');
    button.append(...hub.childNodes);
    hub.append(button);
    const hue = 190 + (i * 60) / Math.max(items.length - 1, 1); // cyan -> violet
    return { hub, button, tools: [], hue };
  });
  areas.forEach((area, i) => {
    items[i].querySelectorAll<HTMLElement>('.chip').forEach((chip) => {
      const key = chip.textContent!.trim().toLowerCase();
      let tool = tools.get(key);
      if (!tool) {
        tool = { el: chip, areas: [] };
        tools.set(key, tool);
      } else {
        // Same tool listed under another area: one node, two edges.
        chip.classList.add('graph-dup');
        chip.setAttribute('aria-hidden', 'true');
      }
      tool.areas.push(area);
      area.tools.push(tool);
    });
  });
  const toolList = [...tools.values()];

  const svg = document.createElementNS(SVG, 'svg');
  svg.classList.add('graph-edges');
  svg.setAttribute('aria-hidden', 'true');
  root.prepend(svg);
  const edges: Edge[] = [];
  areas.forEach((area) =>
    area.tools.forEach((tool) => {
      const path = document.createElementNS(SVG, 'path');
      path.style.setProperty('--hue', String(area.hue));
      svg.append(path);
      edges.push({ path, area, tool });
    }),
  );
  areas.forEach((a) => a.hub.style.setProperty('--hue', String(a.hue)));
  const setToolHue = (t: Tool, a: Area) => t.el.style.setProperty('--hue', String(a.hue));
  toolList.forEach((t) => setToolHue(t, t.areas[0]));

  /* ---------- Ring order: areas that share tools sit next to each other ---------- */
  const shared = (a: number, b: number) => areas[a].tools.filter((t) => areas[b].tools.includes(t)).length;
  const order = (() => {
    const n = areas.length;
    const ids = [...Array(n).keys()];
    let best = ids;
    let bestCost = Infinity;
    const permute = (rest: number[], acc: number[]) => {
      if (!rest.length) {
        let cost = 0;
        for (let i = 0; i < n; i++)
          for (let j = i + 1; j < n; j++) {
            const w = shared(acc[i], acc[j]);
            if (w) cost += w * Math.min(j - i, n - (j - i));
          }
        // Ties: keep the original order as much as possible.
        cost += acc.reduce((s, v, i) => s + Math.abs(v - i) * 0.001, 0);
        if (cost < bestCost) [best, bestCost] = [acc, cost];
        return;
      }
      rest.forEach((v, i) => permute([...rest.slice(0, i), ...rest.slice(i + 1)], [...acc, v]));
    };
    if (n <= 7) permute(ids.slice(1), [0]); // first area stays at the top
    return best;
  })();

  /* ---------- Positions (centres, in container px) ---------- */
  const wide = window.matchMedia('(min-width: 1024px)');
  let mode: 'radial' | 'neuron' = wide.matches ? 'radial' : 'neuron';
  const pos = new Map<HTMLElement, Point>();

  const place = (el: HTMLElement, x: number, y: number) => {
    pos.set(el, { x, y });
    el.style.left = `${x - el.offsetWidth / 2}px`;
    el.style.top = `${y - el.offsetHeight / 2}px`;
  };

  const layoutRadial = () => {
    const W = root.clientWidth;
    const H = Math.min(Math.max(W * 0.5, 560), 680);
    root.style.height = `${H}px`;
    const cx = W / 2;
    const cy = H / 2;
    const n = areas.length;
    const angleOf = new Map<Area, number>();
    order.forEach((ai, k) => angleOf.set(areas[ai], -Math.PI / 2 + (k * 2 * Math.PI) / n));

    areas.forEach((a) => {
      const t = angleOf.get(a)!;
      place(a.hub, cx + Math.cos(t) * W * 0.17, cy + Math.sin(t) * H * 0.24);
    });

    // Tools: own tools spread over the area's sector; shared tools at the mean angle.
    const sector = ((2 * Math.PI) / n) * 0.72;
    areas.forEach((a) => {
      const own = a.tools.filter((t) => t.areas.length === 1);
      const base = angleOf.get(a)!;
      own.forEach((tool, i) => {
        const f = own.length === 1 ? 0 : i / (own.length - 1) - 0.5;
        const t = base + f * sector * 0.8;
        const outer = i % 2 === 1;
        place(tool.el, cx + Math.cos(t) * W * (outer ? 0.43 : 0.335), cy + Math.sin(t) * H * (outer ? 0.45 : 0.39));
      });
    });
    toolList
      .filter((t) => t.areas.length > 1)
      .forEach((tool) => {
        const xs = tool.areas.map((a) => Math.cos(angleOf.get(a)!));
        const ys = tool.areas.map((a) => Math.sin(angleOf.get(a)!));
        const t = Math.atan2(ys.reduce((s, v) => s + v, 0), xs.reduce((s, v) => s + v, 0));
        place(tool.el, cx + Math.cos(t) * W * 0.3, cy + Math.sin(t) * H * 0.36);
      });
  };

  // Neuron: the area in the centre, its tools on two arcs (above and below), each arc laid
  // out like a centred row so chips never overlap; the middle of an arc sits further out.
  let current = 0; // index into `order`
  const layoutNeuron = () => {
    const W = root.clientWidth;
    const H = 300;
    root.style.height = `${H}px`;
    const cx = W / 2;
    const cy = H / 2;
    const area = areas[order[current]];
    place(area.hub, cx, cy);
    const list = area.tools;
    const top = list.slice(0, Math.ceil(list.length / 2));
    const bottom = list.slice(top.length);
    const row = (row: Tool[], dir: -1 | 1) => {
      const gap = 10;
      const widths = row.map((t) => t.el.offsetWidth);
      const total = widths.reduce((s, w) => s + w, 0) + gap * (row.length - 1);
      let x = cx - total / 2;
      row.forEach((t, i) => {
        const mid = x + widths[i] / 2;
        const bend = 1 - Math.min(Math.abs(mid - cx) / (W / 2), 1); // 1 in the middle
        place(t.el, mid, cy + dir * (78 + 30 * bend));
        x += widths[i] + gap;
      });
    };
    row(top, -1);
    row(bottom, 1);
    list.forEach((t) => setToolHue(t, area));
  };

  const clearPositions = () => {
    root.style.height = '';
    pos.clear();
    [...areas.map((a) => a.hub), ...toolList.map((t) => t.el)].forEach((el) => {
      el.style.left = '';
      el.style.top = '';
    });
  };

  const drawEdges = () => {
    svg.setAttribute('viewBox', `0 0 ${root.clientWidth} ${root.clientHeight}`);
    const cx = root.clientWidth / 2;
    const cy = root.clientHeight / 2;
    edges.forEach(({ path, area, tool }) => {
      const a = pos.get(area.hub);
      const b = pos.get(tool.el);
      if (!a || !b) {
        path.removeAttribute('d');
        return;
      }
      // Bend slightly towards (radial) or away from (neuron) the centre, like a synapse.
      const k = mode === 'radial' ? 0.18 : -0.12;
      const mx = (a.x + b.x) / 2 + (cx - (a.x + b.x) / 2) * k;
      const my = (a.y + b.y) / 2 + (cy - (a.y + b.y) / 2) * k;
      path.setAttribute('d', `M${a.x},${a.y} Q${mx},${my} ${b.x},${b.y}`);
    });
  };

  /* ---------- Selection ---------- */
  let pinned: Area | null = null;
  let hovered: Area | null = null;
  let hoveredTool: Tool | null = null;

  const render = () => {
    const area = mode === 'neuron' ? areas[order[current]] : (hovered ?? pinned);
    const onAreas = new Set<Area>(mode === 'radial' && hoveredTool ? hoveredTool.areas : area ? [area] : []);
    const onTools = new Set<Tool>(mode === 'radial' && hoveredTool ? [hoveredTool] : area ? area.tools : []);
    root.classList.toggle('has-focus', onAreas.size > 0);
    areas.forEach((a) => {
      a.hub.classList.toggle('is-on', onAreas.has(a));
      a.button.setAttribute('aria-pressed', String(a === (mode === 'neuron' ? area : pinned)));
      // Neuron: the hidden areas' buttons are out of the tab order.
      if (mode === 'neuron' && a !== area) a.button.tabIndex = -1;
      else a.button.removeAttribute('tabindex');
    });
    toolList.forEach((t) => t.el.classList.toggle('is-on', onTools.has(t)));
    edges.forEach((e) => e.path.classList.toggle('is-on', onAreas.has(e.area) && onTools.has(e.tool)));
    dots.forEach((d, i) => d.setAttribute('aria-current', String(i === current)));
  };

  areas.forEach((a) => {
    a.button.addEventListener('click', () => {
      if (mode !== 'radial') return;
      pinned = pinned === a ? null : a;
      render();
    });
    a.button.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || mode !== 'radial') return;
      hovered = a;
      render();
    });
    a.button.addEventListener('pointerleave', () => {
      hovered = null;
      render();
    });
    a.button.addEventListener('focus', () => {
      if (mode !== 'radial' || !a.button.matches(':focus-visible')) return;
      hovered = a;
      render();
    });
    a.button.addEventListener('blur', () => {
      hovered = null;
      render();
    });
  });
  toolList.forEach((t) => {
    t.el.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || mode !== 'radial') return;
      hoveredTool = t;
      render();
    });
    t.el.addEventListener('pointerleave', () => {
      hoveredTool = null;
      render();
    });
  });

  /* ---------- Neuron navigation: arrows, dots, swipe ---------- */
  const nav = document.createElement('div');
  nav.className = 'graph-nav';
  const arrow = (label: string, glyph: string) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'graph-arrow';
    b.setAttribute('aria-label', label);
    b.textContent = glyph;
    return b;
  };
  const prev = arrow('Previous skill area', '←');
  const next = arrow('Next skill area', '→');
  const dotsWrap = document.createElement('div');
  dotsWrap.className = 'graph-dots';
  const dots = order.map((ai, k) => {
    const d = document.createElement('button');
    d.type = 'button';
    d.className = 'graph-dot';
    d.setAttribute('aria-label', areas[ai].button.textContent!.trim());
    d.addEventListener('click', () => go(k));
    dotsWrap.append(d);
    return d;
  });
  nav.append(prev, dotsWrap, next);
  root.after(nav);

  const go = (k: number) => {
    if (mode !== 'neuron') return;
    const n = order.length;
    current = ((k % n) + n) % n;
    layoutNeuron();
    drawEdges();
    render();
    if (!reduced) {
      const area = areas[order[current]];
      gsap.fromTo(
        [area.hub, ...area.tools.map((t) => t.el)],
        { autoAlpha: 0, scale: 0.7 },
        { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'back.out(1.7)', stagger: 0.04, clearProps: 'opacity,visibility,transform' },
      );
      gsap.fromTo(svg, { opacity: 0 }, { opacity: 1, duration: 0.5, delay: 0.1, clearProps: 'opacity' });
    }
  };
  prev.addEventListener('click', () => go(current - 1));
  next.addEventListener('click', () => go(current + 1));

  let swipe: { x: number; y: number } | null = null;
  root.addEventListener('pointerdown', (e) => {
    if (mode === 'neuron') swipe = { x: e.clientX, y: e.clientY };
  });
  root.addEventListener('pointerup', (e) => {
    if (!swipe) return;
    const dx = e.clientX - swipe.x;
    const dy = e.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) go(current + (dx < 0 ? 1 : -1));
  });
  root.addEventListener('pointercancel', () => (swipe = null));

  /* ---------- Mode switching and resizing ---------- */
  const apply = () => {
    mode = wide.matches ? 'radial' : 'neuron';
    root.classList.add('is-graph');
    root.classList.toggle('is-radial', mode === 'radial');
    root.classList.toggle('is-neuron', mode === 'neuron');
    clearPositions();
    if (mode === 'radial') layoutRadial();
    else layoutNeuron();
    drawEdges();
    render();
    ScrollTrigger.refresh();
  };
  apply();
  wide.addEventListener('change', apply);
  let frame = 0;
  let lastWidth = root.clientWidth;
  new ResizeObserver(() => {
    if (root.clientWidth === lastWidth) return; // height changes are our own
    lastWidth = root.clientWidth;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(apply);
  }).observe(root);
  document.fonts?.ready.then(apply);

  /* ---------- Entrance ---------- */
  if (!reduced) {
    const visible = () =>
      mode === 'radial'
        ? [...areas.map((a) => a.hub), ...toolList.map((t) => t.el)]
        : [areas[order[current]].hub, ...areas[order[current]].tools.map((t) => t.el)];
    ScrollTrigger.create({
      trigger: root,
      start: 'top 80%',
      once: true,
      onEnter: () => {
        gsap.fromTo(
          visible(),
          { autoAlpha: 0, scale: 0.6 },
          {
            autoAlpha: 1,
            scale: 1,
            duration: 0.7,
            ease: 'back.out(1.6)',
            stagger: 0.03,
            clearProps: 'opacity,visibility,transform',
          },
        );
        gsap.fromTo(svg, { opacity: 0 }, { opacity: 1, duration: 1.2, delay: 0.3, clearProps: 'opacity' });
      },
    });
  }
}
