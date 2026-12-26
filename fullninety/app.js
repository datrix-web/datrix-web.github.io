(function () {
  var FN = window.FN;
  var root = document.getElementById("app");
  var lang = null;
  try { lang = localStorage.getItem("fn-lang"); } catch (e) {}
  var qm = (location.search || "").match(/[?&]lang=([a-z]{2})/);
  if (qm && FN.langs.indexOf(qm[1]) !== -1) {
    lang = qm[1];
    try { localStorage.setItem("fn-lang", lang); } catch (e) {}
  }

  function t(k) { return (FN.ui[lang] && FN.ui[lang][k]) || FN.ui.en[k] || k; }
  function L(o) { return (o && (o[lang] || o.en)) || ""; }
  function isRTL() { return FN.rtl.indexOf(lang) !== -1; }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }
  function confLabel(c) { return c === "high" ? t("high") : c === "low" ? t("low") : t("med"); }

  /* ---------- country picker ---------- */

  function renderPicker() {
    var regions = [];
    FN.countries.forEach(function (c) { if (regions.indexOf(c.region) === -1) regions.push(c.region); });
    var html = '<div class="picker">' +
      '<div class="picker-inner">' +
      '<div class="brand-lg">' + esc(FN.brand) + "</div>" +
      "<h1>" + esc(FN.ui.en.pickTitle) + "</h1>" +
      '<p class="muted">' + esc(FN.ui.en.pickSub) + "</p>" +
      '<div class="langrow">' +
      FN.langs.map(function (l) {
        return '<button type="button" class="langbtn" data-lang="' + l + '">' + esc(FN.langNames[l]) + "</button>";
      }).join("") +
      "</div>" +
      regions.map(function (r) {
        return '<div class="region"><div class="region-name">' + esc(r) + "</div><div class=\"grid\">" +
          FN.countries.filter(function (c) { return c.region === r; }).map(function (c) {
            return '<button type="button" class="ctry" data-lang="' + c.lang + '" data-name="' + esc(c.name) + '">' +
              '<span class="code">' + esc(c.code) + '</span><span class="cname">' + esc(c.name) + "</span>" +
              '<span class="lg">' + esc(FN.langNames[c.lang]) + "</span></button>";
          }).join("") + "</div></div>";
      }).join("") +
      '<p class="tiny">' + esc(FN.ui.en.pickNote) + "</p>" +
      "</div></div>";
    root.innerHTML = html;
    Array.prototype.forEach.call(root.querySelectorAll("[data-lang]"), function (b) {
      b.addEventListener("click", function () {
        lang = b.getAttribute("data-lang");
        try { localStorage.setItem("fn-lang", lang); } catch (e) {}
        renderSite();
        window.scrollTo(0, 0);
      });
    });
  }

  /* ---------- site ---------- */

  function matchCard(m) {
    return '<article class="card match">' +
      '<div class="mhead"><span class="comp">' + esc(L(m.comp)) + "</span>" +
      '<span class="ko">' + esc(m.ko) + "</span></div>" +
      '<h3 class="teams">' + esc(L(m.home)) + ' <span class="v">v</span> ' + esc(L(m.away)) + "</h3>" +
      (m.venue ? '<div class="venue">' + esc(t("venue")) + ": " + esc(m.venue) + "</div>" : "") +
      '<div class="watchlabel">' + esc(t("watch")) + "</div>" +
      "<ul class=\"pts\">" + L(m.points).map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul>" +
      '<div class="callrow"><div><span class="lbl">' + esc(t("call")) + "</span><strong>" + esc(L(m.call)) + "</strong></div>" +
      '<span class="chip ' + m.conf + '">' + esc(confLabel(m.conf)) + "</span></div>" +
      "</article>";
  }

  function alsoRow(m) {
    return '<li><span class="ko">' + esc(m.ko) + "</span> " + esc(L(m.home)) + " v " + esc(L(m.away)) +
      (m.score ? ' <span class="score">' + esc(m.score) + "</span>" : "") + "</li>";
  }

  function worldCard() {
    if (!FN.world || !FN.world.length) return "";
    var total = FN.world.reduce(function (n, w) { return n + w.matches.length; }, 0);
    return '<div class="card"><h3 class="mini">' + esc(t("worldTitle")) + ' <span class="count">' +
      total + " · " + FN.world.length + "</span></h3>" +
      '<p class="tiny">' + esc(t("worldSub")) + "</p>" +
      FN.world.map(function (w) {
        return '<details class="world"><summary><span class="wc">' + esc(L(w.comp)) + '</span><span class="wn">' +
          w.matches.length + "</span></summary><ul class=\"alsolist\">" +
          w.matches.map(function (m) {
            return "<li><span class=\"ko\">" + esc(m.ko) + "</span> " + esc(L(m.home)) + " v " + esc(L(m.away)) +
              (m.score ? ' <span class="score">' + esc(m.score) + "</span>" : "") + "</li>";
          }).join("") + "</ul></details>";
      }).join("") + "</div>";
  }

  function recordRows() {
    return FN.record.map(function (r) {
      var res = r.result === "correct" ? '<span class="chip high">' + esc(t("correct")) + "</span>"
        : r.result === "wrong" ? '<span class="chip low">' + esc(t("wrong")) + "</span>"
        : '<span class="chip">' + esc(t("pending")) + "</span>";
      return "<tr><td><strong>" + esc(r.match) + '</strong><div class="tiny">' + esc(r.ko) + (r.score ? " · " + esc(r.score) : "") + "</div>" +
        '<span class="chip ' + r.conf + ' conf-inline">' + esc(confLabel(r.conf)) + "</span></td>" +
        "<td>" + esc(L(r.call)) + '</td><td><span class="chip ' + r.conf + '">' + esc(confLabel(r.conf)) + "</span></td><td>" + res + "</td></tr>";
    }).join("");
  }

  function tally() {
    var c = 0, w = 0, p = 0;
    FN.record.forEach(function (r) { if (r.result === "correct") c++; else if (r.result === "wrong") w++; else p++; });
    return { c: c, w: w, p: p };
  }

  function byConf() {
    var out = { high: [0, 0], med: [0, 0], low: [0, 0] };
    FN.record.forEach(function (r) {
      if (r.result !== "correct" && r.result !== "wrong") return;
      var o = out[r.conf] || out.med;
      o[1]++;
      if (r.result === "correct") o[0]++;
    });
    return out;
  }

  function confBreak() {
    var b = byConf();
    if (b.high[1] + b.med[1] + b.low[1] === 0) return "";
    return '<div class="confbreak"><span class="tiny">' + esc(t("byConf")) + "</span>" +
      ["high", "med", "low"].map(function (k) {
        return '<span class="chip ' + k + '">' + esc(confLabel(k)) + " " + b[k][0] + "/" + b[k][1] + "</span>";
      }).join("") + "</div>";
  }

  function covChip(status) {
    if (status === "covered") return '<span class="chip high">' + esc(t("covered")) + "</span>";
    if (status === "idle") return '<span class="chip">' + esc(t("nofix")) + "</span>";
    return '<span class="chip low">' + esc(t("nodata")) + "</span>";
  }

  function renderSite() {
    var ta = tally();
    document.documentElement.lang = lang;
    document.documentElement.dir = isRTL() ? "rtl" : "ltr";
    root.innerHTML =
      '<header class="top"><div class="wrap">' +
        '<div class="brandrow"><div class="brand"><span class="mark">90</span><span class="bname">' + esc(FN.brand) + "</span></div>" +
        '<button type="button" class="linkbtn" id="change">' + esc(t("change")) + "</button></div>" +
        '<p class="tag">' + esc(t("tag")) + "</p>" +
        '<nav class="nav">' +
          '<a href="#today">' + esc(t("navToday")) + "</a>" +
          '<a href="#record">' + esc(t("navRecord")) + "</a>" +
          '<a href="#coverage">' + esc(t("navCov")) + "</a>" +
          '<a href="#calc">' + esc(t("navCalc")) + "</a>" +
        "</nav></div></header>" +

      '<main class="wrap">' +
        '<section id="today">' +
          "<h2>" + esc(t("todayTitle")) + "</h2>" +
          '<p class="sub">' + esc(t("todaySub")) + ' <span class="tz">' + esc(t("tz")) + "</span></p>" +
          (FN.matches.length ? FN.matches.map(matchCard).join("")
            : '<div class="card"><p class="tiny">' + esc(t("noRead")) + "</p></div>") +
          (FN.alsoOn.length ? '<div class="card"><h3 class="mini">' + (FN.matches.length ? esc(L(FN.matches[0].comp)) + " · " : "") + esc(t("also")) + "</h3>" +
            '<p class="tiny">' + esc(t("alsoSub")) + "</p>" +
            '<ul class="alsolist">' + FN.alsoOn.map(alsoRow).join("") + "</ul></div>" : "") +
          worldCard() +
        "</section>" +

        '<section id="record">' +
          "<h2>" + esc(t("recTitle")) + "</h2>" +
          '<p class="sub">' + esc(t("recSub")) + "</p>" +
          '<div class="card"><table class="tbl"><thead><tr><th>' + esc(t("call")) + "</th><th></th><th>" + esc(t("conf")) + "</th><th>" + esc(t("status")) + "</th></tr></thead><tbody>" +
          recordRows() + "</tbody></table>" +
          '<div class="tally"><div><span class="num">' + ta.c + "</span>" + esc(t("correct")) + "</div>" +
          '<div><span class="num">' + ta.w + "</span>" + esc(t("wrong")) + "</div>" +
          '<div><span class="num">' + ta.p + "</span>" + esc(t("pending")) + "</div></div>" +
          confBreak() +
          (ta.c + ta.w === 0 ? '<p class="tiny">' + esc(t("none")) + "</p>" : "") +
          "</div>" +
          '<div class="card"><h3 class="mini">' + esc(t("rulesTitle")) + "</h3><ol class=\"rules\">" +
          ["r1", "r2", "r3", "r4"].map(function (k) { return "<li>" + esc(t(k)) + "</li>"; }).join("") + "</ol></div>" +
        "</section>" +

        '<section id="coverage">' +
          "<h2>" + esc(t("covTitle")) + "</h2>" +
          '<p class="sub">' + esc(t("covSub")) + "</p>" +
          '<div class="tiers">' +
            ["1", "2", "3"].map(function (n) {
              return '<div class="card tier"><div class="tiernum">' + n + "</div><h3>" + esc(t("t" + n)) + "</h3><p>" + esc(t("t" + n + "d")) + "</p></div>";
            }).join("") + "</div>" +
          '<div class="card rulebox"><strong>' + esc(t("covRule")) + "</strong></div>" +
          '<div class="card"><table class="tbl"><thead><tr><th>' + esc(t("comp")) + "</th><th>" + esc(t("status")) + "</th></tr></thead><tbody>" +
          FN.coverage.map(function (c) {
            return "<tr><td>" + esc(c.comp) + "</td><td>" + covChip(c.status) + "</td></tr>";
          }).join("") + "</tbody></table></div>" +
        "</section>" +

        '<section id="calc">' + calcHTML() + "</section>" +

        '<footer><p class="foot">' + esc(t("foot")) + "</p><p class=\"tiny\">" + esc(FN.brand) + " · " + esc(L(FN.date)) + "</p></footer>" +
      "</main>";

    document.getElementById("change").addEventListener("click", renderPicker);
    wireCalc();
  }

  /* ---------- calculator ---------- */

  function field(id, key, sub) {
    return '<div class="field"><label for="c-' + id + '">' + esc(t(key)) + (sub ? '<small>' + esc(sub) + "</small>" : "") +
      '</label><input type="number" id="c-' + id + '" min="0" max="130" step="1" value="' + (id === "min" ? 90 : 0) + '" inputmode="numeric"></div>';
  }

  function calcHTML() {
    return "<h2>" + esc(t("calcTitle")) + "</h2>" +
      '<p class="sub">' + esc(t("calcSub")) + "</p>" +
      '<div class="card"><h3 class="mini">' + esc(t("pos")) + "</h3>" +
        '<div class="seg" role="group">' +
          '<button type="button" data-pos="GK" aria-pressed="false">' + esc(t("gk")) + "</button>" +
          '<button type="button" data-pos="DEF" aria-pressed="false">' + esc(t("def")) + "</button>" +
          '<button type="button" data-pos="MID" aria-pressed="true">' + esc(t("mid")) + "</button>" +
          '<button type="button" data-pos="FWD" aria-pressed="false">' + esc(t("fwd")) + "</button>" +
        "</div>" + field("min", "minutes") + "</div>" +
      '<div class="cols">' +
        '<div class="card"><h3 class="mini">' + esc(t("goals")) + " · " + esc(t("assists")) + "</h3>" +
          field("goals", "goals") + field("assists", "assists") + field("penmiss", "penMiss") + field("own", "own") + "</div>" +
        '<div class="card"><h3 class="mini">' + esc(t("cleanSheet")) + "</h3>" +
          '<div class="field" id="f-conc">' + '<label for="c-conc">' + esc(t("conceded")) + '</label><input type="number" id="c-conc" min="0" max="15" step="1" value="0" inputmode="numeric"></div>' +
          '<div class="field" id="f-saves"><label for="c-saves">' + esc(t("saves")) + '</label><input type="number" id="c-saves" min="0" max="25" step="1" value="0" inputmode="numeric"></div>' +
          '<div class="field" id="f-pensave"><label for="c-pensave">' + esc(t("penSave")) + '</label><input type="number" id="c-pensave" min="0" max="3" step="1" value="0" inputmode="numeric"></div>' +
          '<div class="field" id="f-cs"><label for="c-cs">' + esc(t("cleanSheet")) + '</label><span class="chk"><input type="checkbox" id="c-cs"></span></div>' +
          '<div class="field" id="f-cbi"><label for="c-cbi">' + esc(t("defcon")) + '</label><input type="number" id="c-cbi" min="0" max="40" step="1" value="0" inputmode="numeric"></div>' +
        "</div>" +
      "</div>" +
      '<div class="card"><h3 class="mini">' + esc(t("yellow")) + " · " + esc(t("bonus")) + "</h3>" +
        field("yellow", "yellow") + field("red", "red") + field("bonus", "bonus") +
        '<div class="field"><label for="c-cap">' + esc(t("captain")) + '</label><select id="c-cap"><option value="1">' + esc(t("no")) + "</option><option value=\"2\">" + esc(t("capX2")) + "</option><option value=\"3\">" + esc(t("capX3")) + "</option></select></div>" +
      "</div>" +
      '<div class="card total"><div><div class="lbl">' + esc(t("points")) + '</div><div class="cap" id="c-capnote"></div></div><div class="num" id="c-total">0</div></div>' +
      '<div class="card"><h3 class="mini">' + esc(t("breakdown")) + '</h3><ul class="breakdown" id="c-break"></ul>' +
        '<button type="button" class="ghost" id="c-reset">' + esc(t("clear")) + "</button></div>" +
      '<div class="card"><h3 class="mini">' + esc(t("calcRules")) + '</h3><table class="tbl rules"><tbody>' +
        FN.calcRules.map(function (r) { return "<tr><td>" + esc(r[0]) + "</td><td class=\"n\">" + esc(r[1]) + "</td></tr>"; }).join("") +
      "</tbody></table>" +
      '<p class="tiny">' + esc(t("source")) + ': <a href="https://fantasy.premierleague.com/help/rules" target="_blank" rel="noopener">fantasy.premierleague.com</a> · ' + esc(t("checked")) + "</p>" +
      '<p class="privacy">' + esc(t("privacy")) + "</p></div>";
  }

  function wireCalc() {
    var pos = "MID";
    var GOAL = { GK: 10, DEF: 6, MID: 5, FWD: 4 };
    var el = function (id) { return document.getElementById("c-" + id); };
    var val = function (id) { var n = parseInt(el(id).value, 10); return isNaN(n) || n < 0 ? 0 : n; };

    function applyPos() {
      var isGK = pos === "GK", isDef = pos === "DEF", defLike = isGK || isDef;
      document.getElementById("f-saves").classList.toggle("hide", !isGK);
      document.getElementById("f-pensave").classList.toggle("hide", !isGK);
      document.getElementById("f-conc").classList.toggle("hide", !defLike);
      document.getElementById("f-cs").classList.toggle("hide", pos === "FWD");
      document.getElementById("f-cbi").classList.toggle("hide", isGK);
      if (isGK) el("cbi").value = 0;
      if (!defLike) el("conc").value = 0;
      if (!isGK) { el("saves").value = 0; el("pensave").value = 0; }
      calc();
    }

    function calc() {
      var minutes = val("min"), goals = val("goals"), assists = val("assists"),
        penmiss = val("penmiss"), own = val("own"), conc = val("conc"),
        saves = val("saves"), pensave = val("pensave"), cbi = val("cbi"),
        yellow = val("yellow"), red = val("red"), bonus = val("bonus"),
        cs = el("cs").checked, cap = parseInt(document.getElementById("c-cap").value, 10) || 1;
      var lines = [], total = 0;
      function add(p, label) { if (p !== 0) { lines.push({ p: p, l: label }); total += p; } }

      if (minutes <= 0) {
        lines.push({ p: 0, l: "0" });
      } else {
        add(minutes >= 60 ? 2 : 1, minutes >= 60 ? "60+" : "<60");
        if (goals > 0) add(goals * GOAL[pos], t("goals") + " x" + goals);
        if (assists > 0) add(assists * 3, t("assists") + " x" + assists);
        if (cs && minutes >= 60) {
          if (pos === "GK" || pos === "DEF") add(4, t("cleanSheet"));
          else if (pos === "MID") add(1, t("cleanSheet"));
        }
        if (pos === "GK" && saves > 0) { var sp = Math.floor(saves / 3); if (sp > 0) add(sp, t("saves") + " " + saves); }
        if (pos === "DEF" && cbi >= 10) add(2, t("defcon") + " " + cbi);
        if ((pos === "MID" || pos === "FWD") && cbi >= 12) add(2, t("defcon") + " " + cbi);
        if ((pos === "GK" || pos === "DEF") && conc > 0) { var cp = Math.floor(conc / 2); if (cp > 0) add(-cp, t("conceded") + " " + conc); }
        if (pos === "GK" && pensave > 0) add(pensave * 5, t("penSave"));
        if (penmiss > 0) add(-2 * penmiss, t("penMiss") + " x" + penmiss);
        if (own > 0) add(-2 * own, t("own") + " x" + own);
        if (red > 0) add(-3 * red, t("red"));
        else if (yellow > 0) add(-1 * yellow, t("yellow") + " x" + yellow);
        if (bonus > 0) add(bonus, t("bonus"));
      }
      document.getElementById("c-total").textContent = total * cap;
      document.getElementById("c-capnote").textContent = cap > 1 ? total + " x" + cap : "";
      document.getElementById("c-break").innerHTML = lines.map(function (x) {
        var cls = x.p > 0 ? "pos" : (x.p < 0 ? "neg" : "");
        var sign = x.p > 0 ? "+" + x.p : String(x.p);
        return "<li><span>" + esc(x.l) + '</span><span class="p ' + cls + '">' + sign + "</span></li>";
      }).join("");
    }

    var segs = document.querySelectorAll(".seg button");
    Array.prototype.forEach.call(segs, function (b) {
      b.addEventListener("click", function () {
        Array.prototype.forEach.call(segs, function (x) { x.setAttribute("aria-pressed", "false"); });
        b.setAttribute("aria-pressed", "true");
        pos = b.getAttribute("data-pos");
        applyPos();
      });
    });
    ["min", "goals", "assists", "penmiss", "own", "conc", "saves", "pensave", "cbi", "yellow", "red", "bonus"].forEach(function (id) {
      el(id).addEventListener("input", calc);
      el(id).addEventListener("change", calc);
    });
    el("cs").addEventListener("change", calc);
    document.getElementById("c-cap").addEventListener("change", calc);
    document.getElementById("c-reset").addEventListener("click", function () {
      ["goals", "assists", "penmiss", "own", "conc", "saves", "pensave", "cbi", "yellow", "red", "bonus"].forEach(function (id) { el(id).value = 0; });
      el("min").value = 90; el("cs").checked = false; document.getElementById("c-cap").value = "1";
      calc();
    });
    applyPos();
  }

  if (lang && FN.langs.indexOf(lang) !== -1) { renderSite(); } else { renderPicker(); }
})();
