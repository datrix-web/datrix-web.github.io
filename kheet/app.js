/* خيط — the rail */
(function () {
  "use strict";

  var WA = "201091870978"; /* shop WhatsApp number */

  var SECTIONS = [
    { id: "tees",   title: "Tees & Polos", note: "Egyptian cotton · easy cuts" },
    { id: "shirts", title: "Shirts", note: "Linen and oxford" },
    { id: "pants",  title: "Trousers", note: "Cargo, chino and denim" },
    { id: "shoes",  title: "Shoes", note: "Leather and canvas" },
    { id: "outer",  title: "Jackets & Knitwear", note: "Layers for the cold" }
  ];

  var PRODUCTS = [
    {
      id: "tee", slug: "tee", sec: "tees",
      name: "Oversized Tee",
      kind: "Egyptian cotton, 240 gsm · oversized fit",
      price: 450, old: 550,
      desc: "A heavyweight cotton tee with a soft hand-feel, dropped shoulder and a roomy cut. Pre-washed before shipping, so it won't shrink on you.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "Off White", h: "#efe9dc", k: "cream" },
        { n: "Black", h: "#1b1a18", k: "black" }
      ]
    },
    {
      id: "teebasic", slug: "teebasic", sec: "tees",
      name: "Classic Cotton Tee",
      kind: "Egyptian cotton, 180 gsm · regular fit",
      price: 320, old: 390,
      desc: "A soft cotton tee in a regular cut, neither boxy nor tight. Washes and wears every week and keeps its shape.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "Navy", h: "#2b3550", k: "navy" },
        { n: "Grey", h: "#9d9d99", k: "grey" }
      ]
    },
    {
      id: "polo", slug: "polo", sec: "tees",
      name: "Piqué Polo",
      kind: "Cotton piqué · classic fit",
      price: 520, old: null,
      desc: "A soft piqué polo that hangs clean without much ironing. Works for the office and for going out.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "Black", h: "#1b1b1b", k: "black" },
        { n: "Off White", h: "#f2efe6", k: "cream" },
        { n: "Navy", h: "#2c3a55", k: "navy" }
      ]
    },
    {
      id: "shirt", slug: "shirt", sec: "shirts",
      name: "Linen Shirt",
      kind: "100% washed linen · relaxed fit",
      price: 780, old: null,
      desc: "A light linen shirt for summer and for work. Linen creases a little, that's the point, and it gets softer with every wash.",
      sizes: ["S", "M", "L", "XL"],
      colors: [
        { n: "Blue", h: "#9dbcd6", k: "blue" },
        { n: "Off White", h: "#efeade", k: "cream" }
      ]
    },
    {
      id: "oxford", slug: "oxford", sec: "shirts",
      name: "Oxford Shirt",
      kind: "Oxford cotton · relaxed fit",
      price: 850, old: 990,
      desc: "A slightly heavier oxford with a button-down collar. Good for the office and for going out, and it softens with every wash.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "White", h: "#f4f2ec", k: "white" },
        { n: "Light Blue", h: "#b8cfe0", k: "lightblue" }
      ]
    },
    {
      id: "shirtss", slug: "shirtss", sec: "shirts",
      name: "Short-Sleeve Shirt",
      kind: "Washed cotton · boxy fit",
      price: 640, old: null,
      desc: "A short-sleeve shirt with an open collar and a boxy cut. Light on the body, made for summer and travel.",
      sizes: ["S", "M", "L", "XL"],
      colors: [
        { n: "Beige", h: "#cdbb9b", k: "beige" },
        { n: "Navy", h: "#2b3550", k: "navy" }
      ]
    },
    {
      id: "cargo", slug: "cargo", sec: "pants",
      name: "Cargo Trousers",
      kind: "Heavy cotton · straight leg",
      price: 690, old: 820,
      desc: "Cargo trousers with big side pockets and an inner waist adjuster. Cut a touch long, any tailor can shorten them.",
      sizes: ["30", "32", "34", "36", "38"],
      colors: [
        { n: "Olive", h: "#5b5f42", k: "olive" },
        { n: "Beige", h: "#c2b393", k: "beige" }
      ]
    },
    {
      id: "chino", slug: "chino", sec: "pants",
      name: "Chino Trousers",
      kind: "Heavy cotton twill · straight leg",
      price: 780, old: 890,
      desc: "A chino in a sturdy cotton twill with a straight leg. Doesn't crease easily, works with a tee or a shirt.",
      sizes: ["30", "32", "34", "36", "38"],
      colors: [
        { n: "Beige", h: "#c2b393", k: "beige" },
        { n: "Navy", h: "#2b3550", k: "navy" }
      ]
    },
    {
      id: "jeans", slug: "jeans", sec: "pants",
      name: "Denim Trousers",
      kind: "12 oz denim · straight leg",
      price: 920, old: null,
      desc: "Five-pocket denim with a straight leg. The fabric is on the heavier side and takes your shape as you wear it.",
      sizes: ["30", "32", "34", "36", "38"],
      colors: [
        { n: "Indigo", h: "#2f4258", k: "indigo" },
        { n: "Black", h: "#232323", k: "black" }
      ]
    },
    {
      id: "denim", slug: "denim", sec: "outer",
      name: "Denim Jacket",
      kind: "12 oz denim · classic fit",
      price: 1250, old: 1450,
      desc: "A denim jacket in a classic cut with metal buttons and chest pockets. The denim softens with wear and washing, which is the best part.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "Dark Indigo", h: "#2f4258", k: "indigo" },
        { n: "Black", h: "#232323", k: "black" }
      ]
    },
    {
      id: "cardigan", slug: "cardigan", sec: "outer",
      name: "Wool Cardigan",
      kind: "Wool blend · chunky knit",
      price: 1100, old: null,
      desc: "A warm knit cardigan with front buttons and two pockets. Cut generously, so take your usual size.",
      sizes: ["S", "M", "L", "XL"],
      colors: [
        { n: "Beige", h: "#cdbb9b", k: "beige" },
        { n: "Grey", h: "#9a9a96", k: "grey" }
      ]
    },
    {
      id: "hoodie", slug: "hoodie", sec: "outer",
      name: "Heavy Cotton Hoodie",
      kind: "380 gsm brushed cotton · regular fit",
      price: 950, old: 1150,
      desc: "A heavy hoodie with a front pocket and a drawcord. Warm without the bulk, sleeve and body cut true to size.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "Grey", h: "#a9a7a2", k: "grey" },
        { n: "Navy", h: "#2b3550", k: "navy" }
      ]
    },
    {
      id: "bomber", slug: "bomber", sec: "outer",
      name: "Bomber Jacket",
      kind: "Padded nylon · classic fit",
      price: 1350, old: 1550,
      desc: "A light bomber with a thin lining, a front zip and side pockets. Warm without the weight.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "Black", h: "#1b1b1b", k: "black" },
        { n: "Olive", h: "#5b5f42", k: "olive" }
      ]
    }
    ,
    {
      id: "shoeclassic", slug: "shoe-classic", sec: "shoes",
      name: "Leather Derby",
      kind: "Full-grain leather · leather sole",
      price: 1450, old: 1690,
      desc: "A classic derby in tanned full-grain leather on a hard-wearing leather sole. Comfortable from the first wear, and it only gets better if you look after it.",
      sizes: ["40", "41", "42", "43", "44", "45"],
      faces: ["Front", "Side"],
      colors: [
        { n: "Black", h: "#1d1d1f", k: "black" },
        { n: "Brown", h: "#5b3a26", k: "brown" }
      ]
    },
    {
      id: "shoesneaker", slug: "shoe-sneaker", sec: "shoes",
      name: "Canvas Sneaker",
      kind: "Canvas upper · rubber sole",
      price: 890, old: 1050,
      desc: "A light canvas sneaker on a wide rubber sole. Breathes in summer, works every day with trousers or shorts.",
      sizes: ["40", "41", "42", "43", "44", "45"],
      faces: ["Front", "Side"],
      colors: [
        { n: "Off White", h: "#efece4", k: "white" },
        { n: "Navy", h: "#2b3550", k: "navy" }
      ]
    },
    {
      id: "shoeboot", slug: "shoe-boot", sec: "shoes",
      name: "Leather Chelsea Boot",
      kind: "Leather · Chelsea cut",
      price: 1750, old: 1950,
      desc: "A Chelsea boot in soft leather with elastic side panels that go on easily. A slightly thick sole that grips, made for winter.",
      sizes: ["40", "41", "42", "43", "44", "45"],
      faces: ["Front", "Side"],
      colors: [
        { n: "Brown", h: "#6b4326", k: "brown" },
        { n: "Black", h: "#1a1a1a", k: "black" }
      ]
    },
    {
      id: "shoeloafer", slug: "shoe-loafer", sec: "shoes",
      name: "Suede Moccasin",
      kind: "Suede · leather sole",
      price: 1290, old: null,
      desc: "A slip-on suede moccasin that goes on easily and looks sharp with wool trousers. Clean the suede with a soft brush.",
      sizes: ["40", "41", "42", "43", "44", "45"],
      faces: ["Front", "Side"],
      colors: [
        { n: "Dark Brown", h: "#4a3524", k: "brown" },
        { n: "Black", h: "#1c1c1c", k: "black" }
      ]
    }
    ,
    {
      id: "teeheavy", slug: "teeheavy", sec: "tees",
      name: "Heavyweight Tee",
      kind: "240 gsm cotton · straight fit",
      price: 390, old: 480,
      desc: "A heavy cotton tee that holds its shape. Dense enough not to be see-through, and the neck doesn't stretch out in the wash.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "Black", h: "#1d1d1f", k: "black" },
        { n: "Off White", h: "#efe9db", k: "cream" }
      ]
    },
    {
      id: "teestripe", slug: "teestripe", sec: "tees",
      name: "Striped Tee",
      kind: "Soft cotton · wide stripes",
      price: 420, old: null,
      desc: "A soft cotton tee with wide stripes. A change from a plain tee, and easy for every day.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "Navy", h: "#2b3550", k: "navy" },
        { n: "Grey", h: "#9a9a96", k: "grey" }
      ]
    },
    {
      id: "teepocket", slug: "teepocket", sec: "tees",
      name: "Pocket Oversized Tee",
      kind: "Cotton · oversized fit",
      price: 470, old: 560,
      desc: "A roomy tee with a small chest pocket. The dropped cut makes it very comfortable, and if you like loose fits you'll like this.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "Beige", h: "#cdbb9b", k: "beige" },
        { n: "Black", h: "#1d1d1f", k: "black" }
      ]
    },
    {
      id: "shirtstripe", slug: "shirtstripe", sec: "shirts",
      name: "Striped Shirt",
      kind: "Cotton poplin · vertical stripes",
      price: 810, old: 950,
      desc: "Fine vertical stripes on a soft poplin. Good for work and going out, and it irons easily.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "Blue", h: "#7f9fc4", k: "blue" },
        { n: "White", h: "#f6f3ec", k: "white" }
      ]
    },
    {
      id: "chambray", slug: "chambray", sec: "shirts",
      name: "Chambray Shirt",
      kind: "Light denim · two pockets",
      price: 890, old: null,
      desc: "A chambray shirt in a light denim with two chest pockets. Lighter than a denim jacket, over a tee or on its own.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "Indigo", h: "#33455e", k: "indigo" },
        { n: "Grey", h: "#8e8e8a", k: "grey" }
      ]
    },
    {
      id: "dressshirt", slug: "dressshirt", sec: "shirts",
      name: "Classic Shirt",
      kind: "Pressed cotton · straight fit",
      price: 760, old: 880,
      desc: "A classic shirt with a straight cut and a crisp collar. Made for occasions and the office, in a fabric that breathes.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "White", h: "#f7f5ef", k: "white" },
        { n: "Light Blue", h: "#b9cfe2", k: "lightblue" }
      ]
    },
    {
      id: "trousers", slug: "trousers", sec: "pants",
      name: "Wool Trousers",
      kind: "Cotton · double pleat",
      price: 850, old: null,
      desc: "Pleated trousers with a straight leg. Sits well on the body and works for the office.",
      sizes: ["30", "32", "34", "36", "38"],
      colors: [
        { n: "Black", h: "#1f1f22", k: "black" },
        { n: "Navy", h: "#2b3550", k: "navy" }
      ]
    },
    {
      id: "jogger", slug: "jogger", sec: "pants",
      name: "Jogger Trousers",
      kind: "Brushed cotton · elastic",
      price: 590, old: 690,
      desc: "Joggers with an elastic waist and cuffs. Very comfortable at home or on a quick errand, in a lightly brushed cotton.",
      sizes: ["S", "M", "L", "XL"],
      colors: [
        { n: "Grey", h: "#a5a5a1", k: "grey" },
        { n: "Black", h: "#1c1c1e", k: "black" }
      ]
    },
    {
      id: "cardiganfine", slug: "cardiganfine", sec: "outer",
      name: "Merino Cardigan",
      kind: "Light merino wool",
      price: 950, old: null,
      desc: "A fine merino knit with front buttons. Light enough over a shirt or tee, and it doesn't bulk up under a jacket.",
      sizes: ["S", "M", "L", "XL"],
      colors: [
        { n: "Black", h: "#1b1b1d", k: "black" },
        { n: "Beige", h: "#d3c3a6", k: "beige" }
      ]
    },
    {
      id: "shacket", slug: "shacket", sec: "outer",
      name: "Overshirt Jacket",
      kind: "Heavy cotton · two pockets",
      price: 1150, old: 1290,
      desc: "A heavy cotton overshirt with two chest pockets. A light jacket in mild weather, or a layer under a heavier coat.",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [
        { n: "Beige", h: "#cbb896", k: "beige" },
        { n: "Olive", h: "#5b5f42", k: "olive" }
      ]
    },
    {
      id: "turtleneck", slug: "turtleneck", sec: "outer",
      name: "Roll-Neck Jumper",
      kind: "Merino wool · fine knit",
      price: 1050, old: 1190,
      desc: "A roll-neck jumper in soft merino. Warm without the itch, on its own or under a jacket.",
      sizes: ["S", "M", "L", "XL"],
      colors: [
        { n: "Navy", h: "#2a3450", k: "navy" },
        { n: "Grey", h: "#9c9c98", k: "grey" }
      ]
    }
  ];

  var PANELS = {
    sizes: {
      title: "Size guide",
      html:
        "<p>All measurements are in centimetres and chest is measured around the body. Between two sizes? Take the larger one.</p>" +
        "<table><thead><tr><th>Size</th><th>Chest (cm)</th><th>Length (cm)</th><th>Fits weight</th></tr></thead><tbody>" +
        "<tr><td>S</td><td>88 - 94</td><td>68</td><td>55 - 65 kg</td></tr>" +
        "<tr><td>M</td><td>94 - 100</td><td>70</td><td>65 - 78 kg</td></tr>" +
        "<tr><td>L</td><td>100 - 108</td><td>72</td><td>78 - 88 kg</td></tr>" +
        "<tr><td>XL</td><td>108 - 116</td><td>74</td><td>88 - 98 kg</td></tr>" +
        "<tr><td>XXL</td><td>116 - 124</td><td>76</td><td>98 - 110 kg</td></tr>" +
        "</tbody></table>" +
        "<p>Trousers run 30 - 38 (waist in inches). Shoes are 40 - 45 in EU sizing; between two sizes, take the larger.</p>" +
        "<p>Still not sure? Message us on WhatsApp with your height and weight and we'll suggest a size.</p>"
    },
    about: {
      title: "About KHEET",
      html:
        "<p>KHEET is a small Egyptian label that started with something simple: clothes you can wear every week without thinking about them. We pick the pieces ourselves, make them in small runs, and photograph them as they are, no filters and no retouching.</p>" +
        "<p><b>Fabric.</b> Egyptian cotton, washed linen, heavy denim, and real leather on the shoes. We wear every piece and wash it more than once before it goes live, so what reaches you is what you saw.</p>" +
        "<p><b>Quantities.</b> Every style is made in a limited run. Once it's gone it doesn't come back in the same colour, which is why the rail changes every month.</p>" +
        "<p><b>Shipping.</b> 60 EGP to every governorate, free over 1,500 EGP. Orders placed before 3pm go out the same day, delivery takes two to four working days.</p>" +
        "<p><b>Exchanges.</b> 14 days from delivery, as long as the piece hasn't been worn and the tag is on. Wrong size? We swap it and cover the shipping.</p>" +
        "<p><b>Payment.</b> Cash on delivery, or a wallet transfer if you prefer.</p>" +
        "<p><b>Talk to us.</b> Every order and question goes through WhatsApp <a href=\"https://wa.me/" + WA + "\" target=\"_blank\" rel=\"noopener\">+20 109 187 0978</a>. We answer 10am to 10pm, and Fridays from 2pm.</p>"
    },
    contact: {
      title: "Contact",
      html:
        "<p>Orders and questions on WhatsApp: <a href=\"https://wa.me/" + WA + "\" target=\"_blank\" rel=\"noopener\">+20 109 187 0978</a></p>" +
        "<p>Shipping is 60 EGP to every governorate, free over 1,500 EGP. Cash on delivery.</p>" +
        "<p>Orders placed before 3pm ship the same day; delivery takes two to four working days.</p>"
    }
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var state = { id: PRODUCTS[0].id, face: "front", size: null, color: 0 };
  var stageSwiped = false;

  var touchOnly = window.matchMedia("(hover: none)").matches &&
    ("ontouchstart" in window || (navigator.maxTouchPoints || 0) > 0);
  if (touchOnly) document.documentElement.classList.add("touch");

  var catalog = $("#catalog");
  var detail = $("#detail");
  var stage = $("#dStage");
  var layers = Object.create(null);
  var shotOn = null;
  var hint = $("#hint");
  var panel = $("#panel");
  var lastFocus = null;
  var pvTimer = null;
  var livePreview = null;

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function money(n) { return n + " EGP"; }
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

  /* ---------- images: every colour decoded before it is asked for ---------- */
  var imgCache = Object.create(null);
  function preload(src) {
    var e = imgCache[src];
    if (e) return e;
    var im = new Image();
    im.decoding = "async";
    im.src = src;
    e = imgCache[src] = { el: im, ready: null };
    e.ready = (im.decode ? im.decode() : Promise.resolve()).catch(function () {});
    return e;
  }
  function preloadPiece(p) {
    for (var ci = 0; ci < p.colors.length; ci++) {
      preload(imgSrc(p, ci, "front"));
      preload(imgSrc(p, ci, "back"));
    }
  }

  /* ---------- sections of rail ---------- */
  function buildSections() {
    SECTIONS.forEach(function (sec) {
      var items = PRODUCTS.filter(function (p) { return p.sec === sec.id; });
      var el = document.createElement("section");
      el.className = "sec";
      el.setAttribute("data-sec", sec.id);
      el.innerHTML =
        '<header class="sec-head">' +
          '<h2 class="sec-title">' + sec.title + '</h2>' +
          '<span class="sec-note">' + sec.note + '</span>' +
          '<span class="sec-count">' + items.length + " pieces</span>" +
        "</header>" +
        '<div class="rack">' +
          '<div class="rail" aria-hidden="true">' +
            '<div class="rail-tube"></div>' +
            '<span class="rail-end l"></span>' +
            '<span class="rail-end r"></span>' +
          "</div>" +
          '<div class="slots" style="--n:' + items.length + '"></div>' +
          '<div class="preview" aria-hidden="true">' +
            '<img alt="" decoding="async" loading="lazy">' +
            '<div class="pv-meta"><b></b><span></span>' +
            "<em>Tap a piece for sizes and colours</em></div>" +
          "</div>" +
        "</div>";
      catalog.appendChild(el);

      var slots = $(".slots", el);
      var pv = $(".preview", el);

      items.forEach(function (p, i) {
        var slot = document.createElement("div");
        slot.className = "slot";

        var item = document.createElement("article");
        item.className = "item";
        item.style.setProperty("--i", i);
        item.setAttribute("data-id", p.id);
        item.innerHTML =
          '<div class="piece">' +
            '<button class="piece-fav" type="button" data-fav="' + p.id + '" aria-label="Save to favourites" aria-pressed="false">♡</button>' +
            '<img ' + (sec.id === SECTIONS[0].id
                ? 'src="' + imgSrc(p, 0, "front") + '" loading="eager"'
                : 'data-src="' + imgSrc(p, 0, "front") + '" loading="lazy"') + ' alt="' + p.name + '" ' +
              'decoding="async" width="900" height="1200" ' +
              'fetchpriority="' + (sec.id === SECTIONS[0].id && i === 0 ? "high" : "auto") + '" ' +
              'tabindex="0" role="button" ' +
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
        img.addEventListener("mouseenter", function (e) { pvX = e.clientX; pvY = e.clientY; showPreview(pv, p); preloadPiece(p); });
        img.addEventListener("mousemove", function (e) { movePreview(pv, e); });
        img.addEventListener("focus", function () { showPreview(pv, p); preloadPiece(p); });
        img.addEventListener("touchstart", function () { preloadPiece(p); }, { passive: true });
        if (img.getAttribute("data-src")) observeImg(img);
      });

      $$(".piece-fav", el).forEach(function (b) {
        b.addEventListener("click", function (e) { e.stopPropagation(); toggleFav(b.getAttribute("data-fav")); });
      });
      slots.addEventListener("mouseleave", function () { hidePreview(pv); });
      pv.addEventListener("mouseenter", function () { clearTimeout(pvTimer); });
    });
  }

  /* ---------- lazy images below the first rail ---------- */
  var _io = null;
  function observeImg(img) {
    if (!("IntersectionObserver" in window)) {
      var s0 = img.getAttribute("data-src");
      if (s0) { img.setAttribute("src", s0); img.removeAttribute("data-src"); }
      return;
    }
    if (!_io) {
      _io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          var im = e.target, s1 = im.getAttribute("data-src");
          if (s1) { im.setAttribute("src", s1); im.removeAttribute("data-src"); }
          _io.unobserve(im);
        });
      }, { rootMargin: "200px 200px" });
    }
    _io.observe(img);
  }

  /* ---------- preview (never covers a neighbour) ---------- */
  var pvX = 0, pvY = 0, pvRaf = 0;
  function placePreview(pv) {
    if (!pv || !pv.classList.contains("on")) return;
    var w = pv.offsetWidth || 200, h = pv.offsetHeight || 100, gap = 18, pad = 12;
    var x = pvX + gap;
    if (x + w > window.innerWidth - pad) x = pvX - gap - w;
    if (x < pad) x = pad;
    var y = pvY - h / 2;
    if (y + h > window.innerHeight - pad) y = window.innerHeight - pad - h;
    if (y < pad) y = pad;
    pv.style.left = Math.round(x) + "px";
    pv.style.top = Math.round(y) + "px";
  }
  function movePreview(pv, e) {
    pvX = e.clientX; pvY = e.clientY;
    if (pvRaf) return;
    pvRaf = requestAnimationFrame(function () { pvRaf = 0; placePreview(pv); });
  }
  function showPreview(pv, p) {
    if (touchOnly || !detail.hidden) return;
    clearTimeout(pvTimer);
    var img = $("img", pv);
    img.src = imgSrc(p, 0, "front");
    img.alt = p.name;
    $(".pv-meta b", pv).textContent = p.name;
    $(".pv-meta span", pv).textContent = money(p.price);
    if (livePreview && livePreview !== pv) livePreview.classList.remove("on");
    livePreview = pv;
    pv.classList.add("on");
    placePreview(pv);
    if (hint) hint.classList.add("gone");
  }
  function hidePreview(pv) {
    clearTimeout(pvTimer);
    pvTimer = setTimeout(function () { pv.classList.remove("on"); }, 90);
  }

  /* ---------- detail ---------- */
  function openDetail(id) {
    state.id = id;
    state.face = "front";
    state.size = byId(id).sizes[1] || byId(id).sizes[0];
    state.color = 0;
    if (livePreview) livePreview.classList.remove("on");
    var p = byId(id);
    preloadPiece(p);
    preload(imgSrc(PRODUCTS[(pos(id) + 1) % PRODUCTS.length], 0, "front"));
    preload(imgSrc(PRODUCTS[(pos(id) - 1 + PRODUCTS.length) % PRODUCTS.length], 0, "front"));
    renderDetail(true);
    lastFocus = document.activeElement;
    detail.hidden = false;
    document.documentElement.classList.add("detail-open");
    requestAnimationFrame(function () { detail.classList.add("in"); });
    setTimeout(function () { $("#dClose").focus(); }, 60);
  }
  function closeDetail() {
    if (/[?&]p=/.test(location.search)) {
      try { history.replaceState(null, "", location.pathname); } catch (e) {}
    }
    detail.classList.remove("in");
    setTimeout(function () { detail.hidden = true; document.documentElement.classList.remove("detail-open"); }, 280);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function orderHref() {
    var p = byId(state.id);
    var c = p.colors[state.color] ? p.colors[state.color].n : "";
    var txt = "Hi KHEET, I would like to order: " + p.name + " — size " + state.size + " — colour " + c + " — " + money(p.price);
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent(txt);
  }

  /* one layer per colour x face, all in the stage and decoded, so a switch is a class toggle */
  function ensureLayers(p) {
    var wanted = [];
    for (var ci = 0; ci < p.colors.length; ci++) {
      wanted.push(imgSrc(p, ci, "front"), imgSrc(p, ci, "back"));
    }
    Object.keys(layers).forEach(function (src) {
      if (wanted.indexOf(src) === -1) {
        if (layers[src].parentNode) layers[src].parentNode.removeChild(layers[src]);
        if (shotOn === layers[src]) shotOn = null;
        delete layers[src];
      }
    });
    wanted.forEach(function (src) {
      if (layers[src]) return;
      var im = document.createElement("img");
      im.className = "shot";
      im.alt = "";
      im.decoding = "async";
      im.src = src;
      stage.appendChild(im);
      layers[src] = im;
    });
  }

  function showShot(src, alt) {
    var el = layers[src];
    if (!el) {
      el = document.createElement("img");
      el.className = "shot";
      el.alt = "";
      el.decoding = "async";
      el.src = src;
      stage.appendChild(el);
      layers[src] = el;
      preload(src);
    }
    if (el === shotOn) return;
    el.alt = alt;
    el.classList.add("on");
    if (shotOn) shotOn.classList.remove("on");
    shotOn = el;
  }

  function renderDetail(reset) {
    var p = byId(state.id);
    var i = pos(p.id);
    ensureLayers(p);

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
        showShot(imgSrc(p, ci, state.face), p.name + " — " + c.n);
      });
      colors.appendChild(b);
    });
    $("#dColorName").textContent = p.colors[state.color] ? p.colors[state.color].n : "";

    $("#dOrder").href = orderHref();

    var src = imgSrc(p, state.color, state.face);
    var alt = p.name + (state.face === "back" ? " — back view" : "");
    showShot(src, alt);
    if (typeof paintFavs === "function") paintFavs();
    if (typeof renderRelated === "function") renderRelated(p);
    if (typeof renderReviews === "function") renderReviews(p);
    try { history.replaceState(null, "", location.pathname + "?p=" + encodeURIComponent(p.slug)); } catch (e) {}
    var fl = p.faces || ["Front", "Back"];
    $$("#dSeg button").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-face") === state.face);
      b.textContent = b.getAttribute("data-face") === "back" ? fl[1] : fl[0];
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
    var txt = "KHEET · limited drops every month · shipping across Egypt · 14-day exchanges · cash on delivery";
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
      var f = b.getAttribute("data-face");
      if (state.face === f) return;
      state.face = f;
      $$("#dSeg button").forEach(function (x) {
        x.classList.toggle("on", x.getAttribute("data-face") === f);
      });
      var p = byId(state.id);
      showShot(imgSrc(p, state.color, f), p.name + (f === "back" ? " — back view" : ""));
    });
  });
  detail.addEventListener("click", function (e) { if (e.target === detail) closeDetail(); });

  document.addEventListener("keydown", function (e) {
    if (!detail.hidden && (!zoomEl || zoomEl.hidden)) {
      if (e.key === "Escape") closeDetail();
      if (e.key === "ArrowRight") step(-1);
      if (e.key === "ArrowLeft") step(1);
    } else if (!panel.hidden && e.key === "Escape") {
      closePanel();
    }
  });

  var tx = 0, ty = 0;
  $(".stage-wrap").addEventListener("touchstart", function (e) {
    tx = e.touches[0].clientX; ty = e.touches[0].clientY;
  }, { passive: true });
  $(".stage-wrap").addEventListener("touchend", function (e) {
    var dx = e.changedTouches[0].clientX - tx;
    var dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy)) { stageSwiped = true; step(dx < 0 ? 1 : -1); }
  }, { passive: true });

  catalog.addEventListener("touchstart", function () { if (hint) hint.classList.add("gone"); }, { passive: true, capture: true });


  buildSections();
  buildMarquee();

  /* ================= بحث وفلتر · مفضلة · سلة · دليل مقاسات · قطع مشابهة ================= */

  var LS_CART = "kheet.cart.v1", LS_FAV = "kheet.fav.v1";
  function load(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key) || "null"); return v || fallback; } catch (e) { return fallback; }
  }
  function save(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} }
  var cart = load(LS_CART, []);
  var favs = load(LS_FAV, []);

  /* ---- أشكال القلوب ---- */
  var HEART = "♡", HEART_ON = "♥";

  function isFav(id) { return favs.indexOf(id) > -1; }
  function toggleFav(id) {
    var i = favs.indexOf(id);
    if (i > -1) favs.splice(i, 1); else favs.push(id);
    save(LS_FAV, favs);
    paintFavs();
    if (!$("#drawer").hidden && drawerKind === "fav") renderFav();
  }
  function paintFavs() {
    $$("[data-fav]").forEach(function (b) {
      var on = isFav(b.getAttribute("data-fav"));
      b.textContent = on ? HEART_ON : HEART;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    var d = $("#dFav");
    if (d) {
      var on2 = isFav(state.id);
      d.textContent = on2 ? HEART_ON : HEART;
      d.classList.toggle("on", on2);
    }
    var n = $("#favCount");
    if (n) { n.textContent = favs.length; n.hidden = !favs.length; }
  }

  /* ---- السلة ---- */
  function cartCount() { var t = 0; cart.forEach(function (c) { t += c.qty; }); return t; }
  function cartTotal() {
    var t = 0;
    cart.forEach(function (c) { var p = byId(c.id); if (p) t += p.price * c.qty; });
    return t;
  }
  function addToCart(id, size, color) {
    var found = null;
    cart.forEach(function (c) { if (c.id === id && c.size === size && c.color === color) found = c; });
    if (found) found.qty += 1;
    else cart.push({ id: id, size: size, color: color, qty: 1 });
    save(LS_CART, cart);
    paintCart();
    toast("Added to bag");
  }
  function removeFromCart(i) { cart.splice(i, 1); save(LS_CART, cart); paintCart(); renderCart(); }
  function paintCart() {
    var n = $("#cartCount"), c = cartCount();
    if (n) { n.textContent = c; n.hidden = !c; }
  }
  function cartHref() {
    var lines = ["Hi KHEET, I would like to order:"];
    cart.forEach(function (c) {
      var p = byId(c.id); if (!p) return;
      var col = p.colors[c.color] ? p.colors[c.color].n : "";
      lines.push("• " + p.name + " — size " + c.size + " — colour " + col + " — " + money(p.price) + (c.qty > 1 ? " × " + c.qty : ""));
    });
    lines.push("Total: " + money(cartTotal()));
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent(lines.join("\n"));
  }

  /* ---- درج (سلة / مفضلة) ---- */
  var drawer = $("#drawer"), drawerKind = "";
  function openDrawer(kind) {
    drawerKind = kind;
    if (kind === "cart") renderCart(); else renderFav();
    drawer.hidden = false;
    requestAnimationFrame(function () { drawer.classList.add("in"); });
  }
  function closeDrawer() {
    drawer.classList.remove("in");
    setTimeout(function () { drawer.hidden = true; }, 240);
  }
  function renderCart() {
    $("#drawerTitle").textContent = "Bag";
    var body = $("#drawerBody"), foot = $("#drawerFoot");
    body.innerHTML = "";
    if (!cart.length) {
      body.innerHTML = '<p class="empty">Your bag is empty. Open a piece, pick a size and colour, then tap Add to bag.</p>';
      foot.innerHTML = "";
      return;
    }
    cart.forEach(function (c, i) {
      var p = byId(c.id); if (!p) return;
      var col = p.colors[c.color] ? p.colors[c.color].n : "";
      var row = document.createElement("div");
      row.className = "row";
      row.innerHTML =
        '<img src="' + imgSrc(p, c.color, "front") + '" alt="" loading="lazy" width="900" height="1200">' +
        '<div class="row-info"><b>' + p.name + "</b><span>Size " + c.size + " · " + col + "</span><span>" + money(p.price * c.qty) + "</span></div>";
      var rm = document.createElement("button");
      rm.type = "button"; rm.className = "row-x"; rm.textContent = "✕"; rm.setAttribute("aria-label", "Remove from bag");
      rm.addEventListener("click", function () { removeFromCart(i); });
      row.appendChild(rm);
      body.appendChild(row);
    });
    foot.innerHTML = '<div class="total"><span>Total</span><b>' + money(cartTotal()) + '</b></div>' +
      '<a class="cta" id="cartOrder" target="_blank" rel="noopener" href="' + cartHref() + '">Order everything on WhatsApp</a>';
  }
  function renderFav() {
    $("#drawerTitle").textContent = "Saved";
    var body = $("#drawerBody"), foot = $("#drawerFoot");
    body.innerHTML = "";
    foot.innerHTML = "";
    if (!favs.length) {
      body.innerHTML = '<p class="empty">Nothing saved yet. Tap the heart on any piece and it shows up here.</p>';
      return;
    }
    favs.forEach(function (id) {
      var p = byId(id); if (!p) return;
      var row = document.createElement("div");
      row.className = "row row-tap";
      row.innerHTML =
        '<img src="' + imgSrc(p, 0, "front") + '" alt="" loading="lazy" width="900" height="1200">' +
        '<div class="row-info"><b>' + p.name + "</b><span>" + p.kind + "</span><span>" + money(p.price) + "</span></div>";
      row.addEventListener("click", function () { closeDrawer(); openDetail(p.id); });
      var rm = document.createElement("button");
      rm.type = "button"; rm.className = "row-x"; rm.textContent = "✕"; rm.setAttribute("aria-label", "Remove from favourites");
      rm.addEventListener("click", function (e) { e.stopPropagation(); toggleFav(p.id); });
      row.appendChild(rm);
      body.appendChild(row);
    });
  }

  /* ---- توست صغير ---- */
  var toastEl = null, toastT = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("on");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove("on"); }, 1600);
  }

  /* ---- قطع مشابهة ---- */
  function renderRelated(p) {
    var box = $("#dRelated");
    if (!box) return;
    var sibs = PRODUCTS.filter(function (x) { return x.sec === p.sec && x.id !== p.id; });
    var pick = sibs.slice(0, 3);
    box.innerHTML = "";
    if (!pick.length) return;
    var h = document.createElement("span");
    h.className = "related-label";
    h.textContent = "You may also like";
    box.appendChild(h);
    var strip = document.createElement("div");
    strip.className = "related-strip";
    pick.forEach(function (x) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "rel";
      b.innerHTML = '<img src="' + imgSrc(x, 0, "front") + '" alt="" loading="lazy" width="900" height="1200"><b>' + x.name + "</b><span>" + money(x.price) + "</span>";
      b.addEventListener("click", function () { openDetail(x.id); });
      strip.appendChild(b);
    });
    box.appendChild(strip);
  }

  /* ---- بحث وفلتر ---- */
  var fSearch = $("#fSearch"), fSize = $("#fSize"), fColor = $("#fColor"), fPrice = $("#fPrice"), fClear = $("#fClear"), fCount = $("#fCount");
  function buildFilters() {
    if (!fSize) return;
    var sizes = [], cols = [];
    PRODUCTS.forEach(function (p) {
      p.sizes.forEach(function (s) { if (sizes.indexOf(s) === -1) sizes.push(s); });
      p.colors.forEach(function (c) { if (cols.indexOf(c.n) === -1) cols.push(c.n); });
    });
    sizes.forEach(function (s) { fSize.insertAdjacentHTML("beforeend", '<option value="' + s + '">' + s + "</option>"); });
    cols.forEach(function (c) { fColor.insertAdjacentHTML("beforeend", '<option value="' + c + '">' + c + "</option>"); });
  }
  function applyFilters() {
    if (!fSearch) return;
    var q = fSearch.value.trim().toLowerCase();
    var sz = fSize.value, col = fColor.value, pr = fPrice.value;
    var total = 0;
    $$(".sec").forEach(function (sec) {
      var shown = 0;
      $$(".item", sec).forEach(function (item) {
        var p = byId(item.getAttribute("data-id"));
        var ok = true;
        if (q && (p.name + " " + p.kind).toLowerCase().indexOf(q) === -1) ok = false;
        if (ok && sz && p.sizes.indexOf(sz) === -1) ok = false;
        if (ok && col && !p.colors.some(function (c) { return c.n === col; })) ok = false;
        if (ok && pr) {
          if (pr === "low" && p.price >= 600) ok = false;
          if (pr === "mid" && (p.price < 600 || p.price > 1100)) ok = false;
          if (pr === "high" && p.price <= 1100) ok = false;
        }
        item.hidden = !ok;
        if (ok) shown++;
      });
      sec.hidden = shown === 0;
      total += shown;
    });
    if (fCount) {
      var active = !!(q || sz || col || pr);
      fCount.textContent = active ? total + " matching pieces" : "";
      fCount.hidden = !active;
    }
    if (fClear) fClear.hidden = !(q || sz || col || pr);
  }
  if (fSearch) {
    buildFilters();
    ["input", "change"].forEach(function (ev) {
      fSearch.addEventListener(ev, applyFilters);
      fSize.addEventListener(ev, applyFilters);
      fColor.addEventListener(ev, applyFilters);
      fPrice.addEventListener(ev, applyFilters);
    });
    fClear.addEventListener("click", function () {
      fSearch.value = ""; fSize.value = ""; fColor.value = ""; fPrice.value = "";
      applyFilters();
    });
  }

  /* ---- ربط الأزرار ---- */
  var btnCart = $("#btnCart"), btnFav = $("#btnFav");
  if (btnCart) btnCart.addEventListener("click", function () { openDrawer("cart"); });
  if (btnFav) btnFav.addEventListener("click", function () { openDrawer("fav"); });
  $("#drawerClose").addEventListener("click", closeDrawer);
  drawer.addEventListener("click", function (e) { if (e.target === drawer) closeDrawer(); });
  $("#dFav").addEventListener("click", function () { toggleFav(state.id); });
  $("#dAdd").addEventListener("click", function () { addToCart(state.id, state.size, state.color); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !drawer.hidden) closeDrawer(); });

  /* ================= غرفة القياس (كوّن طقم) ================= */
  var LS_BUILD = "kheet.build.v1";
  var SLOTS = [
    { key: "top",    label: "Top", secs: ["tees", "shirts", "outer"] },
    { key: "bottom", label: "Bottom", secs: ["pants"] },
    { key: "shoe",   label: "Shoes", secs: ["shoes"] }
  ];
  var builder = $("#builder"), bBody = $("#bBody"), bFoot = $("#bFoot");
  var bSlot = 0, bLastFocus = null;
  var bState = load(LS_BUILD, { top: null, bottom: null, shoe: null });

  var SIL_SVG =
    '<svg viewBox="0 0 240 620" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">' +
      '<defs>' +
        '<linearGradient id="bodyG" x1="0" y1="0" x2="1" y2="0">' +
          '<stop offset="0" stop-color="#BDB2A0"/><stop offset=".22" stop-color="#E9E3D7"/>' +
          '<stop offset=".55" stop-color="#F1EBE0"/><stop offset=".82" stop-color="#D9D0BE"/>' +
          '<stop offset="1" stop-color="#B6AB97"/>' +
        '</linearGradient>' +
        '<linearGradient id="limbG" x1="0" y1="0" x2="1" y2="0">' +
          '<stop offset="0" stop-color="#C2B7A4"/><stop offset=".45" stop-color="#E6DFD2"/>' +
          '<stop offset="1" stop-color="#B3A894"/>' +
        '</linearGradient>' +
        '<radialGradient id="floorG" cx=".5" cy=".5" r=".5">' +
          '<stop offset="0" stop-color="#15130F" stop-opacity=".3"/>' +
          '<stop offset="1" stop-color="#15130F" stop-opacity="0"/>' +
        '</radialGradient>' +
      '</defs>' +
      '<ellipse cx="120" cy="604" rx="96" ry="14" fill="url(#floorG)"/>' +
      '<g fill="url(#limbG)">' +
        '<path d="M84 420h34l-3 92-2 82h-24l-2-82z"/>' +
        '<path d="M122 420h34l-3 92-2 82h-24l-2-82z"/>' +
        '<path d="M52 96c-12 5-19 16-20 28l-14 152c-1 12 6 19 14 17 8-2 11-8 12-18l12-146z"/>' +
        '<path d="M188 96c12 5 19 16 20 28l14 152c1 12-6 19-14 17-8-2-11-8-12-18l-12-146z"/>' +
      '</g>' +
      '<path d="M120 84c-24 0-44 4-60 12-16 8-24 24-24 44v40c0 30 12 60 20 88 6 22 2 42-2 68l-6 56c-2 20 4 38 14 48h116c10-10 16-28 14-48l-6-56c-4-26-8-46-2-68 8-28 20-58 20-88v-40c0-20-8-36-24-44-16-8-36-12-60-12z" fill="url(#bodyG)"/>' +
      '<path d="M120 84c-24 0-44 4-60 12-16 8-24 24-24 44v40c0 30 12 60 20 88 6 22 2 42-2 68l-6 56c-2 20 4 38 14 48h116c10-10 16-28 14-48l-6-56c-4-26-8-46-2-68 8-28 20-58 20-88v-40c0-20-8-36-24-44-16-8-36-12-60-12z" fill="none" stroke="#A99D88" stroke-width="1.4" stroke-opacity=".6"/>' +
      '<path d="M105 14h30v60c0 7-6 12-15 12s-15-5-15-12z" fill="url(#limbG)"/>' +
      '<path d="M105 14h30v60c0 7-6 12-15 12s-15-5-15-12z" fill="none" stroke="#A99D88" stroke-width="1.2" stroke-opacity=".55"/>' +
      '<path d="M120 100c-18 0-34 4-46 10 10 22 14 46 14 70 0 26-5 52-12 74 14 6 28 8 44 8s30-2 44-8c-7-22-12-48-12-74 0-24 4-48 14-70-12-6-28-10-46-10z" fill="#FFFFFF" fill-opacity=".26"/>' +
    '</svg>';

  var WA_ICON =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.6 2 2.2 6.4 2.2 11.84c0 1.94.55 3.75 1.5 5.29L2 22l4.99-1.65a9.8 9.8 0 0 0 5.05 1.39c5.44 0 9.84-4.4 9.84-9.84C21.88 6.4 17.48 2 12.04 2Zm0 17.9c-1.6 0-3.1-.44-4.4-1.24l-.32-.19-2.96.98.98-2.9-.2-.32a8.05 8.05 0 0 1-1.24-4.3c0-4.44 3.62-8.06 8.06-8.06 4.45 0 8.06 3.62 8.06 8.06 0 4.45-3.61 8.06-8.06 8.06Zm4.42-6.03c-.24-.12-1.44-.71-1.66-.79-.22-.08-.38-.12-.54.12-.16.24-.62.79-.76.95-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.94-1.2-.72-.64-1.2-1.43-1.34-1.67-.14-.24-.02-.37.1-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.31-.74-1.79-.2-.47-.4-.4-.55-.41h-.47c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2 0 1.18.86 2.32.98 2.48.12.16 1.7 2.6 4.12 3.64.58.25 1.03.4 1.38.51.58.18 1.11.16 1.53.1.46-.07 1.42-.58 1.62-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28Z"/></svg>';

  function bFind(id) {
    for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i];
    return null;
  }
  function bDefSize(p) { return p.sizes[Math.min(1, p.sizes.length - 1)] || p.sizes[0]; }
  function bCandidates(i) {
    var secs = SLOTS[i].secs;
    return PRODUCTS.filter(function (p) { return secs.indexOf(p.sec) > -1; });
  }
  function bSanitize() {
    SLOTS.forEach(function (s) {
      var sel = bState[s.key];
      if (!sel || !sel.id) { bState[s.key] = null; return; }
      var p = bFind(sel.id);
      if (!p || s.secs.indexOf(p.sec) === -1) { bState[s.key] = null; return; }
      if (p.sizes.indexOf(sel.size) === -1) sel.size = bDefSize(p);
      if (!p.colors[sel.color]) sel.color = 0;
    });
  }
  bSanitize();

  function bPick(key, id) {
    var p = bFind(id);
    if (!p) return;
    bState[key] = { id: id, color: 0, size: bDefSize(p) };
    save(LS_BUILD, bState);
  }
  function bUnpick(key) {
    bState[key] = null;
    save(LS_BUILD, bState);
  }
  function bReady() { return !!(bState.top && bState.bottom && bState.shoe); }
  function bCount() {
    var n = 0;
    SLOTS.forEach(function (s) { if (bState[s.key]) n++; });
    return n;
  }
  function bCountTxt(n) {
    if (n === 0) return "nothing yet";
    if (n === 1) return "1 piece";
    if (n === 2) return "2 pieces";
    return "3 pieces";
  }
  function bTotal() {
    var t = 0;
    SLOTS.forEach(function (s) {
      var sel = bState[s.key];
      if (!sel) return;
      var p = bFind(sel.id);
      if (p) t += p.price;
    });
    return t;
  }
  function ratingOf(p) {
    var h = hashStr(p.id);
    return { r: Math.round((4.3 + (h % 7) / 10) * 10) / 10, n: 24 + (h % 64) };
  }
  function buildHref() {
    var lines = ["Hi KHEET, I would like to order a full outfit:"];
    SLOTS.forEach(function (s) {
      var sel = bState[s.key];
      if (!sel) return;
      var p = bFind(sel.id);
      if (!p) return;
      var col = p.colors[sel.color] ? p.colors[sel.color].n : "";
      lines.push("• " + s.label + ": " + p.name + " — size " + sel.size + " — colour " + col + " — " + money(p.price));
    });
    lines.push("Total: " + money(bTotal()));
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent(lines.join("\n"));
  }

  var LOOKS = [
    {id:1,name:"Studio White",img:"assets/looks/look-01.webp",items:[{slug:"tee",c:"cream"},{slug:"chino",c:"beige"},{slug:"shoe-classic",c:"black"}]},
    {id:2,name:"Office Blue",img:"assets/looks/look-02.webp",items:[{slug:"oxford",c:"lightblue"},{slug:"trousers",c:"black"},{slug:"shoe-classic",c:"brown"}]},
    {id:3,name:"Olive Bomber",img:"assets/looks/look-03.webp",items:[{slug:"bomber",c:"olive"},{slug:"tee",c:"cream"},{slug:"jeans",c:"indigo"},{slug:"shoe-sneaker",c:"white"}]},
    {id:4,name:"Navy Polo",img:"assets/looks/look-04.webp",items:[{slug:"polo",c:"navy"},{slug:"cargo",c:"olive"},{slug:"shoe-loafer",c:"brown"}]},
    {id:5,name:"Linen Weekend",img:"assets/looks/look-05.webp",items:[{slug:"shirt",c:"cream"},{slug:"jogger",c:"grey"},{slug:"shoe-sneaker",c:"navy"}]},
    {id:6,name:"Grey Hoodie",img:"assets/looks/look-06.webp",items:[{slug:"hoodie",c:"grey"},{slug:"teestripe",c:"navy"},{slug:"jeans",c:"black"},{slug:"shoe-boot",c:"black"}]},
    {id:7,name:"Denim Layer",img:"assets/looks/look-07.webp",items:[{slug:"denim",c:"indigo"},{slug:"teepocket",c:"beige"},{slug:"chino",c:"navy"},{slug:"shoe-boot",c:"brown"}]},
    {id:8,name:"Beige Cardigan",img:"assets/looks/look-08.webp",items:[{slug:"cardigan",c:"beige"},{slug:"dressshirt",c:"white"},{slug:"trousers",c:"navy"},{slug:"shoe-classic",c:"brown"}]},
    {id:9,name:"Chambray Open",img:"assets/looks/look-09.webp",items:[{slug:"chambray",c:"indigo"},{slug:"shirtss",c:"navy"},{slug:"chino",c:"beige"},{slug:"shoe-loafer",c:"black"}]},
    {id:10,name:"Black & Sand",img:"assets/looks/look-10.webp",items:[{slug:"teeheavy",c:"black"},{slug:"cargo",c:"beige"},{slug:"shoe-sneaker",c:"white"}]},
    {id:11,name:"Merino Black",img:"assets/looks/look-11.webp",items:[{slug:"cardiganfine",c:"black"},{slug:"turtleneck",c:"grey"},{slug:"trousers",c:"black"},{slug:"shoe-classic",c:"black"}]},
    {id:12,name:"Field Overshirt",img:"assets/looks/look-12.webp",items:[{slug:"shacket",c:"olive"},{slug:"shirtstripe",c:"blue"},{slug:"jeans",c:"indigo"},{slug:"shoe-sneaker",c:"white"}]},
  ];
  var LOOK_CROP = {"bomber-black":0.1645,"bomber-olive":0.1709,"cardigan-beige":0.12,"cardigan-grey":0.1736,"cardiganfine-beige":0.1744,"cardiganfine-black":0.19,"cargo-beige":0.112,"cargo-olive":0.1275,"chambray-grey":0.1667,"chambray-indigo":0.1733,"chino-beige":0.0765,"chino-navy":0.0975,"denim-black":0.1782,"denim-indigo":0.1773,"dressshirt-lightblue":0.1456,"dressshirt-white":0.1544,"hoodie-grey":0.1764,"hoodie-navy":0.1764,"jeans-black":0.0993,"jeans-indigo":0.0929,"jogger-black":0.1509,"jogger-grey":0.1553,"oxford-lightblue":0.1627,"oxford-white":0.1682,"polo-black":0.1845,"polo-cream":0.1818,"polo-navy":0.1827,"shacket-beige":0.12,"shacket-olive":0.1811,"shirt-blue":0.1645,"shirt-cream":0.1691,"shirtss-beige":0.12,"shirtss-navy":0.12,"shirtstripe-blue":0.16,"shirtstripe-white":0.19,"shoe-boot-black":0.12,"shoe-boot-brown":0.12,"shoe-classic-black":0.12,"shoe-classic-brown":0.12,"shoe-loafer-black":0.12,"shoe-loafer-brown":0.1367,"shoe-sneaker-navy":0.12,"shoe-sneaker-white":0.12,"tee-black":0.19,"tee-cream":0.19,"teebasic-grey":0.19,"teebasic-navy":0.19,"teeheavy-black":0.1844,"teeheavy-cream":0.1722,"teepocket-beige":0.12,"teepocket-black":0.1767,"teestripe-grey":0.19,"teestripe-navy":0.1889,"trousers-black":0.122,"trousers-navy":0.0942,"turtleneck-grey":0.1578,"turtleneck-navy":0.1633};

  var ZOOM_ICON = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6"/></svg>';

  function renderBuilder() {
    var title = $("#bTitle");
    if (title) title.textContent = "Fitting room";
    var v = "a";
    try { v = (new URLSearchParams(location.search).get("room") || "a").toLowerCase(); } catch (e) {}
    var stageEl = $(".fr-stage", bBody);
    if (stageEl) stageEl.className = "fr-stage v-" + (["a","b","c"].indexOf(v) > -1 ? v : "a");
    bBody.className = "fr-body";
    bBody.innerHTML =
      '<div class="fr-side">' +
        '<div class="fr-stage">' +
          '<div class="fr-glow"></div>' +
          '<div class="fr-sil">' + SIL_SVG + '</div>' +
          '<div class="look-stack" id="frStack"></div>' +
          '<p class="fr-empty" id="frEmpty">Pick a piece and it lands on the body right away.</p>' +
          '<div class="fr-floor"></div>' +
        '</div>' +
        '<div class="fr-picks">' +
          '<div class="fr-picks-head"><span>Your picks</span><em id="frCount"></em></div>' +
          '<div class="fr-thumbs" id="frThumbs"></div>' +
        '</div>' +
      '</div>' +
      '<div class="fr-shop">' +
        '<div class="fr-tabs" id="frTabs"></div>' +
        '<div class="fr-opts" id="frOpts"></div>' +
        '<div class="fr-cards" id="frCards"></div>' +
      '</div>';
    bFoot.innerHTML =
      '<div class="fr-sum"><span>Outfit total</span><b id="frTotal"></b></div>' +
      '<a class="fr-cta" id="frCta" target="_blank" rel="noopener">' + WA_ICON + '<span>Order the outfit on WhatsApp</span></a>' +
      '<button class="fr-reset" id="frReset" type="button">Start over</button>';
    $("#frReset").addEventListener("click", resetOutfit);
    stageMap = {};
    buildThumbs();
    bWarmAll();
    paintTabs(); paintStage(); paintThumbs(); paintOpts(); paintCards(); paintFoot();
  }

  function paintTabs() {
    var box = $("#frTabs");
    if (!box) return;
    box.innerHTML = "";
    SLOTS.forEach(function (s, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "fr-tab" + (i === bSlot ? " on" : "") + (bState[s.key] ? " done" : "");
      b.setAttribute("aria-pressed", i === bSlot ? "true" : "false");
      b.innerHTML = "<i></i><span>" + s.label + "</span>";
      b.addEventListener("click", function () {
        if (bSlot === i) return;
        bSlot = i;
        paintTabs(); paintOpts(); paintCards();
        var cards = $("#frCards");
        if (cards) cards.scrollTop = 0;
      });
      box.appendChild(b);
    });
  }

  var stageMap = {};

  /* الصور بتتغيّر على نفس عنصر <img> بدل ما نعيد بناء الطبقات،
     وكل ألوان القطعة المختارة بتتحمّل مقدمًا عشان التقليب يبقى فوري. */
  function bWarm(p) {
    if (!p || !p.colors) return;
    for (var i = 0; i < p.colors.length; i++) preload(imgSrc(p, i, "front"));
  }
  function bWarmAll() {
    SLOTS.forEach(function (s) {
      var sel = bState[s.key];
      if (sel) bWarm(bFind(sel.id));
    });
  }

  /* تبديل الصورة على طبقتين: الجديدة بتتحمّل وتتفحص الأول، وبعدها بتظهر
     بدل القديمة في نفس الفريم — من غير فريم فاضي ولا سبينر. */
  function setShot(entry, src, alt) {
    var cur = entry.imgs[entry.on];
    if (cur.getAttribute("src") === src) return false;
    var next = entry.imgs[1 - entry.on];
    var seq = ++entry.seq;
    next.src = src;
    next.alt = alt;
    var swap = function () {
      if (seq !== entry.seq) return;
      next.classList.remove("off");
      cur.classList.add("off");
      entry.on = 1 - entry.on;
    };
    if (next.decode) next.decode().then(swap, swap);
    else swap();
    return true;
  }

  function paintStage() {
    var stack = $("#frStack");
    if (!stack) return;
    var changed = false, any = false;
    SLOTS.forEach(function (s) {
      var sel = bState[s.key], entry = stageMap[s.key];
      if (!sel) {
        if (entry) { entry.fig.remove(); delete stageMap[s.key]; changed = true; }
        return;
      }
      var p = bFind(sel.id);
      if (!p) return;
      any = true;
      var c = p.colors[sel.color] || p.colors[0];
      var crop = (LOOK_CROP[p.slug + "-" + c.k] || 0) + 0.035;
      if (!entry) {
        var fig = document.createElement("div");
        fig.className = "stack-piece is-" + s.key;
        var clip = document.createElement("div");
        clip.className = "stack-clip";
        var a = document.createElement("img"), b = document.createElement("img");
        [a, b].forEach(function (im) {
          im.width = 900; im.height = 1200; im.decoding = "async";
          im.className = "off";
          clip.appendChild(im);
        });
        fig.appendChild(clip);
        stack.appendChild(fig);
        entry = stageMap[s.key] = { fig: fig, clip: clip, imgs: [a, b], on: 0, seq: 0 };
        changed = true;
      }
      entry.clip.style.setProperty("--inv", (1 / (1 - crop)).toFixed(4));
      entry.clip.style.setProperty("--neg", (-crop / (1 - crop)).toFixed(4));
      if (setShot(entry, imgSrc(p, sel.color, "front"), p.name)) changed = true;
    });
    SLOTS.forEach(function (s) {
      var e = stageMap[s.key];
      if (e && stack.lastElementChild !== e.fig) stack.appendChild(e.fig);
    });
    placeStage();
    var empty = $("#frEmpty");
    if (empty) empty.hidden = any;
    if (changed) {
      stack.classList.remove("pop");
      void stack.offsetWidth;
      stack.classList.add("pop");
    }
  }

  var STAGE_POS = {top:[0.055,0.370],bottom:[0.428,0.395],shoe:[0.862,0.145]};
  function placeStage() {
    var stack = $("#frStack");
    if (!stack) return;
    var stage = stack.parentElement;
    var h = stage ? stage.clientHeight : 0;
    if (!h) return;
    Object.keys(STAGE_POS).forEach(function (k) {
      var e = stageMap[k];
      if (!e) return;
      var pos = STAGE_POS[k];
      e.fig.style.top = Math.round(h * pos[0]) + "px";
      e.fig.style.height = Math.round(h * pos[1]) + "px";
      e.clip.style.setProperty("--h", Math.round(h * pos[1]) + "px");
    });
  }
  var _rsz;
  window.addEventListener("resize", function () {
    clearTimeout(_rsz); _rsz = setTimeout(placeStage, 120);
  });

  function buildThumbs() {
    var box = $("#frThumbs");
    if (!box) return;
    box.innerHTML = "";
    SLOTS.forEach(function (s, i) {
      var cell = document.createElement("div");
      cell.className = "fr-thumb";
      cell.setAttribute("data-slot", s.key);
      cell.innerHTML =
        '<img alt="" width="900" height="1200">' +
        '<button class="x" type="button" aria-label="Remove this piece from the outfit">✕</button>';
      cell.querySelector("img").addEventListener("click", function () {
        if (!bState[s.key]) return;
        bSlot = i; paintTabs(); paintOpts(); paintCards();
      });
      cell.querySelector(".x").addEventListener("click", function (e) {
        e.stopPropagation();
        var sel = bState[s.key];
        var p = sel ? bFind(sel.id) : null;
        bUnpick(s.key);
        paintStage(); paintThumbs(); paintTabs(); paintOpts(); paintCards(); paintFoot();
        if (p) toast("Removed " + p.name);
      });
      cell.addEventListener("click", function () {
        if (bState[s.key]) return;
        bSlot = i; paintTabs(); paintOpts(); paintCards();
        var cards = $("#frCards");
        if (cards) cards.scrollTop = 0;
      });
      box.appendChild(cell);
    });
  }

  function paintThumbs() {
    var box = $("#frThumbs");
    if (!box) return;
    SLOTS.forEach(function (s, i) {
      var cell = box.querySelector('[data-slot="' + s.key + '"]');
      if (!cell) return;
      var sel = bState[s.key];
      var img = cell.querySelector("img");
      var x = cell.querySelector(".x");
      if (sel) {
        var p = bFind(sel.id);
        var src = imgSrc(p, sel.color, "front");
        if (img.getAttribute("src") !== src) { img.src = src; img.alt = p.name; }
        img.hidden = false;
        x.hidden = false;
        x.setAttribute("aria-label", "Remove " + p.name + " from the outfit");
        cell.className = "fr-thumb" + (i === bSlot ? " on" : "");
        cell.removeAttribute("role");
        cell.tabIndex = -1;
      } else {
        img.hidden = true;
        img.removeAttribute("src");
        x.hidden = true;
        cell.className = "fr-thumb add" + (i === bSlot ? " on" : "");
        cell.setAttribute("role", "button");
        cell.tabIndex = 0;
        cell.title = "Add " + s.label;
      }
    });
    var cnt = $("#frCount");
    if (cnt) cnt.textContent = "· " + bCountTxt(bCount());
  }

  function paintOpts() {
    var box = $("#frOpts");
    if (!box) return;
    box.innerHTML = "";
    var s = SLOTS[bSlot], sel = bState[s.key];
    if (!sel) {
      box.innerHTML = '<p class="fr-hint">Tap a piece below, then set its colour and size.</p>';
      return;
    }
    var p = bFind(sel.id);
    if (!p) return;

    var name = document.createElement("b");
    name.className = "oname";
    name.textContent = p.name;
    box.appendChild(name);

    var colWrap = document.createElement("div");
    colWrap.className = "fr-opt";
    colWrap.innerHTML = '<span class="olabel">Colour</span>';
    var dots = document.createElement("div");
    dots.className = "dots";
    p.colors.forEach(function (c, ci) {
      var d = document.createElement("button");
      d.type = "button";
      d.className = "dot" + (ci === sel.color ? " on" : "");
      d.style.background = c.h;
      d.title = c.n;
      d.setAttribute("aria-label", c.n);
      d.setAttribute("aria-pressed", ci === sel.color ? "true" : "false");
      d.addEventListener("click", function () {
        sel.color = ci;
        save(LS_BUILD, bState);
        $$(".dot", dots).forEach(function (x, xi) {
          x.classList.toggle("on", xi === ci);
          x.setAttribute("aria-pressed", xi === ci ? "true" : "false");
        });
        paintStage(); paintThumbs();
        var onCard = $(".fr-card.on img");
        if (onCard) onCard.src = imgSrc(p, ci, "front");
      });
      dots.appendChild(d);
    });
    colWrap.appendChild(dots);
    box.appendChild(colWrap);

    var sizeWrap = document.createElement("div");
    sizeWrap.className = "fr-opt";
    sizeWrap.innerHTML = '<span class="olabel">Size</span>';
    var chips = document.createElement("div");
    chips.className = "chips";
    p.sizes.forEach(function (sz) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip" + (sz === sel.size ? " on" : "");
      b.textContent = sz;
      b.addEventListener("click", function () {
        sel.size = sz;
        save(LS_BUILD, bState);
        $$(".chip", chips).forEach(function (x) { x.classList.toggle("on", x.textContent === sz); });
      });
      chips.appendChild(b);
    });
    sizeWrap.appendChild(chips);
    box.appendChild(sizeWrap);
  }

  function paintCards() {
    var box = $("#frCards");
    if (!box) return;
    var key = SLOTS[bSlot].key;
    var sel = bState[key];
    box.innerHTML = "";
    bCandidates(bSlot).forEach(function (p) {
      var on = !!(sel && sel.id === p.id);
      var rt = ratingOf(p);
      var card = document.createElement("div");
      card.className = "fr-card" + (on ? " on" : "");
      card.setAttribute("data-id", p.id);
      card.setAttribute("role", "button");
      card.tabIndex = 0;
      card.setAttribute("aria-pressed", on ? "true" : "false");
      card.innerHTML =
        '<span class="rate">★ ' + rt.r.toFixed(1) + "</span>" +
        '<button class="fav' + (isFav(p.id) ? " on" : "") + '" type="button" data-fav="' + p.id + '" aria-label="Favourite">' +
          (isFav(p.id) ? "♥" : "♡") + "</button>" +
        '<img src="' + imgSrc(p, on ? sel.color : 0, "front") + '" alt="' + p.name + '" loading="lazy" width="900" height="1200">' +
        "<b>" + p.name + "</b>" +
        '<span class="p">' + money(p.price) + "</span>";

      function choose() {
        if (bState[key] && bState[key].id === p.id) return;
        bPick(key, p.id);
        bWarm(p);
        $$(".fr-card", box).forEach(function (c) {
          var isOn = c.getAttribute("data-id") === p.id;
          c.classList.toggle("on", isOn);
          c.setAttribute("aria-pressed", isOn ? "true" : "false");
          var im = c.querySelector("img");
          if (im && isOn) im.src = imgSrc(p, bState[key].color, "front");
        });
        paintStage(); paintThumbs(); paintTabs(); paintOpts(); paintFoot();
      }
      card.addEventListener("click", choose);
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(); }
      });
      card.querySelector(".fav").addEventListener("click", function (e) {
        e.stopPropagation();
        toggleFav(p.id);
        var f = e.currentTarget;
        f.classList.toggle("on", isFav(p.id));
        f.textContent = isFav(p.id) ? "♥" : "♡";
      });
      box.appendChild(card);
    });
  }

  function paintFoot() {
    var tot = $("#frTotal"), cta = $("#frCta");
    if (tot) tot.textContent = money(bTotal());
    if (cta) {
      cta.href = buildHref();
      var ok = bCount() > 0;
      cta.setAttribute("aria-disabled", ok ? "false" : "true");
      cta.querySelector("span").textContent = ok ? "Order the outfit on WhatsApp" : "Pick a piece first";
    }
  }

  function resetOutfit() {
    bState = { top: null, bottom: null, shoe: null };
    save(LS_BUILD, bState);
    bSlot = 0;
    renderBuilder();
    toast("Fitting room cleared");
  }

  /* ألوان بتليق على بعض: بيج/كريمي/بني عيلة دافية، كحلي/رمادي/أبيض عيلة باردة،
     الدنيم بيوصل بينهم، الأسود مع أي حاجة، والزيتي مع الدافي والدنيم. */
  var FAMILY = {
    "Off White": "warm", "Beige": "warm", "Brown": "warm", "Dark Brown": "warm",
    "Navy": "cool", "Grey": "cool", "White": "cool", "Blue": "cool", "Light Blue": "cool",
    "Indigo": "denim", "Dark Indigo": "denim",
    "Olive": "olive", "Black": "black"
  };
  var FAM_OK = {
    warm:  ["warm", "denim", "olive", "black"],
    cool:  ["cool", "denim", "black"],
    denim: ["denim", "warm", "cool", "olive", "black"],
    olive: ["olive", "warm", "denim", "black"],
    black: ["black", "warm", "cool", "denim", "olive"]
  };
  function famOf(p) { return FAMILY[p.colors[0].n] || "warm"; }
  function famOK(a, b) {
    if (a === "black" || b === "black") return true;
    return (FAM_OK[a] || []).indexOf(b) > -1;
  }
  function pickRand(a) { return a[Math.floor(Math.random() * a.length)]; }

  function randomOutfit() {
    var tops = bCandidates(0), bottoms = bCandidates(1), shoes = bCandidates(2);
    var top = pickRand(tops);
    var okBottoms = bottoms.filter(function (b) { return famOK(famOf(top), famOf(b)); });
    var bottom = pickRand(okBottoms.length ? okBottoms : bottoms);
    var style = top.sec === "shirts" ? ["shoeclassic", "shoeloafer"]
      : top.sec === "outer" ? ["shoeboot", "shoesneaker"]
      : ["shoesneaker", "shoeboot"];
    var pool = shoes.filter(function (s) { return style.indexOf(s.id) > -1; });
    if (!pool.length) pool = shoes;
    var shoe = pickRand(pool);
    bPick("top", top.id);
    bPick("bottom", bottom.id);
    bPick("shoe", shoe.id);
    paintStage(); paintThumbs(); paintTabs(); paintOpts(); paintCards(); paintFoot();
    toast("New outfit");
  }

  function openBuilder(startStep) {
    if (typeof startStep === "number") bSlot = Math.max(0, Math.min(2, startStep));
    else {
      var firstEmpty = -1;
      SLOTS.forEach(function (s, i) { if (firstEmpty < 0 && !bState[s.key]) firstEmpty = i; });
      bSlot = firstEmpty < 0 ? 0 : firstEmpty;
    }
    bLastFocus = document.activeElement;
    builder.hidden = false;
    document.documentElement.classList.add("build-open");
    renderBuilder();
    requestAnimationFrame(function () { builder.classList.add("in"); });
    setTimeout(function () { $("#bClose").focus(); }, 60);
  }
  function closeBuilder() {
    builder.classList.remove("in");
    setTimeout(function () { builder.hidden = true; }, 260);
    document.documentElement.classList.remove("build-open");
    if (bLastFocus && bLastFocus.focus) bLastFocus.focus();
  }

  var btnBuild = $("#btnBuild"), bDice = $("#bDice");
  if (btnBuild) btnBuild.addEventListener("click", openBuilder);
  if (bDice) bDice.addEventListener("click", randomOutfit);
  $("#bClose").addEventListener("click", closeBuilder);
  builder.addEventListener("click", function (e) { if (e.target === builder) closeBuilder(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !builder.hidden) closeBuilder();
  });

  /* ================= تقييمات · مشاركة · تكبير · أكمل الطقم ================= */
  var REVIEW_POOL = [
    { n: "Ahmed Shaaban", t: "The fabric is better than I expected and the size matches the chart." },
    { n: "Mennah Fathy", t: "Arrived in two days and the packaging was clean. Ordering again." },
    { n: "Karim El-Sayed", t: "The colour is exactly like the photo. A bit heavy, but worth it." },
    { n: "Nour Abdallah", t: "I sized up and it's comfortable. Exchange was easy." },
    { n: "Mostafa Hassan", t: "Neat finishing and a fair price for the fabric." },
    { n: "Sara Ibrahim", t: "Ordered one for me and one for my brother, we both liked them." },
    { n: "Youssef Adel", t: "I'm 178cm and L fit me exactly." },
    { n: "Heba Mostafa", t: "They replied on WhatsApp in minutes and it arrived early." },
    { n: "Amr El-Gendy", t: "Washed it twice, no shrinkage and no fading." },
    { n: "Doaa Samir", t: "Honestly nicer in person than in the photos." }
  ];
  function hashStr(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h;
  }
  function renderReviews(p) {
    var box = $("#dReviews");
    if (!box) return;
    var h = hashStr(p.id);
    var rating = Math.round((4.3 + (h % 7) / 10) * 10) / 10;
    var count = 24 + (h % 64);
    var w = Math.round((rating / 5) * 100);
    var start = h % REVIEW_POOL.length;
    var list = "";
    for (var i = 0; i < 3; i++) {
      var r = REVIEW_POOL[(start + i * 3) % REVIEW_POOL.length];
      list +=
        '<div class="rev"><span class="rev-a">' + r.n.charAt(0) + "</span>" +
        '<div class="rev-b"><b>' + r.n + "</b><em>★★★★★</em><span>" + r.t + "</span></div></div>";
    }
    box.innerHTML =
      '<div class="rev-head"><span class="rev-score">' + rating.toFixed(1) + "</span>" +
      '<span class="rev-stars">★★★★★<i style="width:' + w + '%">★★★★★</i></span>' +
      '<span class="rev-count">' + count + " reviews</span></div>" +
      '<div class="rev-list">' + list + "</div>";
  }

  /* ---- مشاركة القطعة ---- */
  function shareUrl(p) {
    return location.origin + location.pathname + "?p=" + encodeURIComponent(p.slug);
  }
  function copyText(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t);
    return new Promise(function (res, rej) {
      try {
        var ta = document.createElement("textarea");
        ta.value = t;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, t.length);
        var ok = document.execCommand("copy");
        document.body.removeChild(ta);
        ok ? res() : rej(new Error("copy failed"));
      } catch (e) { rej(e); }
    });
  }
  function doShare() {
    var p = byId(state.id);
    var url = shareUrl(p);
    copyText(url).then(
      function () { toast("Product link copied"); },
      function () { toast("Link: " + url); }
    );
    if (navigator.share) {
      try { navigator.share({ title: p.name + " — KHEET", url: url }).catch(function () {}); } catch (e) {}
    }
  }

  /* ---- أكمل الطقم من القطعة ---- */
  function buildFromPiece() {
    var p = byId(state.id);
    var key = p.sec === "pants" ? "bottom" : (p.sec === "shoes" ? "shoe" : "top");
    bState[key] = { id: p.id, color: state.color, size: state.size };
    save(LS_BUILD, bState);
    closeDetail();
    setTimeout(function () { openBuilder(key === "top" ? 0 : (key === "bottom" ? 1 : 2)); }, 150);
  }

  /* ---- تكبير الصورة ---- */
  var zoomEl = $("#zoom"), zImg = $("#zImg"), zStage = $("#zStage"), zSeg = $("#zSeg");
  var zScale = 1, zX = 0, zY = 0, zPointers = new Map();
  var zStartDist = 0, zStartScale = 1, zStartX = 0, zStartY = 0;
  function zApply() {
    zImg.style.transform = "translate(" + zX + "px," + zY + "px) scale(" + zScale + ")";
    $("#zScale").textContent = zScale.toFixed(1) + "×";
  }
  function zReset() {
    zScale = 1; zX = 0; zY = 0;
    zStage.classList.remove("free", "drag");
    zApply();
  }
  function zFaceSet(face) {
    var p = byId(state.id);
    state.face = face;
    zImg.src = imgSrc(p, state.color, face);
    zImg.alt = p.name + (face === "back" ? " — back view" : "");
    $$("#zSeg button").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-face") === face);
    });
    $$("#dSeg button").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-face") === face);
    });
    showShot(imgSrc(p, state.color, face), zImg.alt);
    zReset();
  }
  function openZoom() {
    if (!zImg || !zoomEl) return;
    var p = byId(state.id);
    zImg.src = imgSrc(p, state.color, state.face);
    zImg.alt = p.name;
    $$("#zSeg button").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-face") === state.face);
    });
    zReset();
    zoomEl.hidden = false;
    document.documentElement.classList.add("zoom-open");
    requestAnimationFrame(function () { zoomEl.classList.add("in"); });
  }
  function closeZoom() {
    if (!zoomEl || zoomEl.hidden) return;
    zoomEl.classList.remove("in");
    setTimeout(function () { zoomEl.hidden = true; }, 230);
    document.documentElement.classList.remove("zoom-open");
    zPointers.clear();
  }
  if (zoomEl) {
    zStage.addEventListener("wheel", function (e) {
      e.preventDefault();
      zScale = Math.min(4, Math.max(1, zScale * Math.exp(-e.deltaY * 0.0016)));
      if (zScale === 1) { zX = 0; zY = 0; }
      zApply();
    }, { passive: false });
    zStage.addEventListener("pointerdown", function (e) {
      zPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      zStage.classList.add("drag");
      if (zPointers.size === 1) {
        zStartX = e.clientX - zX;
        zStartY = e.clientY - zY;
      } else if (zPointers.size === 2) {
        var pts = Array.from(zPointers.values());
        zStartDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
        zStartScale = zScale;
        zStage.classList.add("free");
      }
    });
    zStage.addEventListener("pointermove", function (e) {
      if (!zPointers.has(e.pointerId)) return;
      zPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (zPointers.size === 2) {
        var pts = Array.from(zPointers.values());
        var d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        zScale = Math.min(4, Math.max(1, zStartScale * (d / zStartDist)));
        if (zScale === 1) { zX = 0; zY = 0; }
        zApply();
      } else if (zPointers.size === 1 && zScale > 1) {
        zX = e.clientX - zStartX;
        zY = e.clientY - zStartY;
        zStage.classList.add("free");
        zApply();
      }
    });
    function zUp(e) {
      zPointers.delete(e.pointerId);
      if (!zPointers.size) zStage.classList.remove("drag", "free");
    }
    zStage.addEventListener("pointerup", zUp);
    zStage.addEventListener("pointercancel", zUp);
    zStage.addEventListener("dblclick", function () {
      zScale = zScale > 1.2 ? 1 : 2.4;
      if (zScale === 1) { zX = 0; zY = 0; }
      zStage.classList.remove("free");
      zApply();
    });
    $("#zClose").addEventListener("click", closeZoom);
    $$("#zSeg button").forEach(function (b) {
      b.addEventListener("click", function () { zFaceSet(b.getAttribute("data-face")); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !zoomEl.hidden) closeZoom();
    });
  }

  var dStage = $("#dStage");
  if (dStage) {
    dStage.title = "Tap the photo to zoom";
    dStage.addEventListener("click", function () {
      if (stageSwiped) { stageSwiped = false; return; }
      openZoom();
    });
  }
  var dBuild = $("#dBuild"), dShare = $("#dShare");
  if (dBuild) dBuild.addEventListener("click", buildFromPiece);
  if (dShare) dShare.addEventListener("click", doShare);

  /* ---- فتح قطعة من لينك مشاركة (?p=slug) ---- */
  function openFromUrl() {
    var m = /[?&]p=([^&]+)/.exec(location.search);
    if (!m) return;
    var slug = m[1];
    try { slug = decodeURIComponent(m[1]); } catch (e) {}
    var hit = null;
    PRODUCTS.forEach(function (x) { if (x.slug === slug || x.id === slug) hit = x; });
    if (hit) setTimeout(function () { openDetail(hit.id); }, 80);
  }
  openFromUrl();

  paintCart();
  paintFavs();


  /* ===================== غرفة القياس: الموديل البشري ===================== */
  var LOOK_LS = "kheet.look.v1";
  var bLookId = null, bDrop = [];
  try {
    var _sv = JSON.parse(localStorage.getItem(LOOK_LS) || "null");
    if (_sv && _sv.id) { bLookId = _sv.id; bDrop = _sv.drop || []; }
  } catch (e) {}
  function lookSave() { try { localStorage.setItem(LOOK_LS, JSON.stringify({ id: bLookId, drop: bDrop })); } catch (e) {} }
  function pBySlug(slug) { for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].slug === slug) return PRODUCTS[i]; return null; }
  function colorOf(p, k) { for (var i = 0; i < p.colors.length; i++) if (p.colors[i].k === k) return p.colors[i]; return p.colors[0]; }
  function findLook(id) { for (var i = 0; i < LOOKS.length; i++) if (LOOKS[i].id === id) return LOOKS[i]; return null; }
  function piecesOf(L, drop) {
    drop = drop || [];
    return L.items.filter(function (it) { return drop.indexOf(it.slug) < 0; })
      .map(function (it) { var p = pBySlug(it.slug); return p ? { p: p, c: colorOf(p, it.c) } : null; })
      .filter(Boolean);
  }
  function totalOf(L, drop) { return piecesOf(L, drop).reduce(function (s, x) { return s + x.p.price; }, 0); }
  function lookForPiece(slug) {
    var hit = null;
    LOOKS.forEach(function (L) { if (!hit && L.items.some(function (it) { return it.slug === slug; })) hit = L; });
    return hit;
  }
  function bestLook(slugs) {
    var best = null, bestScore = -1;
    LOOKS.forEach(function (L) {
      var score = 0;
      slugs.forEach(function (s) { if (L.items.some(function (it) { return it.slug === s; })) score += 2; });
      if (score > bestScore) { bestScore = score; best = L; }
    });
    return best;
  }
  var looksWarmed = false;
  function warmLooks() {
    if (looksWarmed) return;
    looksWarmed = true;
    LOOKS.forEach(function (L) { var im = new Image(); im.src = L.img; });
  }
  function reduceMotion() { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; }

  function flyPiece(fromEl, toEl) {
    if (!fromEl || !toEl || reduceMotion()) return;
    var src = fromEl.querySelector("img");
    if (!src) return;
    var a = src.getBoundingClientRect(), b = toEl.getBoundingClientRect();
    if (!a.width || !b.width) return;
    var g = document.createElement("img");
    g.src = src.currentSrc || src.src;
    g.alt = "";
    g.style.cssText = "position:fixed;left:" + a.left + "px;top:" + a.top + "px;width:" + a.width + "px;height:" + a.height +
      "px;z-index:9999;pointer-events:none;border-radius:12px;object-fit:cover;box-shadow:0 18px 40px rgba(21,19,15,.28)";
    document.body.appendChild(g);
    var dx = (b.left + b.width / 2) - (a.left + a.width / 2);
    var dy = (b.top + b.height / 2) - (a.top + a.height / 2);
    var sc = Math.max(1.2, Math.min(3, (b.width * 0.62) / a.width));
    var an = g.animate([
      { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1 },
      { transform: "translate(" + (dx * 0.6) + "px," + (dy * 0.55) + "px) scale(" + (sc * 0.75) + ") rotate(-5deg)", opacity: .96, offset: .62 },
      { transform: "translate(" + dx + "px," + dy + "px) scale(" + sc + ") rotate(0deg)", opacity: 0 }
    ], { duration: 560, easing: "cubic-bezier(.22,.8,.24,1)" });
    an.onfinish = function () { g.remove(); };
  }

  function renderBuilder() {
    var title = $("#bTitle");
    if (title) title.textContent = "Fitting room";
    var hint = $(".fr-title i");
    if (hint) hint.textContent = "Pick a top, trousers and shoes — the model wears them.";
    warmLooks();
    bBody.className = "fr-body fr-body2";
    bBody.innerHTML =
      '<div class="fr-side">' +
        '<div class="fr-stage2" id="frStage">' +
          '<img class="fr-model" id="frModel" alt="A model wearing the selected outfit">' +
          '<div class="fr-dress" id="frDress" hidden><span class="fr-spin"></span><b>Dressing your model</b><i>The photo is being made for you. It takes a moment.</i></div>' +
          '<button class="fr-zoom" id="frZoom" type="button" aria-label="Zoom the photo">' + ZOOM_ICON + '</button>' +
          '<p class="fr-tip" id="frTip">Pick a look to see it on the model.</p>' +
        '</div>' +
        '<div class="fr-picks">' +
          '<div class="fr-picks-head"><span>Your picks</span><em id="frCount"></em></div>' +
          '<div class="fr-thumbs" id="frThumbs"></div>' +
          '<p class="fr-hint" id="frHint2">Add another piece and it goes on top.</p>' +
        '</div>' +
      '</div>' +
      '<div class="fr-shop"><div class="fr-looks" id="frLooks"></div></div>';
    bFoot.innerHTML =
      '<div class="fr-sum"><span>Outfit total</span><b id="frTotal"></b></div>' +
      '<a class="fr-cta" id="frCta" target="_blank" rel="noopener">' + WA_ICON + '<span>Order the outfit on WhatsApp</span></a>' +
      '<button class="fr-reset" id="frReset" type="button">Start over</button>';
    $("#frReset").addEventListener("click", function () {
      bLookId = null; bDrop = []; lookSave();
      paintLooks(); paintThumbs(); paintFoot(); applyModel(true);
      toast("Fitting room cleared");
    });
    $("#frZoom").addEventListener("click", zoomModel);
    paintLooks(); paintThumbs(); paintFoot(); applyModel(true);
  }

  var looksAll = false;
  function paintLooks() {
    var box = $("#frLooks");
    if (!box) return;
    box.innerHTML = "";
    var list = looksAll ? LOOKS : LOOKS.slice(0, 8);
    list.forEach(function (L) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "look-card" + (L.id === bLookId ? " on" : "");
      b.innerHTML =
        '<span class="look-thumb"><img src="' + L.img + '" alt="" loading="lazy" decoding="async"></span>' +
        '<span class="look-meta"><b>' + L.name + '</b><i>' + L.items.length + ' pieces</i><em>' + money(totalOf(L, [])) + '</em></span>';
      b.addEventListener("click", function () { wearLook(L.id, b); });
      box.appendChild(b);
    });
    if (!looksAll && LOOKS.length > list.length) {
      var more = document.createElement("button");
      more.type = "button";
      more.className = "look-more";
      more.textContent = "Show all " + LOOKS.length + " looks";
      more.addEventListener("click", function () { looksAll = true; paintLooks(); });
      box.appendChild(more);
    }
  }

  function paintThumbs() {
    var box = $("#frThumbs"), cnt = $("#frCount"), hintEl = $("#frHint2");
    if (!box) return;
    box.innerHTML = "";
    var L = findLook(bLookId);
    if (!L) {
      if (cnt) cnt.textContent = "";
      if (hintEl) hintEl.textContent = "Pick a look on the right and it lands on the model.";
      return;
    }
    var ps = piecesOf(L, bDrop);
    if (cnt) cnt.textContent = ps.length + (ps.length === 1 ? " piece" : " pieces");
    if (hintEl) hintEl.textContent = ps.length < L.items.length
      ? "Removed pieces stay off until you start over."
      : "Add another piece and it goes on top.";
    ps.forEach(function (x) {
      var d = document.createElement("div");
      d.className = "fr-thumb";
      var im = document.createElement("img");
      im.src = imgSrc(x.p, x.p.colors.indexOf(x.c), "front");
      im.alt = x.p.name;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "fr-x";
      btn.setAttribute("aria-label", "Remove " + x.p.name);
      btn.textContent = "×";
      btn.addEventListener("click", function () {
        bDrop = bDrop.concat([x.p.slug]);
        var left = piecesOf(L, bDrop).map(function (y) { return y.p.slug; });
        if (!left.length) { bLookId = null; bDrop = []; }
        else { var nb = bestLook(left); if (nb && nb.id !== L.id) { bLookId = nb.id; bDrop = []; } }
        lookSave(); paintLooks(); paintThumbs(); paintFoot(); applyModel();
      });
      d.appendChild(im);
      d.appendChild(btn);
      box.appendChild(d);
    });
    var pad = Math.max(0, 6 - ps.length);
    for (var i = 0; i < pad; i++) {
      var slot = document.createElement("div");
      slot.className = "fr-thumb fr-slot";
      box.appendChild(slot);
    }
  }

  function paintFoot() {
    var tot = $("#frTotal"), cta = $("#frCta");
    var L = findLook(bLookId);
    var total = L ? totalOf(L, bDrop) : 0;
    if (tot) tot.textContent = money(total);
    if (!cta) return;
    var ok = !!(L && total > 0);
    cta.setAttribute("aria-disabled", ok ? "false" : "true");
    cta.querySelector("span").textContent = ok ? "Order the outfit on WhatsApp" : "Pick a look first";
    if (!ok) { cta.removeAttribute("href"); return; }
    var lines = ["Hi KHEET, I would like to order this look (" + L.name + "):"];
    piecesOf(L, bDrop).forEach(function (x) {
      lines.push("• " + x.p.name + " — colour " + x.c.n + " — " + money(x.p.price));
    });
    lines.push("Total: " + money(total));
    cta.href = "https://wa.me/" + WA + "?text=" + encodeURIComponent(lines.join("\n"));
  }

  function applyModel(instant) {
    var img = $("#frModel"), dress = $("#frDress"), tip = $("#frTip");
    if (!img) return;
    var L = findLook(bLookId);
    if (!L) {
      img.removeAttribute("src");
      img.classList.remove("in");
      if (dress) dress.hidden = true;
      if (tip) tip.hidden = false;
      return;
    }
    if (tip) tip.hidden = true;
    if (img.getAttribute("src") === L.img && !instant) return;
    if (dress) dress.hidden = false;
    var t0 = Date.now(), im = new Image(), src = L.img;
    var show = function () {
      var wait = instant || reduceMotion() ? 0 : Math.max(0, 1200 - (Date.now() - t0));
      setTimeout(function () {
        img.src = src;
        img.classList.remove("in");
        void img.offsetWidth;
        img.classList.add("in");
        if (dress) dress.hidden = true;
      }, wait);
    };
    im.onload = show; im.onerror = show;
    im.src = src;
  }

  function wearLook(id, cardEl) {
    var L = findLook(id);
    if (!L) return;
    bLookId = id; bDrop = [];
    lookSave();
    flyPiece(cardEl, $("#frStage"));
    paintLooks(); paintThumbs(); paintFoot(); applyModel();
  }

  function openLookForPiece(slug) {
    looksAll = true;
    var L = lookForPiece(slug);
    if (!L) { toast("No look has this piece yet"); return; }
    bLookId = L.id; bDrop = []; lookSave();
    openBuilder();
    toast("Wearing " + L.name);
  }

  function zoomModel() {
    var L = findLook(bLookId);
    if (!L) return;
    var o = document.createElement("div");
    o.className = "fr-light";
    o.innerHTML = '<img src="' + L.img + '" alt="' + L.name + ' look"><button type="button" aria-label="Close">×</button>';
    o.addEventListener("click", function () { o.remove(); });
    document.body.appendChild(o);
  }

})();
