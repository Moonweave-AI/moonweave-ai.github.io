import { Mesh, PlaneGeometry, Points, ShaderMaterial, Vector4, type Scene } from "three";
import { atmosphere, geometry, random, type State } from "./world";
import type { Weather } from "./itinerary";

// Continuous fronts share a clock with the lake. Manual weather overrides
// the front, never the clock, so returning to auto resumes the current sky.
export function forecast(scene: Scene, uniforms: State, small: boolean) {
  const seed = random(476);
  const drops: number[] = [];
  for (let i = 0; i < (small ? 850 : 4300); i++) drops.push(seed(), seed(), seed());
  const field = new Points(
    geometry(drops),
    new ShaderMaterial({
      uniforms,
      depthWrite: false,
      transparent: true,
      vertexShader:
        atmosphere +
        `
      varying vec3 tint;
      varying float snow,fade,lean;
      void main(){
        float id=float(gl_VertexID);
        snow=step(.52,position.z);
        float h=fract(position.z*23.1);
        float z=2.4+h*h*31.;
        float speed=mix(.76+position.x*.59,.051+position.y*.086,snow);
        float t=clock*speed+position.y;
        float f=fract(t);
        float x=fract(position.x-.105*t+course*(.09+1./z)+.027*snow*sin(t*8.+id));
        vec3 p=vec3((x-.5)*1.06*lake.x*z, (1.-f)*z, -z);
        // Depth test against the sail, buildings, hills and the lake itself.
        p.y-=cameraPosition.y;
        gl_Position=projectionMatrix*vec4(p,1.);
        gl_PointSize=mix(11.+37./z,2.1+15./z,snow)*pixel;
        lean=.11+.05*wind.x+.065*sin(.52*clock);
        tint=mix(vec3(.66,.82,1.),vec3(1.,.97,.88),dawn);
        fade=mix(air.y*.46,air.z*.91,snow)*smoothstep(0.,.04,f)*(1.-smoothstep(.96,1.,f))*(1.-h*.56);
      }
    `,
      fragmentShader: `
      varying vec3 tint;
      varying float snow,fade,lean;
      void main(){
        vec2 q=gl_PointCoord-.5;
        q.x+=q.y*lean;
        float rain=exp(-abs(q.x)*44.)*(1.-smoothstep(.01,.49,abs(q.y)));
        float ice=exp(-dot(q,q)*15.);
        gl_FragColor=vec4(tint,fade*mix(rain,ice,snow));
      }
    `,
    }),
  );
  field.frustumCulled = false;
  field.renderOrder = 9;
  scene.add(field);

  // Two low banks, placed either side of the quays. Actual scene depth
  // occludes the far bank. The reflected camera sees the same wisps.
  const passage = { value: 0 };
  const banks = [11, 36].map((depth, index) => {
    const bank = new Mesh(
      new PlaneGeometry(2, 2),
      new ShaderMaterial({
        uniforms: { ...uniforms, range: { value: depth }, passage },
        transparent: true,
        depthWrite: false,
        defines: small ? { FAST: 1 } : {},
        vertexShader: `
        varying vec2 screen;
        uniform float range, passage;
        uniform vec2 lake;
        void main(){
          float rise = .185 + .48 * passage * (1. - step(20.,range));
          vec3 p=vec3(position.x*lake.x*.51*range,position.y*range*rise+range*.056,-range);
          screen=p.xy/range;
          p.y-=cameraPosition.y;
          gl_Position=projectionMatrix*vec4(p,1.);
        }`,
        fragmentShader:
          atmosphere +
          `
        varying vec2 screen;
        uniform float range, passage;
        void main(){
          float distance=range/36.;
          vec2 p=vec2(screen.x+course*.36,screen.y);
          vec2 advect=vec2(clock*.038,0.);
          float drift=mist(p*vec2(4.,17.)-advect+distance*13.);
          float streaks=mist(p*vec2(7.,39.)+drift-advect*.63);
          float falloff=exp(-abs(p.y-.032-.072*(drift-.48))*31.);
          float fog=air.x*air.x*falloff*smoothstep(.14,.7,.54*drift+.46*streaks);
          vec3 tint=mix(vec3(.43,.58,.78),vec3(.94,.88,.84),dawn);
          float alpha=fog*(.26+.53*distance);
          // A fast crossing passes through the near veil. It rolls back
          // as the camera settles, including in the reflected view.
          if(range<20. && passage>.001) {
            float band=exp(-abs(p.y-.046-(drift-.5)*.15)*5.8);
            float density=passage*band*(.46+.4*drift+.14*streaks);
            vec3 glow=mix(vec3(.27,.46,.76),vec3(1.,.93,.84),dawn);
            tint=mix(tint,glow,passage);
            alpha=max(alpha,density);
          }
          gl_FragColor=vec4(tint,alpha);
        }`,
      }),
    );
    bank.frustumCulled = false;
    bank.renderOrder = 7 - index;
    scene.add(bank);
    return bank;
  });
  const target = new Vector4();
  // Mist, rain, snow and aurora share the same fronts as the sound mix.
  // Each sky settles before the next one starts to arrive. The 14-second
  // interval deliberately falls out of phase with the camera and panels.
  const skies = [
    new Vector4(0.1, 0, 0, 0.64),
    new Vector4(0.85, 0, 0, 0.12),
    new Vector4(0.68, 0.92, 0, 0.04),
    new Vector4(0.1, 0, 0, 0),
    new Vector4(0.36, 0, 0.91, 0.24),
    new Vector4(0.06, 0, 0, 1),
  ];
  return (mode: Weather, pier: number, sky: number, dt: number, speed: number) => {
    passage.value = Math.min(1, speed * 1.4);
    if (mode === "auto") {
      const time = uniforms.clock.value,
        index = Math.floor(time / 14) % skies.length;
      const t = Math.max(0, ((time % 14) - 8) / 6);
      target.lerpVectors(skies[index], skies[(index + 1) % skies.length], t * t * (3 - 2 * t));
      target.x = Math.min(1, target.x + 0.09 * Math.abs(pier));
      target.w = Math.min(1, target.w * (0.69 + 0.56 * sky));
    } else {
      target.set(
        mode === "mist" ? 1 : mode === "rain" ? 0.75 : mode === "snow" ? 0.45 : 0,
        Number(mode === "rain"),
        Number(mode === "snow"),
        Number(mode === "aurora"),
      );
    }
    const air = uniforms.air.value;
    air.lerp(target, dt === 0 ? 1 : 1 - Math.exp(-dt * (mode === "auto" ? 1.45 : 2.1)));
    banks[0].visible = air.x > 0.16 || passage.value > 0.01;
    banks[1].visible = air.x > 0.16;
    field.visible = air.y + air.z > 0.006;
    return field;
  };
}
