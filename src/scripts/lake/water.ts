import { DoubleSide, Mesh, PlaneGeometry, ShaderMaterial, type Texture } from "three";
import { atmosphere, type State } from "./world";

// A perspective grid keeps the dense part of the mesh by the camera. The
// mirror camera sees the exact same skyline, sails, lamps and moving threads.
export function water(uniforms: State, reflection: Texture, small: boolean) {
  const waves = `
    float swell(vec2 p){
      return .043*sin(dot(p,vec2(.79,1.68))+clock*1.53)
            +.023*sin(dot(p,vec2(-.55,3.57))+clock*2.14)
            +.017*sin(dot(p,vec2(-1.55,1.75))-clock*1.72);
    }
  `;
  const surface = new Mesh(
    new PlaneGeometry(2, 2, small ? 52 : 136, small ? 40 : 98),
    new ShaderMaterial({
      uniforms: { ...uniforms, mirror: { value: reflection } },
      side: DoubleSide,
      vertexShader:
        atmosphere +
        waves +
        `
      varying vec3 pos;
      varying vec4 clip;
      void main() {
        float d=cameraPosition.y/(.0035+(1.-uv.y)*(lake.y+.12));
        pos=vec3(position.x*d*lake.x*.505+cameraPosition.x,0.,cameraPosition.z-d);
        pos.y=swell(pos.xz);
        clip=projectionMatrix*viewMatrix*vec4(pos,1.);
        gl_Position=clip;
      }
    `,
      fragmentShader:
        atmosphere +
        waves +
        `
      varying vec3 pos;
      varying vec4 clip;
      uniform sampler2D mirror;
      uniform vec4 wakes[4];
      uniform vec3 skiff;
      void main(){
        vec2 p=pos.xz;
        vec2 uv=.5+.5*clip.xy/clip.w;
        float nearWave=clamp(10./clip.w,.07,1.7);
        float t=clock;
        vec2 flow=vec2(.008*t,-.014*t);
        vec2 longWave=texture2D(grain,p*vec2(.004,.013)+flow*.43).rg-.5;
        vec2 small=texture2D(grain,p*vec2(.013,.038)-flow+longWave*.003).ba-.5;
        vec2 fine=texture2D(grain,p*vec2(.042,.114)+flow+small*.01).rg-.5;
        vec2 slope=vec2(swell(p+.12)-pos.y,swell(p+vec2(0.,.09))-pos.y)*8.;
        slope+=longWave*.68+small*.57+fine*.41;
        float shine=0.;
        for(int i=0;i<4;i++){
          float age=t-wakes[i].z;
          if(age>3.4) continue;
          vec2 offset=p-wakes[i].xy;
          float d=length(offset);
          float phase=d-2.52*age;
          float amp=exp(-abs(phase)*1.76-age*.74)*wakes[i].w;
          slope+=offset/(.01+d)*sin(phase*10.)*amp*1.74;
          shine+=amp*(.36+.31*cos(phase*10.));
        }
        if(air.y>.001){
          vec2 cell=floor(p*1.54);
          vec3 seed=texture2D(grain,(cell+.5)/256.).rgb;
          vec2 ring=fract(p*1.54)-.5-(seed.xy-.5)*.32;
          float age=fract(t*(1.44+seed.x)+seed.z*51.);
          float phase=length(ring)-age*.33;
          float splash=air.y*(1.-age)*exp(-abs(phase)*35.)*smoothstep(.14,.53,nearWave);
          slope+=ring*splash*3.+air.y*fine*.78;
          shine+=splash*.44;
        }
        vec2 aft=p-skiff.xz;
        float trail=abs(aft.y)-.22+.21*aft.x;
        float wake=exp(-abs(trail)*6.4-abs(aft.x)*.49)*step(aft.x,.28);
        slope.y+=wake*.6*sin(16.*trail+2.*clock);
        shine+=wake*(.26+fine.y*.32);
        vec2 distortion=slope*vec2(.041/lake.x,.115)*(.14+nearWave*.87);
        vec2 sampleUV=vec2(uv.x,2.*lake.y-uv.y)+distortion;
        sampleUV.y=max(lake.y+.001,sampleUV.y);
        vec3 env=texture2D(mirror,sampleUV).rgb;
        float facing=clamp((cameraPosition.y-pos.y)/clip.w,0.,1.);
        float reflected=.38+.58*pow(1.-facing,4.);
        vec3 deep=mix(vec3(.006,.029,.078),vec3(.074,.22,.36),dawn);
        vec3 col=mix(deep,env,reflected)*vec3(.81,.90,1.);
        float distanceX=(uv.x-sun.x)*lake.x;
        float beam=exp(-abs(distanceX+distortion.x*lake.x)*7.2);
        float glint=smoothstep(.265,.48,slope.y+small.x*.33);
        vec3 caustic=mix(vec3(.33,.71,1.),vec3(1.,.78,.43),dawn);
        col+=caustic*(shine+.12*beam+glint*(.041+1.45*beam))*(.65+.35*nearWave);
        col+=texture2D(grain,gl_FragCoord.xy/256.).b*.008;
        gl_FragColor=vec4(col,1.);
      }
    `,
    }),
  );
  surface.frustumCulled = false;
  surface.renderOrder = 1;
  return surface;
}
