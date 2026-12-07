import * as THREE from 'three';

/**
 * Hero visual: a 3D multilayer neural network.
 * Pulses travel forward along the edges layer by layer (a "forward pass"),
 * neurons light up when a pulse reaches them, and the pointer excites
 * the neurons closest to it. Scroll progress rotates and dollies the scene.
 */

type Options = {
  canvas: HTMLCanvasElement;
  host: HTMLElement;
  reduced: boolean;
  getScroll?: () => number; // 0..1 progress of the hero leaving the viewport
};

const LAYERS = [8, 14, 20, 22, 18, 12, 5];
const SPAN = 15; // total depth along X
const PULSES = 90;
const DUST = 1400;

const C1 = new THREE.Color('#8b9cff');
const C2 = new THREE.Color('#5ee0ff');
const C3 = new THREE.Color('#c9a8ff');

const nodeVert = /* glsl */ `
  attribute float aSize;
  attribute float aAct;
  attribute vec3 aColor;
  attribute float aSeed;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uFade;
  varying vec3 vColor;
  varying float vAct;
  void main() {
    vec3 p = position;
    p.y += sin(uTime * 0.6 + aSeed * 6.2831) * 0.08;
    p.z += cos(uTime * 0.5 + aSeed * 4.0) * 0.08;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float s = aSize * (1.0 + aAct * 1.6);
    gl_PointSize = s * uPixelRatio * (22.0 / -mv.z);
    vColor = aColor;
    vAct = aAct * uFade;
  }
`;

const nodeFrag = /* glsl */ `
  uniform float uFade;
  varying vec3 vColor;
  varying float vAct;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    float core = smoothstep(0.16, 0.0, d);
    float glow = smoothstep(0.5, 0.0, d) * 0.45;
    vec3 col = mix(vColor, vec3(1.0), core * 0.55 + vAct * 0.5);
    float a = (core + glow) * (0.55 + vAct * 0.9) * uFade;
    if (a < 0.01) discard;
    gl_FragColor = vec4(col * (1.0 + vAct * 1.5), a);
  }
`;

const lineVert = /* glsl */ `
  attribute float aAlpha;
  attribute vec3 aColor;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    vAlpha = aAlpha;
    vColor = aColor;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const lineFrag = /* glsl */ `
  uniform float uFade;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    gl_FragColor = vec4(vColor, vAlpha * uFade);
  }
`;

const dustVert = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vTw;
  void main() {
    vec3 p = position;
    p.x += sin(uTime * 0.05 + aSeed * 30.0) * 0.6;
    p.y += mod(uTime * (0.08 + aSeed * 0.12) + aSeed * 40.0, 24.0) - 12.0;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (1.0 + aSeed * 2.2) * uPixelRatio * (14.0 / -mv.z);
    vTw = 0.35 + 0.65 * abs(sin(uTime * (0.4 + aSeed) + aSeed * 50.0));
  }
`;

const dustFrag = /* glsl */ `
  uniform float uFade;
  varying float vTw;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * 0.55 * vTw * uFade;
    gl_FragColor = vec4(0.72, 0.8, 1.0, a);
  }
`;

function rand(seed: number) {
  // Deterministic PRNG so the network looks the same on every visit.
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export function createNeuralScene({ canvas, host, reduced, getScroll }: Options) {
  const rnd = rand(7);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  const pixelRatio = Math.min(window.devicePixelRatio, 1.75);
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 21);

  const root = new THREE.Group();
  const net = new THREE.Group();
  root.add(net);
  scene.add(root);

  /* ---------- Nodes ---------- */
  type Node = { pos: THREE.Vector3; layer: number; out: number[] };
  const nodes: Node[] = [];
  const layerStart: number[] = [];
  LAYERS.forEach((count, l) => {
    layerStart.push(nodes.length);
    const x = -SPAN / 2 + (SPAN * l) / (LAYERS.length - 1);
    const radius = 0.55 * Math.sqrt(count) + 0.4;
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const r = radius * Math.sqrt((i + 0.5) / count);
      const a = i * golden + l * 0.7;
      nodes.push({
        pos: new THREE.Vector3(x + (rnd() - 0.5) * 0.5, Math.cos(a) * r * 1.25, Math.sin(a) * r),
        layer: l,
        out: [],
      });
    }
  });

  const nodeCount = nodes.length;
  const nodeGeo = new THREE.BufferGeometry();
  const nPos = new Float32Array(nodeCount * 3);
  const nSize = new Float32Array(nodeCount);
  const nAct = new Float32Array(nodeCount);
  const nCol = new Float32Array(nodeCount * 3);
  const nSeed = new Float32Array(nodeCount);
  const tmpColor = new THREE.Color();
  nodes.forEach((n, i) => {
    n.pos.toArray(nPos, i * 3);
    const t = n.layer / (LAYERS.length - 1);
    tmpColor.copy(C1).lerp(C2, t);
    if (n.layer === 0 || n.layer === LAYERS.length - 1) tmpColor.lerp(C3, 0.25);
    tmpColor.toArray(nCol, i * 3);
    nSize[i] = 3.2 + rnd() * 1.6 + (n.layer === LAYERS.length - 1 ? 1.6 : 0);
    nSeed[i] = rnd();
  });
  nodeGeo.setAttribute('position', new THREE.BufferAttribute(nPos, 3));
  nodeGeo.setAttribute('aSize', new THREE.BufferAttribute(nSize, 1));
  const actAttr = new THREE.BufferAttribute(nAct, 1);
  actAttr.setUsage(THREE.DynamicDrawUsage);
  nodeGeo.setAttribute('aAct', actAttr);
  nodeGeo.setAttribute('aColor', new THREE.BufferAttribute(nCol, 3));
  nodeGeo.setAttribute('aSeed', new THREE.BufferAttribute(nSeed, 1));

  const uniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: pixelRatio },
    uFade: { value: 1 },
  };

  const nodeMat = new THREE.ShaderMaterial({
    vertexShader: nodeVert,
    fragmentShader: nodeFrag,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  net.add(new THREE.Points(nodeGeo, nodeMat));

  /* ---------- Edges (each node → 3-4 nodes of the next layer) ---------- */
  type Edge = { a: number; b: number };
  const edges: Edge[] = [];
  for (let l = 0; l < LAYERS.length - 1; l++) {
    const from = layerStart[l];
    const to = layerStart[l + 1];
    for (let i = from; i < from + LAYERS[l]; i++) {
      // Prefer spatially close targets, like a learned sparse connectivity
      const candidates = Array.from({ length: LAYERS[l + 1] }, (_, k) => to + k).sort(
        (p, q) => nodes[i].pos.distanceToSquared(nodes[p].pos) - nodes[i].pos.distanceToSquared(nodes[q].pos),
      );
      const k = 3 + Math.floor(rnd() * 2);
      for (let c = 0; c < k; c++) {
        const target = candidates[Math.min(candidates.length - 1, c * 2 + Math.floor(rnd() * 2))];
        if (nodes[i].out.some((e) => edges[e].b === target)) continue;
        nodes[i].out.push(edges.length);
        edges.push({ a: i, b: target });
      }
    }
  }

  const lineGeo = new THREE.BufferGeometry();
  const lPos = new Float32Array(edges.length * 6);
  const lAlpha = new Float32Array(edges.length * 2);
  const lCol = new Float32Array(edges.length * 6);
  edges.forEach((e, i) => {
    nodes[e.a].pos.toArray(lPos, i * 6);
    nodes[e.b].pos.toArray(lPos, i * 6 + 3);
    lAlpha[i * 2] = lAlpha[i * 2 + 1] = 0.07;
    nCol.slice(e.a * 3, e.a * 3 + 3).forEach((v, k) => (lCol[i * 6 + k] = v));
    nCol.slice(e.b * 3, e.b * 3 + 3).forEach((v, k) => (lCol[i * 6 + 3 + k] = v));
  });
  lineGeo.setAttribute('position', new THREE.BufferAttribute(lPos, 3));
  const lineAlphaAttr = new THREE.BufferAttribute(lAlpha, 1);
  lineAlphaAttr.setUsage(THREE.DynamicDrawUsage);
  lineGeo.setAttribute('aAlpha', lineAlphaAttr);
  lineGeo.setAttribute('aColor', new THREE.BufferAttribute(lCol, 3));
  const lineMat = new THREE.ShaderMaterial({
    vertexShader: lineVert,
    fragmentShader: lineFrag,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  net.add(new THREE.LineSegments(lineGeo, lineMat));
  const edgeHeat = new Float32Array(edges.length);

  /* ---------- Pulses travelling forward ---------- */
  type Pulse = { edge: number; t: number; speed: number };
  const startEdge = () => {
    const n = layerStart[0] + Math.floor(rnd() * LAYERS[0]);
    const out = nodes[n].out;
    return out[Math.floor(rnd() * out.length)];
  };
  const pulses: Pulse[] = Array.from({ length: PULSES }, () => ({
    edge: Math.floor(rnd() * edges.length),
    t: rnd(),
    speed: 0.55 + rnd() * 0.7,
  }));
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(PULSES * 3);
  const pSize = new Float32Array(PULSES).fill(2.6);
  const pAct = new Float32Array(PULSES).fill(1);
  const pCol = new Float32Array(PULSES * 3);
  const pSeed = new Float32Array(PULSES);
  for (let i = 0; i < PULSES; i++) {
    (i % 3 === 0 ? C3 : C2).toArray(pCol, i * 3);
  }
  const pPosAttr = new THREE.BufferAttribute(pPos, 3);
  pPosAttr.setUsage(THREE.DynamicDrawUsage);
  pGeo.setAttribute('position', pPosAttr);
  pGeo.setAttribute('aSize', new THREE.BufferAttribute(pSize, 1));
  pGeo.setAttribute('aAct', new THREE.BufferAttribute(pAct, 1));
  pGeo.setAttribute('aColor', new THREE.BufferAttribute(pCol, 3));
  pGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeed, 1));
  net.add(new THREE.Points(pGeo, nodeMat));

  /* ---------- Ambient dust ---------- */
  const dustGeo = new THREE.BufferGeometry();
  const dPos = new Float32Array(DUST * 3);
  const dSeed = new Float32Array(DUST);
  for (let i = 0; i < DUST; i++) {
    dPos[i * 3] = (rnd() - 0.5) * 46;
    dPos[i * 3 + 1] = (rnd() - 0.5) * 24;
    dPos[i * 3 + 2] = (rnd() - 0.5) * 22 - 4;
    dSeed[i] = rnd();
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(dSeed, 1));
  const dustMat = new THREE.ShaderMaterial({
    vertexShader: dustVert,
    fragmentShader: dustFrag,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  scene.add(new THREE.Points(dustGeo, dustMat));

  /* ---------- Layout / resize ---------- */
  let width = 1;
  let height = 1;
  let compact = false;
  const resize = () => {
    width = host.clientWidth;
    height = host.clientHeight;
    compact = width < 900;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    root.position.x = compact ? 0 : 4.2;
    root.position.y = compact ? 2.2 : 0;
    const s = compact ? Math.min(0.62, width / 700) : 1;
    root.scale.setScalar(s);
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  /* ---------- Pointer ---------- */
  const pointer = new THREE.Vector2(0, 0);
  const pointerTarget = new THREE.Vector2(0, 0);
  let pointerActive = false;
  const onPointer = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    pointerTarget.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
    pointerActive = true;
  };
  window.addEventListener('pointermove', onPointer, { passive: true });

  /* ---------- Loop ---------- */
  const projected = new THREE.Vector3();
  const world = new THREE.Vector3();
  const clock = new THREE.Clock();
  let running = false;
  let raf = 0;

  const step = (dt: number, time: number) => {
    uniforms.uTime.value = time;
    pointer.lerp(pointerTarget, 0.06);

    const scroll = getScroll ? getScroll() : 0;
    uniforms.uFade.value = 1 - scroll * 0.75;

    net.rotation.y = Math.sin(time * 0.12) * 0.3 - 0.45 + pointer.x * 0.25 + scroll * 1.4;
    net.rotation.x = Math.sin(time * 0.09) * 0.08 - pointer.y * 0.18 + scroll * 0.25;
    camera.position.z = 21 - scroll * 6;
    camera.position.y = -scroll * 2;
    camera.lookAt(0, 0, 0);

    // Decay activations and edge heat
    for (let i = 0; i < nodeCount; i++) nAct[i] *= Math.pow(0.04, dt);
    for (let i = 0; i < edges.length; i++) edgeHeat[i] *= Math.pow(0.08, dt);

    // Pointer excites the nearest neurons (screen space)
    if (pointerActive) {
      net.updateMatrixWorld();
      for (let i = 0; i < nodeCount; i++) {
        world.fromArray(nPos, i * 3).applyMatrix4(net.matrixWorld);
        projected.copy(world).project(camera);
        const dx = (projected.x - pointer.x) * camera.aspect;
        const dy = projected.y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 0.02) nAct[i] = Math.max(nAct[i], 1 - d2 / 0.02);
      }
    }

    // Advance pulses
    for (let i = 0; i < PULSES; i++) {
      const p = pulses[i];
      p.t += dt * p.speed;
      if (p.t >= 1) {
        const arrived = edges[p.edge].b;
        nAct[arrived] = Math.min(1, nAct[arrived] + 0.65);
        const out = nodes[arrived].out;
        p.edge = out.length ? out[Math.floor(Math.random() * out.length)] : startEdge();
        if (!out.length) nAct[edges[p.edge].a] = Math.min(1, nAct[edges[p.edge].a] + 0.5);
        p.t = 0;
      }
      const e = edges[p.edge];
      edgeHeat[p.edge] = 1;
      const ia = e.a * 3;
      const ib = e.b * 3;
      const k = p.t * p.t * (3 - 2 * p.t);
      pPos[i * 3] = nPos[ia] + (nPos[ib] - nPos[ia]) * k;
      pPos[i * 3 + 1] = nPos[ia + 1] + (nPos[ib + 1] - nPos[ia + 1]) * k;
      pPos[i * 3 + 2] = nPos[ia + 2] + (nPos[ib + 2] - nPos[ia + 2]) * k;
    }

    for (let i = 0; i < edges.length; i++) {
      const a = 0.06 + edgeHeat[i] * 0.32;
      lAlpha[i * 2] = a;
      lAlpha[i * 2 + 1] = a;
    }

    actAttr.needsUpdate = true;
    pPosAttr.needsUpdate = true;
    lineAlphaAttr.needsUpdate = true;
    renderer.render(scene, camera);
  };

  const loop = () => {
    const dt = Math.min(clock.getDelta(), 0.05);
    step(dt, clock.elapsedTime);
    raf = requestAnimationFrame(loop);
  };

  const start = () => {
    if (running || reduced) return;
    running = true;
    clock.getDelta();
    raf = requestAnimationFrame(loop);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  if (reduced) {
    // Static composition: pre-warm the pulses for a lit, frozen frame
    for (let i = 0; i < 120; i++) step(1 / 30, i / 30);
  } else {
    // Pause when off-screen or the tab is hidden
    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting && !document.hidden ? start() : stop()));
    io.observe(host);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    start();
  }

  return {
    destroy() {
      stop();
      ro.disconnect();
      window.removeEventListener('pointermove', onPointer);
      renderer.dispose();
    },
  };
}
