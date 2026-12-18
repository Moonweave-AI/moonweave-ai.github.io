import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Mesh,
  NormalBlending,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from "three";

import { coordinates, daylightColors, formColors, tau } from "@/lib/forms";
const rings = 54,
  samples = 256,
  count = rings * samples;
const forms = new Map<number, Float32Array>();
function surface(layer: number) {
  const cached = forms.get(layer);
  if (cached) return cached;
  const data = new Float32Array(count * 3);
  for (let i = 0; i < count; i++)
    data.set(
      coordinates(layer, ((i % samples) / samples) * tau, (Math.floor(i / samples) / rings) * tau),
      i * 3,
    );
  forms.set(layer, data);
  return data;
}
export function createForms(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  const camera = new PerspectiveCamera(35, 1, 0.1, 10);
  camera.position.z = 4;
  const scene = new Scene();
  const geometry = new BufferGeometry();
  const start = new BufferAttribute(new Float32Array(count * 3), 3);
  const end = new BufferAttribute(new Float32Array(count * 3), 3);
  geometry.setAttribute("position", start);
  geometry.setAttribute("destination", end);

  const size = { value: 1 },
    morph = { value: 1 },
    time = { value: 0 },
    hue = { value: new Color() };
  const night = formColors.map((hex) => new Color(hex));
  const day = daylightColors.map((hex) => new Color(hex).convertLinearToSRGB());
  const paper = { value: 0 };
  let palette = night;
  const material = new ShaderMaterial({
    uniforms: { morph, time, hue, size, paper },
    vertexShader: `
 uniform float morph,time,size,paper;
 uniform vec3 hue;
 varying vec2 grid;
 varying vec3 eye;
 attribute vec3 destination;
 varying vec4 tint;
 void main(){
   float id=float(gl_VertexID);
   float u=floor(id/${samples}.)*${tau / rings};
   float t=mod(id,${samples}.)*${tau / samples};
   grid=vec2(mod(id,${samples}.)/8.,floor(id/${samples}.)/3.);
   float flight=4.*morph*(1.-morph);
   vec3 p=destination;
   if (morph<1.) {
     p=mix(position,destination,morph);
     float turn=flight*(.38+.32*sin(u*2.+t));
     p.xy=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*p.xy;
     p.z+=.17*flight*sin(t*4.+u);
   }
   p*=1.+.022*sin(t*3.+time*1.6+u*.24)+.018*sin(1.25*time);
   vec4 view=modelViewMatrix*vec4(p,1.);
   float depth=clamp(.5+.55*(view.z+4.),0.,1.);
   float spark=pow(max(0.,cos(t*2.+u*.21-time*1.5)),25.);
   eye=view.xyz;
   vec3 c=mix(hue,hue.gbr,.10+.09*sin(u*2.+t+time));
   tint=vec4(mix(c,vec3(.88,.96,1.),.42*depth+.55*spark),.14+depth*.61+spark*.32);
   if (paper>.5) {
     tint=vec4(mix(hue,vec3(.86,.94,1.),.06+.3*(1.-depth)+spark*.52),.38+depth*.56);
   }
   gl_Position=projectionMatrix*view;
   gl_PointSize=(1.55+1.6*depth+1.3*spark)*size;
 }`,
    fragmentShader: `
 varying vec4 tint;
 void main(){
   float v=max(0.,1.-length(gl_PointCoord-.5)*2.);
   gl_FragColor=vec4(tint.rgb,tint.a*v);
 }`,
    blending: AdditiveBlending,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const cloud = new Points(geometry, material);
  cloud.frustumCulled = false;
  // Share both morph buffers. The three bands of the embodiment form are
  // disconnected, so the translucent skin must not bridge their gaps.
  const skin = new BufferGeometry();
  skin.setAttribute("position", start);
  skin.setAttribute("destination", end);
  const faces: number[] = [];
  for (let j = 0; j < rings - 1; j++) {
    if ((j + 1) % (rings / 3) === 0) continue;
    for (let k = 0; k < samples - 1; k++) {
      const a = j * samples + k,
        b = a + samples;
      faces.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  skin.setIndex(faces);
  const silk = new ShaderMaterial({
    uniforms: material.uniforms,
    vertexShader: material.vertexShader,
    fragmentShader: `
      varying vec3 eye;
      varying vec2 grid;
      varying vec4 tint;
      uniform float time;
      void main(){
        vec3 normal=normalize(cross(dFdx(eye),dFdy(eye)));
        float fresnel=pow(1.-abs(dot(normal,normalize(eye))),2.);
        vec2 d=abs(fract(grid+.5)-.5)/max(fwidth(grid),vec2(.001));
        float wire=1.-smoothstep(.08,.91,min(d.x,d.y));
        float pulse=pow(.5+.5*cos(.64*grid.x+grid.y*.36-time*2.),8.);
        float light=(.055+.22*fresnel+.14*wire+.16*pulse)*tint.a;
        gl_FragColor=vec4(tint.rgb,light);
      }
    `,
    transparent: true,
    side: DoubleSide,
    forceSinglePass: true,
    blending: AdditiveBlending,
    depthWrite: false,
    depthTest: false,
  });
  const veil = new Mesh(skin, silk);
  veil.frustumCulled = false;
  cloud.add(veil);
  scene.add(cloud);
  let active = -1,
    frame = 0,
    last = 0,
    elapsed = 1,
    angle = 0,
    speed = 0,
    dragging = false,
    playing = false;
  const target = new Vector2(),
    pointer = new Vector2();
  function resize() {
    const side = Math.min(
      540,
      Math.max(270, Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio * 1.2))),
    );
    if (canvas.width === side && canvas.height === side) return;
    size.value = side / 450;
    renderer.setSize(side, side, false);
    if (active >= 0 && canvas.classList.contains("ready")) request();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  // Daylight uses translucent ink. Inverting the additive night highlights
  // turned overlapping filaments into black knots.
  function lighting() {
    const isDay = document.documentElement.dataset.theme === "light";
    paper.value = Number(isDay);
    material.blending = silk.blending = isDay ? NormalBlending : AdditiveBlending;
    palette = isDay ? day : night;
    if (active >= 0) {
      hue.value.copy(palette[active]);
      request();
    }
  }
  const themes = new MutationObserver(lighting);
  themes.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  lighting();
  resize();
  function request() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    frame = 0;
    // An artificial 20 ms interval discards every other frame at 60 Hz.
    // The browser already schedules this callback on the display clock.
    const dt = Math.min(0.06, (now - last) / 1000);
    last = now;
    const ease = 1 - Math.exp(-dt * 8);
    elapsed = Math.min(1, elapsed + dt / 0.54);
    morph.value = elapsed * elapsed * (3 - 2 * elapsed);
    hue.value.lerp(palette[active], playing ? ease : 1);
    pointer.lerp(target, ease);
    if (playing && !dragging) {
      time.value += dt;
      angle += speed * dt;
      speed *= Math.exp(-dt * 3.8);
    }
    cloud.rotation.set(
      0.28 + pointer.y * 0.86 + 0.18 * Math.sin(time.value * 0.54),
      -0.32 + pointer.x + angle + 0.46 * Math.sin(time.value * 0.43),
      0.12 + 0.15 * Math.sin(time.value * 0.36),
    );
    renderer.render(scene, camera);
    if (!canvas.classList.contains("ready")) canvas.classList.add("ready");
    if (playing) request();
  }
  return {
    async warmup(layer: number) {
      const ready = renderer.compileAsync(scene, camera);
      surface(layer);
      await ready;
    },
    show(layer: number, animate: boolean) {
      playing = animate;
      if (active !== layer) {
        const from = start.array,
          to = end.array;
        for (let i = 0; i < from.length; i++) from[i] += (to[i] - from[i]) * morph.value;
        start.needsUpdate = true;
        end.array.set(surface(layer));
        end.needsUpdate = true;
        if (active < 0) hue.value.copy(palette[layer]);
        elapsed = active < 0 ? 1 : 0;
        active = layer;
      }
      if (!animate) elapsed = 1;
      morph.value = elapsed * elapsed * (3 - 2 * elapsed);
      request();
    },
    aim(x: number, y: number) {
      target.set(x, y);
    },
    drag(dx: number, dt: number) {
      dragging = true;
      angle += dx;
      speed = Math.max(-5, Math.min(5, dx / Math.max(0.008, dt)));
      request();
    },
    release() {
      dragging = false;
    },
    stop() {
      playing = false;
      cancelAnimationFrame(frame);
      frame = 0;
    },
    destroy() {
      observer.disconnect();
      themes.disconnect();
      cancelAnimationFrame(frame);
      skin.dispose();
      silk.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
