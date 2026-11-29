(function () {
  'use strict';
  var PRICES = CNJ.PRICES;
  var money = CNJ.money;

  function addToCart(item) { CNJ.addToCart(item); }

  var modal = document.getElementById('cart-modal');
  if (modal) {
    var modalBox = modal.querySelector('.modal__box');
    var modalImg = document.getElementById('modal-img');
    var modalName = document.getElementById('modal-name');
    var modalDesc = document.getElementById('modal-desc');
    var modalPrice = document.getElementById('modal-price');
    var modalQty = document.getElementById('modal-qty');
    var modalAdd = document.getElementById('modal-add');
    var modalTotal = document.getElementById('modal-total');
    var quantity = 0;
    var basePrice = 0;
    var lastButton = null;

    function readChoices() {
      var groups = modal.querySelectorAll('.modal__pills');
      function picked(g) {
        var out = [];
        if (!g) { return out; }
        g.querySelectorAll('.modal-pill.is-selected').forEach(function (p) { out.push(p.textContent.trim()); });
        return out;
      }
      return { pieces: picked(groups[0]), addons: picked(groups[1]), drinks: picked(groups[2]) };
    }

    function unitPrice() {
      var c = readChoices();
      var total = basePrice;
      c.pieces.concat(c.addons, c.drinks).forEach(function (name) { total += (PRICES[name] || 0); });
      return total;
    }

    function updateTotal() {
      var unit = unitPrice();
      modalTotal.textContent = quantity > 0 ? 'Total: ' + money(unit * quantity) : money(unit) + ' each';
    }

    function setQuantity(n) {
      quantity = Math.max(0, Math.min(99, n));
      modalQty.textContent = quantity;
      updateTotal();
    }

    function openModal(button) {
      lastButton = button;

      modalImg.src = button.getAttribute('data-img');
      modalImg.alt = button.getAttribute('data-name');
      modalName.textContent = button.getAttribute('data-name');
      modalDesc.textContent = button.getAttribute('data-desc');

      var isExtra = button.getAttribute('data-popup') === 'extra';
      modal.classList.toggle('modal--simple', isExtra);
      if (isExtra) {
        var pos = button.getAttribute('data-star').split(',');
        modalPrice.textContent = button.getAttribute('data-price');
        modalPrice.style.left = pos[0];
        modalPrice.style.top = pos[1];
        modalPrice.hidden = false;
      } else {
        modalPrice.hidden = true;
      }

      basePrice = parseInt(String(button.getAttribute('data-price') || '0').replace(/[^0-9]/g, ''), 10) || 0;

      modal.querySelectorAll('.modal-pill').forEach(function (p) { p.classList.remove('is-selected'); });
      setQuantity(0);
      modalAdd.textContent = 'Add To Cart';
      modalAdd.classList.remove('is-added');

      modal.hidden = false;
      document.body.classList.add('modal-open');
      modalBox.focus();
    }

    function closeModal() {
      modal.hidden = true;
      document.body.classList.remove('modal-open');
      if (lastButton) { lastButton.focus(); }
    }

    document.querySelectorAll('[data-popup]').forEach(function (button) {
      button.addEventListener('click', function (e) {
        e.preventDefault();
        openModal(button);
      });
    });

    modal.querySelector('[data-close]').addEventListener('click', closeModal);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.hidden) { closeModal(); }
    });

    modal.querySelectorAll('.qty-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        setQuantity(quantity + Number(b.getAttribute('data-qty')));
      });
    });

    modal.querySelectorAll('.modal__pills').forEach(function (group) {
      group.querySelectorAll('.modal-pill').forEach(function (pill) {
        pill.addEventListener('click', function () {
          if (group.getAttribute('data-pick') === 'one') {
            group.querySelectorAll('.modal-pill').forEach(function (p) {
              if (p !== pill) { p.classList.remove('is-selected'); }
            });
          }
          pill.classList.toggle('is-selected');
          updateTotal();
        });
      });
    });

    modalAdd.addEventListener('click', function () {
      if (quantity === 0) {
        modalQty.classList.remove('shake');
        void modalQty.offsetWidth;
        modalQty.classList.add('shake');
        return;
      }
      var isExtraItem = modal.classList.contains('modal--simple');
      var c = readChoices();
      var parts = [];
      if (!isExtraItem) { parts.push(c.pieces.length ? c.pieces[0] : '2 pcs'); }
      parts = parts.concat(c.addons, c.drinks);
      addToCart({
        name: modalName.textContent,
        detail: parts.join(' \u00b7 '),
        price: unitPrice(),
        qty: quantity,
        img: modalImg.getAttribute('src')
      });

      modalAdd.textContent = 'Added!';
      modalAdd.classList.add('is-added');
      setTimeout(closeModal, 800);
    });
  }
})();
