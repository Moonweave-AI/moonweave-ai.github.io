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
  varying float phase;
  vec3 thread(float s,float v,float band){
    float t=clock*.48;
    float a=1.32+s*4.89;
    float w=pow(max(0.,sin(s*3.141593)),.91);
    phase=s*15.-t+band*1.27;
    float twist=phase*(.79+.062*band)+.6*sin(7.*s+t)+.38*sin(band+t*.41);
    float arc=cos(twist+v*.73);
    float r=1.-w*(.255+.152*arc+.097*v+.025*sin(s*18.+band+t));
    float z=w*(.16*sin(twist)+.089*v*cos(phase));
    a+=w*(.044*sin(twist+1.5*v)-.013*v);
    vec3 p=vec3(r*cos(a),r*sin(a),z);
    vec4 clip=projectionMatrix*modelViewMatrix*vec4(p,1.);
    vec2 uv=clip.xy/clip.w*.5+.5;
    vec2 f=(uv-touch)*vec2(lake.x,1.);
    vec2 d=(uv-flare.xy)*vec2(lake.x,1.);
    float age=clock-flare.z;
    float wave=exp(-abs(length(d)-age*.48)*31.-age*1.4);
    p.xy+=f*exp(-length(f)*14.)*.38;
    p.z+=wave*.1;
    phase+=wave*2.;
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
  for (let b = 0; b < 9; b++) {
    const slices = small ? 3 : 14;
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

      float line(float s){
        float w=max(.0001,fwidth(s));
        return (1.-smoothstep(.0,w*.86,abs(fract(s)-.5)))*min(1.,.108/w);
      }
      void main(){
        float l=path.y*.5+.5;
        float edge=min(l,1.-l);
        float strand=line(13.*l+.19*sin(phase));
        float shine=pow(.5+.5*sin(phase*2.-1.4*clock+2.8*l),8.);
        float rim=exp(-edge*50.);
        float silkiness=.052+.19*strand+.16*rim+.019*cos(l*17.+phase);
        float opacity=silkiness*(.85+1.19*shine);
        vec3 c=mix(silk,vec3(.86,.95,1.),.3*rim+.36*shine);
        vec3 azure=mix(vec3(.025,.095,.39),vec3(.28,.47,.85),shine);
        float amount=min(.66,opacity*mix(.91,1.56,dawn));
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
    dust.push(rand(), rand() * 2 - 1, Math.floor(rand() * 9));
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
        float spark=pow(max(0.,cos(phase+detail.x*7.)),18.);
        beam=pow(detail.z,42.)*(.38+.68*spark);
        tint=mix(dye(position.z,phase),vec3(1.,.96,.88),spark);
        tint*=(.19+spark+.77*beam)*(.92-.68*stray)*sin(u*3.14159);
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
        gl_FragColor=vec4(c*a*.65,a*dawn*.34);
      }
    `,
    }),
  );
  motes.frustumCulled = false;
  motes.renderOrder = 3;
  moon.add(motes);
  return { moon, motes, fabric };
}
