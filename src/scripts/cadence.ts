import { translation } from "./locale-position";

// Short panels have a quick beat. Give the full architecture notes time
// for a second glance. One Latin word is roughly two CJK characters.
function duration(copy: HTMLElement) {
  const text = copy.textContent ?? "";
  const units =
    (text.match(/[\p{Script=Han}\p{Script=Katakana}\p{Script=Hiragana}]/gu)?.length ?? 0) +
    (text.match(/[a-z0-9]+/gi)?.length ?? 0) * 2;
  return Math.round(Math.max(6000, Math.min(12500, 3900 + units * 43)) / 250) * 250;
}

export function cadence(
  root: HTMLElement,
  signal: AbortSignal,
  current: () => HTMLElement | undefined,
  advance: () => void,
  watch = root,
) {
  const toggle = root.querySelector<HTMLButtonElement>("[data-playback]")!;
  const arc = toggle.querySelector("[data-elapsed]")!;
  const calm = matchMedia("(prefers-reduced-motion:reduce)");
  const saved = translation?.playback.find((state) => state.name === toggle.dataset.playback);
  let paused = saved?.paused ?? false;
  let visible = false,
    hovering = false,
    pressing = false;
  let intent: number | undefined;
  let item: HTMLElement | undefined;
  let clock: Animation | undefined;
  const frozen = () => document.documentElement.hasAttribute("data-frozen");

  function blocked() {
    const focus = document.activeElement;
    return (
      !visible ||
      paused ||
      frozen() ||
      calm.matches ||
      document.hidden ||
      pressing ||
      hovering ||
      !!document.querySelector("dialog[open], [data-menu][open]") ||
      (focus !== toggle && root.contains(focus) && focus?.matches(":focus-visible"))
    );
  }
  // The progress arc *is* the clock. Hover, focus, pausing and leaving the
  // viewport suspend that animation. Only a different item gets a new one.
  function sync() {
    if (signal.aborted) return;
    const copy = current();
    if (copy && copy !== item) {
      const progress = item ? 0 : (saved?.progress ?? 0);
      item = copy;
      clock?.cancel();
      const ms = duration(copy);
      clock = arc.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: ms, fill: "both" });
      clock.currentTime = progress * ms;
      clock.onfinish = sync;
    }
    if (!clock) return;
    if (!copy || blocked()) {
      if (clock.playState === "running") clock.pause();
    } else if (clock.playState === "finished") {
      if (intent === undefined) advance();
    } else if (clock.playState === "paused") clock.play();
  }
  function refresh() {
    const hold = paused || frozen();
    toggle.classList.toggle("paused", hold);
    toggle.toggleAttribute("data-hold", paused);
    toggle.disabled = frozen();
    toggle.title = (hold ? toggle.dataset.play : toggle.dataset.pause)!;
    toggle.setAttribute("aria-label", toggle.title);
    root.dispatchEvent(new Event("playbackchange"));
    sync();
  }
  toggle.addEventListener("click", () => {
    paused = !paused;
    refresh();
  });
  const observer = new IntersectionObserver(
    ([entry]) => {
      visible =
        entry.isIntersecting &&
        entry.intersectionRect.height >= Math.min(innerHeight, entry.boundingClientRect.height) * 0.45;
      sync();
    },
    { threshold: [0, 0.15, 0.25, 0.35, 0.45, 0.6, 0.8] },
  );
  observer.observe(watch);
  // Passes across a control don't interrupt playback. A deliberate dwell
  // holds the link still, including when a turn was about to occur.
  function leave() {
    if (!hovering && intent === undefined) return;
    clearTimeout(intent);
    intent = undefined;
    hovering = false;
    sync();
  }
  root.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    if (!(event.target as Element).closest("a, button:not([data-playback])")) return leave();
    if (hovering || intent !== undefined) return;
    intent = window.setTimeout(() => {
      intent = undefined;
      hovering = true;
      sync();
    }, 420);
  });
  root.addEventListener("pointerleave", leave);
  root.addEventListener("pointerdown", (e) => {
    if ((e.target as Element).closest("[data-playback]")) return;
    pressing = true;
    sync();
  });
  for (const name of ["pointerup", "pointercancel"])
    window.addEventListener(
      name,
      () => {
        if (pressing) {
          pressing = false;
          sync();
        }
      },
      { signal },
    );
  root.addEventListener("slidechange", sync);
  root.addEventListener("focusin", sync);
  root.addEventListener("focusout", () => queueMicrotask(sync));
  document.addEventListener("visibilitychange", sync, { signal });
  document.addEventListener("toggle", sync, { capture: true, signal });
  document.addEventListener("motionchange", refresh, { signal });
  calm.addEventListener("change", sync, { signal });
  signal.addEventListener("abort", () => {
    clearTimeout(intent);
    clock?.cancel();
    observer.disconnect();
  });
  refresh();
}
