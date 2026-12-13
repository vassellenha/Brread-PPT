import * as THREE from 'three';
import { makeSandwich, FLAVORS } from './sandwich.js';

function baseRenderer(canvas, w, h, scale) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(2, (window.devicePixelRatio || 1) * (scale || 1)));
  r.setSize(w, h, false);
  r.setClearColor(0, 0);
  return r;
}
function lights(scene) {
  scene.add(new THREE.HemisphereLight(0xfff4e6, 0xf7a3b6, 1.1));
  const k = new THREE.DirectionalLight(0xffffff, 2.3); k.position.set(4, 8, 7); scene.add(k);
  const f = new THREE.DirectionalLight(0xffd9b0, 0.8); f.position.set(-6, 2, 4); scene.add(f);
}
function shadowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(59,26,13,.55)'); g.addColorStop(1, 'rgba(59,26,13,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

/* ------------------------------------------------------------------ */
export class BuilderScene {
  constructor(canvas, { w, h, scale, still }) {
    this.canvas = canvas; this.still = !!still;
    this.r = baseRenderer(canvas, w, h, scale);
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(30, w / h, 0.1, 100);
    this.cam.position.set(0, 2.2, 12.5); this.cam.lookAt(0, 0.1, 0);
    lights(this.scene);
    this.s = makeSandwich();
    this.pivot = new THREE.Group(); this.pivot.add(this.s.group); this.scene.add(this.pivot);
    this.s.group.scale.setScalar(1.0);
    this.tex = shadowTex();
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 5), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, depthWrite: false }));
    this.shadow.rotation.x = -Math.PI / 2; this.shadow.position.y = -1.6; this.scene.add(this.shadow);
    this.ry = 0.6; this.rx = 0.38; this.vy = 0.5; this.drag = false; this.pop = 0;
    this.last = null; this.dead = false; this.clock = new THREE.Clock(); this.t = 0;
    this._d = (e) => { this.drag = true; this.last = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); };
    this._m = (e) => {
      if (!this.drag) return;
      const k = 1 / (window.__stageScale || 1);
      const dx = (e.clientX - this.last[0]) * k, dy = (e.clientY - this.last[1]) * k;
      this.ry += dx * 0.012; this.vy = dx * 0.012 * 60 * 0.5; this.rx = Math.max(-0.2, Math.min(1.1, this.rx + dy * 0.008));
      this.last = [e.clientX, e.clientY];
    };
    this._u = () => { this.drag = false; };
    canvas.addEventListener('pointerdown', this._d); canvas.addEventListener('pointermove', this._m);
    canvas.addEventListener('pointerup', this._u); canvas.addEventListener('pointercancel', this._u);
    this._loop = this._loop.bind(this); this.raf = requestAnimationFrame(this._loop);
  }
  set(flavor, topping) { this.s.setFlavor(flavor); this.s.setTopping(topping); this.pop = 1; this.vy += 3; }
  _loop() {
    if (this.dead) return; this.raf = requestAnimationFrame(this._loop);
    const dt = Math.min(0.05, this.clock.getDelta()); this.t += dt;
    if (!this.drag) { this.ry += this.vy * dt; this.vy += ((this.still ? 0 : 0.5) - this.vy) * (1 - Math.exp(-dt * 1.5)); }
    this.pop *= Math.exp(-dt * 6);
    this.pivot.rotation.set(this.rx, this.ry, 0);
    this.pivot.position.y = (this.still ? 0 : Math.sin(this.t * 1.7) * 0.1) + this.pop * 0.35;
    this.pivot.scale.setScalar(1 + this.pop * 0.12);
    this.r.render(this.scene, this.cam);
  }
  dispose() {
    this.dead = true; cancelAnimationFrame(this.raf);
    ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'].forEach((n, i) => this.canvas.removeEventListener(n, [this._d, this._m, this._u, this._u][i]));
    this.s.dispose(); this.tex.dispose(); this.shadow.geometry.dispose(); this.shadow.material.dispose(); this.r.dispose();
  }
}

/* ------------------------------------------------------------------ */
export class BarScene {
  /** items: [{color, value}], onHover(i|-1), onSelect(i), onProject([{top:{x,y}, base:{x,y}}]) */
  constructor(canvas, { w, h, scale, items, onHover, onSelect, onProject }) {
    this.canvas = canvas; this.w = w; this.h = h;
    this.r = baseRenderer(canvas, w, h, scale);
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(26, w / h, 0.1, 100);
    this.cam.position.set(0.8, 5.2, 14.5); this.cam.lookAt(0, 1.9, 0);
    lights(this.scene);
    this.items = items; this.cb = { onHover, onSelect, onProject };
    this.gap = 1.75; this.max = 4.6;
    const n = items.length;
    this.floor = new THREE.Mesh(new THREE.BoxGeometry(n * this.gap + 1, 0.3, 2.6), new THREE.MeshStandardMaterial({ color: 0x3b1a0d, roughness: 0.7 }));
    this.floor.position.y = -0.15; this.scene.add(this.floor);
    this.bars = items.map((it, i) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1, 1.15), new THREE.MeshStandardMaterial({ color: it.color, roughness: 0.4 }));
      m.position.x = (i - (n - 1) / 2) * this.gap; m.userData.i = i; m.userData.h = 0.01; m.userData.t = 0.01; m.userData.lift = 0;
      this.scene.add(m); return m;
    });
    this.hover = -1; this.sel = -1; this.ray = new THREE.Raycaster(); this.mouse = new THREE.Vector2();
    this.dead = false; this.clock = new THREE.Clock(); this.t = 0; this.spin = 0;
    this._mv = (e) => {
      const b = canvas.getBoundingClientRect();
      this.mouse.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
      this.ray.setFromCamera(this.mouse, this.cam);
      const hit = this.ray.intersectObjects(this.bars)[0];
      const i = hit ? hit.object.userData.i : -1;
      if (i !== this.hover) { this.hover = i; this.cb.onHover && this.cb.onHover(i); canvas.style.cursor = i >= 0 ? 'pointer' : 'default'; }
    };
    this._lv = () => { this.hover = -1; this.cb.onHover && this.cb.onHover(-1); };
    this._ck = () => { if (this.hover >= 0) { this.sel = this.hover; this.cb.onSelect && this.cb.onSelect(this.hover); } };
    canvas.addEventListener('pointermove', this._mv); canvas.addEventListener('pointerleave', this._lv); canvas.addEventListener('click', this._ck);
    this.setValues(items.map((i) => i.value));
    this._loop = this._loop.bind(this); this.raf = requestAnimationFrame(this._loop);
  }
  select(i) { this.sel = i; }
  setValues(vals) {
    const mx = Math.max(...vals);
    this.bars.forEach((b, i) => { b.userData.t = Math.max(0.05, (vals[i] / mx) * this.max); });
  }
  _proj(v) { const p = v.clone().project(this.cam); return { x: (p.x * 0.5 + 0.5) * this.w, y: (-p.y * 0.5 + 0.5) * this.h }; }
  _loop() {
    if (this.dead) return; this.raf = requestAnimationFrame(this._loop);
    const dt = Math.min(0.05, this.clock.getDelta()); this.t += dt;
    const k = 1 - Math.exp(-dt * 6), out = [];
    this.bars.forEach((b, i) => {
      const u = b.userData;
      u.h += (u.t - u.h) * k;
      const want = i === this.hover ? 0.35 : i === this.sel ? 0.15 : 0; u.lift += (want - u.lift) * k;
      b.scale.y = u.h; b.position.y = u.h / 2 + u.lift;
      b.scale.x = b.scale.z = 1 + u.lift * 0.25;
      b.material.emissive.setHex(i === this.hover ? 0x7a3a10 : i === this.sel ? 0x4a2a10 : 0x000000);
      out.push({ top: this._proj(new THREE.Vector3(b.position.x, u.h + u.lift, 0)), base: this._proj(new THREE.Vector3(b.position.x, 0, 1.4)) });
    });
    this.scene.rotation.y = Math.sin(this.t * 0.5) * 0.06;
    this.cb.onProject && this.cb.onProject(out);
    this.r.render(this.scene, this.cam);
  }
  dispose() {
    this.dead = true; cancelAnimationFrame(this.raf);
    this.canvas.removeEventListener('pointermove', this._mv); this.canvas.removeEventListener('pointerleave', this._lv); this.canvas.removeEventListener('click', this._ck);
    this.bars.forEach((b) => { b.geometry.dispose(); b.material.dispose(); }); this.floor.geometry.dispose(); this.floor.material.dispose(); this.r.dispose();
  }
}

/* ------------------------------------------------------------------ */
function sector(r0, r1, a0, a1, depth) {
  const s = new THREE.Shape();
  s.absarc(0, 0, r1, a0, a1, false); s.absarc(0, 0, r0, a1, a0, true); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 28 });
}
export class DonutScene {
  /** data: [{v, c(hex string)}] */
  constructor(canvas, { w, h, scale, data, onHover, onSelect }) {
    this.canvas = canvas;
    this.r = baseRenderer(canvas, w, h, scale);
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(30, w / h, 0.1, 100);
    this.cam.position.set(0, 0, 13); lights(this.scene);
    this.group = new THREE.Group(); this.scene.add(this.group);
    const tot = data.reduce((a, d) => a + d.v, 0); let a = Math.PI / 2;
    this.segs = data.map((d, i) => {
      const span = (d.v / tot) * Math.PI * 2, a0 = a, a1 = a - span; a = a1; // clockwise
      const m = new THREE.Mesh(sector(1.55, 3.0, a1 + 0.012, a0 - 0.012, 0.9), new THREE.MeshStandardMaterial({ color: new THREE.Color(d.c), roughness: 0.4 }));
      m.userData = { i, mid: (a0 + a1) / 2, pop: 0 }; this.group.add(m); return m;
    });
    this.group.position.z = -0.45;
    this.cb = { onHover, onSelect }; this.hover = -1; this.sel = 0;
    this.ray = new THREE.Raycaster(); this.mouse = new THREE.Vector2();
    this.dead = false; this.clock = new THREE.Clock(); this.t = 0; this.tx = 0; this.ty = 0;
    this._mv = (e) => {
      const b = canvas.getBoundingClientRect();
      const nx = ((e.clientX - b.left) / b.width) * 2 - 1, ny = -((e.clientY - b.top) / b.height) * 2 + 1;
      this.mouse.set(nx, ny); this.tx = nx; this.ty = ny;
      this.ray.setFromCamera(this.mouse, this.cam);
      const hit = this.ray.intersectObjects(this.segs)[0]; const i = hit ? hit.object.userData.i : -1;
      if (i !== this.hover) { this.hover = i; this.cb.onHover && this.cb.onHover(i); canvas.style.cursor = i >= 0 ? 'pointer' : 'default'; }
    };
    this._lv = () => { this.hover = -1; this.tx = 0; this.ty = 0; };
    this._ck = () => { if (this.hover >= 0) { this.sel = this.hover; this.cb.onSelect && this.cb.onSelect(this.hover); } };
    canvas.addEventListener('pointermove', this._mv); canvas.addEventListener('pointerleave', this._lv); canvas.addEventListener('click', this._ck);
    this._loop = this._loop.bind(this); this.raf = requestAnimationFrame(this._loop);
  }
  select(i) { this.sel = i; }
  _loop() {
    if (this.dead) return; this.raf = requestAnimationFrame(this._loop);
    const dt = Math.min(0.05, this.clock.getDelta()); this.t += dt; const k = 1 - Math.exp(-dt * 8);
    this.segs.forEach((m, i) => {
      const u = m.userData, want = i === this.hover ? 0.55 : i === this.sel ? 0.28 : 0; u.pop += (want - u.pop) * k;
      m.position.set(Math.cos(u.mid) * u.pop, Math.sin(u.mid) * u.pop, 0);
    });
    this.group.rotation.x += (-0.62 - this.ty * 0.25 - this.group.rotation.x) * k * 0.5;
    this.group.rotation.y += (this.tx * 0.35 + Math.sin(this.t * 0.6) * 0.08 - this.group.rotation.y) * k * 0.5;
    this.r.render(this.scene, this.cam);
  }
  dispose() {
    this.dead = true; cancelAnimationFrame(this.raf);
    this.canvas.removeEventListener('pointermove', this._mv); this.canvas.removeEventListener('pointerleave', this._lv); this.canvas.removeEventListener('click', this._ck);
    this.segs.forEach((m) => { m.geometry.dispose(); m.material.dispose(); }); this.r.dispose();
  }
}
export { FLAVORS };
