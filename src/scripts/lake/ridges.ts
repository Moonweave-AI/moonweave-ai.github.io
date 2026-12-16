import { DoubleSide, Mesh, ShaderMaterial, type Scene } from "three";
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

export function ridges(scene: Scene, uniforms: State, small: boolean) {
  const xyz: number[] = [],
    data: number[] = [],
    faces: number[] = [];
  for (const [layer, distance, nX, nZ] of [
    [0, 195, 570, 37],
    [1, 94, 417, 23],
    [2, 49, 330, 13],
  ]) {
    const columns = small ? Math.floor(nX * 0.4) : nX,
      rows = small ? Math.ceil(nZ * 0.4) : nZ;
    for (let row = 0; row <= rows; row++) {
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
        const valley = 0.56 + 0.49 * Math.min(1, Math.abs(u) * 2.4);
        const y = valley * rise * (0.16 + n * 1.11) * Math.sin(z * Math.PI) ** 0.77;
        const k = xyz.length / 3;
        const d = distance * (1.18 - 0.36 * z + 0.045 * Math.sin(5 * u + z));
        xyz.push(u * distance, y * distance - 0.23, -d);
        data.push(layer, y, n);
        if (row && i) faces.push(k - columns - 2, k - 1, k, k, k - columns - 1, k - columns - 2);
      }
    }
  }
  const peaks = new Mesh(
    geometry(xyz, data, faces),
    new ShaderMaterial({
      uniforms,
      defines: small ? { FAST: 1 } : {},
      side: DoubleSide,
      vertexShader: `
      attribute vec3 detail;
      varying vec3 vP, info;
      void main(){
        vP=position; info=detail;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(vP,1.);
      }
    `,
      fragmentShader:
        atmosphere +
        `
      varying vec3 vP, info;
      void main(){
        vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));
        float x=vP.x/(-vP.z);
        float light=max(0.,dot(n,normalize(vec3(.49-x,.45,-.39))));
        float face=smoothstep(.17,.91,n.y);
        vec2 uv=vP.xy+vec2(vP.z*.18,vP.z*.26);
        float striation=mist(uv*vec2(.52,.22));
        float stone=texture2D(grain,uv*.037).b;
        float snowLine=info.y+.061*striation+.024*stone+.044*face;
        float snow=smoothstep(.193,.242,snowLine)*step(info.x,.5);
        float back=1.-info.x*.5;
        vec3 high=mix(vec3(.083,.17,.32),vec3(.32,.45,.66),dawn);
        vec3 shadow=mix(vec3(.012,.028,.076),vec3(.10,.20,.33),dawn);
        vec3 base=mix(shadow,high,back*back);
        vec3 sunbeam=mix(vec3(.34,.48,.8),vec3(1.,.79,.58),dawn);
        float glint=(light*.48+face*.055)*(.53+.71*stone);
        base+=sunbeam*(.13+back*.46)*glint*(.27+striation);
        base+=sunbeam*snow*(.046+.62*glint)*(.41+striation);
        float haze=exp(-max(0.,info.y)*15.)*back;
        base+=mix(vec3(.24,.24,.38),vec3(.67,.55,.44),dawn)*haze*(.43+.5*striation);
        base+=4.*dawn*(1.-dawn)*vec3(.44,.103,.049)*(glint+back*.26);
        float cloud=mist(vec2(vP.x*.079-clock*.08,vP.y*.41+info.x));
        float fog=exp(-max(0.,info.y)*6.)*(.52+.51*cloud);
        base=mix(base,mix(vec3(.21,.29,.42),vec3(.86,.84,.81),dawn),min(.96,air.x*fog+.14*air.y));
        base+=vec3(.48,.61,.77)*air.z*snow*.31;
        gl_FragColor=vec4(base,1.);
      }
    `,
    }),
  );
  scene.add(peaks);

  const rand = random(291);
  const lamps: number[] = [],
    sizes: number[] = [];
  for (let town = 0; town < 25; town++) {
    const x = (rand() - 0.5) * 105;
    const side = rand() - 0.5;
    for (let i = 0; i < 31; i++) {
      const u = rand() - 0.5;
      lamps.push(x + u * 6, 0.06 + rand() * 0.18 + Math.abs(u * side) * 2, -42 - rand() * 3);
      sizes.push(0.25 + rand() ** 4, rand(), rand());
    }
  }
  return { lamps, sizes, peaks };
}
