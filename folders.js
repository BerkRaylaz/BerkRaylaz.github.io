// Glass folders on the projects page: assemble on scroll, lean toward the mouse, open to show the files.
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

  all.forEach(function (f) {
    var stage = f.querySelector('.fo-stage'), front = f.querySelector('.fo-front');
    frost(f);
    set(f, false);
    f.querySelector('.fo-btn').addEventListener('click', function () { toggle(f); });
    f.querySelector('.fo-back').addEventListener('click', function () { toggle(f); });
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
