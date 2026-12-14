/* خيط — the rail */
(function () {
  "use strict";

  var WA = "201000000000"; /* shop WhatsApp number */

  var PRODUCTS = [
    {
      id: "tee", slug: "tee",
      name: "تيشيرت أوفرسايز",
      kind: "قطن مصري 240 جرام · قصة أوفرسايز",
      price: 450, old: 550,
      desc: "تيشيرت قطن تقيل بحس ناعم، كتف مسدول وقصة واسعة مريحة. مغسول قبل الشحن، فمش بيقصر بعد الغسيل.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "أوف وايت", h: "#efe9dc", k: "cream" },
        { n: "أسود", h: "#1b1a18", k: "black" }
      ]
    },
    {
      id: "hoodie", slug: "hoodie",
      name: "هودي قطن ثقيل",
      kind: "قطن مبطن 380 جرام · قصة عادية",
      price: 950, old: 1150,
      desc: "هودي تقيل بجيب قدامي ورباط كابوشة، دفا من غير ما يبقى تخين. الكم والوسط مظبوطين على القصة العادية.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "رمادي", h: "#a9a7a2", k: "grey" },
        { n: "كحلي", h: "#2b3550", k: "navy" }
      ]
    },
    {
      id: "shirt", slug: "shirt",
      name: "قميص كتان",
      kind: "كتان مغسول 100% · قصة مريحة",
      price: 780, old: null,
      desc: "قميص كتان خفيف للصيف والشغل. الكتان بيتكرمش شوية وده طبيعي فيه، وبيبقى أنعم بعد كل غسلة.",
      sizes: ["S", "M", "L", "XL"],
      colors: [
        { n: "أزرق", h: "#9dbcd6", k: "blue" },
        { n: "أوف وايت", h: "#efeade", k: "cream" }
      ]
    },
    {
      id: "denim", slug: "denim",
      name: "جاكيت دنيم",
      kind: "دنيم 12 أونصة · قصة كلاسيك",
      price: 1250, old: 1450,
      desc: "جاكيت دنيم بقصة كلاسيك، زراير معدنية وجيوب صدر. الدنيم بيلين مع اللبس والغسيل وبيبقى أنعم على الجسم، وده أحلى فيه.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "نيلة غامق", h: "#2f4258", k: "indigo" },
        { n: "أسود", h: "#232323", k: "black" }
      ]
    },
    {
      id: "cardigan", slug: "cardigan",
      name: "كارديجان صوف",
      kind: "خليط صوف · تريكو تخين",
      price: 1100, old: null,
      desc: "كارديجان تريكو دافي بزرار قدامي وجيبين. واسع شوية، فخد مقاسك العادي ومش محتاج تكبّر.",
      sizes: ["S", "M", "L", "XL"],
      colors: [
        { n: "بيج", h: "#cdbb9b", k: "beige" },
        { n: "رمادي", h: "#9a9a96", k: "grey" }
      ]
    },
    {
      id: "cargo", slug: "cargo",
      name: "بنطلون كارغو",
      kind: "قطن متين · قصة مستقيمة",
      price: 690, old: 820,
      desc: "بنطلون كارغو بجيوب جانبية كبيرة وحزام بيتظبط من جوه. طويل شوية وبيتقصر بسهولة عند أي ترزي.",
      sizes: ["30", "32", "34", "36", "38"],
      colors: [
        { n: "زيتي", h: "#5b5f42", k: "olive" },
        { n: "بيج", h: "#c2b393", k: "beige" }
      ]
    },
    {
      id: "polo", slug: "polo",
      name: "بولو بيكيه",
      kind: "بيكيه قطن · قصة كلاسيك",
      price: 520, old: null,
      desc: "بولو بيكيه ناعم بيتهندم لوحده من غير كوي زيادة، يصلح للشغل والخروج.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "أسود", h: "#1b1b1b", k: "black" },
        { n: "أوف وايت", h: "#f2efe6", k: "cream" },
        { n: "كحلي", h: "#2c3a55", k: "navy" }
      ]
    }
  ];

  var PANELS = {
    about: {
      title: "عننا",
      html:
        "<p>خيط براند مصري صغير. بنعمل قطع محدودة كل شهر بخامات نضيفة، وبنصوّرها زي ما هي من غير فلاتر ولا تعديل.</p>" +
        "<p>القطع اللي على العلاقة هي اللي متاحة دلوقتي، وكل مقاس مكتوب جنبه لو خلص.</p>" +
        "<table><thead><tr><th>المقاس</th><th>الصدر (سم)</th><th>الطول (سم)</th></tr></thead><tbody>" +
        "<tr><td>S</td><td>96</td><td>66</td></tr>" +
        "<tr><td>M</td><td>102</td><td>68</td></tr>" +
        "<tr><td>L</td><td>108</td><td>70</td></tr>" +
        "<tr><td>XL</td><td>114</td><td>72</td></tr>" +
        "<tr><td>XXL</td><td>120</td><td>74</td></tr>" +
        "</tbody></table>" +
        "<p>الاستبدال خلال 14 يوم بشرط إن القطعة ما اتلبستش ومكتوب عليها تاجها.</p>"
    },
    contact: {
      title: "تواصل",
      html:
        "<p>كل الطلبات والأسئلة على واتساب: <a href=\"https://wa.me/" + WA + "\" target=\"_blank\" rel=\"noopener\">كلمنا من هنا</a></p>" +
        "<p>الشحن 60 ج.م لكل المحافظات، ومجاني فوق 1500 ج.م. الدفع عند الاستلام.</p>" +
        "<p>الطلب بيتبعت في نفس اليوم لو اتحجز قبل 3 العصر، والتوصيل من يومين لأربعة أيام عمل.</p>"
    }
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var state = { id: PRODUCTS[0].id, face: "front", size: null, color: 0 };

  var touchOnly = window.matchMedia("(hover: none)").matches &&
    ("ontouchstart" in window || (navigator.maxTouchPoints || 0) > 0);
  if (touchOnly) document.documentElement.classList.add("touch");

  var slots = $("#slots");
  var detail = $("#detail");
  var stage = $("#dStage");
  var shot = $("#dShot");
  var hint = $("#hint");
  var panel = $("#panel");
  var preview = $("#preview");
  var pvImg = $("#pvImg");
  var lastFocus = null;
  var pvTimer = null;

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function money(n) { return n + " ج.م"; }
  function byId(id) {
    for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i];
    return PRODUCTS[0];
  }
  function pos(id) {
    for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return i;
    return 0;
  }
  function imgSrc(p, colorIndex, face) {
    var c = p.colors[colorIndex] || p.colors[0];
    return "assets/" + p.slug + "-" + c.k + "-" + (face === "back" ? "back" : "front") + ".webp";
  }

  /* ---------- rail ---------- */
  function buildRail() {
    slots.innerHTML = "";
    PRODUCTS.forEach(function (p, i) {
      var slot = document.createElement("div");
      slot.className = "slot";

      var item = document.createElement("article");
      item.className = "item";
      item.style.setProperty("--i", i);
      item.setAttribute("data-id", p.id);
      item.innerHTML =
        '<div class="piece">' +
          '<img src="' + imgSrc(p, 0, "front") + '" alt="' + p.name + '" ' +
            'decoding="async" width="900" height="1200" tabindex="0" role="button" ' +
            'aria-label="' + p.name + ' — ' + money(p.price) + '">' +
        "</div>" +
        '<div class="caption"><b>' + p.name + "</b><span>" + money(p.price) + "</span></div>";

      slot.appendChild(item);
      slots.appendChild(slot);

      var img = $("img", item);
      img.addEventListener("click", function () { openDetail(p.id); });
      img.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openDetail(p.id); }
      });
      img.addEventListener("mouseenter", function () { showPreview(p); });
      img.addEventListener("focus", function () { showPreview(p); });
    });
    slots.style.setProperty("--n", PRODUCTS.length);
  }

  /* ---------- preview (never covers a neighbour) ---------- */
  function showPreview(p) {
    if (touchOnly || !detail.hidden) return;
    clearTimeout(pvTimer);
    pvImg.src = imgSrc(p, 0, "front");
    pvImg.alt = p.name;
    $("#pvName").textContent = p.name;
    $("#pvPrice").textContent = money(p.price);
    preview.classList.add("on");
    if (hint) hint.classList.add("gone");
  }
  function hidePreview() {
    clearTimeout(pvTimer);
    pvTimer = setTimeout(function () { preview.classList.remove("on"); }, 90);
  }

  /* ---------- detail ---------- */
  function openDetail(id) {
    state.id = id;
    state.face = "front";
    state.size = byId(id).sizes[1] || byId(id).sizes[0];
    state.color = 0;
    preview.classList.remove("on");
    renderDetail(true);
    lastFocus = document.activeElement;
    detail.hidden = false;
    document.documentElement.classList.add("detail-open");
    requestAnimationFrame(function () { detail.classList.add("in"); });
    setTimeout(function () { $("#dClose").focus(); }, 60);
  }
  function closeDetail() {
    detail.classList.remove("in");
    setTimeout(function () { detail.hidden = true; document.documentElement.classList.remove("detail-open"); }, 280);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function orderHref() {
    var p = byId(state.id);
    var c = p.colors[state.color] ? p.colors[state.color].n : "";
    var txt = "أهلاً خيط، عايز أطلب: " + p.name + " — مقاس " + state.size + " — لون " + c + " — السعر " + money(p.price);
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent(txt);
  }

  function swapImage(src, alt) {
    if (shot.getAttribute("src") === src) return;
    stage.classList.add("swap");
    setTimeout(function () {
      shot.src = src;
      shot.alt = alt;
      stage.classList.remove("swap");
    }, 140);
  }

  function renderDetail(reset) {
    var p = byId(state.id);
    var i = pos(p.id);

    $("#dIndex").textContent = pad(i + 1);
    $("#dTotal").textContent = pad(PRODUCTS.length);
    $("#dKind").textContent = p.kind;
    $("#dTitle").textContent = p.name;
    $("#dPrice").textContent = money(p.price);
    var oldEl = $("#dOld");
    var offEl = $("#dOff");
    if (p.old) {
      oldEl.textContent = money(p.old);
      oldEl.hidden = false;
      offEl.textContent = "-" + Math.round((1 - p.price / p.old) * 100) + "%";
      offEl.hidden = false;
    } else {
      oldEl.hidden = true;
      offEl.hidden = true;
    }
    $("#dDesc").textContent = p.desc;

    var sizes = $("#dSizes");
    sizes.innerHTML = "";
    p.sizes.forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip" + (s === state.size ? " on" : "");
      b.textContent = s;
      b.addEventListener("click", function () {
        state.size = s;
        $$("#dSizes .chip").forEach(function (x) { x.classList.toggle("on", x.textContent === s); });
        $("#dOrder").href = orderHref();
      });
      sizes.appendChild(b);
    });

    var colors = $("#dColors");
    colors.innerHTML = "";
    p.colors.forEach(function (c, ci) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "dot" + (ci === state.color ? " on" : "");
      b.style.background = c.h;
      b.setAttribute("aria-label", c.n);
      b.setAttribute("aria-pressed", ci === state.color ? "true" : "false");
      b.title = c.n;
      b.addEventListener("click", function () {
        state.color = ci;
        $$("#dColors .dot").forEach(function (x, xi) {
          x.classList.toggle("on", xi === ci);
          x.setAttribute("aria-pressed", xi === ci ? "true" : "false");
        });
        $("#dColorName").textContent = c.n;
        $("#dOrder").href = orderHref();
        swapImage(imgSrc(p, ci, state.face), p.name + " — " + c.n);
      });
      colors.appendChild(b);
    });
    $("#dColorName").textContent = p.colors[state.color] ? p.colors[state.color].n : "";

    $("#dOrder").href = orderHref();

    var src = imgSrc(p, state.color, state.face);
    var alt = p.name + (state.face === "back" ? " — من ورا" : "");
    if (reset) {
      shot.src = src;
      shot.alt = alt;
    } else {
      swapImage(src, alt);
    }
    $$("#dSeg button").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-face") === state.face);
    });
  }

  function step(dir) {
    var i = (pos(state.id) + dir + PRODUCTS.length) % PRODUCTS.length;
    state.id = PRODUCTS[i].id;
    state.face = "front";
    state.color = 0;
    state.size = byId(state.id).sizes[1] || byId(state.id).sizes[0];
    renderDetail(true);
  }

  /* ---------- panel ---------- */
  function openPanel(key) {
    var d = PANELS[key];
    $("#pTitle").textContent = d.title;
    $("#pBody").innerHTML = d.html;
    lastFocus = document.activeElement;
    panel.hidden = false;
    requestAnimationFrame(function () { panel.classList.add("in"); });
    setTimeout(function () { $("#pClose").focus(); }, 60);
  }
  function closePanel() {
    panel.classList.remove("in");
    setTimeout(function () { panel.hidden = true; }, 260);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ---------- marquee ---------- */
  function buildMarquee() {
    var txt = "خيط · قطع محدودة كل شهر · شحن لكل المحافظات · استبدال خلال 14 يوم · الدفع عند الاستلام";
    var out = "";
    for (var i = 0; i < 9; i++) out += "<i>" + txt + "</i>";
    $("#marquee").innerHTML = out + out;
  }

  /* ---------- events ---------- */
  $$("[data-panel]").forEach(function (b) {
    b.addEventListener("click", function () { openPanel(b.getAttribute("data-panel")); });
  });
  $("#pClose").addEventListener("click", closePanel);
  panel.addEventListener("click", function (e) { if (e.target === panel) closePanel(); });

  $("#dClose").addEventListener("click", closeDetail);
  $("#dPrev").addEventListener("click", function () { step(-1); });
  $("#dNext").addEventListener("click", function () { step(1); });
  $$("#dSeg button").forEach(function (b) {
    b.addEventListener("click", function () {
      state.face = b.getAttribute("data-face");
      renderDetail(false);
    });
  });
  detail.addEventListener("click", function (e) { if (e.target === detail) closeDetail(); });

  document.addEventListener("keydown", function (e) {
    if (!detail.hidden) {
      if (e.key === "Escape") closeDetail();
      if (e.key === "ArrowRight") step(-1);
      if (e.key === "ArrowLeft") step(1);
    } else if (!panel.hidden && e.key === "Escape") {
      closePanel();
    }
  });

  slots.addEventListener("mouseleave", hidePreview);
  preview.addEventListener("mouseenter", function () { clearTimeout(pvTimer); });

  var tx = 0, ty = 0;
  $(".stage-wrap").addEventListener("touchstart", function (e) {
    tx = e.touches[0].clientX; ty = e.touches[0].clientY;
  }, { passive: true });
  $(".stage-wrap").addEventListener("touchend", function (e) {
    var dx = e.changedTouches[0].clientX - tx;
    var dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  }, { passive: true });

  slots.addEventListener("touchstart", function () { if (hint) hint.classList.add("gone"); }, { passive: true, capture: true });

  buildRail();
  buildMarquee();
})();
