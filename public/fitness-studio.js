/* My 2027 — Flagship Fitness Studio Controller (5-Column Symmetrical Liquid-Glass Layout)
   Preserves 100% of existing features (36 sub-muscles, Barbell, Claude AI Trainer, Coach Mode,
   CSV import, Rest Timer, Sound Engine, localStorage keys, Capacitor Android compatibility). */
(function () {
  'use strict';

  const FIT_KEY = 'my_2027_fitness_v2';
  const PIX = './p27/';

  const esc = (v) =>
    String(v ?? '').replace(/[&<>"']/g, (ch) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])
    );

  const todayIso = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const getWeekStartIso = () => {
    const d = new Date(); d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const getIsoWeekNum = () => {
    const d = new Date(); d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + 4 - (d.getDay() || 7));
    const y0 = new Date(d.getFullYear(), 0, 1);
    return Math.ceil((((d - y0) / 86400000) + 1) / 7);
  };

  const SPLITS = ['Arm day', 'Push', 'Pull', 'Legs & Core', 'Full Body', 'Upper', 'Lower'];

  const METALS = [
    { id: 'clean',    name: 'Clean',    grad: 'radial-gradient(circle at 32% 28%,#7e8da1,#475569 58%,#1e293b)' },
    { id: 'atlas',    name: 'Atlas',    grad: 'radial-gradient(circle at 32% 28%,#f0b09c,#c85d46 58%,#7e2d1e)' },
    { id: 'obsidian', name: 'Obsidian', grad: 'radial-gradient(circle at 32% 28%,#8494a8,#2d3540 58%,#0d1118)' },
    { id: 'steel',    name: 'Steel',    grad: 'radial-gradient(circle at 32% 28%,#e2e8f0,#64748b 62%,#334155)' },
    { id: 'gold',     name: 'Gold',     grad: 'radial-gradient(circle at 32% 28%,#fff3b0,#d99a1b 60%,#784d06)' },
    { id: 'rose',     name: 'Rose',     grad: 'radial-gradient(circle at 32% 28%,#ffe1e6,#c77c86 60%,#6e3841)' },
    { id: 'emerald',  name: 'Emerald',  grad: 'radial-gradient(circle at 32% 28%,#a7f3d0,#059669 60%,#064e3b)' },
    { id: 'pearl',    name: 'Pearl',    grad: 'radial-gradient(circle at 32% 28%,#ffffff,#dfd7c8 62%,#9c9588)' },
    { id: 'chrome',   name: 'Chrome',   grad: 'radial-gradient(circle at 32% 28%,#ffffff,#9ca3af 55%,#4b5563)' },
  ];

  // Molten Ember (#ff6a00 -> #ffb32c -> #fff2b2) is the flagship default burn glow!
  const BURNS = [
    { id: 'orange', hex: '#ff6a00', hi: '#fff2b2', glow: 'rgba(255,106,0,.85)' },
    { id: 'red',    hex: '#d91616', hi: '#ff7050', glow: 'rgba(217,22,22,.82)' },
    { id: 'cyan',   hex: '#06b6d4', hi: '#c7f9ff', glow: 'rgba(6,182,212,.80)' },
    { id: 'pink',   hex: '#ec4899', hi: '#ffd4eb', glow: 'rgba(236,72,153,.80)' },
    { id: 'violet', hex: '#8b5cf6', hi: '#e9ddff', glow: 'rgba(139,92,246,.82)' },
    { id: 'lime',   hex: '#22c55e', hi: '#d6ffe0', glow: 'rgba(34,197,94,.78)' },
  ];

  const GROUPS = {
    chest: {
      name: 'Chest', target: 12, recH: 48,
      note: 'Tap any band to isolate it live on the 3D pectoral mesh.',
      subs: {
        chest_upper: { name: 'Upper Chest (Clavicular)', target: 4, cue: '30° incline bench & low-to-high flyes' },
        chest_mid:   { name: 'Middle Chest (Sternal)',   target: 5, cue: 'Flat barbell/DB press & pec deck' },
        chest_lower: { name: 'Lower Chest (Costal)',     target: 3, cue: 'Chest dips & high-to-low cable flyes' },
      },
    },
    shoulders: {
      name: 'Shoulders', target: 14, recH: 48,
      note: 'Prioritize side & rear delts — clicking Rear Delt swings to the back.',
      subs: {
        delt_front: { name: 'Front Delt (Anterior)', target: 4, cue: 'Overhead press & incline press' },
        delt_side:  { name: 'Side Delt (Lateral)',   target: 6, cue: 'Cable & DB lateral raises' },
        delt_rear:  { name: 'Rear Delt (Posterior)', target: 4, cue: 'Face pulls & reverse pec deck' },
      },
    },
    back: {
      name: 'Back', target: 16, recH: 60,
      note: 'Pair vertical pulls (width) with rows (thickness) and hinges.',
      subs: {
        traps_upper: { name: 'Upper Traps',             target: 3, cue: 'Shrugs & heavy deadlifts' },
        traps_mid:   { name: 'Mid Traps & Rhomboids',   target: 3, cue: 'Wide rows & scapular retractions' },
        traps_lower: { name: 'Lower Traps',             target: 2, cue: 'Y-raises & steep face pulls' },
        teres:       { name: 'Teres Major & Upper Lat', target: 2, cue: 'Wide neutral pulldowns' },
        lats:        { name: 'Lats (Latissimus Dorsi)', target: 4, cue: 'Pull-ups & iliac rows' },
        erectors:    { name: 'Lower Back (Erectors)',   target: 2, cue: 'Deadlifts, RDLs & extensions' },
      },
    },
    biceps: {
      name: 'Biceps', target: 10, recH: 48,
      note: 'Behind-torso curls stretch long head; preacher hits short head.',
      subs: {
        bicep_long:  { name: 'Long Head (Outer Peak)', target: 4, cue: 'Incline DB & behind-back curls' },
        bicep_short: { name: 'Short Head (Inner)',     target: 3, cue: 'Preacher & wide barbell curls' },
        brachialis:  { name: 'Brachialis',             target: 3, cue: 'Hammer curls' },
      },
    },
    triceps: {
      name: 'Triceps', target: 10, recH: 48,
      note: 'Overhead extensions stretch the long head; pushdowns hit lateral & medial.',
      subs: {
        tricep_long: { name: 'Long Head (Mass)',    target: 4, cue: 'Overhead cable/DB extensions' },
        tricep_lat:  { name: 'Lateral Head (Sweep)', target: 4, cue: 'Rope pushdowns & skull crushers' },
        tricep_med:  { name: 'Medial Head (Lock)',  target: 2, cue: 'Reverse pushdowns & dips' },
      },
    },
    forearms: {
      name: 'Forearms', target: 6, recH: 36,
      note: 'Heavy pulls plus targeted wrist curls & reverse curls.',
      subs: {
        forearm_flex: { name: 'Flexors (Inner)',   target: 3, cue: 'Wrist curls & heavy holds' },
        forearm_ext:  { name: 'Extensors (Outer)', target: 3, cue: 'Reverse curls & extensions' },
      },
    },
    core: {
      name: 'Core & Abs', target: 8, recH: 36,
      note: 'Top-down flexion for upper, pelvic curl for lower, bracing for obliques.',
      subs: {
        serratus:  { name: 'Serratus Anterior', target: 2, cue: 'Ab wheel rollouts' },
        abs_upper: { name: 'Upper Abs',         target: 2, cue: 'Cable crunches' },
        abs_lower: { name: 'Lower Abs',         target: 2, cue: 'Hanging leg raises' },
        obliques:  { name: 'Obliques',          target: 2, cue: 'Russian twists & Pallof presses' },
      },
    },
    quads: {
      name: 'Quads', target: 14, recH: 72,
      note: 'Deep flexion builds VMO & sweep; extensions isolate rectus femoris.',
      subs: {
        quad_rectus: { name: 'Rectus Femoris (Center)', target: 3, cue: 'Leg extensions' },
        quad_lat:    { name: 'Vastus Lateralis (Sweep)', target: 5, cue: 'Back squats & leg press' },
        quad_vmo:    { name: 'VMO (Teardrop)',          target: 4, cue: 'Heel-elevated & split squats' },
        adductors:   { name: 'Adductors (Inner)',       target: 2, cue: 'Wide squats & adductors' },
      },
    },
    glutes: {
      name: 'Glutes', target: 10, recH: 60,
      note: 'Hip thrusts grow glute max; abductions carve glute medius.',
      subs: {
        glute_max: { name: 'Gluteus Maximus',        target: 6, cue: 'Hip thrusts & deep squats' },
        glute_med: { name: 'Gluteus Medius (Upper)', target: 4, cue: 'Abductions & Bulgarian splits' },
      },
    },
    hamstrings: {
      name: 'Hamstrings', target: 10, recH: 72,
      note: 'Pair hip hinges (RDLs) with knee flexion (curls).',
      subs: {
        ham_outer: { name: 'Biceps Femoris (Outer)', target: 5, cue: 'RDLs & lying curls' },
        ham_inner: { name: 'Semitendinosus (Inner)', target: 5, cue: 'Seated leg curls' },
      },
    },
    calves: {
      name: 'Calves', target: 8, recH: 48,
      note: 'Straight-knee hits gastrocnemius; tapping Tibialis swings to the shin.',
      subs: {
        calf_gastro_out: { name: 'Gastrocnemius (Outer)', target: 3, cue: 'Standing calf raises' },
        calf_gastro_in:  { name: 'Gastrocnemius (Inner)', target: 3, cue: 'Standing/donkey raises' },
        soleus:          { name: 'Soleus',                target: 2, cue: 'Seated calf raises' },
        calf_front:      { name: 'Tibialis (Shin)',       target: 0, cue: 'Wall tibialis raises' },
      },
    },
  };

  const SUB_META = {};
  const SUB_TARGETS = {};
  Object.entries(GROUPS).forEach(([gId, g]) => {
    Object.entries(g.subs).forEach(([sId, s]) => {
      SUB_META[sId] = { ...s, group: gId };
      SUB_TARGETS[sId] = s.target || 3;
    });
  });

  const DEFAULT_EXERCISES = [
    { id: 'incline_curl',  name: 'Barbell curl',       split: ['Arm day', 'Full Body', 'Pull'],   w: 27.5, reps: 12, sets: 3, p: ['bicep_long', 'bicep_short'], s: ['forearm_flex'] },
    { id: 'skull_crusher', name: 'Skull crusher',      split: ['Arm day', 'Push'],                w: 25,   reps: 12, sets: 3, p: ['tricep_lat', 'tricep_long'], s: ['tricep_med'] },
    { id: 'hammer_curl',   name: 'Hammer curl',        split: ['Arm day', 'Pull'],                w: 12.5, reps: 12, sets: 3, p: ['brachialis', 'forearm_ext'], s: ['bicep_long', 'forearm_flex'] },
    { id: 'rope_pushdown', name: 'Rope pushdown',      split: ['Arm day', 'Push'],                w: 25,   reps: 15, sets: 3, p: ['tricep_lat', 'tricep_med'],  s: ['tricep_long'] },
    { id: 'oh_tri_ext',    name: 'Overhead tricep',    split: ['Arm day', 'Push'],                w: 22.5, reps: 12, sets: 3, p: ['tricep_long'],               s: ['tricep_med', 'tricep_lat'] },
    { id: 'ohp',           name: 'Overhead press',     split: ['Full Body', 'Push', 'Upper'],     w: 40,   reps: 8,  sets: 3, p: ['delt_front', 'tricep_lat'],  s: ['delt_side', 'traps_upper', 'chest_upper'] },
    { id: 'incline_bench', name: 'Incline bench',      split: ['Push', 'Upper', 'Full Body'],     w: 50,   reps: 8,  sets: 3, p: ['chest_upper'],               s: ['chest_mid', 'delt_front', 'tricep_lat'] },
    { id: 'flat_bench',    name: 'Bench press',        split: ['Full Body', 'Push', 'Upper'],     w: 65,   reps: 8,  sets: 3, p: ['chest_mid'],                 s: ['chest_upper', 'chest_lower', 'delt_front', 'tricep_lat'] },
    { id: 'cable_fly_hi',  name: 'High-to-low fly',    split: ['Push'],                           w: 15,   reps: 12, sets: 3, p: ['chest_lower'],               s: ['chest_mid'] },
    { id: 'lat_raise',     name: 'Lateral raise',      split: ['Push', 'Upper'],                  w: 10,   reps: 15, sets: 3, p: ['delt_side'],                 s: ['traps_upper'] },
    { id: 'weighted_dips', name: 'Chest dips',         split: ['Push'],                           w: 10,   reps: 10, sets: 3, p: ['chest_lower', 'tricep_med'], s: ['chest_mid', 'delt_front'] },
    { id: 'bb_row',        name: 'Barbell row',        split: ['Full Body', 'Pull', 'Upper'],     w: 55,   reps: 8,  sets: 3, p: ['traps_mid', 'lats'],         s: ['delt_rear', 'erectors', 'bicep_long', 'forearm_flex'] },
    { id: 'pullup',        name: 'Lat pulldown',       split: ['Pull', 'Upper'],                  w: 55,   reps: 10, sets: 3, p: ['lats', 'teres'],             s: ['bicep_short', 'brachialis', 'traps_lower', 'forearm_flex'] },
    { id: 'face_pull',     name: 'Face pull',          split: ['Pull'],                           w: 20,   reps: 15, sets: 3, p: ['delt_rear', 'traps_lower'],  s: ['traps_mid'] },
    { id: 'bb_shrug',      name: 'Barbell shrug',      split: ['Pull'],                           w: 70,   reps: 12, sets: 3, p: ['traps_upper'],               s: ['forearm_flex'] },
    { id: 'squat',         name: 'Squat',              split: ['Full Body', 'Legs & Core', 'Lower'], w: 80, reps: 8,  sets: 3, p: ['quad_lat', 'quad_vmo', 'glute_max'], s: ['quad_rectus', 'adductors', 'erectors'] },
    { id: 'rdl',           name: 'Romanian deadlift',  split: ['Legs & Core', 'Lower'],           w: 70,   reps: 10, sets: 3, p: ['ham_outer', 'ham_inner', 'glute_max'], s: ['erectors', 'forearm_flex'] },
    { id: 'deadlift',      name: 'Deadlift',           split: ['Lower'],                          w: 100,  reps: 5,  sets: 3, p: ['erectors', 'glute_max', 'ham_outer'], s: ['traps_upper', 'lats', 'quad_lat', 'forearm_flex'] },
    { id: 'leg_ext',       name: 'Leg extension',      split: ['Legs & Core', 'Lower'],           w: 45,   reps: 12, sets: 3, p: ['quad_rectus', 'quad_vmo'],   s: [] },
    { id: 'seated_curl',   name: 'Seated leg curl',    split: ['Legs & Core', 'Lower'],           w: 40,   reps: 12, sets: 3, p: ['ham_inner', 'ham_outer'],    s: [] },
    { id: 'hip_thrust',    name: 'Hip thrust',         split: ['Legs & Core', 'Lower'],           w: 80,   reps: 10, sets: 3, p: ['glute_max', 'glute_med'],    s: ['ham_outer'] },
    { id: 'cable_crunch',  name: 'Cable crunch',       split: ['Full Body', 'Legs & Core'],       w: 27.5, reps: 15, sets: 3, p: ['abs_upper'],                 s: ['serratus'] },
    { id: 'leg_raise',     name: 'Hanging leg raise',  split: ['Legs & Core'],                    w: 0,    reps: 12, sets: 3, p: ['abs_lower'],                 s: ['abs_upper', 'forearm_flex'] },
    { id: 'calf_stand',    name: 'Standing calf raise',split: ['Full Body', 'Legs & Core', 'Lower'], w: 60, reps: 12, sets: 3, p: ['calf_gastro_in', 'calf_gastro_out'], s: ['soleus'] },
    { id: 'russian_twist', name: 'Russian twist',      split: ['Full Body', 'Legs & Core'],       w: 5,    reps: 24, sets: 2, p: ['obliques'],                  s: ['abs_upper'] },
  ];

  const PLATES_KG = [
    { w: 25, c: '#dc2626', h: 98, t: 15 }, { w: 20, c: '#2563eb', h: 98, t: 13 },
    { w: 15, c: '#eab308', h: 88, t: 12 }, { w: 10, c: '#16a34a', h: 76, t: 10 },
    { w: 5,  c: '#f8fafc', h: 58, t: 9  }, { w: 2.5, c: '#334155', h: 46, t: 7 }, { w: 1.25, c: '#cbd5e1', h: 36, t: 6 },
  ];
  const PLATES_LB = [
    { w: 45, c: '#2563eb', h: 98, t: 15 }, { w: 35, c: '#eab308', h: 88, t: 13 },
    { w: 25, c: '#16a34a', h: 76, t: 12 }, { w: 10, c: '#f8fafc', h: 58, t: 9 },
    { w: 5,  c: '#dc2626', h: 46, t: 8  }, { w: 2.5, c: '#cbd5e1', h: 36, t: 6 },
  ];

  function defaultFit() {
    return {
      gender: 'man', metal: 'clean', burn: 'orange', unit: 'kg', split: 'Arm day',
      viewMode: 'orbit', cleanDefaultMigrated: true, atlasDefaultMigrated: true,
      spin: false, barWeightKg: 20, barTargetKg: 60, restSec: 90, habitsOpen: true,
      customExercises: [], overrides: {}, logs: [], nutrition: {},
      coach: { name: '', clients: [{ id: 'c1', name: 'Arjun', sets: 14, adhere: 92 }, { id: 'c2', name: 'Maya', sets: 11, adhere: 84 }] },
    };
  }
  function loadFit() {
    try {
      const saved = JSON.parse(localStorage.getItem(FIT_KEY) || '{}');
      const d = defaultFit();
      const merged = Object.assign(d, saved, { coach: Object.assign(d.coach, saved.coach || {}) });
      if (!merged.burn) merged.burn = 'orange';
      if (!saved.cleanDefaultMigrated) {
        merged.metal = 'clean';
        merged.cleanDefaultMigrated = true;
      }
      return merged;
    } catch { return defaultFit(); }
  }
  let fit = loadFit();
  const saveFit = () => { try { localStorage.setItem(FIT_KEY, JSON.stringify(fit)); } catch {} };

  const allEx = () => DEFAULT_EXERCISES.concat(fit.customExercises || []);
  const getEx = (id) => allEx().find((e) => e.id === id);
  const getCfg = (ex) => Object.assign({ w: ex.w, reps: ex.reps, sets: ex.sets }, (fit.overrides && fit.overrides[ex.id]) || {});
  const fmtW = (kg) => (fit.unit === 'lb' ? `${Math.round(kg * 2.20462)} lb` : `${Number(kg).toFixed(kg % 1 ? 1 : 0)} kg`);
  const stepW = () => (fit.unit === 'lb' ? 2.26796 : 2.5);
  const burnObj = () => BURNS.find((b) => b.id === fit.burn) || BURNS[0];

  const toast = (msg) => {
    let el = document.getElementById('ps-toast');
    if (!el) { el = document.createElement('div'); el.id = 'ps-toast'; el.className = 'ps-toast'; document.body.appendChild(el); }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 2100);
  };

  // Core Planner localStorage sync (Water, Sleep, Steps/Move, Habits)
  function coreKey() {
    if (localStorage.getItem('my2027-web')) return 'my2027-web';
    return Object.keys(localStorage).find((x) => /^my2027-\d+$/.test(x)) || 'my2027-web';
  }
  function getCore() {
    try {
      const k = coreKey();
      const S = JSON.parse(localStorage.getItem(k) || '{}');
      const iso = todayIso();
      const day = (S.days && S.days[iso]) || { h: {}, t: [0,0,0], x: ['','',''], v: {} };
      const v = day.v || {};
      const goal = S.goal || {};
      const habits = (S.plan && Array.isArray(S.plan.habits)) ? S.plan.habits.filter((x) => x && x.trim()) : ['Creatine', 'Stretch 10 minutes', 'No phone in bed'];
      return {
        k, S, iso, day, v, habits,
        water: Number(v.water || 0), waterGoal: Number(goal.water || 8),
        sleep: v.sleep != null ? Number(v.sleep) : 7.5, sleepGoal: Number(goal.sleep || 8),
        steps: v.steps != null ? Number(v.steps) : (v.move ? 8000 : 0), stepsGoal: Number(goal.steps || 8000),
      };
    } catch {
      return {
        k: 'my2027-web', S: {}, iso: todayIso(), day: { h: {}, v: {} }, v: {},
        habits: ['Creatine', 'Stretch 10 minutes', 'No phone in bed'],
        water: 0, waterGoal: 8, sleep: 7.5, sleepGoal: 8, steps: 0, stepsGoal: 8000,
      };
    }
  }
  function mutateCore(fn) {
    try {
      const c = getCore();
      c.S.days = c.S.days || {};
      c.S.days[c.iso] = c.S.days[c.iso] || { h: {}, t: [0,0,0], x: ['','',''], v: {} };
      c.S.days[c.iso].v = c.S.days[c.iso].v || {};
      c.S.days[c.iso].h = c.S.days[c.iso].h || {};
      fn(c.S.days[c.iso], c.S);
      localStorage.setItem(c.k, JSON.stringify(c.S));
    } catch {}
  }
  function getProteinGoal() {
    try { const p = JSON.parse(localStorage.getItem('my_2027_plus_v2') || '{}'); return Number(p.settings && p.settings.proteinGoal) || 160; }
    catch { return 160; }
  }
  function proteinStage(g, goal) {
    if (g <= 0) return 0;
    if (g >= goal || g >= 140) return 3;
    if (g >= 90) return 2;
    return 1;
  }

  function computeStats() {
    const wk = getWeekStartIso();
    const subSets = {}, subDirect = {}, subLast = {}, grpSets = {};
    Object.keys(SUB_META).forEach((s) => { subSets[s] = 0; subDirect[s] = 0; subLast[s] = 0; });
    Object.keys(GROUPS).forEach((g) => { grpSets[g] = 0; });
    (fit.logs || []).forEach((lg) => {
      if (lg.tag === 'W') return;
      const ex = getEx(lg.exId); if (!ex) return;
      const inWk = lg.date >= wk;
      (ex.p || []).forEach((sId) => {
        if (sId in subSets) {
          if (inWk) { subSets[sId] += 1; subDirect[sId] += 1; grpSets[SUB_META[sId].group] += 1; }
          if ((lg.ts || 0) > subLast[sId]) subLast[sId] = lg.ts || 0;
        }
      });
      (ex.s || []).forEach((sId) => {
        if (sId in subSets) {
          if (inWk) { subSets[sId] += 0.5; grpSets[SUB_META[sId].group] += 0.5; }
          if ((lg.ts || 0) > subLast[sId]) subLast[sId] = lg.ts || 0;
        }
      });
    });
    const todaySets = (fit.logs || []).filter((l) => l.date === todayIso() && l.tag !== 'W').length;
    const totalWkSets = Object.values(subDirect).reduce((a, b) => a + b, 0);
    const totalVolKg = (fit.logs || []).reduce((s, l) => s + (l.tag === 'W' ? 0 : (Number(l.w) || 0) * (Number(l.reps) || 0)), 0);

    // Compute streak (consecutive days with >= 1 working set OR protected Rest/Sick/Travel day!)
    let streak = 0;
    const daySet = new Set((fit.logs || []).filter((l) => l.tag !== 'W').map((l) => l.date));
    const statusMap = fit.dayStatus || {};
    const cur = new Date(); cur.setHours(12, 0, 0, 0);
    for (let i = 0; i < 365; i++) {
      const iso = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}-${String(cur.getDate()).padStart(2, '0')}`;
      const st = statusMap[iso];
      if (daySet.has(iso) || st === 'rest' || st === 'sick' || st === 'travel') streak++;
      else if (i > 0) break;
      cur.setDate(cur.getDate() - 1);
    }

    // Weakest major muscle group (ratio of weekly sets / target)
    let weakId = 'quads', weakRatio = 999;
    Object.entries(GROUPS).forEach(([gId, g]) => {
      const r = (grpSets[gId] || 0) / Math.max(1, g.target);
      if (r < weakRatio) { weakRatio = r; weakId = gId; }
    });
    return { subSets, subDirect, subLast, grpSets, todaySets, totalWkSets, totalVolKg, streak, weakId };
  }

  function recInfo(lastTs, recH) {
    if (!lastTs) return { label: 'Fresh', cls: 'fit-rec-fresh' };
    const hrs = (Date.now() - lastTs) / 3600000;
    if (hrs < recH * 0.35) return { label: 'Fatigued', cls: 'fit-rec-cooked' };
    if (hrs < recH * 0.75) return { label: 'Recovering', cls: 'fit-rec-sore' };
    if (hrs < recH * 1.1) return { label: 'Primed', cls: 'fit-rec-primed' };
    return { label: 'Fresh', cls: 'fit-rec-fresh' };
  }

  let timerId = 0, timerLeft = 0;
  function startRest(sec) {
    clearInterval(timerId);
    timerLeft = sec || fit.restSec || 90;
    let pill = document.getElementById('fit-timer-pill');
    if (!pill) { pill = document.createElement('div'); pill.id = 'fit-timer-pill'; pill.className = 'fit-timer-pill'; document.body.appendChild(pill); }
    const draw = () => {
      pill.hidden = false;
      pill.innerHTML = `<span>Rest ${Math.floor(timerLeft/60)}:${String(timerLeft%60).padStart(2,'0')}</span><button type="button" class="fit-hdr-pill" style="padding:.16rem .5rem;font-size:.74rem;" id="ft-add">+30s</button><button type="button" class="fit-hdr-pill" style="padding:.16rem .5rem;font-size:.74rem;" id="ft-skip">Skip</button>`;
      pill.querySelector('#ft-add').onclick = () => { timerLeft += 30; draw(); };
      pill.querySelector('#ft-skip').onclick = () => { clearInterval(timerId); pill.hidden = true; };
    };
    draw();
    timerId = setInterval(() => {
      if (--timerLeft <= 0) { clearInterval(timerId); pill.hidden = true; try { navigator.vibrate?.([40,40,40]); } catch {} window.My27Sound?.play('timer'); toast('Rest done — next set!'); }
      else draw();
    }, 1000);
  }

  function calcPlates(targetKg, barKg, unit) {
    const isLb = unit === 'lb';
    const target = isLb ? Math.round(targetKg * 2.20462) : Math.round(targetKg * 2) / 2;
    const bar = isLb ? (barKg <= 15 ? 35 : 45) : barKg;
    let rem = Math.max(0, (target - bar) / 2);
    const out = [];
    for (const pl of (isLb ? PLATES_LB : PLATES_KG)) {
      while (rem + 1e-4 >= pl.w) { out.push(pl); rem -= pl.w; }
    }
    return { target, bar, unit: isLb ? 'lb' : 'kg', plates: out, rem: Math.round(rem * 100) / 100 };
  }

  let fitActive = false;
  let rightTab = 'workout';
  let activeGroup = null;
  let activeSub = null;
  let openWeightId = null;
  let prevSun = null;
  let savedWhenHtml = '';
  let savedSayText = '';
  let lastBowlStage = 0;
  let coolMode = true;
  let scrubDayIdx = -1;   // -1 = live today; 0..6 = Mon..Sun scrubber preview
  let scrubTimer = 0;

  function calcFitnessScore(stats) {
    const iso = todayIso();
    const nut = (fit.nutrition && fit.nutrition[iso]) || { protein: 0 };
    const rough = document.body.dataset.rough === '1';
    const pGoal = Math.max(20, Math.round(getProteinGoal() * (rough ? 0.5 : 1)));
    const splitEx = allEx().filter((e) => (e.split || []).includes(fit.split));
    const baseSets = Math.max(6, Math.min(18, splitEx.reduce((s, e) => s + getCfg(e).sets, 0)));
    const goalSets = rough ? Math.max(2, Math.round(baseSets * 0.5)) : baseSets;
    const setPts = Math.min(1, stats.todaySets / goalSets) * 80;
    const proPts = Math.min(1, (nut.protein || 0) / pGoal) * 20;
    return Math.min(100, Math.round(setPts + proPts));
  }

  function exportFlexCard(stats, score) {
    const cv = document.createElement('canvas');
    cv.width = 1080; cv.height = 1920;
    const ctx = cv.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, 0, 1920);
    if (score >= 85) { bg.addColorStop(0, '#101b38'); bg.addColorStop(0.5, '#3b3c58'); bg.addColorStop(1, '#c9884a'); }
    else { bg.addColorStop(0, '#070b1a'); bg.addColorStop(0.55, '#122244'); bg.addColorStop(1, '#091126'); }
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 1080, 1920);

    // Subtle ambient glow
    const rad = ctx.createRadialGradient(540, 880, 80, 540, 880, 620);
    rad.addColorStop(0, 'rgba(255,106,0,0.28)'); rad.addColorStop(1, 'rgba(255,106,0,0)');
    ctx.fillStyle = rad; ctx.fillRect(0, 0, 1080, 1920);

    const drawRest = (img) => {
      // Frosted header brand
      ctx.fillStyle = 'rgba(255,255,255,0.72)'; ctx.font = '700 34px system-ui, -apple-system, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('MY 2027 · FITNESS STUDIO', 540, 118);
      ctx.fillStyle = '#ffffff'; ctx.font = '800 58px system-ui, -apple-system, sans-serif';
      ctx.fillText(new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }), 540, 192);

      if (img) {
        const sc = Math.min(920 / img.width, 940 / img.height);
        const dw = img.width * sc, dh = img.height * sc;
        ctx.drawImage(img, 540 - dw / 2, 260 + (940 - dh) / 2, dw, dh);
      }

      // Frosted glass bottom stats card
      ctx.fillStyle = 'rgba(12,19,44,0.62)';
      ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(78, 1270, 924, 430, 54); ctx.fill(); ctx.stroke();

      // Score Ring
      ctx.beginPath(); ctx.arc(270, 1485, 118, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 22; ctx.stroke();
      ctx.beginPath(); ctx.arc(270, 1485, 118, -Math.PI / 2, -Math.PI / 2 + (score / 100) * Math.PI * 2);
      ctx.strokeStyle = '#ff8c2a'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = '800 84px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(String(score), 270, 1514);

      const iso = todayIso(), prot = (fit.nutrition[iso] && fit.nutrition[iso].protein) || 0;
      ctx.textAlign = 'left';
      const rows = [[`${stats.streak} days`, 'Current streak'], [`${stats.totalWkSets} sets`, 'This week'], [`${prot} g`, 'Protein today']];
      rows.forEach(([v, l], i) => {
        ctx.fillStyle = '#ffffff'; ctx.font = '800 54px system-ui, sans-serif'; ctx.fillText(v, 460, 1405 + i * 105);
        ctx.fillStyle = 'rgba(255,255,255,0.68)'; ctx.font = '600 28px system-ui, sans-serif'; ctx.fillText(l, 460, 1442 + i * 105);
      });
      ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,0.58)'; ctx.font = '600 28px system-ui, sans-serif';
      ctx.fillText('Built locally · Zero subscriptions', 540, 1815);

      cv.toBlob(async (blob) => {
        if (!blob) return;
        const file = new File([blob], `my-2027-flex-${todayIso()}.png`, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try { await navigator.share({ files: [file], title: 'My 2027 Progress' }); toast('Flex Card shared!'); return; } catch {}
        }
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        toast('Flex Card PNG saved (1080×1920)!');
      }, 'image/png');
    };

    const snap = window.Fitness3D && window.Fitness3D.captureSnapshot ? window.Fitness3D.captureSnapshot() : null;
    if (snap) { const im = new Image(); im.onload = () => drawRest(im); im.onerror = () => drawRest(null); im.src = snap; }
    else drawRest(null);
  }

  function updateHeaderText(stats) {
    if (!fitActive) return;
    const whenEl = document.getElementById('when');
    const sayEl = document.getElementById('say');
    const dStr = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    if (whenEl) whenEl.innerHTML = `${esc(dStr)} <b>Week ${getIsoWeekNum()}</b>`;
    if (sayEl) {
      if (rightTab === 'muscles' || rightTab === 'detail') {
        const wName = (GROUPS[stats.weakId] && GROUPS[stats.weakId].name) || 'Quads';
        sayEl.textContent = `${stats.totalWkSets} sets. ${wName} next.`;
      } else {
      // Also keep Rough Day rescue halving consistent when switching unit or presets
    const splitEx = allEx().filter((e) => (e.split || []).includes(fit.split));
        const total = splitEx.reduce((s, e) => s + getCfg(e).sets, 0);
        const left = Math.max(0, total - stats.todaySets);
        sayEl.textContent = left ? `${fit.split}. ${left} sets left.` : 'Everything done.';
      }
    }
  }

  function computeStatsForDay(dayIdx) {
    const wkStart = new Date(getWeekStartIso() + 'T12:00:00');
    wkStart.setDate(wkStart.getDate() + dayIdx);
    const cutoff = `${wkStart.getFullYear()}-${String(wkStart.getMonth() + 1).padStart(2, '0')}-${String(wkStart.getDate()).padStart(2, '0')}`;
    const subSets = {}, subLast = {};
    Object.keys(SUB_META).forEach((s) => { subSets[s] = 0; subLast[s] = 0; });
    const wk = getWeekStartIso();
    (fit.logs || []).forEach((lg) => {
      if (lg.tag === 'W' || lg.date < wk || lg.date > cutoff) return;
      const ex = getEx(lg.exId); if (!ex) return;
      (ex.p || []).forEach((sId) => { if (sId in subSets) { subSets[sId] += 1; if (lg.date === cutoff) subLast[sId] = Date.now(); else subLast[sId] = Date.now() - 36 * 3600000; } });
      (ex.s || []).forEach((sId) => { if (sId in subSets) { subSets[sId] += 0.5; if (lg.date === cutoff) subLast[sId] = Date.now(); } });
    });
    return { subSets, subLast };
  }

  function sync3D(stats) {
    const isOG2D = fit.metal === 'clean';
    const canvasWrap = document.getElementById('fit-3d-canvas-wrap');
    const ogWrap = document.getElementById('fit-og2d-wrap');
    const loader = document.getElementById('fit-3d-loader');
    const backBtn = document.getElementById('fit-back-dual');

    if (canvasWrap) canvasWrap.hidden = isOG2D;
    if (ogWrap) ogWrap.hidden = !isOG2D;

    if (isOG2D) {
      if (loader) loader.hidden = true;
      if (backBtn) backBtn.hidden = !(rightTab === 'detail');
      renderOpenGym2D(stats);
      positionWeakCallout(stats);
      return;
    }

    if (!window.Fitness3D) return;
    if (loader && !window.Fitness3D.loaded) loader.hidden = false;
    else if (loader) loader.hidden = true;
    const b = burnObj();
    const effMode = 'orbit';
    const scrub = scrubDayIdx >= 0 ? computeStatsForDay(scrubDayIdx) : null;
    window.Fitness3D.update({
      mode: effMode,
      coolMode,
      metal: fit.metal, burnHex: b.hex, burnHiHex: b.hi,
      subSets: scrub ? scrub.subSets : stats.subSets,
      subLastTs: scrub ? scrub.subLast : stats.subLast,
      subTargets: SUB_TARGETS, gender: fit.gender, spin: fit.spin,
      focusGroup: rightTab === 'detail' ? activeGroup : null,
      highlightSub: rightTab === 'detail' ? activeSub : null,
    });
    window.Fitness3D.resize();
    if (backBtn) backBtn.hidden = !(rightTab === 'detail');
    positionWeakCallout(stats);
  }

  // Exact openGym 2D SVG Body Map (front + back side-by-side, crisp vector, zero lag!)
  let ogPathsCache = null, ogPathsLoading = false;
  const OG_SPLIT_2D = {
    male: {
      front: { deltoids: { 'front-delts': [0, 1] }, obliques: { obliques: [6, 7, 14, 15], serratus: [0, 1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 13] } },
      back: { deltoids: { 'rear-delts': [0, 1] }, 'upper-back': { lats: [1, 5], 'upper-back': [0, 2, 3, 4] } },
    },
    female: {
      front: { deltoids: { 'side-delts': [0, 2], 'front-delts': [1, 3] }, obliques: { obliques: [4, 8], serratus: [0, 1, 2, 3, 5, 6, 7, 9, 10, 11] } },
      back: { deltoids: { 'rear-delts': [0, 1] }, 'upper-back': { lats: [1, 3], 'upper-back': [0, 2] } },
    },
  };
  const OG_INERT_2D = new Set(['head', 'hair', 'neck', 'hands', 'feet', 'knees', 'ankles']);
  const OG_MAP_2D = {
    chest:          { g: 'chest',      n: 'Chest',      s: ['chest_upper', 'chest_mid', 'chest_lower'] },
    'front-delts':  { g: 'shoulders',  n: 'Front delts', s: ['delt_front', 'delt_side'] },
    'side-delts':   { g: 'shoulders',  n: 'Side delts',  s: ['delt_side'] },
    'rear-delts':   { g: 'shoulders',  n: 'Rear delts',  s: ['delt_rear', 'delt_side'] },
    trapezius:      { g: 'back',       n: 'Traps',      s: ['traps_upper', 'traps_mid', 'traps_lower'] },
    lats:           { g: 'back',       n: 'Lats',       s: ['lats', 'teres'] },
    'upper-back':   { g: 'back',       n: 'Upper back', s: ['traps_mid', 'traps_lower', 'teres'] },
    'lower-back':   { g: 'back',       n: 'Lower back', s: ['erectors'] },
    biceps:         { g: 'biceps',     n: 'Biceps',     s: ['bicep_long', 'bicep_short', 'brachialis'] },
    triceps:        { g: 'triceps',    n: 'Triceps',    s: ['tricep_long', 'tricep_lat', 'tricep_med'] },
    forearm:        { g: 'forearms',   n: 'Forearms',   s: ['forearm_flex', 'forearm_ext'] },
    abs:            { g: 'core',       n: 'Abs',        s: ['abs_upper', 'abs_lower'] },
    obliques:       { g: 'core',       n: 'Obliques',   s: ['obliques'] },
    serratus:       { g: 'core',       n: 'Serratus',   s: ['serratus'] },
    gluteal:        { g: 'glutes',     n: 'Glutes',     s: ['glute_max', 'glute_med'] },
    quadriceps:     { g: 'quads',      n: 'Quads',      s: ['quad_rectus', 'quad_lat', 'quad_vmo'] },
    adductors:      { g: 'quads',      n: 'Adductors',  s: ['adductors'] },
    'hip-flexors':  { g: 'quads',      n: 'Hip flexors', s: ['quad_rectus'] },
    hamstring:      { g: 'hamstrings', n: 'Hamstrings', s: ['ham_outer', 'ham_inner'] },
    calves:         { g: 'calves',     n: 'Calves',     s: ['calf_gastro_out', 'calf_gastro_in', 'soleus'] },
    tibialis:       { g: 'calves',     n: 'Shins',      s: ['calf_front'] },
  };
  function ogSplitPaths2D(view, rules) {
    const out = {};
    for (const [k, list] of Object.entries(view.p)) out[k] = list.slice();
    for (const [from, to] of Object.entries(rules || {})) {
      const src = view.p[from] || [];
      delete out[from];
      for (const [slug, idxs] of Object.entries(to)) out[slug] = (out[slug] || []).concat(idxs.map((i) => src[i]).filter(Boolean));
    }
    return out;
  }
  function ogLevelForSlug(slug, subSets, subLast, now) {
    const m = OG_MAP_2D[slug];
    if (!m) return 0;
    let maxH = 0;
    for (const sid of m.s) {
      if (rightTab === 'detail' && activeSub && sid === activeSub) return 4;
      if (coolMode && rightTab !== 'detail' && subLast && subLast[sid] > 0) {
        const hrs = Math.max(0, (now - subLast[sid]) / 3600000);
        const h = hrs < 24 ? 1.0 : hrs < 48 ? (0.72 - ((hrs - 24) / 24) * 0.34) : hrs < 72 ? (0.34 - ((hrs - 48) / 24) * 0.24) : 0;
        if (h > maxH) maxH = h;
      } else {
        const sets = Number((subSets && subSets[sid]) || 0);
        if (sets > 0) {
          const tgt = Math.max(1, Number(SUB_TARGETS[sid] || 3));
          const h = Math.min(1, 0.22 + (sets / tgt) * 0.78);
          if (h > maxH) maxH = h;
        }
      }
    }
    if (maxH >= 0.80) return 4;
    if (maxH >= 0.55) return 3;
    if (maxH >= 0.28) return 2;
    if (maxH >= 0.06) return 1;
    return 0;
  }
  function renderOpenGym2D(stats) {
    const wrap = document.getElementById('fit-og2d-wrap');
    if (!wrap) return;
    if (!ogPathsCache) {
      if (!ogPathsLoading) {
        ogPathsLoading = true;
        fetch('./p27/fit/opengym-paths.json').then((r) => r.json()).then((d) => {
          ogPathsCache = d;
          ogPathsLoading = false;
          renderOpenGym2D(computeStats());
        }).catch(() => { ogPathsLoading = false; });
      }
      return;
    }
    const sex = fit.gender === 'woman' ? 'female' : 'male';
    const scrub = scrubDayIdx >= 0 ? computeStatsForDay(scrubDayIdx) : null;
    const subSets = scrub ? scrub.subSets : (stats ? stats.subSets : {});
    const subLast = scrub ? scrub.subLast : (stats ? stats.subLast : {});
    const now = Date.now();
    const focusGrp = rightTab === 'detail' ? activeGroup : null;

    const buildSvg = (side, label) => {
      const view = ogPathsCache[sex][side];
      const map = ogSplitPaths2D(view, OG_SPLIT_2D[sex][side]);
      let paths = '';
      for (const [slug, arr] of Object.entries(map)) {
        if (!OG_INERT_2D.has(slug)) continue;
        const cls = slug === 'hair' ? 'og-hair' : 'og-sil';
        for (const d of arr) paths += `<path class="${cls}" d="${d}"/>`;
      }
      for (const [slug, arr] of Object.entries(map)) {
        if (OG_INERT_2D.has(slug)) continue;
        const info = OG_MAP_2D[slug];
        const lv = ogLevelForSlug(slug, subSets, subLast, now);
        const dim = focusGrp && info && info.g !== focusGrp ? ' is-dim' : '';
        const sel = rightTab === 'detail' && info && activeSub && info.s.includes(activeSub) ? ' is-sel' : '';
        for (const d of arr) {
          paths += `<path class="og-m l${lv}${dim}${sel}" data-og="${slug}" d="${d}"/>`;
        }
      }
      return `<div class="og2d-fig"><svg viewBox="${view.vb}" role="img" aria-label="${label}">${paths}</svg><span>${label}</span></div>`;
    };

    wrap.innerHTML = `<div class="og2d-pair">${buildSvg('front', 'FRONT')}${buildSvg('back', 'BACK')}</div>
      <div class="og2d-legend"><span>Rested</span><i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><span>Trained</span></div>`;

    wrap.querySelectorAll('.og-m').forEach((el) => {
      const slug = el.dataset.og;
      const info = OG_MAP_2D[slug];
      if (!info) return;
      el.addEventListener('click', () => openMuscleDetail(info.g, info.s[0]));
      el.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const tip = document.getElementById('fit-hover-tip'); if (!tip) return;
        const total = info.s.reduce((a, sid) => a + Number(subSets[sid] || 0), 0);
        tip.hidden = false;
        tip.style.left = e.clientX + 'px';
        tip.style.top = e.clientY + 'px';
        tip.textContent = `${info.n} · ${total.toFixed(1).replace(/\.0$/, '')} sets`;
      });
      el.addEventListener('pointerleave', () => {
        const tip = document.getElementById('fit-hover-tip'); if (tip) tip.hidden = true;
      });
    });
  }

  function getRingName() {
    try {
      const prof = JSON.parse(localStorage.getItem('my_2027_profile_v1') || '{}');
      const plus = JSON.parse(localStorage.getItem('my_2027_plus_v2') || '{}');
      const raw = String(prof.name || plus.userName || '').trim();
      return raw ? raw.split(/\s+/)[0].slice(0, 10).toUpperCase() : 'YOU';
    } catch { return 'YOU'; }
  }

  function splitForGroup(gId) {
    if (['quads', 'hamstrings', 'glutes', 'calves', 'abs'].includes(gId)) return 'Legs & Core';
    if (['chest', 'shoulders', 'triceps'].includes(gId)) return 'Push';
    if (['back', 'biceps', 'forearms'].includes(gId)) return 'Pull';
    return 'Full Body';
  }

  function positionWeakCallout(stats) {
    const pill = document.getElementById('fit-weak-callout');
    const line = document.getElementById('fit-weak-leader');
    if (!pill || !line) return;
    const show = fitActive && rightTab === 'muscles' && window.innerWidth >= 1024 && window.Fitness3D && window.Fitness3D.loaded;
    if (!show) { pill.hidden = true; line.hidden = true; return; }
    const gId = stats.weakId;
    const g = GROUPS[gId];
    const pt = window.Fitness3D.getGroupScreenPos(gId);
    if (!pt || !g) { pill.hidden = true; line.hidden = true; return; }
    const v = Math.round((stats.grpSets[gId] || 0) * 10) / 10;
    pill.innerHTML = `<i class="dot"></i><span>${esc(g.name)} · ${v}/${g.target}</span><strong class="fit-do-it">Do it →</strong>`;
    const stage = document.querySelector('.fit-col-stage');
    const sr = stage ? stage.getBoundingClientRect() : { left: 260, right: window.innerWidth - 360, top: 80, bottom: window.innerHeight - 100 };
    const midX = (sr.left + sr.right) * 0.5;
    const pillW = 212;
    const px = midX - pillW * 0.5;
    const py = sr.top + 8;
    pill.style.left = Math.max(sr.left + 8, Math.min(sr.right - pillW - 8, px)) + 'px';
    pill.style.top = py + 'px';
    pill.hidden = false;
    pill.onclick = (e) => {
      if (e.target && e.target.closest('.fit-do-it')) {
        fit.split = splitForGroup(gId);
        rightTab = 'workout';
        activeGroup = null; activeSub = null;
        if (window.Fitness3D) window.Fitness3D.focusGroup(null);
        saveFit(); renderAllUI();
        toast(`Loaded ${fit.split} for ${g.name}`);
        return;
      }
      openMuscleDetail(gId);
    };

    const lx1 = parseFloat(pill.style.left) + pillW * 0.5;
    const ly1 = py + 32;
    const lx2 = pt.x;
    const ly2 = pt.y;
    const len = Math.hypot(lx2 - lx1, ly2 - ly1);
    const ang = Math.atan2(ly2 - ly1, lx2 - lx1) * 180 / Math.PI;
    line.style.left = lx1 + 'px';
    line.style.top = ly1 + 'px';
    line.style.width = len + 'px';
    line.style.transform = `rotate(${ang}deg)`;
    line.hidden = false;
  }

  function ensureDom() {
    const app = document.getElementById('app');
    if (!app) return null;
    let vf = document.getElementById('vFitness');
    if (!vf) {
      vf = document.createElement('div');
      vf.id = 'vFitness';
      vf.hidden = true;
      const vLife = document.getElementById('vLife');
      if (vLife && vLife.nextSibling) app.insertBefore(vf, vLife.nextSibling);
      else app.appendChild(vf);
    }
    if (!document.getElementById('fit-hover-tip')) {
      const tip = document.createElement('div'); tip.id = 'fit-hover-tip'; tip.hidden = true; document.body.appendChild(tip);
    }
    if (!document.getElementById('fit-weak-leader')) {
      const ln = document.createElement('div'); ln.id = 'fit-weak-leader'; ln.hidden = true; document.body.appendChild(ln);
    }
    if (!document.getElementById('fit-weak-callout')) {
      const wc = document.createElement('button'); wc.id = 'fit-weak-callout'; wc.type = 'button'; wc.className = 'g'; wc.hidden = true; document.body.appendChild(wc);
    }
    return vf;
  }

  function injectModePill() {
    const header = document.querySelector('header');
    if (!header || header.querySelector('#fit-mode-pill')) return;
    const pill = document.createElement('div');
    pill.id = 'fit-mode-pill';
    pill.className = 'g pill';
    pill.innerHTML = `<button type="button" data-fmode="planner" aria-pressed="true">Planner</button><button type="button" data-fmode="fitness" aria-pressed="false">Fitness</button>`;
    const pls = header.querySelector('#pls');
    if (pls) header.insertBefore(pill, pls); else header.appendChild(pill);
    pill.querySelectorAll('button').forEach((b) => { b.onclick = () => setFitnessMode(b.dataset.fmode === 'fitness'); });
  }

  function setFitnessMode(on) {
    fitActive = Boolean(on);
    const app = document.getElementById('app');
    const vf = ensureDom();
    if (!app || !vf) return;
    document.body.classList.toggle('fit-toast-top', fitActive);
    document.querySelectorAll('#fit-mode-pill button').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.fmode === 'fitness') === fitActive)));
    if (fitActive) {
      prevSun = typeof window.SUN === 'number' ? window.SUN : 0;
      const wEl = document.getElementById('when'), sEl = document.getElementById('say');
      if (wEl) savedWhenHtml = wEl.innerHTML;
      if (sEl) savedSayText = sEl.textContent;
      const curPg = app.dataset.pg || 'day';
      if (['day', 'routine', 'life', 'year'].includes(curPg)) app.dataset.prevPg = curPg;
      app.dataset.pg = 'fitness';
      vf.hidden = false;
      buildStageOnce(vf);
      renderAllUI();
      window.scrollTo(0, 0);
    } else {
      if (!vf.hidden || app.dataset.pg === 'fitness') {
        vf.hidden = true;
        const tip = document.getElementById('fit-hover-tip'); if (tip) tip.hidden = true;
        const wc = document.getElementById('fit-weak-callout'); if (wc) wc.hidden = true;
        const wl = document.getElementById('fit-weak-leader'); if (wl) wl.hidden = true;
        if (prevSun != null) { window.SUN = prevSun; prevSun = null; }
        window.Barbell3D?.dispose?.();
        const wEl = document.getElementById('when'), sEl = document.getElementById('say');
        if (wEl && savedWhenHtml) wEl.innerHTML = savedWhenHtml;
        if (sEl && savedSayText) sEl.textContent = savedSayText;
        const restore = ['day', 'routine', 'life', 'year'].includes(app.dataset.prevPg) ? app.dataset.prevPg : 'day';
        app.dataset.pg = restore;
      }
    }
  }

  function openMuscleDetail(gId, subId) {
    if (!GROUPS[gId]) return;
    activeGroup = gId;
    activeSub = subId || Object.keys(GROUPS[gId].subs)[0];
    rightTab = 'detail';
    if (window.Fitness3D) window.Fitness3D.focusGroup(gId, activeSub);
    renderAllUI();
  }

  function buildStageOnce(vf) {
    if (vf.dataset.mounted === '1') {
      if (window.Fitness3D) window.Fitness3D.resize();
      return;
    }
    vf.dataset.mounted = '1';
    vf.innerHTML = `
      <aside class="fit-col-score" id="fit-score"></aside>
      <section class="fit-col-stage">
        <button type="button" id="fit-back-dual" hidden>← Full body</button>
        <div id="fit-og2d-wrap" hidden></div>
        <div id="fit-3d-canvas-wrap"></div>
        <div class="fit-3d-loader" id="fit-3d-loader">Loading 3D anatomy…</div>
        <section class="g" id="fit-dock-bar"></section>
      </section>
      <section class="g fit-right-card">
        <nav class="fit-subnav" id="fit-subnav"></nav>
        <div class="fit-panel" id="fit-panel"></div>
      </section>`;

    vf.querySelector('#fit-back-dual').onclick = () => {
      activeGroup = null; activeSub = null; rightTab = 'workout'; fit.viewMode = 'orbit'; saveFit();
      if (window.Fitness3D) window.Fitness3D.focusGroup(null);
      renderAllUI();
    };

    const mountWhenReady = () => {
      if (!window.Fitness3D) { setTimeout(mountWhenReady, 60); return; }
      const stats = computeStats();
      const b = burnObj();
      window.Fitness3D.mount(vf.querySelector('#fit-3d-canvas-wrap'), {
        onReady: () => {
          const ld = vf.querySelector('#fit-3d-loader'); if (ld) ld.hidden = true;
          sync3D(computeStats());
          setTimeout(() => positionWeakCallout(computeStats()), 240);
        },
        onHover: (subId, gId, x, y) => {
          const tip = document.getElementById('fit-hover-tip'); if (!tip) return;
          if (!subId || !SUB_META[subId]) { tip.hidden = true; return; }
          const st = computeStats();
          tip.hidden = false;
          tip.style.left = x + 'px';
          tip.style.top = y + 'px';
          tip.textContent = `${SUB_META[subId].name} · ${(st.subSets[subId] || 0).toFixed(1).replace(/\.0$/, '')} sets`;
        },
        onPick: (gId, subId) => openMuscleDetail(gId, subId),
      });
      window.Fitness3D.update({
        mode: 'orbit',
        metal: fit.metal, burnHex: b.hex, burnHiHex: b.hi,
        subSets: stats.subSets, subTargets: SUB_TARGETS, gender: fit.gender,
      });
    };
    mountWhenReady();
  }

  function renderAllUI() {
    const vf = document.getElementById('vFitness');
    if (!vf || !fitActive) return;
    vf.setAttribute('data-fit-burn', fit.burn);
    const wc = document.getElementById('fit-weak-callout'); if (wc) wc.setAttribute('data-fit-burn', fit.burn);
    const stats = computeStats();
    const core = getCore();
    const score = calcFitnessScore(stats);
    window.SUN = score / 100;
    if (score >= 100) window.My27Sound?.triggerSunriseSwell?.();
    else window.My27Sound?.resetSunriseSwell?.();

    updateHeaderText(stats);
    renderScoreAndProtein(stats, score);
    renderDockBar();
    renderScrubberBar();
    renderRightCard(stats, core);
    sync3D(stats);
  }

  function renderScrubberBar() {
    const el = document.getElementById('fit-scrub-bar');
    if (!el) return;
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const wkStart = new Date(getWeekStartIso() + 'T12:00:00');
    const logDates = new Set((fit.logs || []).filter((l) => l.tag !== 'W').map((l) => l.date));
    el.innerHTML = `<button type="button" class="fit-scrub-play" id="fs-play" title="Play Mon→Sun week">${scrubTimer ? '❚❚' : '▶'}</button>` +
      days.map((d, i) => {
        const dt = new Date(wkStart); dt.setDate(wkStart.getDate() + i);
        const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
        return `<button type="button" class="fit-scrub-day ${logDates.has(iso) ? 'has' : ''} ${scrubDayIdx === i ? 'active' : ''}" data-sdi="${i}">${d}</button>`;
      }).join('');
    el.querySelector('#fs-play').onclick = () => {
      if (scrubTimer) { clearInterval(scrubTimer); scrubTimer = 0; scrubDayIdx = -1; renderScrubberBar(); sync3D(computeStats()); return; }
      scrubDayIdx = 0; renderScrubberBar(); sync3D(computeStats());
      scrubTimer = setInterval(() => {
        scrubDayIdx++;
        if (scrubDayIdx > 6) { clearInterval(scrubTimer); scrubTimer = 0; scrubDayIdx = -1; }
        renderScrubberBar(); sync3D(computeStats());
      }, 570); // ~4.0 seconds Mon→Sun!
    };
    el.querySelectorAll('[data-sdi]').forEach((b) => {
      b.onclick = () => {
        clearInterval(scrubTimer); scrubTimer = 0;
        const i = Number(b.dataset.sdi);
        scrubDayIdx = scrubDayIdx === i ? -1 : i;
        window.My27Sound?.play('tick');
        renderScrubberBar(); sync3D(computeStats());
      };
    });
  }

  const epley1RM = (w, reps) => Math.round((Number(w) || 0) * (1 + (Number(reps) || 0) / 30) * 10) / 10;
  function getPrevAndBest(exId) {
    const iso = todayIso();
    const prior = (fit.logs || []).filter((l) => l.exId === exId && l.tag !== 'W' && l.date < iso);
    const allWorking = (fit.logs || []).filter((l) => l.exId === exId && l.tag !== 'W');
    const last = prior.sort((a, b) => (b.ts || 0) - (a.ts || 0))[0] || null;
    const bestPrior = prior.reduce((m, l) => Math.max(m, epley1RM(l.w, l.reps)), 0);
    const bestToday = allWorking.filter((l) => l.date === iso).reduce((m, l) => Math.max(m, epley1RM(l.w, l.reps)), 0);
    return { last, bestPrior, bestToday, isNewPr: bestPrior > 0 && bestToday > bestPrior };
  }

  function renderScoreAndProtein(stats, score) {
    const sc = document.getElementById('fit-score');
    if (!sc) return;
    const iso = todayIso();
    const daySt = (fit.dayStatus && fit.dayStatus[iso]) || 'active';
    const rough = document.body.dataset.rough === '1';
    fit.nutrition[iso] = fit.nutrition[iso] || { protein: 0 };
    const prot = Number(fit.nutrition[iso].protein || 0);
    const rawGoal = getProteinGoal();
    const effGoal = rough ? Math.max(20, Math.round(rawGoal * 0.5)) : rawGoal;
    const stg = proteinStage(prot, effGoal);
    const popped = stg > lastBowlStage;
    lastBowlStage = stg;

    // Mount Protein Bowl shell & 4 WebP <img> once so stage swaps crossfade seamlessly with ZERO flicker!
    if (sc.dataset.mounted !== '1') {
      sc.dataset.mounted = '1';
      sc.innerHTML = `
        <div class="fit-score-top-mob">
          <div class="fit-hero-dial" id="fit-hero-dial">
            <i class="g disc"></i>
            <i class="fr0"></i>
            <span class="fr2"><i class="fr1"></i></span>
            <b id="fit-score-num">0</b>
            <em class="fit-ring-name" id="fit-ring-name">YOU</em>
          </div>
          <div class="fit-score-streak">
            <div class="fit-score-foot">
              <div class="fit-score-stat"><b id="fit-streak-num">0</b><span>days in a row</span></div>
              <div class="fit-score-stat"><b id="fit-wksets-num">0</b><span>wk sets</span></div>
            </div>
            <button type="button" class="fit-rough-btn" id="fit-rough-btn">Rough day?</button>
            <div class="fit-status-strip" aria-label="Streak protection status">
              ${[['rest','Rest'],['sick','Sick'],['travel','Travel']].map(([k,l]) => `<button type="button" class="fit-st-btn" data-dst="${k}" title="Protect streak as ${l}">${l}</button>`).join('')}
            </div>
          </div>
        </div>
        <div class="fit-col-protein">
          <section class="g fit-fuel-card" id="fit-card-protein">
            <h2>Protein<span id="fit-prot-lbl">0 of 160 g</span></h2>
            <div class="fit-fuel-art">
              <div class="fit-bowl-stack" id="fit-bowl-stack">
                ${[0,1,2,3].map((i) => `<img src="${PIX}fit/protein-bowl-${i}.webp" data-bimg="${i}" alt="Protein bowl stage ${i}">`).join('')}
              </div>
            </div>
            <div class="fit-fuel-ctl">
              <button type="button" class="less" id="fp-dec" aria-label="Remove protein">−</button>
              <button type="button" id="fp-inc">+ 30 g</button>
            </div>
          </section>
        </div>`;

      sc.querySelector('#fit-rough-btn').onclick = () => {
        const next = document.body.dataset.rough !== '1';
        window.My27Commercial?.setRoughDay?.(next);
        toast(next ? 'Rough day rescue ON: targets halved & twilight calm engaged.' : 'Back to full daily targets!');
        window.My27Sound?.play('bead');
        renderAllUI();
      };
      sc.querySelectorAll('[data-dst]').forEach((b) => {
        b.onclick = () => {
          fit.dayStatus = fit.dayStatus || {};
          const k = b.dataset.dst;
          const curIso = todayIso();
          fit.dayStatus[curIso] = fit.dayStatus[curIso] === k ? 'active' : k;
          saveFit();
          window.My27Sound?.play('bead');
          toast(fit.dayStatus[curIso] === 'active' ? 'Day set to active training' : `Streak protected (${k})`);
          renderAllUI();
        };
      });
      sc.querySelector('#fp-inc').onclick = () => {
        const curIso = todayIso();
        fit.nutrition[curIso] = fit.nutrition[curIso] || { protein: 0 };
        const curProt = Number(fit.nutrition[curIso].protein || 0);
        const curGoal = document.body.dataset.rough === '1' ? Math.max(20, Math.round(getProteinGoal() * 0.5)) : getProteinGoal();
        const prevStg = proteinStage(curProt, curGoal);
        fit.nutrition[curIso].protein = curProt + 30;
        const nextStg = proteinStage(fit.nutrition[curIso].protein, curGoal);
        window.My27Sound?.play(nextStg > prevStg ? 'proteinStage' : 'protein');
        saveFit(); renderAllUI();
      };
      sc.querySelector('#fp-dec').onclick = () => {
        const curIso = todayIso();
        fit.nutrition[curIso] = fit.nutrition[curIso] || { protein: 0 };
        const curProt = Number(fit.nutrition[curIso].protein || 0);
        fit.nutrition[curIso].protein = Math.max(0, curProt - 10);
        window.My27Sound?.play('uncheck');
        saveFit(); renderAllUI();
      };
    }

    const dial = sc.querySelector('#fit-hero-dial');
    if (dial) dial.style.setProperty('--fv', String(score));
    const sNum = sc.querySelector('#fit-score-num');
    if (sNum) {
      const from = Number(sNum.dataset.cur || 0);
      sNum.dataset.cur = String(score);
      if (from === score || matchMedia('(prefers-reduced-motion:reduce)').matches) {
        sNum.textContent = String(score);
      } else {
        const t0 = performance.now();
        const step = (now) => {
          const u = Math.min(1, (now - t0) / 520);
          sNum.textContent = String(Math.round(from + (score - from) * (1 - Math.pow(1 - u, 3))));
          if (u < 1 && sNum.dataset.cur === String(score)) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    }
    const rNm = sc.querySelector('#fit-ring-name'); if (rNm) rNm.textContent = getRingName();
    const stNum = sc.querySelector('#fit-streak-num'); if (stNum) stNum.textContent = String(stats.streak);
    const wkNum = sc.querySelector('#fit-wksets-num'); if (wkNum) wkNum.textContent = String(stats.totalWkSets);
    const rb = sc.querySelector('#fit-rough-btn');
    if (rb) { rb.classList.toggle('is-on', rough); rb.textContent = rough ? 'Rough day ON' : 'Rough day?'; }
    sc.querySelectorAll('[data-dst]').forEach((b) => b.classList.toggle('on', daySt === b.dataset.dst));
    const pLbl = sc.querySelector('#fit-prot-lbl');
    if (pLbl) pLbl.textContent = `${prot} of ${effGoal} g${rough ? ' · Rescue' : ''}`;
    const stack = sc.querySelector('#fit-bowl-stack');
    if (stack) {
      stack.querySelectorAll('img[data-bimg]').forEach((im) => im.classList.toggle('on', Number(im.dataset.bimg) === stg));
      if (popped) {
        stack.classList.remove('pop');
        void stack.offsetWidth;
        stack.classList.add('pop');
      }
    }
  }

  function renderDockBar() {
    const bar = document.getElementById('fit-dock-bar');
    if (!bar) return;
    const iso = todayIso();
    const splitList = allEx().filter((e) => (e.split || []).includes(fit.split));
    const totSets = splitList.reduce((s, e) => s + Math.min(4, getCfg(e).sets), 0);
    const doneSets = splitList.reduce((s, e) => s + Math.min(4, fit.logs.filter((l) => l.date === iso && l.exId === e.id).length), 0);
    bar.innerHTML = `
      <div class="fit-dock-grp">
        ${fit.metal !== 'clean' ? `<button type="button" class="fit-cam-btn ${fit.spin ? 'active' : ''}" id="fd-spin">Spin</button>` : ''}
        <button type="button" class="fit-cam-btn ${fit.gender === 'man' ? 'active' : ''}" data-gen="man">M</button>
        <button type="button" class="fit-cam-btn ${fit.gender === 'woman' ? 'active' : ''}" data-gen="woman">W</button>
        <button type="button" class="fit-cam-btn ${fit.metal === 'clean' || fit.metal === 'atlas' ? 'active' : ''}" id="fd-style" title="Switch: openGym 2D / Atlas 3D / Dark 3D">${fit.metal === 'atlas' ? 'Atlas' : (fit.metal === 'obsidian' ? 'Dark' : 'openGym')}</button>
        <button type="button" class="fit-cam-btn" id="fd-unit">${fit.unit.toUpperCase()}</button>
        <button type="button" class="fit-cam-btn ${coolMode ? 'active' : ''}" id="fd-cool" title="72h live muscle cooling vs weekly">${coolMode ? '72h' : 'Wk'}</button>
        <button type="button" class="fit-cam-btn" id="fd-share" title="Export 1080×1920 Flex Card PNG">Share</button>
      </div>
      <div class="fit-mob-peek" id="fit-mob-peek">
        <button type="button" id="fmp-log">${esc(fit.split)} · ${doneSets}/${totSets} sets ↓</button>
        <button type="button" class="is-prot" id="fmp-prot">+30g Protein</button>
      </div>`;

    const mpLog = bar.querySelector('#fmp-log');
    if (mpLog) mpLog.onclick = () => document.querySelector('.fit-right-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const mpProt = bar.querySelector('#fmp-prot');
    if (mpProt) mpProt.onclick = () => document.getElementById('fp-inc')?.click();

    const spinBtn = bar.querySelector('#fd-spin');
    if (spinBtn) spinBtn.onclick = () => {
      fit.spin = !fit.spin;
      fit.viewMode = 'orbit';
      saveFit(); sync3D(computeStats()); renderDockBar();
    };
    bar.querySelectorAll('[data-gen]').forEach((b) => { b.onclick = () => { fit.gender = b.dataset.gen; saveFit(); sync3D(computeStats()); renderDockBar(); }; });
    bar.querySelector('#fd-style').onclick = () => {
      const order = ['clean', 'atlas', 'obsidian'];
      const idx = order.indexOf(fit.metal);
      fit.metal = order[(idx + 1) % order.length];
      fit.cleanDefaultMigrated = true;
      saveFit(); sync3D(computeStats()); renderDockBar();
    };
    bar.querySelector('#fd-unit').onclick = () => { fit.unit = fit.unit === 'kg' ? 'lb' : 'kg'; saveFit(); renderAllUI(); };
    bar.querySelector('#fd-cool').onclick = () => { coolMode = !coolMode; window.My27Sound?.play('tick'); toast(coolMode ? '72-hour live muscle cooling' : 'Weekly set volume glow'); renderAllUI(); };
    bar.querySelector('#fd-share').onclick = () => { window.My27Sound?.play('exportSnap'); const st = computeStats(); exportFlexCard(st, calcFitnessScore(st)); };
  }

  function renderRightCard(stats, core) {
    stats = stats || computeStats();
    core = core || getCore();
    const nav = document.getElementById('fit-subnav');
    const panel = document.getElementById('fit-panel');
    if (!nav || !panel) return;

    const tabs = [['workout','Workout'],['muscles','Muscles'],['barbell','Barbell'],['ai','AI'],['more','Coach']];
    nav.innerHTML = tabs.map(([id,l]) => `<button type="button" class="${rightTab === id ? 'active' : ''}" data-frt="${id}">${l}</button>`).join('');
    nav.querySelectorAll('[data-frt]').forEach((b) => {
      b.onclick = () => {
        const next = b.dataset.frt;
        if (rightTab === 'barbell' && next !== 'barbell') window.Barbell3D?.dispose?.();
        rightTab = next;
        activeGroup = null; activeSub = null;
        if (window.Fitness3D) window.Fitness3D.focusGroup(null);
        renderAllUI();
      };
    });

    if (rightTab === 'detail' && activeGroup) renderDetailPanel(panel, stats);
    else if (rightTab === 'workout') renderWorkoutPanel(panel, core);
    else if (rightTab === 'muscles') renderMusclesPanel(panel, stats);
    else if (rightTab === 'barbell') renderBarbellPanel(panel);
    else if (rightTab === 'ai') renderAiPanel(panel, stats);
    else renderCoachPanel(panel, stats);
  }

  function renderDetailPanel(panel, stats) {
    const g = GROUPS[activeGroup]; if (!g) return;
    const sObj = g.subs[activeSub] || Object.values(g.subs)[0];
    const gSets = Math.round((stats.grpSets[activeGroup] || 0) * 10) / 10;
    const matchingEx = allEx().filter((ex) => (ex.p || []).includes(activeSub) || (ex.s || []).includes(activeSub));

    panel.innerHTML = `<div class="fit-sub-drawer">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:.5rem;">
        <div>
          <strong style="font-size:1.1rem;">${esc(g.name)}</strong>
          <div class="ps-sub">${gSets} / ${g.target} sets this week</div>
        </div>
        <button type="button" class="fit-hdr-pill" id="fd-back">← Muscles</button>
      </div>
      <p class="ps-sub" style="margin:0;">${esc(g.note)}</p>
      ${Object.entries(g.subs).map(([sId, sub]) => {
        const sets = Math.round((stats.subSets[sId] || 0) * 10) / 10;
        const dir = stats.subDirect[sId] || 0;
        const ind = Math.max(0, Math.round((sets - dir) * 10) / 10);
        const pct = Math.min(100, Math.round((sets / Math.max(1, sub.target || 1)) * 100));
        const r = recInfo(stats.subLast[sId], g.recH);
        return `<div class="fit-sub-card ${sId === activeSub ? 'active' : ''}" data-dsub="${sId}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:.35rem;">
            <strong style="font-size:.88rem;">${esc(sub.name)}</strong>
            <span class="fit-rec-badge ${r.cls}">${r.label}</span>
          </div>
          <div class="fit-hm-bar"><i style="width:${pct}%"></i></div>
          <small style="font-size:.74rem;color:rgba(255,255,255,.72);">${sets}/${sub.target || '—'} sets (Direct ${dir} · Indirect ${ind}) · ${esc(sub.cue)}</small>
        </div>`;
      }).join('')}
      <strong style="font-size:.72rem;letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.68);margin-top:.25rem;">Train ${esc(sObj.name)}</strong>
      ${matchingEx.map((ex) => {
        const c = getCfg(ex);
        return `<div class="fit-ex-top" style="padding:.35rem 0;border-top:1px solid rgba(255,255,255,.1);">
          <div style="min-width:0;flex:1;">
            <strong style="font-size:.88rem;">${esc(ex.name)}</strong>
            <div class="ps-sub">${(ex.p || []).includes(activeSub) ? 'Primary' : 'Secondary'} · ${fmtW(c.w)} × ${c.reps}</div>
          </div>
          <button type="button" class="fit-set-b done" data-dlog="${ex.id}">+ Log</button>
        </div>`;
      }).join('') || '<span class="ps-sub">Add a custom exercise in Workout.</span>'}
    </div>`;

    panel.querySelector('#fd-back').onclick = () => {
      activeGroup = null; activeSub = null; rightTab = 'muscles';
      if (window.Fitness3D) window.Fitness3D.focusGroup(null);
      renderAllUI();
    };
    panel.querySelectorAll('[data-dsub]').forEach((c) => {
      c.onclick = () => {
        activeSub = c.dataset.dsub;
        if (window.Fitness3D) window.Fitness3D.focusGroup(activeGroup, activeSub);
        renderDetailPanel(panel, computeStats());
      };
    });
    panel.querySelectorAll('[data-dlog]').forEach((b) => {
      b.onclick = () => {
        const ex = getEx(b.dataset.dlog); if (!ex) return;
        const c = getCfg(ex);
        fit.logs.unshift({ id: 'lg_' + Date.now(), date: todayIso(), ts: Date.now(), exId: ex.id, name: ex.name, w: c.w, reps: c.reps, tag: 'N' });
        saveFit(); try { navigator.vibrate?.(14); } catch {}
        window.My27Sound?.play('ignite');
        window.Fitness3D?.pulseMuscles(ex.p, ex.s);
        startRest(fit.restSec);
        toast(`Logged ${ex.name} (${fmtW(c.w)})`);
        renderAllUI();
      };
    });
  }

  function renderWorkoutPanel(panel, core) {
    const iso = todayIso();
    const list = allEx().filter((e) => (e.split || []).includes(fit.split));
    let nextMarked = false;
    panel.innerHTML = `
      <div class="fit-split-head">
        <select class="fit-split-select" id="fw-split" aria-label="Workout split">
          ${SPLITS.map((sp) => `<option value="${esc(sp)}" ${fit.split === sp ? 'selected' : ''}>${esc(sp)}</option>`).join('')}
        </select>
        <div style="display:flex;gap:.28rem;">
          <button type="button" class="fit-hdr-pill" id="fw-rest" title="Start rest timer">${fit.restSec}s</button>
          <button type="button" class="fit-hdr-pill" id="fw-plan">Plan tomorrow</button>
          <button type="button" class="fit-hdr-pill" id="fw-add" title="Add custom exercise">+</button>
        </div>
      </div>
      ${list.map((ex) => {
        const c = getCfg(ex);
        const doneLogs = fit.logs.filter((l) => l.date === iso && l.exId === ex.id).reverse();
        const readyUp = doneLogs.filter((l) => l.tag !== 'W').length >= c.sets;
        const gId = ex.p && ex.p[0] && SUB_META[ex.p[0]] ? SUB_META[ex.p[0]].group : 'chest';
        const isEditing = openWeightId === ex.id;
        const pb = getPrevAndBest(ex.id);
        const est1rm = pb.bestToday || epley1RM(c.w, c.reps);
        return `<div class="fit-ex-card">
          <div class="fit-ex-main">
            <div class="fit-ex-left">
              <span class="fit-ex-name" data-eopen="${gId}" data-esub="${(ex.p && ex.p[0]) || ''}">${esc(ex.name)}${pb.isNewPr ? '<span class="fit-pr-badge">PR!</span>' : ''}${readyUp ? `<span class="fit-prog-chip">+${fmtW(stepW())}</span>` : ''}</span>
              <div class="fit-ex-sub">
                ${isEditing
                  ? `<span class="fit-wstep"><button type="button" data-wdec="${ex.id}">−</button><span>${fmtW(c.w)}</span><button type="button" data-winc="${ex.id}">+</button></span>`
                  : `<button type="button" class="fit-ex-wbtn" data-wedit="${ex.id}" title="Adjust weight">${fmtW(c.w)}</button>`}
                <span class="fit-ex-prev">${pb.last ? `Prev ${fmtW(pb.last.w)}×${pb.last.reps}` : `1RM ~${fmtW(est1rm)}`}</span>
              </div>
            </div>
            <div class="fit-set-bubbles">
              ${[...Array(Math.min(4, c.sets))].map((_, i) => {
                const lg = doneLogs[i];
                const isNext = !lg && !nextMarked;
                if (isNext) nextMarked = true;
                return `<button type="button" class="fit-set-b ${lg ? 'done' : ''} ${isNext ? 'is-next' : ''} ${lg && lg.tag === 'W' ? 'tag-w' : ''} ${lg && lg.tag === 'D' ? 'tag-d' : ''} ${lg && lg.tag === 'S' ? 'tag-s' : ''}" data-eset="${ex.id}" data-eidx="${i}" title="${isNext ? 'Next set — tap to log!' : 'Tap to toggle · Long-press / right-click for W/S/D'}">${lg ? `${lg.tag !== 'N' ? lg.tag : ''}${lg.reps}` : c.reps}</button>`;
              }).join('')}
            </div>
          </div>
        </div>`;
      }).join('')}
      <div id="fc-wrap" hidden class="ps-card" style="margin-top:.35rem;padding:.72rem;">
        <input id="cx-n" class="ps-input" placeholder="Exercise name">
        <div class="ps-grid-3">
          <input id="cx-w" type="number" class="ps-input" value="20" placeholder="${fit.unit}">
          <input id="cx-r" type="number" class="ps-input" value="10" placeholder="Reps">
          <input id="cx-s" type="number" class="ps-input" value="3" placeholder="Sets">
        </div>
        <select id="cx-sub" class="ps-select">${Object.entries(SUB_META).map(([id, m]) => `<option value="${id}">${esc(GROUPS[m.group].name)} · ${esc(m.name)}</option>`).join('')}</select>
        <div class="ps-row">
          <button type="button" class="fit-cta-btn" id="cx-ok">Save</button>
          <button type="button" class="fit-hdr-pill" id="cx-no">Cancel</button>
        </div>
      </div>
      <div class="fit-hab-sec">
        <div class="fit-hab-head" id="fh-toggle"><span>Habits</span><span>${fit.habitsOpen ? '▾' : '▸'}</span></div>
        ${fit.habitsOpen ? core.habits.slice(0, 4).map((hb, idx) => {
          const chk = Boolean(core.day.h && core.day.h[idx]);
          return `<label class="fit-hab-row ${chk ? 'done' : ''}"><input type="checkbox" data-hidx="${idx}" ${chk ? 'checked' : ''}><span>${esc(hb)}</span></label>`;
        }).join('') : ''}
      </div>
      <div class="fit-card-foot">${core.water} glasses · ${core.steps.toLocaleString()} steps</div>`;

    panel.querySelector('#fw-split').onchange = (e) => { fit.split = e.target.value; saveFit(); renderAllUI(); };
    panel.querySelector('#fw-rest').onclick = () => startRest(fit.restSec);
    panel.querySelector('#fw-plan').onclick = () => { rightTab = 'ai'; renderAllUI(); };
    panel.querySelector('#fw-add').onclick = () => { const w = panel.querySelector('#fc-wrap'); w.hidden = !w.hidden; };
    panel.querySelector('#cx-no').onclick = () => { panel.querySelector('#fc-wrap').hidden = true; };
    panel.querySelector('#cx-ok').onclick = () => {
      const n = panel.querySelector('#cx-n').value.trim(); if (!n) return;
      const wv = Number(panel.querySelector('#cx-w').value) || 0;
      fit.customExercises.push({ id: 'cx_' + Date.now(), name: n, split: [fit.split, 'Full Body'], w: fit.unit === 'lb' ? wv / 2.20462 : wv, reps: Number(panel.querySelector('#cx-r').value) || 10, sets: Number(panel.querySelector('#cx-s').value) || 3, p: [panel.querySelector('#cx-sub').value], s: [] });
      saveFit(); toast(`${n} added`); renderAllUI();
    };
    panel.querySelectorAll('[data-eopen]').forEach((el) => { el.onclick = () => openMuscleDetail(el.dataset.eopen, el.dataset.esub); });
    panel.querySelectorAll('[data-wedit]').forEach((b) => { b.onclick = () => { openWeightId = b.dataset.wedit; renderWorkoutPanel(panel, getCore()); }; });
    panel.querySelectorAll('[data-winc]').forEach((b) => {
      b.onclick = () => {
        const ex = getEx(b.dataset.winc); const c = getCfg(ex);
        fit.overrides[ex.id] = Object.assign(c, { w: Math.round((c.w + stepW()) * 10) / 10 });
        window.My27Sound?.play('tick'); saveFit(); renderWorkoutPanel(panel, getCore());
      };
    });
    panel.querySelectorAll('[data-wdec]').forEach((b) => {
      b.onclick = () => {
        const ex = getEx(b.dataset.wdec); const c = getCfg(ex);
        fit.overrides[ex.id] = Object.assign(c, { w: Math.max(0, Math.round((c.w - stepW()) * 10) / 10) });
        window.My27Sound?.play('tick'); saveFit(); renderWorkoutPanel(panel, getCore());
      };
    });

    const cycleTag = (ex, idx) => {
      const existing = fit.logs.filter((l) => l.date === iso && l.exId === ex.id).reverse()[idx];
      if (!existing) return;
      const order = ['N', 'W', 'S', 'D', 'DEL'];
      const next = order[(order.indexOf(existing.tag || 'N') + 1) % order.length];
      if (next === 'DEL') { fit.logs = fit.logs.filter((l) => l.id !== existing.id); window.My27Sound?.play('uncheck'); }
      else { existing.tag = next; window.My27Sound?.play('set', next); toast(`Set marked: ${next === 'W' ? 'Warm-up' : next === 'S' ? 'Superset' : next === 'D' ? 'Drop set' : 'Working'}`); }
      saveFit(); renderAllUI();
    };

    panel.querySelectorAll('[data-eset]').forEach((b) => {
      let lpTimer = 0, didLp = false;
      b.onpointerdown = () => {
        didLp = false;
        lpTimer = setTimeout(() => {
          didLp = true;
          cycleTag(getEx(b.dataset.eset), Number(b.dataset.eidx));
        }, 450);
      };
      b.onpointerup = b.onpointerleave = b.onpointercancel = () => clearTimeout(lpTimer);
      b.oncontextmenu = (e) => { e.preventDefault(); clearTimeout(lpTimer); cycleTag(getEx(b.dataset.eset), Number(b.dataset.eidx)); };
      b.onclick = () => {
        if (didLp) return;
        const ex = getEx(b.dataset.eset), idx = Number(b.dataset.eidx), c = getCfg(ex);
        const existing = fit.logs.filter((l) => l.date === iso && l.exId === ex.id).reverse()[idx];
        if (!existing) {
          const pbBefore = getPrevAndBest(ex.id);
          const new1rm = epley1RM(c.w, c.reps);
          // Circular touch ripple burst matching live interactive preview!
          const rpl = document.createElement('span'); rpl.className = 'fit-tap-ripple';
          const br = b.getBoundingClientRect();
          rpl.style.left = (br.left + br.width / 2) + 'px';
          rpl.style.top = (br.top + br.height / 2) + 'px';
          document.body.appendChild(rpl);
          setTimeout(() => rpl.remove(), 560);
          fit.logs.unshift({ id: 'lg_' + Date.now() + idx, date: iso, ts: Date.now(), exId: ex.id, name: ex.name, w: c.w, reps: c.reps, tag: 'N' });
          try { navigator.vibrate?.(14); } catch {}
          if (pbBefore.bestPrior > 0 && new1rm > pbBefore.bestPrior) {
            window.My27Sound?.play('prFanfare');
            window.My27Haptics?.goal();
            toast(`NEW PR! ${ex.name} — Est. 1RM ${fmtW(new1rm)}`);
          } else {
            window.My27Sound?.play('ignite');
          }
          window.Fitness3D?.pulseMuscles(ex.p, ex.s);
          startRest(fit.restSec);
        } else {
          // Single tap cleanly toggles completed state off (long-press / right-click cycles W/S/D!)
          fit.logs = fit.logs.filter((l) => l.id !== existing.id);
          window.My27Sound?.play('uncheck');
        }
        saveFit(); renderAllUI();
      };
    });

    panel.querySelector('#fh-toggle').onclick = () => { fit.habitsOpen = !fit.habitsOpen; saveFit(); renderWorkoutPanel(panel, getCore()); };
    panel.querySelectorAll('[data-hidx]').forEach((cb) => {
      cb.onchange = () => {
        const idx = Number(cb.dataset.hidx);
        mutateCore((d) => { d.h[idx] = cb.checked ? 1 : 0; });
        window.My27Sound?.play(cb.checked ? 'check' : 'uncheck');
        renderWorkoutPanel(panel, getCore());
      };
    });
  }

  function renderMusclesPanel(panel, stats) {
    const wg = GROUPS[stats.weakId];
    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:.4rem;margin-bottom:.15rem;">
        <strong style="font-size:1rem;">All 11 Groups · 36 Sub-Muscles</strong>
        <span class="fit-hdr-pill">${stats.totalWkSets} sets</span>
      </div>
      ${wg ? `<div class="fit-weak-banner">
        <span>Next up: <strong>${esc(wg.name)}</strong> (${Math.round((stats.grpSets[stats.weakId] || 0) * 10) / 10}/${wg.target} sets)</span>
        <button type="button" class="fit-do-it-btn" id="fm-do-it">Do it →</button>
      </div>` : ''}
      ${Object.entries(GROUPS).map(([gId, g]) => {
        const v = Math.round((stats.grpSets[gId] || 0) * 10) / 10;
        const pct = Math.min(100, Math.round((v / g.target) * 100));
        const chips = Object.entries(g.subs).map(([sId, s]) => {
          const sv = stats.subSets[sId] || 0;
          const short = s.name.split(' (')[0].replace('Gastrocnemius ', 'Gastro ').replace('Gluteus ', '');
          return `<button type="button" class="fit-sub-chip ${sv > 0 ? 'lit' : ''}" data-hmsub="${gId}:${sId}">${esc(short)}${sv ? ' ' + (sv % 1 ? sv.toFixed(1) : sv) : ''}</button>`;
        }).join('');
        return `<div class="fit-hm-row" data-hmg="${gId}">
          <div class="fit-hm-top">
            <strong style="font-size:.86rem;">${esc(g.name)}</strong>
            <div class="fit-hm-bar"><i style="width:${pct}%"></i></div>
            <span style="font-size:.78rem;text-align:right;font-variant-numeric:tabular-nums;color:${v ? '#fff' : 'rgba(255,255,255,.6)'};">${v}/${g.target}</span>
          </div>
          <div class="fit-hm-subs">${chips}</div>
        </div>`;
      }).join('')}`;
    panel.querySelectorAll('[data-hmg]').forEach((r) => { r.onclick = () => openMuscleDetail(r.dataset.hmg); });
    const doIt = panel.querySelector('#fm-do-it');
    if (doIt && wg) doIt.onclick = () => {
      fit.split = splitForGroup(stats.weakId);
      rightTab = 'workout'; activeGroup = null; activeSub = null;
      if (window.Fitness3D) window.Fitness3D.focusGroup(null);
      saveFit(); renderAllUI();
      toast(`Loaded ${fit.split} for ${wg.name}`);
    };
    panel.querySelectorAll('[data-hmsub]').forEach((b) => {
      b.onclick = (e) => {
        e.stopPropagation();
        const [gId, sId] = b.dataset.hmsub.split(':');
        openMuscleDetail(gId, sId);
      };
    });
  }

  function renderBarbellPanel(panel) {
    const info = calcPlates(fit.barTargetKg || 60, fit.barWeightKg || 20, fit.unit);
    const isLb = fit.unit === 'lb';
    const stepDisplay = isLb ? 5 : 2.5;
    const presets = isLb ? [45, 135, 185, 225, 315] : [20, 60, 80, 100, 140];

    // Mount 3D scene wrapper ONCE per Barbell tab visit so plates smoothly slide/bounce without canvas rebuild!
    if (!panel.querySelector('#fit-barbell-3d')) {
      panel.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:.4rem;">
          <strong style="font-size:1.02rem;">3D Barbell Plate Loader</strong>
          <button type="button" class="fit-hdr-pill" id="bb-bar"></button>
        </div>
        <div class="fit-barbell-stage">
          <div class="fit-bar-weight" id="bb-w-val"></div>
          <div id="fit-barbell-3d" class="fit-barbell-3d" aria-label="Interactive 3D Olympic barbell — drag to rotate"></div>
          <div class="fit-bb-chips" id="bb-chips"></div>
          <span class="fit-bb-hint">Drag bar to orbit in 3D</span>
        </div>
        <div class="fit-bb-presets" id="bb-presets"></div>
        <div class="ps-row" style="justify-content:center;gap:.38rem;margin-top:.2rem;">
          <button type="button" class="fit-hdr-pill" data-bb="-2" id="bb-m2"></button>
          <button type="button" class="fit-hdr-pill" data-bb="-1" id="bb-m1"></button>
          <button type="button" class="fit-cta-btn" data-bb="1" id="bb-p1"></button>
          <button type="button" class="fit-hdr-pill" style="background:rgba(255,255,255,.94);color:#151c36;" data-bb="2" id="bb-p2"></button>
        </div>`;

      panel.querySelector('#bb-bar').onclick = () => {
        fit.barWeightKg = fit.barWeightKg === 20 ? 15 : 20;
        if ((fit.barTargetKg || 20) < fit.barWeightKg) fit.barTargetKg = fit.barWeightKg;
        window.My27Sound?.play('collar');
        saveFit();
        renderBarbellPanel(panel);
      };
      panel.querySelectorAll('[data-bb]').forEach((b) => {
        b.onclick = () => {
          const mul = Number(b.dataset.bb);
          const curIsLb = fit.unit === 'lb';
          const deltaKg = curIsLb ? (mul * 5 / 2.20462) : (mul * 2.5);
          const minBar = curIsLb ? (fit.barWeightKg <= 15 ? 35 / 2.20462 : 45 / 2.20462) : fit.barWeightKg;
          fit.barTargetKg = Math.max(minBar, Math.round((fit.barTargetKg + deltaKg) * 100) / 100);
          window.My27Sound?.play(mul > 0 ? 'plate' : 'collar');
          saveFit();
          renderBarbellPanel(panel);
        };
      });
    }

    const barBtn = panel.querySelector('#bb-bar');
    if (barBtn) barBtn.textContent = `Bar: ${isLb ? (fit.barWeightKg <= 15 ? '35 lb' : '45 lb') : fit.barWeightKg + ' kg'}`;
    const wVal = panel.querySelector('#bb-w-val');
    if (wVal) wVal.innerHTML = `${info.target} <span style="font-size:.92rem;opacity:.72;">${info.unit}</span>`;
    panel.querySelector('#bb-m2').textContent = `−${stepDisplay * 2}`;
    panel.querySelector('#bb-m1').textContent = `−${stepDisplay}`;
    panel.querySelector('#bb-p1').textContent = `+${stepDisplay}`;
    panel.querySelector('#bb-p2').textContent = `+${stepDisplay * 2}`;

    const chips = panel.querySelector('#bb-chips');
    if (chips) {
      if (!info.plates.length) {
        chips.innerHTML = `<span class="fit-bb-chip empty">Empty ${info.bar} ${info.unit} bar</span>`;
      } else {
        chips.innerHTML = `<span class="fit-bb-chip lbl">Per side:</span>` +
          info.plates.map((p) => `<span class="fit-bb-chip" style="--pc:${p.c}">${p.w}</span>`).join('') +
          (info.rem > 0.05 ? `<span class="fit-bb-chip rem">±${info.rem} ${info.unit} left</span>` : '');
      }
    }

    const pre = panel.querySelector('#bb-presets');
    if (pre) {
      pre.innerHTML = presets.map((v) => `<button type="button" class="fit-bb-pre ${Math.abs(info.target - v) < 1 ? 'on' : ''}" data-bbp="${v}">${v === presets[0] ? 'Bar' : v}</button>`).join('');
      pre.querySelectorAll('[data-bbp]').forEach((b) => {
        b.onclick = () => {
          const val = Number(b.dataset.bbp);
          fit.barTargetKg = isLb ? Math.round((val / 2.20462) * 100) / 100 : val;
          window.My27Sound?.play('plate');
          saveFit();
          renderBarbellPanel(panel);
        };
      });
    }

    const stage = panel.querySelector('#fit-barbell-3d');
    const mountOrUpdate = () => {
      if (!stage || !stage.isConnected) return;
      if (!window.Barbell3D) { setTimeout(mountOrUpdate, 60); return; }
      window.Barbell3D.mount(stage, info);
      window.Barbell3D.setPlates(info, true);
    };
    mountOrUpdate();
  }

  function renderAiPanel(panel, stats) {
    const subSummary = Object.entries(SUB_META).map(([id, m]) => `${m.name}: ${(stats.subSets[id] || 0).toFixed(1)}/${m.target}`).join(', ');
    const prompt = `Act as my strength coach. Unit: ${fit.unit}. Weekly sets: ${stats.totalWkSets}. Volume: ${Math.round(stats.totalVolKg)} kg.\nSub-muscles: ${subSummary}.\nReply ONLY with JSON next-week targets:\n[{"id":"flat_bench","w":67.5,"reps":8}]`;
    panel.innerHTML = `
      <strong style="font-size:1.02rem;">Claude AI Trainer</strong>
      <p class="ps-sub" style="margin:0;">Free copy/paste loop — works with free Claude.</p>
      <button type="button" class="fit-cta-btn" id="ai-cp">Copy 4-week stats for Claude</button>
      <textarea id="ai-in" class="ps-textarea" rows="4" placeholder='Paste JSON reply [{"id":"flat_bench","w":67.5,"reps":8}]'></textarea>
      <button type="button" class="fit-hdr-pill" style="padding:.54rem 1rem;background:rgba(255,255,255,.94);color:#151c36;" id="ai-ap">Apply next week's weights</button>`;
    panel.querySelector('#ai-cp').onclick = () => navigator.clipboard?.writeText(prompt).then(() => toast('Stats copied for Claude!'), () => toast('Clipboard unavailable.'));
    panel.querySelector('#ai-ap').onclick = () => {
      try {
        const txt = panel.querySelector('#ai-in').value;
        const arr = JSON.parse((txt.match(/\[[\s\S]*\]/) || [txt])[0]);
        let n = 0;
        arr.forEach((it) => { if (it.id && getEx(it.id)) { fit.overrides[it.id] = Object.assign(getCfg(getEx(it.id)), { w: Number(it.w) || getEx(it.id).w, reps: Number(it.reps) || getEx(it.id).reps }); n++; } });
        saveFit(); toast(`Updated ${n} targets!`);
      } catch { toast('Could not read JSON.'); }
    };
  }

  function renderCoachPanel(panel, stats) {
    const cells = [];
    for (let i = 53; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const cnt = (fit.logs || []).filter((l) => l.date === iso && l.tag !== 'W').length;
      cells.push(`<i title="${iso}: ${cnt} sets" style="${cnt ? `background:var(--fit-burn);opacity:${Math.min(1, 0.38 + cnt * 0.14)}` : ''}"></i>`);
    }
    panel.innerHTML = `
      <strong style="font-size:.98rem;">Import Strong / Hevy CSV</strong>
      <div style="display:flex;gap:.38rem;">
        <label class="fit-hdr-pill" style="cursor:pointer;text-align:center;flex:1;">Import CSV<input type="file" accept=".csv,.txt" id="fit-csv" hidden></label>
        <button type="button" class="fit-cta-btn" style="padding:.36rem .85rem;font-size:.78rem;" id="fit-wrap-btn">Wrapped Story</button>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:.5rem;">
        <strong style="font-size:.92rem;">54-Day Lifting Map</strong>
        <span class="fit-hdr-pill">${Math.round(stats.totalVolKg)} kg</span>
      </div>
      <div class="fit-year-grid">${cells.join('')}</div>
      <strong style="font-size:.92rem;margin-top:.55rem;">Coach Mode Wall</strong>
      <input id="fc-name" class="ps-input" placeholder="Your coach name" value="${esc(fit.coach.name || '')}">
      <div class="fit-coach-grid">
        ${(fit.coach.clients || []).map((cl) => `<div class="fit-coach-card"><span class="fit-hdr-pill">${cl.adhere}%</span><strong style="font-size:.84rem;">${esc(cl.name)}</strong><small class="ps-sub">${cl.sets} sets/wk</small></div>`).join('')}
      </div>
      <small style="font-size:.66rem;color:rgba(255,255,255,.48);margin-top:.4rem;line-height:1.35;">3D anatomy: BodyParts3D / © DBCLS (CC BY-SA 2.1 JP) via OrganUI Muscles.</small>`;
    panel.querySelector('#fc-name').onchange = (e) => { fit.coach.name = e.target.value.trim(); saveFit(); };
    panel.querySelector('#fit-wrap-btn').onclick = () => window.exportWrappedCard?.();
    panel.querySelector('#fit-csv').onchange = async (e) => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      let imp = 0;
      (await f.text()).split(/\r?\n/).slice(1).filter(Boolean).forEach((ln) => {
        const c = ln.split(',').map((x) => x.replace(/^"|"$/g, '').trim());
        const nm = (c.find((x) => /[a-z]{4}/i.test(x) && !/^\d{4}-/.test(x)) || '').toLowerCase();
        const m = allEx().find((ex) => nm.includes(ex.name.split(' ')[0].toLowerCase()));
        if (m) { fit.logs.push({ id: 'imp_' + Date.now() + '_' + imp++, date: (c[0] || todayIso()).slice(0,10), ts: Date.now() - 86400000, exId: m.id, name: m.name, w: parseFloat(c[4]) || m.w, reps: parseInt(c[5],10) || m.reps, tag: 'N' }); }
      });
      saveFit(); toast(`Imported ${imp} sets!`); renderAllUI();
    };
  }

  function boot() {
    ensureDom();
    injectModePill();
    window.addEventListener('resize', () => {
      if (fitActive) {
        sync3D(computeStats());
        positionWeakCallout(computeStats());
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && fitActive && rightTab === 'detail') {
        activeGroup = null; activeSub = null; rightTab = 'workout';
        if (window.Fitness3D) window.Fitness3D.focusGroup(null);
        renderAllUI();
      }
    });
    window.openFitnessStudio = () => setFitnessMode(true);
    window.setFitnessMode = setFitnessMode;
    document.addEventListener('click', (e) => {
      if (fitActive && e.target.closest && e.target.closest('#tabs button')) {
        setFitnessMode(false);
      }
    }, true);
    window.My27FitRefresh = () => { fit = loadFit(); renderAllUI(); };
    window.My27FitSetStatus = (st) => {
      fit.dayStatus = fit.dayStatus || {};
      fit.dayStatus[todayIso()] = st;
      saveFit(); toast(`Streak protected (${st})`); renderAllUI();
    };
    window.My27FitQuickLog = (query, wKg, reps, setsN = 1) => {
      const q = String(query || '').toLowerCase();
      const ex = allEx().find((e) => e.name.toLowerCase().includes(q) || q.includes(e.name.toLowerCase().split(' ')[0]));
      if (!ex) return false;
      const iso = todayIso();
      for (let i = 0; i < setsN; i++) {
        fit.logs.unshift({ id: 'ql_' + Date.now() + '_' + i, date: iso, ts: Date.now() + i, exId: ex.id, name: ex.name, w: wKg, reps, tag: 'N' });
      }
      saveFit();
      window.My27Sound?.play('ignite');
      window.Fitness3D?.pulseMuscles(ex.p, ex.s);
      toast(`Logged ${setsN}× ${ex.name} ${fmtW(wKg)} × ${reps}`);
      if (fitActive) renderAllUI();
      return true;
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 180));
  else setTimeout(boot, 180);
})();
