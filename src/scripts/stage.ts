const voyage = document.querySelector<HTMLElement>("[data-voyage]")!;
const stage = voyage.querySelector<HTMLElement>("[data-stage]")!;
const canvas = voyage.querySelector<HTMLCanvasElement>("[data-sky]")!;
const motion = stage.querySelector<HTMLButtonElement>("[data-motion]")!;
const reduced = matchMedia("(prefers-reduced-motion:reduce)");
let sky: ReturnType<typeof import("./weave").createWeave> | undefined;
let visible = false,
  paused = reduced.matches;
const scenery = voyage.querySelector<HTMLElement>(".scenery")!;
let previous = -1;
let stageHeight = 0;
function travel() {
  const progress = paused || !stageHeight ? 0 : Math.max(0, Math.min(1, scrollY / stageHeight));
  if (progress === previous) return;
  previous = progress;
  scenery.style.setProperty("--travel", String(progress));
  sky?.travel(progress);
}
stage.addEventListener("pointermove", (e) => sky?.pointer(e, false));
stage.addEventListener("pointerdown", (e) => {
  if (!(e.target as Element).closest("a,button")) sky?.pointer(e, true);
});
stage.addEventListener("pointerleave", () => sky?.reset());
window.addEventListener(
  "scroll",
  () => {
    if (visible) travel();
  },
  { passive: true }
);
// Measure the padded stage after layout, not during startup or each scroll event.
new ResizeObserver(([entry]) => {
  stageHeight = entry.borderBoxSize?.[0]?.blockSize ?? stage.offsetHeight;
  travel();
}).observe(stage, { box: "border-box" });
function sync() {
  motion.classList.toggle("paused", paused);
  motion.title = (paused ? motion.dataset.play : motion.dataset.pause)!;
  motion.setAttribute("aria-label", motion.title);
  voyage.classList.toggle("still", paused || !visible || document.hidden);
  travel();
  sky?.run(visible && !paused && !document.hidden);
}
let loading = false;
async function start() {
  if (sky || loading || paused || !visible || document.hidden) return;
  loading = true;
  try {
    const { createWeave } = await import("./weave");
    if (paused || !visible || document.hidden) return;
    const context = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      powerPreference: "low-power"
    });
    if (!context) {
      voyage.classList.add("still");
      return;
    }
    sky = createWeave(canvas, context);
    previous = -1;
    motion.hidden = reduced.matches;
    sync();
  } catch {
    // The HTML artwork and navigation remain usable when WebGL is unavailable.
    canvas.classList.remove("ready");
  } finally {
    loading = false;
  }
}
motion.addEventListener("click", () => {
  paused = !paused;
  sync();
});
reduced.addEventListener("change", () => {
  paused = reduced.matches;
  motion.hidden = paused || !sky;
  if (paused) canvas.classList.remove("ready");
  sync();
  start();
});
document.addEventListener("visibilitychange", () => {
  sync();
  start();
});
window.addEventListener("pagehide", (event) => {
  if (event.persisted) sky?.run(false);
  else sky?.destroy();
});
window.addEventListener("pageshow", sync);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  sync();
  if (visible) start();
}).observe(stage);
sync();

const showcase = document.querySelector<HTMLElement>("[data-showcase]")!;
const scenes = Array.from(showcase.querySelectorAll<HTMLElement>(".scene-text"));
const plates = showcase.querySelectorAll<HTMLElement>(".work-image");
const steps = showcase.querySelectorAll<HTMLButtonElement>("[data-index]");
const covers = showcase.querySelectorAll<HTMLElement>(".sleeve");
const rack = showcase.querySelector<HTMLElement>(".pictures")!;
let index = 0;
function select(next: number, keyboard = false) {
  showcase.dataset.travel = next < index ? "back" : "next";
  showcase.dataset.trigger = keyboard ? "keys" : "pointer";
  index = (next + scenes.length) % scenes.length;
  scenes.forEach((scene, i) => {
    const active = i === index;
    const distance = (i - index + scenes.length) % scenes.length;
    covers[i].dataset.offset = String(distance > scenes.length / 2 ? distance - scenes.length : distance);
    for (const el of [scene, plates[i]]) {
      el.classList.toggle("active", active);
      el.inert = !active;
      el.setAttribute("aria-hidden", String(!active));
    }
    steps[i].setAttribute("aria-pressed", String(active));
  });
  showcase.querySelector("[data-count]")!.textContent = String(index + 1).padStart(2, "0");
  const url = new URL(location.href);
  if (index) url.searchParams.set("work", steps[index].dataset.work!);
  else url.searchParams.delete("work");
  history.replaceState(history.state, "", url);
  window.dispatchEvent(new Event("selectionchangeurl"));
}
showcase.querySelectorAll<HTMLButtonElement>("[data-step]").forEach((button) =>
  button.addEventListener("click", (e) => {
    button.focus({ preventScroll: true });
    select(index + Number(button.dataset.step), !e.detail);
  })
);
steps.forEach((step, i) =>
  step.addEventListener("click", (e) => {
    step.focus({ preventScroll: true });
    select(i, !e.detail);
  })
);
showcase.addEventListener("keydown", (e) => {
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
  e.preventDefault();
  select(
    e.key === "Home" ? 0 : e.key === "End" ? steps.length - 1 : index + (e.key === "ArrowRight" ? 1 : -1),
    true
  );
  steps[index].focus({ preventScroll: true });
});
showcase.querySelectorAll<HTMLButtonElement>("[data-pick]").forEach((button) => {
  button.addEventListener("click", () => select(index + Number(button.parentElement!.dataset.offset)));
});
const initial = Array.from(steps).findIndex(
  (step) => step.dataset.work === new URL(location.href).searchParams.get("work")
);
if (initial > 0) select(initial, true);
let startPoint: PointerEvent | undefined,
  moved = false;
showcase.addEventListener("pointerdown", (e) => {
  moved = false;
  if (!e.isPrimary || e.button !== 0 || !(e.target instanceof Element) || !e.target.closest(".pictures"))
    return;
  startPoint = e;
});
showcase.addEventListener("dragstart", (e) => e.preventDefault());
function release() {
  rack.removeAttribute("data-dragging");
  rack.style.removeProperty("--pull");
  startPoint = undefined;
}
showcase.addEventListener("pointercancel", release);
showcase.addEventListener("lostpointercapture", (e) => {
  if (e.target === rack) release();
});
showcase.addEventListener("pointermove", (e) => {
  if (!startPoint || e.pointerId !== startPoint.pointerId) return;
  const x = e.clientX - startPoint.clientX;
  if (Math.abs(x) < 7 && !rack.hasAttribute("data-dragging")) return;
  if (!rack.hasAttribute("data-dragging")) {
    if (Math.abs(x) < Math.abs(e.clientY - startPoint.clientY)) return;
    rack.setPointerCapture(e.pointerId);
    rack.setAttribute("data-dragging", "");
  }
  if (!reduced.matches)
    rack.style.setProperty("--pull", Math.max(-0.32, Math.min(0.32, x / rack.clientWidth)).toString());
});
showcase.addEventListener("pointerup", (e) => {
  if (!startPoint || e.pointerId !== startPoint.pointerId) return;
  const dx = e.clientX - startPoint.clientX,
    dy = e.clientY - startPoint.clientY;
  const speed = Math.abs(dx) / Math.max(1, e.timeStamp - startPoint.timeStamp);
  release();
  if (Math.abs(dx) > Math.max(25, 1.35 * Math.abs(dy)) && (Math.abs(dx) > 62 || speed > 0.28)) {
    moved = true;
    select(index - Math.sign(dx));
  }
});
showcase.addEventListener(
  "click",
  (e) => {
    if (moved && e.detail) {
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    }
  },
  true
);
