import {
  CustomBlending,
  OneFactor,
  OneMinusSrcAlphaFactor,
  DoubleSide,
  Group,
  Mesh,
  Points,
  ShaderMaterial,
  type Scene,
} from "three";
import { atmosphere, geometry, random, type State } from "./world";

// Each sheet is a continuous ribbon. The same deformation is evaluated for
// the surface and for the stardust that rides along it.
const weave =
  atmosphere +
  `
  const float tau=6.2831853;
  uniform vec3 transit;
  varying float phase;
  vec3 thread(float s,float v,float band){
    float t=clock*.48;
    float a=1.34+s*5.04;
    float w=pow(max(0.,sin(s*3.141593)),.91);
    phase=s*15.-t+band*1.27;
    float twist=phase*(.79+.062*band)+.6*sin(7.*s+t)+.38*sin(band+t*.41);
    float arc=cos(twist+v*.73);
    float r=1.-w*(.267+.172*arc+.117*v+.042*sin(s*24.+band+t*1.3));
    float z=w*(.16*sin(twist)+.089*v*cos(phase));
    a+=w*(.061*sin(twist+1.5*v)-.019*v);
    vec3 p=vec3(r*cos(a),r*sin(a),z);
    if(band>8.){
      // Three tilted elliptical paths cross in front of and behind the crescent.
      float angle=s*tau+.42*band+.018*clock;
      float tilt=band*1.37+.14*sin(t*.32+band);
      float span=1.48+.12*(band-9.);
      float inc=.23+.087*sin(band+t*.46);
      p=vec3(cos(angle)*span,(sin(angle)*inc+.0018*v)*span,sin(angle)*.79);
      float k=.28+.15*sin(tilt)+.04*wind.y;
      p.xy=mat2(cos(k),sin(k),-sin(k),cos(k))*p.xy;
      phase=angle*3.-clock*.85+band;
      // The orbit threads unspool across the sky during a crossing.
      // Surface and particles use the same curve, also seen in the water.
      if(transit.x>.001) {
        float sweep=transit.y;
        float x=cos(angle);
        float width=.63*lake.x/max(.06,sun.z);
        float y=.34*sin(x*4.1+band*.86-sweep*2.)+.18*sin(angle+band);
        vec3 stream=vec3(x*width,y-.25*x+.024*v,sin(angle)*.96);
        p=mix(p,stream,transit.x);
        phase+=transit.x*(2.*x-4.*sweep);
      }
    }
    vec4 clip=projectionMatrix*modelViewMatrix*vec4(p,1.);
    vec2 uv=clip.xy/clip.w*.5+.5;
    vec2 f=(uv-touch)*vec2(lake.x,1.);
    vec2 d=(uv-flare.xy)*vec2(lake.x,1.);
    float age=clock-flare.z;
    float wave=exp(-abs(length(d)-age*.48)*31.-age*1.4);
    p.xy+=f*exp(-length(f)*14.)*1.24+d*wave*1.12;
    p.z+=wave*.44;
    return p;
  }
  vec3 dye(float band,float f){
    vec3 c=mix(vec3(.28,.61,.98),vec3(.65,.48,1.),.5+.5*sin(band+f*.33));
    c=mix(c,vec3(.27,.92,1.),smoothstep(.53,1.,sin(f*.55+band*3.5)));
    return mix(c,vec3(1.,.71,.42),dawn*.51);
  }
`;

export function crescent(scene: Scene, uniforms: State, small: boolean) {
  const moon = new Group();
  scene.add(moon);
  const verts: number[] = [],
    faces: number[] = [];
  const segments = small ? 76 : 188;
  for (let b = 0; b < 12; b++) {
    const slices = b < 9 ? (small ? 3 : 10) : 1;
    for (let i = 0; i <= segments; i++) {
      for (let j = 0; j <= slices; j++) {
        const n = verts.length / 3;
        verts.push(i / segments, (j * 2) / slices - 1, b);
        if (i > 0 && j > 0) faces.push(n - 1, n - slices - 2, n, n, n - slices - 2, n - slices - 1);
      }
    }
  }
  const glow = {
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
  };
  const fabric = new Mesh(
    geometry(verts, undefined, faces),
    new ShaderMaterial({
      ...glow,
      side: DoubleSide,
      forceSinglePass: true,
      vertexShader:
        weave +
        `
      varying vec3 path, silk;
      void main(){
        path=position;
        vec3 p=thread(path.x,path.y,path.z);
        silk=dye(path.z,phase);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }
    `,
      fragmentShader: `
      varying float phase;
      varying vec3 path, silk;
      uniform float clock,dawn;
      uniform vec3 transit;
      float line(float s){
        float w=max(.0001,fwidth(s));
        return (1.-smoothstep(.0,w*.86,abs(fract(s)-.5)))*min(1.,.108/w);
      }
      void main(){
        float l=path.y*.5+.5;
        float edge=min(l,1.-l);
        float strand=line(13.*l+.19*sin(phase));
        float weft=line(129.*path.x+1.3*l);
        float shine=pow(.5+.5*sin(phase*2.-1.4*clock+2.8*l),8.);
        float rim=exp(-edge*50.);
        float silkiness=.044+.18*strand+.044*weft+.088*rim+.025*cos(l*17.+phase);
        float opacity=silkiness*(.85+1.19*shine);
        if(path.z>8.) opacity=(.046+.34*pow(.5+.5*cos(phase),18.))*(1.+transit.x*.9);
        vec3 c=mix(silk,vec3(.86,.95,1.),.3*rim+.36*shine);
        vec3 azure=mix(vec3(.025,.095,.39),vec3(.28,.47,.85),shine);
        if(path.z>8.) azure=mix(azure,mix(vec3(.16,.42,.81),vec3(.93,.98,1.),shine),transit.x);
        float amount=min(.82,opacity*mix(1.,1.55,dawn));
        float shade=smoothstep(.09,.66,dawn);
        gl_FragColor=vec4(mix(c,azure,shade)*amount,amount*shade);
      }
    `,
    }),
  );
  fabric.frustumCulled = false;
  fabric.renderOrder = 2;
  moon.add(fabric);

  const dust: number[] = [],
    randoms: number[] = [],
    rand = random(798);
  for (let i = 0; i < (small ? 3200 : 17200); i++) {
    const halo = rand() > 0.8;
    dust.push(rand(), rand() * 2 - 1, Math.floor(rand() * (halo ? 3 : 9)) + (halo ? 9 : 0));
    randoms.push(rand(), rand(), rand());
  }
  const motes = new Points(
    geometry(dust, randoms),
    new ShaderMaterial({
      ...glow,
      vertexShader:
        weave +
        `
      attribute vec3 detail;
      varying vec3 tint;
      varying float beam;
      void main(){
        float u=fract(position.x+clock*(.014+.012*detail.x));
        vec3 p=thread(u,position.y,position.z);
        float stray=pow(detail.y,5.);
        p+=sin(clock*.49+detail.zxy*234.)*(.007+stray*.11);
        if(position.z>8.) p.y+=transit.x*(.026+stray*.19)*sin(detail.x*251.);
        float spark=pow(max(0.,cos(phase+detail.x*7.)),18.);
        beam=pow(detail.z,42.)*(.38+.68*spark);
        tint=mix(dye(position.z,phase),vec3(1.,.96,.88),spark);
        tint*=(.17+spark+.64*beam)*(.94-.8*stray);
        tint*=1.+transit.x*(.24+1.4*step(8.,position.z));
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=pixel*(2.+detail.y*2.+5.*spark+32.*beam)*clamp(5.7*sun.z,.46,1.22);
      }
    `,
      fragmentShader: `
      varying vec3 tint;
      varying float beam;
      uniform float dawn;
      void main(){
        vec2 p=abs(gl_PointCoord-.5)*2.;
        float r=length(p);
        float a=exp(-r*6.)+beam*1.4*exp(-min(p.x,p.y)*39.-r*3.2);
        vec3 c=mix(tint,vec3(.082,.23,.56),dawn*.51);
        gl_FragColor=vec4(c*a*.78,a*dawn*.33);
      }
    `,
    }),
  );
  motes.frustumCulled = false;
  motes.renderOrder = 3;
  moon.add(motes);
  return { moon, motes, fabric };
}
