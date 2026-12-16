import { onPage } from "./lifecycle";
onPage("repository-filter", (signal) => {
  const list = document.querySelector("[data-projects]");
  if (!list) return;
  const buttons = list.querySelectorAll<HTMLButtonElement>("[data-domain]");
  const rows = list.querySelectorAll<HTMLElement>("[data-group]");
  function show(domain: string) {
    buttons.forEach((button) =>
      button.setAttribute("aria-pressed", String(domain === button.dataset.domain)),
    );
    rows.forEach((row) => (row.hidden = !!domain && row.dataset.group !== domain));
  }
  const url = new URL(location.href);
  const active = Array.from(buttons).find((b) => b.dataset.key === url.searchParams.get("domain"));
  if (active && !url.hash) show(active.dataset.domain!);
  buttons.forEach((button) => {
    button.disabled = false;
    button.addEventListener("click", () => {
      show(button.dataset.domain!);
      const next = new URL(location.href);
      next.hash = "";
      if (!button.dataset.domain) next.searchParams.delete("domain");
      else next.searchParams.set("domain", button.dataset.key!);
      history.replaceState(history.state, "", next);
      window.dispatchEvent(new Event("selectionchangeurl"));
    });
  });
  window.addEventListener(
    "hashchange",
    () => {
      const selected = document.getElementById(location.hash.slice(1));
      if (selected && selected.hidden && list.contains(selected)) {
        show("");
        const clean = new URL(location.href);
        clean.searchParams.delete("domain");
        history.replaceState(history.state, "", clean);
        window.dispatchEvent(new Event("selectionchangeurl"));
        selected.scrollIntoView();
      }
    },
    { signal },
  );
});
