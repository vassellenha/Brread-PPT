import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import htm from 'htm';

export const html = htm.bind(React.createElement);
export { React };

export const ActiveCtx = createContext({ active: false, mounted: false, i: 0, step: 0 });
export const FxCtx = createContext({ burst() {}, press() {} });
export const ScaleCtx = createContext(1);

export const fmt = (n, d = 0) => n.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });
export const rp = (n) => 'Rp ' + fmt(n);

const cache = new Map();
/** "a:b;--c:d" -> React style object */
export function css(str) {
  if (cache.has(str)) return cache.get(str);
  const o = {};
  str.split(';').forEach((p) => {
    const i = p.indexOf(':'); if (i < 0) return;
    let k = p.slice(0, i).trim(); const v = p.slice(i + 1).trim(); if (!k) return;
    if (!k.startsWith('--')) k = k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    o[k] = v;
  });
  cache.set(str, o); return o;
}

/** Pop-in wrapper (staggered by i). */
export function P({ i = 0, tag = 'div', className, style, children, ...rest }) {
  const st = { '--i': i, ...(typeof style === 'string' ? css(style) : style) };
  return React.createElement(tag, { 'data-a': '', className, style: st, ...rest }, children);
}

export function useActive() { return useContext(ActiveCtx); }

/** Runs apply(step) whenever the slide becomes active or its step changes. */
export function useStep(apply) {
  const { active, step } = useContext(ActiveCtx);
  const f = useRef(apply); f.current = apply;
  useEffect(() => { if (active) f.current(step); }, [active, step]);
  return step;
}
/** Focus / dim class for the part k (0-based) that step k+1 spotlights. */
export const fc = (step, k) => (step === k + 1 ? ' foc' : step > 0 ? ' dm' : '');

export function useCount(to, { dec = 0, prefix = '', suffix = '', dur = 1300 } = {}) {
  const { active } = useContext(ActiveCtx);
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!active) { setV(0); return undefined; }
    let raf, t0 = null;
    const f = (t) => { if (t0 == null) t0 = t; const k = Math.min(1, (t - t0) / dur); setV(to * (1 - Math.pow(1 - k, 3))); if (k < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [active, to]);
  return prefix + fmt(v, dec) + suffix;
}
export function Count(props) { const s = useCount(props.to, props); return html`<span>${s}</span>`; }

/** Mount a three.js scene on a canvas for as long as the slide is mounted. */
export function useScene(Cls, opts, deps = []) {
  const ref = useRef(null), sc = useRef(null), scale = useContext(ScaleCtx);
  useEffect(() => {
    let s;
    try { s = new Cls(ref.current, { ...opts, scale }); } catch (e) { console.warn('WebGL gagal dimuat', e); return undefined; }
    sc.current = s;
    return () => { s.dispose(); sc.current = null; };
    // eslint-disable-next-line
  }, deps);
  return [ref, sc];
}

/** CSS 3D tilt that follows the pointer. */
export function Tilt({ className, style, children, max = 10 }) {
  const ref = useRef(null);
  const mv = (e) => {
    const b = ref.current.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
    ref.current.style.transform = `perspective(900px) rotateY(${x * max * 2}deg) rotateX(${-y * max * 2}deg) translateZ(14px)`;
  };
  const lv = () => { ref.current.style.transform = ''; };
  return html`<div ref=${ref} className=${className} style=${style} onMouseMove=${mv} onMouseLeave=${lv}>${children}</div>`;
}
