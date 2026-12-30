// Shared navigation, footer, language switch and scroll animations
(function () {
  var page = document.body.getAttribute('data-page');

  var cv = 'CV <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 11.5l9-9M4.5 2.5h7v7"/></svg>';
  function item(href, id, tr, en, cls) {
    var on = page === id;
    return '<a href="' + href + '" class="' + (cls || '') + (on ? ' active' : '') + '"' + (on ? ' aria-current="page"' : '') + '><span data-tr>' + tr + '</span><span data-en>' + en + '</span></a>';
  }
  var navEl = document.createElement('nav');
  navEl.className = 'top';
  navEl.innerHTML =
    '<div class="bar">' +
      '<a href="index.html" class="brand">Berk<span>.</span></a>' +
      '<div class="links">' +
        item('index.html', 'home', 'Hakkımda', 'About', 'hide-sm') +
        item('experience.html', 'experience', 'Deneyim', 'Experience') +
        item('projects.html', 'projects', 'Projeler', 'Projects') +
        '<a href="cv-tr.pdf" class="cv" target="_blank" rel="noopener" data-tr>' + cv + '</a>' +
        '<a href="cv-en.pdf" class="cv" target="_blank" rel="noopener" data-en>' + cv + '</a>' +
      '</div>' +
      '<div class="lang"><button id="btn-tr" type="button" aria-label="Türkçe">TR</button><button id="btn-en" type="button" aria-label="English">EN</button></div>' +
    '</div>';
  document.body.insertBefore(navEl, document.body.firstChild);

  var footer = document.createElement('footer');
  footer.textContent = '© ' + new Date().getFullYear() + ' Berk Raylaz';
  document.body.appendChild(footer);

  function setLang(l) {
    document.documentElement.lang = l;
    document.getElementById('btn-tr').classList.toggle('on', l === 'tr');
    document.getElementById('btn-tr').setAttribute('aria-pressed', l === 'tr');
    document.getElementById('btn-en').setAttribute('aria-pressed', l === 'en');
    document.getElementById('btn-en').classList.toggle('on', l === 'en');
    try { localStorage.setItem('lang', l); } catch (e) {}
  }
  document.getElementById('btn-tr').onclick = function () { setLang('tr'); };
  document.getElementById('btn-en').onclick = function () { setLang('en'); };

  // iOS Safari only shows :active styles when a touch listener exists
  document.addEventListener('touchstart', function () {}, { passive: true });

  var saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  setLang(saved || ((navigator.language || 'tr').toLowerCase().indexOf('tr') === 0 ? 'tr' : 'en'));

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.1 });
    document.querySelectorAll('.rv').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.rv').forEach(function (el) { el.classList.add('in'); });
  }
})();
