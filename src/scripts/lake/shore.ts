import { track } from "./railway";
import { express } from "./coach";
import { AdditiveBlending, Group, Mesh, CylinderGeometry, ShaderMaterial } from "three";
import { Model, type Point } from "./models";
import { granite, spruce } from "./botany";
import { edge, gilded, jetty, lamp, lathe, railings, round, sash, steel, tau, turn } from "./foundry";
import { random, type State } from "./world";

function island(withDock: boolean) {
  const m = new Model(),
    seed = random(withDock ? 47 : 619);
  lathe(m, [
    [-0.41, 4.16, steel],
    [0.47, 3.76, 0x485461],
    [0.54, 3.83, edge],
    [0.68, 3.83, steel],
    [0.695, 0, 0x586575],
  ]);
  for (let i = 0; i < 119; i++) {
    const a = (i * tau) / 119,
      base = i % 3 === 0;
    const r = (base ? 0.53 : 0.21) + 0.49 * seed();
    const d = (base ? 4 : 4.49) + seed() * 0.33 + 0.18 * Math.sin(5 * a);
    const p = round(a, -0.119, d);
    if (withDock && Math.abs(p[0]) < 1.1 && p[2] > 0) continue;
    granite(m, p, [r * (1 + seed() * 0.45), (0.36 + seed() * 0.39) * r, r], seed);
    if (i % 2 === 0) granite(m, round(a + 0.1, -0.065, d + 0.64), [0.31, 0.22, 0.27], seed);
  }
  for (let i = 0; i < 32; i++) {
    const a = (i * tau) / 32;
    if (withDock && Math.abs(a - tau * 0.25) < 0.24) continue;
    m.beam(round(a, 0.62, 3.68), round(a, 1.17, 3.68), 0.033, edge);
    if (!withDock || i !== 6) {
      for (const v of [0.89, 1.17]) m.beam(round(a, v, 3.68), round(a + tau / 32, v, 3.68), 0.022, edge);
    }
    if (i % 4 === 2) {
      m.beam(round(a, 1.15, 3.68), round(a, 1.31, 3.68), 0.093, lamp);
      m.light(round(a, 1.25, 3.73), 1.54, 0.45);
    }
  }
  if (withDock) jetty(m);
  return m;
}
export function beacon(uniforms: State) {
  const m = island(true);
  const porcelain = 0xbac1c3,
    vermilion = 0xb14b3b,
    copper = 0x764a37;
  const details: [number, number, number][] = [
    [0.69, 2.09, steel],
    [0.83, 2.09, edge],
    [0.85, 1.96, gilded],
    [1.17, 1.82, steel],
    [1.25, 1.82, edge],
    [1.29, 1.53, gilded],
    [1.42, 1.48, steel],
  ];
  const radius = (y: number) => 1.48 - (y - 1.42) * 0.132;
  for (let i = 0; i < 3; i++) {
    const y = 1.68 + i * 1.46;
    for (const [h, tint] of [
      [0, porcelain],
      [0.36, vermilion],
      [0.407, 0x764236],
      [0.44, gilded],
      [0.47, porcelain],
    ]) {
      details.push([y + h, radius(y + h), tint]);
    }
    for (let j = 0; j < 6; j++) {
      const a = 1.32 + (tau * j) / 6 + i * 0.24;
      sash(m, a, radius(y + 0.65) + 0.013, y + 0.65, 0.31, 0.52, (j + i) % 4 === 1 ? 0x304465 : lamp, 0.132);
    }
  }
  details.push(
    [5.91, 0.885, porcelain],
    [5.94, 0.94, gilded],
    [6, 0.94, steel],
    [6.02, 0.9, edge],
    [6.19, 0.9, porcelain],
    [6.33, 1.21, steel],
    [6.35, 1.49, copper],
    [6.39, 1.49, edge],
    [6.43, 1.53, gilded],
    [6.51, 1.52, steel],
    [6.515, 0.91, edge],
    [6.72, 0.91, copper],
    [6.76, 0.93, gilded],
    [6.76, 0, steel],
  );
  lathe(m, details, 96);
  for (let j = 0; j < 16; j++) {
    const a = (j * tau) / 16;
    m.beam(round(a, 5.93, 0.86), round(a, 6.38, 1.42), 0.061, steel);
    m.beam(round(a, 6.6, 0.88), round(a, 7.75, 0.88), 0.052, steel);
    m.beam(round(a, 7.55, 0.88), round(a + tau / 16, 7.55, 0.88), 0.032, gilded);
    m.beam(round(a, 7.76, 1.21), round(a, 8.36, 0.56), 0.043, gilded);
    m.light(round(a, 7.13, 0.58), 2.67, 0.67);
  }
  railings(m, 6.515, 1.44, 0.54, 32);
  // Fresnel lens with stepped glass and a rolled-copper cupola.
  for (let i = 0; i < 9; i++) {
    const y = 6.77 + 0.097 * i,
      r = 0.56 - 0.08 * ((i - 4) / 4) ** 2;
    lathe(
      m,
      [
        [y, r - 0.036, steel],
        [y + 0.025, r, 0xf79548],
        [y + 0.097, r - 0.036, lamp],
      ],
      36,
    );
  }
  lathe(m, [
    [7.618, 0, steel],
    [7.62, 0.96, steel],
    [7.69, 0.96, copper],
    [7.69, 1.23, steel],
    [7.75, 1.23, gilded],
    [7.79, 1.17, copper],
    [8.36, 0.56, 0x9e4434],
    [8.55, 0.28, vermilion],
    [8.59, 0.19, gilded],
    [8.66, 0.16, steel],
    [8.73, 0.21, gilded],
    [8.84, 0.14, gilded],
    [8.91, 0, copper],
  ]);
  m.beam([0, 8.6, 0], [0, 9.36, 0], 0.049, gilded);
  m.light([0, 9.38, 0], 1.1);
  for (let i = 0; i < 2; i++) {
    const x = i ? 0.33 : -0.33;
    m.beam([x, 0.72, 2.01], [x, 1.88, 1.48], 0.072, steel);
    m.beam([x * 1.29, 1.65, 1.72], [x * 1.29, 1.86, 1.72], 0.084, lamp);
    m.light([x * 1.29, 1.77, 1.83], 1.5);
  }
  m.quad([-0.32, 0.71, 2.08], [0.32, 0.71, 2.08], [0.32, 1.88, 1.49], [-0.32, 1.88, 1.49], 0x56362d);
  m.beam([-0.46, 1.88, 1.56], [0.46, 1.88, 1.56], 0.09, copper, 0.39);
  const base = m.build(uniforms);
  // Intersect the viewing ray with the rotating haze cone. Unlike a
  // billboard, its apparent width and brightness depend on our bearing.
  const shape = new CylinderGeometry(3.05, 0.39, 23, 48, 1, true);
  shape.translate(0, 12, 0);
  shape.rotateZ(-Math.PI / 2);
  const beam = new Mesh(
    shape,
    new ShaderMaterial({
      uniforms,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      vertexShader: `varying vec3 ray, cone, origin;
        void main(){
          vec4 v=modelViewMatrix*vec4(position,1.);
          origin=modelViewMatrix[3].xyz;ray=v.xyz;cone=mat3(modelViewMatrix)*vec3(1.,0.,0.);
          gl_Position=projectionMatrix*v;
        }`,
      fragmentShader: `varying vec3 ray,cone,origin;
        uniform float dawn; uniform vec4 air; uniform sampler2D grain;
        void main(){
          vec3 dir=normalize(ray), axis=normalize(cone);

          vec3 t=cross(dir,axis);
          float side=length(t);
          float x=clamp(dot(cross(dir,-origin),t)/max(.0001,side*side),.5,23.5);
          float radius=length(cross(dir,origin+axis*x))/(length(cone)*(.33+.117*x));
          float falloff=pow(max(0.,1.-x/23.5),1.65);
          float shaft=exp(-3.7*radius*radius)*falloff;
          float grainy=texture2D(grain,gl_FragCoord.xy/256.).r;
          gl_FragColor=vec4(1.,.76,.43,shaft*(.24+.42*air.x+.11*air.y)*(1.-.79*dawn)*(.93+.14*grainy));
        }`,
    }),
  );
  beam.position.y = 7.15;
  base.add(beam);
  return { base, beam };
}

export function observatory(uniforms: State) {
  const m = island(false);
  lathe(
    m,
    [
      [0.67, 3.34, steel],
      [0.84, 3.34, edge],
      [0.87, 3.27, gilded],
      [1.13, 3.23, steel],
      [1.17, 3.24, edge],
      [1.22, 3.19, gilded],
      [1.26, 3, steel],
      [2.84, 3, 0x43536b],
      [2.88, 3.11, edge],
      [2.96, 3.16, steel],
      [2.99, 3.39, gilded],
      [3.04, 3.39, edge],
      [3.05, 3.14, steel],
      [3.33, 3.14, steel],
      [3.34, 3.26, gilded],
      [3.4, 3.23, steel],
      [3.44, 3.16, edge],
    ],
    96,
  );
  railings(m, 3.05, 3.35, 0.38, 48);
  const point = (a: number, b: number, r: number): Point => round(a, 3.4 + r * Math.sin(b), r * Math.cos(b));
  for (let i = 0; i < 32; i++) {
    const a = (i * tau) / 32;
    m.beam(round(a, 1.06, 3.045), round(a, 2.89, 3.045), 0.113, edge);
    m.beam(round(a, 2.64, 3.08), round(a, 3, 3.35), 0.062, steel);
    sash(m, a + tau / 64, 3.017, 1.5, 0.361, 1.07, i % 7 === 0 ? 0x233450 : i % 3 === 0 ? 0xe09a53 : lamp);
    for (let j = 0; j < 24; j++) {
      const start = (j * tau) / 96,
        end = ((j + 1) * tau) / 96;
      const slit = i >= 12 && i < 16;
      for (let k = 0; k < 3; k++) {
        const t = a + (k * tau) / 96,
          u = t + tau / 96;
        const r = slit ? 3.04 : 3.146;
        m.quad(
          point(t, start, r),
          point(u, start, r),
          point(u, end, r),
          point(t, end, r),
          slit ? 0x090f21 : i % 2 ? 0x577e9f : 0x5d84ac,
        );
        if (j % 6 === 1 && !slit) m.beam(point(t, start, 3.153), point(u, start, 3.153), 0.019, steel);
      }
      m.beam(
        point(a, start, 3.147),
        point(a, end, 3.147),
        i === 12 || i === 16 ? 0.079 : 0.026,
        i === 12 || i === 16 ? gilded : edge,
      );
    }
  }
  const axis: Point = [-0.727, 0.597, 0.34],
    origin: Point = [0, 4.33, 0];
  const tube: [number, number, number][] = [
    [1.62, 0.64, steel],
    [3.17, 0.64, steel],
    [3.22, 0.71, edge],
    [3.34, 0.71, gilded],
    [3.42, 0.53, steel],
    [4.49, 0.53, 0x6f899a],
    [4.49, 0.591, steel],
    [4.58, 0.591, gilded],
    [4.61, 0.49, steel],
    [5.26, 0.49, steel],
    [5.31, 0.65, edge],
    [5.46, 0.65, gilded],
    [5.48, 0.67, steel],
    [5.63, 0.67, 0x627894],
    [5.69, 0.688, gilded],
    [5.69, 0.586, gilded],
    [5.47, 0.585, steel],
    [5.51, 0.5, 0x4271a7],
    [5.56, 0.32, 0x335282],
    [5.57, 0, 0x4b868f],
  ];
  turn(m, origin, axis, tube, 64);
  turn(
    m,
    [0.36, 4.78, 0.41],
    axis,
    [
      [2.62, 0.1, steel],
      [4.74, 0.1, edge],
      [4.74, 0.14, gilded],
      [4.91, 0.14, steel],
      [4.91, 0, 0x335282],
    ],
    18,
  );
  for (const u of [3.47, 4.27]) {
    const x = axis[0] * u,
      y = 4.33 + u * axis[1],
      z = u * axis[2];
    m.beam([x, y, z], [x + 0.36, y + 0.45, z + 0.41], 0.082, gilded);
  }
  const base = m.build(uniforms),
    orrery = new Model();
  for (let i = 0; i < 3; i++) {
    const orbit = (a: number): Point => [5 * Math.cos(a), 0.95 * Math.sin(a + i * 1.8), 5 * Math.sin(a)];
    for (let j = 0; j < 96; j++) {
      const a = (tau * j) / 96;
      orrery.beam(orbit(a), orbit(a + tau / 96), 0.012, i === 0 ? gilded : edge);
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
      spruce(m, root, height, rand, z > 0 ? 1 : 0);
    }
    last = row;
  }
  for (let i = 0; i < 72; i++) {
    const x = 8.5 + rand() * 11;
    granite(
      m,
      [side * x, -0.052, 2.65 + 1.24 * rand()],
      [0.43 + rand() * 0.82, 0.21 + rand() * 0.56, 0.63 + rand() * 0.66],
      rand,
    );
  }
  m.beam([side * 9.95, 1.43, 0], [side * 18.6, 1.43, 0], 0.31, 0x49576b, 1.94);
  // The rail ends are buried in the same arched cutting visible from the cab.
  const mouth = (i: number, r: number, d = 17.1): Point => [
    side * d,
    track.height + 0.42 + r * Math.sin((Math.PI * i) / 24),
    r * Math.cos((Math.PI * i) / 24),
  ];
  for (let i = 0; i < 24; i++) {
    m.quad(mouth(i, 0.81), mouth(i + 1, 0.81), mouth(i + 1, 1.08), mouth(i, 1.08), i % 3 ? edge : 0x626976);
    m.quad(mouth(i, 0.81), mouth(i + 1, 0.81), mouth(i + 1, 0.81, 20.8), mouth(i, 0.81, 20.8), 0x151d2c);
    m.beam(mouth(i, 0.81), mouth(i + 1, 0.81), 0.043, gilded);
  }
  m.beam([side * 20.8, 1.24, 0], [side * 20.8, 3.34, 0], 0.23, 0x080e1d, 2.3);
  for (let i = 0; i < 11; i++) {
    const x = side * (17.95 + rand() * 3.9);
    granite(m, [x, 3.29, rand() * 1.29 - 0.645], [1.02, 0.55, 0.96], rand);
    if (i % 2 === 0) spruce(m, [x, 3.61, 0.3 - rand()], 0.86 + rand() * 1.3, rand, 0);
  }
  for (const z of [-0.76, 0.76]) {
    const wall = Math.sign(z) * 1.42;
    m.beam([side * 17.19, 1.93, wall], [side * 21, 1.93, wall], 1.46, 0x485468, 1.09);
    granite(m, [side * 19, 2.14, wall * 1.64], [2.16, 1.86, 0.95], rand);
    m.beam([side * 9.95, -0.48, z], [side * 9.95, 1.55, z], 0.8, 0x51647c, 0.56);
    m.beam([side * 12, 2.54, z], [side * 13, 1.54, z], 0.14, edge);
    m.beam([side * 12.97, 1.43, z], [side * 12.97, 1.9, z], 0.55, steel);
    const rail = Math.sign(z) * track.halfGauge;
    m.beam([0, track.height, rail], [side * 19.5, track.height, rail], 0.06, edge, 0.038);
    for (const dx of [10, 12.95, 15.9]) {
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
      for (const [y, width, h, color] of [
        [0.19, 0.78, 0.37, 0x657079],
        [0.44, 0.62, 0.16, edge],
        [0.57, 0.41, 0.11, gilded],
        [1.25, 0.39, 0.16, edge],
        [2, 0.37, 0.094, steel],
        [5.4, 0.34, 0.078, edge],
        [7.22, 0.43, 0.21, steel],
        [7.54, 0.42, 0.1, gilded],
        [7.62, 0.32, 0.071, edge],
        [7.71, 0.082, 0.15, lamp],
      ]) {
        m.beam([x, y - h * 0.5, z], [x, y + h * 0.5, z], width, color);
      }
      m.light([x, 7.77, z], 1.97);
      for (let j = 0; j < 40; j++) {
        const u = j * 0.258;
        const node: Point = [side * u, 1.21 + 0.249 * (j % 2), z];
        m.beam(node, [side * (u + 0.258), 1.21 + 0.249 * ((j + 1) % 2), z], 0.029, edge);
        if (j % 4 === 0) {
          m.beam([side * u, 1.64, z], [side * u, 1.97, z], 0.024, steel);
          m.beam([side * u, 1.97, z], [side * (u + 1.032), 1.97, z], 0.019, edge);
        }
      }
      m.beam([0, 1.21, z], [side * 10.46, 1.21, z], 0.049, edge);
      m.beam([x, 0.53, z], [x, 1.4, z * 0.32], 0.139, steel);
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
  m.beam([-19.5, 1.51, 0], [19.5, 1.51, 0], 0.18, steel, 1.52);
  for (let i = -87; i <= 87; i++) {
    const x = (i * 12) / 54;
    m.beam([x, 1.59, -0.35], [x, 1.59, 0.35], 0.05, 0x68483b, 0.098);
  }
  const base = new Group();
  const structure = m.build(uniforms);
  const { train, saloon } = express(uniforms);
  base.rotation.y = -0.17;
  base.add(structure, train);
  return { base, structure, train, saloon };
}
