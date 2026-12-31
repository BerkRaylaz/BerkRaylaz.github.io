// Home: photos of the work travel slowly round the name. Pointing at one stops the ring and shows what it is.
(function () {
  var box = document.getElementById('orbit'); if (!box) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var cards = [].slice.call(box.querySelectorAll('.oc')), N = cards.length, TURN = 95; // seconds for one round
  var W, H, cx, cy, rx, ry, k, table, turn = 0, speed = 1, held = null, paused = false, last = 0, born = 0, raf = 0, seen = true;

  function measure() {
    W = box.clientWidth; H = box.clientHeight;
    var small = W <= 680, top = small ? 80 : 88;
    k = small ? Math.min(W / 390, H / 800) * 0.5 : Math.min(W / (W < 1100 && H > W ? 1400 : 1920), H / 1000) * 0.9;
    cx = W / 2; cy = (top + H) / 2;
    ry = (H - top) / 2 - 130 * k - 10; rx = small ? W * 0.68 : Math.min(W / 2 - 165 * k - 16, H * 0.86);
    table = [0]; // even spacing along the ellipse
    for (var i = 1, px = rx, py = 0; i <= 360; i++) {
      var a = i / 180 * Math.PI, x = rx * Math.cos(a), y = ry * Math.sin(a);
      table[i] = table[i - 1] + Math.hypot(x - px, y - py); px = x; py = y;
    }
    var frame = box.classList.contains('boxed') ? (small ? 4 : 6) : 0;
    cards.forEach(function (c) {
      c.style.width = (c.dataset.w * k + 2 * frame).toFixed(1) + 'px'; c.style.height = (c.dataset.h * k + 2 * frame).toFixed(1) + 'px';
      c.style.setProperty('--ph', (c.dataset.h * k).toFixed(1) + 'px');
      c.classList.toggle('sm', c.dataset.w * k < 135);
      c.style.setProperty('--back', -c.dataset.r + 'deg');
    });
  }
  function angle(part) { // 0..1 of the way round -> angle
    var want = (part - Math.floor(part)) * table[360], lo = 0, hi = 360;
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (table[m] <= want) lo = m; else hi = m; }
    return (lo + (want - table[lo]) / (table[hi] - table[lo])) / 180 * Math.PI;
  }
  function place(age) {
    cards.forEach(function (c, i) {
      var t = Math.max(0, Math.min(1, (age - i * 0.055) / 1.15)), out = calm ? 1 : 1 - Math.pow(1 - t, 4);
      var a = angle(turn + i / N - 0.44) , y = Math.sin(a), s = (0.94 + 0.14 * y) * (0.4 + 0.6 * out);
      var X = cx + rx * Math.cos(a) * out, Y = cy + ry * y * out;
      c.style.transform = 'translate3d(' + X.toFixed(2) + 'px,' + Y.toFixed(2) + 'px,0) translate(-50%,-50%) rotate(' + (c.dataset.r * out).toFixed(2) + 'deg) scale(' + s.toFixed(4) + ')';
      c.style.zIndex = c === held ? 70 : out < 1 ? 5 + i : 10 + Math.round((y + 1) * 15);
    });
  }
  function tick(now) {
    raf = 0; if (!born) born = last = now;
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    speed += ((held || paused ? 0 : 1) - speed) * Math.min(1, dt * 5);
    turn += dt * speed / TURN;
    place((now - born) / 1000);
    if (seen && !document.hidden) raf = requestAnimationFrame(tick);
  }
  function wake() { if (!raf && !calm && born) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function hold(c) {
    if (held) held.classList.remove('on');
    held = c;
    if (c) { // keep the enlarged photo and its caption between the menu and the lower edge
      var r = c.getBoundingClientRect(), t = c.querySelector('.oc-c'), z = W <= 680 ? 1.45 : 1.24, mid = r.top + r.height / 2;
      var up = mid - c.offsetHeight / 2 * z - 90, down = innerHeight - 12 - (mid + (c.offsetHeight / 2 + (t ? t.scrollHeight : 0)) * z);
      c.style.setProperty('--lift', (down < 0 ? down : up < 0 ? -up : 0).toFixed(1) + 'px');
      c.classList.add('on');
    }
    wake();
  }

  measure();
  addEventListener('resize', function () { measure(); if (calm) place(9); });
  cards.forEach(function (c) {
    if (mouse) { c.addEventListener('pointerenter', function () { hold(c); }); c.addEventListener('pointerleave', function () { hold(null); }); }
    c.addEventListener('focus', function () { if (c.matches(':focus-visible')) hold(c); });
    c.addEventListener('blur', function () { hold(null); });
    // touch: the first tap shows what the photo is, the second one opens it
    if (!mouse) c.addEventListener('click', function (e) { if (held !== c) { e.preventDefault(); hold(c); } });
    c.addEventListener('dragstart', function (e) { e.preventDefault(); });
  });
  if (!mouse) document.addEventListener('click', function (e) { if (held && !held.contains(e.target)) hold(null); });
  var pause = box.querySelector('.or-pause');
  pause.addEventListener('click', function () {
    paused = !paused; pause.setAttribute('aria-pressed', paused);
    pause.querySelector('path').setAttribute('d', paused ? 'M9 6.5v11l8.5-5.5z' : 'M9 7v10M15 7v10');
  });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen) wake(); }).observe(box);
  document.addEventListener('visibilitychange', wake);

  function start() { box.classList.add('ready'); if (calm) place(9); else { place(0); raf = requestAnimationFrame(tick); } }
  if (window.wipeCovered) document.addEventListener('wipe:open', start, { once: true }); else start();

  // boxed version: a coloured stretch of the frame follows the mouse round the box
  if (box.classList.contains('boxed')) cards.forEach(function (c) {
    var inn = c.querySelector('.oc-in'), NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), r = document.createElementNS(NS, 'rect');
    s.setAttribute('class', 'oc-edge'); s.setAttribute('aria-hidden', 'true'); r.setAttribute('pathLength', '100'); r.setAttribute('rx', '15'); r.setAttribute('width', '100%'); r.setAttribute('height', '100%');
    s.appendChild(r); inn.appendChild(s);
    var REST = 25, at = REST; // per cent of the way round, clockwise from the top left corner
    function to(p) { at += ((p - at) % 100 + 150) % 100 - 50; r.style.strokeDashoffset = (13 - at).toFixed(2); }
    to(REST);
    if (!mouse) return;
    c.addEventListener('pointermove', function (e) {
      var b = c.getBoundingClientRect(), w = b.width, h = b.height, x = e.clientX - b.left - w / 2, y = e.clientY - b.top - h / 2;
      if (!x && !y) return;
      var q = Math.min(w / 2 / (Math.abs(x) || 1e-6), h / 2 / (Math.abs(y) || 1e-6)); x = x * q + w / 2; y = y * q + h / 2; // nearest place on the frame
      var d = y < 1 ? x : x > w - 1 ? w + y : y > h - 1 ? w + h + (w - x) : 2 * w + h + (h - y);
      to(d / (2 * (w + h)) * 100);
    });
    c.addEventListener('pointerleave', function () { to(REST); });
  });
})();
