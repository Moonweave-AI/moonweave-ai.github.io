import { Vector3 } from "three";
import type { Model, Point } from "./models";

export const tau = Math.PI * 2;
export const steel = 0x263752,
  edge = 0x748b9e,
  gilded = 0xbb8953,
  lamp = 0xffcf82;
export const round = (angle: number, y: number, radius: number): Point => [
  Math.cos(angle) * radius,
  y,
  Math.sin(angle) * radius,
];

// Turn a profile around an arbitrary axis. The finish on each row belongs
// to the interval leading to it. All parts go into the parent model's batch.
type Profile = [distance: number, radius: number, finish: number];
export function turn(m: Model, origin: Point, axis: Point, profile: Profile[], sides = 24) {
  const up = new Vector3(...axis).normalize();
  const e = new Vector3(0, 0, 1);
  if (Math.abs(up.z) > 0.98) e.set(1, 0, 0);
  const x = e.cross(up).normalize(),
    z = new Vector3().crossVectors(up, x);
  let previous: Point[] = [];
  for (const [d, r, tint] of profile) {
    const circle: Point[] = [];
    for (let j = 0; j < sides; j++) {
      const a = (j * tau) / sides,
        u = Math.cos(a) * r,
        v = Math.sin(a) * r;
      circle.push([
        origin[0] + up.x * d + u * x.x + v * z.x,
        origin[1] + up.y * d + u * x.y + v * z.y,
        origin[2] + up.z * d + u * x.z + v * z.z,
      ]);
    }
    if (previous.length)
      for (let j = 0; j < sides; j++) {
        const k = (j + 1) % sides;
        m.quad(previous[j], previous[k], circle[k], circle[j], tint);
      }
    previous = circle;
  }
}
export function lathe(m: Model, profile: Profile[], sides = 72) {
  turn(m, [0, 0, 0], [0, 1, 0], profile, sides);
}
export function railings(m: Model, y: number, r: number, h: number, n: number) {
  for (let i = 0; i < n; i++) {
    const a = (tau * i) / n,
      b = (tau * (i + 1)) / n;
    m.beam(round(a, y, r), round(a, y + h, r), 0.028, edge);
    m.beam(round(a, y, r), round(a, y + 0.09, r), 0.064, steel);
    for (const level of [0.44, 1]) {
      m.beam(
        round(a, y + h * level, r),
        round(b, y + h * level, r),
        level === 1 ? 0.032 : 0.016,
        level === 1 ? gilded : edge,
      );
    }
  }
}

// Radial sash with a splayed sill, recessed pane, mullions and lintel.
// Flat back panes keep their light inside the frame as the viewpoint moves.
export function sash(
  m: Model,
  a: number,
  r: number,
  y: number,
  w: number,
  h: number,
  color: number,
  taper = 0,
) {
  const ca = Math.cos(a),
    sa = Math.sin(a);
  const pt = (x: number, v: number, z = 0): Point => [
    ca * (r + z - v * taper) - sa * x,
    y + v,
    sa * (r + z - v * taper) + ca * x,
  ];
  const s = w * 0.5;
  m.quad(pt(-s, 0), pt(s, 0), pt(s, h), pt(-s, h), color);
  for (const x of [-s, 0, s]) m.beam(pt(x, -0.016, 0.023), pt(x, h + 0.034, 0.023), x ? 0.052 : 0.017, steel);
  for (const t of [0, 0.66, 1])
    m.beam(pt(-s - 0.024, t * h, 0.021), pt(s + 0.024, t * h, 0.021), t === 0.66 ? 0.021 : 0.05, steel);
  m.beam(pt(-s - 0.067, -0.046, 0.045), pt(s + 0.067, -0.046, 0.045), 0.072, edge, 0.14);
  m.beam(pt(-s - 0.067, h + 0.054, 0.026), pt(s + 0.067, h + 0.054, 0.026), 0.067, gilded, 0.1);
  if (color === lamp) m.light(pt(0, h * 0.57, 0.052), 1.23, 0.29);
}

export function jetty(m: Model) {
  // A stair down to the water and a rope handrail on both sides.
  for (let i = 0; i < 15; i++) {
    const z = 3.47 + i * 0.21,
      h = Math.max(0.32, 0.68 - i * 0.065);
    m.beam([-0.64, h, z], [0.64, h, z], 0.116, i % 3 ? 0x845846 : 0x614439, 0.203);
    for (const s of [-1, 1]) {
      const x = s * 0.55;
      const rope = (j: number): Point => [
        x,
        0.68 + Math.max(0.32, 0.68 - j * 0.065) - 0.12 * Math.sin((Math.PI * (j % 4)) / 4),
        3.47 + j * 0.21,
      ];
      if (i % 4 === 0) {
        m.beam([x, -0.42, z], rope(i), 0.093, 0x392e2b);
        const cap = rope(i);
        turn(
          m,
          cap,
          [0, 1, 0],
          [
            [0, 0.078, steel],
            [0.06, 0.078, gilded],
            [0.06, 0, steel],
          ],
          10,
        );
        if (i === 12) {
          turn(
            m,
            cap,
            [0, 1, 0],
            [
              [0.06, 0.059, steel],
              [0.238, 0.059, lamp],
              [0.24, 0.088, steel],
              [0.33, 0, steel],
            ],
            10,
          );
          m.light([x, cap[1] + 0.15, z + 0.066], 2.85);
        }
      }
      if (i < 12) m.beam(rope(i), rope(i + 1), 0.027, 0xbba676);
    }
  }
}
