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
  let height = 0,
    length = 0,
    inset = 0,
    span = 1;
  function measure() {
    height = Math.max(1, innerHeight);
    length = Math.max(1, document.documentElement.scrollHeight - height);
    inset = art && !landing ? art.offsetTop / height : 0;
    span = art && !landing ? Math.min(1 - inset, art.offsetHeight / height) : 1;
  }
  function frame(y: number): Frame {
    // The player mounts its controls between creating this route and reading
    // the first frame. Let those writes share the first layout of the page.
    if (!height) measure();
    const progress = Math.min(1, Math.max(0, y / length));
    const opening = art ? 1 - Math.min(1, Math.max(0, y / (height * span * 0.86))) : 0;
    // A document owns one shore, independent of its length and scroll direction.
    const drift = 0.54 * progress + (article ? 0.08 : 0);
    const lift = Math.sin(progress * Math.PI) * 0.74 + (article ? 0.24 : 0);
    return {
      home: Number(landing),
      pier,
      drift,
      lift,
      opening,
      inset,
      span,
      sky: landing ? 0.46 + (1 - opening) * 0.19 : route === "kaguya" ? 0.87 : 0.15,
    };
  }
  return { measure, frame };
}
