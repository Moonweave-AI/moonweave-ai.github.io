export const formColors = ["#94bcff", "#75dedc", "#ef9cbb", "#c3abff", "#85d8ff", "#f6c58a"];
export const daylightColors = ["#3474db", "#07968f", "#dd5e96", "#895ddd", "#188cd3", "#d47729"];
export const tau = 2 * Math.PI;
const { cos, sin } = Math;
export function coordinates(layer: number, t: number, u: number) {
  let x: number, y: number, z: number;
  if (layer === 0) {
    const r = 0.82 + 0.09 * sin(t * 3 + u * 5);
    x = r * cos(t) * cos(u);
    y = r * sin(t);
    z = r * cos(t) * sin(u);
  } else if (layer === 1) {
    const r = 0.55 + 0.25 * cos(3 * t) + 0.115 * cos(u);
    x = r * cos(2 * t);
    y = r * sin(2 * t);
    z = 0.35 * sin(3 * t) + 0.115 * sin(u);
  } else if (layer === 2) {
    const r = 0.58 + 0.18 * cos(5 * t + 0.6 * sin(u)) + 0.16 * cos(u);
    x = r * cos(t);
    y = r * sin(t);
    z = 0.28 * sin(5 * t) + 0.16 * sin(u);
  } else if (layer === 3) {
    const r = 0.65 + 0.21 * cos(u + 2 * t);
    x = r * cos(t);
    y = 0.49 * sin(t) + 0.27 * sin(u + 2 * t);
    z = 0.46 * sin(2 * t) + 0.18 * sin(u);
  } else if (layer === 4) {
    const a = (Math.floor((u * 3) / tau) * tau) / 3;
    const px = 0.85 * cos(t) + 0.055 * sin(u);
    const py = 0.33 * sin(t) + 0.07 * cos(u);
    x = px * cos(a) - py * sin(a);
    y = px * sin(a) + py * cos(a);
    z = 0.74 * sin(t);
  } else {
    const bevel = (n: number) => Math.sign(n) * Math.sqrt(Math.abs(n));
    x = 0.68 * bevel(cos(t) * cos(u));
    y = 0.68 * bevel(sin(t));
    z = 0.68 * bevel(cos(t) * sin(u));
  }

  return [x, y, z] as const;
}
