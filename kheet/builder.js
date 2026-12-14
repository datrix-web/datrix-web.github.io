/* Fitting-room builder: pick a top, a bottom, shoes (and an optional jacket),
   press one button, and the provider paints the model wearing exactly that. */
(function () {
  var GROUPS = [
    { k: "top", label: "Top", secs: ["tees", "shirts"] },
    { k: "bottom", label: "Bottom", secs: ["pants", "trousers"] },
    { k: "shoes", label: "Shoes", secs: ["shoes"] },
    { k: "outer", label: "Jacket (optional)", secs: ["outer", "jackets"] }
  ];
  var pick = { top: null, bottom: null, shoes: null, outer: null };
  var st = { busy: false, error: "", url: "", cached: false };
  var mounted = false;
  var CAT = null;

  function catalogue() {
    var out = { top: [], bottom: [], shoes: [], outer: [] };
    var secs = document.querySelectorAll(".sec");
    for (var i = 0; i < secs.length; i++) {
      var sid = secs[i].getAttribute("data-sec"), g = null;
      for (var j = 0; j < GROUPS.length; j++) if (GROUPS[j].secs.indexOf(sid) >= 0) g = GROUPS[j].k;
      if (!g) continue;
      var items = secs[i].querySelectorAll(".item[data-id]");
      for (var q = 0; q < items.length; q++) {
        var img = items[q].querySelector("img");
        if (!img) continue;
        var nb = items[q].querySelector(".caption b"), ns = items[q].querySelector(".caption span");
        var srcAttr = img.getAttribute("src") || img.getAttribute("data-src") || "";
        var slug = srcAttr.replace(/^.*\//, "").replace(/-front\.webp$/, "");
        out[g].push({
          id: items[q].getAttribute("data-id"),
          slug: slug,
          src: img.getAttribute("src") || img.getAttribute("data-src") || "",
          name: nb ? nb.textContent : "",
          price: ns ? ns.textContent : ""
        });
      }
    }
    return out;
  }

  function build() {
    var host = document.getElementById("frLooks");
    if (!host || mounted) return false;
    mounted = true;
    var cat = catalogue();
    CAT = cat;
    var html = "";
    GROUPS.forEach(function (g) {
      html += '<div class="bw-row"><div class="bw-head"><b>' + g.label + '</b></div><div class="bw-strip">';
      cat[g.k].forEach(function (p) {
        html += '<button type="button" class="bw-chip" data-g="' + g.k + '" data-id="' + p.id + '" data-slug="' + p.slug + '" title="' + p.name + '">' +
          '<img src="' + p.src + '" alt="" loading="lazy" decoding="async" width="120" height="160">' +
          "<span>" + p.name + "</span></button>";
      });
      html += "</div></div>";
    });
    html += '<div class="bw-go"><button type="button" class="bw-btn" id="bwGo" disabled>Show the model wearing it</button>' +
      '<p class="bw-note" id="bwNote">Pick a top, a bottom and shoes first.</p></div>';
    host.className = "fr-looks bw-wrap";
    host.innerHTML = html;
    host.addEventListener("click", function (e) {
      var chip = e.target.closest ? e.target.closest(".bw-chip") : null;
      if (chip) {
        var g = chip.getAttribute("data-g"), id = chip.getAttribute("data-id");
        pick[g] = pick[g] === id ? null : id;
        st.error = ""; st.url = "";
        paint();
        return;
      }
      if (e.target.id === "bwGo" || e.target.id === "bwRetry") generate();
    });
    paint();
    return true;
  }

  function num(t) { var m = String(t || "").replace(/[^0-9.]/g, ""); return m ? parseFloat(m) : 0; }
  function picked() {
    var out = [];
    if (!CAT) return out;
    GROUPS.forEach(function (g) {
      var id = pick[g.k];
      if (!id) return;
      var hit = CAT[g.k].filter(function (x) { return x.id === id; })[0];
      if (hit) out.push(hit);
    });
    return out;
  }

  function paint() {
    var host = document.getElementById("frLooks");
    if (!host) return;
    var chips = host.querySelectorAll(".bw-chip");
    for (var i = 0; i < chips.length; i++) {
      chips[i].classList.toggle("on", pick[chips[i].getAttribute("data-g")] === chips[i].getAttribute("data-id"));
    }
    var ready = !!(pick.top && pick.bottom && pick.shoes);
    var btn = document.getElementById("bwGo");
    if (btn) {
      btn.disabled = !ready || st.busy;
      btn.textContent = st.busy ? "Making the photo…" : "Show the model wearing it";
    }
    var note = document.getElementById("bwNote");
    if (note) note.textContent = st.error ? st.error : (ready ? "" : "Pick a top, a bottom and shoes.");

    /* footer CTA mirrors the main button */
    var cta = document.getElementById("frCta");
    if (cta) {
      var lab = cta.querySelector("span");
      if (lab) lab.textContent = st.busy ? "Making the photo…" : (ready ? "Show the model wearing it" : "Pick a top, bottom and shoes");
      cta.classList.toggle("is-off", !ready || st.busy);
      cta.onclick = function (e) { e.preventDefault(); if (ready && !st.busy) generate(); };
    }

    /* picks card: thumbnails + total, never text */
    var thumbs = document.getElementById("frThumbs"), cnt = document.getElementById("frCount");
    var hint = document.getElementById("frHint2");
    if (hint) hint.textContent = "";
    if (thumbs) {
      var ps = picked(), total = 0;
      thumbs.innerHTML = ps.map(function (p) {
        total += num(p.price);
        return '<div class="fr-thumb"><img src="' + p.src + '" alt="' + p.name + '" width="90" height="120"></div>';
      }).join("");
      if (cnt) cnt.textContent = ps.length ? ps.length + (ps.length === 1 ? " piece" : " pieces") : "";
      var tot = document.getElementById("frTotal");
      if (tot) tot.textContent = total ? total + " EGP" : "0 EGP";
    }

    /* stage: no broken icon, no text over the photo */
    var dress = document.getElementById("frDress");
    if (dress) dress.hidden = !st.busy;
    var model = document.getElementById("frModel");
    if (model) {
      if (st.url) { model.src = st.url; model.style.visibility = "visible"; model.style.opacity = "1"; }
      else { model.style.visibility = "hidden"; model.style.opacity = "0"; if (model.getAttribute("src")) model.removeAttribute("src"); }
    }
    var stageEl = document.getElementById("frStage");
    if (stageEl) stageEl.classList.toggle("is-empty", !st.url && !st.busy);
    var tip = document.getElementById("frTip");
    if (tip) tip.style.display = "none";
    var cap = document.getElementById("bwCap");
    if (!cap) {
      var stage = document.getElementById("frStage");
      if (stage && stage.parentNode) {
        cap = document.createElement("p");
        cap.id = "bwCap"; cap.className = "bw-cap";
        stage.parentNode.insertBefore(cap, stage.nextSibling);
      }
    }
    if (cap) {
      cap.textContent = st.error ? st.error
        : st.busy ? "Making your photo…"
        : st.url ? (st.cached ? "Saved combination — instant." : "Your model is wearing the picks.")
        : "Pick a piece from each row and press the button.";
    }
    var old = document.getElementById("bwRetry");
    if (st.error && !old && note && note.parentNode) {
      var r = document.createElement("button");
      r.type = "button"; r.id = "bwRetry"; r.className = "bw-retry"; r.textContent = "Try again";
      note.parentNode.appendChild(r);
    }
    if (!st.error && old) old.remove();
  }

  function generate() {
    if (st.busy || !(pick.top && pick.bottom && pick.shoes)) return;
    st.busy = true; st.error = ""; paint();
    var t0 = Date.now();
    var byId = {};
    if (CAT) GROUPS.forEach(function (g) { CAT[g.k].forEach(function (x) { byId[x.id] = x.slug; }); });
    window.LookProvider.renderLook({
      topId: byId[pick.top] || null,
      bottomId: byId[pick.bottom] || null,
      shoesId: byId[pick.shoes] || null,
      outerId: pick.outer ? (byId[pick.outer] || null) : null
    })
      .then(function (r) { st.busy = false; st.url = r.url; st.cached = r.cached; window.__bwMs = Date.now() - t0; paint(); })
      .catch(function (e) { st.busy = false; st.error = (e && e.message) || "Couldn't make the photo. Try again."; paint(); });
  }

  var tries = 0;
  function tick() {
    if (build()) return;
    if (++tries > 25) return;          /* give up after ~7s, never loop forever */
    setTimeout(tick, 300);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(tick, 400); });
  else setTimeout(tick, 400);
  window.__builderMount = function () { mounted = false; tries = 0; tick(); };
})();
