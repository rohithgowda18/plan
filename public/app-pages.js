/* My 2027 — Dedicated Production Full-Page Settings (#vSettings), Profile & Achievements (#vProfile)
   and Mobile Bottom Navigation Bar (#mob-nav). Zero WebGL glass budget impact (.g.no cards!). */
(function () {
  'use strict';

  const PLUS_KEY = 'my_2027_plus_v2';
  const FIT_KEY = 'my_2027_fitness_v2';
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));

  const loadJson = (k, d = {}) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch { return d; } };
  const saveJson = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  function coreKey() {
    if (localStorage.getItem('my2027-web')) return 'my2027-web';
    return Object.keys(localStorage).find((x) => /^my2027-\d+$/.test(x)) || 'my2027-web';
  }
  const todayIso = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  function getPlus() {
    const p = loadJson(PLUS_KEY, {});
    p.settings = Object.assign({
      sound: false, soundVol: 0.72, soundTheme: 'glass',
      music: false, musicVol: 0.72, musicTune: 'auto',
      ambient: 'off', ambientVol: 0.5,
      haptics: true, liveSky: false,
      glassStyle: 'crystal', tilt: 'subtle', corners: 'rounded', perf: 'auto',
      proteinGoal: 90, waterLiters: 3.5, sleepHours: 7.5,
      wakeLabel: '6:45 AM', sleepLabel: '11:00 PM',
      weekStart: 'mon', autoScrollRoutine: true, autoCollapseDone: true,
    }, p.settings || {});
    p.profile = Object.assign({
      bio: 'Building strong habits in 2027',
      goal: 'Build Muscle',
      heightCm: 175,
      weightKg: 65,
      targetKg: 70,
      age: 21,
      avatar: '',
    }, p.profile || {});
    return p;
  }

  function toast(msg) {
    let el = document.getElementById('ps-toast');
    if (!el) { el = document.createElement('div'); el.id = 'ps-toast'; el.className = 'ps-toast'; document.body.appendChild(el); }
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove('show'), 2300);
  }

  // ---------- Unified Live Stats & 18 Achievements ----------
  function computeStats() {
    const p = getPlus();
    const core = loadJson(coreKey(), {});
    const fit = loadJson(FIT_KEY, {});
    const iso = todayIso();
    const days = core && typeof core.days === 'object' && core.days ? core.days : {};
    const today = days[iso] || { h: {}, t: [0,0,0], v: {} };
    const v = today && typeof today.v === 'object' && today.v ? today.v : {};
    const goal = core && typeof core.goal === 'object' && core.goal ? core.goal : {};
    const waterGoal = Number(goal.water || 8);
    const water = Number(v.water || 0);
    const sleep = Number(v.sleep || 0);
    const moved = Boolean(v.move) || Number(v.steps || 0) >= 8000;
    const top3Arr = Array.isArray(today.t) ? today.t : Object.values(today.t || {});
    const top3Done = top3Arr.filter(Boolean).length;
    const daysLogged = Object.keys(days).length;
    const lifeObj = core && typeof core.life === 'object' && core.life ? core.life : {};
    const lifeKeys = Object.keys(lifeObj).sort();
    const latestLife = lifeKeys.length ? lifeObj[lifeKeys[lifeKeys.length - 1]] : [];
    const lifeRated = Array.isArray(latestLife)
      ? latestLife.filter((x) => Number(x) > 0).length
      : Object.values(lifeObj).filter((x) => Number(x) > 0).length;
    const goalsList = Array.isArray(core.goals) ? core.goals : Object.values(core.goals || {});
    const goalsDone = goalsList.filter((g) => Array.isArray(g) ? g.length > 0 && g.every(Boolean) : (g && Array.isArray(g.s) && g.s.every(Boolean))).length;
    const score = Number((document.getElementById('dn') || document.getElementById('n') || document.getElementById('sc'))?.textContent || 0) || 0;

    // Fitness stats
    const logs = (Array.isArray(fit.logs) ? fit.logs : []).filter((l) => l && l.tag !== 'W');
    const totalSets = logs.length;
    const tonnageKg = logs.reduce((s, l) => s + (Number(l.w) || 0) * (Number(l.reps) || 0), 0);
    const activeFitDays = new Set(logs.map((l) => l.date)).size;
    const peak1RM = logs.reduce((m, l) => Math.max(m, Math.round((Number(l.w) || 0) * (1 + (Number(l.reps) || 0) / 30))), 0);
    const todayProt = Number((fit.nutrition && fit.nutrition[iso] && fit.nutrition[iso].protein) || 0);
    const protGoal = Number(p.settings.proteinGoal || 90);

    // Total routine & planner tasks checked
    let routineDoneDays = 0, routineChecksTotal = 0;
    const rc = p.routineChecks || {};
    Object.entries(rc).forEach(([k, obj]) => {
      if (k.startsWith('preview_')) return;
      const cnt = Object.values(obj || {}).filter(Boolean).length;
      routineChecksTotal += cnt;
      if (cnt >= 10) routineDoneDays++;
    });

    // Combined streak
    let streak = 0;
    const daySet = new Set(logs.map((l) => l.date).concat(Object.keys(days)));
    const stMap = fit.dayStatus || {};
    const cur = new Date(); cur.setHours(12, 0, 0, 0);
    for (let i = 0; i < 365; i++) {
      const k = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}-${String(cur.getDate()).padStart(2, '0')}`;
      if (daySet.has(k) || ['rest','sick','travel'].includes(stMap[k])) streak++;
      else if (i > 0) break;
      cur.setDate(cur.getDate() - 1);
    }

    // Best PR per exercise
    const prMap = {};
    logs.forEach((l) => {
      const e1 = Math.round((Number(l.w) || 0) * (1 + (Number(l.reps) || 0) / 30));
      if (!prMap[l.name] || e1 > prMap[l.name].e1) prMap[l.name] = { name: l.name, w: l.w, reps: l.reps, e1 };
    });
    const topPRs = Object.values(prMap).sort((a, b) => b.e1 - a.e1).slice(0, 6);

    const badges = [
      { id: 'm1',  ico: '✨', title: 'First Check-In', desc: 'Log your first day in the planner', prog: `${Math.min(1, daysLogged)}/1 day`, ok: daysLogged >= 1 || score > 0 },
      { id: 'm2',  ico: '💯', title: 'Perfect 100', desc: 'Reach a daily score of 100', prog: `${score}/100`, ok: score >= 100 },
      { id: 'm3',  ico: '💧', title: 'Hydration Goal', desc: 'Drink all your daily glasses of water', prog: `${water}/${waterGoal} glasses`, ok: water >= waterGoal },
      { id: 'm4',  ico: '🌙', title: 'Rested 8 Hours', desc: 'Log 8 or more hours of sleep', prog: `${sleep}/8 hrs`, ok: sleep >= 8 },
      { id: 'm5',  ico: '👟', title: 'Daily Mover', desc: 'Complete your daily move goal', prog: moved ? 'Done' : '0/1', ok: moved },
      { id: 'm6',  ico: '🎯', title: 'Top 3 Sweep', desc: 'Finish all three top tasks today', prog: `${top3Done}/3 tasks`, ok: top3Done >= 3 },
      { id: 'm7',  ico: '🔥', title: '7-Day Streak', desc: 'Stay active 7 days in a row', prog: `${streak}/7 days`, ok: streak >= 7 },
      { id: 'm8',  ico: '⚡', title: '14-Day Streak', desc: 'Two full weeks of consistency', prog: `${streak}/14 days`, ok: streak >= 14 },
      { id: 'm9',  ico: '👑', title: '30-Day Streak', desc: 'One unbroken month of progress', prog: `${streak}/30 days`, ok: streak >= 30 },
      { id: 'm10', ico: '🧭', title: 'Life Wheel 8/8', desc: 'Rate all 8 areas of your life', prog: `${lifeRated}/8 areas`, ok: lifeRated >= 8 },
      { id: 'm11', ico: '🏔️', title: 'First Goal Won', desc: 'Complete every step of a 2027 goal', prog: `${goalsDone}/1 goal`, ok: goalsDone >= 1 },
      { id: 'm12', ico: '✍️', title: '2027 Author', desc: 'Set your name in your profile', prog: p.userName ? 'Signed' : 'Add name', ok: Boolean(p.userName && p.userName.trim()) },
      { id: 'f1',  ico: '🏋️', title: 'First Lift', desc: 'Log your first working gym set', prog: `${Math.min(1, totalSets)}/1 set`, ok: totalSets >= 1 },
      { id: 'f2',  ico: '💪', title: 'Iron Habit', desc: 'Complete 25 working sets', prog: `${Math.min(25, totalSets)}/25 sets`, ok: totalSets >= 25 },
      { id: 'f3',  ico: '🏆', title: 'Century Club', desc: 'Complete 100 working sets', prog: `${Math.min(100, totalSets)}/100 sets`, ok: totalSets >= 100 },
      { id: 'f4',  ico: '🚛', title: '1 Ton Moved', desc: 'Lift 1,000 kg of total volume', prog: `${Math.round(tonnageKg)}/1000 kg`, ok: tonnageKg >= 1000 },
      { id: 'f5',  ico: '🥗', title: 'Protein Pro', desc: 'Hit your daily protein target', prog: `${todayProt}/${protGoal} g`, ok: todayProt >= protGoal },
      { id: 'f6',  ico: '🌅', title: 'Full Routine', desc: 'Finish a complete daily routine', prog: `${routineDoneDays}/1 day`, ok: routineDoneDays >= 1 },
    ];
    const unlocked = badges.filter((b) => b.ok).length;
    const xp = totalSets * 12 + routineChecksTotal * 8 + daysLogged * 25 + unlocked * 50;
    const level = Math.floor(xp / 300) + 1;
    const xpInLvl = xp % 300;
    const ranks = ['Starter', 'Momentum Builder', 'Consistent Lifter', 'Focused Achiever', '2027 Champion', 'Legend'];
    const rank = ranks[Math.min(ranks.length - 1, Math.floor((level - 1) / 2))];

    return { p, streak, totalSets, tonnageKg, activeFitDays, peak1RM, routineChecksTotal, daysLogged, badges, unlocked, xp, level, xpInLvl, rank, topPRs };
  }

  // ---------- Navigation Router ----------
  let lastNonPage = 'day';
  let activePage = 'planner';
  let badgeFilter = 'all';

  function setPage(page) {
    const app = document.getElementById('app');
    if (!app) return;
    const vs = ensurePage('vSettings');
    const vp = ensurePage('vProfile');
    const vf = document.getElementById('vFitness');
    const vr = document.getElementById('vRoutine');
    const sayEl = document.getElementById('say');

    if (page === 'settings' || page === 'profile') {
      const curPg = app.dataset.pg || 'day';
      if (!['settings', 'profile'].includes(curPg)) lastNonPage = curPg;
      window.Barbell3D?.dispose?.();
      if (vf) vf.hidden = true;
      if (vr) vr.hidden = true;
      const wc = document.getElementById('fit-weak-callout'); if (wc) wc.hidden = true;
      const wl = document.getElementById('fit-weak-leader'); if (wl) wl.hidden = true;
      app.dataset.pg = page;
      vs.hidden = page !== 'settings';
      vp.hidden = page !== 'profile';
      if (sayEl) { sayEl.textContent = page === 'settings' ? 'Settings' : 'Profile'; sayEl.className = ''; }
      activePage = page;
      if (page === 'settings') {
        try { renderSettingsPage(vs); } catch (err) {
          console.error('[Settings render error]', err);
          vs.innerHTML = `<div class="ap-wrap"><div class="ap-topbar"><button type="button" class="ap-back" id="ap-err-back">← Back</button><h2 class="ap-title">Settings</h2><span></span></div><div class="g no ap-card"><strong>Could not load settings</strong><small>${esc(err?.message || err)}</small></div></div>`;
          vs.querySelector('#ap-err-back')?.addEventListener('click', () => setPage('day'));
        }
      } else {
        try { renderProfilePage(vp); } catch (err) {
          console.error('[Profile render error]', err);
          vp.innerHTML = `<div class="ap-wrap"><div class="ap-topbar"><button type="button" class="ap-back" id="ap-perr-back">← Settings</button><h2 class="ap-title">Profile</h2><span></span></div><div class="g no ap-card"><strong>Could not load profile</strong><small>${esc(err?.message || err)}</small></div></div>`;
          vp.querySelector('#ap-perr-back')?.addEventListener('click', () => setPage('settings'));
        }
      }
      window.scrollTo(0, 0);
    } else if (page === 'fitness') {
      vs.hidden = true; vp.hidden = true;
      if (vr) vr.hidden = true;
      activePage = 'fitness';
      window.setFitnessMode ? window.setFitnessMode(true) : window.openFitnessStudio?.();
      window.scrollTo(0, 0);
    } else if (page === 'routine') {
      vs.hidden = true; vp.hidden = true;
      window.setFitnessMode?.(false);
      document.getElementById('rt-tab-btn')?.click();
      activePage = 'routine';
      window.scrollTo(0, 0);
    } else if (page === 'life' || page === 'year' || page === 'day' || page === 'planner') {
      vs.hidden = true; vp.hidden = true;
      if (vr) vr.hidden = true;
      window.setFitnessMode?.(false);
      const targetTab = page === 'life' ? 'life' : page === 'year' ? 'year' : 'day';
      const tabBtns = [...document.querySelectorAll('#tabs button:not(#rt-tab-btn)')];
      const match = tabBtns.find((b) => new RegExp(targetTab === 'day' ? 'today' : targetTab === 'year' ? '2027' : 'life', 'i').test(b.textContent || ''));
      if (match) match.click();
      activePage = targetTab;
      window.scrollTo(0, 0);
    }
    syncMobNav();
  }

  function ensurePage(id) {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement('section');
      el.id = id;
      el.className = 'ap-page';
      el.hidden = true;
      const app = document.getElementById('app');
      if (app) app.appendChild(el);
    }
    return el;
  }

  function initials(name) {
    const parts = String(name || 'My 2027').trim().split(/\s+/);
    return ((parts[0]?.[0] || 'M') + (parts[1]?.[0] || '')).toUpperCase();
  }

  // ---------- Dedicated Full-Page Settings (#vSettings) ----------
  const TUNE_LABELS = [
    ['auto',   'Match Scene (Auto)'],
    ['alpine', 'Soft Piano'],
    ['lofi',   'Chill Lo-Fi'],
    ['sakura', 'Calm Forest'],
    ['aurora', 'Evening Glow'],
    ['zen',    'Deep Meditation'],
  ];
  const SFX_PREVIEWS = [
    ['water',       'Water Pour',   'Pouring water into your glass'],
    ['check',       'Task Done',    'Checking off a habit or task'],
    ['plate',       'Gym Plate',    'Loading weights onto the barbell'],
    ['prFanfare',   'New Record',   'Celebrating a personal best'],
    ['timer',       'Rest Alarm',   'Alert when rest timer finishes'],
    ['pageFlip',    'Page Turn',    'Flipping the 2027 pop-up book'],
    ['bowlStrike',  'Focus Bell',   'Starting Focus timer mode'],
    ['win',         'Goal Reached', 'Finishing your day or routine'],
  ];
  const WORLDS = [
    ['night', 'Night Lake'], ['alpine', 'Alpine Dawn'], ['desert', 'Desert Sun'],
    ['aurora', 'Aurora Sky'], ['ocean', 'Deep Ocean'], ['sakura', 'Sakura Bloom'],
  ];
  const ACCENTS = [
    ['amber', '#ff8c2a'], ['mint', '#22c55e'], ['sky', '#38bdf8'],
    ['violet', '#8b5cf6'], ['rose', '#ec4899'], ['pearl', '#e5e7eb'],
  ];

  function renderSettingsPage(el) {
    const st = computeStats();
    const p = st.p;
    const s = p.settings;
    const name = p.userName || 'Your Profile';
    const avHtml = p.profile.avatar ? `<img src="${p.profile.avatar}" alt="Avatar">` : esc(initials(name));

    el.innerHTML = `<div class="ap-wrap">
      <div class="ap-topbar">
        <button type="button" class="ap-back" id="ap-set-back">← Back</button>
        <h2 class="ap-title">Preferences &amp; Audio</h2>
        <span style="width:3.8rem;"></span>
      </div>

      <!-- Profile Entry Banner (Opens dedicated Profile & Achievements page!) -->
      <button type="button" class="g no ap-card ap-prof-hero" id="ap-open-profile">
        <div class="ap-avatar">${avHtml}</div>
        <div class="ap-prof-meta">
          <strong>${esc(name)}</strong>
          <span>${esc(p.profile.goal)} · ${esc(p.profile.bio)}</span>
          <div class="ap-prof-pills">
            <span class="ap-pill-sm warm">Lvl ${st.level} · ${esc(st.rank)}</span>
            <span class="ap-pill-sm">${st.unlocked}/${st.badges.length} Badges</span>
            <span class="ap-pill-sm">${st.streak}d Streak</span>
          </div>
        </div>
        <span class="ap-chev">›</span>
      </button>

      <!-- Sound & Background Music (TWO separate icons — moved OUT of Home header!) -->
      <div class="g no ap-card">
        <div class="ap-card-h"><h3>Sound &amp; Background Music</h3></div>
        <div class="ap-sound-pair">
          <button type="button" class="ap-sound-tile ${s.music ? 'on' : ''}" id="ap-tog-music" aria-pressed="${Boolean(s.music)}">
            <span class="ap-st-ico">
              ${s.music
                ? '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>'
                : '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/><line x1="2" y1="2" x2="22" y2="22"/></svg>'}
            </span>
            <div>
              <strong>Background Music</strong>
              <small>${s.music ? 'Playing · Tap to mute' : 'Muted · Tap to play'}</small>
            </div>
          </button>
          <button type="button" class="ap-sound-tile ${s.sound ? 'on' : ''}" id="ap-tog-sfx" aria-pressed="${Boolean(s.sound)}">
            <span class="ap-st-ico">
              ${s.sound
                ? '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>'
                : '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 5 6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'}
            </span>
            <div>
              <strong>Sound Effects</strong>
              <small>${s.sound ? 'On · Water, plates &amp; taps' : 'Muted · Tap to turn on'}</small>
            </div>
          </button>
        </div>

        <div class="ap-row col">
          <div class="ap-row-txt"><strong>Background Music Track</strong><small>Calm real piano, lo-fi and nature music bundled offline</small></div>
          <div class="ap-chips">${TUNE_LABELS.map(([id, lbl]) => `<button type="button" class="ap-chip ${(s.musicTune || 'auto') === id ? 'on' : ''}" data-aptune="${id}">${lbl}</button>`).join('')}</div>
        </div>

        <div class="ap-row">
          <div class="ap-row-txt"><strong>Music Volume</strong><small id="ap-mvl">${Math.round(s.musicVol * 100)}%</small></div>
          <input type="range" class="ap-range" id="ap-mv" min="0.05" max="1" step="0.05" value="${s.musicVol}">
        </div>
        <div class="ap-row">
          <div class="ap-row-txt"><strong>Sound Effects Volume</strong><small id="ap-svl">${Math.round(s.soundVol * 100)}%</small></div>
          <input type="range" class="ap-range" id="ap-sv" min="0.05" max="1" step="0.05" value="${s.soundVol}">
        </div>
        <div class="ap-row col">
          <div class="ap-row-txt"><strong>Extra Nature Sound</strong><small>Layer rain or river behind your music</small></div>
          <div class="ap-chips">
            ${[['off','Off'],['rain','Rain on Glass'],['river','Flowing River'],['brown','Warm Noise']].map(([id, lbl]) => `<button type="button" class="ap-chip ${(s.ambient || 'off') === id ? 'on' : ''}" data-apamb="${id}">${lbl}</button>`).join('')}
          </div>
        </div>
        <div class="ap-row">
          <div class="ap-row-txt"><strong>Nature Sound Volume</strong><small id="ap-avl">${Math.round(s.ambientVol * 100)}%</small></div>
          <input type="range" class="ap-range" id="ap-av" min="0.05" max="1" step="0.05" value="${s.ambientVol}">
        </div>
        <div class="ap-row col">
          <div class="ap-row-txt"><strong>Try Each Sound</strong><small>Tap any button to hear what it sounds like</small></div>
          <div class="ap-sfx-grid">
            ${SFX_PREVIEWS.map(([k, t, d]) => `<button type="button" class="ap-sfx-btn" data-apprev="${k}"><strong>${t}</strong><small>${d}</small></button>`).join('')}
          </div>
        </div>
      </div>

      <!-- Appearance & Scene -->
      <div class="g no ap-card">
        <div class="ap-card-h"><h3>Appearance &amp; Scene</h3></div>
        <div class="ap-row col">
          <div class="ap-row-txt"><strong>Background Scene</strong><small>Live animated sky &amp; lake theme</small></div>
          <div class="ap-chips">${WORLDS.map(([id, lbl]) => `<button type="button" class="ap-chip ${(p.world || 'night') === id ? 'on' : ''}" data-apw="${id}">${lbl}</button>`).join('')}</div>
        </div>
        <div class="ap-row">
          <div class="ap-row-txt"><strong>Accent Color</strong><small>Highlight color for rings, buttons &amp; progress</small></div>
          <div class="ap-swatch-row">${ACCENTS.map(([id, hex]) => `<button type="button" class="ap-swatch ${(p.color || 'amber') === id ? 'on' : ''}" data-apc="${id}" style="background:${hex}" aria-label="${id}"></button>`).join('')}</div>
        </div>
        <div class="ap-row">
          <div class="ap-row-txt"><strong>Real-Time Sky Lighting</strong><small>Match morning, afternoon &amp; night to your clock</small></div>
          <button type="button" role="switch" class="ap-sw" id="ap-livesky" aria-checked="${Boolean(s.liveSky)}"></button>
        </div>
        <div class="ap-row">
          <div class="ap-row-txt"><strong>Performance Mode</strong><small>Pick Battery Saver on older phones</small></div>
          <div class="ap-chips">${[['full','Full 3D'],['auto','Balanced'],['calm','Battery Saver']].map(([id, lbl]) => `<button type="button" class="ap-chip ${(s.perf || 'auto') === id ? 'on' : ''}" data-apperf="${id}">${lbl}</button>`).join('')}</div>
        </div>
        <div class="ap-row">
          <div class="ap-row-txt"><strong>Glass Material</strong><small>Change how translucent cards look</small></div>
          <div class="ap-chips">${[['crystal','Crystal'],['frosted','Frosted'],['obsidian','Obsidian']].map(([id, lbl]) => `<button type="button" class="ap-chip ${(s.glass || 'crystal') === id ? 'on' : ''}" data-apglass="${id}">${lbl}</button>`).join('')}</div>
        </div>
        <div class="ap-row">
          <div class="ap-row-txt"><strong>Card Corners</strong><small>Sharp, balanced or pillowy rounded corners</small></div>
          <div class="ap-chips">${[['sharp','Sharp'],['rounded','Rounded'],['pillow','Pillow']].map(([id, lbl]) => `<button type="button" class="ap-chip ${(s.corners || 'rounded') === id ? 'on' : ''}" data-apcorn="${id}">${lbl}</button>`).join('')}</div>
        </div>
        <div class="ap-row">
          <div class="ap-row-txt"><strong>3D Card Tilt</strong><small>Subtle hover/drag tilt on cards</small></div>
          <div class="ap-chips">${[['off','Off'],['subtle','Subtle'],['deep','Deep']].map(([id, lbl]) => `<button type="button" class="ap-chip ${(s.tilt || 'subtle') === id ? 'on' : ''}" data-aptilt="${id}">${lbl}</button>`).join('')}</div>
        </div>
      </div>

      <!-- Daily Goals & Routine -->
      <div class="g no ap-card">
        <div class="ap-card-h"><h3>Daily Goals &amp; Schedule</h3></div>
        <div class="ap-grid-4">
          <div class="ap-field"><label>Protein (g)</label><input class="ap-input" id="ap-pg" type="number" value="${s.proteinGoal}"></div>
          <div class="ap-field"><label>Water (L)</label><input class="ap-input" id="ap-wl" type="number" step="0.5" value="${s.waterLiters}"></div>
          <div class="ap-field"><label>Sleep (hrs)</label><input class="ap-input" id="ap-sh" type="number" step="0.5" value="${s.sleepHours}"></div>
          <div class="ap-field"><label>Wake Time</label><input class="ap-input" id="ap-wt" type="text" value="${esc(s.wakeLabel)}"></div>
        </div>
        <div class="ap-row">
          <div class="ap-row-txt"><strong>Auto-Scroll Routine</strong><small>Jump to your next uncompleted block</small></div>
          <button type="button" role="switch" class="ap-sw" id="ap-asrt" aria-checked="${Boolean(s.autoScrollRoutine)}"></button>
        </div>
        <div class="ap-row">
          <div class="ap-row-txt"><strong>Collapse Completed Blocks</strong><small>Keep your routine clean as you finish items</small></div>
          <button type="button" role="switch" class="ap-sw" id="ap-acrt" aria-checked="${Boolean(s.autoCollapseDone)}"></button>
        </div>
      </div>

      <!-- Controls, Privacy & Data -->
      <div class="g no ap-card">
        <div class="ap-card-h"><h3>Controls, Privacy &amp; Backup</h3></div>
        <div class="ap-row">
          <div class="ap-row-txt"><strong>Phone Vibration</strong><small>Gentle feedback on taps and timers</small></div>
          <button type="button" role="switch" class="ap-sw" id="ap-hap" aria-checked="${s.haptics !== false}"></button>
        </div>
        <div class="ap-chips" style="margin-top:.2rem;">
          <button type="button" class="ap-btn" id="ap-voice-btn">Voice &amp; Quick Log</button>
          <button type="button" class="ap-btn" id="ap-onb-btn">Setup Guide</button>
          <button type="button" class="ap-btn" id="ap-wrap-btn">Share Wrapped Card</button>
          <button type="button" class="ap-btn" id="ap-export-btn">Export Backup</button>
          <label class="ap-btn" style="cursor:pointer;">Import Backup<input type="file" accept=".json" id="ap-import-in" hidden></label>
        </div>
      </div>

      <div class="g no ap-card" style="text-align:center;font-size:.82rem;color:rgba(255,255,255,.62);">
        My 2027 · Offline-First Personal OS · All data &amp; profile stats stay privately on your device.
      </div>
    </div>`;

    const patchS = (obj) => {
      const cur = getPlus();
      Object.assign(cur.settings, obj);
      saveJson(PLUS_KEY, cur);
      window.My27Sound?.syncSettings(cur.settings);
    };

    el.querySelector('#ap-set-back').onclick = () => {
      const dest = ['day', 'routine', 'life', 'year', 'fitness'].includes(lastNonPage) ? lastNonPage : 'day';
      setPage(dest);
    };
    el.querySelector('#ap-open-profile').onclick = () => setPage('profile');

    el.querySelector('#ap-tog-music').onclick = () => {
      const on = window.My27Sound?.toggleMusic();
      toast(on ? 'Background music ON' : 'Background music muted');
      renderSettingsPage(el);
    };
    el.querySelector('#ap-tog-sfx').onclick = () => {
      const on = window.My27Sound?.toggleSfx();
      toast(on ? 'Sound effects ON' : 'Sound effects muted');
      renderSettingsPage(el);
    };

    el.querySelectorAll('[data-aptune]').forEach((b) => {
      b.onclick = () => {
        window.My27Sound?.previewTune?.(b.dataset.aptune);
        toast(`Playing: ${b.textContent}`);
        renderSettingsPage(el);
      };
    });
    el.querySelectorAll('[data-apamb]').forEach((b) => {
      b.onclick = () => { patchS({ ambient: b.dataset.apamb }); renderSettingsPage(el); };
    });
    el.querySelectorAll('[data-apprev]').forEach((b) => {
      b.onclick = () => window.My27Sound?.preview?.(b.dataset.apprev);
    });

    const wireRange = (id, lblId, key) => {
      const inp = el.querySelector(id), lbl = el.querySelector(lblId);
      if (!inp) return;
      inp.oninput = () => {
        const v = Number(inp.value);
        if (lbl) lbl.textContent = `${Math.round(v * 100)}%`;
        patchS({ [key]: v });
      };
    };
    wireRange('#ap-mv', '#ap-mvl', 'musicVol');
    wireRange('#ap-sv', '#ap-svl', 'soundVol');
    wireRange('#ap-av', '#ap-avl', 'ambientVol');

    el.querySelectorAll('[data-apw]').forEach((b) => {
      b.onclick = () => {
        if (window.My27ApplyTheme) window.My27ApplyTheme({ world: b.dataset.apw });
        else {
          const cur = getPlus(); cur.world = b.dataset.apw; saveJson(PLUS_KEY, cur);
          window.LOOK = ['aurora','ocean','sakura'].includes(cur.world) ? 'night' : cur.world;
        }
        toast(`Scene: ${b.textContent}`);
        renderSettingsPage(el);
      };
    });
    el.querySelectorAll('[data-apc]').forEach((b) => {
      b.onclick = () => {
        if (window.My27ApplyTheme) window.My27ApplyTheme({ color: b.dataset.apc });
        else { const cur = getPlus(); cur.color = b.dataset.apc; saveJson(PLUS_KEY, cur); }
        window.My27Sound?.play('bead');
        toast(`Accent: ${b.dataset.apc}`);
        renderSettingsPage(el);
      };
    });
    el.querySelectorAll('[data-apperf]').forEach((b) => {
      b.onclick = () => {
        patchS({ perf: b.dataset.apperf });
        window.My27ApplyTheme?.({ settings: { perf: b.dataset.apperf } });
        renderSettingsPage(el);
      };
    });
    el.querySelectorAll('[data-apglass]').forEach((b) => {
      b.onclick = () => {
        patchS({ glass: b.dataset.apglass });
        window.My27ApplyTheme?.({ settings: { glass: b.dataset.apglass } });
        renderSettingsPage(el);
      };
    });
    el.querySelectorAll('[data-apcorn]').forEach((b) => {
      b.onclick = () => {
        patchS({ corners: b.dataset.apcorn });
        window.My27ApplyTheme?.({ settings: { corners: b.dataset.apcorn } });
        renderSettingsPage(el);
      };
    });
    el.querySelectorAll('[data-aptilt]').forEach((b) => {
      b.onclick = () => {
        patchS({ tilt: b.dataset.aptilt });
        window.My27ApplyTheme?.({ settings: { tilt: b.dataset.aptilt } });
        renderSettingsPage(el);
      };
    });

    const wireSw = (id, key, extra) => {
      const btn = el.querySelector(id); if (!btn) return;
      btn.onclick = () => {
        const cur = getPlus(); const next = !cur.settings[key];
        patchS({ [key]: next });
        btn.setAttribute('aria-checked', String(next));
        if (extra) extra(next);
      };
    };
    wireSw('#ap-livesky', 'liveSky', (on) => window.My27Commercial?.setLiveSky?.(on));
    wireSw('#ap-asrt', 'autoScrollRoutine');
    wireSw('#ap-acrt', 'autoCollapseDone');
    wireSw('#ap-hap', 'haptics');

    const saveGoalInput = (id, key, isNum) => {
      const inp = el.querySelector(id); if (!inp) return;
      inp.onchange = () => { patchS({ [key]: isNum ? Math.max(0, Number(inp.value) || 0) : inp.value.trim() }); toast('Goal updated'); };
    };
    saveGoalInput('#ap-pg', 'proteinGoal', true);
    saveGoalInput('#ap-wl', 'waterLiters', true);
    saveGoalInput('#ap-sh', 'sleepHours', true);
    saveGoalInput('#ap-wt', 'wakeLabel', false);

    el.querySelector('#ap-voice-btn').onclick = () => window.openVoiceSheet?.();
    el.querySelector('#ap-onb-btn').onclick = () => window.openOnboardingWizard?.();
    el.querySelector('#ap-wrap-btn').onclick = () => window.exportWrappedCard?.();
    el.querySelector('#ap-export-btn').onclick = () => {
      const dump = { core: loadJson(coreKey(), {}), plus: getPlus(), fitness: loadJson(FIT_KEY, {}), exportedAt: new Date().toISOString() };
      const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `my-2027-backup-${todayIso()}.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 3000);
      toast('Backup exported!');
    };
    el.querySelector('#ap-import-in').onchange = async (e) => {
      const f = e.target.files?.[0]; if (!f) return;
      try {
        const d = JSON.parse(await f.text());
        if (d.core) saveJson(coreKey(), d.core);
        if (d.plus) saveJson(PLUS_KEY, d.plus);
        if (d.fitness) saveJson(FIT_KEY, d.fitness);
        toast('Backup restored! Refreshing…');
        setTimeout(() => location.reload(), 650);
      } catch { toast('Could not read backup file.'); }
    };
  }

  // ---------- Dedicated Full-Page Profile & Achievements (#vProfile) ----------
  function renderProfilePage(el) {
    const st = computeStats();
    const p = st.p;
    const pr = p.profile;
    const name = p.userName || '';
    const bmi = pr.heightCm > 0 && pr.weightKg > 0 ? (pr.weightKg / Math.pow(pr.heightCm / 100, 2)).toFixed(1) : '—';
    const avHtml = pr.avatar ? `<img src="${pr.avatar}" alt="Avatar">` : esc(initials(name || 'My 2027'));
    const shownBadges = st.badges.filter((b) => badgeFilter === 'all' || (badgeFilter === 'won' ? b.ok : !b.ok));

    el.innerHTML = `<div class="ap-wrap">
      <div class="ap-topbar">
        <button type="button" class="ap-back" id="ap-prof-back">← Settings</button>
        <h2 class="ap-title">Achievements</h2>
        <button type="button" class="ap-btn" id="ap-prof-share">Share</button>
      </div>

      <!-- Identity + Avatar Upload + XP Level -->
      <div class="g no ap-card">
        <div style="display:flex;align-items:center;gap:1.05rem;flex-wrap:wrap;">
          <label class="ap-avatar lg" style="cursor:pointer;" title="Change profile photo">
            ${avHtml}
            <input type="file" accept="image/*" id="ap-av-file" hidden>
          </label>
          <div style="flex:1;min-width:12rem;display:flex;flex-direction:column;gap:.35rem;">
            <strong style="font-size:1.45rem;letter-spacing:-.025em;">${esc(name || 'Set Your Name')}</strong>
            <span style="font-size:.86rem;color:rgba(255,255,255,.74);">Level ${st.level} · ${esc(st.rank)} · ${st.xp} XP</span>
            <div class="ap-xp-bar"><i style="width:${Math.round((st.xpInLvl / 300) * 100)}%"></i></div>
            <small style="font-size:.73rem;color:rgba(255,255,255,.58);">${300 - st.xpInLvl} XP to Level ${st.level + 1}</small>
          </div>
          ${pr.avatar ? '<button type="button" class="ap-btn danger" id="ap-av-clear" style="font-size:.74rem;padding:.35rem .7rem;">Remove photo</button>' : ''}
        </div>
      </div>

      <!-- Editable Profile & Body Stats -->
      <div class="g no ap-card">
        <div class="ap-card-h"><h3>Personal Details</h3></div>
        <div class="ap-grid-2">
          <div class="ap-field"><label>Display Name</label><input class="ap-input" id="pr-name" placeholder="Your name" value="${esc(name)}"></div>
          <div class="ap-field">
            <label>Primary Goal</label>
            <select class="ap-select" id="pr-goal">
              ${['Build Muscle','Lose Fat','Stay Consistent','Study & Focus','Athletic Fitness'].map((g) => `<option ${pr.goal === g ? 'selected' : ''}>${g}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="ap-field"><label>2027 Motto / Bio</label><input class="ap-input" id="pr-bio" placeholder="Short motto…" value="${esc(pr.bio)}"></div>
        <div class="ap-grid-4">
          <div class="ap-field"><label>Height (cm)</label><input class="ap-input" id="pr-ht" type="number" value="${pr.heightCm}"></div>
          <div class="ap-field"><label>Weight (kg)</label><input class="ap-input" id="pr-wt" type="number" step="0.1" value="${pr.weightKg}"></div>
          <div class="ap-field"><label>Target (kg)</label><input class="ap-input" id="pr-tg" type="number" step="0.1" value="${pr.targetKg}"></div>
          <div class="ap-field"><label>Age · BMI ${bmi}</label><input class="ap-input" id="pr-ag" type="number" value="${pr.age}"></div>
        </div>
        <div style="display:flex;justify-content:flex-end;"><button type="button" class="ap-btn primary" id="pr-save">Save Profile</button></div>
      </div>

      <!-- All-Time Highlights -->
      <div class="g no ap-card">
        <div class="ap-card-h"><h3>All-Time Stats</h3></div>
        <div class="ap-stat-grid">
          <div class="ap-stat"><b>${st.streak}</b><span>Day Streak</span></div>
          <div class="ap-stat"><b>${st.totalSets}</b><span>Working Sets</span></div>
          <div class="ap-stat"><b>${(st.tonnageKg / 1000).toFixed(1)}t</b><span>Volume Lifted</span></div>
          <div class="ap-stat"><b>${st.peak1RM} kg</b><span>Peak Est. 1RM</span></div>
          <div class="ap-stat"><b>${st.routineChecksTotal}</b><span>Routine Checks</span></div>
          <div class="ap-stat"><b>${st.daysLogged}</b><span>Days Tracked</span></div>
        </div>
      </div>

      <!-- Personal Records -->
      ${st.topPRs.length ? `<div class="g no ap-card">
        <div class="ap-card-h"><h3>Personal Records</h3></div>
        <div style="display:flex;flex-direction:column;gap:.38rem;">
          ${st.topPRs.map((r) => `<div class="ap-pr-row"><strong>${esc(r.name)}</strong><span>${r.w} kg × ${r.reps} · <b style="color:#ffd08a;">1RM ~${r.e1} kg</b></span></div>`).join('')}
        </div>
      </div>` : ''}

      <!-- Achievements & Medals Wall (18 total: 12 Core + 6 Fitness) -->
      <div class="g no ap-card">
        <div class="ap-card-h">
          <h3>Achievements (${st.unlocked} / ${st.badges.length})</h3>
          <div class="ap-chips">
            ${[['all','All'],['won','Unlocked'],['lock','Locked']].map(([k, l]) => `<button type="button" class="ap-chip ${badgeFilter === k ? 'on' : ''}" data-bf="${k}" style="padding:.28rem .62rem;font-size:.72rem;">${l}</button>`).join('')}
          </div>
        </div>
        <div class="ap-badge-grid">
          ${shownBadges.map((b) => `<div class="ap-badge ${b.ok ? 'won' : ''}">
            <div class="ap-badge-top"><span class="ap-badge-ico">${b.ico}</span><span class="ap-badge-prog">${b.ok ? 'UNLOCKED' : esc(b.prog)}</span></div>
            <strong>${esc(b.title)}</strong>
            <small>${esc(b.desc)}</small>
          </div>`).join('')}
        </div>
      </div>
    </div>`;

    el.querySelector('#ap-prof-back').onclick = () => setPage('settings');
    el.querySelector('#ap-prof-share').onclick = () => window.exportWrappedCard?.();
    el.querySelectorAll('[data-bf]').forEach((b) => {
      b.onclick = () => { badgeFilter = b.dataset.bf; renderProfilePage(el); };
    });

    el.querySelector('#ap-av-file').onchange = (e) => {
      const f = e.target.files?.[0]; if (!f) return;
      const img = new Image();
      const rd = new FileReader();
      rd.onload = () => {
        img.onload = () => {
          const cv = document.createElement('canvas'); cv.width = cv.height = 256;
          const ctx = cv.getContext('2d');
          const s = Math.min(img.width, img.height);
          ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 256, 256);
          const cur = getPlus(); cur.profile.avatar = cv.toDataURL('image/jpeg', 0.84); saveJson(PLUS_KEY, cur);
          window.My27Sound?.play('check');
          toast('Profile photo updated!');
          renderProfilePage(el);
        };
        img.src = rd.result;
      };
      rd.readAsDataURL(f);
    };
    const clr = el.querySelector('#ap-av-clear');
    if (clr) clr.onclick = () => { const cur = getPlus(); cur.profile.avatar = ''; saveJson(PLUS_KEY, cur); renderProfilePage(el); };

    el.querySelector('#pr-save').onclick = () => {
      const cur = getPlus();
      cur.userName = el.querySelector('#pr-name').value.trim();
      cur.profile.goal = el.querySelector('#pr-goal').value;
      cur.profile.bio = el.querySelector('#pr-bio').value.trim();
      cur.profile.heightCm = Math.max(80, Number(el.querySelector('#pr-ht').value) || 175);
      cur.profile.weightKg = Math.max(20, Number(el.querySelector('#pr-wt').value) || 65);
      cur.profile.targetKg = Math.max(20, Number(el.querySelector('#pr-tg').value) || 70);
      cur.profile.age = Math.max(10, Number(el.querySelector('#pr-ag').value) || 21);
      saveJson(PLUS_KEY, cur);
      window.My27Sound?.play('win');
      toast('Profile saved!');
      renderProfilePage(el);
    };
  }

  // ---------- Desktop Settings Gear Icon + Mobile Bottom Navigation Bar ----------
  function injectDesktopSettingsBtn() {
    const header = document.querySelector('header');
    if (!header || document.getElementById('hdr-settings-btn')) return;
    const btn = document.createElement('button');
    btn.id = 'hdr-settings-btn';
    btn.type = 'button';
    btn.className = 'hdr-icon-pill';
    btn.title = 'Settings & Profile';
    btn.setAttribute('aria-label', 'Open Settings');
    btn.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09c-.658.003-1.25.396-1.51 1z"/></svg>`;
    btn.onclick = () => {
      window.My27Sound?.play('tick');
      setPage(activePage === 'settings' ? 'planner' : 'settings');
    };
    const mb = header.querySelector('#mb');
    if (mb) header.insertBefore(btn, mb);
    else header.appendChild(btn);
  }

  function injectMobileNav() {
    if (document.getElementById('mob-nav')) return;
    const nav = document.createElement('nav');
    nav.id = 'mob-nav';
    nav.setAttribute('aria-label', 'App navigation');
    nav.innerHTML = `
      <button type="button" data-mnav="day" class="on"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><span>Today</span></button>
      <button type="button" data-mnav="routine"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span>Routine</span></button>
      <button type="button" data-mnav="life"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v6M12 15v6M3 12h6M15 12h6"/></svg><span>Life</span></button>
      <button type="button" data-mnav="year"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 20l6-10 4 6 3-4 5 8H3z"/></svg><span>My 2027</span></button>
      <button type="button" data-mnav="fitness"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11"/></svg><span>Fitness</span></button>`;
    document.body.appendChild(nav);
    nav.querySelectorAll('[data-mnav]').forEach((b) => {
      b.onclick = () => {
        window.My27Sound?.play('tick');
        setPage(b.dataset.mnav);
      };
    });
  }

  function syncMobNav() {
    const app = document.getElementById('app');
    const pg = app?.dataset.pg || 'day';
    const cur = ['routine','life','year','fitness','settings','profile'].includes(pg) ? pg : 'day';
    document.querySelectorAll('#mob-nav button').forEach((b) => b.classList.toggle('on', b.dataset.mnav === cur));
    document.getElementById('hdr-settings-btn')?.classList.toggle('is-on', cur === 'settings' || cur === 'profile');
  }

  function boot() {
    ensurePage('vSettings');
    ensurePage('vProfile');
    injectDesktopSettingsBtn();
    injectMobileNav();
    const app = document.getElementById('app');
    if (app) {
      new MutationObserver(() => {
        const pg = app.dataset.pg;
        if (pg !== 'settings' && pg !== 'profile') {
          const vs = document.getElementById('vSettings'); if (vs) vs.hidden = true;
          const vp = document.getElementById('vProfile'); if (vp) vp.hidden = true;
        }
        syncMobNav();
      }).observe(app, { attributes: true, attributeFilter: ['data-pg'] });
    }
    window.openSettingsPage = () => setPage('settings');
    window.openProfilePage = () => setPage('profile');
    window.My27Pages = { setPage, computeStats };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 560));
  else setTimeout(boot, 560);
})();
