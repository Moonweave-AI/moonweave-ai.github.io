import { rememberSound, soundEnabled, soundscape } from "./lake/sound";

import { readingDelay, readingLead } from "./lake/flight";
import { afterFirstPaint, onPage } from "./lifecycle";
import { translation } from "./locale-position";
import { itinerary, weather, type Weather } from "./lake/itinerary";

function attach(mount: HTMLElement) {
  if (mount.hasAttribute("data-attached")) return;
  mount.setAttribute("data-attached", "");
  const canvas = mount.querySelector<HTMLCanvasElement>("[data-sky]")!;
  let panel: HTMLDialogElement,
    controls: HTMLElement,
    light: HTMLInputElement,
    enter: HTMLButtonElement,
    motion: HTMLButtonElement,
    tour: HTMLButtonElement,
    board: HTMLButtonElement,
    carriage: HTMLButtonElement,
    guide: HTMLElement,
    audio: HTMLButtonElement,
    climate: HTMLSelectElement,
    destination: HTMLSelectElement;
  let path: ReturnType<typeof itinerary>;
  let toolbar: HTMLElement;
  let stage: HTMLElement | null;
  let weatherChoice: Weather = "auto";
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  let world: Awaited<ReturnType<typeof import("./weave").createWeave>> | undefined;
  let sound: ReturnType<typeof soundscape> | undefined;
  let loading = false,
    failed = false,
    disposed = false,
    paused = false,
    soundReady = false,
    hasAudio = typeof AudioContext === "function",
    audible = hasAudio && soundEnabled();
  let lastScroll = -1,
    lastOpening = -1,
    followRoute = true;
  let drag: { id: number; x: number; y: number } | undefined;
  const label = (button: HTMLButtonElement, value: string) => {
    button.title = value;
    button.setAttribute("aria-label", value);
  };
  function travel() {
    if (panel.open || translation) return;
    const y = scrollY;
    if (y === lastScroll) return;
    const refresh = lastScroll === -1;
    const reset = followRoute || (!refresh && Math.abs(y - lastScroll) > 1);
    followRoute = paused && reset;
    lastScroll = y;
    const frame = path.frame(y);
    if (refresh || lastOpening !== frame.opening) {
      lastOpening = frame.opening;
      const narrow = innerWidth <= 1060;
      mount.style.setProperty("--shade", String(Math.min(1, (1 - frame.opening) * 1.65)));
      if (frame.home) stage?.style.setProperty("--departure", String(1 - frame.opening));
      const wide = frame.opening > 0.7 && !!frame.home;
      controls.classList.toggle("wide", wide);
      if (narrow && !wide && !enter.hidden) {
        if (controls.parentElement !== toolbar) toolbar.prepend(controls);
      } else if (controls.parentElement !== document.body) panel.before(controls);
      const pier = String(Math.round(frame.pier));
      if (destination.value !== pier) destination.value = pier;
    }
    if (!reduced.matches && !failed && !paused) world?.travel(frame, reset);
  }
  function sync() {
    const usable = !!world && !failed && !reduced.matches && !disposed;
    const active = usable && !document.hidden;
    controls.hidden = !usable && !hasAudio;
    enter.hidden = motion.hidden = !usable;
    if (!usable) canvas.classList.remove("ready");
    document.documentElement.toggleAttribute("data-live", usable);
    const changed = document.documentElement.hasAttribute("data-frozen") !== paused;
    document.documentElement.toggleAttribute("data-frozen", paused);
    if (changed) document.dispatchEvent(new Event("motionchange"));
    tour.disabled = paused;
    document.documentElement.classList.toggle("lake-fallback", failed);
    document.querySelector("[data-voyage]")?.classList.toggle("still", !active || paused);
    motion.classList.toggle("paused", paused);
    label(motion, (paused ? motion.dataset.play : motion.dataset.pause)!);
    updateSoundButton();
    world?.run(active && !paused);
    if (!paused) lastScroll = -1;
    travel();
    syncSound();
  }
  function updateSoundButton() {
    audio.hidden = !hasAudio;
    audio.classList.toggle("audible", audible);
    label(audio, (audible ? audio.dataset.disable : audio.dataset.enable)!);
    if (audible && !sound?.running) audio.title = audio.dataset.waiting!;
  }
  function syncSound(gesture = false) {
    if (!soundReady && !gesture) return;
    const on = audible && !document.hidden && !disposed;
    try {
      if (on) sound ??= soundscape(updateSoundButton);
      const player = sound;
      player?.run(on, gesture).catch(() => {
        if (player === sound && !disposed) muteFailure();
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === "NotAllowedError") return;
      muteFailure();
    }
  }
  function muteFailure() {
    hasAudio = false;
    audible = false;
    sound?.destroy();
    sound = undefined;
    updateSoundButton();
    controls.hidden = enter.hidden;
  }
  // Listen once for the lifetime of the persistent player. Touch activates
  // on release, a mouse can activate on press. The mute button owns its
  // own gesture so a first tap on it never produces a burst of sound.
  function unlock(e: Event) {
    if (!e.isTrusted || !audible || sound?.running || !audio || e.composedPath().includes(audio)) return;
    if (e instanceof KeyboardEvent && (e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.key === "Escape"))
      return;
    if (e instanceof PointerEvent) {
      if (e.type === "click" && e.pointerType) return;
      if (e.type === "pointerdown" && e.pointerType !== "mouse") return;
      if (e.type === "pointerup" && e.pointerType === "mouse") return;
    }
    syncSound(true);
  }
  for (const event of ["pointerdown", "pointerup", "keydown", "click"])
    document.addEventListener(event, unlock, { capture: true, passive: true });
  void afterFirstPaint().then(() => {
    soundReady = true;
    if (audio && !disposed) syncSound();
  });
  let stations: string[][] = [];
  function station(aboard = world?.aboard) {
    const action = stations[Number(destination.value) + 2];
    if (!action) return;
    carriage.hidden = !aboard || destination.value !== "-1";
    carriage.textContent = world?.passenger ? carriage.dataset.driver! : carriage.dataset.aisle!;
    const label = aboard ? board.dataset.wide! : action[0];
    const hint = aboard ? guide.dataset.guide + " · " + action[1] : guide.dataset.distant!;
    if (guide.textContent !== hint) guide.textContent = hint;
    const caption = board.querySelector("span")!;
    if (caption.textContent !== label) caption.textContent = label;
    board.setAttribute("aria-pressed", String(!!aboard));
    panel.toggleAttribute("data-aboard-view", !!aboard);
  }
  function showPier(pier: number) {
    destination.value = String(pier);
    destination.dispatchEvent(new Event("picker-sync"));
    station();
  }
  function setTour(enabled: boolean, reset = true) {
    tour.setAttribute("aria-pressed", String(enabled));
    world?.visit(Number(destination.value), enabled, reset);
    station();
  }
  function zoom(delta: number) {
    if (!panel.open || !delta || !world) return;
    takeOver();
    world.zoom(delta);
    station();
  }
  function takeOver() {
    if (tour.getAttribute("aria-pressed") === "true") setTour(false, false);
  }
  canvas.addEventListener("landmark", (e) => showPier((e as CustomEvent<number>).detail));
  function changeView() {
    const open = panel.open;
    drag = undefined;
    if (open) {
      document.body.removeAttribute("data-landing");
      panel.prepend(mount, controls);
      showPier(world?.viewpoint ?? Number(destination.value));
      climate.dispatchEvent(new Event("picker-sync"));
      setTour(true);
    } else {
      panel.before(mount, controls);
      followRoute = true;
    }
    enter.classList.toggle("leaving", open);
    const text = (open ? enter.dataset.exit : enter.dataset.enter)!;
    label(enter, text);
    enter.querySelector("span")!.textContent = text;
    light.value = String(100 * (world?.immerse(open) ?? 0));
    panel.toggleAttribute("data-sunlit", light.valueAsNumber >= 62);
    lastScroll = -1;
    sync();
    if (!controls.hidden) enter.focus({ preventScroll: true });
  }
  onPage("lake-player", (signal) => {
    path = itinerary();
    followRoute = !translation;
    stage = document.querySelector("[data-stage]");
    toolbar = document.querySelector(".header-inner > .tools")!;
    panel = document.querySelector("[data-lake-view]")!;
    controls = document.querySelector("[data-tools]")!;
    light = panel.querySelector("[data-daylight]")!;
    climate = panel.querySelector("[data-weather]")!;
    destination = panel.querySelector("[data-destination]")!;
    enter = controls.querySelector("[data-immerse]")!;
    motion = controls.querySelector("[data-motion]")!;
    board = panel.querySelector("[data-aboard]")!;
    carriage = panel.querySelector("[data-carriage]")!;
    carriage.addEventListener("click", () => {
      takeOver();
      world?.walk();
      station();
    });
    guide = panel.querySelector("#lake-guide")!;
    stations = JSON.parse(board.dataset.stations!);
    board.addEventListener("click", () => {
      takeOver();
      world?.board();
      station();
    });
    tour = panel.querySelector("[data-tour]")!;
    audio = controls.querySelector("[data-audio]")!;
    climate.value = weatherChoice;
    climate.addEventListener("change", () => {
      weatherChoice = weather.find((value) => value === climate.value) ?? "auto";
      world?.weather(weatherChoice);
    });
    destination.addEventListener("change", () => {
      setTour(false);
      if (!paused) world?.fly();
    });
    tour.addEventListener("click", () => setTour(tour.getAttribute("aria-pressed") !== "true"));
    const picking = new MutationObserver(() => {
      world?.browsing(!!panel.querySelector('.picker[aria-expanded="true"]'));
    });
    picking.observe(panel, { subtree: true, attributeFilter: ["aria-expanded"] });
    const observer = new ResizeObserver(() => {
      path.measure();
      lastScroll = -1;
      travel();
    });
    observer.observe(document.body);
    window.addEventListener(
      "resize",
      () => {
        path.measure();
        lastScroll = -1;
        travel();
      },
      { signal },
    );
    const art = document.querySelector(".lake-graphics");
    if (art) observer.observe(art);
    signal.addEventListener("abort", () => {
      observer.disconnect();
      picking.disconnect();
      if (panel.open) {
        panel.close();
        panel.before(mount);
        world?.immerse(false);
        drag = undefined;
      }
    });
    lastScroll = -1;
    enter.addEventListener("click", () => {
      if (panel.open) panel.close();
      else {
        panel.showModal();
        changeView();
      }
    });
    panel.addEventListener("close", () => {
      if (!signal.aborted && !panel.open) changeView();
    });
    light.addEventListener("input", () => {
      panel.toggleAttribute("data-sunlit", light.valueAsNumber >= 62);
      world?.daylight(light.valueAsNumber / 100);
    });
    panel.addEventListener("keydown", (e) => {
      if (
        e.defaultPrevented ||
        (e.target instanceof Element && e.target.closest(".picker")) ||
        e.target === light ||
        e.target instanceof HTMLSelectElement
      )
        return;
      if ((e.key === "PageDown" || e.key === "PageUp") && destination.value === "1" && world?.aboard) {
        e.preventDefault();
        takeOver();
        world.turnPage();
        return;
      }
      if (!e.ctrlKey && !e.metaKey && ["+", "=", "-", "0"].includes(e.key)) {
        e.preventDefault();
        if (e.key === "0" && world?.aboard) {
          world.board();
          station();
        }
        zoom(e.key === "0" ? -1 : e.key === "-" ? -0.25 : 0.25);
        return;
      }
      const dx = Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft");
      const dy = Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp");
      if (dx || dy) {
        e.preventDefault();
        takeOver();
        world?.shift(dx * 0.12, dy * 0.12);
      }
    });
    motion.addEventListener("click", () => {
      paused = !paused;
      sync();
    });
    audio.addEventListener("click", () => {
      audible = !audible;
      rememberSound(audible);
      updateSoundButton();
      syncSound(true);
    });

    resume();
    if (!world || !document.documentElement.hasAttribute("data-crossing")) return;
    const duration = world.fly();
    if (!duration) return;
    const start = performance.now();
    const body = document.body;
    // Use actual camera arrival, including slow frames. The longer initial
    // delay is a fail-safe in case rendering stops (e.g. context loss).
    let land = readingDelay(duration) + 1600;
    body.style.setProperty("--lead", readingLead + "ms");
    body.style.setProperty("--land", land + "ms");
    canvas.addEventListener(
      "moored",
      () => {
        const elapsed = Math.round(performance.now() - start);
        if (elapsed >= land || body !== document.body) return;
        land = readingDelay(elapsed);
        body.style.setProperty("--land", land + "ms");
      },
      { once: true, signal },
    );
    // The scene moves in and out of a dialog. Only the first insertion
    // should animate the reading veil, even when the dialog closes early.
    body.dataset.landing = "";
    mount.addEventListener("animationstart", () => (body.dataset.landing = "settling"), {
      once: true,
      signal,
    });
    mount.addEventListener("animationend", () => delete body.dataset.landing, { once: true, signal });
    // Let a reader start immediately. Shorten the delay, leaving the actual
    // fade intact. Pointer motion alone never dismisses the crossing.
    const read = () => {
      const elapsed = Math.round(performance.now() - start);
      if (elapsed >= land) return;
      land = elapsed;
      body.style.setProperty("--land", elapsed + "ms");
    };
    for (const event of ["wheel", "touchmove", "keydown", "motionchange"])
      document.addEventListener(event, read, { signal, once: true, passive: true });
  });
  function fallback() {
    failed = true;
    if (panel.open) panel.close();
    sync();
  }
  async function start() {
    if (world || loading || failed || reduced.matches || disposed || document.hidden) return;
    loading = true;
    try {
      // Fetch the module while the browser paints the first page. Creating
      // a graphics context can synchronously wake a sleeping GPU.
      const [{ createWeave }] = await Promise.all([import("./weave"), afterFirstPaint()]);
      if (disposed || failed || reduced.matches || document.hidden) return;
      // The canvas only receives a full-screen composite. Sampling that
      // rectangle multiple times adds a resolve without smoothing any edges.
      const gl = canvas.getContext("webgl2", {
        alpha: false,
        antialias: false,
        powerPreference: "low-power",
      });
      if (!gl) {
        fallback();
        return;
      }
      const next = await createWeave(canvas, gl, path.frame(scrollY), (rain, snow, pier, air) =>
        sound?.mix(rain, snow, pier, air),
      );
      try {
        await next.warmup();
      } catch (error) {
        next.destroy();
        throw error;
      }
      if (disposed || failed) {
        next.destroy();
        return;
      }
      world = next;
      if (weatherChoice !== "auto") world.weather(weatherChoice);
      lastScroll = -1;
      sync();
    } catch (error) {
      console.warn("Lake view unavailable", error);
      fallback();
    } finally {
      loading = false;
    }
  }
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    fallback();
  });
  canvas.addEventListener("webglcontextrestored", () => {
    failed = false;
    paused = false;
    sync();
    void start();
  });
  function resume() {
    if (reduced.matches && panel.open) panel.close();
    if (reduced.matches) {
      paused = false;
    }
    sync();
    void start();
  }
  const inScene = (e: PointerEvent) =>
    !failed &&
    world &&
    e.isPrimary &&
    !paused &&
    !reduced.matches &&
    !(e.target as Element).closest(
      "a,button,summary,label,input,select,.picker-list,.orb,[data-search],.site-header",
    );
  // Only the unobstructed lake captures the wheel. Keep browser zoom and
  // scrolling in the menus intact. The canvas persists across Astro swaps.
  canvas.addEventListener(
    "wheel",
    (e) => {
      if (!panel.open || e.ctrlKey || e.metaKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      zoom(-e.deltaY * (e.deltaMode === 1 ? 0.04 : e.deltaMode === 2 ? 0.5 : 1 / 640));
    },
    { passive: false },
  );
  let pinch = 0;
  const separation = (touches: TouchList) =>
    Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
  canvas.addEventListener(
    "touchstart",
    (e) => {
      if (!panel.open || e.touches.length !== 2) return;
      drag = undefined;
      pinch = separation(e.touches);
    },
    { passive: true },
  );
  canvas.addEventListener(
    "touchmove",
    (e) => {
      if (!panel.open || e.touches.length !== 2 || !pinch) return;
      const distance = separation(e.touches);
      zoom(Math.log(Math.max(1, distance) / pinch));
      pinch = distance;
    },
    { passive: true },
  );
  document.addEventListener("pointerdown", (e) => {
    if (!inScene(e) || e.button !== 0) return;
    world!.pointer(e, true);
    if (panel.open && e.target === canvas) {
      if (
        destination.value === "1" &&
        world!.aboard &&
        e.clientY > innerHeight * 0.45 &&
        e.clientX > innerWidth * 0.18 &&
        e.clientX < innerWidth * 0.82
      ) {
        takeOver();
        world!.turnPage();
      }
      canvas.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    }
    if (audible) {
      const r = canvas.getBoundingClientRect();
      sound?.tap((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    }
  });
  document.addEventListener("pointermove", (e) => {
    if (!inScene(e)) return;
    if (drag && e.pointerId === drag.id) {
      if (Math.hypot(drag.x - e.clientX, drag.y - e.clientY) < 2) return;
      takeOver();
      world!.shift(
        ((drag.x - e.clientX) * 2.7) / window.innerWidth,
        ((drag.y - e.clientY) * 2.7) / window.innerHeight,
      );
      drag.x = e.clientX;
      drag.y = e.clientY;
    }
    world!.pointer(e, false);
  });
  canvas.addEventListener("lostpointercapture", () => {
    drag = undefined;
  });
  document.addEventListener("pointerleave", () => world?.reset());
  document.addEventListener("pointerup", (e) => {
    if (e.pointerType === "touch") world?.reset();
  });
  document.addEventListener("pointercancel", () => world?.reset());
  window.addEventListener("scroll", travel, { passive: true });
  reduced.addEventListener("change", resume);
  document.addEventListener("visibilitychange", resume);
  window.addEventListener("pagehide", (e) => {
    world?.run(false);
    if (!e.persisted) {
      disposed = true;
      world?.destroy();
      sound?.destroy();
    } else void sound?.run(false).catch(() => {});
  });
  window.addEventListener("pageshow", resume);
}
document.querySelectorAll<HTMLElement>("[data-world]").forEach(attach);
