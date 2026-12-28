import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

// Flagship PBR finishes: default 'clean' = openGym-inspired matte slate + 5-step Yellow→Orange→Red heatmap!
// Also keeps 'atlas' (Medical Atlas terracotta + ivory tendons) and 'obsidian' (Dark mirror metal).
const METAL_PBR = {
  clean:    { color: 0x455166, metalness: 0.06, roughness: 0.72, clearcoat: 0.06, clearcoatRoughness: 0.78, clean: true },
  atlas:    { color: 0xc85d46, metalness: 0.04, roughness: 0.50, clearcoat: 0.16, clearcoatRoughness: 0.44, atlas: true },
  obsidian: { color: 0x161a22, metalness: 0.92, roughness: 0.22, clearcoat: 0.92, clearcoatRoughness: 0.14 },
  steel:    { color: 0x8ea0b5, metalness: 0.92, roughness: 0.25, clearcoat: 0.56, clearcoatRoughness: 0.21 },
  gold:     { color: 0xd9a438, metalness: 0.96, roughness: 0.22, clearcoat: 0.65, clearcoatRoughness: 0.18 },
  rose:     { color: 0xc98890, metalness: 0.92, roughness: 0.24, clearcoat: 0.58, clearcoatRoughness: 0.20 },
  emerald:  { color: 0x26a377, metalness: 0.88, roughness: 0.24, clearcoat: 0.62, clearcoatRoughness: 0.20 },
  pearl:    { color: 0xe7e2d8, metalness: 0.34, roughness: 0.22, clearcoat: 0.92, clearcoatRoughness: 0.12 },
  chrome:   { color: 0xdce2ea, metalness: 1.00, roughness: 0.11, clearcoat: 1.00, clearcoatRoughness: 0.08 },
};

// openGym-matched 5-step matte fatigue/training heatmap (l0 slate -> l1 soft yellow -> l2 gold -> l3 orange -> l4 red)
const OPENGYM_RAMP = {
  inert:  new THREE.Color('#2c3442'),
  l0:     new THREE.Color('#475569'),
  l1:     new THREE.Color('#8c8241'), // soft warm yellow mixed with slate
  l2:     new THREE.Color('#eab308'), // yellow
  l3:     new THREE.Color('#f97316'), // orange
  l4:     new THREE.Color('#ef4444'), // crimson red
  dim:    new THREE.Color('#293140'),
};
function openGymColorForHeat(heat) {
  if (heat >= 0.82) return OPENGYM_RAMP.l4;
  if (heat >= 0.55) return OPENGYM_RAMP.l3;
  if (heat >= 0.30) return OPENGYM_RAMP.l2;
  if (heat >= 0.06) return OPENGYM_RAMP.l1;
  return OPENGYM_RAMP.l0;
}

// Real tendons / aponeuroses / small hand & foot fascia rendered warm ivory-cream in Atlas mode
const TENDON_RE = /calcaneal-tendon|linea-alba|aponeurosis|retinac|tendon|fascia|dorsal-interossei|palmar-interossei|plantar-interossei|lumbricals|abductor-digiti-minimi|opponens-|abductor-pollicis-brevis|flexor-pollicis-brevis|adductor-pollicis|extensor-digitorum-brevis|extensor-hallucis-brevis|abductor-hallucis|flexor-digitorum-brevis|flexor-hallucis-brevis|flexor-digiti-minimi-brevis/;

// Fiber orientation modes for object-space anatomical striations (muscles.glb has 0 UVs!)
function getFiberMode(subId, origName, isTendon, isHead) {
  if (isHead) return 6;
  if (isTendon) return 5;
  const n = (origName || '').toLowerCase();
  if (/^chest_/.test(subId || '') || /pectoralis/.test(n)) return 1;      // horizontal-diagonal pec fan
  if (/^(lats|traps_mid|traps_lower|obliques|serratus|teres)$/.test(subId || '') || /latissimus|trapezius|rhomboid|oblique|serratus/.test(n)) return 2; // V-diagonal fan
  if (/^delt_/.test(subId || '') || /deltoid/.test(n)) return 3;          // radial deltoid fan
  if (/^glute_/.test(subId || '') || /gluteus/.test(n)) return 4;         // sweeping glute fan
  return 0;                                                               // longitudinal fibers (arms, legs, abs, erectors, calves)
}

// Direct 1:1 mappings from real OrganUI/BodyParts3D mesh names -> sub-muscle IDs
const DIRECT_MAP = {
  'latissimus-dorsi': 'lats',
  'teres-major': 'teres',
  'teres-minor': 'teres',
  'infraspinatus': 'traps_mid',
  'supraspinatus': 'traps_upper',
  'rhomboid-major': 'traps_mid',
  'rhomboid-minor': 'traps_mid',
  'levator-scapulae': 'traps_upper',
  'serratus-posterior-superior': 'traps_mid',
  'serratus-posterior-inferior': 'lats',
  'iliocostalis': 'erectors',
  'longissimus': 'erectors',
  'spinalis': 'erectors',
  'multifidus': 'erectors',
  'quadratus-lumborum': 'erectors',
  'serratus-anterior': 'serratus',
  'transversus-abdominis': 'abs_lower',
  'pectoralis-minor': 'chest_upper',
  'brachialis': 'brachialis',
  'coracobrachialis': 'bicep_short',
  'anconeus': 'tricep_med',
  'brachioradialis': 'forearm_ext',
  'extensor-carpi-radialis-longus': 'forearm_ext',
  'extensor-carpi-radialis-brevis': 'forearm_ext',
  'extensor-digitorum': 'forearm_ext',
  'extensor-digiti-minimi': 'forearm_ext',
  'extensor-carpi-ulnaris': 'forearm_ext',
  'pronator-teres': 'forearm_flex',
  'flexor-carpi-radialis': 'forearm_flex',
  'palmaris-longus': 'forearm_flex',
  'flexor-carpi-ulnaris': 'forearm_flex',
  'flexor-digitorum-superficialis': 'forearm_flex',
  'pronator-quadratus': 'forearm_flex',
  'gluteus-maximus': 'glute_max',
  'gluteus-medius': 'glute_med',
  'gluteus-minimus': 'glute_med',
  'tensor-fasciae-latae': 'glute_med',
  'rectus-femoris': 'quad_rectus',
  'vastus-lateralis': 'quad_lat',
  'vastus-medialis': 'quad_vmo',
  'vastus-intermedius': 'quad_rectus',
  'sartorius': 'quad_rectus',
  'adductor-longus': 'adductors',
  'adductor-brevis': 'adductors',
  'adductor-magnus': 'adductors',
  'adductor-minimus': 'adductors',
  'gracilis': 'adductors',
  'pectineus': 'adductors',
  'biceps-femoris': 'ham_outer',
  'semitendinosus': 'ham_inner',
  'semimembranosus': 'ham_inner',
  'soleus': 'soleus',
  'plantaris': 'soleus',
  'tibialis-anterior': 'calf_front',
  'extensor-hallucis-longus': 'calf_front',
  'extensor-digitorum-longus': 'calf_front',
  'fibularis-tertius': 'calf_front',
  'fibularis-longus': 'calf_gastro_out',
  'fibularis-brevis': 'soleus',
};

const HEAD_HIDE_SET = new Set([
  'frontalis', 'occipitalis', 'epicranial-aponeurosis', 'temporoparietalis',
  'orbicularis-oculi', 'corrugator-supercilii', 'procerus', 'nasalis',
  'depressor-septi-nasi', 'levator-labii-superioris-alaeque-nasi', 'levator-labii-superioris',
  'zygomaticus-minor', 'zygomaticus-major', 'levator-anguli-oris', 'risorius',
  'orbicularis-oris', 'buccinator', 'depressor-anguli-oris', 'depressor-labii-inferioris',
  'mentalis', 'masseter', 'temporalis', 'medial-pterygoid', 'lateral-pterygoid',
  'digastric', 'stylohyoid', 'mylohyoid', 'geniohyoid', 'platysma',
]);

function buildSculptedHead(headBox) {
  const s = new THREE.Vector3();
  const c = new THREE.Vector3();
  headBox.getSize(s);
  headBox.getCenter(c);
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.24, 0.03),
    new THREE.Vector2(0.42, 0.14),
    new THREE.Vector2(0.55, 0.30),
    new THREE.Vector2(0.64, 0.48),
    new THREE.Vector2(0.68, 0.64),
    new THREE.Vector2(0.66, 0.79),
    new THREE.Vector2(0.56, 0.91),
    new THREE.Vector2(0.36, 0.98),
    new THREE.Vector2(0.0, 1.0),
  ];
  const geo = new THREE.LatheGeometry(pts, 40);
  const rx = Math.max(0.088, s.x * 0.62);
  const ry = Math.max(0.215, s.y * 1.18);
  const rz = Math.max(0.105, s.z * 0.66);
  geo.scale(rx, ry, rz);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ny = y / ry;
    const chinForward = ny < 0.35 ? (1 - ny / 0.35) * 0.014 : 0;
    const faceFlat = z > 0 && ny > 0.25 && ny < 0.72 ? -0.008 * Math.sin(((ny - 0.25) / 0.47) * Math.PI) : 0;
    const crownTilt = (ny - 0.5) * -0.018;
    pos.setXYZ(i, x, y, z + chinForward + faceFlat + crownTilt);
  }
  geo.computeVertexNormals();
  geo.translate(c.x, headBox.min.y - ry * 0.14, c.z - 0.004);
  return geo;
}

function inflateGeometry(geom, amount) {
  if (!amount) return;
  geom.computeVertexNormals();
  const pos = geom.attributes.position;
  const nrm = geom.attributes.normal;
  if (!nrm) return;
  for (let i = 0; i < pos.count; i++) {
    pos.setXYZ(
      i,
      pos.getX(i) + nrm.getX(i) * amount,
      pos.getY(i) + nrm.getY(i) * amount,
      pos.getZ(i) + nrm.getZ(i) * amount
    );
  }
  pos.needsUpdate = true;
}

const SPLIT_RULES = {
  'pectoralis-major': (cx, cy, cz, bb) => {
    const ny = (cy - bb.min.y) / Math.max(1e-5, bb.max.y - bb.min.y);
    const ax = Math.min(1, Math.abs(cx) / Math.max(1e-5, bb.max.x));
    const t = ny - ax * 0.08;
    if (t > 0.62) return 'chest_upper';
    if (t > 0.31) return 'chest_mid';
    return 'chest_lower';
  },
  'deltoid': (cx, cy, cz, bb) => {
    const nz = (cz - bb.min.z) / Math.max(1e-5, bb.max.z - bb.min.z);
    if (nz > 0.6) return 'delt_front';
    if (nz < 0.38) return 'delt_rear';
    return 'delt_side';
  },
  'trapezius': (cx, cy, cz, bb) => {
    const ny = (cy - bb.min.y) / Math.max(1e-5, bb.max.y - bb.min.y);
    if (ny > 0.68) return 'traps_upper';
    if (ny > 0.34) return 'traps_mid';
    return 'traps_lower';
  },
  'rectus-abdominis': (cx, cy, cz, bb) => {
    const ny = (cy - bb.min.y) / Math.max(1e-5, bb.max.y - bb.min.y);
    return ny >= 0.48 ? 'abs_upper' : 'abs_lower';
  },
  'external-oblique': (cx, cy, cz, bb) => {
    const midX = (bb.min.x + bb.max.x) * 0.5;
    const halfW = Math.max(1e-5, (bb.max.x - bb.min.x) * 0.5);
    const nx = Math.abs(cx - midX) / halfW;
    if (nx >= 0.57) return 'obliques';
    const ny = (cy - bb.min.y) / Math.max(1e-5, bb.max.y - bb.min.y);
    return ny >= 0.52 ? 'abs_upper' : 'abs_lower';
  },
  'internal-oblique': (cx, cy, cz, bb) => {
    const midX = (bb.min.x + bb.max.x) * 0.5;
    const halfW = Math.max(1e-5, (bb.max.x - bb.min.x) * 0.5);
    const nx = Math.abs(cx - midX) / halfW;
    if (nx >= 0.64) return 'obliques';
    const ny = (cy - bb.min.y) / Math.max(1e-5, bb.max.y - bb.min.y);
    return ny >= 0.52 ? 'abs_upper' : 'abs_lower';
  },
  'biceps-brachii': (cx, cy, cz, bb) => {
    const span = Math.max(1e-5, bb.max.x);
    const nx = Math.abs(cx) / span;
    return nx >= 0.72 ? 'bicep_long' : 'bicep_short';
  },
  'triceps-brachii': (cx, cy, cz, bb) => {
    const ny = (cy - bb.min.y) / Math.max(1e-5, bb.max.y - bb.min.y);
    if (ny < 0.3) return 'tricep_med';
    const nx = Math.abs(cx) / Math.max(1e-5, bb.max.x);
    return nx >= 0.72 ? 'tricep_lat' : 'tricep_long';
  },
  'gastrocnemius': (cx, cy, cz, bb) => {
    const nx = Math.abs(cx) / Math.max(1e-5, bb.max.x);
    return nx >= 0.56 ? 'calf_gastro_out' : 'calf_gastro_in';
  },
};

const SUB_TO_GROUP = {
  chest_upper: 'chest', chest_mid: 'chest', chest_lower: 'chest',
  delt_front: 'shoulders', delt_side: 'shoulders', delt_rear: 'shoulders',
  traps_upper: 'back', traps_mid: 'back', traps_lower: 'back', teres: 'back', lats: 'back', erectors: 'back',
  bicep_long: 'biceps', bicep_short: 'biceps', brachialis: 'biceps',
  tricep_long: 'triceps', tricep_lat: 'triceps', tricep_med: 'triceps',
  forearm_flex: 'forearms', forearm_ext: 'forearms',
  serratus: 'core', abs_upper: 'core', abs_lower: 'core', obliques: 'core',
  quad_rectus: 'quads', quad_lat: 'quads', quad_vmo: 'quads', adductors: 'quads',
  glute_max: 'glutes', glute_med: 'glutes',
  ham_outer: 'hamstrings', ham_inner: 'hamstrings',
  calf_gastro_out: 'calves', calf_gastro_in: 'calves', soleus: 'calves', calf_front: 'calves',
};

// Local anchor coordinates per major group (used for Weak-Point callout projection)
const GROUP_ANCHOR = {
  chest:      new THREE.Vector3(0.14, 1.41, 0.14),
  shoulders:  new THREE.Vector3(0.24, 1.48, 0.04),
  back:       new THREE.Vector3(0.12, 1.38, -0.14),
  biceps:     new THREE.Vector3(0.30, 1.24, 0.06),
  triceps:    new THREE.Vector3(0.30, 1.24, -0.06),
  forearms:   new THREE.Vector3(0.34, 1.02, 0.06),
  core:       new THREE.Vector3(0.10, 1.18, 0.14),
  quads:      new THREE.Vector3(0.15, 0.68, 0.12),
  glutes:     new THREE.Vector3(0.14, 0.94, -0.14),
  hamstrings: new THREE.Vector3(0.14, 0.68, -0.12),
  calves:     new THREE.Vector3(0.13, 0.34, -0.08),
};

const GROUP_CAMERA = {
  chest:      { pos: [0, 1.48, 1.56],     tgt: [0, 1.40, 0.02] },
  shoulders:  { pos: [0.64, 1.58, 1.58],  tgt: [0, 1.44, 0] },
  back:       { pos: [0, 1.46, -1.74],    tgt: [0, 1.32, -0.02] },
  biceps:     { pos: [0.98, 1.28, 1.34],  tgt: [0.16, 1.22, 0.02] },
  triceps:    { pos: [1.02, 1.28, -1.36], tgt: [0.16, 1.22, -0.02] },
  forearms:   { pos: [0.88, 1.04, 1.46],  tgt: [0.16, 0.98, 0.02] },
  core:       { pos: [0, 1.24, 1.88],     tgt: [0, 1.18, 0.02] },
  quads:      { pos: [0, 0.74, 1.58],     tgt: [0, 0.66, 0.02] },
  glutes:     { pos: [0, 0.98, -1.42],    tgt: [0, 0.92, -0.02] },
  hamstrings: { pos: [0, 0.72, -1.52],    tgt: [0, 0.64, -0.02] },
  calves:     { pos: [0, 0.36, -1.28],    tgt: [0, 0.31, -0.02] },
};

const SUB_CAMERA = {
  delt_front:      { pos: [0.46, 1.54, 1.52],  tgt: [0, 1.45, 0.02] },
  delt_side:       { pos: [1.46, 1.52, 0.38],  tgt: [0.06, 1.44, 0] },
  delt_rear:       { pos: [0.84, 1.56, -1.46], tgt: [0, 1.44, -0.02] },
  chest_upper:     { pos: [0, 1.52, 1.54],     tgt: [0, 1.44, 0.03] },
  chest_mid:       { pos: [0, 1.44, 1.52],     tgt: [0, 1.39, 0.04] },
  chest_lower:     { pos: [0, 1.36, 1.54],     tgt: [0, 1.34, 0.04] },
  traps_upper:     { pos: [0, 1.66, -1.46],    tgt: [0, 1.52, -0.02] },
  traps_mid:       { pos: [0, 1.48, -1.50],    tgt: [0, 1.40, -0.02] },
  traps_lower:     { pos: [0, 1.34, -1.52],    tgt: [0, 1.28, -0.02] },
  lats:            { pos: [0.62, 1.32, -1.62], tgt: [0, 1.26, -0.02] },
  erectors:        { pos: [0, 1.14, -1.38],    tgt: [0, 1.10, -0.02] },
  forearm_flex:    { pos: [0.92, 1.04, 1.40],  tgt: [0.16, 0.98, 0.02] },
  forearm_ext:     { pos: [0.92, 1.04, -1.42], tgt: [0, 0.98, -0.02] },
  calf_front:      { pos: [0, 0.36, 1.28],     tgt: [0, 0.31, 0.02] },
  calf_gastro_out: { pos: [0.56, 0.38, -1.24], tgt: [0, 0.34, -0.02] },
  calf_gastro_in:  { pos: [0, 0.38, -1.22],    tgt: [0, 0.34, -0.02] },
  soleus:          { pos: [0, 0.28, -1.16],    tgt: [0, 0.26, -0.02] },
  quad_vmo:        { pos: [0.24, 0.58, 1.28],  tgt: [0, 0.54, 0.02] },
  quad_lat:        { pos: [0.84, 0.74, 1.32],  tgt: [0, 0.68, 0.02] },
  serratus:        { pos: [0.92, 1.38, 1.50],  tgt: [0.06, 1.32, 0.02] },
  abs_upper:       { pos: [0, 1.28, 1.62],     tgt: [0, 1.24, 0.04] },
  abs_lower:       { pos: [0, 1.10, 1.62],     tgt: [0, 1.06, 0.04] },
  obliques:        { pos: [1.14, 1.22, 1.32],  tgt: [0.04, 1.18, 0.02] },
};

const FULL_CAMERA = {
  dual:  { pos: [0, 1.00, 3.65],    tgt: [0, 0.98, 0] },
  front: { pos: [0, 0.99, 2.95],    tgt: [0, 0.97, 0] },
  back:  { pos: [0, 0.99, -2.95],   tgt: [0, 0.97, 0] },
  iso:   { pos: [0.38, 1.02, 2.96], tgt: [0, 0.97, 0] },
};

const DUAL_OFFSET_X = 0.48;

// High-contrast paired procedural striated muscle-fiber maps (bump + roughness + molten emissive!)
function makeFiberMaps() {
  const S = 256;
  const cBump = document.createElement('canvas'); cBump.width = cBump.height = S;
  const cRough = document.createElement('canvas'); cRough.width = cRough.height = S;
  const cEm = document.createElement('canvas'); cEm.width = cEm.height = S;
  const bCtx = cBump.getContext('2d');
  const rCtx = cRough.getContext('2d');
  const eCtx = cEm.getContext('2d');

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      // Layered striated muscle bundle frequencies
      const f1 = Math.sin(y * 0.48 + Math.sin(x * 0.09) * 1.4);
      const f2 = Math.sin(y * 1.18 + Math.cos(x * 0.06) * 0.8);
      const grain = Math.sin(x * 0.71 + y * 0.37) * 0.18;
      const v = Math.max(0, Math.min(1, 0.5 + f1 * 0.28 + f2 * 0.14 + grain * 0.1));

      const bv = Math.round(70 + v * 175);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(x, y, 1, 1);

      // Grooves rougher, fiber crowns glossier for crisp specular streaks!
      const rv = Math.round(138 - v * 72);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x, y, 1, 1);

      // Molten emissive fiber streaks: crisp dark grooves, vivid hot crests (no pastel washout!)
      const ev = Math.pow(Math.max(0, (v - 0.16) / 0.84), 1.45);
      const rr = Math.round(92 + ev * 163);
      const gg = Math.round(32 + Math.pow(ev, 1.3) * 162);
      const bb = Math.round(8 + Math.pow(ev, 2.8) * 68);
      eCtx.fillStyle = `rgb(${rr},${gg},${bb})`;
      eCtx.fillRect(x, y, 1, 1);
    }
  }

  const wrap = (cv, isColor) => {
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3.2, 6.2);
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  return { bump: wrap(cBump, false), rough: wrap(cRough, false), emissive: wrap(cEm, true) };
}

// Translucent concentric alpine-lake water ripple shader disc beneath figure feet
function createWaterRippleDisc(burnHex) {
  const geo = new THREE.PlaneGeometry(1.18, 1.18, 1, 1);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(burnHex || '#ff6a00') },
      uSky: { value: new THREE.Color('#cce6ff') },
      uAlpha: { value: 0.9 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform vec3 uSky;
      uniform float uAlpha;
      varying vec2 vUv;
      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        if (r > 1.0) discard;
        // Soft grounded contact shadow right beneath heels
        float contact = exp(-r * r * 14.0) * 0.34;
        // Expanding concentric water ripples
        float w1 = sin((r * 13.0) - uTime * 2.2);
        float w2 = sin((r * 21.0) - uTime * 1.65 + 1.4);
        float ring1 = smoothstep(0.76, 0.98, w1) * (1.0 - r);
        float ring2 = smoothstep(0.84, 0.99, w2) * (1.0 - r) * 0.65;
        // Crisp thin base hero halo ring
        float heroRing = exp(-pow((r - 0.54) * 26.0, 2.0)) * 0.62;
        vec3 col = mix(uSky, uColor, heroRing * 0.72 + (1.0 - r) * 0.22);
        float a = (ring1 * 0.38 + ring2 * 0.26 + heroRing * 0.52) * smoothstep(1.0, 0.55, r);
        vec3 outCol = mix(vec3(0.02, 0.05, 0.12), col, clamp(a / max(0.01, a + contact), 0.0, 1.0));
        gl_FragColor = vec4(outCol, (a + contact) * uAlpha);
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.004;
  return mesh;
}

// Object-space Medical Atlas striated muscle + ivory-cream tendon/fascia shader + Fresnel rim
// Shared across all finishes via uAtlasMix (1 = Medical Atlas clarity, 0 = classic metallic PBR).
function applyAtlasAndRimShader(mat, opts = {}) {
  const { rimHex = '#f5dec8', fiberMode = 0, isTendon = false, isHead = false } = opts;
  mat.userData.rimUniform = { value: new THREE.Color(rimHex) };
  mat.userData.rimStrength = { value: 0.28 };
  mat.userData.atlasMix = { value: 0.0 };
  mat.userData.cleanMix = { value: 1.0 };
  mat.userData.atlasDim = { value: 1.0 };
  mat.userData.atlasHeat = { value: 0.0 };
  mat.userData.atlasPulse = { value: 0.0 };
  mat.userData.burnUniform = { value: new THREE.Color('#ff5514') };
  mat.userData.hotUniform = { value: new THREE.Color('#ff9d1c') };
  mat.userData.frontSign = { value: 1.0 };
  mat.userData.fiberMode = { value: fiberMode };
  mat.userData.isTendon = { value: isTendon ? 1.0 : 0.0 };
  mat.userData.isHead = { value: isHead ? 1.0 : 0.0 };
  mat.userData.bumpGain = { value: 1.0 };

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = mat.userData.rimUniform;
    shader.uniforms.uRimStrength = mat.userData.rimStrength;
    shader.uniforms.uAtlasMix = mat.userData.atlasMix;
    shader.uniforms.uCleanMix = mat.userData.cleanMix;
    shader.uniforms.uAtlasDim = mat.userData.atlasDim;
    shader.uniforms.uAtlasHeat = mat.userData.atlasHeat;
    shader.uniforms.uAtlasPulse = mat.userData.atlasPulse;
    shader.uniforms.uBurnColor = mat.userData.burnUniform;
    shader.uniforms.uHotColor = mat.userData.hotUniform;
    shader.uniforms.uFrontSign = mat.userData.frontSign;
    shader.uniforms.uFiberMode = mat.userData.fiberMode;
    shader.uniforms.uIsTendon = mat.userData.isTendon;
    shader.uniforms.uIsHead = mat.userData.isHead;
    shader.uniforms.uBumpGain = mat.userData.bumpGain;

    shader.vertexShader =
      `varying vec3 vObjPos;\nvarying vec3 vObjNorm;\nvarying vec3 vViewNorm;\n` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vObjPos = transformed;
         vObjNorm = normalize(objectNormal);
         vViewNorm = normalize(normalMatrix * objectNormal);`
      );

    shader.fragmentShader =
      `uniform vec3 uRimColor;
       uniform float uRimStrength;
       uniform float uAtlasMix;
       uniform float uCleanMix;
       uniform float uAtlasDim;
       uniform float uAtlasHeat;
       uniform float uAtlasPulse;
       uniform vec3 uBurnColor;
       uniform vec3 uHotColor;
       uniform float uFrontSign;
       uniform float uFiberMode;
       uniform float uIsTendon;
       uniform float uIsHead;
       uniform float uBumpGain;
       varying vec3 vObjPos;
       varying vec3 vObjNorm;
       varying vec3 vViewNorm;

       float _atlasStriations(vec3 p, float mode) {
         float ax = abs(p.x);
         float f = 0.0;
         if (mode > 0.5 && mode < 1.5) {
           // Chest / Pecs: fine silky fibers fanning toward shoulder
           float ang = p.y * 1.15 - ax * 0.36;
           f = sin(ang * 560.0 + sin(ax * 95.0) * 1.5) * 0.48 + sin(ang * 1120.0) * 0.24;
           f += sin(p.y * 280.0 + ax * 120.0) * 0.28;
         } else if (mode > 1.5 && mode < 2.5) {
           // Lats / Traps / Obliques: dense diagonal V-fan fibers
           float diag = p.y * 0.72 + (ax - 0.02) * 0.92;
           f = sin(diag * 520.0 + sin(p.z * 85.0) * 1.3) * 0.48 + sin(diag * 1050.0) * 0.24;
           f += sin((p.y - ax * 0.55) * 260.0) * 0.28;
         } else if (mode > 2.5 && mode < 3.5) {
           // Deltoids: dense radial fan downward from shoulder cap
           float r = length(vec2((ax - 0.20) * 1.25, p.z));
           f = sin((r * 480.0 + atan(p.z, max(0.002, ax - 0.16)) * 32.0)) * 0.48 + sin(p.y * 390.0 + p.z * 420.0) * 0.26;
           f += sin(r * 980.0) * 0.26;
         } else if (mode > 3.5 && mode < 4.5) {
           // Glutes: fine sweeping curved fibers
           float g = (p.y - 0.94) * 0.85 + ax * 0.78;
           f = sin(g * 490.0 + sin(p.x * 80.0) * 1.2) * 0.48 + sin(g * 980.0) * 0.24;
           f += sin(p.y * 310.0 + p.x * 160.0) * 0.28;
         } else if (mode > 4.5 && mode < 5.5) {
           // Tendon / Fascia: ultra-fine collagen sheen
           f = sin((ax * 860.0 + p.z * 780.0) + sin(p.y * 65.0) * 1.0) * 0.30;
         } else {
           // Longitudinal (quads, hams, calves, biceps, triceps, forearms, abs, erectors)
           float u = ax * 1.0 + p.z * 0.48;
           f = sin(u * 640.0 + sin(p.y * 72.0 + ax * 28.0) * 1.6) * 0.46 + sin(u * 1280.0 + p.y * 45.0) * 0.24;
           f += sin(p.z * 580.0 + sin(p.y * 58.0) * 1.2) * 0.30;
         }
         return clamp(0.5 + f * 0.5, 0.0, 1.0);
       }

       float _tendonMask(vec3 p, vec3 n, float fSign) {
         float ax = abs(p.x);
         float fz = p.z * fSign;
         float nf = n.z * fSign;
         float m = 0.0;
         // Knee / patellar ivory cap & tendon (front of knees)
         float kneeY = exp(-pow((p.y - 0.54) / 0.052, 2.0));
         float kneeX = exp(-pow((ax - 0.095) / 0.036, 2.0));
         m = max(m, kneeY * kneeX * smoothstep(0.015, 0.065, fz) * smoothstep(0.05, 0.45, nf) * 0.92);
         // Lower patellar tendon strip
         float ptY = exp(-pow((p.y - 0.48) / 0.038, 2.0));
         float ptX = exp(-pow((ax - 0.092) / 0.018, 2.0));
         m = max(m, ptY * ptX * smoothstep(0.02, 0.06, fz) * 0.78);
         // Lower-back thoracolumbar fascia diamond (matches reference!)
         float dY = 1.0 - clamp(abs(p.y - 1.08) / 0.14, 0.0, 1.0);
         float dW = 0.020 + dY * 0.085;
         float diamond = smoothstep(dW + 0.022, dW - 0.008, ax) * smoothstep(0.0, 0.25, dY);
         m = max(m, diamond * smoothstep(-0.01, -0.06, fz) * smoothstep(-0.05, -0.45, nf) * 0.92);
         // Midline sternum & linea alba ivory seam (front center)
         float lineX = smoothstep(0.020, 0.005, ax);
         float lineY = smoothstep(0.95, 1.03, p.y) * smoothstep(1.54, 1.46, p.y);
         m = max(m, lineX * lineY * smoothstep(0.035, 0.075, fz) * 0.72);
         // Spine center aponeurosis line (back midline)
         float spY = smoothstep(1.16, 1.24, p.y) * smoothstep(1.66, 1.56, p.y);
         float spX = smoothstep(0.022, 0.006, ax);
         m = max(m, spX * spY * smoothstep(-0.02, -0.065, fz) * 0.70);
         // Distal calf -> Achilles / ankle ivory tendon transition
         float achY = exp(-pow((p.y - 0.21) / 0.085, 2.0));
         float achX = smoothstep(0.145, 0.08, ax);
         m = max(m, achY * achX * smoothstep(0.01, -0.055, fz) * 0.85);
         // Wrist ivory bands (both arms hanging laterally)
         float wrY = exp(-pow((p.y - 0.935) / 0.024, 2.0)) * smoothstep(0.20, 0.27, ax);
         m = max(m, wrY * 0.85);
         // Ankle front extensor retinaculum ivory band
         float akY = exp(-pow((p.y - 0.135) / 0.026, 2.0)) * smoothstep(0.01, 0.055, fz);
         m = max(m, akY * 0.72);
         // Iliac crest / hip-V fascia accent (subtle ivory V framing lower abs)
         float vLine = abs((p.y - 0.945) - ax * 1.15);
         float vBand = smoothstep(0.024, 0.005, vLine) * smoothstep(0.01, 0.04, ax) * smoothstep(0.16, 0.11, ax);
         m = max(m, vBand * smoothstep(0.02, 0.065, fz) * 0.75);
         // Distal triceps tendon above elbow
         float triY = exp(-pow((p.y - 1.16) / 0.032, 2.0)) * smoothstep(0.22, 0.27, ax) * smoothstep(0.0, -0.05, fz);
         m = max(m, triY * 0.65);
         return clamp(m, 0.0, 1.0);
       }\n` +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
           float _atlasFib = 0.5;
           float _atlasTend = 0.0;
           if (uAtlasMix > 0.01) {
             _atlasFib = _atlasStriations(vObjPos, uFiberMode);
             vec3 _viewDir = normalize(vViewPosition);
             float _edge = 1.0 - clamp(abs(dot(normalize(vViewNorm), _viewDir)), 0.0, 1.0);
             // Crisp darker terracotta crease lines along every individual muscle belly edge!
             float _crease = pow(_edge, 1.55) * 0.42;

             if (uIsHead > 0.5) {
               // Linear-space warm sculpted porcelain-ivory head (zero white blowout!)
               vec3 _headCol = mix(vec3(0.42, 0.34, 0.27), vec3(0.68, 0.58, 0.47), clamp(0.45 + vObjNorm.y * 0.48, 0.0, 1.0));
               _headCol *= (1.0 - _crease * 0.62) * uAtlasDim;
               diffuseColor.rgb = mix(diffuseColor.rgb, _headCol, uAtlasMix);
             } else {
               // Linear-space rich terracotta-red muscle palette matching reference anatomy charts!
               vec3 _mDark = vec3(0.11, 0.016, 0.010);   // deep crimson fiber groove
               vec3 _mMid  = vec3(0.38, 0.068, 0.036);   // rich brick-salmon muscle belly
               vec3 _mHi   = vec3(0.60, 0.145, 0.080);   // warm striated highlight
               float _st = smoothstep(0.12, 0.88, _atlasFib);
               vec3 _muscleCol = mix(_mDark, _mMid, 0.52 + _st * 0.48);
               _muscleCol = mix(_muscleCol, _mHi, smoothstep(0.55, 1.0, _st) * 0.62);

               // Strong sculpted dark-crimson contour lines around every muscle belly!
               _muscleCol *= mix(1.0, 0.32, _crease * 1.45 * uBumpGain);

               // Linear-space warm ivory-cream tendons & fascia
               _atlasTend = max(uIsTendon, _tendonMask(vObjPos, vObjNorm, uFrontSign) * (1.0 - uAtlasHeat * 0.72));
               vec3 _tDark = vec3(0.34, 0.27, 0.19);
               vec3 _tHi   = vec3(0.68, 0.57, 0.44);
               vec3 _tendonCol = mix(_tDark, _tHi, 0.55 + smoothstep(0.15, 0.88, _atlasFib) * 0.45);
               _tendonCol *= mix(1.0, 0.56, _crease * 1.3);

               vec3 _baseAtlas = mix(_muscleCol, _tendonCol, _atlasTend);

               // Rich saturated crimson-orange shift on trained muscles (zero pale yellow/cream blowout!)
               vec3 _fireDeep = vec3(0.46, 0.048, 0.008);
               vec3 _fireBright = vec3(0.84, 0.165, 0.015);
               vec3 _hotAlbedo = mix(_fireDeep, _fireBright, clamp(_st * 0.58 + uAtlasPulse * 0.25, 0.0, 1.0));
               float _burnMix = clamp((uAtlasHeat * 0.90 + uAtlasPulse * 0.55) * (1.0 - uIsTendon * 0.88), 0.0, 0.96);
               _baseAtlas = mix(_baseAtlas, _hotAlbedo, _burnMix);

               _baseAtlas *= uAtlasDim;
               diffuseColor.rgb = mix(diffuseColor.rgb, _baseAtlas, uAtlasMix);
             }
           }
           if (uCleanMix > 0.01) {
             // openGym-inspired matte sculpted 3D: ultra-clean solid tone + subtle dark hairline outline per muscle belly!
             vec3 _cvd = normalize(vViewPosition);
             float _cedge = 1.0 - clamp(abs(dot(normalize(vViewNorm), _cvd)), 0.0, 1.0);
             float _outline = smoothstep(0.56, 0.88, _cedge) * (uIsHead > 0.5 ? 0.28 : 0.62);
             diffuseColor.rgb *= (1.0 - _outline) * uAtlasDim;
           }`
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
           vec3 _vDir = normalize(vViewPosition);
           float _fres = pow(1.0 - clamp(abs(dot(normalize(normal), _vDir)), 0.0, 1.0), 3.1);
           totalEmissiveRadiance += uRimColor * (_fres * uRimStrength);
           if (uAtlasMix > 0.01 && uIsHead < 0.5 && (uAtlasHeat > 0.01 || uAtlasPulse > 0.01)) {
             float _fGlow = pow(clamp(_atlasFib * 0.9 + 0.12, 0.0, 1.0), 1.45);
             float _tMute = 1.0 - uIsTendon * 0.94;
             // Controlled saturated crimson-orange glow (linear RGB — stays bold red-orange under ACES!)
             vec3 _eDeep = vec3(0.45, 0.055, 0.004);
             vec3 _ePeak = vec3(0.86, 0.200, 0.014);
             vec3 _eCol = mix(_eDeep, _ePeak, clamp(_fGlow * 0.58 + uAtlasPulse * 0.32, 0.0, 1.0));
             totalEmissiveRadiance = (uRimColor * (_fres * uRimStrength * 0.45)) + _eCol * ((uAtlasHeat * 0.46 + uAtlasPulse * 0.55) * (0.45 + _fGlow * 0.65) * _tMute * uAtlasMix);
           }`
        );
  };
  // Change cache key to guarantee fresh shader compile
  mat.customProgramCacheKey = () => 'fit3d-clean-atlas-rim-v5';
}

function toFloat32Geometry(srcGeom) {
  const g = new THREE.BufferGeometry();
  const pos = srcGeom.attributes.position;
  const fp = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    fp[i * 3] = pos.getX(i);
    fp[i * 3 + 1] = pos.getY(i);
    fp[i * 3 + 2] = pos.getZ(i);
  }
  g.setAttribute('position', new THREE.BufferAttribute(fp, 3));
  const norm = srcGeom.attributes.normal;
  if (norm) {
    const fn = new Float32Array(norm.count * 3);
    for (let i = 0; i < norm.count; i++) {
      fn[i * 3] = norm.getX(i);
      fn[i * 3 + 1] = norm.getY(i);
      fn[i * 3 + 2] = norm.getZ(i);
    }
    g.setAttribute('normal', new THREE.BufferAttribute(fn, 3));
  }
  if (srcGeom.index) g.setIndex(srcGeom.index.clone());
  return g;
}

function splitGeometryByRule(geom, ruleFn) {
  const pos = geom.attributes.position;
  const norm = geom.attributes.normal;
  const idx = geom.index;
  geom.computeBoundingBox();
  const bb = geom.boundingBox;
  const triCount = idx ? idx.count / 3 : pos.count / 3;
  const buckets = new Map();

  for (let t = 0; t < triCount; t++) {
    const i0 = idx ? idx.getX(t * 3) : t * 3;
    const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
    const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
    const cx = (pos.getX(i0) + pos.getX(i1) + pos.getX(i2)) / 3;
    const cy = (pos.getY(i0) + pos.getY(i1) + pos.getY(i2)) / 3;
    const cz = (pos.getZ(i0) + pos.getZ(i1) + pos.getZ(i2)) / 3;
    const key = ruleFn(cx, cy, cz, bb);
    if (!buckets.has(key)) buckets.set(key, { p: [], n: [] });
    const b = buckets.get(key);
    for (const i of [i0, i1, i2]) {
      b.p.push(pos.getX(i), pos.getY(i), pos.getZ(i));
      if (norm) b.n.push(norm.getX(i), norm.getY(i), norm.getZ(i));
    }
  }

  const out = {};
  buckets.forEach((b, key) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3));
    if (b.n.length) g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3));
    else g.computeVertexNormals();
    g.computeBoundingSphere();
    out[key] = g;
  });
  return out;
}

class Fitness3DEngine {
  constructor() {
    this.container = null;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.controls = null;
    this.frontRoot = null;
    this.backRoot = null;
    this.ripples = [];
    this.subMeshes = {};    // { [subId]: Mesh[] } across BOTH figures
    this.haloMeshes = {};   // { [subId]: Mesh[] } soft additive glow shells across BOTH figures
    this.baseMeshes = [];
    this.pickables = [];
    this.maps = null;
    this.rafId = 0;
    this.disposed = false;
    this.loaded = false;
    this.loading = false;
    this.onPickCb = null;
    this.onHoverCb = null;
    this.onReadyCb = null;
    this.pulseMap = {};     // { [subId]: { t0, weight } } for 450ms set-ignition wave!

    this.state = {
      mode: 'orbit',
      metal: 'clean',
      burnHex: '#ff5514',
      burnHiHex: '#ff9d1c',
      subSets: {},
      subTargets: {},
      subLastTs: {},
      coolMode: true,
      focusGroup: null,
      highlightSub: null,
      gender: 'man',
      spin: false,
    };

    this.camGoal = null;
    this.tgtGoal = null;
    this.ro = null;
    this.ray = new THREE.Raycaster();
    this.ptr = new THREE.Vector2();
    this.downPt = { x: 0, y: 0 };
  }

  mount(el, opts = {}) {
    if (!el) return;
    if (this.container === el && this.renderer && !this.disposed) {
      this.resize();
      return;
    }
    this.dispose();
    this.disposed = false;
    this.container = el;
    if (opts.onPick) this.onPickCb = opts.onPick;
    if (opts.onHover) this.onHoverCb = opts.onHover;
    if (opts.onReady) this.onReadyCb = opts.onReady;

    const w = Math.max(200, el.clientWidth || 420);
    const h = Math.max(260, el.clientHeight || 520);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(w, h);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    el.innerHTML = '';
    el.appendChild(renderer.domElement);
    this.renderer = renderer;

    const scene = new THREE.Scene();
    this.scene = scene;

    // HDR Studio reflections so every muscle fiber gleams like brushed titanium!
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, w / h, 0.05, 30);
    const initCam = this.state.mode === 'dual' ? FULL_CAMERA.dual : FULL_CAMERA.iso;
    camera.position.set(...initCam.pos);
    this.camera = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initCam.tgt);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 0.72;
    controls.maxDistance = 4.9;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.minPolarAngle = Math.PI * 0.12;
    controls.autoRotate = false;
    controls.autoRotateSpeed = 1.4;
    controls.addEventListener('start', () => {
      this.camGoal = null; this.tgtGoal = null;
      this.sphStart = null; this.sphEnd = null; this.tgtStart = null;
    });
    controls.update();
    this.controls = controls;

    // High-contrast 4-point Studio Lighting (balanced warm key + soft sky fill so Atlas muscles stay vivid front & back!)
    this.hemiLight = new THREE.HemisphereLight(0xfff4e8, 0x3b2c2a, 1.22);
    scene.add(this.hemiLight);
    const key = new THREE.DirectionalLight(0xfff7ec, 2.35);
    key.position.set(2.2, 4.0, 3.6);
    scene.add(key);
    this.keyLight = key;
    const rimL = new THREE.DirectionalLight(0xd9ecff, 1.75);
    rimL.position.set(-3.4, 2.4, -1.8);
    scene.add(rimL);
    this.rimLLight = rimL;
    const rimR = new THREE.DirectionalLight(0xffe0c4, 1.65);
    rimR.position.set(3.4, 1.8, -2.1);
    scene.add(rimR);
    this.rimRLight = rimR;
    const fillBack = new THREE.DirectionalLight(0xeef4ff, 0.0);
    fillBack.position.set(-0.6, 2.6, -3.8);
    scene.add(fillBack);
    this.fillBackLight = fillBack;
    const fillFront = new THREE.DirectionalLight(0xfff1e0, 1.15);
    fillFront.position.set(-1.5, 1.0, 3.2);
    scene.add(fillFront);
    this.fillFrontLight = fillFront;

    this.underLight = new THREE.PointLight(0xff6a00, 0.9, 2.2);
    this.underLight.position.set(0, 0.12, 0.55);
    scene.add(this.underLight);

    // Reflective water ripple discs under feet (Left = Front, Right = Back in Dual mode)
    const rFront = createWaterRippleDisc(this.state.burnHex);
    const rBack = createWaterRippleDisc(this.state.burnHex);
    rFront.position.x = this.state.mode === 'dual' ? -DUAL_OFFSET_X : 0;
    rBack.position.x = DUAL_OFFSET_X;
    rBack.visible = this.state.mode === 'dual';
    scene.add(rFront, rBack);
    this.ripples = [rFront, rBack];

    this.maps = makeFiberMaps();

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', this._onDown);
    dom.addEventListener('pointerup', this._onUp);
    dom.addEventListener('pointermove', this._onMove);

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(el);

    this.loadModel();
    this.animate();
  }

  _onDown = (e) => { this.downPt = { x: e.clientX, y: e.clientY }; };

  _hitTest(e) {
    if (!this.renderer || !this.camera || !this.pickables.length) return null;
    const r = this.renderer.domElement.getBoundingClientRect();
    this.ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    this.ptr.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    this.ray.setFromCamera(this.ptr, this.camera);
    const visiblePick = this.pickables.filter((m) => m.parent && m.parent.parent && m.parent.parent.visible);
    const hits = this.ray.intersectObjects(visiblePick, false);
    return hits.length ? hits[0].object : null;
  }

  _onMove = (e) => {
    if (e.pointerType !== 'mouse' || !this.loaded) return;
    const obj = this._hitTest(e);
    const subId = obj ? obj.userData.subId : null;
    this.renderer.domElement.style.cursor = subId ? 'pointer' : 'grab';
    if (this.onHoverCb) this.onHoverCb(subId, subId ? SUB_TO_GROUP[subId] : null, e.clientX, e.clientY);
  };

  _onUp = (e) => {
    const dist = Math.hypot(e.clientX - this.downPt.x, e.clientY - this.downPt.y);
    if (dist > 6 || !this.loaded) return;
    const obj = this._hitTest(e);
    if (obj && obj.userData.subId && this.onPickCb) {
      this.onPickCb(SUB_TO_GROUP[obj.userData.subId], obj.userData.subId);
    }
  };

  async loadModel() {
    if (this.loading || this.loaded) return;
    this.loading = true;
    try {
      const loader = new GLTFLoader();
      loader.setMeshoptDecoder(MeshoptDecoder);
      const gltf = await loader.loadAsync('./p27/fit/muscles.glb');
      if (this.disposed) return;

      const raw = gltf.scene;
      raw.updateMatrixWorld(true);

      this.subMeshes = {};
      this.haloMeshes = {};
      this.baseMeshes = [];
      this.pickables = [];

      const rawMeshes = [];
      raw.traverse((ch) => { if (ch.isMesh) rawMeshes.push(ch); });

      const prepared = rawMeshes.map((m) => {
        const name = (m.name || (m.parent && m.parent.name) || '').toLowerCase();
        const geom = toFloat32Geometry(m.geometry);
        geom.applyMatrix4(m.matrixWorld);
        geom.computeBoundingBox();
        return { name, geom };
      });

      const box = new THREE.Box3();
      prepared.forEach(({ geom }) => { if (geom.boundingBox) box.union(geom.boundingBox); });
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);
      const scale = 1.92 / Math.max(0.001, size.y);

      const bakedMat = new THREE.Matrix4()
        .makeTranslation(0, -box.min.y * scale, 0)
        .multiply(new THREE.Matrix4().makeScale(scale, scale, scale))
        .multiply(new THREE.Matrix4().makeTranslation(-center.x, 0, -center.z));

      const headBox = new THREE.Box3();
      const NO_INFLATE = /hand|foot|eye|ocul|sphincter|coccyg|linea-alba|tendon|inteross|lumbrical|halluc|digiti|pollic/;

      // Build reusable geometry library ONCE, then clone into both Front & Back figures!
      const geomParts = []; // { geom, subId, origName, base, smoothHead }
      for (const { name, geom } of prepared) {
        geom.applyMatrix4(bakedMat);
        if (HEAD_HIDE_SET.has(name)) {
          if (name !== 'platysma') {
            geom.computeBoundingBox();
            if (geom.boundingBox) headBox.union(geom.boundingBox);
          }
          geom.dispose();
          continue;
        }
        if (!NO_INFLATE.test(name)) inflateGeometry(geom, 0.0028);
        geom.computeVertexNormals();

        if (SPLIT_RULES[name]) {
          const parts = splitGeometryByRule(geom, SPLIT_RULES[name]);
          Object.entries(parts).forEach(([subId, subGeom]) => {
            geomParts.push({ geom: subGeom, subId, origName: name, base: false, smoothHead: false });
          });
          geom.dispose();
        } else if (DIRECT_MAP[name]) {
          geomParts.push({ geom, subId: DIRECT_MAP[name], origName: name, base: false, smoothHead: false });
        } else {
          geomParts.push({ geom, subId: null, origName: name, base: true, smoothHead: false });
        }
      }

      if (!headBox.isEmpty()) {
        geomParts.push({ geom: buildSculptedHead(headBox), subId: null, origName: 'mannequin-head', base: true, smoothHead: true });
      }

      // Determine whether GLB chest faces +Z or -Z
      const pecPart = geomParts.find((p) => p.subId === 'chest_mid');
      let flipInit = 0;
      if (pecPart) {
        pecPart.geom.computeBoundingBox();
        const pc = new THREE.Vector3();
        pecPart.geom.boundingBox.getCenter(pc);
        if (pc.z < 0) flipInit = Math.PI;
      }
      const frontSign = flipInit === 0 ? 1 : -1;

      // Precompute true anatomical Man (athletic gym V-taper) & Woman (athletic hourglass) vertex morph buffers!
      // Both share identical topology so 177 muscles, 36 sub-muscle glow bands & raycasting stay 100% aligned.
      const gBell = (y, mu, s) => { const d = (y - mu) / s; return Math.exp(-0.5 * d * d); };
      this.morphGeoms = geomParts.map((p) => {
        const pos = p.geom.attributes.position;
        const orig = new Float32Array(pos.array);
        const man = new Float32Array(pos.array.length);
        const woman = new Float32Array(pos.array.length);
        const isHead = Boolean(p.smoothHead);
        for (let i = 0; i < pos.count; i++) {
          const x = orig[i * 3];
          const y = orig[i * 3 + 1];
          const z = orig[i * 3 + 2];
          const ax = Math.abs(x);
          const fz = z * frontSign; // + = front (chest/face), - = back (glutes/scapula)

          // --- Athletic Gym MAN (matches reference quality: capped delts, sculpted pecs, V-taper lats, athletic quads & heart-shaped calves!) ---
          let mx = x, my = y, mz = z;
          if (!isHead) {
            const mSh = gBell(y, 1.49, 0.115);
            const mLat = gBell(y, 1.34, 0.11);
            const mChest = gBell(y, 1.39, 0.085);
            const mWaist = gBell(y, 1.12, 0.105);
            const mGlute = gBell(y, 0.93, 0.095);
            const mQuad = gBell(y, 0.72, 0.145);
            const mCalf = gBell(y, 0.36, 0.085);
            mx *= (1 + 0.08 * mSh + 0.04 * mLat + 0.055 * mQuad + 0.085 * mCalf - 0.035 * mWaist);
            if (fz > 0.015 && ax < 0.20) mz += frontSign * 0.022 * mChest * Math.exp(-Math.pow((ax - 0.08) / 0.072, 2));
            if (fz < -0.015 && ax < 0.19) mz -= frontSign * 0.016 * mGlute * Math.exp(-Math.pow((ax - 0.068) / 0.08, 2));
            if (y > 0.28 && y < 0.44 && fz < 0.0) mz -= frontSign * 0.014 * mCalf; // defined athletic calf belly
          }
          man[i * 3] = mx; man[i * 3 + 1] = my; man[i * 3 + 2] = mz;

          // --- Athletic Gym WOMAN (matched to user's reference: capped delts, round firm bust visible front+side, sculpted waist/abs, rounded glutes, athletic quads & calves!) ---
          let wx = x, wy = y, wz = z;
          if (isHead) {
            wx *= 0.94; wy = 1.73 + (y - 1.73) * 0.95; wz *= 0.94;
          } else {
            const nameLo = (p.origName || '').toLowerCase();
            const isHandOrForearm = /hand|finger|thumb|palmar|inteross|lumbrical|thenar|hypothenar|pollic|digiti|carp|pronator|supinator|brachiorad|flexor|extensor/.test(nameLo) && y > 0.72 && y < 1.25;
            const wSh = gBell(y, 1.48, 0.13);
            const wRib = gBell(y, 1.32, 0.12);
            const wWaist = gBell(y, 1.13, 0.12);
            const wHip = gBell(y, 0.93, 0.155);
            const wThigh = gBell(y, 0.72, 0.155);
            const wCalf = gBell(y, 0.36, 0.082);
            const wLower = gBell(y, 0.22, 0.16);
            const wNeck = gBell(y, 1.60, 0.075);

            // Detect arm region smoothly (including wrists & hands hanging beside hips!)
            const armZone = y > 0.72 && y < 1.48 ? Math.max(0, Math.min(1, (ax - (y > 1.05 ? 0.175 : 0.195)) / 0.06)) : 0;
            const armMask = isHandOrForearm ? 1.0 : armZone;

            // Smooth athletic hourglass + strong reference quads & heart-shaped calves
            const torsoXScale = 1.0 - 0.07 * wSh - 0.03 * wRib - 0.125 * wWaist + 0.09 * wHip + 0.06 * wThigh + 0.085 * wCalf - 0.065 * wLower - 0.075 * wNeck;
            const shiftIn = 0.018 * gBell(y, 1.32, 0.32);
            const tx = x * Math.max(0.84, Math.min(1.12, torsoXScale));
            const axX = Math.sign(x) * Math.max(0.0, ax - shiftIn);
            wx = tx * (1 - armMask) + axX * armMask;

            if (isHandOrForearm) {
              wz *= 0.92;
            } else {
              wz *= (1.0 - 0.09 * wWaist - 0.05 * wNeck);
              wz += frontSign * (0.009 * gBell(y, 1.11, 0.115) - 0.006 * gBell(y, 0.93, 0.135));

              // Firm, rounded athletic bust visible clearly from FRONT, 3/4 & SIDE
              if (fz > 0.01 && ax < 0.175) {
                const bustY = gBell(y, 1.385, 0.075);
                const bustX = Math.exp(-Math.pow((ax - 0.078) / 0.058, 2));
                const fBlend = Math.min(1, Math.max(0, (fz - 0.01) / 0.07));
                wz += frontSign * 0.034 * bustY * bustX * fBlend;
                wx += Math.sign(x) * 0.009 * bustY * bustX * fBlend; // soft outer roundness for front view!
              }

              // Smooth, high, firm rounded athletic glutes
              if (fz < 0.0 && ax < 0.175) {
                const glY = gBell(y, 0.93, 0.105);
                const glX = Math.exp(-Math.pow((ax - 0.068) / 0.076, 2));
                const bBlend = Math.min(1, Math.max(0, (-fz) / 0.068));
                wz -= frontSign * 0.036 * glY * (0.40 + 0.60 * glX) * bBlend;
              }

              // Defined athletic calf belly & quad fullness
              if (y > 0.54 && y < 0.88 && ax < 0.19) wz *= (1.0 + 0.04 * wThigh);
              if (y > 0.28 && y < 0.44 && fz < 0.0) wz -= frontSign * 0.013 * wCalf;
            }
          }
          woman[i * 3] = wx;
          woman[i * 3 + 1] = wy * 0.96;
          woman[i * 3 + 2] = wz;
        }
        return { geom: p.geom, man, woman, smoothHead: isHead };
      });

      // Shared materials per subId / fiberMode so Front + Back figures stay 100% locked & super fast!
      this.frontSignVal = frontSign;
      const mp = METAL_PBR[this.state.metal] || METAL_PBR.atlas;
      const makePhysMat = (opts = {}) => {
        const { smooth = false, fiberMode = 0, isTendon = false, isHead = false } = opts;
        const m = new THREE.MeshPhysicalMaterial({
          color: mp.color,
          metalness: mp.metalness,
          roughness: smooth ? 0.40 : mp.roughness,
          clearcoat: smooth ? 0.25 : mp.clearcoat,
          clearcoatRoughness: smooth ? 0.36 : mp.clearcoatRoughness,
          emissive: new THREE.Color(0x000000),
          emissiveIntensity: 0,
        });
        applyAtlasAndRimShader(m, {
          rimHex: mp.atlas ? '#f5dcc8' : '#9fd3ff',
          fiberMode,
          isTendon,
          isHead,
        });
        m.userData.frontSign.value = frontSign;
        return m;
      };

      const makeHaloMat = () => new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uColor: { value: new THREE.Color(this.state.burnHex || '#ff941a') },
          uPower: { value: 0 },
        },
        vertexShader: /* glsl */ `
          varying vec3 vN;
          varying vec3 vV;
          void main() {
            vec3 p = position + normal * 0.0085;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            vN = normalize(normalMatrix * normal);
            vV = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          uniform float uPower;
          varying vec3 vN;
          varying vec3 vV;
          void main() {
            float rim = pow(clamp(1.0 - abs(dot(vN, vV)), 0.0, 1.0), 2.2);
            gl_FragColor = vec4(uColor * (rim * uPower * 0.9), rim * uPower * 0.36);
          }
        `,
      });

      const baseMatBody = makePhysMat({ fiberMode: 0, isTendon: false, isHead: false });
      const baseMatTendon = makePhysMat({ fiberMode: 5, isTendon: true, isHead: false });
      const baseMatHead = makePhysMat({ smooth: true, fiberMode: 6, isTendon: false, isHead: true });
      const subMatMap = {};
      const haloMatMap = {};
      geomParts.forEach((p) => {
        if (p.subId && !subMatMap[p.subId]) {
          const isTend = TENDON_RE.test((p.origName || '').toLowerCase());
          const fMode = getFiberMode(p.subId, p.origName, isTend, false);
          subMatMap[p.subId] = makePhysMat({ fiberMode: fMode, isTendon: isTend, isHead: false });
          haloMatMap[p.subId] = makeHaloMat();
        }
      });

      const buildFigure = () => {
        const outer = new THREE.Group();
        const inner = new THREE.Group();
        inner.rotation.y = flipInit;
        outer.add(inner);
        geomParts.forEach((p) => {
          const isTend = !p.smoothHead && TENDON_RE.test((p.origName || '').toLowerCase());
          const mat = p.subId ? subMatMap[p.subId] : (p.smoothHead ? baseMatHead : (isTend ? baseMatTendon : baseMatBody));
          const mesh = new THREE.Mesh(p.geom, mat);
          if (p.subId) {
            mesh.userData = { subId: p.subId, group: SUB_TO_GROUP[p.subId], origName: p.origName, isTendon: isTend };
            (this.subMeshes[p.subId] = this.subMeshes[p.subId] || []).push(mesh);
            this.pickables.push(mesh);

            // Lightweight additive glow halo shell (zero alpha-box artifact over the lake!)
            const halo = new THREE.Mesh(p.geom, haloMatMap[p.subId]);
            halo.visible = false;
            halo.userData = { isHalo: true, subId: p.subId };
            inner.add(halo);
            (this.haloMeshes[p.subId] = this.haloMeshes[p.subId] || []).push(halo);
          } else {
            mesh.userData = { base: true, smoothHead: p.smoothHead, isTendon: isTend, origName: p.origName };
            this.baseMeshes.push(mesh);
          }
          inner.add(mesh);
        });
        return outer;
      };

      this.frontRoot = buildFigure();
      this.backRoot = buildFigure();
      this.scene.add(this.frontRoot, this.backRoot);

      this.loaded = true;
      this.loading = false;
      this.applyLayout();
      this.applyGender();
      this.applyMaterials();
      this.resize();
      if (this.onReadyCb) this.onReadyCb();
    } catch (err) {
      this.loading = false;
      console.error('Fitness3D load error:', err);
    }
  }

  applyLayout() {
    if (!this.frontRoot || !this.backRoot) return;
    const isDual = this.state.mode === 'dual' && !this.state.focusGroup;
    if (isDual) {
      this.frontRoot.visible = true;
      this.backRoot.visible = true;
      this.frontRoot.position.set(-DUAL_OFFSET_X, 0, 0);
      this.frontRoot.rotation.set(0, 0.08, 0);
      this.backRoot.position.set(DUAL_OFFSET_X, 0, 0);
      this.backRoot.rotation.set(0, Math.PI - 0.08, 0);
      if (this.ripples[0]) { this.ripples[0].visible = true; this.ripples[0].position.x = -DUAL_OFFSET_X; }
      if (this.ripples[1]) { this.ripples[1].visible = true; this.ripples[1].position.x = DUAL_OFFSET_X; }
      if (this.controls) {
        this.controls.autoRotate = false;
        this.controls.minDistance = 1.6;
        this.controls.maxDistance = 4.9;
      }
    } else {
      this.frontRoot.visible = true;
      this.backRoot.visible = false;
      this.frontRoot.position.set(0, 0, 0);
      this.frontRoot.rotation.set(0, 0, 0);
      if (this.ripples[0]) { this.ripples[0].visible = true; this.ripples[0].position.x = 0; }
      if (this.ripples[1]) this.ripples[1].visible = false;
      if (this.controls) {
        this.controls.autoRotate = Boolean(this.state.spin);
        this.controls.minDistance = 0.72;
        this.controls.maxDistance = 4.6;
      }
    }
  }

  applyGender() {
    const isW = this.state.gender === 'woman';
    if (this.morphGeoms && this.morphGeoms.length) {
      if (this._morphedGender !== this.state.gender) {
        this._morphedGender = this.state.gender;
        for (let i = 0; i < this.morphGeoms.length; i++) {
          const mg = this.morphGeoms[i];
          const src = isW ? mg.woman : mg.man;
          const pos = mg.geom.attributes.position;
          pos.array.set(src);
          pos.needsUpdate = true;
          mg.geom.computeVertexNormals();
          mg.geom.computeBoundingSphere();
          mg.geom.computeBoundingBox();
        }
      }
    }
    // Scale is now 1:1 (real anatomical vertex proportions — no thin-man squishing!)
    if (this.frontRoot) this.frontRoot.scale.set(1, 1, 1);
    if (this.backRoot) this.backRoot.scale.set(1, 1, 1);
    // Slightly sleeker crease/fiber relief for female physique in Atlas mode
    if (this.loaded) {
      const targetGain = isW ? 0.72 : 1.05;
      const seen = new Set();
      [...this.baseMeshes, ...this.pickables].forEach((m) => {
        if (m.material && !seen.has(m.material) && m.material.userData?.bumpGain) {
          seen.add(m.material);
          m.material.userData.bumpGain.value = targetGain;
        }
      });
    }
  }

  applyMaterials() {
    if (!this.loaded) return;
    const mp = METAL_PBR[this.state.metal] || METAL_PBR.clean;
    const isClean = Boolean(mp.clean);
    const isAtlas = Boolean(mp.atlas);
    const baseCol = new THREE.Color(mp.color);
    const burnCol = new THREE.Color(isAtlas && (!this.state.burnHex || this.state.burnHex === '#ff6a00') ? '#ff5514' : (this.state.burnHex || '#ff5514'));
    const burnHi = new THREE.Color(isAtlas ? '#ff9d1c' : (this.state.burnHiHex || '#ffae24'));
    const focusGrp = this.state.focusGroup;
    const hlSub = this.state.highlightSub;
    const calm = document.body.dataset.psPerf === 'calm' || document.body.dataset.calm === '1';
    const whiteHot = new THREE.Color('#ff8c1a');

    // Tune studio lighting mood cleanly for Clean (crisp soft daylight slate), Atlas (warm museum), or Dark metal
    if (this.hemiLight) {
      this.hemiLight.color.setHex(isClean ? 0xf2f6ff : (isAtlas ? 0xfff0df : 0xd9ecff));
      this.hemiLight.groundColor.setHex(isClean ? 0x263042 : (isAtlas ? 0x3b221c : 0x162038));
      this.hemiLight.intensity = isClean ? 1.04 : (isAtlas ? 0.78 : 0.88);
    }
    if (this.keyLight) this.keyLight.intensity = isClean ? 1.48 : (isAtlas ? 1.88 : 2.55);
    if (this.fillFrontLight) this.fillFrontLight.intensity = isClean ? 0.85 : (isAtlas ? 0.72 : 0.85);
    if (this.fillBackLight) this.fillBackLight.intensity = isClean ? 1.45 : 0.0;
    if (this.renderer) this.renderer.toneMappingExposure = isClean ? 0.96 : (isAtlas ? 0.94 : 1.24);

    if (this.underLight) this.underLight.color.copy(isClean ? OPENGYM_RAMP.l3 : burnCol);
    this.ripples.forEach((rp) => { if (rp.material.uniforms) rp.material.uniforms.uColor.value.copy(isClean ? OPENGYM_RAMP.l3 : burnCol); });

    const seenBase = new Set();
    this.baseMeshes.forEach((mesh) => {
      const mat = mesh.material;
      if (seenBase.has(mat)) return;
      seenBase.add(mat);
      const isHead = Boolean(mesh.userData.smoothHead);
      const isTend = Boolean(mesh.userData.isTendon);
      if (mat.userData.atlasMix) {
        mat.userData.atlasMix.value = isAtlas ? 1.0 : 0.0;
        mat.userData.cleanMix.value = isClean ? 1.0 : 0.0;
        mat.userData.atlasDim.value = focusGrp ? (isHead ? 0.65 : 0.55) : 1.0;
        mat.userData.atlasHeat.value = 0.0;
        mat.userData.atlasPulse.value = 0.0;
      }
      if (isClean) {
        // openGym neutral silhouette for head/hands/feet/tendons
        mat.color.copy(isHead ? new THREE.Color('#354052') : (isTend ? OPENGYM_RAMP.inert : new THREE.Color('#3a4556')));
        mat.metalness = 0.04;
        mat.roughness = isHead ? 0.62 : 0.78;
        mat.clearcoat = isHead ? 0.14 : 0.04;
        mat.clearcoatRoughness = 0.72;
        mat.emissive.setHex(0x000000);
        mat.emissiveIntensity = 0;
        if (mat.userData.rimUniform) mat.userData.rimUniform.value.set('#b8d4ff');
        if (mat.userData.rimStrength) mat.userData.rimStrength.value = focusGrp ? 0.14 : 0.28;
      } else if (isAtlas) {
        mat.color.setHex(isHead ? 0xeadbcc : (isTend ? 0xe7d9c7 : 0xc85d46));
        mat.metalness = isTend ? 0.02 : (isHead ? 0.04 : mp.metalness);
        mat.roughness = isHead ? 0.42 : (isTend ? 0.58 : mp.roughness);
        mat.clearcoat = isHead ? 0.24 : (isTend ? 0.08 : mp.clearcoat);
        mat.clearcoatRoughness = isHead ? 0.36 : 0.46;
        mat.emissive.setHex(0x000000);
        mat.emissiveIntensity = 0;
        if (mat.userData.rimUniform) mat.userData.rimUniform.value.set(isHead ? '#fff0de' : '#f7dfd0');
        if (mat.userData.rimStrength) mat.userData.rimStrength.value = focusGrp ? 0.14 : (isHead ? 0.22 : 0.26);
      } else {
        mat.color.copy(baseCol).multiplyScalar(focusGrp ? 0.42 : isHead ? 1.08 : 0.96);
        mat.metalness = mp.metalness;
        mat.roughness = isHead ? Math.max(0.14, mp.roughness - 0.12) : mp.roughness;
        mat.clearcoat = isHead ? 0.96 : mp.clearcoat;
        mat.emissive.setHex(0x000000);
        mat.emissiveIntensity = 0;
        if (mat.userData.rimUniform) mat.userData.rimUniform.value.set('#9fd3ff');
        if (mat.userData.rimStrength) mat.userData.rimStrength.value = focusGrp ? 0.18 : 0.44;
      }
    });

    const now = performance.now();
    Object.entries(this.subMeshes).forEach(([subId, meshes]) => {
      const sets = Number(this.state.subSets[subId] || 0);
      const target = Math.max(1, Number(this.state.subTargets[subId] || 3));
      const ratio = Math.min(1.2, sets / target);
      const grp = SUB_TO_GROUP[subId];
      const inFocus = !focusGrp || grp === focusGrp;
      const isHighlight = hlSub && subId === hlSub;
      const isTend = Boolean(meshes[0].userData.isTendon);

      // Check 680ms pulse wave on tap
      let pulse = 0;
      const pm = this.pulseMap[subId];
      if (pm) {
        const dt = now - pm.t0;
        if (dt < 680) pulse = Math.pow(1 - dt / 680, 1.45) * pm.weight;
        else delete this.pulseMap[subId];
      }

      const mat = meshes[0].material;
      if (mat.userData.atlasMix) {
        mat.userData.atlasMix.value = isAtlas ? 1.0 : 0.0;
        mat.userData.cleanMix.value = isClean ? 1.0 : 0.0;
        mat.userData.burnUniform.value.copy(burnCol);
        mat.userData.hotUniform.value.copy(burnHi);
      }

      let heat = 0;
      let dim = 1.0;
      let haloPower = 0;

      if (!inFocus) {
        dim = isClean ? 0.50 : 0.36;
        if (isClean) {
          mat.color.copy(OPENGYM_RAMP.dim);
          mat.metalness = 0.04; mat.roughness = 0.78; mat.clearcoat = 0.04;
          mat.emissive.setHex(0x000000); mat.emissiveIntensity = 0;
          if (mat.userData.rimUniform) mat.userData.rimUniform.value.set('#b8d4ff');
          if (mat.userData.rimStrength) mat.userData.rimStrength.value = 0.12;
        } else if (isAtlas) {
          mat.color.setHex(0xc85d46);
          mat.metalness = mp.metalness; mat.roughness = mp.roughness; mat.clearcoat = mp.clearcoat;
          mat.emissive.setHex(0x000000); mat.emissiveIntensity = 0;
          if (mat.userData.rimUniform) mat.userData.rimUniform.value.set('#f7dfd0');
          if (mat.userData.rimStrength) mat.userData.rimStrength.value = 0.12;
        } else {
          mat.color.copy(baseCol).multiplyScalar(0.32);
          mat.metalness = mp.metalness; mat.roughness = mp.roughness; mat.clearcoat = mp.clearcoat;
          mat.emissive.setHex(0x000000); mat.emissiveIntensity = 0;
          if (mat.userData.rimStrength) mat.userData.rimStrength.value = 0.16;
        }
      } else if (hlSub) {
        if (isHighlight) {
          heat = 1.0;
          haloPower = calm ? 0 : (isClean ? 0.35 + pulse * 0.35 : 0.75 + pulse * 0.55);
          if (isClean) {
            mat.color.copy(OPENGYM_RAMP.l4);
            mat.metalness = 0.04; mat.roughness = 0.62; mat.clearcoat = 0.08;
            mat.emissive.copy(OPENGYM_RAMP.l4);
            mat.emissiveIntensity = 0.22 + pulse * 0.28;
            if (mat.userData.rimUniform) mat.userData.rimUniform.value.copy(OPENGYM_RAMP.l3);
            if (mat.userData.rimStrength) mat.userData.rimStrength.value = 0.36;
          } else if (isAtlas) {
            mat.metalness = 0.08; mat.roughness = 0.36; mat.clearcoat = 0.28;
            mat.emissive.setHex(0x000000); mat.emissiveIntensity = 0;
            if (mat.userData.rimUniform) mat.userData.rimUniform.value.copy(burnHi);
            if (mat.userData.rimStrength) mat.userData.rimStrength.value = 0.48;
          } else {
            const hot = burnCol.clone().lerp(burnHi, 0.08);
            mat.color.copy(burnCol).multiplyScalar(0.46);
            mat.metalness = Math.min(0.58, mp.metalness);
            mat.roughness = Math.max(0.24, mp.roughness - 0.02);
            mat.clearcoat = 0.44;
            mat.emissive.copy(hot);
            mat.emissiveIntensity = 0.78 + pulse * 0.85;
            if (mat.userData.rimUniform) mat.userData.rimUniform.value.copy(burnCol);
            if (mat.userData.rimStrength) mat.userData.rimStrength.value = 0.62;
          }
        } else {
          heat = sets > 0 ? 0.32 : 0.0;
          dim = 0.78;
          if (isClean) {
            mat.color.copy(isTend ? OPENGYM_RAMP.inert : (sets > 0 ? OPENGYM_RAMP.l1 : OPENGYM_RAMP.l0));
            mat.metalness = 0.04; mat.roughness = 0.74; mat.clearcoat = 0.04;
            mat.emissive.setHex(0x000000); mat.emissiveIntensity = 0;
            if (mat.userData.rimUniform) mat.userData.rimUniform.value.set('#b8d4ff');
            if (mat.userData.rimStrength) mat.userData.rimStrength.value = 0.22;
          } else if (isAtlas) {
            mat.metalness = mp.metalness; mat.roughness = mp.roughness; mat.clearcoat = mp.clearcoat;
            mat.emissive.setHex(0x000000); mat.emissiveIntensity = 0;
            if (mat.userData.rimUniform) mat.userData.rimUniform.value.set('#f7dfd0');
            if (mat.userData.rimStrength) mat.userData.rimStrength.value = 0.22;
          } else {
            mat.color.copy(baseCol).lerp(burnCol, sets > 0 ? 0.25 : 0.05);
            mat.metalness = mp.metalness; mat.roughness = mp.roughness; mat.clearcoat = mp.clearcoat;
            mat.emissive.copy(burnCol);
            mat.emissiveIntensity = sets > 0 ? 0.22 : 0;
            if (mat.userData.rimUniform) mat.userData.rimUniform.value.set('#9fd3ff');
            if (mat.userData.rimStrength) mat.userData.rimStrength.value = 0.3;
          }
        }
      } else if (this.state.coolMode && !this.state.focusGroup && (this.state.subLastTs && this.state.subLastTs[subId] > 0 || pulse > 0.02)) {
        const lastTs = (this.state.subLastTs && this.state.subLastTs[subId]) || 0;
        const hrsAgo = lastTs > 0 ? Math.max(0, (now - lastTs) / 3600000) : 999;
        heat = hrsAgo < 24 ? 1.0 : hrsAgo < 48 ? (0.72 - ((hrsAgo - 24) / 24) * 0.34) : hrsAgo < 72 ? (0.34 - ((hrsAgo - 48) / 24) * 0.24) : 0.0;
        if (heat > 0.03 || pulse > 0.02) {
          haloPower = calm ? 0 : (isClean ? (heat * 0.28 + pulse * 0.4) : (heat * 0.68 + pulse * 0.95));
          if (isClean) {
            const c = isTend ? OPENGYM_RAMP.inert : openGymColorForHeat(Math.min(1, heat + pulse * 0.25));
            mat.color.copy(c);
            mat.metalness = 0.04; mat.roughness = 0.64; mat.clearcoat = 0.08;
            mat.emissive.copy(isTend ? new THREE.Color(0) : c);
            mat.emissiveIntensity = isTend ? 0 : (0.14 + heat * 0.14 + pulse * 0.26);
            if (mat.userData.rimUniform) mat.userData.rimUniform.value.copy(isTend ? new THREE.Color('#b8d4ff') : c);
            if (mat.userData.rimStrength) mat.userData.rimStrength.value = isTend ? 0.22 : (0.28 + heat * 0.14);
          } else if (isAtlas) {
            mat.metalness = 0.06; mat.roughness = 0.36; mat.clearcoat = 0.28;
            mat.emissive.setHex(0x000000); mat.emissiveIntensity = 0;
            if (mat.userData.rimUniform) mat.userData.rimUniform.value.copy(burnCol);
            if (mat.userData.rimStrength) mat.userData.rimStrength.value = 0.32 + heat * 0.22 + pulse * 0.35;
          } else {
            const hot = burnCol.clone().lerp(burnHi, heat * 0.16).lerp(whiteHot, Math.min(0.65, pulse * 0.65));
            mat.color.copy(baseCol).lerp(burnCol.clone().multiplyScalar(0.52), Math.min(0.95, heat * 0.85 + pulse * 0.35));
            mat.metalness = Math.min(0.54, mp.metalness);
            mat.roughness = Math.max(0.22, mp.roughness - 0.03);
            mat.clearcoat = 0.56;
            mat.emissive.copy(hot);
            mat.emissiveIntensity = (heat * 0.72) + pulse * 0.9;
            if (mat.userData.rimUniform) mat.userData.rimUniform.value.copy(burnCol);
            if (mat.userData.rimStrength) mat.userData.rimStrength.value = 0.48 + heat * 0.28 + pulse * 0.45;
          }
        } else {
          if (isClean) {
            mat.color.copy(isTend ? OPENGYM_RAMP.inert : OPENGYM_RAMP.l0);
            mat.metalness = 0.04; mat.roughness = 0.76; mat.clearcoat = 0.04;
            mat.emissive.setHex(0x000000); mat.emissiveIntensity = 0;
            if (mat.userData.rimUniform) mat.userData.rimUniform.value.set('#b8d4ff');
            if (mat.userData.rimStrength) mat.userData.rimStrength.value = 0.28;
          } else {
            mat.color.copy(baseCol);
            mat.metalness = mp.metalness; mat.roughness = mp.roughness; mat.clearcoat = mp.clearcoat;
            mat.emissive.setHex(0x000000); mat.emissiveIntensity = 0;
            if (mat.userData.rimUniform) mat.userData.rimUniform.value.set(isAtlas ? '#f7dfd0' : '#9fd3ff');
            if (mat.userData.rimStrength) mat.userData.rimStrength.value = isAtlas ? 0.26 : 0.44;
          }
        }
      } else if (sets > 0 || pulse > 0.02) {
        const effRatio = Math.min(1, ratio);
        heat = Math.min(1, 0.22 + effRatio * 0.78);
        haloPower = calm ? 0 : (isClean ? (heat * 0.25 + pulse * 0.35) : (0.44 + effRatio * 0.45 + pulse * 0.9));
        if (isClean) {
          const c = isTend ? OPENGYM_RAMP.inert : openGymColorForHeat(Math.min(1, heat));
          mat.color.copy(c);
          mat.metalness = 0.04; mat.roughness = 0.64; mat.clearcoat = 0.08;
          mat.emissive.copy(isTend ? new THREE.Color(0) : c);
          mat.emissiveIntensity = isTend ? 0 : (0.14 + effRatio * 0.14 + pulse * 0.26);
          if (mat.userData.rimUniform) mat.userData.rimUniform.value.copy(isTend ? new THREE.Color('#b8d4ff') : c);
          if (mat.userData.rimStrength) mat.userData.rimStrength.value = isTend ? 0.22 : (0.28 + effRatio * 0.14);
        } else if (isAtlas) {
          mat.metalness = 0.06; mat.roughness = 0.36; mat.clearcoat = 0.28;
          mat.emissive.setHex(0x000000); mat.emissiveIntensity = 0;
          if (mat.userData.rimUniform) mat.userData.rimUniform.value.copy(burnCol);
          if (mat.userData.rimStrength) mat.userData.rimStrength.value = 0.34 + effRatio * 0.22 + pulse * 0.35;
        } else {
          const hot = burnCol.clone().lerp(burnHi, effRatio * 0.08).lerp(whiteHot, Math.min(0.65, pulse * 0.65));
          mat.color.copy(baseCol).lerp(burnCol.clone().multiplyScalar(0.5), Math.min(0.95, 0.64 + effRatio * 0.28 + pulse * 0.3));
          mat.metalness = Math.min(0.52, mp.metalness);
          mat.roughness = Math.max(0.22, mp.roughness - 0.03);
          mat.clearcoat = 0.56;
          mat.emissive.copy(hot);
          mat.emissiveIntensity = (0.52 + effRatio * 0.45) + pulse * 0.85;
          if (mat.userData.rimUniform) mat.userData.rimUniform.value.copy(burnCol);
          if (mat.userData.rimStrength) mat.userData.rimStrength.value = 0.54 + effRatio * 0.25 + pulse * 0.45;
        }
      } else {
        dim = focusGrp ? 0.86 : 1.0;
        if (isClean) {
          mat.color.copy(isTend ? OPENGYM_RAMP.inert : OPENGYM_RAMP.l0);
          mat.metalness = 0.04; mat.roughness = 0.76; mat.clearcoat = 0.04;
          mat.emissive.setHex(0x000000); mat.emissiveIntensity = 0;
          if (mat.userData.rimUniform) mat.userData.rimUniform.value.set('#b8d4ff');
          if (mat.userData.rimStrength) mat.userData.rimStrength.value = 0.28;
        } else {
          mat.color.copy(baseCol).multiplyScalar(focusGrp ? 0.78 : 1.0);
          mat.metalness = mp.metalness; mat.roughness = mp.roughness; mat.clearcoat = mp.clearcoat;
          mat.emissive.setHex(0x000000); mat.emissiveIntensity = 0;
          if (mat.userData.rimUniform) mat.userData.rimUniform.value.set(isAtlas ? '#f7dfd0' : '#9fd3ff');
          if (mat.userData.rimStrength) mat.userData.rimStrength.value = isAtlas ? 0.26 : 0.44;
        }
      }

      if (mat.userData.atlasDim) {
        mat.userData.atlasDim.value = dim;
        mat.userData.atlasHeat.value = heat;
        mat.userData.atlasPulse.value = pulse;
      }

      const halos = this.haloMeshes[subId];
      if (halos && halos.length) {
        const show = haloPower > 0.03;
        halos[0].material.uniforms.uColor.value.copy(isClean ? openGymColorForHeat(Math.max(0.55, heat)) : burnCol);
        halos[0].material.uniforms.uPower.value = haloPower;
        halos.forEach((h) => { h.visible = show; });
      }
    });
  }

  captureSnapshot() {
    if (!this.renderer || !this.scene || !this.camera) return null;
    try {
      this.renderer.render(this.scene, this.camera);
      return this.renderer.domElement.toDataURL('image/png');
    } catch { return null; }
  }

  pulseMuscles(primarySubs = [], secondarySubs = []) {
    const t0 = performance.now();
    (primarySubs || []).forEach((s) => { this.pulseMap[s] = { t0, weight: 1.0 }; });
    (secondarySubs || []).forEach((s) => { this.pulseMap[s] = { t0, weight: 0.45 }; });
    this.applyMaterials();
  }

  setMode(mode) {
    const next = mode === 'dual' ? 'dual' : 'orbit';
    this.state.mode = next;
    this.applyLayout();
    if (next === 'dual') this.flyTo(FULL_CAMERA.dual.pos, FULL_CAMERA.dual.tgt);
    else this.flyTo(FULL_CAMERA.iso.pos, FULL_CAMERA.iso.tgt);
  }

  update(patch = {}) {
    Object.assign(this.state, patch);
    this.applyLayout();
    this.applyGender();
    this.applyMaterials();
    if (this.controls) {
      this.controls.autoRotate = this.state.mode !== 'dual' && Boolean(this.state.spin);
    }
  }

  getGroupScreenPos(groupId) {
    if (!this.renderer || !this.camera || !this.loaded) return null;
    const anchor = GROUP_ANCHOR[groupId];
    if (!anchor) return null;
    const v = anchor.clone();
    const isBackGroup = ['back', 'triceps', 'glutes', 'hamstrings', 'calves'].includes(groupId);
    const useBack = this.state.mode === 'dual' && !this.state.focusGroup && isBackGroup && this.backRoot && this.backRoot.visible;
    const targetRoot = useBack ? this.backRoot : this.frontRoot;
    if (!targetRoot) return null;
    v.applyMatrix4(targetRoot.matrixWorld);
    v.project(this.camera);
    if (v.z > 1) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    return {
      x: rect.left + (v.x * 0.5 + 0.5) * rect.width,
      y: rect.top + (-v.y * 0.5 + 0.5) * rect.height,
      side: useBack ? 'right' : 'left',
    };
  }

  flyTo(posArr, tgtArr) {
    if (!this.camera || !this.controls) return;
    const newTgt = new THREE.Vector3(...tgtArr);
    const newOff = new THREE.Vector3(...posArr).sub(newTgt);
    const curOff = this.camera.position.clone().sub(this.controls.target);
    this.sphStart = new THREE.Spherical().setFromVector3(curOff);
    this.sphEnd = new THREE.Spherical().setFromVector3(newOff);
    let dTheta = this.sphEnd.theta - this.sphStart.theta;
    while (dTheta > Math.PI) dTheta -= Math.PI * 2;
    while (dTheta < -Math.PI) dTheta += Math.PI * 2;
    this.sphEnd.theta = this.sphStart.theta + dTheta;
    this.tgtStart = this.controls.target.clone();
    this.tgtGoal = newTgt;
    this.flyT0 = performance.now();
    this.flyDur = Math.min(820, Math.max(460, Math.abs(dTheta) * 260 + 360));
    this.camGoal = new THREE.Vector3(...posArr);
  }

  setCameraPreset(name) {
    if (name === 'dual') { this.setMode('dual'); return; }
    if (this.state.mode === 'dual') this.state.mode = 'orbit';
    this.applyLayout();
    const p = FULL_CAMERA[name] || FULL_CAMERA.front;
    this.flyTo(p.pos, p.tgt);
  }

  focusGroup(groupId, highlightSubId = null) {
    this.state.focusGroup = groupId || null;
    this.state.highlightSub = highlightSubId || null;
    this.applyLayout();
    this.applyMaterials();
    const cam = (highlightSubId && SUB_CAMERA[highlightSubId]) || (groupId && GROUP_CAMERA[groupId]);
    if (cam) {
      this.flyTo(cam.pos, cam.tgt);
    } else if (this.state.mode === 'dual') {
      this.flyTo(FULL_CAMERA.dual.pos, FULL_CAMERA.dual.tgt);
    } else {
      this.setCameraPreset('iso');
    }
  }

  resize() {
    if (!this.container || !this.renderer || !this.camera) return;
    const w = Math.max(180, this.container.clientWidth);
    const h = Math.max(220, this.container.clientHeight);
    const aspect = w / h;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    // Keep the full 1.92m body big & 100% head-to-toe visible on every portrait phone & wide desktop!
    if (!this.state.focusGroup && this.state.mode !== 'dual' && this.controls) {
      const vHalf = 1.06 / Math.tan(THREE.MathUtils.degToRad(this.camera.fov * 0.5));
      const hHalf = 0.52 / (Math.tan(THREE.MathUtils.degToRad(this.camera.fov * 0.5)) * Math.max(0.38, aspect));
      const fitDist = Math.max(2.65, Math.min(4.6, Math.max(vHalf * 0.96, hHalf)));
      const dir = this.camera.position.clone().sub(this.controls.target).normalize();
      if (dir.lengthSq() > 0.01) {
        this.camera.position.copy(this.controls.target).addScaledVector(dir, fitDist);
        this.controls.update();
      }
    }
  }

  animate = () => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.animate);
    if (document.hidden || !this.container || !this.container.offsetParent || document.querySelector('.ps-backdrop.open')) return;

    const now = performance.now();
    const t = now * 0.001;
    const calm = document.body.dataset.psPerf === 'calm' || document.body.dataset.calm === '1';

    if (this.sphStart && this.sphEnd && this.tgtStart && this.tgtGoal) {
      const rawT = Math.min(1, (now - this.flyT0) / this.flyDur);
      const e = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
      const curR = THREE.MathUtils.lerp(this.sphStart.radius, this.sphEnd.radius, e);
      const swingBoost = Math.sin(e * Math.PI) * Math.min(0.65, Math.abs(this.sphEnd.theta - this.sphStart.theta) * 0.16);
      const sp = new THREE.Spherical(
        curR + swingBoost,
        THREE.MathUtils.lerp(this.sphStart.phi, this.sphEnd.phi, e),
        THREE.MathUtils.lerp(this.sphStart.theta, this.sphEnd.theta, e)
      );
      this.controls.target.lerpVectors(this.tgtStart, this.tgtGoal, e);
      this.camera.position.copy(this.controls.target).add(new THREE.Vector3().setFromSpherical(sp));
      if (rawT >= 1) {
        this.sphStart = null; this.sphEnd = null; this.tgtStart = null; this.tgtGoal = null; this.camGoal = null;
      }
    }

    // Update 450ms molten set-ignition pulse wave when active
    if (Object.keys(this.pulseMap).length) this.applyMaterials();

    // Subtle synchronized breathing micro-motion on both bodies
    if (!calm && this.loaded) {
      const breathe = 1 + Math.sin(t * 1.45) * 0.005;
      const breatheX = 1 + Math.sin(t * 1.45) * 0.002;
      if (this.frontRoot) this.frontRoot.scale.set(breatheX, breathe, breatheX);
      if (this.backRoot) this.backRoot.scale.set(breatheX, breathe, breatheX);
    }

    // Animate concentric lake water ripples beneath feet
    this.ripples.forEach((rp, idx) => {
      if (rp.visible && rp.material.uniforms) {
        rp.material.uniforms.uTime.value = calm ? 0.4 : t + idx * 0.6;
      }
    });

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    if (this.ro) { this.ro.disconnect(); this.ro = null; }
    if (this.renderer) {
      const dom = this.renderer.domElement;
      dom.removeEventListener('pointerdown', this._onDown);
      dom.removeEventListener('pointerup', this._onUp);
      dom.removeEventListener('pointermove', this._onMove);
      this.renderer.dispose();
    }
    if (this.maps) {
      this.maps.bump?.dispose();
      this.maps.rough?.dispose();
      this.maps.emissive?.dispose();
      this.maps = null;
    }
    if (this.scene) {
      const dispG = new Set(), dispM = new Set();
      this.scene.traverse((o) => {
        if (o.isMesh) {
          if (o.geometry && !dispG.has(o.geometry)) { o.geometry.dispose(); dispG.add(o.geometry); }
          if (o.material && !dispM.has(o.material)) { o.material.dispose(); dispM.add(o.material); }
        }
      });
    }
    this.renderer = null;
    this.scene = null;
    this.loaded = false;
    this.loading = false;
  }
}

window.Fitness3D = new Fitness3DEngine();
