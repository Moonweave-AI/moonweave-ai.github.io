import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer
} from "three";

// Positions are sampled on the GPU. Each strand follows an inclined elliptical
// orbit with a different depth and phase, and the camera reacts to the pointer.
const vertexShader = `
  attribute vec4 seed;
  uniform float uTime, uSize, uBurst, uWidth, uHeight, uHorizon, uTravel;
  uniform vec2 uFocus, uPointer, uCenter;
  varying float energy, water;
  const float tau = 6.2831853;
  void main() {
    vec3 p = position;
    water=0.;
    float age = uTime - uBurst;
    float pulse = exp(-age * 1.9);
    float lum = .6 + .4 * sin(seed.z * 40. + uTime * (1. + seed.x));
    float radius = seed.w;
    if (seed.w < -10.) {
      // Perspective projection of short glints on a moving plane.
      water=1.;
      float z=1.1+seed.y*19.;
      float x=(seed.x-.5)*3.4;
      float d=1.14/z;
      float offset=x+sin(z*3.4+uTime*1.8)*.032;
      vec2 plane=vec2(offset*d*1.7+uCenter.x,uHorizon-(uHorizon+1.)*d);
      plane.x+=uPointer.x*.045*d;
      float wave=sin(16.*z+uTime*1.85+2.1*sin(x*9.-uTime*1.36));
      plane.y+=.006*d*wave;
      float beam=exp(-abs(offset)*3.9);
      float flicker=pow(max(0.,.55+.45*wave),3.);
      energy=(.075+.75*beam)*(.3+.7*flicker)*(.4+seed.z)*smoothstep(.05,.16,d);
      gl_Position=vec4(plane,0.,1.);
      gl_PointSize=2.+(3.+10.*seed.z)*d*2.7;
      return;
    }
    if (seed.w > 0.) {
      // An open helix of particles. The bindings loosen as you change projects.
      float angle = tau * (seed.x + uTime * (.012 + .003 * seed.y));
      float wave = angle * 3. + uTime * .28 + seed.y * 2.4;
      float eccentricity = .26;
      float r = .62 + seed.y * .075 + .024 * sin(wave + seed.y) + .009 * seed.z;
      r += .08 * pulse;
      p = vec3(cos(angle) * r, sin(angle) * r * eccentricity + .023 * sin(wave), sin(angle) * .46);
      float incline = .37 + .13 * seed.y + .035 * sin(uTime * .22);
      float c = cos(incline), s = sin(incline);
      p.xy = mat2(c,s,-s,c) * p.xy;
      p.xz = mat2(cos(uPointer.x*.12),sin(uPointer.x*.12),-sin(uPointer.x*.12),cos(uPointer.x*.12)) * p.xz;
      p.y += uPointer.y * .12 * p.z;
      p *= uSize;
      float tracer = pow(max(0.,cos(3.*angle-uTime*.75+seed.y*3.)),34.);
      energy = (.032 + .16 * tracer) * (seed.w > 2. ? 3. : 1.) * (.62 + lum);
      radius *= 1. + 1.4 * tracer;
    } else {
      p.xy *= vec2(uWidth, uHeight);
      p.y += .016 * sin(uTime * .28 + seed.y * tau);
      p.xy += uPointer * p.z * .075;
      p.z+=uTravel*.68;
      radius = -seed.w;
      energy = (.1 + lum * .65) * (radius > 2.4 ? .95 : .58);
    }
    vec4 world = modelViewMatrix * vec4(p,1.);
    vec4 clip = projectionMatrix * world;
    if (seed.w > 0.) clip.xy += uCenter * clip.w;
    vec2 d = (clip.xy / clip.w - uFocus) * vec2(uWidth / uHeight, 1.);
    float dist = length(d);
    float shock = 0.;
    float force = 0.;
    if (uFocus.x > -1.3) {
      if (age < 3.) shock = exp(-28.*abs(dist - age*.88)) * exp(-age*1.55);
      force = exp(-dist*6.);
      clip.xy += clip.w * d / (.02 + dist) * (.052 * force + .075 * shock);
      energy += .48 * force + .65 * shock;
    }
    gl_Position = clip;
    gl_PointSize = clamp((radius + shock*3. + force*2.) * 3. / -world.z, 1., 10.);
  }
`;
const fragmentShader = `
  uniform vec3 uColor;
  varying float energy, water;
  void main() {
    vec2 d = gl_PointCoord - .5;
    if(water>.5) d.y*=6.;
    float f = max(0.,1. - 4.*dot(d,d));
    gl_FragColor = vec4(uColor, energy * f * f);
  }
`;

export function createWeave(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: false });
  renderer.setClearColor(0, 0);
  const scene = new Scene();
  const camera = new PerspectiveCamera(36, 1, 0.1, 10);
  camera.position.z = 3;
  const mobile = canvas.clientWidth < 760;
  const stars = mobile ? 550 : 1200;
  const strands = mobile ? 12 : 21;
  const samples = mobile ? 360 : 512;
  const sea = mobile ? 3000 : 6400;
  const count = stars + strands * samples + sea;
  const position = new Float32Array(count * 3);
  const seed = new Float32Array(count * 4);
  const rand = Math.random;
  for (let i = 0; i < count; i++) {
    const size = rand() ** 6;
    if (i >= count - sea) {
      seed.set([rand(), rand() ** 2, rand(), -11], i * 4);
    } else if (i < stars) {
      position.set([rand() - 0.5, rand() - 0.5, rand() * 1.5 - 0.85], i * 3);
      seed.set([rand(), rand(), rand(), -1.05 - size * 2.9], i * 4);
    } else {
      const id = i - stars;
      seed.set(
        [
          ((id % samples) + rand()) / samples,
          Math.floor(id / samples) / strands - 0.5,
          rand() - 0.5,
          1.1 + size * 1.6
        ],
        i * 4
      );
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("seed", new BufferAttribute(seed, 4));
  const target = new Vector2();
  const focus = new Vector2(-3, -3);

  const uniforms = {
    uTime: { value: 0 },
    uHorizon: { value: -0.51 },
    uTravel: { value: 0 },
    uBurst: { value: -6 },
    uSize: { value: 1 },
    uWidth: { value: 1 },
    uHeight: { value: 1 },
    uCenter: { value: new Vector2() },
    uPointer: { value: new Vector2() },
    uFocus: { value: focus.clone() },
    uColor: { value: new Color(0.62, 0.78, 1) }
  };
  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: AdditiveBlending
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);

  let frame = 0,
    previous = 0,
    running = false;
  function resize() {
    const bounds = canvas.getBoundingClientRect();
    const art = canvas.parentElement!.querySelector("img")!;
    const plate = art.getBoundingClientRect();
    const coast = canvas.parentElement!.querySelector(".coast")!.getBoundingClientRect();
    uniforms.uHorizon.value = 1 - ((coast.top - bounds.top + (coast.height * 23) / 45) * 2) / bounds.height;
    const { width, height } = bounds;
    if (!width || !height) return;
    // The photograph and type remain at native resolution. Limit only the
    // transparent layer of glints on high-density and oversized displays.
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.35, Math.sqrt(990_000 / (width * height))));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const worldHeight = Math.tan((camera.fov * Math.PI) / 360) * 6;
    uniforms.uWidth.value = worldHeight * camera.aspect;
    uniforms.uHeight.value = worldHeight;
    uniforms.uSize.value = (worldHeight * art.offsetHeight) / height;
    uniforms.uCenter.value.set(
      (2 * (plate.left - bounds.left + 0.71 * plate.width)) / width - 1,
      1 - (2 * (plate.top - bounds.top + 0.5 * plate.height)) / height
    );
  }
  function render(now: number) {
    if (!running) return;
    frame = requestAnimationFrame(render);
    const dt = Math.min(0.06, (now - previous) / 1000);
    previous = now;
    const ease = 1 - Math.exp(-dt * 6);
    uniforms.uTime.value += dt;
    uniforms.uPointer.value.lerp(target, ease);
    uniforms.uFocus.value.lerp(focus, ease * 1.6);
    renderer.render(scene, camera);
    if (!canvas.classList.contains("ready")) canvas.classList.add("ready");
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  const reset = () => {
    target.set(0, 0);
    focus.set(-3, -3);
  };
  return {
    reset,
    travel(amount: number) {
      uniforms.uTravel.value = amount;
    },
    pointer(event: PointerEvent, burst: boolean) {
      if (!running) return;
      const rect = canvas.getBoundingClientRect();
      target.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        1 - ((event.clientY - rect.top) / rect.height) * 2
      );
      focus.copy(target);
      if (burst) {
        uniforms.uFocus.value.copy(target);
        uniforms.uBurst.value = uniforms.uTime.value;
      }
    },
    run(active: boolean) {
      if (active === running) return;
      running = active;
      if (active) frame = requestAnimationFrame(render);
      else cancelAnimationFrame(frame);
    },
    destroy() {
      running = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    }
  };
}
