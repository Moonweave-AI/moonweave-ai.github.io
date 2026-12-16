import type { Frame } from "./itinerary";

export const mix = (from: number, to: number, t: number) => from + (to - from) * t;

// Integrate a raised cosine velocity ramp, with a constant-speed middle.
// Both velocity and acceleration match at either end of each ramp.
export function glide(t: number, ramp = 0.29): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  if (t > 0.5) return 1 - glide(1 - t, ramp);
  return t < ramp
    ? (t - (ramp / Math.PI) * Math.sin((Math.PI * t) / ramp)) / (2 * (1 - ramp))
    : (t - ramp / 2) / (1 - ramp);
}

function swell(t: number) {
  return t <= 0 || t >= 1 ? 0 : Math.sin(Math.PI * t) ** 2;
}

// Compose each destination in screen space. Sampling the layout of every
// intervening pier would pull the moon, the skiff and the horizon sideways
// whenever the camera passed a landmark with a different page layout.
export function compose(frame: Frame, width: number, height: number, focus: number) {
  const { pier, drift, opening, inset, span, home } = frame;
  const aspect = width / height;
  const compact = width <= 760 || (width < 1000 && aspect < 1);
  const studio = Math.max(0, 1 - Math.abs(pier - 1));
  const bay = Math.max(0, 1 - Math.abs(pier));
  const mast = compact ? 0.5 : Math.min(0.753, 0.5 + 445 / width);
  const line = mix(compact ? 0.825 : 0.759, inset + span * mix(0.803, 0.71, studio), 1 - home);
  const heroX = mix(0.5, mix(mast, compact ? 0.288 : mast - 0.128, studio), 1 - home);
  const heroY = mix(
    compact ? (height < 730 ? 0.233 : 0.259) : 0.246,
    inset + span * mix(0.42, 0.258, studio),
    1 - home,
  );
  const heroRadius = mix(
    compact ? Math.min(height < 730 ? 0.129 : 0.157, aspect * 0.355) : Math.min(0.141, aspect * 0.169),
    mix(Math.min(span * 0.268, aspect * 0.172), span * 0.077, studio),
    1 - home,
  );
  const bookX = 0.5 + (compact ? 0.2 : 0.31) * Math.sin(drift * 3.85 + 0.68 * pier + 0.34);
  return {
    horizon: mix(mix(0.69 + 0.105 * Math.cos(drift * 5), line, opening), 0.664, focus),
    x: mix(mix(bookX, heroX, opening), mix(compact ? 0.38 : 0.294, compact ? 0.54 : mast - 0.12, bay), focus),
    y: mix(mix(0.25 + 0.065 * Math.cos(drift * 3.4), heroY, opening), 0.325, focus),
    radius: mix(
      mix(0.081 + 0.047 * bay, heroRadius, opening),
      mix(compact ? 0.083 : 0.128, Math.min(0.192, aspect * 0.312), bay),
      focus,
    ),
    boat: mix(
      mix(compact ? 0.41 : mast - 0.119, compact ? 0.142 : 0.516, studio),
      0.265,
      home * opening * (1 - focus),
    ),
    boatDepth: mix(18.7, 13, studio),
    boatScale: mix(compact ? 0.52 : 1.03, 0.74, studio),
    view:
      focus *
      aspect *
      ((compact ? 0.13 : mast - 0.472) * 18 * studio +
        (compact ? -0.22 : 2.15) * bay +
        (compact ? 0 : 23 * (0.249 * Math.max(0, pier - 1) - 0.36 * Math.max(0, -pier - 1)))),
    dolly: 2.6 * frame.lift * (1 - focus) + focus * (2.65 + 3.88 * bay),
    elevation: 0,
  };
}

type Pose = ReturnType<typeof compose>;

export function flightPath(origin: Frame, pose: Pose, destination: Frame, start: number) {
  const distance = Math.abs(destination.pier - origin.pier);
  const duration = 1350 + 225 * distance;
  const pull = Math.min(1, distance / 3);
  const crossing = glide((distance - 1) / 2);
  let last = start;
  let elapsed = 0;
  return {
    from: { ...origin },
    to: { ...destination },
    duration,
    progress(now: number) {
      // Absorb a missed frame without racing to the next camera position.
      // Catch up at most 8% faster, staying within 100ms of the title fade.
      const delta = Math.max(0, now - last);
      last += delta;
      const age = last - start;
      elapsed = Math.max(age - 100, Math.min(age, elapsed + Math.min(50, delta * 1.08)));
      return Math.min(1, elapsed / duration);
    },
    // Let the camera rise first, then open the threads. The shoreline
    // settles while the last few threads are still returning to orbit.
    pan(t: number) {
      return glide(t / 0.96);
    },
    threads(t: number) {
      return swell((t - 0.045) / 0.955);
    },
    frame(target: Pose, t: number, aspect: number) {
      const x = glide(t, 0.34);
      const arch = swell(t);
      // Stay above the near trees and cables through the fastest part.
      // Come down only after the camera is on its final approach.
      const clearance = Math.min(1, t / 0.33, (1 - t) / 0.33);
      const lift = mix(arch, swell(clearance * 0.5), crossing);
      const reach = Math.min(0.173, aspect * 0.27);
      const extra = Math.max(0, reach - Math.max(pose.radius, target.radius));
      return {
        x: mix(pose.x, target.x, x),
        y: mix(pose.y, target.y, x) + 0.04 * arch,
        radius: mix(pose.radius, target.radius, x) + extra * arch,
        horizon: mix(mix(pose.horizon, target.horizon, x), 0.75 + 0.14 * pull, lift),
        boat: mix(pose.boat, target.boat, x),
        boatDepth: mix(pose.boatDepth, target.boatDepth, x),
        boatScale: mix(pose.boatScale, target.boatScale, x),
        view: mix(pose.view, target.view, x),
        dolly: mix(mix(pose.dolly, target.dolly, x), -3 - 12 * pull, arch),
        elevation: mix(mix(pose.elevation, target.elevation, x), 0.8 + 3 * pull + 13 * crossing, lift),
      };
    },
  };
}
