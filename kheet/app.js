/* KHEET store — catalogue, grid, fitting room */
(function () {
  'use strict';

  var ASSET = 'products/';
  var FIT = 'fitting/';
  var FIT_BASE = FIT + 'base.webp';

  var PRODUCTS = (window.KHEET_PRODUCTS || []).slice();

  var SECTIONS = {
    home: { title: 'All Pieces', filter: function () { return true; } },
    shop: { title: 'Shop', filter: function () { return true; } },
    new: { title: 'New Arrivals', filter: function (p) { return !!p.isNew; } }
  };

  var state = {
    section: 'new',
    sort: 'new',
    filters: {},
    picks: [],
    cart: 2,
    fitOpen: true
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var grid = $('#grid');
  var sectionTitle = $('#sectionTitle');
  var sectionCount = $('#sectionCount');

  /* ---------- icons ---------- */
  var ICON = {
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.2s-7.3-4.5-7.3-9.7A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 7.3 3.5c0 5.2-7.3 9.7-7.3 9.7z"/></svg>',
    hanger: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.9 6.4a2 2 0 1 0-3.9.5c0 .6.3 1.1.7 1.5v1.3L3.3 14.6v1.6h17.4v-1.6l-7.4-4.9V8.4"/></svg>',
    cart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.6 8.6h12.8l-.9 10.2a1.5 1.5 0 0 1-1.5 1.4H8a1.5 1.5 0 0 1-1.5-1.4z"/><path d="M9.2 8.6V6.8a2.8 2.8 0 0 1 5.6 0v1.8"/><path d="M12 12.4v4M10 14.4h4"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>',
    wa: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16.04 4.2c-6.5 0-11.78 5.27-11.78 11.77 0 2.07.54 4.1 1.57 5.88L4.2 27.8l6.1-1.6a11.75 11.75 0 0 0 5.74 1.47h.01c6.49 0 11.77-5.28 11.77-11.78 0-3.14-1.22-6.1-3.45-8.32a11.7 11.7 0 0 0-8.33-3.45zm0 21.5c-1.8 0-3.56-.48-5.1-1.4l-.36-.21-3.79.99 1.01-3.7-.24-.38a9.77 9.77 0 0 1-1.5-5.22c0-5.4 4.4-9.79 9.8-9.79 2.62 0 5.07 1.02 6.92 2.87a9.72 9.72 0 0 1 2.87 6.93c0 5.4-4.4 9.79-9.8 9.79zm5.37-7.33c-.29-.15-1.74-.86-2.01-.96-.27-.1-.47-.15-.66.15-.2.29-.77.95-.94 1.15-.17.19-.35.22-.64.07-.29-.15-1.24-.46-2.36-1.46-.87-.78-1.46-1.74-1.63-2.03-.17-.29-.02-.45.13-.6.13-.13.29-.34.44-.51.15-.17.2-.29.29-.49.1-.19.05-.36-.02-.51-.07-.15-.66-1.6-.9-2.18-.24-.57-.48-.49-.66-.5h-.56c-.2 0-.51.07-.78.36-.27.29-1.02 1-1.02 2.44s1.05 2.83 1.19 3.02c.15.19 2.06 3.15 5 4.42.7.3 1.24.48 1.67.61.7.22 1.34.19 1.84.12.56-.08 1.74-.71 1.98-1.4.24-.68.24-1.27.17-1.39-.07-.12-.27-.19-.56-.34z"/></svg>'
  };

  /* ---------- render ---------- */
  function money(n) { return '$' + n; }

  var WA_NUMBER = '201091870978';

  /* Per-piece order link: opens WhatsApp with the name, the price and the
     piece code already written, so the shop knows exactly what is wanted. */
  /* The order message carries the piece and its code, and asks the shop to
     confirm price and availability. The customer fills their own name, phone
     and address inside WhatsApp, so no personal detail ever travels in the
     link, the browser history or any log. */
  function orderHref(p) {
    var code = p.code || ('KHEET-' + p.id.toUpperCase());
    var msg = "Hi KHEET, I'd like to order: " + p.name + '\n' +
      'Item code: ' + code + '\n' +
      'Please confirm the price and availability.\n\n' +
      'Name: \n' +
      'Phone: \n' +
      'Delivery address: ';
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg);
  }

  function visibleProducts() {
    var list = PRODUCTS.filter(SECTIONS[state.section].filter);
    var by = {
      new: function (a, b) { return PRODUCTS.indexOf(a) - PRODUCTS.indexOf(b); },
      name: function (a, b) { return a.name < b.name ? -1 : a.name > b.name ? 1 : 0; }
    }[state.sort] || function (a, b) { return PRODUCTS.indexOf(a) - PRODUCTS.indexOf(b); };
    return list.slice().sort(by);
  }

  function cardHTML(p, i) {
    var picked = state.picks.indexOf(p.id) > -1;
    var fx = p.fx ? ' style="--shot-f:' + p.fx + '"' : '';
    /* the grid never needs the full-size file: a 420px thumb covers a phone
       card at 2x, and retina desktop still picks the 700px file via srcset */
    var srcset = ' srcset="' + ASSET + 't/' + p.img + '.webp 420w, ' + ASSET + 'g/' + p.img + '.webp 600w"' +
      ' sizes="(max-width:720px) 46vw, 318px" width="700" height="875"';
    var loading = (typeof i === 'number' && i < 3)
      ? ' loading="eager" fetchpriority="high" decoding="async"'
      : ' loading="lazy" decoding="async"';
    /* Prices, prior prices and ratings are not shown: the shop quotes the
       price and confirms availability on WhatsApp. */
    var price = '<span class="price-note">Price on WhatsApp</span>';
    return '' +
      '<article class="card" data-id="' + p.id + '">' +
        '<div class="card-clip">' +
          '<img class="shot" src="' + ASSET + 't/' + p.img + '.webp"' + srcset + loading + ' alt="' + p.name + '"' + fx + '>' +
          '<span class="corner" aria-hidden="true"></span>' +
        '</div>' +
        '<img class="ghost" src="' + ASSET + 't/' + p.img + '.webp"' + srcset + loading + ' alt="" aria-hidden="true"' + fx + '>' +
        '<div class="chips">' +
          '<button class="chip chip-heart" type="button" aria-label="Save ' + p.name + ' to favourites" aria-pressed="false">' + ICON.heart + '</button>' +
          '<button class="chip chip-hanger' + (picked ? ' is-on' : '') + '" type="button" aria-pressed="' + picked + '" data-hanger="' + p.id + '" aria-label="' + (picked ? 'Remove from the fitting room' : 'Add to fitting room') + '">' + ICON.hanger + '</button>' +
          '<span class="tip" role="tooltip">' + (picked ? 'Remove from the fitting room' : 'Add to fitting room') + '</span>' +
        '</div>' +
        '<div class="meta">' +
          '<div><h3 class="pname">' + p.name + '</h3><p class="price">' + price + '</p></div>' +
          '<button class="addcart" type="button" data-cart="' + p.id + '" aria-label="Add ' + p.name + ' to cart">' + ICON.cart + '</button>' +
        '</div>' +
      '</article>';
  }

  function render() {
    var list = visibleProducts();
    grid.innerHTML = list.map(cardHTML).join('');
    sectionTitle.textContent = SECTIONS[state.section].title;
    sectionCount.textContent = list.length + (list.length === 1 ? ' product' : ' products');
    applyHoverHook();
  }

  /* ---------- picks ---------- */
  function productById(id) {
    for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i];
    return null;
  }

  /* One piece per slot: picking another bottom swaps the bottom out, picking
     another top replaces the top of the same layer. Shirt + jacket + trousers
     stack, because they sit on different layers of the body. */
  function togglePick(id) {
    var i = state.picks.indexOf(id);
    if (i > -1) {
      state.picks.splice(i, 1);
    } else {
      var slot = clsOf(id).slot;
      state.picks = state.picks.filter(function (pid) { return clsOf(pid).slot !== slot; });
      state.picks.push(id);
    }
    syncPicks();
  }

  function syncPicks() {
    $$('[data-hanger]').forEach(function (btn) {
      var id = btn.getAttribute('data-hanger');
      var on = state.picks.indexOf(id) > -1;
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', on ? 'Remove from the fitting room' : 'Add to fitting room');
      var tip = btn.nextElementSibling;
      if (tip && tip.classList.contains('tip')) {
        tip.textContent = on ? 'Remove from the fitting room' : 'Add to fitting room';
      }
    });
    renderThumbs();
    updateMannequin();
    var n = state.picks.length;
    $('#fitCount').textContent = n + (n === 1 ? ' piece' : ' pieces');
    $('#mFitCount').textContent = n;
  }

  function renderThumbs() {
    var wrap = $('#thumbs');
    if (!state.picks.length) {
      wrap.innerHTML = '<p class="thumb-empty">Nothing picked yet.</p>';
      return;
    }
    wrap.innerHTML = state.picks.map(function (id) {
      var p = productById(id);
      if (!p) return '';
      var fx = p.fx ? ' style="--shot-f:' + p.fx + '"' : '';
      return '<div class="thumb"><img src="' + ASSET + 't/' + p.img + '.webp" alt="' + p.name + '" width="420" height="525" loading="lazy" decoding="async"' + fx + '>' +
        '<button type="button" data-unpick="' + id + '" aria-label="Remove ' + p.name + '">' + ICON.x + '</button></div>';
    }).join('');
  }

  /* ---------- mannequin ----------
     Pieces are worn in layers, not stacked as whole pictures. Every render is
     the same mannequin in the same pose on the same backdrop, so an outfit is
     built from the real photos with one masked cutout per piece: the bottom
     brings the trousers or shorts and the legs below them, the inner top
     covers the torso, and an outer piece lies over both. A masked cutout
     carries no backdrop and no studio trousers, so nothing from another
     render can show through. One piece keeps its own photo, which is the
     sharpest. */
  var CLS = {
    'black-tee':                     { slot: 'inner' },
    'cream-linen-shirt':             { slot: 'inner' },
    'brown-corduroy-shirt':          { slot: 'inner' },
    'burgundy-flannel-shirt':        { slot: 'inner' },
    'olive-military-shirt':          { slot: 'inner' },
    'sand-linen-overshirt':          { slot: 'inner' },
    'ecru-knit-polo':                { slot: 'inner' },
    'navy-vneck-sweater':            { slot: 'inner' },
    'cream-cable-knit-sweater':      { slot: 'inner' },
    'grey-marl-sweatshirt':          { slot: 'inner' },
    'black-zip-hoodie':              { slot: 'inner' },
    'army-green-puffer-jacket':      { slot: 'outer' },
    'beige-harrington-jacket':       { slot: 'outer' },
    'black-quilted-jacket':          { slot: 'outer' },
    'camel-wool-trench-coat':        { slot: 'outer' },
    'charcoal-wool-overcoat':        { slot: 'outer' },
    'dark-brown-leather-biker-jacket': { slot: 'outer' },
    'grey-tracksuit-jacket':         { slot: 'outer' },
    'indigo-denim-trucker-jacket':   { slot: 'outer' },
    'navy-quilted-gilet':            { slot: 'outer' },
    'olive-bomber-jacket':           { slot: 'outer' },
    'olive-field-jacket':            { slot: 'outer' },
    'tan-leather-jacket':            { slot: 'outer' },
    'grey-wool-trousers':            { slot: 'bottom' },
    'navy-shorts':                   { slot: 'bottom' },
    'olive-chino-trousers':          { slot: 'bottom' },
    'stone-cargo-shorts':            { slot: 'bottom' },
    'white-linen-trousers':          { slot: 'bottom' }
  };

  function clsOf(id) {
    return CLS[id] || { slot: 'inner' };
  }

  /* One bottom and one piece per top layer: a new bottom replaces the last
     bottom, a second shirt or jacket replaces the one in that slot. */
  function outfitLayers(picks) {
    var bottom = null, inner = null, outer = null;
    picks.forEach(function (id) {
      var c = clsOf(id);
      if (c.slot === 'bottom') bottom = id;
      else if (c.slot === 'outer') outer = id;
      else inner = id;
    });
    if (!picks.length) return [{ src: FIT_BASE }];
    if (picks.length === 1) {
      var p = productById(picks[0]);
      return [{ src: FIT + ((p && p.fit) || picks[0]) + '.webp' }];
    }
    var out = [{ src: FIT_BASE }];
    if (bottom) out.push({ src: FIT + 'layer/' + bottom + '.webp' });
    if (inner) out.push({ src: FIT + 'layer/' + inner + '.webp' });
    if (outer) out.push({ src: FIT + 'layer/' + outer + '.webp' });
    return out;
  }

  var PLACEHOLDER = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="354" height="510" viewBox="0 0 354 510">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#b9bcc0"/><stop offset="1" stop-color="#8d9094"/></linearGradient></defs>' +
    '<rect width="354" height="510" fill="#e9e3d6"/>' +
    '<g fill="url(#g)">' +
    '<ellipse cx="177" cy="70" rx="26" ry="32"/>' +
    '<path d="M150 104h54l16 26 22 78-24 8-10-38v96h-62v-96l-10 38-24-8 22-78z"/>' +
    '<rect x="150" y="268" width="24" height="150" rx="11"/>' +
    '<rect x="180" y="268" width="24" height="150" rx="11"/>' +
    '<rect x="146" y="424" width="32" height="18" rx="9"/>' +
    '<rect x="176" y="424" width="32" height="18" rx="9"/>' +
    '</g></svg>'
  );

  var frames = [$('#fitA'), $('#fitB')];
  var activeFrame = 0;
  var currentKey = '';

  function updateMannequin(instant) {
    var list = outfitLayers(state.picks);
    var key = list.map(function (l) { return l.src; }).join(' ');
    if (key === currentKey && !instant) return;
    currentKey = key;
    var next = frames[1 - activeFrame];
    var prev = frames[activeFrame];
    var stage = $('#fitStage');
    if (stage) stage.classList.add('is-loading');
    next.innerHTML = list.map(function (l, i) {
      return '<img class="fit-img" src="' + l.src + '"' +
        ' alt="' + (i === 0 ? 'Mannequin wearing your picks' : '') + '">';
    }).join('');
    var imgs = [].slice.call(next.querySelectorAll('img'));
    if (!imgs.length) { if (stage) stage.classList.remove('is-loading'); return; }
    var token = key;
    var shown = false;
    var pending = imgs.length;
    function show() {
      if (shown || token !== currentKey) return;
      shown = true;
      next.classList.add('is-on');
      prev.classList.remove('is-on');
      activeFrame = 1 - activeFrame;
      if (stage) stage.classList.remove('is-loading');
    }
    function ready() { if (--pending <= 0) show(); }
    imgs.forEach(function (im, i) {
      im.addEventListener('error', function () {
        if (i === 0) { im.src = PLACEHOLDER; } else { im.style.display = 'none'; ready(); }
      });
      if (im.complete && im.naturalWidth) { ready(); return; }
      im.addEventListener('load', ready);
    });
    /* never leave the previous outfit on screen while layers decode: the
       frame is swapped quickly and any slow layer simply appears on arrival */
    setTimeout(show, 550);
  }

  /* ---------- fitting room chrome ---------- */
  var fit = $('#fit');

  function isSheetOpen() {
    return fit.classList.contains('is-open') && !fit.classList.contains('is-hidden');
  }

  /* The dim layer is not a stateful overlay any more. It is a plain element
     whose visibility is derived from the body classes below, so a closed sheet
     cannot leave a blocking backdrop behind, whatever path closed it, and it
     never intercepts a tap. */
  function syncOverlays() {
    var fp = document.getElementById('filterPanel');
    var mobile = window.matchMedia('(max-width:720px)').matches;
    document.body.classList.toggle('fit-open', mobile && isSheetOpen());
    document.body.classList.toggle('filters-open', mobile && !!(fp && !fp.hidden));
  }

  function setFitOpen(open) {
    var mobile = window.matchMedia('(max-width:720px)').matches;
    state.fitOpen = open;
    fit.classList.toggle('is-open', open && mobile);
    fit.classList.toggle('is-hidden', !open);
    document.body.classList.toggle('fit-closed', !open);
    syncOverlays();
  }

  /* Leaving the fitting room ends the try-on: every pick, the mannequin, the
     badges and the hangers go back to empty. Favourites and the cart are not
     part of the outfit and are left alone. Zooming is not a dismissal. */
  function dismissFit() {
    setFitOpen(false);
    if (state.picks.length) {
      state.picks = [];
      syncPicks();
    }
  }
  $('#fitClose').addEventListener('click', dismissFit);
  $('#mFit').addEventListener('click', function () {
    var open = fit.classList.contains('is-open') || !fit.classList.contains('is-hidden');
    if (open) dismissFit();
    else setFitOpen(true);
  });
  $('#fitReset').addEventListener('click', function () {
    state.picks = [];
    syncPicks();
  });
  $('#fitZoom').addEventListener('click', function () {
    var box = document.createElement('div');
    box.className = 'zoom';
    var shown = document.querySelector('.fit-frame.is-on') || frames[activeFrame];
    box.innerHTML = '<div class="zoom-stack" role="img" aria-label="Mannequin wearing your picks">' +
      shown.innerHTML + '</div>';
    document.body.appendChild(box);
    box.addEventListener('click', function () { box.remove(); });
  });

  /* ---------- grid events ---------- */
  /* ---------- pick flight ----------
     The picked garment visibly travels from its card into the fitting room,
     so a pick reads as "this piece goes in there". One throwaway element,
     removed on transition end and on a timeout, so it can never be left
     behind or block a tap. */
  function flyToFit(cardEl, p) {
    if (!cardEl || !p) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var shot = cardEl.querySelector('.shot');
    var target = window.matchMedia('(max-width:720px)').matches
      ? document.getElementById('mFit')
      : document.getElementById('fitStage');
    if (!shot || !target) return;
    var from = shot.getBoundingClientRect();
    var to = target.getBoundingClientRect();
    if (!from.width || !to.width) return;
    var fly = document.createElement('img');
    fly.className = 'fly';
    fly.src = shot.currentSrc || shot.src;
    fly.alt = '';
    fly.setAttribute('aria-hidden', 'true');
    fly.style.left = from.left + 'px';
    fly.style.top = from.top + 'px';
    fly.style.width = from.width + 'px';
    document.body.appendChild(fly);
    var dx = (to.left + to.width / 2) - (from.left + from.width / 2);
    var dy = (to.top + to.height / 2) - (from.top + from.height / 2);
    var len = Math.max(1, Math.sqrt(dx * dx + dy * dy));
    var arc = Math.min(90, len * 0.16) * (dx > 0 ? -1 : 1);
    fly.style.setProperty('--dx', dx + 'px');
    fly.style.setProperty('--dy', dy + 'px');
    fly.style.setProperty('--arc', arc + 'px');
    var done = false;
    function end() {
      if (done) return;
      done = true;
      if (fly.parentNode) fly.parentNode.removeChild(fly);
    }
    fly.addEventListener('animationend', end);
    setTimeout(end, 1400);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { fly.classList.add('is-flying'); });
    });
    target.classList.add('is-hit');
    setTimeout(function () { target.classList.remove('is-hit'); }, 560);
  }

  grid.addEventListener('click', function (e) {
    var hanger = e.target.closest('[data-hanger]');
    if (hanger) {
      var pickId = hanger.getAttribute('data-hanger');
      var adding = state.picks.indexOf(pickId) === -1;
      togglePick(pickId);
      if (adding) flyToFit(hanger.closest('.card'), productById(pickId));
      return;
    }
    var unpick = e.target.closest('[data-unpick]');
    if (unpick) { togglePick(unpick.getAttribute('data-unpick')); return; }
    var cart = e.target.closest('[data-cart]');
    if (cart) {
      state.cart++;
      $('#cartCount').textContent = state.cart;
      cart.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1)' }],
        { duration: 320, easing: 'cubic-bezier(.2,.7,.3,1)' }
      );
      return;
    }
    var heart = e.target.closest('.chip-heart');
    if (heart) {
      var on = heart.classList.toggle('is-on');
      heart.setAttribute('aria-pressed', String(on));
      return;
    }
    var card = e.target.closest('.card');
    if (card && !e.target.closest('button,a')) openPdp(card.getAttribute('data-id'));
  });

  $('#thumbs').addEventListener('click', function (e) {
    var unpick = e.target.closest('[data-unpick]');
    if (unpick) togglePick(unpick.getAttribute('data-unpick'));
  });

  /* ---------- nav / sort / filters ---------- */
  $$('.nav-link').forEach(function (btn) {
    btn.addEventListener('click', function () {
      $$('.nav-link').forEach(function (b) { b.classList.remove('is-active'); });
      btn.classList.add('is-active');
      state.section = btn.getAttribute('data-section');
      render();
    });
  });

  var sortBtn = $('#btnSort'), sortMenu = $('#sortMenu');
  sortBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    var open = sortMenu.classList.toggle('is-open');
    sortBtn.setAttribute('aria-expanded', String(open));
  });
  sortMenu.addEventListener('click', function (e) {
    var li = e.target.closest('li');
    if (!li) return;
    $$('#sortMenu li').forEach(function (n) { n.setAttribute('aria-selected', 'false'); });
    li.setAttribute('aria-selected', 'true');
    state.sort = li.getAttribute('data-sort');
    $('#sortLabel').textContent = li.textContent;
    sortMenu.classList.remove('is-open');
    sortBtn.setAttribute('aria-expanded', 'false');
    render();
  });
  document.addEventListener('click', function () {
    sortMenu.classList.remove('is-open');
    sortBtn.setAttribute('aria-expanded', 'false');
  });

  /* Tapping anywhere outside closes the sheet and the filter sheet. The dim
     layer never catches taps, so this keeps working even with a stale
     stylesheet or an older script in play. */
  document.addEventListener('click', function (e) {
    if (!window.matchMedia('(max-width:720px)').matches) return;
    if (!e.target.closest) return;
    /* A tap on the grid is a pick or a product, not a dismissal: with the
       sheet open the grid stays live so pieces can be added one after
       another. Only a tap on empty page area closes it. */
    if (e.target.closest('#fit') || e.target.closest('#grid') || e.target.closest('#mobilebar') || e.target.closest('#filterPanel') || e.target.closest('.pdp')) return;
    var fp = document.getElementById('filterPanel');
    var changed = false;
    if (isSheetOpen()) { dismissFit(); changed = true; }
    if (fp && !fp.hidden) { fp.hidden = true; changed = true; }
    if (changed) {
      syncOverlays();
      e.stopPropagation();
      e.preventDefault();
    }
  }, true);

  /* ---------- product window ----------
     The one place to order a piece. The card grid stays exactly as designed;
     tapping a card opens this panel with a single WhatsApp order button. */
  var pdp = null;

  function pdpHTML(p) {
    var price = '<p class="pdp-price"><span class="price-note">Price on WhatsApp</span></p>';
    var rating = '';
    return '<div class="pdp-panel" role="dialog" aria-modal="true" aria-label="' + p.name + '">' +
        '<button class="pdp-close" type="button" aria-label="Close">' + ICON.x + '</button>' +
        '<div class="pdp-stage"><img src="' + ASSET + p.img + '.webp" alt="' + p.name + '"></div>' +
        '<div class="pdp-info">' +
          rating +
          '<h2 class="pdp-name">' + p.name + '</h2>' +
          price +
          '<p class="pdp-code">' + (p.code || '') + '</p>' +
          '<a class="pdp-order" href="' + orderHref(p) + '">' +
            ICON.wa + '<span>Order on WhatsApp</span>' +
          '</a>' +
        '</div>' +
      '</div>';
  }

  function ensurePdp() {
    if (pdp) return pdp;
    pdp = document.createElement('div');
    pdp.className = 'pdp';
    document.body.appendChild(pdp);
    pdp.addEventListener('click', function (e) {
      if (e.target === pdp || e.target.closest('.pdp-close')) closePdp();
    });

    return pdp;
  }

  function openPdp(id) {
    var p = productById(id);
    if (!p) return;
    ensurePdp().innerHTML = pdpHTML(p);
    pdp.classList.add('is-on');
    document.body.classList.add('pdp-open');
  }

  function closePdp() {
    if (!pdp) return;
    pdp.classList.remove('is-on');
    pdp.innerHTML = '';
    document.body.classList.remove('pdp-open');
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closePdp();
  });

  /* ---------- screenshot / deep-link hooks ---------- */
  function applyHash() {
    var h = window.location.hash.replace(/^#/, '');
    if (!h) return;
    var params = {};
    h.split('&').forEach(function (kv) {
      var parts = kv.split('=');
      params[parts[0]] = decodeURIComponent(parts[1] || '');
    });
    if (params.picks !== undefined) {
      state.picks = params.picks ? params.picks.split(',').filter(productById) : [];
    }
    if (params.hover) window.__hover = params.hover;
    if (params.pdp) window.__pdp = params.pdp;
    if (params.fit === 'closed') setFitOpen(false);
    if (params.fit === 'open') { setFitOpen(true); }
    if (params.section && SECTIONS[params.section]) state.section = params.section;
  }

  function applyHoverHook() {
    $$('.card').forEach(function (c) { c.classList.remove('is-hover'); });
    $$('.chip-hanger').forEach(function (c) { c.classList.remove('is-hover'); });
    var id = window.__hover;
    if (!id) return;
    var card = $('.card[data-id="' + id + '"]');
    if (!card) return;
    card.classList.add('is-hover');
    var chip = $('.chip-hanger', card);
    if (chip) chip.classList.add('is-hover');
  }

  /* ---------- boot ---------- */
  if (window.matchMedia('(hover:none)').matches && 'ontouchstart' in window) {
    document.documentElement.classList.add('touch');
  }
  /* Returning from the Android back button or a bfcache restore must never
     land on a dimmed page. */
  window.addEventListener('pageshow', syncOverlays);
  window.addEventListener('resize', syncOverlays);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) syncOverlays();
  });
  if (/static/.test(window.location.hash)) document.documentElement.classList.add('no-anim');
  applyHash();
  render();
  syncPicks();
  updateMannequin(true);
  if (window.__pdp) openPdp(window.__pdp);
  if (window.matchMedia('(max-width:720px)').matches && !fit.classList.contains('is-open')) {
    fit.classList.remove('is-open');
    fit.classList.add('is-hidden');
    document.body.classList.add('fit-closed');
  }
})();
