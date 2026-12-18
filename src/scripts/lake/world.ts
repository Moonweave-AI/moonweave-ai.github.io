import { surfaces } from "./surfaces";
import {
  CanvasTexture,
  BufferAttribute,
  BufferGeometry,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  Vector2,
  Vector3,
  Vector4,
} from "three";

// Keep the shore and the constellations stable on navigation and across quality levels.
export function random(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function noiseMap() {
  const rand = random(714);
  const data = new Uint8Array(256 * 256 * 4);
  for (let i = 0; i < data.length; ++i) data[i] = rand() * 256;
  const texture = new DataTexture(data, 256, 256);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

// One cutout for a single branch, with smaller shoots on each side. The
// red channel stores the distance to the twig tips for the snow shader.
export function needleMap() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const c = canvas.getContext("2d")!;
  const rand = random(9913);
  c.lineCap = "round";
  function shoot(x: number, y: number, dir: number, len: number, depth: number) {
    const steps = depth === 3 ? 17 : depth === 2 ? 7 : depth === 1 ? 3 : 1;
    c.strokeStyle = ["#ffd7ab", "#9bba79", "#5a7551", "#363d23"][depth];
    c.lineWidth = [1.12, 1.64, 2.49, 4.5][depth];
    c.beginPath();
    c.moveTo(x, y);
    const u = Math.cos(dir) * len,
      v = Math.sin(dir) * len;
    c.lineTo(x + u, y + v);
    c.stroke();
    if (!depth) return;
    for (let k = 0; k < steps; k++) {
      for (const side of [-1, 1]) {
        const f = (k + rand()) / steps;
        const step = (depth === 3 ? 0.217 : 0.42) * (1.08 - 0.66 * f) * (0.52 + rand() * 0.72);
        shoot(x + f * u, y + f * v, dir + side * (0.53 + 0.77 * rand()), Math.max(5, len * step), depth - 1);
      }
    }
  }
  shoot(2, 128, 0, 493, 3);
  return new CanvasTexture(canvas);
}

export function skyState(textures: ReturnType<typeof surfaces>) {
  return {
    ...textures.uniforms,
    clock: { value: 0 },
    dawn: { value: 0 },
    air: { value: new Vector4(0, 0, 0, 0) }, // mist, rain, snow, aurora
    aboard: { value: new Vector2() },
    page: { value: 0 },
    reading: { value: 1 },
    backdrop: { value: 0 }, // continuous focus pull toward the page
    bearing: { value: new Vector2() },
    course: { value: 0 },
    focusPlane: { value: new Vector2() }, // optical distance, aperture
    lake: { value: new Vector2() }, // aspect ratio, waterline measured from bottom
    pixel: { value: 1 },
    sun: { value: new Vector3() }, // projected crescent centre and radius
    wind: { value: new Vector2() },
    flare: { value: new Vector3(-5, -5, -10) },
    touch: { value: new Vector2(-5, -5) },
    wakes: { value: Array.from({ length: 4 }, () => new Vector4(0, 0, -10, 0)) },
    grain: { value: noiseMap() },
    needles: { value: needleMap() },
    skiff: { value: new Vector3() },
    heading: { value: new Vector2(1, 0) },
  };
}
export type State = ReturnType<typeof skyState>;

export function geometry(points: number[], details?: number[], faces?: number[]) {
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(new Float32Array(points), 3));
  if (details) geo.setAttribute("detail", new BufferAttribute(new Float32Array(details), 3));
  if (faces) geo.setIndex(faces);
  return geo;
}

// The sky, surface and models all sample one tileable mipmapped noise field.
export const atmosphere = `
  uniform float clock, dawn, pixel, course;
  uniform vec4 air;
  uniform vec2 lake, wind, touch, bearing;
  uniform vec3 sun, flare;
  uniform sampler2D grain;
  float noise2(vec2 p) {
    vec2 i=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    return texture2D(grain,(i+f+.5)/256.).r;
  }
  float mist(vec2 p){
    mat2 m=mat2(1.6,1.22,-1.22,1.6);
    #ifdef FAST
    return .72*noise2(p)+.28*noise2(m*p);
    #else
    float s=.5*noise2(p);
    p=m*p;
    s+=.26*noise2(p);
    p=m*p;
    s+=.14*noise2(p);
    p=m*p;
    s+=.07*noise2(p);
    return s+.03*noise2(m*p);
    #endif
  }
`;
