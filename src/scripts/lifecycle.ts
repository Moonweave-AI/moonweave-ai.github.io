// Read the current slide and its elapsed time before aborting page effects.
import "./locale-position";

// Give the browser a paint opportunity before a cold graphics driver is
// initialized. Keep the same gate for the lake and the particle sculpture.
let firstPaint: Promise<void> | undefined;
export function afterFirstPaint() {
  return (firstPaint ??= new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  }));
}

// Astro evaluates a module once, including modules first reached on a later
// navigation. Mount immediately and once for every subsequent body swap.
let lifetime = new AbortController();
export let previousURL = document.referrer;
document.addEventListener("astro:before-swap", (event) => {
  previousURL = event.from.href;
  lifetime.abort();
  lifetime = new AbortController();
});

// The same document can receive an extra swap notification or load a second
// hashed copy of a script after a preview rebuild. Scope ownership to the
// actual body, shared across module instances, rather than the current URL.
const owners = Symbol.for("moonweave.page");
export function onPage(name: string, mount: (signal: AbortSignal) => void) {
  const start = () => {
    const body = document.body as HTMLElement & { [owners]?: Set<string> };
    const mounted = (body[owners] ??= new Set<string>());
    if (mounted.has(name)) return;
    mounted.add(name);
    mount(lifetime.signal);
  };
  start();
  document.addEventListener("astro:after-swap", start);
}
