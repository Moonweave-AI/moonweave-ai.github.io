import { AdditiveBlending, DoubleSide, Group, Mesh, Points, ShaderMaterial, Vector3 } from "three";
import { timber as cabinLight, shoreline } from "./lighting";
import { geometry, random, type State } from "./world";

export type Point = [number, number, number];

// Batch the small structural parts into one mesh per moving object. Hand-set
// timber, brass and canvas values are graded under the same sky in the shader.
export class Model {
  vertices: number[] = [];
  colors: number[] = [];
  lamps: number[] = [];
  sizes: number[] = [];
  tri(a: Point, b: Point, c: Point, rgb: number) {
    this.vertices.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++)
      this.colors.push((rgb >> 16) / 255, ((rgb >> 8) & 255) / 255, (rgb & 255) / 255);
  }
  quad(a: Point, b: Point, c: Point, d: Point, rgb: number) {
    this.tri(a, b, c, rgb);
    this.tri(a, c, d, rgb);
  }
  beam(a: Point, b: Point, w: number, rgb: number, thickness = w) {
    const dir = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    const axis = Math.abs(dir.z) > 0.91 ? new Vector3(1, 0, 0) : new Vector3(0, 0, 1);
    const u = new Vector3()
      .crossVectors(dir, axis)
      .normalize()
      .multiplyScalar(w * 0.5);
    const v = new Vector3()
      .crossVectors(dir, u)
      .normalize()
      .multiplyScalar(thickness * 0.5);
    const edge = (p: Point) =>
      [0, 1, 2, 3].map(
        (i) =>
          new Vector3(...p)
            .addScaledVector(u, i < 2 ? 1 : -1)
            .addScaledVector(v, i === 1 || i === 2 ? 1 : -1)
            .toArray() as Point,
      );
    const l = edge(a),
      r = edge(b);
    for (let i = 0; i < 4; i++) this.quad(l[i], l[(i + 1) % 4], r[(i + 1) % 4], r[i], rgb);
    this.quad(l[0], l[1], l[2], l[3], rgb);
    this.quad(r[0], r[1], r[2], r[3], rgb);
  }
  light(p: Point, diameter: number, tint = 0.5) {
    this.lamps.push(...p);
    this.sizes.push(diameter, tint, this.lamps.length * 0.31);
  }
  build(uniforms: State, material: "room" | "sail" | "shore" = "shore") {
    const group = new Group();
    const mesh = new Mesh(
      geometry(this.vertices, this.colors),
      new ShaderMaterial({
        uniforms,
        defines: material === "sail" ? { SAIL: 1 } : {},
        side: DoubleSide,
        vertexShader: `
        attribute vec3 detail;
        uniform float clock;
        varying vec3 paint, point, local;
        void main(){
          paint=detail;local=position;
          vec3 p=position;
          #ifdef SAIL
          if(paint.b>.61 && paint.r<paint.b && p.y>.25)
            p.z+=.044*sin(2.7*clock+5.*p.y)*sin(3.14*clamp(abs(p.x),0.,1.));
          #endif
          point=(modelMatrix*vec4(p,1.)).xyz;
          gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
        }
      `,
        fragmentShader:
          material === "room"
            ? cabinLight
            : material === "shore"
              ? shoreline
              : `
        varying vec3 paint, point;
        uniform float dawn;
        void main(){
          vec3 n=normalize(cross(dFdx(point),dFdy(point)));
          float sheen=abs(dot(n,normalize(vec3(.53,.7,.45))));
          vec3 col=paint*(.67+.49*sheen);
          if(paint.r>paint.b*1.7 && paint.r>.56) col=paint*(1.-.31*dawn);
          else col+=dawn*(.07+.15*sheen);
          gl_FragColor=vec4(col,1.);
        }
      `,
      }),
    );
    group.add(mesh, lightPoints(this.lamps, this.sizes, uniforms));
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

export function boat(uniforms: State) {
  const m = new Model(),
    timber = 0x382a2c;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 20; i++) {
      const edge = (j: number, t: number): Point => {
        const u = j / 20;
        return [
          (u - 0.5) * (1.5 + 0.46 * t),
          -0.11 + t * (0.29 + 0.13 * (2 * u - 1) ** 2),
          s * 0.3 * Math.sin(u * Math.PI) * (0.4 + t * 0.6),
        ];
      };
      m.quad(edge(i, 0), edge(i, 1), edge(i + 1, 1), edge(i + 1, 0), s > 0 ? 0x26394b : 0x141f32);
      m.quad(edge(i, 0.82), edge(i, 0.9), edge(i + 1, 0.9), edge(i + 1, 0.82), 0xb37c47);
      m.beam(edge(i, 1), edge(i + 1, 1), 0.022, 0xe1c79f);
    }
    const sail = (j: number, k: number): Point => {
      const u = j / 10,
        v = k / 15;
      return [
        s * (0.047 + (s === 1 ? 0.69 : 0.83) * u * (1 - v)),
        0.42 + v * (s === 1 ? 1.55 : 1.8) + 0.07 * u * (1 - v),
        (0.13 * Math.sin(u * Math.PI) + s * 0.12 * u) * (1 - v),
      ];
    };
    for (let j = 0; j < 10; j++)
      for (let k = 0; k < 15; k++) {
        m.quad(sail(j, k), sail(j + 1, k), sail(j + 1, k + 1), sail(j, k + 1), s === 1 ? 0xa2badb : 0xe3efff);
      }
    for (let k = 0; k < 15; k += 3) m.beam(sail(0, k), sail(10, k), 0.012, 0xa2c2dd);
    m.beam([0, 2.31, 0], [s * 0.94, 0.28, 0], 0.011, 0xb6c9d9);
  }
  m.beam([0, 0.1, 0], [0, 2.35, 0], 0.028, 0xb49175);
  m.tri([0, 2.35, 0], [0, 2.22, 0], [-0.43, 2.24, 0], 0xffaa48);
  m.beam([-0.48, 0.165, 0], [0.36, 0.165, 0], 0.15, timber, 0.36);
  m.light([-0.21, 0.29, 0.23], 1.1);
  m.light([0, 2.33, 0.02], 0.29);
  return m.build(uniforms, "sail");
}

export function studio(uniforms: State, small: boolean) {
  const m = new Model(),
    rand = random(979),
    frame = 0x392327,
    oak = 0x976142,
    edge = 0xe19a54;
  function pine(x: number, z: number, h: number) {
    m.beam([x, -0.3, z], [x, 0.85 * h, z], 0.013 * h, 0x171725);
    for (let k = 0; k < 18; k++) {
      const y = h * (0.12 + (0.86 * k) / 18);
      const r = (1 - k / 18) * h * (0.21 + rand() * 0.064);
      for (let b = 0; b < 9; b++) {
        const a = rand() * Math.PI * 2;
        const tip: Point = [x + Math.cos(a) * r, y - h * 0.03 * rand(), z + Math.sin(a) * r];
        const green = rand() > 0.74 ? 0x142638 : 0x091625;
        m.tri(
          [x, y + h * 0.12, z],
          tip,
          [x + Math.cos(a + 0.7) * r * 0.77, y - 0.05 * h, z + Math.sin(a + 0.7) * r * 0.77],
          green,
        );
        for (let j = 0; j < (small ? 1 : 5); j++) {
          const u = 0.5 + j * 0.1;
          const p: Point = [x + (tip[0] - x) * u, y + 0.065 * h * (1 - u), z + (tip[2] - z) * u];
          m.tri(
            p,
            [p[0] - 0.17, y - 0.08 * h * rand(), p[2]],
            [p[0] + 0.17, y - 0.08 * h * rand(), p[2]],
            green,
          );
        }
      }
    }
  }
  for (let i = 0; i < (small ? 11 : 30); i++) pine(-6 + rand() * 20, -5 - rand() * 5, 3.2 + rand() * 8);
  pine(5.93, -1.56, 8.3);
  pine(7.4, 0.4, 10);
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
    if (i % 4 === 0) {
      m.beam([x, 0.68, 2.51], [x, 1.02, 2.51], 0.13, 0xffcc72);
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
  m.tri([-1.68, 2, 0.77], [-2, 1.73, 0.77], [-1.36, 1.73, 0.77], 0xffd589);
  m.light([-1.68, 1.71, 0.92], 3.4);
  for (let j = 0; j < 5; j++)
    m.beam(
      [-0.88, 1.26 + j * 0.057, 0.66],
      [-0.4, 1.26 + j * 0.057, 0.66],
      0.05,
      j % 2 === 0 ? 0xcf994a : 0x49332e,
      0.33,
    );
  m.beam([-0.73, 0.43, 1.24], [-0.73, 0.88, 1.24], 0.1, frame);
  m.beam([-1.05, 0.88, 1.22], [-0.41, 0.88, 1.22], 0.084, oak, 0.61);
  m.beam([-0.73, 0.88, 1.49], [-0.73, 1.54, 1.52], 0.58, 0x73432c, 0.086);
  m.beam([-3.94, 0.44, 3.22], [-3.94, 1.1, 3.22], 0.087, frame);
  m.beam([-3.94, 1.07, 3.22], [-3.94, 1.35, 3.22], 0.15, 0xffc975);
  m.light([-3.94, 1.21, 3.3], 2.38);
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
