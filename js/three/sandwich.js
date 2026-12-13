import * as THREE from 'three';

export const FLAVORS = {
  teler:  { n: 'Es Teler',           p: 7000, c: 5500, col: [0xf6a7bd, 0xbfe3a4, 0xfff3e0] },
  choco:  { n: 'Chocolate',          p: 7000, c: 5500, col: [0x6a3a22, 0x6a3a22, 0x7d4a2e] },
  neo:    { n: 'Neapolitan',         p: 7000, c: 5500, col: [0x6a3a22, 0xfff3e0, 0xf6a7bd] },
  matcha: { n: 'Matcha',             p: 9000, c: 7500, col: [0x94c26b, 0xa9d27f, 0x94c26b] },
  durian: { n: 'Durian Musang King', p: 9000, c: 7500, col: [0xf2cf4a, 0xf7dd76, 0xf2cf4a] },
};
export const TOPPINGS = {
  none:  { n: 'Tanpa topping',        p: 0 },
  marsh: { n: 'Marshmallow Mini',     p: 2000 },
  sauce: { n: 'Chocolate Sauce',      p: 3000 },
  sprk:  { n: 'Rainbow Sprinkles',    p: 3000 },
  gummy: { n: 'Yupi Gummy Bear Mini', p: 3000 },
};

/** Rounded slab: x = width, z = depth, y = thickness (centered). */
export function slabGeo(w, d, t, r, bevel) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const depth = Math.max(0.001, t - 2 * bevel);
  const g = new THREE.ExtrudeGeometry(s, {
    depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 8,
  });
  g.translate(0, 0, -depth / 2);
  g.rotateX(-Math.PI / 2);
  return g;
}

const SPR_COLORS = [0xe0445f, 0x5aa7e0, 0xffd35c, 0xb9dfa0, 0xffffff, 0xf7a3b6];
const BEAR_COLORS = [0xe0445f, 0xf6a43c, 0x7fcf6a, 0xffd35c];
const rnd = (a, b) => a + Math.random() * (b - a);

export function makeSandwich() {
  const group = new THREE.Group();
  const geos = [], mats = [];
  const M = (c, o = {}) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o }); mats.push(m); return m; };
  const G = (g) => { geos.push(g); return g; };

  const crust = M(0xd98e3a, { roughness: 0.75 });
  const crumb = M(0xf6d9a0, { roughness: 0.85 });
  const ice = [0, 1, 2].map(() => M(0xffffff, { roughness: 0.4 }));

  // bread slices
  const breadGeo = G(slabGeo(3.5, 2.5, 0.42, 0.4, 0.09));
  const crumbGeo = G(slabGeo(3.05, 2.05, 0.05, 0.3, 0.02));
  const bottom = new THREE.Mesh(breadGeo, crust); bottom.position.y = -0.92;
  const bottomIn = new THREE.Mesh(crumbGeo, crumb); bottomIn.position.y = -0.92 + 0.2;
  const top = new THREE.Mesh(breadGeo, crust); top.position.y = 0.92;
  const topIn = new THREE.Mesh(crumbGeo, crumb); topIn.position.y = 0.92 + 0.21;
  const fold = new THREE.Mesh(G(new THREE.BoxGeometry(3.4, 1.9, 0.24)), crust); fold.position.set(0, 0, -1.2);

  // ice cream slab (three stripes)
  const iceGeo = G(slabGeo(1.0, 2.2, 0.82, 0.12, 0.07));
  ice.forEach((m, i) => { const s = new THREE.Mesh(iceGeo, m); s.position.x = (i - 1) * 1.02; group.add(s); });

  group.add(bottom, bottomIn, top, topIn, fold);

  // ---- toppings (sit on top bread) ----
  const TY = 0.92 + 0.24;
  const tops = { marsh: new THREE.Group(), sauce: new THREE.Group(), sprk: new THREE.Group(), gummy: new THREE.Group() };

  const mm = M(0xffffff, { roughness: 0.5 });
  const mGeo = G(slabGeo(0.36, 0.36, 0.34, 0.08, 0.05));
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(mGeo, mm);
    m.position.set(rnd(-1.3, 1.3), TY + 0.17, rnd(-0.75, 0.85));
    m.rotation.set(rnd(-.2, .2), rnd(0, 3), rnd(-.2, .2));
    tops.marsh.add(m);
  }

  const sm = M(0x4a2112, { roughness: 0.15, metalness: 0.1 });
  const blob = new THREE.Mesh(G(new THREE.SphereGeometry(1, 28, 16)), sm);
  blob.scale.set(1.45, 0.09, 0.95); blob.position.set(0, TY + 0.03, 0.05);
  tops.sauce.add(blob);
  [[-1.2, .9], [-.55, 1.05], [.2, .95], [.85, 1.1], [1.35, .8]].forEach(([x, l], i) => {
    const d = new THREE.Mesh(G(new THREE.CapsuleGeometry(0.075, l * 0.55, 4, 8)), sm);
    d.position.set(x, TY - l * 0.3, 1.18 + (i % 2) * 0.03);
    tops.sauce.add(d);
    const b = new THREE.Mesh(G(new THREE.SphereGeometry(0.1, 12, 10)), sm);
    b.position.set(x, TY - l * 0.6 - 0.1, 1.2);
    tops.sauce.add(b);
  });
  const sg = new THREE.Mesh(G(new THREE.SphereGeometry(0.2, 12, 8)), M(0xffffff, { transparent: true, opacity: 0.25, roughness: 0.1 }));
  sg.scale.set(1.4, 0.2, 0.7); sg.position.set(-0.5, TY + 0.12, -0.1); tops.sauce.add(sg);

  const sprMat = M(0xffffff, { roughness: 0.4 });
  const spr = new THREE.InstancedMesh(G(new THREE.CapsuleGeometry(0.035, 0.18, 3, 6)), sprMat, 90);
  const dm = new THREE.Object3D(), col = new THREE.Color();
  for (let i = 0; i < 90; i++) {
    dm.position.set(rnd(-1.45, 1.45), TY + 0.03, rnd(-0.9, 0.95));
    dm.rotation.set(Math.PI / 2 + rnd(-.3, .3), rnd(0, Math.PI), rnd(0, Math.PI));
    dm.updateMatrix(); spr.setMatrixAt(i, dm.matrix);
    spr.setColorAt(i, col.setHex(SPR_COLORS[i % SPR_COLORS.length]));
  }
  tops.sprk.add(spr);

  const bodyGeo = G(new THREE.CapsuleGeometry(0.13, 0.2, 4, 10));
  const headGeo = G(new THREE.SphereGeometry(0.115, 14, 10));
  const earGeo = G(new THREE.SphereGeometry(0.05, 8, 8));
  const eyeGeo = G(new THREE.SphereGeometry(0.016, 6, 6));
  const eyeMat = M(0x3b1a0d);
  for (let i = 0; i < 5; i++) {
    const bm = M(BEAR_COLORS[i % 4], { roughness: 0.25 });
    const b = new THREE.Group();
    const body = new THREE.Mesh(bodyGeo, bm); body.position.y = 0.02;
    const head = new THREE.Mesh(headGeo, bm); head.position.y = 0.3;
    const e1 = new THREE.Mesh(earGeo, bm); e1.position.set(-0.09, 0.4, 0);
    const e2 = new THREE.Mesh(earGeo, bm); e2.position.set(0.09, 0.4, 0);
    const k1 = new THREE.Mesh(eyeGeo, eyeMat); k1.position.set(-0.04, 0.32, 0.105);
    const k2 = new THREE.Mesh(eyeGeo, eyeMat); k2.position.set(0.04, 0.32, 0.105);
    b.add(body, head, e1, e2, k1, k2);
    b.position.set(-1.2 + i * 0.62, TY + 0.2, rnd(-0.5, 0.55));
    b.rotation.set(Math.PI / 2 * rnd(.5, 1.2), rnd(0, 6), rnd(-.6, .6));
    tops.gummy.add(b);
  }

  Object.values(tops).forEach((g) => { g.visible = false; group.add(g); });

  const orig = mats.map((m) => m.color.clone());
  let frozen = false;
  const api = {
    group,
    setFlavor(key) {
      const f = FLAVORS[key] || FLAVORS.neo;
      f.col.forEach((c, i) => { ice[i].color.setHex(c); });
      ice.forEach((m, i) => { const idx = mats.indexOf(m); orig[idx].setHex(f.col[i]); });
      if (frozen) api.freeze(true);
    },
    setTopping(key) {
      Object.entries(tops).forEach(([k, g]) => { g.visible = k === key; });
    },
    freeze(on) {
      frozen = on;
      mats.forEach((m, i) => {
        if (on) { m.color.copy(orig[i]).lerp(new THREE.Color(0x9fd8ff), 0.55); if (m.emissive) { m.emissive.setHex(0x1f5f99); m.emissiveIntensity = 0.35; } }
        else { m.color.copy(orig[i]); if (m.emissive) m.emissiveIntensity = 0; }
      });
    },
    dispose() { geos.forEach((g) => g.dispose()); mats.forEach((m) => m.dispose()); spr.dispose(); },
  };
  api.setFlavor('neo');
  api.setTopping('none');
  return api;
}
