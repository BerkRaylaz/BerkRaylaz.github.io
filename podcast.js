// Episode list, newest first. For a new episode: add one entry here,
// a cover at podcast/bolum-NN.jpg and a page named bolum-NN.html.
(function () {
  var EPISODES = [
    { no: '02', title: 'Avengers: Doomsday', sub: 'Film İzlemek Ödev mi Oldu?',
      date: ['27 Aralık 2026', '27 December 2026'], min: 50,
      tr: 'Biri yıllardır Marvel takipçisi, diğeri "Marvel ne?" seviyesinde. Aynı filmi iki farklı gözden konuştuk.',
      en: 'One of us has followed Marvel for years, the other started at "what is Marvel?". Same film, two very different views.' },
    { no: '01', title: 'Elon Musk', sub: "28 Bin Dolardan Mars'a",
      date: ['20 Aralık 2026', '20 December 2026'], min: 27,
      tr: '28 bin dolarla başlayan bir girişimcilik hikâyesi gerçekten herkes için ilham verici mi?',
      en: 'Is a founder story that starts with 28 thousand dollars really inspiring for everyone?' }
  ];
  function both(tr, en) { return '<span data-tr>' + tr + '</span><span data-en>' + en + '</span>'; }
  function url(e) { return 'bolum-' + e.no + '.html'; }

  var list = document.getElementById('episodes');
  if (list) list.innerHTML = EPISODES.map(function (e) {
    return '<a class="epi" href="' + url(e) + '">' +
      '<img src="podcast/bolum-' + e.no + '.jpg" alt="" width="640" height="640">' +
      '<div class="epi-body"><div class="meta">' + both('Bölüm ' + e.no + ' · ' + e.date[0] + ' · ' + e.min + ' dk', 'Episode ' + e.no + ' · ' + e.date[1] + ' · ' + e.min + ' min') + '</div>' +
      '<h3 lang="tr">' + e.title + '<small>' + e.sub + '</small></h3><p>' + both(e.tr, e.en) + '</p>' +
      '<span class="more">' + both('Bölüme git →', 'Open episode →') + '</span></div></a>';
  }).join('');

  var tabs = document.getElementById('ep-tabs'), now = document.body.getAttribute('data-ep');
  if (tabs) {
    tabs.innerHTML = '<a href="podcast.html">' + both('← Tümü', '← All') + '</a>' +
      EPISODES.map(function (e) {
        return '<a href="' + url(e) + '"' + (e.no === now ? ' aria-current="page"' : '') + '><b>' + e.no + '</b> <span lang="tr">' + e.title + '</span></a>';
      }).join('');
    var on = tabs.querySelector('[aria-current]');
    if (on) tabs.scrollLeft = on.offsetLeft - tabs.offsetLeft - 116;
  }

  // Clips: the video loads only when its card is pressed
  var dlg = document.getElementById('cv');
  if (dlg && dlg.showModal) {
    var video = dlg.querySelector('video');
    document.querySelectorAll('.clip[data-src]').forEach(function (c) {
      c.addEventListener('click', function () {
        video.poster = c.querySelector('img').src;
        video.src = c.getAttribute('data-src');
        dlg.showModal();
        var p = video.play(); if (p) p.catch(function () {});
      });
    });
    dlg.addEventListener('click', function (e) { if (e.target !== video) dlg.close(); });
    dlg.addEventListener('close', function () { video.pause(); video.removeAttribute('src'); video.load(); });
  }
})();
