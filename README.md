# 🎣 Fishing Planet Field Guide

An unofficial, installable guide app for **Fishing Planet** that works on phone, tablet and PC, and works offline once installed.

- **277 fish**: where they live, their classes (Young/Common/Trophy/Unique/Monster) and the **optimal setup** for each (rod, reel, line, leader, hook, rig, drag, baits, lures, technique, best time)
- **All 27 locations**: unlock level, travel cost, license, pro tips, and the fish at each one. Also covers the upcoming Cassowary Coast.
- **Every item type**: rods, reels, lines/leaders, hooks/jigheads/sinkers/floats/feeders, all 60 lure types, 126 natural baits (with hook sizes), boilies & pellets, all keepnets & stringers, boats, accessories, currencies and consumables
- **PC vs Switch**: every known difference, labelled Confirmed / Likely / Check in-game. A platform switch at the top greys out content that isn't on Switch yet.
- **Guide**: licenses, tackle balance, drag, hook sizes, retrieves, float/bottom/carp fishing, time skipping, money, repairs, boats, missions
- **Caught tracker**: tick off species and export/import your progress

## Put it on GitHub (about 3 minutes, no coding)

1. Go to **github.com** → **New repository**. Name it `fishing-planet-guide`, set it to **Public**, and click **Create repository**.
2. Click **"uploading an existing file"**. Unzip the download first, then drag in **all the files inside the folder** (not the folder itself) and click **Commit changes**.
3. Go to **Settings → Pages**. Under *Build and deployment*, set **Source: Deploy from a branch**, **Branch: `main`**, folder **`/ (root)`**, then click **Save**.
4. Wait about 1 minute. Your app will be at:
   `https://YOUR-USERNAME.github.io/fishing-planet-guide/`

## Install it like an app

- **iPhone/iPad (Safari):** Share → **Add to Home Screen**
- **Android (Chrome):** ⋮ menu → **Install app** / **Add to Home screen**
- **PC (Chrome/Edge):** click the install icon in the address bar

## Updating the data

Everything lives in `data.js`: waterways, fish, setups, items and platform differences. Edit it on GitHub (pencil icon) and commit, and the site updates in about a minute.

When Norway reaches Switch, change `plat:"pc"` to `plat:"all"` on Skårland Fjord in `data.js`, and the PC-only badges will disappear from all of its fish.

---
Unofficial fan project. Not affiliated with Fishing Planet LLC. Data sources: fishingplanetdb.wiki, official Fishing Planet news (Steam / fishingplanet.com), the Nintendo eShop listing. Data current to Nov 30, 2026.

### v6 changes
- **Missions** (Guide → 📜 Missions): every mission on the official wiki (~424): Tutorial, Exploring, Mastering, Adventure, Collecting, Fish Monsters and all 5 holiday events
- Each mission shows when to do it (level and waterway unlock), rewards, step-by-step tasks with checkboxes, a "How to complete it" guide (waterway, license, the fish involved with full setups, technique tips), and related missions
- Filters: category, ▶ Do now (available at your level), not done/done, events, search. Progress is saved
- Each roadmap stage lists its missions
- Refreshed daily (`scripts/update_missions.py`)

### v5 changes
- **Level 1 → Max roadmap** (Guide tab): 10 stages (Switch stops at Lv 100, PC adds Norway up to Lv 110), free-to-play only. Each stage has where to fish, goals, target fish, setups, what to buy and what to skip, plus live "strongest gear unlocked at this level" picks from the item catalog. It opens your current stage automatically
- 13 free-to-play golden rules
- Mode banner is now solid and sits exactly under the header

### v4 changes
- **Rods, reels, lines, leaders and groundbait added**: about 1,370 models from the official Fishing Planet wiki (wiki.fishingplanet.com), with the developer's description, technologies, full specs (length, casting weight, line weight, action, gear ratio, max drag, line capacity, test, diameter…), level, price or how to get it
- **"Build a balanced setup"** on every rod: matching reels (enough drag) and lines (inside the rod's line-weight range) at your level; every reel shows rods that fit it
- Daily refresh now pulls both sources (`scripts/update_gear.py`)
- Catalog total: ~3,500 items

### v3 changes
- **Full item catalog: all 2,143 tackle items** (lures, baits, boilies & pellets, hooks, jigheads, sinkers, keepnets, addons) with level, price, how to get, full specs, which fish each one catches, and plain-English "what it is / how to use it"
- **Refreshes every day automatically** (`scripts/update_items.py`, run by `.github/workflows/update-data.yml`). The app downloads the new data on its own, so you don't need a new APK
- Every fish shows "Tackle that catches it", with the best picks for your level
- Switch mode also hides the ~257 PC-only items (level 101+ and Norway gear)
- Rods, reels, lines, floats and boats aren't in any public database, so they're covered as type guides under *How items work*

### v2 changes
- Switch mode now fully hides PC-only fish, waterways, items, setups, licenses and text, with a red Switch theme and mode banner (PC mode is blue)
- PC/Switch availability chips on every fish and location
- Your level: locked/unlocked waterways, "My level" filter, next-unlock hint
- ★ Targets list, sort by unlock level, search by bait or lure
- Per-waterway progress bars and an overall progress bar
- The APK shows a banner when a newer version is on GitHub

## Android APK

The file `.github/workflows/build-apk.yml` makes GitHub build a real Android app (APK) every time you change something in the repo.

1. Make sure `.github/workflows/build-apk.yml` is in your repo (exact path).
2. Open the **Actions** tab. Wait for **Build Android APK** to finish with a green check (about 3–5 minutes).
3. Open **Releases** (on the right of the repo's main page) and download **FishingPlanetGuide.apk** on your phone.
4. Open the file. If Android asks, allow **Install unknown apps** for your browser or files app.

The app works offline and saves your caught list on the phone. New versions install over old ones and keep your progress.
