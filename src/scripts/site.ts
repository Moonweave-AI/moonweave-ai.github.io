import "./wayfinding";
import "./picker";
import "./repository-filter";
import { onPage } from "./lifecycle";
import { translation } from "./locale-position";

onPage("site", (signal) => {
  const root = document.documentElement;
  // Keep fragment entries in Astro's history so Back can restore a page
  // after a language change. For same-page links Astro emits a stateless
  // popstate with a stored entry instead of the native hashchange.
  window.addEventListener(
    "popstate",
    (event) => {
      if (event.state === null && history.state !== null && location.hash)
        window.dispatchEvent(new HashChangeEvent("hashchange", { newURL: location.href }));
    },
    { signal },
  );
  const header = document.querySelector<HTMLElement>("[data-header]")!;
  const menus = Array.from(header.querySelectorAll<HTMLDetailsElement>("[data-menu]"));
  const search = document.querySelector<HTMLDialogElement>("[data-search]")!;
  const field = search.querySelector("input")!;
  const rows = Array.from(search.querySelectorAll("a"));
  const themeControls = header.querySelectorAll<HTMLButtonElement>("[data-theme-set]");
  const light = matchMedia("(prefers-color-scheme: light)");

  function closeMenus(except?: HTMLDetailsElement, restoreFocus = false) {
    for (const menu of menus) {
      if (menu === except || !menu.open) continue;
      menu.open = false;
      if (restoreFocus) menu.querySelector("summary")?.focus();
    }
  }
  menus.forEach((menu) =>
    menu.addEventListener("toggle", () => {
      if (menu.open) closeMenus(menu);
    }),
  );
  for (const menu of menus) {
    menu.addEventListener("keydown", (e) => {
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key) || e.metaKey || e.ctrlKey || e.altKey)
        return;
      if (!menu.open && (e.key === "Home" || e.key === "End")) return;
      const items = Array.from(menu.querySelectorAll<HTMLElement>(".choices a, .choices button"));
      if (!items.length) return;
      e.preventDefault();
      menu.open = true;
      const index = items.indexOf(document.activeElement as HTMLElement);
      const last = items.length - 1;
      const next =
        e.key === "Home"
          ? 0
          : e.key === "End"
            ? last
            : e.key === "ArrowDown"
              ? (index + 1) % items.length
              : index <= 0
                ? last
                : index - 1;
      items[next].focus();
    });
  }
  function outside(event: Event) {
    const target = event.target;
    if (target instanceof Element)
      closeMenus(
        event.type === "click" && target.closest("a") ? undefined : (target.closest("details") ?? undefined),
      );
  }
  document.addEventListener("click", outside, { signal });
  document.addEventListener("focusin", outside, { signal });

  function applyTheme(value: string) {
    root.dataset.themeChoice = value;
    root.dataset.theme = value === "system" ? (light.matches ? "light" : "dark") : value;
    themeControls.forEach((control) =>
      control.setAttribute("aria-pressed", String(control.dataset.themeSet === value)),
    );
  }
  applyTheme(root.dataset.themeChoice!);
  themeControls.forEach((control) =>
    control.addEventListener("click", () => {
      const value = control.dataset.themeSet!;
      root.setAttribute("data-theme-switching", "");
      applyTheme(value);
      requestAnimationFrame(() => requestAnimationFrame(() => root.removeAttribute("data-theme-switching")));
      try {
        localStorage.setItem("moonweave-theme", value);
      } catch {}
      closeMenus(undefined, true);
    }),
  );
  light.addEventListener("change", () => applyTheme(root.dataset.themeChoice!), { signal });

  function filter() {
    const query = field.value.trim().toLowerCase();
    const terms = query.split(/\s+/);
    rows.forEach((row) => {
      const value = [row.textContent, row.dataset.terms].join(" ").toLowerCase();
      row.hidden = !terms.every((term) => value.includes(term));
    });
    search.querySelector("p")!.hidden = rows.some((row) => !row.hidden);
  }
  function openSearch() {
    closeMenus();
    field.value = "";
    filter();
    search.showModal();
    field.focus();
    rows[0]?.parentElement?.scrollTo(0, 0);
  }
  const searchButton = header.querySelector<HTMLButtonElement>("[data-search-open]")!;
  searchButton.addEventListener("click", () => {
    searchButton.focus({ preventScroll: true });
    openSearch();
  });
  search.addEventListener("click", (event) => {
    if (event.target === search || (event.target as Element).closest("a,[data-dismiss]")) search.close();
  });
  field.addEventListener("input", filter);
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.isComposing || document.querySelector("[data-lake-view][open]")) return;
      if (event.key === "Escape") {
        if (search.open) {
          event.preventDefault();
          search.close();
        } else closeMenus(undefined, true);
        return;
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        search.open ? search.close() : openSearch();
      }
      if (!search.open) return;
      const results = rows.filter((row) => !row.hidden);
      if (event.key === "Enter" && event.target === field) {
        event.preventDefault();
        results[0]?.click();
      }
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const at = results.findIndex((row) => row === document.activeElement);
        const next = event.key === "ArrowUp" ? (at === -1 ? results.length - 1 : at - 1) : at + 1;
        (results[next] ?? field).focus();
      }
    },
    { signal },
  );

  const reading = document.querySelector<HTMLElement>("[data-reading]");
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>(".article-toc a"));
  const sections = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))));
  let activeSection = -1,
    underlay = -1;
  function onScroll() {
    const y = scrollY;
    if (reading) {
      // Gather geometry before changing the header or the active outline link.
      const end = reading.getBoundingClientRect().bottom + y - innerHeight;
      const threshold = innerHeight * 0.38;
      let current = 0;
      for (let i = 1; i < sections.length; i++) {
        const section = sections[i];
        if (!section) continue;
        if (section.getBoundingClientRect().top >= threshold) break;
        current = i;
      }
      header.style.setProperty("--progress", String(Math.min(1, y / Math.max(1, end))));
      if (current !== activeSection) {
        links[activeSection]?.removeAttribute("aria-current");
        links[current]?.setAttribute("aria-current", "location");
        activeSection = current;
      }
    }
    const amount = Math.min(1, Math.max(0, y / 96));
    if (amount !== underlay) {
      header.style.setProperty("--underlay", String(amount));
      underlay = amount;
    }
  }
  if (root.hasAttribute("data-crossing") && !reading) {
    // The incoming header is transparent by default. Read its scroll
    // position after the player has finished mounting the new controls.
    const frame = requestAnimationFrame(onScroll);
    signal.addEventListener("abort", () => cancelAnimationFrame(frame), { once: true });
  } else onScroll();
  window.addEventListener("scroll", onScroll, { passive: true, signal });
  window.addEventListener(
    "pageshow",
    (event) => {
      if (!event.persisted) return;
      try {
        applyTheme(localStorage.getItem("moonweave-theme") || "dark");
      } catch {}
      closeMenus();
      onScroll();
    },
    { signal },
  );

  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let firstTranslationFrame = !!translation;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          if (!firstTranslationFrame) target.classList.add("arrived");
          observer.unobserve(target);
        });
        firstTranslationFrame = false;
      },
      { rootMargin: "0px 0px -5%" },
    );
    signal.addEventListener("abort", () => observer.disconnect());
    document.querySelectorAll("[data-reveal]").forEach((target) => observer.observe(target));
  }

  // Locale changes follow the same question, year or engineering example.
  // Heading anchors in translated articles are matched by outline position.
  const languageLinks = header.querySelectorAll<HTMLAnchorElement>("[data-language]");

  function syncDestinations() {
    const params = new URLSearchParams(location.search);
    languageLinks.forEach((a) => {
      if (a.hasAttribute("data-index-fallback")) return;
      const dest = new URL(a.pathname, location.origin);
      for (const key of ["work", "sort", "year", "category", "domain", "month", "view", "note", "q"]) {
        if (params.has(key)) dest.searchParams.set(key, params.get(key)!);
      }
      const activeHeading = links.findIndex((l) => l.hash === location.hash);
      if (activeHeading !== -1) dest.searchParams.set("heading", String(activeHeading));
      else if (document.getElementById(location.hash.slice(1))) dest.hash = location.hash;
      a.setAttribute("href", dest.pathname + dest.search + dest.hash);
    });
  }
  for (const a of languageLinks)
    a.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      if (a.dataset.language === root.lang) {
        e.preventDefault();
        closeMenus(undefined, true);
      }
      try {
        localStorage.setItem("moonweave-language", a.dataset.language!);
      } catch {}
    });
  const heading = new URL(location.href).searchParams.get("heading");
  if (heading !== null && sections[Number(heading)]) {
    const at = Number(heading);
    const url = new URL(location.href);
    url.searchParams.delete("heading");
    url.hash = links[at].hash;
    history.replaceState(history.state, "", url);
    if (!translation) sections[at]?.scrollIntoView({ behavior: "instant" });
  }
  syncDestinations();
  for (const name of ["hashchange", "selectionchangeurl", "pageshow"])
    window.addEventListener(name, syncDestinations, { signal });
});
