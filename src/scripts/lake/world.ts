import {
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

export function skyState() {
  return {
    clock: { value: 0 },
    dawn: { value: 0 },
    air: { value: new Vector4(0, 0, 0, 0) }, // mist, rain, snow, aurora
    course: { value: 0 },
    transit: { value: new Vector3() }, // thread spread, signed drift, progress
    lake: { value: new Vector2() }, // aspect ratio, waterline measured from bottom
    pixel: { value: 1 },
    sun: { value: new Vector3() }, // projected crescent centre and radius
    wind: { value: new Vector2() },
    flare: { value: new Vector3(-5, -5, -10) },
    touch: { value: new Vector2(-5, -5) },
    wakes: { value: Array.from({ length: 4 }, () => new Vector4(0, 0, -10, 0)) },
    grain: { value: noiseMap() },
    skiff: { value: new Vector3() },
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

// The scene and its reflection share a display-referred palette. Only the water
// and sky need noise, sampled from the same mipmapped, tileable random field.
export const atmosphere = `
  uniform float clock, dawn, pixel, course;
  uniform vec4 air;
  uniform vec2 lake, wind, touch;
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
