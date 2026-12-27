/* My 2027 — Zero-Asset Web Audio Sound & Ambient Engine
   - Single lazy-initialized AudioContext unlocked cleanly on first user gesture
   - Pre-generated 2.8s seamless looping AudioBuffers for ambient noise (zero per-frame CPU!)
   - Auto pause/resume on visibilitychange
   - Distinct, louder 3-pulse singing-bowl Rest Timer bell
   - All settings persisted inside my_2027_plus_v2.settings */
(function () {
  'use strict';

  const PLUS_KEY = 'my_2027_plus_v2';
  const AMBIENT_SEC = 2.8;

  let ctx = null;
  let sfxBus = null;
  let bellBus = null;
  let ambBus = null;
  let ambSource = null;
  let ambActiveId = 'off';
  let ambPausedByVis = false;
  const ambBuffers = {};

  function getSettings() {
    try {
      const p = JSON.parse(localStorage.getItem(PLUS_KEY) || '{}');
      const s = p.settings || {};
      return {
        sound: Boolean(s.sound),
        soundVol: typeof s.soundVol === 'number' ? s.soundVol : 0.72,
        soundTheme: s.soundTheme || 'glass', // 'glass' | 'cozy' | 'crisp'
        ambient: s.ambient || 'off',         // 'off' | 'rain' | 'wind' | 'brown'
        ambientVol: typeof s.ambientVol === 'number' ? s.ambientVol : 0.35,
      };
    } catch {
      return { sound: false, soundVol: 0.72, soundTheme: 'glass', ambient: 'off', ambientVol: 0.35 };
    }
  }

  let liveOverride = null;
  const cfg = () => liveOverride || getSettings();

  function ensureCtx() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
      sfxBus = ctx.createGain();
      bellBus = ctx.createGain();
      ambBus = ctx.createGain();
      sfxBus.connect(ctx.destination);
      bellBus.connect(ctx.destination);
      ambBus.connect(ctx.destination);
      applyBusVolumes();
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    } catch {
      return null;
    }
  }

  function applyBusVolumes() {
    if (!ctx) return;
    const s = cfg();
    const t = ctx.currentTime;
    const v = Math.max(0, Math.min(1, Number(s.soundVol) || 0.72));
    const av = Math.max(0, Math.min(1, Number(s.ambientVol) || 0.35));
    sfxBus.gain.setTargetAtTime(v * 0.55, t, 0.03);
    // Rest timer bell stays noticeably louder & clearer than UI taps
    bellBus.gain.setTargetAtTime(Math.min(1, Math.max(0.55, v * 0.95)), t, 0.03);
    ambBus.gain.setTargetAtTime(av * 0.42, t, 0.08);
  }

  // Smooth crossfade loop seam so 2.8s buffer loops forever with zero clicks
  function crossfadeEdges(data, fadeSamples) {
    const len = data.length;
    for (let i = 0; i < fadeSamples; i++) {
      const k = i / fadeSamples;
      const head = data[i];
      const tail = data[len - fadeSamples + i];
      data[i] = tail * (1 - k) + head * k;
    }
  }

  function getAmbientBuffer(kind) {
    if (ambBuffers[kind]) return ambBuffers[kind];
    const c = ensureCtx();
    if (!c) return null;
    const sr = c.sampleRate;
    const len = Math.floor(sr * AMBIENT_SEC);
    const buf = c.createBuffer(1, len, sr);
    const d = buf.getChannelData(0);

    if (kind === 'rain') {
      // Pink-ish soft rain + subtle droplet sparkles
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.96900 * b2 + w * 0.1538520;
        b3 = 0.86650 * b3 + w * 0.3104856;
        b4 = 0.55000 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.0168980;
        const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.075;
        b6 = w * 0.115926;
        const drop = Math.random() < 0.0012 ? (Math.random() * 0.16) : 0;
        d[i] = Math.max(-0.9, Math.min(0.9, pink + drop));
      }
      // Gentle high-cut smoothing pass for cozy indoor rain
      let prev = 0;
      for (let i = 0; i < len; i++) {
        prev = prev * 0.72 + d[i] * 0.28;
        d[i] = prev * 1.15;
      }
    } else if (kind === 'wind') {
      // Slow-modulated night lake breeze (filtered noise with gentle swell)
      let lp = 0, lp2 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        lp = lp * 0.94 + w * 0.06;
        lp2 = lp2 * 0.96 + lp * 0.04;
        const ph = (i / len) * Math.PI * 2;
        const swell = 0.62 + 0.38 * Math.sin(ph);
        d[i] = Math.max(-0.85, Math.min(0.85, lp2 * 5.2 * swell));
      }
    } else {
      // Deep warm brown noise (great for focus & sleep)
      let last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        last = (last + 0.025 * w) / 1.025;
        d[i] = Math.max(-0.85, Math.min(0.85, last * 2.8));
      }
    }

    crossfadeEdges(d, Math.min(Math.floor(sr * 0.18), Math.floor(len * 0.15)));
    ambBuffers[kind] = buf;
    return buf;
  }

  function stopAmbientNode() {
    if (!ambSource) return;
    try {
      ambSource.stop();
      ambSource.disconnect();
    } catch {}
    ambSource = null;
    ambActiveId = 'off';
  }

  function setAmbient(kind, volOverride) {
    const id = ['rain', 'wind', 'brown'].includes(kind) ? kind : 'off';
    if (typeof volOverride === 'number' && ctx) {
      ambBus.gain.setTargetAtTime(Math.max(0, Math.min(1, volOverride)) * 0.42, ctx.currentTime, 0.06);
    }
    if (id === 'off') {
      stopAmbientNode();
      return;
    }
    if (document.hidden) {
      ambActiveId = id;
      ambPausedByVis = true;
      return;
    }
    if (ambActiveId === id && ambSource) {
      applyBusVolumes();
      return;
    }
    const c = ensureCtx();
    if (!c) return;
    stopAmbientNode();
    const buf = getAmbientBuffer(id);
    if (!buf) return;
    try {
      const src = c.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(ambBus);
      applyBusVolumes();
      src.start(c.currentTime);
      ambSource = src;
      ambActiveId = id;
      ambPausedByVis = false;
    } catch {}
  }

  // Tone primitives
  function tone(bus, freqStart, freqEnd, dur, type, peak, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freqStart, t0);
    if (freqEnd && freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + dur);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + Math.min(0.016, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(bus);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noiseBurst(bus, dur, freq, q, peak, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const len = Math.max(256, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const flt = c.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.value = freq;
    flt.Q.value = q;
    const g = c.createGain();
    const t0 = c.currentTime + delay;
    g.gain.setValueAtTime(Math.max(0.0002, peak), t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(bus);
    src.start(t0);
  }

  function themeWave() {
    const th = cfg().soundTheme;
    if (th === 'cozy') return 'triangle';
    if (th === 'crisp') return 'sine';
    return 'sine';
  }
  function themePitch() {
    const th = cfg().soundTheme;
    if (th === 'cozy') return 0.9;
    if (th === 'crisp') return 1.12;
    return 1.0;
  }

  function play(name, arg, force = false) {
    const s = cfg();
    if (!force && !s.sound) return;
    const c = ensureCtx();
    if (!c) return;
    applyBusVolumes();
    const p = themePitch();
    const w = themeWave();

    switch (name) {
      case 'water': {
        // Bubbly liquid plop rising slightly in pitch with fill level (0..8)
        const lvl = Math.max(0, Math.min(10, Number(arg) || 0));
        const base = (310 + lvl * 28) * p;
        tone(sfxBus, base, base * 2.15, 0.13, 'sine', 0.22);
        tone(sfxBus, base * 1.45, base * 2.6, 0.08, 'sine', 0.09, 0.035);
        noiseBurst(sfxBus, 0.06, 1750 + lvl * 120, 3.2, 0.055, 0.008);
        break;
      }
      case 'waterDown': {
        tone(sfxBus, 440 * p, 210 * p, 0.11, 'sine', 0.13);
        break;
      }
      case 'protein': {
        tone(sfxBus, 240 * p, 390 * p, 0.09, 'triangle', 0.16);
        tone(sfxBus, 620 * p, 520 * p, 0.07, 'sine', 0.07, 0.015);
        break;
      }
      case 'proteinStage': {
        // Crisp ceramic bowl stage-up pop + subtle warm shimmer
        tone(sfxBus, 290 * p, 520 * p, 0.12, 'triangle', 0.18);
        tone(sfxBus, 659.25 * p, 880 * p, 0.16, 'sine', 0.12, 0.03);
        tone(sfxBus, 1318.5 * p, 1280 * p, 0.14, 'sine', 0.06, 0.055);
        break;
      }
      case 'ignite': {
        // Subtle low warm molten ignition thrum + crisp metallic set click
        tone(sfxBus, 128, 74, 0.24, 'triangle', 0.20);
        noiseBurst(sfxBus, 0.19, 680, 1.8, 0.075, 0.008);
        tone(sfxBus, 310 * p, 165 * p, 0.075, 'triangle', 0.18);
        tone(sfxBus, 1180, 960, 0.055, 'sine', 0.075, 0.006);
        break;
      }
      case 'check': {
        const notes = s.soundTheme === 'cozy' ? [440, 554.37, 659.25] : [523.25, 659.25, 783.99];
        notes.forEach((f, i) => tone(sfxBus, f * p, f * p, 0.22, w, 0.13 - i * 0.02, i * 0.042));
        break;
      }
      case 'uncheck': {
        tone(sfxBus, 380 * p, 250 * p, 0.1, 'sine', 0.1);
        break;
      }
      case 'tick': {
        tone(sfxBus, 920 * p, 640 * p, 0.032, 'sine', 0.055);
        break;
      }
      case 'bead': {
        tone(sfxBus, 740 * p, 1080 * p, 0.055, 'sine', 0.08);
        break;
      }
      case 'plate': {
        // Light metallic steel plate clink
        tone(sfxBus, 1420, 1280, 0.08, 'triangle', 0.12);
        tone(sfxBus, 2860, 2600, 0.06, 'sine', 0.05, 0.005);
        noiseBurst(sfxBus, 0.04, 3400, 6.0, 0.05);
        break;
      }
      case 'set': {
        const tag = arg || 'N';
        if (tag === 'W') {
          tone(sfxBus, 460 * p, 560 * p, 0.09, 'sine', 0.14);
        } else if (tag === 'S') {
          tone(sfxBus, 540 * p, 700 * p, 0.08, 'triangle', 0.14);
          tone(sfxBus, 720 * p, 920 * p, 0.09, 'triangle', 0.12, 0.05);
        } else if (tag === 'D') {
          tone(sfxBus, 420 * p, 290 * p, 0.13, 'triangle', 0.16);
        } else {
          tone(sfxBus, 310 * p, 165 * p, 0.075, 'triangle', 0.18);
          tone(sfxBus, 1180, 960, 0.055, 'sine', 0.07, 0.006);
        }
        break;
      }
      case 'slideDone': {
        tone(sfxBus, 392 * p, 523.25 * p, 0.18, w, 0.14);
        tone(sfxBus, 659.25 * p, 783.99 * p, 0.24, w, 0.13, 0.06);
        break;
      }
      case 'timer': {
        // Distinct, noticeably LOUDER 3-pulse singing-bowl bell!
        [0, 0.42, 0.84].forEach((d, idx) => {
          const pk = idx === 2 ? 0.34 : 0.26;
          tone(bellBus, 587.33, 585, 0.62, 'sine', pk, d);
          tone(bellBus, 1174.66, 1170, 0.38, 'sine', pk * 0.42, d);
          tone(bellBus, 1762, 1756, 0.22, 'triangle', pk * 0.16, d + 0.01);
        });
        break;
      }
      case 'win': {
        // 4-note warm harp / kalimba celebration tune (100% routine / medal / 100% score)
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          tone(sfxBus, f * p, f * p, 0.38 + i * 0.08, i === 3 ? 'triangle' : 'sine', 0.16, i * 0.09);
        });
        break;
      }
      case 'pinKey': {
        tone(sfxBus, 660, 620, 0.045, 'sine', 0.085);
        break;
      }
      case 'pinErr': {
        tone(sfxBus, 190, 125, 0.18, 'triangle', 0.16);
        tone(sfxBus, 160, 105, 0.2, 'triangle', 0.13, 0.08);
        break;
      }
      default: {
        tone(sfxBus, 523.25 * p, 659.25 * p, 0.14, 'sine', 0.1);
      }
    }
  }

  function syncSettings(nextSettings) {
    liveOverride = nextSettings || null;
    applyBusVolumes();
    const s = cfg();
    if (s.ambient && s.ambient !== 'off') setAmbient(s.ambient, s.ambientVol);
    else stopAmbientNode();
  }

  // Unlock single AudioContext on first user gesture (safe on iOS/Android WebView)
  function unlock() {
    const s = cfg();
    if (s.sound || (s.ambient && s.ambient !== 'off')) {
      ensureCtx();
      if (s.ambient && s.ambient !== 'off' && !ambSource) {
        setAmbient(s.ambient, s.ambientVol);
      }
    }
  }
  ['pointerdown', 'keydown'].forEach((ev) => {
    document.addEventListener(ev, unlock, { passive: true, once: true });
  });

  // Pause & resume ambient loop cleanly when switching apps/tabs
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (ambSource) {
        ambPausedByVis = true;
        try { ambSource.stop(); ambSource.disconnect(); } catch {}
        ambSource = null;
      }
      if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {});
    } else {
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
      const s = cfg();
      if (ambPausedByVis && s.ambient && s.ambient !== 'off') {
        ambPausedByVis = false;
        setAmbient(s.ambient, s.ambientVol);
      }
    }
  });

  // Lightweight delegated listeners for native core Planner controls (zero core code edits!)
  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!target || !target.closest) return;
    // Ignore Fitness/Routine custom buttons (they fire exact typed sounds directly)
    if (target.closest('#vFitness, #fit-dock-bar, #vRoutine, #ps-lock')) return;

    if (target.closest('#tabs button, #fit-mode-pill button')) {
      play('tick');
      return;
    }
    // Core Water card (+1 / -1) on Today (#c0 / #c1 / #c2 with data-c="water")
    const wCard = target.closest('[data-c="water"], #c0, #c1, #c2');
    if (wCard && (wCard.dataset.c === 'water' || /water/i.test((wCard.querySelector('h2')?.textContent || '')))) {
      const btn = target.closest('button');
      if (btn && !btn.closest('h2')) {
        const isLess = btn.classList.contains('less') || /^[−-]$/.test((btn.textContent || '').trim());
        const num = parseInt((wCard.querySelector('h2 span')?.textContent || '0'), 10) || 0;
        play(isLess ? 'waterDown' : 'water', num + (isLess ? -1 : 1));
        if (!isLess) {
          const pad = wCard.querySelector('.pad') || wCard;
          const old = pad.querySelector('.fit-water-splash');
          if (old) old.remove();
          const sp = document.createElement('div');
          sp.className = 'fit-water-splash';
          sp.innerHTML = '<i class="stream"></i>' + [-14, -6, 3, 11, 18].map((bx, i) => `<i class="bub" style="left:calc(50% + ${bx * 0.4}px);width:${5 + (i % 3) * 2}px;height:${5 + (i % 3) * 2}px;--bx:${bx}px;animation-delay:${i * 0.04}s;"></i>`).join('');
          pad.style.position = pad.style.position || 'relative';
          pad.appendChild(sp);
          setTimeout(() => sp.remove(), 500);
        }
      }
      return;
    }
    // Challenge "I did it today" / "Done today"
    if (target.closest('#climb .go2')) {
      play('slideDone');
    }
  }, true);

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (!t || t.type !== 'checkbox') return;
    if (t.closest('#vRoutine, #vFitness')) return;
    play(t.checked ? 'check' : 'uncheck');
  }, true);

  // Detect Move slider reaching "ok" state on Today
  let moveWasOk = false;
  setTimeout(() => {
    const cards = document.getElementById('cards');
    if (!cards) return;
    new MutationObserver(() => {
      const sl = cards.querySelector('.slide');
      const isOk = Boolean(sl && sl.classList.contains('ok'));
      if (isOk && !moveWasOk) play('slideDone');
      moveWasOk = isOk;
    }).observe(cards, { attributes: true, attributeFilter: ['class'], subtree: true });
  }, 500);

  window.My27Sound = {
    play,
    preview: (name) => play(name, name === 'water' ? 4 : undefined, true),
    setAmbient,
    syncSettings,
    unlock,
  };
})();
