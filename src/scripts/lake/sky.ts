import { AdditiveBlending, Mesh, PlaneGeometry, Points, ShaderMaterial, type Scene } from "three";
import { atmosphere, geometry, random, type State } from "./world";

// Light scattered through two drifting layers of cirrus behind the peaks.
export function sky(scene: Scene, state: State, small: boolean) {
  const curtain = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      defines: small ? { FAST: 1 } : {},
      uniforms: state,
      depthWrite: false,
      vertexShader: `
      varying vec2 screen;
      void main(){ screen=uv; gl_Position=vec4(position.xy,1.,1.); }
    `,
      fragmentShader:
        atmosphere +
        `
      varying vec2 screen;
      void main(){
        vec2 p=(screen-sun.xy)*vec2(lake.x,1.);
        float height=max(0.,screen.y-lake.y);
        float r=length(p)/max(.07,sun.z);
        float light=exp(-1.4*length(p*vec2(.85,1.)));
        vec3 zenith=mix(vec3(.009,.018,.068),vec3(.277,.538,.816),dawn);
        vec3 dusk=mix(vec3(.26,.39,.71),vec3(.96,.8,.66),dawn);
        vec3 col=mix(zenith,dusk,exp(-height*6.)*(.36+.7*light));
        col+=mix(vec3(.024,.062,.16),vec3(.12,.095,.08),dawn)*light;
        vec2 w=vec2((screen.x-.5)*lake.x,screen.y)+wind*.012;
        w.x+=course*.13+bearing.x*.75;
        vec2 f=vec2(w.x*.85-w.y*.58,w.y*.85+w.x*.58);
        float veil=mist(f*vec2(3.,7.)-clock*.012);
        float streak=exp(-abs((f.y-.76)+.29*(veil-.5))*7.);
        float cloud=mist(27.*f+veil*2.);
        float dust=pow(max(0.,veil*.62+cloud*.56-.31),2.);
        // A long dust lane arcs through the valley. Broad extinction and
        // fine wisps travel together, independent of the faster aurora.
        float axis=w.y-.56-.37*w.x-.18*w.x*w.x;
        float band=axis+.17*(veil-.46)+.06*(cloud-.5);
        float veilLight=exp(-abs(band)*8.)*(.42+.82*cloud);
        float slit=exp(-abs(band+.023)*35.);
        float filaments=texture2D(grain,f*vec2(.31,.56)+cloud*.014).r;
        vec3 nebula=mix(vec3(.18,.4,.78),vec3(.51,.33,.56),smoothstep(.12,.94,veil));
        float gas=veilLight*(.28+.86*dust+.23*filaments)*(1.-.71*slit);
        col+=mix(nebula,vec3(.4,.34,.29),dawn)*(streak*dust*.54+gas*.72);
        col+=vec3(.32,.48,.8)*exp(-abs(band-.057)*28.)*dust*(1.-dawn);
        float low=mist(vec2(w.x*3.2-clock*.019,height*25.+veil*.4));
        col+=mix(vec3(.25,.18,.34),vec3(.38,.28,.33),dawn)*low*low*exp(-abs(height-.12)*10.);
        col+=mix(vec3(.055,.174,.32),vec3(.105,.067,.007),dawn)*exp(-r*r*1.36);
        float blush=exp(-abs(height-.083)*12.)*(.57+.43*low);
        float west=smoothstep(.2,2.,-course);
        float east=smoothstep(.2,2.,course);
        col+=mix(mix(vec3(.52,.261,.17),vec3(.92,.42,.14),west),vec3(.29,.16,.11),dawn)*blush;
        col+=vec3(.021,.086,.12)*east*exp(-height*2.);
        col+=vec3(.144,.079,.037)*west*low*exp(-height*2.);
        col+=vec3(.52,.39,.41)*exp(-height*19.)*light;
        float daylight=smoothstep(.43,.83,low+.14*veil);
        col+=dawn*mix(vec3(.26,.25,.22),vec3(.44,.26,.19),blush)*daylight*exp(-height*1.1);
        // Keep detail in the sky above the snowfields even at midday.
        col=mix(col,1.-exp(-col*1.86),.59*dawn);
        float rising=4.*dawn*(1.-dawn);
        float distance=length((screen-vec2(sun.x-.07/lake.x,lake.y+.115))*vec2(lake.x,1.));
        col+=rising*(vec3(.58,.18,.06)*exp(-height*3.)+
          vec3(1.1,.62,.23)*exp(-distance*8.)+vec3(.24,.046,.12)*low);
        float bank=smoothstep(.22,.82,low+.24*veil) * air.x;
        vec3 overcast=mix(vec3(.18,.25,.41),vec3(.78,.84,.91),dawn);
        col=mix(col,overcast,(.53*bank+.31*air.y+.18*air.z)*exp(-1.3*height));
        if(air.w>.002){
          // Narrow rays run along the folds of two moving curtains.
          float u=w.x+.045*clock+.18*sin(w.x*3.+clock*.22)-height*.28;
          float rays=noise2(vec2(128.*u,clock*.54))*.42+.61*noise2(vec2(31.*u,clock*.25));
          float fold=.29+.108*sin(u*4.1)+.052*cos(w.x*9.+clock*.34)+.079*noise2(vec2(5.*u,.2*clock));
          float h=height-fold;
          float glow=exp(-max(0.,h)*5.)*smoothstep(-.065,.025,h);
          vec3 silk=mix(vec3(.13,.89,.72),vec3(.54,.18,.9),smoothstep(.025,.29,h));
          float fringe=(.1+.34*rays)*exp(-abs(h-.01)*55.);
          col+=air.w*(1.-.87*dawn)*silk*.77*(glow*(.12+.91*rays*rays)+.48*fringe);
        }
        col+=mix(vec3(.17,.41,.84),vec3(.72,.42,.18),dawn)*exp(-abs(r-.94)*4.3)*.18;
        float d=length((screen-flare.xy)*vec2(lake.x,1.));
        float age=clock-flare.z;
        col+=vec3(.13,.36,.56)*exp(-age*1.65-abs(d-age*.48)*23.);
        col+=(texture2D(grain,gl_FragCoord.xy/256.).g-.5)*.012;
        gl_FragColor=vec4(col,1.);
      }
    `,
    }),
  );
  // Draw at the far plane after opaque surfaces. Early depth rejection
  // keeps the cloud and aurora shader off the water, terrain and interiors.
  curtain.renderOrder = 10;
  curtain.frustumCulled = false;
  scene.add(curtain);

  const rand = random(38),
    stars: number[] = [];
  for (let i = 0; i < (small ? 1600 : 4800); ++i) stars.push(rand() * 3.8 - 1.9, rand(), rand() ** 5);
  // Screen-facing pinpoints, each with a parallax distance and diffraction spikes.
  const field = new Points(
    geometry(stars),
    new ShaderMaterial({
      uniforms: state,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      vertexShader:
        atmosphere +
        `
      varying vec3 tint;
      void main(){
        vec2 p=position.xy;
        float size=position.z;
        float id=float(gl_VertexID);
        p+=wind*(.009+size*.011);
        p.x-=course*(.1+.06*size);
        p.x+=.5*lake.x+sin(clock*.047+id)*.002;
        p.y+=lake.y;
        p.x/=lake.x;
        float twinkle=.64+.36*sin(id*2.35+clock*(.93+size));
        float age=clock-flare.z;
        vec2 v=(p-flare.xy)*vec2(lake.x,1.);
        float burst=exp(-abs(length(v)-age*.48)*29.-age*1.4);
        p+=v*burst*.16;
        tint=mix(vec3(.43,.65,1.),vec3(1.,.83,.60),smoothstep(.80,1.,sin(id*35.)));
        tint*=((.4+size)*twinkle+burst*4.)*(1.-.94*dawn)*(1.-.57*air.y-.27*air.x);
        gl_Position=vec4(p*2.-1.,.99996,1.);
        gl_PointSize=(3.+size*6.+pow(size,12.)*16.+18.*burst)*pixel;
      }
    `,
      fragmentShader: `
      varying vec3 tint;
      void main(){
        vec2 d=abs(gl_PointCoord-.5)*2.;
        float star=.64*exp(-length(d)*7.)+.42*exp(-min(d.x,d.y)*32.-length(d)*3.5);
        gl_FragColor=vec4(tint,star);
      }
    `,
    }),
  );
  field.frustumCulled = false;
  field.renderOrder = 1;
  scene.add(field);

  // A tap releases a fan of trails. The quiet sky has one longer pass every 17 s.
  const stream: number[] = [];
  for (let i = 0; i < 1; i++) for (let j = 0; j < 124; j++) stream.push(j / 124, i, rand());
  const meteors = new Points(
    geometry(stream),
    new ShaderMaterial({
      uniforms: state,
      depthWrite: false,
      blending: AdditiveBlending,
      transparent: true,
      vertexShader:
        atmosphere +
        `
      varying float power;
      void main(){
        float s=position.x;
        float i=position.y;
        float autoAge=mod(clock+12.,17.);
        float age=autoAge;
        vec2 centre=vec2(.78,lake.y+.62);
        float angle=-.52;
        float life=clamp(age*.88,0.,1.);
        float distance=(1.-pow(1.-life,1.48))*(.38+.052*i)-s*.23;
        vec2 dir=vec2(-cos(angle),sin(angle));
        vec2 p=centre+(dir*distance+vec2(0.,-.78*distance*distance))/vec2(lake.x,1.);
        gl_Position=vec4(p*2.-1.,.99996,1.);
        gl_PointSize=(3.5+(1.-s)*2.7+10.*step(s,.035))*pixel;
        power=step(0.,distance)*smoothstep(lake.y+.08,lake.y+.18,p.y)*
          (1.-smoothstep(.41,1.,life))*(1.-s)*(1.-s)*(.42+position.z*.28)*(1.-dawn*.77);
      }
    `,
      fragmentShader: `
      varying float power;
      void main(){
        gl_FragColor=vec4(.65,.85,1.,power*exp(-length(gl_PointCoord-.5)*9.));
      }
    `,
    }),
  );
  meteors.frustumCulled = false;
  meteors.renderOrder = 4;
  scene.add(meteors);
}
