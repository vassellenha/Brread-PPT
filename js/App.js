import { html, React, ActiveCtx, FxCtx, ScaleCtx } from './core.js';
import { SLIDES } from './slides.js';
import { BgScene } from './three/BgScene.js';

const { useState, useEffect, useRef, useMemo, useCallback } = React;
const N = SLIDES.length;
const clamp = (n) => Math.max(0, Math.min(N - 1, n));

function SlideWrap({ i, cur, s, step }) {
  const active = i === cur;
  const [m, setM] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setM(active), active ? 260 : 900);
    return () => clearTimeout(t);
  }, [active]);
  const st = active ? step : 0;
  const val = useMemo(() => ({ active, mounted: m, i, step: st }), [active, m, i, st]);
  const cls = 'slide' + (s.cls ? ' ' + s.cls : '') + (active ? ' active' : i < cur ? ' before' : '');
  return html`<section className=${cls} aria-hidden=${!active}><${ActiveCtx.Provider} value=${val}><${s.C} /><//></section>`;
}

function Hud({ bgRef }) {
  const m = useRef(), b = useRef(), l = useRef(), c = useRef();
  useEffect(() => {
    let raf;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const bg = bgRef.current; if (!bg || !m.current) return;
      const s = Math.min(1, bg.spam), fr = bg.freezeT > 0;
      m.current.classList.toggle('on', s > 0.04 || fr);
      b.current.style.width = (fr ? 100 : s * 100) + '%';
      l.current.textContent = fr ? 'BRAIN FREEZE!' : 'Brain freeze ' + Math.round(s * 100) + '%';
      const on = bg.combo >= 3;
      if (on) {
        if (c.current.dataset.v !== String(bg.combo)) {
          c.current.dataset.v = bg.combo; c.current.textContent = 'x' + bg.combo;
          c.current.classList.remove('on'); void c.current.offsetWidth; c.current.classList.add('on');
        }
      } else { c.current.classList.remove('on'); c.current.dataset.v = ''; }
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, []);
  return html`<${React.Fragment}><div id="meter" ref=${m}><div className="tr"><i ref=${b}></i></div><span ref=${l}></span></div><div id="combo" ref=${c}></div><//>`;
}

class Boundary extends React.Component {
  constructor(p) { super(p); this.state = { e: null }; }
  static getDerivedStateFromError(e) { return { e }; }
  render() {
    if (this.state.e) return html`<div id="boot">Terjadi kesalahan: ${String(this.state.e.message || this.state.e)}</div>`;
    return this.props.children;
  }
}

export function App() {
  const init = () => { const n = parseInt(location.hash.slice(1), 10); return n >= 1 && n <= N ? n - 1 : 0; };
  const [idx, setIdx] = useState(init);
  const [step, setStepState] = useState(0);
  const stepRef = useRef(0);
  const setStep = (n) => { stepRef.current = n; setStepState(n); };
  const [scale, setScale] = useState(1);
  const [ov, setOv] = useState(false);
  const [frost, setFrost] = useState(false);
  const stageRef = useRef(), glRef = useRef(), bgRef = useRef(), idxRef = useRef(idx);

  useEffect(() => {
    const f = () => {
      const k = Math.min(innerWidth / 1920, innerHeight / 1080);
      window.__stageScale = k; setScale(k);
      if (stageRef.current) stageRef.current.style.transform = 'scale(' + k + ')';
      if (bgRef.current) bgRef.current.setScale(k);
    };
    f(); addEventListener('resize', f);
    return () => removeEventListener('resize', f);
  }, []);

  useEffect(() => {
    let bg = null;
    try {
      bg = new BgScene(glRef.current, { onFreeze: setFrost });
      bg.setScale(window.__stageScale || 1); bg.setSlide(idxRef.current, true);
    } catch (e) { console.warn('WebGL tidak tersedia, mode 2D', e); bg = null; }
    bgRef.current = bg;
    return () => { if (bg) bg.dispose(); bgRef.current = null; };
  }, []);

  const shake = () => {
    const el = stageRef.current; if (!el) return;
    el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
  };
  const goTo = useCallback((n, st = 0) => {
    idxRef.current = n; setIdx(n); stepRef.current = st; setStepState(st);
    history.replaceState(null, '', '#' + (n + 1));
    if (bgRef.current) bgRef.current.setSlide(n);
  }, []);
  const move = useCallback((d) => {
    const cur = idxRef.current, bg = bgRef.current, st = stepRef.current;
    if (bg) bg.press(d);
    if (d > 0 && st < SLIDES[cur].steps) { setStep(st + 1); return; }
    if (d < 0 && st > 0) { setStep(st - 1); return; }
    const n = clamp(cur + d);
    if (n !== cur) goTo(n, d < 0 ? SLIDES[n].steps : 0);
    else { if (bg) bg.bump(d); shake(); }
  }, [goTo]);
  const jump = useCallback((n) => { if (n !== idxRef.current) goTo(n); }, [goTo]);

  useEffect(() => {
    const key = (e) => {
      if (e.key === 'Escape') { setOv(false); if (document.activeElement) document.activeElement.blur(); return; }
      if (e.target && e.target.tagName === 'INPUT' && /Arrow/.test(e.key)) return;
      const k = e.key;
      if (['ArrowRight', 'PageDown', ' ', 'ArrowDown'].includes(k)) { e.preventDefault(); move(1); }
      else if (['ArrowLeft', 'PageUp', 'ArrowUp'].includes(k)) { e.preventDefault(); move(-1); }
      else if (k === 'Home') jump(0); else if (k === 'End') jump(N - 1);
      else if (k === 'g' || k === 'G') setOv((v) => !v);
      else if (k === 'f' || k === 'F') toggleFs();
    };
    let tx = null;
    const ts = (e) => { tx = e.touches[0].clientX; };
    const te = (e) => { if (tx == null) return; const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 70) move(d < 0 ? 1 : -1); tx = null; };
    const hc = () => { const n = parseInt(location.hash.slice(1), 10); if (n >= 1 && n <= N && n - 1 !== idxRef.current) { idxRef.current = n - 1; stepRef.current = 0; setStepState(0); setIdx(n - 1); bgRef.current && bgRef.current.setSlide(n - 1); } };
    addEventListener('keydown', key); addEventListener('touchstart', ts, { passive: true }); addEventListener('touchend', te); addEventListener('hashchange', hc);
    return () => { removeEventListener('keydown', key); removeEventListener('touchstart', ts); removeEventListener('touchend', te); removeEventListener('hashchange', hc); };
  }, [move, jump]);

  const toggleFs = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); };
  const fx = useMemo(() => ({ burst: (n, dir) => bgRef.current && bgRef.current.burst(n, dir || 0), press: move }), [move]);

  return html`<${Boundary}><${ScaleCtx.Provider} value=${scale}><${FxCtx.Provider} value=${fx}>
    <div id="viewport"><div id="stage" ref=${stageRef}>
      <div className="bgl" style=${{ background: SLIDES[idx].bg }}></div>
      <canvas id="gl" ref=${glRef}></canvas>
      ${SLIDES.map((s, i) => html`<${SlideWrap} key=${i} i=${i} cur=${idx} s=${s} step=${step} />`)}
      <div id="prog" style=${{ width: ((idx + 1) / N) * 100 + '%' }}></div>
    </div></div>
    <${Hud} bgRef=${bgRef} />
    <div id="dock">
      <button onClick=${() => move(-1)} aria-label="Sebelumnya">←</button>
      <div className="dots">${SLIDES.map((s, i) => html`<i key=${i} className=${i === idx ? 'on' : ''} onClick=${() => jump(i)}></i>`)}</div>
      <span className="ct">${idx + 1} / ${N}</span>
      ${SLIDES[idx].steps ? html`<span className="sp">${Array.from({ length: SLIDES[idx].steps + 1 }, (_, k) => html`<i key=${k} className=${k <= step ? 'on' : ''}></i>`)}</span>` : null}
      <button onClick=${() => move(1)} aria-label="Berikutnya">→</button>
      <button onClick=${() => setOv((v) => !v)}>Daftar</button>
      <button onClick=${toggleFs}>Layar penuh</button>
    </div>
    <div id="ov" className=${ov ? 'on' : ''}><h4>Loncat ke slide</h4><div className="g">${SLIDES.map((s, i) => html`<button key=${i} className=${i === idx ? 'on' : ''} onClick=${() => { jump(i); setOv(false); }}><b>${i + 1}</b>${s.t}</button>`)}</div></div>
    <div id="frost" className=${frost ? 'on' : ''}><div><b>BRAIN FREEZE!</b><span>Terlalu cepat. Silakan lanjutkan dengan tenang.</span></div></div>
  <//><//><//>`;
}
