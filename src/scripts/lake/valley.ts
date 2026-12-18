import { DoubleSide, Mesh, ShaderMaterial } from "three";
import { atmosphere, geometry, random, type State } from "./world";

// Long, shallow wisps occupy different parts of the valley. Depth testing
// lets tree tops, cables and the village interrupt them from either camera.
export function valley(state: State, small: boolean) {
  const rand = random(8311);
  const coords: number[] = [],
    data: number[] = [],
    faces: number[] = [];
  for (let i = 0; i < (small ? 18 : 43); i++) {
    const x = rand() * 151 - 76;
    const z = -18.4 - rand() * 48;
    const y = rand() ** 3 * 3.4 + 0.17;
    const span = rand() * 13 + 5;
    const height = 0.37 + rand() * 1.26;
    const k = coords.length / 3;
    for (let corner = 0; corner < 4; corner++) {
      const u = (corner % 2) * 2 - 1,
        v = corner < 2 ? -1 : 1;
      coords.push(x + u * span, y + v * height, z + u * 2);
      data.push(u, v, i);
    }
    faces.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
  }
  const cloud = new Mesh(
    geometry(coords, data, faces),
    new ShaderMaterial({
      uniforms: state,
      side: DoubleSide,
      transparent: true,
      forceSinglePass: true,
      depthWrite: false,
      defines: small ? { FAST: 1 } : {},
      vertexShader: `
      uniform float clock;
      attribute vec3 detail;
      varying vec3 local,uvCloud;
      void main(){
        vec3 p=position;
        p.x+=2.6*sin(.067*clock+detail.z);
        local=p;uvCloud=detail;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
      fragmentShader:
        atmosphere +
        `
      varying vec3 local,uvCloud;
      void main(){
        float f=mist(local.xy*vec2(.23,1.87)+vec2(-clock*.023,uvCloud.z));
        float cloud=smoothstep(.19,.89,f);
        float fade=1.-smoothstep(.01,1.,dot(uvCloud.xy,uvCloud.xy));
        float a=fade*(.09+.34*air.x+.11*air.y+.046*air.z)*(.19+1.63*cloud);
        a*=smoothstep(-.07,.17,local.y);
        vec3 tint=mix(vec3(.45,.56,.78),vec3(1.,.93,.82),dawn);
        tint+=vec3(.42,.056,.016)*4.*dawn*(1.-dawn);
        gl_FragColor=vec4(tint,a);
      }`,
    }),
  );
  cloud.renderOrder = 4;
  return cloud;
}
