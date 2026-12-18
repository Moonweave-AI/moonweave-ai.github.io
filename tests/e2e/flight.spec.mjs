import { expect, test } from "@playwright/test";
import { itinerary } from "../../src/scripts/lake/itinerary.ts";
import {
  arrivalHold,
  readingDelay,
  readingLead,
  compose,
  flightPath,
} from "../../src/scripts/lake/flight.ts";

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
    for (const from of stops)
      for (const to of stops) {
        const start = compose(from, width, height, 0);
        const end = compose(to, width, height, 0);
        const flight = flightPath(from, start, to, 0);
        const distance = Math.abs(to.pier - from.pier);
        const count = Math.ceil(flight.duration * 0.12);
        let x = start.x,
          radius = start.radius,
          radialTravel = 0,
          travel = 0,
          peak = 0;
        for (let i = 1; i <= count; i++) {
          const t = i / count;
          const pose = flight.frame(end, t);
          travel += Math.abs(pose.x - x);
          x = pose.x;
          radialTravel += Math.abs(radius - pose.radius);
          radius = pose.radius;
          peak = Math.max(
            peak,
            ((flight.pan(t) - flight.pan((i - 1) / count)) * distance * count * 1000) / flight.duration,
          );
        }
        expect(travel).toBeCloseTo(Math.abs(end.x - start.x), 8);
        expect(radialTravel).toBeCloseTo(Math.abs(end.radius - start.radius), 8);
        expect(peak).toBeLessThan(3);
        expect(flight.pan(0.01)).toBeLessThan(0.0001);
        expect(flight.pan(1)).toBe(1);
        expect(flight.frame(end, 1).elevation).toBeCloseTo(end.elevation, 8);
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

test("reading in either direction stays on one shore, regardless of page length", () => {
  let measurements = 0;
  const platform = {
    innerWidth: 1440,
    innerHeight: 900,
    document: {
      body: { dataset: { route: "home" } },
      documentElement: {
        get scrollHeight() {
          measurements++;
          return 9500;
        },
      },
      querySelector: () => null,
    },
  };
  const saved = Object.getOwnPropertyDescriptors(globalThis);
  try {
    Object.assign(globalThis, platform);
    for (const [route, pier] of Object.entries({
      home: 0,
      kaguya: 0,
      projects: -1,
      research: 2,
      moonlog: -2,
      about: 1,
      "research/post": 2,
    })) {
      platform.document.body.dataset.route = route;
      measurements = 0;
      const path = itinerary();
      expect(measurements).toBe(0);
      for (const y of [0, 400, 1600, 7500, 8600, 6200, 300, 0]) {
        expect(path.frame(y).pier).toBe(pier);
      }
      expect(measurements).toBe(1);
      path.measure();
      expect(measurements).toBe(2);
    }
  } finally {
    for (const key of Object.keys(platform)) {
      if (saved[key]) Object.defineProperty(globalThis, key, saved[key]);
      else delete globalThis[key];
    }
  }
});

test("a slow device does not extend the journey past the arrival window", () => {
  const route = flightPath(stops[0], compose(stops[0], 1024, 768, 0), stops[4], 0);
  for (let ms = 0; ms < route.duration; ms += 125) route.progress(ms);
  expect(route.progress(route.duration + 210)).toBe(1);
});

test("a change of destination keeps the current position and velocity, then brakes before reversing", () => {
  const start = stops[0],
    end = stops[4];
  const origin = compose(start, 1440, 900, 0);
  const path = flightPath(start, origin, end, 0);
  const t = 0.53;
  const halfway = path.frame(compose(end, 1440, 900, 0), t);
  const current = { ...start, pier: path.coast(t) };
  const next = flightPath(current, halfway, start, 0, path.speed(t));
  expect(next.frame(origin, 0)).toEqual(halfway);
  expect(next.coast(0)).toBeCloseTo(current.pier, 8);
  expect(next.speed(0)).toBeCloseTo(path.speed(t), 1);
  expect(next.coast(0.02)).toBeGreaterThan(current.pier);
  expect(next.speed(0.4)).toBeLessThan(0);
  expect(next.coast(1)).toBeCloseTo(start.pier);
  expect(next.speed(1)).toBe(0);
  expect(readingDelay(path.duration) - path.duration - readingLead).toBe(arrivalHold);
  expect(arrivalHold).toBeGreaterThanOrEqual(300);
  expect(readingDelay(0)).toBeLessThanOrEqual(600);
});
