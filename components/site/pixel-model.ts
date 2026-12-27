import {
  BoxGeometry,
  CircleGeometry,
  Color,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhongMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Shape,
  ShapeGeometry,
  type BufferGeometry,
  type Material,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * A Pixel 11 Pro, built in millimetres. The body, screen, camera bar, lenses and buttons are
 * measured from its published size (152.7 x 71.9 x 8.4) and outline. It carries no logo.
 * The front faces +z, so anything placed on the back is mirrored in x.
 */
const BODY = { w: 71.9, h: 152.7, d: 8.4, r: 12.3 };
const SCREEN = { w: 65.8, h: 146.8, r: 9.2 };
const BAR = { w: 65.2, h: 24, y: BODY.h / 2 - 25.8 };
const BACK = -BODY.d / 2;
const FRONT = BODY.d / 2;
/** Distance of each lens from the centre line, seen from the front. */
const LENSES = [
  { x: 22.5, r: 3.8, glass: 2.3 },
  { x: 6.8, r: 5.1, glass: 3.3 },
  { x: -7.9, r: 4.8, glass: 3.2 },
];

/** Height of the finished model in scene units. */
export const PHONE_HEIGHT = BODY.h / 1000;

/**
 * Google's four colours for this phone. `back` is the swatch on the Google Store product page;
 * `frame` is measured from its product photos. Only Obsidian has a matte frame.
 */
export const PIXEL_FINISHES = {
  obsidian: { back: '#2b2b2b', frame: '#4b4d4c', polish: 0.35 },
  fog: { back: '#e9f3f0', frame: '#d3d8d5', polish: 1 },
  olive: { back: '#8c9178', frame: '#dfdac6', polish: 1 },
  canyon: { back: '#f6a593', frame: '#e8c4ae', polish: 1 },
} as const;
const BACK_GAIN = 0.5;
export type PixelFinish = keyof typeof PIXEL_FINISHES;

function rounded(w: number, h: number, r: number) {
  const x = w / 2;
  const y = h / 2;
  const s = new Shape();
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** Rounded slab between two depths, with its edges eased by `soft`. */
function slab(w: number, h: number, r: number, from: number, to: number, soft: number) {
  const g = new ExtrudeGeometry(rounded(w - soft * 2, h - soft * 2, r - soft), {
    depth: to - from - soft * 2,
    bevelSize: soft,
    bevelThickness: soft,
    bevelSegments: 4,
    curveSegments: 28,
  });
  return g.translate(0, 0, from + soft);
}

const disc = (r: number, x: number, y: number, z: number, back = false) => {
  const g = new CircleGeometry(r, 40);
  if (back) g.rotateY(Math.PI);
  return g.translate(x, y, z);
};
const box = (w: number, h: number, d: number, x: number, y: number) =>
  new BoxGeometry(w, h, d).translate(x, y, 0);
const merge = (parts: BufferGeometry[]) =>
  mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)));

/** Side button standing proud of the frame; `top` is measured from the phone's top edge. */
function button(top: number, length: number) {
  return slab(3.2, length, 1.5, 0, 1.1, 0.35)
    .rotateY(Math.PI / 2)
    .translate(BODY.w / 2 - 0.6, BODY.h / 2 - top - length / 2, 0);
}

function screenGeometry() {
  const g = new ShapeGeometry(rounded(SCREEN.w, SCREEN.h, SCREEN.r), 28);
  const p = g.attributes.position;
  const uv: number[] = [];
  for (let i = 0; i < p.count; i++) uv.push(p.getX(i) / SCREEN.w + 0.5, p.getY(i) / SCREEN.h + 0.5);
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  return g.translate(0, 0, FRONT + 0.1);
}

export type Phone = {
  root: Group;
  /** `polish` runs from 0, matte, to 1, glossy. */
  paint: (back: Color, frame: Color, polish: number) => void;
};

/** Builds the shared geometry once and returns a maker, so seven phones cost one set of buffers. */
export function createPhoneMaker() {
  const { w, h, r } = BODY;
  const geo = {
    metal: merge([
      slab(w, h, r, BACK, FRONT, 0.75),
      slab(BAR.w, BAR.h, BAR.h / 2, BACK - 2.5, BACK + 1, 0.5).translate(0, BAR.y, 0),
      button(42.3, 12.9),
      button(61.2, 22),
    ]),
    antenna: merge([
      ...[25.8, h - 15.5].map((y) => box(w + 0.03, 1.2, BODY.d - 1.5, 0, h / 2 - y)),
      box(1.2, h + 0.03, BODY.d - 1.5, 8.4, 0),
    ]),
    back: slab(w - 1.5, h - 1.5, r - 0.75, BACK - 0.08, BACK + 1, 0.05),
    glass: merge([
      slab(w - 1.5, h - 1.5, r - 0.75, FRONT - 1, FRONT + 0.06, 0.05),
      slab(BAR.w - 1.8, BAR.h - 1.8, BAR.h / 2 - 0.9, BACK - 3, BACK, 0.4).translate(0, BAR.y, 0),
    ]),
    rim: merge(LENSES.map((l) => disc(l.r, l.x, BAR.y, BACK - 3.02, true))),
    lens: merge([
      ...LENSES.map((l) => disc(l.glass, l.x, BAR.y, BACK - 3.04, true)),
      disc(1.15, 0, SCREEN.h / 2 - 5.26, FRONT + 0.14),
    ]),
    glint: merge(
      LENSES.map((l) =>
        disc(l.glass * 0.22, l.x + l.glass * 0.38, BAR.y + l.glass * 0.4, BACK - 3.06, true),
      ),
    ),
    flash: disc(3.2, -21.2, BAR.y, BACK - 3.02, true),
    hole: disc(1.95, 0, SCREEN.h / 2 - 5.26, FRONT + 0.12),
    screen: screenGeometry(),
  };
  const fixed = {
    // Phong skips the room reflections, which turn black glass grey when seen head-on
    glass: new MeshPhongMaterial({ color: '#0b0e10', specular: '#2c3438', shininess: 70 }),
    rim: new MeshPhongMaterial({ color: '#1c2226', specular: '#3a444a', shininess: 30 }),
    lens: new MeshPhongMaterial({ color: '#0c1638', specular: '#5b6ea8', shininess: 90 }),
    glint: new MeshBasicMaterial({ color: '#5a74b8' }),
    flash: new MeshStandardMaterial({ color: '#f6f1e2', roughness: 0.5 }),
    hole: new MeshBasicMaterial({ color: '#040506' }),
  };

  return (screen: Material): Phone => {
    const metal = new MeshStandardMaterial({ metalness: 0.82, roughness: 0.3 });
    const antenna = new MeshStandardMaterial({ metalness: 0.2, roughness: 0.55 });
    // dimmed so that, under the scene's lights, the back reads as its swatch
    const back = new MeshPhysicalMaterial({ roughness: 0.5, specularIntensity: 0.3 });
    const materials: Record<keyof typeof geo, Material> = {
      ...fixed,
      metal,
      antenna,
      back,
      screen,
    };
    const model = new Group();
    for (const name of Object.keys(geo) as Array<keyof typeof geo>) {
      const mesh = new Mesh(geo[name], materials[name]);
      mesh.frustumCulled = false;
      model.add(mesh);
    }
    model.scale.setScalar(0.001);
    const root = new Group();
    root.add(model);
    return {
      root,
      paint: (b, f, polish) => {
        back.color.copy(b).multiplyScalar(BACK_GAIN);
        metal.color.copy(f);
        metal.roughness = 0.62 - polish * 0.32;
        metal.metalness = 0.4 + polish * 0.42;
        antenna.color.copy(f).multiplyScalar(0.62);
      },
    };
  };
}
