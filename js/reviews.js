(function () {
  'use strict';

  var track = document.getElementById('reviews-track');
  var dots = document.querySelectorAll('.dots .dot');

  if (track && dots.length) {
    var reviews = track.querySelectorAll('.review');
    var originalCount = reviews.length;

    for (var set = 0; set < 2; set++) {
      for (var c = 0; c < originalCount; c++) {
        var copy = reviews[c].cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        track.appendChild(copy);
      }
    }

    var current = 0;
    var pos = 0;
    var timer = null;

    function lightDot(index) {
      current = index;
      dots.forEach(function (d, i) {
        d.classList.toggle('is-active', i === index);
        if (i === index) { d.setAttribute('aria-current', 'true'); } else { d.removeAttribute('aria-current'); }
      });
    }

    var offset = 0;

    function moveTrack(animate) {
      var cards = track.querySelectorAll('.review');
      if (window.innerWidth >= 768) {
        offset = (cards[1].offsetLeft - cards[0].offsetLeft) * pos;
        track.style.transform = 'translateX(' + (-offset) + 'px)';
      } else {
        track.style.transform = '';
        track.parentNode.scrollTo({ left: cards[0].offsetWidth * pos, behavior: animate ? 'smooth' : 'auto' });
      }
    }

    function showPage(index) {
      lightDot(index);
      pos = index;
      moveTrack(true);
    }

    var SPEED = 35;
    var lastTime = null;
    var paused = false;

    function loop(time) {
      if (window.innerWidth >= 768) {
        var cards = track.querySelectorAll('.review');
        var setW = (cards[1].offsetLeft - cards[0].offsetLeft) * originalCount;
        if (lastTime !== null && !paused) {
          offset += SPEED * Math.min(time - lastTime, 100) / 1000;
          if (offset >= setW) { offset -= setW; }
        }
        track.style.transform = 'translateX(' + (-offset) + 'px)';
        var d = Math.floor(offset / setW * dots.length) % dots.length;
        if (d !== current) { lightDot(d); }
      }
      lastTime = time;
      requestAnimationFrame(loop);
    }

    function nextCard() {
      if (window.innerWidth < 768) { showPage((current + 1) % dots.length); }
    }
    function startAuto() {
      stopAuto();
      timer = setInterval(nextCard, 3000);
    }
    function stopAuto() {
      if (timer) { clearInterval(timer); timer = null; }
    }

    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () { showPage(i); startAuto(); });
    });

    var rail = track.parentNode;
    rail.addEventListener('mouseenter', function () { paused = true; stopAuto(); });
    rail.addEventListener('mouseleave', function () { paused = false; startAuto(); });

    window.addEventListener('resize', function () { pos = pos % originalCount; moveTrack(false); });
    lightDot(0);
    moveTrack(false);
    startAuto();
    requestAnimationFrame(loop);
  }
})();
