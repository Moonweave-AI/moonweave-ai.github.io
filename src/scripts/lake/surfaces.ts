import { ImageBitmapLoader, Texture, TextureLoader, type WebGLRenderer } from "three";

// All shaders in this scene grade in display space. Keep scanned base color
// in that same space and never apply a transfer curve to the packed normals.
export function surfaces() {
  const colorSheet = { value: null as Texture | null };
  const reliefSheet = { value: null as Texture | null };
  const detailMix = { value: 0 };
  const decoder =
    typeof createImageBitmap === "function"
      ? new ImageBitmapLoader().setOptions({ imageOrientation: "flipY", premultiplyAlpha: "none" })
      : undefined;
  let disposed = false;
  const pending: Array<{ slot: typeof colorSheet; texture: Texture }> = [];
  const assets: Texture[] = [];
  async function load(name: string, slot: typeof colorSheet) {
    const url = "/lake/" + name + ".webp";
    try {
      const texture = decoder
        ? new Texture(await decoder.loadAsync(url))
        : await new TextureLoader().loadAsync(url);
      if (decoder) {
        const bitmap = texture.image as ImageBitmap;
        texture.addEventListener("dispose", () => bitmap.close());
        texture.flipY = false;
        texture.needsUpdate = true;
      }
      if (disposed) {
        texture.dispose();
        return;
      }
      texture.anisotropy = 4;
      assets.push(texture);
      pending.push({ slot, texture });
    } catch {
      // Keep the procedural finish when a sheet is unavailable offline.
    }
  }
  // Decode alongside mesh construction. Each upload gets its own turn,
  // even when both files finish in the same browser task.
  void load("surfaces", colorSheet);
  void load("relief", reliefSheet);
  function upload(renderer: WebGLRenderer) {
    const entry = pending.shift();
    if (!entry) return;
    renderer.initTexture(entry.texture);
    entry.slot.value = entry.texture;
  }
  function update(dt: number) {
    if (colorSheet.value && reliefSheet.value) detailMix.value = Math.min(1, detailMix.value + dt * 1.87);
  }
  function dispose() {
    disposed = true;
    decoder?.abort();
    for (const texture of assets) texture.dispose();
    pending.length = 0;
  }
  return { uniforms: { colorSheet, reliefSheet, detailMix }, upload, update, dispose };
}

// Per-face tangent frame from the same local coordinates as the color
// sample. The three-by-two atlas is padded in UV space at each mip level.
export const finish = `
  uniform sampler2D colorSheet,reliefSheet;
  uniform float detailMix;
  struct Surface { vec3 dye; vec3 normal; float roughness; };
  Surface finish(float tile,vec2 uv,vec3 pos,vec3 n){
    vec2 stride=vec2(1./3.,.5);
    vec2 dx=dFdx(uv),dy=dFdy(uv);
    vec3 px=dFdx(pos),py=dFdy(pos);
    vec3 tx=cross(py,n),ty=cross(n,px);
    vec3 u=tx*dx.x+ty*dy.x, v=tx*dx.y+ty*dy.y;
    float scale=inversesqrt(max(1e-12,max(dot(u,u),dot(v,v))));
    vec2 inset=clamp(1.65*max(abs(dx),abs(dy)),.002,.19);
    vec2 p=(vec2(mod(tile,3.),1.-floor(tile/3.))+clamp(fract(uv),inset,1.-inset))*stride;
    vec3 pigment=textureGrad(colorSheet,p,dx*stride,dy*stride).rgb;
    vec3 gloss=textureGrad(reliefSheet,p,dx*stride,dy*stride).rgb;
    vec2 slope=gloss.rg*2.-1.;
    float influence=detailMix*(1.-smoothstep(.045,.16,max(length(dx),length(dy))));
    vec3 bump=normalize(n+influence*scale*(u*slope.x+v*slope.y)*1.47);
    return Surface(mix(vec3(.44),pigment,influence),bump,mix(.59,gloss.b,influence));
  }
  vec3 varnish(vec3 n,vec3 eye,float roughness,float day){
    vec3 r=reflect(-eye,n);
    float fresnel=pow(clamp(1.-dot(n,eye),0.,1.),4.);
    float horizon=exp(-abs(r.y-.075)*14.);
    float gloss=1.-roughness;
    float glint=pow(max(0.,dot(r,normalize(vec3(-.53,.43,.27)))),18.+gloss*91.);
    vec3 reflected=vec3(.28,.48,.81)*(.21+.54*max(0.,r.y)+.41*day)
                   +horizon*vec3(.97,.64,.42);
    return (reflected*(.36+fresnel)+glint*vec3(1.,.86,.71))*gloss;
  }
`;
