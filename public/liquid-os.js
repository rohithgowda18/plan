/* My 2027 — Zero-Friction Speed, Morphing Scroll Bar, Voice-to-Log, Wrapped Story & Demo Sandbox */
(function () {
  'use strict';

  const FIT_KEY = 'my_2027_fitness_v2';
  const toast = (msg) => {
    let el = document.getElementById('ps-toast');
    if (!el) { el = document.createElement('div'); el.id = 'ps-toast'; el.className = 'ps-toast'; document.body.appendChild(el); }
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove('show'), 2300);
  };

  // ---------- 1. Morphing Scroll Tab Bar (iOS 26 Liquid Glass capsule shrink) ----------
  function wireScrollMorph() {
    let lastY = 0;
    const onScroll = (y) => {
      const down = y > lastY + 8 && y > 40;
      const up = y < lastY - 8 || y <= 24;
      if (down) document.body.classList.add('is-scrolling-down');
      else if (up) document.body.classList.remove('is-scrolling-down');
      lastY = Math.max(0, y);
    };
    window.addEventListener('scroll', () => onScroll(window.scrollY), { passive: true });
    document.addEventListener('scroll', (e) => {
      const t = e.target;
      if (t && t.scrollTop != null && t.matches && t.matches('.fit-panel, #rt-list, #vRoutine')) {
        onScroll(t.scrollTop);
      }
    }, { passive: true, capture: true });
  }

  // ---------- 2. Natural-Language Action Runner (shared by Ctrl+K & Voice-to-Log!) ----------
  function coreKey() {
    if (localStorage.getItem('my2027-web')) return 'my2027-web';
    return Object.keys(localStorage).find((x) => /^my2027-\d+$/.test(x)) || 'my2027-web';
  }
  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function mutateCore(fn) {
    try {
      const k = coreKey();
      const S = JSON.parse(localStorage.getItem(k) || '{}');
      const iso = todayIso();
      S.days = S.days || {}; S.days[iso] = S.days[iso] || { h: {}, t: [0,0,0], x: ['','',''], v: {} };
      S.days[iso].v = S.days[iso].v || {};
      fn(S.days[iso], S);
      localStorage.setItem(k, JSON.stringify(S));
    } catch {}
  }

  function normalizeSpokenNumbers(s) {
    const words = {
      zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
      ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40,
      fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100,
    };
    return String(s || '').toLowerCase().replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)\b/g, (m) => words[m]);
  }

  function runCommand(raw) {
    const txt = normalizeSpokenNumbers(raw).trim();
    if (!txt) return false;

    // Water: "+2 water", "add 2 glasses water", "-1 water"
    const wm = txt.match(/([+-]?\d+)?\s*(?:glass(?:es)?\s*(?:of\s*)?)?water/) || txt.match(/water\s*([+-]?\d+)/);
    if (wm && !txt.includes('protein')) {
      const n = parseInt(wm[1] || '1', 10) || 1;
      mutateCore((d) => { d.v.water = Math.max(0, Math.min(30, Number(d.v.water || 0) + n)); });
      window.My27Sound?.play(n >= 0 ? 'water' : 'waterDown', Math.abs(n) + 2);
      toast(`Water ${n >= 0 ? '+' : ''}${n} glass${Math.abs(n) === 1 ? '' : 'es'}`);
      return true;
    }

    // Protein: "+30 protein", "add 30 grams protein"
    const pm = txt.match(/([+-]?\d+)\s*(?:g|grams?)?\s*protein/) || txt.match(/protein\s*([+-]?\d+)/);
    if (pm) {
      const g = parseInt(pm[1], 10) || 30;
      try {
        const f = JSON.parse(localStorage.getItem(FIT_KEY) || '{}');
        f.nutrition = f.nutrition || {};
        const iso = todayIso();
        f.nutrition[iso] = f.nutrition[iso] || { protein: 0 };
        f.nutrition[iso].protein = Math.max(0, (Number(f.nutrition[iso].protein) || 0) + g);
        localStorage.setItem(FIT_KEY, JSON.stringify(f));
        window.My27Sound?.play('protein');
        toast(`Protein ${g >= 0 ? '+' : ''}${g} g logged!`);
        window.My27FitRefresh?.();
      } catch {}
      return true;
    }

    // Focus / Zen Lake Pomodoro: "focus 25", "start focus 50"
    const fm = txt.match(/focus(?:\s+(\d+))?/);
    if (fm) {
      window.My27Commercial?.setZenMode(true);
      toast('Zen Lake Focus Mode ON');
      return true;
    }

    // World switcher: "world sakura", "world alpine"
    const wlm = txt.match(/(?:world|theme|look)\s+(night|alpine|sakura|aurora|ocean|desert)/);
    if (wlm) {
      if (window.My27ApplyTheme) window.My27ApplyTheme({ world: wlm[1] });
      else { window.LOOK = wlm[1]; window.My27Sound?.play('worldShift'); }
      toast(`World switched to ${wlm[1]}`);
      return true;
    }

    // Rough day rescue: "rough on" / "rough off" / "rough day"
    if (txt.includes('rough')) {
      const on = !txt.includes('off');
      window.My27Commercial?.setRoughDay(on);
      toast(on ? 'Rough day rescue ON' : 'Rough day rescue OFF');
      return true;
    }

    // Streak status: "rest" / "sick" / "travel"
    if (['rest', 'sick', 'travel', 'active'].includes(txt)) {
      window.My27FitSetStatus?.(txt);
      return true;
    }

    // Navigation shortcuts
    if (txt === 'fitness' || txt === 'gym') { window.openFitnessStudio?.(); return true; }
    if (txt === 'planner' || txt === 'today') { document.querySelector('#fit-mode-pill button[data-fmode="planner"]')?.click(); return true; }
    if (txt === 'routine') { document.querySelector('#rt-tab-btn')?.click(); return true; }
    if (txt === 'settings' || txt === 'setting') { window.openSettingsPage?.(); return true; }
    if (txt === 'profile' || txt === 'achievements' || txt === 'medals') { window.openProfilePage?.(); return true; }
    if (txt === 'muscles') { window.openFitnessStudio?.(); setTimeout(() => document.querySelector('#fit-subnav button[data-frt="muscles"]')?.click(), 120); return true; }
    if (txt === 'barbell') { window.openFitnessStudio?.(); setTimeout(() => document.querySelector('#fit-subnav button[data-frt="barbell"]')?.click(), 120); return true; }
    if (txt === 'wrapped' || txt === 'wrap') { window.exportWrappedCard?.(); return true; }
    if (txt === 'share' || txt === 'flex') { document.getElementById('fd-share')?.click(); return true; }
    if (txt === 'onboarding' || txt === 'wizard') { window.openOnboardingWizard?.(); return true; }

    // Workout logging: "bench 60x10", "log 3 sets curl 15 kg 12 reps"
    const setsM = txt.match(/(\d+)\s*sets?/);
    const exM = txt.match(/([a-z][a-z\s]{2,20}?)\s+(\d+(?:\.\d+)?)\s*(?:kg|lb)?\s*(?:x|×|for)?\s*(\d+)\s*(?:reps?)?/);
    if (exM && window.My27FitQuickLog) {
      const setsN = setsM ? Math.min(6, Math.max(1, parseInt(setsM[1], 10))) : 1;
      const ok = window.My27FitQuickLog(exM[1].trim(), parseFloat(exM[2]), parseInt(exM[3], 10), setsN);
      if (ok) return true;
    }

    toast(`Unrecognized command: "${raw}"`);
    return false;
  }

  // ---------- 3. Desktop Ctrl+K / Cmd+K Glass Command Bar ----------
  const SUGGESTIONS = [
    ['+2 water', 'Log 2 glasses of water'],
    ['+30 protein', 'Add 30 g protein'],
    ['bench 60x10', 'Log Bench press 60 kg × 10'],
    ['curl 15x12', 'Log Barbell curl 15 kg × 12'],
    ['focus 25', 'Open Zen Lake Pomodoro'],
    ['world sakura', 'Switch world to Sakura'],
    ['world alpine', 'Switch world to Alpine'],
    ['wrapped', 'Export 1080×1920 Wrapped Story PNG'],
    ['fitness', 'Open 3D Fitness Studio'],
    ['muscles', 'Open 11 Groups · 36 Sub-Muscles'],
    ['rough on', 'Enable Rough Day Rescue'],
    ['rest', 'Mark today as Rest (protect streak)'],
  ];

  function openCmdK() {
    let wrap = document.getElementById('cmdk-backdrop');
    if (!wrap) { wrap = document.createElement('div'); wrap.id = 'cmdk-backdrop'; document.body.appendChild(wrap); }
    wrap.hidden = false;
    window.My27Sound?.play('cmdk');
    wrap.innerHTML = `<div class="cmdk-box">
      <div class="cmdk-input-row">
        <span style="opacity:.65;font-weight:700;">⌘K</span>
        <input id="cmdk-in" placeholder="Type +2 water, bench 60x10, focus 25, world sakura…" autocomplete="off">
        <button type="button" class="zen-btn" style="padding:.28rem .65rem;font-size:.74rem;" id="cmdk-close">Esc</button>
      </div>
      <div class="cmdk-list" id="cmdk-list"></div>
    </div>`;

    const inp = wrap.querySelector('#cmdk-in');
    const list = wrap.querySelector('#cmdk-list');
    let hi = 0;

    const drawList = () => {
      const q = inp.value.trim().toLowerCase();
      const items = SUGGESTIONS.filter(([c, d]) => !q || c.includes(q) || d.toLowerCase().includes(q));
      list.innerHTML = (q ? [[q, 'Run custom command']] : []).concat(items).slice(0, 8).map(([c, d], i) =>
        `<button type="button" class="cmdk-item ${i === hi ? 'hi' : ''}" data-ck="${c.replace(/"/g, '&quot;')}"><span>${d}</span><small>${c}</small></button>`
      ).join('');
      list.querySelectorAll('[data-ck]').forEach((b) => {
        b.onclick = () => { runCommand(b.dataset.ck); wrap.hidden = true; };
      });
    };
    drawList();
    inp.focus();
    inp.oninput = () => { hi = 0; drawList(); };
    inp.onkeydown = (e) => {
      if (e.key === 'Escape') { wrap.hidden = true; return; }
      if (e.key === 'Enter') {
        const cur = list.querySelectorAll('.cmdk-item')[hi];
        runCommand(inp.value.trim() || (cur && cur.dataset.ck));
        wrap.hidden = true;
      }
    };
    wrap.querySelector('#cmdk-close').onclick = () => { wrap.hidden = true; };
    wrap.onclick = (e) => { if (e.target === wrap) wrap.hidden = true; };
  }

  // ---------- 4. Upgraded Voice & Quick-Log Sheet (Web Speech API + Android Fallback) ----------
  let activeRec = null;
  function stopActiveRec() {
    if (activeRec) { try { activeRec.stop(); } catch {} activeRec = null; }
    document.getElementById('hdr-mic-btn')?.classList.remove('listening');
    document.getElementById('vs-mic-btn')?.classList.remove('listening');
  }

  function openVoiceSheet() {
    let wrap = document.getElementById('voice-sheet-wrap');
    if (!wrap) { wrap = document.createElement('div'); wrap.id = 'voice-sheet-wrap'; document.body.appendChild(wrap); }
    wrap.hidden = false;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

    wrap.innerHTML = `<div class="vs-card">
      <div class="vs-head">
        <strong>Voice &amp; Quick Log</strong>
        <button type="button" class="vs-close" id="vs-close" aria-label="Close">×</button>
      </div>
      <div class="vs-center">
        <button type="button" class="vs-mic-btn" id="vs-mic-btn" aria-label="Start speaking">
          <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="17" x2="12" y2="22"/></svg>
        </button>
        <div class="vs-status" id="vs-status">${SR ? 'Tap the mic and speak clearly' : 'Live mic unsupported here — tap the keyboard mic below!'}</div>
      </div>
      <form class="vs-form" id="vs-form">
        <input id="vs-input" placeholder='Say or type: "+2 water", "bench 60x10", "+30 protein"' autocomplete="off" style="font-size:16px;">
        <button type="submit" class="vs-go">Run</button>
      </form>
      <div class="vs-chips">
        ${['+1 water','+30 protein','bench 60x10','curl 15x12','focus 25','profile','settings'].map((c) => `<button type="button" data-vc="${c}">${c}</button>`).join('')}
      </div>
    </div>`;

    const stEl = wrap.querySelector('#vs-status');
    const inp = wrap.querySelector('#vs-input');
    const micBtn = wrap.querySelector('#vs-mic-btn');
    const hdrMic = document.getElementById('hdr-mic-btn');

    const close = () => { stopActiveRec(); wrap.hidden = true; };
    wrap.querySelector('#vs-close').onclick = close;
    wrap.onclick = (e) => { if (e.target === wrap) close(); };
    wrap.querySelector('#vs-form').onsubmit = (e) => {
      e.preventDefault();
      const v = inp.value.trim();
      if (v) { runCommand(v); close(); }
    };
    wrap.querySelectorAll('[data-vc]').forEach((b) => {
      b.onclick = () => { runCommand(b.dataset.vc); close(); };
    });

    const beginSpeech = (langCode, retried = false) => {
      if (!SR) { inp.focus(); return; }
      stopActiveRec();
      try {
        // Trigger runtime microphone permission cleanly on Android WebView / browsers
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => stream.getTracks().forEach((tr) => tr.stop())).catch(() => {});
        }
        const rec = new SR();
        activeRec = rec;
        rec.lang = langCode;
        rec.interimResults = true;
        rec.maxAlternatives = 1;
        micBtn.classList.add('listening');
        hdrMic?.classList.add('listening');
        stEl.textContent = `Listening (${langCode})… say "+2 water" or "30 protein"`;

        rec.onresult = (ev) => {
          let txt = '';
          let isFinal = false;
          for (let i = ev.resultIndex; i < ev.results.length; i++) {
            txt += ev.results[i][0].transcript;
            if (ev.results[i].isFinal) isFinal = true;
          }
          inp.value = txt.trim();
          stEl.textContent = isFinal ? `Heard: "${txt.trim()}"` : `Hearing: "${txt.trim()}"…`;
          if (isFinal && txt.trim()) {
            stopActiveRec();
            runCommand(txt.trim());
            setTimeout(close, 420);
          }
        };
        rec.onerror = (err) => {
          stopActiveRec();
          const code = err && err.error;
          if (!retried && (code === 'language-not-supported' || code === 'service-not-allowed')) {
            beginSpeech('en-US', true);
            return;
          }
          if (code === 'not-allowed') stEl.textContent = 'Mic permission blocked — allow microphone or tap keyboard mic below.';
          else if (code === 'network') stEl.textContent = 'Speech needs internet on this device — use keyboard mic or type below.';
          else if (code === 'no-speech') stEl.textContent = 'No speech heard — tap the mic and try again.';
          else stEl.textContent = `Voice unavailable (${code || 'error'}) — type or use keyboard mic below.`;
        };
        rec.onend = () => {
          micBtn.classList.remove('listening');
          hdrMic?.classList.remove('listening');
          activeRec = null;
        };
        rec.start();
      } catch {
        stopActiveRec();
        stEl.textContent = 'Voice mic unavailable here — use your keyboard mic below.';
      }
    };

    micBtn.onclick = () => {
      if (activeRec) { stopActiveRec(); stEl.textContent = 'Stopped — tap mic to speak again.'; }
      else beginSpeech(navigator.language || 'en-US');
    };
    if (SR) beginSpeech(navigator.language || 'en-US');
    else setTimeout(() => inp.focus(), 120);
  }

  function injectHeaderMic() {
    const header = document.querySelector('header');
    if (!header || document.getElementById('hdr-mic-btn')) return;
    const btn = document.createElement('button');
    btn.id = 'hdr-mic-btn';
    btn.type = 'button';
    btn.className = 'hdr-icon-pill';
    btn.title = 'Voice & Quick Log';
    btn.setAttribute('aria-label', 'Voice & Quick Log');
    btn.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="17" x2="12" y2="22"/></svg>`;
    btn.onclick = () => openVoiceSheet();
    const foc = document.getElementById('hdr-focus-btn');
    const mb = header.querySelector('#mb');
    if (foc) header.insertBefore(btn, foc);
    else if (mb) header.insertBefore(btn, mb);
    else header.appendChild(btn);
  }

  // ---------- 5. 1-Tap "Wrapped" Story Card Generator (1080×1920 PNG) ----------
  function exportWrappedCard() {
    window.My27Sound?.play('exportSnap');
    let f = {};
    try { f = JSON.parse(localStorage.getItem(FIT_KEY) || '{}'); } catch {}
    const logs = (f.logs || []).filter((l) => l.tag !== 'W');
    const tonnageKg = logs.reduce((s, l) => s + (Number(l.w) || 0) * (Number(l.reps) || 0), 0);
    const tons = (tonnageKg / 1000).toFixed(1);
    const elephants = (tonnageKg / 4800).toFixed(1);
    const bestPr = logs.reduce((mx, l) => Math.max(mx, Math.round((Number(l.w) || 0) * (1 + (Number(l.reps) || 0) / 30))), 0);
    const days = new Set(logs.map((l) => l.date)).size;

    const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920;
    const ctx = cv.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 1080, 1920);
    g.addColorStop(0, '#070b1a'); g.addColorStop(0.5, '#1b1e3f'); g.addColorStop(1, '#a95c24');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);

    const finish = (img) => {
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,210,140,0.9)'; ctx.font = '800 32px system-ui, sans-serif';
      ctx.fillText('MY 2027 · WRAPPED', 540, 128);
      ctx.fillStyle = '#fff'; ctx.font = '800 72px system-ui, sans-serif';
      ctx.fillText(`${tons} metric tons`, 540, 224);
      ctx.fillStyle = 'rgba(255,255,255,0.78)'; ctx.font = '600 34px system-ui, sans-serif';
      ctx.fillText(`≈ ${elephants} African elephants lifted`, 540, 282);

      if (img) {
        const sc = Math.min(920 / img.width, 900 / img.height);
        const dw = img.width * sc, dh = img.height * sc;
        ctx.drawImage(img, 540 - dw / 2, 330 + (900 - dh) / 2, dw, dh);
      }

      ctx.fillStyle = 'rgba(10,16,38,0.68)'; ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(78, 1290, 924, 380, 52); ctx.fill(); ctx.stroke();

      const stats = [[`${logs.length}`, 'Working sets'], [`${days} days`, 'Active sessions'], [`${bestPr} kg`, 'Est. Peak 1RM']];
      stats.forEach(([v, l], i) => {
        const x = 232 + i * 308;
        ctx.fillStyle = '#fff'; ctx.font = '800 58px system-ui, sans-serif'; ctx.fillText(v, x, 1465);
        ctx.fillStyle = 'rgba(255,255,255,0.68)'; ctx.font = '600 26px system-ui, sans-serif'; ctx.fillText(l, x, 1515);
      });

      ctx.fillStyle = 'rgba(255,255,255,0.64)'; ctx.font = '700 28px system-ui, sans-serif';
      ctx.fillText('Pay Once · Own Forever · 100% Offline', 540, 1805);

      cv.toBlob((blob) => {
        if (!blob) return;
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `my-2027-wrapped-${todayIso()}.png`; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        toast('Wrapped Story PNG exported (1080×1920)!');
      }, 'image/png');
    };

    const snap = window.Fitness3D?.captureSnapshot?.();
    if (snap) { const im = new Image(); im.onload = () => finish(im); im.onerror = () => finish(null); im.src = snap; }
    else finish(null);
  }

  // ---------- 6. Interactive ?demo=1 Try-Before-Buying Sandbox ----------
  function checkDemoSandbox() {
    const qs = new URLSearchParams(window.location.search);
    if (qs.get('demo') === '1') {
      const f = JSON.parse(localStorage.getItem(FIT_KEY) || '{}');
      if (!f.logs || !f.logs.length) {
        const iso = todayIso();
        f.logs = [
          { id: 'd1', date: iso, ts: Date.now() - 3600e3, exId: 'incline_curl', name: 'Barbell curl', w: 27.5, reps: 12, tag: 'N' },
          { id: 'd2', date: iso, ts: Date.now() - 3500e3, exId: 'incline_curl', name: 'Barbell curl', w: 27.5, reps: 12, tag: 'N' },
          { id: 'd3', date: iso, ts: Date.now() - 2800e3, exId: 'skull_crusher', name: 'Skull crusher', w: 25, reps: 12, tag: 'N' },
        ];
        localStorage.setItem(FIT_KEY, JSON.stringify(f));
      }
      const rb = document.createElement('div');
      rb.id = 'demo-ribbon';
      rb.innerHTML = `<span>Interactive Demo · Try tapping +1 glass or any set pill</span><button type="button" id="demo-buy">Unlock Lifetime</button>`;
      document.body.appendChild(rb);
      rb.querySelector('#demo-buy').onclick = () => toast('Pay Once, Own Forever — UPI / Razorpay / Gumroad ready!');
    }
    const go = qs.get('go');
    if (go === 'fitness') setTimeout(() => window.openFitnessStudio?.(), 450);
    else if (go === 'water') setTimeout(() => runCommand('+1 water'), 450);
    else if (go === 'focus') setTimeout(() => window.My27Commercial?.setZenMode(true), 450);
  }

  function boot() {
    wireScrollMorph();
    injectHeaderMic();
    checkDemoSandbox();
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openCmdK();
      }
    });
    window.openCmdK = openCmdK;
    window.openVoiceSheet = openVoiceSheet;
    window.exportWrappedCard = exportWrappedCard;
    window.My27RunCommand = runCommand;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 620));
  else setTimeout(boot, 620);
})();
