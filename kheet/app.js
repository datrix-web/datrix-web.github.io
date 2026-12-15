/* KHEET store — catalogue, grid, fitting room */
(function () {
  'use strict';

  var ASSET = 'products/';
  var FIT = 'fitting/';
  var FIT_BASE = FIT + 'base.webp';

  var PRODUCTS = [
    { id: 'camel-wool-trench-coat', name: 'Camel Wool Trench Coat', price: 449, was: null, rating: 3.9, img: 'camel-wool-trench-coat', fit: 'camel-wool-trench-coat', isNew: true },
    { id: 'army-green-puffer-jacket', name: 'Army Green Puffer Jacket', price: 189, was: 229, rating: 4.1, img: 'army-green-puffer-jacket', fit: 'army-green-puffer-jacket', isNew: true },
    { id: 'indigo-denim-trucker-jacket', name: 'Indigo Denim Trucker Jacket', price: 119, was: null, rating: 3.6, img: 'indigo-denim-trucker-jacket', fit: 'indigo-denim-trucker-jacket', isNew: true },
    { id: 'olive-bomber-jacket', name: 'Olive Bomber Jacket', price: 159, was: null, rating: 4.4, img: 'olive-bomber-jacket', fit: 'olive-bomber-jacket', isNew: true },
    { id: 'dark-brown-leather-biker-jacket', name: 'Dark Brown Leather Biker Jacket', price: 349, was: 429, rating: 3.8, img: 'dark-brown-leather-biker-jacket', fit: 'dark-brown-leather-biker-jacket', isNew: true },
    { id: 'black-tee', name: 'Heavyweight Black Tee', price: 79, was: 99, rating: 4.6, img: 'black-tee', fit: 'black-tee' }
  ];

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
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>'
  };

  /* ---------- render ---------- */
  function money(n) { return '$' + n; }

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

  function cardHTML(p) {
    var picked = state.picks.indexOf(p.id) > -1;
    var fx = p.fx ? ' style="--shot-f:' + p.fx + '"' : '';
    var price = '<span>' + money(p.price) + '</span>' +
      (p.was ? '<s>' + money(p.was) + '</s><em class="tag">Sale</em>' : '');
    return '' +
      '<article class="card" data-id="' + p.id + '">' +
        '<div class="card-clip">' +
          '<img class="shot" src="' + ASSET + p.img + '.webp" alt="' + p.name + '"' + fx + '>' +
          '<span class="corner" aria-hidden="true"></span>' +
        '</div>' +
        '<img class="ghost" src="' + ASSET + p.img + '.webp" alt="" aria-hidden="true"' + fx + '>' +
        '<div class="chips">' +
          '<button class="chip chip-heart" type="button" aria-label="Save ' + p.name + ' to favourites" aria-pressed="false">' + ICON.heart + '</button>' +
          '<button class="chip chip-hanger' + (picked ? ' is-on' : '') + '" type="button" aria-pressed="' + picked + '" data-hanger="' + p.id + '" aria-label="' + (picked ? 'Remove from the fitting room' : 'Add to fitting room') + '">' + ICON.hanger + '</button>' +
          '<span class="tip" role="tooltip">' + (picked ? 'Remove from the fitting room' : 'Add to fitting room') + '</span>' +
        '</div>' +
        '<span class="rating"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.6 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.8l5.9-.9z"/></svg>' + p.rating.toFixed(1) + '</span>' +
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
      return '<div class="thumb"><img src="' + ASSET + p.img + '.webp" alt="' + p.name + '"' + fx + '>' +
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
    var top = productById(picks[picks.length - 1]);
    return ((top && top.fit) || picks[picks.length - 1]) + '.webp';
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

    function show() {
      if (token !== currentSrc) return;
      next.classList.add('is-on');
      prev.classList.remove('is-on');
      activeLayer = 1 - activeLayer;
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

  function setFitOpen(open) {
    state.fitOpen = open;
    fit.classList.toggle('is-open', open && window.matchMedia('(max-width:720px)').matches);
    fit.classList.toggle('is-hidden', !open);
    document.body.classList.toggle('fit-closed', !open);
    if (open) setScrim(false);
  }

  function setScrim(on) {
    var s = $('.scrim');
    if (!s) {
      s = document.createElement('div');
      s.className = 'scrim';
      document.body.appendChild(s);
      s.addEventListener('click', function () {
        setFitOpen(false);
        $('#filterPanel').hidden = true;
      });
    }
    s.classList.toggle('is-on', !!on);
  }

  $('#fitClose').addEventListener('click', function () { setFitOpen(false); });
  $('#mFit').addEventListener('click', function () {
    var open = fit.classList.contains('is-open') || !fit.classList.contains('is-hidden');
    setFitOpen(!open);
    if (!open && window.matchMedia('(max-width:720px)').matches) setScrim(true);
  });
  $('#fitReset').addEventListener('click', function () {
    state.picks = [];
    syncPicks();
  });
  $('#fitApi').addEventListener('click', function () {
    window.open('https://wa.me/201091870978?text=' + encodeURIComponent('Hi KHEET, I would like an API key for the fitting room.'), '_blank', 'noopener');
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
  grid.addEventListener('click', function (e) {
    var hanger = e.target.closest('[data-hanger]');
    if (hanger) { togglePick(hanger.getAttribute('data-hanger')); return; }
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
    }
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
    setScrim(true);
    filterPanel.classList.add('sheet');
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
  if (/static/.test(window.location.hash)) document.documentElement.classList.add('no-anim');
  applyHash();
  render();
  syncPicks();
  updateMannequin(true);
  if (window.matchMedia('(max-width:720px)').matches && !fit.classList.contains('is-open')) {
    fit.classList.remove('is-open');
    fit.classList.add('is-hidden');
    document.body.classList.add('fit-closed');
  }
})();
