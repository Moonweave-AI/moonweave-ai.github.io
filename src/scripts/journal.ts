import { onPage, previousURL } from "./lifecycle";
import { translation } from "./locale-position";
import { cadence } from "./cadence";

onPage("journal", (signal) => {
  const form = document.querySelector<HTMLFormElement>("[data-article-filters]")!;
  if (!form) return;
  const tools = document.querySelector<HTMLButtonElement>("[data-filter-toggle]");
  const reset = form.querySelector<HTMLButtonElement>('[type="reset"]')!;
  const count = document.querySelector<HTMLElement>("[data-result-count]");
  const status = document.querySelector<HTMLElement>("[data-list-status]")!;
  const empty = document.querySelector<HTMLElement>("[data-empty]")!;
  const list = document.querySelector<HTMLElement>("[data-article-list]")!;
  const research = list.classList.contains("research-shelf");
  const dispatch = list.querySelector<HTMLAnchorElement>("[data-dispatch]");
  const controls = list.querySelector<HTMLElement>(".folio-controls");
  const options = Array.from(form.querySelectorAll<HTMLButtonElement>("[data-view-option]"));
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const params = new URL(location.href).searchParams;
  const entries = Array.from(list.querySelectorAll<HTMLAnchorElement>("[data-article]"));
  const searchable = new Map(
    entries.map((entry) => [entry, [entry.textContent, entry.dataset.tags].join(" ").toLowerCase()]),
  );
  const fields = form.querySelectorAll<HTMLInputElement | HTMLSelectElement>("input,select");
  const keyOf = (field: string) => (field === "query" ? "q" : field);
  for (const field of fields) {
    const value = params.get(keyOf(field.name));
    if (
      value &&
      (field instanceof HTMLInputElement || Array.from(field.options).some((o) => o.value === value))
    ) {
      field.value = value;
      field.dispatchEvent(new Event("picker-sync"));
    }
  }

  let compact = research && params.get("view") === "list";
  let selected = translation?.note ?? params.get("note");
  let visible: HTMLAnchorElement[] = [];

  function showTools(open: boolean) {
    form.hidden = !open;
    tools?.setAttribute("aria-expanded", String(open));
    list.dispatchEvent(new Event("slidechange"));
  }
  tools?.addEventListener("click", () => showTools(form.hidden));
  form.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !event.isComposing) {
      showTools(false);
      tools?.focus();
    }
  });

  function syncURL() {
    const url = new URL(location.href);
    const set = (key: string, value?: string | null) => {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    };
    set("view", compact ? "list" : null);
    set("note", selected);
    for (const field of fields) {
      set(keyOf(field.name), field.name === "sort" && field.value === "latest" ? null : field.value);
    }
    if (url.href === location.href) return;
    history.replaceState(history.state, "", url);
    window.dispatchEvent(new Event("selectionchangeurl"));
  }

  // Move the selected link itself into the spread. The other links stay in
  // date order, with the same keyboard order as their visual positions.
  function arrange(direction = 0, auto = false) {
    const at = Math.max(
      0,
      visible.findIndex((entry) => entry.dataset.article === selected),
    );
    const lead = research && !compact ? visible[at] : undefined;
    selected = at > 0 && lead ? lead.dataset.article! : null;
    const previous = list.querySelector("[data-note]");
    const follow = !auto && direction && document.activeElement === previous;
    previous?.removeAttribute("data-note");
    if (lead) lead.dataset.note = lead.dataset.article;
    if (controls) {
      controls.hidden = !lead || visible.length < 2;
      controls.querySelector("[data-note-position]")!.textContent = String(at + 1);
      controls.querySelector("[data-note-total]")!.textContent = String(visible.length);
    }
    // Keep the control strip mounted so keyboard focus survives repeated turns.
    if (lead && list.firstElementChild !== lead) list.prepend(lead);
    let next: Element | null = null;
    for (let index = visible.length - 1; index >= 0; index--) {
      const row = visible[index];
      if (row === lead) continue;
      if (row.nextElementSibling !== next) list.insertBefore(row, next);
      next = row;
    }
    if (follow) lead?.focus({ preventScroll: true });
    if (direction && lead) {
      if (!auto) status.textContent = lead.querySelector("h2")!.textContent;
      if (!motion.matches && !follow) {
        for (const item of [lead, previous]) {
          if (!item) continue;
          for (const part of item.children) {
            part.getAnimations().forEach((animation) => animation.cancel());
            part.animate(
              [
                {
                  opacity: 0.25,
                  transform: part.classList.contains("entry-image")
                    ? "scale(.978)"
                    : "translateX(" + 16 * direction + "px)",
                },
                { opacity: 1, transform: "none" },
              ],
              { duration: 260, easing: "cubic-bezier(.2,.8,.2,1)" },
            );
          }
        }
      }
    }
    list.dispatchEvent(new Event("slidechange"));
    if (!auto && !translation) syncURL();
  }

  function apply() {
    const data = new FormData(form);
    const query = String(data.get("query") || "")
      .toLowerCase()
      .trim();
    const facets = ["month", "year", "category"].filter((key) => data.get(key));
    const oldest = data.get("sort") === "oldest";
    const filtered = Boolean(query || facets.length);
    dispatch?.toggleAttribute("data-dispatch", !filtered && !oldest);
    visible = entries.filter((entry) => {
      entry.hidden =
        !searchable.get(entry)!.includes(query) || facets.some((key) => entry.dataset[key] !== data.get(key));
      return !entry.hidden;
    });
    if (oldest) visible.sort((a, b) => Number(a.dataset.date) - Number(b.dataset.date));
    list.dataset.view = compact || !research ? "list" : "grid";
    for (const button of options)
      button.setAttribute("aria-pressed", String(button.dataset.viewOption === list.dataset.view));
    if (count) {
      count.textContent = String(visible.length);
      count.hidden = !filtered;
    }
    reset.disabled = !filtered && !compact && !oldest;
    empty.hidden = visible.length > 0;
    status.textContent = visible.length + " " + status.dataset.label;
    arrange();
  }

  function turn(direction: number, auto = false) {
    if (!controls || controls.hidden || visible.length < 2) return;
    const at = visible.findIndex((entry) => entry.hasAttribute("data-note"));
    selected = visible[(at + direction + visible.length) % visible.length].dataset.article!;
    arrange(direction, auto);
  }

  function reveal() {
    if (motion.matches) return;
    list.getAnimations().forEach((animation) => animation.cancel());
    list.animate(
      [
        { opacity: 0.46, transform: "translateY(6px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 175, easing: "ease-out" },
    );
  }

  options.forEach((button) =>
    button.addEventListener("click", () => {
      compact = button.dataset.viewOption === "list";
      apply();
      reveal();
    }),
  );
  form.addEventListener("input", (event) => {
    selected = null;
    apply();
    if (event.target instanceof HTMLSelectElement) reveal();
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    apply();
  });
  form.addEventListener("reset", () => {
    requestAnimationFrame(() => {
      selected = null;
      compact = false;
      showTools(true);
      apply();
      form.querySelector("input")?.focus();
    });
  });
  document.querySelector("[data-reset]")?.addEventListener("click", () => form.reset());

  if (controls) {
    controls
      .querySelectorAll<HTMLButtonElement>("[data-turn]")
      .forEach((button) => button.addEventListener("click", () => turn(Number(button.dataset.turn))));
    list.addEventListener("keydown", (event) => {
      if (event.altKey || event.metaKey || event.ctrlKey || controls.hidden) return;
      if (!(event.target as Element).closest("[data-note],.folio-controls")) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      turn(event.key === "ArrowRight" ? 1 : -1);
    });
    let start: PointerEvent | undefined;
    let dragged = false;
    list.addEventListener("pointerdown", (event) => {
      dragged = false;
      if (
        !controls.hidden &&
        event.isPrimary &&
        event.button === 0 &&
        (event.target as Element).closest("[data-note]")
      )
        start = event;
    });
    list.addEventListener("pointercancel", () => (start = undefined));
    list.addEventListener("pointerup", (event) => {
      if (!start || start.pointerId !== event.pointerId) return;
      const dx = event.clientX - start.clientX,
        dy = event.clientY - start.clientY;
      start = undefined;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        dragged = true;
        turn(dx < 0 ? 1 : -1);
      }
    });
    list.addEventListener(
      "click",
      (event) => {
        if (dragged && event.detail && (event.target as Element).closest("[data-article]"))
          event.preventDefault();
        dragged = false;
      },
      true,
    );
  }
  apply();
  showTools(translation?.filters ?? !reset.disabled);
  if (controls) {
    cadence(
      list,
      signal,
      () => {
        if (!form.hidden || controls.hidden) return;
        return list.querySelector<HTMLElement>("[data-note]") ?? undefined;
      },
      () => turn(1, true),
      controls,
    );
  }
  // Returning via the article's own link also works after a TOC anchor created
  // another history entry. Restore the same row rather than a fixed page offset.
  const placeKey = "moonweave-reading-place";
  list.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const row = (event.target as Element).closest<HTMLAnchorElement>("[data-article]");
    if (!row) return;
    const place = {
      list: location.href,
      article: row.pathname,
      open: !form.hidden,
      top: row.getBoundingClientRect().top,
    };
    try {
      sessionStorage.setItem(placeKey, JSON.stringify(place));
    } catch {
      /* Native scroll restoration still works with storage disabled. */
    }
  });
  function restorePlace() {
    try {
      const value = sessionStorage.getItem(placeKey);
      if (!value) return;
      const place = JSON.parse(value);
      if (place.list !== location.href) return;
      sessionStorage.removeItem(placeKey);
      const previous = previousURL;
      const traversal =
        (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming)?.type ===
        "back_forward";
      if (!traversal && (!previous || new URL(previous).pathname !== place.article)) return;
      const row = visible.find((item) => item.pathname === place.article);
      if (!row || !Number.isFinite(place.top)) return;
      showTools(place.open);
      const top = Math.min(place.top, innerHeight - 80);
      const change = row.getBoundingClientRect().top - top;
      if (Math.abs(change) > 1) window.scrollBy({ top: change, behavior: "instant" });
      if (!research && !motion.matches) {
        row.querySelector("h2")?.animate([{ color: "var(--accent)" }, { color: "var(--text)" }], {
          delay: 180,
          duration: 530,
          easing: "ease-out",
          fill: "backwards",
        });
      }
    } catch {
      /* The URL alone still restores filters and selection. */
    }
  }
  if (!translation) restorePlace();
  window.addEventListener(
    "pageshow",
    (event) => {
      if (event.persisted) {
        apply();
        restorePlace();
      }
    },
    { signal },
  );

  // The hit area never moves. Only the cover and the small glint follow a mouse.
  if (!research) {
    const fine = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let active: HTMLAnchorElement | undefined;
    let frame = 0;
    let x = 0,
      y = 0;
    function clear() {
      cancelAnimationFrame(frame);
      frame = 0;
      active?.querySelector<HTMLElement>(".entry-image")?.style.removeProperty("transform");
      active = undefined;
    }
    function paint() {
      frame = 0;
      if (!active) return;
      const box = active.getBoundingClientRect();
      const dx = (x - box.left) / box.width - 0.5;
      const dy = (y - box.top) / box.height - 0.5;
      const cover = active.querySelector<HTMLElement>(".entry-image")!;
      const spark = active.querySelector<HTMLElement>(".log-trace span")!;
      cover.style.transform = `translate3d(${dx * 9}px,${dy * 11}px,0) rotate(${dx * 2}deg)`;
      spark.style.transform = `translateX(${x - box.left}px)`;
    }
    list.addEventListener("pointermove", (event) => {
      if (!fine.matches || event.pointerType !== "mouse") return;
      const row = (event.target as Element).closest<HTMLAnchorElement>("[data-article]");
      if (row !== active) clear();
      if (!row) return;
      active = row;
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    });
    list.addEventListener("pointerleave", clear, { signal });
    list.addEventListener("pointercancel", clear, { signal });
    fine.addEventListener("change", clear, { signal });
    signal.addEventListener("abort", clear);
    window.addEventListener("pagehide", clear, { signal });
  }
});
