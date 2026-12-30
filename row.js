// Sideways folder row: the folder in the middle comes forward. Arrows, mouse drag, touch, trackpad and arrow keys all move it.
(function () {
  var row = document.getElementById('row'), all = [].slice.call(row.querySelectorAll('.fo'));
  var prev = document.getElementById('row-p'), next = document.getElementById('row-s'), num = document.getElementById('row-i');
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, now = -1, raf = 0;

  function spot(i) { return all[i].offsetLeft + all[i].offsetWidth / 2 - row.clientWidth / 2; }
  function step() { return spot(1) - spot(0); }
  function paint() {
    var x = row.scrollLeft, w = step(), best = 0, near = 1e9;
    all.forEach(function (f, i) {
      var d = (spot(i) - x) / w, a = Math.abs(d);
      if (a < near) { near = a; best = i; }
      f.style.setProperty('--f', Math.min(1, a).toFixed(4));
      f.style.setProperty('--s', Math.max(-1, Math.min(1, d)).toFixed(4));
    });
    if (best === now) return;
    now = best;
    all.forEach(function (f, i) {
      f.classList.toggle('now', i === now);
      if (i !== now && f.classList.contains('open')) f.querySelector('.fo-btn').click(); // leaving a folder closes it
    });
    num.textContent = now + 1;
    prev.disabled = now === 0; next.disabled = now === all.length - 1;
  }
  function go(i) {
    i = Math.max(0, Math.min(all.length - 1, i));
    cancelAnimationFrame(raf);
    var from = row.scrollLeft, to = spot(i), t0 = performance.now(), ms = calm ? 0 : 620;
    row.classList.add('free');
    (function tick() {
      var t = ms ? Math.min(1, (performance.now() - t0) / ms) : 1;
      row.scrollLeft = from + (to - from) * (1 - Math.pow(1 - t, 4));
      paint();
      if (t < 1) raf = requestAnimationFrame(tick); else row.classList.remove('free');
    })();
  }
  prev.addEventListener('click', function () { go(now - 1); });
  next.addEventListener('click', function () { go(now + 1); });
  row.addEventListener('scroll', paint, { passive: true });
  addEventListener('resize', paint);
  row.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    var i = Math.max(0, Math.min(all.length - 1, now + (e.key === 'ArrowRight' ? 1 : -1)));
    all[i].querySelector('.fo-btn').focus({ preventScroll: true }); go(i);
  });

  // a folder at the side comes to the middle first, then opens
  row.addEventListener('click', function (e) {
    var f = e.target.closest('.fo');
    if (moved && e.isTrusted) { e.preventDefault(); e.stopPropagation(); moved = false; return; }
    if (f && e.isTrusted && e.target.closest('.fo-stage') && all.indexOf(f) !== now) go(all.indexOf(f));
  }, true);

  // mouse drag; touch uses the browser's own scrolling
  var down = null, moved = false;
  row.addEventListener('dragstart', function (e) { e.preventDefault(); });
  row.addEventListener('pointerdown', function (e) {
    moved = false;
    if (e.pointerType !== 'mouse' || e.button) return;
    down = { x: e.clientX, left: row.scrollLeft, i: now };
  });
  addEventListener('pointermove', function (e) {
    if (!down) return;
    var dx = e.clientX - down.x;
    if (!moved && Math.abs(dx) < 7) return;
    if (!moved) { moved = true; cancelAnimationFrame(raf); row.classList.add('free', 'drag'); }
    row.scrollLeft = down.left - dx; paint();
  });
  addEventListener('pointerup', function (e) {
    if (!down) return;
    var dx = e.clientX - down.x, i = down.i; down = null;
    if (!moved) return;
    row.classList.remove('drag');
    go(now !== i ? now : i + (dx < -60 ? 1 : dx > 60 ? -1 : 0)); // a short flick is enough
    setTimeout(function () { moved = false; }, 0);
  });
  paint();
})();
