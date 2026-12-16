// Positions run west to east along one shore. Articles inherit their
// section's landmark. A stop is a scroll position, never a scroll lock.
export type Frame = {
  home: number;
  pier: number;
  drift: number;
  lift: number;
  opening: number;
  inset: number;
  span: number;
  sky: number;
};
export const weather = ["auto", "clear", "mist", "rain", "snow", "aurora"] as const;
export type Weather = (typeof weather)[number];

// Stops are ordered geographically. Reverse at the ends of the shore instead
// of jumping from the observatory to the lighthouse on the other side.
export function cruise(origin: number) {
  let from = origin,
    age = 0,
    direction = -1;
  return {
    reset(pier: number) {
      from = pier;
      age = 0;
      direction = pier < 0 ? 1 : -1;
    },
    course(seconds: number, immersive: boolean) {
      const rest = immersive ? 7 : 10;
      const travel = immersive ? 4.5 : 6;
      age += seconds;
      if (age <= rest) return from;
      const nearest = Math.round(from);
      if (Math.abs(nearest) === 2) direction = -Math.sign(nearest);
      const to = nearest + direction;
      const t = Math.min(1, (age - rest) / travel);
      if (t === 1) {
        age = 0;
        from = to;
      }
      return from + (to - from) * t * t * (3 - 2 * t);
    },
  };
}

export function itinerary() {
  const [route, article] = (document.body.dataset.route || "").split("/");
  const art = document.querySelector<HTMLElement>(".lake-graphics");
  const landing = route === "home";
  const pier =
    route === "moonlog"
      ? -2
      : ["projects", "repositories"].includes(route)
        ? -1
        : route === "research"
          ? 2
          : ["about", "accessibility", "governance", "contact"].includes(route)
            ? 1
            : 0;
  const select = (id: string) => document.querySelector<HTMLElement>(id);
  const section = select("[data-stage]") ?? art;
  const stops = landing ? [select("#kaguya"), select("#projects"), select(".dispatches")] : [];
  let height = 0,
    length = 0,
    inset = 0,
    span = 1,
    waypoints: number[] = [];
  function measure() {
    height = Math.max(1, innerHeight);
    length = Math.max(1, document.documentElement.scrollHeight - height);
    inset = art && !landing ? art.offsetTop / height : 0;
    span = art && !landing ? Math.min(1 - inset, art.offsetHeight / height) : 1;
    waypoints = stops.map((el, i) =>
      el ? el.getBoundingClientRect().top + scrollY : i === 0 ? section?.offsetHeight || height : length,
    );
  }
  measure();
  function frame(y: number): Frame {
    const progress = Math.min(1, Math.max(0, y / length));
    const part = (i: number) =>
      Math.min(1, Math.max(0, (y - (waypoints[i] - height * 0.9)) / (height * 0.96)));
    const opening = art ? 1 - Math.min(1, Math.max(0, y / (height * span * 0.86))) : 0;
    // Follow the boat out of the bay to the bridge and the logbook beacon.
    // Nested routes glide nearer instead of flying to a different place.
    const at = landing ? -part(1) - part(2) : pier;
    const drift = 1.3 * progress + (article ? 0.18 : 0);
    const lift = Math.sin(progress * Math.PI) * 0.74 + (article ? 0.24 : 0);
    return {
      home: Number(landing),
      pier: at,
      drift,
      lift,
      opening,
      inset,
      span,
      sky: landing ? 0.46 + part(0) * 0.39 - part(1) * 0.45 : route === "kaguya" ? 0.87 : 0.15,
    };
  }
  return { measure, frame };
}
