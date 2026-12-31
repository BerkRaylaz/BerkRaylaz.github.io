// Glass folders on the projects page: assemble on scroll, lean toward the mouse, open to show the files. Two clicks go inside.
(function () {
  var all = [].slice.call(document.querySelectorAll('.fo'));
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

  function set(f, open) {
    f.classList.toggle('open', open);
    f.querySelector('.fo-btn').setAttribute('aria-expanded', open);
    f.querySelector('.fo-stage > .fo-files').inert = !open; // hidden files can't be tabbed to
  }
  // the frosted look: a blurred copy of the back and the files, inside the glass. It moves with the same CSS.
  function frost(f) {
    var box = document.createElement('div'), art = f.querySelector('.fo-back i').cloneNode(), files = f.querySelector('.fo-files').cloneNode(true);
    box.className = 'fo-blur'; box.inert = true; box.setAttribute('aria-hidden', 'true');
    files.removeAttribute('id');
    files.querySelectorAll('a').forEach(function (a) { a.removeAttribute('href'); });
    box.appendChild(art); box.appendChild(files);
    f.querySelector('.fo-glass').appendChild(box);
  }
  function toggle(f) {
    var open = !f.classList.contains('open');
    all.forEach(function (o) { set(o, o === f && open); }); // one open at a time
  }

  // one click opens and enlarges a folder, a second one right after it goes inside
  var TWICE = 400, last = { f: null, t: 0, x: 0, y: 0 }, shut = 0;
  function press(f, e) {
    clearTimeout(shut);
    if (!e.isTrusted || !e.detail) { toggle(f); return; } // keyboard, or closed by the row
    last = { f: f, t: e.timeStamp, x: e.clientX, y: e.clientY };
    if (f.classList.contains('open')) shut = setTimeout(function () { toggle(f); }, TWICE - 80); // waits, so a double click doesn't blink
    else toggle(f);
  }
  function inside(f) {
    clearTimeout(shut); last.f = null;
    f.classList.add('go'); setTimeout(function () { f.classList.remove('go'); }, 1200);
    f.querySelector('.fo-text a').click();
  }
  document.addEventListener('click', function (e) {
    if (!last.f || !e.isTrusted || !e.detail) return;
    if (e.timeStamp - last.t > TWICE || Math.hypot(e.clientX - last.x, e.clientY - last.y) > 24) return;
    e.preventDefault(); e.stopImmediatePropagation(); inside(last.f); // whatever has moved under the pointer meanwhile
  }, true);

  all.forEach(function (f) {
    var stage = f.querySelector('.fo-stage'), front = f.querySelector('.fo-front');
    frost(f);
    set(f, false);
    f.querySelector('.fo-btn').addEventListener('click', function (e) { press(f, e); });
    f.querySelector('.fo-back').addEventListener('click', function (e) { press(f, e); });
    if (!mouse || calm) return;
    stage.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect();
      var x = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)), y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
      front.style.setProperty('--ry', (x * 5).toFixed(2) + 'deg');
      front.style.setProperty('--rx', (f.classList.contains('open') ? -y * 3 : -7 - (1 - y) * 6).toFixed(2) + 'deg');
    });
    stage.addEventListener('pointerleave', function () { front.style.removeProperty('--rx'); front.style.removeProperty('--ry'); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    all.forEach(function (f) {
      if (!f.classList.contains('open')) return;
      if (f.contains(document.activeElement)) f.querySelector('.fo-btn').focus();
      set(f, false);
    });
  });

  if (calm || !('IntersectionObserver' in window)) return;
  all.forEach(function (f) { f.classList.add('wait'); });
  var row = document.getElementById('row');
  if (window.wipeCovered) document.addEventListener('wipe:open', watch, { once: true }); else watch(); // assemble once the drop opens
  function watch() { new IntersectionObserver(function (es, io) {
    if (!es[0].isIntersecting) return;
    io.disconnect();
    all.forEach(function (f, i) {
      setTimeout(function () {
        f.classList.add('enter'); f.classList.remove('wait');
        setTimeout(function () { f.classList.remove('enter'); }, 1300);
      }, i * 150);
    });
  }, { threshold: 0.2 }).observe(row); }
})();
