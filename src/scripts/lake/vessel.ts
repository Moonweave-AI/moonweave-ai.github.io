import { rigging } from "./rigging";
import { Model, type Point } from "./models";
import { turn } from "./foundry";
import type { State } from "./world";

export function boat(state: State, small: boolean) {
  const m = new Model(),
    wood = 0x684635,
    brass = 0xd9a76c,
    line = 0x9c9888;
  const hull = [0x3c2b25, 0x643d22, 0x9c6339, 0xa67347, 0x2f5178, 0x28537b, 0x33567b, 0xa77549];
  const runs = small ? 32 : 64;
  // Plank positions are shared at the stem and stern. Rounded bilges meet
  // the keel below water. The toe rail follows the sheer, not a flat box.
  for (const s of [-1, 1]) {
    const plank = (j: number, t: number): Point => {
      const u = j / runs,
        end = Math.abs(2 * u - 1);
      return [
        (u - 0.5) * (1.83 + 0.44 * t),
        -0.167 + t * (0.38 + 0.138 * end ** 2.3),
        s * 0.317 * Math.sin(u * Math.PI) ** 0.78 * (0.25 + 0.75 * Math.sin(t * 1.63)),
      ];
    };
    for (let j = 0; j < runs; j++) {
      for (let k = 0; k < hull.length; k++) {
        const a = k / hull.length,
          b = (k + 1) / hull.length;
        if (k > 2)
          m.beam(
            plank(j, a),
            plank(j + 1, a),
            k === 4 || k === 7 ? 0.012 : 0.003,
            k === 4 || k === 7 ? 0xd7c3a1 : 0x252028,
          );
        m.quad(plank(j, a), plank(j, b), plank(j + 1, b), plank(j + 1, a), hull[k]);
      }
      const p = plank(j, 1),
        q = plank(j + 1, 1);
      m.quad(p, q, [q[0], q[1], 0], [p[0], p[1], 0], j % 3 ? 0x89664c : wood);
      m.beam(p, q, 0.018, 0xf1c589);
      m.beam(plank(j, 0.67), plank(j + 1, 0.67), 0.012, brass);
      if (j % (runs / 8) === 0) {
        const above = (n: number): Point => {
          const [x, y, z] = plank(n, 1);
          return [x, y + 0.104, z];
        };
        m.beam(p, above(j), 0.012, brass);
        m.beam(above(j), above(j + runs / 8), 0.007, line);
      }
    }
    // The mainsail and the smaller headsail have different camber, a curved
    // foot and a rolled hem. The battens follow the cloth at every station.
    // Leave standing headroom over the helm. The jib is set a little lower
    // but still clears the helmsman's sightline at the horizon.
    const boom = s > 0 ? 0.795 : 0.936;
    const sail = (u: number, v: number): Point => {
      const foot = (s > 0 ? 0.91 : 0.99) * (1 - v);
      const curve = Math.sin(Math.PI * u);
      return [
        s * (0.038 + foot * (u + 0.059 * Math.sin(Math.PI * v) * u)),
        boom + v * ((s > 0 ? 2.08 : 2.28) - boom) + (0.041 * curve + 0.071 * u) * (1 - v),
        (0.2 * curve + s * 0.125 * u + 0.012 * Math.sin(19 * u + v * 4) * curve) * (1 - v),
      ];
    };
    for (let j = 0; j < 18; j++)
      for (let k = 0; k < 18; k++) {
        const a = j / 18,
          b = (j + 1) / 18,
          u = k / 18,
          v = (k + 1) / 18;
        m.quad(sail(a, u), sail(b, u), sail(b, v), sail(a, v), s === 1 ? 0xa0c4e5 : 0xe2edff);
        if (k % 3 === 0) m.beam(sail(a, u), sail(b, u), 0.006, 0x8eaccc);
        if (j === 17) m.beam(sail(b, u), sail(b, v), 0.011, 0xd8ebfc);
      }
    m.beam([0, boom - 0.012, 0], sail(1, 0), 0.023, wood);
    m.beam([0, 2.32, 0], [s * 1.127, 0.351, 0], 0.009, line);

    m.beam([-0.43, 0.225, s * 0.17], [0.263, 0.225, s * 0.17], 0.241, wood, 0.064);
    m.beam([-0.436, 0.333, s * 0.195], [0.272, 0.333, s * 0.195], 0.018, brass, 0.031);
    m.beam([-0.436, 0.228, s * 0.195], [0.272, 0.228, s * 0.195], 0.016, brass, 0.031);
    for (const x of [-0.74, 0.606]) {
      const p: Point = [x, 0.264, s * 0.107];
      turn(
        m,
        p,
        [0, 1, 0],
        [
          [0, 0.054, wood],
          [0.051, 0.051, wood],
          [0.055, 0.059, brass],
          [0.066, 0, brass],
        ],
        12,
      );
      m.beam([x - 0.063, 0.342, s * 0.107], [x + 0.063, 0.342, s * 0.107], 0.012, brass);
    }
    for (let i = 0; i < 10; i++) {
      const v = i / 10;
      const cord = (u: number): Point => [
        s * (0.012 + u * (s < 0 ? 0.68 : 0.78)),
        1.72 * (1 - u) + 0.29 * u - 0.045 * Math.sin(Math.PI * u),
        (s < 0 ? -0.168 : 0.11) * u,
      ];
      m.beam(cord(v), cord(v + 0.1), 0.0039, line);
    }
    for (let i = 0; i < 3; i++) {
      const x = -0.389 + i * 0.204;
      m.beam([x, 0.279, s * 0.202], [x + 0.134, 0.279, s * 0.202], 0.061, 0xffb96b, 0.008);
    }
  }
  m.beam([-0.47, 0.354, 0], [0.34, 0.354, 0], 0.043, 0x9c7858, 0.48);
  turn(
    m,
    [0, 0.14, 0],
    [0, 1, 0],
    [
      [0, 0.033, wood],
      [0.33, 0.033, wood],
      [0.36, 0.027, brass],
      [2.36, 0.014, 0x9a7047],
      [2.38, 0, brass],
    ],
    14,
  );
  turn(
    m,
    [-0.27, 0.368, 0.19],
    [0, 1, 0],
    [
      [0, 0.042, wood],
      [0.029, 0.042, brass],
      [0.094, 0.039, 0xffc580],
      [0.105, 0.055, wood],
      [0.146, 0, brass],
    ],
    12,
  );
  for (let i = 0; i < 8; i++) {
    const y = 0.618 + i * 0.142;
    m.beam([-0.027, y, 0], [0.027, y, 0.013], 0.009, brass);
    for (const a of [-0.012, 0.014]) m.beam([a, y, 0.02], [a, y + 0.145, 0.02], 0.003, line);
  }
  for (const y of [0.49, 1.3, 1.82, 2.31, 2.47]) m.beam([0, y, 0], [0, y + 0.025, 0], 0.05, brass);
  for (let k = 0; k < 12; k++) {
    const flag = (i: number, base: boolean): Point => [
      (-0.52 * i) / 12,
      2.49 - (0.13 * i) / 12 + 0.028 * Math.sin(i * 0.56) - (base ? 0.16 * (1 - i / 12) : 0),
      0.023 * Math.sin(0.71 * i),
    ];
    m.quad(flag(k, false), flag(k, true), flag(k + 1, true), flag(k + 1, false), 0xffae53);
  }
  m.light([-0.27, 0.425, 0.23], 1.2, 0.18);
  m.light([0.07, 0.28, 0.226], 0.69, 0.14);
  m.light([0, 2.5, 0.02], 0.56);
  rigging(m, small);
  return m.build(state, "sail");
}
