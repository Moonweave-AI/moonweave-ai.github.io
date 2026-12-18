import {
  AdditiveBlending,
  BufferAttribute,
  DoubleSide,
  Group,
  Mesh,
  Points,
  ShaderMaterial,
  Vector3,
} from "three";
import { turn, tau, lamp, steel, gilded } from "./foundry";
import { Branches, spruce, granite } from "./botany";
import { timber as cabinLight, shoreline, canvas, inspection, upholstery, glazing } from "./lighting";
import { geometry, random, type State } from "./world";

export type Point = [number, number, number];

const axisX = new Vector3(1, 0, 0),
  axisZ = new Vector3(0, 0, 1);

// Batch the small structural parts into one mesh per moving object. Hand-set
// timber, brass and canvas values are graded under the same sky in the shader.
export class Model {
  foliage = new Branches();
  private vertices: number[] = [];
  private colors: number[] = [];
  private faces: number[] = [];
  lamps: number[] = [];
  sizes: number[] = [];

  // Paint is constant across a part. Lighting derives the normal from the
  // projected face, so a beam can share eight corners without rounding edges.
  private paint(rgb: number, count: number) {
    const r = rgb >> 16,
      g = (rgb >> 8) & 255,
      b = rgb & 255;
    for (let i = 0; i < count; i++) this.colors.push(r, g, b, 255);
  }
  tri(a: Point, b: Point, c: Point, rgb: number) {
    const i = this.vertices.length / 3;
    this.vertices.push(...a, ...b, ...c);
    this.paint(rgb, 3);
    this.faces.push(i, i + 1, i + 2);
  }
  quad(a: Point, b: Point, c: Point, d: Point, rgb: number) {
    const i = this.vertices.length / 3;
    this.vertices.push(...a, ...b, ...c, ...d);
    this.paint(rgb, 4);
    this.faces.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  beam(a: Point, b: Point, w: number, rgb: number, thickness = w) {
    const dir = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    const u = new Vector3()
      .crossVectors(dir, Math.abs(dir.z) > 0.91 ? axisX : axisZ)
      .normalize()
      .multiplyScalar(w * 0.5);
    const v = new Vector3()
      .crossVectors(dir, u)
      .normalize()
      .multiplyScalar(thickness * 0.5);
    const i = this.vertices.length / 3;
    for (const p of [a, b]) {
      for (let k = 0; k < 4; k++) {
        const du = k < 2 ? 1 : -1,
          dv = k === 1 || k === 2 ? 1 : -1;
        this.vertices.push(
          p[0] + du * u.x + dv * v.x,
          p[1] + du * u.y + dv * v.y,
          p[2] + du * u.z + dv * v.z,
        );
      }
    }
    this.paint(rgb, 8);
    for (let k = 0; k < 4; k++) {
      const l = i + k,
        r = i + ((k + 1) % 4);
      this.faces.push(l, r, r + 4, l, r + 4, l + 4);
    }
    this.faces.push(i, i + 1, i + 2, i, i + 2, i + 3, i + 4, i + 5, i + 6, i + 4, i + 6, i + 7);
  }
  light(p: Point, diameter: number, tint = 0.5) {
    this.lamps.push(...p);
    this.sizes.push(diameter, tint, this.lamps.length * 0.31);
  }
  build(uniforms: State, material: "room" | "sail" | "shore" | "coach" | "glazing" = "shore") {
    const group = new Group();
    const parts = geometry(this.vertices, undefined, this.faces);
    parts.setAttribute("detail", new BufferAttribute(new Uint8Array(this.colors), 4, true));
    const mesh = new Mesh(
      parts,
      new ShaderMaterial({
        uniforms,
        defines: material === "sail" ? { SAIL: 1 } : {},
        side: DoubleSide,
        vertexShader: `
        attribute vec3 detail;
        uniform float clock;
        varying vec3 paint, point, local;
        varying vec4 projected;
        void main(){
          paint=detail;local=position;
          vec3 p=position;
          #ifdef SAIL
          if(paint.b>.61 && paint.r<paint.b && p.y>.37)
            p.z+=.027*sin(2.7*clock+5.*p.y)*sin(3.14*clamp(abs(p.x),0.,1.));
          if(p.y>2.32 && p.x<-.04) p.z+=.18*p.x*sin(clock*5.1+18.*p.x);
          #else
          if(paint.g>paint.r*1.48 && paint.g>paint.b*.69)
            p.x+=.011*max(.0,p.y)*sin(.8*clock+.74*p.z+.58*p.x);
          #endif
          point=(modelMatrix*vec4(p,1.)).xyz;
          projected=projectionMatrix*viewMatrix*vec4(point,1.);
          gl_Position=projected;
        }
      `,
        fragmentShader:
          inspection +
          { room: cabinLight, sail: canvas, shore: shoreline, coach: upholstery, glazing }[material],
        transparent: material === "glazing",
        depthWrite: material !== "glazing",
      }),
    );
    group.add(mesh);
    const leaves = this.foliage.build(uniforms);
    if (leaves) group.add(leaves);
    if (this.lamps.length) group.add(lightPoints(this.lamps, this.sizes, uniforms));
    return group;
  }
}

export function lightPoints(xyz: number[], sizes: number[], uniforms: State) {
  const lights = new Points(
    geometry(xyz, sizes),
    new ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: `
      attribute vec3 detail;
      uniform float clock, pixel, dawn;
      varying vec3 light;
      void main(){
        vec4 v=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(detail.x*550./(-v.z),2.,135.)*pixel;
        light=mix(vec3(1.,.46,.16),vec3(1.,.84,.48),detail.y);
        light*=(.86+.14*sin(clock*2.+detail.z*81.))*(1.-dawn*.67);
      }
    `,
      fragmentShader: `
      varying vec3 light;
      void main(){
        float r=2.*length(gl_PointCoord-.5);
        float glow=exp(-r*5.)*.56+1.66*exp(-r*r*117.);
        gl_FragColor=vec4(light,glow);
      }
    `,
    }),
  );
  lights.renderOrder = 5;
  return lights;
}

export function studio(uniforms: State, small: boolean) {
  const m = new Model(),
    rand = random(979),
    frame = 0x392327,
    oak = 0x976142,
    edge = 0xe19a54;
  for (let i = 0; i < (small ? 22 : 52); i++) {
    const x = -6 + rand() * 20,
      z = -5 - rand() * 5;
    spruce(m, [x, 0.05, z], 3.2 + rand() * 8, rand, small ? 0 : 1);
  }
  for (let i = 0; i < 18; i++)
    granite(m, [-6.2 + i * 1.12, -0.23, -6.1 + rand()], [1.8, 0.5 + rand() * 0.51, 4.3], rand);
  spruce(m, [5.93, 0.27, -1.56], 8.3, rand, 2);
  spruce(m, [7.4, 0.24, 0.4], 10, rand, 2);
  // Deck, moorings and lanterns.
  for (let i = 0; i < 23; i++)
    m.beam(
      [-6, 0.38, -3 + i * 0.25],
      [8, 0.38, -3 + i * 0.25],
      0.17,
      i % 3 === 0 ? 0x4f3940 : 0x674533,
      0.246,
    );
  for (let i = 0; i < 13; i++) {
    const x = i * 1.12 - 5.9;
    m.beam([x, -0.5, 2.51], [x, 0.68, 2.51], 0.15, frame);
    if (i < 12 && i !== 1) {
      for (let j = 0; j < 5; j++) {
        const p = (v: number): Point => [x + 1.12 * v, 0.651 - 0.121 * Math.sin(v * Math.PI), 2.51];
        m.beam(p(j / 5), p((j + 1) / 5), 0.018, 0x986f48);
      }
    }
    if (i % 4 === 0) {
      turn(
        m,
        [x, 0.68, 2.51],
        [0, 1, 0],
        [
          [0, 0.133, steel],
          [0.06, 0.133, gilded],
          [0.083, 0.096, steel],
          [0.304, 0.096, lamp],
          [0.319, 0.16, steel],
          [0.384, 0.051, gilded],
          [0.41, 0, steel],
        ],
        12,
      );
      for (const dx of [-0.074, 0.074])
        for (const dz of [-0.07, 0.07])
          m.beam([x + dx, 0.738, 2.51 + dz], [x + dx, 1, 2.51 + dz], 0.017, steel);
      m.light([x, 0.9, 2.64], 2.05);
    }
  }
  for (let i = 0; i < 15; i++)
    m.beam([-5.6, 0.38, 2.78 + i * 0.255], [-4, 0.38, 2.78 + i * 0.255], 0.15, i % 2 ? oak : 0x583527, 0.247);
  for (let j = 0; j < 3; j++)
    for (const x of [-5.6, -4]) m.beam([x, -0.5, 3.3 + j * 1.47], [x, 0.65, 3.3 + j * 1.47], 0.126, frame);
  m.light([-5.6, 0.76, 6.24], 1.74);
  // Glazed gable with exposed rafters and a recessed, lit workroom.
  m.quad([-3, 0.4, -2], [3, 0.4, -2], [3, 3.2, -2], [-3, 3.2, -2], 0xb56131);
  m.tri([-3, 3.2, -2], [3, 3.2, -2], [0, 5.3, -2], 0xb46b34);
  for (const s of [-1, 1]) {
    const x = 3.5 * s;
    m.quad([0, 5.47, 2.25], [x, 2.97, 2.25], [x, 2.97, -3.35], [0, 5.47, -3.35], 0x61412e);
    for (let i = 0; i < 26; i++) {
      const z = 2.24 - 0.218 * i;
      m.beam([0, 5.5, z], [x, 2.99, z], 0.023, 0x323748);
    }
    m.beam([0, 5.45, 2.28], [x, 2.95, 2.28], 0.175, frame);
    m.beam([0, 5.38, 2.21], [x, 2.88, 2.21], 0.054, edge);
    m.quad(
      [s * 2.98, 0.38, -2],
      [s * 2.98, 0.38, 1.84],
      [s * 2.98, 3.16, 1.84],
      [s * 2.98, 3.16, -2],
      0x805037,
    );
    for (let i = 0; i < 17; i++)
      m.beam([s * 3.015, 0.51 + i * 0.16, -2], [s * 3.015, 0.51 + i * 0.16, 1.85], 0.04, frame);
    m.beam([s * 3, 0.4, 1.84], [s * 3, 3.31, 1.84], 0.17, frame);
    m.beam([s * 1.97, 2.86, 1.59], [s * 1.97, 3.94, 1.59], 0.02, frame);
    m.beam([s * 1.97, 2.73, 1.59], [s * 1.97, 2.89, 1.59], 0.15, 0xffc983);
    m.light([s * 1.97, 2.77, 1.73], 3.8, 0.26);
    m.beam([s * 1.92, 3.12, 1.8], [0, 5.26, 1.8], 0.082, oak);
    m.beam([s * 3.03, 0.41, 1.86], [s * 3.03, 3.26, 1.86], 0.186, frame);
    m.beam([s * 3.41, 2.98, 1.89], [0, 5.42, 1.89], 0.19, oak);
    m.beam([s * 3, 0.4, -2], [s * 3, 3.28, -2], 0.14, frame);
  }
  for (let i = 0; i <= 10; i++) {
    const x = -3 + i * 0.6;
    m.beam([x, 0.39, 1.81], [x, 5.5 - 0.717 * Math.abs(x), 1.81], i % 5 === 0 ? 0.13 : 0.067, frame);
  }
  for (const y of [0.55, 2.38, 3.12]) m.beam([-3, y, 1.86], [3, y, 1.86], 0.091, frame);
  for (let k = 0; k < 6; k++) {
    const y = 0.55 + k * 0.41;
    m.beam([0.6, y, -1.35], [2.86, y, -1.35], 0.095, frame, 0.6);
    for (let j = 0; j < 21; j++) {
      const x = 0.67 + j * 0.1;
      m.beam(
        [x, y, -1.22],
        [x, y + 0.17 + rand() * 0.18, -1.22],
        0.077,
        rand() > 0.5 ? 0x6a3521 : 0xec9e5d,
        0.23,
      );
    }
  }
  m.beam([-2.46, 1.18, 0.72], [0.43, 1.18, 0.72], 0.1, frame, 0.77);
  for (const x of [-2.3, 0.32]) m.beam([x, 0.4, 0.71], [x, 1.22, 0.71], 0.087, frame);
  m.beam([-1.91, 1.2, 0.79], [-1.68, 1.91, 0.78], 0.04, frame);
  turn(
    m,
    [-1.68, 1.7, 0.77],
    [0, 1, 0],
    [
      [0, 0.246, edge],
      [0.062, 0.246, gilded],
      [0.26, 0.086, lamp],
      [0.308, 0, gilded],
    ],
  );
  turn(
    m,
    [-1.91, 1.235, 0.79],
    [0, 1, 0],
    [
      [0, 0.14, edge],
      [0.037, 0.14, frame],
      [0.058, 0, edge],
    ],
  );
  // A lunar clock in the gable, framed by purlins.
  turn(
    m,
    [0, 3.97, 1.873],
    [0, 0, 1],
    [
      [0, 0.52, oak],
      [0.09, 0.52, frame],
      [0.114, 0.475, gilded],
      [0.115, 0, 0x283346],
    ],
    48,
  );
  for (let i = 0; i < 24; i++) {
    const a = (tau * i) / 24;
    m.beam(
      [0.39 * Math.sin(a), 3.97 + 0.39 * Math.cos(a), 2],
      [0.452 * Math.sin(a), 3.97 + 0.452 * Math.cos(a), 2],
      i % 2 ? 0.016 : 0.031,
      i % 2 ? edge : lamp,
    );
  }
  m.beam([0, 3.97, 2], [-0.207, 4.15, 2], 0.036, lamp);
  m.beam([0, 3.97, 2.01], [0.24, 4.217, 2.01], 0.023, lamp);
  // Brass shadow box and the open leather binding below the star chart.
  for (const y of [1.19, 2.78]) {
    m.beam([-2.846, y, -1.94], [0.346, y, -1.94], 0.078, frame);
    m.beam([-2.831, y, -1.889], [0.331, y, -1.889], 0.014, gilded);
  }
  for (const x of [-2.83, 0.33]) {
    m.beam([x, 1.19, -1.94], [x, 2.78, -1.94], 0.074, frame);
    m.beam([x, 1.19, -1.889], [x, 2.78, -1.889], 0.012, gilded);
  }
  m.beam([-1.499, 1.233, 0.819], [-1.041, 1.233, 0.819], 0.011, 0x682e21, 0.439);
  for (let i = 0; i < 8; i++) {
    const y = 1.241 + i * 0.0026;
    m.beam([-1.485, y, 0.819], [-1.055, y, 0.819], 0.0026, i % 2 ? 0xb38054 : 0xc1aa83, 0.416);
  }
  // Pen, cap, nib, and ink bottle.
  turn(
    m,
    [-1.56, 1.249, 0.997],
    [0.017, 0, -1],
    [
      [0, 0.006, gilded],
      [0.005, 0.009, frame],
      [0.205, 0.009, 0x163c48],
      [0.211, 0.009, gilded],
      [0.234, 0.008, frame],
      [0.236, 0.01, gilded],
      [0.263, 0, gilded],
    ],
  );
  turn(
    m,
    [-1.592, 1.23, 0.608],
    [0, 1, 0],
    [
      [0, 0.051, steel],
      [0.013, 0.056, 0x1a273b],
      [0.071, 0.05, 0x294055],
      [0.09, 0.032, gilded],
      [0.104, 0.029, steel],
      [0.109, 0.032, edge],
      [0.115, 0, frame],
    ],
  );
  // Ribbed lacquered shade, swivelling brass hinges and lamp pull.
  turn(
    m,
    [-1.68, 1.7, 0.77],
    [0, 1, 0],
    [
      [0, 0.252, gilded],
      [0.012, 0.253, frame],
      [0.017, 0.253, gilded],
      [0.068, 0.25, 0x25514b],
      [0.233, 0.15, 0x204c45],
      [0.256, 0.108, gilded],
      [0.319, 0.033, frame],
      [0.33, 0, gilded],
    ],
    56,
  );
  for (let i = 0; i < 24; i++) {
    const t = (tau * i) / 24;
    m.beam(
      [-1.68 + 0.251 * Math.cos(t), 1.768, 0.77 + 0.251 * Math.sin(t)],
      [-1.68 + 0.145 * Math.cos(t), 1.935, 0.77 + 0.145 * Math.sin(t)],
      0.004,
      gilded,
    );
  }
  for (let i = 0; i < 41; i++) {
    const y = 1.7 - 0.006 * i;
    m.beam([-1.47, y, 0.8], [-1.47, y - 0.006, 0.8], i % 2 ? 0.002 : 0.004, gilded);
  }
  turn(
    m,
    [-1.47, 1.453, 0.8],
    [0, -1, 0],
    [
      [0, 0.006, frame],
      [0.024, 0.012, gilded],
      [0.039, 0, gilded],
    ],
  );
  for (const [x, y] of [
    [-1.87, 1.326],
    [-1.78, 1.59],
    [-1.82, 1.437],
  ])
    turn(
      m,
      [x, y, 0.803],
      [0, 0, 1],
      [
        [0, 0.028, gilded],
        [0.01, 0.028, frame],
        [0.019, 0.018, gilded],
        [0.02, 0, gilded],
      ],
    );
  turn(
    m,
    [0.032, 1.23, 0.74],
    [0, 1, 0],
    [
      [0, 0.066, steel],
      [0.143, 0.085, 0x8d7772],
      [0.148, 0.079, edge],
      [0.134, 0.07, oak],
      [0.121, 0, frame],
    ],
  );
  for (let i = 0; i < 13; i++) {
    const x = (i - 6) * 0.42;
    m.beam([x, 2.951, -0.46], [x, 3.52, -0.46], 0.034, oak);
  }
  m.beam([-2.56, 3.52, -0.46], [2.56, 3.52, -0.46], 0.081, edge);
  m.beam([-2.98, 2.93, -1.216], [2.98, 2.93, -1.216], 0.101, frame, 1.52);
  m.light([-1.68, 1.71, 0.92], 3.4);
  for (let j = 0; j < 5; j++) {
    const y = 1.231 + j * 0.057,
      x = -0.863 + 0.027 * Math.cos(4 * j),
      z = 0.655 + j * 0.007;
    const skin = [0x45292b, 0x263844, 0x904432, 0x284d47, 0x66322b][j];
    m.beam([x, y + 0.029, z], [x + 0.425, y + 0.029, z], 0.044, 0xb5946a, 0.304);
    for (const h of [0.004, 0.053]) m.beam([x - 0.009, y + h, z], [x + 0.439, y + h, z], 0.007, skin, 0.33);
    turn(
      m,
      [x, y + 0.028, z + 0.148],
      [1, 0, 0],
      [
        [0, 0.029, skin],
        [0.426, 0.029, skin],
      ],
      16,
    );
    for (const bx of [0.026, 0.041, 0.371, 0.385])
      turn(
        m,
        [x + bx, y + 0.028, z + 0.148],
        [1, 0, 0],
        [
          [0, 0.03, gilded],
          [0.006, 0.03, gilded],
        ],
        16,
      );
    for (const h of [0.016, 0.039])
      m.beam([x + 0.126, y + h, z + 0.175], [x + 0.29, y + h, z + 0.175], 0.002, gilded);
    for (let k = 0; k < 28; k++) {
      const a = x + 0.141 + 0.005 * k;
      if (k % 6) m.beam([a, y + 0.022, z + 0.178], [a, y + 0.025 + 0.009 * rand(), z + 0.178], 0.002, gilded);
    }
  }
  m.beam([-0.73, 0.43, 1.24], [-0.73, 0.88, 1.24], 0.1, frame);
  m.beam([-1.05, 0.88, 1.22], [-0.41, 0.88, 1.22], 0.084, oak, 0.61);
  m.beam([-0.73, 0.88, 1.49], [-0.73, 1.54, 1.52], 0.58, 0x73432c, 0.086);
  m.beam([-3.94, 0.44, 3.22], [-3.94, 1.1, 3.22], 0.087, frame);
  m.beam([-3.94, 1.07, 3.22], [-3.94, 1.35, 3.22], 0.15, 0xffc975);
  m.light([-3.94, 1.21, 3.3], 2.38);
  for (let i = 0; i < 7; i++) {
    m.beam([1.89, 4.81 + i * 0.086, -1.4], [1.89, 4.871 + i * 0.086, -1.4], 0.531, 0x743e37);
  }
  m.beam([1.89, 5.47, -1.4], [1.89, 5.57, -1.4], 0.74, steel);
  m.beam([1.9, 3.45, -1.4], [1.9, 5.29, -1.4], 0.48, frame);
  const house = m.build(uniforms, "room");
  const glass = new Mesh(
    geometry(
      [-2.96, 0.52, 1.76, 2.96, 0.52, 1.76, 2.96, 3.19, 1.76, 0, 5.26, 1.76, -2.96, 3.19, 1.76],
      undefined,
      [0, 1, 2, 0, 2, 4, 4, 2, 3],
    ),
    new ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec3 eye; void main(){
      vec4 v=modelViewMatrix*vec4(position,1.);
      eye=-v.xyz;
      gl_Position=projectionMatrix*v;
    }`,
      fragmentShader: `varying vec3 eye; uniform sampler2D grain;
    void main(){
      vec3 n=normalize(eye);
      float sheen=pow(1.-n.z,2.);
      float wisp=texture2D(grain,n.xy*.14).r;
      float streak=smoothstep(.975,1.,sin(24.*n.x-7.*n.y+1.3*wisp));
      gl_FragColor=vec4(.29,.50,.86,.05+.085*streak+.13*wisp+sheen);
    }`,
    }),
  );
  glass.renderOrder = 4;
  house.add(glass);
  return house;
}
