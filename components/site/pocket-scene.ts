import { Euler, Vector3 } from 'three';
import { PHONE_HEIGHT } from './pixel-model';
import { clamp, createPhoneStudio, ease, lerp, rad, smooth } from './phone-studio';

/**
 * The 3D phone on narrow screens. One canvas is moved between the `[data-pocket]` hosts (hero,
 * ring, cta), which are never on screen together. It sits in the page instead of being fixed,
 * so it cannot drift from the content while a finger scrolls, and it draws only when needed.
 */
type Host = 'hero' | 'ring' | 'cta';

/** Hosts wake this far before they scroll into view. */
const EARLY = '25%';
const INTRO_MS = 1700;

export async function startPocketScene(
  signal: AbortSignal,
  onReady: () => void,
  onLost: () => void,
) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.className = 'absolute inset-0 h-full w-full';

  const ratioMax = Math.min(window.devicePixelRatio || 1, 2);
  const ratioMin = Math.min(1, ratioMax);
  let ratio = ratioMax;
  const studio = await createPhoneStudio(canvas, signal, ratio);
  if (!studio) return;
  const { renderer, scene, camera, H, textures, main, ring } = studio;

  const hosts = [...document.querySelectorAll<HTMLElement>('[data-pocket]')];
  const near = new Set<HTMLElement>();
  let host: HTMLElement | null = null;
  let width = 0;
  let height = 0;
  let dirty = true;
  let raf = 0;
  let last = 0;
  let introAt = 0;
  let cur = -1;
  let slow = 0;
  let frames = 0;

  const euler = new Euler();
  const pos = new Vector3();

  const measure = () => {
    if (!host) return;
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    dirty = true;
  };

  /** Lays the phone exactly over the flat image it replaces, then turns it. */
  const poseMain = (rx: number, ry: number, rz: number) => {
    const img = host!.parentElement!.querySelector('img')!;
    const px = H / height;
    main.root.scale.setScalar((img.offsetHeight * px) / PHONE_HEIGHT);
    main.root.position.set(
      0,
      (height / 2 + host!.offsetTop - img.offsetTop - img.offsetHeight / 2) * px,
      0,
    );
    main.root.rotation.set(rad(rx), rad(ry), rad(rz), 'YXZ');
    main.screen.uniforms.sh.value = 0.55 + Math.sin(rad(ry)) * 0.5;
  };

  /** Six phones open from a stack into an oval that fits a portrait screen around the title. */
  const poseRing = (p: number) => {
    const n = ring.length;
    const size = Math.min(0.2, (width * 0.46) / height);
    const ry = 0.5 - size / 2 - 0.05;
    const rx = Math.min(ry, (width * 0.5) / height - size * 0.2);
    const spin = (smooth(0.1, 0.7, p) - 1) * (Math.PI / 3);
    ring.forEach((d, i) => {
      const k = i / n;
      const open = ease(smooth(0.04 + k * 0.1, 0.4 + k * 0.3, p));
      const angle = spin + k * Math.PI * 2;
      const turn = ease(smooth(0.2 + k * 0.2, 0.65 + k * 0.3, p));
      pos.set(
        -Math.sin(angle) * rx * open,
        // the side phones sit further out than on a true oval, clear of the title
        Math.cos(angle) * (1 + 0.5 * Math.sin(angle) ** 2) * ry * open,
        lerp(-i * 0.05, 0, open),
      );
      d.root.position.copy(pos).multiplyScalar(H);
      d.root.quaternion.setFromEuler(
        euler.set(0, (i % 2 ? -1 : 1) * Math.PI * 2 * turn, Math.sin(angle) * 0.2 * open, 'ZYX'),
      );
      d.root.scale.setScalar((lerp(0.46, size, open) * H) / PHONE_HEIGHT);
    });
  };

  const frame = (now: number) => {
    raf = 0;
    if (!host) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const kind = host.dataset.pocket as Host;
    const vh = window.innerHeight;
    const r = host.getBoundingClientRect();

    let target: number;
    if (kind === 'ring') {
      const s = host.closest('section')!.getBoundingClientRect();
      target = clamp(-s.top / Math.max(1, s.height - height));
    } else if (kind === 'hero') {
      // 0 at the top of the page, 1 as the phone leaves the screen
      target = clamp(window.scrollY / Math.max(1, r.bottom + window.scrollY));
    } else {
      // 0 as the phone enters from below, 1 once most of it is showing
      target = clamp((vh - r.top) / Math.max(1, Math.min(height, vh) * 0.95));
    }
    const before = cur;
    cur = cur < 0 ? target : lerp(cur, target, 1 - Math.exp(-dt * 12));
    if (Math.abs(cur - target) < 5e-4) cur = target;

    if (kind === 'hero' && !introAt) introAt = now;
    const intro = kind === 'hero' ? clamp((now - introAt) / INTRO_MS) : 1;
    const moving = cur !== target || intro < 1;

    if (dirty || moving || cur !== before) {
      dirty = false;
      const isRing = kind === 'ring';
      main.root.visible = !isRing;
      ring.forEach((d) => (d.root.visible = isRing));
      if (isRing) poseRing(cur);
      else if (kind === 'hero') poseMain(cur * 10, (1 - ease(intro)) * -360 - cur * 48, cur * 5);
      else poseMain((1 - cur) * 14, (1 - ease(cur)) * 220, 0);
      renderer.render(scene, camera);

      // sharpness steps down when frames run slow
      slow += dt;
      if (++frames >= 30) {
        if (slow / frames > 0.024 && ratio > ratioMin) {
          ratio = Math.max(ratioMin, ratio - 0.25);
          renderer.setPixelRatio(ratio);
          dirty = true;
        }
        slow = frames = 0;
      }
    } else {
      slow = frames = 0;
    }
    if (moving || dirty) wake();
  };
  const wake = () => {
    if (!raf && host) raf = requestAnimationFrame(frame);
  };

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) near.add(e.target as HTMLElement);
        else near.delete(e.target as HTMLElement);
      }
      const next = hosts.find((h) => near.has(h)) ?? null;
      if (next === host) return;
      host = next;
      if (!host) return;
      host.append(canvas);
      cur = -1;
      measure();
      wake();
    },
    { rootMargin: `${EARLY} 0px` },
  );
  const ro = new ResizeObserver(() => {
    if (!host || (host.clientWidth === width && host.clientHeight === height)) return;
    measure();
    wake();
  });
  hosts.forEach((h) => {
    io.observe(h);
    ro.observe(h);
  });
  window.addEventListener('scroll', wake, { passive: true, signal });
  // phones drop WebGL contexts when memory is short: go back to the flat images
  canvas.addEventListener('webglcontextlost', onLost, { once: true, signal });

  signal.addEventListener(
    'abort',
    () => {
      cancelAnimationFrame(raf);
      host = null;
      io.disconnect();
      ro.disconnect();
      canvas.remove();
    },
    { once: true },
  );
  main.screen.uniforms.a.value = main.screen.uniforms.b.value = textures.home;
  onReady();
}
