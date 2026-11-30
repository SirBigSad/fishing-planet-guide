/* Fishing Planet Field Guide — app logic (v2) */
(function(){
"use strict";

/* ---------- storage (safe) ---------- */
const store = {
  get(k,d){ try{ const v = localStorage.getItem("fpg_"+k); return v===null? d : JSON.parse(v); }catch(e){ return d; } },
  set(k,v){ try{ localStorage.setItem("fpg_"+k, JSON.stringify(v)); }catch(e){} }
};

/* ---------- build data ---------- */
const WW = Object.fromEntries(WATERWAYS.map(w=>[w.name,w]));
const slug = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"");
const FISH = FISH_RAW.trim().split("\n").map(line=>{
  const [name,cls,ww,setup,note] = line.split("|");
  const more = ww.endsWith("+");
  const waters = ww.replace(/\+$/,"").split(";").map(s=>s.trim()).filter(Boolean);
  const pcOnly = waters.length>0 && waters.every(w => WW[w] && WW[w].plat==="pc");
  const verify = REWORK_ONLY.includes(name);
  const minLvl = Math.min(...waters.map(w=>WW[w]?WW[w].lvl:999));
  return {name, cls:cls.split(""), waters, more, setup, note:(note||"").trim(), pcOnly, verify, minLvl, id:slug(name)};
});
FISH.forEach(f=>f.waters.forEach(w=>{ if(WW[w]){ (WW[w].fish = WW[w].fish||[]).push(f); } }));
const PC_ITEM_RE = /PC\/PS\/Xbox only|PC for now|\(Norway/;

/* ---------- state ---------- */
const state = {
  tab: store.get("tab","fish"),
  plat: store.get("plat","all"),
  caught: new Set(store.get("caught",[])),
  targets: new Set(store.get("targets",[])),
  level: store.get("level",null),
  sort: store.get("sort","az"),
  q:"", water:"", cls:"", view:"all"
};

const $ = (s,el=document)=>el.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const view = $("#view");

/* ---------- platform helpers ---------- */
const isSwitch = () => state.plat==="switch";
const showItem = isPc => !(isSwitch() && isPc);          // Switch mode hides PC-only
const fishVisible = f => showItem(f.pcOnly);
const waterVisible = w => showItem(w.plat==="pc");
const visibleWaters = f => f.waters.filter(w=>!WW[w]||waterVisible(WW[w]));
const pcText = s => String(s).replace(/\{pc:([^}]*)\}/g, isSwitch()? "" : "$1");
const levelCap = () => isSwitch()? LEVEL_CAP.switch : LEVEL_CAP.pc;

function platBadge(isPc, verify){
  if(isPc) return `<span class="badge b-pc" title="Not on Switch yet">🖥️ PC only</span>`;
  if(verify && state.plat!=="pc") return `<span class="badge b-warn" title="Switch availability unconfirmed">🎮 Switch: maybe</span>`;
  return "";
}
const CLS_LABEL = {Y:"Young",C:"Common",T:"Trophy",U:"Unique",M:"Monster"};
const clsBadges = cls => cls.filter(c=>c!=="Y"&&c!=="C").map(c=>`<span class="badge b-${c}">${CLS_LABEL[c]}</span>`).join("");
const waterIcon = w => w.type==="Ocean"?"🌊":w.type==="River"?"🏞️":"🏕️";
const unlocked = lvl => state.level==null || lvl<=state.level;

function updateProgress(){
  const avail = FISH.filter(fishVisible);
  const n = avail.filter(f=>state.caught.has(f.id)).length;
  $("#progress").textContent = `${n} / ${avail.length} caught${state.level?` · Lv ${state.level}`:""}`;
  $("#progbar").style.width = (avail.length? (n/avail.length*100):0)+"%";
}

/* ---------- mode banner + theme ---------- */
function updateBanner(){
  document.body.dataset.plat = state.plat;
  const pcFish = FISH.filter(f=>f.pcOnly).length;
  const b = $("#modebar");
  if(isSwitch()) b.innerHTML = `🎮 <b>Switch mode</b> — only content you can get on Nintendo Switch. ${pcFish} PC-only fish and Skårland Fjord are hidden.`;
  else if(state.plat==="pc") b.innerHTML = `🖥️ <b>PC mode</b> — everything, including PC-only content (marked <span class="badge b-pc">🖥️ PC only</span>).`;
  else b.innerHTML = `Showing both platforms. <span class="badge b-pc">🖥️ PC only</span> = not on Switch yet.`;
}

/* ---------- tabs ---------- */
function setTab(t){
  state.tab=t; store.set("tab",t);
  document.querySelectorAll(".tabs button").forEach(b=>{b.classList.toggle("on", b.dataset.tab===t); b.setAttribute("aria-current", b.dataset.tab===t?"page":"false");});
  render(); window.scrollTo(0,0);
}
function setPlat(p){
  state.plat=p; store.set("plat",p);
  document.querySelectorAll(".seg button").forEach(b=>b.setAttribute("aria-checked", b.dataset.plat===p));
  if(isSwitch() && state.water && WW[state.water] && WW[state.water].plat==="pc") state.water="";
  if(state.level!=null && state.level>levelCap()) { state.level=levelCap(); store.set("level",state.level); }
  updateBanner(); updateProgress(); render();
}
document.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
document.querySelectorAll(".seg button").forEach(b=>b.onclick=()=>setPlat(b.dataset.plat));

function render(){
  ({fish:renderFish, places:renderPlaces, items:renderItems, setups:renderSetups, platform:renderPlatform, guide:renderGuide}[state.tab]||renderFish)();
}

/* ---------- level bar ---------- */
function levelBar(){
  const lv = state.level;
  const next = WATERWAYS.filter(waterVisible).filter(w=>lv!=null && w.lvl>lv).sort((a,b)=>a.lvl-b.lvl)[0];
  return `<div class="lvbar">
    <div><div class="lvlabel">Your level</div>
      <div class="lvctrl"><button class="lvbtn" data-lv="-1" aria-label="Level down">−</button>
      <input id="lvin" type="number" inputmode="numeric" min="1" max="${levelCap()}" value="${lv??""}" placeholder="—" aria-label="Your level">
      <button class="lvbtn" data-lv="1" aria-label="Level up">＋</button></div></div>
    <div class="lvnext">${lv==null? "Set your level to see what's unlocked." : next? `Next unlock: <b>${esc(next.name)}</b> at Lv ${next.lvl}` : `Everything unlocked${isSwitch()?" on Switch":""}! 🎉`}</div>
  </div>`;
}
function wireLevel(rerender){
  const inp=$("#lvin"); if(!inp) return;
  const apply=v=>{ v=parseInt(v,10); state.level = isNaN(v)? null : Math.max(1,Math.min(levelCap(),v)); store.set("level",state.level); updateProgress(); rerender(); };
  inp.onchange=()=>apply(inp.value);
  view.querySelectorAll("[data-lv]").forEach(b=>b.onclick=()=>apply((state.level||0)+parseInt(b.dataset.lv,10)));
}

/* ---------- FISH ---------- */
function renderFish(){
  const avail = FISH.filter(fishVisible);
  const opts = WATERWAYS.filter(waterVisible).slice().sort((a,b)=>a.lvl-b.lvl).map(w=>`<option value="${esc(w.name)}" ${state.water===w.name?"selected":""}>${esc(w.name)} (Lv ${w.lvl})</option>`).join("");
  const views = [["all","All"],["todo","Not caught"],["done","Caught"],["targets","★ Targets"]];
  if(state.level!=null) views.splice(1,0,["reach","My level"]);
  if(state.plat!=="switch") views.push(["pconly","🖥️ PC only"]);
  if(state.view==="reach" && state.level==null) state.view="all";
  if(state.view==="pconly" && isSwitch()) state.view="all";
  view.innerHTML = `
    <h2>Fish</h2>
    ${levelBar()}
    <input class="search" id="q" type="search" placeholder="Search ${avail.length} fish, waterways, baits…" value="${esc(state.q)}" autocomplete="off">
    <div class="chips">${views.map(([k,l])=>`<button class="chip ${state.view===k?"on":""}" data-view="${k}">${l}</button>`).join("")}</div>
    <div class="chips">
      <select class="chip ${state.water?"on":""}" id="water" aria-label="Waterway"><option value="">All waterways</option>${opts}</select>
      <select class="chip" id="sort" aria-label="Sort"><option value="az" ${state.sort==="az"?"selected":""}>A–Z</option><option value="lvl" ${state.sort==="lvl"?"selected":""}>By unlock level</option></select>
      ${["","M","U","T"].map(c=>`<button class="chip ${state.cls===c?"on":""}" data-cls="${c}">${c?CLS_LABEL[c]:"Any class"}</button>`).join("")}
    </div>
    <div class="count" id="count"></div>
    <div class="list grid" id="fishlist"></div>
    <p class="foot">Data updated ${DATA_UPDATED}. Unofficial fan guide.</p>`;
  const q=$("#q"); q.oninput=()=>{state.q=q.value; drawFishList();};
  $("#water").onchange=e=>{state.water=e.target.value; renderFish();};
  $("#sort").onchange=e=>{state.sort=e.target.value; store.set("sort",state.sort); drawFishList();};
  view.querySelectorAll("[data-cls]").forEach(b=>b.onclick=()=>{state.cls=b.dataset.cls; renderFish();});
  view.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>{state.view=b.dataset.view; renderFish();});
  wireLevel(renderFish);
  drawFishList();
}
function fishMatches(f,q){
  if(!q) return true;
  const s=SETUPS[f.setup];
  return f.name.toLowerCase().includes(q) || f.waters.join(" ").toLowerCase().includes(q) ||
    s.t.toLowerCase().includes(q) || s.bait.join(" ").toLowerCase().includes(q) || s.lures.join(" ").toLowerCase().includes(q);
}
function drawFishList(){
  const q=state.q.trim().toLowerCase();
  let list = FISH.filter(f=>{
    if(!fishVisible(f)) return false;
    if(!fishMatches(f,q)) return false;
    if(state.water && !f.waters.includes(state.water)) return false;
    if(state.cls && !f.cls.includes(state.cls)) return false;
    const v=state.view;
    if(v==="todo" && state.caught.has(f.id)) return false;
    if(v==="done" && !state.caught.has(f.id)) return false;
    if(v==="targets" && !state.targets.has(f.id)) return false;
    if(v==="reach" && !unlocked(f.minLvl)) return false;
    if(v==="pconly" && !f.pcOnly) return false;
    return true;
  });
  list.sort(state.sort==="lvl" ? (a,b)=>a.minLvl-b.minLvl||a.name.localeCompare(b.name) : (a,b)=>a.name.localeCompare(b.name));
  $("#count").textContent = `${list.length} fish`;
  $("#fishlist").innerHTML = list.length? list.map(fishCard).join("") :
    `<div class="empty">${state.view==="targets"?"No targets yet. Open a fish and tap ☆ Target to add it here.":"No fish match."}</div>`;
  wireCards($("#fishlist"), drawFishList);
}
function fishCard(f){
  const s=SETUPS[f.setup]; const c=state.caught.has(f.id); const t=state.targets.has(f.id);
  const waters=visibleWaters(f);
  const locked = !unlocked(f.minLvl);
  return `<div class="card ${f.pcOnly?"pcedge":""}" role="button" tabindex="0" data-fish="${f.id}">
    <div class="ic">${s.icon}</div>
    <div class="main"><div class="ttl">${t?'<span class="star">★</span>':""}${esc(f.name)} ${clsBadges(f.cls)} ${platBadge(f.pcOnly,f.verify)}</div>
    <div class="sub">${locked?"🔒 ":""}Lv ${f.minLvl} · ${esc(waters.join(", "))}${f.more?" +more":""}</div>
    <div class="sub bait">🪝 ${esc(s.bait.filter(b=>showItem(PC_ITEM_RE.test(b)))[0]||"")}${s.lures[0]&&s.lures[0]!=="—"?" · "+esc(s.lures[0]):""}</div></div>
    <button class="check ${c?"on":""}" data-check="${f.id}" aria-label="${c?"Caught":"Mark caught"}">${c?"✓":""}</button>
  </div>`;
}
function wireCards(root, redraw){
  root.querySelectorAll("[data-fish]").forEach(b=>b.onclick=()=>openFish(b.dataset.fish));
  root.querySelectorAll("[data-check]").forEach(b=>b.onclick=e=>{e.stopPropagation(); toggleSet("caught",b.dataset.check); redraw();});
}
function toggleSet(key,id){
  const s=state[key]; s.has(id)? s.delete(id) : s.add(id);
  store.set(key,[...s]); updateProgress();
}

function availRow(isPc, verify){
  const sw = isPc? `<span class="av no">🎮 Switch ✕ not yet</span>` : verify? `<span class="av maybe">🎮 Switch ? needs rework update</span>` : `<span class="av yes">🎮 Switch ✓</span>`;
  return `<div class="avrow"><span class="av yes">🖥️ PC ✓</span>${sw}</div>`;
}
function setupSpec(s){
  const ok = x => showItem(PC_ITEM_RE.test(x));
  let reel=s.reel; if(isSwitch()) reel=reel.replace(/\s*\(AquaVolt[^)]*\)/,"");
  return `<div class="spec"><dl>
    <dt>Rod</dt><dd>${esc(s.rod)}</dd>
    <dt>Reel</dt><dd>${esc(reel)}</dd>
    <dt>Line</dt><dd>${esc(s.line)}</dd>
    <dt>Leader</dt><dd>${esc(s.leader)}</dd>
    <dt>Hook</dt><dd>${esc(s.hook)}</dd>
    <dt>Rig / float</dt><dd>${esc(s.float)}</dd>
    <dt>Drag</dt><dd>${esc(s.drag)}</dd>
    <dt>Best time</dt><dd>${esc(s.when)}</dd>
  </dl></div>
  <h3>Best natural baits</h3><div class="pills">${s.bait.filter(ok).map(b=>`<span class="pill">${esc(b)}</span>`).join("")}</div>
  <h3>Best lures</h3><div class="pills">${s.lures.filter(ok).map(b=>`<span class="pill">${esc(b)}</span>`).join("")}</div>
  <h3>How to catch it</h3><div class="box"><p>${esc(s.how)}</p></div>`;
}

function openFish(id){
  const f=FISH.find(x=>x.id===id); if(!f) return;
  const s=SETUPS[f.setup]; const c=state.caught.has(f.id); const t=state.targets.has(f.id);
  const waters = f.waters.filter(w=>!WW[w]||waterVisible(WW[w])).map(w=>{const ww=WW[w]; return `<button class="pill ${ww&&!unlocked(ww.lvl)?"locked":""}" data-goto="${ww?ww.id:""}">${ww&&!unlocked(ww.lvl)?"🔒 ":""}${esc(w)}${ww?` · Lv ${ww.lvl}`:""}${ww&&ww.plat==="pc"?" · 🖥️ PC":""}</button>`}).join("");
  let plat = "";
  if(f.pcOnly) plat = `<div class="box pc"><b>🖥️ PC only right now.</b> This fish lives only in Skårland Fjord (Norway), which is on PC/PlayStation/Xbox but hasn't reached Switch yet.</div>`;
  else if(f.verify) plat = `<div class="box warn"><b>🎮 Switch: maybe.</b> Added in the PC Lone Star Lake rework. If you can't find it on Switch, your version doesn't have the rework yet.</div>`;
  const monster = f.cls.includes("M") ? `<div class="box warn"><b>👹 Monster fish.</b> Usually tied to a mission or event and often needs a special bait or lure (Monster Lures, Zombie Bait, Skull Bait, Voodoo Shells…). Check the waterway's Missions tab. Bring your strongest balanced gear.</div>`:"";
  sheet(`
    <div class="hero"><div class="big">${s.icon}</div><div><h2>${esc(f.name)}</h2><div class="sci">${esc(s.t)}</div></div></div>
    <div class="row">${f.cls.map(c=>`<span class="badge b-${c}">${CLS_LABEL[c]}</span>`).join("")}</div>
    ${availRow(f.pcOnly,f.verify)}
    <div class="actions">
      <button class="btn ${c?"done":"primary"}" id="tog">${c?"✓ Caught":"Mark as caught"}</button>
      <button class="btn ${t?"tgt":""}" id="tgt">${t?"★ Target":"☆ Target"}</button>
      <a class="btn" href="https://fishingplanetdb.wiki/fish/${f.id}" target="_blank" rel="noopener">Exact lures ↗</a>
    </div>
    ${plat}
    ${f.note?`<div class="box"><b>Tip:</b> ${esc(f.note)}</div>`:""}
    ${monster}
    <h3>Where</h3><div class="pills">${waters}${f.more?`<span class="pill">+ more waterways</span>`:""}</div>
    <h3>Optimal setup</h3>
    ${setupSpec(s)}
  `);
  $("#tog").onclick=()=>{toggleSet("caught",f.id); openFish(f.id);};
  $("#tgt").onclick=()=>{toggleSet("targets",f.id); openFish(f.id);};
  $("#sheet-body").querySelectorAll("[data-goto]").forEach(b=>b.onclick=()=>{ if(b.dataset.goto) openPlace(b.dataset.goto); });
}

/* ---------- PLACES ---------- */
function renderPlaces(){
  const list = WATERWAYS.filter(waterVisible).slice().sort((a,b)=>a.lvl-b.lvl);
  const lics = LICENSES.filter(l=>!(isSwitch() && l[0]==="Norway"));
  view.innerHTML = `
    <h2>Locations</h2>
    ${levelBar()}
    <p class="lead">${list.length} waterways${isSwitch()?" on Switch":""}, in unlock order. Tap one for its fish, license and tips.</p>
    <div class="list grid">${list.map(w=>{
      const fish=(w.fish||[]); const n=fish.filter(f=>state.caught.has(f.id)).length; const pct=fish.length?Math.round(n/fish.length*100):0;
      const lock=!unlocked(w.lvl);
      return `<div class="card ${w.plat==="pc"?"pcedge":""} ${lock?"lockcard":""}" role="button" tabindex="0" data-place="${w.id}">
        <div class="ic">${lock?"🔒":waterIcon(w)}</div>
        <div class="main"><div class="ttl">${esc(w.name)} ${platBadge(w.plat==="pc")}</div>
        <div class="sub">Lv ${w.lvl} · ${esc(w.region)} · ${w.type}</div>
        <div class="minibar"><i style="width:${pct}%"></i></div><div class="sub">${n}/${fish.length} species caught</div></div>
        <span class="chev">›</span></div>`;}).join("")}
    </div>
    <h3>Coming soon</h3>
    ${UPCOMING.map(u=>`<div class="box"><b>${esc(u.name)}, ${esc(u.region)}</b><p>${esc(u.note)}</p></div>`).join("")}
    <h3>Licenses (price per real day, credits)</h3>
    <p class="lead">Basic = no night fishing, no boats. Advanced = all fish + night fishing. Boats depend on the region.</p>
    <div class="tscroll"><table class="t"><thead><tr><th>Region</th><th>Basic</th><th>Advanced</th><th>Boats (Adv.)</th></tr></thead>
    <tbody>${lics.map(l=>`<tr><td>${esc(l[0])}${l[0]==="Norway"?' <span class="badge b-pc">🖥️ PC</span>':""}${l[0]==="Russia"?' <span class="badge">legacy</span>':""}</td><td>${l[1].toLocaleString()}</td><td>${l[2].toLocaleString()}</td><td>${l[3]?"✅ Yes":"❌ No"}</td></tr>`).join("")}</tbody></table></div>
    <p class="lead" style="margin-top:8px">"Russia" is still in the license list, but no current waterway uses it. It's left over from the removed Akhtuba River.</p>
    <p class="foot">Data updated ${DATA_UPDATED}.</p>`;
  view.querySelectorAll("[data-place]").forEach(b=>b.onclick=()=>openPlace(b.dataset.place));
  wireLevel(renderPlaces);
}
function openPlace(id){
  const w=WATERWAYS.find(x=>x.id===id); if(!w) return;
  const lic=LICENSES.find(l=>l[0]===w.lic);
  const fish=(w.fish||[]).slice().sort((a,b)=>a.name.localeCompare(b.name));
  const caughtN=fish.filter(f=>state.caught.has(f.id)).length;
  sheet(`
    <div class="hero"><div class="big">${waterIcon(w)}</div><div><h2>${esc(w.name)}</h2><div class="sci">${esc(w.region)} · ${w.type}</div></div></div>
    ${availRow(w.plat==="pc",false)}
    <div class="row"><span class="badge">${unlocked(w.lvl)?"Unlock":"🔒 Unlocks at"} Lv ${w.lvl}</span><span class="badge">Travel ${w.fare.toLocaleString()} cr</span></div>
    ${w.plat==="pc"?`<div class="box pc"><b>🖥️ Not on Switch yet.</b> Available on PC, PlayStation and Xbox. The devs say the Switch/Mobile update is still in progress.</div>`:""}
    <div class="box"><p>${esc(w.note)}</p></div>
    ${w.areas?`<h3>Fishing areas</h3><div class="pills">${w.areas.map(a=>`<span class="pill">${esc(a)}</span>`).join("")}</div>`:""}
    <h3>License: ${esc(w.lic)}</h3>
    ${lic?`<div class="spec"><dl><dt>Basic</dt><dd>${lic[1].toLocaleString()} cr/day — no night, no boats</dd><dt>Advanced</dt><dd>${lic[2].toLocaleString()} cr/day — night fishing ✅, boats ${lic[3]?"✅":"❌"}</dd></dl></div>`:""}
    <h3>Pro tips</h3><div class="box"><ul style="margin:0;padding-left:18px">${w.tips.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>
    <h3>Fish here (${fish.length}) · ${caughtN} caught</h3>
    <div class="minibar big"><i style="width:${fish.length?caughtN/fish.length*100:0}%"></i></div>
    <div class="list">${fish.map(fishCard).join("")}</div>
    <p class="lead" style="margin-top:8px">Fish found in many waterways may not all be listed here. The in-game local map shows the full list.</p>
  `);
  wireCards($("#sheet-body"), ()=>openPlace(id));
}

/* ---------- ITEMS ---------- */
function renderItems(){
  view.innerHTML = `
    <h2>Items</h2>
    <p class="lead">Every item type in the game: what it is, how to use it, and pro tips. Tap a category.</p>
    <input class="search" id="iq" type="search" placeholder="Search items (e.g. 'wire', 'boilie', 'popper')" autocomplete="off">
    <div id="itemwrap"></div>
    <div class="box">Individual rod/reel/lure models change with every patch, and there are thousands of them. Use these categories to pick the right <i>type</i>, then use the in-game shop filter (or <a href="https://fishingplanetdb.wiki/tackle/all" target="_blank" rel="noopener">fishingplanetdb.wiki/tackle</a>) to find the exact model for your level.</div>
    <p class="foot">Data updated ${DATA_UPDATED}.</p>`;
  const draw=(q="")=>{
    q=q.trim().toLowerCase();
    let hiddenN=0;
    const html = ITEM_CATS.map(cat=>{
      let body="", hits=0;
      if(cat.items==="LURES"){
        const all=LURES.map(l=>({l,pc:/Nordic|Baby Halibut/.test(l[0])}));
        hiddenN+=all.filter(x=>!showItem(x.pc)).length;
        const rows=all.filter(x=>showItem(x.pc)&&(!q||x.l.join(" ").toLowerCase().includes(q))); hits=rows.length;
        body = rows.map(({l,pc})=>`<div class="item ${pc?"pcitem":""}"><b>${esc(l[0])} ${platBadge(pc)}</b><div class="w">${esc(l[1])}</div><div>${esc(l[2].replace(" (PC for now)",""))}</div></div>`).join("");
      } else if(cat.items==="BAITS"){
        const all=BAITS.map(b=>({b,pc:NORWAY_BAITS.includes(b[0])}));
        hiddenN+=all.filter(x=>!showItem(x.pc)).length;
        const rows=all.filter(x=>showItem(x.pc)&&(!q||x.b.join(" ").toLowerCase().includes(q))); hits=rows.length;
        body = `<div class="tscroll"><table class="t"><thead><tr><th>Bait</th><th>Class → hook</th><th>Best for</th></tr></thead><tbody>${rows.map(({b,pc})=>`<tr class="${pc?"pcrow":""}"><td>${esc(b[0])} ${platBadge(pc)}</td><td>${esc(b[1])}<br><span style="color:var(--muted)">${hookFor(b[1])}</span></td><td>${esc(b[2].replace(" (Norway)",""))}</td></tr>`).join("")}</tbody></table></div>`;
      } else if(cat.items==="KEEPNETS"){
        const rows=KEEPNETS.filter(k=>!q||k.join(" ").toLowerCase().includes(q)||"keepnet stringer".includes(q)); hits=rows.length;
        body = `<div class="tscroll"><table class="t"><thead><tr><th>Name</th><th>Type</th><th>Capacity</th><th>Lv</th><th>Price</th></tr></thead><tbody>${rows.map(k=>`<tr class="${!unlocked(k[3])?"lockrow":""}"><td>${!unlocked(k[3])?"🔒 ":""}${esc(k[0])}</td><td>${k[1]}</td><td>${k[2]} kg</td><td>${k[3]}</td><td>${k[4]}</td></tr>`).join("")}</tbody></table></div><p class="lead" style="margin-top:8px">Best value: <b>FishHut S Plus</b> (14 kg for 20 BC) early on, <b>FishCabin M Plus</b> (70 kg at Lv 22), <b>FishFort S Plus</b> (120 kg at Lv 30). Before ocean trips, buy the biggest you can.</p>`;
      } else {
        const all=cat.items.map(i=>({i,pc:i.plat==="pc"}));
        hiddenN+=all.filter(x=>!showItem(x.pc)).length;
        const rows=all.filter(x=>showItem(x.pc)&&(!q||[x.i.n,x.i.w,x.i.h,x.i.t].join(" ").toLowerCase().includes(q))); hits=rows.length;
        body = rows.map(({i,pc})=>`<div class="item ${pc?"pcitem":""}"><b>${esc(i.n)} ${platBadge(pc)}</b><div class="w">${esc(pcText(i.w))}</div><div>${esc(pcText(i.h))}</div>${i.t&&!pc&&pcText(i.t)?`<div class="tip">💡 ${esc(pcText(i.t))}</div>`:""}${i.t&&pc&&state.plat!=="pc"?`<div class="tip pctip">🖥️ ${esc(i.t)}</div>`:""}</div>`).join("");
      }
      if(q && !hits && !cat.name.toLowerCase().includes(q)) return "";
      const n = Array.isArray(cat.items)? cat.items.filter(i=>showItem(i.plat==="pc")).length : cat.items==="LURES"? LURES.filter(l=>showItem(/Nordic|Baby Halibut/.test(l[0]))).length : cat.items==="BAITS"? BAITS.filter(b=>showItem(NORWAY_BAITS.includes(b[0]))).length : KEEPNETS.length;
      return `<details class="acc" ${q?"open":""}><summary><span>${cat.icon} ${esc(cat.name.replace(" (all 60)",""))} <span class="cnt">${n}</span></span></summary><div class="in">${cat.intro?`<p class="lead">${esc(cat.intro)}</p>`:""}${body}</div></details>`;
    }).join("") || `<div class="empty">Nothing found.</div>`;
    $("#itemwrap").innerHTML = (isSwitch()&&hiddenN? `<div class="box sw">🎮 ${hiddenN} PC-only items (Norway gear, Valkyrie, Torch Flashlights, Norway baits) are hidden in Switch mode.</div>`:"") + html;
  };
  $("#iq").oninput=e=>draw(e.target.value);
  draw();
}
function hookFor(c){
  c=c.toLowerCase();
  if(c.startsWith("xxl")) return "#8/0+";
  if(c.startsWith("x heavy")) return "#4/0–#7/0";
  if(c==="heavy") return "#1/0–#3/0";
  if(c.startsWith("med-heavy")||c.startsWith("medium-heavy")) return "#1–#4";
  if(c==="medium") return "#4–#8";
  if(c.startsWith("med-light")||c.startsWith("medium-light")) return "#8–#10";
  return "#10–#16";
}

/* ---------- SETUPS ---------- */
function renderSetups(){
  const keys=Object.keys(SETUPS).filter(k=>k==="monster"||FISH.some(f=>f.setup===k&&fishVisible(f)));
  view.innerHTML = `
    <h2>Setups</h2>
    <p class="lead">${keys.length} proven builds. Every fish uses one of these. Tap a build to see it and the fish it covers.</p>
    <div class="list grid">${keys.map(k=>{const s=SETUPS[k]; const fish=FISH.filter(f=>f.setup===k&&fishVisible(f)); const pc=fish.length>0&&fish.every(f=>f.pcOnly);
      return `<div class="card ${pc?"pcedge":""}" role="button" tabindex="0" data-setup="${k}"><div class="ic">${s.icon}</div><div class="main"><div class="ttl">${esc(s.t.replace(" — Norway",""))} ${platBadge(pc)}</div><div class="sub">${fish.length} fish · ${esc(s.rod)}</div></div><span class="chev">›</span></div>`;}).join("")}</div>
    ${isSwitch()?`<div class="box sw">🎮 The Norway cold-water setup is hidden — none of its fish are on Switch yet.</div>`:`<div class="box"><b>PC vs Switch:</b> setups are the same on both. Norway-only gear (AquaVolt electric reels, Njörinvik, Tungsten) and level 101+ items are PC/PS/Xbox only for now.</div>`}`;
  view.querySelectorAll("[data-setup]").forEach(b=>b.onclick=()=>openSetup(b.dataset.setup));
}
function openSetup(k){
  const s=SETUPS[k]; const fish=FISH.filter(f=>f.setup===k&&fishVisible(f));
  sheet(`<div class="hero"><div class="big">${s.icon}</div><div><h2>${esc(s.t.replace(" — Norway",""))}</h2><div class="sci">${fish.length} species</div></div></div>
    ${setupSpec(s)}
    <h3>Fish that use this setup</h3><div class="list">${fish.map(fishCard).join("")}</div>`);
  wireCards($("#sheet-body"), ()=>openSetup(k));
}

/* ---------- PLATFORM ---------- */
function renderPlatform(){
  const S={confirmed:`<span class="badge b-ok">Confirmed</span>`,likely:`<span class="badge b-warn">Likely</span>`,verify:`<span class="badge b-warn">Check in-game</span>`};
  const pcOnlyFish=FISH.filter(f=>f.pcOnly);
  const pcItems=[...ITEM_CATS.flatMap(c=>Array.isArray(c.items)?c.items.filter(i=>i.plat==="pc").map(i=>i.n):[]), "Nordic Pilkers","Baby Halibuts", ...NORWAY_BAITS.map(b=>b+" (bait)")];
  const verifyFish=FISH.filter(f=>f.verify);
  view.innerHTML = `
    <h2>PC vs Switch</h2>
    <div class="vs">
      <div class="vscol pc"><div class="vsh">🖥️ PC</div><div class="vsn">27</div><div class="vsl">waterways</div><div class="vsn">${FISH.length}</div><div class="vsl">fish</div><div class="vsn">110</div><div class="vsl">level cap</div></div>
      <div class="vscol sw"><div class="vsh">🎮 Switch</div><div class="vsn">26</div><div class="vsl">waterways</div><div class="vsn">${FISH.length-pcOnlyFish.length}</div><div class="vsl">fish</div><div class="vsn">100*</div><div class="vsl">level cap</div></div>
    </div>
    <p class="lead">*Likely. Switch is the same game, but it gets updates <b>later</b>. Right now PC has Norway (Skårland Fjord) with ${pcOnlyFish.length} species (incl. 2 monsters), the level-110 cap and the gear that came with it.</p>

    <h3>🎮 What's different on Switch</h3>
    <div class="box sw"><b>Switch-only:</b> no exclusive fish, waterways or gear. What's unique to Switch is touch-screen controls, handheld/tabletop modes, and platform gifts like the 2026 <b>Fishing Celebration Box</b> (also on Mobile). Saves are on Fishing Planet's servers — Nintendo cloud saves aren't supported.</div>
    ${verifyFish.length?`<div class="box warn"><b>Check on your Switch:</b> ${verifyFish.map(f=>esc(f.name)).join(" and ")} came with the PC Lone Star Lake rework. If they're missing on Switch, the rework hasn't arrived yet.</div>`:""}

    <h3>All differences</h3>
    <p class="lead"><b>Confirmed</b> = official sources. <b>Likely</b> = follows from confirmed facts. <b>Check in-game</b> = not documented yet.</p>
    ${PLATFORM_DIFFS.map(d=>`<div class="diff"><h4>${esc(d.topic)} ${S[d.s]}</h4>
      <div class="cols"><div class="col pc"><strong>🖥️ PC ${d.only==="pc"?"· PC ONLY":""}</strong>${esc(d.pc)}</div><div class="col sw"><strong>🎮 Switch</strong>${esc(d.sw)}</div></div></div>`).join("")}

    <h3>🖥️ Not on Switch yet</h3>
    <details class="acc"><summary><span>Items <span class="cnt">${pcItems.length}</span></span></summary><div class="in"><div class="pills">${pcItems.map(n=>`<span class="pill">${esc(n)}</span>`).join("")}</div></div></details>
    <details class="acc"><summary><span>Fish <span class="cnt">${pcOnlyFish.length}</span></span></summary><div class="in"><div class="list">${pcOnlyFish.map(fishCard).join("")}</div></div></details>
    <p class="foot">Data updated ${DATA_UPDATED}. When Norway reaches Switch, the PC-only labels will be removed in an update.</p>`;
  wireCards(view, renderPlatform);
}

/* ---------- GUIDE ---------- */
function renderGuide(){
  view.innerHTML = `
    <h2>Guide</h2>
    <p class="lead">What the game doesn't explain well. Tap a topic.</p>
    ${GUIDE.map((g,i)=>`<details class="acc" ${i===0?"open":""}><summary>${esc(g.t)}</summary><div class="in">${pcText(g.b)}</div></details>`).join("")}
    <h3>Your progress</h3>
    <div class="box"><p>Caught fish, targets and your level are saved on this device.</p>
    <div class="actions"><button class="btn" id="exp">Export progress</button><button class="btn" id="imp">Import progress</button><button class="btn" id="rst">Reset</button></div></div>
    <p class="foot">${window.APP_BUILD?`App build ${window.APP_BUILD} · `:""}Unofficial fan guide. Not affiliated with Fishing Planet LLC. Sources: fishingplanetdb.wiki, official Fishing Planet news, Nintendo eShop. Data updated ${DATA_UPDATED}.</p>`;
  $("#exp").onclick=()=>{ const t=JSON.stringify({caught:[...state.caught],targets:[...state.targets],level:state.level}); if(navigator.clipboard) navigator.clipboard.writeText(t).then(()=>msg("Copied! Paste it somewhere safe.")).catch(()=>prompt("Copy this:",t)); else prompt("Copy this:",t); };
  $("#imp").onclick=()=>{ const t=prompt("Paste exported progress:"); if(!t) return; try{ let d=JSON.parse(t); if(Array.isArray(d)) d={caught:d}; state.caught=new Set(d.caught||[]); state.targets=new Set(d.targets||[]); if(d.level) state.level=d.level; store.set("caught",[...state.caught]); store.set("targets",[...state.targets]); store.set("level",state.level); updateProgress(); msg("Imported "+state.caught.size+" caught fish."); }catch(e){ msg("That didn't look right."); } };
  $("#rst").onclick=()=>{ if(confirm("Clear caught fish, targets and level?")){ state.caught=new Set(); state.targets=new Set(); state.level=null; ["caught","targets"].forEach(k=>store.set(k,[])); store.set("level",null); updateProgress(); } };
}
function msg(m){ sheet(`<h2>Done</h2><p>${esc(m)}</p>`); }

/* ---------- sheet ---------- */
const sheetEl=$("#sheet");
function sheet(html){ $("#sheet-body").innerHTML=html; sheetEl.hidden=false; $(".sheet-panel").scrollTop=0; document.body.style.overflow="hidden"; }
function closeSheet(){ sheetEl.hidden=true; document.body.style.overflow=""; render(); }
sheetEl.addEventListener("click",e=>{ if(e.target.hasAttribute("data-close")) closeSheet(); });
document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&!sheetEl.hidden) closeSheet(); if(e.key==="Enter"&&e.target.matches(".card[role=button]")) e.target.click(); });

/* ---------- update check (APK) ---------- */
function checkUpdate(){
  if(!window.APP_BUILD || !window.fetch) return;
  fetch("https://api.github.com/repos/SirBigSad/fishing-planet-guide/releases/latest").then(r=>r.ok?r.json():null).then(d=>{
    if(!d||!d.tag_name) return;
    const n=parseInt(String(d.tag_name).split(".").pop(),10);
    if(n>window.APP_BUILD){
      const a=(d.assets||[]).find(x=>/\.apk$/.test(x.name));
      const bar=$("#updbar");
      bar.innerHTML=`⬆️ New version available (build ${n}). <a href="${a?a.browser_download_url:d.html_url}">Download</a>`;
      bar.hidden=false;
    }
  }).catch(()=>{});
}

/* ---------- boot ---------- */
setPlat(state.plat);
setTab(state.tab);
checkUpdate();
if("serviceWorker" in navigator && location.protocol==="https:"){ navigator.serviceWorker.register("sw.js").catch(()=>{}); }
})();
