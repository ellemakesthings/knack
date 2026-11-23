// Knack sound themes. All synthesized with Web Audio, no files.
// Every theme is play(ctx, out, t, e): t = the moment letter e.i lands
// (ctx time, seconds), e.lead = seconds of travel before landing,
// e.f = that letter's note, e.n = letters in the word.
// Any theme works with any vibe; the vibe only decides *when*.

(function () {
  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  const note = (i, base) => base * Math.pow(2, SCALE[i % SCALE.length] / 12);

  let noiseBuf = null;
  function noise(ctx) {
    if (noiseBuf && noiseBuf.sampleRate === ctx.sampleRate) return noiseBuf;
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1;
    return noiseBuf;
  }

  // gain envelope node: fast attack, exponential decay
  function env(ctx, out, t, attack, peak, decay) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    g.connect(out);
    return g;
  }

  function osc(ctx, type, t, stop) {
    const o = ctx.createOscillator();
    o.type = type;
    o.start(t);
    o.stop(stop);
    return o;
  }

  function noiseSrc(ctx, t, dur) {
    const s = ctx.createBufferSource();
    s.buffer = noise(ctx);
    s.loop = true;   // the buffer is 1s; long hits (the crash) would otherwise run dry
    s.start(t, Math.random() * 0.5);
    s.stop(t + dur);
    return s;
  }

  function filter(ctx, type, freq, q) {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    if (q) f.Q.value = q;
    return f;
  }

  // shared pieces
  function swish(ctx, out, t, dur, level) {
    if (dur < 0.12) return;
    const bp = filter(ctx, 'bandpass', 600, 1.2);
    bp.frequency.setValueAtTime(600, t);
    bp.frequency.exponentialRampToValueAtTime(3000, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(level, t + dur * 0.8);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    noiseSrc(ctx, t, dur + 0.05).connect(bp).connect(g).connect(out);
  }

  function thump(ctx, out, t, level, from = 140, to = 48, dec = 0.16) {
    const o = osc(ctx, 'sine', t, t + dec + 0.05);
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + dec * 0.75);
    o.connect(env(ctx, out, t, 0.003, level, dec));
  }

  const themes = [
    { name: 'Boing', base: 262, play(ctx, out, t, e) {
      swish(ctx, out, t - e.lead * 0.7, e.lead * 0.7, 0.05);
      thump(ctx, out, t, 0.45);
      const o = osc(ctx, 'triangle', t, t + 0.45);
      o.frequency.setValueAtTime(e.f * 1.9, t);
      o.frequency.exponentialRampToValueAtTime(e.f, t + 0.07);
      const lfo = osc(ctx, 'sine', t, t + 0.45), amt = ctx.createGain();
      lfo.frequency.value = 22;
      amt.gain.setValueAtTime(e.f * 0.06, t);
      amt.gain.exponentialRampToValueAtTime(0.01, t + 0.35);
      lfo.connect(amt).connect(o.frequency);
      o.connect(env(ctx, out, t, 0.005, 0.22, 0.35));
    }},

    { name: 'Taffy', base: 220, play(ctx, out, t, e) {
      const pull = Math.max(0.15, Math.min(e.lead, 0.5)), s = t - pull;
      const o = osc(ctx, 'sawtooth', s, t + 0.06), lp = filter(ctx, 'lowpass', 300, 6);
      lp.frequency.setValueAtTime(300, s);
      lp.frequency.exponentialRampToValueAtTime(2200, t);
      o.frequency.setValueAtTime(e.f * 0.5, s);
      o.frequency.exponentialRampToValueAtTime(e.f * 1.5, t);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(0.07, t - 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
      o.connect(lp).connect(g).connect(out);
      const p = osc(ctx, 'sine', t, t + 0.16);
      p.frequency.setValueAtTime(e.f * 3.75, t);
      p.frequency.exponentialRampToValueAtTime(e.f * 1.8, t + 0.05);
      p.connect(env(ctx, out, t, 0.002, 0.25, 0.12));
    }},

    { name: 'Marimba', base: 392, play(ctx, out, t, e) {
      const a = osc(ctx, 'sine', t, t + 0.7);
      a.frequency.value = e.f;
      a.connect(env(ctx, out, t, 0.004, 0.35, 0.6));
      const b = osc(ctx, 'sine', t, t + 0.15);
      b.frequency.value = e.f * 4;
      b.connect(env(ctx, out, t, 0.002, 0.12, 0.08));
    }},

    { name: 'Chiptune', base: 523, play(ctx, out, t, e) {
      const lp = filter(ctx, 'lowpass', 5000);
      lp.connect(out);
      [0, 0.045, 0.09].forEach((d, k) => {
        const o = osc(ctx, 'square', t + d, t + d + 0.07);
        o.frequency.value = e.f * [1, 1.5, 2][k];
        o.connect(env(ctx, lp, t + d, 0.002, 0.2, 0.06));
      });
    }},

    { name: 'Bubbles', base: 440, play(ctx, out, t, e) {
      const o = osc(ctx, 'sine', t, t + 0.14);
      o.frequency.setValueAtTime(e.f * 0.6, t);
      o.frequency.exponentialRampToValueAtTime(e.f * 2, t + 0.07);
      o.connect(env(ctx, out, t, 0.004, 0.3, 0.1));
    }},

    { name: 'Bells', base: 523, play(ctx, out, t, e) {
      const c = osc(ctx, 'sine', t, t + 1.6), m = osc(ctx, 'sine', t, t + 1.6);
      c.frequency.value = e.f * 2;
      m.frequency.value = e.f * 2 * 3.5;
      const idx = ctx.createGain();
      idx.gain.setValueAtTime(e.f * 4, t);
      idx.gain.exponentialRampToValueAtTime(1, t + 1.2);
      m.connect(idx).connect(c.frequency);
      c.connect(env(ctx, out, t, 0.003, 0.12, 1.4));
    }},

    { name: 'Typewriter', base: 262, play(ctx, out, t, e) {
      const hp = filter(ctx, 'highpass', 2200);
      noiseSrc(ctx, t, 0.04).connect(hp).connect(env(ctx, out, t, 0.001, 0.5, 0.03));
      thump(ctx, out, t, 0.25, 220, 90, 0.05);
      if (e.i === e.n - 1) {
        const d = osc(ctx, 'sine', t + 0.2, t + 1.4);
        d.frequency.value = 2093;
        d.connect(env(ctx, out, t + 0.2, 0.002, 0.18, 1.1));
      }
    }},

    { name: 'Drums', base: 262, play(ctx, out, t, e) {
      if (e.i === e.n - 1 && e.n > 1) {
        const hp = filter(ctx, 'highpass', 4000);
        noiseSrc(ctx, t, 1.2).connect(hp).connect(env(ctx, out, t, 0.002, 0.3, 1.0));
        thump(ctx, out, t, 0.7, 150, 45, 0.3);
      } else if (e.i % 2 === 0) {
        thump(ctx, out, t, 0.8, 150, 45, 0.25);
      } else {
        const bp = filter(ctx, 'bandpass', 1800, 0.8);
        noiseSrc(ctx, t, 0.2).connect(bp).connect(env(ctx, out, t, 0.002, 0.45, 0.15));
        const b = osc(ctx, 'triangle', t, t + 0.1);
        b.frequency.value = 185;
        b.connect(env(ctx, out, t, 0.002, 0.25, 0.08));
      }
    }},

    { name: 'Lasers', base: 330, play(ctx, out, t, e) {
      const o = osc(ctx, 'sawtooth', t, t + 0.2), lp = filter(ctx, 'lowpass', 3000, 8);
      o.frequency.setValueAtTime(e.f * 5, t);
      o.frequency.exponentialRampToValueAtTime(e.f * 0.5, t + 0.16);
      o.connect(lp).connect(env(ctx, out, t, 0.002, 0.24, 0.17));
    }},

    { name: 'Kazoo', base: 294, play(ctx, out, t, e) {
      const o = osc(ctx, 'sawtooth', t, t + 0.3), bp = filter(ctx, 'bandpass', 1100, 3);
      o.frequency.value = e.f;
      const lfo = osc(ctx, 'sine', t, t + 0.3), amt = ctx.createGain();
      lfo.frequency.value = 7;
      amt.gain.value = e.f * 0.03;
      lfo.connect(amt).connect(o.frequency);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.35, t + 0.02);
      g.gain.setValueAtTime(0.35, t + 0.18);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      o.connect(bp).connect(g).connect(out);
    }},

    { name: 'Twang', base: 196, play(ctx, out, t, e) {
      const o = osc(ctx, 'sawtooth', t, t + 0.6), lp = filter(ctx, 'lowpass', 3000, 4);
      o.frequency.setValueAtTime(e.f * 0.96, t);
      o.frequency.exponentialRampToValueAtTime(e.f, t + 0.05);
      lp.frequency.setValueAtTime(3200, t);
      lp.frequency.exponentialRampToValueAtTime(350, t + 0.4);
      o.connect(lp).connect(env(ctx, out, t, 0.003, 0.3, 0.5));
    }},

    { name: 'Slide Whistle', base: 587, play(ctx, out, t, e) {
      const glide = Math.max(0.12, Math.min(e.lead, 0.4)), s = t - glide;
      const o = osc(ctx, 'sine', s, t + 0.16);
      o.frequency.setValueAtTime(e.f * 0.5, s);
      o.frequency.exponentialRampToValueAtTime(e.f, t);
      const lfo = osc(ctx, 'sine', s, t + 0.16), amt = ctx.createGain();
      lfo.frequency.value = 6;
      amt.gain.value = e.f * 0.015;
      lfo.connect(amt).connect(o.frequency);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(0.1, s + 0.04);
      g.gain.setValueAtTime(0.1, t + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
      o.connect(g).connect(out);
    }},

    { name: 'Toy Piano', base: 523, play(ctx, out, t, e) {
      const a = osc(ctx, 'triangle', t, t + 0.6);
      a.frequency.value = e.f;
      a.connect(env(ctx, out, t, 0.002, 0.28, 0.5));
      const b = osc(ctx, 'sine', t, t + 0.3);
      b.frequency.value = e.f * 3.01;
      b.connect(env(ctx, out, t, 0.002, 0.1, 0.25));
    }},

    { name: 'Claps', base: 262, play(ctx, out, t, e) {
      const bp = filter(ctx, 'bandpass', 1200, 1.1);
      bp.connect(out);
      [0, 0.009, 0.019].forEach(d =>
        noiseSrc(ctx, t + d, 0.03).connect(env(ctx, bp, t + d, 0.001, 1.3, 0.02)));
      noiseSrc(ctx, t + 0.025, 0.2).connect(env(ctx, bp, t + 0.025, 0.002, 0.5, 0.12));
    }},

    { name: 'Cowbell', base: 262, play(ctx, out, t, e) {
      const bp = filter(ctx, 'bandpass', 900, 3), k = 1 + (e.i % 3) * 0.06;
      bp.connect(env(ctx, out, t, 0.002, 0.5, 0.3));
      [540, 800].forEach(hz => {
        const o = osc(ctx, 'square', t, t + 0.35);
        o.frequency.value = hz * k;
        o.connect(bp);
      });
    }},

    { name: 'Raindrops', base: 659, play(ctx, out, t, e) {
      [[0, 1], [0.07, 0.35]].forEach(([d, lv]) => {
        const o = osc(ctx, 'sine', t + d, t + d + 0.18);
        o.frequency.setValueAtTime(e.f * 3, t + d);
        o.frequency.exponentialRampToValueAtTime(e.f * 1.5, t + d + 0.02);
        o.connect(env(ctx, out, t + d, 0.002, 0.3 * lv, 0.14));
      });
    }},

    { name: 'Scratch', base: 262, play(ctx, out, t, e) {
      const bp = filter(ctx, 'bandpass', 400, 4);
      bp.frequency.setValueAtTime(400, t);
      bp.frequency.exponentialRampToValueAtTime(2600, t + 0.08);
      bp.frequency.exponentialRampToValueAtTime(500, t + 0.18);
      noiseSrc(ctx, t, 0.22).connect(bp).connect(env(ctx, out, t, 0.01, 2.4, 0.18));
    }},

    { name: 'Bassline', base: 110, play(ctx, out, t, e) {
      const o = osc(ctx, 'sawtooth', t, t + 0.35), lp = filter(ctx, 'lowpass', 200, 8);
      o.frequency.value = e.f;
      lp.frequency.setValueAtTime(200, t);
      lp.frequency.exponentialRampToValueAtTime(1400, t + 0.03);
      lp.frequency.exponentialRampToValueAtTime(200, t + 0.25);
      o.connect(lp).connect(env(ctx, out, t, 0.004, 0.45, 0.28));
    }},

    { name: 'Glock', base: 1047, play(ctx, out, t, e) {
      const a = osc(ctx, 'sine', t, t + 1.1);
      a.frequency.value = e.f;
      a.connect(env(ctx, out, t, 0.001, 0.2, 1.0));
      const b = osc(ctx, 'sine', t, t + 0.35);
      b.frequency.value = e.f * 2.76;
      b.connect(env(ctx, out, t, 0.001, 0.07, 0.3));
    }},

    { name: 'Ooh', base: 220, play(ctx, out, t, e) {
      const bp = filter(ctx, 'bandpass', 520, 5), lp = filter(ctx, 'lowpass', 1000);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.32, t + 0.08);
      g.gain.setValueAtTime(0.32, t + 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      bp.connect(lp).connect(g).connect(out);
      [-8, 0, 7].forEach(cents => {
        const o = osc(ctx, 'sawtooth', t, t + 0.75);
        o.frequency.value = e.f;
        o.detune.value = cents;
        o.connect(bp);
      });
    }},

    { name: 'Coins', base: 988, play(ctx, out, t, e) {
      const o = osc(ctx, 'square', t, t + 0.32), lp = filter(ctx, 'lowpass', 6000);
      o.frequency.setValueAtTime(e.f, t);
      o.frequency.setValueAtTime(e.f * 1.335, t + 0.06);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.14, t);
      g.gain.setValueAtTime(0.14, t + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(lp).connect(g).connect(out);
    }},

    { name: 'Snaps', base: 262, play(ctx, out, t, e) {
      const hp = filter(ctx, 'highpass', 3000);
      noiseSrc(ctx, t, 0.06).connect(hp).connect(env(ctx, out, t, 0.001, 0.7, 0.04));
      const o = osc(ctx, 'sine', t, t + 0.03);
      o.frequency.value = 2100;
      o.connect(env(ctx, out, t, 0.001, 0.25, 0.015));
    }},

    { name: 'Steel Pan', base: 392, play(ctx, out, t, e) {
      [[1, 0.22, 0.9], [2.02, 0.1, 0.45], [3.01, 0.05, 0.25]].forEach(([r, lv, dec]) => {
        const o = osc(ctx, 'sine', t, t + dec + 0.05);
        o.frequency.value = e.f * r;
        o.connect(env(ctx, out, t, 0.006, lv, dec));
      });
    }},

    { name: 'Squeak', base: 784, play(ctx, out, t, e) {
      const o = osc(ctx, 'sine', t, t + 0.16);
      o.frequency.setValueAtTime(e.f, t);
      o.frequency.exponentialRampToValueAtTime(e.f * 1.3, t + 0.12);
      const lfo = osc(ctx, 'sine', t, t + 0.16), amt = ctx.createGain();
      lfo.frequency.value = 32;
      amt.gain.value = e.f * 0.08;
      lfo.connect(amt).connect(o.frequency);
      o.connect(env(ctx, out, t, 0.01, 0.4, 0.13));
    }},

    { name: 'Woodblock', base: 523, play(ctx, out, t, e) {
      const o = osc(ctx, 'sine', t, t + 0.1);
      o.frequency.setValueAtTime(e.f * 1.6, t);
      o.frequency.exponentialRampToValueAtTime(e.f * 1.5, t + 0.02);
      o.connect(env(ctx, out, t, 0.001, 0.45, 0.07));
      const bp = filter(ctx, 'bandpass', 2500, 2);
      noiseSrc(ctx, t, 0.02).connect(bp).connect(env(ctx, out, t, 0.001, 0.25, 0.01));
    }},
  ];

  window.TypeSound = {
    themes,
    // hit(ctx, out, themeIndex, t, i, n, lead)
    hit(ctx, out, k, t, i, n, lead) {
      const th = themes[k];
      th.play(ctx, out, t, { i, n, lead, f: note(i, th.base) });
    }
  };
})();
