import { finish } from "./surfaces";
import { DoubleSide, Group, Mesh, ShaderMaterial, type Scene } from "three";
import { atmosphere, geometry, random, type State } from "./world";

// Ridged multifractal height field. Higher octaves carve snow channels down
// each slope. Strips get coarser in the foothills, away from the skyline.
function relief(x: number, z: number) {
  function h(i: number, j: number) {
    const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  let amp = 0.56,
    sum = 0;
  for (let k = 0; k < 7; k++) {
    const i = Math.floor(x),
      j = Math.floor(z),
      u = x - i,
      v = z - j;
    const n =
      (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
    sum += amp * (1 - Math.abs(2 * n - 1));
    amp *= 0.51;
    [x, z] = [1.93 * x - 0.76 * z, 0.76 * x + 1.93 * z];
  }
  return sum;
}

export async function ridges(scene: Scene, uniforms: State, small: boolean, yieldTask: () => Promise<void>) {
  const peaks = new Group();
  const material = rock(uniforms, small);
  for (const [layer, distance, nX, nZ] of [
    [0, 195, 934, 57],
    [1, 94, 546, 29],
    [2, 49, 438, 19],
  ]) {
    const xyz: number[] = [],
      data: number[] = [],
      faces: number[] = [];
    const columns = small ? Math.floor(nX * 0.4) : nX,
      rows = small ? Math.ceil(nZ * 0.4) : nZ;
    for (let row = 0; row <= rows; row++) {
      if (row && row % 14 === 0) await yieldTask();
      const z = row / rows;
      for (let i = 0; i <= columns; i++) {
        const u = (i / columns - 0.5) * 4.25;
        const n = relief(5.4 * u + layer * 19, z * 1.67 + 1.7 * layer);
        const peaks = Math.min(1, Math.abs(u) * 1.3);
        const shelf = 0.52 + 0.27 * Math.cos(u * 9.7 + layer * 2.1) + 0.19 * Math.sin(17 * u - 1.7 * layer);
        const rise =
          layer === 0
            ? 0.061 + 0.127 * shelf + 0.074 * peaks
            : layer === 1
              ? 0.023 + 0.074 * shelf + 0.035 * peaks
              : 0.006 + 0.014 * shelf + 0.071 * peaks ** 2;
        const valley = 0.48 + 0.58 * Math.min(1, Math.abs(u) * 2.4);
        const y = valley * rise * (0.16 + n * 1.11) * Math.sin(z * Math.PI) ** 0.77;
        const d = distance * (1.18 - 0.36 * z + 0.045 * Math.sin(5 * u + z));
        xyz.push(u * distance, y * distance - 0.23, -d);
        data.push(layer, y, n);
      }
    }
    // A column is a continuous index range. Keep common edge normals,
    // even when the two cameras see only a narrow slice of a mountain.
    for (let col = 1; col <= columns; col++) {
      for (let row = 1; row <= rows; row++) {
        const k = row * (columns + 1) + col;
        faces.push(k - columns - 2, k - 1, k, k, k - columns - 1, k - columns - 2);
      }
    }
    const terrain = geometry(xyz, data, faces);
    terrain.computeVertexNormals();
    const strip = new Mesh(terrain, material);
    strip.frustumCulled = false;
    strip.onBeforeRender = (_renderer, _scene, camera) => {
      // Both cameras face -Z. View offsets are vertical; use the furthest
      // possible depth of the strip (1.18 + .045) for a conservative bound.
      const scale = columns / (4.25 * distance * peaks.scale.x);
      const centre = columns / 2 + (camera.position.x - peaks.position.x) * scale;
      const extent =
        (Math.max(0, camera.position.z - peaks.position.z + 1.225 * distance) * scale) /
          camera.projectionMatrix.elements[0] +
        1;
      const from = Math.max(0, Math.floor(centre - extent));
      const to = Math.min(columns, Math.ceil(centre + extent));
      terrain.setDrawRange(from * rows * 6, Math.max(0, to - from) * rows * 6);
    };
    peaks.add(strip);
    await yieldTask();
  }
  scene.add(peaks);

  const rand = random(291);
  const lamps: number[] = [],
    sizes: number[] = [];
  for (let town = 0; town < 16; town++) {
    const x = (rand() - 0.5) * 105;
    const side = rand() - 0.5;
    for (let i = 0; i < 18; i++) {
      const u = rand() - 0.5;
      lamps.push(x + u * 6, 0.06 + rand() * 0.18 + Math.abs(u * side) * 2, -42 - rand() * 3);
      sizes.push(0.25 + rand() ** 4, rand(), rand());
    }
  }
  return { lamps, sizes, peaks };
}
function rock(uniforms: State, small: boolean) {
  return new ShaderMaterial({
    uniforms,
    defines: small ? { FAST: 1 } : {},
    side: DoubleSide,
    vertexShader: `
      attribute vec3 detail;
      varying vec3 vP, info, slope;
      void main(){
        vP=position; info=detail; slope=normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(vP,1.);
      }
    `,
    fragmentShader:
      finish +
      atmosphere +
      `
      varying vec3 vP, info, slope;
      void main(){
        // Geological strata break up the interpolated normals. Use the same
        // world-space sample in the reflection and the main camera.
        vec2 seam=vP.xy+.31*vP.z;
        vec3 facets=texture2D(grain,seam*vec2(.028,.014)).rgb-.5;
        float fault=mist(vP.xy*.62+vP.z*.137);
        vec3 n=normalize(slope+facets*.53+vec3(.04,.62,.09)*(fault-.47));
        float x=vP.x/(-vP.z);
        float light=max(0.,dot(n,normalize(vec3(.38-1.46*x,.56,-.52))));
        float face=smoothstep(.17,.91,n.y);
        vec2 uv=vP.xy+vec2(vP.z*.18,vP.z*.26);
        Surface cliff=finish(4.,uv*vec2(.076,.085),vP,n);
        n=cliff.normal;
        light=max(0.,dot(n,normalize(vec3(.38-1.46*x,.56,-.52))));
        float striation=mist(uv*vec2(.51,.23)+facets.rg*.42);
        float stone=texture2D(grain,uv*.037).b;
        float snowLine=info.y+.092*striation+.028*stone+.077*face+.062*facets.g;
        snowLine+=.064*(fault-.48);
        float snow=smoothstep(.212,.237,snowLine+.049*air.z)*step(info.x,.5);
        float back=1.-info.x*.5;
        vec3 high=mix(vec3(.083,.17,.32),vec3(.32,.45,.66),dawn);
        vec3 shadow=mix(vec3(.012,.028,.076),vec3(.10,.20,.33),dawn);
        vec3 base=mix(shadow,high,back*back);
        vec3 sunbeam=mix(vec3(.45,.57,.74),vec3(1.,.79,.58),dawn);
        float glint=(light*.49+face*.045)*(.39+.57*stone+.36*fault);
        base+=sunbeam*(.13+back*.46)*glint*(.27+striation);
        base+=sunbeam*snow*(.114+.91*glint)*(.49+striation);
        base+=vec3(.67,.32,.16)*snow*(.03+.33*smoothstep(.05,1.8,-course))*light;
        base*=.47+.31*fault+.85*cliff.dye.g;
        float rim=smoothstep(.105,.26,info.y+.063*striation);
        base+=mix(vec3(.27,.23,.31),vec3(.97,.59,.32),dawn)*rim*light*(.17+snow*.32);
        float haze=exp(-max(0.,info.y)*15.)*back;
        base+=mix(vec3(.24,.24,.38),vec3(.67,.55,.44),dawn)*haze*(.43+.5*striation);
        base+=4.*dawn*(1.-dawn)*vec3(.44,.103,.049)*(glint+back*.26);
        float cloud=mist(vec2(vP.x*.079-clock*.08,vP.y*.41+info.x));
        float valley=exp(-abs(info.y-.031-.048*(cloud-.5))*38.)*(.26+.89*cloud);
        base+=mix(vec3(.12,.15,.25),vec3(.37,.39,.39),dawn)*valley*(.3+.67*back);
        base+=vec3(.045,.059,.098)*pow(max(0.,1.-info.y*21.),2.);
        // The keeper aims across the far shore. The cone falls away on
        // either side of that bearing, including on the mirrored pass.
        float u=(vP.x+.23*vP.z)/max(.1,-vP.z);
        float beamLight=exp(-abs(u-bearing.x*1.36-.09)*17.)*bearing.y;
        base+=vec3(.82,.52,.24)*beamLight*(.39+.54*stone+snow*.32);
        float fog=exp(-max(0.,info.y)*6.)*(.52+.51*cloud);
        base=mix(base,mix(vec3(.21,.29,.42),vec3(.86,.84,.81),dawn),min(.96,air.x*fog+.14*air.y));
        base+=vec3(.48,.61,.77)*air.z*snow*.31;
        base=mix(base,1.-exp(-base*1.36),.65*dawn);
        gl_FragColor=vec4(base,1.);
      }
    `,
  });
}
