#!/usr/bin/env python3
"""Build data.js for the Full Ninety site from real fixture data + the calls file.

Inputs
  fn-base.json          UI strings, countries, calculator rules (hand maintained)
  raw/<YYYYMMDD>.json   ESPN scoreboards for that date (fetch.py)
  reads/<date>.json     the three full reads for that date (hand written)
  extra/<date>.json     fixtures from sources ESPN does not carry (optional)
  calls.json            every call ever made, with its grade once known
Outputs
  ../data.js            the site data file
"""
import json, os, sys, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
LANGS = ["en", "ar", "es", "fr", "pt"]

# Leagues shown in the coverage table, in display order: (slug, display name)
COVER = [
    ("uefa.champions", "UEFA Champions League"),
    ("uefa.europa", "UEFA Europa League"),
    ("uefa.europa.conf", "UEFA Conference League"),
    ("caf.champions", "CAF Champions League"),
    ("caf.confed", "CAF Confederation Cup"),
    ("afc.champions", "AFC Champions League Elite"),
    ("afc.cup", "AFC Champions League Two"),
    ("conmebol.libertadores", "CONMEBOL Libertadores"),
    ("conmebol.sudamericana", "CONMEBOL Sudamericana"),
    ("concacaf.champions", "Concacaf Champions Cup"),
    ("eng.1", "Premier League (England)"),
    ("eng.2", "Championship (England)"),
    ("eng.3", "League One (England)"),
    ("eng.4", "League Two (England)"),
    ("eng.5", "National League (England)"),
    ("eng.fa", "FA Cup (England)"),
    ("eng.league_cup", "Carabao Cup (England)"),
    ("sco.1", "Scottish Premiership"),
    ("sco.2", "Scottish Championship"),
    ("esp.1", "LaLiga (Spain)"),
    ("esp.2", "LaLiga 2 (Spain)"),
    ("esp.copa_del_rey", "Copa del Rey (Spain)"),
    ("ita.1", "Serie A (Italy)"),
    ("ita.2", "Serie B (Italy)"),
    ("ita.coppa_italia", "Coppa Italia"),
    ("ger.1", "Bundesliga (Germany)"),
    ("ger.2", "2. Bundesliga (Germany)"),
    ("ger.dfb_pokal", "DFB-Pokal (Germany)"),
    ("fra.1", "Ligue 1 (France)"),
    ("fra.2", "Ligue 2 (France)"),
    ("fra.coupe_de_france", "Coupe de France"),
    ("ned.1", "Eredivisie (Netherlands)"),
    ("ned.2", "Eerste Divisie (Netherlands)"),
    ("por.1", "Primeira Liga (Portugal)"),
    ("por.taca.portugal", "Taca de Portugal"),
    ("tur.1", "Super Lig (Turkey)"),
    ("bel.1", "Pro League (Belgium)"),
    ("aut.1", "Bundesliga (Austria)"),
    ("gre.1", "Super League (Greece)"),
    ("rus.1", "Premier League (Russia)"),
    ("den.1", "Superliga (Denmark)"),
    ("swe.1", "Allsvenskan (Sweden)"),
    ("nor.1", "Eliteserien (Norway)"),
    ("ksa.1", "Saudi Pro League"),
    ("ksa.kings.cup", "King's Cup (Saudi Arabia)"),
    ("rsa.1", "Premiership (South Africa)"),
    ("mex.1", "Liga MX (Mexico)"),
    ("mex.2", "Liga de Expansion MX"),
    ("usa.1", "MLS (United States)"),
    ("usa.nwsl", "NWSL (United States)"),
    ("usa.usl.1", "USL Championship"),
    ("crc.1", "Primera Division (Costa Rica)"),
    ("hon.1", "Liga Nacional (Honduras)"),
    ("gua.1", "Liga Nacional (Guatemala)"),
    ("slv.1", "Primera Division (El Salvador)"),
    ("bra.1", "Serie A (Brazil)"),
    ("bra.2", "Serie B (Brazil)"),
    ("arg.1", "Liga Profesional (Argentina)"),
    ("arg.2", "Nacional B (Argentina)"),
    ("col.1", "Primera A (Colombia)"),
    ("chi.1", "Primera Division (Chile)"),
    ("per.1", "Liga 1 (Peru)"),
    ("uru.1", "Primera Division (Uruguay)"),
    ("par.1", "Primera Division (Paraguay)"),
    ("ecu.1", "LigaPro (Ecuador)"),
    ("ven.1", "Primera Division (Venezuela)"),
    ("bol.1", "Liga Profesional (Bolivia)"),
    ("jpn.1", "J1 League (Japan)"),
    ("chn.1", "Super League (China)"),
    ("aus.1", "A-League Men (Australia)"),
    ("aus.w.1", "A-League Women (Australia)"),
    ("ind.1", "Super League (India)"),
    ("eng.w.1", "Women's Super League (England)"),
    ("esp.w.1", "Liga F (Spain)"),
    ("fra.w.1", "Premiere Ligue (France)"),
    ("ned.w.1", "Vrouwen Eredivisie (Netherlands)"),
    ("mex.w.1", "Liga MX Femenil (Mexico)"),
    ("uefa.wchampions", "UEFA Women's Champions League"),
    ("fifa.world", "FIFA World Cup"),
    ("fifa.worldq.uefa", "World Cup qualifying (UEFA)"),
    ("fifa.worldq.caf", "World Cup qualifying (CAF)"),
    ("fifa.worldq.afc", "World Cup qualifying (AFC)"),
    ("fifa.worldq.conmebol", "World Cup qualifying (CONMEBOL)"),
    ("fifa.worldq.concacaf", "World Cup qualifying (Concacaf)"),
    ("fifa.friendly", "International friendly"),
    ("caf.nations", "Africa Cup of Nations"),
    ("afc.asian.cup", "AFC Asian Cup"),
    ("conmebol.america", "Copa America"),
    ("uefa.nations", "UEFA Nations League"),
    ("uefa.euro", "UEFA European Championship"),
]

# Competitions our fixture source does not carry. They are listed and marked
# "no data" unless extra/<date>.json supplies verified fixtures for them.
NO_SOURCE = [
    "Egyptian Premier League", "Botola (Morocco)", "Ligue 1 (Tunisia)",
    "Ligue 1 (Algeria)", "UAE Pro League", "Qatar Stars League",
    "Jordanian Pro League", "Iraqi Stars League", "Kuwait Premier League",
    "Bahraini Premier League", "Omani League", "Lebanese Premier League",
]

# Display order for the world card: bigger competitions first.
TIER = {s: i for i, (s, _) in enumerate(COVER)}
LABEL = {s: n for s, n in COVER}
LABEL.setdefault("egy.1", "Egyptian Premier League")
# which fixture list the day's first read belongs to (drives the "also on" card)
READ_SLUG = {"Premier League": "eng.1", "Egyptian Premier League": "egy.1",
             "National League": "eng.5", "Primeira Liga": "por.1",
             "Championship": "eng.2", "LaLiga": "esp.1", "Serie A": "ita.1",
             "Bundesliga": "ger.1", "Ligue 1": "fra.1"}


def load(p, default=None):
    if not os.path.exists(p):
        return default
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def uk(iso):
    """UTC ISO timestamp -> HH:MM UK time. December is UTC; this stays correct
    across the March and October clock changes."""
    iso = iso.replace("Z", "+00:00")
    d = datetime.datetime.fromisoformat(iso).replace(tzinfo=None)
    # UK offset: BST (+1) from last Sunday in March to last Sunday in October.
    y = d.year
    def last_sunday(month):
        day = datetime.date(y, month, 31)
        while day.weekday() != 6:
            day -= datetime.timedelta(days=1)
        return day
    start = datetime.datetime.combine(last_sunday(3), datetime.time(1, 0))
    end = datetime.datetime.combine(last_sunday(10), datetime.time(1, 0))
    off = 1 if start <= d < end else 0
    return (d + datetime.timedelta(hours=off)).strftime("%H:%M")


def nm(s):
    return {"en": s}


def main():
    date = sys.argv[1] if len(sys.argv) > 1 else "2026-12-26"
    compact = date.replace("-", "")
    base = load(os.path.join(HERE, "fn-base.json"))
    raw = load(os.path.join(HERE, "raw", compact + ".json"), {"leagues": {}, "names": {}})
    reads = load(os.path.join(HERE, "reads", date + ".json"), {"matches": []})
    extra = load(os.path.join(HERE, "extra", date + ".json"), {"leagues": {}})
    calls = load(os.path.join(HERE, "calls.json"), [])

    directory = {l["slug"]: l["name"] for l in load(os.path.join(HERE, "leagues.json"), [])}
    leagues = raw.get("leagues", {})
    lnames = raw.get("names", {})
    for slug, block in extra.get("leagues", {}).items():
        leagues.setdefault(slug, []).extend(block)
        lnames.setdefault(slug, extra.get("names", {}).get(slug, slug))

    # ---- the three reads, with the venue filled from the fixture list ----
    matches = []
    read_keys = set()
    for m in reads.get("matches", []):
        home_en, away_en = m["home"]["en"], m["away"]["en"]
        read_keys.add((home_en, away_en))
        if not m.get("venue"):
            for slug, evs in leagues.items():
                for e in evs:
                    if e.get("home") == home_en and e.get("away") == away_en:
                        m["venue"] = e.get("venue") or ""
                        break
        m.setdefault("venue", "")
        matches.append(m)

    # ---- also on: the rest of the competitions the reads come from ----
    read_comp0 = reads["matches"][0]["comp"]["en"] if reads.get("matches") else ""
    also, world = [], []
    for slug, evs in sorted(leagues.items(), key=lambda kv: TIER.get(kv[0], 500)):
        name = LABEL.get(slug, lnames.get(slug, slug))
        rows = []
        for e in sorted(evs, key=lambda x: x["utc"]):
            if not e.get("home") or not e.get("away"):
                continue
            if (e["home"], e["away"]) in read_keys:
                continue
            det = (e.get("detail") or "").lower()
            if "cancel" in det or "postpon" in det or "abandon" in det:
                continue
            row = {"ko": uk(e["utc"]), "home": nm(e["home"].strip()), "away": nm(e["away"].strip())}
            future = datetime.datetime.fromisoformat(e["utc"].replace("Z", "+00:00")).replace(tzinfo=None) > datetime.datetime.utcnow()
            if e.get("state") == "post" and e.get("hs") is not None and not future:
                row["score"] = f'{e["hs"]}-{e["as"]}'
            elif e.get("state") == "in" and e.get("detail"):
                row["score"] = e["detail"]
            rows.append(row)
        if not rows:
            continue
        # the first read's competition goes in the "also on" list; everything
        # else in the world card
        in_read_comp = bool(read_comp0) and slug == READ_SLUG.get(read_comp0)
        if in_read_comp:
            for r in rows:
                r["comp"] = {"en": name}
            also.extend(rows)
        else:
            world.append({"comp": {"en": name}, "matches": rows})

    # ---- coverage table ----
    coverage = []
    for slug, name in COVER:
        if slug in leagues and leagues[slug]:
            coverage.append({"comp": name, "status": "covered"})
        elif slug in directory:
            coverage.append({"comp": name, "status": "idle"})
        else:
            coverage.append({"comp": name, "status": "nodata"})
    for name in NO_SOURCE:
        has = any(name.lower() in ln.lower() for ln in lnames.values() if ln)
        coverage.append({"comp": name, "status": "covered" if has else "nodata"})

    # ---- record: every call, newest first ----
    def order(c):
        return (c.get("date", ""), c.get("ko", ""))
    rec = []
    for c in sorted(calls, key=order, reverse=True):
        rec.append({
            "match": c["match"], "ko": c["ko"], "call": c["call"],
            "conf": c["conf"], "result": c.get("result", "pending"),
            "score": c.get("score", ""),
        })

    # ---- write ----
    dm = base.get("dateMap", {})
    if date in dm:
        base["date"] = dm[date]
    else:
        dd = datetime.date.fromisoformat(date)
        base["date"] = "%d %s" % (dd.day, dd.strftime("%B %Y"))
    base["matches"] = matches
    base["alsoOn"] = also
    base["world"] = world
    base["record"] = rec
    base["coverage"] = coverage
    base.pop("egypt", None)
    base.pop("egyptNote", None)
    out = "window.FN = " + json.dumps(base, ensure_ascii=False, indent=1) + ";\n"
    with open(os.path.join(ROOT, "data.js"), "w", encoding="utf-8") as f:
        f.write(out)
    print(f"{date}: {len(matches)} reads, {len(also)} also-on, "
          f"{sum(len(w['matches']) for w in world)} world fixtures in {len(world)} competitions, "
          f"{len(rec)} record rows, {len(coverage)} coverage rows")


if __name__ == "__main__":
    main()
