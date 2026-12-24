/* All sound effects are synthesised with the Web Audio API; there are no audio files. */
(function (LS) {
  'use strict';

  let ctx = null;
  let master = null;
  let noiseBuffer = null;
  let armed = false; // browsers only allow audio after a user gesture

  function context() {
    if (!armed) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      master = ctx.createGain();
      master.gain.value = 0.55;
      master.connect(ctx.destination);
      noiseBuffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.25), ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function envelope(at, duration, peak) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(peak, at + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    gain.connect(master);
    return gain;
  }

  function tone(freq, { delay = 0, duration = 0.12, type = 'sine', gain = 0.18, slide } = {}) {
    const at = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    if (slide) osc.frequency.exponentialRampToValueAtTime(slide, at + duration);
    osc.connect(envelope(at, duration, gain));
    osc.start(at);
    osc.stop(at + duration + 0.02);
  }

  function noise(freq, { duration = 0.03, gain = 0.2 } = {}) {
    const at = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    src.connect(filter);
    filter.connect(envelope(at, duration, gain));
    src.start(at);
    src.stop(at + duration + 0.02);
  }

  const sounds = {
    click: () => noise(3200, { duration: 0.022, gain: 0.28 }),
    key: () => noise(1400 + Math.random() * 1400, { duration: 0.028, gain: 0.14 + Math.random() * 0.08 }),
    open: () => tone(420, { duration: 0.11, slide: 720, gain: 0.07 }),
    close: () => tone(620, { duration: 0.11, slide: 330, gain: 0.07 }),
    error: () => {
      tone(233, { duration: 0.16, type: 'square', gain: 0.07 });
      tone(174, { delay: 0.14, duration: 0.24, type: 'square', gain: 0.07 });
    },
    ping: () => {
      tone(880, { duration: 0.22, gain: 0.16 });
      tone(1318.5, { delay: 0.1, duration: 0.42, gain: 0.12 });
    },
    unlock: () => {
      noise(900, { duration: 0.06, gain: 0.35 });
      [523.25, 659.25, 783.99].forEach((f, i) => tone(f, { delay: 0.07 + i * 0.08, duration: 0.28, type: 'triangle', gain: 0.14 }));
    },
    pin: () => {
      noise(2200, { duration: 0.05, gain: 0.32 });
      tone(660, { delay: 0.03, duration: 0.1, type: 'triangle', gain: 0.1 });
    },
    boot: () => [196, 293.66, 392, 587.33].forEach((f, i) => tone(f, { delay: i * 0.11, duration: 1.3, type: 'triangle', gain: 0.09 })),
    seal: () => [261.63, 329.63, 392, 523.25].forEach((f, i) => tone(f, { delay: i * 0.18, duration: 1.8, gain: 0.11 }))
  };

  LS.sfx = {
    arm() { armed = true; },
    /** One musical note; silent while muted. */
    note(freq, options) {
      if (LS.store.state.muted || !context()) return;
      tone(freq, options);
    },
    play(name) {
      if (LS.store.state.muted || !sounds[name] || !context()) return;
      sounds[name]();
    }
  };
})(window.LS);
