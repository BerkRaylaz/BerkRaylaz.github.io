// GSAP effects: opening scene (home), light-up questions (episodes), magnetic buttons.
// The text is always in the HTML. With reduced motion nothing here runs and GSAP is not downloaded.
(function () {
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  calm.addEventListener('change', function () { location.reload(); });
  if (calm.matches) return;

  var open = document.getElementById('open'), asks = document.querySelector('.asks');
  var mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var btns = mouse ? [].slice.call(document.querySelectorAll('.about .btn, .pod-head .btn.dark')) : [];
  if (!open && !asks && !btns.length) return;

  // set the starting look before GSAP arrives, so nothing jumps
  if (open) open.classList.add('go');
  if (asks) splitWords(asks);

  var files = ['vendor/gsap.min.js'];
  if (open || asks) files.push('vendor/ScrollTrigger.min.js');
  (function load() {
    var f = files.shift();
    if (!f) return start();
    var s = document.createElement('script');
    s.src = f; s.onload = load;
    s.onerror = function () { // no GSAP: back to the plain version
      if (open) open.classList.remove('go');
      if (asks) asks.classList.remove('lit');
    };
    document.body.appendChild(s);
  })();

  function start() {
    if (window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      // the two languages have different heights
      document.querySelector('.lang').addEventListener('click', function () { ScrollTrigger.refresh(); });
    }
    if (open) scene();
    if (asks) lightUp();
    if (btns.length) magnets();
  }

  // words become inline spans; the spaces between them stay, so it still reads as one sentence
  function splitWords(list) {
    list.querySelectorAll('[data-tr],[data-en]').forEach(function (el) {
      var words = el.textContent.split(' ');
      el.textContent = '';
      words.forEach(function (w, i) {
        var s = document.createElement('span');
        s.className = 'w'; s.textContent = w;
        if (i) el.appendChild(document.createTextNode(' '));
        el.appendChild(s);
      });
    });
    list.classList.add('lit');
  }
  function lightUp() {
    // one run through the whole list per language, so only one question lights up at a time
    ['data-tr', 'data-en'].forEach(function (l) {
      gsap.to(asks.querySelectorAll('[' + l + '] .w'), {
        opacity: 1, ease: 'none', stagger: 0.4, duration: 1,
        scrollTrigger: { trigger: asks, start: 'top 82%', end: 'bottom 62%', scrub: 0.3 }
      });
    });
  }

  // Normal scrolling, never blocked: the scene stays in place while the page passes under it.
  function scene() {
    var frame = open.querySelector('.open-frame'), me = document.querySelector('.about .me');
    gsap.timeline({ defaults: { ease: 'none', duration: 1 },
      scrollTrigger: { trigger: open, start: 'top 60px', end: 'bottom bottom+=70', scrub: 0.4, invalidateOnRefresh: true } })
      .fromTo(frame, { scale: function () { return innerWidth <= 680 ? 0.76 : 0.62; } }, { scale: 1.05, ease: 'power1.inOut', force3D: false }, 0) // force3D off keeps the name sharp
      .fromTo(open.querySelector('.open-bg'), { scale: 1.22 }, { scale: 1 }, 0)
      .to(open.querySelector('.open-hint'), { opacity: 0, duration: 0.2 }, 0);
    // the portrait arrives on the lower edge once the landscape is full
    gsap.fromTo(me, { scale: 0.55, opacity: 0 }, { scale: 1, opacity: 1, ease: 'power1.out',
      scrollTrigger: { trigger: '.about', start: 'top bottom+=60', end: 'top bottom-=130', scrub: 0.3 } });
  }

  function magnets() {
    var REACH = 26, items = btns.map(function (b) {
      b.classList.add('magnet');
      return { el: b, x: gsap.quickTo(b, 'x', { duration: 0.35, ease: 'power3' }), y: gsap.quickTo(b, 'y', { duration: 0.35, ease: 'power3' }) };
    });
    function off(m) { if (m.on) { m.on = false; m.x(0); m.y(0); } }
    addEventListener('pointermove', function (e) {
      var best = null, near = REACH;
      items.forEach(function (m) {
        var r = m.el.getBoundingClientRect();
        if (!r.width) return;
        var gx = gsap.getProperty(m.el, 'x'), gy = gsap.getProperty(m.el, 'y'); // measure from its resting place
        m.dx = e.clientX - (r.left - gx + r.width / 2); m.dy = e.clientY - (r.top - gy + r.height / 2);
        m.w = r.width; m.h = r.height;
        var d = Math.hypot(Math.max(0, Math.abs(m.dx) - r.width / 2), Math.max(0, Math.abs(m.dy) - r.height / 2));
        if (d < near) { near = d; best = m; }
      });
      items.forEach(function (m) {
        if (m !== best) return off(m);
        m.on = true;
        m.x(m.dx / (m.w / 2 + REACH) * 8); m.y(m.dy / (m.h / 2 + REACH) * 6); // never more than 8px
      });
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', function () { items.forEach(off); });
  }
})();
