import { Mesh, PerspectiveCamera, Points, Scene, Vector2, WebGLRenderer, WebGLRenderTarget } from "three";
import { compose, flightPath, mix } from "./lake/flight";
import { skyState } from "./lake/world";
import { sky } from "./lake/sky";
import { crescent } from "./lake/moon";
import { ridges } from "./lake/ridges";
import { boat, lightPoints, studio } from "./lake/models";
import { water } from "./lake/water";

import { beacon, crossing, observatory } from "./lake/shore";
import { forecast } from "./lake/weather";
import { cruise, type Frame, type Weather } from "./lake/itinerary";

export function createWeave(
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  initial: Frame,
  mixAudio: (rain: number, snow: number, pier: number, sky: number) => void,
) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: false });
  const scene = new Scene();
  // At this vertical field of view one screen height spans one unit at unit depth.
  const camera = new PerspectiveCamera((2 * Math.atan(0.5) * 180) / Math.PI, 1, 0.15, 540);
  const reflected = camera.clone(),
    mirror = new WebGLRenderTarget(1, 1);
  // Software WebGL can take hundreds of ms per full-size frame. Pick a
  // small initial workload before the first frame can stall interaction.
  const debug = context.getExtension("WEBGL_debug_renderer_info");
  const software =
    !!debug &&
    /swiftshader|llvmpipe|software|basic render/i.test(context.getParameter(debug.UNMASKED_RENDERER_WEBGL));
  // On a CPU renderer a second queued lake frame competes with input,
  // text layout and compositing. Poll completion without blocking the UI.
  let pending: WebGLSync | null = null;
  function releaseFrame() {
    if (pending) context.deleteSync(pending);
    pending = null;
  }
  const state = skyState();
  const current = { ...initial };
  const voyage = cruise(initial.pier);
  let pose = compose(initial, canvas.clientWidth || 1, canvas.clientHeight || 1, 0);
  let flight: ReturnType<typeof beginFlight> | undefined;
  function beginFlight() {
    const path = flightPath(current, pose, route, Number(document.timeline.currentTime ?? performance.now()));
    return {
      ...path,
      t: 0,
      direction: Math.sign(route.pier - current.pier) || 1,
      height: state.transit.value.x,
      sweep: state.transit.value.y,
      speed: passing,
    };
  }
  let touring = true,
    browsing = false,
    lastStop = Math.round(initial.pier);
  const frameKeys = ["home", "lift", "opening", "span", "inset", "sky", "drift"] as const;
  const speeds = Object.fromEntries(frameKeys.map((key) => [key, 0])) as Record<
    (typeof frameKeys)[number],
    number
  >;
  let route = initial,
    weather: Weather = "auto",
    nextSound = 0,
    step = 0;
  const climate = forecast(scene, state, software);
  sky(scene, state, software);
  const { moon, motes } = crescent(scene, state, software);
  const { lamps, sizes, peaks } = ridges(scene, state, software);
  const skiff = boat(state);
  const cabin = studio(state, software),
    towns = lightPoints(lamps, sizes, state),
    bridge = crossing(state),
    tower = beacon(state),
    dome = observatory(state);
  const surface = water(state, mirror.texture, software);
  scene.add(surface, skiff, towns, cabin, tower.base, dome.base, bridge.base);

  const target = new Vector2(),
    pan = new Vector2(),
    drag = new Vector2();
  const wind = state.wind.value;
  const theme = () => Number(document.documentElement.dataset.theme === "light");
  let day: number = theme(),
    open = false,
    width = 0,
    height = 0,
    quality = software ? 0 : 2,
    aspect = 1;
  let velocity = 0,
    explore = 0,
    exploreSpeed = 0,
    passing = 0,
    frame = 0,
    running = false,
    previous = 0;
  let samples = 0,
    budget = 0,
    wake = 0,
    lastWake = -3,
    recoverAt = 7;
  state.dawn.value = day;
  const query = new MutationObserver(() => {
    if (open) return;
    day = theme();
    if (!running) {
      state.dawn.value = day;
      paint();
    }
  });
  query.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    aspect = width / height;
    const ratio = Math.min(
      devicePixelRatio,
      1.75,
      Math.sqrt(
        (software ? (open ? 174000 : 118000) : [650000, 1150000, 2100000][quality]) / (width * height),
      ),
    );
    const w = Math.round(width * ratio),
      h = Math.round(height * ratio);
    if (w !== canvas.width || h !== canvas.height) renderer.setSize(w, h, false);
    const scale = [0.25, 0.35, 0.48][quality];
    mirror.setSize(Math.max(2, Math.round(w * scale)), Math.max(2, Math.round(h * scale)));
    state.pixel.value = Math.max(0.74, Math.min(h / 790, 1.85));
    motes.geometry.setDrawRange(0, software ? 3200 : [6800, 11400, 17200][quality]);
    if (!running && canvas.classList.contains("ready")) paint();
  }

  function paint() {
    if (!width || !height || context.isContextLost()) return;
    const t = state.clock.value;
    const compact = width <= 760 || (width < 1000 && aspect < 1);
    const { pier, drift, lift, opening, span } = current;
    const focus = explore,
      front = opening * (1 - focus);
    const mast = compact ? 0.5 : Math.min(0.753, 0.5 + 445 / width);
    pose = flight
      ? flight.frame(compose(flight.to, width, height, focus), flight.t, aspect)
      : compose(current, width, height, focus);
    const horizon = pose.horizon + 0.011 * Math.sin(t * 0.18) * (1 - front) + wind.y * 0.022 + pan.y * 0.082;

    // Each pier has a fixed address in the same panorama. The low camera
    // follows the coastline. The far range moves much more slowly than the
    // quay, with a small pullback between destinations.
    const stride = aspect * 31 + 6;
    const offset = pier * stride;
    const sail = drift * (1 - focus);
    const z = pose.dolly + 0.16 * Math.sin(t * 0.23) - passing * 5.4;
    const worldX =
      offset + (Math.sin(sail * 4.3) * 1.58 + 0.71 * Math.sin(t * 0.132) * (1 - 0.8 * front)) * aspect;
    const viewX = pose.view;
    const x =
      worldX + (wind.x * 0.64 + pan.x * 4.2) * Math.min(aspect, 1.8) + 0.1 * Math.sin(t * 0.26) + viewX;
    const scale = mix(1, span, front * (1 - current.home));
    const eye =
      1.65 * scale -
      0.68 * focus +
      0.55 * lift * (1 - focus) +
      0.023 * Math.sin(0.91 * t) +
      wind.y * 0.135 +
      pose.elevation;
    camera.setViewOffset(width, height, 0, (0.5 - horizon) * height, width, height);
    camera.position.set(x, eye, -z);
    reflected.projectionMatrix.copy(camera.projectionMatrix);
    reflected.position.copy(camera.position);
    reflected.position.y = -eye;
    const depth = 82;
    // Compensate for camera depth so the crescent follows the composed
    // screen-space path even as the near shore recedes.
    const reach = depth - z;
    moon.position.set(
      offset + viewX + (pose.x - 0.5) * aspect * reach,
      eye + (horizon - pose.y) * reach + 0.37 * Math.sin(0.39 * t),
      -depth,
    );
    moon.scale.setScalar(pose.radius * reach);
    moon.rotation.set(
      0.11 * Math.sin(t * 0.32) + wind.y * 0.26,
      0.1 * Math.cos(t * 0.27) + wind.x * 0.32 + pan.x * 0.47,
      0.036 * Math.sin(t * 0.37) - 0.07 * wind.x - 0.32 * sail + 0.12 * pier,
    );
    state.course.value = pier + sail * 0.86;
    state.lake.value.set(aspect, 1 - horizon);
    state.sun.value.set(
      0.5 + (moon.position.x - x) / ((depth - z) * aspect),
      1 - horizon + (moon.position.y - eye) / (depth - z),
      moon.scale.x / (depth - z),
    );
    peaks.position.x = offset * 0.81;
    towns.position.x = offset * 0.81;
    const { boatDepth: d, boat: boatX } = pose;
    skiff.position.set(
      offset + viewX + (boatX - 0.5) * aspect * d + 0.81 * Math.sin(0.123 * t) - 2.8 * sail,
      0.04 * Math.sin(t * 1.31),
      -d + 0.35 * Math.cos(0.21 * t),
    );
    skiff.rotation.set(
      0.052 * Math.sin(0.89 * t),
      -0.27 + 0.22 * Math.sin(0.27 * t),
      0.045 * Math.cos(t * 1.32),
    );
    skiff.scale.setScalar(pose.boatScale * scale);
    state.skiff.value.copy(skiff.position);
    cabin.position.set(stride + ((compact ? 0.63 : mast + 0.028) - 0.5) * aspect * 18, 0, -18);
    cabin.rotation.y = -0.47;
    cabin.scale.setScalar(Math.min(1.15 * scale, aspect * 0.74));
    const margin = compact ? 0 : 1 - focus;
    const dock = (compact ? 0 : 0.249 + margin * 0.129) * aspect * 23;
    bridge.base.position.set(-stride, 0, -23);
    tower.base.position.set(-2 * stride - (compact ? 0 : 0.36 * aspect * 23), 0, -23);
    dome.base.position.set(2 * stride + dock, 0, -23);
    bridge.base.scale.setScalar(Math.min(1.12, aspect * 0.637));
    tower.base.scale.setScalar(Math.min(1 - 0.264 * margin, aspect * 1.68));
    dome.base.scale.setScalar(Math.min(1 - 0.297 * margin, aspect * 1.81));
    bridge.train.position.x = 14.7 * Math.sin(t * 0.2);
    tower.beam.rotation.y = 0.71 * t;
    dome.rings.rotation.y = t * 0.135;
    dome.rings.rotation.z = 0.16 * Math.sin(t * 0.25);
    const drops = climate(weather, pier, current.sky, step, passing);
    if (t >= nextSound || !running) {
      const air = state.air.value;
      mixAudio(air.y, air.z, pier, air.w);
      nextSound = t + 0.12;
    }
    const falling = drops.visible;
    drops.visible = false;
    surface.visible = false;
    const size = state.pixel.value;
    state.pixel.value *= mirror.height / canvas.height;
    renderer.setRenderTarget(mirror);
    renderer.render(scene, reflected);
    state.pixel.value = size;
    surface.visible = true;
    drops.visible = falling;
    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
  }

  function followScroll(subject: Frame, targetPier: number, dt: number) {
    // Analytic damped springs retain velocity when a scroll or route changes
    // direction. Limit the target distance before integrating, so acceleration
    // remains finite even when traversing several landmarks.
    const friction = 4.8;
    const decay = Math.exp(-friction * dt);
    const range = Math.max(0.63, Math.abs(subject.pier - targetPier) * 0.5);
    const distance = Math.min(range, Math.max(-range, subject.pier - targetPier));
    const spring = (velocity + friction * distance) * dt;
    subject.pier += (distance + spring) * decay - distance;
    velocity = (velocity - friction * spring) * decay;
    const rate = 6.3,
      falloff = Math.exp(-rate * dt);
    for (const key of frameKeys) {
      const gap = subject[key] - route[key];
      const step = (speeds[key] + rate * gap) * dt;
      subject[key] = route[key] + (gap + step) * falloff;
      speeds[key] = (speeds[key] - rate * step) * falloff;
    }
  }

  function moveCamera(now: number, dt: number) {
    if (flight) {
      // A scroll changes the landing point, never the current pose directly.
      // Keep the spring velocities when regular scrolling takes over.
      followScroll(flight.to, route.pier, dt);
      const t = flight.progress(now);
      flight.t = t;
      const pan = flight.pan(t);
      const crest = flight.threads(t);
      const arc = mix(flight.height * (1 - pan), 1, crest);
      const sweep = mix(flight.sweep, flight.direction * (t - 0.5), pan);
      state.transit.value.set(arc, sweep, t);
      passing = flight.speed * (1 - pan) + 0.26 * crest;
      for (const key of frameKeys) current[key] = mix(flight.from[key], flight.to[key], pan);
      current.pier = mix(flight.from.pier, flight.to.pier, pan);
      if (t === 1) flight = undefined;
      return;
    }
    const targetPier = !open || touring ? voyage.course(browsing ? 0 : dt, open) : route.pier;
    followScroll(current, targetPier, dt);
    if (open && touring && lastStop !== Math.round(current.pier)) {
      lastStop = Math.round(current.pier);
      canvas.dispatchEvent(new CustomEvent("landmark", { detail: lastStop }));
    }
    passing += (Math.min(1, Math.abs(velocity) * 0.44) - passing) * (1 - Math.exp(-dt * 3.1));
  }

  function render(now: number) {
    if (!running) return;
    const ms = previous ? now - previous : 0;
    if (software) {
      const reading = !flight && !open && current.opening < 0.08 && Math.abs(velocity) < 0.03;
      if (
        (previous && !flight && ms < 1000 / (reading ? 12 : 24)) ||
        (pending && context.clientWaitSync(pending, 0, 0) === context.TIMEOUT_EXPIRED)
      ) {
        frame = requestAnimationFrame(render);
        return;
      }
      releaseFrame();
    }
    previous = now;
    const dt = Math.min(ms / 1000, software ? 0.14 : 0.07);
    const ease = 1 - Math.exp(-dt * 5.2);
    state.clock.value += dt;
    wind.lerp(target, ease);
    pan.lerp(drag, ease);
    step = dt;
    const rate = 6.3,
      falloff = Math.exp(-rate * dt);
    moveCamera(now, dt);
    const gap = explore - Number(open);
    const push = (exploreSpeed + rate * gap) * dt;
    explore = Number(open) + (gap + push) * falloff;
    exploreSpeed = (exploreSpeed - rate * push) * falloff;
    state.dawn.value += (day - state.dawn.value) * (1 - Math.exp(-dt * 2.9));
    paint();
    if (software) pending = context.fenceSync(context.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!canvas.classList.contains("ready")) canvas.classList.add("ready");
    // Judge sustained pressure, ignoring initial compilation and tab switches.
    if (!software && ms > 0 && ++samples > 5) budget += Math.min(100, ms);
    if (samples === 55) {
      if (budget / 50 > 23 && quality > 0) {
        quality--;
        recoverAt = state.clock.value + 18;
        resize();
      } else if (budget / 50 < 17.4 && quality < 2 && state.clock.value > recoverAt) {
        quality++;
        recoverAt = state.clock.value + 10;
        resize();
      }
      samples = 0;
      budget = 0;
    }
    frame = requestAnimationFrame(render);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  function land() {
    if (!flight) return;
    flight = undefined;
    state.transit.value.set(0, 0, 0);
    passing = 0;
    Object.assign(current, route);
  }
  return {
    fly() {
      if (!running) return 0;
      flight = beginFlight();
      velocity = 0;
      for (const key of frameKeys) speeds[key] = 0;
      return flight.duration;
    },
    async warmup() {
      // The offscreen and canvas passes can use different output programs.
      // Submit them before starting the animation loop so that supporting
      // drivers can finish linking while the page is already interactive.
      renderer.setRenderTarget(mirror);
      surface.visible = false;
      renderer.compile(scene, reflected);
      renderer.setRenderTarget(null);
      surface.visible = true;
      await renderer.compileAsync(scene, camera);
    },
    run(active: boolean) {
      if (running === active) return;
      running = active;
      previous = samples = budget = 0;
      if (active) frame = requestAnimationFrame(render);
      else {
        cancelAnimationFrame(frame);
        releaseFrame();
        if (flight) {
          land();
          if (!document.hidden && !context.isContextLost()) paint();
        }
      }
    },
    immerse(value: boolean) {
      land();
      open = value;
      browsing = false;
      touring = true;
      voyage.reset(route.pier);
      lastStop = Math.round(route.pier);
      day = theme();
      if (!running) {
        explore = Number(open);
        exploreSpeed = 0;
        state.dawn.value = day;
        pan.set(0, 0);
        wind.set(0, 0);
      }
      target.set(0, 0);
      drag.set(0, 0);
      state.touch.value.set(-5, -5);
      resize();
      return day;
    },
    daylight(level: number) {
      day = level;
      if (!running) {
        state.dawn.value = day;
        paint();
      }
    },
    travel(value: Frame, reset: boolean) {
      route = value;
      if (reset) voyage.reset(value.pier);
      if (!open) day = theme();
      if (!running) {
        Object.assign(current, route);
        for (const key of frameKeys) speeds[key] = 0;
        velocity = passing = 0;
        step = 0;
        state.dawn.value = day;
        paint();
      }
    },
    get viewpoint() {
      return Math.round(current.pier);
    },
    browsing(value: boolean) {
      browsing = value;
    },
    visit(pier: number, automatic = false) {
      route = { ...route, pier };
      touring = automatic;
      lastStop = pier;
      voyage.reset(pier);
      drag.set(0, 0);
      if (!running) {
        current.pier = pier;
        velocity = passing = 0;
        step = 0;
        paint();
      }
    },
    weather(value: Weather) {
      weather = value;
      if (!running) {
        step = 0;
        paint();
      }
    },
    shift(dx: number, dy: number) {
      drag.x = Math.max(-1, Math.min(1, drag.x + dx));
      drag.y = Math.max(-1, Math.min(1, drag.y + dy));
      if (!running) {
        pan.copy(drag);
        paint();
      }
    },
    reset() {
      target.set(0, 0);
      state.touch.value.set(-5, -5);
    },
    pointer(e: PointerEvent, press: boolean) {
      if (!running) return;
      const rect = canvas.getBoundingClientRect();
      const u = (e.clientX - rect.left) / rect.width,
        v = 1 - (e.clientY - rect.top) / rect.height;
      if (u < 0 || v < 0 || u > 1 || v > 1) return;
      target.set(2 * u - 1, 2 * v - 1);
      state.touch.value.set(u, v);
      const t = state.clock.value;
      const below = state.lake.value.y - v;
      if (below > 0.021 && (press || t - lastWake > 0.29)) {
        const dist = camera.position.y / below;
        state.wakes.value[wake++ % 4].set(
          camera.position.x + (u - 0.5) * aspect * dist,
          camera.position.z - dist,
          t,
          press ? 1 : 0.29,
        );
        lastWake = t;
      }
      if (press) state.flare.value.set(u, v, t);
    },
    destroy() {
      running = false;
      releaseFrame();
      cancelAnimationFrame(frame);
      query.disconnect();
      observer.disconnect();
      scene.traverse((node) => {
        if (node instanceof Mesh || node instanceof Points) {
          node.geometry.dispose();
          node.material.dispose();
        }
      });
      state.grain.value.dispose();
      mirror.dispose();
      renderer.dispose();
    },
  };
}
