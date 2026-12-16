import { onPage } from "./lifecycle";
import { restoringHistory, translation } from "./locale-position";

onPage("tracks", (signal) => {
  const trackMap = document.querySelector<HTMLElement>("[data-track-map]")!;
  if (!trackMap) return;
  const cells = Array.from(trackMap.querySelectorAll<HTMLButtonElement>("[data-cell]"));
  const result = trackMap.querySelector<HTMLElement>(".track-result")!;
  const yearLink = result.querySelector<HTMLAnchorElement>("[data-track-annual]")!;
  const topicLink = result.querySelector<HTMLAnchorElement>("[data-track-topic]")!;
  const years = Array.from(trackMap.querySelectorAll(".strand-years span"));
  const threads = trackMap.querySelectorAll<HTMLElement>(".strand-labels span,svg g");
  const columns = years.length;
  let current = -1;
  function show(index: number, manual = false) {
    const cell = cells[index];
    if (!cell || index === current) return;
    current = index;
    const { line, year, topic, plan, path } = cell.dataset;
    for (const button of cells) {
      const active = button === cell;
      button.tabIndex = active ? 0 : -1;
      button.setAttribute("aria-pressed", String(active));
    }
    threads.forEach((el) => el.classList.toggle("selected", el.dataset.line === line));
    years.forEach((el, i) => el.classList.toggle("selected", i === index % columns));
    result.dataset.line = line;
    result.querySelector("[data-track-year]")!.textContent = year!;
    result.querySelector("[data-track-name]")!.textContent = topic!;
    result.querySelector("[data-track-plan]")!.textContent = plan!;
    yearLink.setAttribute("href", "#year-" + year);
    topicLink.setAttribute("href", path!);
    if (manual) {
      history.replaceState(history.state, "", "#" + cell.id);
      window.dispatchEvent(new Event("selectionchangeurl"));
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        result.firstElementChild!.animate(
          [
            { opacity: 0.45, transform: "translateY(6px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 265, easing: "ease-out" },
        );
    }
  }
  cells.forEach((cell, i) => {
    cell.addEventListener("click", () => show(i, true));
    cell.addEventListener("keydown", (e) => {
      const column = i % columns;
      const next = (
        {
          ArrowRight: i + (column < columns - 1 ? 1 : 0),
          ArrowLeft: i - (column > 0 ? 1 : 0),
          ArrowDown: i + columns,
          ArrowUp: i - columns,
          Home: i - column,
          End: i - column + columns - 1,
        } as Record<string, number>
      )[e.key];
      if (next === undefined) return;
      e.preventDefault();
      if (!cells[next]) return;
      show(next, true);
      cells[next].focus({ preventScroll: true });
    });
  });
  function restore() {
    // Old topic links retain the requested year and open the closest continuing question.
    const hash = location.hash
      .replace(/^#track-affect-/, "#track-persona-")
      .replace(/^#track-interface-/, "#track-embodiment-");
    const index = cells.findIndex((cell) => "#" + cell.id === hash);
    if (index !== -1) show(index);
    else if (location.hash.startsWith("#year-")) {
      const year = years.findIndex((y) => y.textContent === location.hash.slice(6));
      if (year >= 0) show(Math.max(0, Math.floor(current / columns)) * columns + year);
    } else if (current < 0) show(0);
  }
  restore();
  if (translation?.track) show(cells.findIndex((cell) => cell.id === translation?.track));
  const table = document.querySelector<HTMLDetailsElement>(".full-plan")!;
  table.open = translation?.plan ?? false;
  for (const event of ["selectionchangeurl", "hashchange", "pageshow"])
    window.addEventListener(event, restore, { signal });
  if (
    location.hash.startsWith("#track-") &&
    !translation &&
    !restoringHistory &&
    !performance
      .getEntriesByType("navigation")
      .some((e) => (e as PerformanceNavigationTiming).type === "back_forward")
  ) {
    const center = () => trackMap.scrollIntoView({ block: "center", behavior: "instant" });
    if (document.readyState === "complete") center();
    else window.addEventListener("load", center, { once: true, signal });
  }
});
