// Page change: a soft drop closes to the middle, the next page opens from the same drop.
// Loaded in <head>, so the new page is already covered when it is first painted. Without JS or with reduced motion, links work as usual.
(function () {
  var NS = 'http://www.w3.org/2000/svg', KEY = 'wipe', CLOSE = 620, DARK = 110, OPEN = 820;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, svg, fill, rim, busy = false;

  function build() {
    svg = document.createElementNS(NS, 'svg'); svg.id = 'wipe'; svg.setAttribute('aria-hidden', 'true');
    fill = document.createElementNS(NS, 'path'); fill.setAttribute('class', 'w-fill');
    rim = document.createElementNS(NS, 'path'); rim.setAttribute('class', 'w-rim');
    svg.appendChild(fill); svg.appendChild(rim);
    document.documentElement.appendChild(svg);
  }
  // size 0 = closed, 1 = the drop is larger than the screen; turn makes its edge wobble
  function draw(size, turn) {
    var W = innerWidth, H = innerHeight, r = size * Math.hypot(W, H) * 0.62, d = '';
    for (var i = 0; i < 90; i++) {
      var a = i / 90 * Math.PI * 2;
      var k = 1 + 0.075 * Math.sin(2 * a + turn) + 0.055 * Math.sin(3 * a - turn * 1.4) + 0.02 * Math.sin(5 * a + turn * 2);
      d += (i ? 'L' : 'M') + (W / 2 + Math.cos(a) * r * k).toFixed(1) + ' ' + (H / 2 + Math.sin(a) * r * k).toFixed(1);
    }
    d += 'Z';
    fill.setAttribute('d', 'M0 0H' + W + 'V' + H + 'H0Z' + (size > 0.001 ? d : ''));
    rim.setAttribute('d', size > 0.001 ? d : ''); rim.setAttribute('stroke-width', Math.min(5, r * 0.025).toFixed(2));
  }
  function run(from, to, ms, turn, done) {
    var t0 = performance.now();
    (function tick() {
      var t = Math.min(1, (performance.now() - t0) / ms), e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      draw(from + (to - from) * e, turn + t * 2.2);
      if (t < 1) requestAnimationFrame(tick); else done();
    })();
  }
  function clear() { if (svg) svg.remove(); svg = null; busy = false; }

  // arriving: covered from the first paint, opens when the page is ready
  var coming = false;
  try { coming = sessionStorage.getItem(KEY) === '1'; sessionStorage.removeItem(KEY); } catch (e) {}
  if (coming && !calm) {
    window.wipeCovered = true; build(); draw(0, 0);
    var opened = false, open = function () {
      if (opened) return; opened = true;
      setTimeout(function () {
        run(0, 1, OPEN, 2.2, clear);
        setTimeout(function () { window.wipeCovered = false; document.dispatchEvent(new Event('wipe:open')); }, OPEN * 0.35);
      }, DARK);
    };
    document.addEventListener('DOMContentLoaded', function () {
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(open); else open();
    });
    setTimeout(open, 1500); // never leaves anyone in the dark
  }

  // leaving: only plain clicks on links to another page of this site
  function target(e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target || a.hasAttribute('download')) return null;
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin || !/(\.html|\/)$/.test(u.pathname) || u.pathname === location.pathname) return null;
    return u.href;
  }
  document.addEventListener('click', function (e) {
    if (calm || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var to = target(e);
    if (!to) return;
    e.preventDefault();
    if (busy) return;
    busy = true;
    if (!svg) build();
    run(1, 0, CLOSE, 0, function () {
      try { sessionStorage.setItem(KEY, '1'); } catch (x) {}
      location.href = to;
    });
  });
  // fetch the next page while the mouse is still over its link, so the dark moment stays short
  var asked = {};
  document.addEventListener('pointerover', function (e) {
    var to = target(e); if (!to) return; to = to.split('#')[0];
    if (asked[to]) return; asked[to] = 1;
    var l = document.createElement('link'); l.rel = 'prefetch'; l.href = to; document.head.appendChild(l);
  }, { passive: true });
  addEventListener('pageshow', function (e) { if (e.persisted) clear(); }); // back button
})();
