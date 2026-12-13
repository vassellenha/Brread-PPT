import * as THREE from 'three';
import { makeSandwich } from './sandwich.js';

const FOV = 35, DIST = 14;
const VISH = 2 * Math.tan((FOV * Math.PI) / 360) * DIST;
const VISW = VISH * (16 / 9);
const KEYS = ['neo', 'matcha', 'durian', 'choco', 'teler'];
const TOPS = ['none', 'sprk', 'marsh', 'gummy', 'sauce'];
// [fx, fy, scale, rotX, rotZ]
const HERO = {
  0: [0.76, 0.5, 1.75, 0.5, 0.05],
  1: [0.9, 0.13, 0.62, 0.45, 0.1],
  2: [0.5, 2.2, 0.001, 0.5, 0],
  16: [0.12, 0.9, 0.62, 0.45, -0.1],
};
const DEF = [0.965, 0.955, 0.5, 0.55, 0.05];
const PAL = [0xfff1dc, 0xe0445f, 0xf6a43c, 0x5aa7e0, 0xb9dfa0, 0xffffff, 0x6b2a14, 0xf7a3b6];
const ICE = [0xffffff, 0xcfe6f7, 0x9fd8ff, 0x5aa7e0];
const N = 170;

export class BgScene {
  constructor(canvas, cb = {}) {
    this.cb = cb;
    this.canvas = canvas;
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.r.setClearColor(0x000000, 0);
    this.r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.r.setSize(1920, 1080, false);
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(FOV, 16 / 9, 0.1, 100);
    this.cam.position.z = DIST;
    this.scene.add(new THREE.HemisphereLight(0xfff4e6, 0xf7a3b6, 1.05));
    const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(4, 7, 8); this.scene.add(key);
    const rim = new THREE.PointLight(0xf6a43c, 45, 30); rim.position.set(-6, -2, 4); this.scene.add(rim);

    this.hero = makeSandwich();
    this.scene.add(this.hero.group);

    // sprinkles
    const geo = new THREE.CapsuleGeometry(0.05, 0.28, 3, 6);
    this.sMat = new THREE.MeshStandardMaterial({ roughness: 0.45 });
    this.sInst = new THREE.InstancedMesh(geo, this.sMat, N);
    this.sInst.frustumCulled = false;
    this.sGeo = geo;
    this.p = [];
    const c = new THREE.Color();
    for (let i = 0; i < N; i++) {
      this.p.push({
        x: (Math.random() - 0.5) * VISW * 1.15, y: (Math.random() - 0.5) * VISH * 1.15, z: -7 + Math.random() * 9,
        vx: 0, vy: 0, vz: 0, dx: (Math.random() - 0.5) * 0.25, dy: -0.15 - Math.random() * 0.35,
        rx: Math.random() * 6, ry: Math.random() * 6, rz: Math.random() * 6,
        sx: (Math.random() - 0.5) * 1.6, sy: (Math.random() - 0.5) * 1.6, s: 0.6 + Math.random() * 0.9,
      });
      this.sInst.setColorAt(i, c.setHex(PAL[i % PAL.length]));
    }
    this.scene.add(this.sInst);
    this.cur = 0;

    this.spam = 0; this.combo = 0; this.lastPress = 0; this.freezeT = 0;
    this.spinV = 0; this.kick = 0; this.shake = 0; this.rotY = -0.5; this.fi = 0;
    this.pointer = { x: 0, y: 0 };
    this.st = { fx: 0.76, fy: 0.5, sc: 0.001, rx: 0.5, rz: 0.05 };
    this.tg = HERO[0];
    this.dm = new THREE.Object3D();
    this.clock = new THREE.Clock();
    this.t = 0;
    this.dead = false;
    this.bi = 0;
    this._loop = this._loop.bind(this);
    this.raf = requestAnimationFrame(this._loop);
    this._onMove = (e) => { this.pointer.x = (e.clientX / innerWidth - 0.5) * 2; this.pointer.y = (e.clientY / innerHeight - 0.5) * 2; };
    addEventListener('pointermove', this._onMove);
    this.setSlide(0, true);
  }

  setScale(k) {
    this.r.setPixelRatio(Math.min(2, (window.devicePixelRatio || 1) * k));
    this.r.setSize(1920, 1080, false);
  }

  setSlide(i, instant) {
    this.cur = i;
    this.tg = HERO[i] || DEF;
    if (instant) { this.st.fx = this.tg[0]; this.st.fy = this.tg[1]; this.st.sc = this.tg[2]; }
    this.fi = i;
    this.hero.setFlavor(KEYS[i % 5]);
    this.hero.setTopping(TOPS[i % 5]);
    this.kick = Math.max(this.kick, 0.6);
  }

  press(dir) {
    const now = performance.now();
    this.combo = now - this.lastPress < 700 ? this.combo + 1 : 1;
    this.lastPress = now;
    if (this.freezeT > 0) { this.spinV += dir * 6; this.burst(6, dir); return; }
    this.spam = Math.min(1.05, this.spam + 0.115);
    this.spinV += dir * 10;
    this.kick = 1;
    this.fi = (this.fi + 1) % 5;
    this.hero.setFlavor(KEYS[this.fi]);
    if (this.combo % 2 === 0) this.hero.setTopping(TOPS[(this.fi + 2) % 5]);
    this.burst(14 + Math.min(30, this.combo * 2), dir);
    if (this.spam >= 1) this._freeze();
  }

  bump(dir) { this.spinV += dir * 14; this.kick = 1.4; this.shake = Math.max(this.shake, 0.7); this.burst(26, dir); }

  _freeze() {
    this.freezeT = 2.6;
    this.hero.freeze(true);
    this.shake = 1.2;
    this.burst(110, 0, ICE);
    this.cb.onFreeze && this.cb.onFreeze(true);
  }

  burst(n, dir = 0, colors) {
    const hx = (this.st.fx - 0.5) * VISW, hy = (0.5 - this.st.fy) * VISH;
    const c = new THREE.Color();
    for (let k = 0; k < n; k++) {
      const i = this.bi = (this.bi + 1) % N, p = this.p[i];
      p.x = hx + (Math.random() - 0.5) * 2; p.y = hy + (Math.random() - 0.5) * 1.2; p.z = Math.random() * 3 - 1;
      const a = Math.random() * Math.PI * 2, sp = 4 + Math.random() * 9;
      p.vx = Math.cos(a) * sp + dir * 5; p.vy = Math.sin(a) * sp * 0.8 + 2; p.vz = Math.random() * 6;
      p.sx = (Math.random() - 0.5) * 14; p.sy = (Math.random() - 0.5) * 14;
      if (colors) this.sInst.setColorAt(i, c.setHex(colors[(Math.random() * colors.length) | 0]));
      else if (Math.random() < 0.5) this.sInst.setColorAt(i, c.setHex(PAL[(Math.random() * PAL.length) | 0]));
    }
    if (this.sInst.instanceColor) this.sInst.instanceColor.needsUpdate = true;
  }

  _loop() {
    if (this.dead) return;
    this.raf = requestAnimationFrame(this._loop);
    if (document.hidden) { this.clock.getDelta(); return; }
    const dt = Math.min(0.05, this.clock.getDelta());
    this.t += dt;
    const now = performance.now();
    if (now - this.lastPress > 900) this.combo = 0;

    if (this.freezeT > 0) {
      this.freezeT -= dt;
      if (this.freezeT <= 0) { this.hero.freeze(false); this.spam = 0.2; this.cb.onFreeze && this.cb.onFreeze(false); }
    } else this.spam = Math.max(0, this.spam - dt * 0.32);

    const s = this.st, tg = this.tg, k = 1 - Math.exp(-dt * 4.2);
    s.fx += (tg[0] - s.fx) * k; s.fy += (tg[1] - s.fy) * k; s.sc += (tg[2] - s.sc) * k;
    s.rx += (tg[3] - s.rx) * k; s.rz += (tg[4] - s.rz) * k;
    this.kick *= Math.exp(-dt * 7);
    this.spinV *= Math.exp(-dt * 2.1);
    this.shake *= Math.exp(-dt * 3.2);
    this.rotY += (0.55 + this.spam * 2.4) * dt + this.spinV * dt;

    const g = this.hero.group;
    const jitter = this.spam > 0.6 || this.freezeT > 0 ? (Math.random() - 0.5) * 0.05 * (this.freezeT > 0 ? 2 : this.spam) : 0;
    g.position.set((s.fx - 0.5) * VISW + jitter * 4, (0.5 - s.fy) * VISH + Math.sin(this.t * 1.6) * 0.12 + jitter * 3, 0);
    const sc = Math.max(0.001, s.sc) * (1 + this.kick * 0.2);
    g.scale.setScalar(sc);
    g.rotation.set(s.rx + this.pointer.y * 0.28, this.rotY + this.pointer.x * 0.35, s.rz);
    g.visible = s.sc > 0.01;

    this.cam.position.x = (Math.random() - 0.5) * this.shake * 0.5;
    this.cam.position.y = (Math.random() - 0.5) * this.shake * 0.5;

    // sprinkles
    const dm = this.dm, boost = 1 + this.spam * 3 + (this.freezeT > 0 ? 2 : 0);
    const hw = VISW / 2 + 1.5, hh = VISH / 2 + 1.5, drag = Math.exp(-dt * 1.1);
    for (let i = 0; i < N; i++) {
      const p = this.p[i];
      p.x += (p.vx + p.dx * boost) * dt; p.y += (p.vy + p.dy * boost) * dt; p.z += p.vz * dt;
      p.vx *= drag; p.vy *= drag; p.vz *= drag;
      p.rx += p.sx * dt * 0.5; p.ry += p.sy * dt * 0.5; p.rz += dt * 0.4;
      if (p.y < -hh) { p.y = hh; p.x = (Math.random() - 0.5) * VISW * 1.1; p.z = -7 + Math.random() * 9; }
      if (p.y > hh + 3) p.y = -hh;
      if (p.x < -hw) p.x = hw; else if (p.x > hw) p.x = -hw;
      if (p.z > 6) p.z = 6;
      dm.position.set(p.x, p.y, p.z); dm.rotation.set(p.rx, p.ry, p.rz); dm.scale.setScalar(p.s);
      dm.updateMatrix(); this.sInst.setMatrixAt(i, dm.matrix);
    }
    this.sInst.instanceMatrix.needsUpdate = true;
    this.r.render(this.scene, this.cam);
  }

  dispose() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    removeEventListener('pointermove', this._onMove);
    this.hero.dispose(); this.sGeo.dispose(); this.sMat.dispose(); this.sInst.dispose(); this.r.dispose();
  }
}
