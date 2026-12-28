import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

// Flagship PBR metal finishes (default Obsidian Titanium = sculpted high-contrast gunmetal!)
const METAL_PBR = {
  obsidian: { color: 0x161a22, metalness: 0.92, roughness: 0.22, clearcoat: 0.92, clearcoatRoughness: 0.14 },
  steel:    { color: 0x8ea0b5, metalness: 0.92, roughness: 0.25, clearcoat: 0.56, clearcoatRoughness: 0.21 },
  gold:     { color: 0xd9a438, metalness: 0.96, roughness: 0.22, clearcoat: 0.65, clearcoatRoughness: 0.18 },
  rose:     { color: 0xc98890, metalness: 0.92, roughness: 0.24, clearcoat: 0.58, clearcoatRoughness: 0.20 },
  emerald:  { color: 0x26a377, metalness: 0.88, roughness: 0.24, clearcoat: 0.62, clearcoatRoughness: 0.20 },
  pearl:    { color: 0xe7e2d8, metalness: 0.34, roughness: 0.22, clearcoat: 0.92, clearcoatRoughness: 0.12 },
  chrome:   { color: 0xdce2ea, metalness: 1.00, roughness: 0.11, clearcoat: 1.00, clearcoatRoughness: 0.08 },
};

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
  'digastric', 'stylohyoid', 'mylohyoid', 'geniohyoid',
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

// Inject cool alpine sky Fresnel rim + molten core-to-edge glow without breaking transparent WebGL canvas!
function applyFresnelRimShader(mat, rimHex = '#9fd3ff') {
  mat.userData.rimUniform = { value: new THREE.Color(rimHex) };
  mat.userData.rimStrength = { value: 0.42 };
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = mat.userData.rimUniform;
    shader.uniforms.uRimStrength = mat.userData.rimStrength;
    shader.fragmentShader =
      `uniform vec3 uRimColor;\nuniform float uRimStrength;\n` +
      shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
         vec3 _vDir = normalize(vViewPosition);
         float _fres = pow(1.0 - clamp(abs(dot(normalize(normal), _vDir)), 0.0, 1.0), 3.1);
         totalEmissiveRadiance += uRimColor * (_fres * uRimStrength);`
      );
  };
  mat.customProgramCacheKey = () => 'fit3d-fresnel-rim-v2';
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
      metal: 'obsidian',
      burnHex: '#ff6a00',
      burnHiHex: '#fff2b2',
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

    // High-contrast 4-point Alpine Key + Sky Rim + Warm Fill Studio Lighting
    scene.add(new THREE.HemisphereLight(0xd9ecff, 0x162038, 0.88));
    const key = new THREE.DirectionalLight(0xfff7ec, 2.55);
    key.position.set(2.2, 4.0, 3.6);
    scene.add(key);
    const rimL = new THREE.DirectionalLight(0x9ad4ff, 2.25);
    rimL.position.set(-3.4, 2.4, -1.8);
    scene.add(rimL);
    const rimR = new THREE.DirectionalLight(0xffb88c, 1.55);
    rimR.position.set(3.4, 1.8, -2.1);
    scene.add(rimR);
    const fillFront = new THREE.DirectionalLight(0xb8d4f5, 0.85);
    fillFront.position.set(-1.5, 1.0, 3.2);
    scene.add(fillFront);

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
          geom.computeBoundingBox();
          if (geom.boundingBox) headBox.union(geom.boundingBox);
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

      // Shared materials per subId so Front + Back figures stay 100% locked & super fast!
      const mp = METAL_PBR[this.state.metal] || METAL_PBR.obsidian;
      const makePhysMat = (smooth = false) => {
        const m = new THREE.MeshPhysicalMaterial({
          color: mp.color,
          metalness: mp.metalness,
          roughness: smooth ? Math.max(0.14, mp.roughness - 0.12) : mp.roughness,
          clearcoat: smooth ? 0.96 : mp.clearcoat,
          clearcoatRoughness: smooth ? 0.12 : mp.clearcoatRoughness,
          bumpMap: smooth ? null : this.maps.bump,
          bumpScale: smooth ? 0 : 0.0036,
          roughnessMap: smooth ? null : this.maps.rough,
          emissiveMap: smooth ? null : this.maps.emissive,
          emissive: new THREE.Color(0x000000),
          emissiveIntensity: 0,
        });
        applyFresnelRimShader(m, '#9fd3ff');
        return m;
      };

      const makeHaloMat = () => new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uColor: { value: new THREE.Color(this.state.burnHex || '#ff6a00') },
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

      const baseMatBody = makePhysMat(false);
      const baseMatHead = makePhysMat(true);
      const subMatMap = {};
      const haloMatMap = {};
      geomParts.forEach((p) => {
        if (p.subId && !subMatMap[p.subId]) {
          subMatMap[p.subId] = makePhysMat(false);
          haloMatMap[p.subId] = makeHaloMat();
        }
      });

      const buildFigure = () => {
        const outer = new THREE.Group();
        const inner = new THREE.Group();
        inner.rotation.y = flipInit;
        outer.add(inner);
        geomParts.forEach((p) => {
          const mat = p.subId ? subMatMap[p.subId] : (p.smoothHead ? baseMatHead : baseMatBody);
          const mesh = new THREE.Mesh(p.geom, mat);
          if (p.subId) {
            mesh.userData = { subId: p.subId, group: SUB_TO_GROUP[p.subId], origName: p.origName };
            (this.subMeshes[p.subId] = this.subMeshes[p.subId] || []).push(mesh);
            this.pickables.push(mesh);

            // Lightweight additive glow halo shell (zero alpha-box artifact over the lake!)
            const halo = new THREE.Mesh(p.geom, haloMatMap[p.subId]);
            halo.visible = false;
            halo.userData = { isHalo: true, subId: p.subId };
            inner.add(halo);
            (this.haloMeshes[p.subId] = this.haloMeshes[p.subId] || []).push(halo);
          } else {
            mesh.userData = { base: true, smoothHead: p.smoothHead, origName: p.origName };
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
    const sx = this.state.gender === 'woman' ? 0.91 : 1.0;
    const sy = this.state.gender === 'woman' ? 0.96 : 1.0;
    const sz = this.state.gender === 'woman' ? 0.95 : 1.0;
    if (this.frontRoot) this.frontRoot.scale.set(sx, sy, sz);
    if (this.backRoot) this.backRoot.scale.set(sx, sy, sz);
  }

  applyMaterials() {
    if (!this.loaded) return;
    const mp = METAL_PBR[this.state.metal] || METAL_PBR.obsidian;
    const baseCol = new THREE.Color(mp.color);
    const burnCol = new THREE.Color(this.state.burnHex || '#ff6a00');
    const burnHi = new THREE.Color(this.state.burnHiHex || '#fff2b2');
    const focusGrp = this.state.focusGroup;
    const hlSub = this.state.highlightSub;
    const calm = document.body.dataset.psPerf === 'calm' || document.body.dataset.calm === '1';

    if (this.underLight) this.underLight.color.copy(burnCol);
    this.ripples.forEach((rp) => { if (rp.material.uniforms) rp.material.uniforms.uColor.value.copy(burnCol); });

    const seenBase = new Set();
    this.baseMeshes.forEach((mesh) => {
      const mat = mesh.material;
      if (seenBase.has(mat)) return;
      seenBase.add(mat);
      const isHead = Boolean(mesh.userData.smoothHead);
      mat.color.copy(baseCol).multiplyScalar(focusGrp ? 0.42 : isHead ? 1.08 : 0.96);
      mat.metalness = mp.metalness;
      mat.roughness = isHead ? Math.max(0.14, mp.roughness - 0.12) : mp.roughness;
      mat.clearcoat = isHead ? 0.96 : mp.clearcoat;
      mat.emissive.setHex(0x000000);
      mat.emissiveIntensity = 0;
      if (mat.userData.rimStrength) mat.userData.rimStrength.value = focusGrp ? 0.18 : 0.44;
    });

    const now = performance.now();
    Object.entries(this.subMeshes).forEach(([subId, meshes]) => {
      const sets = Number(this.state.subSets[subId] || 0);
      const target = Math.max(1, Number(this.state.subTargets[subId] || 3));
      const ratio = Math.min(1.2, sets / target);
      const grp = SUB_TO_GROUP[subId];
      const inFocus = !focusGrp || grp === focusGrp;
      const isHighlight = hlSub && subId === hlSub;

      // Check 680ms white-hot gold -> molten orange-crimson set-ignition wave!
      let pulse = 0;
      const pm = this.pulseMap[subId];
      if (pm) {
        const dt = now - pm.t0;
        if (dt < 680) pulse = Math.pow(1 - dt / 680, 1.45) * pm.weight;
        else delete this.pulseMap[subId];
      }
      const whiteHot = new THREE.Color('#fff3cc');

      const mat = meshes[0].material;
      mat.metalness = mp.metalness;
      mat.roughness = mp.roughness;
      mat.clearcoat = mp.clearcoat;

      let haloPower = 0;
      if (!inFocus) {
        mat.color.copy(baseCol).multiplyScalar(0.32);
        mat.emissive.setHex(0x000000);
        mat.emissiveIntensity = 0;
        if (mat.userData.rimStrength) mat.userData.rimStrength.value = 0.16;
      } else if (hlSub) {
        if (isHighlight) {
          const hot = burnCol.clone().lerp(burnHi, 0.08);
          mat.color.copy(burnCol).multiplyScalar(0.46);
          mat.metalness = Math.min(0.58, mp.metalness);
          mat.roughness = Math.max(0.24, mp.roughness - 0.02);
          mat.clearcoat = 0.44;
          mat.emissive.copy(hot);
          mat.emissiveIntensity = 0.95 + pulse * 1.15;
          haloPower = calm ? 0 : 0.9 + pulse * 0.6;
          if (mat.userData.rimUniform) mat.userData.rimUniform.value.copy(burnCol);
          if (mat.userData.rimStrength) mat.userData.rimStrength.value = 0.68;
        } else {
          mat.color.copy(baseCol).lerp(burnCol, sets > 0 ? 0.25 : 0.05);
          mat.emissive.copy(burnCol);
          mat.emissiveIntensity = sets > 0 ? 0.22 : 0;
          if (mat.userData.rimUniform) mat.userData.rimUniform.value.set('#9fd3ff');
          if (mat.userData.rimStrength) mat.userData.rimStrength.value = 0.3;
        }
      } else if (this.state.coolMode && !this.state.focusGroup && (this.state.subLastTs && this.state.subLastTs[subId] > 0 || pulse > 0.02)) {
        // 72-Hour Live Muscle Cooling: 0-24h incandescent molten -> 24-48h fading amber -> 48-72h dim copper -> 72h+ gunmetal
        const lastTs = (this.state.subLastTs && this.state.subLastTs[subId]) || 0;
        const hrsAgo = lastTs > 0 ? Math.max(0, (now - lastTs) / 3600000) : 999;
        const heat = hrsAgo < 24 ? 1.0 : hrsAgo < 48 ? (0.72 - ((hrsAgo - 24) / 24) * 0.34) : hrsAgo < 72 ? (0.34 - ((hrsAgo - 48) / 24) * 0.24) : 0.0;
        if (heat > 0.03 || pulse > 0.02) {
          const hot = burnCol.clone().lerp(burnHi, heat * 0.16).lerp(whiteHot, Math.min(0.86, pulse * 0.85));
          mat.color.copy(baseCol).lerp(burnCol.clone().multiplyScalar(0.52), Math.min(0.95, heat * 0.85 + pulse * 0.35));
          mat.metalness = Math.min(0.54, mp.metalness);
          mat.roughness = Math.max(0.22, mp.roughness - 0.03);
          mat.clearcoat = 0.56;
          mat.emissive.copy(hot);
          mat.emissiveIntensity = (heat * 1.18) + pulse * 2.25;
          haloPower = calm ? 0 : (heat * 0.85) + pulse * 1.25;
          if (mat.userData.rimUniform) mat.userData.rimUniform.value.copy(pulse > 0.25 ? whiteHot : burnCol);
          if (mat.userData.rimStrength) mat.userData.rimStrength.value = 0.48 + heat * 0.35 + pulse * 0.6;
        } else {
          mat.color.copy(baseCol);
          mat.emissive.setHex(0x000000);
          mat.emissiveIntensity = 0;
          if (mat.userData.rimUniform) mat.userData.rimUniform.value.set('#9fd3ff');
          if (mat.userData.rimStrength) mat.userData.rimStrength.value = 0.44;
        }
      } else if (sets > 0 || pulse > 0.02) {
        const effRatio = Math.min(1, ratio);
        const hot = burnCol.clone().lerp(burnHi, effRatio * 0.08).lerp(whiteHot, Math.min(0.86, pulse * 0.85));
        mat.color.copy(baseCol).lerp(burnCol.clone().multiplyScalar(0.5), Math.min(0.95, 0.64 + effRatio * 0.28 + pulse * 0.3));
        mat.metalness = Math.min(0.52, mp.metalness);
        mat.roughness = Math.max(0.22, mp.roughness - 0.03);
        mat.clearcoat = 0.56;
        mat.emissive.copy(hot);
        mat.emissiveIntensity = (0.64 + effRatio * 0.72) + pulse * 2.25;
        haloPower = calm ? 0 : (0.44 + effRatio * 0.55) + pulse * 1.3;
        if (mat.userData.rimUniform) mat.userData.rimUniform.value.copy(pulse > 0.25 ? whiteHot : burnCol);
        if (mat.userData.rimStrength) mat.userData.rimStrength.value = 0.54 + effRatio * 0.28 + pulse * 0.6;
      } else {
        mat.color.copy(baseCol).multiplyScalar(focusGrp ? 0.78 : 1.0);
        mat.emissive.setHex(0x000000);
        mat.emissiveIntensity = 0;
        if (mat.userData.rimUniform) mat.userData.rimUniform.value.set('#9fd3ff');
        if (mat.userData.rimStrength) mat.userData.rimStrength.value = 0.44;
      }

      const halos = this.haloMeshes[subId];
      if (halos && halos.length) {
        const show = haloPower > 0.03;
        halos[0].material.uniforms.uColor.value.copy(burnCol);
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
      const breathe = 1 + Math.sin(t * 1.45) * 0.0045;
      const baseSy = this.state.gender === 'woman' ? 0.96 : 1.0;
      const baseSx = this.state.gender === 'woman' ? 0.91 : 1.0;
      const baseSz = this.state.gender === 'woman' ? 0.95 : 1.0;
      if (this.frontRoot) this.frontRoot.scale.set(baseSx * (1 + Math.sin(t * 1.45) * 0.002), baseSy * breathe, baseSz);
      if (this.backRoot) this.backRoot.scale.set(baseSx * (1 + Math.sin(t * 1.45) * 0.002), baseSy * breathe, baseSz);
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
