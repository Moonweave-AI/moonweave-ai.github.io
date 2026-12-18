import {
  DepthTexture,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
  type WebGLRenderer,
} from "three";
import type { State } from "./world";

// The display-referred lake and the HTML overlay have different exposures.
// Process the lake only. All passes share a single quad, with no readbacks.
export function optics(state: State, near: number, far: number) {
  const depth = new DepthTexture(1, 1);
  const exposure = new WebGLRenderTarget(1, 1, { depthTexture: depth });
  const radiance = new WebGLRenderTarget(1, 1, { depthBuffer: false });
  const spread = new WebGLRenderTarget(1, 1, { depthBuffer: false });
  const texel = new Vector2();
  const scale = new Vector2(1, 1);
  const screen = new Scene();
  const lens = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    ...state,
    texel: { value: texel },
    scale: { value: scale },
    ranges: { value: new Vector2(near, far) },
    picture: { value: exposure.texture },
    zMap: { value: depth },
    lights: { value: radiance.texture },
    glare: { value: spread.texture },
  };
  function pass(fragment: string) {
    return new ShaderMaterial({
      uniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader: `varying vec2 coord;
        void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader:
        `varying vec2 coord;
        uniform sampler2D picture,lights,glare,zMap,grain;
        uniform vec2 texel,ranges,lake,focusPlane,scale;
        // Only the lower-left viewport holds this frame. Clamp bloom and
        // edge taps to its last pixel, even when shrinking mid-transition.
        vec2 source(vec2 p) { return min(p * scale, scale - .5 * texel); }
        uniform float dawn,backdrop;
        uniform vec4 air;
        uniform vec3 sun;
        ` + fragment,
    });
  }
  // Soft threshold before reducing the resolution so even thin bits of
  // glowing rigging and small window lights contribute to the glow.
  const extract = pass(`
    vec3 brightness(vec2 d){
      vec3 c=texture2D(picture,source(coord+d*texel/scale)).rgb;
      return c*c*smoothstep(.48,1.,max(max(c.r,c.g),c.b));
    }
    void main(){
      vec3 c=brightness(vec2(1.))+brightness(vec2(-1.))+
        brightness(vec2(1.,-1.))+brightness(vec2(-1.,1.));
      gl_FragColor=vec4(c*.25,1.);
    }`);
  const halo = pass(`
    void main(){
      vec3 c=vec3(0.);
      vec2 v=vec2(.82,.04);
      for(int i=0;i<14;i++){
        vec2 tap=v*texel*4.*(1.+float(i)*.58);
        c+=texture2D(lights,coord+tap).rgb;
        v=mat2(-.737,.676,-.676,-.737)*v;
      }
      gl_FragColor=vec4(c/14.,1.);
    }`);
  const finish = pass(`
    float distanceAt(vec2 p) {
      float z=texture2D(zMap,source(p)).r;
      return ranges.x*ranges.y/(ranges.y-z*(ranges.y-ranges.x));
    }
    float obscured(vec2 d,float z,float radius) {
      float offset=z-distanceAt(coord+d);
      return offset*inversesqrt(offset*offset+radius*radius)*(1.-smoothstep(.42,1.5,abs(offset)));
    }
    // Opposite horizon samples cancel on a tilted plane. Limit their reach
    // in metres so silhouettes don't stamp dark halos on distant surfaces.
    float contact(float z,float noise) {
      if(z>39.)return 0.;
      vec2 v=vec2(cos(noise*3.14),sin(noise*3.14));
      float ao=0.;
      for(int i=0;i<4;i++){
        float r=(.019+float(i)*.059)*clamp(z*.29,.08,1.);
        vec2 d=v*max(texel/scale*1.31,r/(z*vec2(lake.x,1.)));
        ao+=max(0.,obscured(d,z,r)+obscured(-d,z,r)-.075);
        v=mat2(-.737,.676,-.676,-.737)*v;
      }
      return min(.38,ao*.0855)*(1.-smoothstep(22.,39.,z));
    }
    void main(){
      vec3 c=texture2D(picture,source(coord)).rgb;
      vec2 pixel=texel/scale;
      float noise=texture2D(grain,gl_FragCoord.xy/256.).b;
      float z=distanceAt(coord);
      // Smooth high-contrast silhouettes in this pass. Sample along the
      // edge, keeping the star field, text and broad surfaces sharp.
      float luma=dot(c,vec3(.25,.62,.13));
      vec2 gradient=vec2(dFdx(luma),dFdy(luma));
      float contrast=dot(gradient,gradient);
      if(contrast>.003 && backdrop<.93 && z<100.){
        vec2 tangent=vec2(-gradient.y,gradient.x)*inversesqrt(contrast)*pixel*.79;
        vec3 along=texture2D(picture,source(coord+tangent)).rgb+
                   texture2D(picture,source(coord-tangent)).rgb;
        c=mix(c,along*.5,.58*smoothstep(.003,.035,contrast));
      }
      // During a close approach the subject stays sharp and the far
      // mountains and village become a soft field of reflected lights.
      if(focusPlane.y>.024) {
        float circle=clamp(1.-1.32*focusPlane.x/z,0.,1.)*focusPlane.y;
        if(circle>.035) {
          vec2 d=vec2(.91,.34)*pixel*circle;
          vec3 bokeh=c;
          for(int i=0;i<9;i++){
            vec2 tap=d*sqrt(1.+float(i));
            bokeh+=texture2D(picture,source(coord+tap)).rgb;
            d=mat2(-.737,.676,-.676,-.737)*d;
          }
          c=bokeh*.1;
        }
      }
      // When text comes forward, use a low-contrast circle of confusion.
      // Keep a live horizon at the edges and soften isolated pin lights.
      if(backdrop>.02) {
        float falloff=1.-.53*smoothstep(.25,.55,abs(coord.x-.5));
        float soft=backdrop*falloff;
        vec2 d=(pixel+vec2(1./lake.x,1.)*.0019)*soft;
        vec3 blurred=texture2D(picture,source(coord+d)).rgb+texture2D(picture,source(coord-d)).rgb;
        d.y=-d.y;
        blurred+=texture2D(picture,source(coord+d)).rgb+texture2D(picture,source(coord-d)).rgb;
        c=mix(c,blurred*.25,soft*.78);
        c=mix(c,vec3(dot(c,vec3(.25,.6,.15))),soft*.16);
      }
      if(backdrop<.97) c*=1.-contact(z,noise)*(1.-backdrop);
      // The reduction passes have already filtered these two scales.
      vec3 diffuse=4.*texture2D(glare,coord).rgb+1.24*texture2D(lights,coord).rgb;
      c+=diffuse*(.132+.08*air.x)*mix(.27,1.,smoothstep(.33,4.,z))*(1.-.79*dawn)*(1.-.75*c);
      // Optical rolloff and a little blue air between the foreground and
      // the far bank, kept out of the sky and the white theme's highlights.
      float fog=smoothstep(12.,38.,z)*(1.-smoothstep(62.,94.,z));
      c=mix(c,mix(vec3(.24,.32,.47),vec3(.74,.84,.92),dawn),fog*(.17+.25*air.x));
      vec2 p=(coord-.5)*vec2(1.16,1.);
      c*=1.-(.26-.12*dawn)*dot(p,p);
      c=mix(c,c*(.88+.34*c),.43*(1.-dawn));
      gl_FragColor=vec4(c+(noise-.5)*.009,1.);
    }`);
  const quad = new Mesh(new PlaneGeometry(2, 2), finish);
  screen.add(quad);
  return {
    exposure,
    resize(w: number, h: number) {
      texel.set(1 / w, 1 / h);
      exposure.setSize(w, h);
      radiance.setSize(Math.ceil(w / 4), Math.ceil(h / 4));
      spread.setSize(Math.ceil(w / 8), Math.ceil(h / 8));
    },
    setScale(value: number) {
      const { width, height } = exposure;
      const w = Math.max(1, Math.round(width * value)),
        h = Math.max(1, Math.round(height * value));
      exposure.viewport.set(0, 0, w, h);
      exposure.scissor.copy(exposure.viewport);
      exposure.scissorTest = value < 1;
      scale.set(w / width, h / height);
      return h;
    },
    async warmup(renderer: WebGLRenderer) {
      // Compile for the actual output of each pass, including the offscreen
      // variant used when boarding. No synchronous linking on the first click.
      const prepare = (material: ShaderMaterial, target: WebGLRenderTarget | null) => {
        quad.material = material;
        renderer.setRenderTarget(target);
        return renderer.compileAsync(screen, lens);
      };
      const pending = [
        prepare(extract, radiance),
        prepare(halo, spread),
        prepare(finish, spread),
        prepare(finish, null),
      ];
      await Promise.all(pending);
    },
    develop(renderer: WebGLRenderer, output: WebGLRenderTarget | null) {
      quad.material = extract;
      renderer.setRenderTarget(radiance);
      renderer.render(screen, lens);
      quad.material = halo;
      renderer.setRenderTarget(spread);
      renderer.render(screen, lens);
      quad.material = finish;
      renderer.setRenderTarget(output);
      renderer.render(screen, lens);
    },
    dispose() {
      for (const pass of [extract, halo, finish]) pass.dispose();
      for (const target of [exposure, radiance, spread]) target.dispose();
      quad.geometry.dispose();
    },
  };
}
