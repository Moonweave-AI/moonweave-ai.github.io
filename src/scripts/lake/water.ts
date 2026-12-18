import { DoubleSide, Mesh, PlaneGeometry, ShaderMaterial, type Texture } from "three";
import { atmosphere, type State } from "./world";

// A perspective grid keeps the dense part of the mesh by the camera. The
// mirror camera sees the exact same skyline, sails, lamps and moving threads.
export function water(uniforms: State, reflection: Texture, small: boolean) {
  const waves = `
    uniform vec2 aboard;
    float swell(vec2 p){
      p.y-=clock*1.47*aboard.x*aboard.y;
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
      uniform vec2 heading;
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
        float along=abs(aft.x+.26*aft.y)-.44+.207*aft.y;
        float foam=exp(-abs(along)*16.-abs(aft.y)*1.07)*aboard.x*aboard.y;
        shine+=foam*(.58+.32*sin(clock*12.+aft.y*16.+small.x*6.));
        slope+=foam*(small+.27);
        // Kelvin wake in hull coordinates follows the tack on both legs.
        vec2 stern=vec2(dot(aft,heading),dot(aft,vec2(-heading.y,heading.x)));
        float trail=abs(stern.y)-.24+.28*stern.x;
        float wake=exp(-abs(trail)*8.-abs(stern.x)*.46)*smoothstep(-.6,.4,-stern.x);
        slope+=vec2(-heading.y,heading.x)*wake*.69*sin(16.*trail+2.*clock);
        shine+=wake*(.4+fine.y*.36);
        vec2 distortion=slope*vec2(.032/lake.x,.084)*(.13+nearWave*.78);
        // Distant reflections stretch vertically while wind breaks the
        // nearby silver path into individual wavelets.
        distortion.y+=nearWave*.014*small.y+.016*longWave.x;
        vec2 sampleUV=vec2(uv.x,2.*lake.y-uv.y)+distortion;
        sampleUV.y=max(lake.y+.001,sampleUV.y);
        vec3 env=texture2D(mirror,sampleUV).rgb;
        float facing=clamp((cameraPosition.y-pos.y)/clip.w,0.,1.);
        float reflected=.47+.51*pow(1.-facing,4.);
        vec3 deep=mix(vec3(.009,.052,.115),vec3(.093,.31,.46),dawn);
        vec3 col=mix(deep,env,reflected)*vec3(.81,.90,1.);
        float distanceX=(uv.x-sun.x)*lake.x;
        float beam=exp(-abs(distanceX+distortion.x*lake.x)*7.2);
        float glint=smoothstep(.265,.48,slope.y+small.x*.33);
        vec3 caustic=mix(vec3(.33,.71,1.),vec3(1.,.78,.43),dawn);
        float path=exp(-abs(distanceX+distortion.x*lake.x-.045*longWave.x)*15.);
        float spark=smoothstep(.17,.4,slope.y+.36*fine.x+.11*small.y);
        float wavelets=smoothstep(.19,.48,slope.x+.4*fine.y)*spark;
        col+=caustic*(shine+.106*beam+glint*(.032+.77*beam)+path*(1.16*spark+.11))*(.65+.35*nearWave);
        col+=mix(vec3(.49,.66,1.),vec3(1.,.85,.58),dawn)*wavelets*(.18+2.6*beam);
        col+=mix(vec3(.24,.112,.076),vec3(.29,.16,.081),dawn)*exp(-facing*24.)*(1.-air.y*.54);
        col+=vec3(.02,.105,.15)*smoothstep(.04,.34,facing)*(.37+.7*small.r);
        float shaft=exp(-abs((uv.x-.52)*lake.x+.43*bearing.x+distortion.x)*12.);
        col+=vec3(.97,.63,.31)*shaft*bearing.y*(.56+glint+spark);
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
