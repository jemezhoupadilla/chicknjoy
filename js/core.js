window.CNJ = (function () {
  'use strict';

  function readUsers() {
    try {
      return JSON.parse(localStorage.getItem('cnj_users')) || [];
    } catch (err) {
      return [];
    }
  }

  function saveUsers(users) {
    localStorage.setItem('cnj_users', JSON.stringify(users));
  }

  function getCurrentEmail() {
    try {
      return localStorage.getItem('cnj_current');
    } catch (err) {
      return null;
    }
  }

  function setCurrentEmail(email) {
    if (email) {
      localStorage.setItem('cnj_current', email);
    } else {
      localStorage.removeItem('cnj_current');
    }
  }

  function nameFromEmail(email) {
    return email.split('@')[0];
  }

  var START_POINTS = 250;

  function pointsKey() {
    return 'cnj_points:' + (getCurrentEmail() || 'guest');
  }

  function getPoints() {
    try {
      var saved = localStorage.getItem(pointsKey());
      return saved === null ? START_POINTS : Number(saved);
    } catch (err) {
      return START_POINTS;
    }
  }

  function setPoints(n) {
    try {
      localStorage.setItem(pointsKey(), String(n));
    } catch (err) { }
  }

  var PRICES = {
    '2 pcs': 0,
    '3 pcs': 0,
    'Plain Rice': 20, 'Java Rice': 50, 'Kimchi Rice': 50,
    'Water': 25, 'Soda Can': 45, '1.5L Soda': 85
  };

  function money(n) { return '₱' + Number(n).toLocaleString('en-US'); }
  function escapeHtml(t) {
    return String(t).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  return {
    readUsers: readUsers,
    saveUsers: saveUsers,
    getCurrentEmail: getCurrentEmail,
    setCurrentEmail: setCurrentEmail,
    nameFromEmail: nameFromEmail,
    getPoints: getPoints,
    setPoints: setPoints,
    PRICES: PRICES,
    money: money,
    escapeHtml: escapeHtml,
    addToCart: function () {}
  };
})();
