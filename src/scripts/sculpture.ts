import { onPage } from "./lifecycle";

onPage("sculpture", (signal) => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  document.querySelectorAll<HTMLElement>(".orb").forEach((orb) => {
    const deck = orb.closest<HTMLElement>("[data-deck]");
    const canvas = orb.querySelector("canvas")!;
    const toggle = orb.parentElement!.querySelector<HTMLButtonElement>(".orb-play")!;
    let renderer: ReturnType<typeof import("./layer-forms").createForms> | undefined;
    let visible = false,
      pending = false,
      paused = false,
      failed = false,
      disposed = false;
    let drag: { x: number; time: number; id: number } | undefined;
    function selected() {
      return deck
        ? Math.max(
            0,
            Array.from(deck.querySelectorAll("[data-tab]")).findIndex(
              (tab) => tab.getAttribute("aria-selected") === "true",
            ),
          )
        : Number(orb.dataset.form);
    }
    async function update() {
      const index = selected();
      orb.dataset.form = String(index);
      orb
        .querySelectorAll<SVGGElement>("[data-shape]")
        .forEach((group) =>
          group.setAttribute("opacity", group.dataset.shape === orb.dataset.form ? "1" : "0"),
        );
      if (!deck) toggle.hidden = calm.matches || !renderer;
      const frozen = document.documentElement.hasAttribute("data-frozen");
      const stopped = frozen || (deck ? toggle.hasAttribute("data-hold") : paused);
      if (calm.matches) canvas.classList.remove("ready");
      if (disposed || calm.matches || !visible || document.hidden) {
        renderer?.stop();
        return;
      }
      if (failed || pending) return;
      if (!renderer) {
        pending = true;
        try {
          const gl = canvas.getContext("webgl2", { alpha: true, powerPreference: "low-power" });
          if (!gl) {
            failed = true;
            return;
          }
          const { createForms } = await import("./layer-forms");
          if (disposed) return;
          renderer = createForms(canvas, gl);
        } catch {
          failed = true;
          return;
        } finally {
          pending = false;
        }
        return update();
      }
      if (!deck) {
        toggle.disabled = frozen;
        toggle.classList.toggle("paused", stopped);
        toggle.title = (stopped ? toggle.dataset.play : toggle.dataset.pause)!;
        toggle.setAttribute("aria-label", toggle.title);
      }
      renderer.show(index, !stopped);
    }
    if (!deck)
      toggle.addEventListener("click", () => {
        paused = !paused;
        update();
      });
    deck?.addEventListener("slidechange", update, { signal });
    deck?.addEventListener("playbackchange", update, { signal });
    if (!deck) document.addEventListener("motionchange", update, { signal });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(orb);
    signal.addEventListener("abort", () => {
      disposed = true;
      observer.disconnect();
      renderer?.destroy();
    });
    document.addEventListener("visibilitychange", update, { signal });
    calm.addEventListener("change", update, { signal });
    window.addEventListener(
      "pagehide",
      (e) => {
        renderer?.stop();
        if (!e.persisted) {
          disposed = true;
          renderer?.destroy();
        }
      },
      { signal },
    );
    window.addEventListener("pageshow", update, { signal });
    orb.addEventListener("pointerdown", (e) => {
      if (!renderer || !e.isPrimary || e.button !== 0 || calm.matches) return;
      orb.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, time: e.timeStamp, id: e.pointerId };
      renderer.drag(0, 0);
    });
    orb.addEventListener("lostpointercapture", () => {
      drag = undefined;
      renderer?.release();
    });
    orb.addEventListener("pointermove", (e) => {
      if (!renderer || calm.matches || !visible || !e.isPrimary) return;
      const rect = orb.getBoundingClientRect();
      if (drag && drag.id === e.pointerId) {
        renderer.drag(((e.clientX - drag.x) * 4) / rect.width, (e.timeStamp - drag.time) / 1000);
        drag.x = e.clientX;
        drag.time = e.timeStamp;
      } else if (!toggle.classList.contains("paused"))
        renderer.aim((e.clientX - rect.left) / rect.width - 0.5, (e.clientY - rect.top) / rect.height - 0.5);
    });
    orb.addEventListener("pointerleave", () => renderer?.aim(0, 0));
  });
});
