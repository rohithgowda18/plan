import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// IWF competition plate dimensions (radius in scene units, thickness, hex color, text color, metal hub)
const PLATE_SPECS = {
  kg: {
    25:   { r: 0.45, t: 0.068, c: '#d62828', rim: '#ff5252', fg: '#ffffff' },
    20:   { r: 0.45, t: 0.058, c: '#1d4ed8', rim: '#60a5fa', fg: '#ffffff' },
    15:   { r: 0.41, t: 0.050, c: '#eab308', rim: '#fde047', fg: '#1a1400' },
    10:   { r: 0.35, t: 0.044, c: '#15803d', rim: '#4ade80', fg: '#ffffff' },
    5:    { r: 0.27, t: 0.036, c: '#eef2f6', rim: '#ffffff', fg: '#141926' },
    2.5:  { r: 0.21, t: 0.028, c: '#2c3440', rim: '#64748b', fg: '#f8fafc' },
    1.25: { r: 0.165, t: 0.022, c: '#cbd5e1', rim: '#f1f5f9', fg: '#0f172a' },
  },
  lb: {
    45:   { r: 0.45, t: 0.066, c: '#1d4ed8', rim: '#60a5fa', fg: '#ffffff' },
    35:   { r: 0.42, t: 0.054, c: '#eab308', rim: '#fde047', fg: '#1a1400' },
    25:   { r: 0.36, t: 0.046, c: '#15803d', rim: '#4ade80', fg: '#ffffff' },
    10:   { r: 0.27, t: 0.036, c: '#eef2f6', rim: '#ffffff', fg: '#141926' },
    5:    { r: 0.21, t: 0.028, c: '#d62828', rim: '#ff6b6b', fg: '#ffffff' },
    2.5:  { r: 0.165, t: 0.022, c: '#cbd5e1', rim: '#f1f5f9', fg: '#0f172a' },
  },
};

// Procedural diamond-knurl bump & roughness texture for the Olympic barbell shaft
function makeKnurlMaps() {
  const S = 128;
  const cB = document.createElement('canvas'); cB.width = cB.height = S;
  const cR = document.createElement('canvas'); cR.width = cR.height = S;
  const bx = cB.getContext('2d'), rx = cR.getContext('2d');
  bx.fillStyle = '#555'; bx.fillRect(0, 0, S, S);
  rx.fillStyle = '#5c5c5c'; rx.fillRect(0, 0, S, S);
  const step = 8;
  for (let y = 0; y < S; y += step) {
    for (let x = 0; x < S; x += step) {
      const alt = ((x + y) / step) % 2 === 0;
      bx.fillStyle = alt ? '#e8e8e8' : '#262626';
      bx.beginPath();
      bx.moveTo(x + step * 0.5, y);
      bx.lineTo(x + step, y + step * 0.5);
      bx.lineTo(x + step * 0.5, y + step);
      bx.lineTo(x, y + step * 0.5);
      bx.closePath();
      bx.fill();
      rx.fillStyle = alt ? '#787878' : '#9c9c9c';
      rx.fillRect(x, y, step, step);
    }
  }
  const bump = new THREE.CanvasTexture(cB);
  const rough = new THREE.CanvasTexture(cR);
  [bump, rough].forEach((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 18); });
  return { bump, rough };
}

// High-res embossed face texture for Olympic bumper plate (weight numbers + subtle grooves)
function makePlateFaceTex(weight, unit, spec) {
  const S = 512;
  const cv = document.createElement('canvas'); cv.width = cv.height = S;
  const ctx = cv.getContext('2d');
  const cx = S / 2, cy = S / 2;

  ctx.fillStyle = spec.c;
  ctx.fillRect(0, 0, S, S);

  // Subtle concentric molded rubber rings
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(cx, cy, S * 0.44, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, S * 0.425, 0, Math.PI * 2); ctx.stroke();

  // Outer bevel lip shading
  const rad = ctx.createRadialGradient(cx, cy, S * 0.14, cx, cy, S * 0.5);
  rad.addColorStop(0, 'rgba(0,0,0,0.18)');
  rad.addColorStop(0.55, 'rgba(255,255,255,0.06)');
  rad.addColorStop(0.88, 'rgba(0,0,0,0.24)');
  rad.addColorStop(1, 'rgba(0,0,0,0.38)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, S, S);

  // Top & Bottom crisp weight numerals
  ctx.fillStyle = spec.fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lbl = String(weight);
  const bigFont = lbl.length >= 4 ? '900 72px ui-rounded, system-ui, sans-serif' : '900 94px ui-rounded, system-ui, sans-serif';
  ctx.font = bigFont;
  ctx.fillText(lbl, cx, cy - S * 0.255);
  ctx.font = '800 30px ui-rounded, system-ui, sans-serif';
  ctx.fillStyle = spec.fg === '#ffffff' ? 'rgba(255,255,255,0.82)' : 'rgba(15,20,35,0.78)';
  ctx.fillText(unit.toUpperCase(), cx, cy + S * 0.24);
  ctx.fillText('OLYMPIC', cx, cy + S * 0.31);

  // Side calibration tick dots
  ctx.fillStyle = spec.fg;
  for (const ang of [0, Math.PI]) {
    ctx.beginPath();
    ctx.arc(cx + Math.cos(ang) * S * 0.31, cy + Math.sin(ang) * S * 0.31, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Sculpted LatheGeometry Olympic bumper plate profile (axis along +Y before rotating to X)
function buildPlateMesh(weight, unit, faceTexCache) {
  const spec = (PLATE_SPECS[unit] || PLATE_SPECS.kg)[weight] || PLATE_SPECS.kg[5];
  const rOut = spec.r;
  const rHub = 0.068;
  const halfT = spec.t * 0.5;
  const innerT = halfT * 0.78;
  const bevel = Math.min(0.011, spec.t * 0.22);

  // Cross-section profile spun around Y axis
  const pts = [
    new THREE.Vector2(rHub, -halfT * 0.88),
    new THREE.Vector2(rHub + 0.025, -halfT * 0.88),
    new THREE.Vector2(rHub + 0.032, -innerT),
    new THREE.Vector2(rOut - 0.052, -innerT),
    new THREE.Vector2(rOut - 0.042, -halfT),
    new THREE.Vector2(rOut - bevel, -halfT),
    new THREE.Vector2(rOut, -halfT + bevel),
    new THREE.Vector2(rOut, halfT - bevel),
    new THREE.Vector2(rOut - bevel, halfT),
    new THREE.Vector2(rOut - 0.042, halfT),
    new THREE.Vector2(rOut - 0.052, innerT),
    new THREE.Vector2(rHub + 0.032, innerT),
    new THREE.Vector2(rHub + 0.025, halfT * 0.88),
    new THREE.Vector2(rHub, halfT * 0.88),
  ];

  const grp = new THREE.Group();

  const rubberGeo = new THREE.LatheGeometry(pts, 48);
  rubberGeo.rotateZ(Math.PI * 0.5);
  const rubberMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(spec.c),
    roughness: weight <= 1.25 ? 0.22 : 0.62,
    metalness: weight <= 1.25 ? 0.86 : 0.08,
  });
  const body = new THREE.Mesh(rubberGeo, rubberMat);
  grp.add(body);

  // Raised recessed-face decals with weight numbers on BOTH +X and -X sides
  const key = `${unit}_${weight}`;
  if (!faceTexCache[key]) faceTexCache[key] = makePlateFaceTex(weight, unit, spec);
  const faceMat = new THREE.MeshStandardMaterial({
    map: faceTexCache[key],
    roughness: weight <= 1.25 ? 0.24 : 0.56,
    metalness: weight <= 1.25 ? 0.8 : 0.05,
  });
  const faceGeo = new THREE.CircleGeometry(rOut - 0.05, 40);
  const fR = new THREE.Mesh(faceGeo, faceMat);
  fR.rotation.y = Math.PI * 0.5;
  fR.position.x = innerT + 0.0012;
  const fL = new THREE.Mesh(faceGeo, faceMat);
  fL.rotation.y = -Math.PI * 0.5;
  fL.position.x = -(innerT + 0.0012);
  grp.add(fR, fL);

  // Brushed chrome inner Olympic steel hub ring
  const hubGeo = new THREE.CylinderGeometry(rHub + 0.026, rHub + 0.026, spec.t * 0.94, 32, 1, false);
  hubGeo.rotateZ(Math.PI * 0.5);
  const hubMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.96, roughness: 0.18 });
  grp.add(new THREE.Mesh(hubGeo, hubMat));

  // Inner bore hole dark cap illusion (fits 50mm sleeve tightly)
  const rimStripeGeo = new THREE.TorusGeometry(rOut - bevel * 0.5, 0.0045, 8, 48);
  rimStripeGeo.rotateY(Math.PI * 0.5);
  const rimStripeMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(spec.rim), roughness: 0.45, metalness: 0.25 });
  const rs1 = new THREE.Mesh(rimStripeGeo, rimStripeMat); rs1.position.x = halfT - bevel * 0.6;
  const rs2 = new THREE.Mesh(rimStripeGeo, rimStripeMat); rs2.position.x = -(halfT - bevel * 0.6);
  grp.add(rs1, rs2);

  grp.userData = { thickness: spec.t, radius: rOut, weight, spec };
  return grp;
}

function buildLockCollar() {
  const g = new THREE.Group();
  const bodyGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.056, 28);
  bodyGeo.rotateZ(Math.PI * 0.5);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.32, metalness: 0.62 });
  g.add(new THREE.Mesh(bodyGeo, bodyMat));

  const ringGeo = new THREE.TorusGeometry(0.088, 0.007, 10, 32);
  ringGeo.rotateY(Math.PI * 0.5);
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xff8c1a, roughness: 0.25, metalness: 0.65, emissive: 0xff6a00, emissiveIntensity: 0.22 });
  const r = new THREE.Mesh(ringGeo, accentMat);
  g.add(r);

  const lever = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.072, 0.022), accentMat);
  lever.position.set(0, 0.092, 0.015);
  lever.rotation.x = 0.28;
  g.add(lever);
  return g;
}

class Barbell3DEngine {
  constructor() {
    this.container = null;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.controls = null;
    this.barRoot = null;
    this.plateGroup = null;
    this.collarL = null;
    this.collarR = null;
    this.floorGlow = null;
    this.underLight = null;
    this.knurlMaps = null;
    this.faceTexCache = {};
    this.ro = null;
    this.rafId = 0;
    this.disposed = true;
    this.plateItems = []; // { mesh, side, xCur, xTgt, vx, rotZ, vRotZ, leaving }
    this.collarCur = 0.94;
    this.collarTgt = 0.94;
    this.barKick = 0;
    this.barKickV = 0;
    this.targetCamZ = 2.68;
    this.lastSig = '';
  }

  mount(el, initialInfo) {
    if (!el) return;
    if (this.container === el && !this.disposed && this.renderer) {
      this.resize();
      if (initialInfo) this.setPlates(initialInfo, false);
      return;
    }
    this.dispose();
    this.disposed = false;
    this.container = el;

    const w = Math.max(200, el.clientWidth || 320);
    const h = Math.max(150, el.clientHeight || 200);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(w, h);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    el.innerHTML = '';
    el.appendChild(renderer.domElement);
    this.renderer = renderer;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    this.scene = scene;

    const camera = new THREE.PerspectiveCamera(32, w / h, 0.05, 25);
    camera.position.set(0.75, 0.42, 2.75);
    this.camera = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.minPolarAngle = Math.PI * 0.24;
    controls.maxPolarAngle = Math.PI * 0.64;
    controls.target.set(0, 0, 0);
    controls.update();
    this.controls = controls;

    // 3-point studio lighting + plate-matched under-glow bounce
    scene.add(new THREE.HemisphereLight(0xdbeafe, 0x162038, 0.85));
    const key = new THREE.DirectionalLight(0xfff7ed, 2.45);
    key.position.set(2.4, 3.6, 3.4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x7dd3fc, 1.9);
    rim.position.set(-3.2, 2.0, -2.2);
    scene.add(rim);
    this.underLight = new THREE.PointLight(0xff8c1a, 0.9, 3.8);
    this.underLight.position.set(0, -0.58, 0.6);
    scene.add(this.underLight);

    // Build Olympic Barbell Root (Shaft + Flanges + Sleeves + Collars + Plate stack)
    const barRoot = new THREE.Group();
    this.knurlMaps = makeKnurlMaps();
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.96, roughness: 0.16 });
    const shaftMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.94,
      roughness: 0.32,
      bumpMap: this.knurlMaps.bump,
      bumpScale: 0.0022,
      roughnessMap: this.knurlMaps.rough,
    });

    // Center shaft
    const shaftGeo = new THREE.CylinderGeometry(0.026, 0.026, 1.76, 28);
    shaftGeo.rotateZ(Math.PI * 0.5);
    barRoot.add(new THREE.Mesh(shaftGeo, shaftMat));

    // Machined powerlifting grip rings
    const ringMat = new THREE.MeshStandardMaterial({ color: 0xffb32c, metalness: 0.8, roughness: 0.25 });
    for (const gx of [-0.52, -0.18, 0.18, 0.52]) {
      const gr = new THREE.Mesh(new THREE.TorusGeometry(0.0268, 0.0032, 8, 28), ringMat);
      gr.rotation.y = Math.PI * 0.5;
      gr.position.x = gx;
      barRoot.add(gr);
    }

    // Inner flanges + grooved Olympic 50mm sleeves (left & right)
    for (const side of [-1, 1]) {
      const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.044, 32), chromeMat);
      fl.rotation.z = Math.PI * 0.5;
      fl.position.x = side * 0.89;
      barRoot.add(fl);

      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.56, 32), chromeMat);
      sleeve.rotation.z = Math.PI * 0.5;
      sleeve.position.x = side * 1.19;
      barRoot.add(sleeve);

      const endCap = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.018, 28), ringMat);
      endCap.rotation.z = Math.PI * 0.5;
      endCap.position.x = side * 1.472;
      barRoot.add(endCap);
    }

    this.collarL = buildLockCollar();
    this.collarR = buildLockCollar();
    this.collarL.position.x = -0.95;
    this.collarR.position.x = 0.95;
    this.collarL.rotation.y = Math.PI;
    barRoot.add(this.collarL, this.collarR);

    this.plateGroup = new THREE.Group();
    barRoot.add(this.plateGroup);

    // Subtle soft reflective floor disc directly under the barbell
    const discGeo = new THREE.PlaneGeometry(3.6, 1.3);
    discGeo.rotateX(-Math.PI * 0.5);
    const discMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uColor: { value: new THREE.Color('#ff8c1a') } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `
        uniform vec3 uColor; varying vec2 vUv;
        void main(){
          vec2 p = (vUv - 0.5) * vec2(2.0, 2.0);
          float d = length(p);
          float a = smoothstep(1.0, 0.0, d) * 0.24;
          gl_FragColor = vec4(mix(vec3(0.75,0.88,1.0), uColor, 0.45), a);
        }
      `,
    });
    this.floorGlow = new THREE.Mesh(discGeo, discMat);
    this.floorGlow.position.y = -0.52;
    scene.add(this.floorGlow);

    this.barRoot = barRoot;
    scene.add(barRoot);

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(el);

    this.lastSig = '';
    if (initialInfo) this.setPlates(initialInfo, false);
    this.animate();
  }

  setPlates(info, animateSlide = true) {
    if (!this.plateGroup || !info) return;
    const unit = info.unit === 'lb' ? 'lb' : 'kg';
    const list = (info.plates || []).slice(0, 7); // max 7 plates per side on sleeve
    const sig = `${unit}:${list.map((p) => p.w).join(',')}`;
    if (sig === this.lastSig) return;
    const prevCount = this.plateItems.filter((it) => !it.leaving).length / 2;
    this.lastSig = sig;

    // Remove previous plates cleanly (slide out if reducing)
    this.plateItems.forEach((it) => {
      if (it.leaving) { this.plateGroup.remove(it.mesh); }
    });
    const oldActive = this.plateItems.filter((it) => !it.leaving);
    this.plateItems = [];

    let xOff = 0.914;
    const nextPositions = [];
    list.forEach((pl) => {
      const spec = (PLATE_SPECS[unit] || PLATE_SPECS.kg)[pl.w] || PLATE_SPECS.kg[5];
      const cx = xOff + spec.t * 0.5;
      nextPositions.push({ w: pl.w, x: cx, t: spec.t, spec });
      xOff += spec.t + 0.008;
    });

    // Update glow color to heaviest plate on the bar
    const heroCol = nextPositions.length ? nextPositions[0].spec.c : '#ff8c1a';
    if (this.underLight) this.underLight.color.set(heroCol);
    if (this.floorGlow) this.floorGlow.material.uniforms.uColor.value.set(heroCol);

    // Match existing plates to keep smooth sliding; spawn newly added plates past the sleeve tip!
    nextPositions.forEach((np, idx) => {
      for (const side of [-1, 1]) {
        const isNew = idx >= prevCount;
        const m = buildPlateMesh(np.w, unit, this.faceTexCache);
        const startX = animateSlide && isNew ? side * (xOff + 0.56) : side * np.x;
        m.position.x = startX;
        m.rotation.x = animateSlide && isNew ? (Math.random() - 0.5) * 0.65 : 0;
        this.plateGroup.add(m);
        this.plateItems.push({
          mesh: m,
          side,
          xCur: startX,
          xTgt: side * np.x,
          vx: animateSlide && isNew ? -side * 0.25 : 0,
          rotX: m.rotation.x,
          vRotX: animateSlide && isNew ? side * 3.8 : 0,
          leaving: false,
          hit: !(animateSlide && isNew),
        });
      }
    });

    // Brief leaving animation only for removed excess plates (remove replaced slots cleanly!)
    oldActive.forEach((old, idx) => {
      if (animateSlide && idx >= nextPositions.length * 2) {
        old.leaving = true;
        old.xTgt = old.side * 1.95;
        old.vx = old.side * 2.4;
        this.plateItems.push(old);
      } else {
        this.plateGroup.remove(old.mesh);
      }
    });

    this.collarTgt = xOff + 0.036;
    if (!animateSlide) this.collarCur = this.collarTgt;
    // Auto-frame distance scales smoothly for narrow mobile & wide desktop cards so end-caps never clip
    const aspBoost = this.camera ? Math.max(0, (1.65 - this.camera.aspect) * 0.68) : 0;
    this.targetCamZ = 2.68 + aspBoost + Math.max(0, nextPositions.length - 1) * 0.16;
    if (animateSlide && list.length > prevCount) {
      this.barKickV = -0.58; // tactile downward impact bounce!
    }
  }

  resize() {
    if (!this.container || !this.renderer || !this.camera) return;
    const w = Math.max(200, this.container.clientWidth || 320);
    const h = Math.max(150, this.container.clientHeight || 200);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  animate = () => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.animate);
    if (document.hidden || !this.container || !this.container.offsetParent || document.querySelector('.ps-backdrop.open')) return;

    const dt = 0.016;
    const t = performance.now() * 0.001;
    const calm = document.body.dataset.psPerf === 'calm' || document.body.dataset.calm === '1';

    // Spring slide-on physics for plates
    for (let i = this.plateItems.length - 1; i >= 0; i--) {
      const it = this.plateItems[i];
      if (it.leaving) {
        it.xCur += it.vx * dt;
        it.mesh.position.x = it.xCur;
        it.mesh.scale.multiplyScalar(0.92);
        if (Math.abs(it.xCur) > 1.85 || it.mesh.scale.x < 0.1) {
          this.plateGroup.remove(it.mesh);
          this.plateItems.splice(i, 1);
        }
        continue;
      }
      const dx = it.xTgt - it.xCur;
      it.vx += dx * 210 * dt;
      it.vx *= 0.72;
      it.xCur += it.vx * dt;
      if (Math.abs(dx) < 0.002 && Math.abs(it.vx) < 0.01) {
        it.xCur = it.xTgt;
        it.vx = 0;
        if (!it.hit) {
          it.hit = true;
          this.barKickV -= 0.14;
        }
      }
      it.vRotX *= 0.86;
      it.rotX += it.vRotX * dt;
      it.mesh.position.x = it.xCur;
      it.mesh.rotation.x = it.rotX;
    }

    // Clamp collars smoothly inward to lock the stack
    this.collarCur += (this.collarTgt - this.collarCur) * 0.18;
    if (this.collarL) this.collarL.position.x = -this.collarCur;
    if (this.collarR) this.collarR.position.x = this.collarCur;

    // Bar vertical impact kick + subtle breathing float
    this.barKickV += (-this.barKick * 180) * dt;
    this.barKickV *= 0.8;
    this.barKick += this.barKickV * dt;
    if (this.barRoot) this.barRoot.position.y = this.barKick + (calm ? 0 : Math.sin(t * 1.35) * 0.016);

    // Smooth auto-frame camera distance
    const curDist = this.camera.position.length();
    if (Math.abs(curDist - this.targetCamZ) > 0.02) {
      const next = curDist + (this.targetCamZ - curDist) * 0.06;
      this.camera.position.setLength(next);
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    if (this.ro) { this.ro.disconnect(); this.ro = null; }
    if (this.renderer) { this.renderer.dispose(); this.renderer = null; }
    if (this.knurlMaps) {
      this.knurlMaps.bump?.dispose();
      this.knurlMaps.rough?.dispose();
      this.knurlMaps = null;
    }
    Object.values(this.faceTexCache).forEach((t) => t.dispose());
    this.faceTexCache = {};
    if (this.scene) {
      this.scene.traverse((o) => {
        if (o.isMesh) {
          o.geometry?.dispose();
          if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
          else o.material?.dispose();
        }
      });
      this.scene = null;
    }
    this.plateItems = [];
    this.container = null;
    this.barRoot = null;
    this.plateGroup = null;
    this.lastSig = '';
  }
}

window.Barbell3D = new Barbell3DEngine();
