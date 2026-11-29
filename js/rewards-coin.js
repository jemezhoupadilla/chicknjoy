(function () {
  'use strict';

  if (document.getElementById('rewards-page') || document.querySelector('.rewards-coin')) { return; }

  var coin = document.createElement('a');
  coin.className = 'rewards-coin';
  coin.href = 'rewards.html';
  coin.setAttribute('aria-label', 'Click for rewards');
  coin.innerHTML =
    '<img class="rewards-coin__icon" src="assets/rewards/coin-star.svg" alt="">' +
    '<span class="rewards-coin__tip">Click for rewards!</span>';
  document.body.appendChild(coin);
})();
