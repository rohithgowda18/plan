/* My 2027 — Studio-Grade Web Audio Music, Reverb, Realistic Water & Expressive SFX Engine
   - Single lazy-initialized AudioContext unlocked cleanly on first gesture
   - Master DynamicsCompressorNode so higher volume stays warm, rich & clip-free
   - Procedural 2.4s Stereo Hall Reverb send bus (0 KB asset!)
   - 5 Composed Ambient Tunes: Alpine Drift (Fmaj9), Midnight Lo-Fi (Dm9), Sakura Breeze (Yo harp),
     Aurora Pulse (cosmic swells), Zen Garden (singing bowl), plus World-Synced Auto mode
   - Realistic glass-pour + Helmholtz bubble droplet water SFX (pitch rises 0/8 -> 8/8)
   - Expressive musical SFX across Life Wheel, Sleep Dial, Pop-Up Book, Routine, 3D Muscles,
     Barbell plates/collars, PR Fanfare, Zen Singing Bowl, Rough Day sigh, Export snap & Ctrl+K */
(function () {
  'use strict';

  const PLUS_KEY = 'my_2027_plus_v2';
  const AMBIENT_SEC = 2.8;

  // 5 composed lush musical moods with real chord progressions & melodic phrasing motifs
  const TUNES = {
    alpine: {
      name: 'Alpine Drift',
      chordMs: 4200,
      wave: 'triangle',
      cutoff: 1650,
      reverb: 0.56,
      bassGain: 0.24,
      padGain: 0.135,
      pluckWave: 'sine',
      pluckDecay: 2.8,
      pluckGain: 0.16,
      chords: [
        [174.61, 220.00, 261.63, 329.63, 392.00], // Fmaj9
        [164.81, 196.00, 246.94, 293.66, 392.00], // Em7
        [146.83, 174.61, 220.00, 261.63, 329.63], // Dm9
        [130.81, 164.81, 196.00, 246.94, 293.66], // Cmaj9
      ],
      motifs: [
        [523.25, 659.25, 783.99, 659.25],
        [587.33, 659.25, 880.00, 783.99],
        [659.25, 587.33, 523.25, 440.00],
        [783.99, 659.25, 523.25, 587.33],
      ],
    },
    lofi: {
      name: 'Midnight Lo-Fi',
      chordMs: 3800,
      wave: 'triangle',
      cutoff: 980,
      reverb: 0.42,
      bassGain: 0.28,
      padGain: 0.145,
      pluckWave: 'triangle',
      pluckDecay: 1.55,
      pluckGain: 0.13,
      detune: 7,
      chords: [
        [146.83, 174.61, 220.00, 261.63, 329.63], // Dm9
        [196.00, 246.94, 293.66, 329.63, 349.23], // G13
        [130.81, 164.81, 196.00, 246.94, 293.66], // Cmaj9
        [110.00, 164.81, 196.00, 233.08, 261.63], // A7b9-ish mellow
      ],
      motifs: [
        [523.25, 440.00, 392.00, 440.00],
        [587.33, 523.25, 493.88, 392.00],
        [493.88, 523.25, 659.25, 587.33],
        [440.00, 392.00, 329.63, 392.00],
      ],
    },
    sakura: {
      name: 'Sakura Breeze',
      chordMs: 4400,
      wave: 'sine',
      cutoff: 1950,
      reverb: 0.62,
      bassGain: 0.20,
      padGain: 0.115,
      pluckWave: 'triangle',
      pluckDecay: 1.45,
      pluckGain: 0.17,
      chords: [
        [146.83, 220.00, 293.66, 329.63], // D5add9
        [196.00, 246.94, 293.66, 392.00], // G6
        [164.81, 246.94, 293.66, 392.00], // Em7
        [110.00, 164.81, 220.00, 293.66], // A sus
      ],
      motifs: [
        [587.33, 659.25, 783.99, 880.00],
        [987.77, 880.00, 783.99, 659.25],
        [587.33, 783.99, 659.25, 587.33],
        [880.00, 783.99, 587.33, 659.25],
      ],
    },
    aurora: {
      name: 'Aurora Pulse',
      chordMs: 5200,
      wave: 'sine',
      cutoff: 1500,
      reverb: 0.72,
      bassGain: 0.26,
      padGain: 0.15,
      pluckWave: 'sine',
      pluckDecay: 3.4,
      pluckGain: 0.145,
      detune: 9,
      chords: [
        [110.00, 164.81, 220.00, 246.94, 329.63], // Amadd9
        [174.61, 220.00, 261.63, 329.63, 392.00], // Fmaj9
        [130.81, 196.00, 246.94, 293.66, 329.63], // Cmaj9
        [196.00, 246.94, 293.66, 329.63, 440.00], // G6/9
      ],
      motifs: [
        [659.25, 783.99, 987.77, 880.00],
        [523.25, 659.25, 880.00, 783.99],
        [783.99, 987.77, 1046.5, 880.00],
        [659.25, 587.33, 493.88, 523.25],
      ],
    },
    zen: {
      name: 'Zen Garden',
      chordMs: 5600,
      wave: 'sine',
      cutoff: 1200,
      reverb: 0.78,
      bassGain: 0.24,
      padGain: 0.13,
      pluckWave: 'sine',
      pluckDecay: 3.8,
      pluckGain: 0.135,
      chords: [
        [130.81, 196.00, 261.63, 329.63], // C major open
        [196.00, 246.94, 293.66, 392.00], // G
        [110.00, 164.81, 220.00, 261.63], // Am
        [174.61, 220.00, 261.63, 349.23], // F
      ],
      motifs: [
        [392.00, 523.25, 659.25],
        [493.88, 587.33, 783.99],
        [440.00, 523.25, 659.25],
        [523.25, 440.00, 392.00],
      ],
    },
  };

  let ctx = null;
  let masterComp = null;
  let masterGain = null;
  let reverbNode = null;
  let reverbSend = null;
  let musicBus = null;
  let sfxBus = null;
  let bellBus = null;
  let ambBus = null;
  let ambSource = null;
  let ambActiveId = 'off';
  let ambPausedByVis = false;
  let musicTimer = 0;
  let noteTimer = 0;
  let musicPlaying = false;
  let chordStep = 0;
  let motifPos = 0;
  let tempoScale = 1.0;
  let duckTimer = 0;
  let isDucked = false;
  let sunriseSwelled = false;
  const ambBuffers = {};

  function activeWorld() {
    const bw = (document.body && document.body.dataset && document.body.dataset.world) || '';
    const wl = String(window.LOOK || bw || 'night').toLowerCase();
    if (wl.includes('sakura')) return 'sakura';
    if (wl.includes('alpine')) return 'alpine';
    if (wl.includes('aurora')) return 'aurora';
    if (wl.includes('ocean')) return 'zen';
    if (wl.includes('desert')) return 'zen';
    return 'lofi';
  }

  function activeTuneId() {
    const t = cfg().musicTune || 'auto';
    if (t !== 'auto' && TUNES[t]) return t;
    return activeWorld();
  }

  function getSettings() {
    try {
      const p = JSON.parse(localStorage.getItem(PLUS_KEY) || '{}');
      const s = p.settings || {};
      return {
        sound: Boolean(s.sound),
        soundVol: typeof s.soundVol === 'number' ? s.soundVol : 0.88,
        soundTheme: s.soundTheme || 'glass',
        haptics: s.haptics !== false,
        music: Boolean(s.music),
        musicVol: typeof s.musicVol === 'number' ? s.musicVol : 0.72,
        musicTune: s.musicTune || 'auto',
        ambient: s.ambient || 'off',
        ambientVol: typeof s.ambientVol === 'number' ? s.ambientVol : 0.50,
      };
    } catch {
      return { sound: false, soundVol: 0.88, soundTheme: 'glass', haptics: true, music: false, musicVol: 0.72, musicTune: 'auto', ambient: 'off', ambientVol: 0.50 };
    }
  }
  function saveSettingsPatch(patch) {
    try {
      const p = JSON.parse(localStorage.getItem(PLUS_KEY) || '{}');
      p.settings = Object.assign({}, p.settings || {}, patch);
      localStorage.setItem(PLUS_KEY, JSON.stringify(p));
    } catch {}
  }

  let liveOverride = null;
  const cfg = () => liveOverride || getSettings();

  // Custom Android Haptic Signatures (respects Settings -> haptics toggle)
  const Haptics = {
    tap:       () => { try { if (getSettings().haptics !== false) navigator.vibrate?.(8); } catch {} },
    goal:      () => { try { if (getSettings().haptics !== false) navigator.vibrate?.([14, 60, 18]); } catch {} },
    heartbeat: () => { try { if (getSettings().haptics !== false) navigator.vibrate?.([45, 110, 45, 110, 75]); } catch {} },
  };
  window.My27Haptics = Haptics;

  // Generate warm 2.4s stereo alpine hall impulse response once (0 KB asset!)
  function createHallImpulse(c, seconds = 2.4, decay = 2.8) {
    const len = Math.floor(c.sampleRate * seconds);
    const buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const k = Math.pow(1 - i / len, decay);
        const w = (Math.random() * 2 - 1) * k;
        lp = lp * 0.62 + w * 0.38;
        d[i] = lp * (ch === 0 ? 1 : 0.96);
      }
    }
    return buf;
  }

  function ensureCtx() {
    if (ctx) {
      if (ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {});
      return ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
      masterComp = ctx.createDynamicsCompressor();
      masterComp.threshold.value = -14;
      masterComp.knee.value = 18;
      masterComp.ratio.value = 4;
      masterComp.attack.value = 0.008;
      masterComp.release.value = 0.16;

      masterGain = ctx.createGain();
      masterGain.gain.value = 1.18;

      reverbNode = ctx.createConvolver();
      reverbNode.buffer = createHallImpulse(ctx, 2.4, 2.7);
      reverbSend = ctx.createGain();
      reverbSend.gain.value = 0.42;

      musicBus = ctx.createGain();
      sfxBus = ctx.createGain();
      bellBus = ctx.createGain();
      ambBus = ctx.createGain();

      // Stereo hall reverb wet bus
      reverbSend.connect(reverbNode);
      reverbNode.connect(masterComp);

      // Route dry buses + wet reverb sends cleanly into master compressor
      musicBus.connect(masterComp);
      musicBus.connect(reverbSend);
      sfxBus.connect(masterComp);
      sfxBus.connect(reverbSend);
      bellBus.connect(masterComp);
      bellBus.connect(reverbSend);
      ambBus.connect(masterComp);

      masterComp.connect(masterGain);
      masterGain.connect(ctx.destination);

      applyBusVolumes();
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    } catch {
      return null;
    }
  }

  function applyBusVolumes(duckMul = 1.0) {
    if (!ctx) return;
    const s = cfg();
    const t = ctx.currentTime;
    const v = Math.max(0, Math.min(1, typeof s.soundVol === 'number' ? s.soundVol : 0.88));
    const mv = Math.max(0, Math.min(1, typeof s.musicVol === 'number' ? s.musicVol : 0.72));
    const av = Math.max(0, Math.min(1, typeof s.ambientVol === 'number' ? s.ambientVol : 0.50));
    const tune = TUNES[activeTuneId()] || TUNES.alpine;
    musicBus.gain.setTargetAtTime((musicPlaying && !document.hidden ? mv * 0.88 : 0) * duckMul, t, duckMul < 1 ? 0.04 : 0.16);
    sfxBus.gain.setTargetAtTime(v * 0.85, t, 0.03);
    bellBus.gain.setTargetAtTime(Math.min(1.15, Math.max(0.82, v * 1.05)), t, 0.03);
    ambBus.gain.setTargetAtTime(av * 0.62, t, 0.08);
    if (reverbSend) reverbSend.gain.setTargetAtTime(tune.reverb * 0.55, t, 0.25);
  }

  function duckMusic() {
    if (!ctx || !musicPlaying) return;
    isDucked = true;
    applyBusVolumes(0.76);
    clearTimeout(duckTimer);
    duckTimer = setTimeout(() => { isDucked = false; applyBusVolumes(1.0); }, 380);
  }

  // ---------- Studio-Grade Generative Music Engine (5 Lush Tunes) ----------
  function playPadChord() {
    if (!musicPlaying || document.hidden) return;
    const c = ensureCtx(); if (!c) return;
    const tune = TUNES[activeTuneId()] || TUNES.alpine;
    const chord = tune.chords[chordStep % tune.chords.length];
    const t0 = c.currentTime;
    const dur = (tune.chordMs / 1000) * 1.28 / tempoScale;

    // Warm electric Rhodes/pad voices with subtle stereo detune chorus
    chord.forEach((f, idx) => {
      const isBass = idx === 0;
      const voices = isBass ? [0] : [-(tune.detune || 5), (tune.detune || 5)];
      voices.forEach((det) => {
        const osc = c.createOscillator();
        const flt = c.createBiquadFilter();
        const g = c.createGain();
        osc.type = isBass ? 'sine' : tune.wave;
        osc.frequency.setValueAtTime(f, t0);
        if (det) osc.detune.setValueAtTime(det, t0);

        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(isBass ? 420 : tune.cutoff * 0.72, t0);
        flt.frequency.exponentialRampToValueAtTime(isBass ? 360 : tune.cutoff, t0 + dur * 0.35);
        flt.frequency.exponentialRampToValueAtTime(isBass ? 280 : tune.cutoff * 0.6, t0 + dur);

        const peak = (isBass ? tune.bassGain : tune.padGain / voices.length) * (tempoScale < 0.9 ? 0.85 : 1.0);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(peak, t0 + (isBass ? 0.45 : 0.95));
        g.gain.exponentialRampToValueAtTime(peak * 0.62, t0 + dur * 0.68);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.4);

        osc.connect(flt); flt.connect(g); g.connect(musicBus);
        osc.start(t0); osc.stop(t0 + dur + 0.45);
      });
    });

    // Play composed melodic arpeggio motif timed gently across this chord bar!
    const motif = tune.motifs[chordStep % tune.motifs.length] || [];
    const stepGap = (tune.chordMs / 1000) / Math.max(4, motif.length + 0.6) / tempoScale;
    motif.forEach((mf, mi) => {
      const mt = t0 + 0.35 + mi * stepGap;
      if (Math.random() < 0.92) playMelodyNote(c, mf, tune, mt, mi === 0 ? 1.0 : 0.82);
    });

    chordStep++;
    motifPos = (motifPos + 1) % 4;
    musicTimer = setTimeout(playPadChord, Math.round(tune.chordMs / tempoScale));
  }

  function playMelodyNote(c, freq, tune, startTime, gainMul = 1.0) {
    const osc = c.createOscillator();
    const over = c.createOscillator();
    const og = c.createGain();
    const g = c.createGain();
    osc.type = tune.pluckWave;
    over.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    over.frequency.setValueAtTime(tune.name === 'Sakura Breeze' ? freq * 3 : freq * 2, startTime);
    og.gain.value = tune.name === 'Zen Garden' ? 0.24 : 0.16;

    const pk = tune.pluckGain * gainMul;
    const dur = tune.pluckDecay / tempoScale;
    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.exponentialRampToValueAtTime(pk, startTime + (tune.name === 'Sakura Breeze' ? 0.014 : 0.032));
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    osc.connect(g);
    over.connect(og); og.connect(g);
    g.connect(musicBus);
    osc.start(startTime); over.start(startTime);
    osc.stop(startTime + dur + 0.08); over.stop(startTime + dur + 0.08);
  }

  function startMusic() {
    if (musicPlaying) return;
    const c = ensureCtx(); if (!c) return;
    musicPlaying = true;
    applyBusVolumes(isDucked ? 0.76 : 1.0);
    playPadChord();
    updateHeaderPill();
  }

  function stopMusic() {
    musicPlaying = false;
    clearTimeout(musicTimer);
    clearTimeout(noteTimer);
    if (ctx && musicBus) musicBus.gain.setTargetAtTime(0, ctx.currentTime, 0.22);
    updateHeaderPill();
  }

  function restartTuneNow() {
    clearTimeout(musicTimer);
    chordStep = 0;
    if (musicPlaying) { applyBusVolumes(); playPadChord(); }
  }

  function triggerSunriseSwell() {
    if (sunriseSwelled) return;
    const s = cfg();
    if (!s.sound && !s.music) return;
    const c = ensureCtx(); if (!c) return;
    sunriseSwelled = true;
    const t0 = c.currentTime;
    [261.63, 329.63, 392.0, 493.88, 587.33, 783.99, 1046.5].forEach((f, i) => {
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = i < 3 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, t0 + i * 0.11);
      g.gain.setValueAtTime(0.0001, t0 + i * 0.11);
      g.gain.exponentialRampToValueAtTime(0.115, t0 + i * 0.11 + 0.55);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.11 + 2.8);
      osc.connect(g); g.connect(sfxBus);
      osc.start(t0 + i * 0.11); osc.stop(t0 + i * 0.11 + 2.9);
    });
  }

  // ---------- Ambient Soundscape Loops ----------
  function crossfadeEdges(data, fadeSamples) {
    const len = data.length;
    for (let i = 0; i < fadeSamples; i++) {
      const k = i / fadeSamples;
      data[i] = data[len - fadeSamples + i] * (1 - k) + data[i] * k;
    }
  }
  function getAmbientBuffer(kind) {
    if (ambBuffers[kind]) return ambBuffers[kind];
    const c = ensureCtx(); if (!c) return null;
    const sr = c.sampleRate, len = Math.floor(sr * AMBIENT_SEC);
    const buf = c.createBuffer(1, len, sr), d = buf.getChannelData(0);
    if (kind === 'rain') {
      let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;
      for (let i=0;i<len;i++){
        const w=Math.random()*2-1;
        b0=.99886*b0+w*.0555179; b1=.99332*b1+w*.0750759; b2=.969*b2+w*.153852;
        b3=.8665*b3+w*.3104856; b4=.55*b4+w*.5329522; b5=-.7616*b5-w*.016898;
        const pink=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.075; b6=w*.115926;
        d[i]=Math.max(-.9,Math.min(.9,pink+(Math.random()<.0012?Math.random()*.16:0)));
      }
      let prev=0; for(let i=0;i<len;i++){prev=prev*.72+d[i]*.28;d[i]=prev*1.25;}
    } else if (kind === 'wind') {
      let lp=0,lp2=0;
      for(let i=0;i<len;i++){const w=Math.random()*2-1;lp=lp*.94+w*.06;lp2=lp2*.96+lp*.04;d[i]=Math.max(-.85,Math.min(.85,lp2*5.4*(.62+.38*Math.sin((i/len)*Math.PI*2))));}
    } else {
      let last=0;
      for(let i=0;i<len;i++){const w=Math.random()*2-1;last=(last+.025*w)/1.025;d[i]=Math.max(-.85,Math.min(.85,last*3.0));}
    }
    crossfadeEdges(d, Math.min(Math.floor(sr * 0.18), Math.floor(len * 0.15)));
    ambBuffers[kind] = buf;
    return buf;
  }
  function stopAmbientNode() {
    if (!ambSource) return;
    try { ambSource.stop(); ambSource.disconnect(); } catch {}
    ambSource = null; ambActiveId = 'off';
  }
  function setAmbient(kind, volOverride) {
    const id = ['rain', 'wind', 'brown'].includes(kind) ? kind : 'off';
    if (typeof volOverride === 'number' && ctx) ambBus.gain.setTargetAtTime(Math.max(0, Math.min(1, volOverride)) * 0.62, ctx.currentTime, 0.06);
    if (id === 'off') { stopAmbientNode(); return; }
    if (document.hidden) { ambActiveId = id; ambPausedByVis = true; return; }
    if (ambActiveId === id && ambSource) { applyBusVolumes(); return; }
    const c = ensureCtx(); if (!c) return;
    stopAmbientNode();
    const buf = getAmbientBuffer(id); if (!buf) return;
    try {
      const src = c.createBufferSource();
      src.buffer = buf; src.loop = true; src.connect(ambBus);
      applyBusVolumes(); src.start(c.currentTime);
      ambSource = src; ambActiveId = id; ambPausedByVis = false;
    } catch {}
  }

  // ---------- SFX Primitives ----------
  function tone(bus, freqStart, freqEnd, dur, type, peak, delay = 0) {
    const c = ensureCtx(); if (!c) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freqStart, t0);
    if (freqEnd && freqEnd !== freqStart) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + Math.min(0.015, dur * 0.24));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(bus);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }
  function noiseBurst(bus, dur, freqStart, freqEnd, q, peak, delay = 0) {
    const c = ensureCtx(); if (!c) return;
    const len = Math.max(256, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      lp = lp * 0.45 + (Math.random() * 2 - 1) * 0.55;
      d[i] = lp * env;
    }
    const src = c.createBufferSource(); src.buffer = buf;
    const flt = c.createBiquadFilter(); flt.type = 'bandpass';
    const t0 = c.currentTime + delay;
    flt.frequency.setValueAtTime(freqStart, t0);
    if (freqEnd && freqEnd !== freqStart) flt.frequency.exponentialRampToValueAtTime(Math.max(80, freqEnd), t0 + dur);
    flt.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(Math.max(0.0002, peak), t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(flt); flt.connect(g); g.connect(bus);
    src.start(t0);
  }
  function themeWave() { return cfg().soundTheme === 'cozy' ? 'triangle' : 'sine'; }
  function themePitch() { const th = cfg().soundTheme; return th === 'cozy' ? 0.92 : th === 'crisp' ? 1.12 : 1.0; }

  // Realistic glass-pour + Helmholtz bubble droplet water sound!
  function playRealisticWater(lvl, p) {
    const fill = Math.max(0, Math.min(8, lvl));
    const pitchLift = 1 + fill * 0.065;
    // 1. Soft rushing glass-pour stream (bandpass noise sweeping upward as glass fills)
    noiseBurst(sfxBus, 0.24, 920 * pitchLift, 1680 * pitchLift, 2.2, 0.16, 0);
    noiseBurst(sfxBus, 0.14, 2100 * pitchLift, 2900 * pitchLift, 4.5, 0.075, 0.05);
    // 2. Three natural resonant bubble-droplet plops ("bloop-plip-ting!")
    const drops = [
      [0.015, 420, 690, 0.068, 0.20],
      [0.095, 580, 960, 0.060, 0.15],
      [0.165, 760, 1190, 0.052, 0.11],
    ];
    drops.forEach(([dly, f0, f1, dur, pk]) => {
      tone(sfxBus, f0 * pitchLift * p, f1 * pitchLift * p, dur, 'sine', pk, dly);
    });
    // 3. Crystal glass rim chime when hitting full 8/8 goal!
    if (fill >= 8) {
      tone(sfxBus, 1567.98 * p, 1562 * p, 0.55, 'sine', 0.14, 0.18);
      tone(sfxBus, 3135.96 * p, 3120 * p, 0.32, 'sine', 0.05, 0.185);
    }
  }

  function play(name, arg, force = false) {
    const s = cfg();
    if (!force && !s.sound) return;
    const c = ensureCtx(); if (!c) return;
    duckMusic();
    applyBusVolumes(isDucked ? 0.76 : 1.0);
    const p = themePitch(), w = themeWave();

    switch (name) {
      case 'water':
        Haptics.tap();
        playRealisticWater(Number(arg) || 1, p);
        break;
      case 'waterDown':
        tone(sfxBus, 520 * p, 260 * p, 0.11, 'sine', 0.15);
        noiseBurst(sfxBus, 0.09, 1300, 650, 3.0, 0.06);
        break;
      case 'protein':
        Haptics.tap();
        tone(sfxBus, 261.63 * p, 392 * p, 0.11, 'triangle', 0.21);
        tone(sfxBus, 659.25 * p, 587.33 * p, 0.09, 'sine', 0.11, 0.02);
        break;
      case 'proteinStage':
        Haptics.goal();
        [392.0, 523.25, 659.25, 783.99].forEach((f, i) => tone(sfxBus, f * p, f * p, 0.28, 'triangle', 0.16, i * 0.045));
        break;
      case 'ignite':
        Haptics.tap();
        tone(sfxBus, 138, 68, 0.28, 'triangle', 0.26);
        noiseBurst(sfxBus, 0.22, 520, 1180, 1.8, 0.11, 0.005);
        tone(sfxBus, 330 * p, 190 * p, 0.09, 'triangle', 0.20);
        tone(sfxBus, 1280, 960, 0.08, 'sine', 0.10, 0.008);
        break;
      case 'check': {
        Haptics.tap();
        const notes = s.soundTheme === 'cozy' ? [440, 554.37, 659.25] : [523.25, 659.25, 783.99];
        notes.forEach((f, i) => tone(sfxBus, f * p, f * p, 0.28, w, 0.18 - i * 0.02, i * 0.042));
        break;
      }
      case 'uncheck':
        tone(sfxBus, 392 * p, 261.63 * p, 0.11, 'sine', 0.13);
        break;
      case 'tick':
        tone(sfxBus, 880 * p, 620 * p, 0.04, 'sine', 0.085);
        break;
      case 'bead':
        tone(sfxBus, 740 * p, 1120 * p, 0.075, 'sine', 0.12);
        break;
      case 'plate':
        Haptics.tap();
        tone(sfxBus, 112, 48, 0.13, 'triangle', 0.30);
        noiseBurst(sfxBus, 0.055, 2200, 1400, 3.2, 0.11, 0.0);
        tone(sfxBus, 860 * p, 845 * p, 0.20, 'sine', 0.14, 0.016);
        tone(sfxBus, 1340 * p, 1310 * p, 0.16, 'sine', 0.085, 0.022);
        tone(sfxBus, 2240 * p, 2180 * p, 0.09, 'sine', 0.045, 0.026);
        break;
      case 'collar':
        Haptics.tap();
        tone(sfxBus, 640 * p, 420 * p, 0.065, 'triangle', 0.18);
        tone(sfxBus, 1920, 1680, 0.06, 'sine', 0.09, 0.012);
        break;
      case 'set': {
        Haptics.tap();
        const tag = arg || 'N';
        if (tag === 'W') tone(sfxBus, 460 * p, 587 * p, 0.12, 'sine', 0.19);
        else if (tag === 'S') { tone(sfxBus, 540 * p, 700 * p, 0.10, 'triangle', 0.18); tone(sfxBus, 720 * p, 960 * p, 0.12, 'triangle', 0.16, 0.05); }
        else if (tag === 'D') tone(sfxBus, 440 * p, 293 * p, 0.16, 'triangle', 0.21);
        else { tone(sfxBus, 320 * p, 175 * p, 0.09, 'triangle', 0.22); tone(sfxBus, 1240, 980, 0.07, 'sine', 0.10, 0.008); }
        break;
      }
      case 'prFanfare':
        Haptics.goal();
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
          tone(sfxBus, f * p, f * p, 0.55, i >= 3 ? 'triangle' : 'sine', 0.20, i * 0.065);
        });
        break;
      case 'lifeNote': {
        const lvl = Math.max(1, Math.min(10, Number(arg) || 5));
        const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 987.77];
        const f = scale[lvl - 1] * p;
        tone(sfxBus, f, f, 0.34, 'triangle', 0.16);
        tone(sfxBus, f * 2, f * 2, 0.2, 'sine', 0.07, 0.01);
        break;
      }
      case 'sleepTick':
        tone(sfxBus, 659.25 * p, 640 * p, 0.16, 'sine', 0.085);
        break;
      case 'bookOpen':
        noiseBurst(sfxBus, 0.18, 900, 2200, 1.5, 0.09);
        [392.0, 493.88, 587.33, 783.99, 987.77].forEach((f, i) => tone(sfxBus, f * p, f * p, 0.44, 'sine', 0.13, 0.04 + i * 0.055));
        break;
      case 'pageFlip':
        noiseBurst(sfxBus, 0.11, 1400, 2600, 2.2, 0.085);
        tone(sfxBus, 587.33 * p, 783.99 * p, 0.10, 'sine', 0.075, 0.02);
        break;
      case 'routineDone':
        Haptics.goal();
        [392.0, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(sfxBus, f * p, f * p, 0.46, 'sine', 0.17, i * 0.06));
        break;
      case 'muscleFocus':
        Haptics.tap();
        tone(sfxBus, 293.66 * p, 587.33 * p, 0.14, 'sine', 0.14);
        tone(sfxBus, 880 * p, 860 * p, 0.28, 'sine', 0.11, 0.03);
        break;
      case 'worldShift': {
        const tn = TUNES[activeTuneId()] || TUNES.alpine;
        const ch = tn.chords[0] || [261.63, 329.63, 392];
        ch.slice(0, 4).forEach((f, i) => tone(sfxBus, f * 2, f * 2, 0.65, 'sine', 0.11, i * 0.055));
        break;
      }
      case 'cmdk':
        tone(sfxBus, 587.33 * p, 880 * p, 0.09, 'sine', 0.11);
        tone(sfxBus, 1174.66 * p, 1160 * p, 0.12, 'sine', 0.06, 0.025);
        break;
      case 'roughOn':
        [196.0, 246.94, 293.66].forEach((f, i) => tone(sfxBus, f, f * 0.99, 1.15, 'sine', 0.13, i * 0.08));
        break;
      case 'bowlStrike':
        Haptics.tap();
        tone(bellBus, 256, 255, 2.6, 'sine', 0.24);
        tone(bellBus, 512, 510, 1.9, 'sine', 0.11, 0.01);
        tone(bellBus, 768, 766, 1.2, 'triangle', 0.05, 0.015);
        break;
      case 'exportSnap':
        noiseBurst(sfxBus, 0.06, 2800, 1200, 2.5, 0.14);
        [523.25, 783.99, 1046.5].forEach((f, i) => tone(sfxBus, f * p, f * p, 0.3, 'sine', 0.13, 0.03 + i * 0.045));
        break;
      case 'slideDone':
        Haptics.goal();
        tone(sfxBus, 392 * p, 523.25 * p, 0.22, w, 0.20);
        tone(sfxBus, 659.25 * p, 783.99 * p, 0.32, w, 0.18, 0.06);
        tone(sfxBus, 1046.5 * p, 1046.5 * p, 0.38, 'sine', 0.12, 0.12);
        break;
      case 'timer':
        Haptics.heartbeat();
        [0, 0.42, 0.84].forEach((d, idx) => {
          const pk = idx === 2 ? 0.38 : 0.30;
          tone(bellBus, 587.33, 585, 0.72, 'sine', pk, d);
          tone(bellBus, 1174.66, 1170, 0.46, 'sine', pk * 0.45, d);
          tone(bellBus, 1762, 1756, 0.28, 'triangle', pk * 0.18, d + 0.01);
        });
        break;
      case 'win':
        Haptics.goal();
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(sfxBus, f * p, f * p, 0.48 + i * 0.08, i === 3 ? 'triangle' : 'sine', 0.21, i * 0.085));
        break;
      case 'pinKey': tone(sfxBus, 660, 620, 0.045, 'sine', 0.11); break;
      case 'pinErr': tone(sfxBus, 190, 125, 0.18, 'triangle', 0.19); tone(sfxBus, 160, 105, 0.2, 'triangle', 0.16, 0.08); break;
      default: tone(sfxBus, 523.25 * p, 659.25 * p, 0.16, 'sine', 0.14);
    }
  }

  function syncSettings(nextSettings) {
    const prevTune = activeTuneId();
    liveOverride = nextSettings || null;
    applyBusVolumes(isDucked ? 0.76 : 1.0);
    const s = cfg();
    if (s.ambient && s.ambient !== 'off') setAmbient(s.ambient, s.ambientVol);
    else stopAmbientNode();
    if (s.music && !document.hidden) {
      if (!musicPlaying) startMusic();
      else if (activeTuneId() !== prevTune) restartTuneNow();
    } else if (!s.music) {
      stopMusic();
    }
    updateHeaderPill();
  }

  // ---------- 1-Tap Top-Bar Sound Pill ----------
  function iconSvg(on) {
    return on
      ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>'
      : '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
  }
  function updateHeaderPill() {
    const btn = document.getElementById('hdr-sound-btn');
    if (!btn) return;
    const s = cfg();
    const active = Boolean(s.music || s.sound);
    btn.setAttribute('aria-pressed', String(active));
    btn.title = active ? 'Mute sound & living tune' : 'Enable sound & living tune';
    btn.innerHTML = iconSvg(active);
    btn.classList.toggle('is-on', active);
  }
  function injectHeaderPill() {
    const header = document.querySelector('header');
    if (!header || document.getElementById('hdr-sound-btn')) return;
    const btn = document.createElement('button');
    btn.id = 'hdr-sound-btn';
    btn.type = 'button';
    btn.className = 'hdr-icon-pill';
    btn.setAttribute('aria-label', 'Toggle living soundscape');
    btn.onclick = () => {
      const s = getSettings();
      const next = !(s.music || s.sound);
      saveSettingsPatch({ sound: next, music: next });
      liveOverride = null;
      if (next) { ensureCtx(); startMusic(); play('worldShift', null, true); }
      else { stopMusic(); stopAmbientNode(); }
      updateHeaderPill();
    };
    const mb = header.querySelector('#mb');
    if (mb) header.insertBefore(btn, mb);
    else header.appendChild(btn);
    updateHeaderPill();
  }

  function unlock() {
    const s = cfg();
    if (s.sound || s.music || (s.ambient && s.ambient !== 'off')) {
      ensureCtx();
      if (s.music && !musicPlaying) startMusic();
      if (s.ambient && s.ambient !== 'off' && !ambSource) setAmbient(s.ambient, s.ambientVol);
    }
  }
  ['pointerdown', 'keydown'].forEach((ev) => document.addEventListener(ev, unlock, { passive: true, once: true }));

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (ctx && musicBus) musicBus.gain.setTargetAtTime(0, ctx.currentTime, 0.14);
      clearTimeout(musicTimer); clearTimeout(noteTimer);
      if (ambSource) { ambPausedByVis = true; try { ambSource.stop(); ambSource.disconnect(); } catch {} ambSource = null; }
      if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {});
    } else {
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
      const s = cfg();
      if (musicPlaying && s.music) { applyBusVolumes(1.0); playPadChord(); }
      if (ambPausedByVis && s.ambient && s.ambient !== 'off') { ambPausedByVis = false; setAmbient(s.ambient, s.ambientVol); }
    }
  });

  // Delegated core Planner listeners: Water pour, Tabs, Sleep dial, Life Wheel, Pop-Up Book, Climb!
  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!target || !target.closest) return;
    if (target.closest('#vFitness, #fit-dock-bar, #vRoutine, #ps-lock, #hdr-sound-btn')) return;
    if (target.closest('#tabs button, #fit-mode-pill button')) { play('tick'); return; }
    if (target.closest('#year button')) { play('bookOpen'); return; }
    const wCard = target.closest('[data-c="water"], #c0, #c1, #c2');
    if (wCard && (wCard.dataset.c === 'water' || /water/i.test((wCard.querySelector('h2')?.textContent || '')))) {
      const btn = target.closest('button');
      if (btn && !btn.closest('h2')) {
        const isLess = btn.classList.contains('less') || /^[−-]$/.test((btn.textContent || '').trim());
        const num = parseInt((wCard.querySelector('h2 span')?.textContent || '0'), 10) || 0;
        play(isLess ? 'waterDown' : 'water', num + (isLess ? -1 : 1));
        if (!isLess) {
          const pad = wCard.querySelector('.pad') || wCard;
          const old = pad.querySelector('.fit-water-splash'); if (old) old.remove();
          const sp = document.createElement('div'); sp.className = 'fit-water-splash';
          sp.innerHTML = '<i class="stream"></i>' + [-14,-6,3,11,18].map((bx,i)=>`<i class="bub" style="left:calc(50% + ${bx*.4}px);width:${5+(i%3)*2}px;height:${5+(i%3)*2}px;--bx:${bx}px;animation-delay:${i*.04}s;"></i>`).join('');
          pad.style.position = pad.style.position || 'relative';
          pad.appendChild(sp); setTimeout(() => sp.remove(), 500);
        }
      }
      return;
    }
    // Life Wheel rating +/- buttons
    const lRow = target.closest('#vLife button');
    if (lRow) {
      const txt = (lRow.textContent || '').trim();
      if (txt === '+' || txt === '−' || txt === '-') {
        const parent = lRow.closest('div');
        const val = parseInt((parent?.textContent || '').match(/\b(10|[1-9])\b/)?.[0] || '5', 10) || 5;
        play('lifeNote', Math.max(1, Math.min(10, val + (txt === '+' ? 1 : -1))));
        return;
      }
    }
    if (target.closest('#climb .go2')) play('slideDone');
    // Pop-up book page turns
    if (target.closest('#bk button, .pb-nav button, .pb-arrow')) play('pageFlip');
  }, true);

  // Sleep moon arc gentle lullaby tick while dragging
  let lastSleepH = -1;
  document.addEventListener('pointermove', (e) => {
    if (!e.buttons || !e.target?.closest?.('.dl')) return;
    const hrTxt = e.target.closest('.dl')?.querySelector('.hr')?.textContent || '';
    const h = parseInt(hrTxt, 10);
    if (!Number.isNaN(h) && h !== lastSleepH) {
      lastSleepH = h;
      play('sleepTick');
    }
  }, { passive: true });

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (!t || t.type !== 'checkbox' || t.closest('#vRoutine, #vFitness')) return;
    play(t.checked ? 'check' : 'uncheck');
  }, true);

  let moveWasOk = false;
  setTimeout(() => {
    injectHeaderPill();
    const cards = document.getElementById('cards');
    if (!cards) return;
    new MutationObserver(() => {
      const sl = cards.querySelector('.slide');
      const isOk = Boolean(sl && sl.classList.contains('ok'));
      if (isOk && !moveWasOk) play('slideDone');
      moveWasOk = isOk;
    }).observe(cards, { attributes: true, attributeFilter: ['class'], subtree: true });
  }, 420);

  window.My27Sound = {
    play,
    preview: (name) => play(name, name === 'water' ? 5 : name === 'lifeNote' ? 7 : undefined, true),
    previewTune: (tuneId) => {
      saveSettingsPatch({ musicTune: tuneId, music: true, sound: true });
      liveOverride = null;
      ensureCtx();
      if (!musicPlaying) startMusic();
      else restartTuneNow();
      play('worldShift', null, true);
    },
    getTunes: () => Object.entries(TUNES).map(([id, t]) => ({ id, name: t.name })),
    setAmbient,
    setMusic: (on) => (on ? startMusic() : stopMusic()),
    setTempoScale: (k) => { tempoScale = Math.max(0.55, Math.min(1.3, Number(k) || 1.0)); },
    triggerSunriseSwell,
    resetSunriseSwell: () => { sunriseSwelled = false; },
    syncSettings,
    unlock,
  };
})();
