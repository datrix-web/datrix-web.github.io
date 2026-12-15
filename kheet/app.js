/* KHEET store — catalogue, grid, fitting room */
(function () {
  'use strict';

  var ASSET = 'products/';
  var FIT = 'fitting/';
  var FIT_BASE = FIT + 'base.webp';
  var LAYER = 'fitting/layer/';
  var LAYER_DATA = {"black-tee-under": "data:image/webp;base64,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"};
  function layerUrl(id) { return LAYER_DATA[id] || LAYER + (LAYER_FILE[id] || id + '.webp'); }
  /* the retraced edge set is stored under its upload names */
  var LAYER_FILE = {"army-green-puffer-jacket": "1-3-18-army-green-puffer-jacket.webp", "beige-harrington-jacket": "10-harr-v4.webp", "black-quilted-jacket": "7-6-black-quilted-jacket.webp", "black-tee": "7-black-tee.webp", "black-tee-under": "9-tee-crisp.webp", "black-zip-hoodie": "8-7-black-zip-hoodie.webp", "brown-corduroy-shirt": "1-cord-crisp3.webp", "cream-cable-knit-sweater": "9-cream-cable-knit-sweater.webp", "cream-cable-knit-sweater-under": "8-cream-cable-knit-sweater-under.webp", "ecru-knit-polo": "11-ecru-knit-polo.webp", "ecru-knit-polo-under": "10-ecru-knit-polo-under.webp", "grey-marl-sweatshirt": "1-grey-marl-sweatshirt.webp", "grey-marl-sweatshirt-under": "2-grey-marl-sweatshirt-under.webp", "indigo-denim-trucker-jacket": "3-5-14-indigo-denim-trucker-jacket.webp", "navy-quilted-gilet": "2-gilet-cut2.webp", "navy-vneck-sweater": "16-navy-vneck-sweater.webp", "navy-vneck-sweater-under": "15-navy-vneck-sweater-under.webp", "olive-bomber-jacket": "2-4-17-olive-bomber-jacket.webp", "grey-tracksuit-jacket": "11-track-v4.webp"};

  var SLOT = {
    'white-linen-trousers': 'bottom',
    'grey-wool-trousers': 'bottom',
    'olive-chino-trousers': 'bottom',
    'grey-marl-sweatshirt': 'inner',
    'navy-vneck-sweater': 'inner',
    'cream-cable-knit-sweater': 'inner',
    'black-tee': 'inner',
    'ecru-knit-polo': 'inner',
    'olive-bomber-jacket': 'outer',
    'indigo-denim-trucker-jacket': 'outer',
    'army-green-puffer-jacket': 'outer',
    'black-quilted-jacket': 'outer',
    'black-zip-hoodie': 'outer',
    'brown-corduroy-shirt': 'outer',
    'navy-quilted-gilet': 'outer'
  };
  var SLOT_ORDER = ['bottom', 'inner', 'outer'];
  function hasLayer(id) { return !!SLOT[id]; }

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
        (!hasLayer(p.id) ? '<span class="solo-tag">Shop only</span>' : '') +
        '<div class="card-clip">' +
          '<img class="shot" src="' + ASSET + 't/' + p.img + '.webp"' + srcset + loading + ' alt="' + p.name + '"' + fx + '>' +
          '<span class="corner" aria-hidden="true"></span>' +
        '</div>' +
        '<img class="ghost" src="' + ASSET + 't/' + p.img + '.webp"' + srcset + loading + ' alt="" aria-hidden="true"' + fx + '>' +
        '<div class="chips">' +
          '<button class="chip chip-heart" type="button" aria-label="Save ' + p.name + ' to favourites" aria-pressed="false">' + ICON.heart + '</button>' +
          (hasLayer(p.id)
            ? '<button class="chip chip-hanger' + (picked ? ' is-on' : '') + '" type="button" aria-pressed="' + picked + '" data-hanger="' + p.id + '" aria-label="' + (picked ? 'Remove from the fitting room' : 'Add to fitting room') + '">' + ICON.hanger + '</button>' +
              '<span class="tip" role="tooltip">' + (picked ? 'Remove from the fitting room' : 'Add to fitting room') + '</span>'
            : '') +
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
    if (state.section === 'new') {
      sectionCount.innerHTML = '<button id="allProducts" type="button" aria-label="Browse all products">' +
        list.length + ' of ' + PRODUCTS.length + ' products</button>';
    } else {
      sectionCount.textContent = list.length + ' products';
    }
    applyHoverHook();
  }

  sectionCount.addEventListener('click', function () {
    if (state.section === 'new') $('.nav-link[data-section="shop"]').click();
  });

  /* ---------- picks ---------- */
  function productById(id) {
    for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i];
    return null;
  }

  function slotOf(id) { return SLOT[id] || 'outer'; }

  /* One piece per slot, and the strip is exactly what the mannequin wears:
     picking inside a slot swaps that slot only. A piece with no clean layer is
     not wearable in the fitting room at all, so it never joins the strip. */
  function togglePick(id, deferMannequin) {
    if (!hasLayer(id)) return;
    if (state.picks.indexOf(id) > -1) {
      /* a hanger only ever puts on: taking a piece off is the strip's job */
      return;
    }
    var slot = slotOf(id);
    state.picks = state.picks.filter(function (pid) { return slotOf(pid) !== slot; });
    state.picks.push(id);
    syncPicks(deferMannequin, id);
  }

  /* taking a piece off is the strip's job only */
  function removePick(id) {
    var i = state.picks.indexOf(id);
    if (i < 0) return;
    if (slotOf(id) === 'inner') {
      /* nothing can hang on a bare torso: the top takes the outfit with it */
      state.picks = [];
      showFitHint('Pick a top first.');
    } else {
      state.picks.splice(i, 1);
      clearTimeout(hintTimer);
    }
    syncPicks(false, id);
  }

  /* the tapped card answers even when the tap cannot dress the mannequin */
  function nudgeCard(id) {
    var btn = document.querySelector('[data-hanger="' + id + '"]');
    var card = btn && btn.closest('.card');
    if (!card || !card.animate) return;
    card.animate(
      [{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }],
      { duration: 260, easing: 'ease-in-out' }
    );
  }

  /* A full outfit is a top plus a bottom; the jacket is optional. Half an outfit
     is not worn: the room keeps the shop mannequin and asks for the missing
     piece, so the strip, the counter and the mannequin never disagree. */
  function slotPicked(name) {
    return state.picks.some(function (pid) { return slotOf(pid) === name; });
  }
  function outfitComplete() {
    /* the mannequin wears whatever is picked: the dummy's own tee is part of the shop */
    return true;
  }
  function roomLine() {
    if (!state.picks.length) return 'Tap any piece to wear it.';
    if (!slotPicked('bottom')) return 'Trousers are the shop mannequin\u2019s own.';
    return 'One bottom, one top, one jacket. A new pick swaps its own layer.';
  }
  function shownPicks() {
    return state.picks.slice();
  }

  var hintTimer = null;
  function showFitHint(text) {
    var note = $('#fitNote');
    if (!note) return;
    note.textContent = text;
    clearTimeout(hintTimer);
    hintTimer = setTimeout(function () {
      note.textContent = roomLine();
    }, 2600);
  }

  function syncPicks(deferMannequin, pickId) {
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
    if (deferMannequin) {
      /* the piece is on its way to the mannequin: warm the composite now and
         let it fade in when the garment lands */
      mannequinDeferred = true;
      var warm = new Image();
      var wp = pickId ? productById(pickId) : null;
      var wsrc = wp && state.picks.length === 1 ? FIT + (wp.fit || wp.id) + '.webp' : layerSrc(pickId) || (wp ? FIT + (wp.fit || wp.id) + '.webp' : '');
      if (wsrc) warm.src = wsrc;
    } else {
      mannequinDeferred = false;
      updateMannequin();
    }
    var n = shownPicks().length;
    $('#fitCount').textContent = n + (n === 1 ? ' piece' : ' pieces');
    $('#mFitCount').textContent = n;
  }

  function renderThumbs() {
    var wrap = $('#thumbs');
    var picks = shownPicks();
    if (!picks.length) {
      wrap.innerHTML = '<p class="thumb-empty">' + (state.picks.length ? 'Nothing on the mannequin yet.' : 'Nothing picked yet.') + '</p>';
      return;
    }
    var ordered = picks.slice().sort(function (a, b) {
      function rank(id) { return hasLayer(id) ? SLOT_ORDER.indexOf(slotOf(id)) : SLOT_ORDER.length; }
      return rank(a) - rank(b);
    });
    wrap.innerHTML = ordered.map(function (id) {
      var p = productById(id);
      if (!p) return '';
      var fx = p.fx ? ' style="--shot-f:' + p.fx + '"' : '';
      return '<div class="thumb"><img src="' + ASSET + 't/' + p.img + '.webp" alt="' + p.name + '" width="420" height="525" loading="lazy" decoding="async"' + fx + '>' +
        '<button type="button" data-unpick="' + id + '" aria-label="Remove ' + p.name + '">' + ICON.x + '</button></div>';
    }).join('');
  }

  /* ---------- mannequin ----------
     Single picks use the original previews. For outfits, the selected
     trousers preview is the base and the hand-traced top layers sit above. */

  function layerSrc(id) {
    if (!id || !hasLayer(id) || slotOf(id) === 'bottom') return '';
    return layerUrl(id);
  }

  function slotPicks() {
    var out = {};
    state.picks.forEach(function (id) {
      if (!hasLayer(id)) return;
      out[slotOf(id)] = id;
    });
    return out;
  }

  var mannequinDeferred = false;

  var foundationSrc = FIT_BASE;
  var foundationToken = 0;
  function swapFoundation(src) {
    if (src === foundationSrc) return;
    foundationSrc = src;
    var token = ++foundationToken;
    var images = $$('.fit-foundation', $('#fitStage'));
    var old = images.filter(function (img) { return img.classList.contains('is-on'); })[0] || images[0];
    var next = images[0] === old ? images[1] : images[0];
    function show() {
      if (token !== foundationToken) return;
      next.classList.add('is-on');
      old.classList.remove('is-on');
    }
    next.onload = show;
    next.src = src;
    if (next.complete && next.naturalWidth) show();
  }

  function renderFit() {
    var stage = $('#fitStage');
    if (!stage) return;
    var by = slotPicks();
    if (!outfitComplete()) {
      /* the shop's own mannequin is the resting state: a dummy in a plain tee is
         normal shop furniture, and nothing else is on it */
      swapFoundation(FIT + 'base.webp');
      stage.querySelectorAll('.fit-layer').forEach(function (img) { img.classList.remove('is-on'); img.removeAttribute('src'); });
      var n0 = $('#fitNote');
      if (n0) n0.textContent = roomLine();
      return;
    }
    /* Worn alone, a garment is its own shop photo, exactly as it was shot: no cut-out,
       no feather, no halo. A cut-out exists only to sit over another piece, so the
       first layer is where it appears. */
    var aloneTop = null;
    if (!by.bottom) {
      var tops = SLOT_ORDER.filter(function (s) { return s !== 'bottom' && by[s]; });
      if (tops.length === 1) aloneTop = by[tops[0]];
    }
    if (aloneTop) {
      swapFoundation(FIT + ((productById(aloneTop) || {}).fit || aloneTop) + '.webp');
      stage.querySelectorAll('.fit-layer').forEach(function (img) { img.classList.remove('is-on'); img.removeAttribute('src'); });
      var na = $('#fitNote');
      if (na) na.textContent = roomLine();
      return;
    }
    /* Everything else is built from the bare-torso foundation: the mannequin's own body,
       so nothing shows that the visitor did not pick, whether that is one piece or
       three. The chosen trousers are the base; top and jacket sit above it. */
    swapFoundation(FIT + ((productById(by.bottom) || {}).fit || by.bottom || 'base') + '.webp');
    SLOT_ORDER.forEach(function (slot) {
      var img = stage.querySelector('.fit-layer[data-slot="' + slot + '"]');
      if (!img) return;
      var id = slot === 'bottom' ? null : by[slot];
      if (!id) {
        img.classList.remove('is-on');
        img.removeAttribute('src');
        return;
      }
      var src = slot === 'inner' && by.outer ? layerUrl(id + '-under') : layerSrc(id);
      if (img.getAttribute('src') !== src) img.setAttribute('src', src);
      img.classList.add('is-on');
    });
    var st = $('#fitStage');
    if (st) st.classList.remove('is-loading');
    var note = $('#fitNote');
    if (note) {
      $('#fitPicksLabel').textContent = 'Your picks';
      note.textContent = roomLine();
    }
  }

  function updateMannequin() {
    mannequinDeferred = false;
    renderFit();
  }

  /* ---------- fitting room chrome ---------- */
  var fit = $('#fit');

  function isSheetOpen() {
    return fit.classList.contains('is-open') && !fit.classList.contains('is-hidden');
  }

  /* visible on either layout: the desktop panel never carries is-open */
  function isFitVisible() {
    return !fit.classList.contains('is-hidden');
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
    if (!open) cancelFlight(true);   /* never leave a garment mid-air behind a closed sheet */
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
  $('#fitReset').addEventListener('click', function () {
    cancelFlight(false);
    state.picks = [];
    syncPicks();
  });
  $('#fitZoom').addEventListener('click', function () {
    var stage = $('#fitStage');
    if (!stage) return;
    var box = document.createElement('div');
    box.className = 'zoom';
    var clone = stage.cloneNode(true);
    clone.removeAttribute('id');
    clone.querySelectorAll('[id]').forEach(function (n) { n.removeAttribute('id'); });
    var z = clone.querySelector('.fit-zoom');
    if (z) z.remove();
    box.appendChild(clone);
    document.body.appendChild(box);
    box.addEventListener('click', function () { box.remove(); });
  });

  /* ---------- grid events ---------- */
  /* ---------- pick flight ----------
     The picked garment leaves its card and lands on the mannequin in the
     fitting room. FIT_GEO holds, for every piece, where the garment sits
     inside its own cutout image (x, y, w, h as fractions of that image) and
     where the same piece sits on the composite mannequin (centre x, centre y,
     width, as fractions of the composite). Both are measured from the shipped
     images, so the flight ends exactly where the piece appears once the
     composite takes over: no jump and no slide at the hand-off. */

  var FIT_GEO = {
    'beige-harrington-jacket':[0.05,0.105,0.9,0.851,0.51,0.349,0.348],
    'black-quilted-jacket':[0.05,0.14,0.9,0.816,0.499,0.349,0.385],
    'black-zip-hoodie':[0.062,0.055,0.877,0.901,0.49,0.359,0.387],
    'brown-corduroy-shirt':[0.05,0.112,0.9,0.844,0.497,0.353,0.388],
    'burgundy-flannel-shirt':[0.065,0.055,0.868,0.901,0.497,0.349,0.379],
    'charcoal-wool-overcoat':[0.23,0.055,0.54,0.901,0.494,0.41,0.392],
    'cream-cable-knit-sweater':[0.05,0.164,0.9,0.792,0.497,0.393,0.346],
    'cream-linen-shirt':[0.055,0.055,0.89,0.901,0.492,0.434,0.346],
    'ecru-knit-polo':[0.09,0.055,0.82,0.901,0.562,0.315,0.275],
    'grey-marl-sweatshirt':[0.05,0.144,0.9,0.812,0.5,0.349,0.363],
    'grey-tracksuit-jacket':[0.05,0.067,0.9,0.889,0.501,0.339,0.367],
    'grey-wool-trousers':[0.293,0.055,0.412,0.901,0.511,0.546,0.312],
    'navy-quilted-gilet':[0.17,0.055,0.658,0.901,0.493,0.347,0.315],
    'navy-shorts':[0.085,0.055,0.83,0.901,0.5,0.562,0.283],
    'navy-vneck-sweater':[0.068,0.055,0.862,0.901,0.498,0.357,0.373],
    'olive-chino-trousers':[0.285,0.055,0.43,0.901,0.514,0.653,0.273],
    'olive-field-jacket':[0.05,0.099,0.9,0.857,0.5,0.347,0.375],
    'olive-military-shirt':[0.05,0.121,0.9,0.835,0.502,0.345,0.373],
    'sand-linen-overshirt':[0.05,0.113,0.9,0.843,0.523,0.39,0.369],
    'stone-cargo-shorts':[0.093,0.055,0.813,0.901,0.501,0.594,0.287],
    'tan-leather-jacket':[0.05,0.179,0.9,0.777,0.503,0.347,0.381],
    'white-linen-trousers':[0.243,0.055,0.512,0.9,0.5,0.675,0.313],
    'camel-wool-trench-coat':[0.237,0.04,0.527,0.92,0.502,0.466,0.371],
    'army-green-puffer-jacket':[0.05,0.092,0.9,0.816,0.503,0.348,0.379],
    'indigo-denim-trucker-jacket':[0.05,0.164,0.9,0.792,0.507,0.344,0.365],
    'olive-bomber-jacket':[0.05,0.129,0.9,0.827,0.5,0.339,0.375],
    'dark-brown-leather-biker-jacket':[0.05,0.048,0.9,0.904,0.505,0.34,0.362],
    'black-tee':[0.05,0.148,0.9,0.808,0.5,0.34,0.36]
  };

  var GEO_DEFAULT = [0.06, 0.06, 0.88, 0.88, 0.5, 0.35, 0.36];
  var FIT_W = 520, FIT_H = 650;   /* every fitting composite */

  function geoOf(p) {
    return (p && FIT_GEO[p.id]) || GEO_DEFAULT;
  }

  /* Where the mannequin's picture really sits inside the stage. The stage box
     is 4/5 but its max-height letterboxes the image, and the sheet can be
     mid-slide or scrolled, so this reads the layout box (offset*) and not the
     transformed rect. */
  function stageImageRect() {
    var stage = $('#fitStage');
    var fitEl = $('#fit');
    if (!stage || !fitEl) return null;
    var cs = window.getComputedStyle(fitEl);
    var left = fitEl.offsetLeft + (parseFloat(cs.borderLeftWidth) || 0) + stage.offsetLeft - fitEl.scrollLeft;
    var top = fitEl.offsetTop + (parseFloat(cs.borderTopWidth) || 0) + stage.offsetTop - fitEl.scrollTop;
    var w = stage.offsetWidth, h = stage.offsetHeight;
    if (!w || !h) return null;
    var k = Math.min(w / FIT_W, h / FIT_H);
    var cw = FIT_W * k, ch = FIT_H * k;
    return { left: left + (w - cw) / 2, top: top + (h - ch) / 2, width: cw, height: ch };
  }

  var flight = { el: null, anim: null, card: null, token: 0, timers: [] };

  function stopFlight() {
    flight.token++;
    flight.timers.forEach(function (t) { clearTimeout(t); });
    flight.timers = [];
    var st = $('#fitStage');
    if (st) st.classList.remove('is-settling');
    if (flight.anim) { try { flight.anim.cancel(); } catch (err) {} flight.anim = null; }
    if (flight.el && flight.el.parentNode) flight.el.parentNode.removeChild(flight.el);
    flight.el = null;
    if (flight.card) flight.card.classList.remove('is-flying-out');
    flight.card = null;
  }

  function cancelFlight(flush) {
    stopFlight();
    if (flush) flushMannequin();
  }

  /* the mannequin must never be left showing a state the picks no longer have */
  function flushMannequin() {
    if (!mannequinDeferred) return;
    mannequinDeferred = false;
    updateMannequin();
  }

  /* The move the shop's reference reel uses: the piece leaves its card
     already tilted and a touch small, lifts, arcs across the grid while the
     fitting room slides open in the same beat, and shrinks into the panel so
     it arrives just as the panel settles, with the worn image already there. */
  var FLY_TILT = -21;          /* degrees the piece carries out of the card */
  var flyOpenTimer = 0;

  function openForFlight() {
    fit.classList.add('is-flying-open');
    setFitOpen(true);
    if (fit.scrollTop) fit.scrollTop = 0;
    clearTimeout(flyOpenTimer);
    flyOpenTimer = setTimeout(function () { fit.classList.remove('is-flying-open'); }, 1000);
  }

  function flyToFit(cardEl, p) {
    var stage = $('#fitStage');
    var shot = cardEl && cardEl.querySelector('.shot');
    if (!stage) { flushMannequin(); return; }
    /* the fitting room is where the piece is going, so it has to be on screen:
       on a phone that is the sheet, on a desktop it is the panel */
    if (!isFitVisible()) openForFlight();
    if (!shot || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate) {
      flushMannequin();
      return;
    }

    var imgRect = stageImageRect();
    var sr = shot.getBoundingClientRect();
    if (!imgRect || !sr.width || !sr.height) { flushMannequin(); return; }

    stopFlight();

    var g = geoOf(p);
    var scx = sr.left + (g[0] + g[2] / 2) * sr.width;
    var scy = sr.top + (g[1] + g[3] / 2) * sr.height;
    var tx = imgRect.left + g[4] * imgRect.width;
    var ty = imgRect.top + g[5] * imgRect.height;
    var endScale = (g[6] * imgRect.width) / (g[2] * sr.width);
    if (!isFinite(endScale) || endScale <= 0) { flushMannequin(); return; }

    var dx = tx - scx, dy = ty - scy;
    var dist = Math.sqrt(dx * dx + dy * dy) || 1;
    /* the arc bows up and away from the grid, the way the reel's does */
    var amp = Math.min(80, Math.max(30, dist * 0.26));
    var nx = -dy / dist, ny = dx / dist;
    if (ny > 0) { nx = -nx; ny = -ny; }   /* the arc always bulges upward */
    var cx = dx * 0.5 + nx * amp * 2;
    var cy = dy * 0.5 + ny * amp * 2;

    var el = document.createElement('img');
    el.className = 'fly';
    el.src = shot.currentSrc || shot.src;
    el.alt = '';
    el.setAttribute('aria-hidden', 'true');
    el.style.left = sr.left + 'px';
    el.style.top = sr.top + 'px';
    el.style.width = sr.width + 'px';
    el.style.height = sr.height + 'px';
    el.style.transformOrigin = ((g[0] + g[2] / 2) * 100).toFixed(2) + '% ' +
      ((g[1] + g[3] / 2) * 100).toFixed(2) + '%';
    document.body.appendChild(el);
    cardEl.classList.add('is-flying-out');
    flight.el = el;
    flight.card = cardEl;

    var mobile = window.matchMedia('(max-width:720px)').matches;
    var dur = mobile ? 280 : 300;

    /* one quadratic arc, sampled into keyframes, so the piece travels a real
       curve instead of two straight lines joined at a corner */
    var N = 12, frames = [];
    for (var i = 0; i <= N; i++) {
      var t = i / N;
      var u = 1 - Math.pow(1 - t, 2.35);           /* quick off the card, long settle */
      var mx = 2 * (1 - u) * u * cx + u * u * dx;
      var my = 2 * (1 - u) * u * cy + u * u * dy;
      var rot = FLY_TILT * (1 - Math.pow(u, 1.7));
      var sc;
      if (u < 0.16) sc = 0.9 + 0.12 * (u / 0.16);   /* the lift: a touch larger */
      else sc = 1.02 + (endScale * 0.97 - 1.02) * Math.pow((u - 0.16) / 0.84, 1.25);
      frames.push({
        offset: t,
        transform: 'translate(' + mx.toFixed(1) + 'px,' + my.toFixed(1) + 'px) rotate(' +
          rot.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')'
      });
    }
    var anim = el.animate(frames, { duration: dur, fill: 'both', easing: 'linear' });
    flight.anim = anim;

    var token = flight.token;
    var landed = false;

    /* the worn image is already in place when the piece arrives: it comes up
       under the last half of the move, not after the landing */
    flight.timers.push(setTimeout(function () {
      if (token !== flight.token) return;
      stage.classList.add('is-settling');
      flushMannequin();
    }, Math.round(dur * 0.5)));

    function land() {
      if (landed || token !== flight.token) return;
      landed = true;
      el.classList.add('is-landing');
      if (flight.card) { flight.card.classList.remove('is-flying-out'); flight.card = null; }
      flushMannequin();
      flight.timers.push(setTimeout(function () {
        stage.classList.remove('is-settling');
        if (el.parentNode) el.parentNode.removeChild(el);
        if (flight.el === el) { flight.el = null; flight.anim = null; }
      }, 190));
    }

    /* the animation's own end, not a stopwatch: this stays correct when the
       browser runs animations at another rate */
    anim.finished.then(land, function () {});
    /* last resort: only when the animation itself has reached its end but the
       promise never reported it. A paused or slowed animation is never cut
       short, and a suspended tab lands as soon as it runs again. */
    flight.timers.push(setTimeout(function () {
      if (token !== flight.token || landed) return;
      if (anim.playState === 'finished' || (anim.currentTime || 0) >= dur - 16) land();
    }, 4000));
  }

  grid.addEventListener('click', function (e) {
    var hanger = e.target.closest('[data-hanger]');
    if (hanger) {
      var pickId = hanger.getAttribute('data-hanger');
      var adding = state.picks.indexOf(pickId) === -1;
      if (!adding) cancelFlight(true);   /* taking a piece off: nothing flies */
      togglePick(pickId, adding);
      if (adding) flyToFit(hanger.closest('.card'), productById(pickId));
      return;
    }
    var unpick = e.target.closest('[data-unpick]');
    if (unpick) { removePick(unpick.getAttribute('data-unpick')); return; }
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
    if (card && !e.target.closest('button,a')) {
      var cardId = card.getAttribute('data-id');
      if (hasLayer(cardId)) {
        /* anywhere on a wearable card wears it */
        if (state.picks.indexOf(cardId) === -1) {
          togglePick(cardId, true);
          flyToFit(card, productById(cardId));
        }
        return;
      }
      openPdp(cardId);
    }
  });

  $('#thumbs').addEventListener('click', function (e) {
    var unpick = e.target.closest('[data-unpick]');
    if (unpick) { cancelFlight(true); removePick(unpick.getAttribute('data-unpick')); }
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
    if (e.target.closest('#fit') || e.target.closest('#mobilebar') || e.target.closest('#filterPanel')) return;
    /* A tap on a product card is never a dismiss. It wears the piece (or opens
       its page) and must not be swallowed on its way to the grid, or the first
       tap after the sheet opens would do nothing. */
    if (e.target.closest('.card')) return;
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
      if (params.picks) params.picks.split(',').filter(productById).forEach(function (id) { if (state.picks.indexOf(id) < 0) togglePick(id, false); });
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
