(function () {
  'use strict';
  var readUsers = CNJ.readUsers;
  var saveUsers = CNJ.saveUsers;
  var getCurrentEmail = CNJ.getCurrentEmail;
  var setCurrentEmail = CNJ.setCurrentEmail;
  var nameFromEmail = CNJ.nameFromEmail;

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function showMessage(text, type) {
    var box = document.getElementById('form-message');
    if (!box) { return; }
    box.textContent = text;
    box.className = 'auth__message ' + (type === 'error' ? 'is-error' : 'is-success');
  }

  function updateNavbar() {
    var email = getCurrentEmail();
    var signupButton = document.querySelector('[data-auth="signup"]');
    var loginLink = document.querySelector('[data-auth="login"]');

    if (!email) { return; }

    if (signupButton) {
      var greeting = document.createElement('span');
      greeting.className = 'nav__user';
      greeting.textContent = 'Hi, ' + nameFromEmail(email);
      signupButton.parentNode.insertBefore(greeting, signupButton);

      signupButton.textContent = 'Log Out';
      signupButton.setAttribute('href', '#');
      signupButton.addEventListener('click', logOut);
    }

    if (loginLink) {
      loginLink.textContent = 'Log Out';
      loginLink.setAttribute('href', '#');
      loginLink.addEventListener('click', logOut);
    }
  }

  function logOut(e) {
    e.preventDefault();
    setCurrentEmail(null);
    window.location.href = 'index.html';
  }

  updateNavbar();

  var signupForm = document.getElementById('signup-form');
  if (signupForm) {
    signupForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var emailField = document.getElementById('email');
      var passwordField = document.getElementById('password');
      var email = emailField.value.trim().toLowerCase();
      var password = passwordField.value;
      var users = readUsers();

      if (email === '' || password === '' || !document.getElementById('terms').checked) {
        CNJ.modal.open({
          title: 'Almost there',
          lines: ['Click both fields to add the sample details,\nthen accept the terms before creating an account.'],
          button: 'Back to form'
        });
        return;
      }
      if (!isValidEmail(email)) {
        showMessage('Please enter a valid email address.', 'error');
        return;
      }
      if (password.length < 6) {
        showMessage('Your password must have at least 6 characters.', 'error');
        return;
      }

      for (var i = 0; i < users.length; i++) {
        if (users[i].email === email) {
          showMessage('This email already has an account. Please log in.', 'error');
          return;
        }
      }

      users.push({ email: email, password: password });
      saveUsers(users);
      setCurrentEmail(email);

      CNJ.modal.open({
        title: 'You\u2019re all set!',
        lines: ['Your demo account has been created.\nThe sign-up flow is complete.'],
        note: 'Prototype only \u2014 no account or personal data has been saved.',
        button: 'Back To HomePage',
        href: 'index.html',
        variant: 'success'
      });
    });
  }

  var SAMPLE = { email: 'demo@chicknjoy.com', password: 'demo1234' };
  ['email', 'password'].forEach(function (id) {
    var field = document.getElementById(id);
    if (!field || !signupForm) { return; }
    field.addEventListener('click', function () {
      if (field.value === '') { field.value = SAMPLE[id]; }
    });
  });

  var LEGAL = {
    terms: {
      title: 'Terms of use',
      lines: [
        'This is a demonstration of the sign-up flow.\nNo account is created and no data is collected.',
        'Replace this sample with your approved terms\nbefore using the design in a real product.'
      ]
    },
    privacy: {
      title: 'Privacy policy',
      lines: [
        'This prototype uses sample details only.\nDo not enter real personal information.',
        'Replace this sample with your approved\nprivacy policy before launch.'
      ]
    }
  };

  document.querySelectorAll('[data-legal]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      var doc = LEGAL[link.getAttribute('data-legal')];
      CNJ.modal.open({ title: doc.title, lines: doc.lines, button: 'Back to sign up' });
    });
  });

  var loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var email = document.getElementById('email').value.trim().toLowerCase();
      var password = document.getElementById('password').value;
      var users = readUsers();

      if (email === '' || password === '') {
        showMessage('Please type your email and password.', 'error');
        return;
      }

      var found = false;
      for (var i = 0; i < users.length; i++) {
        if (users[i].email === email && users[i].password === password) {
          found = true;
        }
      }

      if (!found) {
        showMessage('Wrong email or password. No account yet? Sign up first.', 'error');
        return;
      }

      setCurrentEmail(email);
      showMessage('Welcome back! Taking you to the home page...', 'success');
      setTimeout(function () {
        window.location.href = 'index.html';
      }, 900);
    });
  }

  document.querySelectorAll('.social').forEach(function (button) {
    button.addEventListener('click', function () {
      showMessage(button.getAttribute('data-name') + ' login is not available yet. Please use your email.', 'error');
    });
  });
})();
