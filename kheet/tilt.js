/* 3D tilt on product photos: transform only, rAF-throttled, zero layout work. */
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  var fine = window.matchMedia && window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  var SEL = ".item, .piece, .bw-chip, .fr-thumb, .look-card";
  var MAX = { x: 6, y: 10 };

  function sheen(host) {
    if (host.querySelector(".tilt-sheen")) return host.querySelector(".tilt-sheen");
    var s = document.createElement("span");
    s.className = "tilt-sheen";
    s.setAttribute("aria-hidden", "true");
    host.appendChild(s);
    return s;
  }

  function bind(host) {
    if (host.__tilt) return;
    var img = host.querySelector("img");
    if (!img) return;
    host.__tilt = 1;
    host.style.perspective = "900px";
    var small = host.classList.contains("fr-thumb") || host.classList.contains("bw-chip");
    var sh = small ? null : sheen(host);
    var raf = 0, tx = 0, ty = 0;

    function apply() {
      raf = 0;
      var base = small ? 0.98 : 0.94;
      img.style.transition = "transform .12s linear, filter .12s linear";
      img.style.transform = "rotateX(" + tx.toFixed(2) + "deg) rotateY(" + ty.toFixed(2) + "deg) scale(" + base + ")";
      var sx = (-ty * 0.9).toFixed(1), sy = (8 + Math.abs(tx) * 0.8).toFixed(1);
      var blur = (7 + Math.abs(ty) * 0.55).toFixed(1);
      img.style.filter = "drop-shadow(" + sx + "px " + sy + "px " + blur + "px rgba(20,20,18,.12))";
      if (sh) sh.style.backgroundPosition = (50 + ty * 4).toFixed(0) + "% " + (50 - tx * 4).toFixed(0) + "%";
    }

    host.addEventListener("pointermove", function (e) {
      var r = host.getBoundingClientRect();
      if (!r.width) return;
      ty = ((e.clientX - r.left) / r.width - 0.5) * 2 * MAX.y;
      tx = -((e.clientY - r.top) / r.height - 0.5) * 2 * MAX.x;
      if (!raf) raf = requestAnimationFrame(apply);
    }, { passive: true });

    host.addEventListener("pointerleave", function () {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      img.style.transition = "transform .3s ease-out, filter .3s ease-out";
      img.style.transform = "rotateX(0deg) rotateY(0deg) scale(" + (small ? 0.98 : 0.94) + ")";
      img.style.filter = "";
      if (sh) sh.style.backgroundPosition = "50% 50%";
    }, { passive: true });
  }

  function scan(root) {
    if (!root || !root.querySelectorAll) return;
    var els = root.querySelectorAll(SEL);
    for (var i = 0; i < els.length; i++) bind(els[i]);
  }

  /* touch: a single soft tilt when a piece reaches the middle of the screen */
  function touchTilt() {
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting || en.target.__tilted) return;
        en.target.__tilted = 1;
        var img = en.target.querySelector("img");
        if (!img) return;
        img.style.transition = "transform .5s ease-out";
        img.style.transform = "rotateX(1.5deg) rotateY(-3deg) scale(.96)";
        setTimeout(function () { img.style.transform = "rotateX(0deg) rotateY(0deg) scale(.96)"; }, 420);
      });
    }, { threshold: 0.6 });
    var els = document.querySelectorAll(".item, .bw-chip");
    for (var i = 0; i < els.length; i++) io.observe(els[i]);
  }

  if (fine) {
    scan(document);
    new MutationObserver(function (m) {
      for (var i = 0; i < m.length; i++) for (var j = 0; j < m[i].addedNodes.length; j++) {
        var n = m[i].addedNodes[j];
        if (n.nodeType === 1) scan(n);
      }
    }).observe(document.documentElement, { childList: true, subtree: true });
  } else {
    setTimeout(touchTilt, 800);
  }
})();
