import { soundscape } from "./lake/sound";

import { onPage } from "./lifecycle";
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
    audio: HTMLButtonElement,
    climate: HTMLSelectElement,
    destination: HTMLSelectElement;
  let path: ReturnType<typeof itinerary>;
  let toolbar: HTMLElement;
  let weatherChoice: Weather = "auto";
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  let world: ReturnType<typeof import("./weave").createWeave> | undefined;
  let sound: ReturnType<typeof soundscape> | undefined;
  let loading = false,
    failed = false,
    disposed = false,
    paused = false,
    audible = false;
  let lastScroll = -1,
    followRoute = true;
  let drag: { id: number; x: number; y: number } | undefined;
  const label = (button: HTMLButtonElement, value: string) => {
    button.title = value;
    button.setAttribute("aria-label", value);
  };
  function travel() {
    if (panel.open || translation || scrollY === lastScroll) return;
    const reset = followRoute || (lastScroll !== -1 && Math.abs(scrollY - lastScroll) > 1);
    followRoute = paused && reset;
    lastScroll = scrollY;
    const frame = path.frame(scrollY);
    mount.style.setProperty("--shade", String(1 - frame.opening));
    const wide = frame.opening > 0.7 && document.body.classList.contains("is-home");
    controls.classList.toggle("wide", wide);
    if (innerWidth <= 1060 && !wide && !enter.hidden) {
      if (controls.parentElement !== toolbar) toolbar.prepend(controls);
    } else if (controls.parentElement !== document.body) panel.before(controls);
    destination.value = String(Math.round(frame.pier));
    if (!reduced.matches && !failed && !paused) world?.travel(frame, reset);
  }
  function sync() {
    const usable = !!world && !failed && !reduced.matches && !disposed;
    const active = usable && !document.hidden;
    controls.hidden = !usable && !audible;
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
    audio.classList.toggle("audible", audible);
    label(audio, (audible ? audio.dataset.disable : audio.dataset.enable)!);
    world?.run(active && !paused);
    if (!paused) lastScroll = -1;
    travel();
    sound?.run(audible && !disposed).catch(muteFailure);
  }
  function muteFailure() {
    audible = false;
    sound?.destroy();
    sound = undefined;
    audio.hidden = true;
  }
  function showPier(pier: number) {
    destination.value = String(pier);
    destination.dispatchEvent(new Event("picker-sync"));
  }
  function setTour(enabled: boolean) {
    tour.setAttribute("aria-pressed", String(enabled));
    world?.visit(Number(destination.value), enabled);
  }
  function takeOver() {
    if (tour.getAttribute("aria-pressed") === "true") setTour(false);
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
    toolbar = document.querySelector(".header-inner > .tools")!;
    panel = document.querySelector("[data-lake-view]")!;
    controls = document.querySelector("[data-tools]")!;
    light = panel.querySelector("[data-daylight]")!;
    climate = panel.querySelector("[data-weather]")!;
    destination = panel.querySelector("[data-destination]")!;
    enter = controls.querySelector("[data-immerse]")!;
    motion = controls.querySelector("[data-motion]")!;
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
    audio.hidden = typeof AudioContext === "undefined";
    audio.addEventListener("click", () => {
      try {
        sound ??= soundscape();
        audible = !audible;
        sync();
      } catch {
        muteFailure();
      }
    });

    resume();
    if (!world || !document.documentElement.hasAttribute("data-crossing")) return;
    let land = Math.round(world.fly() * 0.84);
    if (!land) return;
    const start = performance.now();
    const body = document.body;
    body.style.setProperty("--land", land + "ms");
    // The scene moves in and out of a dialog. Only the first insertion
    // should animate the reading veil, even when the dialog closes early.
    body.dataset.landing = "";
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
      const settings: WebGLContextAttributes = { alpha: false, powerPreference: "low-power" };
      // Avoid paying for multisampling on a software rasterizer. This second
      // request only runs when the first one did not create a context.
      const gl =
        (devicePixelRatio < 1.3 && innerWidth > 760
          ? canvas.getContext("webgl2", { ...settings, antialias: true, failIfMajorPerformanceCaveat: true })
          : null) ?? canvas.getContext("webgl2", settings);
      if (!gl) {
        fallback();
        return;
      }
      const { createWeave } = await import("./weave");
      if (disposed || failed || reduced.matches || document.hidden) return;
      const next = createWeave(canvas, gl, path.frame(scrollY), (rain, snow, pier, air) =>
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
  document.addEventListener("pointerdown", (e) => {
    if (!inScene(e) || e.button !== 0) return;
    world!.pointer(e, true);
    if (panel.open && e.target === canvas) {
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
    } else void sound?.run(false);
  });
  window.addEventListener("pageshow", resume);
}
document.querySelectorAll<HTMLElement>("[data-world]").forEach(attach);
