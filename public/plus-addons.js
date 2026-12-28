/* My 2027 — Native Plus & Club Extensions
   Integrates directly with the planner's glassmorphism (.g), WebGL sky shader
   (window.PHOTO / window.LOOK / window.SUN), #gr SVG gradient, localStorage state,
   3D WebP assets (./p27/), header #pls, footer #popb, and #bk/#rs backup flow. */
(function () {
  'use strict';

  const PLUS_KEY = 'my_2027_plus_v2';
  const PIX = './p27/';

  const esc = (v) =>
    String(v ?? '').replace(/[&<>"']/g, (ch) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])
    );

  const ACCENTS = [
    { id: 'amber', name: 'Amber', s0: '#fff1d6', s1: '#ffbe6b', s2: '#ff7a3c', warm: '#ffb15c', hot: '#ff8a3d', glow: 'rgba(255,165,75,.72)', soft: 'rgba(255,140,50,.45)', tint: 'rgba(255,177,92,.16)', hue: '0deg', sat: '1', bri: '1' },
    { id: 'mint', name: 'Mint', s0: '#d8fff4', s1: '#5eead4', s2: '#14b8a6', warm: '#5eead4', hot: '#14b8a6', glow: 'rgba(45,212,191,.7)', soft: 'rgba(20,184,166,.45)', tint: 'rgba(94,234,212,.15)', hue: '132deg', sat: '1.1', bri: '1.05' },
    { id: 'sky', name: 'Sky Blue', s0: '#e0f4ff', s1: '#7dd3fc', s2: '#0ea5e9', warm: '#7dd3fc', hot: '#0ea5e9', glow: 'rgba(56,189,248,.7)', soft: 'rgba(14,165,233,.45)', tint: 'rgba(125,211,252,.15)', hue: '170deg', sat: '1.12', bri: '1.05' },
    { id: 'violet', name: 'Violet', s0: '#f0e9ff', s1: '#c4b5fd', s2: '#8b5cf6', warm: '#c4b5fd', hot: '#8b5cf6', glow: 'rgba(167,139,250,.7)', soft: 'rgba(139,92,246,.45)', tint: 'rgba(196,181,253,.15)', hue: '225deg', sat: '1.08', bri: '1.05' },
    { id: 'rose', name: 'Rose', s0: '#ffe4eb', s1: '#fda4af', s2: '#f43f5e', warm: '#fda4af', hot: '#f43f5e', glow: 'rgba(251,113,133,.7)', soft: 'rgba(244,63,94,.45)', tint: 'rgba(253,164,175,.15)', hue: '-38deg', sat: '1.1', bri: '1.04' },
    { id: 'white', name: 'White', s0: '#ffffff', s1: '#e2e8f0', s2: '#cbd5e1', warm: '#f8fafc', hot: '#cbd5e1', glow: 'rgba(255,255,255,.55)', soft: 'rgba(255,255,255,.3)', tint: 'rgba(255,255,255,.12)', hue: '0deg', sat: '0', bri: '1.22' },
  ];

  const WORLDS = [
    { id: 'night', label: 'Night', base: 'night', thumb: PIX + 'lake-0s.webp', fx: '' },
    { id: 'alpine', label: 'Alpine', base: 'alpine', thumb: PIX + 'lake-2s.webp', fx: '' },
    { id: 'desert', label: 'Desert', base: 'desert', thumb: PIX + 'desert-1s.webp', fx: '' },
    { id: 'aurora', label: 'Aurora', base: 'night', thumb: PIX + 'lake-0s.webp', fx: 'hue-rotate(128deg) saturate(1.38) brightness(1.04)' },
    { id: 'ocean', label: 'Ocean', base: 'alpine', thumb: PIX + 'lake-2s.webp', fx: 'hue-rotate(28deg) saturate(1.35) brightness(0.92)' },
    { id: 'sakura', label: 'Sakura', base: 'desert', thumb: PIX + 'desert-1s.webp', fx: 'hue-rotate(-38deg) saturate(1.22) brightness(1.02)' },
  ];

  const VISION_CATS = [
    { id: 'work', label: 'Work', icon: 'o-work.webp' },
    { id: 'body', label: 'Body', icon: 'o-body.webp' },
    { id: 'money', label: 'Money', icon: 'o-money.webp' },
    { id: 'home', label: 'Home', icon: 'o-home.webp' },
    { id: 'mind', label: 'Mind', icon: 'o-mind.webp' },
    { id: 'love', label: 'Love', icon: 'o-love.webp' },
    { id: 'family', label: 'Family', icon: 'o-family.webp' },
    { id: 'fun', label: 'Fun', icon: 'o-fun.webp' },
  ];

  const VIDEO_ROOMS = [
    'Room 1: Hook & Opening',
    'Room 2: Main A-Roll Setup',
    'Room 3: B-Roll & Demos',
    'Room 4: Voiceover & Audio',
    'Room 5: Edit & Pacing',
    'Room 6: Thumbnail & Publish',
  ];

  const LAUNCH_TOOLS = [
    { id: 'pyramid', name: 'Pyramid Build', desc: 'Map core offer, proof, and conversion stack' },
    { id: 'setup', name: 'Setup Checkup', desc: 'Verify environment, auth, domains & analytics' },
    { id: 'legal', name: 'Website Legal Check', desc: 'Privacy policy, terms, cookies & refunds' },
    { id: 'landing', name: 'Landing Page Nuclear', desc: 'Headline clarity, CTA above fold, mobile speed' },
    { id: 'ad', name: 'Ad Recorder', desc: 'Record 3 hook variants with crisp captions' },
    { id: 'launch', name: '3 Launch Skills', desc: 'Teaser post, launch day drop & follow-up DM' },
  ];

  const ICONS = {
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.3L19 10l-5.1 1.7L12 17l-1.9-5.3L5 10l5.1-1.7z"/></svg>',
    palette: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2a10 10 0 0 0 0 20 2 2 0 0 0 2-2v-1a2 2 0 0 1 2-2h1a5 5 0 0 0 5-5c0-5.5-4.5-10-10-10z"/></svg>',
    sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3 7 9 6 9-6"/></svg>',
    award: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="5"/><path d="M8.5 12.5 7 21l5-2.8L17 21l-1.5-8.5"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.8"/><rect x="14" y="3" width="7" height="7" rx="1.8"/><rect x="3" y="14" width="7" height="7" rx="1.8"/><rect x="14" y="14" width="7" height="7" rx="1.8"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H12v17H4.5A2.5 2.5 0 0 0 2 22V5.5zM22 5.5A2.5 2.5 0 0 0 19.5 3H12v17h7.5a2.5 2.5 0 0 1 2.5 2V5.5z"/></svg>',
    cloud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9z"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    chev: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  };

  const RT_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const MESS_WEEK = {
    Mon: {
      split: 'Push Day',
      bfEat: '4 slices bread + PB (plus 1–2 pre-gym = 5–6 total) + Plain Milk',
      bfAvoid: 'Skip rice bath, jam, butter & sugary Badam Milk',
      mmEat: 'Skipped (PB quota fulfilled around morning workout)',
      mmAvoid: 'Skip mid-morning PB bread on Monday',
      luEat: 'Double Dal Palak + Multigrain Sambar + Mixed Veg Dry + Curd, Salad, Rotis/Rice',
      luAvoid: 'Light on papad & pickle',
      snEat: 'Plain Milk + 2–3 spoons Muesli',
      snAvoid: 'Skip Bonda & Chilli Bajji',
      diEat: 'Rajma Masala + Double Dal + Sambar + Rotis + Fresh Fruit',
      diAvoid: 'Light on white rice',
      pm: '20–30m brisk night walk. Gentle cleanser + moisturizer. In bed by 11:00 PM.',
    },
    Tue: {
      split: 'Pull Day',
      bfEat: '3–4 Idly + extra Sambar + Chutney + Plain Milk',
      bfAvoid: 'Limit Vada to max 1; skip Badam Milk',
      mmEat: '1 slice bread + 1 tbsp Peanut Butter',
      mmAvoid: 'Skip sugary tea/coffee add-ins',
      luEat: 'Butter Paneer + Thondekai Channa Dry + Green Soppu Sambar + Curd, Salad, Rotis/Rice',
      luAvoid: 'Light on papad & pickle',
      snEat: 'Plain Milk + 2–3 spoons Muesli (small Bhelpuri optional)',
      snAvoid: 'Skip oily fried snacks (samosa/bonda) & Badam Milk',
      diEat: 'Dal Makhani + Alu Mutter (extra green peas) + Rotis + moderate Jeera Rice + Fruit',
      diAvoid: 'Light on white rice',
      pm: '20–30m brisk night walk. Gentle cleanser + moisturizer. In bed by 11:00 PM.',
    },
    Wed: {
      split: 'Legs & Core',
      special: 'Wednesday De-tan: 5-min Besan + Curd Face Mask',
      bfEat: 'Moderate Shavige Bath / Khara Bath + Chutney + Plain Milk',
      bfAvoid: 'Skip Bombay Mixture & Kesari',
      mmEat: '1 slice bread + 1 tbsp Peanut Butter',
      mmAvoid: 'Skip packaged snacks',
      luEat: 'Double Moong Dal Fry + Mixed Veg Sambar + Ladies Finger Aloo Fry + Curd, Salad, Rotis/Rice',
      luAvoid: 'Light on papad & pickle',
      snEat: 'Plain Milk + 2–3 spoons Muesli',
      snAvoid: 'Skip Maggi & instant noodles',
      diEat: 'Chhole Masala + Double Dal + Rasam + Rotis',
      diAvoid: 'Skip or max 1 spoon Kheer / Mohalva',
      pm: 'PM Skincare: 5-min Besan + Curd/Milk De-tan Mask, rinse & moisturize. Sleep by 11:00 PM.',
    },
    Thu: {
      split: 'Push Day',
      bfEat: 'Max 2 Puri + Aloo Sagu + Plain Milk (rely on 10:45 AM PB bread)',
      bfAvoid: 'Strictly skip Badam Milk; max 2 Puris',
      mmEat: '1 slice bread + 1 tbsp Peanut Butter',
      mmAvoid: 'Skip bakery items',
      luEat: 'Double Dal Tadka + Drumstick Sambar + Bottle Gourd/Beetroot Palya + extra Curd, Salad, Rotis',
      luAvoid: 'Light on papad & pickle',
      snEat: 'Plain Milk + 2–3 spoons Muesli',
      snAvoid: 'Skip ISKCON Cream Bun & Vada Pav',
      diEat: 'Double Dal + Sambar + moderate Malai Kofta/Navratna Kurma + Rotis + Banana',
      diAvoid: 'Light on white rice',
      pm: '20–30m brisk night walk. Gentle cleanser + moisturizer. In bed by 11:00 PM.',
    },
    Fri: {
      split: 'Pull Day',
      bfEat: '2–3 Set / Plain Dosa + Veg Sagu + Chutney + Plain Milk',
      bfAvoid: 'Strictly skip sugary Badam Milk',
      mmEat: '1 slice bread + 1 tbsp Peanut Butter',
      mmAvoid: 'Skip sugary biscuits',
      luEat: 'Heavy Meal Maker (soya) / Mattar Mushroom + Green Moong Palya + Radish Sambar + Curd, Salad, Rotis',
      luAvoid: 'Light on papad & pickle',
      snEat: 'Plain Milk + 2–3 spoons Muesli',
      snAvoid: 'Skip Veg Puff, Samosa & Cake',
      diEat: 'Palak Paneer + Double Dal + Rasam + Rotis',
      diAvoid: 'Skip or max 1 Gulab Jamun',
      pm: '20–30m brisk night walk. Gentle cleanser + moisturizer. In bed by 11:00 PM.',
    },
    Sat: {
      split: 'Legs & Core',
      bfEat: 'Prioritize Avalakki (poha) + Plain Milk',
      bfAvoid: 'Go lighter on buttery Pav Bhaji',
      mmEat: '1 slice bread + 1 tbsp Peanut Butter',
      mmAvoid: 'Skip chips & fried snacks',
      luEat: 'Heavy Black Channa Aloo Curry + double Veg Raita + Curd, Salad + moderate Veg Bread Pulav',
      luAvoid: 'Light on papad & pickle',
      snEat: 'Plain Milk + 2–3 spoons Muesli',
      snAvoid: 'Skip Chips / Bingo Truffle',
      diEat: 'Bisi Bele Bath or Rotis + Double Dal Tadka + Fruit',
      diAvoid: 'Light on Fried Rice',
      pm: '20–30m brisk night walk. Gentle cleanser + moisturizer. In bed by 11:00 PM.',
    },
    Sun: {
      split: 'Rest & Reset',
      special: 'Sunday Reset: 5-min Besan + Curd Mask + Change Pillowcase & Towel',
      bfEat: '1–2 Masala Dosa + Chutney + Plain Milk',
      bfAvoid: 'Strictly skip sugary Badam Milk',
      mmEat: '1 slice bread + 1 tbsp Peanut Butter',
      mmAvoid: 'Skip packaged snacks',
      luEat: 'Kadai Paneer + Aloo Channa + Dal Fry + Curd + Salad (2–3 Puri max; ice cream okay)',
      luAvoid: 'Light on papad & pickle',
      snEat: 'Plain Milk + 2–3 spoons Muesli',
      snAvoid: 'Skip packaged Biscuits',
      diEat: 'Moderate Biryani + generous Curd Rice + Dal + Banana',
      diAvoid: 'Light on extra white rice',
      pm: 'PM Skincare: 5-min Besan + Curd De-tan Mask + Fresh pillowcase & towel change! Sleep by 11:00 PM.',
    },
  };

  function getRoutineSlots(wk) {
    const g = MESS_WEEK[wk] || MESS_WEEK.Mon;
    const isSun = wk === 'Sun';
    const slots = [
      { id: 'wake', s: 360, e: isSun ? 540 : 415, time: isSun ? '8:30 – 9:00 AM' : '6:45 AM', cat: 'Routine', title: 'Wake Up & Hydration', desc: 'Drink 400–500 ml room temp water immediately. Brush teeth, splash water on face.', tip: 'Activates metabolism and rehydrates after sleep.' },
    ];
    if (!isSun) {
      slots.push({ id: 'preGym', s: 415, e: 435, time: '6:55 AM', cat: 'Diet', title: 'Pre-Gym Fuel', desc: wk === 'Mon' ? '1–2 slices bread + generous PB pre-gym (4 more post-gym).' : '1 slice bread + 1 generous tbsp peanut butter.', tip: 'Fast carbs + clean fats fuel lifting without crashes.' });
      slots.push({ id: 'gym', s: 435, e: 510, time: '07:15 – 08:25 AM', cat: 'Fitness', title: `${g.split} — Gym Session (70 min)`, desc: 'Hydrate with 2–3 cups water between sets. Focus on controlled form and progression.', tip: 'Stick to the time window; exercise list stays in your gym log.' });
    } else {
      slots.push({ id: 'gym', s: 1020, e: 1200, time: 'Evening', cat: 'Recovery', title: 'Active Recovery & Rest Day', desc: 'Full lifting rest. Brisk 20–30m evening campus walk + 3.5L+ hydration.', tip: 'Recovery drives muscle growth and lowers cortisol.' });
    }
    slots.push(
      { id: 'amSkin', s: 510, e: 535, time: '8:30 AM', cat: 'Skincare', title: isSun ? 'AM Skincare (No Shower)' : 'Shower & AM Skincare', desc: isSun ? 'Gentle face wash, light oil-free moisturizer, SPF 50 + weekly mask reset.' : 'Immediate bath/shower after gym, then AM skincare.', skin: 'Gentle face wash → oil-free moisturizer → broad-spectrum SPF 50 before stepping out.' },
      { id: 'bfast', s: 535, e: 570, time: '08:55 – 09:20 AM', cat: 'Diet', title: 'Mess Breakfast', desc: 'Replenishes glycogen and delivers post-workout amino acids.', eat: g.bfEat, avoid: g.bfAvoid },
      { id: 'mid', s: 645, e: 690, time: '10:45 AM', cat: 'Diet', title: 'Mid-Morning Fuel', desc: 'Steady calorie/protein bridge between breakfast and lunch.', eat: g.mmEat, avoid: g.mmAvoid },
      { id: 'lunch', s: 750, e: 855, time: '12:30 – 02:00 PM', cat: 'Diet', title: 'Mess Lunch', desc: 'Always grab fresh Curd, Salad, double Dal/Sambar + daily protein dish.', eat: g.luEat, avoid: g.luAvoid },
      { id: 'snack', s: 990, e: 1050, time: '04:30 – 05:15 PM', cat: 'Diet', title: 'Mess Evening Snack', desc: 'Clean evening energy; skips trans fats that store around the midsection.', eat: g.snEat, avoid: g.snAvoid },
      { id: 'dinner', s: 1200, e: 1260, time: '08:00 – 08:45 PM', cat: 'Diet', title: 'Mess Dinner', desc: 'Lean dinner for overnight recovery with fruit/potassium.', eat: g.diEat, avoid: g.diAvoid },
      { id: 'walk', s: 1260, e: 1320, time: '09:00 – 09:30 PM', cat: 'Fitness', title: 'Night Walk (20–30 min)', desc: 'Brisk post-dinner walk around hostel grounds or campus.', tip: 'Blunts glucose spikes and aids digestion & fat trimming.' },
      { id: 'pmSkin', s: 1350, e: 1410, time: '10:30 PM', cat: 'Skincare', title: wk === 'Wed' || wk === 'Sun' ? 'PM Skincare + De-tan Mask' : 'PM Skincare', desc: 'Cleanse off sweat/sunscreen & apply light moisturizer.', skin: g.pm },
      { id: 'sleep', s: 1410, e: 1440, time: '10:45 – 11:00 PM', cat: 'Recovery', title: 'Screens Off & Sleep (7.5h+)', desc: 'Phone away at 10:45 PM, asleep by 11:00 PM for 6:45 AM wake.', tip: 'Deep sleep maximizes growth hormone & skin repair.' }
    );
    return slots;
  }

  const BUILTIN_TRACKERS = [
    { key: 'water', name: 'Water', unit: 'glasses', step: 1, icon: 'w/l32.webp', defGoal: 8 },
    { key: 'sleep', name: 'Sleep', unit: 'hours', step: 0.5, icon: 'moon.webp', defGoal: 8 },
    { key: 'move', name: 'Move', unit: 'done', step: 1, icon: 'shoe.webp', defGoal: 1 },
    { key: 'read', name: 'Read', unit: 'pages', step: 5, icon: 'book.webp', defGoal: 20 },
    { key: 'save', name: 'Save', unit: 'dollars', step: 10, icon: 'jar.webp', defGoal: 10 },
    { key: 'mood', name: 'Mood', unit: '/ 5', step: 1, icon: 'mood3.webp', defGoal: 5 },
  ];

  const SYNC_SCRIPT = `// Paste into Google Sheet -> Extensions -> Apps Script
// Deploy -> Web App -> Execute as: Me -> Access: Anyone
const PROP = PropertiesService.getScriptProperties();
function doGet() {
  return ContentService.createTextOutput(PROP.getProperty('MY2027') || '{}')
    .setMimeType(ContentService.MimeType.JSON);
}
function doPost(e) {
  PROP.setProperty('MY2027', e.postData.contents || '{}');
  return ContentService.createTextOutput('{"ok":true}')
    .setMimeType(ContentService.MimeType.JSON);
}`;

  function defaultSettings() {
    return {
      tilt: 'subtle',        // 'off' | 'subtle' | 'deep'
      gyro: false,
      glass: 'crystal',      // 'crystal' | 'frosted' | 'obsidian'
      blur: 1.4,             // 0.5 -> 2.4 rem
      corners: 'rounded',    // 'sharp' | 'rounded' | 'pillow'
      rimGlow: true,
      perf: 'auto',          // 'full' | 'auto' | 'calm'
      textScale: 100,        // 92 | 100 | 110
      time24: false,
      showPace: true,
      showSplit: true,
      weekStart: 'mon',      // 'mon' | 'sun'
      autoScrollRoutine: true,
      autoCollapseDone: true,
      proteinGoal: 90,
      waterLiters: 3.5,
      sleepHours: 7.5,
      wakeLabel: '6:45 AM',
      sleepLabel: '11:00 PM',
      haptics: true,
      sound: false,
      soundVol: 0.72,
      soundTheme: 'glass',   // 'glass' | 'cozy' | 'crisp'
      music: false,
      musicVol: 0.72,
      musicTune: 'auto',     // 'auto' | 'alpine' | 'lofi' | 'sakura' | 'aurora' | 'zen'
      ambient: 'off',        // 'off' | 'rain' | 'wind' | 'brown'
      ambientVol: 0.50,
      pinEnabled: false,
      pinHash: '',
    };
  }

  function defaultPlus() {
    return {
      color: 'amber',
      world: 'night',
      customPhoto: '',
      lettering: 'sans',
      layout: 'default',
      showAll6: false,
      userName: '',
      userPhoto: '',
      geminiKey: '',
      dailyLetter: '',
      suggestedTop3: [],
      sundayEntries: [], // { date, score, streak, note }
      customTrackers: [], // { id, name, unit, goal, step, values: { [iso]: num } }
      cloudUrl: '',
      lastSyncAt: '',
      reminders: { enabled: false, morning: '08:00', evening: '22:00' },
      routineChecks: {}, // { [iso]: { wake: true, ... } }
      settings: defaultSettings(),
      fitness: {
        split: 'Push',
        coachNote: 'Hit top reps on every set before adding 2.5 kg.',
        prs: [
          { id: 'pr1', name: 'Bench Press', value: '60 kg x 8' },
          { id: 'pr2', name: '5K Run', value: '27:40' },
        ],
      },
      visionCards: [
        { id: 'v1', title: 'Peak Physique', caption: 'Train hard, fuel clean, recover deeply', cat: 'body', img: '' },
        { id: 'v2', title: 'Ship & Grow', caption: 'Focused daily output compounds all year', cat: 'work', img: '' },
      ],
      familyDraft: { to: 'Mom', occasion: 'Birthday', note: 'Grateful for your support every single day', text: '' },
      tvItems: [
        { id: 'tv1', name: 'Netflix', cost: 15, status: 'keep' },
        { id: 'tv2', name: 'Idle Streaming App', cost: 12, status: 'drop' },
      ],
      video: { title: 'My 2027 Launch Video', rooms: {}, hooks: ['Most people plan wrong. Here is the fix.'], script: '' },
      launchChecks: {},
      brief: {
        drafts: [
          { id: 'dr1', text: 'Follow up on key email reply', done: false },
          { id: 'dr2', text: 'Draft weekly scorecard note', done: false },
        ],
        waitingOn: [
          { id: 'wo1', who: 'Example contact', what: 'Confirm Friday timing', days: 2 },
        ],
      },
      letterOpenedDate: '',
    };
  }

  function loadPlus() {
    try {
      const saved = JSON.parse(localStorage.getItem(PLUS_KEY) || '{}');
      const merged = Object.assign(defaultPlus(), saved);
      merged.settings = Object.assign(defaultSettings(), saved.settings || {});
      return merged;
    } catch {
      return defaultPlus();
    }
  }

  let plus = loadPlus();
  const cfg = () => {
    if (!plus.settings || typeof plus.settings !== 'object') plus.settings = defaultSettings();
    return plus.settings;
  };

  function hashPin(pin) {
    let h = 2166136261;
    const str = `my27_salt_${pin}`;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }

  function hapticTap(ms = 12) {
    try {
      if (cfg().haptics && navigator.vibrate) navigator.vibrate(ms);
    } catch {}
  }

  function playChime() {
    if (window.My27Sound) window.My27Sound.play('check');
  }
  function playSfx(name, arg) {
    if (window.My27Sound) window.My27Sound.play(name, arg);
  }

  function fmtTimeStr(label, use24) {
    if (!use24) return label;
    return String(label).replace(/\b(\d{1,2}):(\d{2})\s*(AM|PM)?\b/gi, (_, hh, mm, ap) => {
      if (!ap) return `${hh.padStart(2, '0')}:${mm}`;
      let h = parseInt(hh, 10) % 12;
      if (ap.toUpperCase() === 'PM') h += 12;
      return `${String(h).padStart(2, '0')}:${mm}`;
    }).replace(/\s*(AM|PM)\b/gi, '');
  }

  function getStorageKB() {
    let bytes = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || '';
        bytes += (k.length + (localStorage.getItem(k) || '').length) * 2;
      }
    } catch {}
    return Math.round(bytes / 1024);
  }
  function savePlus() {
    try {
      localStorage.setItem(PLUS_KEY, JSON.stringify(plus));
    } catch {
      toast('Storage full — try a smaller photo.');
    }
  }

  function todayIso() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }

  function monthKey() {
    return todayIso().slice(0, 7);
  }

  // Locate and read the real My 2027 state from localStorage
  function getCoreKey() {
    try {
      const keys = Object.keys(localStorage).filter((k) =>
        /^my2027-(web|\d+)$/.test(k) && !k.endsWith('-unreadable')
      );
      if (keys.includes('my2027-web')) return 'my2027-web';
      if (keys.length) return keys[0];
    } catch {}
    return 'my2027-web';
  }

  function readCore() {
    try {
      const raw = localStorage.getItem(getCoreKey());
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function getRealSnapshot() {
    const S = readCore();
    const t = todayIso();
    const D = S && S.days ? S.days[t] || {} : {};
    const v = D.v || {};
    const scoreEl = document.querySelector('#score .dial b');
    const scoreDom = scoreEl ? parseInt(scoreEl.textContent || '0', 10) || 0 : 0;
    const score = typeof D.s === 'number' ? Math.round(D.s) : scoreDom;

    const stEl = document.getElementById('st');
    let streak = 0;
    if (stEl) {
      const streakRow = [...stEl.children].find((el) => /days in a row/i.test(el.textContent || ''));
      const b = streakRow && streakRow.querySelector('b');
      streak = b ? parseInt(b.textContent || '0', 10) || 0 : 0;
    }

    const water = Number(v.water || 0);
    const waterGoal = Number((S && S.goal && S.goal.water) || 8);
    const sleep = Number(v.sleep || 0);
    const moved = Boolean(v.move && v.move > 0);
    const read = Number(v.read || 0);
    const saved = Number(v.save || 0);
    const mood = v.mood != null ? Number(v.mood) : null;

    const lifeArr = (S && S.life && S.life[monthKey()]) || [];
    const lifeRated = lifeArr.filter((x) => Number(x) > 0).length;

    let milestonesDone = 0;
    let goalsDone = 0;
    let goalsTotal = 4;
    if (S && S.goals) {
      for (let i = 0; i < 4; i++) {
        const arr = S.goals[i] || [0, 0, 0, 0];
        const done = arr.filter(Boolean).length;
        milestonesDone += done;
        if (done >= 4) goalsDone++;
      }
    }

    const daysLogged = S && S.days ? Object.keys(S.days).filter((k) => (S.days[k].s || 0) > 0).length : 0;
    const top3Done = Array.isArray(D.t) ? D.t.filter(Boolean).length : 0;
    const top3Text = Array.isArray(D.x) ? D.x.filter(Boolean) : [];
    const climbDone = S && S.climb && Array.isArray(S.climb.done) ? S.climb.done.length : 0;

    return {
      score, streak, water, waterGoal, sleep, moved, read, saved, mood,
      lifeRated, milestonesDone, goalsDone, goalsTotal, daysLogged,
      top3Done, top3Text, climbDone, core: S,
    };
  }

  function getYearElapsedPct() {
    const now = new Date();
    const y = now.getFullYear();
    const start = new Date(y, 0, 1);
    const end = new Date(y + 1, 0, 1);
    return Math.min(100, Math.max(0, Math.round(((now - start) / (end - start)) * 100)));
  }

  const MEDAL_DEFS = [
    { id: 'm1', title: 'First Check-In', prog: (d) => `${Math.min(1, d.daysLogged)}/1 day`, ok: (d) => d.daysLogged >= 1 || d.score > 0 },
    { id: 'm2', title: 'Perfect 100', prog: (d) => `${d.score}/100`, ok: (d) => d.score >= 100 },
    { id: 'm3', title: 'Hydration Goal', prog: (d) => `${d.water}/${d.waterGoal}`, ok: (d) => d.water >= d.waterGoal },
    { id: 'm4', title: 'Rested 8h', prog: (d) => `${d.sleep || 0}/8 hrs`, ok: (d) => d.sleep >= 8 },
    { id: 'm5', title: 'Daily Mover', prog: (d) => d.moved ? 'Done' : '0/1', ok: (d) => d.moved },
    { id: 'm6', title: 'Top 3 Sweep', prog: (d) => `${d.top3Done}/3 tasks`, ok: (d) => d.top3Done >= 3 },
    { id: 'm7', title: '7-Day Streak', prog: (d) => `${d.streak}/7 days`, ok: (d) => d.streak >= 7 },
    { id: 'm8', title: '14-Day Streak', prog: (d) => `${d.streak}/14 days`, ok: (d) => d.streak >= 14 },
    { id: 'm9', title: '30-Day Streak', prog: (d) => `${d.streak}/30 days`, ok: (d) => d.streak >= 30 },
    { id: 'm10', title: 'Life Wheel 8/8', prog: (d) => `${d.lifeRated}/8 areas`, ok: (d) => d.lifeRated >= 8 },
    { id: 'm11', title: 'First Goal Won', prog: (d) => `${d.goalsDone}/1 goal`, ok: (d) => d.goalsDone >= 1 },
    { id: 'm12', title: '2027 Author', prog: () => plus.userName ? 'Signed' : 'Add name', ok: () => Boolean(plus.userName && plus.userName.trim()) },
  ];

  // Toast helper
  let toastTimer = null;
  function toast(msg) {
    let el = document.getElementById('ps-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'ps-toast';
      el.className = 'ps-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  // Apply 6 Accent Colors + #gr SVG gradient + 6 WebGL Worlds + Custom WebGL Photo + Serif + Layout
  function applyVisuals() {
    const a = ACCENTS.find((x) => x.id === plus.color) || ACCENTS[0];
    const rs = document.documentElement.style;
    rs.setProperty('--warm', a.warm);
    rs.setProperty('--hot', a.hot);
    rs.setProperty('--p-s0', a.s0);
    rs.setProperty('--p-s1', a.s1);
    rs.setProperty('--p-s2', a.s2);
    rs.setProperty('--p-glow', a.glow);
    rs.setProperty('--p-soft-glow', a.soft);
    rs.setProperty('--p-tint', a.tint);
    rs.setProperty('--p-hue', a.hue);
    rs.setProperty('--p-sat', a.sat);
    rs.setProperty('--p-bri', a.bri);

    // Update the actual SVG linearGradient #gr used by dial arcs & goal rings
    const stops = document.querySelectorAll('#gr stop');
    if (stops.length >= 3) {
      stops[0].setAttribute('stop-color', a.s0);
      stops[1].setAttribute('stop-color', a.s1);
      stops[2].setAttribute('stop-color', a.s2);
    }

    document.body.classList.toggle('plus-serif', plus.lettering === 'serif');

    if (plus.layout && plus.layout !== 'default') {
      document.body.setAttribute('data-plus-layout', plus.layout);
    } else {
      document.body.removeAttribute('data-plus-layout');
    }

    // Drive the REAL WebGL #sky engine!
    if (plus.customPhoto) {
      document.body.removeAttribute('data-plus-world');
      if (!window.__plusPhotoImg || window.__plusPhotoSrc !== plus.customPhoto) {
        const img = new Image();
        img.onload = () => {
          window.__plusPhotoImg = img;
          window.__plusPhotoSrc = plus.customPhoto;
          window.PHOTO = img;
          window.LOOK = 'photo';
        };
        img.src = plus.customPhoto;
      } else {
        window.PHOTO = window.__plusPhotoImg;
        window.LOOK = 'photo';
      }
    } else {
      const w = WORLDS.find((x) => x.id === plus.world) || WORLDS[0];
      if (w.fx) {
        document.body.setAttribute('data-plus-world', w.id);
      } else {
        document.body.removeAttribute('data-plus-world');
      }
      window.LOOK = w.base;
    }
    applySettings();
  }

  function applySettings() {
    const s = cfg();
    const rs = document.documentElement.style;
    const radMap = { sharp: '1rem', rounded: '1.75rem', pillow: '2.35rem' };
    rs.setProperty('--ps-radius', radMap[s.corners] || '1.75rem');
    rs.setProperty('--ps-blur', `${Math.max(0.45, Math.min(2.4, Number(s.blur) || 1.4)).toFixed(2)}rem`);
    rs.setProperty('--ps-text-scale', String((Number(s.textScale) || 100) / 100));

    document.body.setAttribute('data-ps-glass', s.glass || 'crystal');
    document.body.setAttribute('data-ps-corners', s.corners || 'rounded');
    document.body.setAttribute('data-ps-perf', s.perf || 'auto');
    document.body.setAttribute('data-ps-rim', s.rimGlow ? 'on' : 'off');
    document.body.setAttribute('data-ps-tilt', s.tilt || 'subtle');
    document.body.setAttribute('data-ps-scale', String(s.textScale || 100));

    if (s.gyro) startGyroTilt();
    else stopGyroTilt();
  }

  // Inject Goal Pace Badges ("Ahead" / "On track" / "Behind · X/wk") directly onto #goals .go .r
  function updateGoalPace() {
    const S = readCore();
    const rows = document.querySelectorAll('#goals .go .r');
    if (!cfg().showPace) {
      rows.forEach((row) => {
        const b = row.querySelector('.plus-pace');
        if (b) b.remove();
      });
      return;
    }
    if (!S || !S.goals) return;
    const nowD = new Date();
    const yearPct = getYearElapsedPct();
    // Target pace starts gently in Dec 2026
    const expectedPct = nowD.getFullYear() < 2027 ? 0 : yearPct;
    const end2027 = new Date(2027, 11, 31, 23, 59, 59);
    const wksLeft = Math.max(1, Math.ceil((end2027 - nowD) / (7 * 864e5)));

    rows.forEach((row, i) => {
      const arr = S.goals[i] || [0, 0, 0, 0];
      const doneSteps = arr.filter(Boolean).length;
      const pct = Math.round((doneSteps / 4) * 100);
      const stepsLeft = Math.max(0, 4 - doneSteps);
      const expectedSteps = Math.max(1, Math.round((expectedPct / 100) * 4));
      let badge = row.querySelector('.plus-pace');
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'plus-pace';
        row.appendChild(badge);
      }
      let nextCls = 'plus-pace behind';
      let nextTxt = 'Behind';
      let titleTxt = '';
      if (pct >= expectedPct + 10 || pct === 100) {
        nextCls = 'plus-pace ahead';
        nextTxt = pct === 100 ? 'Complete' : 'Ahead';
        titleTxt = pct === 100 ? 'Goal completed!' : `Ahead of ${expectedPct}% year pace`;
      } else if (pct >= expectedPct - 10) {
        nextCls = 'plus-pace track';
        nextTxt = 'On track';
        titleTxt = stepsLeft ? `${stepsLeft} step${stepsLeft > 1 ? 's' : ''} left across ~${wksLeft} wks` : 'Right on pace';
      } else {
        const behindSteps = Math.max(1, expectedSteps - doneSteps);
        const wkPerStep = Math.max(1, Math.floor(wksLeft / Math.max(1, stepsLeft)));
        nextTxt = `${behindSteps} behind · 1/${wkPerStep > 4 ? 'mo' : wkPerStep + 'w'}`;
        titleTxt = `${behindSteps} step${behindSteps > 1 ? 's' : ''} behind pace — finish 1 every ${wkPerStep} wk${wkPerStep > 1 ? 's' : ''} to hit 100% by Dec 31`;
      }
      if (badge.className !== nextCls) badge.className = nextCls;
      if (badge.textContent !== nextTxt) badge.textContent = nextTxt;
      if (titleTxt && badge.title !== titleTxt) badge.title = titleTxt;
    });
  }

  // Inline 6 Built-in + Custom Trackers Strip right on Today (#vDay) using native .g glass cards!
  function renderInlineTrackers() {
    const vDay = document.getElementById('vDay');
    if (!vDay) return;
    let strip = document.getElementById('plus-inline-strip');
    if (!strip) {
      strip = document.createElement('section');
      strip.id = 'plus-inline-strip';
      vDay.appendChild(strip);
    }
    if (!plus.showAll6 && !plus.customTrackers.length) {
      strip.hidden = true;
      strip.innerHTML = '';
      return;
    }
    const iso = todayIso();
    const S = readCore();
    const D = S && S.days ? S.days[iso] || {} : {};
    const vals = D.v || {};

    const builtinHtml = plus.showAll6
      ? BUILTIN_TRACKERS.map((bt) => {
          const val = Number(vals[bt.key] || 0);
          const goal = Number((S && S.goal && S.goal[bt.key]) || bt.defGoal);
          const pct = Math.min(100, Math.round((val / Math.max(1, goal)) * 100));
          const ic = bt.key === 'mood' ? `mood${Math.min(4, Math.max(0, Math.round(val ? val - 1 : 2)))}.webp` : bt.icon;
          return `<div class="g no plus-tcard">
            <div class="plus-tcard-head">
              <span style="display:flex;align-items:center;gap:.4rem;"><img src="${PIX}${ic}" alt=""><span class="plus-tcard-title">${esc(bt.name)}</span></span>
              <span style="font-size:.74rem;color:rgba(255,255,255,.65);">${pct}%</span>
            </div>
            <div class="plus-tcard-num">${val}<small>/ ${goal} ${esc(bt.unit)}</small></div>
            <div class="plus-bar"><i style="width:${pct}%"></i></div>
            <div class="plus-tcard-btns">
              <button type="button" data-btkey="${bt.key}" data-btstep="-${bt.step}" aria-label="Decrease ${esc(bt.name)}">−</button>
              <button type="button" class="add" data-btkey="${bt.key}" data-btstep="${bt.step}" aria-label="Increase ${esc(bt.name)}">+${bt.step}</button>
            </div>
          </div>`;
        }).join('')
      : '';

    const customHtml = plus.customTrackers
      .map((tr, i) => {
        const val = Number((tr.values && tr.values[iso]) || 0);
        const pct = Math.min(100, Math.round((val / Math.max(1, tr.goal)) * 100));
        return `<div class="g no plus-tcard">
          <div class="plus-tcard-head">
            <span class="plus-tcard-title">${esc(tr.name)}</span>
            <span style="font-size:.76rem;color:rgba(255,255,255,.65);">${pct}%</span>
          </div>
          <div class="plus-tcard-num">${val}<small>/ ${tr.goal} ${esc(tr.unit || '')}</small></div>
          <div class="plus-bar"><i style="width:${pct}%"></i></div>
          <div class="plus-tcard-btns">
            <button type="button" data-itdec="${i}" aria-label="Decrease ${esc(tr.name)}">−</button>
            <button type="button" class="add" data-itinc="${i}" aria-label="Add ${esc(tr.name)}">+${tr.step || 1}</button>
          </div>
        </div>`;
      })
      .join('');

    strip.hidden = false;
    strip.innerHTML = builtinHtml + customHtml;

    strip.querySelectorAll('[data-btkey]').forEach((b) => {
      b.onclick = () => {
        const k = b.dataset.btkey;
        const delta = parseFloat(b.dataset.btstep);
        const key = getCoreKey();
        const cur = readCore();
        if (!cur) return;
        cur.days = cur.days || {};
        cur.days[iso] = cur.days[iso] || { h: {}, t: [0, 0, 0], x: ['', '', ''], v: {} };
        cur.days[iso].v = cur.days[iso].v || {};
        const prev = Number(cur.days[iso].v[k] || 0);
        const max = k === 'mood' ? 5 : k === 'move' ? 1 : 100000;
        cur.days[iso].v[k] = Math.min(max, Math.max(0, Number((prev + delta).toFixed(1))));
        delete cur.days[iso].s;
        localStorage.setItem(key, JSON.stringify(cur));
        renderInlineTrackers();
        toast(`${k[0].toUpperCase() + k.slice(1)} updated — refresh to sync ring.`);
      };
    });

    strip.querySelectorAll('[data-itinc]').forEach((b) => {
      b.onclick = () => {
        const tr = plus.customTrackers[Number(b.dataset.itinc)];
        tr.values = tr.values || {};
        tr.values[iso] = Number(tr.values[iso] || 0) + (Number(tr.step) || 1);
        savePlus();
        renderInlineTrackers();
      };
    });
    strip.querySelectorAll('[data-itdec]').forEach((b) => {
      b.onclick = () => {
        const t = plus.customTrackers[Number(b.dataset.itdec)];
        t.values = t.values || {};
        t.values[iso] = Math.max(0, Number(t.values[iso] || 0) - (Number(t.step) || 1));
        savePlus();
        renderInlineTrackers();
      };
    });
  }

  // Repurpose Header #pls into native Plus Studio trigger & #popb into 3D Pop-Up Book!
  function hookNativeChrome() {
    const pls = document.getElementById('pls');
    if (pls && !pls.dataset.plusHooked) {
      pls.dataset.plusHooked = '1';
      pls.removeAttribute('href');
      pls.removeAttribute('target');
      pls.classList.add('plus-native-trigger');
      if (new Date().getDay() === 0) pls.classList.add('has-sunday-dot');
      pls.innerHTML = `${ICONS.spark}<span>Plus &amp; Club</span>`;
      pls.onclick = (e) => {
        e.preventDefault();
        openStudio(new Date().getDay() === 0 ? 'letter' : 'look');
      };
    }

    const popb = document.getElementById('popb');
    if (popb && !popb.dataset.plusHooked) {
      popb.dataset.plusHooked = '1';
      popb.removeAttribute('href');
      popb.style.cursor = 'pointer';
      popb.onclick = (e) => {
        e.preventDefault();
        openPopUpBook();
      };
    }

    // Add single Settings shortcut inside #mo (••• menu) pointing to the ONE full-page Settings!
    const mo = document.getElementById('mo');
    if (mo && !mo.querySelector('#ps-open-settings')) {
      const sb = document.createElement('button');
      sb.id = 'ps-open-settings';
      sb.className = 'end';
      sb.textContent = 'Settings & Profile';
      sb.onclick = () => {
        mo.hidden = true;
        const more = document.getElementById('more');
        if (more) more.setAttribute('aria-expanded', 'false');
        if (typeof window.openSettingsPage === 'function') window.openSettingsPage();
      };
      const mine = mo.querySelector('#mine');
      if (mine) mo.insertBefore(sb, mine);
      else mo.appendChild(sb);
    }

    // Unified Backup / Restore (intercept capture phase so both Core + Plus save together!)
    const bk = document.getElementById('bk');
    if (bk && !bk.dataset.plusHooked) {
      bk.dataset.plusHooked = '1';
      bk.addEventListener(
        'click',
        (e) => {
          e.preventDefault();
          e.stopImmediatePropagation();
          const coreKey = getCoreKey();
          const coreData = readCore();
          const payload = {
            __bundle: 'my2027-plus-v2',
            coreKey,
            core: coreData,
            plus,
            exportedAt: new Date().toISOString(),
          };
          const a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
          a.download = `my-2027-full-backup-${todayIso()}.json`;
          a.click();
          toast('Full backup saved (Planner + Plus + Club).');
        },
        true
      );
    }

    const fl = document.getElementById('fl');
    if (fl && !fl.dataset.plusHooked) {
      fl.dataset.plusHooked = '1';
      fl.addEventListener(
        'change',
        async (e) => {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          try {
            const parsed = JSON.parse(await file.text());
            if (parsed && parsed.__bundle === 'my2027-plus-v2') {
              e.stopImmediatePropagation();
              if (parsed.core) {
                localStorage.setItem(parsed.coreKey || getCoreKey(), JSON.stringify(parsed.core));
              }
              if (parsed.plus) {
                plus = Object.assign(defaultPlus(), parsed.plus);
                savePlus();
              }
              toast('Full backup restored — reloading...');
              setTimeout(() => location.reload(), 450);
            }
          } catch {}
        },
        true
      );
    }
  }

  // Modal Shell Helper (exact .g glassmorphic sheet)
  function ensureBackdrop(id) {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement('div');
      el.id = id;
      el.className = 'ps-backdrop';
      el.onclick = (e) => {
        if (e.target === el) closeBackdrop(id);
      };
      document.body.appendChild(el);
    }
    document.body.classList.add('ps-modal-open');
    return el;
  }

  function closeBackdrop(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
    if (!document.querySelector('.ps-backdrop.open')) {
      document.body.classList.remove('ps-modal-open');
    }
  }

  // ============ PLUS STUDIO SHEET ============
  let activeTab = 'look';
  let activeClub = 'fitness';
  let visionCatFilter = 'all';
  let familyThemeId = 'midnight';

  const FAMILY_THEMES = [
    { id: 'midnight', label: 'Midnight Gold', bg0: '#0f1734', bg1: '#2b1e3d', border: 'rgba(255,214,154,0.52)', text: '#fff5e4', accent: '#ffb347' },
    { id: 'rose', label: 'Rose Sunset', bg0: '#35122b', bg1: '#692544', border: 'rgba(255,196,216,0.5)', text: '#fff1f5', accent: '#ff96b8' },
    { id: 'alpine', label: 'Alpine Emerald', bg0: '#0b2524', bg1: '#16453e', border: 'rgba(154,242,216,0.48)', text: '#edfff9', accent: '#6ee7b7' },
    { id: 'ivory', label: 'Ivory Classic', bg0: '#fdf7eb', bg1: '#f0e2c9', border: 'rgba(148,104,48,0.45)', text: '#2f2114', accent: '#b45309' },
  ];

  const BRIEF_HELPERS = [
    { id: 'bh_morning', title: 'Morning Brief', desc: 'Pick top 3 from calendar & notes', prompt: 'Write a calm morning brief with 3 non-negotiable priorities for today, calling out any schedule conflicts or overdue goals.' },
    { id: 'bh_inbox', title: 'Inbox Triage', desc: 'Sort into Reply Today / Week / Drop', prompt: 'Sort these saved emails into: (1) Reply today, (2) This week, (3) No reply needed, (4) Watch out. Draft crisp replies in my voice.' },
    { id: 'bh_followup', title: 'Follow-Up Nudge', desc: 'Short honest bump for quiet threads', prompt: 'Draft a polite, 2-sentence follow-up nudge for someone I have been waiting on. Keep it warm, direct, and easy to reply to.' },
    { id: 'bh_proposal', title: 'Proposal Draft', desc: '2–3 priced options from call notes', prompt: 'Turn these call notes into a clear, priced proposal with 3 options (Essential, Recommended, Full), timeline, and next step.' },
    { id: 'bh_scorecard', title: 'Weekly Scorecard', desc: '5–15 key numbers & off-track flags', prompt: 'Review my weekly numbers and output a scorecard flagging anything off track, plus ONE concrete fix for next week.' },
    { id: 'bh_offer', title: 'Offer Review', desc: 'Pressure-test value stack & guarantee', prompt: 'Audit my offer: target buyer, clear outcome, value stack, honest urgency, and guarantee. Give me 1 test to run this week.' },
    { id: 'bh_subs', title: 'Recurring Charges Audit', desc: 'Spot unused subs & free swaps', prompt: 'From this CSV of bank charges, list every recurring subscription with monthly and yearly totals, and suggest free replacements.' },
    { id: 'bh_repurpose', title: '1-to-Many Repurposer', desc: 'Turn 1 idea into posts + script', prompt: 'Turn this single idea into: 3 short social posts, 1 newsletter paragraph, 1 30-second video script, and 5 punchy headlines.' },
  ];

  function openStudio(tabName) {
    activeTab = tabName || 'look';
    const bd = ensureBackdrop('ps-studio');
    bd.innerHTML = `<div class="g no ps-sheet" role="dialog" aria-modal="true" aria-label="Plus and Club Studio">
      <div class="ps-head">
        <div class="ps-brand">
          <h2>My 2027</h2>
          <span class="ps-badge">Plus &amp; Club</span>
        </div>
        <button type="button" class="ps-close" id="ps-x" aria-label="Close">&times;</button>
      </div>
      <div class="ps-tabs" role="tablist">
        <button type="button" class="ps-tab" data-pst="look">${ICONS.palette}<span>Look</span></button>
        <button type="button" class="ps-tab" data-pst="brief">${ICONS.grid}<span>Brief OS</span></button>
        <button type="button" class="ps-tab" data-pst="letter">${ICONS.mail}<span>Day Letter</span></button>
        <button type="button" class="ps-tab" data-pst="trackers">${ICONS.sliders}<span>Trackers</span></button>
        <button type="button" class="ps-tab" data-pst="medals">${ICONS.award}<span>12 Medals</span></button>
        <button type="button" class="ps-tab" data-pst="club">${ICONS.grid}<span>Club Suite</span></button>
        <button type="button" class="ps-tab" data-pst="sync">${ICONS.cloud}<span>Sync</span></button>
      </div>
      <div class="ps-body" id="ps-body"></div>
    </div>`;

    bd.querySelector('#ps-x').onclick = () => closeBackdrop('ps-studio');
    bd.querySelectorAll('[data-pst]').forEach((b) => {
      b.onclick = () => {
        activeTab = b.dataset.pst;
        renderStudioBody();
      };
    });

    renderStudioBody();
    requestAnimationFrame(() => bd.classList.add('open'));
  }

  function renderStudioBody() {
    const bd = document.getElementById('ps-studio');
    if (!bd) return;
    bd.querySelectorAll('[data-pst]').forEach((b) => b.classList.toggle('active', b.dataset.pst === activeTab));
    const body = bd.querySelector('#ps-body');
    const snap = getRealSnapshot();

    if (activeTab === 'look') renderLookTab(body);
    else if (activeTab === 'brief') renderBriefTab(body, snap);
    else if (activeTab === 'trackers') renderTrackersTab(body);
    else if (activeTab === 'letter') renderLetterTab(body, snap);
    else if (activeTab === 'medals') renderMedalsTab(body, snap);
    else if (activeTab === 'club') renderClubTab(body);
    else if (activeTab === 'sync') renderSyncTab(body);
    else if (activeTab === 'settings') renderSettingsTab(body, snap);
  }

  function getBriefState() {
    if (!plus.brief || typeof plus.brief !== 'object') {
      plus.brief = { drafts: [], waitingOn: [] };
    }
    plus.brief.drafts = Array.isArray(plus.brief.drafts) ? plus.brief.drafts : [];
    plus.brief.waitingOn = Array.isArray(plus.brief.waitingOn) ? plus.brief.waitingOn : [];
    return plus.brief;
  }

  function getDisplayName() {
    try {
      const prof = JSON.parse(localStorage.getItem('my_2027_profile_v1') || '{}');
      return String(prof.name || plus.userName || '').trim();
    } catch { return String(plus.userName || '').trim(); }
  }

  function renderBriefTab(body, snap) {
    const br = getBriefState();
    const openDrafts = br.drafts.filter((d) => !d.done).length;
    const waitCnt = br.waitingOn.length;
    const memCnt = (snap.top3Text?.length || 0) + (plus.sundayEntries?.length || 0) + (plus.visionCards?.length || 0) + (plus.customTrackers?.length || 0);
    const todaySlots = (() => { try { return getRoutineSlots(new Date().getDay()).slice(0, 4); } catch { return []; } })();
    const S = readCore();
    const behindGoals = (S?.plan?.goals || []).map(([n], i) => {
      const done = (S?.goals?.[i] || []).filter(Boolean).length;
      return done < 4 ? `${n} (${done}/4)` : '';
    }).filter(Boolean).slice(0, 2);
    const name = getDisplayName() || 'there';

    body.innerHTML = `
      <div class="bo-stats">
        <div class="bo-stat"><small>Drafts waiting</small><b class="is-green">${openDrafts}</b><span>You send — nothing goes out alone</span></div>
        <div class="bo-stat"><small>Waiting on</small><b>${waitCnt}</b><span>${waitCnt ? 'Oldest: ' + Math.max(...br.waitingOn.map((w) => Number(w.days) || 0)) + 'd' : 'Inbox clear'}</span></div>
        <div class="bo-stat"><small>In memory</small><b>${memCnt}</b><span>Saved offline in this browser</span></div>
      </div>

      <div class="ps-card bo-brief-card">
        <div class="ps-card-head">
          <div>
            <h3>Today's brief · ${esc(new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }))}</h3>
            <span class="ps-sub">Good day, ${esc(name)}. Score ${snap.score}/100 · ${snap.streak}d streak</span>
          </div>
          <button type="button" class="ps-btn accent" id="bo-open-letter">Open Wax-Seal Letter</button>
        </div>
        <div class="bo-grid-2">
          <div class="bo-box">
            <strong>Top 3 priorities</strong>
            ${(snap.top3Text && snap.top3Text.length ? snap.top3Text : ['Pick your 3 priorities in Day Letter']).map((t, i) => `<div class="bo-line"><em>${i + 1}</em><span>${esc(t)}</span></div>`).join('')}
          </div>
          <div class="bo-box">
            <strong>Calendar &amp; routine today</strong>
            ${todaySlots.length ? todaySlots.map((sl) => `<div class="bo-line"><em class="tm">${esc(sl.time || sl.t || '•')}</em><span>${esc(sl.title || sl.n || '')}</span></div>`).join('') : '<div class="ps-sub">No routine blocks set yet.</div>'}
          </div>
        </div>
        ${behindGoals.length ? `<div class="bo-alert">Active 2027 goals needing focus: <strong>${esc(behindGoals.join(' · '))}</strong></div>` : ''}
      </div>

      <div class="bo-grid-2">
        <div class="ps-card">
          <div class="ps-card-head"><h3>Drafts waiting</h3><span class="ps-badge">${openDrafts} open</span></div>
          <div class="ps-row">
            <input id="bo-dr-in" class="ps-input" style="flex:1;" placeholder="Add draft to review...">
            <button type="button" class="ps-btn primary" id="bo-dr-add">+</button>
          </div>
          <div class="bo-list">
            ${br.drafts.map((d, i) => `<div class="ps-list-row ${d.done ? 'bo-done' : ''}">
              <label style="display:flex;align-items:center;gap:.45rem;flex:1;cursor:pointer;">
                <input type="checkbox" data-bdr="${i}" ${d.done ? 'checked' : ''}>
                <span style="font-size:.82rem;">${esc(d.text)}</span>
              </label>
              <button type="button" class="ps-btn" style="padding:.15rem .45rem;" data-bdrdel="${i}">×</button>
            </div>`).join('') || '<span class="ps-sub">No drafts waiting.</span>'}
          </div>
        </div>

        <div class="ps-card">
          <div class="ps-card-head"><h3>Waiting on</h3><span class="ps-badge">${waitCnt}</span></div>
          <div class="ps-row">
            <input id="bo-wo-who" class="ps-input" style="flex:1;" placeholder="Who">
            <input id="bo-wo-what" class="ps-input" style="flex:1.4;" placeholder="For what">
            <button type="button" class="ps-btn primary" id="bo-wo-add">+</button>
          </div>
          <div class="bo-list">
            ${br.waitingOn.map((w, i) => `<div class="ps-list-row">
              <div style="flex:1;min-width:0;"><strong style="font-size:.82rem;">${esc(w.who)}</strong><div class="ps-sub">${esc(w.what)} · ${Number(w.days) || 0}d</div></div>
              <button type="button" class="ps-btn accent" style="padding:.22rem .5rem;font-size:.72rem;" data-bonudge="${i}">Nudge</button>
              <button type="button" class="ps-btn" style="padding:.15rem .45rem;" data-bwodel="${i}">×</button>
            </div>`).join('') || '<span class="ps-sub">Nobody holding you up!</span>'}
          </div>
        </div>
      </div>

      <div class="ps-card">
        <div class="ps-card-head">
          <h3>Business Pack Helpers</h3>
          <span class="ps-sub">8 one-tap Claude prompts — zero API keys needed</span>
        </div>
        <div class="bo-helpers">
          ${BRIEF_HELPERS.map((h) => `<button type="button" class="bo-helper" data-bh="${h.id}">
            <strong>${esc(h.title)}</strong>
            <span>${esc(h.desc)}</span>
            <em>Copy prompt →</em>
          </button>`).join('')}
        </div>
      </div>`;

    body.querySelector('#bo-open-letter').onclick = () => {
      activeTab = 'letter';
      plus.letterOpenedDate = '';
      renderStudioBody();
    };
    body.querySelector('#bo-dr-add').onclick = () => {
      const t = body.querySelector('#bo-dr-in').value.trim();
      if (!t) return;
      br.drafts.unshift({ id: 'dr_' + Date.now(), text: t, done: false });
      savePlus(); renderBriefTab(body, snap);
    };
    body.querySelectorAll('[data-bdr]').forEach((cb) => {
      cb.onchange = () => { br.drafts[Number(cb.dataset.bdr)].done = cb.checked; savePlus(); renderBriefTab(body, snap); };
    });
    body.querySelectorAll('[data-bdrdel]').forEach((b) => {
      b.onclick = () => { br.drafts.splice(Number(b.dataset.bdrdel), 1); savePlus(); renderBriefTab(body, snap); };
    });
    body.querySelector('#bo-wo-add').onclick = () => {
      const who = body.querySelector('#bo-wo-who').value.trim();
      const what = body.querySelector('#bo-wo-what').value.trim();
      if (!who) return;
      br.waitingOn.unshift({ id: 'wo_' + Date.now(), who, what: what || 'Reply pending', days: 0 });
      savePlus(); renderBriefTab(body, snap);
    };
    body.querySelectorAll('[data-bonudge]').forEach((b) => {
      b.onclick = () => {
        const w = br.waitingOn[Number(b.dataset.bonudge)];
        const prompt = `Draft a short, friendly 2-sentence follow-up note to ${w.who} about "${w.what}". No fluff.`;
        navigator.clipboard?.writeText(prompt).then(() => toast('Nudge prompt copied for Claude!'), () => toast('Copy failed'));
      };
    });
    body.querySelectorAll('[data-bwodel]').forEach((b) => {
      b.onclick = () => { br.waitingOn.splice(Number(b.dataset.bwodel), 1); savePlus(); renderBriefTab(body, snap); };
    });
    body.querySelectorAll('[data-bh]').forEach((b) => {
      b.onclick = () => {
        const h = BRIEF_HELPERS.find((x) => x.id === b.dataset.bh);
        if (!h) return;
        navigator.clipboard?.writeText(h.prompt).then(() => toast(`${h.title} prompt copied!`), () => toast('Copy failed'));
        playSfx('tick');
      };
    });
  }

  function renderLookTab(body) {
    body.innerHTML = `
      <div class="ps-card">
        <div class="ps-card-head">
          <h3>Accent color</h3>
          <span class="ps-sub">Recolors rings, arcs, beads &amp; highlights</span>
        </div>
        <div class="ps-swatches">
          ${ACCENTS.map(
            (c) => `<button type="button" class="ps-swatch ${plus.color === c.id ? 'active' : ''}" data-acc="${c.id}" style="--sw0:${c.s0};--sw1:${c.s1};--sw2:${c.s2};--sw-glow:${c.glow}">
              <span class="ps-orb"></span>
              <span>${c.name}</span>
            </button>`
          ).join('')}
        </div>
      </div>

      <div class="ps-card">
        <div class="ps-card-head">
          <h3>World &amp; your photo</h3>
          <span class="ps-sub">Brightens live inside WebGL as your score rises</span>
        </div>
        <div class="ps-worlds">
          ${WORLDS.map(
            (w) => `<button type="button" class="ps-world ${!plus.customPhoto && plus.world === w.id ? 'active' : ''}" data-world="${w.id}">
              <div class="ps-world-img" style="background-image:url(${w.thumb});${w.fx ? 'filter:' + w.fx : ''}"></div>
              <span>${w.label}</span>
            </button>`
          ).join('')}
        </div>
        <div class="ps-row" style="margin-top:.25rem;">
          <label class="ps-btn primary" style="cursor:pointer;">
            Upload your own photo
            <input type="file" accept="image/*" id="ps-bg-file" hidden>
          </label>
          ${plus.customPhoto ? '<button type="button" class="ps-btn" id="ps-bg-clear">Use scenic world</button>' : ''}
        </div>
      </div>

      <div class="ps-grid-2">
        <div class="ps-card">
          <h3>Lettering style</h3>
          <div class="ps-row">
            <button type="button" class="ps-btn ${plus.lettering === 'sans' ? 'active' : ''}" data-font="sans">Clean Sans</button>
            <button type="button" class="ps-btn ${plus.lettering === 'serif' ? 'active' : ''}" data-font="serif">Editorial Serif</button>
          </div>
        </div>
        <div class="ps-card">
          <h3>Layout order</h3>
          <div class="ps-row">
            <button type="button" class="ps-btn ${plus.layout === 'default' ? 'active' : ''}" data-lay="default">Default</button>
            <button type="button" class="ps-btn ${plus.layout === 'tasks-left' ? 'active' : ''}" data-lay="tasks-left">Goals First</button>
            <button type="button" class="ps-btn ${plus.layout === 'mirror' ? 'active' : ''}" data-lay="mirror">Focus Right</button>
          </div>
        </div>
      </div>`;

    body.querySelectorAll('[data-acc]').forEach((b) => {
      b.onclick = () => {
        plus.color = b.dataset.acc;
        savePlus();
        applyVisuals();
        renderLookTab(body);
      };
    });
    body.querySelectorAll('[data-world]').forEach((b) => {
      b.onclick = () => {
        plus.customPhoto = '';
        plus.world = b.dataset.world;
        savePlus();
        applyVisuals();
        renderLookTab(body);
      };
    });
    body.querySelector('#ps-bg-file').onchange = (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        plus.customPhoto = String(r.result);
        savePlus();
        applyVisuals();
        renderLookTab(body);
        toast('Photo applied to live sky shader.');
      };
      r.readAsDataURL(f);
    };
    const clr = body.querySelector('#ps-bg-clear');
    if (clr) {
      clr.onclick = () => {
        plus.customPhoto = '';
        savePlus();
        applyVisuals();
        renderLookTab(body);
      };
    }
    body.querySelectorAll('[data-font]').forEach((b) => {
      b.onclick = () => {
        plus.lettering = b.dataset.font;
        savePlus();
        applyVisuals();
        renderLookTab(body);
      };
    });
    body.querySelectorAll('[data-lay]').forEach((b) => {
      b.onclick = () => {
        plus.layout = b.dataset.lay;
        savePlus();
        applyVisuals();
        renderLookTab(body);
      };
    });
  }

  function renderTrackersTab(body) {
    const iso = todayIso();
    body.innerHTML = `
      <div class="ps-card">
        <div class="ps-card-head">
          <div>
            <h3>Show all 6 trackers on Today</h3>
            <span class="ps-sub">Display Water, Sleep, Move, Read, Save &amp; Mood together below the main cards</span>
          </div>
          <button type="button" class="ps-btn ${plus.showAll6 ? 'accent' : ''}" id="tr-all6">${plus.showAll6 ? 'Showing all 6' : 'Show all 6'}</button>
        </div>
      </div>

      <div class="ps-card">
        <div class="ps-card-head">
          <h3>Make your own tracker</h3>
          <span class="ps-sub">Shows directly on your Today screen as glass cards</span>
        </div>
        <div class="ps-grid-3">
          <input id="tr-name" class="ps-input" placeholder="Name (e.g. Protein, Steps)">
          <input id="tr-unit" class="ps-input" placeholder="Unit (e.g. g, k, mins)">
          <input id="tr-goal" type="number" class="ps-input" placeholder="Daily goal (e.g. 100)">
        </div>
        <div class="ps-row">
          <input id="tr-step" type="number" class="ps-input" style="max-width:9rem;" placeholder="Step (+1)" value="1">
          <button type="button" class="ps-btn accent" id="tr-add">Add tracker</button>
        </div>
      </div>

      <div class="ps-grid-2">
        ${plus.customTrackers
          .map((t, i) => {
            const val = Number((t.values && t.values[iso]) || 0);
            const pct = Math.min(100, Math.round((val / Math.max(1, t.goal)) * 100));
            return `<div class="ps-card">
              <div class="ps-card-head">
                <h3>${esc(t.name)}</h3>
                <button type="button" class="ps-btn" style="padding:.25rem .6rem;" data-trdel="${i}">Remove</button>
              </div>
              <div class="plus-tcard-num">${val}<small>/ ${t.goal} ${esc(t.unit || '')}</small></div>
              <div class="plus-bar"><i style="width:${pct}%"></i></div>
              <div class="ps-row">
                <button type="button" class="ps-btn" data-trdec="${i}">−${t.step || 1}</button>
                <button type="button" class="ps-btn primary" data-trinc="${i}">+${t.step || 1}</button>
              </div>
            </div>`;
          })
          .join('') || '<div class="ps-card"><span class="ps-sub">No custom trackers yet. Add one above and it appears automatically on Today.</span></div>'}
      </div>`;

    body.querySelector('#tr-all6').onclick = () => {
      plus.showAll6 = !plus.showAll6;
      savePlus();
      renderInlineTrackers();
      renderTrackersTab(body);
    };

    body.querySelector('#tr-add').onclick = () => {
      const name = body.querySelector('#tr-name').value.trim();
      if (!name) return;
      const unit = body.querySelector('#tr-unit').value.trim();
      const goal = Math.max(1, Number(body.querySelector('#tr-goal').value) || 10);
      const step = Math.max(1, Number(body.querySelector('#tr-step').value) || 1);
      plus.customTrackers.push({ id: 'tr_' + Date.now(), name, unit, goal, step, values: {} });
      savePlus();
      renderInlineTrackers();
      renderTrackersTab(body);
      toast(`${name} added to Today.`);
    };
    body.querySelectorAll('[data-trinc]').forEach((b) => {
      b.onclick = () => {
        const t = plus.customTrackers[Number(b.dataset.trinc)];
        t.values = t.values || {};
        t.values[iso] = Number(t.values[iso] || 0) + (Number(t.step) || 1);
        savePlus();
        renderInlineTrackers();
        renderTrackersTab(body);
      };
    });
    body.querySelectorAll('[data-trdec]').forEach((b) => {
      b.onclick = () => {
        const t = plus.customTrackers[Number(b.dataset.trdec)];
        t.values = t.values || {};
        t.values[iso] = Math.max(0, Number(t.values[iso] || 0) - (Number(t.step) || 1));
        savePlus();
        renderInlineTrackers();
        renderTrackersTab(body);
      };
    });
    body.querySelectorAll('[data-trdel]').forEach((b) => {
      b.onclick = () => {
        plus.customTrackers.splice(Number(b.dataset.trdel), 1);
        savePlus();
        renderInlineTrackers();
        renderTrackersTab(body);
      };
    });
  }

  function renderLetterTab(body, snap) {
    const yearPct = getYearElapsedPct();
    const tIso = todayIso();
    const isOpened = plus.letterOpenedDate === tIso;
    const name = getDisplayName() || 'there';
    const picks = (plus.suggestedTop3 && plus.suggestedTop3.length === 3)
      ? plus.suggestedTop3
      : (snap.top3Text && snap.top3Text.length === 3 ? snap.top3Text : ['Finish your highest-leverage task first', 'Hit your water goal & move 30 minutes', 'Plan tomorrow’s Top 3 before bed']);
    const todaySlots = (() => { try { return getRoutineSlots(new Date().getDay()).slice(0, 3); } catch { return []; } })();
    const S = readCore();
    const behindGoals = (S?.plan?.goals || []).map(([n], i) => {
      const done = (S?.goals?.[i] || []).filter(Boolean).length;
      return done < 4 ? `${n} (${done}/4 steps)` : '';
    }).filter(Boolean).slice(0, 2);

    body.innerHTML = `
      <div class="ps-card">
        <div class="ps-card-head">
          <h3>Morning letter &amp; 3 things to do first</h3>
          <button type="button" class="ps-btn" id="lt-reseal" style="padding:.24rem .62rem;font-size:.76rem;">${isOpened ? 'Fold envelope' : 'Sealed'}</button>
        </div>

        ${!isOpened ? `
          <div class="wax-stage">
            <div class="wax-env" id="wax-env">
              <div class="wax-flap"></div>
              <div class="wax-body">
                <span class="wax-to">For ${esc(name)} · ${esc(new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }))}</span>
              </div>
              <button type="button" class="wax-seal" id="wax-open-btn" aria-label="Tap to open letter">27</button>
            </div>
            <button type="button" class="wax-tap-pill" id="wax-open-pill">Tap to open</button>
            <span class="ps-sub">A calm morning letter built from your live score, goals &amp; routine.</span>
          </div>
        ` : `
          <div class="wax-opened">
            <div class="wax-meta">Today, ${esc(new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }))} · Daily brief</div>
            <h4 class="wax-greet">Good morning, ${esc(name)}.</h4>
            <div class="ps-letter-text wax-body-text" id="lt-text">${esc(plus.dailyLetter || `You are at ${snap.score}/100 with a ${snap.streak}-day streak. Water ${snap.water}/${snap.waterGoal}, sleep ${snap.sleep}h.${behindGoals.length ? '\n\nWatchlist: ' + behindGoals.join(' · ') + '.' : ''}\n\nProtect one quiet focus block before reacting to notifications.`)}</div>
            ${todaySlots.length ? `
              <div class="wax-cal">
                <strong class="wax-lbl">On your routine today</strong>
                ${todaySlots.map((sl) => `<div class="wax-cal-row"><em>${esc(sl.time || sl.t || '•')}</em><span>${esc(sl.title || sl.n || '')}</span></div>`).join('')}
              </div>` : ''}
            <div class="wax-picks">
              <div class="wax-picks-h">
                <strong class="wax-lbl">Your 3 for today</strong>
                <button type="button" class="ps-btn accent" id="lt-apply" style="padding:.28rem .78rem;font-size:.78rem;">Use these</button>
              </div>
              ${picks.map((p, i) => `<div class="wax-pick-row"><i>${i + 1}</i><span>${esc(p)}</span></div>`).join('')}
            </div>
          </div>
        `}

        <div class="ps-row" style="margin-top:.35rem;">
          <input id="lt-key" type="password" class="ps-input" style="flex:1;min-width:12rem;" placeholder="Optional Gemini API key (local only)" value="${esc(plus.geminiKey)}">
          <button type="button" class="ps-btn accent" id="lt-gen">Write letter</button>
          <button type="button" class="ps-btn" id="lt-copy">Copy Claude prompt</button>
        </div>
        <details style="margin-top:.2rem;">
          <summary style="cursor:pointer;font-size:.82rem;color:rgba(255,255,255,.78);font-weight:600;">Paste reply from Claude or ChatGPT (no API key needed)</summary>
          <div style="display:flex;flex-direction:column;gap:.45rem;margin-top:.55rem;">
            <textarea id="lt-paste" class="ps-textarea" rows="3" placeholder="Paste the reply containing 1. ... 2. ... 3. ..."></textarea>
            <button type="button" class="ps-btn accent" id="lt-parse" style="align-self:flex-start;">Use pasted letter &amp; extract Top 3</button>
          </div>
        </details>
      </div>

      <div class="ps-card">
        <div class="ps-card-head">
          <div style="display:flex;align-items:center;gap:.65rem;">
            <img src="${PIX}moon.webp" class="ps-3d-icon" alt="">
            <div>
              <h3>Sunday lookback${new Date().getDay() === 0 ? ' · Today' : ''}</h3>
              <span class="ps-sub">Score ${snap.score} · Streak ${snap.streak} days · ${yearPct}% of year elapsed</span>
            </div>
          </div>
        </div>
        <textarea id="sr-note" class="ps-textarea" rows="3" placeholder="What made your best day work this week? One thing to drop next week?"></textarea>
        <div class="ps-row">
          <button type="button" class="ps-btn primary" id="sr-save">Save Sunday reflection</button>
        </div>
        ${plus.sundayEntries.length ? `<div style="display:flex;flex-direction:column;gap:.45rem;margin-top:.3rem;">
          ${plus.sundayEntries
            .slice(0, 5)
            .map(
              (en) => `<div class="ps-list-row" style="align-items:flex-start;flex-direction:column;gap:.2rem;">
                <strong style="font-size:.78rem;color:var(--p-s0);">${esc(en.date)} · Score ${en.score} · ${en.streak}d streak</strong>
                <span style="font-size:.83rem;color:rgba(255,255,255,.88);">${esc(en.note)}</span>
              </div>`
            )
            .join('')}
        </div>` : ''}
      </div>`;

    const doOpen = () => {
      const env = body.querySelector('#wax-env');
      if (env) env.classList.add('opening');
      playSfx('page');
      setTimeout(() => {
        plus.letterOpenedDate = tIso;
        savePlus();
        renderLetterTab(body, snap);
      }, 360);
    };
    const wBtn = body.querySelector('#wax-open-btn'); if (wBtn) wBtn.onclick = doOpen;
    const wPill = body.querySelector('#wax-open-pill'); if (wPill) wPill.onclick = doOpen;
    body.querySelector('#lt-reseal').onclick = () => {
      plus.letterOpenedDate = isOpened ? '' : tIso;
      savePlus();
      renderLetterTab(body, snap);
    };

    body.querySelector('#lt-key').onchange = (e) => {
      plus.geminiKey = e.target.value.trim();
      savePlus();
    };
    body.querySelector('#lt-copy').onclick = () => {
      const prompt = `Write a calm 5-line morning planner letter for ${plus.userName || 'me'} on ${new Date().toDateString()}.\nScore so far: ${snap.score}/100. Streak: ${snap.streak} days. Water: ${snap.water}/${snap.waterGoal}. Sleep: ${snap.sleep}h.\nCurrent Top 3: ${(snap.top3Text || []).join(' | ') || 'not set'}.\nEnd with exactly 3 numbered things to do first.`;
      navigator.clipboard?.writeText(prompt).then(() => toast('Prompt copied for Claude.'), () => toast('Select text manually.'));
    };
    body.querySelector('#lt-gen').onclick = async () => {
      const out = body.querySelector('#lt-text');
      if (!out) {
        plus.letterOpenedDate = tIso;
        savePlus();
      }
      const name = getDisplayName() || 'there';
      const fallbackTop3 = snap.top3Text.length === 3
        ? snap.top3Text
        : ['Finish your single highest-leverage task first', 'Move 30 minutes and hit your water goal', 'Clear tomorrow’s Top 3 before 10 PM'];

      if (!plus.geminiKey) {
        plus.suggestedTop3 = fallbackTop3;
        plus.dailyLetter = `Good day, ${name}.\n\nYou are sitting at ${snap.score}/100 with a ${snap.streak}-day streak. Protect your quiet focus window before reacting to anything else.\n\n1. ${fallbackTop3[0]}\n2. ${fallbackTop3[1]}\n3. ${fallbackTop3[2]}`;
        plus.letterOpenedDate = tIso;
        savePlus();
        renderLetterTab(body, snap);
        toast('Morning letter ready.');
        return;
      }

      if (out) out.textContent = 'Writing your morning letter...';
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(plus.geminiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{
                parts: [{
                  text: `Write a warm, grounded morning letter (no markdown headers, plain text) for ${name} on ${new Date().toDateString()}. Real stats: score ${snap.score}/100, streak ${snap.streak} days, water ${snap.water}/${snap.waterGoal}, sleep ${snap.sleep}h. End with exactly:\n1. <action>\n2. <action>\n3. <action>`,
                }],
              }],
            }),
          }
        );
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) throw new Error('No output');
        plus.dailyLetter = text;
        const lines = text.split('\n').map((l) => l.match(/^[123]\.\s*(.+)/)).filter(Boolean).map((m) => m[1].trim());
        plus.suggestedTop3 = lines.length >= 3 ? lines.slice(0, 3) : fallbackTop3;
        savePlus();
        out.textContent = text;
        toast('Morning letter generated.');
      } catch {
        out.textContent = 'Could not reach Gemini — check your key or connection.';
      }
    };
    body.querySelector('#lt-parse').onclick = () => {
      const pasted = body.querySelector('#lt-paste').value.trim();
      if (!pasted) return;
      plus.dailyLetter = pasted;
      const lines = pasted.split('\n').map((l) => l.match(/^[123][.)]\s*(.+)/)).filter(Boolean).map((m) => m[1].trim());
      if (lines.length >= 3) plus.suggestedTop3 = lines.slice(0, 3);
      savePlus();
      body.querySelector('#lt-text').textContent = pasted;
      toast(lines.length >= 3 ? 'Letter saved & 3 tasks extracted.' : 'Letter saved.');
    };
    const applyBtn = body.querySelector('#lt-apply');
    if (applyBtn) applyBtn.onclick = () => {
      const usePicks = plus.suggestedTop3 && plus.suggestedTop3.length === 3 ? plus.suggestedTop3 : picks;
      const key = getCoreKey();
      const S = readCore();
      if (!S || !S.days) return;
      const t = todayIso();
      S.days[t] = S.days[t] || { h: {}, t: [0, 0, 0], x: ['', '', ''] };
      S.days[t].x = usePicks.slice(0, 3);
      localStorage.setItem(key, JSON.stringify(S));
      toast('Updated Top 3 — refreshing...');
      setTimeout(() => location.reload(), 400);
    };
    body.querySelector('#sr-save').onclick = () => {
      const note = body.querySelector('#sr-note').value.trim();
      if (!note) return;
      plus.sundayEntries.unshift({ date: todayIso(), score: snap.score, streak: snap.streak, note });
      savePlus();
      renderLetterTab(body, snap);
      toast('Sunday reflection saved.');
    };
  }

  function renderMedalsTab(body, snap) {
    const won = MEDAL_DEFS.filter((m) => m.ok(snap)).length;
    body.innerHTML = `
      <div class="ps-card">
        <div class="ps-card-head">
          <h3>Wall of 12 medals</h3>
          <span class="ps-sub">${won} of 12 unlocked — live from your real planner</span>
        </div>
        <div class="ps-medals">
          ${MEDAL_DEFS.map((m) => {
            const ok = m.ok(snap);
            return `<div class="ps-medal ${ok ? 'won' : ''}">
              <img src="${PIX}medal.webp" alt="">
              <strong>${esc(m.title)}</strong>
              <small>${esc(m.prog(snap))}</small>
            </div>`;
          }).join('')}
        </div>
      </div>`;
  }

  function renderClubTab(body) {
    const clubTabs = [
      { id: 'fitness', label: 'Fitness Coach' },
      { id: 'vision', label: 'Vision Board' },
      { id: 'family', label: 'Family Cards' },
      { id: 'tv', label: 'TV Cleanup' },
      { id: 'video', label: 'Video System' },
      { id: 'launch', label: 'Launch Toolkit' },
    ];

    body.innerHTML = `
      <div class="ps-subtabs">
        ${clubTabs.map((t) => `<button type="button" class="ps-btn ${activeClub === t.id ? 'active' : ''}" data-cb="${t.id}">${t.label}</button>`).join('')}
      </div>
      <div id="ps-club-body" style="display:flex;flex-direction:column;gap:.95rem;"></div>`;

    body.querySelectorAll('[data-cb]').forEach((b) => {
      b.onclick = () => {
        activeClub = b.dataset.cb;
        renderClubTab(body);
      };
    });

    const cb = body.querySelector('#ps-club-body');
    if (activeClub === 'fitness') renderFitnessClub(cb);
    else if (activeClub === 'vision') renderVisionClub(cb);
    else if (activeClub === 'family') renderFamilyClub(cb);
    else if (activeClub === 'tv') renderTvClub(cb);
    else if (activeClub === 'video') renderVideoClub(cb);
    else if (activeClub === 'launch') renderLaunchClub(cb);
  }

  function renderFitnessClub(cb) {
    const f = plus.fitness;
    cb.innerHTML = `
      <div class="ps-card">
        <div class="ps-card-head">
          <div style="display:flex;align-items:center;gap:.65rem;">
            <img src="${PIX}shoe.webp" class="ps-3d-icon" alt="">
            <div><h3>Fitness Planner Plus</h3><span class="ps-sub">3D anatomy, muscle heatmap &amp; PR tracker</span></div>
          </div>
          <button type="button" class="ps-btn accent" id="fc-open-3d">Open 3D Fitness Studio</button>
          <select id="fc-split" class="ps-select" style="width:auto;">
            ${['Push', 'Pull', 'Legs & Core', 'Upper', 'Lower', 'Cardio', 'Rest'].map((s) => `<option ${f.split === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <textarea id="fc-note" class="ps-textarea" rows="2" placeholder="Coach cues for today...">${esc(f.coachNote)}</textarea>
        <div class="ps-row">
          <input id="pr-name" class="ps-input" style="flex:1.4;" placeholder="Lift or run (e.g. Squat)">
          <input id="pr-val" class="ps-input" style="flex:1;" placeholder="PR (e.g. 90 kg x 5)">
          <button type="button" class="ps-btn accent" id="pr-add">Log PR</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:.45rem;">
          ${(f.prs || [])
            .map(
              (p, i) => `<div class="ps-list-row">
                <strong>${esc(p.name)}</strong>
                <div class="ps-row"><span style="color:var(--p-s0);font-weight:700;">${esc(p.value)}</span><button type="button" class="ps-btn" style="padding:.2rem .55rem;" data-prdel="${i}">×</button></div>
              </div>`
            )
            .join('')}
        </div>
      </div>`;
    const open3d = cb.querySelector('#fc-open-3d');
    if (open3d) open3d.onclick = () => { closeBackdrop('ps-studio'); if (window.openFitnessStudio) window.openFitnessStudio(); };
    cb.querySelector('#fc-split').onchange = (e) => { f.split = e.target.value; savePlus(); };
    cb.querySelector('#fc-note').onchange = (e) => { f.coachNote = e.target.value; savePlus(); };
    cb.querySelector('#pr-add').onclick = () => {
      const name = cb.querySelector('#pr-name').value.trim();
      const val = cb.querySelector('#pr-val').value.trim();
      if (!name || !val) return;
      f.prs.unshift({ id: 'pr_' + Date.now(), name, value: val });
      savePlus();
      renderFitnessClub(cb);
    };
    cb.querySelectorAll('[data-prdel]').forEach((b) => {
      b.onclick = () => { f.prs.splice(Number(b.dataset.prdel), 1); savePlus(); renderFitnessClub(cb); };
    });
  }

  function renderVisionClub(cb) {
    cb.innerHTML = `
      <div class="ps-card">
        <h3>Vision Board Plus</h3>
        <div class="ps-grid-3">
          <input id="vb-t" class="ps-input" placeholder="Vision title">
          <input id="vb-c" class="ps-input" placeholder="Caption / affirmation">
          <select id="vb-cat" class="ps-select">${VISION_CATS.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}</select>
        </div>
        <div class="ps-row">
          <label class="ps-btn" style="cursor:pointer;">Attach image<input type="file" accept="image/*" id="vb-img" hidden></label>
          <span class="ps-sub" id="vb-img-lbl">Optional photo</span>
          <button type="button" class="ps-btn accent" id="vb-add">Add vision card</button>
        </div>
      </div>
      <div class="vb-filters">
        <button type="button" class="ps-btn ${visionCatFilter === 'all' ? 'active' : ''}" data-vbf="all">All (${(plus.visionCards || []).length})</button>
        ${VISION_CATS.map((c) => `<button type="button" class="ps-btn ${visionCatFilter === c.id ? 'active' : ''}" data-vbf="${c.id}">${esc(c.label)}</button>`).join('')}
      </div>
      <div class="ps-vision-grid">
        ${(plus.visionCards || [])
          .map((v, i) => ({ v, i }))
          .filter(({ v }) => visionCatFilter === 'all' || v.cat === visionCatFilter)
          .map(({ v, i }) => {
            const cat = VISION_CATS.find((c) => c.id === v.cat) || VISION_CATS[0];
            return `<div class="ps-vision-card">
              ${v.img ? `<img src="${v.img}" class="ps-vision-bg" alt="">` : ''}
              <div class="ps-vision-scrim"></div>
              <img src="${PIX}${cat.icon}" class="ps-vision-icon" alt="">
              <span class="vb-pill">${esc(cat.label)}</span>
              <button type="button" class="ps-vision-del" data-vbdel="${i}" aria-label="Remove">&times;</button>
              <div class="ps-vision-meta">
                <strong style="font-size:1.02rem;display:block;">${esc(v.title)}</strong>
                <span class="ps-sub">${esc(v.caption || '')}</span>
              </div>
            </div>`;
          })
          .join('') || '<div class="ps-card" style="grid-column:1/-1;text-align:center;"><span class="ps-sub">No vision cards in this category yet.</span></div>'}
      </div>`;

    cb.querySelectorAll('[data-vbf]').forEach((b) => {
      b.onclick = () => { visionCatFilter = b.dataset.vbf; renderVisionClub(cb); };
    });

    let pendingImg = '';
    cb.querySelector('#vb-img').onchange = (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => { pendingImg = String(r.result); cb.querySelector('#vb-img-lbl').textContent = f.name; };
      r.readAsDataURL(f);
    };
    cb.querySelector('#vb-add').onclick = () => {
      const title = cb.querySelector('#vb-t').value.trim();
      if (!title) return;
      plus.visionCards.unshift({
        id: 'v_' + Date.now(),
        title,
        caption: cb.querySelector('#vb-c').value.trim(),
        cat: cb.querySelector('#vb-cat').value,
        img: pendingImg,
      });
      savePlus();
      renderVisionClub(cb);
    };
    cb.querySelectorAll('[data-vbdel]').forEach((b) => {
      b.onclick = () => { plus.visionCards.splice(Number(b.dataset.vbdel), 1); savePlus(); renderVisionClub(cb); };
    });
  }

  function renderFamilyClub(cb) {
    const fd = plus.familyDraft;
    const th = FAMILY_THEMES.find((t) => t.id === familyThemeId) || FAMILY_THEMES[0];
    const sender = getDisplayName() || 'Me';
    const message = fd.text || `Dear ${fd.to || 'Family'},\n\nWishing you a joyful ${fd.occasion || 'day'}. ${fd.note || 'Thank you for everything you do.'}\n\nWith love,\n${sender}`;
    cb.innerHTML = `
      <div class="ps-card">
        <h3>Family Cards Plus</h3>
        <div class="ps-grid-3">
          <input id="fm-to" class="ps-input" value="${esc(fd.to)}" placeholder="To">
          <select id="fm-occ" class="ps-select">${['Birthday', 'Anniversary', 'Thank You', 'New Year 2027', 'Proud of You', 'Encouragement'].map((o) => `<option ${fd.occasion === o ? 'selected' : ''}>${o}</option>`).join('')}</select>
          <input id="fm-note" class="ps-input" value="${esc(fd.note)}" placeholder="Personal memory or line">
        </div>
        <div class="fm-themes">
          ${FAMILY_THEMES.map((t) => `<button type="button" class="ps-btn ${t.id === th.id ? 'active' : ''}" data-fmt="${t.id}" style="padding:.28rem .68rem;font-size:.76rem;">${esc(t.label)}</button>`).join('')}
        </div>
        <div class="ps-row">
          <button type="button" class="ps-btn accent" id="fm-write">Generate card</button>
          <button type="button" class="ps-btn primary" id="fm-dl">Download PNG</button>
          <button type="button" class="ps-btn" id="fm-copy">Copy text</button>
          <button type="button" class="ps-btn" id="fm-share">Share</button>
        </div>
        <div class="ps-family-preview" id="fm-prev" style="background:linear-gradient(145deg,${th.bg0},${th.bg1});border-color:${th.border};color:${th.text};">${esc(message)}</div>
      </div>`;

    const buildCanvas = () => {
      const text = cb.querySelector('#fm-prev').textContent;
      const cv = document.createElement('canvas');
      cv.width = 1080;
      cv.height = 720;
      const x = cv.getContext('2d');
      const g = x.createLinearGradient(0, 0, 1080, 720);
      g.addColorStop(0, th.bg0);
      g.addColorStop(1, th.bg1);
      x.fillStyle = g;
      x.fillRect(0, 0, 1080, 720);
      x.strokeStyle = th.border;
      x.lineWidth = 4;
      x.strokeRect(44, 44, 992, 632);
      x.fillStyle = th.accent;
      x.font = 'bold 34px Georgia, serif';
      x.fillText(fd.occasion || 'Family Card', 92, 130);
      x.fillStyle = th.text;
      x.font = '30px Georgia, serif';
      const maxW = 896;
      let y = 210;
      text.split(/\n/).forEach((para) => {
        if (!para.trim()) { y += 26; return; }
        let line = '';
        para.split(/\s+/).forEach((word) => {
          const test = line ? line + ' ' + word : word;
          if (x.measureText(test).width > maxW) {
            x.fillText(line, 92, y);
            line = word;
            y += 46;
          } else {
            line = test;
          }
        });
        if (line) { x.fillText(line, 92, y); y += 46; }
      });
      return cv;
    };

    cb.querySelectorAll('[data-fmt]').forEach((b) => {
      b.onclick = () => { familyThemeId = b.dataset.fmt; renderFamilyClub(cb); };
    });
    cb.querySelector('#fm-write').onclick = () => {
      fd.to = cb.querySelector('#fm-to').value.trim();
      fd.occasion = cb.querySelector('#fm-occ').value;
      fd.note = cb.querySelector('#fm-note').value.trim();
      fd.text = `Dear ${fd.to || 'Family'},\n\nWishing you a warm, unforgettable ${fd.occasion}. ${fd.note || 'So grateful to have you in my corner.'}\n\nWith love,\n${sender}`;
      savePlus();
      cb.querySelector('#fm-prev').textContent = fd.text;
    };
    cb.querySelector('#fm-copy').onclick = () => {
      navigator.clipboard?.writeText(cb.querySelector('#fm-prev').textContent).then(() => toast('Card text copied!'), () => toast('Copy failed'));
    };
    cb.querySelector('#fm-share').onclick = async () => {
      const txt = cb.querySelector('#fm-prev').textContent;
      try {
        const blob = await new Promise((res) => buildCanvas().toBlob(res, 'image/png'));
        const file = blob ? new File([blob], `card-${(fd.to || 'family').toLowerCase().replace(/\s+/g, '-')}.png`, { type: 'image/png' }) : null;
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: fd.occasion || 'Family Card' });
          return;
        }
        if (navigator.share) { await navigator.share({ title: fd.occasion || 'Family Card', text: txt }); return; }
      } catch {}
      navigator.clipboard?.writeText(txt).then(() => toast('Card copied to share!'), () => toast('Download PNG to share.'));
    };
    cb.querySelector('#fm-dl').onclick = () => {
      const a = document.createElement('a');
      a.download = `card-${(fd.to || 'family').toLowerCase().replace(/\s+/g, '-')}.png`;
      a.href = buildCanvas().toDataURL('image/png');
      a.click();
      toast('Card downloaded as PNG.');
    };
  }

  function renderTvClub(cb) {
    const saved = (plus.tvItems || []).filter((t) => t.status === 'drop').reduce((s, t) => s + (Number(t.cost) || 0), 0);
    cb.innerHTML = `
      <div class="ps-card">
        <div class="ps-card-head">
          <div style="display:flex;align-items:center;gap:.65rem;">
            <img src="${PIX}jar.webp" class="ps-3d-icon" alt="">
            <div><h3>TV Cleanup Plus</h3><span class="ps-sub">Cut subscriptions &amp; clutter</span></div>
          </div>
          <span class="ps-badge">$${saved}/mo · $${saved * 12}/yr saved</span>
        </div>
        <div class="ps-row">
          <input id="tv-n" class="ps-input" style="flex:2;" placeholder="App or show name">
          <input id="tv-c" type="number" class="ps-input" style="flex:1;" placeholder="$/mo">
          <button type="button" class="ps-btn accent" id="tv-add">Add</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:.45rem;">
          ${(plus.tvItems || [])
            .map(
              (t, i) => `<div class="ps-list-row">
                <div><strong>${esc(t.name)}</strong> <span class="ps-sub">$${Number(t.cost) || 0}/mo</span></div>
                <div class="ps-row">
                  <button type="button" class="ps-btn ${t.status === 'keep' ? 'active' : ''}" style="padding:.25rem .55rem;" data-tvk="${i}">Keep</button>
                  <button type="button" class="ps-btn ${t.status === 'watched' ? 'primary' : ''}" style="padding:.25rem .55rem;" data-tvw="${i}">Watched</button>
                  <button type="button" class="ps-btn ${t.status === 'drop' ? 'accent' : ''}" style="padding:.25rem .55rem;" data-tvd="${i}">Drop</button>
                </div>
              </div>`
            )
            .join('')}
        </div>
      </div>`;
    cb.querySelector('#tv-add').onclick = () => {
      const name = cb.querySelector('#tv-n').value.trim();
      if (!name) return;
      plus.tvItems.push({ id: 'tv_' + Date.now(), name, cost: Number(cb.querySelector('#tv-c').value) || 0, status: 'keep' });
      savePlus();
      renderTvClub(cb);
    };
    cb.querySelectorAll('[data-tvk]').forEach((b) => { b.onclick = () => { plus.tvItems[Number(b.dataset.tvk)].status = 'keep'; savePlus(); renderTvClub(cb); }; });
    cb.querySelectorAll('[data-tvw]').forEach((b) => { b.onclick = () => { plus.tvItems[Number(b.dataset.tvw)].status = 'watched'; savePlus(); renderTvClub(cb); }; });
    cb.querySelectorAll('[data-tvd]').forEach((b) => { b.onclick = () => { plus.tvItems[Number(b.dataset.tvd)].status = 'drop'; savePlus(); renderTvClub(cb); }; });
  }

  function renderVideoClub(cb) {
    const v = plus.video;
    v.hooks = v.hooks || [];
    const done = VIDEO_ROOMS.filter((_, i) => v.rooms[i]).length;
    cb.innerHTML = `
      <div class="ps-card">
        <div class="ps-card-head">
          <div style="display:flex;align-items:center;gap:.65rem;">
            <img src="${PIX}peak-1.webp" class="ps-3d-icon" alt="">
            <div><h3>Video System Plus</h3><span class="ps-sub">6-room production pipeline (${done}/6)</span></div>
          </div>
        </div>
        <input id="vs-title" class="ps-input" value="${esc(v.title)}" placeholder="Video title">
        <div class="plus-bar"><i style="width:${Math.round((done / 6) * 100)}%"></i></div>
        <div class="ps-grid-2">
          ${VIDEO_ROOMS.map(
            (r, i) => `<label class="ps-list-row" style="cursor:pointer;">
              <input type="checkbox" data-vrm="${i}" ${v.rooms[i] ? 'checked' : ''}>
              <span style="flex:1;font-size:.86rem;">${esc(r)}</span>
            </label>`
          ).join('')}
        </div>
        <textarea id="vs-script" class="ps-textarea" rows="3" placeholder="Outline or script draft...">${esc(v.script || '')}</textarea>
        <div class="ps-row">
          <input id="vs-hook" class="ps-input" style="flex:1;" placeholder="Add hook idea...">
          <button type="button" class="ps-btn accent" id="vs-addh">Add hook</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:.35rem;">
          ${v.hooks.map((hk, i) => `<div class="ps-list-row"><span style="font-size:.82rem;">${esc(hk)}</span><button type="button" class="ps-btn" style="padding:.15rem .5rem;" data-hkdel="${i}">×</button></div>`).join('')}
        </div>
      </div>`;
    cb.querySelector('#vs-title').onchange = (e) => { v.title = e.target.value; savePlus(); };
    cb.querySelector('#vs-script').onchange = (e) => { v.script = e.target.value; savePlus(); };
    cb.querySelector('#vs-addh').onclick = () => {
      const hk = cb.querySelector('#vs-hook').value.trim();
      if (!hk) return;
      v.hooks.unshift(hk);
      savePlus();
      renderVideoClub(cb);
    };
    cb.querySelectorAll('[data-hkdel]').forEach((b) => { b.onclick = () => { v.hooks.splice(Number(b.dataset.hkdel), 1); savePlus(); renderVideoClub(cb); }; });
    cb.querySelectorAll('[data-vrm]').forEach((c) => {
      c.onchange = () => { v.rooms[c.dataset.vrm] = c.checked; savePlus(); renderVideoClub(cb); };
    });
  }

  function renderLaunchClub(cb) {
    const done = LAUNCH_TOOLS.filter((t) => plus.launchChecks[t.id]).length;
    cb.innerHTML = `
      <div class="ps-card">
        <div class="ps-card-head">
          <h3>Launch &amp; Audit Toolkit</h3>
          <span class="ps-badge">${done}/6 ready</span>
        </div>
        <div class="plus-bar"><i style="width:${Math.round((done / 6) * 100)}%"></i></div>
        <div style="display:flex;flex-direction:column;gap:.5rem;">
          ${LAUNCH_TOOLS.map(
            (t) => `<label class="ps-list-row" style="cursor:pointer;">
              <input type="checkbox" data-lc="${t.id}" ${plus.launchChecks[t.id] ? 'checked' : ''}>
              <div style="flex:1;"><strong>${esc(t.name)}</strong><div class="ps-sub">${esc(t.desc)}</div></div>
            </label>`
          ).join('')}
        </div>
      </div>`;
    cb.querySelectorAll('[data-lc]').forEach((c) => {
      c.onchange = () => { plus.launchChecks[c.dataset.lc] = c.checked; savePlus(); renderLaunchClub(cb); };
    });
  }

  function renderSyncTab(body) {
    const rem = plus.reminders || { enabled: false, morning: '08:00', evening: '22:00' };
    const notifPerm = typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';
    body.innerHTML = `
      <div class="ps-card">
        <div class="ps-card-head">
          <h3>Optional Cloud Sync</h3>
          <span class="ps-sub">${plus.lastSyncAt ? 'Last: ' + esc(new Date(plus.lastSyncAt).toLocaleString()) : 'Local only'}</span>
        </div>
        <p class="ps-sub" style="margin:0;">Sync your full planner (Core + Plus + Club) between phone and PC using your own free Google Apps Script Web App URL.</p>
        <input id="sy-url" type="url" class="ps-input" placeholder="https://script.google.com/macros/s/.../exec" value="${esc(plus.cloudUrl || '')}">
        <div class="ps-row">
          <button type="button" class="ps-btn accent" id="sy-push">Push to Cloud</button>
          <button type="button" class="ps-btn primary" id="sy-pull">Pull from Cloud</button>
          <button type="button" class="ps-btn" id="sy-copy">Copy Apps Script</button>
        </div>
        <details>
          <summary style="cursor:pointer;font-size:.8rem;color:rgba(255,255,255,.72);">View Code.gs snippet</summary>
          <pre class="ps-code-box" style="margin-top:.45rem;">${esc(SYNC_SCRIPT)}</pre>
        </details>
      </div>

      <div class="ps-card">
        <div class="ps-card-head">
          <h3>Daily reminders</h3>
          <span class="ps-badge">${esc(notifPerm)}</span>
        </div>
        <div class="ps-grid-2">
          <label style="display:flex;flex-direction:column;gap:.25rem;font-size:.8rem;color:rgba(255,255,255,.75);">
            Morning Letter time
            <input id="rm-am" type="time" class="ps-input" value="${esc(rem.morning || '08:00')}">
          </label>
          <label style="display:flex;flex-direction:column;gap:.25rem;font-size:.8rem;color:rgba(255,255,255,.75);">
            Night Plan Tomorrow time
            <input id="rm-pm" type="time" class="ps-input" value="${esc(rem.evening || '22:00')}">
          </label>
        </div>
        <div class="ps-row">
          <button type="button" class="ps-btn ${rem.enabled ? 'accent' : 'primary'}" id="rm-tog">${rem.enabled ? 'Reminders On' : 'Enable Reminders'}</button>
          <button type="button" class="ps-btn" id="rm-test">Send test alert</button>
        </div>
      </div>`;

    body.querySelector('#sy-url').onchange = (e) => { plus.cloudUrl = e.target.value.trim(); savePlus(); };
    body.querySelector('#sy-copy').onclick = () => {
      navigator.clipboard?.writeText(SYNC_SCRIPT).then(() => toast('Apps Script copied.'), () => toast('Open snippet to copy.'));
    };
    body.querySelector('#sy-push').onclick = async () => {
      if (!plus.cloudUrl) { toast('Paste your Web App URL first.'); return; }
      try {
        const payload = { __bundle: 'my2027-plus-v2', coreKey: getCoreKey(), core: readCore(), plus, exportedAt: new Date().toISOString() };
        const res = await fetch(plus.cloudUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        plus.lastSyncAt = new Date().toISOString();
        savePlus();
        toast('Pushed to cloud.');
        renderSyncTab(body);
      } catch {
        toast('Push failed — check URL & access.');
      }
    };
    body.querySelector('#sy-pull').onclick = async () => {
      if (!plus.cloudUrl) { toast('Paste your Web App URL first.'); return; }
      try {
        const res = await fetch(plus.cloudUrl);
        const data = await res.json();
        if (!data || data.__bundle !== 'my2027-plus-v2') { toast('No cloud backup found yet.'); return; }
        if (data.core) localStorage.setItem(data.coreKey || getCoreKey(), JSON.stringify(data.core));
        if (data.plus) {
          plus = Object.assign(defaultPlus(), data.plus, { cloudUrl: plus.cloudUrl, lastSyncAt: new Date().toISOString() });
          savePlus();
        }
        toast('Pulled from cloud — reloading...');
        setTimeout(() => location.reload(), 450);
      } catch {
        toast('Pull failed — check URL or connection.');
      }
    };
    body.querySelector('#rm-am').onchange = (e) => { rem.morning = e.target.value; plus.reminders = rem; savePlus(); };
    body.querySelector('#rm-pm').onchange = (e) => { rem.evening = e.target.value; plus.reminders = rem; savePlus(); };
    body.querySelector('#rm-tog').onclick = async () => {
      if (!rem.enabled && typeof Notification !== 'undefined' && Notification.permission === 'default') {
        await Notification.requestPermission().catch(() => {});
      }
      rem.enabled = !rem.enabled;
      plus.reminders = rem;
      savePlus();
      renderSyncTab(body);
      toast(rem.enabled ? 'Daily reminders active.' : 'Reminders paused.');
    };
    body.querySelector('#rm-test').onclick = () => {
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        new Notification('My 2027', { body: 'Time to check your Top 3 and score today.', icon: PIX + 'icon-180.png' });
      } else {
        toast('Enable notifications first.');
      }
    };
  }

  // ============ 3D SETTINGS STUDIO, TILT ENGINE & PIN PRIVACY LOCK ============
  let activeTiltCard = null;
  let tiltRaf = 0;
  let tiltTargetX = 0;
  let tiltTargetY = 0;

  function init3DTilt() {
    if (window.__psTiltBound) return;
    window.__psTiltBound = true;
    const fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine) return;

    document.addEventListener('pointermove', (e) => {
      const mode = cfg().tilt;
      if (mode === 'off' || cfg().perf === 'calm') return;
      // Never tilt WebGL-refracted (.g:not(.no)) or long scrolling Routine cards (prevents backdrop-filter hang!)
      const card = e.target.closest && e.target.closest('.plus-tcard, .rt-rule');
      if (!card || card.closest('.ps-backdrop')) {
        if (activeTiltCard) {
          activeTiltCard.style.transform = '';
          activeTiltCard.classList.remove('ps-tilt-active');
          activeTiltCard = null;
        }
        return;
      }
      if (activeTiltCard && activeTiltCard !== card) {
        activeTiltCard.style.transform = '';
        activeTiltCard.classList.remove('ps-tilt-active');
      }
      activeTiltCard = card;
      const r = card.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      const deg = mode === 'deep' ? 7.5 : 3.2;
      tiltTargetX = (-ny * deg).toFixed(2);
      tiltTargetY = (nx * deg).toFixed(2);
      if (!tiltRaf) {
        tiltRaf = requestAnimationFrame(() => {
          tiltRaf = 0;
          if (!activeTiltCard) return;
          activeTiltCard.classList.add('ps-tilt-active');
          activeTiltCard.style.transform = `perspective(1050px) rotateX(${tiltTargetX}deg) rotateY(${tiltTargetY}deg)`;
        });
      }
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      if (activeTiltCard) {
        activeTiltCard.style.transform = '';
        activeTiltCard.classList.remove('ps-tilt-active');
        activeTiltCard = null;
      }
    }, { passive: true });
  }

  let gyroRaf = 0;
  function onGyroMove(e) {
    if (!cfg().gyro || cfg().perf === 'calm') return;
    const stageCard = document.querySelector('.st3d-card');
    if (!stageCard) return;
    const gx = Math.max(-12, Math.min(12, (e.gamma || 0) * 0.45));
    const gy = Math.max(-10, Math.min(10, ((e.beta || 45) - 45) * 0.32));
    if (!gyroRaf) {
      gyroRaf = requestAnimationFrame(() => {
        gyroRaf = 0;
        stageCard.style.setProperty('--rx', `${(-gy).toFixed(1)}deg`);
        stageCard.style.setProperty('--ry', `${gx.toFixed(1)}deg`);
        stageCard.style.setProperty('--gx', `${Math.round(50 + gx * 2.5)}%`);
        stageCard.style.setProperty('--gy', `${Math.round(50 + gy * 2.5)}%`);
      });
    }
  }
  function startGyroTilt() {
    if (window.__psGyroOn) return;
    if (typeof window.DeviceOrientationEvent !== 'undefined') {
      window.addEventListener('deviceorientation', onGyroMove, { passive: true });
      window.__psGyroOn = true;
    }
  }
  function stopGyroTilt() {
    if (!window.__psGyroOn) return;
    window.removeEventListener('deviceorientation', onGyroMove);
    window.__psGyroOn = false;
  }

  function openPinOverlay({ mode, onSuccess, onCancel }) {
    const existing = document.getElementById('ps-lock');
    if (existing) existing.remove();
    const el = document.createElement('div');
    el.id = 'ps-lock';
    el.className = 'ps-lock-overlay';
    let entry = '';
    const title = mode === 'set' ? 'Set 4-Digit Privacy PIN' : 'Unlock My 2027';
    const sub = mode === 'set' ? 'Local privacy curtain for this device' : 'Enter your 4-digit PIN to continue';
    el.innerHTML = `<div class="ps-lock-card" role="dialog" aria-modal="true" aria-label="${title}">
      <div style="width:2.6rem;height:2.6rem;border-radius:999px;display:grid;place-items:center;background:var(--p-tint);border:1px solid rgba(255,255,255,.25);color:var(--p-s0);">${ICONS.lock}</div>
      <div>
        <h3 style="margin:0;font-size:1.15rem;">${title}</h3>
        <span class="ps-sub">${sub}</span>
      </div>
      <div class="ps-pin-dots" id="pin-dots"><i></i><i></i><i></i><i></i></div>
      <div class="ps-pin-pad">
        ${[1,2,3,4,5,6,7,8,9].map((n) => `<button type="button" data-pd="${n}">${n}</button>`).join('')}
        <button type="button" class="ghost" data-pd="cancel">${mode === 'set' ? 'Cancel' : 'Clear'}</button>
        <button type="button" data-pd="0">0</button>
        <button type="button" class="ghost" data-pd="back" aria-label="Backspace">⌫</button>
      </div>
    </div>`;
    document.body.appendChild(el);
    const dots = el.querySelector('#pin-dots');
    const paint = () => [...dots.children].forEach((d, i) => d.classList.toggle('fill', i < entry.length));
    const fail = () => {
      hapticTap(35);
      playSfx('pinErr');
      dots.classList.remove('shake');
      void dots.offsetWidth;
      dots.classList.add('shake');
      setTimeout(() => { entry = ''; paint(); }, 280);
    };
    el.querySelectorAll('[data-pd]').forEach((b) => {
      b.onclick = () => {
        const v = b.dataset.pd;
        if (v === 'cancel') {
          if (mode === 'set') { el.remove(); if (onCancel) onCancel(); }
          else { entry = ''; paint(); }
          return;
        }
        if (v === 'back') { entry = entry.slice(0, -1); paint(); return; }
        if (entry.length >= 4) return;
        hapticTap(8);
        playSfx('pinKey');
        entry += v;
        paint();
        if (entry.length === 4) {
          if (mode === 'set') {
            playChime();
            el.remove();
            if (onSuccess) onSuccess(entry);
          } else if (hashPin(entry) === cfg().pinHash) {
            playChime();
            el.remove();
            if (onSuccess) onSuccess();
          } else {
            fail();
          }
        }
      };
    });
    if (mode === 'set') {
      const onKey = (ev) => {
        if (!document.body.contains(el)) { document.removeEventListener('keydown', onKey); return; }
        if (ev.key === 'Escape') { el.remove(); document.removeEventListener('keydown', onKey); if (onCancel) onCancel(); }
      };
      document.addEventListener('keydown', onKey);
    }
  }

  function maybeShowPinLock() {
    const s = cfg();
    if (!s.pinEnabled || !s.pinHash) return;
    if (sessionStorage.getItem('ps_unlocked') === '1') return;
    openPinOverlay({
      mode: 'unlock',
      onSuccess: () => sessionStorage.setItem('ps_unlocked', '1'),
    });
  }

  function renderSettingsTab(body, snap) {
    const s = cfg();
    const usedKB = getStorageKB();
    const pctUsed = Math.min(100, Math.round((usedKB / 5120) * 100));
    const switchRow = (id, title, desc, checked) => `
      <div class="st-item">
        <div class="st-item-txt"><strong>${title}</strong><small>${desc}</small></div>
        <button type="button" role="switch" aria-checked="${Boolean(checked)}" class="st-switch" id="${id}"></button>
      </div>`;

    const ringCirc = 2 * Math.PI * 26;
    const ringOff = ringCirc - (Math.min(100, Math.max(8, snap.score || 42)) / 100) * ringCirc;
    body.innerHTML = `
      <div class="st3d-stage" id="st3d-stage" aria-label="Interactive 3D glass preview">
        <span class="st3d-stage-grid"></span>
        <span class="st3d-orb a"></span>
        <span class="st3d-orb b"></span>
        <span class="st3d-floor"></span>
        <div class="st3d-card" id="st3d-card">
          <span class="st3d-z-back"></span>
          <div class="st3d-row">
            <div class="st3d-ring" aria-hidden="true">
              <svg viewBox="0 0 64 64">
                <circle class="bg" cx="32" cy="32" r="26"/>
                <circle class="fg" cx="32" cy="32" r="26" stroke-dasharray="${ringCirc.toFixed(1)}" stroke-dashoffset="${ringOff.toFixed(1)}"/>
              </svg>
              <b>${snap.score || 0}</b>
            </div>
            <div class="st3d-left" style="flex:1;">
              <span class="st3d-kicker">Spatial 3D Glass · ${esc(s.glass)}</span>
              <h3 class="st3d-title">${esc(plus.userName ? plus.userName + "'s Planner" : 'My 2027 Studio')}</h3>
              <span class="st3d-meta">${snap.streak}d streak · ${s.tilt} tilt · ${s.perf} mode</span>
              <div class="st3d-chips">
                <span class="st3d-chip">${esc(s.corners)}</span>
                <span class="st3d-chip">${Number(s.blur).toFixed(1)}rem blur</span>
                <span class="st3d-chip">${s.time24 ? '24h' : '12h'}</span>
              </div>
            </div>
            <img src="${PIX}medal.webp" class="st3d-medal" alt="">
          </div>
        </div>
        <span class="st3d-hint">Drag or move across the stage to tilt in 3D</span>
      </div>

      <div class="ps-card">
        <div class="ps-card-head">
          <h3>3D Depth &amp; Glass Material</h3>
          <span class="ps-badge">${esc(s.perf)}</span>
        </div>
        <div class="st-group">
          <div class="st-item">
            <div class="st-item-txt"><strong>Glass material</strong><small>Obsidian saves battery on AMOLED phones</small></div>
            <div class="st-seg">
              ${['crystal', 'frosted', 'obsidian'].map((g) => `<button type="button" data-stg="glass" data-stv="${g}" class="${s.glass === g ? 'active' : ''}">${g[0].toUpperCase() + g.slice(1)}</button>`).join('')}
            </div>
          </div>
          <div class="st-item">
            <div class="st-item-txt"><strong>3D pointer tilt</strong><small>Perspective hover tilt on desktop cards</small></div>
            <div class="st-seg">
              ${[['off','Off'],['subtle','Subtle'],['deep','Deep']].map(([v,l]) => `<button type="button" data-stg="tilt" data-stv="${v}" class="${s.tilt === v ? 'active' : ''}">${l}</button>`).join('')}
            </div>
          </div>
          <div class="st-item">
            <div class="st-item-txt"><strong>Corner softness</strong><small>Shape of cards, sheets &amp; routine blocks</small></div>
            <div class="st-seg">
              ${[['sharp','Sharp'],['rounded','Rounded'],['pillow','Pillow']].map(([v,l]) => `<button type="button" data-stg="corners" data-stv="${v}" class="${s.corners === v ? 'active' : ''}">${l}</button>`).join('')}
            </div>
          </div>
          <div class="st-item">
            <div class="st-item-txt"><strong>Glass blur depth</strong><small id="st-blur-lbl">${Number(s.blur).toFixed(1)} rem</small></div>
            <div class="st-range-wrap" style="max-width:13rem;">
              <input type="range" min="0.5" max="2.4" step="0.1" value="${Number(s.blur)}" class="st-range" id="st-blur">
            </div>
          </div>
          <div class="st-item">
            <div class="st-item-txt"><strong>Performance mode</strong><small>Auto keeps phones silky at 60 fps</small></div>
            <div class="st-seg">
              ${[['full','Full 3D'],['auto','Auto'],['calm','Calm']].map(([v,l]) => `<button type="button" data-stg="perf" data-stv="${v}" class="${s.perf === v ? 'active' : ''}">${l}</button>`).join('')}
            </div>
          </div>
          ${switchRow('st-rim', 'Specular 3D rim glow', 'Accent edge lighting on preview & active Now card', s.rimGlow)}
          ${switchRow('st-gyro', 'Mobile gyroscope tilt', 'Gently tilt the 3D stage as you angle your phone', s.gyro)}
        </div>
      </div>

      <div class="ps-card">
        <h3>Display &amp; Typography</h3>
        <div class="st-group">
          <div class="st-item">
            <div class="st-item-txt"><strong>Text scale</strong><small>Adjust comfort reading size</small></div>
            <div class="st-seg">
              ${[[92,'92%'],[100,'100%'],[110,'110%']].map(([v,l]) => `<button type="button" data-stg="textScale" data-stv="${v}" class="${Number(s.textScale) === v ? 'active' : ''}">${l}</button>`).join('')}
            </div>
          </div>
          <div class="st-item">
            <div class="st-item-txt"><strong>Lettering style</strong><small>Applies to headings &amp; day letter</small></div>
            <div class="st-seg">
              <button type="button" data-stfont="sans" class="${plus.lettering === 'sans' ? 'active' : ''}">Clean Sans</button>
              <button type="button" data-stfont="serif" class="${plus.lettering === 'serif' ? 'active' : ''}">Editorial Serif</button>
            </div>
          </div>
          <div class="st-item">
            <div class="st-item-txt"><strong>Routine clock format</strong><small>Switch AM/PM vs 24-hour times</small></div>
            <div class="st-seg">
              <button type="button" data-stg="time24" data-stv="false" class="${!s.time24 ? 'active' : ''}">12-hour</button>
              <button type="button" data-stg="time24" data-stv="true" class="${s.time24 ? 'active' : ''}">24-hour</button>
            </div>
          </div>
          ${switchRow('st-pace', 'Goal pace badges', 'Show Ahead / On track / Behind on My 2027 goals', s.showPace)}
          ${switchRow('st-split', 'Gym split pill on Routine', 'Display Push / Pull / Legs & Core badge', s.showSplit)}
        </div>
      </div>

      <div class="ps-card">
        <h3>Routine &amp; Daily Targets</h3>
        <div class="st-group">
          <div class="st-item">
            <div class="st-item-txt"><strong>Week starts on</strong><small>Reorders the Mon–Sun weekday strip</small></div>
            <div class="st-seg">
              <button type="button" data-stg="weekStart" data-stv="mon" class="${s.weekStart === 'mon' ? 'active' : ''}">Monday</button>
              <button type="button" data-stg="weekStart" data-stv="sun" class="${s.weekStart === 'sun' ? 'active' : ''}">Sunday</button>
            </div>
          </div>
          ${switchRow('st-autoscroll', 'Auto-scroll to active block', 'Jump smoothly to Now / next unticked routine slot', s.autoScrollRoutine)}
          ${switchRow('st-autocollapse', 'Auto-collapse ticked blocks', 'Fold completed cards so the next slot comes into focus', s.autoCollapseDone)}
          <div class="ps-grid-3" style="margin-top:.2rem;">
            <label class="ps-sub" style="display:flex;flex-direction:column;gap:.25rem;">Protein goal (g)
              <input type="number" class="ps-input" id="st-prot" value="${Number(s.proteinGoal) || 90}">
            </label>
            <label class="ps-sub" style="display:flex;flex-direction:column;gap:.25rem;">Water goal (L)
              <input type="number" step="0.5" class="ps-input" id="st-wat" value="${Number(s.waterLiters) || 3.5}">
            </label>
            <label class="ps-sub" style="display:flex;flex-direction:column;gap:.25rem;">Sleep goal (hrs)
              <input type="number" step="0.5" class="ps-input" id="st-slp" value="${Number(s.sleepHours) || 7.5}">
            </label>
          </div>
          <div class="ps-grid-2">
            <label class="ps-sub" style="display:flex;flex-direction:column;gap:.25rem;">Wake label
              <input type="text" class="ps-input" id="st-wake" value="${esc(s.wakeLabel || '6:45 AM')}">
            </label>
            <label class="ps-sub" style="display:flex;flex-direction:column;gap:.25rem;">Bedtime label
              <input type="text" class="ps-input" id="st-bed" value="${esc(s.sleepLabel || '11:00 PM')}">
            </label>
          </div>
        </div>
      </div>

      <div class="ps-card">
        <h3>Haptics, Sound &amp; Privacy Lock</h3>
        <div class="st-group">
          ${switchRow('st-hap', 'Tactile haptics', 'Subtle vibration when ticking blocks on Android', s.haptics)}
          <div class="st-item">
            <div class="st-item-txt"><strong>Sound effects &amp; tunes</strong><small>Zero-asset Web Audio SFX, water drops &amp; celebration chimes</small></div>
            <div class="ps-row" style="gap:.45rem;">
              <button type="button" class="ps-btn" id="st-chime-test" style="padding:.28rem .65rem;">Test</button>
              <button type="button" role="switch" aria-checked="${Boolean(s.sound)}" class="st-switch" id="st-snd"></button>
            </div>
          </div>
          <div class="st-item">
            <div class="st-item-txt"><strong>Sound theme</strong><small>Personality of chimes, water drops &amp; clicks</small></div>
            <div class="st-seg">
              ${[['glass','Glass'],['cozy','Cozy'],['crisp','Crisp']].map(([v,l]) => `<button type="button" data-stg="soundTheme" data-stv="${v}" class="${(s.soundTheme || 'glass') === v ? 'active' : ''}">${l}</button>`).join('')}
            </div>
          </div>
          <div class="st-item">
            <div class="st-item-txt"><strong>Background music (Real Studio Tracks)</strong><small>Offline bundled piano, lo-fi &amp; ambient tracks — auto-ducks on SFX</small></div>
            <button type="button" role="switch" aria-checked="${Boolean(s.music)}" class="st-switch" id="st-music"></button>
          </div>
          <div class="st-item" style="flex-direction:column;align-items:stretch;gap:.5rem;">
            <div class="st-item-txt"><strong>Choose music track</strong><small>Auto syncs to your active world</small></div>
            <div class="st-seg" style="flex-wrap:wrap;gap:.3rem;">
              ${[['auto','Auto'],['alpine','Piano'],['lofi','Lo-Fi'],['sakura','Forest Mist'],['aurora','Valley'],['zen','Meditation']].map(([v,l]) => `<button type="button" data-tune="${v}" class="${(s.musicTune || 'auto') === v ? 'active' : ''}" style="flex:1 0 3.9rem;">${l}</button>`).join('')}
            </div>
          </div>
          <div class="st-item">
            <div class="st-item-txt"><strong>Tune volume</strong><small id="st-mvol-lbl">${Math.round((typeof s.musicVol === 'number' ? s.musicVol : 0.72) * 100)}%</small></div>
            <div class="st-range-wrap" style="max-width:13rem;">
              <input type="range" min="0.1" max="1" step="0.05" value="${typeof s.musicVol === 'number' ? s.musicVol : 0.72}" class="st-range" id="st-mvol">
            </div>
          </div>
          <div class="st-item">
            <div class="st-item-txt"><strong>SFX volume</strong><small id="st-svol-lbl">${Math.round((typeof s.soundVol === 'number' ? s.soundVol : 0.88) * 100)}%</small></div>
            <div class="st-range-wrap" style="max-width:13rem;">
              <input type="range" min="0.1" max="1" step="0.05" value="${typeof s.soundVol === 'number' ? s.soundVol : 0.88}" class="st-range" id="st-svol">
            </div>
          </div>
          <div class="st-item" style="flex-direction:column;align-items:stretch;gap:.55rem;">
            <div class="st-item-txt"><strong>Preview sounds</strong><small>Tap to hear each effect instantly</small></div>
            <div class="ps-row" style="gap:.36rem;flex-wrap:wrap;">
              ${[['water','Water'],['check','Check'],['plate','Plate'],['set','Set'],['prFanfare','PR!'],['lifeNote','Harp'],['bookOpen','Book'],['bowlStrike','Bowl'],['timer','Bell'],['win','Win']].map(([k,l]) => `<button type="button" class="ps-btn" data-sfxp="${k}" style="flex:1 0 3.4rem;padding:.38rem .55rem;font-size:.78rem;">${l}</button>`).join('')}
            </div>
          </div>
          <div class="st-item">
            <div class="st-item-txt"><strong>Ambient soundscape</strong><small>Real rain on glass, alpine river loop &amp; brown noise</small></div>
            <div class="st-seg">
              ${[['off','Off'],['rain','Rain'],['wind','River'],['brown','Brown']].map(([v,l]) => `<button type="button" data-stg="ambient" data-stv="${v}" class="${(s.ambient || 'off') === v ? 'active' : ''}">${l}</button>`).join('')}
            </div>
          </div>
          <div class="st-item">
            <div class="st-item-txt"><strong>Ambient volume</strong><small id="st-avol-lbl">${Math.round((typeof s.ambientVol === 'number' ? s.ambientVol : 0.50) * 100)}%</small></div>
            <div class="st-range-wrap" style="max-width:13rem;">
              <input type="range" min="0.05" max="1" step="0.05" value="${typeof s.ambientVol === 'number' ? s.ambientVol : 0.50}" class="st-range" id="st-avol">
            </div>
          </div>
          <div class="st-item">
            <div class="st-item-txt"><strong>4-digit privacy lock</strong><small>Local curtain on app open (casual privacy, not server encryption)</small></div>
            <div class="ps-row" style="gap:.45rem;">
              ${s.pinEnabled ? '<button type="button" class="ps-btn" id="st-pin-chg" style="padding:.28rem .65rem;">Change</button>' : ''}
              <button type="button" class="ps-btn ${s.pinEnabled ? 'accent' : 'primary'}" id="st-pin-btn">${s.pinEnabled ? 'Disable' : 'Set PIN'}</button>
            </div>
          </div>
        </div>
      </div>

      <div class="ps-card">
        <div class="ps-card-head">
          <h3>Storage, Backup &amp; Reset</h3>
          <span class="ps-badge">${usedKB} KB · ${pctUsed}%</span>
        </div>
        <div class="plus-bar"><i style="width:${pctUsed}%"></i></div>
        <div class="ps-row">
          <button type="button" class="ps-btn primary" id="st-exp">Export full backup</button>
          <button type="button" class="ps-btn" id="st-imp">Restore backup</button>
        </div>
        <div class="ps-row" style="margin-top:.2rem;">
          <button type="button" class="ps-btn st-danger" id="st-rst-rt">Reset today’s routine</button>
          <button type="button" class="ps-btn st-danger" id="st-rst-vis">Reset visual defaults</button>
          <button type="button" class="ps-btn st-danger" id="st-rst-all">Reset Plus data</button>
        </div>
      </div>`;

    // Interactive 3D Stage Drag & Pointer Tilt
    const stage = body.querySelector('#st3d-stage');
    const card3d = body.querySelector('#st3d-card');
    if (stage && card3d) {
      let dragging = false;
      const moveCard = (cx, cy) => {
        const r = stage.getBoundingClientRect();
        const nx = Math.max(-0.5, Math.min(0.5, (cx - r.left) / r.width - 0.5));
        const ny = Math.max(-0.5, Math.min(0.5, (cy - r.top) / r.height - 0.5));
        card3d.style.setProperty('--rx', `${(-ny * 26).toFixed(1)}deg`);
        card3d.style.setProperty('--ry', `${(nx * 30).toFixed(1)}deg`);
        card3d.style.setProperty('--gx', `${Math.round((nx + 0.5) * 100)}%`);
        card3d.style.setProperty('--gy', `${Math.round((ny + 0.5) * 100)}%`);
      };
      stage.addEventListener('pointerdown', (e) => { dragging = true; card3d.classList.add('dragging'); moveCard(e.clientX, e.clientY); });
      stage.addEventListener('pointermove', (e) => { if (dragging || e.pointerType === 'mouse') moveCard(e.clientX, e.clientY); });
      const end = () => {
        dragging = false;
        card3d.classList.remove('dragging');
        card3d.style.setProperty('--rx', '6deg');
        card3d.style.setProperty('--ry', '-8deg');
      };
      stage.addEventListener('pointerup', end);
      stage.addEventListener('pointerleave', end);
      stage.addEventListener('pointercancel', end);
    }

    const syncUI = (rerender = false, touchRoutine = false) => {
      savePlus();
      applyVisuals();
      updateGoalPace();
      if (window.My27Sound) window.My27Sound.syncSettings(s);
      if (touchRoutine && rtActive) renderRoutinePage(false);
      if (rerender) renderSettingsTab(body, getRealSnapshot());
    };

    body.querySelectorAll('[data-stg]').forEach((b) => {
      b.onclick = () => {
        const k = b.dataset.stg;
        let v = b.dataset.stv;
        if (v === 'true') v = true;
        else if (v === 'false') v = false;
        else if (k === 'textScale') v = Number(v);
        s[k] = v;
        hapticTap(10);
        syncUI(true, k === 'weekStart' || k === 'time24');
      };
    });
    body.querySelectorAll('[data-stfont]').forEach((b) => {
      b.onclick = () => { plus.lettering = b.dataset.stfont; hapticTap(10); syncUI(true, false); };
    });

    const blurEl = body.querySelector('#st-blur');
    const blurLbl = body.querySelector('#st-blur-lbl');
    blurEl.oninput = () => {
      s.blur = Number(blurEl.value);
      blurLbl.textContent = `${s.blur.toFixed(1)} rem`;
      const chip = body.querySelectorAll('.st3d-chip')[1];
      if (chip) chip.textContent = `${s.blur.toFixed(1)}rem blur`;
      applySettings();
    };
    blurEl.onchange = () => syncUI(false, false);

    const bindSw = (id, key, touchRt, after) => {
      const btn = body.querySelector('#' + id);
      if (!btn) return;
      btn.onclick = () => {
        s[key] = !s[key];
        btn.setAttribute('aria-checked', String(s[key]));
        hapticTap(10);
        if (after) after(s[key]);
        else syncUI(false, Boolean(touchRt));
      };
    };
    bindSw('st-rim', 'rimGlow', false);
    bindSw('st-gyro', 'gyro', false, async (on) => {
      if (on && typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        try {
          const perm = await DeviceOrientationEvent.requestPermission();
          if (perm !== 'granted') { s.gyro = false; toast('Motion sensor permission denied.'); }
        } catch {
          s.gyro = false;
        }
      }
      syncUI(true, false);
    });
    bindSw('st-pace', 'showPace', false);
    bindSw('st-split', 'showSplit', true);
    bindSw('st-autoscroll', 'autoScrollRoutine', false);
    bindSw('st-autocollapse', 'autoCollapseDone', true);
    bindSw('st-hap', 'haptics', false);
    bindSw('st-snd', 'sound', false, () => { syncUI(false, false); if (s.sound) playChime(); });
    bindSw('st-music', 'music', false, () => {
      syncUI(false, false);
      window.My27Sound?.syncSettings(s);
    });
    body.querySelectorAll('[data-tune]').forEach((b) => {
      b.onclick = () => {
        s.musicTune = b.dataset.tune;
        s.music = true;
        s.sound = true;
        savePlus();
        body.querySelectorAll('[data-tune]').forEach((x) => x.classList.toggle('active', x === b));
        const msw = body.querySelector('#st-music'); if (msw) msw.setAttribute('aria-checked', 'true');
        const ssw = body.querySelector('#st-snd'); if (ssw) ssw.setAttribute('aria-checked', 'true');
        window.My27Sound?.previewTune?.(s.musicTune);
      };
    });
    const mvolEl = body.querySelector('#st-mvol');
    const mvolLbl = body.querySelector('#st-mvol-lbl');
    if (mvolEl) {
      mvolEl.oninput = () => {
        s.musicVol = Number(mvolEl.value);
        if (mvolLbl) mvolLbl.textContent = `${Math.round(s.musicVol * 100)}%`;
        window.My27Sound?.syncSettings(s);
      };
      mvolEl.onchange = () => syncUI(false, false);
    }

    body.querySelector('#st-chime-test').onclick = () => {
      if (window.My27Sound) window.My27Sound.preview('check');
    };
    body.querySelectorAll('[data-sfxp]').forEach((b) => {
      b.onclick = () => { if (window.My27Sound) window.My27Sound.preview(b.dataset.sfxp); };
    });
    const svolEl = body.querySelector('#st-svol');
    const svolLbl = body.querySelector('#st-svol-lbl');
    if (svolEl) {
      svolEl.oninput = () => {
        s.soundVol = Number(svolEl.value);
        if (svolLbl) svolLbl.textContent = `${Math.round(s.soundVol * 100)}%`;
        if (window.My27Sound) window.My27Sound.syncSettings(s);
      };
      svolEl.onchange = () => { syncUI(false, false); if (window.My27Sound) window.My27Sound.preview('tick'); };
    }
    const avolEl = body.querySelector('#st-avol');
    const avolLbl = body.querySelector('#st-avol-lbl');
    if (avolEl) {
      avolEl.oninput = () => {
        s.ambientVol = Number(avolEl.value);
        if (avolLbl) avolLbl.textContent = `${Math.round(s.ambientVol * 100)}%`;
        if (window.My27Sound) window.My27Sound.syncSettings(s);
      };
      avolEl.onchange = () => syncUI(false, false);
    }

    const bindInput = (id, key, isNum) => {
      const el = body.querySelector('#' + id);
      if (el) el.onchange = () => { s[key] = isNum ? Math.max(0, Number(el.value) || 0) : el.value.trim(); syncUI(false, true); };
    };
    bindInput('st-prot', 'proteinGoal', true);
    bindInput('st-wat', 'waterLiters', true);
    bindInput('st-slp', 'sleepHours', true);
    bindInput('st-wake', 'wakeLabel', false);
    bindInput('st-bed', 'sleepLabel', false);

    body.querySelector('#st-pin-btn').onclick = () => {
      if (s.pinEnabled) {
        s.pinEnabled = false;
        s.pinHash = '';
        sessionStorage.removeItem('ps_unlocked');
        syncUI(true);
        toast('Privacy PIN removed.');
      } else {
        openPinOverlay({
          mode: 'set',
          onSuccess: (pin) => {
            s.pinHash = hashPin(pin);
            s.pinEnabled = true;
            sessionStorage.setItem('ps_unlocked', '1');
            syncUI(true);
            toast('4-digit privacy PIN enabled.');
          },
        });
      }
    };
    const chg = body.querySelector('#st-pin-chg');
    if (chg) {
      chg.onclick = () => {
        openPinOverlay({
          mode: 'set',
          onSuccess: (pin) => {
            s.pinHash = hashPin(pin);
            s.pinEnabled = true;
            sessionStorage.setItem('ps_unlocked', '1');
            syncUI(true);
            toast('Privacy PIN updated.');
          },
        });
      };
    }

    body.querySelector('#st-exp').onclick = () => document.getElementById('bk')?.click();
    body.querySelector('#st-imp').onclick = () => document.getElementById('fl')?.click();

    const armReset = (id, label, action) => {
      const b = body.querySelector('#' + id);
      if (!b) return;
      let armed = false;
      let tm = 0;
      b.onclick = () => {
        if (!armed) {
          armed = true;
          b.classList.add('armed');
          b.textContent = 'Tap again to confirm';
          tm = setTimeout(() => { armed = false; b.classList.remove('armed'); b.textContent = label; }, 3500);
        } else {
          clearTimeout(tm);
          action();
        }
      };
    };
    armReset('st-rst-rt', 'Reset today’s routine', () => {
      plus.routineChecks = plus.routineChecks || {};
      delete plus.routineChecks[todayIso()];
      rtExpanded = {};
      syncUI(true);
      toast('Today’s routine checks cleared.');
    });
    armReset('st-rst-vis', 'Reset visual defaults', () => {
      const d = defaultSettings();
      Object.assign(s, { tilt: d.tilt, gyro: d.gyro, glass: d.glass, blur: d.blur, corners: d.corners, rimGlow: d.rimGlow, perf: d.perf, textScale: d.textScale });
      plus.color = 'amber';
      plus.world = 'night';
      plus.customPhoto = '';
      plus.lettering = 'sans';
      plus.layout = 'default';
      syncUI(true);
      toast('Visual defaults restored.');
    });
    armReset('st-rst-all', 'Reset Plus data', () => {
      localStorage.removeItem(PLUS_KEY);
      plus = defaultPlus();
      applyVisuals();
      toast('Plus & Club reset — reloading...');
      setTimeout(() => location.reload(), 450);
    });
  }

  function renderMiniLifeWheel(snap) {
    const arr = (snap.core && snap.core.life && snap.core.life[monthKey()]) || [0,0,0,0,0,0,0,0];
    const cols = ['#38bdf8','#34d399','#a78bfa','#fbbf24','#60a5fa','#f472b6','#fb923c','#2dd4bf'];
    const cx = 60, cy = 60, maxR = 48;
    const slices = arr.map((v, i) => {
      const a0 = (i * Math.PI) / 4 - Math.PI / 2;
      const a1 = ((i + 1) * Math.PI) / 4 - Math.PI / 2;
      const r = Math.max(8, ((Number(v) || 0) / 10) * maxR);
      const x1 = cx + r * Math.cos(a0), y1 = cy + r * Math.sin(a0);
      const x2 = cx + r * Math.cos(a1), y2 = cy + r * Math.sin(a1);
      return `<path d="M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${cols[i]}" fill-opacity="${v ? .62 : .14}" stroke="${cols[i]}" stroke-width="1"/>`;
    }).join('');
    return `<svg viewBox="0 0 120 120" width="110" height="110" aria-hidden="true">${slices}<circle cx="${cx}" cy="${cy}" r="14" fill="#0d132c" stroke="rgba(255,255,255,.25)"/></svg>`;
  }

  // ============ 3D POP-UP BOOK (Wired to #popb!) ============
  let bookPage = 0;
  function openPopUpBook() {
    bookPage = 0;
    const bd = ensureBackdrop('ps-book');
    renderBook(bd);
    requestAnimationFrame(() => bd.classList.add('open'));
  }

  function renderBook(bd) {
    const snap = getRealSnapshot();
    const wonMedals = MEDAL_DEFS.filter((m) => m.ok(snap)).length;
    const totalPages = 4;

    let pageHtml = '';
    if (bookPage === 0) {
      pageHtml = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;">
          <div style="display:flex;flex-direction:column;gap:.45rem;">
            <span class="ps-badge" style="align-self:flex-start;">The Pop-Up Book</span>
            <h2 class="pb-book-title">${esc(plus.userName ? plus.userName + "'s 2027" : 'My 2027')}</h2>
            <p class="ps-sub" style="margin:0;">Every checked box writes the next page of your year.</p>
          </div>
          ${plus.userPhoto
            ? `<img src="${plus.userPhoto}" class="pb-avatar" alt="">`
            : `<img src="${PIX}book.webp" class="pb-hero-art" alt="">`}
        </div>
        <div class="ps-row">
          <input id="bk-name" class="ps-input" style="max-width:14rem;" placeholder="Your name in the book" value="${esc(plus.userName)}">
          <label class="ps-btn" style="cursor:pointer;">Your photo<input type="file" accept="image/*" id="bk-photo" hidden></label>
        </div>`;
    } else if (bookPage === 1) {
      pageHtml = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;">
          <div>
            <span class="ps-badge">Chapter 1 · Momentum</span>
            <h2 class="pb-book-title" style="margin-top:.55rem;">Consistency so far</h2>
            <p class="ps-sub" style="margin:.4rem 0 0;">${snap.lifeRated}/8 life areas rated · ${wonMedals}/12 medals won.</p>
          </div>
          ${renderMiniLifeWheel(snap)}
        </div>
        <div class="pb-stats">
          <div class="pb-stat"><b>${snap.score}</b><span>Today’s score</span></div>
          <div class="pb-stat"><b>${snap.streak}</b><span>Day streak</span></div>
          <div class="pb-stat"><b>${snap.daysLogged}</b><span>Days logged</span></div>
        </div>`;
    } else if (bookPage === 2) {
      const goals = (snap.core && snap.core.plan && snap.core.plan.goals) || [];
      pageHtml = `
        <div>
          <span class="ps-badge">Chapter 2 · 2027 Goals</span>
          <h2 class="pb-book-title" style="margin-top:.55rem;">${snap.milestonesDone} of 16 milestones</h2>
        </div>
        <div class="ps-grid-2">
          ${goals
            .map(([title], i) => {
              const arr = (snap.core.goals && snap.core.goals[i]) || [0, 0, 0, 0];
              const pct = Math.round((arr.filter(Boolean).length / 4) * 100);
              return `<div class="ps-list-row" style="flex-direction:column;align-items:stretch;gap:.35rem;">
                <div style="display:flex;justify-content:space-between;"><strong>${esc(title)}</strong><span style="color:var(--p-s0);font-weight:700;">${pct}%</span></div>
                <div class="plus-bar"><i style="width:${pct}%"></i></div>
              </div>`;
            })
            .join('')}
        </div>`;
    } else {
      pageHtml = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;">
          <div>
            <span class="ps-badge">Chapter 3 · Trophy Shelf</span>
            <h2 class="pb-book-title" style="margin-top:.55rem;">${wonMedals} of 12 medals</h2>
            <p class="ps-sub" style="margin:.35rem 0 0;">Keep showing up — even rough days count when you do 1 thing.</p>
          </div>
          <img src="${PIX}medal.webp" class="pb-hero-art" alt="" style="animation:mdl 1.5s cubic-bezier(.3,.9,.3,1);">
        </div>`;
    }

    bd.innerHTML = `<div class="g no ps-sheet" role="dialog" aria-modal="true" aria-label="2027 Pop-Up Book">
      <div class="ps-head">
        <div class="ps-brand">${ICONS.book}<h2>2027 Pop-Up Book</h2></div>
        <button type="button" class="ps-close" id="pb-x" aria-label="Close">&times;</button>
      </div>
      <div class="ps-body">
        <div class="pb-stage">
          <div class="pb-book" key="${bookPage}">${pageHtml}</div>
          <div class="ps-row">
            <button type="button" class="ps-btn" id="pb-prev" ${bookPage === 0 ? 'disabled style="opacity:.4;"' : ''}>Previous</button>
            <span class="ps-sub">Page ${bookPage + 1} of ${totalPages}</span>
            <button type="button" class="ps-btn primary" id="pb-next" ${bookPage === totalPages - 1 ? 'disabled style="opacity:.4;"' : ''}>Next page</button>
          </div>
        </div>
      </div>
    </div>`;

    bd.querySelector('#pb-x').onclick = () => closeBackdrop('ps-book');
    bd.querySelector('#pb-prev').onclick = () => { if (bookPage > 0) { bookPage--; renderBook(bd); } };
    bd.querySelector('#pb-next').onclick = () => { if (bookPage < totalPages - 1) { bookPage++; renderBook(bd); } };

    const nm = bd.querySelector('#bk-name');
    if (nm) nm.onchange = (e) => { plus.userName = e.target.value.trim(); savePlus(); };
    const ph = bd.querySelector('#bk-photo');
    if (ph) {
      ph.onchange = (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => { plus.userPhoto = String(r.result); savePlus(); renderBook(bd); toast('Photo saved to your book.'); };
        r.readAsDataURL(f);
      };
    }
  }

  // ============ NATIVE 4TH TAB: ROUTINE (#vRoutine) ============
  const realWkName = () => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()];
  let rtDay = realWkName();
  let rtHideDone = false;
  let rtExpanded = {};
  let rtActive = false;

  function ensureRoutineView() {
    const app = document.getElementById('app');
    if (!app) return null;
    let vr = document.getElementById('vRoutine');
    if (!vr) {
      vr = document.createElement('div');
      vr.id = 'vRoutine';
      vr.hidden = true;
      const vLife = document.getElementById('vLife');
      if (vLife && vLife.nextSibling) app.insertBefore(vr, vLife.nextSibling);
      else app.appendChild(vr);
    }
    return vr;
  }

  function injectRoutineTab() {
    const tabs = document.getElementById('tabs');
    if (!tabs || tabs.querySelector('#rt-tab-btn')) return;
    const btn = document.createElement('button');
    btn.id = 'rt-tab-btn';
    btn.type = 'button';
    btn.setAttribute('aria-pressed', String(rtActive));
    btn.innerHTML = `${ICONS.clock}Routine`;
    btn.onclick = () => {
      if (rtActive) return;
      rtActive = true;
      rtDay = realWkName();
      const app = document.getElementById('app');
      const vr = ensureRoutineView();
      if (!app || !vr) return;
      app.dataset.pg = 'routine';
      vr.hidden = false;
      const sayEl = document.getElementById('say');
      if (sayEl) { sayEl.textContent = 'Daily Routine'; sayEl.className = ''; }
      tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderRoutinePage(cfg().autoScrollRoutine);
      window.scrollTo(0, 0);
      app.classList.remove('in', 'sw');
      void app.getBoundingClientRect();
      app.classList.add('in', 'sw');
    };
    const lifeBtn = tabs.children[1];
    if (lifeBtn) tabs.insertBefore(btn, lifeBtn);
    else tabs.appendChild(btn);

    tabs.querySelectorAll('button:not(#rt-tab-btn)').forEach((nb) => {
      if (nb.dataset.rtWatch) return;
      nb.dataset.rtWatch = '1';
      nb.addEventListener('click', () => {
        rtActive = false;
        const vr = document.getElementById('vRoutine');
        if (vr) vr.hidden = true;
        const rb = document.getElementById('rt-tab-btn');
        if (rb) rb.setAttribute('aria-pressed', 'false');
      });
    });
  }

  function renderRoutinePage(scrollToFocus) {
    const vr = ensureRoutineView();
    if (!vr) return;
    const todayWk = realWkName();
    const isToday = rtDay === todayWk;
    const iso = todayIso();
    const storeKey = isToday ? iso : `preview_${rtDay}`;
    plus.routineChecks = plus.routineChecks || {};
    const checks = plus.routineChecks[storeKey] || {};
    const slots = getRoutineSlots(rtDay);
    const doneCount = slots.filter((sl) => checks[sl.id]).length;
    const pct = Math.round((doneCount / slots.length) * 100);
    const circ = 2 * Math.PI * 88;
    const offset = circ - (pct / 100) * circ;
    const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
    const g = MESS_WEEK[rtDay];

    // Pick ONE focus card to expand by default: active Now slot if unticked, else first unticked slot
    const sCfg = cfg();
    const activeNow = isToday ? slots.find((sl) => !checks[sl.id] && nowMin >= sl.s && nowMin < sl.e) : null;
    const firstOpen = activeNow || slots.find((sl) => !checks[sl.id]) || null;
    const focusId = firstOpen ? firstOpen.id : null;
    const orderedDays = sCfg.weekStart === 'sun' ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : RT_DAYS;

    const visibleSlots = slots.filter((sl) => !rtHideDone || !checks[sl.id]);
    const listHtml = visibleSlots
      .map((sl) => {
        const done = Boolean(checks[sl.id]);
        const isNow = isToday && nowMin >= sl.s && nowMin < sl.e;
        const open = sl.id in rtExpanded ? rtExpanded[sl.id] : (sCfg.autoCollapseDone ? sl.id === focusId : !done);
        return `<div class="rt-item ${done ? 'done' : ''} ${isNow ? 'now' : ''}" data-rtid="${sl.id}">
          <span class="rt-node" aria-hidden="true"></span>
          <article class="g no rt-card">
            <div class="rt-head">
              <input type="checkbox" data-rtchk="${sl.id}" ${done ? 'checked' : ''} aria-label="${esc(sl.title)}">
              <div class="rt-head-mid" data-rtexp="${sl.id}">
                <div class="rt-meta">
                  <span class="rt-time">${esc(fmtTimeStr(sl.time, sCfg.time24))}</span>
                  <span class="rt-cat">${esc(sl.cat)}</span>
                  ${isNow ? '<span class="rt-now-pill">Now</span>' : ''}
                </div>
                <div class="rt-title">${esc(sl.title)}</div>
              </div>
              <button type="button" class="rt-chev ${open ? 'open' : ''}" data-rtexp="${sl.id}" aria-label="Toggle details" aria-expanded="${open}">${ICONS.chev}</button>
            </div>
            <div class="rt-acc ${open ? 'open' : ''}">
              <div class="rt-acc-in">
                <div class="rt-body">
                  <p class="rt-desc">${esc(sl.desc)}</p>
                  ${sl.eat ? `<div class="rt-call eat"><strong>Eat:</strong> ${esc(sl.eat)}</div>` : ''}
                  ${sl.avoid ? `<div class="rt-call avoid"><strong>Skip:</strong> ${esc(sl.avoid)}</div>` : ''}
                  ${sl.skin ? `<div class="rt-call skin"><strong>Skincare:</strong> ${esc(sl.skin)}</div>` : ''}
                  ${sl.tip ? `<div class="rt-call tip">${esc(sl.tip)}</div>` : ''}
                </div>
              </div>
            </div>
          </article>
        </div>`;
      })
      .join('');

    const rulesStripHtml = `<div class="rt-rules-strip" aria-label="Daily targets">
      <div class="g no rt-rule"><b>${Number(sCfg.proteinGoal) || 90}g Protein</b><span>Double dal, curd, plain milk &amp; PB</span></div>
      <div class="g no rt-rule"><b>${Number(sCfg.waterLiters) || 3.5}L+ Water</b><span>Carry a 1L bottle to classes &amp; gym</span></div>
      <div class="g no rt-rule"><b>SPF 50 + De-tan</b><span>Every morning · Wed &amp; Sun mask</span></div>
      <div class="g no rt-rule"><b>${Number(sCfg.sleepHours) || 7.5}h+ Sleep</b><span>In bed ${esc(fmtTimeStr(sCfg.sleepLabel || '11:00 PM', sCfg.time24))} · Wake ${esc(fmtTimeStr(sCfg.wakeLabel || '6:45 AM', sCfg.time24))}</span></div>
    </div>`;

    const prevScroller = vr.querySelector('#rt-scroller');
    const prevScrollTop = prevScroller ? prevScroller.scrollTop : 0;

    // Restore previous scroll before smooth glide to focus card (only when on same day)
    vr.innerHTML = `
      <aside class="g rt-side">
        <div class="rt-side-main">
          <div class="rt-side-dial-wrap">
            <div class="dial">
              <svg viewBox="0 0 200 200" aria-hidden="true">
                <circle cx="100" cy="100" r="88"/>
                <circle class="arc" cx="100" cy="100" r="88" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"/>
              </svg>
              <b>${pct}%</b>
            </div>
          </div>
          <div class="rt-side-info">
            <div class="rt-side-head">
              <h2 style="margin:0;font-size:1.08rem;">${isToday ? 'Today' : rtDay}</h2>
              ${sCfg.showSplit ? `<span class="rt-meta-pill">${esc(g.split)}</span>` : ''}
            </div>
            <span class="rt-side-sub">${doneCount} of ${slots.length} blocks done</span>
            <div class="ps-row rt-side-actions">
              <button type="button" class="ps-btn ${rtHideDone ? 'active' : ''}" id="rt-hide">${rtHideDone ? 'Show all' : 'Hide done'}</button>
              ${!isToday ? '<button type="button" class="ps-btn" id="rt-today">Today</button>' : ''}
            </div>
          </div>
        </div>

        <div class="rt-side-foot">
          <div class="rt-days" role="group" aria-label="Select weekday">
            ${orderedDays.map((d) => `<button type="button" class="rt-day ${d === rtDay ? 'active' : ''} ${d === todayWk ? 'today' : ''}" data-rtday="${d}">${d}</button>`).join('')}
          </div>
          ${g.special ? `<div class="rt-special">${esc(g.special)}</div>` : ''}
        </div>
      </aside>
      <div class="rt-scroll-shell">
        <div class="rt-list-wrap" id="rt-scroller">
          <div class="rt-timeline">
            ${listHtml || '<div class="g no rt-card" style="text-align:center;"><strong style="color:var(--p-s0);">All routine blocks complete.</strong></div>'}
          </div>
          ${rulesStripHtml}
        </div>
      </div>`;

    const activeDayBtn = vr.querySelector('.rt-day.active');
    const daysWrap = vr.querySelector('.rt-days');
    if (activeDayBtn && daysWrap) {
      daysWrap.scrollLeft = Math.max(0, activeDayBtn.offsetLeft - daysWrap.clientWidth / 2 + activeDayBtn.offsetWidth / 2);
    }

    const nextScroller = vr.querySelector('#rt-scroller');
    if (nextScroller && prevScrollTop > 0) {
      nextScroller.style.scrollBehavior = 'auto';
      nextScroller.scrollTop = prevScrollTop;
      void nextScroller.offsetTop;
      nextScroller.style.scrollBehavior = '';
    }

    vr.querySelectorAll('[data-rtday]').forEach((b) => {
      b.onclick = () => { rtDay = b.dataset.rtday; rtExpanded = {}; renderRoutinePage(true); };
    });
    vr.querySelector('#rt-hide').onclick = () => { rtHideDone = !rtHideDone; renderRoutinePage(false); };
    const tb = vr.querySelector('#rt-today');
    if (tb) tb.onclick = () => { rtDay = realWkName(); rtExpanded = {}; renderRoutinePage(true); };

    vr.querySelectorAll('[data-rtchk]').forEach((chk) => {
      chk.onchange = () => {
        const id = chk.dataset.rtchk;
        plus.routineChecks[storeKey] = plus.routineChecks[storeKey] || {};
        plus.routineChecks[storeKey][id] = chk.checked;
        hapticTap(chk.checked ? 14 : 8);
        if (chk.checked) {
          const allDone = slots.every((sl) => Boolean(plus.routineChecks[storeKey][sl.id]));
          playSfx(allDone ? 'routineDone' : 'check');
          if (sCfg.autoCollapseDone) rtExpanded[id] = false;
          const nextOpen = slots.find((sl) => sl.id !== id && !plus.routineChecks[storeKey][sl.id]);
          if (nextOpen && sCfg.autoCollapseDone) rtExpanded[nextOpen.id] = true;
        } else {
          playSfx('uncheck');
          rtExpanded[id] = true;
        }
        savePlus();
        renderRoutinePage(chk.checked && sCfg.autoScrollRoutine);
      };
    });

    // Toggle accordion smoothly WITHOUT rebuilding the whole DOM (preserves CSS 0fr->1fr transition & scroll position!)
    vr.querySelectorAll('[data-rtexp]').forEach((el) => {
      el.onclick = () => {
        const id = el.dataset.rtexp;
        const item = vr.querySelector(`.rt-item[data-rtid="${id}"]`);
        if (!item) return;
        const acc = item.querySelector('.rt-acc');
        const chev = item.querySelector('.rt-chev');
        const willOpen = !acc.classList.contains('open');
        rtExpanded[id] = willOpen;
        acc.classList.toggle('open', willOpen);
        if (chev) {
          chev.classList.toggle('open', willOpen);
          chev.setAttribute('aria-expanded', String(willOpen));
        }
      };
    });

    if (scrollToFocus && focusId) {
      setTimeout(() => {
        const target = vr.querySelector(`.rt-item[data-rtid="${focusId}"]`);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 90);
    }
  }

  // Boot cleanly and observe live DOM updates
  function boot() {
    applyVisuals();
    hookNativeChrome();
    ensureRoutineView();
    injectRoutineTab();
    renderInlineTrackers();
    updateGoalPace();

    // Keep Routine tab attached whenever native pages() re-renders #tabs (disconnect guard prevents loops)
    const tabsEl = document.getElementById('tabs');
    if (tabsEl) {
      const tabsObs = new MutationObserver(() => {
        tabsObs.disconnect();
        injectRoutineTab();
        tabsObs.observe(tabsEl, { childList: true });
      });
      tabsObs.observe(tabsEl, { childList: true });
    }

    // Watch #goals for native updates (disconnect + rAF guard prevents infinite MutationObserver freeze!)
    const gEl = document.getElementById('goals');
    if (gEl) {
      let gRaf = 0;
      const gObs = new MutationObserver(() => {
        if (gRaf) return;
        gRaf = requestAnimationFrame(() => {
          gRaf = 0;
          gObs.disconnect();
          updateGoalPace();
          gObs.observe(gEl, { childList: true, subtree: true });
        });
      });
      gObs.observe(gEl, { childList: true, subtree: true });
    }

    const sEl = document.getElementById('n');
    if (sEl) {
      new MutationObserver(() => {
        if (plus.customPhoto && window.LOOK !== 'photo') window.LOOK = 'photo';
      }).observe(sEl, { childList: true, characterData: true, subtree: true });
    }

    // Keep chosen Plus world / custom photo synced when native #tabs or #look are clicked
    document.addEventListener('click', (e) => {
      const lookBtn = e.target.closest && e.target.closest('#look button');
      if (lookBtn) {
        const name = (lookBtn.textContent || '').trim().toLowerCase();
        if (['night', 'alpine', 'desert'].includes(name)) {
          plus.world = name;
          plus.customPhoto = '';
          savePlus();
          setTimeout(applyVisuals, 30);
        }
        return;
      }
      if (e.target.closest && e.target.closest('#tabs button')) {
        setTimeout(() => {
          applyVisuals();
          renderInlineTrackers();
          updateGoalPace();
        }, 40);
      }
    });

    // Restore background scrolling cleanly on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeBackdrop('ps-studio');
        closeBackdrop('ps-book');
      }
    });

    // Expose single-source-of-truth theme & settings updater so Settings, More menu, Onboarding & Ctrl+K NEVER desync!
    window.My27ApplyTheme = (patch = {}) => {
      if (patch.world) {
        plus.world = patch.world;
        plus.customPhoto = '';
        const w = WORLDS.find((x) => x.id === patch.world) || WORLDS[0];
        const ck = getCoreKey();
        const cd = readCore();
        if (cd && cd.plan) { cd.plan.look = w.base; try { localStorage.setItem(ck, JSON.stringify(cd)); } catch {} }
        if (window.My27Sound) window.My27Sound.play('worldShift');
      }
      if (patch.color) plus.color = patch.color;
      if (patch.lettering) plus.lettering = patch.lettering;
      if (patch.settings && typeof patch.settings === 'object') {
        plus.settings = Object.assign(defaultSettings(), plus.settings || {}, patch.settings);
      }
      if (patch.userName !== undefined) plus.userName = patch.userName;
      savePlus();
      applyVisuals();
      if (window.My27Sound?.syncSettings) window.My27Sound.syncSettings(cfg());
      if (document.getElementById('plus-inline-strip')) renderInlineTrackers();
      updateGoalPace();
    };
    init3DTilt();
    maybeShowPinLock();
    window.openPlusStudio = (tab) => openStudio(tab === 'settings' ? 'look' : tab);
    window.openPopUpBook = openPopUpBook;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 150));
  } else {
    setTimeout(boot, 150);
  }
})();
