import { AdditiveBlending, Points, ShaderMaterial } from "three";
import { Model, type Point } from "./models";
import { geometry, random, type State } from "./world";
import { granite, spruce } from "./botany";

// These two low banks frame the bay. The narrow end faces open water.
// Terrain, roots and stone feet all use the same island coordinates.
export function promontory(state: State, side: number, small: boolean) {
  const m = new Model(),
    seed = random(side === -1 ? 116 : 931);
  const land = (u: number, v: number): Point => {
    const radius = Math.hypot(u, v);
    const shape = 1.38 + 0.21 * Math.cos(u * 9 - v * 6) + 0.16 * Math.sin(v * 14 + u);
    return [side * (u * 3.65 + v * 1.16), shape * (1 - radius) - 0.13, v * 2.93];
  };
  const around = (a: number, r: number) => land(r * Math.cos(a), r * Math.sin(a));
  for (let i = 0; i < 36; i++) {
    const a = (Math.PI * i) / 18,
      b = (Math.PI * (i + 1)) / 18;
    for (let j = 0; j < 6; j++) {
      const r = j / 6;
      m.quad(
        around(a, r),
        around(b, r),
        around(b, r + 1 / 6),
        around(a, r + 1 / 6),
        j > 3 ? 0x434c5a : 0x304b42,
      );
    }
    for (let j = 0; j < 2; j++) {
      const p = around(a + seed() * 0.22, 0.84 + seed() * 0.25);
      const r = 0.15 + seed() ** 2 * 0.56;
      p[1] = -0.1;
      granite(m, p, [r * 1.45, r * (0.65 + seed() * 0.75), r], seed);
    }
  }
  const lights: number[] = [];
  for (let i = 0; i < (small ? 18 : 34); i++) {
    const u = seed() * 1.23 - 0.64,
      v = seed() * 1.33 - 0.73;
    const p = land(u, v);
    if (p[1] < 0.04) continue;
    const h = (1.24 + 4.35 * seed()) * (1 - Math.abs(u) * 0.83) * (1 - v * 0.7);
    spruce(m, p, h, seed, small ? 0 : i % 3 === 0 ? 2 : 1);
  }
  for (let i = 0; i < (small ? 62 : 195); i++) {
    const [x, y, z] = around(1.06 + 2.68 * seed(), 0.61 + 0.22 * seed());
    if (y < 0.015) continue;
    if (i % 3 === 0) lights.push(x, y + 0.13 + seed() * 1.38, z + 0.42);
    const h = 0.13 + seed() * 0.45;
    for (let k = 0; k < 6; k++) {
      const dx = (seed() - 0.5) * h;
      m.tri(
        [x - 0.012, y - 0.02, z],
        [x + 0.012, y - 0.02, z],
        [x + dx, y + h * seed(), z + 0.1 * seed()],
        k < 4 ? 0x437067 : 0x928152,
      );
    }
  }
  const bank = m.build(state);
  const glows = new Points(
    geometry(lights),
    new ShaderMaterial({
      uniforms: state,
      blending: AdditiveBlending,
      depthWrite: false,
      transparent: true,
      vertexShader: `
      uniform float clock, pixel, dawn;
      uniform vec4 air;
      varying float glow;
      void main(){
        float id=float(gl_VertexID)*32.79;
        float t=clock*(.52+.22*sin(id))+id;
        vec3 p=position+vec3(.42*cos(t),.23*sin(2.*t)+.08*sin(id+4.*t),.37*sin(t));
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=pixel*clamp(156./(-v.z),2.,22.);
        glow=pow(max(0.,sin(id+1.83*t)),3.)*(1.-dawn)*(1.-max(air.y,air.z));
      }`,
      fragmentShader: `varying float glow;
      void main(){
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(1.,.73,.31,glow*(.35*exp(-r*7.)+exp(-r*r*440.)));
      }`,
    }),
  );
  glows.renderOrder = 6;
  bank.add(glows);
  return bank;
}

// A distant shoreline with real roof pitches and windows. The camera sees
// its silhouette between the sail and the first ridge, including in reflection.
export function village(state: State, small: boolean) {
  const m = new Model(),
    seed = random(4271);
  for (let n = 0; n < 11; n++) {
    const x = (n - 5) * 9.4 + seed() * 3;
    const z = -34.3 - seed() * 2.21;
    if (n === 3 || n === 6) continue;
    granite(m, [x, -0.15, z], [6.37, 0.43, 2.21], seed);
    for (let i = 0; i < 23; i++) {
      const v = x + seed() * 9.75 - 4.88;
      const size = 0.13 + seed() * 0.61;
      granite(m, [v, -0.07, z + 1.3 + seed() * 0.64], [size * 1.6, 0.16 + size * 0.38, size], seed);
    }
    for (let j = 0; j < (small ? 8 : 24); j++) {
      const dx = x + seed() * 8 - 4;
      spruce(m, [dx, 0.12, z - 1.28 + seed() * 0.6], 0.64 + seed() ** 1.67 * 2.21, seed, 0);
    }
    for (let j = 0; j < 6; j++) {
      if (seed() < 0.24) continue;
      const dx = x - 2.99 + j * 1.08,
        dz = z + seed() * 0.86;
      const y = 0.66 + seed() ** 2 * 0.39;
      const r = 0.25 + seed() * 0.21;
      m.quad([dx - r, 0, dz], [dx + r, 0, dz], [dx + r, y, dz], [dx - r, y, dz], 0x593e3a);
      m.tri([dx - r, y, dz], [dx + r, y, dz], [dx, y + r * 0.83, dz], 0x595566);
      for (const s of [-1, 1]) {
        const edge = dx + s * (r + 0.048);
        if (s === 1)
          m.beam([dx + r * 0.48, y, dz - 0.21], [dx + r * 0.48, y + r, dz - 0.21], 0.075, 0x2d2634);
        m.quad(
          [dx, y + r * 0.83, dz + 0.04],
          [edge, y, dz + 0.04],
          [edge, y, dz - 0.69],
          [dx, y + r * 0.83, dz - 0.69],
          0x434d64,
        );
        m.quad([edge, 0, dz], [edge, y, dz], [edge, y, dz - 0.69], [edge, 0, dz - 0.69], 0x323b59);
        if (seed() < 0.48) continue;
        const u = dx + s * r * 0.56;
        m.quad(
          [u - 0.055, y - 0.17, dz + 0.02],
          [u + 0.055, y - 0.17, dz + 0.02],
          [u + 0.055, y - 0.052, dz + 0.02],
          [u - 0.055, y - 0.052, dz + 0.02],
          0xffd788,
        );
        m.light([u, y - 0.12, dz + 0.06], 0.8 + seed() * 1.25, seed());
      }
    }
  }
  return m.build(state);
}
