/* My 2027 — Real Recorded Studio Audio Engine (Offline Local MP3s + Smart Web Audio Mixer)
   - 12 REAL recorded SFX MP3s (pouring water into a glass, crystal glass clink, metal gym plate,
     dumbbell pin click, paper page turns, relaxing bell chime, crystal bowl, wind & winning chimes)
   - 5 REAL studio-produced music tracks (Piano Reflections, Sleepy Cat Lo-Fi, Forest Mist Whispers,
     Valley Sunset, Meditation) streamed cleanly via HTMLAudioElement with smooth crossfade & ducking
   - 2 REAL nature ambient loops (Rain on glass, Flowing alpine river) + Brown noise fallback
   - Zero internet required — 100% bundled locally in ./audio/ (2.21 MB total!) */
(function () {
  'use strict';

  const PLUS_KEY = 'my_2027_plus_v2';
  const AUDIO_DIR = './audio/';

  const SFX_FILES = {
    water:       'water-pour.mp3',
    waterDrop:   'water-drop.mp3',
    glassFull:   'glass-full.mp3',
    plate:       'plate-clink.mp3',
    pinClick:    'pin-click.mp3',
    pageFlip:    'page-flip.mp3',
    bookOpen:    'book-open.mp3',
    bellRest:    'bell-rest.mp3',
    bowlZen:     'bowl-zen.mp3',
    winChime:    'win-chime.mp3',
    achieveBell: 'achieve-bell.mp3',
    windChimes:  'wind-chimes.mp3',
  };

  const TUNES = {
    alpine: { name: 'Piano Reflections',   file: 'tune-alpine.mp3' },
    lofi:   { name: 'Sleepy Cat Lo-Fi',    file: 'tune-lofi.mp3' },
    sakura: { name: 'Forest Mist Whispers', file: 'tune-sakura.mp3' },
    aurora: { name: 'Valley Sunset',       file: 'tune-aurora.mp3' },
    zen:    { name: 'Meditation',          file: 'tune-zen.mp3' },
  };

  const AMB_FILES = {
    rain:  'amb-rain.mp3',
    wind:  'amb-river.mp3',
    river: 'amb-river.mp3',
  };

  let ctx = null;
  let masterComp = null;
  let sfxBus = null;
  let bellBus = null;
  let ambGainNode = null;
  let brownSource = null;
  let musicAudio = null;
  let musicLoadedId = '';
  let ambAudio = null;
  let ambLoadedId = 'off';
  let duckTimer = 0;
  let duckMul = 1.0;
  let tempoScale = 1.0;
  let sunriseSwelled = false;
  const sfxBuffers = {};
  const sfxLoading = {};

  function activeWorldTune() {
    const bw = (document.body && document.body.dataset && document.body.dataset.world) || '';
    const wl = String(window.LOOK || bw || 'night').toLowerCase();
    if (wl.includes('sakura')) return 'sakura';
    if (wl.includes('alpine')) return 'alpine';
    if (wl.includes('aurora')) return 'aurora';
    if (wl.includes('ocean') || wl.includes('desert')) return 'zen';
    return 'lofi';
  }

  function activeTuneId() {
    const t = cfg().musicTune || 'auto';
    return (t !== 'auto' && TUNES[t]) ? t : activeWorldTune();
  }

  function getSettings() {
    try {
      const p = JSON.parse(localStorage.getItem(PLUS_KEY) || '{}');
      const s = p.settings || {};
      return {
        sound: Boolean(s.sound),
        soundVol: typeof s.soundVol === 'number' ? s.soundVol : 0.90,
        soundTheme: s.soundTheme || 'glass',
        haptics: s.haptics !== false,
        music: Boolean(s.music),
        musicVol: typeof s.musicVol === 'number' ? s.musicVol : 0.72,
        musicTune: s.musicTune || 'auto',
        ambient: s.ambient || 'off',
        ambientVol: typeof s.ambientVol === 'number' ? s.ambientVol : 0.50,
      };
    } catch {
      return { sound: false, soundVol: 0.90, soundTheme: 'glass', haptics: true, music: false, musicVol: 0.72, musicTune: 'auto', ambient: 'off', ambientVol: 0.50 };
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

  // Custom Android Haptic Signatures (strictly respects Settings -> haptics toggle)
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
      masterComp = ctx.createDynamicsCompressor();
      masterComp.threshold.value = -10;
      masterComp.ratio.value = 3;
      sfxBus = ctx.createGain();
      bellBus = ctx.createGain();
      ambGainNode = ctx.createGain();
      sfxBus.connect(masterComp);
      bellBus.connect(masterComp);
      ambGainNode.connect(masterComp);
      masterComp.connect(ctx.destination);
      applyVolumes();
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    } catch {
      return null;
    }
  }

  function applyVolumes() {
    const s = cfg();
    const sv = Math.max(0, Math.min(1, typeof s.soundVol === 'number' ? s.soundVol : 0.90));
    const mv = Math.max(0, Math.min(1, typeof s.musicVol === 'number' ? s.musicVol : 0.72));
    const av = Math.max(0, Math.min(1, typeof s.ambientVol === 'number' ? s.ambientVol : 0.50));
    if (ctx) {
      const t = ctx.currentTime;
      sfxBus.gain.setTargetAtTime(Math.min(1.25, sv * 1.05), t, 0.02);
      bellBus.gain.setTargetAtTime(Math.min(1.35, Math.max(0.95, sv * 1.15)), t, 0.02);
      ambGainNode.gain.setTargetAtTime(av * 0.65, t, 0.06);
    }
    if (musicAudio) {
      musicAudio.volume = Math.max(0, Math.min(1, (document.hidden ? 0 : mv) * duckMul));
      musicAudio.playbackRate = tempoScale < 0.9 ? 0.90 : 1.0;
    }
    if (ambAudio) {
      ambAudio.volume = Math.max(0, Math.min(1, document.hidden ? 0 : av * 0.85));
    }
  }

  function duckMusic() {
    if (!musicAudio || musicAudio.paused) return;
    duckMul = 0.68;
    applyVolumes();
    clearTimeout(duckTimer);
    duckTimer = setTimeout(() => { duckMul = 1.0; applyVolumes(); }, 480);
  }

  // ---------- Lazy Real SFX Buffer Loader (zero-latency playback!) ----------
  function loadSfxBuffer(key) {
    if (sfxBuffers[key]) return Promise.resolve(sfxBuffers[key]);
    if (sfxLoading[key]) return sfxLoading[key];
    const file = SFX_FILES[key];
    const c = ensureCtx();
    if (!file || !c) return Promise.resolve(null);
    sfxLoading[key] = fetch(AUDIO_DIR + file)
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .then((ab) => (ab ? c.decodeAudioData(ab) : null))
      .then((buf) => { if (buf) sfxBuffers[key] = buf; return buf; })
      .catch(() => null);
    return sfxLoading[key];
  }

  function preloadCoreSfx() {
    ['water', 'waterDrop', 'glassFull', 'plate', 'pinClick', 'achieveBell', 'pageFlip', 'bellRest'].forEach(loadSfxBuffer);
  }

  function playSample(key, opts = {}) {
    const c = ensureCtx();
    if (!c) return false;
    const { rate = 1.0, gain = 1.0, bus = 'sfx', delay = 0, dur = 0 } = opts;
    const trigger = (buf) => {
      if (!buf) return;
      try {
        const src = c.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = Math.max(0.5, Math.min(1.8, rate));
        const g = c.createGain();
        g.gain.value = gain;
        src.connect(g);
        g.connect(bus === 'bell' ? bellBus : sfxBus);
        const t0 = c.currentTime + delay;
        src.start(t0);
        if (dur > 0) src.stop(t0 + dur);
      } catch {}
    };
    if (sfxBuffers[key]) { trigger(sfxBuffers[key]); return true; }
    loadSfxBuffer(key).then((buf) => trigger(buf));
    return true;
  }

  function themeRate() {
    const th = cfg().soundTheme;
    return th === 'cozy' ? 0.94 : th === 'crisp' ? 1.08 : 1.0;
  }

  // ---------- Real Studio Background Music (HTMLAudioElement Loop) ----------
  function ensureMusicEl() {
    if (musicAudio) return musicAudio;
    musicAudio = new Audio();
    musicAudio.loop = true;
    musicAudio.preload = 'auto';
    return musicAudio;
  }

  function startMusic(forceTuneId) {
    if (document.hidden) return;
    const tid = (forceTuneId && TUNES[forceTuneId]) ? forceTuneId : activeTuneId();
    const spec = TUNES[tid] || TUNES.alpine;
    const el = ensureMusicEl();
    if (musicLoadedId !== tid) {
      musicLoadedId = tid;
      el.src = AUDIO_DIR + spec.file;
      el.currentTime = 0;
    }
    applyVolumes();
    el.play().catch(() => {});
    updateHeaderPill();
  }

  function stopMusic() {
    if (musicAudio) {
      try { musicAudio.pause(); } catch {}
    }
    updateHeaderPill();
  }

  // ---------- Real Nature Ambient Soundscapes ----------
  function startBrownNoise() {
    const c = ensureCtx(); if (!c || brownSource) return;
    const len = Math.floor(c.sampleRate * 3.0);
    const buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { last = (last + 0.025 * (Math.random() * 2 - 1)) / 1.025; d[i] = Math.max(-0.85, Math.min(0.85, last * 2.8)); }
    const src = c.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(ambGainNode);
    src.start(c.currentTime); brownSource = src;
  }
  function stopBrownNoise() {
    if (!brownSource) return;
    try { brownSource.stop(); brownSource.disconnect(); } catch {}
    brownSource = null;
  }
  function setAmbient(kind) {
    const id = ['rain', 'wind', 'river', 'brown'].includes(kind) ? kind : 'off';
    if (id === 'off') {
      stopBrownNoise();
      if (ambAudio) { try { ambAudio.pause(); } catch {} }
      ambLoadedId = 'off';
      return;
    }
    if (id === 'brown') {
      if (ambAudio) { try { ambAudio.pause(); } catch {} }
      ambLoadedId = 'brown';
      applyVolumes();
      if (!document.hidden) startBrownNoise();
      return;
    }
    stopBrownNoise();
    const file = AMB_FILES[id];
    if (!file) return;
    if (!ambAudio) { ambAudio = new Audio(); ambAudio.loop = true; ambAudio.preload = 'auto'; }
    if (ambLoadedId !== id) { ambLoadedId = id; ambAudio.src = AUDIO_DIR + file; }
    applyVolumes();
    if (!document.hidden) ambAudio.play().catch(() => {});
  }

  // ---------- Expressive Real-Audio SFX Router ----------
  function softTone(freq, dur, peak) {
    const c = ensureCtx(); if (!c) return;
    const t0 = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(sfxBus); o.start(t0); o.stop(t0 + dur + 0.03);
  }

  function play(name, arg, force = false) {
    const s = cfg();
    if (!force && !s.sound) return;
    ensureCtx();
    duckMusic();
    applyVolumes();
    const r = themeRate();

    switch (name) {
      case 'water': {
        Haptics.tap();
        const lvl = Math.max(0, Math.min(8, Number(arg) || 1));
        // REAL recorded water pouring into a glass! Subtle pitch lift as glass fills higher
        playSample('water', { rate: (0.94 + lvl * 0.022) * r, gain: 1.05, dur: 1.45 });
        if (lvl >= 8) playSample('glassFull', { rate: r, gain: 0.9, delay: 0.35 });
        break;
      }
      case 'waterDown':
        playSample('waterDrop', { rate: 0.92 * r, gain: 0.85 });
        break;
      case 'protein':
        Haptics.tap();
        playSample('pinClick', { rate: 1.15 * r, gain: 0.65 });
        softTone(523.25 * r, 0.22, 0.12);
        break;
      case 'proteinStage':
        Haptics.goal();
        playSample('achieveBell', { rate: r, gain: 0.95 });
        break;
      case 'ignite':
        Haptics.tap();
        playSample('plate', { rate: 1.08 * r, gain: 0.85, dur: 0.7 });
        break;
      case 'check':
        Haptics.tap();
        playSample('achieveBell', { rate: 1.06 * r, gain: 0.68, dur: 0.95 });
        break;
      case 'uncheck':
        playSample('waterDrop', { rate: 0.82 * r, gain: 0.48 });
        break;
      case 'tick':
        playSample('pinClick', { rate: 1.45 * r, gain: 0.32, dur: 0.22 });
        break;
      case 'bead':
        playSample('waterDrop', { rate: 1.18 * r, gain: 0.55 });
        break;
      case 'plate':
        Haptics.tap();
        // REAL recorded metal gym plate clang!
        playSample('plate', { rate: r, gain: 1.05 });
        break;
      case 'collar':
        Haptics.tap();
        // REAL recorded dumbbell pin metallic click!
        playSample('pinClick', { rate: 1.12 * r, gain: 0.92 });
        break;
      case 'set':
        Haptics.tap();
        playSample('pinClick', { rate: arg === 'W' ? 0.95 : arg === 'D' ? 0.82 : 1.05 * r, gain: 0.82 });
        break;
      case 'prFanfare':
        Haptics.goal();
        playSample('winChime', { rate: r, gain: 1.1 });
        break;
      case 'lifeNote': {
        const lvl = Math.max(1, Math.min(10, Number(arg) || 5));
        playSample('bowlZen', { rate: 0.72 + lvl * 0.055, gain: 0.65, dur: 1.0 });
        break;
      }
      case 'sleepTick':
        softTone(587.33 * r, 0.14, 0.06);
        break;
      case 'bookOpen':
        // REAL recorded page turn + chime!
        playSample('bookOpen', { rate: r, gain: 0.95 });
        break;
      case 'pageFlip':
        // REAL recorded paper page turn!
        playSample('pageFlip', { rate: r, gain: 0.9 });
        break;
      case 'routineDone':
        Haptics.goal();
        playSample('winChime', { rate: 1.04 * r, gain: 1.05 });
        break;
      case 'muscleFocus':
        Haptics.tap();
        playSample('bowlZen', { rate: 1.1 * r, gain: 0.62, dur: 0.9 });
        break;
      case 'worldShift':
        playSample('windChimes', { rate: r, gain: 0.88, dur: 2.0 });
        break;
      case 'cmdk':
        playSample('glassFull', { rate: 1.18 * r, gain: 0.55, dur: 0.65 });
        break;
      case 'roughOn':
        playSample('bowlZen', { rate: 0.76, gain: 0.85, dur: 2.2 });
        break;
      case 'bowlStrike':
        Haptics.tap();
        playSample('bowlZen', { rate: 0.92, gain: 1.05, bus: 'bell' });
        break;
      case 'exportSnap':
        playSample('glassFull', { rate: 1.05 * r, gain: 0.85 });
        break;
      case 'slideDone':
        Haptics.goal();
        playSample('winChime', { rate: 1.0 * r, gain: 0.95 });
        break;
      case 'timer':
        Haptics.heartbeat();
        // REAL recorded relaxing bell chime (played twice so unmistakably audible!)
        playSample('bellRest', { rate: 1.0, gain: 1.15, bus: 'bell', delay: 0 });
        playSample('bellRest', { rate: 1.0, gain: 1.15, bus: 'bell', delay: 0.85 });
        break;
      case 'win':
        Haptics.goal();
        playSample('winChime', { rate: r, gain: 1.08 });
        break;
      case 'pinKey':
        playSample('pinClick', { rate: 1.35, gain: 0.42, dur: 0.18 });
        break;
      case 'pinErr':
        softTone(185, 0.22, 0.18);
        break;
      default:
        playSample('achieveBell', { rate: r, gain: 0.65 });
    }
  }

  function triggerSunriseSwell() {
    if (sunriseSwelled) return;
    const s = cfg();
    if (!s.sound && !s.music) return;
    sunriseSwelled = true;
    playSample('windChimes', { rate: 1.0, gain: 0.95 });
  }

  function syncSettings(nextSettings) {
    const prevTune = activeTuneId();
    liveOverride = nextSettings || null;
    applyVolumes();
    const s = cfg();
    if (s.ambient && s.ambient !== 'off') setAmbient(s.ambient);
    else setAmbient('off');
    if (s.music && !document.hidden) {
      if (!musicAudio || musicAudio.paused || activeTuneId() !== prevTune) startMusic();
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
    btn.title = active ? 'Mute sound & real background music' : 'Enable sound & real background music';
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
    btn.setAttribute('aria-label', 'Toggle real music & sound effects');
    btn.onclick = () => {
      const s = getSettings();
      const next = !(s.music || s.sound);
      saveSettingsPatch({ sound: next, music: next });
      liveOverride = null;
      if (next) { ensureCtx(); preloadCoreSfx(); startMusic(); play('worldShift', null, true); }
      else { stopMusic(); setAmbient('off'); }
      updateHeaderPill();
    };
    const mb = header.querySelector('#mb');
    if (mb) header.insertBefore(btn, mb);
    else header.appendChild(btn);
    updateHeaderPill();
  }

  function unlock() {
    ensureCtx();
    preloadCoreSfx();
    const s = cfg();
    if (s.music && (!musicAudio || musicAudio.paused)) startMusic();
    if (s.ambient && s.ambient !== 'off') setAmbient(s.ambient);
  }
  ['pointerdown', 'keydown'].forEach((ev) => document.addEventListener(ev, unlock, { passive: true, once: true }));

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (musicAudio) musicAudio.volume = 0;
      if (ambAudio) ambAudio.volume = 0;
      stopBrownNoise();
      if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {});
    } else {
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
      const s = cfg();
      applyVolumes();
      if (s.music && musicAudio && musicAudio.paused) musicAudio.play().catch(() => {});
      if (s.ambient === 'brown') startBrownNoise();
      else if (s.ambient && s.ambient !== 'off' && ambAudio && ambAudio.paused) ambAudio.play().catch(() => {});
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
    if (target.closest('#bk button, .pb-nav button, .pb-arrow')) play('pageFlip');
  }, true);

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
      preloadCoreSfx();
      startMusic(tuneId === 'auto' ? activeWorldTune() : tuneId);
    },
    getTunes: () => Object.entries(TUNES).map(([id, t]) => ({ id, name: t.name })),
    setAmbient,
    setMusic: (on) => (on ? startMusic() : stopMusic()),
    setTempoScale: (k) => { tempoScale = Math.max(0.75, Math.min(1.2, Number(k) || 1.0)); applyVolumes(); },
    triggerSunriseSwell,
    resetSunriseSwell: () => { sunriseSwelled = false; },
    syncSettings,
    unlock,
  };
})();
