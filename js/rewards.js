(function () {
  'use strict';
  var getPoints = CNJ.getPoints;
  var setPoints = CNJ.setPoints;

  var valueEl = document.getElementById('points-value');
  var cards = document.querySelectorAll('.reward');
  if (!valueEl) { return; }

  function render(bump) {
    var points = getPoints();
    valueEl.textContent = points;
    cards.forEach(function (card) {
      var cost = Number(card.querySelector('.reward__btn').getAttribute('data-points'));
      card.classList.toggle('is-short', points < cost);
    });
    if (bump) {
      valueEl.classList.remove('is-bump');
      void valueEl.offsetWidth;
      valueEl.classList.add('is-bump');
    }
  }

  function redeem(name, cost) {
    var points = getPoints();
    if (points < cost) {
      CNJ.modal.open({
        title: 'Not enough points',
        lines: ['You need ' + (cost - points) + ' more points to redeem ' + name + '.\nKeep enjoying our chicken to earn more!'],
        button: 'Back to rewards'
      });
      return;
    }
    CNJ.modal.open({
      title: 'Redeem ' + name + '?',
      lines: [cost + ' points will be used.\nYou will have ' + (points - cost) + ' points left.'],
      button: 'Yes, redeem',
      secondary: 'Cancel',
      onSecondary: function () { }
    });
    var confirmBtn = document.querySelector('.demo-modal [data-close]');
    confirmBtn.addEventListener('click', function () {
      setPoints(getPoints() - cost);
      render(true);
      CNJ.modal.open({
        title: 'Enjoy your reward!',
        lines: [name + ' has been redeemed.\nShow this screen at the counter.'],
        note: 'Prototype only \u2014 this is a demo redemption.',
        button: 'Back to rewards'
      });
    });
  }

  document.querySelectorAll('.reward__btn').forEach(function (button) {
    button.addEventListener('click', function () {
      redeem(button.getAttribute('data-name'), Number(button.getAttribute('data-points')));
    });
  });

  render(false);
})();
