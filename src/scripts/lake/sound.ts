// Synthesized at the first explicit sound gesture. No audio assets, autoplay
// or microphone access. The independent wash and bell tails share a master fade.
export function soundscape() {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let i = 0; i < channel.length; i++) channel[i] = Math.random() * 2 - 1;

  function shore(hz: number, level: number, rate: number, side: number) {
    const noise = ctx.createBufferSource(),
      band = ctx.createBiquadFilter();
    const breath = ctx.createOscillator(),
      amp = ctx.createGain(),
      sweep = ctx.createGain();
    const pan = ctx.createStereoPanner();
    noise.buffer = buffer;
    noise.loop = true;
    band.type = "lowpass";
    band.frequency.value = hz;
    band.Q.value = 0.23;
    pan.pan.value = side;
    breath.frequency.value = rate;
    sweep.gain.value = 0.58 * level;
    amp.gain.value = level;
    breath.connect(sweep).connect(amp.gain);
    noise.connect(band).connect(amp).connect(pan).connect(master);
    noise.start(0, (side + 1) * 1.9);
    breath.start();
    return amp.gain;
  }
  shore(410, 0.22, 0.117, -0.64);
  shore(1260, 0.073, 0.144, 0.67);
  const spray = shore(3100, 0.013, 0.2, -0.31);
  const rainBed = shore(6200, 0, 0.173, 0.16);
  // Sustain a common D and A while upper voices swell over different shores.
  // Modulate gains instead of retuning or restarting playing oscillators.
  const choir = [110, 146.83, 220, 261.63, 293.66, 329.63, 440].map((hz, i) => {
    const oscillator = ctx.createOscillator(),
      amplitude = ctx.createGain(),
      tremolo = ctx.createOscillator(),
      depth = ctx.createGain(),
      pan = ctx.createStereoPanner();
    oscillator.frequency.value = hz;
    pan.pan.value = 0.52 * Math.sin(i * 2.4);
    tremolo.frequency.value = 0.044 + i * 0.007;
    depth.gain.value = 0.0035;
    amplitude.gain.value = 0.006;
    tremolo.connect(depth).connect(amplitude.gain);
    oscillator.connect(amplitude).connect(pan).connect(master);
    tremolo.start();
    oscillator.start();
    return amplitude.gain;
  });

  const notes = [146.83, 220, 293.66, 329.63, 440, 493.88, 587.33, 880];
  let last = -1;
  function bell(i: number, position: number, soft = false) {
    const now = ctx.currentTime;
    const pan = ctx.createStereoPanner();
    pan.pan.value = Math.max(-1, Math.min(1, position));
    pan.connect(master);
    for (const [tone, gain, decay] of [
      [1, 0.085, 4.9],
      [2.001, 0.029, 2.4],
      [3.014, 0.012, 1.3],
      [0.5, 0.027, 4.2],
    ]) {
      const o = ctx.createOscillator(),
        envelope = ctx.createGain();
      o.frequency.value = notes[i] * tone;
      envelope.gain.setValueAtTime(0.00001, now);
      envelope.gain.exponentialRampToValueAtTime(gain * (soft ? 0.42 : 1), now + (soft ? 0.66 : 0.028));
      envelope.gain.exponentialRampToValueAtTime(0.00001, now + decay);
      o.connect(envelope).connect(pan);
      o.start(now);
      o.stop(now + decay + 0.02);
    }
  }
  let fade = 0,
    timer = 0,
    playing = false,
    cursor = 0;
  function phrase() {
    if (!playing) return;
    const sequence = [0, 2, 5, 3, 1, 4, 6, 2, 3, 1];
    bell(sequence[cursor++ % sequence.length], 0.53 * Math.sin(cursor * 2.7), true);
    timer = window.setTimeout(phrase, 2400 + Math.random() * 3100);
  }
  return {
    mix(rain: number, snow: number, pier: number, sky: number) {
      if (!playing || ctx.state !== "running") return;
      const now = ctx.currentTime;
      rainBed.setTargetAtTime(0.083 * rain, now, 0.33);
      spray.setTargetAtTime(0.013 + 0.049 * rain - 0.007 * snow, now, 0.35);
      choir.forEach((level, i) => {
        const place = Math.max(0, 1 - Math.abs(pier - (i - 4)));
        const volume = i < 2 ? 0.016 : 0.004 + place * 0.012 + sky * 0.004;
        level.setTargetAtTime(volume * (1 - 0.26 * snow), now, 0.68);
      });
    },
    async run(on: boolean) {
      if (on === playing) return;
      playing = on;
      clearTimeout(fade);
      clearTimeout(timer);
      timer = 0;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(on ? 0.69 : 0, ctx.currentTime, on ? 0.26 : 0.046);
      if (on) {
        await ctx.resume();
        if (playing && !timer) phrase();
      } else
        fade = window.setTimeout(() => {
          if (!playing) void ctx.suspend();
        }, 270);
    },
    tap(x: number, y: number) {
      if (!playing || ctx.currentTime - last < 0.16) return;
      last = ctx.currentTime;
      bell(Math.max(0, Math.min(7, Math.floor((1 - y) * 6 + x * 2))), 2 * x - 1);
    },
    destroy() {
      playing = false;
      clearTimeout(fade);
      clearTimeout(timer);
      void ctx.close();
    },
  };
}
