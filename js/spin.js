(function () {
  'use strict';

  document.querySelectorAll('.rice-card, .extras-card').forEach(function (card) {
    var bowl = card.querySelector('.spin-group');
    if (!bowl) { return; }
    var angle = 0;
    card.addEventListener('mouseenter', function () {
      angle += 180;
      bowl.style.transform = 'rotate(' + angle + 'deg)';
    });
  });
})();
