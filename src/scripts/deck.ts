import { daylightColors, formColors } from "@/lib/forms";
import { onPage } from "./lifecycle";
import { restoringHistory, translation } from "./locale-position";
import { cadence } from "./cadence";

onPage("deck", (signal) => {
  // Native anchors expose every panel without scripts. Enhanced tabs keep the
  // latest selection in the URL without making Back step through every click.
  document.querySelectorAll<HTMLElement>("[data-deck]").forEach((deck) => {
    const controls = deck.querySelector("[data-controls]")!;
    const tabs = Array.from(controls.querySelectorAll<HTMLAnchorElement>("[data-tab]"));
    const panels = Array.from(deck.querySelectorAll<HTMLElement>("[data-panel]"));
    const follow = document.querySelectorAll<HTMLAnchorElement>("[data-follow-layer]");
    let active = -1,
      angle = 0;
    controls.setAttribute("role", "tablist");
    function select(next: number, source: "pointer" | "keys" | "url" | "auto") {
      const index = (next + tabs.length) % tabs.length;
      if (active !== index) {
        let delta = index - (active < 0 ? 0 : active);
        if (Math.abs(delta) > tabs.length / 2) delta -= Math.sign(delta) * tabs.length;
        angle += delta * 60;
        deck.dataset.travel = delta < 0 ? "back" : "next";
        deck.dataset.trigger = translation ? "keys" : source;
        deck.style.setProperty("--bearing", angle + "deg");
        deck.style.setProperty("--selected", String(index));
        deck.style.setProperty("--glint", formColors[index]);
        deck.style.setProperty("--sun-ink", daylightColors[index]);
        tabs.forEach((tab, i) => {
          tab.tabIndex = i === index ? 0 : -1;
          tab.setAttribute("aria-selected", String(i === index));
          panels[i].hidden = i !== index;
        });
        active = index;
        const hash = source === "url" && !location.hash && !index ? "" : tabs[index].hash;
        follow.forEach((link) => link.setAttribute("href", link.pathname + hash));
        deck.dispatchEvent(new Event("slidechange"));
      }
      if (source === "pointer" || source === "keys") {
        history.replaceState(history.state, "", tabs[index].hash);
        window.dispatchEvent(new Event("selectionchangeurl"));
      }
    }
    tabs.forEach((tab, i) => {
      const panel = panels[i];
      tab.id = panel.id + "-tab";
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", panel.id);
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tab.id);
      if (!panel.querySelector("a,button")) panel.tabIndex = 0;
      tab.addEventListener("click", (e) => {
        if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
        e.preventDefault();
        select(i, e.detail ? "pointer" : "keys");
        tab.focus({ preventScroll: true });
      });
      tab.addEventListener("keydown", (e) => {
        const next = (
          {
            ArrowLeft: i - 1,
            ArrowUp: i - 1,
            ArrowRight: i + 1,
            ArrowDown: i + 1,
            Home: 0,
            End: tabs.length - 1,
            " ": i,
          } as Record<string, number>
        )[e.key];
        if (next === undefined) return;
        e.preventDefault();
        select(next, "keys");
        tabs[active].focus({ preventScroll: true });
      });
    });
    deck
      .querySelectorAll<HTMLButtonElement>("[data-turn]")
      .forEach((button) =>
        button.addEventListener("click", (e) =>
          select(active + Number(button.dataset.turn), e.detail ? "pointer" : "keys"),
        ),
      );
    function restore() {
      const id = translation?.layer ?? location.hash.slice(1);
      const index = panels.findIndex((panel) => panel.id === id);
      if (index >= 0 || active < 0) select(Math.max(0, index), "url");
      if (
        index >= 0 &&
        !translation &&
        !restoringHistory &&
        !performance
          .getEntriesByType("navigation")
          .some((e) => (e as PerformanceNavigationTiming).type === "back_forward")
      ) {
        const align = () =>
          deck.scrollIntoView({
            block: "start",
            behavior: "instant",
          });
        if (document.readyState === "complete") requestAnimationFrame(align);
        else window.addEventListener("load", () => requestAnimationFrame(align), { once: true, signal });
      }
    }
    restore();
    if (deck.matches(".explorer")) {
      cadence(
        deck,
        signal,
        () => panels[active],
        () => select(active + 1, "auto"),
      );
    }
    window.addEventListener("hashchange", restore, { signal });
  });
});
