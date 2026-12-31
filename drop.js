// A drop of water follows the mouse and pulls a thin, soft tail behind it.
(function () {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var css = getComputedStyle(document.documentElement), aqua = css.getPropertyValue('--d-drop').trim() || '133,206,209';
  var hero = document.getElementById('orbit'), about = document.querySelector('.about');
  // one drop per surface: over the beam, on the aqua About band (dark water) and behind the content everywhere else
  if (hero) drop(hero, 'or-drop', aqua, '#dff7f6', '#3d9ba1');
  if (about) drop(about, 'or-drop', '13,67,73', '#5fb3b7', '#05282c');
  drop(null, 'drop-page', aqua, '#dff7f6', '#3d9ba1');

  function drop(box, cls, rgb, lite, rim) {
  var cv = document.createElement('canvas'), g = cv.getContext('2d'), N = 26, HEAD = 13, P = [], W, H, q, x = 0, y = 0, live = false, still = 0, show = 0, last = 0, raf = 0;
  cv.className = cls; cv.setAttribute('aria-hidden', 'true'); (box || document.body).appendChild(cv);
  function size() { q = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * q; cv.height = H * q; g.setTransform(q, 0, 0, q, 0, 0); }
  function outline() {
    var L = [], R = [], i;
    for (i = 0; i < N; i++) {
      var a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, w = HEAD * Math.pow(1 - i / (N - 1), 1.5);
      if (d < 0.6) w *= d / 0.6;
      L.push([P[i].x - dy / d * w, P[i].y + dx / d * w]); R.unshift([P[i].x + dy / d * w, P[i].y - dx / d * w]);
    }
    return L.concat(R);
  }
  function draw() {
    g.clearRect(0, 0, W, H); if (show < 0.01) return;
    var h = P[0], t = P[N - 1], o = outline(), shape = new Path2D(), i;
    shape.moveTo(o[0][0], o[0][1]);
    for (i = 1; i < o.length - 1; i++) shape.quadraticCurveTo(o[i][0], o[i][1], (o[i][0] + o[i + 1][0]) / 2, (o[i][1] + o[i + 1][1]) / 2);
    shape.closePath();
    var head = new Path2D(); head.arc(h.x, h.y, HEAD, 0, 7);
    // one body: tail and head are painted solid on top of each other, then the whole canvas is see-through
    var far = Math.max(40, Math.hypot(t.x - h.x, t.y - h.y)), f = g.createRadialGradient(h.x, h.y, 0, h.x, h.y, far);
    f.addColorStop(0, 'rgb(' + rgb + ')'); f.addColorStop(0.5, 'rgba(' + rgb + ',.62)'); f.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.shadowColor = 'rgba(2,22,25,.55)'; g.shadowBlur = 16 * q; g.shadowOffsetY = 7 * q; g.fillStyle = f; g.fill(shape); g.shadowColor = 'transparent';
    f = g.createRadialGradient(h.x + 3, h.y + 5, 1, h.x, h.y, HEAD); f.addColorStop(0, lite); f.addColorStop(0.55, 'rgb(' + rgb + ')'); f.addColorStop(1, rim);
    g.fillStyle = f; g.fill(head);
    g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(h.x - 4.5, h.y - 5, 3.6, 2.2, -0.7, 0, 7); g.fill();
    cv.style.opacity = (show * 0.8).toFixed(3);
  }
  function tick(now) {
    raf = 0; var dt = Math.min(0.05, (now - last) / 1000); last = now; still += dt;
    var e = 1 - Math.exp(-dt * 16), f = 1 - Math.exp(-dt * 30); P[0].x += (x - P[0].x) * e; P[0].y += (y - P[0].y) * e;
    for (var i = 1; i < N; i++) { P[i].x += (P[i - 1].x - P[i].x) * f; P[i].y += (P[i - 1].y - P[i].y) * f; }
    show += ((live && still < 1.6 ? 1 : 0) - show) * (1 - Math.exp(-dt * 6));
    draw(); if (show > 0.01 || live && still < 1.6) raf = requestAnimationFrame(tick);
  }
  addEventListener('pointermove', function (e) {
    var over = e.target.closest ? e.target : document.body, mine = box ? cv.parentNode === over.closest('#orbit,.about') : !over.closest('#orbit,.about');
    if (box && !mine && box === about) { var a = box.getBoundingClientRect(); mine = e.clientY > a.top && e.clientY < a.bottom && !over.closest('#orbit,.top'); }
    if (!box && about) { a = about.getBoundingClientRect(); if (e.clientY > a.top && e.clientY < a.bottom) mine = false; }
    if (!mine) { live = false; return; }
    var b = cv.getBoundingClientRect(); x = e.clientX - b.left; y = e.clientY - b.top;
    if (show < 0.02) P = Array.from({ length: N }, function () { return { x: x, y: y }; });
    live = !over.closest('.oc'); still = 0; // steps aside while a photo is open
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', function () { live = false; });
  size(); addEventListener('resize', size);
  if ('ResizeObserver' in window) new ResizeObserver(size).observe(cv);
  }
})();
