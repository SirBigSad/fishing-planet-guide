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
  trophy: new Set(store.get("trophy",[])),
  unique: new Set(store.get("unique",[])),
  targets: new Set(store.get("targets",[])),
  level: store.get("level",null),
  sort: store.get("sort","az"),
  q:"", water:"", cls:"", view:"all",
  itemView: store.get("itemView","catalog"), iq:"", ifam:"", ilt:"", imine:false, isort:"lvl", ifish:"", ishow:60, guideView: store.get("guideView","road")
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
  const tr = avail.filter(f=>f.cls.includes("T")), un = avail.filter(f=>f.cls.includes("U"));
  const nt = tr.filter(f=>state.trophy.has(f.id)).length, nu = un.filter(f=>state.unique.has(f.id)).length;
  $("#progress").textContent = `🐟 ${n}/${avail.length} · 🏆 ${nt}/${tr.length} · 💎 ${nu}/${un.length}${state.level?` · Lv ${state.level}`:""}`;
  $("#progbar").style.width = (avail.length? (n/avail.length*100):0)+"%";
}

/* ---------- mode banner + theme ---------- */
function updateBanner(){
  document.body.dataset.plat = state.plat;
  const hdr=$(".top"); if(hdr) $("#modebar").style.top = hdr.offsetHeight+"px";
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
  ({fish:renderFish, places:renderPlaces, items:()=>state.itemView==="guide"?renderItemGuide():renderCatalog(), setups:renderSetups, platform:renderPlatform, guide:()=>state.guideView==="tips"?renderGuide():state.guideView==="missions"?renderMissions():renderRoadmap()}[state.tab]||renderFish)();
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
  const views = [["all","All"],["todo","Not caught"],["done","Caught"],["needT","🏆 Need trophy"],["needU","💎 Need unique"],["targets","★ Targets"]];
  if(state.level!=null) views.splice(1,0,["reach","My level"]);
  if(state.plat!=="switch") views.push(["pconly","🖥️ PC only"]);
  if(state.view==="reach" && state.level==null) state.view="all";
  if(state.view==="pconly" && isSwitch()) state.view="all";
  view.innerHTML = `
    <h2>Fish</h2>
    ${levelBar()}
    <div class="unitrow"><span>Units:</span><button class="chip ${state.units==="imperial"?"on":""}" data-units="imperial">lb / oz / ft</button><button class="chip ${state.units!=="imperial"?"on":""}" data-units="metric">kg / g / m</button></div>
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
  wireLevel(renderFish); wireUnits();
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
    if(v==="needT" && (!f.cls.includes("T") || state.trophy.has(f.id))) return false;
    if(v==="needU" && (!f.cls.includes("U") || state.unique.has(f.id))) return false;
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
    <div class="main"><div class="ttl">${t?'<span class="star">★</span>':""}${esc(f.name)} ${f.cls.includes("M")?'<span class="badge b-M">Monster</span>':""} ${platBadge(f.pcOnly,f.verify)}</div>
    ${classToggles(f)}
    <div class="sub">${locked?"🔒 ":""}Lv ${f.minLvl} · ${esc(waters.join(", "))}${f.more?" +more":""}</div>
    <div class="sub bait">🪝 ${esc(s.bait.filter(b=>showItem(PC_ITEM_RE.test(b)))[0]||"")}${s.lures[0]&&s.lures[0]!=="—"?" · "+esc(s.lures[0]):""}</div></div>
    <button class="check ${c?"on":""}" data-check="${f.id}" aria-label="${c?"Caught":"Mark caught"}">${c?"✓":""}</button>
  </div>`;
}
function classToggles(f){
  const out=[];
  if(f.cls.includes("T")){ const on=state.trophy.has(f.id); out.push(`<button class="ctog t ${on?"on":""}" data-ctog="trophy" data-id="${f.id}" aria-pressed="${on}" aria-label="Trophy caught">${on?"✓":"＋"} 🏆 Trophy</button>`); }
  if(f.cls.includes("U")){ const on=state.unique.has(f.id); out.push(`<button class="ctog u ${on?"on":""}" data-ctog="unique" data-id="${f.id}" aria-pressed="${on}" aria-label="Unique caught">${on?"✓":"＋"} 💎 Unique</button>`); }
  return out.length? `<div class="ctogs">${out.join("")}</div>` : "";
}
function toggleClass(kind,id){
  toggleSet(kind,id);
  if(state[kind].has(id) && !state.caught.has(id)){ state.caught.add(id); store.set("caught",[...state.caught]); updateProgress(); }
}
function wireCards(root, redraw){
  root.querySelectorAll("[data-fish]").forEach(b=>b.onclick=()=>openFish(b.dataset.fish));
  root.querySelectorAll("[data-ctog]").forEach(b=>b.onclick=e=>{e.stopPropagation(); toggleClass(b.dataset.ctog,b.dataset.id); redraw();});
  root.querySelectorAll("[data-check]").forEach(b=>b.onclick=e=>{e.stopPropagation(); toggleSet("caught",b.dataset.check); redraw();});
}
function toggleSet(key,id){
  const s=state[key]; s.has(id)? s.delete(id) : s.add(id);
  store.set(key,[...s]); updateProgress();
}

function availRow(isPc, verify){
  const sw = isPc? `<span class="av no">🎮 Switch ✕ not yet</span>` : verify? `<span class="av maybe">🎮 Switch ~ differs / needs rework update</span>` : `<span class="av yes">🎮 Switch ✓</span>`;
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
      ${f.cls.includes("T")?`<button class="btn ctogbig t ${state.trophy.has(f.id)?"on":""}" data-cls2="trophy">${state.trophy.has(f.id)?"✓ 🏆 Trophy caught":"🏆 Mark trophy"}</button>`:""}
      ${f.cls.includes("U")?`<button class="btn ctogbig u ${state.unique.has(f.id)?"on":""}" data-cls2="unique">${state.unique.has(f.id)?"✓ 💎 Unique caught":"💎 Mark unique"}</button>`:""}
      <button class="btn ${t?"tgt":""}" id="tgt">${t?"★ Target":"☆ Target"}</button>
      <a class="btn" href="https://fishingplanetdb.wiki/fish/${f.id}" target="_blank" rel="noopener">Exact lures ↗</a>
    </div>
    ${plat}
    ${f.note?`<div class="box"><b>Tip:</b> ${esc(f.note)}</div>`:""}
    ${monster}
    <h3>Where</h3><div class="pills">${waters}${f.more?`<span class="pill">+ more waterways</span>`:""}</div>
    <h3>Optimal setup</h3>
    ${setupSpec(s)}
    ${fishTackle(f)}
  `);
  if($("#alltackle")) $("#alltackle").onclick=()=>{ state.ifish=f.name; state.ifam=""; state.iq=""; state.itemView="catalog"; sheetEl.hidden=true; document.body.style.overflow=""; setTab("items"); };
  $("#sheet-body").querySelectorAll("[data-itemgo]").forEach(b=>b.onclick=()=>openItem(b.dataset.itemgo));
  $("#tog").onclick=()=>{toggleSet("caught",f.id); openFish(f.id);};
  $("#tgt").onclick=()=>{toggleSet("targets",f.id); openFish(f.id);};
  $("#sheet-body").querySelectorAll("[data-cls2]").forEach(b=>b.onclick=()=>{toggleClass(b.dataset.cls2,f.id); openFish(f.id);});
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


/* ---------- ITEM CATALOG (auto-refreshed daily) ---------- */
let CAT=null;
const FAM = {lure:["Lures","🐠"],bait:["Baits","🪱"],boilie:["Boilies & pellets","⚪"],"boilie-pellet":["Boilies & pellets","⚪"],hook:["Hooks","🪝"],sinker:["Sinkers","⚓"],jighead:["Jigheads","🔩"],keepnet:["Keepnets","🧺"],addon:["Addons","🔦"]};
const famName = f => (FAM[f]||[f?f[0].toUpperCase()+f.slice(1):"Other"])[0];
const famIcon = f => (FAM[f]||[0,"📦"])[1];
const PC_BRAND = /Nordic|Baby Halibut|Njörinvik|Njorinvik|AquaVolt|Tungsten/i;
const FISH_BY_NAME = Object.fromEntries(FISH.map(f=>[f.name.toLowerCase(),f]));
function prepCatalog(d0,g){
  if((!d0||!d0.items)&&(!g||!g.pages)) return null;
  const d={updated:d0&&d0.updated, gearUpdated:g&&g.updated, fish:(d0&&d0.fish)||[], items:[...((d0&&d0.items)||[]), ...flattenGear(g)], raw:{items:d0,gear:g}};
  const names=d.fish||[];
  d.items.forEach(o=>{
    o.fishN = (o.x||[]).map(i=>names[i]).filter(Boolean);
    const lv = o.l ?? o.bl ?? null; o.lv = lv; o.event = (o.c==null && o.b==null);
    const known = o.fishN.map(n=>FISH_BY_NAME[n.toLowerCase()]).filter(Boolean);
    o.pc = (lv||0)>100 || PC_BRAND.test(o.n||"") || (known.length>0 && known.every(f=>f.pcOnly));
    o.price = o.c!=null? o.c : (o.b!=null? o.b*1000 : 1e12);
    o.hay = [o.n,o.s,o.lt,o.f,famName(o.f),(o.sp&&Object.values(o.sp).join(" ")),o.g,(o.t||[]).join(" ")].join(" ").toLowerCase();
  });
  const rev={};
  d.items.forEach(o=>o.fishN.forEach(n=>{const k=n.toLowerCase(); (rev[k]=rev[k]||[]).push(o);}));
  d.byFish=rev;
  return d;
}
function loadCatalog(){
  const pick=(key,bundled)=>{ let local=null; try{ local=JSON.parse(localStorage.getItem(key)||"null"); }catch(e){} return (local && (!bundled || String(local.updated)>String(bundled.updated)))? local : bundled; };
  CAT=prepCatalog(pick("fpg_items",window.ITEMS_DATA||null), pick("fpg_gear",window.GEAR_DATA||null));
  refreshCatalog(false);
}
function refreshCatalog(force){
  const last=store.get("itemsChecked",0);
  if(!force && CAT && Date.now()-last < 6*3600e3) return;
  if(!window.fetch) return;
  const RAW="https://raw.githubusercontent.com/SirBigSad/fishing-planet-guide/main/";
  const get=f=>fetch(RAW+f+"?t="+Date.now()).then(r=>r.ok?r.json():null).catch(()=>null);
  Promise.all([get("items.json"),get("gear.json")]).then(([d,g])=>{
    if(!d&&!g) throw new Error("offline");
    store.set("itemsChecked",Date.now());
    const cur=CAT&&CAT.raw||{};
    const newer=(x,c)=>x&&(!c||String(x.updated)>String(c.updated));
    const nd=newer(d,cur.items), ng=newer(g,cur.gear);
    if(!nd&&!ng){ if(force) msg("Item data is already up to date ("+(CAT&&CAT.updated)+")."); return; }
    if(nd) try{ localStorage.setItem("fpg_items", JSON.stringify(d)); }catch(e){}
    if(ng) try{ localStorage.setItem("fpg_gear", JSON.stringify(g)); }catch(e){}
    CAT=prepCatalog(nd?d:cur.items, ng?g:cur.gear);
    if(force) msg("Updated to "+CAT.items.length.toLocaleString()+" items.");
    if(sheetEl.hidden && (state.tab==="items")) render();
  }).catch(()=>{ if(force) msg("Couldn't reach GitHub. You're offline or GitHub is down, so the app is using the saved data."); });
}
function itemTabs(){
  return `<div class="seg2"><button class="${state.itemView!=="guide"?"on":""}" data-iv="catalog">📦 All items${CAT?` (${CAT.items.filter(o=>showItem(o.pc)).length.toLocaleString()})`:""}</button><button class="${state.itemView==="guide"?"on":""}" data-iv="guide">📘 How items work</button></div>`;
}
function wireItemTabs(){ view.querySelectorAll("[data-iv]").forEach(b=>b.onclick=()=>{state.itemView=b.dataset.iv; store.set("itemView",state.itemView); render();}); }

function renderCatalog(){
  if(!CAT){ view.innerHTML=`<h2>Items</h2>${itemTabs()}<div class="box">The full item list hasn't downloaded yet. Connect to the internet and tap Refresh.</div><button class="btn primary" id="iref">Refresh now</button>`; wireItemTabs(); $("#iref").onclick=()=>refreshCatalog(true); return; }
  const ORDER=["rod","reel","line","leader","lure","bait","boilie-pellet","groundbait","hook","jighead","sinker","keepnet","addon"];
  const fams=[...new Set(CAT.items.map(o=>o.f))].sort((a,b)=>((ORDER.indexOf(a)+99)%99)-((ORDER.indexOf(b)+99)%99));
  const lts=[...new Set(CAT.items.filter(o=>o.f==="lure"&&o.lt).map(o=>o.lt))].sort();
  const n=CAT.items.filter(o=>showItem(o.pc)).length.toLocaleString();
  view.innerHTML = `
    <h2>Items</h2>${itemTabs()}
    <input class="search" id="ciq" type="search" placeholder="Search ${n} items, e.g. 'spinner 7 g', 'boilie', 'catfish'" value="${esc(state.iq)}" autocomplete="off">
    ${state.ifish?`<div class="box">Showing tackle that catches <b>${esc(state.ifish)}</b> <button class="btn" id="clrfish" style="padding:4px 10px;margin-left:6px">✕ Clear</button></div>`:""}
    <div class="chips">
      <button class="chip ${!state.ifam?"on":""}" data-fam="">All</button>
      ${fams.map(f=>`<button class="chip ${state.ifam===f?"on":""}" data-fam="${esc(f)}">${famIcon(f)} ${esc(famName(f))}</button>`).join("")}
    </div>
    <div class="chips">
      ${state.ifam==="lure"?`<select class="chip ${state.ilt?"on":""}" id="ilt"><option value="">All lure types</option>${lts.map(t=>`<option ${state.ilt===t?"selected":""}>${esc(t)}</option>`).join("")}</select>`:""}
      <select class="chip" id="isort"><option value="lvl" ${state.isort==="lvl"?"selected":""}>By level</option><option value="name" ${state.isort==="name"?"selected":""}>A–Z</option><option value="price" ${state.isort==="price"?"selected":""}>Cheapest</option></select>
      ${state.level!=null?`<button class="chip ${state.imine?"on":""}" id="imine">My level (${state.level})</button>`:""}
    </div>
    <div class="count" id="icount"></div>
    <div class="list" id="ilist"></div>
    <div class="actions"><button class="btn" id="imore" hidden>Show more</button></div>
    <div class="box small">📡 Refreshes automatically every day. Tackle comes from fishingplanetdb.wiki (updated <b>${esc(CAT.updated||"—")}</b>), and rods, reels, lines, leaders and groundbait come from the official Fishing Planet wiki (updated <b>${esc(CAT.gearUpdated||"—")}</b>). <button class="btn" id="iref" style="padding:4px 10px">Refresh now</button><br>Floats, feeders and boats aren't listed model by model anywhere. See <b>How items work</b> for those.</div>`;
  wireItemTabs();
  const q=$("#ciq"); q.oninput=()=>{state.iq=q.value; state.ishow=60; drawCatalog();};
  view.querySelectorAll("[data-fam]").forEach(b=>b.onclick=()=>{state.ifam=b.dataset.fam; state.ilt=""; state.ishow=60; renderCatalog();});
  if($("#ilt")) $("#ilt").onchange=e=>{state.ilt=e.target.value; state.ishow=60; drawCatalog();};
  $("#isort").onchange=e=>{state.isort=e.target.value; drawCatalog();};
  if($("#imine")) $("#imine").onclick=()=>{state.imine=!state.imine; renderCatalog();};
  if($("#clrfish")) $("#clrfish").onclick=()=>{state.ifish=""; renderCatalog();};
  $("#iref").onclick=()=>refreshCatalog(true);
  $("#imore").onclick=()=>{state.ishow+=100; drawCatalog();};
  drawCatalog();
}
function catalogFiltered(){
  const words=state.iq.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const fishSet = state.ifish? new Set((CAT.byFish[state.ifish.toLowerCase()]||[]).map(o=>o.i)) : null;
  let list=CAT.items.filter(o=>{
    if(!showItem(o.pc)) return false;
    if(state.ifam && o.f!==state.ifam) return false;
    if(state.ilt && o.lt!==state.ilt) return false;
    if(state.imine && state.level!=null && o.lv!=null && o.lv>state.level) return false;
    if(fishSet && !fishSet.has(o.i)) return false;
    return words.every(w=>o.hay.includes(w));
  });
  const s=state.isort;
  const L=o=>o.lv==null?999:o.lv;
  list.sort(s==="name"?(a,b)=>a.n.localeCompare(b.n):s==="price"?(a,b)=>a.price-b.price||L(a)-L(b):(a,b)=>L(a)-L(b)||a.n.localeCompare(b.n));
  return list;
}
const priceTxt = o => o.c!=null? `${o.c.toLocaleString()} cr` : o.b!=null? `${o.b} BC${o.src==="wiki"?" (special edition)":""}` : (o.g? `🎁 ${o.g}` : (o.src==="wiki"?"Price not listed":"🎁 Not sold"));
const lvTxt = o => o.lv==null? "Any level" : `Lv ${o.lv}`;
function itemCard(o){
  const lock = state.level!=null && o.lv!=null && o.lv>state.level;
  const tags=[];
  if(o.pc) tags.push(platBadge(true));
  if(o.sw) tags.push(`<span class="badge">🌊 Salt</span>`);
  if(o.bb) tags.push(`<span class="badge">Barbless</span>`);
  (o.t||[]).forEach(t=>tags.push(`<span class="badge">${esc(t)}</span>`));
  return `<div class="card ${o.pc?"pcedge":""}" role="button" tabindex="0" data-item="${esc(o.i)}">
    <div class="ic">${famIcon(o.f)}</div>
    <div class="main"><div class="ttl">${esc(o.n)} ${tags.join("")}</div>
    <div class="sub">${esc(o.s||o.lt||famName(o.f))}${o.lw?` · line ${o.lw[0]}–${o.lw[1]} kg`:""}${o.drag?` · drag ${o.drag} kg`:""}${o.test&&o.f!=="rod"?` · test ${o.test} kg`:""}</div>
    <div class="sub">${lock?"🔒 ":""}${lvTxt(o)} · ${priceTxt(o)}${o.lt?` · ${esc(o.lt)}`:""}${o.bu?` · ${esc(o.bu)}`:""}</div></div>
    <span class="chev">›</span></div>`;
}
function drawCatalog(){
  const list=catalogFiltered();
  $("#icount").textContent=`${list.length.toLocaleString()} items`;
  $("#ilist").innerHTML = list.length? list.slice(0,state.ishow).map(itemCard).join("") : `<div class="empty">No items match.</div>`;
  $("#imore").hidden = list.length<=state.ishow;
  $("#imore").textContent = `Show more (${(list.length-state.ishow).toLocaleString()} left)`;
  $("#ilist").querySelectorAll("[data-item]").forEach(b=>b.onclick=()=>openItem(b.dataset.item));
}
function lureInfo(lt){
  if(!lt) return null; const k=lt.toLowerCase().replace(/s$/,"");
  return LURES.find(l=>l[0].toLowerCase().replace(/s$/,"")===k) || LURES.find(l=>{const m=l[0].toLowerCase().replace(/s$/,""); return m.includes(k)||k.includes(m);});
}
function rodFor(w,salt){
  if(salt||w>100) return `At ${w} g, use a heavy saltwater, jigging or trolling rod with a saltwater reel.`;
  if(w<=7) return `At ${w} g, use an ultralight/light spinning rod (casting weight about 1–10 g) with 2–4 kg line.`;
  if(w<=21) return `At ${w} g, use a medium spinning rod (about 7–28 g) with 4–9 kg line or braid.`;
  if(w<=42) return `At ${w} g, use a medium-heavy spinning or casting rod (about 15–50 g) with 9–14 kg braid.`;
  return `At ${w} g, use a heavy casting rod (about 40–150 g) with 18+ kg braid.`;
}
function termItem(name){ const c=ITEM_CATS.find(c=>c.id==="terminal"); return c.items.find(i=>i.n.toLowerCase().includes(name)); }
function itemUse(o){
  if(o.src==="wiki") return gearUse(o);
  const n=(o.n||"").toLowerCase(), sp=o.sp||{};
  if(o.f==="lure"){
    const l=lureInfo(o.lt); const w=o.w||parseFloat(sp.Weight)||null;
    const hk=(o.n||"").match(/#\s*(\d+(?:\/0)?)/);
    const parts=[];
    if(l) parts.push(l[2].replace(/\.?$/,"."));
    if(w) parts.push(rodFor(w, o.sw));
    if(o.bu==="Floating") parts.push("Floating: it rises when you pause, so pauses keep it out of weeds and snags.");
    if(o.bu==="Sinking") parts.push("Sinking: let it sink to the depth you want before you retrieve (count it down).");
    if(sp.Depth) parts.push(`Dives to about ${sp.Depth}, so fish it where the water is a bit deeper than that.`);
    if(hk) parts.push(`Hook #${hk[1]}${o.bb?" (barbless: keep steady pressure or the fish can shake free)":""}.`);
    if(/saltwater|ocean/i.test(o.lt||"")||o.sw) parts.push("Saltwater lure: use it with saltwater rods and reels.");
    return {what:(l?l[1]:"Artificial lure.")+(o.lt?` Type: ${o.lt}.`:""), how:parts.join(" ")||"Use with a spinning or casting rod that matches the lure's weight."};
  }
  if(o.f==="bait"){ const cls=sp.Weight||(o.s||"").split(",")[0]; return {what:`${sp["Bait type"]||"Natural bait"}${cls?` (${cls} class)`:""}.`, how:`Put it on a ${hookFor(cls||"light")} hook${(o.t||[]).includes("live bait")?". It's live bait, so a float or free-line rig works best for predators":""}.${sp["Target fish"]?" Targets: "+sp["Target fish"]+".":""}`}; }
  if(/boilie|pellet/.test(o.f||"")||/boilie|pellet/.test(n)){ const pop=/pop-?up/.test(n); return {what:`${pop?"Pop-up (floating)":"Sinking"} ${/pellet/.test(n)?"pellet":"boilie"} for carp fishing.`, how:`Fish it on a hair rig with a carp or feeder rod on a rod stand. ${pop?"Pop-ups float above weed and silt so carp can see them.":"Sinking baits sit on clean, hard bottom."} Bigger sizes pick out bigger carp.`}; }
  if(o.f==="hook"){ const m=n.match(/#\s*(\d+(?:\/0)?)/); return {what:`Hook${m?" size #"+m[1]:""} for natural baits.`, how:"Smaller number = smaller hook (#16 tiny → #1), then 1/0 → 12/0 get bigger. Match it to the bait's weight class: Light #10–16, Medium #4–8, Heavy 1/0–3/0, X Heavy 4/0–7/0."}; }
  if(o.f==="jighead"){ const t=termItem("jighead"); return {what:t.w, how:t.h}; }
  if(o.f==="sinker"){ const key=/bullet/.test(n)?"bullet":/drop/.test(n)?"drop":/head starter/.test(n)?"head starter":/skirt/.test(n)?"trolling skirt":"drop"; const t=termItem(key)||termItem("drop"); return {what:t.w, how:t.h}; }
  if(o.f==="keepnet"){ return {what:`${/stringer/.test(n)?"Stringer":"Keepnet"} that holds ${o.cap||sp.Capacity||"?"}${o.cap?" kg":""} of fish.`, how:"Holds your catch until you sell it. When it's full you have to release fish, so buy the biggest you can afford before trophy and ocean trips."}; }
  if(o.f==="addon"){ return {what:"Rod addon.", how:"Equip it from your inventory. Torch flashlights help you see at night."}; }
  return {what:famName(o.f), how:"See the item's specifications below."};
}
function openItem(id){
  if(!CAT) return;
  const o=CAT.items.find(x=>x.i===id); if(!o) return;
  const u=itemUse(o); const sp=o.sp||{};
  const fish=o.fishN.map(n=>({n,f:FISH_BY_NAME[n.toLowerCase()]})).filter(x=>!x.f||fishVisible(x.f));
  const lock = state.level!=null && o.lv!=null && o.lv>state.level;
  sheet(`
    <div class="hero"><div class="big">${famIcon(o.f)}</div><div><h2>${esc(o.n)}</h2><div class="sci">${esc(o.s||famName(o.f))}</div></div></div>
    ${availRow(o.pc,false)}
    <div class="row"><span class="badge">${lock?"🔒 ":""}${o.lv==null?"Any level":"Level "+o.lv}</span><span class="badge b-U">${priceTxt(o)}</span>${o.g&&!o.event?`<span class="badge b-warn">How to get: ${esc(o.g)}</span>`:""}${o.lt?`<span class="badge">${esc(o.lt)}</span>`:""}</div>
    ${o.pc?`<div class="box pc">🖥️ <b>PC only right now</b>${o.lv>100?" (needs level 101+, which Switch can't reach yet)":""}.</div>`:""}
    <h3>What it is</h3><div class="box"><p>${esc(u.what)}</p></div>
    <h3>How to use it</h3><div class="box"><p>${esc(u.how)}</p></div>
    ${Object.keys(sp).length?`<h3>Specifications</h3><div class="spec"><dl>${Object.entries(sp).map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl></div>`:""}
    ${o.tech&&o.tech.length?`<details class="acc"><summary>Technologies (${o.tech.length})</summary><div class="in"><ul>${o.tech.map(t=>`<li>${esc(t)}…</li>`).join("")}</ul></div></details>`:""}
    ${setupMatches(o)}
    ${fish.length?`<h3>Fish it catches (${fish.length})</h3><div class="pills">${fish.map(x=>x.f?`<button class="pill" data-fishgo="${x.f.id}">${esc(x.n)}${x.f.pcOnly?" · 🖥️":""}</button>`:`<span class="pill">${esc(x.n)}</span>`).join("")}</div>`:""}
    <div class="actions">${o.src==="wiki"?`<a class="btn" href="https://wiki.fishingplanet.com/wiki/${encodeURIComponent((o.wiki||"").replace(/ /g,"_"))}" target="_blank" rel="noopener">Official wiki ↗</a>`:`<a class="btn" href="https://fishingplanetdb.wiki${esc(o.h||"")}" target="_blank" rel="noopener">View on fishingplanetdb ↗</a>`}</div>
  `);
  $("#sheet-body").querySelectorAll("[data-fishgo]").forEach(b=>b.onclick=()=>openFish(b.dataset.fishgo));
  $("#sheet-body").querySelectorAll("[data-itemgo]").forEach(b=>b.onclick=()=>openItem(b.dataset.itemgo));
}
function fishTackle(f){
  if(!CAT) return "";
  const all=(CAT.byFish[f.name.toLowerCase()]||[]).filter(o=>showItem(o.pc));
  if(!all.length) return "";
  const lv=state.level;
  const shop=all.filter(o=>!o.event&&o.lv!=null);
  const base=shop.length?shop:all;
  const ok=base.filter(o=>lv==null||o.lv==null||o.lv<=lv);
  const pick=(ok.length?ok:base).slice().sort((a,b)=>lv!=null? (b.lv||0)-(a.lv||0) : (a.lv||0)-(b.lv||0));
  const lures=pick.filter(o=>o.f==="lure").slice(0,5), baits=pick.filter(o=>o.f!=="lure").slice(0,5);
  const row=o=>`<button class="pill" data-itemgo="${esc(o.i)}">${famIcon(o.f)} ${esc(o.n)} · ${lvTxt(o)}</button>`;
  return `<h3>Tackle that catches it (${all.length})</h3>
    <p class="lead">${lv!=null?`Best options at or below your level (${lv}):`:"Lowest-level options. Set your level for better picks:"}</p>
    <div class="pills">${baits.map(row).join("")}${lures.map(row).join("")}</div>
    <div class="actions"><button class="btn" id="alltackle">See all ${all.length} items →</button></div>`;
}

/* ---------- GEAR from the official wiki (rods, reels, lines, leaders, groundbait) ---------- */
const num = v => { const m=String(v??"").replace(",",".").match(/-?\d+(\.\d+)?/); return m?parseFloat(m[0]):null; };
const range = v => { const m=String(v??"").match(/(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)/); return m?[parseFloat(m[1]),parseFloat(m[2])]:null; };
const GEAR_FAM = p => /rods$/i.test(p)?"rod":/reels$/i.test(p)?"reel":/lines$/i.test(p)?"line":/leader/i.test(p)?"leader":/groundbait/i.test(p)?"groundbait":"gear";
Object.assign(FAM,{rod:["Rods","🎣"],reel:["Reels","⚙️"],line:["Lines","🧵"],leader:["Leaders","🔗"],groundbait:["Groundbait","🥣"],gear:["Equipment","🎒"]});
function flattenGear(g){
  if(!g||!g.pages) return [];
  const out=[];
  g.pages.forEach(pg=>{
    const fam=GEAR_FAM(pg.page);
    pg.series.forEach((s,si)=>{
      (s.models||[]).forEach((m,mi)=>{
        const lvKeys=Object.keys(m).filter(k=>/^required level/i.test(k));
        const prKeys=Object.keys(m).filter(k=>/^price/i.test(k));
        const lv=lvKeys.length?num(m[lvKeys[0]]):null;
        const prRaw=prKeys.length?String(m[prKeys[0]]).trim():"";
        const numeric=/^[\d.,\s]+$/.test(prRaw);
        const price=numeric?num(prRaw):null;
        const how=!numeric&&prRaw? prRaw.replace(/\s+/g," ") : null;
        const label = m.Model || m.Name || m["Length (m)"]&&`${m["Length (m)"]} m` || m["Thickness (mm)"]&&`${m["Thickness (mm)"]} mm / ${m["Test weight (kg.)"]||""} kg` || m["Diameter (mm)"]&&`${m["Diameter (mm)"]} mm / ${m["Test (kg.)"]||""} kg` || m.Size || "";
        const name = !label? s.name : label.includes(s.name)? label : s.name.includes(label)? s.name : `${s.name} ${label}`;
        const sp={}; Object.entries(m).forEach(([k,v])=>{ if(!/^(price|required level)/i.test(k)||/\[/.test(k)&&!/basic|standart/i.test(k)) sp[k]=v; });
        if(s.quiver) sp["Quiver tips (g)"]=s.quiver.join(", ");
        const special = numeric && (/\bSE\b|special|night edition/i.test(label+" "+s.name) || (lv===1 && price!=null && price<500 && !["line","leader","groundbait"].includes(fam)));
        out.push({i:`g-${fam}-${slug(pg.page)}-${si}-${mi}`, f:fam, n:name, s:pg.page, g:how,
          l:lv, c: special? null : price, b: special? price : null, sp, desc:s.desc, tech:s.tech, wiki:pg.page, src:"wiki",
          lw: range(m["Line weight (kg)"]), cw: range(m["Casting Weight (g)"]||m["Lure weight (g)"]),
          drag: num(m["Max. Drag (kg)"]), test: num(m["Test weight (kg.)"]||m["Test (kg.)"]), x:[]});
      });
    });
  });
  return out;
}
const ROD_GUIDE = {"Spinning rods":"spinning rods","Casting rods":"casting rods","Bottom rods":"bottom / feeder rods","Feeder rods":"bottom / feeder rods","Carp rods":"carp rods","Saltwater rods":"saltwater spinning","Match rods":"float rods","Telescopic rods":"float rods","Spod rods":"carp rods"};
function guideEntry(catId, nameStart){ const c=ITEM_CATS.find(c=>c.id===catId); return c&&Array.isArray(c.items)? c.items.find(i=>i.n.toLowerCase().startsWith(nameStart)) : null; }
function gearUse(o){
  const sp=o.sp||{};
  if(o.f==="rod"){
    const g=guideEntry("rods",(ROD_GUIDE[o.s]||"spinning rods"));
    const parts=[];
    if(g) parts.push(g.h);
    if(o.cw) parts.push(`Casting weight ${o.cw[0]}–${o.cw[1]} g: use lures, rigs or feeders inside this range. Heavier risks breaking the rod on the cast, lighter casts short.`);
    if(o.lw) parts.push(`Line weight ${o.lw[0]}–${o.lw[1]} kg: use main line with a test in this range, ideally near ${o.lw[1]} kg. Pair it with a reel whose max drag is at least ${o.lw[1]} kg.`);
    if(sp.Action) parts.push(`${sp.Action} action: ${/fast/i.test(sp.Action)?"stiff with a sensitive tip, good for lures and quick hooksets":/slow|moderate/i.test(sp.Action)?"bends deeper, which cushions head-shakes and big fish":"all-round bend"}.`);
    return {what:o.desc||`${o.s.replace(/s$/,"")}.`, how:parts.join(" ")};
  }
  if(o.f==="reel"){
    const parts=[];
    if(o.drag) parts.push(`Max drag ${o.drag} kg: pair it with line up to about ${o.drag} kg test and rods whose line weight tops out near that.`);
    const gr=num(sp["Gear Ratio"]); if(gr) parts.push(`Gear ratio ${sp["Gear Ratio"]}: ${gr>=6?"fast retrieve, great for lures and covering water":gr<=5?"slower but more cranking power for big fish and deep-diving lures":"all-round speed"}.`);
    if(sp["Line Capacity (mm/m)"]) parts.push(`Line capacity: ${sp["Line Capacity (mm/m)"]}.`);
    if(/saltwater/i.test(o.s)) parts.push("Saltwater reel: use it with saltwater rods and lines in Japan, Maldives and Norway.");
    if(/casting/i.test(o.s)) parts.push("Baitcasting reel: only fits casting rods.");
    return {what:o.desc||o.s.replace(/s$/,""), how:parts.join(" ")};
  }
  if(o.f==="line"){
    const g=guideEntry("lines", /braid/i.test(o.s)?"braid":/fluoro/i.test(o.s)?"fluorocarbon":/mono/i.test(o.s)?"mono":"braid");
    const parts=[]; if(g) parts.push(g.h);
    if(o.test) parts.push(`${o.test} kg test: use it on rods whose line weight range includes ${o.test} kg, and set reel drag below ${o.test} kg.`);
    parts.push("Bigger spools cost more but last longer before you need to re-spool.");
    return {what:o.desc||o.s, how:parts.join(" ")};
  }
  if(o.f==="leader"){
    const n=(o.n||"").toLowerCase();
    const kind=/titan/.test(n)?"Titanium (bite-proof)":/steel|wire/.test(n)?"Steel (bite-proof)":/fluoro/.test(n)?"Fluorocarbon (low visibility)":"Leader";
    return {what:`${kind} leader.${o.desc?" "+o.desc:""}`, how:`${/titan|steel|wire/.test(n)?"Use it for toothy fish: pike, muskie, piranha, payara, tigerfish, barracuda, wahoo and sharks.":"Use it between your main line and lure/hook for line-shy fish in clear water."}${o.test?` Test ${o.test} kg: keep it at or slightly below your main line's test.`:""}`};
  }
  if(o.f==="groundbait"){
    return {what:o.desc||"Groundbait that attracts fish to your swim.", how:`Load it into a feeder (or throw it in) and keep casting to the same spot to build a feeding area.${sp["Target Fish"]?" Targets: "+sp["Target Fish"]+".":""}${sp.Ponds?" Best waterways: "+sp.Ponds+".":""}${sp.Temperature?" Water temperature: "+sp.Temperature+".":""}`};
  }
  return {what:o.desc||o.s, how:""};
}
function setupMatches(o){
  if(!CAT) return "";
  const lv=state.level;
  const okLv=x=>lv==null||x.lv==null||x.lv<=lv;
  const best=(arr,score)=>arr.filter(x=>showItem(x.pc)&&okLv(x)&&x.c!=null).sort(score).slice(0,4);
  const row=x=>`<button class="pill" data-itemgo="${esc(x.i)}">${famIcon(x.f)} ${esc(x.n)} · ${lvTxt(x)} · ${priceTxt(x)}</button>`;
  if(o.f==="rod" && o.lw){
    const [lo,hi]=o.lw; const salt=/saltwater/i.test(o.s), cast=/casting/i.test(o.s);
    const lines=best(CAT.items.filter(x=>x.f==="line"&&x.test&&x.test>=lo&&x.test<=hi&&(/saltwater/i.test(x.s)===salt)),(a,b)=>b.test-a.test||a.c-b.c);
    const reels=best(CAT.items.filter(x=>x.f==="reel"&&x.drag&&x.drag>=hi*0.9&&(cast?/casting/i.test(x.s):salt?/saltwater/i.test(x.s):/spinning/i.test(x.s))),(a,b)=>a.drag-b.drag||a.c-b.c);
    if(!lines.length&&!reels.length) return "";
    return `<h3>Build a balanced setup</h3><p class="lead">Lines inside this rod's ${lo}–${hi} kg range and reels with enough drag${lv!=null?`, at or below level ${lv}`:""}:</p>
      ${reels.length?`<div class="pills">${reels.map(row).join("")}</div>`:""}${lines.length?`<div class="pills" style="margin-top:6px">${lines.map(row).join("")}</div>`:""}`;
  }
  if(o.f==="reel" && o.drag){
    const cast=/casting/i.test(o.s), salt=/saltwater/i.test(o.s);
    const rods=best(CAT.items.filter(x=>x.f==="rod"&&x.lw&&x.lw[1]<=o.drag*1.1&&x.lw[1]>=o.drag*0.6&&(cast?/casting/i.test(x.s):salt?/saltwater/i.test(x.s):!/casting|saltwater/i.test(x.s))),(a,b)=>b.lw[1]-a.lw[1]);
    return rods.length?`<h3>Rods that match this reel</h3><div class="pills">${rods.map(row).join("")}</div>`:"";
  }
  return "";
}

/* ---------- ITEMS (type guide) ---------- */
function renderItemGuide(){
  view.innerHTML = `
    <h2>Items</h2>${itemTabs()}
    <p class="lead">How every item type works, with pro tips. Tap a category.</p>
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
  wireItemTabs();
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


/* ---------- MISSIONS (official wiki, refreshed daily) ---------- */
let MIS=null;
const MIS_CATS = [
  ["Tutorial","🎓","Story/tutorial missions. Do these first: they teach the mechanics and pay credits, baitcoins and gear."],
  ["Exploring","🧭","Explore each waterway: reach spots, catch local species. Do them as soon as you unlock each waterway."],
  ["Mastering","🎯","Technique challenges (retrieves, rigs, trophies). Do them alongside Exploring on each waterway."],
  ["Adventure","🗺️","Multi-step adventures with bigger rewards."],
  ["Collecting","🧺","Collect fish sets and items (underwater finds, plants, curiosities)."],
  ["Fish Monsters Mission","👹","Monster hunts. Usually craft a special bait or lure first, then catch the monster."],
  ["Halloween","🎃","Seasonal event: only available while the Halloween event is running."],
  ["Christmas","🎄","Seasonal event: only available during the Christmas/winter event."],
  ["4th of July","🎆","Seasonal event: only available during the Independence Day event."],
  ["St. Patrick’s Day","☘️","Seasonal event: only available during the St. Patrick's Day event."],
  ["Thanksgiving","🦃","Seasonal event: only available during the Thanksgiving event."],
];
const EVENT_CATS = new Set(["Halloween","Christmas","4th of July","St. Patrick’s Day","Thanksgiving"]);
const catInfo = c => MIS_CATS.find(x=>x[0]===c) || [c,"📜",""];
const catLabel = c => c==="Fish Monsters Mission"?"Monsters":c;
const norm = s => String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/å/g,"a");
const W_ALIASES = WATERWAYS.map(w=>{
  const base=norm(w.name), extra={"lesni-vila":["lesni vila"],"saint-croix":["st. croix","saint croix"],"selegne":["selenge"],"skarland":["skarland","norway","fjord"],"noomaa":["maldives","noomaa"],"kaiji":["kaiji","japan"],"amazonian-maze":["amazonian maze","amazon maze"],"maku-maku":["maku-maku","maku maku"],"weeping-willow":["weeping willow"],"blue-crab":["blue crab"],"ghent":["ghent","terneuzen"],"white-moose":["white moose"],"san-joaquin":["san joaquin"],"lone-star":["lone star"]}[w.id]||[];
  return {w, keys:[base, base.split(" ")[0], ...extra].filter(k=>k.length>3)};
});
const REWORK_W = new Set(["lone-star","lesni-vila","ghent"]);
const REWORK_RE = /guadalupe|threadfin|trophy room|angler.s house/;
const FISH_SORTED = FISH.slice().sort((a,b)=>b.name.length-a.name.length);
function prepMissions(d){
  if(!d||!d.missions) return null;
  d.missions.forEach(m=>{
    m.id = slug(`${m.p}-${m.t}-${m.lv}`);
    const txt = norm([m.t,m.d,(m.s||[]).join(" ")].join(" "));
    const found = W_ALIASES.filter(a=>a.keys.some(k=>txt.includes(k))).map(a=>a.w);
    m.waters = [...new Map(found.map(w=>[w.id,w])).values()];
    let rest=txt; m.fish=[];
    FISH_SORTED.forEach(f=>{ const n=norm(f.name); if(rest.includes(n)){ m.fish.push(f); rest=rest.split(n).join(" "); } });
    m.ev = EVENT_CATS.has(m.p);
    // PC-only: Norway content, or missions added by the PC "Back to Basics" rework (newer than the Switch build)
    m.norway = (m.lv||0)>100 || (m.waters.length>0 && m.waters.every(w=>w.plat==="pc"));
    m.rework = !!m.new && (m.p==="Adventure" || (m.waters.length>0 && m.waters.every(w=>REWORK_W.has(w.id))));
    m.pc = m.norway || m.rework;
    m.pcWhy = m.norway? "Norway (Skårland Fjord) content, not on Switch yet" : m.rework? "Added by the PC 'Back to Basics' rework, not on Switch yet" : "";
    m.differs = !m.pc && REWORK_RE.test(txt);
    m.hay = txt;
    const wl = m.waters.length? Math.max(...m.waters.map(w=>w.lvl)) : 0;
    m.need = Math.max(m.lv||0, wl);
  });
  return d;
}
function loadMissions(){
  let local=null; try{ local=JSON.parse(localStorage.getItem("fpg_missions")||"null"); }catch(e){}
  const b=window.MISSIONS_DATA||null;
  MIS=prepMissions((local&&(!b||String(local.updated)>String(b.updated)))?local:b);
  if(!window.fetch) return;
  if(Date.now()-store.get("misChecked",0) < 6*3600e3 && MIS) return;
  fetch("https://raw.githubusercontent.com/SirBigSad/fishing-planet-guide/main/missions.json?t="+Date.now()).then(r=>r.ok?r.json():null).then(d=>{
    store.set("misChecked",Date.now());
    if(!d||!d.missions||(MIS&&String(d.updated)<=String(MIS.updated))) return;
    try{ localStorage.setItem("fpg_missions",JSON.stringify(d)); }catch(e){}
    MIS=prepMissions(d);
    if(sheetEl.hidden && state.tab==="guide" && state.guideView==="missions") render();
  }).catch(()=>{});
}
const misDone = new Set(store.get("misDone",[]));
const stepDone = store.get("stepDone",{});
function toggleMis(id){ misDone.has(id)?misDone.delete(id):misDone.add(id); store.set("misDone",[...misDone]); }
function rewardTxt(r){
  if(!r) return "";
  const p=[]; if(r.xp) p.push(`⭐ ${r.xp.toLocaleString()} XP`); if(r.credits) p.push(`💵 ${r.credits.toLocaleString()} cr`); if(r.baitcoins) p.push(`🪙 ${r.baitcoins} BC`);
  const items=[]; (r.items||[]).forEach(i=>{ if(items.length && /^#|^\d+\/0$|^\(/.test(i)) items[items.length-1]+=", "+i; else items.push(i); });
  items.forEach(i=>p.push(`🎁 ${i}`)); return p.join(" · ");
}
function misStatus(m){
  if(misDone.has(m.id)) return ["done","✓ Done"];
  if(m.ev) return ["ev","🗓️ Event only"];
  if(state.level!=null && m.need>state.level) return ["lock",`🔒 Lv ${m.need}`];
  return ["ok", state.level!=null?"▶ Available":`Lv ${m.need||m.lv||1}+`];
}
function renderMissions(){
  view.innerHTML = `<h2>Guide</h2>${guideTabs()}`;
  if(!MIS){ view.innerHTML += `<div class="box">Missions haven't downloaded yet. Connect to the internet and reopen this tab.</div>`; wireGuideTabs(); return; }
  const all = MIS.missions.filter(m=>showItem(m.pc));
  const cats = MIS_CATS.map(c=>c[0]).filter(c=>all.some(m=>m.p===c));
  const nDone = all.filter(m=>misDone.has(m.id)).length;
  const hiddenPc = MIS.missions.filter(m=>m.pc).length;
  const hiddenNote = isSwitch()? `<div class="box sw">🎮 <b>${hiddenPc} PC-only missions hidden</b>: ${MIS.missions.filter(m=>m.norway).length} Norway missions and ${MIS.missions.filter(m=>m.rework).length} added by the PC "Back to Basics" rework (Lone Star, Lesní Víla, Ghent). Missions marked <span class="badge b-warn">🎮 Differs on Switch</span> exist on Switch in an older form, so skip any steps about Guadalupe Bass, Threadfin Shad or the Trophy Room.</div>` : "";
  view.innerHTML += `
    ${levelBar()}
    <div class="box"><b>📜 ${all.length} missions</b> from the official Fishing Planet wiki, refreshed daily. You've done <b>${nDone}</b>.
      <div class="minibar big" style="margin-top:6px"><i style="width:${all.length?nDone/all.length*100:0}%"></i></div>
      <span class="lead">Do them in level order as you unlock each waterway. Every mission has step-by-step instructions plus links to the fish, setups and waterway you need. Missions in the game that aren't on the wiki yet won't appear here.</span></div>
    ${hiddenNote}
    <input class="search" id="mq" type="search" placeholder="Search missions, fish, waterways…" value="${esc(state.mq||"")}" autocomplete="off">
    <div class="chips"><button class="chip ${!state.mcat?"on":""}" data-mcat="">All</button>${cats.map(c=>`<button class="chip ${state.mcat===c?"on":""}" data-mcat="${esc(c)}">${catInfo(c)[1]} ${esc(catLabel(c))}</button>`).join("")}</div>
    <div class="chips">${[["all","All"],["now","▶ Do now"],["todo","Not done"],["done","✓ Done"]].map(([k,l])=>`<button class="chip ${(state.mview||"all")===k?"on":""}" data-mview="${k}">${l}</button>`).join("")}
      <button class="chip ${state.mev?"on":""}" id="mev">${state.mev?"Hide":"Show"} events</button></div>
    ${state.mcat?`<p class="lead">${esc(catInfo(state.mcat)[2])}</p>`:""}
    <div class="count" id="mcount"></div>
    <div id="mlist"></div>
    <p class="foot">Missions updated ${esc(MIS.updated)} · source: wiki.fishingplanet.com</p>`;
  wireGuideTabs(); wireLevel(renderMissions);
  $("#mq").oninput=e=>{state.mq=e.target.value; drawMissions();};
  view.querySelectorAll("[data-mcat]").forEach(b=>b.onclick=()=>{state.mcat=b.dataset.mcat; if(EVENT_CATS.has(state.mcat)) state.mev=true; renderMissions();});
  view.querySelectorAll("[data-mview]").forEach(b=>b.onclick=()=>{state.mview=b.dataset.mview; renderMissions();});
  $("#mev").onclick=()=>{state.mev=!state.mev; renderMissions();};
  drawMissions();
}
function missionFilter(){
  const words=norm(state.mq||"").split(/\s+/).filter(Boolean);
  const v=state.mview||"all";
  return MIS.missions.filter(m=>{
    if(!showItem(m.pc)) return false;
    if(state.mcat && m.p!==state.mcat) return false;
    if(!state.mcat && m.ev && !state.mev) return false;
    if(v==="done" && !misDone.has(m.id)) return false;
    if(v==="todo" && misDone.has(m.id)) return false;
    if(v==="now" && (misDone.has(m.id) || m.ev || (state.level!=null && m.need>state.level))) return false;
    return words.every(w=>m.hay.includes(w));
  }).sort((a,b)=>(a.need||0)-(b.need||0) || MIS_CATS.findIndex(c=>c[0]===a.p)-MIS_CATS.findIndex(c=>c[0]===b.p));
}
function missionCard(m){
  const [cls,lbl]=misStatus(m);
  return `<div class="card mcard ${cls} ${m.pc?"pcedge":""}" role="button" tabindex="0" data-mis="${m.id}">
    <div class="ic">${catInfo(m.p)[1]}</div>
    <div class="main"><div class="ttl">${esc(m.t)} ${platBadge(m.pc)}${m.differs&&state.plat!=="pc"?`<span class="badge b-warn">🎮 Differs on Switch</span>`:""}</div>
      <div class="sub">${esc(catLabel(m.p))} · Lv ${m.lv||"—"}${m.waters.length?` · ${esc(m.waters.map(w=>w.name).join(", "))}`:""}</div>
      <div class="sub">${esc(rewardTxt(m.r))}</div></div>
    <span class="mst ${cls}">${lbl}</span></div>`;
}
function drawMissions(){
  const list=missionFilter();
  $("#mcount").textContent=`${list.length} missions`;
  // group into level bands for readability
  let html="", band=null;
  list.slice(0,400).forEach(m=>{
    const b = m.ev? "Seasonal events" : `Level ${Math.floor((m.need||1)/10)*10||1}–${Math.floor((m.need||1)/10)*10+9}`;
    if(b!==band){ html+=`<h3 class="band">${b}</h3>`; band=b; }
    html+=missionCard(m);
  });
  $("#mlist").innerHTML = html || `<div class="empty">No missions match.</div>`;
  $("#mlist").querySelectorAll("[data-mis]").forEach(b=>b.onclick=()=>openMission(b.dataset.mis));
}
function missionTips(m){
  const t=m.hay, tips=[];
  const add=s=>{ if(!tips.includes(s)) tips.push(s); };
  if(/underwater item|backlash|tree bark|chest|shard|piece|collect|find .*(statue|canoe)/.test(t)) add("Underwater items are 'caught' like fish: use a float or bottom rig with any bait on the spot the description mentions, and keep casting until they come up. They go in your backpack, not the keepnet.");
  if(/monster/.test(t)) add("Monster missions come in two parts: first make the special bait or lure (the previous mission in the chain), then equip it and fish where and when the description says. Use your strongest balanced gear and keep tension out of the red.");
  if(/stop&go|stop & go|straight retrieve|twitch|lift ?& ?drop|retrieve/.test(t)) add("Retrieve tasks only count when the game recognises the retrieve. Follow the on-screen hint exactly, and catch the fish *during* that retrieve.");
  if(/trophy|unique/.test(t)) add("Trophy/Unique tasks: fish during the best bite window (check the Fish Activity chart), use bigger baits and lures, and use strong enough gear that big fish don't snap your line.");
  if(/night|midnight|dusk|dawn/.test(t)) add("Night-time tasks need an Advanced license, because Basic licenses don't allow night fishing. Skip time for free between 9 pm and 5 am.");
  if(/boat|kayak|trolling|yacht/.test(t)) add("Boat tasks need a license that allows boats (Basic never does; some regions' Advanced don't either). Rent a boat at the waterway.");
  if(/rod stand|bell|bite alarm/.test(t)) add("Rod stand tasks: cast first, then place the rod on the stand. The catch must happen while it's on the stand.");
  if(/feeder|groundbait/.test(t)) add("Fill the feeder with the named groundbait and cast to the same spot repeatedly to build a feeding area.");
  if(/buoy|marker/.test(t)) add("Marker buoys are placed from the Tablet map right after a catch.");
  if(/keep|keepnet|weigh|lb \(|kg\)/.test(t)) add("'Catch and keep' or weight targets only count fish in your keepnet, so don't release them, and make sure the keepnet has room.");
  if(/equip|get the|buy|have /.test(t)) add("Equipment steps need the exact item named. Search the Items tab for it (level and price included). Buying from the Global Map shop is cheaper than local shops.");
  if(/license/.test(t)) add("Buy the license on the Global Map before travelling. Licenses tick down in real days.");
  if(m.ev) add("This is a seasonal event mission. It's only active while that event is running in the game.");
  return tips;
}
function openMission(id){
  const m=MIS.missions.find(x=>x.id===id); if(!m) return;
  const done=misDone.has(m.id); const sd=stepDone[m.id]||[];
  const [cls,lbl]=misStatus(m);
  const chain = MIS.missions.filter(x=>x.p===m.p && x.id!==m.id && x.waters.some(w=>m.waters.includes(w)) ).slice(0,6);
  sheet(`
    <div class="hero"><div class="big">${catInfo(m.p)[1]}</div><div><h2>${esc(m.t)}</h2><div class="sci">${esc(catLabel(m.p))} mission · Level ${m.lv||"—"}</div></div></div>
    ${availRow(m.pc,m.differs)}
    ${m.pc?`<div class="box pc">🖥️ <b>PC only:</b> ${esc(m.pcWhy)}.</div>`:""}
    ${m.differs?`<div class="box warn">🎮 <b>Differs on Switch:</b> the PC "Back to Basics" rework changed this mission. Switch has the older version, so steps marked 🖥️ below may not apply there.</div>`:""}
    <div class="row"><span class="mst ${cls}">${lbl}</span>${m.need>(m.lv||0)?`<span class="badge">Waterway unlocks at Lv ${m.need}</span>`:""}</div>
    <div class="actions"><button class="btn ${done?"done":"primary"}" id="mtog">${done?"✓ Completed":"Mark as completed"}</button></div>
    ${m.d?`<div class="box"><p>${esc(m.d)}</p></div>`:""}
    <h3>🏆 Rewards</h3><div class="box">${esc(rewardTxt(m.r)||"Not listed")}</div>
    <h3>✅ Steps</h3>
    <div class="steps">${(m.s||[]).map((s,i)=>`<label class="step"><input type="checkbox" data-step="${i}" ${sd.includes(i)?"checked":""}><span>${i+1}. ${esc(s)}${m.differs&&REWORK_RE.test(norm(s))?' <span class="badge b-pc">🖥️ PC rework</span>':""}</span></label>`).join("")||"<p class='lead'>No steps listed.</p>"}</div>
    <h3>🧭 How to complete it</h3>
    ${m.waters.length?`<p class="lead">Where:</p><div class="pills">${m.waters.filter(waterVisible).map(w=>`<button class="pill" data-goto="${w.id}">${waterIcon(w)} ${esc(w.name)} · Lv ${w.lvl} · ${esc(w.lic)} license</button>`).join("")}</div>`:""}
    ${m.fish.length?`<p class="lead" style="margin-top:8px">Fish involved (tap for the exact setup):</p><div class="pills">${m.fish.filter(fishVisible).map(f=>`<button class="pill" data-fishgo="${f.id}">${SETUPS[f.setup].icon} ${esc(f.name)}</button>`).join("")}</div>`:""}
    <ul class="tips">${missionTips(m).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
    ${m.fish.length?m.fish.filter(fishVisible).slice(0,2).map(f=>`<details class="acc"><summary>${SETUPS[f.setup].icon} Setup for ${esc(f.name)}</summary><div class="in">${setupSpec(SETUPS[f.setup])}</div></details>`).join(""):""}
    ${chain.length?`<h3>Related ${esc(catLabel(m.p))} missions here</h3><div class="list">${chain.map(missionCard).join("")}</div>`:""}
    <div class="actions"><a class="btn" href="https://wiki.fishingplanet.com/wiki/${encodeURIComponent(m.p.replace(/ /g,"_"))}" target="_blank" rel="noopener">Official wiki ↗</a></div>
  `);
  const body=$("#sheet-body");
  $("#mtog").onclick=()=>{toggleMis(m.id); openMission(m.id);};
  body.querySelectorAll("[data-step]").forEach(c=>c.onchange=()=>{ const i=+c.dataset.step; const arr=new Set(stepDone[m.id]||[]); c.checked?arr.add(i):arr.delete(i); stepDone[m.id]=[...arr]; store.set("stepDone",stepDone); if(arr.size===(m.s||[]).length && !misDone.has(m.id)){ toggleMis(m.id); openMission(m.id);} });
  body.querySelectorAll("[data-goto]").forEach(b=>b.onclick=()=>openPlace(b.dataset.goto));
  body.querySelectorAll("[data-fishgo]").forEach(b=>b.onclick=()=>openFish(b.dataset.fishgo));
  body.querySelectorAll("[data-mis]").forEach(b=>b.onclick=()=>openMission(b.dataset.mis));
}
function stageMissions(p){
  if(!MIS) return "";
  const ms=MIS.missions.filter(m=>showItem(m.pc)&&!m.ev&&m.need>=p.from&&m.need<p.to+(p.to>=100?1:0));
  if(!ms.length) return "";
  const done=ms.filter(m=>misDone.has(m.id)).length;
  return `<h4>📜 Missions in this stage (${done}/${ms.length} done)</h4>
    <div class="pills">${ms.slice(0,8).map(m=>`<button class="pill" data-misgo="${m.id}">${misDone.has(m.id)?"✓ ":""}${catInfo(m.p)[1]} ${esc(m.t)} · Lv ${m.need}</button>`).join("")}</div>
    ${ms.length>8?`<div class="actions"><button class="btn" data-misall="${p.from}">See all ${ms.length} →</button></div>`:""}`;
}

/* ---------- LEVEL ROADMAP (free-to-play) ---------- */
function stagePicks(lv){
  if(!CAT) return "";
  const buyable=o=>showItem(o.pc)&&o.c!=null&&o.lv!=null&&o.lv<=lv;
  const best=(filter,score)=>CAT.items.filter(o=>buyable(o)&&filter(o)).sort(score)[0];
  const picks=[
    ["Spinning rod", best(o=>o.f==="rod"&&/^spinning/i.test(o.s)&&o.lw,(a,b)=>b.lw[1]-a.lw[1]||a.c-b.c)],
    ["Bottom/feeder rod", best(o=>o.f==="rod"&&/bottom|feeder/i.test(o.s)&&o.lw,(a,b)=>b.lw[1]-a.lw[1]||a.c-b.c)],
    ["Casting rod", lv>=10? best(o=>o.f==="rod"&&/^casting/i.test(o.s)&&o.lw,(a,b)=>b.lw[1]-a.lw[1]||a.c-b.c) : null],
    ["Saltwater rod", lv>=50? best(o=>o.f==="rod"&&/saltwater/i.test(o.s)&&o.lw,(a,b)=>b.lw[1]-a.lw[1]||a.c-b.c) : null],
    ["Spinning reel", best(o=>o.f==="reel"&&/spinning/i.test(o.s)&&o.drag,(a,b)=>b.drag-a.drag||a.c-b.c)],
    ["Saltwater reel", lv>=50? best(o=>o.f==="reel"&&/saltwater/i.test(o.s)&&o.drag,(a,b)=>b.drag-a.drag||a.c-b.c) : null],
    ["Braid", best(o=>o.f==="line"&&/braid/i.test(o.s)&&o.test,(a,b)=>b.test-a.test||a.c-b.c)],
    ["Keepnet", best(o=>o.f==="keepnet"&&(o.cap||0)>0,(a,b)=>(b.cap||0)-(a.cap||0)||a.c-b.c)],
  ].filter(p=>p[1]);
  if(!picks.length) return "";
  return `<p class="lead" style="margin-top:8px">Strongest credit-buy gear unlocked by level ${lv} (from the live item catalog). Tap one for specs and matching parts:</p>
    <div class="pills">${picks.map(([lbl,o])=>`<button class="pill" data-itemgo="${esc(o.i)}"><b>${lbl}:</b> ${esc(o.n)} · ${priceTxt(o)}</button>`).join("")}</div>`;
}
function renderRoadmap(){
  const sw=isSwitch(); const cap=levelCap();
  const stages=PROGRESSION.filter(p=>!(sw&&p.pc_only));
  const lv=state.level;
  const cur=lv==null? -1 : stages.findIndex(p=>lv>=p.from && lv<(p.to===cap?cap+1:p.to));
  const W=id=>WATERWAYS.find(w=>w.id===id), F=id=>FISH.find(f=>f.id===id);
  view.innerHTML = `
    <h2>Guide</h2>${guideTabs()}
    ${levelBar()}
    <div class="box ${sw?"sw":state.plat==="pc"?"pc":""}">
      <b>${sw?"🎮 Switch":"🖥️ PC"} roadmap: level 1 → ${cap}, without spending real money.</b>
      ${sw?" Switch currently caps at level 100 and doesn't have Norway yet.":state.plat==="pc"?" PC goes to level 110, and Norway (Skårland Fjord) is the final stage.":" Pick PC or Switch at the top to tailor it (Switch ends at level 100)."}
      ${cur>=0?`<p>You're on <b>stage ${cur+1}: ${esc(stages[cur].title)}</b>. It's opened below.</p>`:lv==null?`<p>Set your level above and the guide will open your current stage.</p>`:""}
    </div>
    <details class="acc"><summary>💡 Free-to-play golden rules (${F2P_RULES.length})</summary><div class="in"><ol style="padding-left:18px;margin:6px 0">${F2P_RULES.map(r=>`<li style="margin:6px 0">${esc(r)}</li>`).join("")}</ol></div></details>
    <div class="road">
    ${stages.map((p,i)=>{
      const done = lv!=null && lv>=p.to && p.to!==cap;
      const note = sw? p.sw : state.plat==="pc"? p.pc : "";
      return `<details class="acc stage ${i===cur?"cur":""} ${done?"done":""} ${p.pc_only?"pcstage":""}" ${i===cur?"open":""}>
        <summary><span><span class="stn">${done?"✓":i+1}</span> ${p.icon} Lv ${p.from}–${p.to} · ${esc(p.title)} ${p.pc_only?platBadge(true):""}</span></summary>
        <div class="in">
          <h4>Where to fish</h4>
          <div class="pills">${p.waters.map(W).filter(w=>w&&waterVisible(w)).map(w=>`<button class="pill" data-goto="${w.id}">${waterIcon(w)} ${esc(w.name)} · Lv ${w.lvl}</button>`).join("")}</div>
          <h4>Goals</h4><ul>${p.goals.map(g=>`<li>${esc(g)}</li>`).join("")}</ul>
          <h4>Target fish</h4>
          <div class="pills">${p.fish.map(F).filter(f=>f&&fishVisible(f)).map(f=>`<button class="pill" data-fishgo="${f.id}">${state.caught.has(f.id)?"✓ ":""}${esc(f.name)}</button>`).join("")}</div>
          <h4>Setups to bring</h4>
          <div class="pills">${p.setups.map(k=>`<button class="pill" data-setupgo="${k}">${SETUPS[k].icon} ${esc(SETUPS[k].t.replace(" — Norway",""))}</button>`).join("")}</div>
          ${stageMissions(p)}
          <h4>🛒 What to buy</h4><ul>${p.buy.map(b=>`<li>${esc(b)}</li>`).join("")}</ul>
          ${stagePicks(p.from===1?5:p.from)}
          <h4>🚫 Don't waste credits on</h4><ul>${p.avoid.map(b=>`<li>${esc(b)}</li>`).join("")}</ul>
          ${note?`<div class="box ${sw?"sw":"pc"}">${esc(note)}</div>`:""}
        </div></details>`;}).join("")}
    </div>
    ${sw?`<div class="box sw">🎮 <b>After level 100 on Switch:</b> keep running Maldives and Japan missions for credits, collect every species and Unique for your Trophy Room, and save up. When Norway reaches Switch you'll need about 200k credits for travel, licenses and gear.</div>`:""}
    <p class="foot">Data updated ${DATA_UPDATED}. Shopping picks update automatically with the item catalog.</p>`;
  wireLevel(renderRoadmap); wireGuideTabs();
  view.querySelectorAll("[data-goto]").forEach(b=>b.onclick=()=>openPlace(b.dataset.goto));
  view.querySelectorAll("[data-fishgo]").forEach(b=>b.onclick=()=>openFish(b.dataset.fishgo));
  view.querySelectorAll("[data-setupgo]").forEach(b=>b.onclick=()=>openSetup(b.dataset.setupgo));
  view.querySelectorAll("[data-itemgo]").forEach(b=>b.onclick=()=>openItem(b.dataset.itemgo));
  view.querySelectorAll("[data-misgo]").forEach(b=>b.onclick=()=>openMission(b.dataset.misgo));
  view.querySelectorAll("[data-misall]").forEach(b=>b.onclick=()=>{ state.guideView="missions"; store.set("guideView","missions"); state.mcat=""; state.mq=""; state.mview="all"; render(); window.scrollTo(0,0); });
}
function guideTabs(){ const g=state.guideView||"road"; return `<div class="seg2 seg3"><button class="${g==="road"?"on":""}" data-gv="road">🗺️ Level 1→Max</button><button class="${g==="missions"?"on":""}" data-gv="missions">📜 Missions</button><button class="${g==="tips"?"on":""}" data-gv="tips">📘 Game tips</button></div>`; }
function wireGuideTabs(){ view.querySelectorAll("[data-gv]").forEach(b=>b.onclick=()=>{state.guideView=b.dataset.gv; store.set("guideView",state.guideView); render();}); }

/* ---------- GUIDE ---------- */
function renderGuide(){
  view.innerHTML = `
    <h2>Guide</h2>${guideTabs()}
    <p class="lead">What the game doesn't explain well. Tap a topic.</p>
    ${GUIDE.map((g,i)=>`<details class="acc" ${i===0?"open":""}><summary>${esc(g.t)}</summary><div class="in">${pcText(g.b)}</div></details>`).join("")}
    <h3>Settings</h3>
    ${unitsSetting()}
    <h3>Your progress</h3>
    <div class="box"><p>Caught fish, targets and your level are saved on this device.</p>
    <div class="actions"><button class="btn" id="exp">Export progress</button><button class="btn" id="imp">Import progress</button><button class="btn" id="rst">Reset</button></div></div>
    <p class="foot">${window.APP_BUILD?`App build ${window.APP_BUILD} · `:""}Unofficial fan guide. Not affiliated with Fishing Planet LLC. Sources: fishingplanetdb.wiki, official Fishing Planet news, Nintendo eShop. Data updated ${DATA_UPDATED}.</p>`;
  wireGuideTabs(); wireUnits();
  $("#exp").onclick=()=>{ const t=JSON.stringify({caught:[...state.caught],trophy:[...state.trophy],unique:[...state.unique],targets:[...state.targets],level:state.level}); if(navigator.clipboard) navigator.clipboard.writeText(t).then(()=>msg("Copied! Paste it somewhere safe.")).catch(()=>prompt("Copy this:",t)); else prompt("Copy this:",t); };
  $("#imp").onclick=()=>{ const t=prompt("Paste exported progress:"); if(!t) return; try{ let d=JSON.parse(t); if(Array.isArray(d)) d={caught:d}; state.caught=new Set(d.caught||[]); state.targets=new Set(d.targets||[]); state.trophy=new Set(d.trophy||[]); state.unique=new Set(d.unique||[]); store.set("trophy",[...state.trophy]); store.set("unique",[...state.unique]); if(d.level) state.level=d.level; store.set("caught",[...state.caught]); store.set("targets",[...state.targets]); store.set("level",state.level); updateProgress(); msg("Imported "+state.caught.size+" caught fish."); }catch(e){ msg("That didn't look right."); } };
  $("#rst").onclick=()=>{ if(confirm("Clear caught fish, targets and level?")){ state.caught=new Set(); state.trophy=new Set(); state.unique=new Set(); state.targets=new Set(); state.level=null; ["caught","trophy","unique","targets"].forEach(k=>store.set(k,[])); store.set("level",null); updateProgress(); } };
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

window.addEventListener("resize",()=>{ const h=$(".top"); if(h) $("#modebar").style.top=h.offsetHeight+"px"; });
/* ---------- UNITS (imperial by default) ---------- */
state.units = store.get("units","imperial");
const NUM = "(\\d+(?:[.,]\\d+)?)";
const UNIT_RE = new RegExp(NUM+"(?:\\s*[–-]\\s*"+NUM+")?\\s*(kg|g|km|cm|mm|m|°C)(?![a-zA-Z])","g");
const f1 = x => (Math.round(x*10)/10).toString();
function fmtLb(x){ return x<10? f1(x) : Math.round(x).toString(); }
function fmtOz(x){ return x<1? (Math.round(x*100)/100).toString() : f1(x); }
function conv(v,u){
  v=parseFloat(String(v).replace(",","."));
  switch(u){
    case "kg": return [fmtLb(v*2.20462),"lb"];
    case "g": return [fmtOz(v*0.035274),"oz"];
    case "m": return v>=30? [Math.round(v*1.09361).toString(),"yds"] : [f1(v*3.28084),"ft"];
    case "km": return [f1(v*0.621371),"mi"];
    case "cm": return [f1(v/2.54),"in"];
    case "mm": return [(Math.round(v/25.4*1000)/1000).toString().replace(/^0/,""),"in"];
    case "°C": return [Math.round(v*9/5+32).toString(),"°F"];
  }
  return [v,u];
}
function toImperial(s){
  if(!s || !/\d/.test(s)) return s;
  // drop metric already given in brackets after an imperial value, e.g. "1.1 Lb (0.5 kg)"
  s = s.replace(/((?:lb|lbs|oz|ft|in|yds?|")\.?)\s*\(\s*[\d.,\s–-]+\s*(?:kg|g|m|cm|mm)\s*\)/gi,"$1");
  // drop an imperial bracket after a metric value, e.g. "23–45 kg (50–100 lb)", we re-convert it
  s = s.replace(/((?:kg|g|m|cm|mm))\s*\(\s*[\d.,\s–-]+\s*(?:lb|lbs|oz|ft|in|yds?)\.?\s*\)/gi,"$1");
  return s.replace(UNIT_RE,(all,a,b,u)=>{
    const [x,uu]=conv(a,u);
    if(b){ const [y]=conv(b,u); return `${x}–${y} ${uu}`; }
    return `${x} ${uu}`;
  });
}
const KEY_UNIT = /\((kg|g|m|cm|mm|°C)\.?\)/i;
function convertNode(root){
  if(state.units!=="imperial" || !root) return;
  // spec tables: unit lives in the label, numbers in the value
  root.querySelectorAll && root.querySelectorAll(".spec dt").forEach(dt=>{
    const m=dt.textContent.match(KEY_UNIT); const dd=dt.nextElementSibling;
    if(!m||!dd||dd.dataset.cv) return;
    const u=m[1].toLowerCase()==="°c"?"°C":m[1].toLowerCase();
    const raw=dd.textContent.trim();
    if(/^[\d.,\s–-]+$/.test(raw)){
      const parts=raw.split(/\s*[–-]\s*/).filter(Boolean);
      const cv=parts.map(p=>conv(p,u)); dd.textContent=cv.map(c=>c[0]).join(" – "); 
      dt.textContent=dt.textContent.replace(KEY_UNIT,`(${cv[0][1]})`);
    }
    dd.dataset.cv=1;
  });
  const w=document.createTreeWalker(root.nodeType===3?root.parentNode:root, NodeFilter.SHOW_TEXT, null);
  const nodes=[]; while(w.nextNode()) nodes.push(w.currentNode);
  nodes.forEach(n=>{ if(n.parentNode && /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)) return; const t=toImperial(n.data); if(t!==n.data) n.data=t; });
}
const unitObserver = new MutationObserver(muts=>{ muts.forEach(m=>m.addedNodes.forEach(n=>{ if(n.nodeType===1) convertNode(n); else if(n.nodeType===3){ const t=toImperial(n.data); if(state.units==="imperial"&&t!==n.data) n.data=t; } })); });
unitObserver.observe(document.body,{childList:true,subtree:true});
function unitsSetting(){
  return `<div class="box"><b>📏 Units</b><div class="seg2" style="margin:8px 0 0"><button class="${state.units==="imperial"?"on":""}" data-units="imperial">Imperial (lb, oz, ft, in)</button><button class="${state.units!=="imperial"?"on":""}" data-units="metric">Metric (kg, g, m)</button></div></div>`;
}
function wireUnits(){ view.querySelectorAll("[data-units]").forEach(b=>b.onclick=()=>{ state.units=b.dataset.units; store.set("units",state.units); render(); }); }

/* ---------- boot ---------- */
loadCatalog();
loadMissions();
setPlat(state.plat);
setTab(state.tab);
checkUpdate();
if("serviceWorker" in navigator && location.protocol==="https:"){ navigator.serviceWorker.register("sw.js").catch(()=>{}); }
})();
