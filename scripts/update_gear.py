#!/usr/bin/env python3
"""Refresh rods, reels, lines and other equipment from the official Fishing Planet wiki
(wiki.fishingplanet.com, MediaWiki API). Stdlib only. Writes gear.json + gear.js.

Each wiki gear page is a list of product series. Every series has a header table
(brand + name, description, technologies) followed by a spec table whose columns are models.
"""
import json, re, html, sys, time, datetime, urllib.request, urllib.parse

API = "https://wiki.fishingplanet.com/api.php"
UA = "FP-Guide data refresh (https://github.com/SirBigSad/fishing-planet-guide)"
HUBS = ["Rods", "Reels", "Lines", "Equipment", "Tackle", "Floats", "Bobbers", "Feeders", "Leaders",
        "Boats", "Rod stands", "Rod Stands", "Chum", "Groundbaits", "Groundbait", "Keepnets", "Hooks",
        "Sinkers", "Jig heads", "Jigheads", "Lures", "Baits", "Accessories", "Clothing", "Echo sounders",
        "Tablet", "Swivels", "Bite alarms", "Main page"]
SKIP = re.compile(r"technolog|brand|tips|patch|^\d|template|location|lake|river|creek|delta|fjord|island|everglades|canal|fishery|maze|atholhu|kaiji", re.I)
# Only gear that isn't already in the fishingplanetdb tackle catalog
INCLUDE = re.compile(r"rods$|reels$|lines$|^Leaders$|groundbait", re.I)
GROUP = [("groundbait", "Groundbait"), ("rod", "Rods"), ("reel", "Reels"), ("line", "Lines"), ("float", "Floats"), ("bobber", "Floats"),
         ("feeder", "Feeders"), ("leader", "Leaders"), ("boat", "Boats"), ("stand", "Rod stands"),
         ("chum", "Chum & groundbait"), ("groundbait", "Chum & groundbait")]

def api(**params):
    params.update(format="json", formatversion="2")
    url = API + "?" + urllib.parse.urlencode(params)
    for i in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=40) as r:
                return json.loads(r.read().decode("utf-8", "ignore"))
        except Exception as e:
            if i == 2: print("FAIL", params.get("page"), e, file=sys.stderr); return {}
            time.sleep(3 + i * 3)

def clean(s):
    s = re.sub(r"<br\s*/?>", " ", s)
    s = re.sub(r"<[^>]+>", " ", s)
    return re.sub(r"\s+", " ", html.unescape(s)).strip()

def table_rows(t):
    rows = []
    for tr in re.findall(r"<tr.*?</tr>", t, flags=re.S):
        cells = []
        for attrs, c in re.findall(r"<t[hd]([^>]*)>(.*?)</t[hd]>", tr, flags=re.S):
            span = re.search(r'colspan="?(\d+)', attrs)
            cells.append((clean(c), int(span.group(1)) if span else 1))
        rows.append(cells)
    return rows

UNIT_IMPERIAL = re.compile(r"^\((in\.?|lb\.?|oz\.?|lb/yds|ft\.?|yds?)\)$", re.I)
UNIT = re.compile(r"^\(.*\)$")

def parse_spec(rows):
    """Return list of model dicts, or None if this isn't a spec table."""
    firsts = [r[0][0] for r in rows if r]
    if not any(re.match(r"^(Required level|Price)\b", f, re.I) for f in firsts):
        return None
    if any(len(f) > 60 for f in firsts if f):
        return None
    models, ncols, label, section = [], None, "", ""
    data = []
    for r in rows:
        if not r: continue
        texts = [c[0] for c in r]
        if len(r) == 1 and r[0][1] > 1:            # section header row (e.g. "150 yards BASIC spool")
            section = texts[0]; continue
        if UNIT.match(texts[0]):                    # continuation row: "(kg) | 2.30 | 2.90"
            unit, vals = texts[0], texts[1:]
        elif len(texts) > 1 and UNIT.match(texts[1]):
            label, unit, vals = texts[0], texts[1], texts[2:]
        else:
            label, unit, vals = texts[0], "", texts[1:]
        if UNIT_IMPERIAL.match(unit): continue
        key = (label + (" " + unit if unit else "")).strip()
        if section and key.lower().startswith(("price", "required level", "line")):
            key = f"{key} [{section}]"
        if key.lower().startswith("line") and not any(v for v in vals): continue
        data.append((key, vals, r))
    for key, vals, r in data:
        if key.lower() == "model" or key.lower().startswith("model"):
            ncols = len(vals); break
    if ncols is None:
        ncols = max((len(v) for _, v, _ in data), default=0)
    if not ncols: return None
    models = [dict() for _ in range(ncols)]
    for key, vals, r in data:
        if len(vals) == 1 and ncols > 1:
            vals = vals * ncols
        for i in range(min(ncols, len(vals))):
            if vals[i] != "": models[i][key] = vals[i]
    return [m for m in models if m]

def parse_page(title):
    d = api(action="parse", page=title, prop="text|links", redirects=1)
    p = d.get("parse")
    if not p: return [], []
    h = p["text"]
    links = [l["title"] for l in p.get("links", []) if l.get("ns") == 0 and l.get("exists")]
    series, cur = [], None
    for t in re.findall(r"<table.*?</table>", h, flags=re.S):
        rows = table_rows(t)
        if rows and rows[0] and rows[0][0][0].lower().startswith("quiver tip") and series:
            vals = [c[0] for r in rows for c in r if re.match(r"^\d+(\.\d+)?$", c[0])]
            g = [v for r in rows if r and r[0][0] == "(g)" for v in [c[0] for c in r[1:]]]
            if g: series[-1]["quiver"] = g
            continue
        spec = parse_spec(rows)
        if spec is not None:
            if cur is None: cur = {"name": title, "desc": "", "tech": []}
            cur["models"] = (cur.get("models") or []) + spec
            series.append(cur); cur = None
            continue
        flat = [c for r in rows for c in r]
        if not flat: continue
        title_cell = flat[0][0]
        long_texts = [c[0] for c in flat if len(c[0]) > 120]
        desc = long_texts[0] if long_texts else ""
        tech = []
        if "Technologies included" in [c[0] for c in flat]:
            idx = [c[0] for c in flat].index("Technologies included")
            tech = [c[0][:220] for c in flat[idx + 1:] if len(c[0]) > 30]
        if title_cell and len(title_cell) < 90:
            cur = {"name": title_cell, "desc": desc, "tech": tech}
    # merge duplicate consecutive names
    out = []
    for s in series:
        if s.get("models"):
            out.append(s)
    return out, links

def group_of(title):
    t = title.lower()
    for k, g in GROUP:
        if k in t: return g
    return "Other equipment"

def main():
    candidates, seen = [], set()
    for hub in HUBS:
        d = api(action="parse", page=hub, prop="links", redirects=1)
        p = d.get("parse")
        if not p: continue
        if hub not in seen: candidates.append(hub); seen.add(hub)
        for l in p.get("links", []):
            t = l["title"]
            if l.get("ns") == 0 and l.get("exists") and t not in seen and not SKIP.search(t) and "/" not in t:
                candidates.append(t); seen.add(t)
        time.sleep(0.3)
    candidates = [c for c in candidates if INCLUDE.search(c)]
    print("candidate pages:", len(candidates), candidates)
    pages = []
    for title in candidates:
        if title == "Main page": continue
        series, links = parse_page(title)
        time.sleep(0.4)
        if series:
            n = sum(len(s["models"]) for s in series)
            print(f"  {title}: {len(series)} series, {n} models | keys: {list(series[0]['models'][0].keys())[:10]}")
            pages.append({"page": title, "group": group_of(title), "series": series})
    total = sum(len(s["models"]) for p in pages for s in p["series"])
    print("pages with gear:", len(pages), "total models:", total)
    if total < 100:
        sys.exit("suspiciously few gear models - aborting so we don't overwrite good data")
    data = {"updated": datetime.datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC"),
            "source": "https://wiki.fishingplanet.com", "count": total, "pages": pages}
    s = json.dumps(data, separators=(",", ":"), ensure_ascii=False)
    open("gear.json", "w").write(s)
    open("gear.js", "w").write("window.GEAR_DATA=" + s + ";\n")
    print("size KB:", len(s) // 1024)
    print("sample:", json.dumps(pages[0]["series"][0], ensure_ascii=False)[:1500] if pages else "")

if __name__ == "__main__":
    main()
