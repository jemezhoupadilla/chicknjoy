(function () {
  'use strict';
  var escapeHtml = CNJ.escapeHtml;

  var overlay = null;
  var lastFocus = null;
  var onClose = null;

  function close() {
    if (!overlay) { return; }
    var done = onClose;
    overlay.remove();
    overlay = null;
    onClose = null;
    document.body.classList.remove('demo-modal-open');
    document.removeEventListener('keydown', onKey);
    if (lastFocus && lastFocus.focus) { lastFocus.focus(); }
    if (done) { done(); }
  }

  function onKey(e) {
    if (e.key === 'Escape') { close(); }
  }

  // options: { title, lines: [string], note, button, href, variant, secondary, onClose }
  function open(options) {
    close();
    lastFocus = document.activeElement;
    onClose = options.onClose || null;

    var body = (options.lines || []).map(function (line) {
      return '<p>' + escapeHtml(line).replace(/\n/g, '<br>') + '</p>';
    }).join('');
    var note = options.note ? '<p class="demo-modal__note">' + escapeHtml(options.note) + '</p>' : '';
    var actions = options.href
      ? '<a class="demo-modal__btn" href="' + escapeHtml(options.href) + '">' + escapeHtml(options.button) + '</a>'
      : '<button type="button" class="demo-modal__btn" data-close>' + escapeHtml(options.button) + '</button>';
    if (options.secondary) {
      actions += '<button type="button" class="demo-modal__btn demo-modal__btn--ghost" data-close-secondary>' +
        escapeHtml(options.secondary) + '</button>';
    }

    overlay = document.createElement('div');
    overlay.className = 'demo-modal' + (options.variant ? ' demo-modal--' + options.variant : '');
    overlay.innerHTML =
      '<div class="demo-modal__box" role="dialog" aria-modal="true" aria-labelledby="demo-modal-title">' +
        '<h2 class="demo-modal__title" id="demo-modal-title">' + escapeHtml(options.title) + '</h2>' +
        '<div class="demo-modal__body">' + body + note + '</div>' +
        '<div class="demo-modal__actions">' + actions + '</div>' +
      '</div>';
    document.body.appendChild(overlay);
    document.body.classList.add('demo-modal-open');
    document.addEventListener('keydown', onKey);

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay && options.variant !== 'success') { close(); }
    });
    var closeBtn = overlay.querySelector('[data-close]');
    if (closeBtn) { closeBtn.addEventListener('click', close); }
    var secondaryBtn = overlay.querySelector('[data-close-secondary]');
    if (secondaryBtn) {
      secondaryBtn.addEventListener('click', function () {
        close();
        if (options.onSecondary) { options.onSecondary(); }
      });
    }
    var primary = overlay.querySelector('.demo-modal__btn');
    if (primary) { primary.focus(); }
  }

  CNJ.modal = { open: open, close: close };
})();
