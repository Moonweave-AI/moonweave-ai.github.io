import { Group, Vector3, type Object3D, type Scene } from "three";
import { railRun } from "./railway";
import { Model, type Point } from "./models";
import { edge, gilded, lamp, steel, tau, turn } from "./foundry";
import type { State } from "./world";

// Everything in front of the eye is world geometry. Each seat, its controls
// and its sight line share one moving parent, in the same units as the shore.
function helm(state: State) {
  const model = new Model();
  const rim = (a: number, r: number): Point => [r * Math.cos(a), r * Math.sin(a), 0];
  // A turned handrim, two brass inlays, eight through bolts and a keyed hub.
  for (let i = 0; i < 128; i++) {
    const a = (tau * i) / 128,
      b = a + tau / 128;
    const bead = (v: number, j: number): Point => [
      0.108 * Math.cos(v) + 0.01 * Math.cos(v) * Math.cos((tau * j) / 20),
      0.108 * Math.sin(v) + 0.01 * Math.sin(v) * Math.cos((tau * j) / 20),
      0.011 * Math.sin((tau * j) / 20),
    ];
    for (let j = 0; j < 20; j++)
      model.quad(
        bead(a, j),
        bead(a, j + 1),
        bead(b, j + 1),
        bead(b, j),
        j === 3 || j === 7 ? 0xd69756 : j < 5 ? 0x964c29 : 0x6d3825,
      );
    if (i % 16 === 0) {
      const centre = rim(a, 0.108);
      turn(
        model,
        centre,
        [0, 0, 1],
        [
          [0.009, 0.004, gilded],
          [0.012, 0.0034, edge],
          [0.013, 0, lamp],
        ],
        10,
      );
      turn(
        model,
        [0, 0, 0],
        rim(a, 1),
        [
          [0.012, 0.008, gilded],
          [0.044, 0.005, 0x905730],
          [0.083, 0.009, 0x774123],
          [0.115, 0.006, gilded],
          [0.133, 0.006, 0xac6c45],
          [0.14, 0.009, gilded],
          [0.145, 0, gilded],
        ],
        10,
      );
    }
  }
  turn(
    model,
    [0, 0, 0],
    [0, 0, 1],
    [
      [-0.03, 0.019, steel],
      [0.01, 0.025, gilded],
      [0.014, 0.019, edge],
      [0.015, 0, lamp],
    ],
  );
  for (let j = 0; j < 8; j++) {
    const origin = rim((tau * j) / 8, 0.019);
    turn(
      model,
      origin,
      [0, 0, 1],
      [
        [0.013, 0.0024, steel],
        [0.016, 0.002, gilded],
        [0.016, 0, edge],
      ],
      6,
    );
  }
  turn(
    model,
    [0, 0, 0.014],
    [0, 0, 1],
    [
      [0, 0.012, gilded],
      [0.003, 0.012, gilded],
      [0.004, 0, steel],
    ],
  );
  return model.build(state);
}

function instrument(m: Model, x: number, y: number, z: number, r: number, state: State) {
  turn(
    m,
    [x, y, z],
    [0, 0, 1],
    [
      [0, r, steel],
      [0.008, r, gilded],
      [0.01, r * 0.9, gilded],
      [0.01, 0, 0x132536],
    ],
    32,
  );
  const tick = (n: number, l: number): Point => [x + Math.cos(n) * l * r, y + Math.sin(n) * l * r, z + 0.011];
  for (let j = 0; j <= 24; j++) {
    const a = 3.85 - j * 0.19;
    m.beam(tick(a, j % 4 ? 0.74 : 0.59), tick(a, 0.85), r * 0.035, j > 20 ? 0xfe7551 : lamp);
  }
  for (const side of [-1, 1]) {
    turn(
      m,
      [x + side * r * 0.91, y - r * 0.875, z],
      [0, 0, 1],
      [
        [0, 0.0029, steel],
        [0.002, 0.00235, edge],
        [0.002, 0, gilded],
      ],
      8,
    );
  }
  const hand = new Model();
  hand.tri([-0.006, 0, 0], [0.002, 0.0018, 0], [r * 0.857, 0, 0], 0xff7040);
  hand.tri([-0.006, 0, 0], [0.002, -0.0018, 0], [r * 0.857, 0, 0], 0xf77d4f);
  turn(
    hand,
    [0, 0, 0],
    [0, 0, 1],
    [
      [0, 0.0031, gilded],
      [0.001, 0.0031, edge],
      [0.001, 0, lamp],
    ],
    16,
  );
  const needle = hand.build(state);
  needle.position.set(x, y, z + 0.012);
  return needle;
}

// The driver's console sits beyond the front axle. Repeat spans in the
// direction of travel. Recycle a span only after it is behind the cab.
function railway(state: State) {
  const controls = new Model(),
    truss = new Model();
  controls.beam([-0.44, -0.153, -0.31], [0.44, -0.153, -0.31], 0.15, steel, 0.09);
  controls.beam([-0.44, -0.081, -0.31], [0.44, -0.081, -0.31], 0.009, 0xd79c54, 0.094);
  const hands = [-0.077, 0, 0.077].map((x) =>
    instrument(controls, x, -0.123, -0.265, x === 0 ? 0.039 : 0.026, state),
  );
  for (const s of [-1, 1]) {
    for (const y of [-0.091, -0.145]) {
      controls.beam([0.118 * s, y, -0.264], [0.194 * s, y, -0.264], 0.002, edge, 0.002);
    }
    for (let i = 0; i < 5; i++) {
      const x = s * (0.124 + i * 0.015);
      turn(
        controls,
        [x, -0.105, -0.264],
        [0, 0, 1],
        [
          [0, 0.005, steel],
          [0.003, 0.005, edge],
          [0.004, 0, i === 4 ? 0xeb3921 : lamp],
        ],
        12,
      );
      turn(
        controls,
        [x, -0.128, -0.264],
        [0, 0, 1],
        [
          [0, 0.005, edge],
          [0.003, 0.005, steel],
          [0.005, 0, gilded],
        ],
        12,
      );
      controls.beam(
        [x, -0.128, -0.257],
        [x, -0.128 + (i === 1 || i === 2 ? 0.009 : -0.009), -0.247],
        0.004,
        edge,
      );
    }
  }
  for (const side of [-1, 1]) {
    const x = side * 0.223;
    controls.beam([x, -0.16, -0.31], [x, 0.21, -0.31], 0.02, steel, 0.029);
    controls.beam([x - side * 0.009, -0.16, -0.295], [x - side * 0.009, 0.21, -0.295], 0.003, gilded);
    controls.beam([x, -0.08, -0.32], [x * 0.65, 0.16, -0.32], 0.0025, edge);
    controls.beam([x * 0.65, 0.06, -0.322], [x * 0.65, 0.21, -0.322], 0.006, steel);
    for (let k = 0; k < 12; k++) {
      if (!(k % 3)) {
        truss.beam([side * 0.7, 0, -k], [side * 0.7, 1.3, -k], 0.04, steel);
        truss.beam([side * 0.7, 1.27, -k], [side * 0.52, 1.38, -k], 0.03, gilded);
        truss.beam([side * 0.52, 1.32, -k], [side * 0.52, 1.4, -k], 0.076, lamp);
        truss.light([side * 0.52, 1.37, -k + 0.076], 0.33, 0.32);
      }
    }
    const pin = (i: number): Point => [side * 0.84, 1.18 + 0.077 * (i - 6) ** 2, -i];
    for (let k = 0; k < 12; k++) {
      truss.beam(pin(k), pin(k + 1), 0.045, edge);
      truss.beam(pin(k), [side * 0.84, 0, -k], 0.015, gilded);
    }
    truss.beam([side * 0.84, -2, 0], [side * 0.84, 4.11, 0], 0.17, steel);
    truss.beam([side * 0.84, 3.09, 0], [side * 0.25, 3.72, 0], 0.097, edge);
  }
  controls.beam([-0.42, 0.155, -0.31], [0.42, 0.155, -0.31], 0.05, steel);
  truss.beam([-0.87, 3.75, 0], [0.87, 3.75, 0], 0.137, gilded);
  const run = railRun(truss, state);
  const desk = controls.build(state);
  desk.add(...hands);
  return { console: desk, run, hands };
}

function cableway(state: State) {
  const car = new Model(),
    support = new Model(),
    ropes = new Model();
  for (const s of [-1, 1]) {
    car.beam([s * 1.04, -1.2, -1.47], [s * 0.98, 1.26, -1.47], 0.106, steel);
    car.beam([s * 1.01, -1.15, -1.39], [s * 0.95, 1.26, -1.39], 0.027, gilded);
    car.beam([s * 0.98, 0.97, -1.46], [s * 0.6, 1.25, -1.46], 0.084, edge);
    ropes.beam([s * 0.56, 0.82, 2], [s * 0.56, 3.64, -88], 0.018, steel);
    support.beam([1.4 * s, -47, 0], [1.4 * s, 0.62, 0], 0.142, steel);
    support.beam([s * 1.4, -0.37, 0], [s * 0.55, 0.54, 0], 0.093, edge);
    for (let i = 0; i < 5; i++)
      turn(
        support,
        [s * 0.56, 0.71, i * 0.25 - 0.5],
        [s, 0, 0],
        [
          [0, 0.112, edge],
          [0.083, 0.112, gilded],
          [0.087, 0, steel],
        ],
        12,
      );
    car.beam([s * 0.97, -0.42, -1.34], [s * 0.97, -0.42, -1.65], 0.065, steel);
  }
  // Rolled steel body, glazing seals, roof bow and suspension casting.
  // Keep the window open through the centre of the driver's field of view.
  for (const s of [-1, 1]) {
    for (const z of [-1.465, 1.12]) {
      car.beam([s * 1.04, -1.2, z], [s * 0.98, 0.726, z], 0.068, 0x7d2826, 0.122);
      for (let i = 0; i < 13; i++) {
        const y = -0.46 + i * 0.092;
        turn(
          car,
          [s * (1 - 0.031 * y), y, z + 0.076],
          [0, 0, 1],
          [
            [0, 0.009, steel],
            [0.008, 0.009, edge],
            [0.01, 0, gilded],
          ],
          8,
        );
      }
      car.beam([s * 0.924, -0.528, z], [s * 0.894, 0.737, z], 0.026, 0x17252f);
    }
    car.beam([s * 1.04, -0.921, -1.48], [s * 1.04, -0.921, 1.12], 0.725, 0x933027, 0.05);
    car.beam([s * 1.04, -0.54, -1.48], [s * 1.04, -0.54, 1.12], 0.12, edge, 0.106);
    car.beam([s * 0.956, 0.704, -1.46], [s * 0.956, 0.704, 1.12], 0.129, steel, 0.127);
    car.beam([s * 0.963, 0.709, 0.02], [s * 0.994, -0.59, 0.02], 0.066, edge);
    car.beam([s * 0.996, -0.771, 1.09], [s * 0.996, 0.643, 1.09], 0.081, gilded);
    for (let i = 0; i < 8; i++) {
      const z = -1.349 + 0.292 * i;
      car.beam([s * 1.05, -0.73, z], [s * 1.05, -1.136, z], 0.019, 0x712823, 0.02);
    }
    car.beam([s * 0.17, 0.704, -0.39], [s * 0.56, 0.87, -0.39], 0.048, steel);
    turn(
      car,
      [s * 0.56, 0.942, -0.389],
      [1, 0, 0],
      [
        [-0.078, 0.114, steel],
        [0, 0.099, gilded],
        [0.078, 0.114, steel],
      ],
      18,
    );
  }
  car.beam([0, 0.73, -1.495], [0, 0.73, 1.18], 0.078, 0x802e23, 2.012);
  car.beam([0, -1.275, -1.495], [0, -1.275, 1.17], 0.081, steel, 2.103);
  car.beam([-1.03, -0.912, 1.125], [1.03, -0.912, 1.125], 0.736, 0x962925, 0.047);
  car.beam([-1.04, -0.675, 1.16], [1.04, -0.675, 1.16], 0.082, 0xd8c198, 0.013);
  car.beam([-1.04, 0.654, 1.106], [1.04, 0.654, 1.106], 0.11, edge, 0.096);
  car.beam([0, -0.614, 1.12], [0, 0.638, 1.12], 0.06, steel);
  car.beam([-1.14, -0.42, -1.34], [1.14, -0.42, -1.34], 0.045, gilded);
  car.beam([-1.17, -0.995, -1.48], [1.17, -0.995, -1.48], 0.9, 0x772e29, 0.12);
  car.beam([-1.17, -0.54, -1.48], [1.17, -0.54, -1.48], 0.09, edge);
  support.beam([-1.45, 0.54, 0], [1.45, 0.54, 0], 0.155, steel);
  support.light([1.41, 0.78, 0], 1.21);
  return { car: car.build(state), ropes: ropes.build(state), support: support.build(state) };
}

export function aboard(scene: Scene, state: State, boat: Group, train: Group, tower: Group, room: Group) {
  const wheel = helm(state);
  boat.add(wheel);
  wheel.position.set(-0.51, 0.48, 0.056);
  wheel.rotation.y = -Math.PI / 2;
  const binnacle = new Model();
  binnacle.beam([-0.447, 0.216, 0.056], [-0.447, 0.487, 0.056], 0.045, 0x774932, 0.068);
  turn(
    binnacle,
    [-0.51, 0.48, 0.056],
    [1, 0, 0],
    [
      [0.008, 0.041, steel],
      [0.063, 0.029, gilded],
      [0.069, 0, edge],
    ],
  );
  for (const z of [-0.128, 0.218]) {
    for (let j = 0; j < 108; j++) {
      const cord = (i: number): Point => [
        -0.631 + 0.043 * Math.cos((tau * i) / 36),
        0.249 + i * 0.00022,
        z + 0.038 * Math.sin((tau * i) / 36),
      ];
      binnacle.beam(cord(j), cord(j + 1), 0.0067, j % 3 ? 0x947449 : 0xc29d64);
    }
  }
  const compass = binnacle.build(state, "sail");
  boat.add(compass);
  const rail = railway(state);
  train.add(rail.console);
  rail.console.position.set(1.52, 2.06, 0);
  rail.console.rotation.y = -Math.PI / 2;
  const lift = cableway(state);
  const basket = new Group();
  basket.add(lift.car);
  scene.add(rail.run.group, basket, lift.support, lift.ropes);
  let metres = 0,
    ascent = 0;
  const seat = new Vector3();
  const anchor = (model: Object3D, x: number, y: number, z: number) => model.localToWorld(seat.set(x, y, z));
  return function viewpoint(
    pier: number,
    amount: number,
    bearing: number,
    pitch: number,
    dt: number,
    aisle: number,
    aspect: number,
    close: boolean,
  ) {
    const t = state.clock.value;
    const railcar = pier === -1 && amount > 0;
    rail.console.visible = pier === -1 && close;
    wheel.visible = compass.visible = pier === 0 && close;
    const mountain = pier === 2 && amount > 0;
    lift.car.visible = lift.support.visible = lift.ropes.visible = mountain;
    rail.run.group.visible = railcar;
    if (!amount) {
      state.reading.value = 1;
      return;
    }
    const portrait = Math.max(0, Math.min(1, (0.85 - aspect) / 0.4));
    wheel.scale.setScalar(1 - portrait * 0.36);
    wheel.rotation.z = 1.43 * bearing + 0.034 * Math.sin(t);
    state.reading.value = 1 + (pier === 1 ? amount * bearing : 0);
    const bob = 0.012 * Math.sin(t * 1.4);
    let horizon = 0.409,
      range = 1,
      yaw = 0;
    switch (pier) {
      case -2: {
        // Stand on the outer gallery, clear of the 0.88-radius lantern posts.
        // The brass handrail runs below the eye, even on a portrait display.
        yaw = bearing * 0.68 + 0.39 * Math.sin(t * 0.22);
        anchor(tower, -1.17 + 0.022 * bearing, 7.429 + bob * 0.24, -0.23 + 0.022 * Math.cos(t * 0.22));
        horizon = 0.345;
        range = 5;
        break;
      }
      case -1: {
        metres += dt * (1.67 + bearing * 1.24) * amount;
        rail.hands[0].rotation.z = 1.31 + 0.13 * Math.cos(0.83 * metres);
        rail.hands[1].rotation.z = 1.6 - 1.72 * bearing;
        rail.hands[2].rotation.z = 2.41 + 0.2 * Math.sin(0.42 * metres) + 0.45 * bearing;
        const tremor = 0.00083 * Math.sin(metres * 24);
        anchor(train, 1.52, 2.06 + tremor, 0);
        if (railcar) rail.run.move(seat, train.parent!.scale.z, metres);
        seat.z += 2.913 * aisle * train.parent!.scale.z;
        seat.y += 0.018 * aisle;
        horizon = 0.362 + tremor + 0.131 * aisle;
        yaw = 0.06 * Math.sin(metres * 0.41);
        range = 4;
        break;
      }
      case 1:
        anchor(room, -1.25 + 0.22 * bearing, 1.637 + 0.26 * bob, 1.73);
        horizon = 0.249;
        range = 0.91;
        break;
      case 2: {
        ascent += dt * (3.3 + bearing * 1.7) * amount;

        basket.rotation.z = 0.021 * Math.sin(t * 0.81) + 0.013 * bearing;
        basket.position.set(
          70 + 2 * Math.sin(ascent * 0.071),
          27 + Math.sin(0.066 * ascent),
          -108 - 7 * Math.sin(ascent * 0.06),
        );
        anchor(basket, 0.04 * bearing, 0.66 * bob, 0);
        lift.ropes.position.copy(seat);
        const d = ((ascent + 18) % 40) - 37;

        lift.support.position.set(seat.x, seat.y - 0.032 * d, seat.z + d);
        horizon = 0.538;
        range = 65;
        yaw = 0.094 * Math.sin(ascent * 0.086) + 0.42 * bearing;
        break;
      }
      default:
        anchor(boat, -1.044, 0.696 - 0.032 * portrait, 0.063 + 0.032 * portrait);
        horizon = 0.376 - 0.038 * portrait + bob;
        range = 1.43;
        yaw = bearing * 0.63;
    }
    return { seat, horizon: horizon + 0.09 * pitch, range, yaw };
  };
}
