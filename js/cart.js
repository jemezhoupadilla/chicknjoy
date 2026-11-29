(function () {
  'use strict';
  var money = CNJ.money;
  var escapeHtml = CNJ.escapeHtml;
  var getCurrentEmail = CNJ.getCurrentEmail;
  var nameFromEmail = CNJ.nameFromEmail;

  var CART_KEY = 'cnj_cart';
  var ORDERS_KEY = 'cnj_orders';

  function readCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (err) { return []; }
  }
  function writeCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cartItems)); } catch (err) { }
  }
  var cartItems = readCart();

  function cartCount() {
    return cartItems.reduce(function (sum, it) { return sum + it.qty; }, 0);
  }
  function cartTotal() {
    return cartItems.reduce(function (sum, it) { return sum + it.qty * it.price; }, 0);
  }

  var navInner = document.querySelector('.nav__inner');
  var cartButton = null;
  var cartBadge = null;
  if (navInner) {
    cartButton = document.createElement('button');
    cartButton.type = 'button';
    cartButton.className = 'nav__cart';
    cartButton.setAttribute('aria-label', 'Open cart');
    cartButton.innerHTML =
      '<svg viewBox="0 0 42 38" fill="none" stroke="currentColor" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M14 13V10a7 7 0 0 1 14 0v3"/><rect x="2.5" y="13" width="37" height="7" rx="2.5"/>' +
      '<path d="M6 20l3 14.5h24L36 20"/><path d="M15 25v5M21 25v5M27 25v5"/></svg>' +
      '<span class="nav__cart-count" aria-hidden="true">0</span>';
    navInner.appendChild(cartButton);
    cartBadge = cartButton.querySelector('.nav__cart-count');
  }

  var drawer = document.createElement('div');
  drawer.className = 'cart-drawer';
  drawer.id = 'cart-drawer';
  drawer.innerHTML =
    '<div class="cart-drawer__backdrop" data-cart-close></div>' +
    '<aside class="cart-panel" role="dialog" aria-modal="true" aria-label="Shopping cart" tabindex="-1">' +
      '<div class="cart-panel__top">' +
        '<button type="button" class="cart-back" data-cart-back>&#8249; Continue shopping</button>' +
        '<button type="button" class="cart-close" data-cart-close aria-label="Close cart">&times;</button>' +
      '</div>' +
      '<div class="cart-panel__head"><h2 id="cart-title">Shopping cart</h2><p id="cart-sub"></p></div>' +
      '<div class="cart-panel__body" id="cart-body"></div>' +
      '<div class="cart-panel__foot" id="cart-foot"></div>' +
    '</aside>';
  document.body.appendChild(drawer);

  var toast = document.createElement('div');
  toast.className = 'cart-toast';
  toast.setAttribute('role', 'status');
  document.body.appendChild(toast);

  var cartView = 'cart';
  var panel = drawer.querySelector('.cart-panel');
  var bodyBox = document.getElementById('cart-body');
  var footBox = document.getElementById('cart-foot');
  var subText = document.getElementById('cart-sub');
  var titleText = document.getElementById('cart-title');
  var backBtn = drawer.querySelector('[data-cart-back]');
  var toastTimer = null;

  function showToast(text) {
    toast.textContent = text;
    toast.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-show'); }, 1800);
  }

  function updateBadge() {
    if (!cartButton) { return; }
    var n = cartCount();
    cartBadge.textContent = n > 99 ? '99+' : n;
    cartButton.classList.toggle('has-items', n > 0);
    cartButton.setAttribute('aria-label', 'Open cart, ' + n + (n === 1 ? ' item' : ' items'));
  }

  function renderCart() {
    cartView = 'cart';
    var n = cartCount();
    titleText.textContent = 'Shopping cart';
    backBtn.innerHTML = '&#8249; Continue shopping';
    subText.textContent = n === 0 ? 'Your cart is empty' : 'You have ' + n + (n === 1 ? ' item' : ' items') + ' in your cart';

    if (cartItems.length === 0) {
      bodyBox.innerHTML = '<div class="cart-empty"><p>Nothing here yet.<br>Pick something tasty from the menu!</p>' +
        '<a class="btn btn--red" href="menu.html">Browse the menu</a></div>';
      footBox.innerHTML = '';
      footBox.hidden = true;
      return;
    }

    footBox.hidden = false;
    bodyBox.innerHTML = cartItems.map(function (it, i) {
      return '<div class="cart-item">' +
        (it.img ? '<img class="cart-item__img" src="' + escapeHtml(it.img) + '" alt="">' : '<span class="cart-item__img"></span>') +
        '<div><p class="cart-item__name">' + escapeHtml(it.name) + '</p>' +
          (it.detail ? '<p class="cart-item__detail">' + escapeHtml(it.detail) + '</p>' : '') + '</div>' +
        '<p class="cart-item__price">' + money(it.price * it.qty) + '</p>' +
        '<div class="cart-item__row">' +
          '<div class="cart-qty"><button type="button" data-change="-1" data-i="' + i + '" aria-label="One less">&minus;</button>' +
          '<span>' + it.qty + '</span>' +
          '<button type="button" data-change="1" data-i="' + i + '" aria-label="One more">+</button></div>' +
          '<button type="button" class="cart-remove" data-remove="' + i + '">Remove</button>' +
        '</div></div>';
    }).join('');

    footBox.innerHTML =
      '<div class="cart-total"><span>Subtotal</span><strong>' + money(cartTotal()) + '</strong></div>' +
      '<button type="button" class="cart-cta" data-checkout>Check Out</button>';
  }

  function renderCheckout() {
    cartView = 'checkout';
    titleText.textContent = 'Check out';
    backBtn.innerHTML = '&#8249; Back to cart';
    subText.textContent = cartCount() + (cartCount() === 1 ? ' item' : ' items') + ' · ' + money(cartTotal());

    var email = getCurrentEmail() || '';
    bodyBox.innerHTML =
      '<form class="checkout-form" id="checkout-form" novalidate>' +
        '<label>Full name<input type="text" id="co-name" name="name" autocomplete="name" required></label>' +
        '<label>Phone number<input type="tel" id="co-phone" name="phone" autocomplete="tel" inputmode="tel" required></label>' +
        '<label>Delivery address<textarea id="co-address" name="address" autocomplete="street-address" required></textarea></label>' +
        '<div><span style="font-size:13px;font-weight:600;">Payment</span>' +
          '<div class="pay-options" style="margin-top:6px;">' +
            '<label class="pay-option"><input type="radio" name="pay" value="Cash on delivery" checked><span>Cash on delivery</span></label>' +
          '</div></div>' +
        '<label>Notes (optional)<textarea id="co-notes" name="notes" placeholder="Extra sauce, no spice..."></textarea></label>' +
        '<p class="checkout-error" id="co-error" role="alert"></p>' +
      '</form>';
    footBox.hidden = false;
    footBox.innerHTML =
      '<div class="cart-total"><span>Total</span><strong>' + money(cartTotal()) + '</strong></div>' +
      '<button type="submit" form="checkout-form" class="cart-cta">Place Order</button>';

    var form = document.getElementById('checkout-form');
    if (email) { document.getElementById('co-name').value = nameFromEmail(email); }
    form.addEventListener('submit', placeOrder);
    document.getElementById('co-name').focus();
  }

  function placeOrder(e) {
    e.preventDefault();
    var name = document.getElementById('co-name').value.trim();
    var phone = document.getElementById('co-phone').value.trim();
    var address = document.getElementById('co-address').value.trim();
    var error = document.getElementById('co-error');

    if (name === '' || address === '') { error.textContent = 'Please type your name and delivery address.'; return; }
    if (phone.replace(/[^0-9]/g, '').length < 7) { error.textContent = 'Please type a valid phone number.'; return; }

    var order = {
      id: 'CNJ-' + String(Date.now()).slice(-6),
      date: new Date().toISOString(),
      name: name, phone: phone, address: address,
      payment: document.querySelector('input[name="pay"]:checked').value,
      notes: document.getElementById('co-notes').value.trim(),
      items: cartItems.slice(),
      total: cartTotal()
    };
    try {
      var orders = JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
      orders.push(order);
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    } catch (err) { }

    cartItems = [];
    writeCart();
    updateBadge();
    renderDone(order);
  }

  function renderDone(order) {
    cartView = 'done';
    titleText.textContent = 'Thank you!';
    subText.textContent = '';
    backBtn.innerHTML = '&#8249; Back to menu';
    bodyBox.innerHTML =
      '<div class="order-done"><h3>Order placed!</h3>' +
      '<p>Your order number is<br><strong>' + escapeHtml(order.id) + '</strong></p>' +
      '<p>Total: <strong>' + money(order.total) + '</strong> (' + escapeHtml(order.payment) + ')<br>' +
      'We will contact you at ' + escapeHtml(order.phone) + ' to confirm.</p></div>';
    footBox.hidden = false;
    footBox.innerHTML = '<button type="button" class="cart-cta" data-cart-close>Done</button>';
  }

  var lastFocus = null;
  function openCart() {
    lastFocus = document.activeElement;
    renderCart();
    drawer.classList.add('is-open');
    document.body.classList.add('cart-open');
    panel.focus();
  }
  function closeCart() {
    drawer.classList.remove('is-open');
    document.body.classList.remove('cart-open');
    if (cartView === 'done') { cartView = 'cart'; }
    if (lastFocus && lastFocus.focus) { lastFocus.focus(); }
  }

  function addToCart(item) {
    var found = null;
    cartItems.forEach(function (it) {
      if (it.name === item.name && it.detail === item.detail && it.price === item.price) { found = it; }
    });
    if (found) { found.qty = Math.min(99, found.qty + item.qty); } else { cartItems.push(item); }
    writeCart();
    updateBadge();
    if (cartButton) {
      cartButton.classList.remove('bump');
      void cartButton.offsetWidth;
      cartButton.classList.add('bump');
    }
    showToast('Added to cart ✓');
  }

  if (cartButton) { cartButton.addEventListener('click', openCart); }

  drawer.addEventListener('click', function (e) {
    var t = e.target.closest('button, [data-cart-close]');
    if (!t) { return; }
    if (t.hasAttribute('data-cart-close')) { closeCart(); return; }
    if (t.hasAttribute('data-cart-back')) {
      if (cartView === 'checkout') { renderCart(); } else { closeCart(); }
      return;
    }
    if (t.hasAttribute('data-checkout')) { renderCheckout(); return; }
    if (t.hasAttribute('data-change')) {
      var item = cartItems[Number(t.getAttribute('data-i'))];
      if (item) {
        item.qty += Number(t.getAttribute('data-change'));
        if (item.qty < 1) { cartItems.splice(Number(t.getAttribute('data-i')), 1); }
        if (item && item.qty > 99) { item.qty = 99; }
        writeCart(); updateBadge(); renderCart();
      }
      return;
    }
    if (t.hasAttribute('data-remove')) {
      cartItems.splice(Number(t.getAttribute('data-remove')), 1);
      writeCart(); updateBadge(); renderCart();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) { closeCart(); }
  });
  window.addEventListener('storage', function (e) {
    if (e.key === CART_KEY) { cartItems = readCart(); updateBadge(); if (drawer.classList.contains('is-open') && cartView === 'cart') { renderCart(); } }
  });

  document.querySelectorAll('.add-to-cart').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      var card = btn.closest('.menu-card');
      if (!card) { return; }
      e.preventDefault();
      var img = card.querySelector('.menu-card-image img');
      addToCart({
        name: card.querySelector('.menu-card-name').textContent.trim(),
        detail: document.body.getAttribute('data-pack') === 'whole' ? 'Whole Pack' : 'Half Pack',
        price: parseInt(card.querySelector('.menu-card-price').textContent.replace(/[^0-9]/g, ''), 10) || 0,
        qty: 1,
        img: img ? img.getAttribute('src') : ''
      });
    });
  });


  CNJ.addToCart = addToCart;
})();
