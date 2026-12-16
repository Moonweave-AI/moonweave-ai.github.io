import { expect, test } from "@playwright/test";
import { compose, flightPath } from "../../src/scripts/lake/flight.ts";

const stops = [-2, -1, 0, 1, 2, 0].map((pier, i) => ({
  pier,
  home: Number(i === 5),
  opening: Number(i === 5 || !pier || pier === 1),
  drift: 0,
  lift: 0,
  inset: 0.08,
  span: 0.8,
  sky: 0.15,
}));

test("chapter flights ease to rest without reversing the moon or rushing the middle", () => {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const aspect = width / height;
    for (const from of stops)
      for (const to of stops) {
        const start = compose(from, width, height, 0);
        const end = compose(to, width, height, 0);
        const flight = flightPath(from, start, to, 0);
        const distance = Math.abs(to.pier - from.pier);
        const count = Math.ceil(flight.duration * 0.12);
        let x = start.x,
          travel = 0,
          peak = 0;
        for (let i = 1; i <= count; i++) {
          const t = i / count;
          const pose = flight.frame(end, t, aspect);
          travel += Math.abs(pose.x - x);
          x = pose.x;
          peak = Math.max(
            peak,
            ((flight.pan(t) - flight.pan((i - 1) / count)) * distance * count * 1000) / flight.duration,
          );
        }
        expect(travel).toBeCloseTo(Math.abs(end.x - start.x), 8);
        expect(peak).toBeLessThan(3);
        expect(flight.pan(0.01)).toBeLessThan(0.0001);
        expect(flight.pan(1)).toBe(1);
        expect(flight.frame(end, 1, aspect).elevation).toBe(0);
      }
  }
});

test("one delayed frame spreads the catch-up over subsequent frames", () => {
  const flight = flightPath(stops[0], compose(stops[0], 1440, 900, 0), stops[4], 0);
  for (let ms = 0; ms <= 800; ms += 10) flight.progress(ms);
  const at = (ms) => flight.progress(ms) * flight.duration;
  expect(at(920)).toBeCloseTo(850);
  expect(at(930)).toBeCloseTo(860.8);
  for (let ms = 940; ms < flight.duration; ms += 10) at(ms);
  expect(at(flight.duration)).toBeCloseTo(flight.duration);
});
