import {
  Color,
  DataTexture,
  DirectionalLight,
  Euler,
  NeutralToneMapping,
  PerspectiveCamera,
  PMREMGenerator,
  Quaternion,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  WebGLRenderer,
  type Texture,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import Lenis from 'lenis';
import {
  createPhoneMaker,
  PHONE_HEIGHT,
  PIXEL_FINISHES,
  type PixelFinish,
  type Phone,
} from './pixel-model';

/**
 * One phone follows the home page: it moves between sections, changes screen and finish,
 * turns into a ring of six in the Ring section, and returns for the closing call to action.
 * Section positions are read by element id (see SECTION_IDS), so those ids are load-bearing.
 */

const SCREENS = ['home', 'bus', 'academics', 'calendar', 'cover', 'notices'] as const;
type ScreenName = (typeof SCREENS)[number];

/** Accents the widgets around the phone take from it, as --acc / --acc2. */
const ACCENTS: Record<PixelFinish, { acc: string; ink: string }> = {
  obsidian: { acc: '#101816', ink: '#101816' },
  fog: { acc: '#45C2A8', ink: '#0E6B5C' },
  olive: { acc: '#8C9178', ink: '#565B41' },
  canyon: { acc: '#E2705C', ink: '#A63C2A' },
};

const RING: Array<[PixelFinish, ScreenName]> = [
  ['obsidian', 'home'],
  ['canyon', 'bus'],
  ['fog', 'academics'],
  ['olive', 'calendar'],
  ['canyon', 'cover'],
  ['fog', 'notices'],
];

const SECTION_IDS = [
  'hero',
  'hero-btns',
  'glance',
  'cards',
  'bento',
  'bento-stage',
  'bento-home',
  'bento-slot',
  'goals-stack',
  'goal-card-1',
  'goal-card-2',
  'goal-card-3',
  'moves',
  'ring',
  'cta',
] as const;
type SectionId = (typeof SECTION_IDS)[number];

const MAX_SPAN = 1440;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const rad = (d: number) => (d * Math.PI) / 180;

const VERTEX = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
// cross-fade between two screens with a slight zoom, plus a soft sheen that follows the turn
const FRAGMENT = `uniform sampler2D a,b;uniform float m,sh;varying vec2 vUv;
void main(){float e=m*m*(3.-2.*m);
vec2 ua=(vUv-.5)*(1.-e*.06)+.5;vec2 ub=(vUv-.5)*(1.+(1.-e)*.06)+.5;
vec3 c=mix(texture2D(a,ua).rgb,texture2D(b,ub).rgb,e);
float g=1.-abs(vUv.x*.7+vUv.y*.7-sh)*2.6;c+=clamp(g,0.,1.)*.045;
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`;

type Pose = { x: number; y: number; s: number; rx: number; ry: number; rz: number };
type Key = {
  at: number;
  pose: Pose;
  screen: ScreenName;
  finish: PixelFinish;
  mode: 'ease' | 'linear' | 'step';
};
const AXES = ['x', 'y', 's', 'rx', 'ry', 'rz'] as const;

type Device = Phone & { screen: ShaderMaterial };

export async function startPhoneScene(
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
  onReady: () => void,
) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const onAbort = (fn: () => void) => signal.addEventListener('abort', fn, { once: true });

  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  // resolution adapts to the device: starts at max and steps down when frames run slow
  const ratioMax = Math.min(window.devicePixelRatio || 1, window.innerWidth > 1800 ? 1.25 : 1.5);
  const ratioMin = Math.max(0.75, ratioMax * 0.67);
  let ratio = ratioMax;
  renderer.setPixelRatio(ratio);
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const camera = new PerspectiveCamera(24, 1, 0.01, 30);
  camera.position.set(0, 0, 1.6);
  /** World height of the viewport, so poses can be written as fractions of it. */
  const H = 2 * 1.6 * Math.tan(rad(12));
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.95;
  const key = new DirectionalLight(0xffffff, 1.5);
  key.position.set(1.2, 2, 2.4);
  const rim = new DirectionalLight(0xffffff, 1.1);
  rim.position.set(-2, 0.6, -1.4);
  scene.add(key, rim);
  onAbort(() => {
    pmrem.dispose();
    renderer.dispose();
  });

  /* ---------- assets ---------- */
  const blank = new DataTexture(new Uint8Array([244, 246, 245, 255]), 1, 1);
  blank.needsUpdate = true;
  const loader = new TextureLoader();
  const loadScreen = async (name: ScreenName): Promise<[ScreenName, Texture]> => {
    const t = await loader.loadAsync(`/brand/screens/${name}.webp`).catch(() => blank);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    renderer.initTexture(t); // upload now, not on the frame the screen first appears
    return [name, t];
  };
  const loaded = await Promise.all(SCREENS.map(loadScreen));
  if (signal.aborted) return;
  const textures = Object.fromEntries(loaded) as Record<ScreenName, Texture>;

  const makePhone = createPhoneMaker();
  const makeDevice = (name: ScreenName): Device => {
    const t = textures[name];
    const screen = new ShaderMaterial({
      uniforms: { a: { value: t }, b: { value: t }, m: { value: 0 }, sh: { value: 0.5 } },
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      toneMapped: false,
    });
    return { ...makePhone(screen), screen };
  };
  const paintFinish = (d: Device, f: PixelFinish) => {
    const { back, frame, polish } = PIXEL_FINISHES[f];
    d.paint(new Color(back), new Color(frame), polish);
  };

  const main = makeDevice('home');
  paintFinish(main, 'obsidian');
  scene.add(main.root);
  const ring = RING.map(([finish, screen]) => {
    const d = makeDevice(screen);
    paintFinish(d, finish);
    scene.add(d.root);
    return d;
  });
  renderer.compile(scene, camera);
  ring.forEach((d) => (d.root.visible = false));

  /* ---------- scroll keyframes ---------- */
  let keys: Key[] = [];
  let ringRange: [number, number] = [0, 1];
  let bentoRange: [number, number] = [0, 0];
  let els: Record<SectionId, HTMLElement> | null = null;
  let needRender = true;
  const absTop = (el: Element) => el.getBoundingClientRect().top + window.scrollY;
  let watched: Array<[HTMLElement, number]> = [];

  const build = () => {
    const found = Object.fromEntries(SECTION_IDS.map((id) => [id, document.getElementById(id)]));
    els = Object.values(found).every(Boolean) ? (found as Record<SectionId, HTMLElement>) : null;
    if (!els) return;
    const e = els;
    const vh = window.innerHeight;
    watched = [e.glance, e.bento, e.moves, e.ring, e.cta].map((el) => [el, absTop(el)]);
    const centre = (el: HTMLElement) => absTop(el) + el.offsetHeight / 2 - vh / 2;
    const pin = (el: HTMLElement, p: number) => absTop(el) + p * (el.offsetHeight - vh);
    ringRange = [pin(e.ring, 0), pin(e.ring, 1)];

    // sticky cards: natural tops, measured with sticky switched off for a moment
    const [, g1, g2] = [e['goal-card-1'], e['goal-card-2'], e['goal-card-3']].map((el) => {
      const stick = parseFloat(getComputedStyle(el).top) || 0;
      const prev = el.style.position;
      el.style.position = 'relative';
      const top = absTop(el);
      el.style.position = prev;
      return top - stick;
    });

    const end = document.documentElement.scrollHeight - vh;
    const ctaC = centre(e.cta);
    const up = (end - ctaC) / vh;
    const heroS = 0.72;
    const heroY =
      0.5 -
      (absTop(e['hero-btns']) + e['hero-btns'].offsetHeight + Math.min(64, vh * 0.07)) / vh -
      heroS / 2;
    bentoRange = [pin(e.bento, 0), pin(e.bento, 1)];
    const slot = e['bento-slot'];
    const slotTop = slot.getBoundingClientRect().top - e['bento-stage'].getBoundingClientRect().top;
    const bentoS = slot.offsetHeight / vh;
    const bentoY = 0.5 - (slotTop + slot.offsetHeight / 2) / vh;
    const slotBox = slot.getBoundingClientRect();
    // the canvas can be narrower than the window (scrollbar gutter), so measure against it
    const width = canvas.clientWidth;
    const bentoX =
      (((slotBox.left + slotBox.width / 2) / width - 0.5) * window.innerWidth) /
      Math.min(window.innerWidth, MAX_SPAN);
    const stackEnd = absTop(e['goals-stack']) + e['goals-stack'].offsetHeight;
    const hold = Math.max(g2 + vh * 0.2, stackEnd - vh * 0.28);
    const leave = Math.max(hold + vh * 0.2, Math.min(hold + vh * 0.45, pin(e.moves, 0.05) - 10));

    const p = (x: number, y: number, s: number, ry: number, rx = 0, rz = 0): Pose => ({
      x,
      y,
      s,
      rx,
      ry,
      rz,
    });
    const k = (
      at: number,
      pose: Pose,
      screen: ScreenName,
      finish: PixelFinish,
      mode: Key['mode'] = 'ease',
    ): Key => ({ at, pose, screen, finish, mode });
    const left = p(-0.2, 0, 0.74, 360);
    const bento = p(bentoX, bentoY, bentoS, 720);
    const goals = p(-0.22, -0.01, 0.72, 1080);
    const moves = p(0.27, 0.03, 0.7, 1440);
    const ringPose = p(0, 0, 0.46, 1800);
    keys = [
      k(0, p(0, heroY, heroS, 0), 'home', 'obsidian'),
      k(e.hero.offsetHeight * 0.5, p(0.08, -0.08, 0.78, -14, 4, 3), 'home', 'obsidian'),
      k(centre(e.glance) - vh * 0.1, p(0.2, 0, 0.74, 0), 'academics', 'obsidian'),
      k(centre(e.glance) + vh * 0.1, p(0.2, 0, 0.74, 0), 'academics', 'obsidian'),
      k(centre(e.cards) - vh * 0.1, left, 'bus', 'olive'),
      k(pin(e.bento, 0) - vh * 0.32, left, 'bus', 'olive'),
      k(pin(e.bento, 0), bento, 'home', 'fog'),
      k(pin(e.bento, 1), bento, 'home', 'fog'),
      k(pin(e.bento, 1) + vh * 0.35, goals, 'calendar', 'canyon'),
      k(g1 - vh * 0.15, goals, 'calendar', 'canyon'),
      k(g1, goals, 'academics', 'olive'),
      k(g2 - vh * 0.15, goals, 'academics', 'olive'),
      k(g2, goals, 'cover', 'obsidian'),
      k(hold, goals, 'cover', 'obsidian'),
      k(leave, moves, 'cover', 'obsidian'),
      k(pin(e.moves, 0.05), moves, 'academics', 'canyon'),
      k(pin(e.moves, 0.5), moves, 'academics', 'fog'),
      k(pin(e.moves, 0.58), moves, 'cover', 'olive'),
      k(pin(e.moves, 0.78), moves, 'cover', 'olive'),
      k(pin(e.moves, 0.86), moves, 'notices', 'obsidian'),
      k(pin(e.moves, 1), moves, 'notices', 'obsidian'),
      k(ringRange[0], ringPose, 'home', 'obsidian'),
      k(ringRange[1], ringPose, 'home', 'obsidian'),
      k(ringRange[1] + vh, { ...ringPose, y: 1 }, 'home', 'fog', 'linear'),
      k(ringRange[1] + vh + 2, { ...ringPose, y: -1.6, s: 0.9 }, 'home', 'fog', 'step'),
      k(ctaC - vh, p(0, -1.6, 0.76, 1800), 'home', 'fog', 'linear'),
      k(ctaC, p(0, -0.53, 0.76, 1800), 'home', 'fog', 'linear'),
      k(end, p(0, -0.53 + up, 0.76, 1800), 'home', 'fog', 'linear'),
    ];
  };

  const sample = (y: number) => {
    let i = 0;
    while (i < keys.length - 2 && y > keys[i + 1].at) i++;
    const a = keys[i];
    const b = keys[i + 1];
    const raw = clamp((y - a.at) / Math.max(1, b.at - a.at));
    const t = b.mode === 'step' ? Number(raw >= 1) : b.mode === 'linear' ? raw : ease(raw);
    const pose = Object.fromEntries(AXES.map((n) => [n, lerp(a.pose[n], b.pose[n], t)])) as Pose;
    const near = t < 0.5 ? a : b;
    return { pose, screen: near.screen, finish: near.finish, locked: b.mode !== 'ease' };
  };

  const resize = () => {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    build();
    needRender = true;
  };
  let resizeTimer = 0;
  const queueResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 120);
  };
  window.addEventListener('resize', queueResize, { signal });
  const ro = new ResizeObserver(queueResize);
  ro.observe(document.body);
  // content above can change height after load; checked outside the frame so scrolling never waits on layout
  const watch = window.setInterval(() => {
    if (watched.some(([el, top]) => Math.abs(absTop(el) - top) > 2)) {
      build();
      needRender = true;
    }
  }, 1000);
  resize();

  /* ---------- ring of six ---------- */
  const q = new Quaternion();
  const euler = new Euler();
  const v = new Vector3();
  const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
  const layoutRing = (p: number, scale: number, up: number, length: number) => {
    const n = ring.length;
    const travel = p + up / 2 / Math.max(length, 0.5);
    const spin = (smooth(0.3, 0.92, p) * 0.35 + up * 0.12) * Math.PI;
    const gap = 0.11 * scale;
    const ramp = 0.12;
    ring.forEach((d, i) => {
      const k = i / n;
      const open = ease(smooth(0.08 + k * 0.12, 0.5 + k * 0.36, p));
      const angle = spin + k * Math.PI * 2;
      v.set(
        -Math.sin(angle) * 0.58 * open,
        Math.cos(angle) * 0.58 * open + up,
        lerp(-i * gap, 0, open) - i * 0.5 * gap * Math.sin(Math.PI * open),
      );
      const roll = (wrap(k * Math.PI * 2) + spin) * open;
      const g = Math.max(0, travel - (0.3 + k * 0.12));
      const turn =
        (i % 2 ? -1 : 1) * Math.PI * 2 * 1.6 * (g < ramp ? (g * g) / (2 * ramp) : g - ramp / 2);
      q.setFromEuler(euler.set(0, turn, roll, 'ZYX'));
      d.root.position.copy(v).multiplyScalar(H);
      d.root.quaternion.copy(q);
      d.root.scale.setScalar((scale * H) / PHONE_HEIGHT);
    });
  };

  /* ---------- loop ---------- */
  const lenis = reduce ? null : new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, anchors: true });
  const cur: Pose = { x: 0, y: -0.62, s: 0.72, rx: 0, ry: 0, rz: 0 };
  const fade: { from: ScreenName; to: ScreenName; t: number } = { from: 'home', to: 'home', t: 1 };
  const { back, frame: rail, polish } = PIXEL_FINISHES.obsidian;
  const paintNow = { back: new Color(back), frame: new Color(rail), polish: polish as number };
  const goal = new Color();
  let finish: PixelFinish | null = null;
  let paintFrames = 0;
  let lastY = -1;
  let lastClip = '';
  let last = performance.now();
  const start = last;
  let raf = 0;
  const pace = { streak: 0, time: 0, frames: 0, good: 0 };

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    lenis?.raf(now);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!els) return;
    const y = window.scrollY;
    const vh = window.innerHeight;
    const target = sample(y);

    const follow = target.locked || reduce ? 1 : 1 - Math.exp(-dt * 7);
    let moved = 0;
    let off = 0;
    for (const n of AXES) {
      const before = cur[n];
      cur[n] = lerp(before, target.pose[n], follow);
      moved += Math.abs(cur[n] - before);
      off += Math.abs(cur[n] - target.pose[n]);
    }
    if (off < 5e-4) Object.assign(cur, target.pose);

    const intro = reduce ? 1 : ease(clamp((now - start) / 1900));
    main.root.scale.setScalar((cur.s * H) / PHONE_HEIGHT);
    const span = Math.min(window.innerWidth, MAX_SPAN) / vh;
    main.root.position.set(cur.x * H * span, (cur.y - (1 - intro) * 0.55) * H, 0);
    main.root.rotation.set(
      rad(cur.rx + (1 - intro) * 18),
      rad(cur.ry - (1 - intro) * 150),
      rad(cur.rz),
      'YXZ',
    );

    if (target.screen !== fade.to) {
      fade.from = fade.t < 0.5 ? fade.from : fade.to;
      fade.to = target.screen;
      fade.t = 0;
    }
    const fading = fade.t < 1;
    fade.t = Math.min(1, fade.t + dt / 0.55);
    const u = main.screen.uniforms;
    u.a.value = textures[fade.from];
    u.b.value = textures[fade.to];
    u.m.value = fade.t;
    u.sh.value = 0.55 + Math.sin(rad(cur.ry)) * 0.5;

    if (target.finish !== finish) {
      finish = target.finish;
      paintFrames = Math.ceil(1.2 / Math.max(dt, 1 / 144)) + 2;
      // widgets read --acc / --acc2, so their accents follow the phone
      document.querySelectorAll<HTMLElement>('.fxr').forEach((el) => {
        el.style.setProperty('--acc', ACCENTS[finish!].acc);
        el.style.setProperty('--acc2', ACCENTS[finish!].ink);
      });
    }
    const painting = paintFrames > 0;
    if (painting) {
      paintFrames--;
      const k = paintFrames ? 1 - Math.exp(-dt * 7) : 1;
      const next = PIXEL_FINISHES[finish];
      paintNow.back.lerp(goal.set(next.back), k);
      paintNow.frame.lerp(goal.set(next.frame), k);
      paintNow.polish = lerp(paintNow.polish, next.polish, k);
      main.paint(paintNow.back, paintNow.frame, paintNow.polish);
    }

    const ringP = clamp((y - ringRange[0]) / Math.max(1, ringRange[1] - ringRange[0]));
    const ringUp = Math.max(0, y - ringRange[1]) / vh;
    const inRing = ringP > 0.001 && ringUp < 1.02;
    main.root.visible = !inRing;
    ring.forEach((d) => (d.root.visible = inRing));
    const scrolled = y !== lastY;
    lastY = y;

    // near the end the phone lives inside the CTA: clip to it, so it never shows over the footer
    let clip = '';
    if (y > bentoRange[0] - vh * 0.3 && y < bentoRange[1] + vh * 0.35) {
      // while the phone sits in its bento tile, the tile's lower edge crops it
      const out = smooth(0, 0.5, (y - bentoRange[1]) / (vh * 0.35));
      const edge = lerp(els['bento-home'].getBoundingClientRect().bottom, vh, out);
      if (edge < vh) clip = `inset(0px 0px ${vh - edge}px 0px)`;
    } else if (!inRing && y > ringRange[1] + vh * 1.05) {
      const r = els.cta.getBoundingClientRect();
      clip =
        r.top >= vh || r.bottom <= 0
          ? 'inset(50%)'
          : `inset(${Math.max(0, r.top)}px 0px ${Math.max(0, vh - r.bottom + 40)}px 0px)`;
    }
    if (clip !== lastClip) {
      lastClip = clip;
      canvas.style.clipPath = clip;
      needRender = true;
    }

    if (
      !needRender &&
      moved < 1e-6 &&
      !painting &&
      !fading &&
      intro >= 1 &&
      !(inRing && scrolled)
    ) {
      pace.streak = 0;
      return;
    }
    needRender = false;
    if (inRing) layoutRing(ringP, 0.46, ringUp * 2, (ringRange[1] - ringRange[0]) / vh);
    renderer.render(scene, camera);

    if (++pace.streak > 2) {
      pace.time += dt;
      if (++pace.frames >= 30) {
        const avg = pace.time / pace.frames;
        pace.time = pace.frames = 0;
        if (avg > 0.024 && ratio > ratioMin) {
          ratio = Math.max(ratioMin, ratio - 0.15);
          pace.good = 0;
          renderer.setPixelRatio(ratio);
        } else if (avg < 0.0125 && ratio < ratioMax && ++pace.good >= 4) {
          ratio = Math.min(ratioMax, ratio + 0.1);
          pace.good = 0;
          renderer.setPixelRatio(ratio);
        }
      }
    }
  };
  onAbort(() => {
    cancelAnimationFrame(raf);
    clearInterval(watch);
    clearTimeout(resizeTimer);
    ro.disconnect();
    lenis?.destroy();
  });
  raf = requestAnimationFrame(frame);
  onReady();
}
