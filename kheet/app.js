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
    new: { title: 'New Arrivals', filter: function (p) { return !!p.isNew; } },
    sale: { title: 'Sale', filter: function (p) { return !!p.was; } }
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

  /* Per-piece order link: opens WhatsApp with the name, the price and the
     piece code already written, so the shop knows exactly what is wanted. */
  /* Ordering is paused until the shop confirms its order number and whether
     this catalogue is real stock. Nothing is collected or sent from here. */
  var ORDER_PAUSED = 'Ordering opens soon — the shop is confirming its order line.';

  function orderNotice() {
    var t = document.getElementById('toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'toast';
      t.className = 'toast';
      t.setAttribute('role', 'status');
      document.body.appendChild(t);
    }
    t.textContent = ORDER_PAUSED;
    t.classList.add('is-on');
    clearTimeout(t._t);
    t._t = setTimeout(function () { t.classList.remove('is-on'); }, 3200);
  }

  function visibleProducts() {
    var list = PRODUCTS.filter(SECTIONS[state.section].filter);
    var f = state.filters;
    if (f.under200) list = list.filter(function (p) { return p.price < 200; });
    if (f.over200) list = list.filter(function (p) { return p.price >= 200; });
    if (f.top) list = list.filter(function (p) { return p.rating >= 4; });
    if (f.sale) list = list.filter(function (p) { return !!p.was; });
    var by = {
      new: function (a, b) { return PRODUCTS.indexOf(a) - PRODUCTS.indexOf(b); },
      low: function (a, b) { return a.price - b.price; },
      high: function (a, b) { return b.price - a.price; },
      rating: function (a, b) { return b.rating - a.rating; }
    }[state.sort];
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
    var price = p.price == null ? '' :
      '<span>' + money(p.price) + '</span>' +
      (p.was ? '<s>' + money(p.was) + '</s><em class="tag">Sale</em>' : '');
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
        (p.rating ? '<span class="rating"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.6 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.8l5.9-.9z"/></svg>' + Number(p.rating).toFixed(1) + '</span>' : '') +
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

  function togglePick(id) {
    var i = state.picks.indexOf(id);
    if (i > -1) state.picks.splice(i, 1);
    else state.picks.push(id);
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
     One place decides which composite shows:
       nothing picked -> base.webp
       one piece      -> that piece's file
       two or more    -> the topmost (last picked) piece's file
     Swap COMPOSITE_MODE to 'key' to load the joined-slug composites instead. */
  var COMPOSITE_MODE = 'topmost';

  function compositeFile(picks) {
    if (!picks.length) return 'base.webp';
    if (COMPOSITE_MODE === 'key') {
      return picks.map(function (id) {
        var p = productById(id);
        return (p && p.fit) || id;
      }).join('+') + '.webp';
    }
    for (var i = picks.length - 1; i >= 0; i--) {
      var p = productById(picks[i]);
      if (p && p.fit) return p.fit + '.webp';
    }
    return 'base.webp';
  }

  function fittingSrc(picks) {
    return FIT + compositeFile(picks);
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

  var layers = [$('#fitA'), $('#fitB')];
  var activeLayer = 0;
  var currentSrc = '';

  function updateMannequin(instant) {
    var src = fittingSrc(state.picks);
    if (src === currentSrc && !instant) return;
    currentSrc = src;
    var next = layers[1 - activeLayer];
    var prev = layers[activeLayer];
    var token = src;
    var stage = $('#fitStage');
    if (stage) stage.classList.add('is-loading');

    function show() {
      if (token !== currentSrc) return;
      next.classList.add('is-on');
      prev.classList.remove('is-on');
      activeLayer = 1 - activeLayer;
      if (stage) stage.classList.remove('is-loading');
    }

    next.onerror = function () {
      if (token !== currentSrc) return;
      if (src !== FIT_BASE) {
        next.onerror = function () {
          next.onerror = null;
          next.src = PLACEHOLDER;
        };
        next.src = FIT_BASE;
        currentSrc = FIT_BASE;
        token = FIT_BASE;
        return;
      }
      next.onerror = null;
      next.src = PLACEHOLDER;
    };
    next.onload = show;
    next.src = src;
    if (next.complete && next.naturalWidth) show();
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

  $('#fitClose').addEventListener('click', function () { setFitOpen(false); });
  $('#mFit').addEventListener('click', function () {
    var open = fit.classList.contains('is-open') || !fit.classList.contains('is-hidden');
    setFitOpen(!open);
  });
  var waBtn = $('#waBtn');
  if (waBtn) waBtn.addEventListener('click', orderNotice);
  $('#fitReset').addEventListener('click', function () {
    state.picks = [];
    syncPicks();
  });
  $('#fitZoom').addEventListener('click', function () {
    var img = layers[activeLayer];
    var box = document.createElement('div');
    box.className = 'zoom';
    box.innerHTML = '<img src="' + img.src + '" alt="Mannequin wearing your picks">';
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
    fly.style.height = from.height + 'px';
    document.body.appendChild(fly);
    var dx = (to.left + to.width / 2) - (from.left + from.width / 2);
    var dy = (to.top + to.height / 2) - (from.top + from.height / 2);
    var scale = Math.max(0.1, Math.min(0.5, (to.width * 0.5) / from.width));
    var started = Date.now();
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        fly.classList.add('is-flying');
        fly.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + scale + ')';
      });
    });
    var done = false;
    function end(e) {
      if (done) return;
      if (e && e.propertyName && e.propertyName !== 'transform') return;
      if (Date.now() - started < 450) return;
      done = true;
      if (fly.parentNode) fly.parentNode.removeChild(fly);
    }
    fly.addEventListener('transitionend', end);
    setTimeout(function () { end(); }, 900);
    target.classList.add('is-hit');
    setTimeout(function () { target.classList.remove('is-hit'); }, 420);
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

  var filterPanel = $('#filterPanel');
  $('#btnFilters').addEventListener('click', function () {
    var open = filterPanel.hidden;
    filterPanel.hidden = !open;
    $('#btnFilters').setAttribute('aria-expanded', String(open));
  });
  $('#mFilters').addEventListener('click', function () {
    filterPanel.hidden = false;
    setFitOpen(false);
    filterPanel.classList.add('sheet');
    syncOverlays();
  });
  filterPanel.addEventListener('click', function (e) {
    var chip = e.target.closest('[data-filter]');
    if (!chip) return;
    var key = chip.getAttribute('data-filter');
    state.filters[key] = !state.filters[key];
    chip.classList.toggle('is-on', state.filters[key]);
    render();
  });
  $('#btnReset').addEventListener('click', function () {
    state.filters = {};
    $$('.fchip').forEach(function (c) { c.classList.remove('is-on'); });
    render();
  });

  /* Tapping anywhere outside closes the sheet and the filter sheet. The dim
     layer never catches taps, so this keeps working even with a stale
     stylesheet or an older script in play. */
  document.addEventListener('click', function (e) {
    if (!window.matchMedia('(max-width:720px)').matches) return;
    if (!e.target.closest) return;
    if (e.target.closest('#fit') || e.target.closest('#mobilebar') || e.target.closest('#filterPanel')) return;
    var fp = document.getElementById('filterPanel');
    var changed = false;
    if (isSheetOpen()) { setFitOpen(false); changed = true; }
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
    var price = p.price == null ? '' :
      '<p class="pdp-price"><span>' + money(p.price) + '</span>' +
      (p.was ? '<s>' + money(p.was) + '</s><em class="tag">Sale</em>' : '') + '</p>';
    var rating = p.rating ? '<span class="rating pdp-rating"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.6 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.8l5.9-.9z"/></svg>' + Number(p.rating).toFixed(1) + '</span>' : '';
    return '<div class="pdp-panel" role="dialog" aria-modal="true" aria-label="' + p.name + '">' +
        '<button class="pdp-close" type="button" aria-label="Close">' + ICON.x + '</button>' +
        '<div class="pdp-stage"><img src="' + ASSET + p.img + '.webp" alt="' + p.name + '"></div>' +
        '<div class="pdp-info">' +
          rating +
          '<h2 class="pdp-name">' + p.name + '</h2>' +
          price +
          '<p class="pdp-code">' + (p.code || '') + '</p>' +
          '<p class="pdp-demo">Preview piece — not on sale yet.</p>' +
          '<button class="pdp-order is-off" type="button" id="orderPaused">' +
            ICON.wa + '<span>Ordering opens soon</span>' +
          '</button>' +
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
    pdp.addEventListener('click', function (e) {
      if (e.target.closest('#orderPaused')) orderNotice();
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
