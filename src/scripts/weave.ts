import { frameBudget } from "./lake/budget";
import { dissolve } from "./lake/dissolve";
import { surfaces } from "./lake/surfaces";
import {
  Group,
  Mesh,
  PerspectiveCamera,
  Points,
  Scene,
  Vector2,
  WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import { bindCharts } from "./lake/charts";
import { aboard } from "./lake/aboard";
import { compose, flightPath, glide, mix } from "./lake/flight";
import { skyState } from "./lake/world";
import { sky } from "./lake/sky";
import { crescent } from "./lake/moon";
import { ridges } from "./lake/ridges";
import { promontory, village } from "./lake/landscape";
import { lightPoints, studio } from "./lake/models";
import { boat } from "./lake/vessel";
import { valley } from "./lake/valley";
import { optics } from "./lake/optics";
import { water } from "./lake/water";

import { beacon, crossing, observatory } from "./lake/shore";
import { forecast } from "./lake/weather";
import { cruise, type Frame, type Weather } from "./lake/itinerary";

// Split terrain, boats and buildings at natural boundaries. A task boundary
// gives input, layout and the page's first paint a chance to run during setup.
function yieldTask() {
  return new Promise<void>((resolve) => setTimeout(resolve, 0));
}

export async function createWeave(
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
  const textures = surfaces();
  const state = skyState(textures);
  const film = software ? undefined : optics(state, camera.near, camera.far);
  const budget = frameBudget();
  let reflectedAt = -1;
  const current = { ...initial };
  const voyage = cruise(initial.pier);
  let pose = compose(initial, canvas.clientWidth || 1, canvas.clientHeight || 1, 0);
  const cut = dissolve(renderer);
  let mounted = false,
    seatMix = 0,
    departingSeat = false;
  let flight: ReturnType<typeof beginFlight> | undefined;
  function beginFlight() {
    const path = flightPath(
      current,
      pose,
      route,
      Number(document.timeline.currentTime ?? performance.now()),
      flight ? flight.speed(flight.t) : velocity,
    );
    return { ...path, t: 0 };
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
  await yieldTask();
  const { lamps, sizes, peaks } = await ridges(scene, state, software, yieldTask);
  const surface = water(state, mirror.texture, software);
  scene.add(surface);
  // Start the atmospheric shaders while the CPU builds the shore. The
  // final warmup awaits these same programs along with the later meshes.
  renderer.setRenderTarget(film?.exposure ?? null);
  renderer.compile(scene, camera);
  renderer.setRenderTarget(null);
  await yieldTask();
  // Distant boats share the same lighter hull. The helm has its own
  // rigging, but sails on exactly the same transform when seen up close.
  const tender = boat(state, true);
  const skiff = new Group();
  const distant = tender.clone();
  skiff.add(distant);
  await yieldTask();
  const detailed = software ? undefined : boat(state, false);
  if (detailed) skiff.add(detailed);
  const fleet = [tender, tender.clone(), skiff, tender.clone(), tender.clone()];
  await yieldTask();
  scene.add(...fleet);
  textures.upload(renderer);
  await yieldTask();
  const west = promontory(state, -1, software),
    east = promontory(state, 1, software);
  await yieldTask();
  const houses = village(state, software);
  const clouds = valley(state, software);
  scene.add(clouds);
  await yieldTask();
  textures.upload(renderer);
  await yieldTask();
  const cabin = studio(state, software);
  await yieldTask();
  const towns = lightPoints(lamps, sizes, state),
    bridge = crossing(state);
  await yieldTask();
  const tower = beacon(state),
    dome = observatory(state);
  scene.add(towns, houses, west, east, cabin, tower.base, dome.base, bridge.base);

  await yieldTask();
  const releaseCharts = bindCharts(cabin, state, software);
  await yieldTask();
  let turned = false,
    cabinWalk = 0,
    passenger = false;
  const seat = aboard(scene, state, skiff, bridge.train, tower.base, cabin);
  const target = new Vector2(),
    pan = new Vector2(),
    drag = new Vector2();
  const wind = state.wind.value;
  const theme = () => Number(document.documentElement.dataset.theme === "light");
  let day: number = theme(),
    open = false,
    width = 0,
    height = 0,
    aspect = 1;
  let velocity = 0,
    explore = 0,
    exploreSpeed = 0,
    zoom = 0,
    zoomTarget = 0,
    zoomSpeed = 0,
    passing = 0,
    frame = 0,
    running = false,
    previous = 0;
  let wake = 0,
    lastWake = -3;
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
      Math.sqrt((software ? (open ? 174000 : 118000) : 2100000) / (width * height)),
    );
    const w = Math.round(width * ratio),
      h = Math.round(height * ratio);
    if (w !== canvas.width || h !== canvas.height) renderer.setSize(w, h, false);
    film?.resize(w, h);
    const scale = software ? 0.25 : 0.38;
    mirror.setSize(Math.max(2, Math.round(w * scale)), Math.max(2, Math.round(h * scale)));
    state.pixel.value = Math.max(0.74, Math.min(h / 790, 1.85));
    reflectedAt = -1;
    if (!running && canvas.classList.contains("ready")) paint();
  }

  function paint() {
    if (!width || !height || context.isContextLost()) return;
    // A second render pass is needed only for the deliberate change of seat.
    // A normal page change never renders (or cuts to) a vehicle interior.
    const alpha = glide(seatMix, 0.4);
    const both = alpha > 0.002 && alpha < 0.998;
    const scale = budget.scale(state.backdrop.value > 0.9, both);
    const h = film?.setScale(scale) ?? canvas.height;
    state.pixel.value = Math.max(software ? 0.74 : 0.5, Math.min(h / 790, 1.85));
    motes.geometry.setDrawRange(0, software ? 3200 : Math.round(17200 * scale));
    if (alpha > 0.002) draw(current, 1, 1, step, both ? cut.buffer(canvas.width, canvas.height) : null);
    if (alpha < 0.998) draw(current, explore, open ? zoom : 0, both ? 0 : step, null);
    if (both) cut.overlay(alpha);
  }

  function draw(
    current: Frame,
    focus: number,
    approach: number,
    step: number,
    output: WebGLRenderTarget | null,
  ) {
    const t = state.clock.value;
    const compact = width <= 760 || (width < 1000 && aspect < 1);
    const { pier, drift, lift, opening, span } = current;
    const front = opening * (1 - focus);
    const mast = compact ? 0.5 : Math.min(0.753, 0.5 + 445 / width);
    pose = flight
      ? flight.frame(compose(flight.to, width, height, focus), flight.t)
      : compose(current, width, height, focus);
    // Dolly to the subject in world units. Weights go to zero between piers,
    // so an interrupted flight cannot swing the camera through a building.
    const stop = Math.round(pier);
    const moored = 1 - glide(Math.abs(stop - pier) / 0.39);
    const riding = Number(approach === 1);
    const close = riding || glide((approach * moored) / 0.58);
    const bearing = Math.max(-1, Math.min(1, pan.x + 0.5 * wind.x));
    const inspection = close * (1 - riding) * focus;
    const pitch = pan.y + 0.55 * wind.y;
    const bay = Math.max(0, 1 - Math.abs(pier));
    const room = Math.max(0, 1 - Math.abs(pier - 1));
    const rail = Math.max(0, 1 - Math.abs(pier + 1));
    const far = Math.max(0, Math.abs(pier) - 1);
    let horizon =
      mix(pose.horizon, 0.516 + 0.006 * room + 0.007 * far, close) +
      0.011 * Math.sin(t * 0.18) * (1 - front) +
      wind.y * 0.022 +
      pan.y * 0.082;

    // Each pier has a fixed address in the same panorama. The low camera
    // follows the coastline. The far range moves much more slowly than the
    // quay, with a small pullback between destinations.
    const stride = aspect * 31 + 6;
    const offset = pier * stride;
    const sail = drift * (1 - focus);
    // Elliptical routes have continuous velocity at the turns. Use the
    // tangent for heading, so bows and wakes never travel sideways.
    for (let i = 0; i < fleet.length; i++) {
      const hull = fleet[i];
      const port = i - 2;
      const primary = port === 0;
      const phase = t * (primary ? 0.104 : 0.081 + i * 0.006) - 0.88 + port * 2.03;
      const a = aspect * (primary ? 4.32 : 4.86);
      const b = primary ? 1.75 : 1.34;
      const direction = Math.atan2(b * Math.sin(phase), a * Math.cos(phase));
      const rocking = t + port * 1.73;
      hull.position.set(
        port * stride + a * Math.sin(phase),
        0.039 * Math.sin(rocking * 1.31),
        (primary ? -19 : -12.76) + b * Math.cos(phase),
      );
      hull.rotation.set(
        0.046 * Math.sin(0.89 * rocking),
        primary && riding && stop === 0
          ? Math.PI / 2 - (compact ? 0.078 : 0.22) - (compact ? 0.08 : 0.18) * bearing
          : direction + (primary ? inspection * bearing * 1.74 : 0),
        0.036 * Math.cos(rocking * 1.32),
      );
      hull.scale.setScalar(primary ? mix(compact ? 0.56 : 1.03, 1.03, riding * bay) : compact ? 0.31 : 0.54);
      hull.visible = primary || (!riding && Math.abs(port - pier) < 0.85);
    }
    if (detailed) {
      detailed.visible = stop === 0 && close > 0.35;
      distant.visible = !detailed.visible;
    }
    const nearest = fleet[stop + 2] ?? skiff;
    state.skiff.value.copy(nearest.position);
    state.heading.value.set(Math.cos(nearest.rotation.y), -Math.sin(nearest.rotation.y));
    const near =
      (-skiff.position.z - (compact ? 3.77 : 3.42)) * bay +
      (compact ? 10.4 : 6.8) * room +
      (compact ? 16.6 : 18.65) * rail +
      (compact ? 10.2 : 7.7) * far;
    let z = mix(pose.dolly, near, close) + 0.16 * Math.sin(t * 0.23) - passing * 5.4;
    const worldX =
      offset + (Math.sin(sail * 4.3) * 1.58 + 0.71 * Math.sin(t * 0.132) * (1 - 0.8 * front)) * aspect;
    const viewX = pose.view;
    const skiffX = skiff.position.x;
    const berth = offset + viewX;
    const nearX = mix(berth, skiffX - (compact ? 0 : 0.27), bay);
    let x =
      mix(worldX + viewX + 0.1 * Math.sin(t * 0.26), nearX, close) +
      (wind.x * 0.64 + pan.x * 4.2) * Math.min(aspect, 1.8) * (1 - 0.65 * close);
    const scale = mix(1, span, front * (1 - current.home) * (1 - close));
    const subjectY =
      (compact ? 0.8 : 1.28) * bay +
      (compact ? 1.1 : 2.38) * room +
      (compact ? 1.5 : 3.07) * rail +
      (compact ? 2.98 : 4.21) * far;
    let eye = mix(
      1.65 * scale -
        0.68 * focus +
        0.55 * lift * (1 - focus) +
        0.023 * Math.sin(0.91 * t) +
        wind.y * 0.135 +
        pose.elevation,
      subjectY + 0.08 * wind.y,
      close,
    );

    const bankScale = Math.min(1, aspect * 0.61);
    west.position.set(-aspect * 6.85, 0, -11.6);
    east.position.set(aspect * 6.43, 0, -10.8);
    west.scale.setScalar(bankScale * 0.91);
    east.scale.setScalar(bankScale);
    cabin.position.set(stride + ((compact ? 0.63 : mast + 0.028) - 0.5) * aspect * 18, 0, -18);
    cabin.rotation.y = -0.47 * (1 - room * riding);
    cabin.scale.setScalar(mix(Math.min(1.15, aspect * 0.74), 1.15, room * riding));
    bridge.base.position.set(-stride, 0, -23);
    tower.base.position.set(-2 * stride, 0, -23);
    dome.base.position.set(2 * stride, 0, -23);
    bridge.base.scale.setScalar(mix(Math.min(1.12, aspect * 0.637), 1.12, riding * rail));
    tower.base.scale.setScalar(Math.min(1, aspect * 1.68));
    dome.base.scale.setScalar(Math.min(1, aspect * 1.81));
    state.aboard.value.set(riding, bay);
    const train = Number(stop === -1 && riding);
    // The driver sees the running line. Do not superimpose the panorama's
    // static headlands and deck across the moving tunnel entrance.
    bridge.structure.visible = !train;
    bridge.base.rotation.y = mix(-0.17 + inspection * (0.37 * bearing - 0.19), Math.PI / 2, train);
    bridge.train.position.x = mix(
      mix(12.1 * Math.sin(t * 0.126) + 4.7, 1.06 + 0.8 * Math.sin(0.19 * t), inspection),
      -1.6,
      train,
    );
    const keeper = stop === -2 ? riding : 0;
    const climb = stop === 2 ? riding : 0;
    tower.beam.rotation.y = keeper > 0.57 ? 1.56 + 0.53 * bearing : 0.41 * t;
    state.page.value = mix(state.page.value, Number(turned), running ? 1 - Math.exp(-step * 4.3) : 1);
    bridge.saloon.visible = rail > 0.6 && close > 0.32;
    cabinWalk = mix(cabinWalk, Number(passenger), running ? 1 - Math.exp(-step * 2.1) : 1);
    const rig = seat(stop, riding, bearing, pitch, step, glide(cabinWalk, 0.21), aspect, close > 0.35);
    if (rig) {
      x = rig.seat.x;
      eye = rig.seat.y;
      z = -rig.seat.z;
      horizon = rig.horizon;
    }
    camera.setViewOffset(width, height, 0, (0.5 - horizon) * height, width, height);
    camera.position.set(x, eye, -z);
    state.focusPlane.value.set(rig?.range ?? 23 - 4.3 * bay - 5 * room - z, close * (1 - 0.81 * riding));
    reflected.projectionMatrix.copy(camera.projectionMatrix);
    reflected.position.copy(camera.position);
    reflected.position.y = -eye;
    const yaw = rig?.yaw ?? 0;
    state.bearing.value.set(yaw, keeper);
    const skyX =
      mix(offset * 0.81, x - (climb * 116 + bay * 68 - keeper * 28 + train * 18), riding) -
      yaw * (118 - 63 * climb);
    // The cab faces along the railway. Keep the foothills and village
    // behind the second cutting, clear of the track through both portals.
    peaks.position.set(skyX, 0, -68 * train - 11 * keeper);
    peaks.scale.set(1 + 0.36 * train, 1 + 0.35 * train, 1);
    towns.position.z = houses.position.z = -68 * train;
    towns.position.x = offset * 0.81 - 42 * yaw;
    houses.position.x = towns.position.x;
    clouds.position.x = offset * 0.74 - 51 * yaw;
    const depth = 82 + climb * 72;
    const reach = depth - z;
    // The moon is a distant landmark, never an expanding transition mask.
    const mx =
      mix(
        offset + viewX + (mix(pose.x, compact ? 0.24 : 0.23, close) - 0.5) * aspect * reach,
        x + (compact ? 0.19 : 0.257) * aspect * reach,
        riding,
      ) -
      yaw * reach * 0.38;
    moon.position.set(
      mx,
      eye + (horizon - mix(pose.y, mix(0.26, 0.146, riding), close)) * reach + 0.37 * Math.sin(0.39 * t),
      -depth,
    );
    moon.scale.setScalar(mix(pose.radius, mix(compact ? 0.063 : 0.106, 0.068, riding), close) * reach);
    moon.rotation.set(
      Math.atan((moon.position.y - eye) / reach) + 0.066 * Math.sin(t * 0.32) + wind.y * 0.173,
      Math.atan((x - moon.position.x) / reach) + 0.097 * Math.cos(t * 0.27) + wind.x * 0.29 + pan.x * 0.41,
      0.036 * Math.sin(t * 0.37) - 0.07 * wind.x - 0.32 * sail + 0.12 * pier,
    );
    state.course.value = pier + sail * 0.86;
    state.lake.value.set(aspect, 1 - horizon);
    state.sun.value.set(
      0.5 + (moon.position.x - x) / (reach * aspect),
      1 - horizon + (moon.position.y - eye) / reach,
      moon.scale.x / reach,
    );
    dome.rings.rotation.y = t * 0.135;
    dome.rings.rotation.z = 0.16 * Math.sin(t * 0.25);
    const drops = climate(weather, pier, current.sky, step, passing);
    if (t >= nextSound || !running) {
      const air = state.air.value;
      mixAudio(air.y, air.z, pier, air.w);
      nextSound = t + 0.12;
    }
    // The surface only reads texels above the reflected waterline.
    // Ripples, wakes, weather and hulls still animate on every main frame.
    // Refresh the reflected image in lockstep while the viewpoint moves.
    const moving =
      flight ||
      !running ||
      riding ||
      output ||
      seatMix > 0 ||
      passing > 0.02 ||
      Math.abs(exploreSpeed) > 0.04 ||
      Math.abs(zoomSpeed) > 0.02 ||
      pan.distanceToSquared(drag) > 0.0001 ||
      Math.abs(speeds.opening) > 0.08;
    if (moving || t - reflectedAt >= 0.03) {
      reflectedAt = t;
      const falling = drops.visible;
      drops.visible = false;
      surface.visible = false;
      const size = state.pixel.value;
      state.pixel.value *= mirror.height / canvas.height;
      const start = Math.max(0, Math.floor(state.lake.value.y * mirror.height) - 2);
      mirror.scissor.set(0, start, mirror.width, mirror.height - start);
      mirror.scissorTest = true;
      renderer.setRenderTarget(mirror);
      renderer.render(scene, reflected);
      state.pixel.value = size;
      surface.visible = true;
      drops.visible = falling;
    }
    renderer.setRenderTarget(film?.exposure ?? output);
    renderer.render(scene, camera);
    film?.develop(renderer, output);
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
    const rate = 4.9,
      falloff = Math.exp(-rate * dt);
    for (const key of frameKeys) {
      const gap = subject[key] - route[key];
      const step = (speeds[key] + rate * gap) * dt;
      subject[key] = route[key] + (gap + step) * falloff;
      speeds[key] = (speeds[key] - rate * step) * falloff;
    }
  }

  function moveCamera(now: number, dt: number) {
    if (departingSeat) {
      if (seatMix > 0) return;
      departingSeat = false;
      if (Math.abs(current.pier - route.pier) > 0.01) flight = beginFlight();
    }
    if (flight) {
      // A scroll changes the landing point, never the current pose directly.
      // Keep the spring velocities when regular scrolling takes over.
      followScroll(flight.to, route.pier, dt);
      const t = flight.progress(now);
      flight.t = t;
      const pan = flight.pan(t);
      for (const key of frameKeys) current[key] = mix(flight.from[key], flight.to[key], pan);
      current.pier = flight.coast(t);
      if (t === 1) {
        flight = undefined;
        canvas.dispatchEvent(new Event("moored"));
      }
      return;
    }
    const targetPier = open && touring ? voyage.course(browsing ? 0 : dt, open) : route.pier;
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
    const foreground =
      !open && !document.body.hasAttribute("data-departing") && document.body.dataset.landing !== "";
    const quiet = foreground ? Math.min(1, (1 - route.opening) * 1.65) : 0;
    state.backdrop.value = mix(state.backdrop.value, quiet, 1 - Math.exp(-dt * 5.8));
    state.clock.value += dt;
    textures.update(dt);
    wind.lerp(target, ease);
    pan.lerp(drag, ease);
    step = dt;
    const rate = 3.35,
      falloff = Math.exp(-rate * dt);
    const distance = zoom - zoomTarget;
    const zoomStep = (zoomSpeed + rate * distance) * dt;
    zoom = zoomTarget + (distance + zoomStep) * falloff;
    zoomSpeed = (zoomSpeed - rate * zoomStep) * falloff;
    const ready = mounted && !flight && !departingSeat && Math.abs(current.pier - route.pier) < 0.01;
    seatMix = Math.max(0, Math.min(1, seatMix + ((ready ? 1 : -1) * dt) / 0.96));
    moveCamera(now, dt);
    const gap = explore - Number(open);
    const push = (exploreSpeed + rate * gap) * dt;
    explore = Number(open) + (gap + push) * falloff;
    exploreSpeed = (exploreSpeed - rate * push) * falloff;
    state.dawn.value += (day - state.dawn.value) * (1 - Math.exp(-dt * 2.9));
    paint();
    textures.upload(renderer);
    if (software) pending = context.fenceSync(context.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!canvas.classList.contains("ready")) canvas.classList.add("ready");
    if (!software) budget.sample(ms);
    frame = requestAnimationFrame(render);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  function land() {
    if (!flight && !departingSeat) return;
    departingSeat = false;
    flight = undefined;
    passing = 0;
    Object.assign(current, route);
  }
  return {
    fly() {
      if (!running) return 0;
      if (open && seatMix > 0) {
        departingSeat = true;
        return 0;
      }
      flight = beginFlight();
      velocity = 0;
      for (const key of frameKeys) speeds[key] = 0;
      return flight.duration;
    },
    async warmup() {
      // Compile only the programs we use. On hardware the world is always
      // drawn into a linear target and only the lens writes to the canvas.
      renderer.setRenderTarget(film?.exposure ?? null);
      const ready = renderer.compileAsync(scene, camera);
      renderer.setRenderTarget(null);
      const overlay = cut.warmup();
      await Promise.all([ready, overlay, film?.warmup(renderer)]);
      renderer.setRenderTarget(null);
    },
    run(active: boolean) {
      if (running === active) return;
      running = active;
      previous = 0;
      budget.reset();
      reflectedAt = -1;
      if (active) frame = requestAnimationFrame(render);
      else {
        cancelAnimationFrame(frame);
        releaseFrame();
        if (flight || departingSeat || seatMix !== Number(mounted)) {
          seatMix = Number(mounted);
          land();
          if (!document.hidden && !context.isContextLost()) paint();
        }
      }
    },
    immerse(value: boolean) {
      // Do not snap to the nearest pier when opening the viewer mid-flight.
      // On exit finish the live dissolve before steering back to the page.
      mounted = false;
      departingSeat = running && (seatMix > 0 || !value);
      zoomTarget = 0;
      if (!running) {
        land();
        seatMix = cabinWalk = 0;
        zoom = zoomTarget;
        zoomSpeed = 0;
      }
      open = value;
      passenger = false;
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
    visit(pier: number, automatic = false, reset = true) {
      route = { ...route, pier };
      if (reset) {
        zoomTarget = 0;
        mounted = false;
        if (!running) seatMix = cabinWalk = 0;
        passenger = false;
      }
      if (!running) {
        zoom = zoomTarget;
        zoomSpeed = 0;
      }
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
    get passenger() {
      return passenger;
    },
    walk() {
      passenger = !passenger;
      if (!running) paint();
    },
    turnPage() {
      turned = !turned;
      if (!running) paint();
    },
    get aboard() {
      return mounted;
    },
    board() {
      if (!open) return;
      mounted = !mounted;
      passenger = false;
      if (mounted && !flight && !departingSeat && Math.abs(current.pier - route.pier) > 0.01) {
        flight = beginFlight();
        velocity = 0;
      }
      if (!running) {
        seatMix = Number(mounted);
        paint();
      }
    },
    zoom(delta: number) {
      if (!open || mounted) return;
      zoomTarget = Math.min(0.58, Math.max(0, zoomTarget + delta));
      if (!running) {
        zoom = zoomTarget;
        zoomSpeed = 0;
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
      // The live canvas fills the viewport in both the page and the viewer.
      // Reuse the observed CSS size, avoiding a layout flush on pointermove.
      if (!width || !height) return;
      const u = e.clientX / width,
        v = 1 - e.clientY / height;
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
      state.needles.value.dispose();
      releaseCharts();
      cut.dispose();
      textures.dispose();
      film?.dispose();
      mirror.dispose();
      renderer.dispose();
    },
  };
}
