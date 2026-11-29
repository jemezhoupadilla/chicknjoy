(function () {
  'use strict';
  var form = document.getElementById('contact-form');
  if (!form) { return; }
  var status = document.getElementById('cf-status');
  var fields = ['cf-name', 'cf-email', 'cf-address'];
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = 0;
    fields.forEach(function (id) {
      var input = document.getElementById(id);
      var value = input.value.trim();
      var ok = value !== '' && (id !== 'cf-email' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value));
      input.parentNode.classList.toggle('is-error', !ok);
      if (!ok) { bad++; }
    });
    status.className = 'contact__status';
    if (bad) {
      status.textContent = 'Please fill in your name, a valid email and your address.';
      status.classList.add('is-error');
      return;
    }
    try {
      var list = JSON.parse(localStorage.getItem('cnj_messages')) || [];
      list.push({
        date: new Date().toISOString(),
        name: document.getElementById('cf-name').value.trim(),
        email: document.getElementById('cf-email').value.trim(),
        address: document.getElementById('cf-address').value.trim(),
        message: document.getElementById('cf-message').value.trim()
      });
      localStorage.setItem('cnj_messages', JSON.stringify(list));
    } catch (err) { }
    form.reset();
    status.textContent = 'Thank you! We got your message and will get back to you soon.';
    status.classList.add('is-ok');
  });
})();
