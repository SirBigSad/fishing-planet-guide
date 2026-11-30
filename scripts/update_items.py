#!/usr/bin/env python3
"""Refresh the full Fishing Planet tackle catalog from fishingplanetdb.wiki.

Runs in GitHub Actions (daily). Writes:
  items.json  - data for runtime refresh in the app
  items.js    - same data as a script (bundled into the APK / website)
  data/details_cache.json - per-item detail cache so we don't re-download everything daily
Stdlib only.
"""
import json, re, html, time, os, sys, datetime, urllib.request, concurrent.futures as cf

BASE = "https://fishingplanetdb.wiki"
UA = "Mozilla/5.0 (FP-Guide daily data refresh; https://github.com/SirBigSad/fishing-planet-guide)"
CACHE_FILE = "data/details_cache.json"
DETAIL_MAX_AGE_DAYS = 7
DETAIL_BUDGET = int(os.environ.get("DETAIL_BUDGET", "2500"))  # max detail pages per run

def get(url, tries=3):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.read().decode("utf-8", "ignore")
        except Exception as e:
            if i == tries - 1:
                print("FAIL", url, e, file=sys.stderr); return None
            time.sleep(2 + i * 3)

def rsc_text(page):
    chunks = re.findall(r'self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)', page, flags=re.S)
    out = []
    for c in chunks:
        try: out.append(json.loads('"' + c + '"'))
        except Exception: pass
    return "".join(out)

def rows_from_list(page):
    txt = rsc_text(page)
    i = txt.find('"rows":[')
    if i < 0: return []
    arr, _ = json.JSONDecoder().raw_decode(txt[i + 7:])
    def clean(v): return None if v == "$undefined" else v
    return [{k: clean(v) for k, v in r.items()} for r in arr]

def visible_lines(page):
    t = re.sub(r'<script.*?</script>|<style.*?</style>', '', page, flags=re.S)
    t = re.sub(r'<[^>]+>', '\n', t)
    t = html.unescape(t)
    return [l.strip() for l in t.split('\n') if l.strip()]

def parse_detail(page):
    L = visible_lines(page)
    d = {"specs": {}, "fish": [], "get": None}
    try:
        s = L.index("Specifications")
    except ValueError:
        return d
    if "How to get" in L[:s]:
        j = L.index("How to get"); d["get"] = L[j + 1] if j + 1 < s else None
    stop = len(L)
    for marker in ("Fish to catch", "Guides"):
        if marker in L[s:]:
            stop = min(stop, s + L[s:].index(marker))
    seg = L[s + 1:stop]
    for k in range(0, len(seg) - 1, 2):
        d["specs"][seg[k]] = seg[k + 1]
    if "Fish to catch" in L[s:]:
        f0 = s + L[s:].index("Fish to catch") + 1
        f1 = L.index("Guides", f0) if "Guides" in L[f0:] else len(L)
        d["fish"] = L[f0:f1]
    return d

def main():
    first = get(BASE + "/tackle/all")
    if not first: sys.exit("could not load list")
    pages = [int(x) for x in re.findall(r'/tackle/all/page/(\d+)', first)] or [1]
    last = max(pages)
    print("list pages:", last)
    rows = rows_from_list(first)
    for p in range(2, last + 1):
        pg = get(f"{BASE}/tackle/all/page/{p}")
        if pg: rows += rows_from_list(pg)
        time.sleep(0.3)
    seen, items = set(), []
    for r in rows:
        if r.get("id") and r["id"] not in seen:
            seen.add(r["id"]); items.append(r)
    print("items:", len(items))
    if len(items) < 500:
        sys.exit("suspiciously few items - aborting so we don't overwrite good data")

    os.makedirs("data", exist_ok=True)
    cache = {}
    if os.path.exists(CACHE_FILE):
        try: cache = json.load(open(CACHE_FILE))
        except Exception: cache = {}
    today = datetime.date.today()
    def stale(it):
        c = cache.get(it["href"] or "")
        if not c: return True
        try: return (today - datetime.date.fromisoformat(c["at"])).days >= DETAIL_MAX_AGE_DAYS
        except Exception: return True
    todo = [it for it in items if it.get("href") and stale(it)]
    todo.sort(key=lambda it: (it["href"] in cache, cache.get(it["href"], {}).get("at", "")))
    todo = todo[:DETAIL_BUDGET]
    print("detail pages to fetch:", len(todo))

    def work(it):
        pg = get(BASE + it["href"])
        time.sleep(0.15)
        return it["href"], (parse_detail(pg) if pg else None)
    done = 0
    with cf.ThreadPoolExecutor(max_workers=4) as ex:
        for href, d in ex.map(work, todo):
            if d is not None:
                d["at"] = today.isoformat(); cache[href] = d; done += 1
    print("details fetched:", done)
    live = {it["href"] for it in items}
    cache = {k: v for k, v in cache.items() if k in live}
    json.dump(cache, open(CACHE_FILE, "w"), separators=(",", ":"), ensure_ascii=False)

    fish_names, fish_idx = [], {}
    def fidx(n):
        if n not in fish_idx: fish_idx[n] = len(fish_names); fish_names.append(n)
        return fish_idx[n]
    out = []
    for it in items:
        d = cache.get(it.get("href") or "", {})
        o = {"i": it["id"], "f": it.get("family"), "n": it.get("name"), "s": it.get("sub"),
             "l": it.get("level"), "bl": it.get("bcLevel"), "c": it.get("credits"), "b": it.get("baitcoins"),
             "t": it.get("tagLabels") or None, "lt": it.get("lureType"), "ty": it.get("type"), "z": it.get("size"),
             "bu": it.get("buoyancy"), "bb": it.get("barbless"), "sw": it.get("saltwater"), "w": it.get("weight"),
             "cap": it.get("capacity"), "h": it.get("href"), "img": it.get("image"),
             "sp": d.get("specs") or None, "g": d.get("get"), "x": [fidx(n) for n in d.get("fish", [])] or None}
        out.append({k: v for k, v in o.items() if v not in (None, [], {}, "")})
    data = {"updated": datetime.datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC"), "source": BASE,
            "count": len(out), "fish": fish_names, "items": out}
    s = json.dumps(data, separators=(",", ":"), ensure_ascii=False)
    open("items.json", "w").write(s)
    open("items.js", "w").write("window.ITEMS_DATA=" + s + ";\n")
    fams = {}
    for o in out: fams[o.get("f")] = fams.get(o.get("f"), 0) + 1
    print("families:", fams)
    print("sample:", json.dumps(out[:2], ensure_ascii=False)[:800])
    print("size KB:", len(s) // 1024)

if __name__ == "__main__":
    main()
