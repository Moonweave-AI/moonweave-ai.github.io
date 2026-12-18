import { Group } from "three";
import { Model, type Point } from "./models";
import { edge, gilded, steel, turn } from "./foundry";
import type { State } from "./world";

const ivory = 0xb5ac9d,
  oxblood = 0x953328,
  iron = 0x363942,
  rubber = 0x101929;
const light = 0xffe5a7;

// In carriage coordinates +Z runs along the aisle towards the couplings.
// Compartments share the exact same mullions as the outside of the car.
function shell() {
  const m = new Model();
  const side: Point[] = [
    [0.307, 0, 0],
    [0.321, 0.027, 0],
    [0.321, 0.161, 0],
    [0.319, 0.186, 0],
    [0.32, 0.366, 0],
    [0.32, 0.392, 0],
    [0.315, 0.417, 0],
    [0.306, 0.434, 0],
    [0.288, 0.45, 0],
    [0.268, 0.459, 0],
    [0.23, 0.466, 0],
    [0.16, 0.472, 0],
    [0, 0.479, 0],
  ];
  for (const s of [-1, 1]) {
    const edgeAt = (i: number, z: number): Point => [s * side[i][0], side[i][1], z];
    for (let j = 0; j < side.length - 1; j++) {
      if (j === 3) continue;
      m.quad(
        edgeAt(j, -0.31),
        edgeAt(j, 3.07),
        edgeAt(j + 1, 3.07),
        edgeAt(j + 1, -0.31),
        j === 0 ? iron : j < 3 ? oxblood : j < 7 ? ivory : edge,
      );
    }
    for (let i = 0; i < 7; i++) {
      const y = 0.044 + i * 0.016;
      m.beam([s * 0.324, y, -0.28], [s * 0.324, y, 3.055], 0.008, i === 6 ? ivory : 0x985246, 0.007);
    }
    for (const y of [0.017, 0.18, 0.37, 0.411])
      m.beam([s * 0.322, y, -0.31], [s * 0.322, y, 3.07], 0.009, y === 0.18 ? gilded : edge);
    for (let i = 0; i < 10; i++) {
      const z = -0.31 + i * 0.338,
        end = z + 0.338;
      const door = i === 1 || i === 8;
      const a = z + (door ? 0.06 : 0.039),
        b = end - (door ? 0.06 : 0.039);
      for (const [lo, hi] of [
        [z, a],
        [b, end],
      ]) {
        m.beam([s * 0.31, 0.181, lo], [s * 0.31, 0.181, hi], 0.201, ivory, 0.025);
      }
      for (const x of [a, b]) m.beam([s * 0.311, 0.178, x], [s * 0.311, 0.378, x], 0.027, rubber, 0.014);
      for (const h of [0.186, 0.361]) {
        m.beam([s * 0.31, h, a], [s * 0.31, h, b], 0.023, rubber, 0.024);
        m.beam([s * 0.324, h, a], [s * 0.324, h, b], 0.005, edge);
      }
      for (const u of [a, b])
        for (const y of [0.19, 0.36]) {
          m.beam(
            [s * 0.314, y + (y < 0.22 ? 0.024 : -0.024), u],
            [s * 0.314, y, u + (u === a ? 0.026 : -0.026)],
            0.022,
            rubber,
            0.018,
          );
        }
      if (door) {
        for (const u of [z, z + 0.169, end]) {
          m.beam([s * 0.321, 0.017, u], [s * 0.321, 0.404, u], 0.017, steel);
          m.beam([s * 0.331, 0.017, u], [s * 0.331, 0.404, u], 0.006, edge);
        }
        for (const y of [0.097, 0.146])
          m.beam([s * 0.298, y, z + 0.211], [s * 0.298, y, z + 0.261], 0.007, gilded);
        m.beam([s * 0.322, 0.027, z], [s * 0.322, 0.027, end], 0.036, edge, 0.049);
      }
      for (let k = 0; k < 3; k++) {
        const y = 0.389,
          z1 = z + 0.04 + 0.113 * k;
        m.beam([s * 0.322, y, z1], [s * 0.329, y, z1], 0.005, iron);
      }
    }
    for (let j = 0; j < 38; j++) {
      const z = -0.28 + 0.089 * j;
      m.beam([0, 0.479, z], [s * 0.259, 0.466, z], 0.004, steel);
    }
  }
  for (const z of [0.21, 1.31, 2.42]) {
    m.beam([-0.205, 0.486, z], [0.205, 0.486, z], 0.067, edge, 0.49);
    for (let i = 0; i < 16; i++)
      m.beam([-0.16, 0.521, z - 0.218 + 0.028 * i], [0.16, 0.521, z - 0.218 + 0.028 * i], 0.009, iron);
  }
  // Pilot, tail bulkhead, end windows, bellows and buffers.
  for (const z of [-0.31, 3.07]) {
    for (const h of [0.05, 0.14, 0.379, 0.413])
      m.beam([-0.31, h, z], [0.31, h, z], h < 0.16 ? 0.093 : 0.048, h < 0.16 ? oxblood : 0x867c72, 0.015);
    for (const s of [-1, 1]) {
      m.beam([s * 0.292, 0.166, z], [s * 0.292, 0.4, z], 0.051, ivory, 0.018);
      m.beam([s * 0.274, 0.166, z], [s * 0.274, 0.369, z], 0.011, iron);
      turn(
        m,
        [s * 0.223, 0.109, z],
        [0, 0, Math.sign(z)],
        [
          [0, 0.036, steel],
          [0.012, 0.037, edge],
          [0.022, 0.031, gilded],
          [0.024, 0, z < 0 ? light : oxblood],
        ],
        16,
      );
      if (z < 0) m.light([s * 0.223, 0.109, z - 0.032], 0.86);
    }
    m.beam([-0.318, -0.004, z], [0.318, -0.004, z], 0.032, iron, 0.056);
  }
  for (let i = 0; i < 9; i++)
    m.beam(
      [-0.145, 0.199, 3.086 + i * 0.012],
      [0.145, 0.199, 3.086 + i * 0.012],
      0.35,
      i % 2 ? rubber : iron,
      0.013,
    );
  m.beam([0, -0.005, -0.31], [0, -0.005, 3.07], 0.024, iron, 0.613);
  m.beam([0, -0.046, 0.77], [0, -0.046, 2.01], 0.089, iron, 0.424);
  for (const bogie of [0.184, 2.58]) {
    m.beam([0, -0.043, bogie - 0.336], [0, -0.043, bogie + 0.336], 0.063, iron, 0.433);
    for (const z of [bogie - 0.202, bogie + 0.202]) {
      turn(
        m,
        [-0.245, -0.058, z],
        [1, 0, 0],
        [
          [0, 0.028, edge],
          [0.49, 0.028, iron],
        ],
        10,
      );
      for (const s of [-1, 1]) {
        turn(
          m,
          [s * 0.154, -0.057, z],
          [s, 0, 0],
          [
            [0, 0.077, steel],
            [0.027, 0.072, edge],
            [0.066, 0.072, iron],
            [0.069, 0.044, steel],
            [0.079, 0.021, edge],
            [0.08, 0, iron],
          ],
          20,
        );
        for (let j = 0; j < 5; j++)
          m.beam(
            [s * 0.254, -0.089 + j * 0.012, z - 0.061],
            [s * 0.254, -0.089 + j * 0.012, z + 0.061],
            0.008,
            edge,
            0.013,
          );
      }
    }
  }
  return m;
}

// A rounded piping profile catches a narrow rim of afternoon light even
// when the rest of the seat is in shade.
function bench(m: Model, s: number, z: number) {
  const cover = [
    [0.273, 0.306],
    [0.26, 0.307],
    [0.251, 0.301],
    [0.246, 0.293],
    [0.235, 0.176],
    [0.231, 0.164],
    [0.216, 0.153],
    [0.136, 0.148],
    [0.122, 0.145],
    [0.116, 0.137],
    [0.115, 0.125],
    [0.119, 0.11],
    [0.13, 0.105],
    [0.278, 0.105],
  ];
  for (let seat = 0; seat < 3; seat++) {
    const a = z + seat * 0.224,
      b = a + 0.218;
    const pt = (i: number, w: number): Point => [s * cover[i][0], cover[i][1], w];
    for (let i = 0; i < cover.length - 1; i++) {
      m.quad(pt(i, a), pt(i + 1, a), pt(i + 1, b), pt(i, b), i > 11 ? iron : 0x804535);
      for (const u of [a, b]) {
        m.tri(pt(i, u), pt(i + 1, u), [s * 0.257, 0.136, u], 0x643c30);
        if (i < 12) m.beam(pt(i, u), pt(i + 1, u), 0.0027, 0xbc8d65);
      }
    }
    for (let j = 0; j < 8; j++)
      m.beam([s * 0.118, 0.14, a + j * 0.026], [s * 0.118, 0.14, a + j * 0.026 + 0.015], 0.00095, ivory);
    for (const y of [0.191, 0.262])
      m.beam([s * 0.231, y, a + 0.11], [s * 0.246, y, a + 0.11], 0.007, 0x5a2f29);
  }
  for (const u of [z + 0.035, z + 0.636]) {
    m.beam([s * 0.21, 0.012, u], [s * 0.21, 0.129, u], 0.021, edge);
    m.beam([s * 0.133, 0.017, u], [s * 0.278, 0.017, u], 0.016, iron, 0.038);
  }
  m.beam([s * 0.144, 0.096, z], [s * 0.144, 0.096, z + 0.666], 0.014, edge);
}

function interior(state: State) {
  const m = new Model();
  m.beam([0, 0.003, -0.295], [0, 0.003, 3.068], 0.017, 0x3a464d, 0.61);
  for (const s of [-1, 1]) {
    const x = s * 0.292;
    for (const y of [0.146, 0.383]) m.beam([x, y, -0.29], [x, y, 3.05], 0.066, steel, 0.029);
    m.beam([x, 0.076, -0.29], [x, 0.076, 3.05], 0.148, 0x536374, 0.019);
    for (const z of [0.399, 1.181, 1.958]) bench(m, s, z);
    for (const z of [0.355, 1.115, 1.897, 2.679]) {
      turn(
        m,
        [s * 0.117, 0.008, z],
        [0, 1, 0],
        [
          [0, 0.019, edge],
          [0.009, 0.019, steel],
          [0.013, 0.006, edge],
          [0.437, 0.006, edge],
          [0.44, 0.013, steel],
        ],
        10,
      );
      m.beam([s * 0.117, 0.31, z], [s * 0.27, 0.33, z], 0.009, edge);
      for (const y of [0.084, 0.238, 0.302]) {
        m.beam([s * 0.117, y, z], [s * 0.137, y, z], 0.01, steel);
        m.beam([s * 0.121, y, z + 0.006], [s * 0.132, y, z + 0.006], 0.004, gilded);
      }
    }
    m.beam([s * 0.12, 0.379, -0.247], [s * 0.12, 0.379, 3.04], 0.011, edge);
    for (let k = 0; k < 10; k++) {
      const z = 0.287 + k * 0.277;
      for (const side of [-1, 1])
        m.beam([s * 0.12, 0.378, z], [s * 0.12, 0.326, z + side * 0.021], 0.005, 0x856044);
      m.beam([s * 0.12, 0.326, z - 0.021], [s * 0.12, 0.326, z + 0.021], 0.008, gilded);
    }
    for (let j = 0; j < 5; j++) {
      const z = 0.011 + j * 0.61;
      m.beam([s * 0.192, 0.433, z - 0.212], [s * 0.192, 0.433, z + 0.212], 0.024, iron, 0.067);
      m.beam([s * 0.192, 0.423, z - 0.195], [s * 0.192, 0.423, z + 0.195], 0.009, light, 0.041);
      for (const u of [z - 0.242, z + 0.242])
        m.beam([s * 0.119, 0.38, u], [s * 0.119, 0.454, u], 0.008, steel);
    }
    m.beam([s * 0.083, 0.431, -0.284], [s * 0.083, 0.431, 3.057], 0.036, steel, 0.019);
  }
  m.beam([0, 0.45, -0.28], [0, 0.45, 3.057], 0.02, 0x536374, 0.584);
  m.beam([0, 0.189, 3.04], [0, 0.189, 3.07], 0.362, steel, 0.59);
  return m.build(state, "coach");
}

export function express(state: State) {
  const train = new Group();
  const body = shell().build(state, "coach");
  const driver = new Group();
  driver.position.set(1.52, 1.795, 0);
  driver.rotation.y = -Math.PI / 2;
  driver.add(body);
  const saloon = interior(state);
  driver.add(saloon);
  const partitions = new Model();
  for (const s of [-1, 1])
    for (const z of [0.355, 1.115, 1.897, 2.679])
      partitions.quad(
        [s * 0.126, 0.13, z],
        [s * 0.275, 0.13, z],
        [s * 0.275, 0.316, z],
        [s * 0.126, 0.302, z],
        edge,
      );
  const glass = partitions.build(state, "glazing");
  saloon.add(glass);
  for (let i = 1; i < 4; i++) {
    const next = body.clone();
    next.position.z = i * 3.514;
    driver.add(next);
  }
  train.add(driver);
  return { train, saloon };
}
