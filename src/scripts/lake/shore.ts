import { AdditiveBlending, DoubleSide, Mesh, PlaneGeometry, ShaderMaterial } from "three";
import { Model, type Point } from "./models";
import { random, type State } from "./world";

const steel = 0x243854,
  edge = 0x7795ad,
  gilded = 0xe59c55,
  lamp = 0xffd88c;
const tau = Math.PI * 2;
function round(a: number, y: number, r: number): Point {
  return [Math.cos(a) * r, y, Math.sin(a) * r];
}
function drum(m: Model, base: number, y: number, r: number, top: number, color: number) {
  for (let i = 0; i < 32; i++) {
    const u = (tau * i) / 32,
      v = (tau * (i + 1)) / 32;
    m.quad(round(u, base, r), round(v, base, r), round(v, y, top), round(u, y, top), color);
  }
}

// Both buildings stand on a basalt breakwater. Sloping faces catch the
// reflected light, and the small quay lamps mark its edge from offshore.
function island() {
  const m = new Model(),
    seed = random(47);
  for (let i = 0; i < 96; i++) {
    const angle = (i * tau) / 96;
    const x = 4.1 * Math.cos(angle),
      z = 3.5 * Math.sin(angle);
    const top: Point = [x, 0.16 + 0.8 * seed(), z];
    const pt = (a: number): Point => [x + 1.02 * Math.cos(a), -0.16, z + Math.sin(a)];
    for (let j = 0; j < 5; j++)
      m.tri(pt((j * tau) / 5), pt(((j + 1) * tau) / 5), top, seed() > 0.45 ? 0x1b283d : 0x111e34);
  }
  drum(m, -0.26, 0.64, 4.3, 3.72, steel);
  drum(m, 0.64, 0.7, 3.73, 0, 0x394d63);
  for (let i = 0; i < 16; i++) {
    const a = (i * tau) / 16;
    m.beam(round(a, 0.52, 3.67), round(a, 1, 3.67), 0.064, steel);
    m.beam(round(a, 0.97, 3.67), round(a + tau / 16, 0.97, 3.67), 0.032, edge);
    if (i % 2 === 0) m.light(round(a, 1, 3.67), 0.91);
  }
  return m;
}
export function beacon(uniforms: State) {
  const m = island();
  drum(m, 0.65, 1.24, 2, 1.85, steel);
  drum(m, 1.24, 6.16, 1.5, 0.81, 0x91a2bc);
  for (let i = 0; i < 3; i++) {
    const y = 1.74 + i * 1.43,
      r = 1.52 - (y - 1.24) * 0.14;
    drum(m, y, y + 0.44, r, r - 0.062, 0x903c36);
    const a = 0.93 + i * 0.75;
    m.beam(round(a, y + 0.58, r - 0.05), round(a, y + 0.96, r - 0.08), 0.21, lamp);
    m.light(round(a, y + 0.76, r + 0.03), 1.23);
  }
  drum(m, 6.12, 6.37, 0.83, 1.42, steel);
  drum(m, 6.37, 6.47, 1.42, 1.42, gilded);
  drum(m, 6.47, 6.48, 1.42, 0, steel);
  drum(m, 6.51, 7.66, 0.61, 0.61, lamp);
  for (let i = 0; i < 12; i++) {
    const a = (tau * i) / 12,
      b = a + tau / 12;
    m.beam(round(a, 6.46, 0.85), round(a, 7.75, 0.85), 0.075, steel);
    m.beam(round(a, 6.46, 1.36), round(a, 6.98, 1.36), 0.036, steel);
    m.beam(round(a, 6.98, 1.36), round(b, 6.98, 1.36), 0.041, edge);
    m.light(round(a, 7.13, 0.74), 3, 0.81);
  }
  drum(m, 7.72, 8.67, 1.2, 0, 0x7e4039);
  m.beam([0, 8.6, 0], [0, 9.34, 0], 0.063, gilded);
  m.light([0, 9.36, 0], 0.85);
  const base = m.build(uniforms);
  const beam = new Mesh(
    new PlaneGeometry(1, 1),
    new ShaderMaterial({
      uniforms,
      transparent: true,
      blending: AdditiveBlending,
      side: DoubleSide,
      depthWrite: false,
      vertexShader: `varying vec2 coord;
      void main(){
        coord=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(.55+uv.x*22.,position.y*(.85+uv.x*5.),0.,1.);
      }`,
      fragmentShader: `varying vec2 coord;
      uniform float dawn;uniform vec4 air;
      void main(){
        float span=exp(-abs(coord.y-.5)*5.)*pow(1.-coord.x,2.);
        gl_FragColor=vec4(1.,.75,.37,span*(.35+air.x*.47)*(1.-.6*dawn));
      }`,
    }),
  );
  beam.position.y = 7.1;
  beam.frustumCulled = false;
  base.add(beam);
  return { base, beam };
}

export function observatory(uniforms: State) {
  const m = island();
  drum(m, 0.7, 1, 3.27, 3.26, edge);
  drum(m, 1, 3.12, 3.04, 3.04, steel);
  drum(m, 3.12, 3.35, 3.26, 3.26, gilded);
  drum(m, 3.35, 3.41, 3.26, 3.12, steel);
  const point = (i: number, j: number): Point =>
    round((tau * i) / 32, 3.4 + 3.15 * Math.sin((j * tau) / 48), 3.14 * Math.cos((j * tau) / 48));
  for (let i = 0; i < 32; i++) {
    const a = (i * tau) / 32;
    m.beam(round(a, 1.13, 3.04), round(a, 3.1, 3.04), 0.12, edge);
    m.quad(
      round(a + 0.044, 1.61, 3.11),
      round(a + 0.14, 1.61, 3.11),
      round(a + 0.14, 2.7, 3.11),
      round(a + 0.044, 2.7, 3.11),
      i % 5 ? lamp : edge,
    );
    m.light(round(a + 0.1, 2.09, 3.16), 1.53);
    for (let j = 0; j < 12; j++) {
      m.quad(
        point(i, j),
        point(i + 1, j),
        point(i + 1, j + 1),
        point(i, j + 1),
        i >= 11 && i < 14 ? 0x081427 : i % 2 ? 0x527498 : 0x618cb1,
      );
      m.beam(point(i, j), point(i, j + 1), 0.042, i === 11 || i === 14 ? gilded : edge);
    }
  }
  const barrel = (u: number, r: number, a: number): Point => [
    -u * 0.75 + r * 0.5 * Math.cos(a),
    4.33 + 0.62 * u + r * 0.79 * Math.cos(a),
    u * 0.24 + r * Math.sin(a),
  ];
  for (let i = 0; i < 20; i++) {
    const a = (i * tau) / 20,
      b = ((i + 1) * tau) / 20;
    for (const [u, v, r, c] of [
      [2.5, 5.46, 0.47, steel],
      [4.1, 4.24, 0.54, gilded],
      [5.21, 5.57, 0.59, edge],
      [5.57, 5.65, 0.57, gilded],
    ]) {
      m.quad(barrel(u, r, a), barrel(v, r, a), barrel(v, r, b), barrel(u, r, b), c);
    }
    m.tri(barrel(5.65, 0.57, a), barrel(5.65, 0.57, b), barrel(5.65, 0, 0), 0x274564);
  }
  const base = m.build(uniforms),
    orrery = new Model();
  for (let i = 0; i < 3; i++) {
    const orbit = (a: number): Point => [5 * Math.cos(a), 0.95 * Math.sin(a + i * 1.8), 5 * Math.sin(a)];
    for (let j = 0; j < 96; j++) {
      const a = (tau * j) / 96;
      orrery.beam(orbit(a), orbit(a + tau / 96), 0.019, i === 0 ? gilded : edge);
      if (j % 32 === 0) orrery.light(orbit(a + i * 0.11), 1.72);
    }
  }
  const rings = orrery.build(uniforms);
  rings.position.y = 4;
  base.add(rings);
  return { base, rings };
}

// The railway bed continues through a cutting in each headland. A shared
// grid keeps the waterline, rocks and tree roots attached at every angle.
function headland(m: Model, side: number) {
  const rand = random(side < 0 ? 154 : 761);
  const stone = [0x51637d, 0x394b65, 0x586a7d, 0x35465b];
  const pine = [0x24505b, 0x2c5c61, 0x1f414b, 0x356467];
  const pick = (colors: number[]) => colors[Math.floor(rand() * colors.length)];
  let last: Point[] = [];
  for (let i = 0; i <= 29; i++) {
    const row: Point[] = [];
    for (let j = 0; j <= 20; j++) {
      const z = -10 + j * 0.75 + (rand() - 0.5) * 0.32;
      const x = 7.2 + i * 0.61 + Math.sin(0.9 * z + side) * 0.37 + (rand() - 0.5) * 0.4;
      const coast = Math.min(1, (x - 8.3) / 3.8, (24 - x) / 4, (z + 9.1) / 4, (4.7 - z) / 3.3);
      const hill = Math.max(0, Math.min(1, -z * 0.39 - 0.19)) * (1.6 + 1.65 * Math.sin(0.43 * x + side) ** 2);
      const cut = Math.abs(z) < 1.17 && x > 10 && x < 18.5;
      const y = cut ? 1.45 : -0.41 + (1.74 + hill + rand() * 0.62) * coast;
      const root: Point = [side * x, y, z];
      if (i && j) {
        const colors = y > 1.7 ? pine : stone;
        m.tri(last[j - 1], last[j], root, pick(colors));
        m.tri(root, row[j - 1], last[j - 1], pick(colors));
      }
      row.push(root);
      if (y < 0.32 || x < 9.85 || Math.abs(z) < 1.3 || rand() > (z < 0 ? 0.31 : 0.17)) continue;
      const height = (0.68 + rand() * 1.66) * (z < 0 ? 1.24 : 0.7);
      const tint = pick(pine);
      m.beam([side * x, y - 0.12, z], [side * x, y + height * 0.44, z], 0.064, 0x674b3c);
      for (let k = 0; k < 3; k++) {
        const cy = y + height * (0.12 + 0.21 * k);
        const ring = (j: number): Point => [
          side * x + Math.cos((j * tau) / 6) * height * (0.202 - k * 0.037),
          cy,
          z + Math.sin((j * tau) / 6) * height * (0.202 - k * 0.037),
        ];
        for (let n = 0; n < 6; n++) m.tri(ring(n), ring(n + 1), [side * x, cy + height * 0.48, z], tint);
      }
    }
    last = row;
  }
  m.beam([side * 9.95, 1.43, 0], [side * 18.6, 1.43, 0], 0.31, 0x49576b, 1.94);
  for (const z of [-0.76, 0.76]) {
    m.beam([side * 9.95, -0.48, z], [side * 9.95, 1.55, z], 0.8, 0x51647c, 0.56);
    m.beam([side * 12, 2.54, z], [side * 13, 1.54, z], 0.14, edge);
    m.beam([side * 12.97, 1.43, z], [side * 12.97, 1.9, z], 0.55, steel);
    m.beam([0, 1.63, z * 0.42], [side * 18.6, 1.63, z * 0.42], 0.062, edge);
    for (const dx of [10, 12.95, 15.9, 18.3]) {
      const x = side * dx;
      m.beam([x, 1.59, z], [x, 2.34, z], 0.065, steel);
      m.beam([x, 2.34, z], [x, 2.49, z], 0.14, lamp);
      m.light([x, 2.44, z], 1.18);
    }
  }
}

export function crossing(uniforms: State) {
  const m = new Model();
  for (const side of [-1, 1]) {
    for (const z of [-0.76, 0.76]) {
      const x = side * 5.8;
      m.beam([x, -0.54, z], [x, 7.54, z], 0.28, steel);
      m.beam([x, 1.84, z], [x, 7.55, z], 0.301, edge, 0.14);
      m.beam([x, 7.26, -0.8], [x, 7.26, 0.8], 0.18, gilded);
      m.light([x, 7.55, z], 1.97);
      const cable = (i: number): Point => {
        const dx = i / 6;
        return [side * dx, dx > 5.8 ? 7.37 - (dx - 5.8) * 0.78 : 2.57 + 0.143 * dx * dx, z];
      };
      for (let i = 0; i < 72; i++) {
        m.beam(cable(i), cable(i + 1), 0.052, 0xa7c7dd);
        if (i % 3 === 0) {
          const v = cable(i);
          m.beam(v, [v[0], 1.7, z], 0.024, edge);
          m.light([v[0], 1.86, z], 0.61);
        }
      }
      m.beam([0, 1.54, z], [side * 12, 1.54, z], 0.23, steel);
      m.beam([0, 1.7, z], [side * 12, 1.7, z], 0.05, gilded);
    }
    for (const x of [5.8, 10.8]) m.beam([x * side, 0.07, -1], [x * side, 0.07, 1], 0.87, steel);
    headland(m, side);
  }
  m.beam([-10, 1.51, 0], [10, 1.51, 0], 0.18, steel, 1.52);
  const base = m.build(uniforms),
    rail = new Model();
  for (let i = 0; i < 3; i++) {
    const x = -i * 1.29;
    rail.beam([x, 1.97, 0], [x + 1.21, 1.97, 0], 0.56, 0x974637, 0.59);
    for (let j = 0; j < 4; j++) {
      rail.beam([x + 0.06 + j * 0.28, 2.04, 0.31], [x + 0.26 + j * 0.28, 2.04, 0.31], 0.16, lamp, 0.024);
    }
  }
  rail.light([1.23, 2.04, 0.28], 1.5);
  const train = rail.build(uniforms);
  base.rotation.y = -0.17;
  base.add(train);
  return { base, train };
}
