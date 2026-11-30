/* Fishing Planet Field Guide — app logic */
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
  return {name, cls:cls.split(""), waters, more, setup, note:(note||"").trim(), pcOnly, verify, id:slug(name)};
});
FISH.forEach(f=>f.waters.forEach(w=>{ if(WW[w]){ (WW[w].fish = WW[w].fish||[]).push(f); } }));

/* ---------- state ---------- */
const state = {
  tab: store.get("tab","fish"),
  plat: store.get("plat","all"),
  caught: new Set(store.get("caught",[])),
  q:"", water:"", cls:"", showCaught:"all"
};

const $ = (s,el=document)=>el.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const view = $("#view");

/* ---------- platform helpers ---------- */
function platBadge(p, verify){
  if(p==="pc") return `<span class="badge b-pc" title="Not on Switch yet">PC only</span>`;
  if(verify) return `<span class="badge b-warn" title="Switch availability unconfirmed">Switch: unconfirmed</span>`;
  return "";
}
function hiddenOnPlat(isPc){ return state.plat==="switch" && isPc; }
const CLS_LABEL = {Y:"Young",C:"Common",T:"Trophy",U:"Unique",M:"Monster"};
function clsBadges(cls){ return cls.filter(c=>c!=="Y"&&c!=="C").map(c=>`<span class="badge b-${c}">${CLS_LABEL[c]}</span>`).join(""); }

function updateProgress(){
  const avail = FISH.filter(f=>!hiddenOnPlat(f.pcOnly));
  const n = avail.filter(f=>state.caught.has(f.id)).length;
  $("#progress").textContent = `${n} / ${avail.length} species caught`;
}

/* ---------- tabs ---------- */
function setTab(t){
  state.tab=t; store.set("tab",t);
  document.querySelectorAll(".tabs button").forEach(b=>b.classList.toggle("on", b.dataset.tab===t));
  render(); window.scrollTo(0,0);
}
function setPlat(p){
  state.plat=p; store.set("plat",p);
  document.querySelectorAll(".seg button").forEach(b=>b.setAttribute("aria-checked", b.dataset.plat===p));
  updateProgress(); render();
}
document.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
document.querySelectorAll(".seg button").forEach(b=>b.onclick=()=>setPlat(b.dataset.plat));

function render(){
  ({fish:renderFish, places:renderPlaces, items:renderItems, setups:renderSetups, platform:renderPlatform, guide:renderGuide}[state.tab]||renderFish)();
}

function platNote(){
  if(state.plat==="switch") return `<div class="box warn">Showing <b>Switch</b>. Content marked <span class="badge b-pc">PC only</span> isn't on Switch yet and is greyed out.</div>`;
  if(state.plat==="pc") return "";
  return "";
}

/* ---------- FISH ---------- */
function renderFish(){
  const opts = WATERWAYS.map(w=>`<option value="${esc(w.name)}" ${state.water===w.name?"selected":""}>${esc(w.name)}</option>`).join("");
  view.innerHTML = `
    <h2>Fish</h2>
    <p class="lead">Every species, where to find it, and the optimal setup. Tap a fish.</p>
    <input class="search" id="q" type="search" placeholder="Search ${FISH.length} fish…" value="${esc(state.q)}" autocomplete="off">
    <div class="chips">
      <select class="chip ${state.water?"on":""}" id="water"><option value="">All waterways</option>${opts}</select>
      ${["","M","U","T"].map(c=>`<button class="chip ${state.cls===c?"on":""}" data-cls="${c}">${c?CLS_LABEL[c]:"All classes"}</button>`).join("")}
      ${["all","todo","done"].map(c=>`<button class="chip ${state.showCaught===c?"on":""}" data-caught="${c}">${{all:"All",todo:"Not caught",done:"Caught"}[c]}</button>`).join("")}
    </div>
    ${platNote()}
    <div class="count" id="count"></div>
    <div class="list grid" id="fishlist"></div>
    <p class="foot">Data updated ${DATA_UPDATED}. Unofficial fan guide.</p>`;
  const q=$("#q"); q.oninput=()=>{state.q=q.value; drawFishList();};
  $("#water").onchange=e=>{state.water=e.target.value; renderFish();};
  view.querySelectorAll("[data-cls]").forEach(b=>b.onclick=()=>{state.cls=b.dataset.cls; renderFish();});
  view.querySelectorAll("[data-caught]").forEach(b=>b.onclick=()=>{state.showCaught=b.dataset.caught; renderFish();});
  drawFishList();
}
function drawFishList(){
  const q=state.q.trim().toLowerCase();
  let list = FISH.filter(f=>{
    if(q && !(f.name.toLowerCase().includes(q) || f.waters.join(" ").toLowerCase().includes(q))) return false;
    if(state.water && !f.waters.includes(state.water)) return false;
    if(state.cls && !f.cls.includes(state.cls)) return false;
    if(state.showCaught==="todo" && state.caught.has(f.id)) return false;
    if(state.showCaught==="done" && !state.caught.has(f.id)) return false;
    return true;
  });
  if(state.plat==="switch") list = list.slice().sort((a,b)=>(a.pcOnly-b.pcOnly));
  $("#count").textContent = `${list.length} fish`;
  $("#fishlist").innerHTML = list.length? list.map(fishCard).join("") : `<div class="empty">No fish match.</div>`;
  $("#fishlist").querySelectorAll("[data-fish]").forEach(b=>b.onclick=()=>openFish(b.dataset.fish));
  $("#fishlist").querySelectorAll("[data-check]").forEach(b=>b.onclick=e=>{e.stopPropagation(); toggleCaught(b.dataset.check); drawFishList();});
}
function fishCard(f){
  const s=SETUPS[f.setup]; const c=state.caught.has(f.id);
  return `<div class="card ${hiddenOnPlat(f.pcOnly)?"dim":""}" role="button" tabindex="0" data-fish="${f.id}">
    <div class="ic">${s.icon}</div>
    <div class="main"><div class="ttl">${esc(f.name)} ${clsBadges(f.cls)} ${platBadge(f.pcOnly?"pc":"",f.verify)}</div>
    <div class="sub">${esc(f.waters.join(", "))}${f.more?" + more":""}</div></div>
    <button class="check ${c?"on":""}" data-check="${f.id}" aria-label="Mark caught">${c?"✓":""}</button>
  </div>`;
}
function toggleCaught(id){
  state.caught.has(id)? state.caught.delete(id) : state.caught.add(id);
  store.set("caught",[...state.caught]); updateProgress();
}

function setupSpec(s){
  return `<div class="spec"><dl>
    <dt>Rod</dt><dd>${esc(s.rod)}</dd>
    <dt>Reel</dt><dd>${esc(s.reel)}</dd>
    <dt>Line</dt><dd>${esc(s.line)}</dd>
    <dt>Leader</dt><dd>${esc(s.leader)}</dd>
    <dt>Hook</dt><dd>${esc(s.hook)}</dd>
    <dt>Rig / float</dt><dd>${esc(s.float)}</dd>
    <dt>Drag</dt><dd>${esc(s.drag)}</dd>
    <dt>Best time</dt><dd>${esc(s.when)}</dd>
  </dl></div>
  <h3>Best natural baits</h3><div class="pills">${s.bait.map(b=>`<span class="pill">${esc(b)}</span>`).join("")}</div>
  <h3>Best lures</h3><div class="pills">${s.lures.map(b=>`<span class="pill">${esc(b)}</span>`).join("")}</div>
  <h3>How to catch it</h3><div class="box"><p>${esc(s.how)}</p></div>`;
}

function openFish(id){
  const f=FISH.find(x=>x.id===id); if(!f) return;
  const s=SETUPS[f.setup]; const c=state.caught.has(f.id);
  const waters = f.waters.map(w=>{const ww=WW[w]; return `<button class="pill" data-goto="${ww?ww.id:""}">${esc(w)}${ww?` · Lv ${ww.lvl}`:""}${ww&&ww.plat==="pc"?" · PC":""}</button>`}).join("");
  let plat = "";
  if(f.pcOnly) plat = `<div class="box pc"><b>PC only right now.</b> This fish lives in Skårland Fjord (Norway), which is on PC/PlayStation/Xbox but hasn't reached Switch yet.</div>`;
  else if(f.verify) plat = `<div class="box warn"><b>Switch: unconfirmed.</b> Added in the PC Lone Star Lake rework. If you can't find it on Switch, your version doesn't have the rework yet.</div>`;
  else plat = `<div class="box"><b>PC + Switch:</b> same setup on both platforms. Switch players can't use Norway-only gear (AquaVolt, Njörinvik, Tungsten) or level 101+ items.</div>`;
  const monster = f.cls.includes("M") ? `<div class="box warn"><b>Monster fish.</b> Usually tied to a mission or event and often needs a special bait or lure (Monster Lures, Zombie Bait, Skull Bait, Voodoo Shells…). Check the waterway's Missions tab. Bring your strongest balanced gear.</div>`:"";
  sheet(`
    <div class="hero"><div class="big">${s.icon}</div><div><h2>${esc(f.name)}</h2><div class="sci">${esc(s.t)}</div></div></div>
    <div class="row">${f.cls.map(c=>`<span class="badge b-${c}">${CLS_LABEL[c]}</span>`).join("")} ${platBadge(f.pcOnly?"pc":"",f.verify)}</div>
    <div class="actions">
      <button class="btn ${c?"done":"primary"}" id="tog">${c?"✓ Caught":"Mark as caught"}</button>
      <a class="btn" href="https://fishingplanetdb.wiki/fish/${f.id}" target="_blank" rel="noopener">Exact lure list ↗</a>
    </div>
    ${f.note?`<div class="box"><b>Tip:</b> ${esc(f.note)}</div>`:""}
    ${monster}
    <h3>Where</h3><div class="pills">${waters}${f.more?`<span class="pill">+ more waterways</span>`:""}</div>
    <h3>Optimal setup</h3>
    ${setupSpec(s)}
    ${plat}
  `);
  $("#tog").onclick=()=>{toggleCaught(f.id); openFish(f.id); if(state.tab==="fish") drawFishList();};
  $("#sheet-body").querySelectorAll("[data-goto]").forEach(b=>b.onclick=()=>{ if(b.dataset.goto) openPlace(b.dataset.goto); });
}

/* ---------- PLACES ---------- */
function renderPlaces(){
  const list = WATERWAYS.slice().sort((a,b)=>a.lvl-b.lvl);
  view.innerHTML = `
    <h2>Locations</h2>
    <p class="lead">All ${WATERWAYS.length} waterways in unlock order. Tap one for fish, license and tips.</p>
    ${platNote()}
    <div class="list grid">${list.map(w=>`
      <div class="card ${hiddenOnPlat(w.plat==="pc")?"dim":""}" role="button" tabindex="0" data-place="${w.id}">
        <div class="ic">${w.type==="Ocean"?"🌊":w.type==="River"?"🏞️":"🏕️"}</div>
        <div class="main"><div class="ttl">${esc(w.name)} ${platBadge(w.plat)}</div>
        <div class="sub">Lv ${w.lvl} · ${esc(w.region)} · ${w.type} · ${(w.fish||[]).length} species</div></div>
        <span class="chev">›</span></div>`).join("")}
    </div>
    <h3>Coming soon</h3>
    ${UPCOMING.map(u=>`<div class="box"><b>${esc(u.name)}, ${esc(u.region)}</b><p>${esc(u.note)}</p></div>`).join("")}
    <h3>Licenses (price per real day, credits)</h3>
    <p class="lead">Basic = no night fishing, no boats. Advanced = all fish + night fishing. Boats depend on the region.</p>
    <div class="tscroll"><table class="t"><thead><tr><th>Region</th><th>Basic</th><th>Advanced</th><th>Boats (Adv.)</th></tr></thead>
    <tbody>${LICENSES.map(l=>`<tr><td>${esc(l[0])}${l[0]==="Norway"?' <span class="badge b-pc">PC</span>':""}${l[0]==="Russia"?' <span class="badge">legacy</span>':""}</td><td>${l[1].toLocaleString()}</td><td>${l[2].toLocaleString()}</td><td>${l[3]?"✅ Yes":"❌ No"}</td></tr>`).join("")}</tbody></table></div>
    <p class="lead" style="margin-top:8px">"Russia" is still in the license list but no current waterway uses it. It's left over from the removed Akhtuba River.</p>
    <p class="foot">Data updated ${DATA_UPDATED}.</p>`;
  view.querySelectorAll("[data-place]").forEach(b=>b.onclick=()=>openPlace(b.dataset.place));
}
function openPlace(id){
  const w=WATERWAYS.find(x=>x.id===id); if(!w) return;
  const lic=LICENSES.find(l=>l[0]===w.lic);
  const fish=(w.fish||[]).slice().sort((a,b)=>a.name.localeCompare(b.name));
  const caughtN=fish.filter(f=>state.caught.has(f.id)).length;
  sheet(`
    <div class="hero"><div class="big">${w.type==="Ocean"?"🌊":w.type==="River"?"🏞️":"🏕️"}</div><div><h2>${esc(w.name)}</h2><div class="sci">${esc(w.region)} · ${w.type}</div></div></div>
    <div class="row">${platBadge(w.plat)}<span class="badge">Unlock Lv ${w.lvl}</span><span class="badge">Travel ${w.fare.toLocaleString()} cr</span></div>
    ${w.plat==="pc"?`<div class="box pc"><b>Not on Switch yet.</b> Available on PC, PlayStation and Xbox. The devs say the Switch/Mobile update is still in progress.</div>`:""}
    <div class="box"><p>${esc(w.note)}</p></div>
    ${w.areas?`<h3>Fishing areas</h3><div class="pills">${w.areas.map(a=>`<span class="pill">${esc(a)}</span>`).join("")}</div>`:""}
    <h3>License: ${esc(w.lic)}</h3>
    ${lic?`<div class="spec"><dl><dt>Basic</dt><dd>${lic[1].toLocaleString()} cr/day — no night, no boats</dd><dt>Advanced</dt><dd>${lic[2].toLocaleString()} cr/day — night fishing ✅, boats ${lic[3]?"✅":"❌"}</dd></dl></div>`:""}
    <h3>Pro tips</h3><div class="box"><ul style="margin:0;padding-left:18px">${w.tips.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>
    <h3>Fish here (${fish.length}) · ${caughtN} caught</h3>
    <div class="list">${fish.map(fishCard).join("")}</div>
    <p class="lead" style="margin-top:8px">Fish found in many waterways may not all be listed here — the in-game local map shows the full list.</p>
  `);
  const body=$("#sheet-body");
  body.querySelectorAll("[data-fish]").forEach(b=>b.onclick=()=>openFish(b.dataset.fish));
  body.querySelectorAll("[data-check]").forEach(b=>b.onclick=e=>{e.stopPropagation(); toggleCaught(b.dataset.check); openPlace(id);});
}

/* ---------- ITEMS ---------- */
function renderItems(){
  view.innerHTML = `
    <h2>Items</h2>
    <p class="lead">Every item type in the game: what it is, how to use it, and pro tips. Tap a category.</p>
    <input class="search" id="iq" type="search" placeholder="Search items (e.g. 'wire', 'boilie', 'popper')" autocomplete="off">
    ${platNote()}
    <div id="itemwrap"></div>
    <div class="box">Individual rod/reel/lure models change with every patch, and there are thousands of them. Use the categories here to pick the right <i>type</i>, then use the in-game shop filter (or <a href="https://fishingplanetdb.wiki/tackle/all" target="_blank" rel="noopener">fishingplanetdb.wiki/tackle</a>) to find the specific model for your level.</div>
    <p class="foot">Data updated ${DATA_UPDATED}.</p>`;
  const draw=(q="")=>{
    q=q.trim().toLowerCase();
    $("#itemwrap").innerHTML = ITEM_CATS.map(cat=>{
      let body="", hits=0;
      if(cat.items==="LURES"){
        const rows=LURES.filter(l=>!q||l.join(" ").toLowerCase().includes(q)); hits=rows.length;
        body = rows.map(l=>`<div class="item"><b>${esc(l[0])} ${/Nordic|Baby Halibut/.test(l[0])?platBadge("pc"):""}</b><div class="w">${esc(l[1])}</div><div>${esc(l[2])}</div></div>`).join("");
      } else if(cat.items==="BAITS"){
        const rows=BAITS.filter(b=>!q||b.join(" ").toLowerCase().includes(q)); hits=rows.length;
        body = `<div class="tscroll"><table class="t"><thead><tr><th>Bait</th><th>Class → hook</th><th>Best for</th></tr></thead><tbody>${rows.map(b=>`<tr><td>${esc(b[0])}</td><td>${esc(b[1])}<br><span style="color:var(--muted)">${hookFor(b[1])}</span></td><td>${esc(b[2])}</td></tr>`).join("")}</tbody></table></div>`;
      } else if(cat.items==="KEEPNETS"){
        const rows=KEEPNETS.filter(k=>!q||k.join(" ").toLowerCase().includes(q)||"keepnet stringer".includes(q)); hits=rows.length;
        body = `<div class="tscroll"><table class="t"><thead><tr><th>Name</th><th>Type</th><th>Capacity</th><th>Lv</th><th>Price</th></tr></thead><tbody>${rows.map(k=>`<tr><td>${esc(k[0])}</td><td>${k[1]}</td><td>${k[2]} kg</td><td>${k[3]}</td><td>${k[4]}</td></tr>`).join("")}</tbody></table></div><p class="lead" style="margin-top:8px">Best value: <b>FishHut S Plus</b> (14 kg for 20 BC) early on, <b>FishCabin M Plus</b> (70 kg at Lv 22), <b>FishFort S Plus</b> (120 kg at Lv 30). Before ocean trips, buy the biggest you can.</p>`;
      } else {
        const rows=cat.items.filter(i=>!q||[i.n,i.w,i.h,i.t].join(" ").toLowerCase().includes(q)); hits=rows.length;
        body = rows.map(i=>`<div class="item"><b>${esc(i.n)} ${i.plat?platBadge(i.plat):""}</b><div class="w">${esc(i.w)}</div><div>${esc(i.h)}</div>${i.t?`<div class="tip">💡 ${esc(i.t)}</div>`:""}</div>`).join("");
      }
      if(q && !hits && !cat.name.toLowerCase().includes(q)) return "";
      return `<details class="acc" ${q?"open":""}><summary>${cat.icon} ${esc(cat.name)}</summary><div class="in">${cat.intro?`<p class="lead">${esc(cat.intro)}</p>`:""}${body}</div></details>`;
    }).join("") || `<div class="empty">Nothing found.</div>`;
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
  const keys=Object.keys(SETUPS);
  view.innerHTML = `
    <h2>Setups</h2>
    <p class="lead">${keys.length} proven builds. Every fish in the app uses one of these (tap a fish to see its setup). Tap a build to see it and the fish it covers.</p>
    <div class="list grid">${keys.map(k=>{const s=SETUPS[k]; const n=FISH.filter(f=>f.setup===k).length;
      return `<div class="card" role="button" tabindex="0" data-setup="${k}"><div class="ic">${s.icon}</div><div class="main"><div class="ttl">${esc(s.t)}</div><div class="sub">${n} fish · ${esc(s.rod)}</div></div><span class="chev">›</span></div>`;}).join("")}</div>
    <div class="box"><b>PC vs Switch:</b> setups are the same on both. Norway-only gear (AquaVolt electric reels, Njörinvik, Tungsten) and level 101+ items are PC/PS/Xbox only for now.</div>`;
  view.querySelectorAll("[data-setup]").forEach(b=>b.onclick=()=>openSetup(b.dataset.setup));
}
function openSetup(k){
  const s=SETUPS[k]; const fish=FISH.filter(f=>f.setup===k);
  sheet(`<div class="hero"><div class="big">${s.icon}</div><div><h2>${esc(s.t)}</h2><div class="sci">${fish.length} species</div></div></div>
    ${setupSpec(s)}
    <h3>Fish that use this setup</h3><div class="list">${fish.map(fishCard).join("")}</div>`);
  const body=$("#sheet-body");
  body.querySelectorAll("[data-fish]").forEach(b=>b.onclick=()=>openFish(b.dataset.fish));
  body.querySelectorAll("[data-check]").forEach(b=>b.onclick=e=>{e.stopPropagation(); toggleCaught(b.dataset.check); openSetup(k);});
}

/* ---------- PLATFORM ---------- */
function renderPlatform(){
  const S={confirmed:`<span class="badge b-ok">Confirmed</span>`,likely:`<span class="badge b-warn">Likely</span>`,verify:`<span class="badge b-warn">Check in-game</span>`};
  const pcOnlyFish=FISH.filter(f=>f.pcOnly);
  view.innerHTML = `
    <h2>PC vs Switch</h2>
    <p class="lead">Every known difference. <b>Confirmed</b> = from official sources. <b>Likely</b> = follows from confirmed facts. <b>Check in-game</b> = not documented yet.</p>
    <div class="box"><b>Short version:</b> Switch is the same game, but it gets updates <b>later</b>. Right now PC has Norway (Skårland Fjord) with ${pcOnlyFish.length} species (incl. 2 monsters), the level-110 cap and the gear that came with it. Switch doesn't have those yet.</div>
    ${PLATFORM_DIFFS.map(d=>`<div class="diff"><h4>${esc(d.topic)} ${S[d.s]}</h4>
      <div class="cols"><div class="col pc"><strong>🖥️ PC ${d.only==="pc"?"· PC ONLY":""}</strong>${esc(d.pc)}</div><div class="col sw"><strong>🎮 Switch</strong>${esc(d.sw)}</div></div></div>`).join("")}
    <h3>PC-only fish (${pcOnlyFish.length})</h3>
    <div class="list grid">${pcOnlyFish.map(fishCard).join("")}</div>
    <h3>Switch-only content</h3>
    <div class="box">There is no Switch-exclusive fish, waterway or gear. The only Switch-specific things are touch-screen controls, the handheld/tabletop modes, and platform gifts like the 2026 <b>Fishing Celebration Box</b> (also given on Mobile).</div>
    <p class="foot">Data updated ${DATA_UPDATED}. When Norway reaches Switch, the PC-only badges will be removed in an update.</p>`;
  view.querySelectorAll("[data-fish]").forEach(b=>b.onclick=()=>openFish(b.dataset.fish));
  view.querySelectorAll("[data-check]").forEach(b=>b.onclick=e=>{e.stopPropagation(); toggleCaught(b.dataset.check); renderPlatform();});
}

/* ---------- GUIDE ---------- */
function renderGuide(){
  view.innerHTML = `
    <h2>Guide</h2>
    <p class="lead">What the game doesn't explain well. Tap a topic.</p>
    ${GUIDE.map((g,i)=>`<details class="acc" ${i===0?"open":""}><summary>${esc(g.t)}</summary><div class="in">${g.b}</div></details>`).join("")}
    <h3>Your progress</h3>
    <div class="box"><p>Caught species are saved on this device.</p>
    <div class="actions"><button class="btn" id="exp">Export progress</button><button class="btn" id="imp">Import progress</button><button class="btn" id="rst">Reset</button></div></div>
    <p class="foot">Unofficial fan guide. Not affiliated with Fishing Planet LLC. Sources: fishingplanetdb.wiki, official Fishing Planet news, Nintendo eShop. Data updated ${DATA_UPDATED}.</p>`;
  $("#exp").onclick=()=>{ const t=JSON.stringify([...state.caught]); if(navigator.clipboard) navigator.clipboard.writeText(t).then(()=>alertBox("Copied! Paste it somewhere safe.")).catch(()=>prompt("Copy this:",t)); else prompt("Copy this:",t); };
  $("#imp").onclick=()=>{ const t=prompt("Paste exported progress:"); if(!t) return; try{ const a=JSON.parse(t); if(Array.isArray(a)){ state.caught=new Set(a); store.set("caught",a); updateProgress(); alertBox("Imported "+a.length+" species."); } }catch(e){ alertBox("That didn't look right."); } };
  $("#rst").onclick=()=>{ if(confirm("Clear all caught fish?")){ state.caught=new Set(); store.set("caught",[]); updateProgress(); } };
}
function alertBox(m){ sheet(`<h2>Done</h2><p>${esc(m)}</p>`); }

/* ---------- sheet ---------- */
const sheetEl=$("#sheet");
function sheet(html){ $("#sheet-body").innerHTML=html; sheetEl.hidden=false; $(".sheet-panel").scrollTop=0; document.body.style.overflow="hidden"; }
function closeSheet(){ sheetEl.hidden=true; document.body.style.overflow=""; if(state.tab==="fish") drawFishList(); }
sheetEl.addEventListener("click",e=>{ if(e.target.hasAttribute("data-close")) closeSheet(); });
document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&!sheetEl.hidden) closeSheet(); if(e.key==="Enter"&&e.target.matches(".card[role=button]")) e.target.click(); });

/* ---------- boot ---------- */
setPlat(state.plat);
setTab(state.tab);
if("serviceWorker" in navigator && location.protocol==="https:"){ navigator.serviceWorker.register("sw.js").catch(()=>{}); }
})();
