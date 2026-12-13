import { html, React, css, P, ActiveCtx, FxCtx, useActive, useStep, fc, Count, useScene, Tilt, fmt, rp } from './core.js';
import { FLAVORS, TOPPINGS } from './three/sandwich.js';
import { BuilderScene, BarScene, DonutScene } from './three/Scenes3D.js';
import { STEPS, TL, FLIP, SEG1, SEG2, FB, FB_COL, WF, TODO, TEAM, GOOD, BAD } from './data.js';

const { useState, useEffect, useRef, useContext } = React;

/* ---------- shared bits ---------- */
function Head({ n, kicker, hint, children }) {
  return html`<div className="row" style=${css('align-items:flex-end')}>
    <div className="col">
      <${P} className="kicker"><b>${n}</b>${kicker}<//>
      <${P} tag="h2" i=${1} style="margin-bottom:26px">${children}<//>
    </div>
    ${hint ? html`<${P} i=${2} style="margin-bottom:34px"><span className="hint">${hint}</span><//>` : null}
  </div>`;
}
function Seg({ data, total, sel, onSel, height }) {
  return html`<div className="seg" style=${{ height: height || 130 }}>
    ${data.map((d, i) => html`<button key=${i} className=${sel === i ? 'on' : ''} title=${d.n}
      style=${{ flexGrow: d.v, background: d.c }} onMouseEnter=${() => onSel(i)} onClick=${() => onSel(i)}>${d.v / total > 0.06 ? d.n : ''}</button>`)}
  </div>`;
}
function Detail({ d, total, className, style }) {
  return html`<div className=${className || 'dpanel st cr'} style=${style}>
    <div className="mono" style=${css('font-size:22px;opacity:.7')}>${d.n.toUpperCase()} · ${fmt((d.v / total) * 100, 1)}% dari total</div>
    <div className="big">${rp(d.v)}</div>
    <ul style=${css('margin-top:14px')}>${d.d.map((x, k) => html`<li key=${k}><span>${x[0]}</span><span>${x[1] != null ? rp(x[1]) : ''}</span></li>`)}</ul>
  </div>`;
}

/* ---------- 1 COVER ---------- */
function Cover() {
  return html`<div className="row" style=${css('align-items:center;flex:1')}>
    <div className="col" style=${css('flex:1.15')}>
      <${P}><span className="hint" style=${css('rotate:0deg;background:var(--cream)')}>Laporan Market Day · Kewirausahaan</span><//>
      <${P} i=${1} style="margin-top:30px"><img src="img/image2.png" alt="Logo Brread!" style=${css('width:880px;rotate:-3deg;filter:drop-shadow(10px 12px 0 rgba(59,26,13,.22))')} /><//>
      <${P} i=${2} style="font-family:var(--disp);font-size:58px;margin:10px 0 40px">Es Krim Sandwich Singapore Style<//>
      <${P} i=${3} tag="p" style="font-size:28px;line-height:1.5;font-weight:600"><b>Kelompok 6</b> · S1SI-KJ-23-03 · Sistem Informasi<br />Fakultas Rekayasa Industri · Telkom University Kampus Jakarta · 2026<br /><span style=${css('font-weight:500')}>Dosen: Muhammad Ardiansyah, S.Kom., M.M</span><//>
    </div>
    <div className="col" style=${css('height:760px;position:relative')}>
      <${P} i=${3} className="badge float" style="width:230px;height:230px;left:0;top:480px;background:var(--orange);font-size:34px"><div>71<br /><span style=${css('font-size:26px;font-family:var(--body);font-weight:800')}>porsi terjual</span></div><//>
      <${P} i=${4} className="badge" style="width:200px;height:200px;right:20px;top:560px;background:var(--blue2);font-size:44px;rotate:8deg"><div>55,3%<br /><span style=${css('font-size:22px;font-family:var(--body);font-weight:800')}>ROI</span></div><//>
    </div>
    <${P} i=${6} className="tip"><span className="hint" style=${css('rotate:0deg')}>Navigasi: tekan → untuk menelusuri tiap bagian slide · tekan cepat berkali-kali untuk kejutan</span><//>
  </div>`;
}

/* ---------- 2 HASIL ---------- */
function Hasil() {
  const { step } = useActive();
  const tile = (cls, rot, label, body, i) => html`<${P} i=${i} className=${fc(step, i - 2).trim()} style=${'rotate:' + rot}>
    <${Tilt} className=${'st tile ' + cls}><div className="l">${label}</div><div className="n">${body}</div><//><//>`;
  return html`<div>
    <${P} className="kicker"><b>01</b>Ringkasan eksekutif<//>
    <${P} tag="h2" i=${1}>Modal Rp 500.000<br />menghasilkan <em>laba Rp 276.735</em><//>
    <div className="tiles">
      ${tile('pk', '-1.5deg', 'Pendapatan', html`<small>Rp</small><${Count} to=${911000} />`, 2)}
      ${tile('or', '1deg', 'Laba bersih', html`<small>Rp</small><${Count} to=${276735} />`, 3)}
      ${tile('bl', '-1deg', 'Porsi terjual', html`<${Count} to=${71} /><small style=${css('margin:8px 0 0;font-size:40px')}>porsi</small>`, 4)}
      ${tile('mn', '1.5deg', 'ROI terhadap modal', html`<${Count} to=${55.3} dec=${1} suffix="%" />`, 5)}
    </div>
    <${P} i=${6}><span className="ribbon">Periode 25 Nov – 3 Des 2026 · Produk terlaris: Neapolitan (31 porsi) · Prioritas berikutnya: batasi PO sesuai stok</span><//>
  </div>`;
}

/* ---------- 3 PRODUK & HARGA (3D builder) ---------- */
function Builder3D({ fl, tp }) {
  const [ref, sc] = useScene(BuilderScene, { w: 820, h: 690 }, []);
  useEffect(() => { sc.current && sc.current.set(fl, tp); }, [fl, tp]);
  return html`<canvas ref=${ref} className="cv3d" style=${{ width: 820, height: 690 }} />`;
}
function Produk() {
  const { mounted } = useActive(); const fx = useContext(FxCtx);
  const [fl, setFl] = useState('neo'), [tp, setTp] = useState('none');
  const PL = [['neo', 'none'], ['choco', 'marsh'], ['matcha', 'sprk'], ['durian', 'gummy']];
  useStep((s) => { setFl(PL[s][0]); setTp(PL[s][1]); if (s > 0) fx.burst(14); });
  const f = FLAVORS[fl], t = TOPPINGS[tp], tot = 3000 + f.p + t.p, hpp = f.c + 1233 + 715, gk = 3000 + f.p - hpp;
  return html`<div className="row" style=${css('flex:1;min-height:0;flex-direction:column;gap:0')}>
    <${Head} n="02" kicker="Produk & harga" hint="simulasi: seret sandwich, pilih rasa & topping">Produk dan <em>harga jual</em><//>
    <div className="row fill" style=${css('gap:40px')}>
      <${P} i=${3} className="st" style="flex:none;width:820px;height:690px;padding:0;background:var(--pink2);overflow:hidden;position:relative">
        ${mounted ? html`<${Builder3D} fl=${fl} tp=${tp} />` : null}
        <span className="mono" style=${css('position:absolute;left:22px;bottom:14px;font-size:20px;opacity:.65')}>seret untuk memutar</span>
      <//>
      <div style=${css('flex:1;display:flex;flex-direction:column;gap:14px;min-height:0')}>
        <${P} i=${4}><div className="mono" style=${css('font-size:22px;margin-bottom:10px')}>RASA ES KRIM</div>
          <div id="flv" style=${css('display:flex;flex-wrap:wrap;gap:16px 14px')}>
            ${Object.entries(FLAVORS).map(([k, v]) => html`<button key=${k} className="chip" aria-pressed=${fl === k} onClick=${() => { setFl(k); fx.burst(10); }}>${v.n} <small>${v.p / 1000}rb</small></button>`)}
          </div><//>
        <${P} i=${5}><div className="mono" style=${css('font-size:22px;margin-bottom:10px')}>TOPPING</div>
          <div id="top" style=${css('display:flex;flex-wrap:wrap;gap:16px 14px')}>
            ${Object.entries(TOPPINGS).map(([k, v]) => html`<button key=${k} className="chip" aria-pressed=${tp === k} onClick=${() => { setTp(k); fx.burst(10); }}>${v.n}${v.p ? html` <small>+${v.p / 1000}rb</small>` : null}</button>`)}
          </div><//>
        <${P} i=${6} className="recv" style="margin-top:6px">
          <div className="ln"><span>Roti tawar putih</span><span>Rp 3.000</span></div>
          <div className="ln"><span>${f.n}</span><span>${rp(f.p)}</span></div>
          <div className="ln"><span>${t.n}</span><span>${t.p ? '+' + rp(t.p) : 'Rp 0'}</span></div>
          <div className="tot"><span>Harga jual</span><span>${rp(tot)}</span></div>
          <div className="sm">Tanpa topping: HPP ${rp(hpp)} → laba kotor ${rp(gk)} (${fmt((gk / (3000 + f.p)) * 100, 1)}%)</div>
        <//>
      </div>
    </div>
  </div>`;
}

/* ---------- 4 STUDIO + ALUR ---------- */
function Studio() {
  const [s, setS] = useState(0);
  useStep((k) => setS(k));
  return html`<div className="row" style=${css('flex:1;min-height:0;flex-direction:column;gap:0')}>
    <${Head} n="03" kicker="Situs & operasional" hint="interaktif: pilih langkah">Alur pemesanan <em>terintegrasi</em><//>
    <div className="row fill" style=${css('gap:56px')}>
      <${P} i=${2} style="flex:.95">
        <div className="browser"><div className="bar"><i></i><i></i><i></i><span>brread-neon.vercel.app</span></div>
          <div className="nav"><span>Home</span><span>Menu</span><span style=${css('background:var(--ink);color:var(--cream);padding:0 14px;border-radius:99px')}>Studio</span><span>About</span><span>Contact</span></div>
          <div className="hero"><b>Ice cream sandwiches, built your way.</b><p>Singapore-style, made in Jakarta.</p><span className="btn">Build yours</span><span className="btn o">See the menu</span></div>
          <div style=${css('padding:20px 32px 26px;font-size:24px;font-weight:600;line-height:1.5;border-top:3px solid var(--ink)')}>Fitur: studio rakit dengan pratinjau 3D, pilihan tanggal pengambilan, pelacakan status pesanan, halaman ulasan, dan penggantian box gratis apabila pesanan tiba dalam kondisi mencair</div>
        </div>
      <//>
      <${P} i=${3} style="flex:1">
        <div className="stepper">${STEPS.map((x, i) => html`<button key=${i} className=${'stp' + (s === i ? ' on' : '')} onClick=${() => setS(i)}><b>${i + 1}</b>${x[0]}</button>`)}</div>
        <div className="sdet st yl" style=${css('padding:22px 30px')}><p>${STEPS[s][1]}</p></div>
      <//>
    </div>
  </div>`;
}

/* ---------- 5 TIMELINE ---------- */
function Timeline() {
  const [s, setS] = useState(0);
  useStep((k) => setS(k));
  return html`<div className="row" style=${css('flex:1;min-height:0;flex-direction:column;gap:0')}>
    <${Head} n="04" kicker="Persiapan & pemasaran" hint="interaktif: pilih tahapan">Strategi pemasaran <em>bertahap</em><//>
    <${P} i=${2} className="rail">${TL.map((t, i) => html`<button key=${i} className=${'node' + (s === i ? ' on' : '')} onClick=${() => setS(i)}><i></i>${t[0]}<small>${t[1]}</small></button>`)}<//>
    <div className="row fill" style=${css('gap:46px')}>
      <div className="col"><${P} i=${3} className="st tdet"><div className="mono" style=${css('font-size:24px;color:var(--red);margin-bottom:6px')}>${TL[s][0].toUpperCase()}</div><h3>${TL[s][1]}</h3><p>${TL[s][2]}</p><//></div>
      <${P} i=${4} style="width:560px"><div className="st" style=${css('padding:0;overflow:hidden;height:100%')}><img src="img/image3.jpg" alt="Stan BT37" style=${css('width:100%;height:100%;object-fit:cover;display:block')} /></div><//>
    </div>
  </div>`;
}

/* ---------- 6 DOKUMENTASI ---------- */
function Dok() {
  const { step } = useActive();
  const pol = (src, alt, cap, st, i, pos) => html`<${P} i=${i} className=${'pol' + fc(step, i - 2)} style=${st}><div className="tape"></div><img src=${src} alt=${alt} style=${css(pos || '')} /><span>${cap}</span><//>`;
  return html`<div style=${css('display:flex;flex-direction:column;flex:1')}>
    <${P} className="kicker"><b>05</b>Dokumentasi<//>
    <${P} tag="h2" i=${1}>Dokumentasi <em>pelaksanaan</em><//>
    <div className="board">
      ${pol('img/image3.jpg', 'Stan Brread!', 'stan Brread! & tata letaknya', 'width:900px;height:640px;left:10px;top:20px;rotate:-3deg', 2)}
      ${pol('img/image4.jpg', 'Foto tim Kelompok 6', 'tim Kelompok 6', 'width:640px;height:560px;left:800px;top:110px;rotate:4deg', 3)}
      ${pol('img/image5.jpg', 'Belanja es krim', 'logistik: Vassell & Evan', 'width:420px;height:640px;left:1330px;top:-10px;rotate:-5deg', 4, 'object-position:center 60%')}
    </div>
  </div>`;
}

/* ---------- 7 KENDALA ---------- */
function Kendala() {
  const fx = useContext(FxCtx);
  const [on, setOn] = useState([false, false, false, false]);
  const tg = (i) => { setOn((o) => o.map((v, k) => (k === i ? !v : v))); fx.burst(12); };
  useStep((s) => { setOn(FLIP.map((_, k) => k < s)); if (s > 0) fx.burst(14); });
  return html`<div style=${css('display:flex;flex-direction:column;flex:1;min-height:0')}>
    <${Head} n="06" kicker="Kendala & solusi" hint="interaktif: klik kartu">Kendala operasional dan <em>mitigasinya</em><//>
    <${P} i=${3} className="flips">${FLIP.map((f, i) => html`<div key=${i} className=${'flip' + (on[i] ? ' on' : '')} tabIndex=${0} role="button" onClick=${() => tg(i)} onKeyDown=${(e) => { if (e.key === 'Enter') tg(i); }}>
      <div className="in"><div className="f f1"><div className="tag">Kendala ${i + 1}</div><p>${f[0]}</p></div><div className="f f2"><div className="tag">Solusi</div><p>${f[1]}</p></div></div></div>`)}<//>
  </div>`;
}

/* ---------- 8 BELANJA (3D donut) ---------- */
function Donut3D({ onHover, onSelect, sel }) {
  const [ref, sc] = useScene(DonutScene, { w: 760, h: 640, data: SEG1, onHover, onSelect }, []);
  useEffect(() => { sc.current && sc.current.select(sel); }, [sel]);
  return html`<canvas ref=${ref} className="cv3d" style=${{ width: 760, height: 640, cursor: 'pointer' }} />`;
}
function Belanja() {
  const { mounted } = useActive();
  const [sel, setSel] = useState(0), [hov, setHov] = useState(-1);
  const cur = hov >= 0 ? hov : sel;
  useStep((s) => setSel(s));
  return html`<div style=${css('display:flex;flex-direction:column;flex:1;min-height:0')}>
    <${Head} n="07" kicker="Modal & biaya" hint="interaktif: arahkan atau klik irisan">Alokasi belanja <em>Rp 655.000</em><//>
    <div className="row fill" style=${css('gap:40px')}>
      <${P} i=${3} style="flex:none;width:760px;height:640px;position:relative">
        ${mounted ? html`<${Donut3D} onHover=${setHov} onSelect=${setSel} sel=${sel} />` : null}
        <div style=${css('position:absolute;left:0;right:0;top:50%;margin-top:-52px;text-align:center;pointer-events:none')}><div className="mono" style=${css('font-size:20px;opacity:.7')}>TOTAL</div><div style=${css('font-family:var(--disp);font-size:46px;line-height:1.1')}>Rp 655.000</div></div>
      <//>
      <div className="col" style=${css('display:flex;flex-direction:column;gap:26px')}>
        <${P} i=${4}><${Detail} d=${SEG1[cur]} total=${655000} style=${css('margin:0')} /><//>
        <div className="row" style=${css('gap:26px')}>
          <${P} i=${5} className="st or hov col"><div className="mono" style=${css('font-size:22px')}>MODAL AWAL</div><div style=${css('font-family:var(--disp);font-size:56px;line-height:1.1')}>Rp 500.000</div><p style=${css('font-size:22px;line-height:1.3')}>Dana kegiatan Telkom University yang dikelola bendahara kelompok</p><//>
          <${P} i=${6} className="st mn hov col"><div className="mono" style=${css('font-size:22px')}>KAS AKHIR</div><div style=${css('font-family:var(--disp);font-size:56px;line-height:1.1')}>Rp 756.000</div><p className="mono" style=${css('font-size:21px')}>500.000 + 911.000 − 655.000</p><//>
        </div>
      </div>
    </div>
  </div>`;
}

/* ---------- 9 PENJUALAN (3D bars) ---------- */
function Bars3D({ mode, sel, onHover, onSelect, topRefs, baseRefs }) {
  const items = FB.map((f, i) => ({ color: FB_COL[i], value: f.porsi }));
  const [ref, sc] = useScene(BarScene, {
    w: 980, h: 640, items, onHover, onSelect,
    onProject: (arr) => arr.forEach((a, i) => {
      const t = topRefs.current[i], b = baseRefs.current[i];
      if (t) { t.style.left = a.top.x + 'px'; t.style.top = a.top.y - 34 + 'px'; }
      if (b) { b.style.left = a.base.x + 'px'; b.style.top = a.base.y + 26 + 'px'; }
    }),
  }, []);
  useEffect(() => { sc.current && sc.current.setValues(FB.map((f) => (mode === 'p' ? f.porsi : f.rev))); }, [mode]);
  useEffect(() => { sc.current && sc.current.select(sel); }, [sel]);
  return html`<canvas ref=${ref} className="cv3d" style=${{ width: 980, height: 640, cursor: 'default' }} />`;
}
function Jual() {
  const { mounted } = useActive();
  const [mode, setMode] = useState('p'), [hov, setHov] = useState(-1), [sel, setSel] = useState(0), [seg, setSeg] = useState(0);
  const topRefs = useRef([]), baseRefs = useRef([]);
  const cur = hov >= 0 ? hov : sel, f = FB[cur];
  useStep((s) => { if (s < 5) { setSel(s); setMode('p'); } else { setSel(0); setMode('r'); } });
  return html`<div style=${css('display:flex;flex-direction:column;flex:1;min-height:0')}>
    <div className="row" style=${css('align-items:flex-end')}>
      <div className="col"><${P} className="kicker"><b>08</b>Hasil penjualan<//><${P} tag="h2" i=${1} style="margin-bottom:26px">Neapolitan memimpin <em>penjualan</em><//></div>
      <${P} i=${2} style="margin-bottom:34px"><div className="togg"><button className=${mode === 'p' ? 'on' : ''} onClick=${() => setMode('p')}>Porsi</button><button className=${mode === 'r' ? 'on' : ''} onClick=${() => setMode('r')}>Pendapatan</button></div><//>
    </div>
    <div className="row fill" style=${css('gap:44px')}>
      <${P} i=${3} className="c3w" style="flex:none;width:980px;height:640px">
        ${mounted ? html`<${Bars3D} mode=${mode} sel=${sel} onHover=${setHov} onSelect=${setSel} topRefs=${topRefs} baseRefs=${baseRefs} />` : null}
        ${FB.map((x, i) => html`<div key=${'t' + i} ref=${(el) => { topRefs.current[i] = el; }} className="lbl3d" style=${css('font-size:30px')}>${mode === 'p' ? x.porsi + ' porsi' : 'Rp ' + fmt(x.rev / 1000) + 'rb'}</div>`)}
        ${FB.map((x, i) => html`<div key=${'b' + i} ref=${(el) => { baseRefs.current[i] = el; }} className="lbl3d n">${x.n}</div>`)}
      <//>
      <div className="col" style=${css('display:flex;flex-direction:column;gap:22px')}>
        <${P} i=${4} className="st yl hov"><div className="mono" style=${css('font-size:21px;opacity:.7')}>${f.n.toUpperCase()}</div>
          <div style=${css('font-family:var(--disp);font-size:56px;line-height:1.1')}>${f.porsi} porsi</div>
          <p style=${css('font-size:26px')}>Pendapatan ${rp(f.rev)} · ${fmt((f.porsi / 71) * 100, 1)}% dari 71 porsi</p><//>
        <${P} i=${5}><div className="mono" style=${css('font-size:20px;margin-bottom:10px')}>KOMPOSISI PENDAPATAN Rp 911.000</div>
          <${Seg} data=${SEG2} total=${911000} sel=${seg} onSel=${setSeg} height=${96} /><//>
        <${P} i=${6}><${Detail} d=${SEG2[seg]} total=${911000} style=${css('margin:0;padding:24px 30px')} /><//>
      </div>
    </div>
  </div>`;
}

/* ---------- 10 LABA RUGI ---------- */
function LabaRugi() {
  const [s, setS] = useState(0); const mx = 911000, H = 330;
  useStep((k) => setS(k));
  return html`<div style=${css('display:flex;flex-direction:column;flex:1;min-height:0')}>
    <${Head} n="09" kicker="Laba rugi" hint="interaktif: pilih batang">Dari Rp 911.000 <em>ke Rp 276.735</em><//>
    <${P} i=${2} className="wf">${WF.map((w, i) => html`<div key=${i} className=${'wc' + (s === i ? ' on' : '')} style=${{ '--h': (w[2] / mx) * H + 'px', '--y': (w[1] / mx) * H + 'px' }} onMouseEnter=${() => setS(i)} onClick=${() => setS(i)}>
      <div className="v" style=${css('font-size:32px')}>${(i === 1 || i === 3 ? '−' : '') + fmt(w[2])}</div><div className="b" style=${{ background: w[3] }}></div><div className="lab">${w[0]}</div></div>`)}<//>
    <${P} i=${3} className="wnote st yl"><p><b>${WF[s][0]}:</b> ${WF[s][4]}</p><//>
  </div>`;
}

/* ---------- 11 SIMULASI ---------- */
function Sim({ title, hpp, base, min, max, v, set }) {
  const gk = v - hpp, mg = (gk / v) * 100;
  return html`<div className="sl">
    <div className="top"><span>${title}<br /><small className="mono" style=${css('font-weight:400;font-size:22px')}>HPP ${rp(hpp)} · harga saat ini ${rp(base)}</small></span><output>${rp(v)}</output></div>
    <input type="range" min=${min} max=${max} step=${500} value=${v} aria-label=${title} onChange=${(e) => set(+e.target.value)} onInput=${(e) => set(+e.target.value)} />
    <div className="mbar"><i style=${{ width: (mg / 40) * 100 + '%' }}></i><u style=${{ left: ((base - hpp) / base) * 100 / 40 * 100 + '%' }}></u></div>
    <div className="res"><div><small>Laba kotor / porsi</small><b>${rp(gk)}</b></div><div><small>Margin</small><b>${fmt(mg, 1)}%</b></div></div>
  </div>`;
}
function Simulasi() {
  const fx = useContext(FxCtx);
  const [a, setA] = useState(12000), [b, setB] = useState(10000);
  useStep((s) => { setA(s >= 1 ? 13000 : 12000); setB(10000); if (s > 0) fx.burst(24); });
  return html`<div style=${css('display:flex;flex-direction:column;flex:1;min-height:0')}>
    <${Head} n="10" kicker="HPP & margin" hint="interaktif: geser slider">Simulasi harga <em>dan margin</em><//>
    <div className="row fill" style=${css('gap:50px')}>
      <${P} i=${3} className="col st cr" style="padding-top:26px"><${Sim} title="Matcha / Durian Musang King" hpp=${9448} base=${12000} min=${12000} max=${16000} v=${a} set=${(v) => { setA(v); if (v === 13000) fx.burst(24); }} /><//>
      <${P} i=${4} className="col st cr" style="padding-top:26px"><${Sim} title="Es Teler / Chocolate / Neapolitan" hpp=${7448} base=${10000} min=${10000} max=${14000} v=${b} set=${setB} /><//>
    </div>
    <${P} i=${5} tag="p" className="mono" style="font-size:25px;margin-top:20px">Perhitungan tanpa topping. Garis hitam menandai margin saat ini. Rekomendasi laporan: harga Matcha/Durian Rp 13.000 meningkatkan margin menjadi 27,3%.<//>
  </div>`;
}

/* ---------- 12 PERFORMA ---------- */
function Ring({ p, to, dec, suffix, label, i }) {
  const { active, step } = useActive();
  return html`<${P} i=${i} className=${'st ring hov' + fc(step, i - 2)}><svg viewBox="0 0 300 300"><circle className="tr" cx="150" cy="150" r="115" /><circle className="pg" cx="150" cy="150" r="115" style=${{ strokeDasharray: (active ? (p / 100) * 722 : 0) + ' 800' }} /></svg>
    <div className="ov"><${Count} to=${to} dec=${dec} suffix=${suffix} /></div><div className="l">${label}</div><//>`;
}
function Performa() {
  const fact = (cls, b, t, i) => html`<${P} i=${i} className=${'st hov ' + cls} style="font-size:27px;font-weight:600;line-height:1.3;padding:20px 26px"><b style=${css('display:block;font-family:var(--disp);font-weight:400;font-size:44px;color:var(--red)')}>${b}</b>${t}<//>`;
  return html`<div>
    <${P} className="kicker"><b>11</b>Performa keuangan<//>
    <${P} tag="h2" i=${1}>Efisiensi biaya dan <em>profitabilitas</em><//>
    <div className="rings">
      <${Ring} i=${2} p=${33.5} to=${33.5} dec=${1} suffix="%" label="Margin laba kotor" />
      <${Ring} i=${3} p=${30.4} to=${30.4} dec=${1} suffix="%" label="Margin laba bersih" />
      <${Ring} i=${4} p=${55.3} to=${55.3} dec=${1} suffix="%" label="ROI (laba ÷ modal)" />
      <${Ring} i=${5} p=${91} to=${1.82} dec=${2} suffix="×" label="Perputaran modal" />
    </div>
    <div className="facts" style=${css('margin-top:42px')}>
      ${fact('yl', '3,1%', 'rasio biaya operasional', 6)}${fact('pk', 'Rp 1 → 1,44', 'penjualan per Rp 1 biaya', 7)}${fact('bl', '+Rp 159.000', 'tambahan penjualan topping, modal Rp 46.000', 8)}${fact('mn', '1,81 periode', 'periode hingga laba setara modal', 9)}
    </div>
  </div>`;
}

/* ---------- 13 TARGET ---------- */
function Target() {
  const { active, step } = useActive();
  const row = (lab, pct, wd, sub, i) => html`<${P} i=${i} className=${'tg' + fc(step, i - 2)}><div className="head"><span>${lab}</span><b><${Count} to=${pct} suffix="%" /></b></div>
    <div className="track"><i style=${{ width: active ? wd + '%' : '0%' }}></i><u></u></div><div className="sub">${sub}</div><//>`;
  return html`<div>
    <${P} className="kicker"><b>12</b>Target vs realisasi<//>
    <${P} tag="h2" i=${1}>Seluruh target <em style=${css('color:#fff')}>terlampaui</em><//>
    ${row('Porsi terjual', 169, 84.5, 'target 42 porsi → realisasi 71 porsi', 2)}
    ${row('Pendapatan', 169, 84.5, 'target Rp 539.000 → realisasi Rp 911.000', 3)}
    ${row('Laba bersih', 184, 92, 'target Rp 150.000 → realisasi Rp 276.735', 4)}
  </div>`;
}

/* ---------- 14 RESPONS ---------- */
function Respons() {
  const { step } = useActive();
  const bub = (cls, rot, ml, small, text, i) => html`<${P} i=${i} className=${fc(step, i - 3).trim()} style=${'margin-bottom:30px;margin-left:' + ml}><span className=${'bub ' + cls} style=${css('rotate:' + rot)}><small>${small}</small>${text}</span><//>`;
  return html`<div style=${css('display:flex;flex-direction:column;flex:1')}>
    <${P} className="kicker"><b>13</b>Respons konsumen<//>
    <div className="row fill" style=${css('align-items:center;gap:90px')}>
      <${P} i=${1} style="width:760px"><div className="score"><${Count} to=${4.9} dec=${1} /></div><div className="stars">★★★★★<i>★★★★★</i></div>
        <p style=${css('margin-top:26px;font-size:30px;opacity:.85')}>rata-rata rating pada halaman ulasan Brread! Studio</p><//>
      <div className="col"><${P} i=${2} className="mono" style="font-size:22px;margin-bottom:20px;color:var(--pink)">RANGKUMAN KOMENTAR PEMBELI<//>
        ${bub('', '-1deg', '0', 'roti', 'Roti bertekstur lembut', 3)}${bub('', '1deg', '70px', 'es krim', 'Es krim enak dan padat', 4)}${bub('', '-.5deg', '0', 'kemasan', 'Rapi dan praktis', 5)}${bub('s', '1.2deg', '40px', 'masukan', 'Alur dan jadwal pengambilan perlu diperjelas', 6)}
      </div>
    </div>
  </div>`;
}

/* ---------- 15 EVALUASI ---------- */
function Evaluasi() {
  const fx = useContext(FxCtx); const [t, setT] = useState('g');
  const L = t === 'g' ? GOOD : BAD;
  useStep((s) => setT(s ? 'b' : 'g'));
  return html`<div>
    <${P} className="kicker"><b>14</b>Evaluasi<//>
    <${P} tag="h2" i=${1}>Kekuatan dan <em>area perbaikan</em><//>
    <${P} i=${2} className="tabs"><button className=${'chip' + (t === 'g' ? ' on' : '')} onClick=${() => { setT('g'); fx.burst(8); }}>Kekuatan</button><button className=${'chip' + (t === 'b' ? ' on' : '')} onClick=${() => { setT('b'); fx.burst(8); }}>Area perbaikan</button><//>
    <ul key=${t} className=${'pane on ' + (t === 'g' ? 'good' : 'bad')}>${L.map((x, i) => html`<li key=${i}>${x}</li>`)}</ul>
  </div>`;
}

/* ---------- 16 REKOMENDASI ---------- */
function Rekom() {
  const fx = useContext(FxCtx); const [on, setOn] = useState(TODO.map(() => false));
  const n = on.filter(Boolean).length;
  useStep((s) => { setOn(TODO.map((_, k) => k < s)); if (s > 0) fx.burst(22); });
  return html`<div style=${css('display:flex;flex-direction:column;flex:1')}>
    <div className="row" style=${css('align-items:flex-end')}>
      <div className="col"><${P} className="kicker"><b>15</b>Rekomendasi<//><${P} tag="h2" i=${1} style="margin-bottom:22px">Rencana pengembangan <em>tujuh langkah</em><//></div>
      <${P} i=${2} style="margin-bottom:30px;text-align:right"><span className="hint">interaktif: tandai prioritas</span><div className="count">${n} / 7 prioritas</div><//>
    </div>
    <${P} i=${3} className="todo">${TODO.map((t, i) => html`<button key=${i} className=${'td' + (on[i] ? ' on' : '')} onClick=${() => { setOn((o) => o.map((v, k) => (k === i ? !v : v))); fx.burst(on[i] ? 4 : 22); }}>
      <span><b>${t[0]}</b>${t[1] ? html`<br /><span style=${css('font-weight:500;font-size:25px')}>${t[1]}</span>` : null}</span></button>`)}<//>
  </div>`;
}

/* ---------- 17 TIM ---------- */
function Tim() {
  const AV = ['#f4bccb', '#ffd35c', '#b9dfa0', '#dcebf6', '#f3bd7c'];
  return html`<div className="row" style=${css('align-items:center;gap:60px;flex:1')}>
    <div style=${css('flex:1.45')}>
      <${P} tag="h2" style="font-size:130px;margin-bottom:10px">Terima <em>kasih!</em><//>
      <${P} i=${1} tag="p" style="font-size:34px;font-weight:700;margin-bottom:30px">Kelompok 6 · S1SI-KJ-23-03 · Telkom University Jakarta<//>
      <${P} i=${2} className="team">${TEAM.map((t, i) => html`<div key=${i} className=${'mem hov' + (i === 0 ? ' k' : '')}><div className="av" style=${{ background: AV[i % 5] }}>${t[0][0]}</div><div><b>${t[0]}</b><small>${t[1]}${t[2] ? ' · ' + t[2] : ''}</small></div></div>`)}<//>
    </div>
    <${P} i=${3} style="width:520px;text-align:center">
      <img className="float" src="img/image2.png" alt="Logo Brread!" style=${css('width:520px;rotate:4deg;filter:drop-shadow(8px 10px 0 rgba(59,26,13,.22))')} />
      <div className="st cr" style=${css('margin-top:40px;font-family:var(--mono);font-size:28px;line-height:1.6;padding:24px')}><b>brread-neon.vercel.app</b><br />@brread.official</div>
      <img src="img/image1.png" alt="Telkom University" style=${css('height:120px;margin-top:26px;background:#fff;border:4px solid var(--ink);border-radius:20px;padding:8px 18px;box-shadow:6px 6px 0 var(--ink)')} />
    <//>
  </div>`;
}

export const SLIDES = [
  { t: 'Cover', bg: '#f4bccb', cls: 'cover', C: Cover, steps: 0 },
  { t: 'Hasil sekilas', bg: '#fff1dc', C: Hasil, steps: 4 },
  { t: 'Produk & harga (3D)', bg: '#fff1dc', C: Produk, steps: 3 },
  { t: 'Situs & alur penjualan', bg: '#fbe2e8', C: Studio, steps: 4 },
  { t: 'Persiapan & pemasaran', bg: '#fff1dc', C: Timeline, steps: 3 },
  { t: 'Dokumentasi', bg: '#dcebf6', C: Dok, steps: 3 },
  { t: 'Kendala & mitigasi', bg: '#3b1a0d', cls: 'bg-ink', C: Kendala, steps: 4 },
  { t: 'Modal & belanja (3D)', bg: '#fff1dc', C: Belanja, steps: 4 },
  { t: 'Penjualan per rasa (3D)', bg: '#fbe2e8', C: Jual, steps: 5 },
  { t: 'Laba rugi', bg: '#fff1dc', C: LabaRugi, steps: 4 },
  { t: 'Simulasi harga & margin', bg: '#dcebf6', C: Simulasi, steps: 1 },
  { t: 'Performa keuangan', bg: '#fff1dc', C: Performa, steps: 4 },
  { t: 'Target vs realisasi', bg: '#f3bd7c', C: Target, steps: 3 },
  { t: 'Respons konsumen', bg: '#3b1a0d', cls: 'bg-ink', C: Respons, steps: 4 },
  { t: 'Evaluasi', bg: '#fff1dc', C: Evaluasi, steps: 1 },
  { t: 'Rekomendasi', bg: '#fbe2e8', C: Rekom, steps: 7 },
  { t: 'Tim & terima kasih', bg: '#f4bccb', C: Tim, steps: 0 },
];
