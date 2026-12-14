/* Fitting room builder — rows of pieces, instant preview, then a composed look. */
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
  var FADE_MS = 200;
  var PREFETCH_BUDGET = 40;

  var picks = freshPicks();
  var state = freshState();
  var catalogue = null;
  var gen = 0;
  var retryTimer = null;
  var mountDeadline = 0;
  var fx = { timers: [], flyers: [], clock: null };
  var layers = null;
  var activeLayer = null;
  var everShown = false;
  var shownKey = null;
  var queue = [];
  var queueBusy = 0;
  var budget = 0;
  var pfUsed = 0;
  var pfCap = 2;
  var hoverTimer = null;
  var lastGood = null;
  var runGuard = null;

  function $(id) { return document.getElementById(id); }
  function freshPicks() { return { top: null, bottom: null, shoes: null, outer: null }; }
  function freshState() { return { busy: false, error: '', url: '', cached: false }; }
  function panelOpen() { var p = $('builder'); return !!p && !p.hidden; }
  function provider() { return window.LookProvider || null; }

  /* ---------- image layers: two stacked images, 200ms crossfade ---------- */

  function ensureLayers() {
    var a = $('frModel');
    if (!a) return null;
    if (!layers || !layers.a || !layers.a.isConnected) {
      var b = $('frModel2');
      if (!b) {
        b = document.createElement('img');
        b.id = 'frModel2';
        b.className = 'fr-model fr-model-alt';
        b.alt = '';
        b.style.cssText = 'opacity:0;z-index:1;pointer-events:none;transition:opacity ' + FADE_MS + 'ms ease';
        a.parentNode.insertBefore(b, a.nextSibling);
      }
      a.style.transition = 'opacity ' + FADE_MS + 'ms ease';
      a.style.zIndex = '1';
      layers = { a: a, b: b };
      if (!activeLayer || !activeLayer.isConnected) activeLayer = null;
    }
    return layers;
  }

  function clearImage() {
    var L = ensureLayers();
    if (!L) return;
    L.a.style.opacity = '0';
    L.b.style.opacity = '0';
    activeLayer = null;
    shownKey = null;
    state.url = '';
  }

  function paint(url, key) {
    var L = ensureLayers();
    if (!L || !url) return;
    var current = activeLayer;
    if (current && (current.getAttribute('src') || '') === url && current.style.opacity === '1') {
      shownKey = key || shownKey;
      return;
    }
    var next = current === L.a ? L.b : L.a;
    var done = false;
    var reveal = function () {
      if (done) return;
      done = true;
      if (current) current.style.zIndex = '1';
      next.style.zIndex = '2';
      next.style.opacity = '1';
      if (current) current.style.opacity = '0';
      activeLayer = next;
      shownKey = key || shownKey;
      everShown = true;
    };
    next.src = url;
    next.style.visibility = 'visible';
    if (next.decode) {
      next.decode().then(reveal, reveal);
      setTimeout(reveal, 400);
    } else {
      reveal();
    }
  }

  /* ---------- picking state ---------- */

  function slugOf(kind) {
    var list = (catalogue && catalogue[kind]) || [];
    var id = picks[kind];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].slug;
    return null;
  }

  function payload() {
    return { topId: slugOf('top'), bottomId: slugOf('bottom'), shoesId: slugOf('shoes'), outerId: slugOf('outer') };
  }

  function same(a, b) {
    return a && b && a.topId === b.topId && a.bottomId === b.bottomId && a.shoesId === b.shoesId && a.outerId === b.outerId;
  }

  function ready() { return !!(picks.top && picks.bottom && picks.shoes); }

  function applyInstant(url, p) {
    state.busy = false;
    state.error = '';
    clearGuard();
    state.url = url;
    state.cached = true;
    lastGood = { url: url, key: provider() ? provider().keyFor(p) : null };
    var stage = $('frStage');
    if (stage) stage.classList.remove('is-busy');
    stopClock();
    render();
    paint(url, provider() ? provider().keyFor(p) : null);
  }

  /* ---------- order link + failure copy ---------- */

  function money(n) { return n + ' EGP'; }

  function waNumber() {
    var a = document.querySelector('a[href*="wa.me/"]');
    var m = a && (a.getAttribute('href') || '').match(/wa\.me\/(\d+)/);
    return m ? m[1] : '201091870978';
  }

  function itemOf(kind) {
    var list = (catalogue && catalogue[kind]) || [];
    var id = picks[kind];
    if (!id) return null;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function orderLink() {
    var M = window.KHEET_META || {};
    var lines = ['Hi KHEET, I would like to order:'];
    var total = 0, pieces = 0;
    for (var g = 0; g < GROUPS.length; g++) {
      var it = itemOf(GROUPS[g].k);
      if (!it) continue;
      var m = M[it.slug] || {};
      var size = (m.s && m.s.length) ? m.s[0] : '\u2014';
      var colour = m.c || '\u2014';
      var price = m.p || parseFloat(String(it.price || '').replace(/[^0-9.]/g, '')) || 0;
      total += price;
      pieces++;
      lines.push(it.name + ' \u2014 size ' + size + ' \u2014 colour ' + colour + ' \u2014 ' + money(price));
    }
    if (pieces < 3) return '';
    lines.push('Total: ' + money(total));
    return 'https://wa.me/' + waNumber() + '?text=' + encodeURIComponent(lines.join('\n'));
  }

  function errCopy(code) {
    if (code === 'rate_limited') return 'The fitting room is at its limit right now \u2014 try again in a few minutes.';
    if (code === 'daily_budget_spent') return "Today's fittings are used up \u2014 try again tomorrow.";
    return "We couldn't make a new photo just now.";
  }

  function fail(err) {
    state.busy = false;
    state.error = errCopy(err && err.code);
    clearGuard();
    clearFx();
    stopClock();
    var stage = $('frStage');
    if (stage) stage.classList.remove('is-busy');
    var dress = $('frDress');
    if (dress) dress.hidden = true;
    if (lastGood && lastGood.url) {
      state.url = lastGood.url;
      state.cached = true;
      paint(lastGood.url, lastGood.key);
    }
    render();
  }

  function cancelRun() {
    gen++;
    state.busy = false;
    clearGuard();
    clearFx();
    stopClock();
    var stage = $('frStage');
    if (stage) stage.classList.remove('is-busy');
    var dress = $('frDress');
    if (dress) dress.hidden = true;
  }

  /* ---------- render ---------- */

  function render() {
    var box = $('frLooks');
    if (!box) return;

    var chips = box.querySelectorAll('.bw-chip');
    for (var c = 0; c < chips.length; c++) {
      chips[c].classList.toggle('on', picks[chips[c].getAttribute('data-g')] === chips[c].getAttribute('data-id'));
    }

    var ok = ready();
    var go = $('bwGo');
    if (go) {
      go.disabled = !ok || !!state.busy;
      go.textContent = state.busy ? 'Making the photo…' : 'Show the model wearing it';
    }
    var note = $('bwNote');
    if (note) note.textContent = state.error ? state.error : (ok ? '' : 'Pick a top, a bottom and shoes.');

    var cta = $('frCta');
    if (cta) {
      var label = cta.querySelector('span');
      var href = (ok && !state.busy) ? orderLink() : '';
      if (href) {
        cta.href = href;
        cta.setAttribute('target', '_blank');
        cta.setAttribute('rel', 'noopener');
        cta.setAttribute('aria-disabled', 'false');
        cta.classList.remove('is-off');
        cta.classList.add('is-order');
        if (label) label.textContent = 'Order this outfit on WhatsApp';
      } else {
        cta.removeAttribute('href');
        cta.removeAttribute('target');
        cta.setAttribute('aria-disabled', 'true');
        cta.classList.remove('is-order');
        cta.classList.add('is-off');
        if (label) label.textContent = state.busy ? 'Making the photo…' : 'Pick a top, bottom and shoes';
      }
      cta.onclick = null;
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
    if (hint) hint.textContent = 'Saved looks open instantly. A new look takes a few seconds to make.';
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

    var stage = $('frStage');
    if (stage) stage.classList.toggle('is-empty', !state.url && !state.busy && !everShown);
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
      cap.classList.toggle('is-error', !!state.error);
      cap.textContent = state.error
        ? state.error + (state.url ? ' This is the last photo we made.' : '')
        : state.busy ? 'Making your photo…'
        : state.url ? 'Your model is wearing it.'
        : ok ? 'Getting the look ready…'
        : 'Pick a piece from each row and press the button.';
    }

    var retry = $('bwRetry');
    if (state.error && !retry && cap && cap.parentNode) {
      var b = document.createElement('button');
      b.type = 'button';
      b.id = 'bwRetry';
      b.className = 'bw-retry';
      b.textContent = 'Try again';
      cap.parentNode.insertBefore(b, cap.nextSibling);
    }
    if (!state.error && retry) retry.remove();
  }

  /* ---------- catalogue ---------- */

  function readCatalogue() {
    var out = { top: [], bottom: [], shoes: [], outer: [] };
    var items = document.querySelectorAll('.item[data-id]');
    for (var j = 0; j < items.length; j++) {
      var it = items[j];
      var sec = it.getAttribute('data-sec') || (it.parentNode && it.parentNode.closest ? (it.closest('.sec') ? it.closest('.sec').getAttribute('data-sec') : '') : '');
      var key = null;
      for (var g = 0; g < GROUPS.length; g++) if (GROUPS[g].secs.indexOf(sec) >= 0) key = GROUPS[g].k;
      if (!key) continue;
      var img = it.querySelector('img');
      if (!img) continue;
      var nm = it.querySelector('.caption b'), pr = it.querySelector('.caption span');
      var src = img.getAttribute('src') || img.getAttribute('data-src') || '';
      if (!src || !/-front\./.test(src)) continue;
      out[key].push({
        id: it.getAttribute('data-id'),
        slug: src.replace(/^.*\//, '').replace(/-front\.(?:webp|avif|jpg)$/, ''),
        src: src,
        name: nm ? nm.textContent : '',
        price: pr ? pr.textContent : ''
      });
    }
    return out;
  }

  /* ---------- background prefetch ---------- */

  function queueCombo(p) {
    var L = provider();
    if (!L || !L.peek || budget <= 0 || pfUsed >= pfCap) return;
    if (!p || !p.topId || !p.bottomId || !p.shoesId) return;
    if (L.peek(p)) return;
    var k = L.keyFor(p);
    for (var i = 0; i < queue.length; i++) if (queue[i].k === k) return;
    queue.push({ k: k, p: p });
    pump();
  }

  function pump() {
    while (queueBusy < 2 && queue.length) {
      (function () {
        var job = queue.shift();
        if (!job) return;
        queueBusy++;
        budget--;
        pfUsed++;
        var pr;
        try { pr = provider().renderLook(job.p); } catch (e) { pr = Promise.resolve(); }
        var done = function () { queueBusy--; pump(); };
        pr.then(done, done);
      })();
    }
  }

  function firstSlug(kind) {
    var list = (catalogue && catalogue[kind]) || [];
    return list.length ? list[0].slug : null;
  }

  function prefetchFor(kind, slug, full) {
    if (!catalogue || !slug) return;
    var shoes = firstSlug('shoes');
    var top = kind === 'top' ? slug : slugOf('top');
    var bottom = kind === 'bottom' ? slug : slugOf('bottom');
    var shoe = kind === 'shoes' ? slug : shoes;
    if (kind === 'top') {
      if (full) {
        var bottoms = catalogue.bottom || [];
        for (var i = 0; i < bottoms.length && i < 8; i++) {
          queueCombo({ topId: top, bottomId: bottoms[i].slug, shoesId: shoes, outerId: null });
        }
        return;
      }
      bottom = firstSlug('bottom');
    }
    if (!top) top = firstSlug('top');
    if (!bottom) bottom = firstSlug('bottom');
    if (kind === 'shoes' && !shoe) shoe = firstSlug('shoes');
    if (top && bottom && shoe) queueCombo({ topId: top, bottomId: bottom, shoesId: shoe, outerId: null });
  }

  /* ---------- instant preview ---------- */

  function armGuard(myGen) {
    clearGuard();
    runGuard = setTimeout(function () {
      runGuard = null;
      if (myGen !== gen || state.busy) return;
      fail({ code: 'timeout' });
    }, 45000);
  }

  function clearGuard() {
    if (runGuard) { clearTimeout(runGuard); runGuard = null; }
  }

  function afterPicks() {
    var p = payload();
    var L = provider();
    if (!(p.topId && p.bottomId && p.shoesId)) {
      if (!state.busy) { clearImage(); render(); }
      return;
    }
    var hit = L && L.peek ? L.peek(p) : null;
    if (hit) { applyInstant(hit, p); return; }
    if (state.busy) return;
    clearImage();
    state.error = '';
    render();
    var myGen = gen;
    if (!L) return;
    armGuard(myGen);
    L.renderLook(p).then(function (res) {
      if (myGen !== gen || state.busy) return;
      clearGuard();
      if (!same(p, payload())) return;
      applyInstant(res.url, p);
    }).catch(function (err) {
      if (myGen !== gen) return;
      clearGuard();
      fail(err);
    });
  }

  /* ---------- flying pieces + clock ---------- */

  function stopClock() {
    if (fx.clock) { clearInterval(fx.clock); fx.clock = null; }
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
      stopClock();
      fx.clock = setInterval(function () {
        var secs = Math.round((Date.now() - t0) / 1000);
        if (i) i.textContent = secs + 's';
        if (b) b.textContent = STEPS[Math.min(STEPS.length - 1, Math.floor(secs / 7))];
      }, 1000);
    }
  }

  function clearFx() {
    for (var i = 0; i < fx.timers.length; i++) clearTimeout(fx.timers[i]);
    fx.timers = [];
    for (var j = 0; j < fx.flyers.length; j++) {
      if (fx.flyers[j] && fx.flyers[j].parentNode) fx.flyers[j].parentNode.removeChild(fx.flyers[j]);
    }
    fx.flyers = [];
    stopClock();
    var stage = $('frStage');
    if (stage) stage.classList.remove('is-busy');
  }

  /* ---------- generation ---------- */

  function generate() {
    pfCap = pfUsed; queue.length = 0;
    if (state.busy || !ready()) return;
    var p = payload();
    var L = provider();
    if (!L) return;
    var hit = L.peek ? L.peek(p) : null;
    if (hit) { applyInstant(hit, p); return; }

    var myGen = gen;
    state.busy = true;
    state.error = '';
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

    L.renderLook(p).then(function (res) {
      if (myGen !== gen) return;
      clearTimeout(guard);
      var st = $('frStage');
      if (st) st.classList.remove('is-busy');
      for (var f = 0; f < fx.flyers.length; f++) fx.flyers[f].style.opacity = '0';
      window.__bwMs = Date.now() - (window.__bwStart || Date.now());
      applyInstant(res.url, p);
      fx.timers.push(setTimeout(function () { if (myGen === gen) clearFx(); }, 700));
    }).catch(function (err) {
      if (myGen !== gen) return;
      clearTimeout(guard);
      fail(err);
    });
  }

  /* ---------- build + mount ---------- */

  function build(box) {
    catalogue = readCatalogue();
    var html = '';
    for (var g = 0; g < GROUPS.length; g++) {
      var grp = GROUPS[g];
      html += '<div class="bw-row"><div class="bw-head"><b>' + grp.label + '</b></div>'
        + '<div class="bw-line">'
        + '<button type="button" class="bw-arrow bw-prev" aria-label="Scroll ' + grp.label + ' back"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M7.4 2.2 3.6 6l3.8 3.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'
        + '<div class="bw-strip">';
      var list = catalogue[grp.k] || [];
      for (var i = 0; i < list.length; i++) {
        var it = list[i];
        html += '<button type="button" class="bw-chip" data-g="' + grp.k + '" data-id="' + it.id + '" data-slug="' + it.slug + '" title="' + it.name + '">'
          + '<img src="' + it.src + '" alt="" loading="lazy" decoding="async" width="120" height="160"><span>' + it.name + '</span></button>';
      }
      html += '</div>'
        + '<button type="button" class="bw-arrow bw-next" aria-label="Scroll ' + grp.label + ' for more"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4.6 2.2 8.4 6l-3.8 3.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'
        + '</div></div>';
    }
    html += '<div class="bw-go"><button type="button" class="bw-btn" id="bwGo" disabled>Show the model wearing it</button>'
      + '<p class="bw-note" id="bwNote">Pick a top, a bottom and shoes first.</p></div>';

    box.className = 'fr-looks bw-wrap';
    box.innerHTML = html;

    var strips = box.querySelectorAll('.bw-line');
    for (var sI = 0; sI < strips.length; sI++) {
      (function (line) {
        var st = line.querySelector('.bw-strip');
        var pv = line.querySelector('.bw-prev');
        var nx = line.querySelector('.bw-next');
        if (!st || !pv || !nx) return;
        var sync = function () {
          var max = st.scrollWidth - st.clientWidth;
          var atStart = st.scrollLeft <= 2;
          var atEnd = max <= 2 || st.scrollLeft >= max - 2;
          pv.classList.toggle('is-off', atStart);
          nx.classList.toggle('is-off', atEnd);
        };
        st.addEventListener('scroll', sync, { passive: true });
        window.addEventListener('resize', sync);
        sync();
        setTimeout(sync, 260);
      })(strips[sI]);
    }

    if (!box.__bwBound) {
      box.__bwBound = true;

      box.addEventListener('click', function (ev) {
        var ar = ev.target && ev.target.closest ? ev.target.closest('.bw-arrow') : null;
        if (ar) {
          var ln = ar.closest('.bw-line');
          var st2 = ln ? ln.querySelector('.bw-strip') : null;
          if (st2) {
            var back = ar.classList.contains('bw-prev');
            st2.scrollBy({ left: (back ? -1 : 1) * Math.max(120, st2.clientWidth * 0.82), behavior: 'smooth' });
          }
          return;
        }
        var chip = ev.target && ev.target.closest ? ev.target.closest('.bw-chip') : null;
        if (chip) {
          var g2 = chip.getAttribute('data-g'), id2 = chip.getAttribute('data-id');
          picks[g2] = picks[g2] === id2 ? null : id2;
          state.error = '';
          render();
          if (g2 === 'top' && picks.top) prefetchFor('top', chip.getAttribute('data-slug'), true);
          afterPicks();
          return;
        }
        var t = ev.target;
        if (t && (t.id === 'bwGo' || t.id === 'bwRetry')) {
          window.__bwStart = Date.now();
          generate();
        }
      });

      var onHover = function (ev) {
        var chip = ev.target && ev.target.closest ? ev.target.closest('.bw-chip') : null;
        if (!chip) return;
        var kind = chip.getAttribute('data-g'), slug = chip.getAttribute('data-slug');
        if (hoverTimer) clearTimeout(hoverTimer);
        hoverTimer = setTimeout(function () { prefetchFor(kind, slug, false); }, 1000);
      };
      box.addEventListener('pointerover', onHover);
      box.addEventListener('focusin', onHover);
    }
    render();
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
    queue = [];
    queueBusy = 0;
    budget = PREFETCH_BUDGET;
    everShown = false;
    clearFx();
    clearImage();
    if (hoverTimer) { clearTimeout(hoverTimer); hoverTimer = null; }
    if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
    mountDeadline = Date.now() + MOUNT_WINDOW;
    attempt();
  }

  /* ---------- surprise me: one complete random look, state always consistent ---------- */

  function randOf(list) {
    return (list && list.length) ? list[Math.floor(Math.random() * list.length)] : null;
  }

  function surprise() {
    if (!catalogue) catalogue = readCatalogue();
    var top = randOf(catalogue.top), bottom = randOf(catalogue.bottom), shoes = randOf(catalogue.shoes);
    if (!top || !bottom || !shoes) return;
    cancelRun();
    picks.top = top.id;
    picks.bottom = bottom.id;
    picks.shoes = shoes.id;
    picks.outer = (Math.random() < 0.45 && catalogue.outer.length) ? randOf(catalogue.outer).id : null;
    state.error = '';
    state.url = '';
    state.cached = false;
    window.__bwStart = Date.now();
    render();
    afterPicks();
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest || !t.closest('#bDice')) return;
    ev.preventDefault();
    ev.stopPropagation();
    surprise();
  }, true);

  window.__builderMount = mount;
  if ($('frLooks')) mount();
})();

/* ---- v52: the room's zoom button opens the composed look full size ---- */
(function () {
  'use strict';

  var box = null;

  function byId(id) { return document.getElementById(id); }

  /* the visible layer is the one with a src and the highest opacity */
  function modelSrc() {
    var best = '', bestOp = 0;
    ['frModel', 'frModel2'].forEach(function (id) {
      var img = byId(id);
      if (!img) return;
      var src = img.getAttribute('src') || '';
      if (!src) return;
      var op = parseFloat(getComputedStyle(img).opacity || '1');
      if (op > bestOp) { bestOp = op; best = src; }
    });
    return bestOp > 0.05 ? best : '';
  }

  function close() {
    if (!box) return;
    var el = box;
    box = null;
    el.remove();
    document.documentElement.classList.remove('frzoom-open');
  }

  function open(src) {
    if (!src) return;
    close();
    var el = document.createElement('div');
    el.className = 'fr-light fr-light-model';
    el.innerHTML = '<img alt="" decoding="async"><button type="button" aria-label="Close">\u2715</button>';
    var img = el.querySelector('img');
    img.src = src;
    img.alt = 'The model wearing the outfit';
    el.addEventListener('click', close);
    document.body.appendChild(el);
    box = el;
    document.documentElement.classList.add('frzoom-open');
  }

  /* capture phase, so the room's own (idle) zoom handler never runs */
  document.addEventListener('click', function (e) {
    var t = e.target;
    var btn = t && t.closest ? t.closest('#frZoom') : null;
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    open(modelSrc());
  }, true);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && box) { e.stopPropagation(); close(); }
  }, true);

  /* the mobile room body needs the footer's real height to clear it */
  function footHeight() {
    var f = byId('bFoot');
    if (!f) return;
    var h = Math.round(f.getBoundingClientRect().height);
    if (h > 0) document.documentElement.style.setProperty('--fr-foot-h', h + 'px');
  }
  footHeight();
  window.addEventListener('resize', footHeight);
  window.addEventListener('orientationchange', footHeight);
  var tries = 0;
  var poll = setInterval(function () {
    footHeight();
    if (++tries > 20) clearInterval(poll);
  }, 500);
  document.addEventListener('click', function () { setTimeout(footHeight, 60); }, false);
})();

/* ---- v54: the piece overlay keeps its colour row in the facts column ---- */
(function () {
  'use strict';
  function dots() {
    var list = document.querySelectorAll('#dColors .dot');
    for (var i = 0; i < list.length; i++) {
      var bg = list[i].style.background || list[i].style.backgroundColor;
      if (bg) list[i].style.setProperty('--dot', bg);
    }
  }

  function place() {
    dots();
    var oc = document.getElementById('optColors');
    var info = document.querySelector('.detail-info');
    var price = info && info.querySelector('.price');
    if (!oc || !info || !price) return;
    if (oc.parentElement !== info) info.insertBefore(oc, price.nextSibling);
  }
  var d = document.getElementById('detail');
  if (d) {
    new MutationObserver(place).observe(d, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    place();
  }
})();

/* ---- v55: on a phone the rack shows seven pieces at a time, packed like the reference ---- */
(function () {
  'use strict';
  var slots = document.querySelector('.slots');
  if (!slots) return;
  var WINDOW = 3;

  function apply() {
    var pcs = slots.querySelectorAll('.piece');
    var i, n = pcs.length;
    if (!n) return;
    if (window.innerWidth > 720) {
      for (i = 0; i < n; i++) pcs[i].style.visibility = '';
      return;
    }
    var mid = slots.scrollLeft + slots.clientWidth / 2;
    var box = slots.getBoundingClientRect();
    var best = 0, bestD = Infinity;
    for (i = 0; i < n; i++) {
      var r = pcs[i].getBoundingClientRect();
      var c = (r.left - box.left) + slots.scrollLeft + r.width / 2;
      var d = Math.abs(c - mid);
      if (d < bestD) { bestD = d; best = i; }
    }
    if (slots.scrollLeft <= 1) best = Math.min(WINDOW, n - 1);
    else if (slots.scrollLeft >= slots.scrollWidth - slots.clientWidth - 1) best = Math.max(WINDOW, n - 1 - WINDOW);
    for (i = 0; i < n; i++) pcs[i].style.visibility = (Math.abs(i - best) <= WINDOW) ? '' : 'hidden';
  }

  slots.addEventListener('scroll', apply, { passive: true });
  window.addEventListener('resize', apply);
  window.addEventListener('orientationchange', apply);
  setTimeout(apply, 300);
  setTimeout(apply, 1200);
  setTimeout(apply, 2600);
})();
