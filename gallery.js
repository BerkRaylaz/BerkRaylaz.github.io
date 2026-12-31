// Photo viewer: opens from the tapped photo, swipes sideways, drags away to close.
// Springs always start from the value on screen, so any movement can be caught midway.
(function () {
  var lb = document.getElementById('lb');
  if (!lb || !lb.showModal) return;
  var stage = lb.querySelector('.lb-stage'), bg = lb.querySelector('.lb-bg'), cap = lb.querySelector('.lb-cap');
  var title = document.getElementById('lb-t'), count = document.getElementById('lb-n');
  var prev = lb.querySelector('.lb-p'), next = lb.querySelector('.lb-s'), x = lb.querySelector('.lb-x');
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var GAP = 24, groups = {}, set = [], imgs = [], cur = 0, W = 0, H = 0, closing = false, raf = 0, last = 0;

  document.querySelectorAll('.zoom').forEach(function (z) {
    var g = groups[z.dataset.g] = groups[z.dataset.g] || [];
    var i = g.push(z) - 1;
    z.addEventListener('click', function () { open(g, i); });
  });

  // damping 1 = no overshoot; response = how fast it settles, in seconds
  function spring(response) { return { v: 0, vel: 0, to: 0, held: false, damp: 1, w: 2 * Math.PI / response }; }
  var t = spring(0.36);   // 0 = small photo on the page, 1 = full screen
  var pos = spring(0.38); // sideways position in px
  var y = spring(0.34);   // drag towards closing

  function step(s, dt, eps) {
    if (s.held) return false;
    if (calm.matches) { s.v = s.to; s.vel = 0; return false; }
    for (var n = 0; n < 4; n++) {
      var h = dt / 4;
      s.vel += (-s.w * s.w * (s.v - s.to) - 2 * s.damp * s.w * s.vel) * h;
      s.v += s.vel * h;
    }
    if (Math.abs(s.v - s.to) < eps && Math.abs(s.vel) < eps * 20) { s.v = s.to; s.vel = 0; return false; }
    return true;
  }
  function run() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function tick(now) {
    raf = 0;
    var dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000)); last = now;
    var a = step(t, dt, 0.001), b = step(pos, dt, 0.3), c = step(y, dt, 0.3);
    draw();
    if (closing && !a && t.v === 0) return done();
    if (a || b || c) raf = requestAnimationFrame(tick);
  }

  function fit(z) {
    var i = z.querySelector('img'), r = i.getAttribute('width') / i.getAttribute('height');
    var mw = W >= 900 ? W - 176 : W, mh = H - 144;
    var w = Math.min(mw, mh * r, i.getAttribute('width') * 1.3);
    return { w: w, h: w / r, x: (W - w) / 2, y: (H - w / r) / 2 };
  }
  function draw() {
    var p = Math.max(0, Math.min(1, t.v));
    var fade = Math.max(0, 1 - Math.abs(y.v) / (H * 0.6));
    bg.style.opacity = p * fade;
    cap.style.opacity = p * (fade < 1 ? Math.max(0, fade * 3 - 2) : 1);
    var deep = !calm.matches;
    imgs.forEach(function (im, i) {
      var f = im.f, off = i * (W + GAP) - pos.v, rel = off / (W + GAP), n = Math.min(1, Math.abs(rel));
      var dx = off, k = 1, op = deep ? 1 : +(i === cur);
      if (deep && rel < 0) { dx = off * 0.18; k = 1 - 0.14 * n; op = 1 - n; }        // old photo sinks back
      im.style.opacity = op;
      im.style.zIndex = i;
      im.style.boxShadow = deep && rel > 0 && rel < 1 ? '0 12px 48px rgba(0,0,0,.28)' : '';
      if (i !== cur && (n >= 1 || p < 0.98)) { im.style.visibility = 'hidden'; return; }
      im.style.visibility = 'visible';
      if (i === cur) k *= 1 - Math.min(0.25, Math.abs(y.v) / H * 0.5);
      var fx = f.x + dx + f.w * (1 - k) / 2, fy = f.y + (i === cur ? y.v : 0) + f.h * (1 - k) / 2;
      if (i !== cur || p >= 1) { im.style.clipPath = ''; im.style.transform = 'translate(' + fx + 'px,' + fy + 'px) scale(' + k + ')'; return; }
      // match the cropped photo on the page: same scale, same crop
      var small = set[i].querySelector('img'), r = set[i].getBoundingClientRect(), b = small.getBoundingClientRect();
      var o = getComputedStyle(small).objectPosition.split(' '), s0 = Math.max(b.width / f.w, b.height / f.h);
      var left = b.left - (f.w * s0 - b.width) * parseFloat(o[0]) / 100, top = b.top - (f.h * s0 - b.height) * parseFloat(o[1]) / 100;
      var q = 1 - p, s = s0 * q + k * p;
      im.style.transform = 'translate(' + (left * q + fx * p) + 'px,' + (top * q + fy * p) + 'px) scale(' + s + ')';
      im.style.clipPath = 'inset(' + [r.top - top, left + f.w * s0 - r.right, top + f.h * s0 - r.bottom, r.left - left].map(function (n) { return Math.max(0, n / s0 * q) + 'px'; }).join(' ') + ' round ' + (16 / s0 * q + 8 * p) + 'px)';
    });
  }

  function measure() {
    W = lb.clientWidth; H = lb.clientHeight;
    imgs.forEach(function (im, i) { im.f = fit(set[i]); im.style.width = im.f.w + 'px'; im.style.height = im.f.h + 'px'; });
  }
  function show(i) {
    if (set[cur]) set[cur].style.opacity = '';
    cur = i;
    set[cur].style.opacity = 0;
    [cur, cur - 1, cur + 1].forEach(function (n) { if (imgs[n] && !imgs[n].src) imgs[n].src = set[n].querySelector('img').src; });
    var c = set[cur].parentNode.querySelector('figcaption');
    title.innerHTML = c.innerHTML;
    count.textContent = (cur + 1) + ' / ' + set.length;
    prev.disabled = cur === 0; next.disabled = cur === set.length - 1;
  }
  function open(g, i) {
    set = g; closing = false; stage.textContent = '';
    imgs = g.map(function (z) { var im = new Image(); im.alt = z.querySelector('img').alt; im.draggable = false; stage.appendChild(im); return im; });
    cur = i;
    lb.showModal(); document.documentElement.style.overflow = 'hidden';
    measure(); show(i);
    t.v = 0; t.vel = 0; t.to = 1; y.v = y.vel = y.to = 0; pos.v = pos.to = i * (W + GAP); pos.vel = 0;
    t.held = y.held = pos.held = false;
    draw(); run();
  }
  function go(i, vel) {
    i = Math.max(0, Math.min(set.length - 1, i));
    if (i !== cur) show(i);
    pos.to = i * (W + GAP); pos.vel = vel || 0; run();
  }
  function close() {
    if (closing) return;
    closing = true;
    var z = set[cur], strip = z.closest('.shots');
    if (strip && strip.scrollWidth > strip.clientWidth) strip.scrollLeft = z.parentNode.offsetLeft - strip.offsetLeft - 24;
    var r = z.getBoundingClientRect();
    if (r.bottom < 80 || r.top > H - 40) z.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    t.to = 0; pos.to = cur * (W + GAP); y.to = 0; run();
  }
  function done() {
    closing = false; set[cur].style.opacity = '';
    lb.close(); document.documentElement.style.overflow = '';
    set[cur].focus({ preventScroll: true });
    stage.textContent = ''; imgs = [];
  }

  // one finger: follow it 1:1, then hand its speed to the spring
  var d = null;
  function rubber(o) { return o * W * 0.55 / (W + 0.55 * Math.abs(o)); }
  function speed(k) {
    var h = d.h, b = h[h.length - 1], a = h[0];
    return b.t - a.t > 8 && performance.now() - b.t < 80 ? (b[k] - a[k]) / (b.t - a.t) * 1000 : 0;
  }
  function project(v) { return v / 1000 * 0.99 / (1 - 0.99); }
  stage.addEventListener('pointerdown', function (e) {
    if (d || e.button) return;
    stage.setPointerCapture(e.pointerId);
    if (closing) { closing = false; t.to = 1; run(); }
    d = { id: e.pointerId, x: e.clientX, y: e.clientY, p0: pos.v, y0: y.v, dir: '', h: [], moving: Math.abs(pos.v - pos.to) > 2 || Math.abs(y.v) > 2 || t.v < 0.9 };
    pos.held = y.held = true; pos.vel = y.vel = 0;
  });
  stage.addEventListener('pointermove', function (e) {
    if (!d || e.pointerId !== d.id) return;
    var dx = e.clientX - d.x, dy = e.clientY - d.y;
    d.h.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    while (d.h.length > 2 && d.h[d.h.length - 1].t - d.h[0].t > 90) d.h.shift();
    if (!d.dir) {
      if (Math.hypot(dx, dy) < 10) return;
      d.dir = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      d.x = e.clientX; d.y = e.clientY; return; // no jump when the direction locks
    }
    if (d.dir === 'x') {
      var v = d.p0 - dx, max = (set.length - 1) * (W + GAP);
      pos.v = v < 0 ? rubber(v) : v > max ? max + rubber(v - max) : v;
    } else y.v = d.y0 + dy;
    run();
  });
  function up(e) {
    if (!d || e.pointerId !== d.id) return;
    var g = d, vx = speedSafe('x'), vy = speedSafe('y');
    d = null; pos.held = y.held = false;
    if (g.dir === 'x') {
      var from = cur, to = Math.round((pos.v + project(-vx)) / (W + GAP));
      // a clear flick always turns one page, even if the last turn is still settling
      if (Math.abs(vx) > 350 && vx * (g.h[g.h.length - 1].x - g.x) > 0) to = from - Math.sign(vx);
      go(Math.max(from - 1, Math.min(from + 1, to)), -vx);
    } else if (g.dir === 'y') {
      if (e.type !== 'pointercancel' && Math.abs(y.v + project(vy)) > H * 0.22) close(); else { y.vel = vy; y.to = 0; }
      go(cur);
    } else {
      go(Math.round(pos.v / (W + GAP)));
      var f = imgs[cur].f, inside = e.clientX > f.x && e.clientX < f.x + f.w && e.clientY > f.y && e.clientY < f.y + f.h;
      if (e.type === 'pointerup' && !g.moving && !inside) close();
    }
    run();
    function speedSafe(k) { return d.h.length ? speed(k) : 0; }
  }
  stage.addEventListener('pointerup', up);
  stage.addEventListener('pointercancel', up);

  x.addEventListener('click', close);
  prev.addEventListener('click', function () { go(cur - 1, pos.vel); });
  next.addEventListener('click', function () { go(cur + 1, pos.vel); });
  lb.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
  lb.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') go(cur - 1, pos.vel);
    else if (e.key === 'ArrowRight') go(cur + 1, pos.vel);
  });
  addEventListener('resize', function () { if (lb.open) { measure(); pos.v = pos.to = cur * (W + GAP); draw(); } });

  // the page takes a slight tint from the photos of the event being read
  var tint = { uws: '#143a3a', ac: '#0b4551', rd: '#16423b', tj: '#123b42', hb: '#10394b', kp: '#1d4339' };
  var evs = document.querySelectorAll('.ev'), wait = 0;
  function paint() {
    var m = innerHeight * 0.55, c = '';
    evs.forEach(function (e) {
      var r = e.getBoundingClientRect();
      if (r.top < m && r.bottom > m * 0.6) c = tint[e.querySelector('.zoom').dataset.g];
    });
    if (c) document.body.style.setProperty('--bg', c); else document.body.style.removeProperty('--bg');
  }
  addEventListener('scroll', function () { if (!wait) wait = requestAnimationFrame(function () { wait = 0; paint(); }); }, { passive: true });
  paint();
})();
