/* Look provider — one module, one interface.
   renderLook({topId,bottomId,shoesId,outerId}) -> Promise<imageUrl>
   Swap the stub at the bottom for a real provider; nothing else changes. */
(function () {
  /* Set this to the proxy URL when it is ready. Empty -> the local stub is used. */
  var PROVIDER_URL = "https://kheet-fit.viewrsai1.workers.dev/fit";
  var PROVIDER_MODEL = "look-05";
  var PROVIDER = PROVIDER_URL ? "http-v1" : "stub-v1";

  function keyFor(o) {
    var ids = [o.topId || "-", o.bottomId || "-", o.shoesId || "-", o.outerId || "-"].join("|");
    var h = 5381;
    for (var i = 0; i < ids.length; i++) h = ((h * 33) ^ ids.charCodeAt(i)) >>> 0;
    return "kheet.look." + PROVIDER + "." + h.toString(36) + "." + ids.replace(/\|/g, "_");
  }

  function loadImg(src) {
    return new Promise(function (res) {
      if (!src) return res(null);
      var done = false;
      var im = new Image();
      var finish = function (v) { if (!done) { done = true; res(v); } };
      im.onload = function () { finish(im); };
      im.onerror = function () { finish(null); };
      setTimeout(function () { finish(null); }, 3000);
      im.src = src;
    });
  }

  /* ---- stub provider: composes the picked pieces into one placeholder plate ---- */
  function stubRender(opts) {
    var W = 768, H = 1024;
    var srcs = [opts.outerId, opts.topId, opts.bottomId, opts.shoesId].filter(Boolean);
    if (!srcs.length) return Promise.reject(new Error("no pieces picked"));
    return Promise.all(srcs.map(function (id) {
      var el = document.querySelector('.item[data-id="' + id + '"] img');
      if (!el) return Promise.resolve(null);
      var src = el.getAttribute("src") || el.getAttribute("data-src") || el.currentSrc || "";
      return loadImg(src);
    })).then(function (imgs) {
      var c = document.createElement("canvas");
      c.width = W; c.height = H;
      var g = c.getContext("2d");
      g.fillStyle = "#f4f0e8"; g.fillRect(0, 0, W, H);
      var ok = imgs.filter(Boolean);
      var slotH = Math.floor((H - 120) / Math.max(1, ok.length));
      ok.forEach(function (im, i) {
        var scale = Math.min((W * 0.8) / im.width, (slotH * 0.86) / im.height);
        var w = im.width * scale, h = im.height * scale;
        g.drawImage(im, (W - w) / 2, 40 + i * slotH + (slotH - h) / 2, w, h);
      });
      g.fillStyle = "#a4421f";
      g.font = "bold 22px Cairo, sans-serif";
      g.textAlign = "center";
      g.fillText("PLACEHOLDER — provider not connected yet", W / 2, H - 34);
      return c.toDataURL("image/png");
    });
  }

  function realRender(opts) {
    return fetch(PROVIDER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: PROVIDER_MODEL,
        top: opts.topId || null,
        bottom: opts.bottomId || null,
        shoes: opts.shoesId || null,
        outer: opts.outerId || null
      })
    }).then(function (r) {
      if (!r.ok) throw new Error("provider " + r.status);
      return r.json();
    }).then(function (j) {
      if (j && j.error) {
        var msg = j.error === "rate_limited" ? "The photo service is busy. Try again in a minute."
          : j.error === "daily_budget_spent" ? "Today's photo budget is used up. Try again tomorrow."
          : "Couldn't make the photo. Try again.";
        throw new Error(msg);
      }
      if (!j || !j.url) throw new Error("Couldn't make the photo. Try again.");
      return j.url;
    });
  }

  function renderLook(opts) {
    var key = keyFor(opts);
    var hit = null;
    try { hit = localStorage.getItem(key); } catch (e) {}
    if (hit) return Promise.resolve({ url: hit, cached: true, key: key });
    var work = PROVIDER_URL ? realRender(opts) : stubRender(opts);
    return work.then(function (url) {
      try { localStorage.setItem(key, url); } catch (e) {}
      return { url: url, cached: false, key: key };
    });
  }

  window.LookProvider = { name: PROVIDER, renderLook: renderLook, keyFor: keyFor };
})();
