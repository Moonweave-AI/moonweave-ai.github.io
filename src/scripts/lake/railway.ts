import { Group, Mesh, Points, type Vector3 } from "three";
import { Model, type Point } from "./models";
import { granite, spruce } from "./botany";
import { edge, gilded, lamp, steel } from "./foundry";
import { random, type State } from "./world";

// The rail head at y=1.666 meets the wheel tread (1.795 - .057 - .072).
export const track = { halfGauge: 0.185, height: 1.634, span: 12, radius: 148 };

function bed(m: Model) {
  const { halfGauge, span } = track;
  // Short paired lengths follow the centreline without cutting across sleepers.
  for (let j = 0; j < span; j++) {
    const beam = (x: number, y: number, w: number, color: number, depth = w) =>
      m.beam([x, y, -j], [x, y, -j - 1], w, color, depth);
    beam(0, -0.12, 0.138, 0x273046, 1.8);
    for (const side of [-1, 1]) {
      const x = side * halfGauge;
      beam(x, 0, 0.038, steel, 0.028);
      beam(x, 0.025, 0.014, 0xb7cadd, 0.037);
      beam(side * 0.63, 0.34, 0.03, gilded);
      beam(side * 0.63, 0.16, 0.016, edge);
      m.beam([side * 0.63, 0, -j], [side * 0.63, 0.36, -j], 0.031, steel);
    }
  }
  for (let j = 0; j < 54; j++) {
    const z = (-(j + 0.5) * span) / 54;
    m.beam([-0.35, -0.041, z], [0.35, -0.041, z], 0.054, 0x68483b, 0.098);
    for (const x of [-halfGauge, halfGauge])
      m.beam([x - 0.061, -0.012, z], [x + 0.061, -0.012, z], 0.009, edge, 0.053);
  }
}

// A continuous barrel vault with a recessed stone arch at each mouth.
// Local +Z faces the driver at the entrance. Both bores share the same bed.
function cutting() {
  const m = new Model();
  const rand = random(7107);
  const bore = (i: number, r: number, z: number): Point => [
    r * Math.cos((Math.PI * i) / 24),
    0.42 + r * Math.sin((Math.PI * i) / 24),
    z,
  ];
  for (let j = 0; j < 12; j++) {
    const z = -j;
    for (let i = 0; i < 24; i++) {
      m.quad(
        bore(i, 0.81, z),
        bore(i + 1, 0.81, z),
        bore(i + 1, 0.81, z - 1),
        bore(i, 0.81, z - 1),
        0x242a39,
      );
      if (!(j % 2)) m.beam(bore(i, 0.795, z - 0.18), bore(i + 1, 0.795, z - 0.18), 0.047, 0x50586c, 0.068);
    }
    for (const s of [-1, 1]) {
      m.beam([s * 0.864, 0.18, z], [s * 0.864, 0.18, z - 1], 0.52, 0x374152, 0.122);
      m.beam([s * 0.787, 0.41, z], [s * 0.787, 0.41, z - 1], 0.05, edge, 0.088);
      if (j % 2 === 0) {
        m.beam([s * 0.68, 0.773, z - 0.27], [s * 0.68, 0.773, z - 0.48], 0.055, lamp, 0.06);
        m.light([s * 0.65, 0.769, z - 0.25], 0.49);
      }
    }
  }
  for (const front of [true, false]) {
    const z = front ? 0 : -12,
      side = front ? 1 : -1;
    const masonry = [0x6c788c, 0x84909d, 0x9c9e9a, 0x606878];
    for (let i = 0; i < 24; i++) {
      const tint = masonry[Math.floor(rand() * 4)];
      m.quad(bore(i, 0.81, z), bore(i + 1, 0.81, z), bore(i + 1, 1.08, z), bore(i, 1.08, z), tint);
      m.quad(
        bore(i, 1.08, z),
        bore(i + 1, 1.08, z),
        bore(i + 1, 1.08, z - side * 1.6),
        bore(i, 1.08, z - side * 1.6),
        0x4a5160,
      );
      m.beam(bore(i, 0.83, z), bore(i + 1, 0.83, z), 0.047, edge);
      m.beam(bore(i, 1.07, z), bore(i + 1, 1.07, z), 0.042, steel);
      m.beam(bore(i, 0.83, z), bore(i, 1.07, z), 0.012, steel);
      const top = (n: number): Point => [bore(n, 1.08, z)[0], 1.92, z - 0.13 * side];
      m.quad(bore(i, 1.08, z), bore(i + 1, 1.08, z), top(i + 1), top(i), 0x485464);
    }
    m.beam([-1.72, 1.89, z], [1.72, 1.89, z], 0.135, edge, 0.33);
    m.beam([-0.42, 1.68, z], [0.42, 1.68, z], 0.198, steel, 0.21);
    m.beam([-0.26, 1.68, z + 0.12 * side], [0.26, 1.68, z + 0.12 * side], 0.027, gilded);
    for (const s of [-1, 1]) {
      m.beam([s * 0.946, -0.1, z - 0.32 * side], [s * 0.946, 0.42, z - 0.32 * side], 0.27, edge, 0.64);
      m.beam([s * 1.39, -1.96, z - 0.54 * side], [s * 1.39, 1.84, z - 0.54 * side], 0.64, 0x5e697a, 1.18);
      m.beam([s * 1.19, 0.71, z + 0.14 * side], [s * 1.19, 0.97, z + 0.14 * side], 0.117, lamp);
      m.light([s * 1.19, 0.84, z + 0.2 * side], 0.73);
    }
  }
  // Raised ground joins the vault crown. Keep every rock outside the bore.
  for (let j = 0; j < 12; j++) {
    const z = -j - 0.5;
    const ridge = 1.98 + 1.73 * Math.sin((-z * Math.PI) / 12);
    m.beam([0, 1.74, z + 0.5], [0, 1.74, z - 0.5], 0.93, 0x363d49, 3.35);
    granite(m, [0, ridge * 0.47 + 1.18, z], [1.82, ridge * 0.43, 0.73], rand);
    for (const s of [-1, 1]) {
      m.beam([s * 2.32, -0.2, z + 0.5], [s * 2.32, -0.2, z - 0.5], 4.37, 0x38445b, 2.48);
      for (let i = 0; i < 4; i++) {
        const x = 1.98 + i * 1.68;
        const top = ridge * (1.19 - i * 0.21) + rand() * 0.72;
        const w = i === 0 ? 0.71 : 1.5;
        granite(m, [s * x, 0.31, z], [w, top, 0.94], rand);
        if ((i + j) % 2 === 0) spruce(m, [s * x, top * 0.7, z], 0.94 + rand() * 1.54, rand, 0);
      }
    }
  }
  return m;
}

// Bend the actual track, sleepers, tower feet and the light positions onto
// the same arc once. Every join therefore has identical position and tangent.
function curve(group: Group) {
  group.traverse((child) => {
    if (!(child instanceof Mesh || child instanceof Points)) return;
    const points = child.geometry.getAttribute("position");
    for (let i = 0; i < points.count; i++) {
      const a = -points.getZ(i) / track.radius,
        r = track.radius - points.getX(i);
      points.setXYZ(i, track.radius - r * Math.cos(a), points.getY(i), -r * Math.sin(a));
    }
    child.geometry.computeBoundingSphere();
  });
  return group;
}

export function railRun(truss: Model, state: State) {
  const tunnel = cutting();
  bed(truss);
  bed(tunnel);
  const bridge = curve(truss.build(state)),
    bore = curve(tunnel.build(state));
  // Two suspension spans and one passage under the wooded headland.
  // Only the transforms change. Recycle well behind the last visible window.
  const spans = Array.from({ length: 12 }, (_, i) => {
    const part = i % 3 === 2 ? bore : bridge;
    return i === 0 || i === 2 ? part : part.clone();
  });
  const group = new Group();
  group.add(...spans);
  return {
    group,
    move(position: Vector3, scale: number, metres: number) {
      group.position.copy(position);
      group.position.y -= (2.06 - track.height) * scale;
      group.scale.setScalar(scale);
      const period = track.span * spans.length;
      for (let i = 0; i < spans.length; i++) {
        const distance = ((((i * track.span - metres + 36) % period) + period) % period) - 36;
        const angle = distance / track.radius;
        const part = spans[i];
        part.rotation.y = -angle;
        part.position.set(track.radius * (1 - Math.cos(angle)), 0, -track.radius * Math.sin(angle));
        part.visible = distance > -27 && distance < 69;
      }
    },
  };
}
