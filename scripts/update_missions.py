#!/usr/bin/env python3
"""Refresh missions from the official Fishing Planet wiki (wiki.fishingplanet.com).
Finds every page that uses the mission template, parses each mission (title, level,
description, steps, rewards) and writes missions.json + missions.js. Stdlib only."""
import json, re, html, sys, time, datetime, urllib.request, urllib.parse

API = "https://wiki.fishingplanet.com/api.php"
UA = "FP-Guide data refresh (https://github.com/SirBigSad/fishing-planet-guide)"
LANG_SUFFIX = re.compile(r"/(ru|uk|de|fr|es|pl|pt|it|zh|ja|tr|cs|nl|ko|en|hu|sv|fi|ro|pt-br|zh-hans|zh-hant)$")
SEED_PAGES = ["Tutorial", "Fish Monsters Mission"]
# Switch is behind PC: it hasn't received the Norway update (Dec 18, 2025) or anything after it.
# Missions that weren't on the wiki before this date are flagged as PC-only ("new").
SWITCH_BASELINE = "2025-12-15T00:00:00Z"

def api(**params):
    params.update(format="json", formatversion="2")
    url = API + "?" + urllib.parse.urlencode(params)
    for i in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=40) as r:
                return json.loads(r.read().decode("utf-8", "ignore"))
        except Exception as e:
            if i == 2: print("FAIL", params, e, file=sys.stderr); return {}
            time.sleep(3 + 3 * i)

def clean(s):
    s = re.sub(r"<br\s*/?>", " ", s)
    s = re.sub(r"<[^>]+>", " ", s)
    return re.sub(r"\s+", " ", html.unescape(s)).strip()

def reward_labels(cell_html):
    """Turn reward icons into words using image file names / alt text."""
    out = []
    for m in re.finditer(r'<img[^>]*?(?:alt="([^"]*)")?[^>]*?src="([^"]+)"', cell_html):
        alt, src = m.group(1) or "", m.group(2)
        name = urllib.parse.unquote(src.rsplit("/", 1)[-1]).lower()
        out.append(alt.lower() + " " + name)
    return out

def parse_rewards(cell_html):
    txt = clean(cell_html)
    icons = reward_labels(cell_html)
    parts = [p.strip() for p in re.split(r"\s*,\s*", txt) if p.strip()]
    rewards = {"xp": None, "credits": None, "baitcoins": None, "items": []}
    nums = []
    for p in parts:
        m = re.match(r"^([\d\s.]+)\s*XP$", p, re.I)
        if m: rewards["xp"] = int(re.sub(r"\D", "", m.group(1))); continue
        if re.match(r"^[\d\s]+$", p): nums.append(int(re.sub(r"\D", "", p))); continue
        rewards["items"].append(p)
    icon_kinds = []
    for ic in icons:
        if "xp" in ic or "experience" in ic: icon_kinds.append("xp")
        elif "bait" in ic and "coin" in ic or "bc" in ic.split(".")[0][-3:] or "gold" in ic: icon_kinds.append("baitcoins")
        elif "credit" in ic or "coin" in ic or "money" in ic or "silver" in ic: icon_kinds.append("credits")
    kinds = [k for k in icon_kinds if k != "xp" or rewards["xp"] is None]
    if len(kinds) >= len(nums) and nums:
        for k, n in zip(kinds, nums): rewards[k] = n
    else:
        # default order used on the wiki: credits, then baitcoins
        if nums: rewards["credits"] = nums[0]
        if len(nums) > 1: rewards["baitcoins"] = nums[1]
    rewards["raw"] = txt
    return rewards

def split_steps(txt):
    txt = txt.strip()
    if not re.match(r"^1\s*\.", txt): return None
    steps = re.split(r"\s*(?:^|(?<=[^\d]))\d{1,2}\s*\.\s*(?=\S)", txt)
    return [s.strip() for s in steps if s.strip()]

def parse_rewards_html(cell):
    r = {"xp": None, "credits": None, "baitcoins": None, "items": []}
    for seg in re.split(r",(?![^<]*>)", cell):
        txt = clean(seg)
        if not txt: continue
        src = " ".join(re.findall(r'src="([^"]+)"', seg)).lower()
        n = re.match(r"^([\d\s.]+)", txt)
        num = int(re.sub(r"\D", "", n.group(1))) if n and re.sub(r"\D", "", n.group(1)) else None
        if num is not None and re.search(r"\bXP\b", txt, re.I): r["xp"] = num
        elif num is not None and "baitcoin" in src: r["baitcoins"] = num
        elif num is not None and "credit" in src: r["credits"] = num
        elif num is not None and re.fullmatch(r"[\d\s.]+", txt): r["credits"] = r["credits"] or num
        elif r["items"] and re.match(r"^(#|\(|\d+/0$)", txt): r["items"][-1] += ", " + txt
        else: r["items"].append(txt)
    return r

def baseline_titles(title):
    """Mission titles on this page as of SWITCH_BASELINE (None if the page didn't exist yet)."""
    d = api(action="query", prop="revisions", titles=title, rvlimit="1", rvstart=SWITCH_BASELINE, rvdir="older", rvprop="ids|timestamp", redirects=1)
    pages = d.get("query", {}).get("pages", [])
    if not pages or not pages[0].get("revisions"): return None
    rev = pages[0]["revisions"][0]["revid"]
    return {m["t"].lower() for m in parse_page(title, oldid=rev)}

def parse_page(title, oldid=None):
    d = api(action="parse", oldid=oldid, prop="text") if oldid else api(action="parse", page=title, prop="text", redirects=1)
    p = d.get("parse")
    if not p: return []
    h = p["text"]
    missions, group = [], title
    for tk in re.finditer(r'<h([234])[^>]*>(.*?)</h\1>|<table class="infobox infobox-mission".*?</table>', h, flags=re.S):
        if tk.group(1):
            g = re.sub(r"\[edit\]", "", clean(tk.group(2))).strip()
            if g and g.lower() not in ("missions", "contents"): group = g
            continue
        t = tk.group(0)
        nm = re.search(r'<p class="name">(.*?)</p>', t, flags=re.S)
        if not nm: continue
        lv = re.search(r'Level\s*(\d+)', nm.group(1))
        name = clean(re.sub(r'<span class="float-right">.*?</span>', "", nm.group(1), flags=re.S))
        desc = re.search(r'<p class="description">(.*?)</p>', t, flags=re.S)
        cond = re.search(r'<td class="conditions">(.*?)</td>', t, flags=re.S)
        rew = re.search(r'<td class="reward">(.*?)</td>', t, flags=re.S)
        steps = []
        if cond:
            for line in re.split(r"<br\s*/?>", cond.group(1)):
                x = re.sub(r"^\s*\d{1,2}\s*\.\s*", "", clean(line))
                if x: steps.append(x)
        missions.append({"t": name, "lv": int(lv.group(1)) if lv else None, "d": clean(desc.group(1)) if desc else "",
                         "s": steps, "r": parse_rewards_html(rew.group(1)) if rew else None, "g": group, "p": title})
    return missions

def main():
    pages = set(SEED_PAGES)
    for tpl in ["Template:Mission", "Template:Missions", "Template:MissionTable", "Template:Mission/en"]:
        cont = {}
        while True:
            d = api(action="query", list="embeddedin", eititle=tpl, eilimit="500", einamespace="0", **cont)
            for e in d.get("query", {}).get("embeddedin", []):
                if not LANG_SUFFIX.search(e["title"]) and not e["title"].startswith("Translations:"):
                    pages.add(e["title"])
            if "continue" in d: cont = {"eicontinue": d["continue"]["eicontinue"]}
            else: break
        time.sleep(0.3)
    pages = sorted(pages)
    print("pages using mission template:", len(pages), pages[:80])
    allm = []
    for title in pages:
        ms = parse_page(title)
        time.sleep(0.4)
        old = baseline_titles(title)
        time.sleep(0.4)
        for m in ms:
            m["new"] = (old is None) or (m["t"].lower() not in old)
        if ms:
            print(f"  {title}: {len(ms)} missions, {sum(m['new'] for m in ms)} newer than Switch baseline")
            allm += ms
    seen, out = set(), []
    for m in allm:
        k = (m["p"], m["t"], m["lv"])
        if k in seen: continue
        seen.add(k); out.append(m)
    print("total missions:", len(out))
    if len(out) < 20:
        sys.exit("suspiciously few missions - aborting so we don't overwrite good data")
    data = {"updated": datetime.datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC"),
            "source": "https://wiki.fishingplanet.com", "count": len(out), "missions": out}
    s = json.dumps(data, separators=(",", ":"), ensure_ascii=False)
    open("missions.json", "w").write(s)
    open("missions.js", "w").write("window.MISSIONS_DATA=" + s + ";\n")
    print("size KB:", len(s) // 1024)
    for m in out[:3] + out[-3:]:
        print("sample:", json.dumps(m, ensure_ascii=False)[:600])
    groups = {}
    for m in out: groups[(m["p"], m["g"])] = groups.get((m["p"], m["g"]), 0) + 1
    print("groups:", groups)

if __name__ == "__main__":
    main()
