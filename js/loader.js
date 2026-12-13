/* Layar pemuatan Brread! Express: progres mengikuti pemuatan aplikasi dan aset. */
(function () {
  var L = document.getElementById('ld');
  if (!L) return;
  var $ = function (id) { return document.getElementById(id); };
  var C = ['#e35b6f', '#f7bd80', '#f7a3b6', '#8fc7e8', '#b9dfa0', '#fff1dc'];
  var h = '', i;

  for (i = 0; i < 70; i++) h += '<circle class="' + (i % 3 ? '' : 'ld-tw') + '" style="animation-delay:-' + (i % 5) + 's" cx="' + (i * 137) % 640 + '" cy="' + (i * 59) % 260 + '" r="' + (0.6 + (i % 3) * 0.5) + '" opacity="' + (0.35 + (i % 4) * 0.15) + '"/>';
  $('ld-stars').innerHTML = h;

  h = '';
  for (i = 0; i < 22; i++) {
    var px = 235 + (i * 47) % 200, py = 62 + (i * 31) % 180;
    h += '<rect x="' + (px - 5) + '" y="' + (py - 2) + '" width="10" height="3.5" rx="1.75" fill="' + C[i % 6] + '" transform="rotate(' + i * 41 + ' ' + px + ' ' + py + ')" opacity=".85"/>';
  }
  $('ld-pdots').innerHTML = h;

  h = '';
  for (i = 0; i < 90; i++) {
    var x = 200 + (i * 53) % 640, y = 210 + (i * 29) % 150, k = i % 5;
    h += k < 2
      ? '<path d="M' + x + ' ' + y + 'l' + (5 + k * 3) + ' -2 3 ' + (5 + k * 2) + ' -' + (7 + k * 2) + ' 3z" fill="#6b3a24" opacity=".9"/>'
      : '<rect x="' + x + '" y="' + y + '" width="' + (7 + k) + '" height="3" rx="1.5" fill="' + C[i % 6] + '" transform="rotate(' + i * 37 + ' ' + x + ' ' + y + ')" opacity="' + (0.5 + (i % 3) * 0.2) + '"/>';
  }
  $('ld-belt').innerHTML = h;

  var car = function (x, w, f) {
    var s = '<path d="M' + x + ' -2V-26q0-8 8-10q' + (w / 2 - 8) + '-10 ' + (w - 16) + ' 0q8 2 8 10V-2z" fill="#f3d9a6" stroke="#8a5328" stroke-width="3" stroke-linejoin="round"/>'
      + '<rect x="' + (x + 3) + '" y="-17" width="' + (w - 6) + '" height="7" fill="' + f + '"/>'
      + '<path d="M' + (x + 4) + ' -10q6 5 10 0t10 2 10-2 10 3" stroke="' + f + '" stroke-width="3" fill="none"/>';
    for (var j = 0; j < Math.floor(w / 20); j++) s += '<rect x="' + (x + 8 + j * 20) + '" y="-30" width="11" height="8" rx="2" fill="#fff1dc"/>';
    return s + '<rect x="' + (x + w) + '" y="-12" width="6" height="4" fill="#3b1a0d"/>';
  };
  var F = ['#f7a3b6', '#b9dfa0', '#fff1dc', '#f7bd80', '#f7a3b6', '#c58b5f'];
  h = '';
  for (i = 0; i < 6; i++) h += car(i * 80, 74, F[i]);
  h += '<path d="M482 -2V-30q0-10 10-12h30q10 0 16 6l22 20q4 4 4 9V-2z" fill="#f3d9a6" stroke="#8a5328" stroke-width="3" stroke-linejoin="round"/>'
    + '<rect x="496" y="-36" width="18" height="12" rx="3" fill="#fff1dc"/><rect x="485" y="-17" width="70" height="7" fill="#e35b6f"/>'
    + '<path d="M500 -42v-10h10v10" fill="#e35b6f" stroke="#8a5328" stroke-width="2"/>';
  $('ld-train').innerHTML = h;

  var TIPS = [
    'Next stop: perut kamu. Pegang es krimnya baik-baik.',
    'Rotinya empuk, es krimnya dingin. Gigit sebelum meleleh.',
    '71 porsi terjual dari target 42 porsi.',
    'Satu Brread! tidak pernah cukup. Tanya saja Irgi.'
  ];
  var tip = $('ld-tip'), ti = 0, failed = false;
  var tipT = setInterval(function () {
    if (failed) return;
    tip.style.opacity = 0;
    setTimeout(function () { ti = (ti + 1) % TIPS.length; tip.textContent = TIPS[ti]; tip.style.opacity = 1; }, 200);
  }, 2800);

  var bar = $('ld-bar'), pt = $('ld-pt'), p = 0, done = false, t0 = performance.now(), MIN = 1600;
  var st = { dom: document.readyState !== 'loading' ? 1 : 0, app: 0, load: document.readyState === 'complete' ? 1 : 0 };
  var set = function (v) { p = v; bar.style.transform = 'scaleX(' + v + ')'; pt.textContent = Math.round(v * 100) + '%'; };
  var check = function () {
    if (!st.app || !st.load || done) return;
    setTimeout(function () { done = true; }, Math.max(0, MIN - (performance.now() - t0)));
  };
  var finish = function () {
    clearInterval(tipT);
    if (window.__intro && window.__introWant && window.__introWant()) window.__intro();
    L.classList.add('out');
    setTimeout(function () { if (L.parentNode) L.parentNode.removeChild(L); }, 320);
  };
  var tick = function () {
    if (failed) return;
    var tg = done ? 1 : Math.min(0.12 + 0.18 * st.dom + 0.35 * st.app + 0.3 * st.load, 0.96);
    var np = p + (tg - p) * 0.08;
    if (tg - np < 0.002) np = tg;
    set(np);
    if (done && np >= 1) { finish(); return; }
    requestAnimationFrame(tick);
  };

  document.addEventListener('DOMContentLoaded', function () { st.dom = 1; });
  addEventListener('load', function () { st.load = 1; check(); });
  var root = document.getElementById('root');
  var mo = new MutationObserver(function () {
    if (!document.getElementById('boot')) { st.app = 1; mo.disconnect(); check(); }
  });
  mo.observe(root, { childList: true });

  window.__ldFail = function (msg) {
    failed = true;
    clearInterval(tipT);
    tip.textContent = msg;
    tip.style.opacity = 1;
    tip.style.color = '#f7a3b6';
  };
  tick();
})();
