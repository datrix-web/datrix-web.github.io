/* Fitting room builder — rows of pieces, then a composed look. */
(function () {
  'use strict';

  var GROUPS = [
    { k: 'top', label: 'Top', secs: ['tees', 'shirts'] },
    { k: 'bottom', label: 'Bottom', secs: ['pants', 'trousers'] },
    { k: 'shoes', label: 'Shoes', secs: ['shoes'] },
    { k: 'outer', label: 'Jacket (optional)', secs: ['outer', 'jackets'] }
  ];
  var STEPS = ['Putting the top on…', 'Settling the trousers…', 'Lacing the shoes…', 'Checking the mirror…', 'Almost there…'];
  var MOUNT_WINDOW = 60000;
  var RETRY_EVERY = 150;

  var picks = freshPicks();
  var state = freshState();
  var catalogue = null;
  var gen = 0;
  var retryTimer = null;
  var mountDeadline = 0;
  var fx = { timers: [], flyers: [], clock: null };

  function $(id) { return document.getElementById(id); }
  function freshPicks() { return { top: null, bottom: null, shoes: null, outer: null }; }
  function freshState() { return { busy: false, error: '', url: '', cached: false }; }
  function panelOpen() { var p = $('builder'); return !!p && !p.hidden; }

  function clearFx() {
    for (var i = 0; i < fx.timers.length; i++) clearTimeout(fx.timers[i]);
    fx.timers = [];
    for (var j = 0; j < fx.flyers.length; j++) {
      if (fx.flyers[j] && fx.flyers[j].parentNode) fx.flyers[j].parentNode.removeChild(fx.flyers[j]);
    }
    fx.flyers = [];
    if (fx.clock) { clearInterval(fx.clock); fx.clock = null; }
    var stage = $('frStage');
    if (stage) stage.classList.remove('is-busy');
  }

  function render() {
    var box = $('frLooks');
    if (!box) return;

    var chips = box.querySelectorAll('.bw-chip');
    for (var c = 0; c < chips.length; c++) {
      chips[c].classList.toggle('on', picks[chips[c].getAttribute('data-g')] === chips[c].getAttribute('data-id'));
    }

    var ready = !!(picks.top && picks.bottom && picks.shoes);

    var go = $('bwGo');
    if (go) {
      go.disabled = !ready || !!state.busy;
      go.textContent = state.busy ? 'Making the photo…' : 'Show the model wearing it';
    }
    var note = $('bwNote');
    if (note) note.textContent = state.error ? state.error : (ready ? '' : 'Pick a top, a bottom and shoes.');

    var cta = $('frCta');
    if (cta) {
      var label = cta.querySelector('span');
      if (label) label.textContent = state.busy ? 'Making the photo…' : (ready ? 'Show the model wearing it' : 'Pick a top, bottom and shoes');
      cta.classList.toggle('is-off', !ready || !!state.busy);
      cta.onclick = function (ev) { ev.preventDefault(); if (ready && !state.busy) generate(); };
    }

    var picked = [], total = 0;
    if (catalogue) {
      for (var g = 0; g < GROUPS.length; g++) {
        var id = picks[GROUPS[g].k];
        if (!id) continue;
        var list = catalogue[GROUPS[g].k] || [];
        for (var i = 0; i < list.length; i++) {
          if (list[i].id === id) { picked.push(list[i]); break; }
        }
      }
    }
    for (var p = 0; p < picked.length; p++) {
      var n = parseFloat(String(picked[p].price || '').replace(/[^0-9.]/g, ''));
      if (n) total += n;
    }

    var thumbs = $('frThumbs'), count = $('frCount'), hint = $('frHint2');
    if (hint) hint.textContent = '';
    if (thumbs) {
      thumbs.innerHTML = picked.map(function (it) {
        return '<div class="fr-thumb"><img src="' + it.src + '" alt="' + it.name + '" width="90" height="120"></div>';
      }).join('');
    }
    if (count) count.textContent = picked.length ? picked.length + (picked.length === 1 ? ' piece' : ' pieces') : '';
    var tot = $('frTotal');
    if (tot) tot.textContent = (total ? total : 0) + ' EGP';

    var dress = $('frDress');
    if (dress) dress.hidden = !state.busy;

    var model = $('frModel');
    if (model) {
      if (state.url) {
        model.src = state.url;
        model.style.visibility = 'visible';
        model.style.opacity = '1';
      } else {
        model.style.visibility = 'hidden';
        model.style.opacity = '0';
        if (model.getAttribute('src')) model.removeAttribute('src');
      }
    }
    var stage = $('frStage');
    if (stage) stage.classList.toggle('is-empty', !state.url && !state.busy);
    var tip = $('frTip');
    if (tip) tip.style.display = 'none';

    var cap = $('bwCap');
    if (!cap) {
      var anchor = $('frStage');
      if (anchor && anchor.parentNode) {
        cap = document.createElement('p');
        cap.id = 'bwCap';
        cap.className = 'bw-cap';
        anchor.parentNode.insertBefore(cap, anchor.nextSibling);
      }
    }
    if (cap) {
      cap.textContent = state.error ? state.error
        : state.busy ? 'Making your photo…'
        : state.url ? (state.cached ? 'Saved combination — instant.' : 'Your model is wearing the picks.')
        : 'Pick a piece from each row and press the button.';
    }

    var retry = $('bwRetry');
    if (state.error && !retry && note && note.parentNode) {
      var b = document.createElement('button');
      b.type = 'button';
      b.id = 'bwRetry';
      b.className = 'bw-retry';
      b.textContent = 'Try again';
      note.parentNode.appendChild(b);
    }
    if (!state.error && retry) retry.remove();
  }

  function readCatalogue() {
    var out = { top: [], bottom: [], shoes: [], outer: [] };
    var secs = document.querySelectorAll('.sec');
    for (var s = 0; s < secs.length; s++) {
      var key = null, sec = secs[s].getAttribute('data-sec');
      for (var g = 0; g < GROUPS.length; g++) if (GROUPS[g].secs.indexOf(sec) >= 0) key = GROUPS[g].k;
      if (!key) continue;
      var items = secs[s].querySelectorAll('.item[data-id]');
      for (var j = 0; j < items.length; j++) {
        var img = items[j].querySelector('img');
        if (!img) continue;
        var nm = items[j].querySelector('.caption b'), pr = items[j].querySelector('.caption span');
        var src = img.getAttribute('src') || img.getAttribute('data-src') || '';
        out[key].push({
          id: items[j].getAttribute('data-id'),
          slug: src.replace(/^.*\//, '').replace(/-front\.(?:webp|avif)$/, ''),
          src: src,
          name: nm ? nm.textContent : '',
          price: pr ? pr.textContent : ''
        });
      }
    }
    return out;
  }

  function build(box) {
    catalogue = readCatalogue();
    var html = '';
    for (var g = 0; g < GROUPS.length; g++) {
      var grp = GROUPS[g];
      html += '<div class="bw-row"><div class="bw-head"><b>' + grp.label + '</b></div><div class="bw-strip">';
      var list = catalogue[grp.k] || [];
      for (var i = 0; i < list.length; i++) {
        var it = list[i];
        html += '<button type="button" class="bw-chip" data-g="' + grp.k + '" data-id="' + it.id + '" data-slug="' + it.slug + '" title="' + it.name + '">'
          + '<img src="' + it.src + '" alt="" loading="lazy" decoding="async" width="120" height="160"><span>' + it.name + '</span></button>';
      }
      html += '</div></div>';
    }
    html += '<div class="bw-go"><button type="button" class="bw-btn" id="bwGo" disabled>Show the model wearing it</button>'
      + '<p class="bw-note" id="bwNote">Pick a top, a bottom and shoes first.</p></div>';

    box.className = 'fr-looks bw-wrap';
    box.innerHTML = html;

    if (!box.__bwBound) {
      box.__bwBound = true;
      box.addEventListener('click', function (ev) {
        var chip = ev.target && ev.target.closest ? ev.target.closest('.bw-chip') : null;
        if (chip) {
          var g2 = chip.getAttribute('data-g'), id2 = chip.getAttribute('data-id');
          picks[g2] = picks[g2] === id2 ? null : id2;
          state.error = '';
          render();
          return;
        }
        var t = ev.target;
        if (t && (t.id === 'bwGo' || t.id === 'bwRetry')) generate();
      });
    }
    render();
  }

  function flyIn() {
    var stage = $('frStage');
    if (!stage) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var host = document.querySelector('.builder-in') || document.body;
    var rect = stage.getBoundingClientRect();
    var imgs = [].slice.call(document.querySelectorAll('#frThumbs .fr-thumb img'));
    if (reduce || !rect.width || !imgs.length) return;
    var size = Math.min(72, Math.round(rect.width * 0.26), Math.floor((rect.height - 48) / (1.36 * imgs.length)));
    var top = rect.top + 12, left = rect.left + 12;
    imgs.forEach(function (img, idx) {
      var r = img.getBoundingClientRect();
      if (!r.width) return;
      var fly = document.createElement('img');
      fly.src = img.currentSrc || img.src;
      fly.alt = '';
      fly.className = 'fr-fly';
      fly.style.cssText = 'position:fixed;z-index:5;pointer-events:none;object-fit:contain;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;opacity:0;transform:translate(0,0) scale(.7);transition:transform .6s cubic-bezier(.22,.8,.24,1),opacity .4s ease;will-change:transform,opacity';
      host.appendChild(fly);
      fx.flyers.push(fly);
      var sc = size / r.width, hh = r.height * sc;
      var dx = left - r.left, dy = (top + idx * (hh + 8)) - r.top;
      fx.timers.push(setTimeout(function () {
        fly.style.opacity = '1';
        fly.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + sc + ')';
      }, 40 + 120 * idx));
      fx.timers.push(setTimeout(function () { fly.style.opacity = '0'; }, 2200 + 40 * idx));
    });
    var dress = $('frDress');
    if (dress) {
      var b = dress.querySelector('b'), i = dress.querySelector('i'), t0 = Date.now();
      if (b) b.textContent = STEPS[0];
      if (i) i.textContent = '0s';
      fx.clock = setInterval(function () {
        var secs = Math.round((Date.now() - t0) / 1000);
        if (i) i.textContent = secs + 's';
        if (b) b.textContent = STEPS[Math.min(STEPS.length - 1, Math.floor(secs / 7))];
      }, 1000);
    }
  }

  function generate() {
    if (state.busy || !(picks.top && picks.bottom && picks.shoes)) return;
    var myGen = gen, started = Date.now();
    state.busy = true;
    state.error = '';
    state.url = '';
    render();
    var stage = $('frStage');
    if (stage) stage.classList.add('is-busy');
    flyIn();

    var guard = setTimeout(function () {
      if (myGen !== gen || !state.busy) return;
      state.busy = false;
      state.error = 'The room is busy — try again.';
      clearFx();
      render();
    }, 45000);
    fx.timers.push(guard);

    var slugs = {};
    if (catalogue) {
      for (var g = 0; g < GROUPS.length; g++) {
        var list = catalogue[GROUPS[g].k] || [];
        for (var i = 0; i < list.length; i++) slugs[list[i].id] = list[i].slug;
      }
    }

    window.LookProvider.renderLook({
      topId: slugs[picks.top] || null,
      bottomId: slugs[picks.bottom] || null,
      shoesId: slugs[picks.shoes] || null,
      outerId: (picks.outer && slugs[picks.outer]) || null
    }).then(function (res) {
      if (myGen !== gen) return;
      clearTimeout(guard);
      state.busy = false;
      state.url = res.url;
      state.cached = res.cached;
      window.__bwMs = Date.now() - started;
      render();
      var model = $('frModel');
      if (model) {
        model.style.transition = 'none';
        model.style.opacity = '0';
        model.style.transform = 'scale(1.02)';
        requestAnimationFrame(function () {
          model.style.transition = 'opacity .3s ease, transform .3s ease';
          model.style.opacity = '1';
          model.style.transform = 'scale(1)';
        });
      }
      for (var f = 0; f < fx.flyers.length; f++) fx.flyers[f].style.opacity = '0';
      var st = $('frStage');
      if (st) st.classList.remove('is-busy');
      if (fx.clock) { clearInterval(fx.clock); fx.clock = null; }
      fx.timers.push(setTimeout(function () { if (myGen === gen) clearFx(); }, 700));
    }).catch(function (err) {
      if (myGen !== gen) return;
      clearTimeout(guard);
      state.busy = false;
      state.error = (err && err.message) || "Couldn't make the photo. Try again.";
      clearFx();
      render();
    });
  }

  function attempt() {
    retryTimer = null;
    var box = $('frLooks');
    if (box) { build(box); return; }
    if (!panelOpen()) return;
    if (Date.now() > mountDeadline) return;
    retryTimer = setTimeout(attempt, RETRY_EVERY);
  }

  function mount() {
    gen++;
    picks = freshPicks();
    state = freshState();
    catalogue = null;
    clearFx();
    if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
    mountDeadline = Date.now() + MOUNT_WINDOW;
    attempt();
  }

  window.__builderMount = mount;
  if ($('frLooks')) mount();
})();
