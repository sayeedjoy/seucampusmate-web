import {
  Color,
  DataTexture,
  DirectionalLight,
  NeutralToneMapping,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  TextureLoader,
  WebGLRenderer,
  type Texture,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createPhoneMaker, PIXEL_FINISHES, type PixelFinish, type Phone } from './pixel-model';

const SCREENS = ['home', 'bus', 'academics', 'calendar', 'cover', 'notices'] as const;
export type ScreenName = (typeof SCREENS)[number];

const RING: Array<[PixelFinish, ScreenName]> = [
  ['obsidian', 'home'],
  ['canyon', 'bus'],
  ['fog', 'academics'],
  ['olive', 'calendar'],
  ['canyon', 'cover'],
  ['fog', 'notices'],
];

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const rad = (d: number) => (d * Math.PI) / 180;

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

type Device = Phone & { screen: ShaderMaterial };

/** The phones, lights and screens, shared by the wide-screen scene and the pocket one. */
export async function createPhoneStudio(
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
  ratio: number,
) {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(ratio);
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const camera = new PerspectiveCamera(24, 1, 0.01, 30);
  camera.position.set(0, 0, 1.6);
  /** World height of the viewport, so poses can be written as fractions of it. */
  const H = 2 * 1.6 * Math.tan(rad(12));
  const yieldFrame = () => new Promise<void>((r) => setTimeout(r, 0));

  await yieldFrame();
  if (signal.aborted) {
    renderer.dispose();
    return null;
  }

  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envTarget = pmrem.fromScene(room, 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.95;
  room.dispose();
  pmrem.dispose();
  const key = new DirectionalLight(0xffffff, 1.5);
  key.position.set(1.2, 2, 2.4);
  const rim = new DirectionalLight(0xffffff, 1.1);
  rim.position.set(-2, 0.6, -1.4);
  scene.add(key, rim);
  signal.addEventListener('abort', () => {
    envTarget.dispose();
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
    renderer.initTexture(t);
    return [name, t];
  };

  // Load only the hero screen first so the phone appears quickly without blocking on 5 off-screen textures.
  const [, homeTexture] = await loadScreen('home');
  if (signal.aborted) return null;
  const textures = Object.fromEntries(
    SCREENS.map((name) => [name, name === 'home' ? homeTexture : blank]),
  ) as Record<ScreenName, Texture>;

  await yieldFrame();
  if (signal.aborted) return null;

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

  await yieldFrame();
  if (signal.aborted) return null;

  const ring = RING.map(([finish, screen]) => {
    const d = makeDevice(screen);
    paintFinish(d, finish);
    d.root.visible = false;
    scene.add(d.root);
    return d;
  });

  // Hydrate the remaining 5 off-screen textures lazily without blocking initial paint/TBT.
  void (async () => {
    for (let i = 1; i < SCREENS.length; i++) {
      if (signal.aborted) return;
      await yieldFrame();
      if (signal.aborted) return;
      const name = SCREENS[i];
      const [, tex] = await loadScreen(name);
      if (signal.aborted) return;
      textures[name] = tex;
      ring.forEach((d, idx) => {
        if (RING[idx][1] === name) {
          d.screen.uniforms.a.value = tex;
          d.screen.uniforms.b.value = tex;
        }
      });
    }
  })();

  return { renderer, scene, camera, H, textures, main, ring };
}
