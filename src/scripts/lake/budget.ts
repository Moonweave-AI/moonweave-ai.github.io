// Change the area rendered into the existing targets, never their allocation.
// A lone GC pause or tab switch is not evidence of sustained GPU pressure.
const scales = [0.5, 0.64, 0.8, 1];

export function frameBudget() {
  let level = scales.length - 1;
  let frames = 0,
    slow = 0,
    severe = 0,
    headroom = 0;
  function reset() {
    frames = slow = severe = headroom = 0;
  }
  return {
    reset,
    sample(ms: number) {
      if (ms <= 0 || ms >= 250) return;
      frames++;
      if (ms > 20) slow++;
      if (ms > 31) severe++;
      if (severe >= 4 || slow >= 7) {
        level = Math.max(0, level - 1);
        reset();
      } else if (frames >= 24) {
        // At 60 Hz, only climb after several uninterrupted seconds of
        // stable delivery. Avoid cycling quality every few frames.
        headroom = slow <= 1 && !severe ? headroom + 1 : 0;
        if (headroom >= 14 && level < scales.length - 1) {
          level++;
          headroom = 0;
        }
        frames = slow = severe = 0;
      }
    },
    scale(reading: boolean, dissolve: boolean) {
      // Behind the soft reading surface or during a two-camera crossfade,
      // leave bandwidth for the foreground without throttling its clock.
      return Math.min(scales[level], dissolve ? 0.68 : reading ? 0.76 : 1);
    },
  };
}
