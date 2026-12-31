// BEST page: dots that form BEST, 4 years and a globe; event rows that open; the 300-100-25 drawing.
(function () {
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* rows */
  var rows = [].slice.call(document.querySelectorAll('.b-row'));
  function set(r, on) { r.classList.toggle('on', on); r.querySelector('.b-open').setAttribute('aria-expanded', on); }
  rows.forEach(function (r) {
    r.querySelector('.b-open').addEventListener('click', function () {
      var on = !r.classList.contains('on'), was = r.getBoundingClientRect().top;
      rows.forEach(function (o) { if (o !== r) set(o, false); });
      set(r, on);
      if (!on) return;
      // brings the opened row up when its photos would end below the screen, and holds it still while another row closes
      var t0 = performance.now(), from = was, goal = was, seenH = innerHeight - 24;
      (function keep() {
        var t = calm ? 1 : Math.min(1, (performance.now() - t0) / 650), b = r.getBoundingClientRect(), film = r.querySelector('.b-in').scrollHeight + r.querySelector('.b-open').offsetHeight;
        goal = Math.max(96, Math.min(was, seenH - film));
        scrollBy({ top: b.top - (from + (goal - from) * (1 - Math.pow(1 - t, 3))), behavior: 'instant' });
        if (t < 1) requestAnimationFrame(keep);
      })();
    });
  });
  function fromHash() { var r = location.hash && document.getElementById(location.hash.slice(1)); if (r && r.classList.contains('b-row')) { set(r, true); r.classList.add('in'); requestAnimationFrame(function () { r.scrollIntoView(); }); } }
  addEventListener('hashchange', fromHash); addEventListener('load', fromHash);

  /* photo strips: arrows at both ends, a bar to drag, and the strip itself follows the mouse */
  [].forEach.call(document.querySelectorAll('.b-film'), function (film) {
    var ctl = document.createElement('div'); ctl.className = 'b-ctl';
    ctl.innerHTML = '<button type="button" aria-label="Önceki fotoğraflar / Previous photos"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="b-track" aria-hidden="true"><i></i></div><button type="button" aria-label="Sonraki fotoğraflar / Next photos"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>';
    film.after(ctl);
    var prev = ctl.firstChild, next = ctl.lastChild, track = ctl.querySelector('.b-track'), thumb = track.firstChild, grab = null, pull = null, moved = false, glide = 0;
    function room() { return film.scrollWidth - film.clientWidth; }
    function paint() {
      var r = room(), w = Math.max(48, track.clientWidth * film.clientWidth / film.scrollWidth), t = r > 0 ? film.scrollLeft / r : 0;
      ctl.hidden = r < 4; thumb.style.width = w + 'px'; thumb.style.transform = 'translateX(' + (t * (track.clientWidth - w)).toFixed(1) + 'px)';
      prev.disabled = film.scrollLeft < 3; next.disabled = film.scrollLeft > r - 3;
    }
    function free(on) { film.style.scrollSnapType = on ? 'none' : ''; }
    function slide(to) {
      cancelAnimationFrame(glide); to = Math.max(0, Math.min(room(), to)); var from = film.scrollLeft, t0 = performance.now(); free(true);
      (function step() { var t = calm ? 1 : Math.min(1, (performance.now() - t0) / 520); film.scrollLeft = from + (to - from) * (1 - Math.pow(1 - t, 3)); if (t < 1) glide = requestAnimationFrame(step); else free(false); })();
    }
    function stops() { var pad = parseFloat(getComputedStyle(film).paddingLeft), l = film.getBoundingClientRect().left; return [].map.call(film.children, function (c) { return c.getBoundingClientRect().left - l + film.scrollLeft - pad; }); }
    next.addEventListener('click', function () { var s = stops().filter(function (x) { return x > film.scrollLeft + 8; }); slide(s.length ? s[0] : room()); });
    prev.addEventListener('click', function () { var s = stops().filter(function (x) { return x < film.scrollLeft - 8; }); slide(s.length ? s[s.length - 1] : 0); });
    track.addEventListener('pointerdown', function (e) {
      if (e.button) return; e.preventDefault(); cancelAnimationFrame(glide); track.setPointerCapture(e.pointerId); free(true);
      var b = thumb.getBoundingClientRect(); grab = e.clientX >= b.left && e.clientX <= b.right ? e.clientX - b.left : b.width / 2; drag(e); track.classList.add('held');
    });
    function drag(e) { var b = track.getBoundingClientRect(), w = thumb.offsetWidth; film.scrollLeft = Math.max(0, Math.min(1, (e.clientX - b.left - grab) / (b.width - w))) * room(); }
    track.addEventListener('pointermove', function (e) { if (grab !== null) drag(e); });
    function drop() { if (grab === null) return; grab = null; track.classList.remove('held'); free(false); }
    track.addEventListener('pointerup', drop); track.addEventListener('pointercancel', drop);
    film.addEventListener('dragstart', function (e) { e.preventDefault(); });
    film.addEventListener('pointerdown', function (e) { moved = false; if (e.pointerType === 'mouse' && !e.button) { cancelAnimationFrame(glide); pull = { x: e.clientX, left: film.scrollLeft }; } });
    addEventListener('pointermove', function (e) { if (!pull) return; var d = e.clientX - pull.x; if (!moved && Math.abs(d) < 6) return; moved = true; free(true); film.classList.add('held'); film.scrollLeft = pull.left - d; });
    addEventListener('pointerup', function () { if (!pull) return; pull = null; film.classList.remove('held'); if (moved) { free(false); setTimeout(function () { moved = false; }, 0); } });
    film.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true); // a pull is not a click
    film.addEventListener('scroll', paint, { passive: true });
    new ResizeObserver(paint).observe(film); paint();
  });

  /* planes unfold when seen */
  var iso = document.querySelector('.b-iso');
  if (iso && !calm && 'IntersectionObserver' in window) { iso.classList.add('flat'); new IntersectionObserver(function (e, io) { if (e[0].isIntersecting) { io.disconnect(); iso.classList.remove('flat'); } }, { threshold: 0.45 }).observe(iso); }

  /* dots */
  var cv = document.getElementById('b-dots'), g = cv && cv.getContext('2d'); if (!g) return;
  var stage = cv.parentNode, label = document.getElementById('b-form'), bar = document.getElementById('b-bar');
  var N, W, H, q, P = [], forms = [], form = 0, clock = 0, spin = 0, HOLD = 5.2, mx = -9999, my = -9999, press = 0, down = false, last = 0, raf = 0, seen = true;
  function lang() { return document.documentElement.lang === 'en' ? 'en' : 'tr'; }
  function word(text) { // places inside the letters, as fractions of the stage
    var c = document.createElement('canvas'), w = c.width = Math.round(W), h = c.height = Math.round(H), x = c.getContext('2d', { willReadFrequently: true }), size = 100;
    x.font = '800 100px Archivo, sans-serif'; size = Math.min(100 * w * 0.86 / x.measureText(text).width, h * 1.0);
    x.font = '800 ' + size + 'px Archivo, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.fillText(text, w / 2, h / 2 + size * 0.345);
    var d = x.getImageData(0, 0, w, h).data, spots = [], out = [], i, y;
    for (y = 0; y < h; y += 2) for (i = 0; i < w; i += 2) if (d[(y * w + i) * 4 + 3] > 128) spots.push(i, y);
    var n = spots.length / 2, step = n / N;
    // evenly through a shuffled list, so no part of a letter is left thin
    for (i = n - 1; i > 0; i--) { var j = (rnd() * (i + 1)) | 0, a = spots[2 * i], b = spots[2 * i + 1]; spots[2 * i] = spots[2 * j]; spots[2 * i + 1] = spots[2 * j + 1]; spots[2 * j] = a; spots[2 * j + 1] = b; }
    for (i = 0; i < N; i++) { var k = Math.floor(i * step) % n; out.push([spots[2 * k] - w / 2 + rnd() * 2, spots[2 * k + 1] - h / 2 + rnd() * 2, (rnd() - 0.5) * 60]); }
    return out;
  }
  function globe() { var R = Math.min(W * 0.3, H * 0.44), out = []; for (var i = 0; i < N; i++) { var y = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - y * y), a = i * 2.399963; out.push([Math.cos(a) * r * R, y * R, Math.sin(a) * r * R]); } return out; }
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function build() {
    q = Math.min(devicePixelRatio || 1, 2); W = stage.clientWidth; H = stage.clientHeight; cv.width = W * q; cv.height = H * q;
    N = W < 700 ? 2100 : 5400; seed = 7;
    forms = [word('BEST'), word(lang() === 'en' ? '4 years' : '4 yıl'), globe()];
    if (P.length !== N) { P = []; for (var i = 0; i < N; i++) P.push({ x: (rnd() - 0.5) * W * 1.1, y: (rnd() - 0.5) * H * 1.1, z: 0, vx: 0, vy: 0, vz: 0, k: 26 + rnd() * 34, s: 0.75 + rnd() * 0.95, c: rnd() < 0.07 ? 2 : rnd() < 0.45 ? 1 : 0, a: rnd() * 6.283, d: 0.5 + rnd() }); }
  }
  function draw(dt, paint) {
    var F = forms[form], ball = form === 2, sway = ball ? spin * 0.45 : Math.sin(spin * 0.5) * 0.16, cs = Math.cos(sway), sn = Math.sin(sway), i, p, t, far = Math.max(W, H);
    if (paint) {
    g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, W, H); g.translate(W / 2, H / 2);
    g.strokeStyle = 'rgba(133,206,209,.09)'; g.lineWidth = 1;
    for (i = 0; i < 3; i++) { g.beginPath(); g.ellipse(0, 0, W * (0.44 + i * 0.03), H * (0.46 - i * 0.07), (i - 1) * 0.12 + Math.sin(spin * 0.15 + i) * 0.05, 0, 7); g.stroke(); }
    }
    press += ((down ? 1 : 0) - press) * Math.min(1, dt * (down ? 3 : 7));
    var col = [[], [], []];
    for (i = 0; i < N; i++) {
      p = P[i]; t = F[i];
      var tx = t[0] * cs + t[2] * sn, tz = -t[0] * sn + t[2] * cs, ty = t[1];
      if (press > 0.01) { tx += Math.cos(p.a) * p.d * far * 0.34 * press; ty += Math.sin(p.a) * p.d * far * 0.24 * press; }
      var ax = (tx - p.x) * p.k - p.vx * 9.5, ay = (ty - p.y) * p.k - p.vy * 9.5, az = (tz - p.z) * p.k - p.vz * 9.5;
      var dx = p.x - mx, dy = p.y - my, r2 = dx * dx + dy * dy;
      if (r2 < 12100) { var r = Math.sqrt(r2) || 1, push = (1 - r / 110) * 5200; ax += dx / r * push; ay += dy / r * push; }
      p.vx += ax * dt; p.vy += ay * dt; p.vz += az * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (!paint) continue;
      var m = 900 / (900 - p.z), depth = ball ? Math.max(0.12, 0.5 + p.z / (2 * Math.min(W * 0.3, H * 0.44))) : 1;
      col[p.c].push(p.x * m, p.y * m, p.s * m * (0.55 + 0.45 * depth), depth);
    }
    if (paint) ['#fbf4ea', '#85ced1', '#e4ff3a'].forEach(function (c, n) {
      g.fillStyle = c; var L = col[n];
      if (!ball) { g.globalAlpha = 0.95; g.beginPath(); for (var i = 0; i < L.length; i += 4) { var s = L[i + 2]; g.moveTo(L[i] + s, L[i + 1]); g.arc(L[i], L[i + 1], s, 0, 6.3); } g.fill(); }
      else for (var j = 0; j < L.length; j += 4) { g.globalAlpha = Math.min(1, L[j + 3]); var z = L[j + 2]; g.fillRect(L[j] - z, L[j + 1] - z, z * 2, z * 2); }
    });
    g.globalAlpha = 1;
  }
  function tick(now) {
    raf = 0; var dt = Math.min(0.033, (now - last) / 1000); last = now; spin += dt;
    if (!down) clock += dt;
    if (clock > HOLD) { clock = 0; form = (form + 1) % 3; label.textContent = '0' + (form + 1) + ' / 03'; }
    bar.style.transform = 'scaleX(' + (clock / HOLD).toFixed(3) + ')';
    draw(dt / 2, false); draw(dt / 2, true);
    if (seen && !document.hidden) raf = requestAnimationFrame(tick);
  }
  function wake() { if (!raf && !calm && P.length) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function at(e) { var b = stage.getBoundingClientRect(); mx = e.clientX - b.left - W / 2; my = e.clientY - b.top - H / 2; }
  stage.addEventListener('pointermove', at);
  stage.addEventListener('pointerleave', function () { mx = my = -9999; down = false; });
  stage.addEventListener('pointerdown', function (e) { if (e.button) return; at(e); down = true; });
  addEventListener('pointerup', function (e) { down = false; if (e.pointerType !== 'mouse') mx = my = -9999; });
  addEventListener('pointercancel', function () { down = false; mx = my = -9999; });
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen) wake(); }).observe(stage);
  document.addEventListener('visibilitychange', wake);
  new MutationObserver(function () { if (P.length) build(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  var rs = 0, lw = 0; addEventListener('resize', function () { if (innerWidth === lw && innerWidth < 900) return; lw = innerWidth; clearTimeout(rs); rs = setTimeout(function () { build(); if (calm) still(); }, 150); });
  function still() { P.forEach(function (p, i) { p.x = forms[0][i][0]; p.y = forms[0][i][1]; p.z = 0; }); draw(0, true); }
  function start() { build(); if (calm) { still(); bar.parentNode.style.display = label.style.display = 'none'; } else wake(); }
  (document.fonts ? document.fonts.load('800 100px Archivo') : Promise.resolve()).then(function () { if (window.wipeCovered) document.addEventListener('wipe:open', start, { once: true }); else start(); });
})();
