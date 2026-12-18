import { expect, test } from "@playwright/test";
import { PerspectiveCamera, Scene } from "three";
import { frameBudget } from "../../src/scripts/lake/budget.ts";
import { Model } from "../../src/scripts/lake/models.ts";
import { ridges } from "../../src/scripts/lake/ridges.ts";
import { optics } from "../../src/scripts/lake/optics.ts";

test("a slow frame is tolerated, sustained pressure sheds work and recovery is gradual", () => {
  const load = frameBudget();
  const scale = () => load.scale(false, false);
  const sample = (count, ms) => {
    for (let i = 0; i < count; i++) load.sample(ms);
  };
  sample(1, 120);
  sample(32, 16.67);
  sample(2, 1000);
  expect(scale()).toBe(1);
  sample(4, 34);
  expect(scale()).toBe(0.8);
  sample(7, 24);
  expect(scale()).toBe(0.64);
  sample(24, 40);
  expect(scale()).toBe(0.5);
  load.reset();
  expect(scale()).toBe(0.5);
  sample(300, 16.7);
  expect(scale()).toBe(0.5);
  sample(36, 16.7);
  expect(scale()).toBe(0.64);
  sample(800, 8.3);
  expect(scale()).toBe(1);
  expect(load.scale(false, true)).toBeLessThan(load.scale(true, false));
  expect(load.scale(true, false)).toBeLessThan(1);
});

test("quality changes reuse the depth target and preserve the frame aspect ratio", () => {
  const film = optics({}, 0.15, 540);
  film.resize(1599, 899);
  const target = film.exposure;
  let released = 0;
  target.addEventListener("dispose", () => released++);
  for (const scale of [1, 0.8, 0.64, 0.5, 0.68, 0.76, 1]) {
    film.setScale(scale);
    const { z: w, w: h } = target.viewport;
    expect(w / h).toBeCloseTo(1599 / 899, 2);
    expect(target.scissor.equals(target.viewport)).toBeTruthy();
    expect(target.scissorTest).toBe(scale < 1);
    expect([target.width, target.height]).toEqual([1599, 899]);
    expect(released).toBe(0);
  }
  film.dispose();
  expect(released).toBe(1);
});

test("indexed beams preserve every face and its paint without duplicating corners", () => {
  const m = new Model();
  m.beam([0, 0, 0], [0, 0, 3], 1, 0x6416fc);
  m.quad([0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1], 0xffffff);
  m.tri([0, 0, 0], [0, 0, 1], [1, 0, 0], 0x010203);
  const [mesh] = m.build({}).children;
  const { position, detail } = mesh.geometry.attributes;
  const indices = mesh.geometry.index.array;
  expect(position.count).toBe(8 + 4 + 3);
  expect(indices).toHaveLength(36 + 6 + 3);
  expect(Math.max(...indices)).toBe(position.count - 1);
  expect(detail.getX(0)).toBeCloseTo(100 / 255);
  expect(detail.getZ(7)).toBeCloseTo(252 / 255);
  expect(detail.getZ(8)).toBe(1);
  expect(detail.getY(14)).toBeCloseTo(2 / 255);
  mesh.geometry.dispose();
  mesh.material.dispose();
});

test("only visible mountain columns are submitted and the panorama has no gaps", async () => {
  const scene = new Scene();
  const { peaks } = await ridges(scene, {}, true, async () => {});
  const camera = new PerspectiveCamera((2 * Math.atan(0.5) * 180) / Math.PI, 1, 0.15, 540);
  for (const ratio of [0.46, 1.78, 2.45]) {
    camera.aspect = ratio;
    camera.updateProjectionMatrix();
    for (const x of [-52, 0, 78]) {
      camera.position.set(x, 1, 0);
      for (const mesh of peaks.children) {
        mesh.onBeforeRender(null, scene, camera);
        const { index, attributes, drawRange } = mesh.geometry;
        const { start, count } = drawRange;
        expect(count).toBeLessThan(index.count * 0.78);
        const pos = attributes.position;
        for (let i = 0; i < index.count; i++) {
          if (i >= start && i < start + count) continue;
          const j = index.getX(i);
          if (Math.abs(pos.getX(j) - x) < -pos.getZ(j) * ratio * 0.5) throw Error("visible slope was culled");
        }
      }
    }
  }
  peaks.children.forEach((mesh) => mesh.geometry.dispose());
  peaks.children[0].material.dispose();
});
