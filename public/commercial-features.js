/* My 2027 — Commercial OS Features Controller
   - True Liquid View Transitions (280ms scale+opacity glide on .g surfaces)
   - Zen Lake Focus Mode (1-tap header pill + frosted 25:00/50:00 Pomodoro ring)
   - Real-Time Clock "Live Sky" Blend (blends real local hour into window.SUN)
   - First-Launch 30-Second Onboarding Wizard (Name -> World & Sound -> Routine Preset)
   - Empathetic Rough Day Rescue Mode API (window.My27Commercial) */
(function () {
  'use strict';

  const PLUS_KEY = 'my_2027_plus_v2';
  const ONB_KEY = 'my_2027_onboarded_v1';

  const loadPlus = () => {
    try { return JSON.parse(localStorage.getItem(PLUS_KEY) || '{}'); } catch { return {}; }
  };
  const savePlus = (p) => {
    try { localStorage.setItem(PLUS_KEY, JSON.stringify(p)); } catch {}
  };

  // ---------- 1. True Liquid View Transitions ----------
  function wireLiquidTransitions() {
    const app = document.getElementById('app');
    if (!app) return;
    let lastPg = app.dataset.pg || 'day';
    let t = 0;
    new MutationObserver(() => {
      const cur = app.dataset.pg || 'day';
      if (cur === lastPg) return;
      lastPg = cur;
      app.classList.remove('liquid-swap');
      void app.offsetWidth;
      app.classList.add('liquid-swap');
      clearTimeout(t);
      t = setTimeout(() => app.classList.remove('liquid-swap'), 320);
    }).observe(app, { attributes: true, attributeFilter: ['data-pg'] });
  }

  // ---------- 2. Real-Time Clock "Live Sky" Blend ----------
  function computeClockSun() {
    const h = new Date().getHours() + new Date().getMinutes() / 60;
    if (h >= 5 && h < 8) return (h - 5) / 3 * 0.65;         // Dawn
    if (h >= 8 && h < 17) return 0.72 + Math.sin(((h - 8) / 9) * Math.PI) * 0.28; // Day
    if (h >= 17 && h < 20.5) return Math.max(0.12, 0.72 * (1 - (h - 17) / 3.5)); // Dusk
    return 0.04;                                             // Starry Night
  }
  function applyLiveSky() {
    const p = loadPlus();
    if (!p.settings || !p.settings.liveSky) return;
    const base = typeof window.SUN === 'number' ? window.SUN : 0;
    const clk = computeClockSun();
    window.SUN = Math.max(0, Math.min(1, base * 0.6 + clk * 0.4));
  }

  // ---------- 3. Zen Lake Focus Mode (Pomodoro Ring) ----------
  let zenDurMin = 25;
  let zenLeft = 25 * 60;
  let zenRunning = false;
  let zenTimer = 0;

  function ensureZenDom() {
    let el = document.getElementById('zen-overlay');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'zen-overlay';
    el.hidden = true;
    document.body.appendChild(el);
    return el;
  }

  function renderZen() {
    const el = ensureZenDom();
    const total = zenDurMin * 60;
    const pct = Math.max(0, Math.min(1, 1 - zenLeft / Math.max(1, total)));
    const circ = 2 * Math.PI * 136;
    const mm = String(Math.floor(zenLeft / 60)).padStart(2, '0');
    const ss = String(zenLeft % 60).padStart(2, '0');
    el.innerHTML = `
      <div class="zen-ring-wrap">
        <svg viewBox="0 0 300 300">
          <circle cx="150" cy="150" r="136" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="5"/>
          <circle cx="150" cy="150" r="136" fill="none" stroke="#ffb32c" stroke-width="5.5" stroke-linecap="round" stroke-dasharray="${(circ * pct).toFixed(1)} ${circ.toFixed(1)}"/>
        </svg>
        <div style="text-align:center;">
          <div class="zen-time">${mm}:${ss}</div>
          <div class="zen-label">${zenRunning ? 'Deep Focus' : 'Zen Lake'}</div>
        </div>
      </div>
      <div class="zen-ctrls">
        <button type="button" class="zen-btn ${zenDurMin === 25 ? 'active' : ''}" data-zm="25">25 min</button>
        <button type="button" class="zen-btn ${zenDurMin === 50 ? 'active' : ''}" data-zm="50">50 min</button>
        <button type="button" class="zen-btn primary" id="zen-go">${zenRunning ? 'Pause' : 'Start'}</button>
        <button type="button" class="zen-btn" id="zen-rst">Reset</button>
        <button type="button" class="zen-btn" id="zen-exit">Exit</button>
      </div>`;

    el.querySelectorAll('[data-zm]').forEach((b) => {
      b.onclick = () => {
        clearInterval(zenTimer); zenRunning = false;
        zenDurMin = Number(b.dataset.zm); zenLeft = zenDurMin * 60;
        window.My27Sound?.play('tick'); renderZen();
      };
    });
    el.querySelector('#zen-go').onclick = () => {
      if (zenRunning) { clearInterval(zenTimer); zenRunning = false; window.My27Sound?.play('uncheck'); renderZen(); return; }
      zenRunning = true;
      window.My27Sound?.play('bead');
      zenTimer = setInterval(() => {
        if (--zenLeft <= 0) {
          clearInterval(zenTimer); zenRunning = false; zenLeft = zenDurMin * 60;
          window.My27Sound?.play('timer');
          window.My27Haptics?.heartbeat();
        }
        renderZen();
      }, 1000);
      renderZen();
    };
    el.querySelector('#zen-rst').onclick = () => { clearInterval(zenTimer); zenRunning = false; zenLeft = zenDurMin * 60; renderZen(); };
    el.querySelector('#zen-exit').onclick = () => setZenMode(false);
  }

  function setZenMode(on) {
    const el = ensureZenDom();
    document.body.classList.toggle('zen-focus', Boolean(on));
    el.hidden = !on;
    if (on) {
      window.My27Sound?.unlock();
      window.My27Sound?.play('bowlStrike');
      renderZen();
    } else {
      clearInterval(zenTimer);
      zenRunning = false;
    }
  }

  function injectFocusPill() {
    const header = document.querySelector('header');
    if (!header || document.getElementById('hdr-focus-btn')) return;
    const btn = document.createElement('button');
    btn.id = 'hdr-focus-btn';
    btn.type = 'button';
    btn.className = 'hdr-icon-pill';
    btn.setAttribute('aria-label', 'Zen Lake Focus Mode');
    btn.title = 'Enter Zen Lake Focus Mode';
    btn.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span class="hdr-lbl">Focus</span>`;
    btn.onclick = () => setZenMode(true);
    const snd = document.getElementById('hdr-sound-btn');
    const mb = header.querySelector('#mb');
    if (snd) header.insertBefore(btn, snd);
    else if (mb) header.insertBefore(btn, mb);
    else header.appendChild(btn);
  }

  // ---------- 4. First-Launch 30-Second Onboarding Wizard ----------
  const WORLDS = [
    { id: 'night',  name: 'Night',  sub: 'Deep Rhodes harmony' },
    { id: 'alpine', name: 'Alpine', sub: 'Airy glass bells' },
    { id: 'sakura', name: 'Sakura', sub: 'Soft koto plucks' },
    { id: 'aurora', name: 'Aurora', sub: 'Northern sky shimmer' },
  ];
  const PRESETS = [
    { id: 'hostel', name: 'Student / Hostel', sub: 'Mess meals, gym & skincare' },
    { id: 'pro',    name: 'Desk & Gym Pro',   sub: 'Deep work blocks & lifting' },
    { id: 'cut',    name: 'Cut / Fat-Loss',   sub: 'Steps, protein & fasting cues' },
    { id: 'blank',  name: 'Blank Custom',     sub: 'Start clean & build your own' },
  ];

  function openOnboardingWizard() {
    let wrap = document.getElementById('onb-backdrop');
    if (!wrap) { wrap = document.createElement('div'); wrap.id = 'onb-backdrop'; document.body.appendChild(wrap); }
    const p = loadPlus();
    let step = 0;
    let draft = {
      name: p.userName || '',
      world: window.LOOK || 'alpine',
      music: true,
      preset: p.routinePreset || 'hostel',
    };

    const draw = () => {
      wrap.hidden = false;
      const bodyHtml = step === 0
        ? `<h2>Welcome to My 2027</h2><p>Set up your personal space in 30 seconds — fully private and offline on your device.</p><input class="onb-input" id="onb-name" placeholder="What should we call you?" value="${String(draft.name).replace(/"/g, '&quot;')}">`
        : step === 1
          ? `<h2>Pick your atmosphere</h2><p>Each live WebGL world pairs with its own generative ambient tune.</p><div class="onb-grid">${WORLDS.map((w) => `<button type="button" class="onb-opt ${draft.world === w.id ? 'on' : ''}" data-ow="${w.id}"><strong>${w.name}</strong><small>${w.sub}</small></button>`).join('')}</div><label style="display:flex;align-items:center;gap:.55rem;font-size:.88rem;cursor:pointer;"><input type="checkbox" id="onb-music" ${draft.music ? 'checked' : ''}> Enable gentle generative background tune</label>`
          : `<h2>Choose your daily routine</h2><p>Swap or customize your blocks anytime from the Routine tab.</p><div class="onb-grid">${PRESETS.map((pr) => `<button type="button" class="onb-opt ${draft.preset === pr.id ? 'on' : ''}" data-op="${pr.id}"><strong>${pr.name}</strong><small>${pr.sub}</small></button>`).join('')}</div>`;

      wrap.innerHTML = `<div class="onb-card">
        <div class="onb-dots">${[0,1,2].map((i) => `<i class="${i === step ? 'on' : ''}"></i>`).join('')}</div>
        ${bodyHtml}
        <div class="onb-foot">
          <button type="button" class="zen-btn" id="onb-back">${step === 0 ? 'Skip' : 'Back'}</button>
          <button type="button" class="zen-btn primary" id="onb-next">${step === 2 ? 'Enter My 2027' : 'Continue'}</button>
        </div>
      </div>`;

      const nm = wrap.querySelector('#onb-name');
      if (nm) nm.oninput = (e) => { draft.name = e.target.value; };
      const ms = wrap.querySelector('#onb-music');
      if (ms) ms.onchange = (e) => { draft.music = e.target.checked; };
      wrap.querySelectorAll('[data-ow]').forEach((b) => { b.onclick = () => { draft.world = b.dataset.ow; window.LOOK = draft.world; window.My27Sound?.play('bead', null, true); draw(); }; });
      wrap.querySelectorAll('[data-op]').forEach((b) => { b.onclick = () => { draft.preset = b.dataset.op; window.My27Sound?.play('tick', null, true); draw(); }; });
      wrap.querySelector('#onb-back').onclick = () => {
        if (step === 0) { localStorage.setItem(ONB_KEY, '1'); wrap.hidden = true; return; }
        step--; draw();
      };
      wrap.querySelector('#onb-next').onclick = () => {
        if (step < 2) { step++; draw(); return; }
        const cur = loadPlus();
        cur.userName = draft.name.trim() || cur.userName || '';
        cur.routinePreset = draft.preset;
        cur.settings = Object.assign({}, cur.settings || {}, { music: draft.music, sound: true });
        savePlus(cur);
        window.LOOK = draft.world;
        localStorage.setItem(ONB_KEY, '1');
        wrap.hidden = true;
        window.My27Sound?.syncSettings(cur.settings);
        window.My27Sound?.play('win', null, true);
      };
    };
    draw();
  }

  // ---------- 5. Empathetic Rough Day Rescue Mode Controller ----------
  function setRoughDay(on) {
    const active = Boolean(on);
    document.body.dataset.rough = active ? '1' : '0';
    window.My27Sound?.setTempoScale(active ? 0.78 : 1.0);
    if (active) window.My27Sound?.play('roughOn');
    return active;
  }

  function boot() {
    wireLiquidTransitions();
    injectFocusPill();
    applyLiveSky();
    setInterval(applyLiveSky, 60000);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.body.classList.contains('zen-focus')) setZenMode(false);
    });
    // Show first-launch onboarding only if truly a fresh profile (no existing userName & no Fitness logs)
    if (!localStorage.getItem(ONB_KEY)) {
      const p = loadPlus();
      const hasData = Boolean(p.userName) || Boolean(localStorage.getItem('my_2027_fitness_v2'));
      if (!hasData) setTimeout(openOnboardingWizard, 900);
      else localStorage.setItem(ONB_KEY, '1');
    }
    window.openOnboardingWizard = openOnboardingWizard;
    window.My27Commercial = {
      setZenMode,
      setRoughDay,
      isRoughDay: () => document.body.dataset.rough === '1',
      setLiveSky: (on) => {
        const p = loadPlus();
        p.settings = Object.assign({}, p.settings || {}, { liveSky: Boolean(on) });
        savePlus(p);
        if (on) applyLiveSky();
      },
      openOnboardingWizard,
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 520));
  else setTimeout(boot, 520);
})();
