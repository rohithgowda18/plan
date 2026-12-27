# My 2027 Planner & 3D Fitness Studio — Complete Project Overview

> **Standalone personal web, PWA, and Android app** combining the exact 1:1 **My 2027** liquid-glass planner, the **Plus & Club Suite**, a native **Daily Hostel Routine & Mess Guide** tab, **Settings & 3D Studio**, and a real **360° Three.js 3D Metallic Anatomy Fitness Studio**.
>
> **Important separation:** This project (`my-2027-planner`) is completely separate from `hostel-fitness-app`.

---

## 1. Quick Snapshot

| Property | Value |
| --- | --- |
| **Project Directory** | `C:\Users\rohit\Desktop\study\projects\my-2027-planner` |
| **App Name** | `My 2027` |
| **Android Package ID** | `com.rohith.my2027planner` |
| **Version** | `1.0.0` |
| **Android APK Output** | `android/app/build/outputs/apk/debug/app-debug.apk` (**12.97 MB**) |
| **Android SDK Levels** | `minSdk 22` · `compileSdk 34` · `targetSdk 34` |
| **Live Web Build** | `dist/` (`assets/index-DWWgNPSE.js` ~709.9 KB + PWA service worker) |
| **Assets (`public/p27/`)** | **179 files** (**8.95 MB**) including 3D `muscles.glb` & `protein-bowl.webp` |
| **Data Persistence** | 100% local-first (`localStorage`) + optional Google Apps Script cloud sync + JSON backup/restore |
| **Architecture** | Vanilla ES/IIFE layered on exact native `index.html` WebGL2 engine + ES-module Three.js 3D engine |

---

## 2. Tech Stack & Tools Used

### Frontend & Runtime
- **HTML5 / CSS3 / Vanilla JavaScript (ES2020+)** — native planner engine (`index.html`), Plus/Club/Routine/Settings extension (`public/plus-addons.js` + `public/plus-addons.css`), and Fitness Studio UI (`public/fitness-studio.js` + `public/fitness-studio.css`).
- **Custom WebGL2 Fragment Shader Engine (`#real`, fallback `#sky`)** — live atmospheric backgrounds (animated water ripples, stars, aurora, sunrise interpolation driven by daily score `window.SUN`), real-time glass refraction (`F3` shader sampling up to 12 `.g:not(.no)` surfaces), blur passes, cursor spotlight, and custom photo upload (`window.PHOTO`).
- **Three.js (`^0.188.0`)** + **`meshoptimizer` (`^1.3.0`)** — real 360° metallic PBR 3D human anatomy engine (`src/fitness3d.js`) with:
  - `GLTFLoader` + `MeshoptDecoder` loading quantized `muscles.glb` (177 sculpted 3D meshes)
  - `RoomEnvironment` + `PMREMGenerator` HDR studio reflections
  - `OrbitControls` with damping & true `THREE.Spherical` shortest-angle camera fly-to arcs
  - `ACESFilmicToneMapping` + procedural striated muscle-fiber bump texture
  - `LatheGeometry` smooth featureless chrome mannequin head replacing 28 exposed skull/facial muscles
  - Subtle normal inflation (`+0.0028m`) for fuller athletic proportions
- **Web Audio API** — zero-asset synthesized glass chime when completing tasks.
- **Vibration API** — optional tactile haptic feedback on Android.
- **DeviceOrientation API** — optional mobile gyroscope tilt for the 3D Settings preview stage.
- **Typography** — Apple-style `ui-rounded` / `SF Pro Rounded` headings & numeric dials with optional **Editorial Serif** (`Iowan Old Style` / `Palatino` / `Georgia`).

### Build Tooling & Packaging
- **Vite (`^6.0.3`, built with `6.4.6`)** — fast dev server, ES module bundling (`src/fitness3d.js` → `dist/assets/index-*.js`), and `base: './'` for offline WebView compatibility.
- **vite-plugin-pwa (`^0.21.1`) / Workbox** — auto-updating service worker (`sw.js`), precache manifest, and `manifest.webmanifest`.
- **Capacitor (`^6.2.0`)** (`@capacitor/core`, `@capacitor/android`, `@capacitor/cli`) — wraps `dist/` into a native Android WebView app (`androidScheme: 'https'`).
- **Gradle `8.10.2` + JDK 23 + Android SDK 34** — builds the installable debug APK.

### Verification & Asset Pipeline Tools Used During Development
- **Python 3.13 + Playwright (Chrome headless + SwiftShader WebGL)** — desktop (`1280×800`) and mobile (`360×800`) screenshot inspection, FPS checks, console/404 checks, and automated 43/43 Settings control audit.
- **Node.js `v24`** — syntax checks (`node --check`), Vite builds, npm tooling.
- **REA (Reverse Engineer Anything) MCP** — inspected reference `base.apk` (confirmed it was a Chrome WebAPK shell pointing to `/my-planner`, zero embedded anatomy/fitness code).
- **Nano Banana (`image-generator`)** — generated photorealistic transparent `protein-bowl.webp` (`17.6 KB`).
- **3D Anatomy Asset Source** — `muscles.glb` (`1.67 MB`, 177 meshes) from **BodyParts3D / © DBCLS (CC BY-SA 2.1 JP)** via OrganUI Muscles (`organui/muscles-3d`). Attribution is displayed inside the Fitness **Coach** tab.

---

## 3. Complete Architecture & File Map

```text
my-2027-planner/
├── index.html                  # Native My 2027 core app + WebGL2 glass/sky engine (157.5 KB)
├── vite.config.ts              # Vite + PWA manifest configuration (base: './')
├── capacitor.config.ts         # Capacitor app config (com.rohith.my2027planner)
├── package.json                # Dependencies & scripts (dev, build, preview, cap:sync)
├── tsconfig.json               # TypeScript config (unused legacy React files below)
├── PROJECT_OVERVIEW.md         # This document
│
├── src/
│   ├── fitness3d.js            # ACTIVE: Three.js 360° metallic anatomy engine (33.9 KB)
│   ├── App.tsx                 # Legacy/unused prototype file (not loaded by index.html)
│   ├── main.tsx                # Legacy/unused prototype file
│   ├── index.css               # Legacy/unused prototype file
│   ├── types.ts                # Legacy/unused prototype file
│   ├── components/             # Legacy/unused prototype components (LifeWheel, TrackerCards)
│   └── data/defaults.ts        # Legacy/unused prototype defaults
│
├── public/
│   ├── plus-addons.js          # Plus & Club Suite, Routine tab, Settings & 3D Studio, Book, Sync (126.8 KB)
│   ├── plus-addons.css         # Liquid-glass Plus/Club/Routine/Settings styles & mobile CSS (56.6 KB)
│   ├── fitness-studio.js       # Fitness Planner Plus UI, workout logger, barbell, AI, Coach (49.6 KB)
│   ├── fitness-studio.css      # Home-parity WebGL liquid-glass Fitness styles & mobile CSS (19.9 KB)
│   ├── icon.svg                # App vector icon
│   └── p27/                    # 179 runtime assets (8.95 MB total)
│       ├── icon-180.png / icon-512.png
│       ├── ring0.webp, ring1.webp, ring0s.webp, ring1s.webp
│       ├── medal.webp, book.webp, shoe.webp, bead*.webp, tube*.webp, knob.webp
│       ├── w/l00.webp … l32.webp (progressive water glass fill renders)
│       ├── lake-*.webp, desert-*.webp, peak-*.webp (world backgrounds & masks)
│       ├── mood0.webp … mood4.webp, o-*.webp (life wheel category icons)
│       └── fit/
│           ├── muscles.glb         # 177-mesh CC BY-SA 2.1 JP 3D muscle anatomy (1.67 MB)
│           └── protein-bowl.webp   # Transparent photorealistic meal bowl render (17.6 KB)
│
├── dist/                       # Production Vite + PWA build output
└── android/                    # Native Capacitor Android project (Gradle 8.10.2)
    └── app/
        ├── src/main/assets/public/ # Synced web bundle + cordova.js stubs
        ├── src/main/res/values/    # colors.xml, ic_launcher_background.xml (#0a1230)
        └── build/outputs/apk/debug/app-debug.apk  # Final installable APK (12.97 MB)
```

---

## 4. All Features — Complete Breakdown

### A. Core Planner (`Today`, `Life`, `My 2027`)
Exact 1:1 recreation of **My 2027** with native WebGL liquid-glass refraction:
- **Dynamic Greeting & Score Ring:** Time-aware greeting (`Good morning/afternoon/evening`), native glossy metallic `ring0.webp` / `ring1.webp` dial that lights up and brightens the sky as your daily score climbs (`0–100`).
- **3 Interactive Tracker Cards:**
  - **Water:** Progressive 3D glass fill (`l00.webp` → `l32.webp`) with `−` / `+ 1 glass` controls.
  - **Sleep:** Draggable moon-phase arc dial.
  - **Move:** Running shoe card with slide-to-finish control.
- **Pick a Challenge:** Multi-day streak challenges (`Dry January`, `Walk every day`, `No added sugar`, `In bed by 11`, `Read 10 pages`, `No phone the first hour`, `No takeout`, `Make my own`).
- **Top 3 & Habits:** Daily priority tasks, checkable habit list, `Rough day?` recovery mode, quick-capture input, streak counter (`days in a row`), and full-year timeline bar (`2027 · Open the pop-up book`).
- **Life Tab:** 8-area Life Wheel (`Work`, `Body`, `Money`, `Home`, `Mind`, `Love`, `Family`, `Fun`) with visual scoring.
- **My 2027 Tab:** Yearly goals with live progress rings and **Edit** mode.
- **Make it mine:** Built-in prompt loop to customize planner JSON fields (`name`, `habits`, `goals`, `top`, `week`, `cards`, `move`, `climb`) with an AI assistant.
- **Native More Menu (`…`):** Quick background switcher (`Night`/`Alpine`/`Desert`), JSON **Back up** (`#bk`), **Restore** (`#fl`), phone install guide, and shortcut to Settings & 3D Studio.

### B. Native 4th Tab — `Routine` (Hostel Fitness, Mess Diet & Skincare)
Exercise-free morning-to-night daily schedule synced with the **Settings & 3D Studio** targets:
- **Weekday Strip (`Mon`–`Sun`):** Switches day-specific mess menus, split labels (`Push` / `Pull` / `Legs & Core` / `Rest`), and special protocols (e.g., **Wed & Sun 5-min Besan + Curd De-tan Mask & Linen Wash**).
- **Daily Progress Dial:** Shows completion `%`, `X of Y blocks done`, `Hide done` toggle, and quick `Today` return button.
- **Vertical Timeline with Live `NOW` Highlight:** Active block glows with accent border and `NOW` badge; smooth CSS-grid accordions expand/collapse details (`Eat`, `Skip`, `Skincare`, and `Tip` callouts).
- **Auto-Collapse & Auto-Scroll:** Ticking a block smoothly folds it and brings the next block into focus (both configurable in Settings).
- **Scrollable Daily Targets Strip:** Live-synced **Protein (`g`)**, **Water (`L+`)**, **SPF 50 + De-tan**, and **Sleep (`hrs`) / Wake & Bedtime** labels.
- **High-Contrast Dark Glass:** Tuned specifically so every word stays razor-sharp across bright wallpapers (`Alpine`, `Desert`, `Sakura`, `Aurora`).

### C. `Planner | Fitness` Switcher — 3D Fitness Anatomy Studio
Shares the **exact Home-page WebGL liquid-glass visual system** (7 native `.g` glass surfaces refracting the live aurora lake behind the open-sky 3D body):

#### 3D Interactive Metallic Body (`src/fitness3d.js`)
- **Full 360° Orbit & Zoom:** Drag to rotate, pinch/scroll to zoom, click any 3D muscle directly via raycasting with hover tooltip.
- **Smooth Featureless Chrome Mannequin Head** + **subtle normal inflation** for sleek CGI athletic proportions.
- **7 Body Metal Finishes:** `Obsidian`, `Steel`, `Gold`, `Rose`, `Emerald`, `Pearl`, `Chrome`.
- **6 Emissive Burn Glow Colors:** `Red` (`#d91616` molten crimson-ruby), `Orange`, `Cyan`, `Pink`, `Violet`, `Lime`.
- **Camera Controls Dock (`#fit-dock-bar`):** `Front`, `Back`, `360°`, `Spin` auto-rotate, `Man` / `Woman` proportions toggle, and `KG` / `LB` unit toggle.
- **11 Muscle Groups · 36 Sub-Muscle Bands** split cleanly in real 3D geometry (e.g. `Upper / Middle / Lower Chest`, `Front / Side / Rear Delt`, `Upper / Mid / Lower Traps`, `Lats`, `Erectors`, `Bicep Long / Short / Brachialis`, `Tricep Long / Lateral / Medial`, `Forearm Flexors / Extensors`, `Upper / Lower Abs / Obliques / Serratus`, `Quads`, `Glutes`, `Hamstrings`, `Calves / Soleus / Tibialis`).
- **True Spherical Shortest-Angle Fly-To:** Clicking a muscle or sub-head smoothly orbits around the torso (never clipping through it) with per-sub-muscle camera angles and isolated emissive highlight.

#### Right Glass Panel (5 Tabs + Live Detail Drawer)
1. **Workout:** 6 splits (`Push`, `Pull`, `Legs & Core`, `Full Body`, `Upper`, `Lower`), **25 built-in exercises** + `+ Custom` exercise builder, one-tap set bubbles cycling **`N → W (Warm-up) → S (Superset) → D (Drop set) → Delete`**, automatic double-progression chips (`+2.5 kg`), and floating **Rest Timer pill** (`+30s` / `Skip`).
2. **Muscles:** Weekly set heatmap across all 11 muscle groups; tap any group to fly the 3D camera in and open the **Sub-Muscle Detail Drawer** with Direct vs Indirect set breakdown, recovery status badge (`Fresh`, `Primed`, `Recovering`, `Fatigued`), training cues, and quick `+ Log` buttons.
3. **Barbell:** Visual barbell plate loader calculating exact per-side plates in **KG** or **LB**, switchable bar weight (`20 kg`/`15 kg` or `45 lb`/`35 lb`), and theme-matched `−5 / −2.5 / +2.5 / +5` controls.
4. **AI (Claude AI Trainer):** Free copy/paste loop — copies 4-week volume & sub-muscle stats as a prompt, pastes JSON reply back to auto-update next week's weights & reps.
5. **Coach:** **Strong / Hevy CSV workout importer**, **54-day lifting volume heatmap**, **Coach Mode Wall** (coach name + client adherence cards), and CC BY-SA 2.1 JP anatomy attribution.

#### Left Score & Fuel Cards
- **Glossy Fitness Score Ring (`ring0`/`ring1`):** Hue-matched to active burn color (`--fit-ring-hue`), showing daily score, remaining split sets, `sets today`, and `this week`.
- **Water Card:** Synced directly with the core Planner's daily water tracker (`l00`/`l32.webp`).
- **Protein Card:** Photorealistic `protein-bowl.webp` card tracking daily grams against the Settings protein goal (`+ 30 g` / `− 10 g`).

### D. `Plus & Club` Studio Modal (7 Tabs)
1. **Look:** 6 accent colors (`Amber`, `Mint`, `Sky Blue`, `Violet`, `Rose`, `White`) recoloring rings, arcs, checkboxes & glows; 6 live WebGL worlds (`Night`, `Alpine`, `Desert`, `Aurora`, `Ocean`, `Sakura`); **custom background photo upload** rendered inside WebGL; lettering style (`Clean Sans` / `Editorial Serif`); and layout reordering (`Default` / `Tasks left`).
2. **Trackers:** Toggle all 6 built-in trackers + create **custom trackers** that render inline as `.g` glass cards on `Today`.
3. **Day Letter:** Daily AI planning letter loop (copy/paste prompt + JSON Top-3 suggestion import) + Sunday reflection log.
4. **12 Medals:** Wall of 12 achievement medals using real `medal.webp` artwork and real parsed streak/goal counts.
5. **Club Suite:** 5 bundled sub-tools:
   - **Vision Board** (8 life categories + optional photo cards)
   - **Family Cards** (occasion card drafter)
   - **TV Cleanup** (subscription keep/drop savings tracker)
   - **Video System** (6-room checklist, hooks & script builder)
   - **Launch Toolkit** (launch tool readiness checklist)
6. **Sync & Alerts:** Optional **Google Apps Script** cloud backup/restore (bundled template snippet), full JSON bundle export/import (`__bundle: 'my2027-plus-v2'`), and daily morning/evening reminder preferences.
7. **Settings & 3D Studio** (also reachable via `#mo` More menu):
   - **Interactive 3D Glass Preview Stage** with live score ring, bobbing `medal.webp`, floating spec chips, perspective grid, drag/pointer tilt, and mobile gyroscope tilt.
   - **3D Depth & Glass Material:** Glass material (`Crystal` / `Frosted` / `Obsidian`), 3D pointer tilt (`Off` / `Subtle` / `Deep`), corner softness (`Sharp` / `Rounded` / `Pillow`), blur depth slider (`0.5–2.4 rem`), performance mode (`Full 3D` / `Auto` / `Calm`), specular 3D rim glow, mobile gyroscope tilt.
   - **Display & Typography:** Text scale (`92%` / `100%` / `110%`), lettering (`Clean Sans` / `Editorial Serif`), Routine clock (`12h` / `24h`), goal pace badges (`Ahead` / `On track` / `Behind`), gym split pill toggle.
   - **Routine & Daily Targets:** Week start (`Mon` / `Sun`), auto-scroll to active block, auto-collapse ticked blocks, editable **Protein (`g`)**, **Water (`L`)**, **Sleep (`hrs`)**, **Wake**, and **Bedtime** targets.
   - **Haptics, Sound & Privacy Lock:** Android vibration toggle, soft Web Audio glass chime + Test button, **4-digit local privacy PIN lockpad** (`Set PIN` / `Change` / `Disable` with hashed storage).
   - **Storage, Backup & Reset:** Live `localStorage` KB meter, Export/Restore shortcuts (`#bk` / `#fl`), and two-tap safety resets (`Reset today's routine`, `Reset visual defaults`, `Reset Plus data`).

### E. Interactive 3D Pop-Up Book (`Open the pop-up book`)
Multi-page flipbook summarizing your year, personalized name & avatar photo, streak stats, life wheel summary, and unlocked medals.

---

## 5. `localStorage` Keys

| Key | Purpose |
| --- | --- |
| `my2027-web` (or `my2027-<id>`) | Core planner data (daily water/sleep/move, Top 3, habits, goals, challenges, Life Wheel, chosen base look) |
| `my_2027_plus_v2` | Plus & Club data (accent, world, custom photo, lettering, layout, custom trackers, Day Letter, Sunday log, Club Suite, routine checks, cloud URL, all `settings`) |
| `my_2027_fitness_v2` | Fitness Studio data (gender, metal, burn, unit, split, spin, barbell weights, rest timer, custom exercises, weight/rep overrides, workout logs, daily protein, coach wall) |

---

## 6. Performance, Stability & Mobile Optimizations

- **Eliminated `cfg()` reference-detach bug** in `public/plus-addons.js` so all **43/43** Settings controls persist cleanly.
- **Prevented infinite `MutationObserver` freeze** on `#goals` and `#tabs` using `disconnect()` + `requestAnimationFrame` coalescing + equality checks.
- **Paused background Three.js rendering** when the browser tab is hidden, Fitness view is closed, or a modal is open; capped WebGL DPR at `1.5×`.
- **Throttled `#real` WebGL background shader** to `140ms` under open modals and `90ms` in `Calm` mode (normal `24ms`).
- **GPU-friendly glass & tilt:** Disabled 3D pointer tilt on WebGL-refracted `.g:not(.no)` and scrolling Routine cards; capped `.g.no` blur radii; added `contain: layout style` on `.rt-item`; disabled blur & canvas filters in `Calm` mode.
- **Fixed `#real` vs `#sky` wallpaper targeting** so `Aurora`, `Ocean`, and `Sakura` visibly tint the live WebGL canvas.
- **Mobile `360×800` polish:** `display: contents` on `#vFitness` places the glass dock right beneath the 3D body (`Header → 3D Body → Dock → Score → Fuel → Workout`); unclipped `54px` Settings bottom-sheet tab bar; compact floating 3D preview card; single-line rest timer pill behind modals (`z-index: 55`); `html, body { background: #070b1a; }` preventing white rubber-band flashes; `font-size: 16px` inputs preventing iOS/Android auto-zoom.

---

## 7. Build & Android APK Commands

### Web Development & Build
```powershell
cd "C:\Users\rohit\Desktop\study\projects\my-2027-planner"
npm run dev        # Local Vite dev server
npm run build      # Builds dist/ + PWA service worker
npm run preview    # Previews production dist/ locally
```

### Sync & Build Android Debug APK
```powershell
$proj = "C:\Users\rohit\Desktop\study\projects\my-2027-planner"
npm run build
robocopy "$proj\dist" "$proj\android\app\src\main\assets\public" /MIR /NFL /NDL /NJH /NJS /NC /NS /NP
# Keep Capacitor's empty cordova.js and cordova_plugins.js stubs in assets/public/

$env:JAVA_HOME = "C:\Program Files\Java\jdk-23"
$env:ANDROID_HOME = "C:\Users\rohit\AppData\Local\Android\Sdk"
$env:ANDROID_SDK_ROOT = "C:\Users\rohit\AppData\Local\Android\Sdk"
cd "$proj\android"
.\gradlew.bat assembleDebug --no-daemon
```

> **Note:** `npx cap sync android` currently requires local `typescript` to parse `capacitor.config.ts`. If you add new native Capacitor plugins later, either install `typescript` as a dev dependency (`npm install -D typescript`) or convert `capacitor.config.ts` to `capacitor.config.json`.

**Latest APK Location:**
`C:\Users\rohit\Desktop\study\projects\my-2027-planner\android\app\build\outputs\apk\debug\app-debug.apk` (**12.97 MB**)

---

## 8. Attribution & Verification Status

- **3D Anatomy Model:** `BodyParts3D / © DBCLS (CC BY-SA 2.1 JP)` via OrganUI Muscles (`organui/muscles-3d`).
- **Automated Verification (2026-12-27):**
  - `SETTINGS AUDIT`: **43/43 PASSED**
  - Desktop (`1280×800`) & Mobile (`360×800`): **0 console errors · 0 page errors · 0 horizontal overflow**
  - Visual screenshot verification completed for **Home**, **Fitness** (idle, active ruby, 3-band Chest, Back/Lats, Barbell), **Routine** (`Night`, `Aurora`, `Alpine`, `Sakura`, mobile), **Settings & 3D Studio** (desktop + mobile), and **Look** tab (mobile).
  - Android APK zip check confirmed all updated JS, CSS, `index.html`, `muscles.glb`, `protein-bowl.webp`, and Cordova stubs are bundled.
