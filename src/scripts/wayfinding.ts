import { onPage, previousURL } from "./lifecycle";

onPage("wayfinding", (signal) => {
  // A direct visit leads up one level. A link in the content can take readers
  // back to the exact page, selection and position they came from.
  const pendingKey = "moonweave-inbound";
  const back = document.querySelector<HTMLAnchorElement>("[data-return]");
  const label =
    document.querySelector<HTMLElement>("[data-header]")?.dataset.label || document.body.dataset.homeLabel;
  type Visit = { from: string; to: string; name: string; length: number };
  function takeVisit(): Visit | undefined {
    try {
      const pending = sessionStorage.getItem(pendingKey);
      sessionStorage.removeItem(pendingKey);
      const v: Visit = pending ? JSON.parse(pending) : history.state?.inbound;
      if (!v || v.to !== location.pathname || typeof v.name !== "string") return;
      const from = new URL(v.from);
      const ref = previousURL ? new URL(previousURL) : null;
      if (
        from.origin !== location.origin ||
        from.pathname === location.pathname ||
        from.pathname.split("/")[1] !== document.documentElement.lang
      )
        return;
      if (pending && (!ref || ref.origin !== location.origin || ref.pathname !== from.pathname)) return;
      if (
        !Array.from(document.querySelectorAll<HTMLAnchorElement>(".search-results a")).some(
          (a) => a.pathname === from.pathname,
        )
      )
        return;
      history.replaceState({ ...history.state, inbound: v }, "");
      return v;
    } catch {
      return;
    }
  }
  const visit = takeVisit();
  const parentPath = back?.pathname;
  if (back && visit) {
    const from = new URL(visit.from);
    back.setAttribute("href", from.pathname + from.search + from.hash);
    if (parentPath !== from.pathname) {
      back.hidden = false;
      back.querySelector("span")!.textContent = visit.name;
      back.title = back.dataset.prefix + visit.name;
      back.setAttribute("aria-label", back.title);
    } else if (from.search) {
      for (const link of document.querySelectorAll<HTMLAnchorElement>("[data-parent]")) {
        if (link.pathname === from.pathname) link.search = from.search;
      }
    }
  }
  function ordinary(event: MouseEvent) {
    return (
      !event.defaultPrevented &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey &&
      !event.shiftKey &&
      event.button === 0
    );
  }
  document.addEventListener(
    "click",
    (event) => {
      if (!(event.target instanceof Element) || !ordinary(event)) return;
      const a = event.target.closest("a");
      if (
        !a ||
        a.target ||
        a.hasAttribute("download") ||
        a.origin !== location.origin ||
        a.pathname === location.pathname
      )
        return;
      if (
        visit &&
        (a === back || (a.hasAttribute("data-parent") && a.href === visit.from)) &&
        history.length === visit.length + 1
      ) {
        event.preventDefault();
        history.back();
        return;
      }
      // Section navigation and explicit ancestors start a fresh trail. Avoid a
      // return button that bounces back into the very same child.
      if (
        !label ||
        a === back ||
        a.closest(".header-inner,.site-footer") ||
        a.pathname === parentPath ||
        a.hasAttribute("data-language")
      )
        return;
      const inbound: Visit = { from: location.href, to: a.pathname, name: label, length: history.length };
      try {
        sessionStorage.setItem(pendingKey, JSON.stringify(inbound));
      } catch {}
    },
    { signal, capture: true },
  );
});
