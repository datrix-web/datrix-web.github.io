/* Look provider: worker-backed with a local result cache and request de-duplication. */
(function () {
  'use strict';

  var ENDPOINT = 'https://kheet-fit.viewrsai1.workers.dev/fit';
  var ASSET_BASE = 'https://datrix-web.github.io/kheet/assets/';
  var pending = Object.create(null);

  function keyFor(p) {
    var raw = [p.topId || '-', p.bottomId || '-', p.shoesId || '-', p.outerId || '-'].join('|');
    var h = 5381;
    for (var i = 0; i < raw.length; i++) h = (33 * h ^ raw.charCodeAt(i)) >>> 0;
    return 'kheet.look.http-v1.' + h.toString(36) + '.' + raw.replace(/\|/g, '_');
  }

  function peek(p) {
    try { return localStorage.getItem(keyFor(p)) || null; } catch (e) { return null; }
  }

  function store(k, url) {
    try { localStorage.setItem(k, url); } catch (e) {}
  }

  function refUrl(slug) {
    return slug ? ASSET_BASE + slug + '-front-512.jpg' : null;
  }

  function message(code) {
    if (code === 'rate_limited') return 'الموقع وصل لحد التوليدات دلوقتي، جرّب بعد شوية';
    if (code === 'daily_budget_spent') return 'التوليدات خلصت لليوم، جرّب تاني بكرة';
    return 'مش قادر أطلع الصورة دلوقتي، جرّب تاني';
  }

  function remote(p) {
    return fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'look-05',
        top: p.topId || null,
        bottom: p.bottomId || null,
        shoes: p.shoesId || null,
        outer: p.outerId || null,
        refs: {
          top: refUrl(p.topId),
          bottom: refUrl(p.bottomId),
          shoes: refUrl(p.shoesId),
          outer: p.outerId ? refUrl(p.outerId) : null
        }
      })
    }).then(function (res) {
      if (!res.ok) { var se = new Error('provider ' + res.status); se.code = 'http_' + res.status; throw se; }
      return res.json();
    }).then(function (j) {
      if (j && j.error) { var e = new Error(message(j.error)); e.code = j.error; throw e; }
      if (!j || !j.url) throw new Error("Couldn't make the photo. Try again.");
      return j.url;
    });
  }

  function local(p) {
    var W = 768;
    var ids = [p.outerId, p.topId, p.bottomId, p.shoesId].filter(Boolean);
    if (!ids.length) return Promise.reject(new Error('no pieces picked'));
    return Promise.all(ids.map(function (id) {
      var img = document.querySelector('.item[data-id="' + id + '"] img');
      var src = img ? (img.getAttribute('src') || img.getAttribute('data-src') || img.currentSrc || '') : '';
      if (!src) return Promise.resolve(null);
      return new Promise(function (resolve) {
        var done = false;
        var once = function (v) { if (done) return; done = true; resolve(v); };
        var im = new Image();
        im.onload = function () { once(im); };
        im.onerror = function () { once(null); };
        setTimeout(function () { once(null); }, 3000);
        im.src = src;
      });
    })).then(function (loaded) {
      var canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = 1024;
      var ctx = canvas.getContext('2d');
      ctx.fillStyle = '#f4f0e8';
      ctx.fillRect(0, 0, W, 1024);
      var ok = loaded.filter(Boolean);
      var slot = Math.floor(904 / Math.max(1, ok.length));
      ok.forEach(function (im, i) {
        var s = Math.min(0.8 * W / im.width, 0.86 * slot / im.height);
        var w = im.width * s, h = im.height * s;
        ctx.drawImage(im, (W - w) / 2, 40 + i * slot + (slot - h) / 2, w, h);
      });
      ctx.fillStyle = '#a4421f';
      ctx.font = 'bold 22px Cairo, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PLACEHOLDER — provider not connected yet', 384, 990);
      return canvas.toDataURL('image/png');
    });
  }

  function renderLook(p) {
    var k = keyFor(p);
    var hit = peek(p);
    if (hit) return Promise.resolve({ url: hit, cached: true, key: k });
    if (pending[k]) return pending[k];
    var run = (ENDPOINT ? remote(p) : local(p)).then(function (url) {
      store(k, url);
      return { url: url, cached: false, key: k };
    });
    pending[k] = run;
    var clear = function () { delete pending[k]; };
    run.then(clear, clear);
    return run;
  }

  function prefetch(p) {
    if (!p || !p.topId || !p.bottomId || !p.shoesId) return;
    try { renderLook(p).catch(function () {}); } catch (e) {}
  }

  window.LookProvider = {
    name: 'http-v1',
    renderLook: renderLook,
    keyFor: keyFor,
    peek: peek,
    prefetch: prefetch
  };
})();
