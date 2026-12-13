/* Intro ala layar login HSR: logo, layar mulai, kamera menyusuri kereta, lalu terbang ke cahaya.
   Diputar setiap kali web dibuka, kecuali tautan langsung ke slide tertentu (#2 dan seterusnya). Esc atau tombol Lewati langsung ke cover.
   Semua gerakan memakai transform dan opacity pada lapisan HTML terpisah, jadi dikerjakan GPU tanpa menggambar ulang SVG tiap frame. */
(function () {
  window.__introWant = function () {
    if (/[?&]intro\b/.test(location.search)) return true;
    var n = parseInt(location.hash.slice(1), 10);
    return !(n > 1); /* dibuka langsung ke slide tertentu: jangan halangi */
  };

  var C = ['#e35b6f', '#f7bd80', '#f7a3b6', '#8fc7e8', '#b9dfa0', '#fff1dc'];
  var f1 = function (n) { return n.toFixed(1); };
  /* titik acuan dalam persen panggung 640x360 */
  var NOSE = '72.97% 33.06%', CORE = '73.44% 25.56%';
  var OUT = 'cubic-bezier(.23,1,.32,1)';

  var CSS = [
    '#it{position:fixed;inset:0;z-index:101;background:#140805;color:#fff1dc;font-family:Figtree,system-ui,sans-serif;cursor:pointer;opacity:0;transition:opacity .25s ' + OUT + ';-webkit-tap-highlight-color:transparent;user-select:none;overflow:hidden}',
    '#it.on{opacity:1}',
    '#it[data-b="6"]{background:transparent;pointer-events:none}',
    '#it .st{position:absolute;left:50%;top:50%;width:max(100vw,177.778vh);height:max(100vh,56.25vw);transform:translate(-50%,-50%);pointer-events:none}',
    '#it .ly{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible}',
    '#it .rg{position:absolute;border-radius:50%}',

    /* HUD */
    '#it .lg,#it .ui,#it .ck{position:absolute;opacity:0;pointer-events:none}',
    '#it .lg{inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;transition:opacity .45s ' + OUT + ';text-shadow:0 6px 40px rgba(20,8,5,.6)}',
    '#it .lg b{font:400 clamp(64px,11vw,190px)/1 "Bagel Fat One",system-ui;color:#fff1dc}',
    '#it .lg i{font:400 clamp(16px,2.2vw,38px) "Bagel Fat One",system-ui;font-style:normal;letter-spacing:.45em;margin:.6em 0 0 .45em;color:#f7a3b6}',
    '#it[data-b="1"] .lg{opacity:1}',
    '#it .ui{inset:0;transition:opacity .25s ' + OUT + '}',
    '#it[data-b="2"] .ui{opacity:1}',
    '#it[data-b="2"] .ui .mn button{pointer-events:auto}',
    '#it .tz{position:absolute;top:4vh;left:50%;display:flex;align-items:center;gap:12px;padding:12px 22px;background:#fff1dc;color:#3b1a0d;border-radius:6px;font-weight:600;font-size:clamp(13px,1.15vw,19px);transform:translateX(-50%);opacity:0}',
    '#it[data-b="2"] .tz{animation:it-tz 3.2s ' + OUT + ' .15s both}',
    '@keyframes it-tz{0%{opacity:0;transform:translate(-50%,-14px)}12%,78%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,0)}}',
    '#it .tz span{width:1.6em;height:1.6em;border-radius:50%;background:#f7a3b6}',
    '#it .go{position:absolute;left:0;right:0;bottom:9vh;text-align:center}',
    '#it .go b{display:block;font:400 clamp(24px,2.6vw,46px) "Bagel Fat One",system-ui;color:#fff1dc;text-shadow:0 4px 24px rgba(20,8,5,.7);animation:it-ck 1.6s ease-in-out infinite alternate}',
    '#it .go span{display:inline-flex;align-items:center;gap:10px;margin-top:14px;padding:8px 20px;border-radius:99px;background:rgba(20,8,5,.55);border:1px solid rgba(255,241,220,.45);font-size:clamp(12px,1vw,17px)}',
    '#it .go span::before{content:"";width:.7em;height:.7em;border-radius:50%;border:2px solid #f7a3b6}',
    '#it .mn{position:absolute;top:4vh;right:2.4vw;display:flex;flex-direction:column;gap:2.4vh}',
    '#it .mn button{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:clamp(11px,.85vw,15px);color:#fff1dc;padding:8px;border-radius:10px;transition:transform .16s ' + OUT + ',background-color .2s ease}',
    '#it .mn button:active{transform:scale(.97)}',
    '@media (hover:hover) and (pointer:fine){#it .mn button:hover{background:rgba(255,241,220,.1)}}',
    '#it .mn button:focus-visible{outline:2px solid #f7a3b6}',
    '#it .mn svg{width:clamp(20px,1.7vw,30px);height:auto}',
    '#it .vr{position:absolute;left:1.6vw;bottom:2.4vh;font:400 clamp(10px,.75vw,13px) "DM Mono",monospace;opacity:.55}',
    '#it .ck{left:0;right:0;bottom:0;height:13vh;display:flex;align-items:center;justify-content:center;background:linear-gradient(to top,rgba(20,8,5,.65),rgba(20,8,5,0));font-size:clamp(14px,1.25vw,22px);letter-spacing:.12em}',
    '#it[data-b="4"] .ck{opacity:1;transition:opacity .3s ease .2s}',
    '#it[data-b="4"] .ck span{animation:it-ck 1.6s ease-in-out .3s infinite alternate}',
    '@keyframes it-ck{from{opacity:1}to{opacity:.4}}',

    /* gerakan diam: semua lapisan HTML, loop mulus tanpa lompatan */
    '#it-adash{animation:it-dash .6s linear infinite}',
    '@keyframes it-dash{to{transform:translate(8.69%,-6.25%)}}',
    '#it-abelt{animation:it-belt 9s linear infinite}',
    '@keyframes it-belt{to{transform:translate(-18.75%,13.33%)}}',
    '#it-d1{animation:it-drift 16s linear infinite}#it-d2{animation:it-drift 9s linear infinite}',
    '@keyframes it-drift{to{transform:translate(-100%,64.72%)}}',
    '#it-p1{animation:it-drift 1.3s linear infinite}#it-p2{animation:it-drift 2s linear infinite}',
    '#it-lo{animation:it-bob 1.8s ease-in-out infinite alternate}@keyframes it-bob{to{transform:translateY(-.8%)}}',
    '#it-cr{transform-origin:' + CORE + ';animation:it-cr 2.4s ease-in-out infinite alternate}@keyframes it-cr{to{transform:scale(1.07)}}',
    '#it-skf{animation:it-fk .1s steps(2) infinite}@keyframes it-fk{to{opacity:.45}}',

    /* beat 3: ancang-ancang, kamera menerjang, kilat menutup potongan, lalu kamera menyusuri kereta dengan parallax */
    '#it-Ac{transform-origin:' + NOSE + '}',
    '#it[data-b="3"] #it-Ac{animation:it-push .75s both}',
    '@keyframes it-push{0%{transform:none;animation-timing-function:cubic-bezier(.33,0,.67,1)}16%{transform:scale(.97);animation-timing-function:cubic-bezier(.55,0,.9,.45)}100%{transform:scale(2.7)}}',
    '#it[data-b="3"] #it-atr{animation:it-trn .75s both}',
    '@keyframes it-trn{0%{transform:none;animation-timing-function:cubic-bezier(.33,0,.67,1)}16%{transform:translate(-1.16%,.83%);animation-timing-function:cubic-bezier(.55,0,.9,.45)}100%{transform:translate(34.77%,-24.97%)}}',
    '#it[data-b="3"] #it-adash{animation-duration:.15s}',
    '#it-sa{transition:opacity .2s linear .5s}',
    '#it[data-b="3"] #it-sa{opacity:0}',
    '#it[data-b="4"] #it-sa,#it[data-b="5"] #it-sa,#it[data-b="6"] #it-sa{opacity:0;transition:none}',
    '#it-fx{opacity:0;left:5.78%;top:-86.39%;width:134.38%;height:238.89%;background:radial-gradient(closest-side,#fff,rgba(255,246,228,.85) 30%,rgba(255,214,226,0))}',
    '#it[data-b="3"] #it-fx{animation:it-fx .95s cubic-bezier(.33,0,.67,1) .15s both}',
    '@keyframes it-fx{0%{opacity:0;transform:scale(.3)}48%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.5)}}',
    '#it-sb{opacity:0}',
    '#it[data-b="3"] #it-sb{animation:it-cw .45s ' + OUT + ' .5s both}',
    '#it[data-b="4"] #it-sb,#it[data-b="5"] #it-sb{opacity:1}',
    '#it-mv{transform-origin:50% 50%}',
    '#it[data-b="3"] #it-mv{animation:it-ch 1.6s cubic-bezier(.33,.75,.25,1) .5s both}',
    '@keyframes it-ch{from{transform:translate(112.5%,-72.78%) scale(1.2) rotate(-5deg)}to{transform:none}}',
    '#it-bg,#it-crs,#it-fsl,#it-sl1,#it-sl2,#it-sl3{transform-origin:' + CORE + '}',
    '#it[data-b="3"] #it-bg{animation:it-bgp 1.6s cubic-bezier(.33,.75,.25,1) .5s both}',
    '@keyframes it-bgp{from{transform:translate(21.88%,-13.89%) scale(1.12) rotate(-2deg)}to{transform:none}}',
    '#it[data-b="3"] #it-neb,#it[data-b="3"] #it-crw2{animation:it-cw .8s ' + OUT + ' 1.15s both}',
    '@keyframes it-cw{from{opacity:0}to{opacity:1}}',
    '#it-pt,#it-sk{opacity:0;transition:opacity .9s ' + OUT + '}',
    '#it[data-b="3"] #it-pt,#it[data-b="3"] #it-sk{opacity:1;transition:opacity .2s .5s}',
    '#it[data-b="4"] #it-sk{opacity:.35}',

    /* beat 5: ancang-ancang, kereta jatuh ke belakang, lapisan dengan kecepatan berbeda, inti membesar, putih */
    '#it[data-b="5"] #it-mv{animation:it-out 1s both}',
    '@keyframes it-out{0%{transform:none;animation-timing-function:cubic-bezier(.33,0,.67,1)}14%{transform:translate(-1.25%,1.11%);animation-timing-function:cubic-bezier(.55,0,.9,.4)}100%{transform:translate(-84.38%,91.67%) scale(1.7)}}',
    '#it[data-b="5"] #it-crs{animation:it-crx 1.1s both}',
    '@keyframes it-crx{0%{transform:none;animation-timing-function:cubic-bezier(.33,0,.67,1)}14%{transform:scale(.93);animation-timing-function:cubic-bezier(.7,0,.84,0)}100%{transform:scale(7)}}',
    '#it[data-b="5"] #it-bg{transform:scale(2.4);transition:transform 1s cubic-bezier(.7,0,.84,0) .14s}',
    '#it[data-b="5"] #it-fsl{transform:scale(5);opacity:0;transition:transform 1s cubic-bezier(.6,0,.84,0) .14s,opacity .3s linear .8s}',
    '#it[data-b="5"] #it-pt{opacity:0;transition:opacity .2s}',
    '#it-sl1,#it-sl2,#it-sl3{opacity:0}',
    '#it[data-b="5"] #it-sl1{animation:it-sl .85s cubic-bezier(.55,0,.84,0) .16s both}',
    '#it[data-b="5"] #it-sl2{animation:it-sl .85s cubic-bezier(.55,0,.84,0) .3s both}',
    '#it[data-b="5"] #it-sl3{animation:it-sl .8s cubic-bezier(.55,0,.84,0) .44s both}',
    '@keyframes it-sl{0%{opacity:0;transform:scale(.3)}30%{opacity:.9}100%{opacity:.2;transform:scale(3.8)}}',
    '#it-wh{opacity:0;background:#fff}',
    '#it[data-b="5"] #it-wh{opacity:1;transition:opacity .4s cubic-bezier(.7,0,.84,0) .75s}',
    '#it[data-b="6"] #it-wh{opacity:0;transition:opacity .6s ' + OUT + '}',

    '@media (prefers-reduced-motion:reduce){#it *{animation:none!important}#it[data-b="3"] #it-sb{opacity:1}#it[data-b="5"] #it-bg,#it[data-b="5"] #it-fsl{transform:none;transition:none}#it[data-b="5"] #it-wh{transition:opacity .3s}}',
    '@media print{#it{display:none}}'
  ].join('\n');

  var sv = function (id, body, cls) {
    return '<svg class="ly' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + ' viewBox="0 0 640 360" preserveAspectRatio="none" aria-hidden="true">' + body + '</svg>';
  };
  var dv = function (id, inner) { return '<div class="ly" id="' + id + '">' + inner + '</div>'; };

  function stars(n, maxY) {
    var h = '';
    for (var i = 0; i < n; i++) h += '<circle cx="' + (i * 137) % 640 + '" cy="' + (i * 59) % maxY + '" r="' + (0.5 + (i % 3) * 0.45) + '" opacity="' + (0.3 + (i % 4) * 0.14) + '"/>';
    return h;
  }
  /* isi yang diulang sejauh -V supaya lapisan yang bergeser sejauh V bisa berulang tanpa lompatan */
  function tile(fn, vx, vy) { return fn(0, 0) + fn(-vx, -vy); }

  var RAIL = 'translate(-30 352) rotate(-22)';

  function sceneA() {
    var i, pd = '', tr = '';
    for (i = 0; i < 22; i++) { var px = 235 + (i * 47) % 200, py = 62 + (i * 31) % 180; pd += '<rect x="' + (px - 5) + '" y="' + (py - 2) + '" width="10" height="3.5" rx="1.75" fill="' + C[i % 6] + '" transform="rotate(' + i * 41 + ' ' + px + ' ' + py + ')" opacity=".85"/>'; }
    var belt = function (ox, oy) {
      var s = '';
      for (var i = 0; i < 90; i++) {
        var x = 200 + (i * 53) % 640 + ox, y = 210 + (i * 29) % 150 + oy, k = i % 5;
        s += k < 2 ? '<path d="M' + x + ' ' + y + 'l' + (5 + k * 3) + ' -2 3 ' + (5 + k * 2) + ' -' + (7 + k * 2) + ' 3z" fill="#6b3a24" opacity=".9"/>'
          : '<rect x="' + x + '" y="' + y + '" width="' + (7 + k) + '" height="3" rx="1.5" fill="' + C[i % 6] + '" transform="rotate(' + i * 37 + ' ' + x + ' ' + y + ')" opacity="' + (0.5 + (i % 3) * 0.2) + '"/>';
      }
      return s;
    };
    var car = function (x, w, c) {
      var s = '<path d="M' + x + ' -2V-26q0-8 8-10q' + (w / 2 - 8) + '-10 ' + (w - 16) + ' 0q8 2 8 10V-2z" fill="#f3d9a6" stroke="#8a5328" stroke-width="3" stroke-linejoin="round"/><rect x="' + (x + 3) + '" y="-17" width="' + (w - 6) + '" height="7" fill="' + c + '"/>'
        + '<path d="M' + (x + 4) + ' -10q6 5 10 0t10 2 10-2 10 3" stroke="' + c + '" stroke-width="3" fill="none"/>';
      for (var j = 0; j < 3; j++) s += '<rect x="' + (x + 8 + j * 20) + '" y="-30" width="11" height="8" rx="2" fill="#fff1dc"/>';
      return s + '<rect x="' + (x + w) + '" y="-12" width="6" height="4" fill="#3b1a0d"/>';
    };
    var F = ['#f7a3b6', '#b9dfa0', '#fff1dc', '#f7bd80', '#f7a3b6', '#c58b5f'];
    for (i = 0; i < 6; i++) tr += car(i * 80, 74, F[i]);
    tr += '<path d="M482 -2V-30q0-10 10-12h30q10 0 16 6l22 20q4 4 4 9V-2z" fill="#f3d9a6" stroke="#8a5328" stroke-width="3" stroke-linejoin="round"/>'
      + '<rect x="496" y="-36" width="18" height="12" rx="3" fill="#fff1dc"/><rect x="485" y="-17" width="70" height="7" fill="#e35b6f"/>'
      + '<path d="M500 -42v-10h10v10" fill="#e35b6f" stroke="#8a5328" stroke-width="2"/>'
      + '<circle cx="548" cy="-30" r="38" fill="url(#it-hlA)"/><path d="M520 -30H640M548 -44V-16" stroke="#fff6d8" stroke-width="1.5" opacity=".8"/>';

    var bg = '<rect x="-200" y="-200" width="1040" height="760" fill="url(#it-sky)"/>'
      + '<g fill="#fff1dc">' + stars(110, 260) + '</g>'
      + '<circle cx="330" cy="150" r="108" fill="url(#it-pl)"/>'
      + '<g clip-path="url(#it-pc)"><path d="M222 196q40 26 80 6t70 10 70-8v80H222z" fill="#c95a74" opacity=".35"/>' + pd + '<path d="M240 90q30-18 70-6M300 230q40 8 80-14" stroke="#fff1dc" stroke-width="2" fill="none" opacity=".35"/></g>'
      + '<g transform="rotate(-22 320 260)"><rect x="-120" y="250" width="900" height="160" fill="url(#it-bt)"/></g>';
    var rail = '<g transform="' + RAIL + '"><path d="M-300 6H900" stroke="#e35b6f" stroke-width="16" opacity=".18"/><path d="M-300 4H900" stroke="#f7a3b6" stroke-width="6" opacity=".5"/></g>';
    var dash = '<g transform="' + RAIL + '"><path d="M-400 3H900" stroke="#ffe9a8" stroke-width="2.5" stroke-dasharray="40 20"/></g>';

    return dv('it-sa', dv('it-Ac',
      sv('', bg)
      + sv('it-abelt', tile(belt, -120, 48))
      + sv('', rail)
      + sv('it-adash', dash)
      + sv('it-atr', '<g transform="' + RAIL + '">' + tr + '</g>')));
  }

  var LOCO = 'translate(-176 496) rotate(-20) scale(1.45)';

  function sceneB() {
    var big = function (x0, fill) {
      var s = '<rect x="' + (x0 + 270) + '" y="-36" width="26" height="10" fill="#8a5328"/>'
        + '<g fill="#5a2e1c" stroke="#2e1509" stroke-width="3"><circle cx="' + (x0 + 50) + '" cy="3" r="13"/><circle cx="' + (x0 + 110) + '" cy="3" r="13"/><circle cx="' + (x0 + 190) + '" cy="3" r="13"/><circle cx="' + (x0 + 250) + '" cy="3" r="13"/></g>'
        + '<path d="M' + x0 + ' -22H' + (x0 + 280) + 'V-8Q' + (x0 + 280) + ' 0 ' + (x0 + 272) + ' 0H' + (x0 + 8) + 'Q' + x0 + ' 0 ' + x0 + ' -8Z" fill="#f3d9a6" stroke="#8a5328" stroke-width="3"/>'
        + '<rect x="' + x0 + '" y="-46" width="280" height="24" fill="' + fill + '" stroke="#8a5328" stroke-width="3"/>'
        + '<path d="M' + x0 + ' -46V-80Q' + x0 + ' -104 ' + (x0 + 24) + ' -104H' + (x0 + 256) + 'Q' + (x0 + 280) + ' -104 ' + (x0 + 280) + ' -80V-46Z" fill="#f3d9a6" stroke="#8a5328" stroke-width="3" stroke-linejoin="round"/>';
      for (var j = 0; j < 4; j++) s += '<rect x="' + (x0 + 22 + j * 62) + '" y="-90" width="48" height="30" rx="10" fill="#fff1dc" stroke="#8a5328" stroke-width="3"/>';
      return s + '<path d="M' + (x0 + 14) + ' -96Q' + (x0 + 60) + ' -101 ' + (x0 + 110) + ' -99" stroke="#fff6dc" stroke-width="4" stroke-linecap="round" fill="none" opacity=".6"/>';
    };
    var sk = '';
    [52, 132, 262, 342, 380, -50, -110, -190, -250].forEach(function (wx, i) {
      for (var k = 0; k < 3; k++) {
        var l = 30 + ((i * 7 + k * 13) % 40), dy = 4 + k * 4;
        sk += '<line x1="' + wx + '" y1="14" x2="' + (wx - l) + '" y2="' + (14 + dy) + '" stroke="' + (k % 2 ? '#ffe9a8' : '#ffc46b') + '" stroke-width="' + (2.2 - k * 0.5) + '" stroke-linecap="round" opacity="' + (k === 1 ? 0.6 : 1) + '"/>';
      }
    });
    var petals = function (seed) {
      return function (ox, oy) {
        var s = '';
        for (var i = 0; i < 18; i++) {
          var j = i + seed * 18, x = (j * 113) % 700 + ox, y = (j * 61) % 400 - 20 + oy, r = 5 + (j % 4) * 3;
          s += '<ellipse cx="' + x + '" cy="' + y + '" rx="' + f1(r * 1.8) + '" ry="' + f1(r * 0.7) + '" fill="' + ['#f7a3b6', '#fff1dc', '#d9a3f0', '#ffc9d9'][j % 4] + '" opacity="' + (0.55 + (j % 3) * 0.15).toFixed(2) + '" transform="rotate(-20 ' + x + ' ' + y + ')"/>';
        }
        return s;
      };
    };
    var sprinkles = function (seed) {
      return function (ox, oy) {
        var s = '';
        for (var i = 0; i < 30; i++) {
          var j = i + seed * 30, x = (j * 97) % 700 - 30 + ox, y = (j * 53) % 380 - 10 + oy, nr = j % 3 === 0, w = nr ? 12 : 6, t = nr ? 4 : 2.2;
          s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + t + '" rx="' + t / 2 + '" fill="' + C[j % 6] + '" transform="rotate(' + (j * 47) % 180 + ' ' + (x + w / 2) + ' ' + (y + t / 2) + ')" opacity="' + (nr ? 0.95 : 0.6) + '"/>';
        }
        return s;
      };
    };
    var sp = '';
    [[30, -98], [78, -100], [168, -100], [236, -97], [330, -94], [344, -76], [358, -66], [24, -62], [240, -70], [300, -66]].forEach(function (p, i) {
      sp += '<rect x="' + p[0] + '" y="' + p[1] + '" width="8" height="3" rx="1.5" fill="' + C[i % 6] + '" transform="rotate(' + i * 37 + ' ' + (p[0] + 4) + ' ' + (p[1] + 1.5) + ')"/>';
    });
    var loco = '<g transform="' + LOCO + '">'
      + big(-604, '#b9dfa0') + big(-302, '#fff1dc')
      + '<g fill="#5a2e1c" stroke="#2e1509" stroke-width="3"><circle cx="52" cy="3" r="13"/><circle cx="132" cy="3" r="13"/><circle cx="262" cy="3" r="13"/><circle cx="342" cy="3" r="13"/></g>'
      + '<g fill="none" stroke="#a9744a" stroke-width="2"><circle cx="52" cy="3" r="6"/><circle cx="132" cy="3" r="6"/><circle cx="262" cy="3" r="6"/><circle cx="342" cy="3" r="6"/></g>'
      + '<path d="M0 -22H376Q388 -22 388 -10Q388 0 376 0H12Q0 0 0 -12Z" fill="#f3d9a6" stroke="#8a5328" stroke-width="3" stroke-linejoin="round"/>'
      + '<rect x="2" y="-46" width="384" height="24" fill="#f7a3b6" stroke="#8a5328" stroke-width="3"/><rect x="8" y="-42" width="372" height="4" rx="2" fill="#fff" opacity=".35"/>'
      + '<g fill="#f7a3b6" stroke="#8a5328" stroke-width="2.5"><rect x="38" y="-26" width="15" height="17" rx="7.5"/><rect x="118" y="-26" width="15" height="12" rx="6"/><rect x="226" y="-26" width="15" height="19" rx="7.5"/><rect x="316" y="-26" width="15" height="13" rx="6.5"/></g>'
      + '<path d="M0 -46V-66Q0 -108 46 -108H292Q350 -108 374 -72Q388 -58 388 -46Z" fill="#f3d9a6" stroke="#8a5328" stroke-width="3" stroke-linejoin="round"/>'
      + '<path d="M14 -98Q30 -103 50 -102" stroke="#fff6dc" stroke-width="4" stroke-linecap="round" fill="none" opacity=".7"/>'
      + '<g fill="#fff1dc" stroke="#8a5328" stroke-width="3"><rect x="52" y="-90" width="76" height="34" rx="12"/><rect x="148" y="-90" width="76" height="34" rx="12"/></g>'
      + sp
      + '<g stroke="#8a5328" stroke-width="2.5" fill="#f7a3b6" stroke-linejoin="round"><ellipse cx="290" cy="-110" rx="27" ry="9"/><ellipse cx="290" cy="-122" rx="20" ry="8"/><ellipse cx="290" cy="-133" rx="12" ry="7"/><path d="M286 -139Q290 -152 296 -140Z"/></g>'
      + '<circle cx="382" cy="-60" r="15" fill="#fff6d8" stroke="#8a5328" stroke-width="4"/><circle cx="382" cy="-60" r="7" fill="#fff"/>'
      + '</g>'
      + '<circle cx="315" cy="225" r="46" fill="url(#it-hlB)"/><circle cx="315" cy="225" r="30" fill="none" stroke="#fff6d8" stroke-width="1.5" opacity=".35"/>';
    var core = '<circle cx="470" cy="92" r="210" fill="url(#it-core)"/>'
      + '<circle cx="470" cy="92" r="52" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.5"/><circle cx="470" cy="92" r="96" fill="none" stroke="#ffc0d4" stroke-opacity=".16" stroke-width="1.5"/>'
      + '<path d="M470 8L475 92L470 176L465 92Z" fill="#fff" opacity=".55"/><path d="M386 92L470 87L554 92L470 97Z" fill="#fff" opacity=".55"/><ellipse cx="470" cy="92" rx="190" ry="2.6" fill="#fff" opacity=".5"/>';

    return dv('it-sb',
      dv('it-bg',
        sv('', '<rect x="-500" y="-500" width="1640" height="1360" fill="url(#it-neb0)"/>')
        + sv('it-neb', '<rect x="-500" y="-500" width="1640" height="1360" fill="url(#it-neb)"/>')
        + sv('', '<g fill="#fff1dc">' + stars(90, 300) + '</g>'))
      + dv('it-crw2', dv('it-crs', sv('it-cr', core)))
      + dv('it-fsl', sv('it-d1', tile(sprinkles(0), -640, 233)) + sv('it-d2', tile(sprinkles(1), -640, 233)))
      + dv('it-mv', dv('it-lo', sv('', loco) + dv('it-sk', sv('it-skf', '<g transform="' + LOCO + '">' + sk + '</g>'))))
      + dv('it-pt', sv('it-p1', tile(petals(0), -640, 233)) + sv('it-p2', tile(petals(1), -640, 233)))
      + sv('', '<rect x="-200" y="-200" width="1040" height="760" fill="url(#it-vg)"/>'));
  }

  /* lapisan paling atas: kilat penutup potongan, garis hyperspace tiga gelombang, layar putih */
  function sceneW() {
    var h = '<div class="rg" id="it-fx"></div>';
    for (var g = 1; g <= 3; g++) {
      var sl = '';
      for (var i = 0; i < 40; i++) {
        var a = (i * 137.5 + g * 41) * Math.PI / 180, r1 = 18 + ((i + g * 7) * 29) % 80, r2 = r1 + 50 + ((i + g) * 53) % 190;
        sl += '<line x1="' + f1(470 + Math.cos(a) * r1) + '" y1="' + f1(92 + Math.sin(a) * r1) + '" x2="' + f1(470 + Math.cos(a) * r2) + '" y2="' + f1(92 + Math.sin(a) * r2) + '" stroke="' + ((i + g) % 4 ? '#fff6d8' : C[(i + g) % 6]) + '" stroke-width="' + (0.8 + ((i + g) % 3) * 0.7).toFixed(1) + '" stroke-linecap="round" opacity=".85"/>';
      }
      h += sv('it-sl' + g, sl);
    }
    return h + '<div class="ly" id="it-wh"></div>';
  }

  var DEFS = '<defs>'
    + '<radialGradient id="it-sky" cx="70%" cy="70%" r="80%"><stop offset="0" stop-color="#4a1f2a"/><stop offset=".55" stop-color="#26100b"/><stop offset="1" stop-color="#140805"/></radialGradient>'
    + '<radialGradient id="it-pl" cx="38%" cy="32%" r="70%"><stop offset="0" stop-color="#ffd0dc"/><stop offset=".6" stop-color="#f08aa2"/><stop offset="1" stop-color="#a8455c"/></radialGradient>'
    + '<radialGradient id="it-hlA"><stop offset="0" stop-color="#fff6d8"/><stop offset=".25" stop-color="#ffd98a" stop-opacity=".8"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>'
    + '<linearGradient id="it-bt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a3a4c" stop-opacity="0"/><stop offset=".5" stop-color="#7a3a4c" stop-opacity=".75"/><stop offset="1" stop-color="#3b1a20" stop-opacity=".9"/></linearGradient>'
    + '<clipPath id="it-pc"><circle cx="330" cy="150" r="108"/></clipPath>'
    + '<radialGradient id="it-neb" cx="470" cy="92" r="560" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff4dc"/><stop offset=".07" stop-color="#ffc9d9"/><stop offset=".22" stop-color="#d0587f"/><stop offset=".46" stop-color="#6a2f58"/><stop offset=".75" stop-color="#2b1230"/><stop offset="1" stop-color="#140805"/></radialGradient>'
    + '<radialGradient id="it-neb0" cx="470" cy="92" r="560" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7a3a68"/><stop offset=".5" stop-color="#3a1a3e"/><stop offset="1" stop-color="#140805"/></radialGradient>'
    + '<radialGradient id="it-core"><stop offset="0" stop-color="#fff"/><stop offset=".15" stop-color="#fff4d8" stop-opacity=".95"/><stop offset=".45" stop-color="#ffc0d4" stop-opacity=".4"/><stop offset="1" stop-color="#ffc0d4" stop-opacity="0"/></radialGradient>'
    + '<radialGradient id="it-hlB"><stop offset="0" stop-color="#fffbe8"/><stop offset=".3" stop-color="#ffd98a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>'
    + '<radialGradient id="it-vg" cx=".5" cy=".4" r=".8"><stop offset=".55" stop-color="#140805" stop-opacity="0"/><stop offset="1" stop-color="#140805" stop-opacity=".7"/></radialGradient>'
    + '</defs>';

  var HUD = '<div class="lg"><b>Brread!</b><i>Express</i></div>'
    + '<div class="ui">'
    + '<div class="tz"><span></span>Selamat datang, Kelompok 6!</div>'
    + '<div class="go"><b>Mulai presentasi</b><span>Kelompok 6 · S1SI-KJ-23-03</span></div>'
    + '<div class="mn">'
    + '<button type="button" data-a="fs"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2 7V2h5M18 7V2h-5M2 13v5h5M18 13v5h-5"/></svg>Layar penuh</button>'
    + '<button type="button" data-a="skip"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3l10 7-10 7zM17 3v14"/></svg>Lewati</button>'
    + '</div>'
    + '<div class="vr">BRREAD-EXPRESS/1.0 · Kewirausahaan</div>'
    + '</div>'
    + '<div class="ck"><span>Klik untuk mulai</span></div>';

  window.__intro = function () {
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);

    var el = document.createElement('div');
    el.id = 'it';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Intro Brread! Express. Tekan Enter untuk lanjut, Esc untuk lewati.');
    el.dataset.b = '1';
    el.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' + DEFS + '</svg>'
      + '<div class="st">' + sceneA() + sceneB() + sceneW() + '</div>' + HUD;
    document.body.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('on'); });

    var T = 0, closed = false;
    var DUR = { 1: 2400, 3: 2150, 5: 1300 };
    var go = function (n) {
      clearTimeout(T);
      el.dataset.b = String(n);
      if (DUR[n]) T = setTimeout(function () { go(n + 1); }, DUR[n]);
      if (n === 6) T = setTimeout(close, 650);
    };
    var close = function () {
      if (closed) return;
      closed = true;
      clearTimeout(T);
      removeEventListener('keydown', key, true);
      if (el.parentNode) el.parentNode.removeChild(el);
      if (st.parentNode) st.parentNode.removeChild(st);
    };
    var skip = function () {
      clearTimeout(T);
      el.style.transition = 'opacity .2s ' + OUT;
      el.style.opacity = '0';
      el.style.pointerEvents = 'none';
      T = setTimeout(close, 220);
    };
    var next = function () {
      var b = +el.dataset.b;
      if (b === 1) go(2); else if (b === 2) go(3); else if (b === 4) go(5);
    };

    el.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('button[data-a]');
      if (btn) {
        e.stopPropagation();
        if (btn.dataset.a === 'skip') skip();
        else if (document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () {});
        return;
      }
      next();
    });
    ['touchstart', 'touchend', 'wheel'].forEach(function (t) { el.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });

    /* tahan tombol keyboard selama intro supaya slide di belakang tidak ikut bergeser */
    var key = function (e) {
      if (closed) return;
      if (e.key === 'Escape') skip();
      else if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight' || e.key === 'PageDown') next();
      else if (e.key === 'f' || e.key === 'F') return;
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    addEventListener('keydown', key, true);

    go(1);
  };
})();
