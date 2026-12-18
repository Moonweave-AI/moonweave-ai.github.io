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
  // A soft pullback with zero velocity and acceleration at both endpoints.
  return t <= 0 || t >= 1 ? 0 : (4 * t * (1 - t)) ** 3;
}

// Compose each destination in screen space. Sampling the layout of every
// intervening pier would pull the moon, the skiff and the horizon sideways
// whenever the camera passed a landmark with a different page layout.
export function compose(frame: Frame, width: number, height: number, focus: number) {
  const { pier, opening, inset, span, home } = frame;
  const aspect = width / height;
  const compact = width <= 760 || (width < 1000 && aspect < 1);
  const studio = Math.max(0, 1 - Math.abs(pier - 1));
  const bay = Math.max(0, 1 - Math.abs(pier));
  const mast = compact ? 0.5 : Math.min(0.753, 0.5 + 445 / width);
  const line = mix(compact ? 0.825 : 0.791, inset + span * mix(0.803, 0.71, studio), 1 - home);
  const heroX = mix(0.5, mix(mast, compact ? 0.288 : mast - 0.128, studio), 1 - home);
  const heroY = mix(
    compact ? (height < 730 ? 0.233 : 0.259) : 0.246,
    inset + span * mix(0.42, 0.258, studio),
    1 - home,
  );
  const heroRadius = mix(
    compact
      ? Math.min(height < 730 ? 0.117 : 0.143, aspect * 0.293)
      : Math.min(0.13, aspect * 0.161, Math.max(0.083, 0.245 - 85 / height)),
    mix(Math.min(span * 0.268, aspect * 0.172), span * 0.077, studio),
    1 - home,
  );
  // Away from hero artwork the entire viewport belongs to the landmark.
  // Compose it exactly as in the viewer, including during the arrival hold.
  const wide = 1 - opening * (1 - focus);
  const index = compact ? 0 : (1 - opening) * (1 - focus) * (1 - bay);
  return {
    horizon: mix(line, 0.664, wide),
    x: mix(heroX, mix(compact ? 0.38 : mix(0.294, 0.717, index), compact ? 0.54 : mast - 0.12, bay), wide),
    y: mix(heroY, mix(0.325, 0.206, index), wide),
    radius: mix(
      heroRadius,
      mix(compact ? 0.083 : mix(0.128, 0.098, index), Math.min(0.192, aspect * 0.312), bay),
      wide,
    ),
    view: wide * aspect * ((compact ? 0.13 : mast - 0.472) * 18 * studio - 0.12 * bay),
    dolly: 2.6 * frame.lift * (1 - focus) + focus * (2.65 + 3.88 * bay),
    // Look down from the bank on the title screen. The hull and its wake
    // stay in the open strip of water below the calls to action mid-tack.
    elevation: compact ? 0 : 1.06 * home * (1 - wide),
  };
}

type Pose = ReturnType<typeof compose>;

// Allow for one unmasked view of the destination before the reading surface
// returns. Text starts 180ms into its fade, while the scene recedes.
export const arrivalHold = 380;
export const readingLead = 180;
export const readingDelay = (travel: number) => travel + arrivalHold + readingLead;

export function flightPath(origin: Frame, pose: Pose, destination: Frame, start: number, incoming = 0) {
  const originPier = origin.pier;
  const distance = Math.abs(destination.pier - originPier);
  const duration = 1760 + 520 * distance;
  const pull = Math.min(1, distance / 3);
  let last = start;
  let elapsed = 0;

  const pan = (t: number) => glide(t, 0.32);
  function coast(t: number) {
    // Integrate the old velocity over a short braking interval. On a second
    // click even a reversal starts on the tangent of the unfinished path.
    const u = Math.min(1, (t * duration) / 480);
    const carry = incoming * 0.48 * u * (1 - u + (u * u) / 3);
    return mix(originPier + carry, destination.pier, pan(t));
  }
  return {
    from: { ...origin },
    to: { ...destination },
    duration,
    progress(now: number) {
      // Spread a missed frame across subsequent ones. Bound the lag as
      // well, so a sustained low refresh rate never strands a reader.
      const delta = Math.max(0, now - last);
      last += delta;
      const age = last - start;
      elapsed = Math.max(age - 210, Math.min(age, elapsed + Math.min(50, delta * 1.08)));
      return Math.min(1, elapsed / duration);
    },
    pan,
    coast,
    speed(t: number) {
      const d = Math.min(0.001, 1 - t);
      return d > 0 ? ((coast(t + d) - coast(t)) * 1000) / (duration * d) : 0;
    },
    frame(target: Pose, t: number) {
      const x = pan(t);
      const arch = swell(t);
      return {
        x: mix(pose.x, target.x, x),
        y: mix(pose.y, target.y, x),
        radius: mix(pose.radius, target.radius, x),
        horizon: mix(mix(pose.horizon, target.horizon, x), 0.677, arch * 0.54),
        view: mix(pose.view, target.view, x),
        dolly: mix(mix(pose.dolly, target.dolly, x), -2.8 - 6.2 * pull, arch),
        elevation: mix(pose.elevation, target.elevation, x) + arch * (0.28 + 0.85 * pull),
      };
    },
  };
}
