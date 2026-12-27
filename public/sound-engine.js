/* My 2027 — Zero-KB Generative "Living Atmosphere" Audio, 3-Bus Mixer & Haptics Engine
   - Single lazy-initialized AudioContext unlocked cleanly on first user gesture
   - 3-Bus Mixer: musicBus (generative ~55 BPM tune), ambientBus (rain/wind/brown), sfxBus + bellBus
   - Smart Auto-Ducking: interactive SFX gently ducks musicBus by ~25% for 400ms
   - World-Synced Harmony: Night (Rhodes), Alpine (glass bell), Sakura (koto), Ocean, Desert, Sunrise swell
   - 1-Tap Top-Bar Sound Pill (#hdr-sound-pill) + smooth visibilitychange fade-out/resume
   - Custom Android Haptic Signatures (window.My27Haptics) */
(function () {
  'use strict';

  const PLUS_KEY = 'my_2027_plus_v2';
  const AMBIENT_SEC = 2.8;

  // World-synced generative scales (Hz)
  const WORLD_SCALES = {
    night:  { wave: 'sine',     chords: [[110,164.81,196,246.94],[87.31,130.81,164.81,196],[130.81,164.81,196,246.94],[98,146.83,196,246.94]], notes: [220,261.63,293.66,329.63,392,440,493.88,523.25], pluckDecay: 2.2 },
    alpine: { wave: 'triangle', chords: [[130.81,196,246.94,293.66],[174.61,220,261.63,329.63],[164.81,246.94,293.66,392],[146.83,220,261.63,329.63]], notes: [523.25,587.33,659.25,783.99,880,987.77,1046.5], pluckDecay: 2.8 },
    sakura: { wave: 'triangle', chords: [[146.83,164.81,220,261.63],[130.81,164.81,220,246.94],[110,164.81,220,261.63],[146.83,220,261.63,329.63]], notes: [293.66,329.63,392,440,523.25,587.33,659.25,783.99], pluckDecay: 1.5 },
    ocean:  { wave: 'sine',     chords: [[98,146.83,196,246.94],[130.81,196,246.94,329.63],[110,164.81,196,261.63],[87.31,130.81,174.61,220]], notes: [196,246.94,293.66,329.63,392,493.88,587.33], pluckDecay: 2.9 },
    desert: { wave: 'triangle', chords: [[146.83,220,293.66,329.63],[130.81,196,261.63,293.66],[110,164.81,220,261.63],[98,146.83,220,246.94]], notes: [293.66,329.63,392,440,493.88,587.33], pluckDecay: 1.9 },
    aurora: { wave: 'sine',     chords: [[130.81,196,246.94,329.63],[110,164.81,220,293.66],[146.83,220,293.66,349.23],[98,146.83,196,293.66]], notes: [392,493.88,523.25,587.33,659.25,783.99,987.77], pluckDecay: 3.1 },
  };

  let ctx = null;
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
  let tempoScale = 1.0; // 0.78 during Rough Day Rescue Mode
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
    if (wl.includes('ocean')) return 'ocean';
    if (wl.includes('desert')) return 'desert';
    return 'night';
  }

  function getSettings() {
    try {
      const p = JSON.parse(localStorage.getItem(PLUS_KEY) || '{}');
      const s = p.settings || {};
      return {
        sound: Boolean(s.sound),
        soundVol: typeof s.soundVol === 'number' ? s.soundVol : 0.72,
        soundTheme: s.soundTheme || 'glass',
        haptics: s.haptics !== false,
        music: Boolean(s.music),
        musicVol: typeof s.musicVol === 'number' ? s.musicVol : 0.36,
        ambient: s.ambient || 'off',
        ambientVol: typeof s.ambientVol === 'number' ? s.ambientVol : 0.35,
      };
    } catch {
      return { sound: false, soundVol: 0.72, soundTheme: 'glass', haptics: true, music: false, musicVol: 0.36, ambient: 'off', ambientVol: 0.35 };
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

  function ensureCtx() {
    if (ctx) {
      if (ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {});
      return ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
      musicBus = ctx.createGain();
      sfxBus = ctx.createGain();
      bellBus = ctx.createGain();
      ambBus = ctx.createGain();
      musicBus.connect(ctx.destination);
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

  function applyBusVolumes(duckMul = 1.0) {
    if (!ctx) return;
    const s = cfg();
    const t = ctx.currentTime;
    const v = Math.max(0, Math.min(1, Number(s.soundVol) || 0.72));
    const mv = Math.max(0, Math.min(1, Number(s.musicVol) || 0.36));
    const av = Math.max(0, Math.min(1, Number(s.ambientVol) || 0.35));
    musicBus.gain.setTargetAtTime((musicPlaying && !document.hidden ? mv * 0.42 : 0) * duckMul, t, duckMul < 1 ? 0.04 : 0.18);
    sfxBus.gain.setTargetAtTime(v * 0.55, t, 0.03);
    bellBus.gain.setTargetAtTime(Math.min(1, Math.max(0.55, v * 0.95)), t, 0.03);
    ambBus.gain.setTargetAtTime(av * 0.42, t, 0.08);
  }

  // Smoothly duck background generative music by ~25% for 400ms whenever SFX plays
  function duckMusic() {
    if (!ctx || !musicPlaying) return;
    isDucked = true;
    applyBusVolumes(0.74);
    clearTimeout(duckTimer);
    duckTimer = setTimeout(() => {
      isDucked = false;
      applyBusVolumes(1.0);
    }, 400);
  }

  // ---------- Generative "Living Atmosphere" Music Engine (~55 BPM, 0 KB) ----------
  function playPadChord() {
    if (!musicPlaying || document.hidden) return;
    const c = ensureCtx();
    if (!c) return;
    const world = WORLD_SCALES[activeWorld()] || WORLD_SCALES.night;
    const chord = world.chords[chordStep % world.chords.length];
    chordStep++;
    const dur = 5.4 / tempoScale;
    const t0 = c.currentTime;

    chord.forEach((f, idx) => {
      const osc = c.createOscillator();
      const flt = c.createBiquadFilter();
      const g = c.createGain();
      osc.type = idx === 0 ? 'sine' : world.wave;
      osc.frequency.setValueAtTime(f * (1 + (Math.random() - 0.5) * 0.0025), t0);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(activeWorld() === 'alpine' ? 1400 : 880, t0);
      const peak = (idx === 0 ? 0.16 : 0.075) * (tempoScale < 0.9 ? 0.82 : 1.0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(peak, t0 + 1.45);
      g.gain.exponentialRampToValueAtTime(peak * 0.65, t0 + dur * 0.68);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.6);
      osc.connect(flt);
      flt.connect(g);
      g.connect(musicBus);
      osc.start(t0);
      osc.stop(t0 + dur + 0.65);
    });

    musicTimer = setTimeout(playPadChord, Math.round((4400 / tempoScale) + Math.random() * 450));
  }

  function playGentleNote() {
    if (!musicPlaying || document.hidden) return;
    const c = ensureCtx();
    if (!c) return;
    // 72% chance to play a sparse kalimba/glass-harp/koto note so breathing gaps remain natural
    if (Math.random() < 0.72) {
      const wId = activeWorld();
      const world = WORLD_SCALES[wId] || WORLD_SCALES.night;
      const f = world.notes[Math.floor(Math.random() * world.notes.length)];
      const t0 = c.currentTime;
      const osc = c.createOscillator();
      const over = c.createOscillator();
      const g = c.createGain();
      osc.type = wId === 'sakura' ? 'triangle' : 'sine';
      over.type = 'sine';
      osc.frequency.setValueAtTime(f, t0);
      over.frequency.setValueAtTime(wId === 'alpine' ? f * 2.0 : f * 3.0, t0);
      const dur = world.pluckDecay / tempoScale;
      const pk = 0.068 + Math.random() * 0.025;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(pk, t0 + (wId === 'sakura' ? 0.012 : 0.028));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      const og = c.createGain(); og.gain.value = 0.18;
      osc.connect(g); over.connect(og); og.connect(g); g.connect(musicBus);
      osc.start(t0); over.start(t0);
      osc.stop(t0 + dur + 0.05); over.stop(t0 + dur + 0.05);
    }
    const nextMs = Math.round(((1350 + Math.random() * 1900) / tempoScale));
    noteTimer = setTimeout(playGentleNote, nextMs);
  }

  function startMusic() {
    if (musicPlaying) return;
    const c = ensureCtx();
    if (!c) return;
    musicPlaying = true;
    applyBusVolumes(isDucked ? 0.74 : 1.0);
    playPadChord();
    noteTimer = setTimeout(playGentleNote, 900);
    updateHeaderPill();
  }

  function stopMusic() {
    musicPlaying = false;
    clearTimeout(musicTimer);
    clearTimeout(noteTimer);
    if (ctx && musicBus) musicBus.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
    updateHeaderPill();
  }

  function triggerSunriseSwell() {
    if (sunriseSwelled) return;
    const s = cfg();
    if (!s.sound && !s.music) return;
    const c = ensureCtx();
    if (!c) return;
    sunriseSwelled = true;
    const t0 = c.currentTime;
    [261.63, 329.63, 392.0, 493.88, 587.33, 783.99].forEach((f, i) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = i < 3 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, t0 + i * 0.14);
      g.gain.setValueAtTime(0.0001, t0 + i * 0.14);
      g.gain.exponentialRampToValueAtTime(0.085, t0 + i * 0.14 + 0.75);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.14 + 3.2);
      osc.connect(g);
      g.connect(sfxBus);
      osc.start(t0 + i * 0.14);
      osc.stop(t0 + i * 0.14 + 3.3);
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
    const c = ensureCtx();
    if (!c) return null;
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
      let prev=0; for(let i=0;i<len;i++){prev=prev*.72+d[i]*.28;d[i]=prev*1.15;}
    } else if (kind === 'wind') {
      let lp=0,lp2=0;
      for(let i=0;i<len;i++){const w=Math.random()*2-1;lp=lp*.94+w*.06;lp2=lp2*.96+lp*.04;d[i]=Math.max(-.85,Math.min(.85,lp2*5.2*(.62+.38*Math.sin((i/len)*Math.PI*2))));}
    } else {
      let last=0;
      for(let i=0;i<len;i++){const w=Math.random()*2-1;last=(last+.025*w)/1.025;d[i]=Math.max(-.85,Math.min(.85,last*2.8));}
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
    if (typeof volOverride === 'number' && ctx) ambBus.gain.setTargetAtTime(Math.max(0, Math.min(1, volOverride)) * 0.42, ctx.currentTime, 0.06);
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
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + Math.min(0.016, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(bus);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }
  function noiseBurst(bus, dur, freq, q, peak, delay = 0) {
    const c = ensureCtx(); if (!c) return;
    const len = Math.max(256, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource(); src.buffer = buf;
    const flt = c.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = freq; flt.Q.value = q;
    const g = c.createGain(), t0 = c.currentTime + delay;
    g.gain.setValueAtTime(Math.max(0.0002, peak), t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(flt); flt.connect(g); g.connect(bus);
    src.start(t0);
  }
  function themeWave() { return cfg().soundTheme === 'cozy' ? 'triangle' : 'sine'; }
  function themePitch() { const th = cfg().soundTheme; return th === 'cozy' ? 0.9 : th === 'crisp' ? 1.12 : 1.0; }

  function play(name, arg, force = false) {
    const s = cfg();
    if (!force && !s.sound) return;
    const c = ensureCtx(); if (!c) return;
    duckMusic();
    applyBusVolumes(isDucked ? 0.74 : 1.0);
    const p = themePitch(), w = themeWave();

    switch (name) {
      case 'water': {
        Haptics.tap();
        const lvl = Math.max(0, Math.min(10, Number(arg) || 0));
        const base = (310 + lvl * 28) * p;
        tone(sfxBus, base, base * 2.15, 0.13, 'sine', 0.22);
        tone(sfxBus, base * 1.45, base * 2.6, 0.08, 'sine', 0.09, 0.035);
        noiseBurst(sfxBus, 0.06, 1750 + lvl * 120, 3.2, 0.055, 0.008);
        break;
      }
      case 'waterDown': tone(sfxBus, 440 * p, 210 * p, 0.11, 'sine', 0.13); break;
      case 'protein':
        Haptics.tap();
        tone(sfxBus, 240 * p, 390 * p, 0.09, 'triangle', 0.16);
        tone(sfxBus, 620 * p, 520 * p, 0.07, 'sine', 0.07, 0.015);
        break;
      case 'proteinStage':
        Haptics.goal();
        tone(sfxBus, 290 * p, 520 * p, 0.12, 'triangle', 0.18);
        tone(sfxBus, 659.25 * p, 880 * p, 0.16, 'sine', 0.12, 0.03);
        tone(sfxBus, 1318.5 * p, 1280 * p, 0.14, 'sine', 0.06, 0.055);
        break;
      case 'ignite':
        Haptics.tap();
        tone(sfxBus, 128, 74, 0.24, 'triangle', 0.20);
        noiseBurst(sfxBus, 0.19, 680, 1.8, 0.075, 0.008);
        tone(sfxBus, 310 * p, 165 * p, 0.075, 'triangle', 0.18);
        tone(sfxBus, 1180, 960, 0.055, 'sine', 0.075, 0.006);
        break;
      case 'check': {
        Haptics.tap();
        const notes = s.soundTheme === 'cozy' ? [440, 554.37, 659.25] : [523.25, 659.25, 783.99];
        notes.forEach((f, i) => tone(sfxBus, f * p, f * p, 0.22, w, 0.13 - i * 0.02, i * 0.042));
        break;
      }
      case 'uncheck': tone(sfxBus, 380 * p, 250 * p, 0.1, 'sine', 0.1); break;
      case 'tick': tone(sfxBus, 920 * p, 640 * p, 0.032, 'sine', 0.055); break;
      case 'bead': tone(sfxBus, 740 * p, 1080 * p, 0.055, 'sine', 0.08); break;
      case 'plate':
        Haptics.tap();
        // Realistic Olympic bumper/steel plate slide + damped sleeve impact clang
        tone(sfxBus, 112, 50, 0.11, 'triangle', 0.24);
        noiseBurst(sfxBus, 0.045, 2100, 3.4, 0.075, 0.0);
        tone(sfxBus, 860 * p, 845 * p, 0.16, 'sine', 0.095, 0.018);
        tone(sfxBus, 1340 * p, 1310 * p, 0.12, 'sine', 0.055, 0.022);
        tone(sfxBus, 2240 * p, 2180 * p, 0.07, 'sine', 0.03, 0.026);
        break;
      case 'collar':
        Haptics.tap();
        tone(sfxBus, 640 * p, 420 * p, 0.055, 'triangle', 0.13);
        tone(sfxBus, 1920, 1680, 0.045, 'sine', 0.06, 0.012);
        break;
      case 'set': {
        Haptics.tap();
        const tag = arg || 'N';
        if (tag === 'W') tone(sfxBus, 460 * p, 560 * p, 0.09, 'sine', 0.14);
        else if (tag === 'S') { tone(sfxBus, 540 * p, 700 * p, 0.08, 'triangle', 0.14); tone(sfxBus, 720 * p, 920 * p, 0.09, 'triangle', 0.12, 0.05); }
        else if (tag === 'D') tone(sfxBus, 420 * p, 290 * p, 0.13, 'triangle', 0.16);
        else { tone(sfxBus, 310 * p, 165 * p, 0.075, 'triangle', 0.18); tone(sfxBus, 1180, 960, 0.055, 'sine', 0.07, 0.006); }
        break;
      }
      case 'slideDone':
        Haptics.goal();
        tone(sfxBus, 392 * p, 523.25 * p, 0.18, w, 0.14);
        tone(sfxBus, 659.25 * p, 783.99 * p, 0.24, w, 0.13, 0.06);
        break;
      case 'timer':
        Haptics.heartbeat();
        [0, 0.42, 0.84].forEach((d, idx) => {
          const pk = idx === 2 ? 0.34 : 0.26;
          tone(bellBus, 587.33, 585, 0.62, 'sine', pk, d);
          tone(bellBus, 1174.66, 1170, 0.38, 'sine', pk * 0.42, d);
          tone(bellBus, 1762, 1756, 0.22, 'triangle', pk * 0.16, d + 0.01);
        });
        break;
      case 'win':
        Haptics.goal();
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(sfxBus, f * p, f * p, 0.38 + i * 0.08, i === 3 ? 'triangle' : 'sine', 0.16, i * 0.09));
        break;
      case 'pinKey': tone(sfxBus, 660, 620, 0.045, 'sine', 0.085); break;
      case 'pinErr': tone(sfxBus, 190, 125, 0.18, 'triangle', 0.16); tone(sfxBus, 160, 105, 0.2, 'triangle', 0.13, 0.08); break;
      default: tone(sfxBus, 523.25 * p, 659.25 * p, 0.14, 'sine', 0.1);
    }
  }

  function syncSettings(nextSettings) {
    liveOverride = nextSettings || null;
    applyBusVolumes(isDucked ? 0.74 : 1.0);
    const s = cfg();
    if (s.ambient && s.ambient !== 'off') setAmbient(s.ambient, s.ambientVol);
    else stopAmbientNode();
    if (s.music && !document.hidden) startMusic();
    else if (!s.music) stopMusic();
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
      if (next) { ensureCtx(); startMusic(); play('bead', null, true); }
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
      if (musicPlaying && s.music) { applyBusVolumes(1.0); playPadChord(); noteTimer = setTimeout(playGentleNote, 800); }
      if (ambPausedByVis && s.ambient && s.ambient !== 'off') { ambPausedByVis = false; setAmbient(s.ambient, s.ambientVol); }
    }
  });

  // Delegated core Planner listeners + Water pour splash micro-animation
  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!target || !target.closest) return;
    if (target.closest('#vFitness, #fit-dock-bar, #vRoutine, #ps-lock, #hdr-sound-btn')) return;
    if (target.closest('#tabs button, #fit-mode-pill button')) { play('tick'); return; }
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
    if (target.closest('#climb .go2')) play('slideDone');
  }, true);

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
    preview: (name) => play(name, name === 'water' ? 4 : undefined, true),
    setAmbient,
    setMusic: (on) => (on ? startMusic() : stopMusic()),
    setTempoScale: (k) => { tempoScale = Math.max(0.55, Math.min(1.3, Number(k) || 1.0)); },
    triggerSunriseSwell,
    resetSunriseSwell: () => { sunriseSwelled = false; },
    syncSettings,
    unlock,
  };
})();
