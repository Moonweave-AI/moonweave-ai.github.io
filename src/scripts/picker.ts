import { onPage } from "./lifecycle";

// Keep the form controls as the source of truth for URL restoration, reset
// and native fallback. Only the open list needs to escape its layout container.
const symbols: Record<string, string> = {
  auto: "M3 10a9 9 0 0 1 16-4l2 3m0-5v5h-5M21 14a9 9 0 0 1-16 4l-2-3m0 5v-5h5M12 9v6m-3-3h6",
  clear:
    "M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5",
  mist: "M3 10c2 0 3-1 4-3a5 5 0 0 1 9 2h4M5 14h14M2 18h10m4 0h6",
  rain: "M6 14a4 4 0 0 1 0-8 6 6 0 0 1 11 2 3.5 3.5 0 0 1 1 7M9 12l-2 6m7-6-3 9m6-4-1 3",
  snow: "M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4M17 19l-1-4 4-1M4 14l4 1-1 4M17 5l-1 4 4 1",
  aurora: "M2 18C7 18 8 3 12 3s-1 18 4 18c3 0 4-10 6-11M2 12l4-7m12 6 2-7",
  "0": "M16 3A7 7 0 1 0 21 13 8 8 0 0 1 16 3ZM3 19h13m-9 3h12",
  "-1": "M2 12h20M5 19V6m14 13V6M2 10l3-4q7 10 14 0l3 4M2 19h6m8 0h6",
  "-2": "M6 21h12M8 21l2-11h4l2 11M8 10h8V6l-4-3-4 3v4Zm-5-2L2 6m19 2 1-2M10 15h4",
  "1": "M2 11 12 3l10 8m-17-2v11h14V9M9 20v-6h6v6m1-14V3h2v5",
  "2": "M3 19h18m-16-4h14a7 7 0 0 0-14 0Zm1 0v4m12-4v4M12 8l4-5 4 3-4 3M4 5h4M6 3v4",
  category: "M3 6h18M3 12h12m-12 6h8",
  month: "M3 6h18v15H3zM7 3v6m10-6v6M3 11h18",
  latest: "M6 3v18m-4-4 4 4 4-4M11 5h10m-10 5h7m-7 5h4",
  oldest: "M6 21V3m-4 4 4-4 4 4M11 19h10m-10-5h7m-7-5h4",
  check: "M5 12l5 5L20 7",
  down: "m6 9 6 6 6-6",
};
function glyph(name: string) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const path = document.createElementNS(svg.namespaceURI, "path");
  path.setAttribute("d", symbols[name] ?? symbols.category);
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("data-glyph", name);
  svg.append(path);
  return svg;
}

onPage("picker", (signal) => {
  let dismiss: (() => void) | undefined;
  const fields = document.querySelectorAll<HTMLSelectElement>(".lake-choice select, .article-filters select");
  fields.forEach((select, index) => {
    // Also recognize fields enhanced by an older copy of the site script.
    if (select.nextElementSibling?.matches(".picker")) return;
    const dialog = select.closest("dialog");
    const button = document.createElement("button");
    const list = document.createElement("div");
    const label = select.getAttribute("aria-label")!;
    const options = Array.from(select.options);
    const icon = (option: HTMLOptionElement) =>
      dialog || select.name === "sort" ? option.value : select.name === "category" ? "category" : "month";
    list.hidden = true;
    list.id = "options-" + index;
    list.className = "picker-list";
    list.setAttribute("role", "listbox");
    list.setAttribute("aria-label", label);
    button.type = "button";
    button.className = "picker";
    button.setAttribute("role", "combobox");
    button.setAttribute("aria-label", label);
    button.setAttribute("aria-controls", list.id);
    button.setAttribute("aria-expanded", "false");
    const rows = options.map((option, i) => {
      const row = document.createElement("div");
      row.id = list.id + "-" + i;
      row.setAttribute("role", "option");
      if (dialog || select.name === "sort") row.append(glyph(icon(option)));
      row.append(option.text, glyph("check"));
      row.addEventListener("pointermove", (e) => {
        if (e.pointerType === "mouse" && active !== i) highlight(i, false);
      });
      row.addEventListener("mousedown", (e) => e.preventDefault());
      row.addEventListener("click", () => commit(i));
      list.append(row);
      return row;
    });
    let active = -1,
      buffer = "",
      stamp = 0;
    function sync() {
      const option = options[select.selectedIndex];
      if (!option) return;
      button.replaceChildren(glyph(icon(option)), option.text, glyph("down"));
      rows.forEach((row, i) => row.setAttribute("aria-selected", String(i === select.selectedIndex)));
    }
    function highlight(i: number, reveal = true) {
      rows[active]?.removeAttribute("data-active");
      active = i;
      const row = rows[i];
      row.setAttribute("data-active", "");
      button.setAttribute("aria-activedescendant", row.id);
      if (reveal) {
        const top = row.offsetTop,
          bottom = top + row.offsetHeight;
        if (top < list.scrollTop) list.scrollTop = top;
        if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
      }
    }
    function close() {
      if (list.hidden) return;
      list.hidden = true;
      dismiss = undefined;
      buffer = "";
      button.setAttribute("aria-expanded", "false");
      button.removeAttribute("aria-activedescendant");
    }
    function commit(i: number) {
      close();
      button.focus({ preventScroll: true });
      if (select.selectedIndex === i && !select.hasAttribute("data-destination")) return;
      select.selectedIndex = i;
      select.dispatchEvent(new Event("input", { bubbles: true }));
      select.dispatchEvent(new Event("change", { bubbles: true }));
    }
    function place() {
      if (list.hidden) return;
      const box = button.getBoundingClientRect();
      const below = innerHeight - box.bottom - 20,
        above = box.top - 20;
      if (!box.width || box.bottom < 0 || box.top > innerHeight) return close();
      const up = below < Math.min(330, list.scrollHeight + 2) && above > below;
      list.toggleAttribute("data-up", up);
      list.style.maxHeight = Math.min(380, up ? above : below) + "px";
      list.style.minWidth = box.width + "px";
      list.style.left = Math.max(10, Math.min(box.left, innerWidth - list.offsetWidth - 10)) + "px";
      list.style.top = (up ? box.top - list.offsetHeight - 8 : box.bottom + 8) + "px";
    }
    function open() {
      dismiss?.();
      dismiss = close;
      sync();
      button.focus({ preventScroll: true });
      list.hidden = false;
      button.setAttribute("aria-expanded", "true");
      place();
      highlight(select.selectedIndex);
    }
    button.addEventListener("click", () => (list.hidden ? open() : close()));
    button.addEventListener("keydown", (e) => {
      if (e.isComposing || e.ctrlKey || e.metaKey) return;
      if (e.key === "Tab") {
        close();
        return;
      }
      if (e.key === "Escape" && list.hidden) return;
      if (
        !["ArrowDown", "ArrowUp", "Home", "End", "Enter", " ", "Escape"].includes(e.key) &&
        e.key.length !== 1
      )
        return;
      e.preventDefault();
      e.stopPropagation();
      if (e.key === "Escape") return close();
      if (e.key === "Enter" || e.key === " ") return list.hidden ? open() : commit(active);
      if (list.hidden) open();
      if (e.key === "Home") return highlight(0);
      if (e.key === "End") return highlight(rows.length - 1);
      if (e.key === "ArrowUp" || e.key === "ArrowDown")
        return highlight(Math.max(0, Math.min(rows.length - 1, active + (e.key === "ArrowUp" ? -1 : 1))));
      const now = performance.now();
      buffer = (now - stamp > 650 ? "" : buffer) + e.key.toLowerCase();
      stamp = now;
      const at = options.findIndex((o) => o.text.toLowerCase().startsWith(buffer));
      if (at >= 0) highlight(at);
    });
    const outside = (e: Event) => {
      if (!list.hidden && e.target instanceof Node && !button.contains(e.target) && !list.contains(e.target))
        close();
    };
    document.addEventListener("pointerdown", outside, { signal });
    document.addEventListener("focusin", outside, { signal });
    window.addEventListener("resize", place, { signal });
    window.addEventListener("scroll", place, { signal, passive: true });
    dialog?.addEventListener("close", close, { signal });
    select.addEventListener("change", sync, { signal });
    select.addEventListener("picker-sync", sync, { signal });
    select.form?.addEventListener("reset", () => requestAnimationFrame(sync), { signal });
    sync();
    select.after(button);
    (dialog ?? document.body).append(list);
    select.classList.add("picker-source");
    select.tabIndex = -1;
    select.setAttribute("aria-hidden", "true");
    signal.addEventListener(
      "abort",
      () => {
        button.remove();
        list.remove();
        select.classList.remove("picker-source");
        select.removeAttribute("tabindex");
        select.removeAttribute("aria-hidden");
      },
      { once: true },
    );
  });
});
