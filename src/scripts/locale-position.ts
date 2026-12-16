// A fragment describes an explicit selection. It can be many screens away
// from what the reader is looking at when they change language.
const landmarks = [
  "[data-deck]",
  "[data-showcase]",
  "[data-constellation]",
  "[data-track-map]",
  ".article-prose > *",
  "[data-article]",
  ".repo-row",
  ".project-feature",
  ".directions > div",
  ".prologue",
  ".dispatches > section",
  ".study-part",
  ".article-front",
  ".article-related",
  ".case-story",
  ".section-head",
  ".page-head",
  "main section:not([data-idea])",
  "main > *",
  ".site-footer",
];

function bookmark() {
  const extent = () => Math.max(0, document.documentElement.scrollHeight - innerHeight);
  const y = scrollY;
  if (y < 2) return () => 0;
  if (extent() - y < 2) return extent;
  const line = innerHeight * 0.42;
  const ratio = y / Math.max(1, extent());
  let best = Infinity;
  let resolve = () => ratio * extent();
  for (const selector of landmarks) {
    const elements = document.querySelectorAll<HTMLElement>(selector);
    for (let index = 0; index < elements.length; index++) {
      const el = elements[index];
      const box = el.getBoundingClientRect();
      if (!box.height || box.bottom < 0 || box.top > innerHeight || el.closest("[inert],[hidden]")) continue;
      const distance = Math.max(0, box.top - line, line - box.bottom);
      if (distance >= best) continue;
      best = distance;
      const fraction = Math.max(0, Math.min(1, (line - box.top) / box.height));
      const offset = box.top + fraction * box.height;
      const key = el.dataset.article;
      resolve = () => {
        const candidates = document.querySelectorAll<HTMLElement>(selector);
        const peer = key
          ? Array.from(candidates).find((row) => row.dataset.article === key)
          : candidates[index];
        const rect = peer?.getBoundingClientRect();
        return rect?.height ? scrollY + rect.top + fraction * rect.height - offset : ratio * extent();
      };
      if (!best) return resolve;
    }
    // A small gutter between items belongs to the nearest item, not the
    // much taller section around the whole collection.
    if (best < 36) return resolve;
  }
  return resolve;
}

function selections() {
  const value = (selector: string) => document.querySelector<HTMLElement>(selector);
  return {
    playback: Array.from(document.querySelectorAll<HTMLElement>("[data-playback]"), (button) => ({
      name: button.dataset.playback,
      paused: button.hasAttribute("data-hold"),
      progress:
        button.querySelector("[data-elapsed]")?.getAnimations()[0]?.effect?.getComputedTiming().progress ?? 0,
    })),
    layer: value("[data-deck] [aria-selected=true]")?.getAttribute("aria-controls"),
    work: value("[data-work][aria-pressed=true]")?.dataset.work,
    idea: value("[data-example][aria-pressed=true]")?.dataset.example,
    note: value("[data-note]")?.dataset.note,
    filters: value("[data-article-filters]")?.hidden === false,
    plan: value(".full-plan")?.hasAttribute("open"),
    questions: value("[data-question][aria-expanded=true]")?.id,
    track: value("[data-cell][aria-pressed=true]")?.id,
  };
}

// These values live for one swap only. Following a link in a new tab still
// opens its deep link, and browser history owns back/forward restoration.
export let translation: ReturnType<typeof selections> | undefined;
export let restoringHistory = false;

document.addEventListener("astro:before-swap", (event) => {
  restoringHistory = event.navigationType === "traverse";
  const language = event.sourceElement?.closest("[data-language]:not([data-index-fallback])");
  translation = language ? selections() : undefined;
  const locate = language && bookmark();
  // Astro navigates to the fragment immediately after the swap. In WebKit
  // that scroll can land after our reading position has already been restored.
  // Keep the deep link in history, without asking the browser to scroll to it.
  if (language && event.to.hash) {
    const hash = event.to.hash;
    event.to.hash = "";
    document.addEventListener(
      "astro:after-swap",
      () => {
        event.to.hash = hash;
        history.replaceState(history.state, "", event.to.href);
      },
      { capture: true, once: true },
    );
  }
  document.addEventListener(
    "astro:after-swap",
    () => {
      translation = undefined;
      restoringHistory = false;
      if (!locate) return;
      // Run synchronously after the translated tabs, filters and panels mount,
      // before the transition takes its snapshot. Recheck late font metrics,
      // but never pull the reader back once they start interacting.
      const controller = new AbortController();
      const { signal } = controller;
      const finish = () => controller.abort();
      for (const name of ["wheel", "pointerdown", "touchstart", "keydown", "astro:before-preparation"])
        document.addEventListener(name, finish, { once: true, passive: true, signal });
      const align = () => {
        if (signal.aborted) return;
        const top = locate();
        if (Math.abs(scrollY - top) > 0.5) window.scrollTo({ top, behavior: "instant" });
      };
      align();
      requestAnimationFrame(() => {
        align();
        document.fonts.ready.then(() => {
          align();
          finish();
        });
      });
    },
    { once: true },
  );
});
