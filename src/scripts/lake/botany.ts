import { DoubleSide, Mesh, ShaderMaterial } from "three";
import type { Model, Point } from "./models";
import { geometry, type State } from "./world";

export class Branches {
  private v: number[] = [];
  private uv: number[] = [];
  private faces: number[] = [];
  private underside: number[] = [];
  sheet(a: Point, b: Point, dx: number, dy: number, dz: number, tone: number, secondary = false) {
    const i = this.v.length / 3;
    for (const p of [a, b]) {
      for (const side of [-1, 1]) {
        this.v.push(p[0] + side * dx, p[1] + side * dy, p[2] + side * dz);
        this.uv.push(Number(p === b), side * 0.5 + 0.5, tone);
      }
    }
    (secondary ? this.underside : this.faces).push(i, i + 1, i + 2, i + 2, i + 1, i + 3);
  }
  build(state: State) {
    if (!this.v.length) return;
    const front = this.faces.length;
    const geo = geometry(this.v, this.uv, this.faces.concat(this.underside));
    const full = geo.index!.count;
    const tree = new Mesh(
      geo,
      new ShaderMaterial({
        uniforms: state,
        side: DoubleSide,
        vertexShader: `
        attribute vec3 detail;
        uniform float clock;
        varying vec3 leaf;
        void main(){
          leaf=detail;
          vec3 p=position;
          p.x+=sin(clock*1.28+position.x*1.32+p.z)*.041*detail.x;
          p.y+=sin(clock*1.65+position.x*2.62+p.z)*.018*detail.x;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
        fragmentShader: `
        varying vec3 leaf;
        uniform sampler2D needles;
        uniform float dawn;
        uniform vec4 air;
        void main(){
          vec4 twig=texture2D(needles,leaf.xy);
          if(twig.a<.195)discard;
          float tips=leaf.z*(.16+.48*twig.r+.46*leaf.x);
          float fleck=smoothstep(.08,.37,twig.a)*(1.-smoothstep(.52,.96,twig.a));
          tips+=fleck*.25;
          vec3 color=mix(vec3(.009,.022,.048),vec3(.049,.149,.183),dawn);
          color+=mix(vec3(.065,.144,.174),vec3(.255,.316,.209),dawn)*tips;
          color+=vec3(.56,.65,.83)*air.z*smoothstep(.32,.9,tips);
          color=mix(color,mix(vec3(.19,.29,.42),vec3(.78,.85,.95),dawn),air.x*.16);
          gl_FragColor=vec4(color,1.);
        }`,
      }),
    );
    // Cull the intersecting underside of small, distant boughs. Stable
    // upper fans preserve the silhouette as the camera approaches.
    tree.onBeforeRender = (_renderer, _scene, camera) => {
      const distance = camera.position.z - tree.matrixWorld.elements[14];
      geo.setDrawRange(0, distance > 29 ? front : full);
    };
    return tree;
  }
}

// Independent, crossed fans follow each bough, with drooping outer needles.
export function spruce(m: Model, root: Point, h: number, rand: () => number, detail = 1) {
  const [x, y, z] = root;
  const lean = (rand() - 0.5) * h * 0.078;
  const branches = [26, 74, 125][detail];
  const width = h * (0.158 + rand() * 0.071);
  const tip: Point = [x + lean * 0.79, y + 0.79 * h, z];
  m.beam([x, y - 0.09, z], tip, h * 0.013, 0x382f2c);
  m.tri([tip[0] - 0.01, tip[1], z], [tip[0] + 0.01, tip[1], z], [x + lean, y + h, z], 0x0c2026);
  for (let i = 0; i < branches; i++) {
    const f = (i + rand() * 0.21) / branches;
    const angle = i * 2.3999 + rand() * 0.43;
    const length = width * (0.68 + 0.56 * rand()) * (1 - f) ** 0.77;
    const a: Point = [x + lean * f, y + (0.14 + 0.858 * f) * h, z];
    const dx = Math.cos(angle) * length,
      dz = Math.sin(angle) * length;
    const b: Point = [a[0] + dx, a[1] - (0.09 + rand() * 0.48) * length + 0.04 * f * h, z + dz];
    const shade = 0.23 + 0.44 * rand() + 0.09 * f + 0.19 * Math.max(0, -dx / length);
    m.foliage.sheet(a, b, dz * 0.38, 0.12 * length, -dx * 0.38, shade);
    m.foliage.sheet(a, b, -dz * 0.15, 0.328 * length, dx * 0.15, shade * 0.76, true);
  }
}

// Interlocked strata with a broken bevel. The bottom skirt passes below
// water or into the next stone, even at the crest of a wave.
export function granite(m: Model, at: Point, r: Point, rand: () => number) {
  const sides = 7,
    angle = rand() * 3;
  const tilt = rand() * 0.48 - 0.24;
  const ring: Point[][] = [[], [], []];
  const palette = [0x424858, 0x485765, 0x3a4553, 0x343d52, 0x637380];
  const tint = palette[Math.floor(rand() * palette.length)];
  for (let i = 0; i < sides; i++) {
    const a = angle + ((i + rand() * 0.29) * Math.PI * 2) / sides;
    const dx = Math.cos(a) * (0.78 + 0.38 * rand()),
      dz = Math.sin(a);
    for (let j = 0; j < 3; j++) {
      const k = [1.06, 0.86, 0.54][j] + 0.12 * rand();
      ring[j].push([
        at[0] + r[0] * (dx * k + j * 0.072),
        at[1] + r[1] * ([-0.64, 0.47, 0.92][j] + dx * tilt + 0.14 * rand()),
        at[2] + r[2] * dz * k,
      ]);
    }
  }
  for (let i = 0; i < sides; i++) {
    const k = (i + 1) % sides;
    for (let j = 0; j < 2; j++) m.quad(ring[j][i], ring[j][k], ring[j + 1][k], ring[j + 1][i], tint);
    if (i > 0 && k !== 0) m.tri(ring[2][0], ring[2][i], ring[2][k], tint);
  }
}
