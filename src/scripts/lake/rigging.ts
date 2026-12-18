import { Vector3 } from "three";
import { turn, tau, gilded, steel } from "./foundry";
import type { Model, Point } from "./models";

// Parallel transport along a line of fibre. The winding advances per unit
// length, so a knot and the adjoining hawser have the same twist pitch.
function rope(m: Model, curve: (u: number) => Point, n: number, r: number, ply = 1) {
  let normal = new Vector3(0, 0, 1),
    past: Point[][] = [],
    length = 0;
  const sides = ply === 1 ? 6 : 5;
  for (let i = 0; i <= n; i++) {
    const centre = new Vector3(...curve(i / n));
    const prev = new Vector3(...curve(Math.max(0, (i - 1) / n)));
    const tangent = new Vector3(...curve(Math.min(1, (i + 1) / n))).sub(prev).normalize();
    if (Math.abs(normal.dot(tangent)) > 0.998) normal.set(0, 1, 0);
    const cross = new Vector3().crossVectors(tangent, normal).normalize();
    normal = new Vector3().crossVectors(cross, tangent).normalize();
    length += centre.distanceTo(prev);
    const rings: Point[][] = [];
    for (let k = 0; k < ply; k++) {
      const ring: Point[] = [];
      const phase = (k * tau) / ply + (length / r) * 0.65;
      for (let j = 0; j < sides; j++) {
        const a = (tau * j) / sides;
        const dx = ply === 1 ? Math.cos(a) : 0.52 * Math.cos(a) + 0.52 * Math.cos(phase);
        const dy = ply === 1 ? Math.sin(a) : 0.52 * Math.sin(a) + 0.52 * Math.sin(phase);
        ring.push(
          centre
            .clone()
            .addScaledVector(normal, r * dx)
            .addScaledVector(cross, r * dy)
            .toArray(),
        );
      }
      if (i)
        for (let j = 0; j < sides; j++) {
          const next = (j + 1) % sides;
          m.quad(past[k][j], past[k][next], ring[next], ring[j], [0xb29469, 0x806047, 0x947451][k]);
        }
      rings.push(ring);
    }
    past = rings;
  }
}

export function rigging(m: Model, small: boolean) {
  const teak = 0x8f542e;
  // Stern transom, cap rail, rudder shoe and a pair of pintles.
  m.quad(
    [-1.083, 0.31, -0.067],
    [-1.083, 0.31, 0.067],
    [-0.946, -0.11, 0.027],
    [-0.946, -0.11, -0.027],
    teak,
  );
  m.beam([-1.134, 0.344, -0.083], [-1.134, 0.344, 0.083], 0.041, teak);
  m.beam([-1.106, 0.309, 0], [-1.074, -0.127, 0], 0.074, teak, 0.056);
  for (const h of [0.089, 0.215]) {
    m.beam([-1.148, h, 0], [-0.98, h, 0], 0.021, steel, 0.073);
    turn(
      m,
      [-1.116, h - 0.022, 0],
      [0, 1, 0],
      [
        [0, 0.017, gilded],
        [0.044, 0.017, gilded],
      ],
      12,
    );
  }
  for (const s of [-1, 1]) {
    // Belaying pins and the locker hatch. The caulking is recessed between boards.
    for (let j = 0; j < 8; j++) {
      const z = s * (0.016 + 0.029 * j);
      m.beam([-0.464, 0.379, z], [0.343, 0.379, z], 0.01, j % 3 ? 0x935b38 : 0x815039, 0.0274);
      for (const x of [-0.441, 0.322]) m.beam([x, 0.383, z], [x, 0.385, z], 0.0043, steel);
    }
    m.beam([-0.46, 0.235, s * 0.184], [-0.46, 0.365, s * 0.184], 0.018, gilded);
    for (let i = 0; i < 4; i++) {
      const x = -0.43 + 0.235 * i;
      turn(
        m,
        [x, 0.212, s * 0.273],
        [0, 1, 0],
        [
          [0, 0.01, gilded],
          [0.015, 0.01, steel],
          [0.048, 0.006, teak],
          [0.061, 0.008, gilded],
          [0.068, 0, teak],
        ],
        10,
      );
    }
    // The main stays run through a laced block, then return to the shroud.
    const curve = (u: number): Point => [
      -0.58 + 0.58 * u,
      0.282 + 1.5 * u - 0.083 * u * (1 - u),
      s * (0.172 * (1 - u) + 0.019),
    ];
    rope(m, curve, small ? 24 : 100, 0.0046, small ? 1 : 3);
    turn(
      m,
      [-0.571, 0.277, s * 0.18],
      [0, 0, s],
      [
        [0, 0.031, teak],
        [0.009, 0.027, steel],
        [0.017, 0.03, teak],
        [0.023, 0, gilded],
      ],
      18,
    );
    for (let j = 0; j < 3; j++)
      m.beam([-0.586 + j * 0.015, 0.25, s * 0.198], [-0.566 + j * 0.015, 0.309, s * 0.198], 0.004, 0xcaaf82);
    // The loose ratlines hang lower in the centre. Both ends terminate
    // on a stay. Adjacent rows share the same knot coordinates.
    const node = (u: number, v: number): Point => [
      -0.579 * (1 - u) * (1 - v),
      0.292 + v * 0.73 - 0.089 * Math.sin(u * Math.PI) * (1 - v),
      s * (0.195 - 0.092 * v + 0.035 * Math.sin(u * Math.PI)),
    ];
    for (let i = 0; i <= 9; i++) rope(m, (u) => node(u, i / 9), 16, 0.00185);
    for (let j = 0; j <= 7; j++) rope(m, (u) => node(j / 7, u), 14, 0.00174);
    for (let i = 0; i < 6; i++) {
      const z = s * (0.149 - 0.015 * i);
      m.beam([0.555, 0.276, z], [0.855, 0.317, z * 0.49], 0.014, teak, 0.012);
    }
  }
  // Mooring coil over the forward hatch.
  rope(
    m,
    (t) => [0.181 + 0.104 * Math.cos(tau * 4 * t), 0.392 + 0.034 * t, 0.055 + 0.088 * Math.sin(tau * 4 * t)],
    small ? 70 : 242,
    0.0064,
    small ? 1 : 3,
  );
  // A staved drum behind the coaming with a raised lid and hammered hoops.
  const c: Point = [-0.571, 0.238, -0.079];
  turn(
    m,
    c,
    [0, 1, 0],
    [
      [0, 0.069, teak],
      [0.008, 0.071, steel],
      [0.021, 0.072, teak],
      [0.063, 0.079, teak],
      [0.074, 0.081, steel],
      [0.085, 0.08, teak],
      [0.135, 0.071, teak],
      [0.143, 0.071, steel],
      [0.15, 0.064, teak],
      [0.144, 0.059, teak],
      [0.144, 0, teak],
    ],
    32,
  );
  for (let j = 0; j < 16; j++) {
    const a = (tau * j) / 16;
    const pt = (h: number, r: number): Point => [c[0] + r * Math.cos(a), c[1] + h, c[2] + r * Math.sin(a)];
    m.beam(pt(0.008, 0.071), pt(0.071, 0.081), 0.0017, 0x4e3426);
    m.beam(pt(0.071, 0.081), pt(0.145, 0.071), 0.0017, 0x4e3426);
  }
}
