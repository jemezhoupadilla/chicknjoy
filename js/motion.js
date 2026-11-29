(function () {
  'use strict';

  var nav = document.getElementById('site-nav');
  function checkScroll() {
    if (nav) { nav.classList.toggle('is-scrolled', window.scrollY > 10); }
  }
  window.addEventListener('scroll', checkScroll, { passive: true });
  checkScroll();

  var revealList = [
    ['.best__title',            '',     0],
    ['.product',                '',     0.15],
    ['.best__cta',              '',     0],
    ['.promo--history',         'left', 0],
    ['.promo--wings',           '',     0.1],
    ['.promo--points',          '',     0.25],
    ['.campaign__banner',       'left', 0],
    ['.reviews__title',         '',     0],
    ['.reviews__sub',           '',     0.1],
    ['.reviews__rail',          '',     0.2],
    ['.menu-card',              '',     0.12],
    ['.rice-card',              '',     0.08],
    ['.sauce-card',             '',     0.1],
    ['.extras-card',            '',     0.1]
  ];

  var revealItems = [];
  revealList.forEach(function (row) {
    var found = document.querySelectorAll(row[0]);
    found.forEach(function (el, i) {
      if (row[0] === '.best__cta') { return; }
      el.classList.add('reveal');
      if (row[1]) { el.classList.add('reveal--' + row[1]); }
      el.style.setProperty('--delay', (row[2] * (i % 4)) + 's');
      revealItems.push(el);
    });
  });

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          el.classList.add('is-visible');
          observer.unobserve(el);
          setTimeout(function () { el.style.removeProperty('--delay'); }, 1500);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(function (el) { observer.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add('is-visible'); });
  }

  var tabLine = document.getElementById('menu-tabs');
  if (tabLine && window.location.hash === '#menu-tabs') {
    if ('scrollRestoration' in history) { history.scrollRestoration = 'manual'; }
    window.scrollTo(0, 0);
    setTimeout(function () {
      tabLine.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 350);
  }
})();
