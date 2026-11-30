/* Fishing Planet Field Guide — data
   Sources: fishingplanetdb.wiki (fish, waterways, licenses, tackle), official Fishing Planet
   news (Steam / fishingplanet.com), Nintendo eShop listing. Data current to Nov 2026.
   Setups are expert guidance built per fish "archetype"; exact lure SKUs change with patches. */

const DATA_UPDATED = "Nov 30, 2026";
const LEVEL_CAP = {pc:110, switch:100};
/* baits that only exist for Skårland Fjord (Norway) — PC/PS/Xbox for now */
const NORWAY_BAITS = ["Atlantic Herring","Atlantic Mackerel Cut Baits","Lesser Sand Eel","Seal Blubber"];

/* ---------- WATERWAYS ---------- */
// plat: "all" = PC + Switch, "pc" = PC (and PS/Xbox) only right now
const WATERWAYS = [
  {id:"lone-star", name:"Lone Star Lake", region:"Texas, USA", type:"Lake", lvl:1, fare:0, lic:"Texas", plat:"all",
   note:"Starter lake. Reworked from the ground up in the 'Back to Basics' update on PC. The rework added Guadalupe Bass and Threadfin Shad — if you don't see them on Switch, your version hasn't received the rework yet.",
   tips:["Bluegill and sunfish on a float with Red Worms are your first credits.","Largemouth / Spotted bass on small jigs and worms near weed edges.","Channel catfish on the bottom at dusk with Chicken Liver."]},
  {id:"lesni-vila", name:"Lesni Vila Fishery", region:"Czech Republic", type:"Lake", lvl:3, fare:100, lic:"Czech", plat:"all",
   note:"Classic European coarse fishery (reworked on PC). Great early carp and bream practice. Home of the Perch Bully monster.",
   tips:["Float + Maggots for roach, rudd and perch.","Feeder with Corn / Bread for bream and carp.","Spinners for European perch."]},
  {id:"mudwater", name:"Mudwater River", region:"Missouri, USA", type:"River", lvl:4, fare:1000, lic:"Missouri", plat:"all",
   note:"Slow, muddy river. Lots of species for early levels: bass, gar, catfish, drum, bullheads. Monster: Dendrofin.",
   tips:["Bottom rig with Night Crawlers catches almost everything here.","Shortnose Gar: let them run before setting the hook."]},
  {id:"rocky", name:"Rocky Lake", region:"Colorado, USA", type:"Lake", lvl:5, fare:1700, lic:"Colorado", plat:"all",
   note:"Clear mountain lake — the trout school. Colorado Golden, Greenback Cutthroat, Rainbow trout. Monster: Tyrannotrout.",
   tips:["Light spinning + small spinners/spoons for trout.","Float with Artificial Salmon Eggs or Caddis Larva works all day."]},
  {id:"emerald", name:"Emerald Lake", region:"New York, USA", type:"Lake", lvl:8, fare:2500, lic:"New York", plat:"all",
   note:"Pike, walleye, sauger, perch, crappie and pickerel. Monster: Pikeslasher.",
   tips:["Walleye/Sauger: jig the bottom at dawn & dusk.","Pike: spoons and minnow lures along weed lines — use a steel leader."]},
  {id:"neherrin", name:"Neherrin River", region:"North Carolina, USA", type:"River", lvl:10, fare:2800, lic:"North Carolina", plat:"all",
   note:"Bass, carp, gar, flathead catfish, shad. Monster: Eldergar.",
   tips:["Smallmouth on crankbaits in current seams.","Flatheads at night on live bait (Advanced license needed for night)."]},
  {id:"ghent", name:"Ghent-Terneuzen Canal", region:"Netherlands", type:"River", lvl:12, fare:3300, lic:"Netherlands", plat:"all",
   note:"Urban canal (reworked on PC). Zander, perch, eel, bream, roach, flounder, mullet. Monster: Eel Cannibal.",
   tips:["Zander on jigheads + shads dragged along the bottom.","Eels on worms at night."]},
  {id:"falcon", name:"Falcon Lake", region:"Oregon, USA", type:"Lake", lvl:14, fare:4000, lic:"Oregon", plat:"all",
   note:"Trout and bass lake: Rainbow, Brown, Cutthroat, Oregon Redband. Monster: Rainbow Outlaw.",
   tips:["Smallmouth on tubes and jigs near rocks.","Redband trout on small spinners."]},
  {id:"everglades", name:"Everglades", region:"Florida, USA", type:"River", lvl:18, fare:6500, lic:"Florida", plat:"all",
   note:"Mixed fresh/brackish swamp: tarpon, snook, red drum, gar, peacock bass, oscar, bowfin. Monster: Terror Tarpon.",
   tips:["Tarpon need heavy gear — braid + strong fluoro leader.","Butterfly Peacock Bass on poppers and minnows."]},
  {id:"tiber", name:"Tiber River", region:"Italy", type:"River", lvl:20, fare:6500, lic:"Italy", plat:"all",
   note:"European river: wels catfish, barbel, chub, trout varieties, grayling, asp, eel. Monster: Grayling Wrestler.",
   tips:["Wels: heavy bottom rig with Large Liver or big cutbait.","Marble trout on minnow lures in fast water."]},
  {id:"white-moose", name:"White Moose Lake", region:"Alberta, Canada", type:"Lake", lvl:22, fare:6800, lic:"Alberta", plat:"all",
   note:"Northern lake: pike, lake trout, whitefish, burbot, walleye, splake, salmon. Monster: Voodoo Fish.",
   tips:["Lake trout sit deep — use heavy spoons or jigs.","Burbot at night on the bottom."]},
  {id:"quanchkin", name:"Quanchkin Lake", region:"Louisiana, USA", type:"Lake", lvl:26, fare:6800, lic:"Louisiana", plat:"all",
   note:"Bayou lake: Alligator Gar, Blue & Flathead catfish, buffalo, bass. Monster: Zombie Cat.",
   tips:["Alligator Gar: big cutbait on wire leader, give it time.","Blue catfish on Large Cutbait at dusk."]},
  {id:"saint-croix", name:"Saint-Croix Lake", region:"Michigan, USA", type:"Lake", lvl:30, fare:7800, lic:"Michigan", plat:"all",
   note:"Muskie heaven (Muskie, Tiger, Clear), plus trout, salmon, sturgeon, walleye. Monster: Muskie Golem.",
   tips:["Muskie: heavy casting rod, wire leader, big jerkbaits/swimbaits/bucktails.","Lake Sturgeon on the bottom with Night Crawlers bunches."]},
  {id:"san-joaquin", name:"San Joaquin Delta", region:"California, USA", type:"River", lvl:34, fare:7800, lic:"California", plat:"all",
   note:"Striped bass, steelhead, Chinook, White Sturgeon, catfish. Monster: Gourmet Bass.",
   tips:["Striped bass on swimbaits or live shiners.","White Sturgeon: heavy bottom rod and patience."]},
  {id:"kaniq", name:"Kaniq Creek", region:"Alaska, USA", type:"River", lvl:38, fare:8000, lic:"Alaska", plat:"all",
   note:"Salmon run river: Chinook, Coho, Chum, Pink, Sockeye, plus Dolly Varden, Bull Trout, grayling. Monster: Albino Blackfish. Alaska's Advanced license does NOT allow boat fishing.",
   tips:["Salmon: spoons/spinners through runs, or float-drift Spawn Sacks.","Sockeye are picky — small bright lures."]},
  {id:"sander", name:"Sander Baggersee Lake", region:"Germany", type:"Lake", lvl:42, fare:8000, lic:"Germany", plat:"all",
   note:"Big European lake: zander, wels, carp family (bighead, silver, grass), tench, bream. Monster: Black Whisker.",
   tips:["Zander and perch on jigs.","Carp with boilies on hair rigs from rod stands."]},
  {id:"dnipro", name:"Dnipro River", region:"Ukraine", type:"River", lvl:46, fare:9000, lic:"Ukraine", plat:"all",
   note:"Huge species list: beluga, sterlet, asp, zander, many breams/roach, gobies. Monsters: Sturgeon Leviathan, Thorn-Ripper. Now Qualifier 3 of the Mighty Carp Tour.",
   tips:["Beluga: heaviest bottom setup you own with big fish baits.","Asp chase fast spoons near the surface."]},
  {id:"selegne", name:"Selegne River", region:"Mongolia", type:"River", lvl:48, fare:10000, lic:"Mongolia", plat:"all",
   note:"Taimen, lenok, grayling, omul, whitefish, burbot. Monster: Taimen-Khan.",
   tips:["Taimen hit Mouse Lures and big spoons at dusk.","Lenok on spinners in riffles."]},
  {id:"weeping-willow", name:"Weeping Willow Fisheries", region:"United Kingdom", type:"Lake", lvl:50, fare:10000, lic:"United Kingdom", plat:"all",
   note:"Dedicated carp venue: Common, Mirror, Leather, Ghost, Grass, F1 carp, tench, crucian. Monster: Carp Colossus. UK Advanced license does NOT allow boats.",
   tips:["Groundbait/feeders + boilies on rod stands with bite alarms.","Pop-ups over weed, sinking boilies on clean bottom."]},
  {id:"blue-crab", name:"Blue Crab Island", region:"Mississippi, USA", type:"Lake", lvl:54, fare:12000, lic:"Mississippi", plat:"all",
   note:"Saltwater-influenced: redfish, black drum, bonefish, permit, tarpon, flounder, snook, gizzard shad. Monster: Ghost Peacock Bass.",
   tips:["Permit/bonefish on crabs and shrimp.","Shoal and peacock bass on topwater."]},
  {id:"maku-maku", name:"Maku-Maku Lake", region:"Peru", type:"Lake", lvl:58, fare:15000, lic:"Peru", plat:"all",
   note:"First Amazon venue: piranhas, arapaima, peacock bass, arowana, payara, brycon, catfish. Monsters: Elusive Arapaima, Cyber/Mega Piranha.",
   tips:["Always use wire/titanium leaders — piranhas bite through everything else.","Arapaima: heavy rod, big baits, they breathe at the surface — watch for rolls."]},
  {id:"marron", name:"Marron River", region:"Bolivia", type:"River", lvl:63, fare:17000, lic:"Bolivia", plat:"all",
   note:"Redtail catfish, tambaqui, red peacock bass, payara. Monster: Wailing Catfish.",
   tips:["Tambaqui on palm fruits (Jauari / Moriche) on the bottom.","Redtail catfish on fish baits at night."]},
  {id:"amazonian-maze", name:"Amazonian Maze", region:"Brazil", type:"River", lvl:68, fare:20000, lic:"Brazil", plat:"all",
   note:"Piraiba (giant catfish), Bull Shark, electric eel, Orinoco peacock bass, arapaima. Monster: Fighter Shark.",
   tips:["Piraiba needs your heaviest freshwater bottom gear.","Bull shark: wire leader, big cutbait."]},
  {id:"congo", name:"Congo River", region:"Congo", type:"River", lvl:75, fare:24000, lic:"Congo", plat:"all",
   note:"Goliath Tigerfish, Nile Perch, Vundu, many African catfish and labeos. Monster: Mighty M'Benga.",
   tips:["Goliath Tigerfish: wire leader, big swimbaits or live baitfish.","Nile Perch grow huge — heavy casting / bottom gear."]},
  {id:"kaiji", name:"Kaiji No Ri", region:"Japan", type:"Ocean", lvl:83, fare:33000, lic:"Japan", plat:"all",
   note:"First ocean venue: trolling, jigging, tuna, amberjack, grouper, squid, marlin. Monsters: Grouperzilla, Striped Blade. Yachts support Fishing Together (2–4 players).",
   tips:["Squid on Squid Jigs at night.","Bluefin tuna: trolling skirts + heavy lever-drag reels."]},
  {id:"noomaa", name:"Noomaa Kuda Atholhu", region:"Maldives", type:"Ocean", lvl:94, fare:40000, lic:"Maldives", plat:"all",
   note:"Tropical ocean: black marlin, sailfish, swordfish, wahoo, GT, reef sharks, snappers. Monsters: Hordecuda, Night Windrazor.",
   tips:["Swordfish are a night deep-drop target.","GT on saltwater poppers over reef edges."]},
  {id:"skarland", name:"Skårland Fjord", region:"Norway", type:"Ocean", lvl:105, fare:50000, lic:"Norway", plat:"pc",
   areas:["Ranvika Marina","Skarvika"],
   note:"Released Dec 18, 2025 on PC/PlayStation/Xbox. 25 brand-new cold-water species (79 with all forms), Greenland & Porbeagle sharks, halibut, cod, sturgeon. Monsters: Fenrivore, Helgaflut. Brought the Valkyrie ice-breaking boat, rough-water zones, level cap 100 → 110, and new brands Njörinvik, AquaVolt (electric gear) and Tungsten (terminal tackle). NOT on Switch yet — the devs said Switch/Mobile versions are still being worked on.",
   tips:["Cod, ling, cusk: heavy jigging with Pilkers / Nordic Pilkers.","Greenland Shark: deep bottom with Seal Blubber.","Halibut: big baits, strong leader, steady pressure."]},
];
const UPCOMING = [
  {name:"Cassowary Coast", region:"Australia", note:"Announced in Nov 2026 Dev Diaries: freshwater River Area unlocks at level 44, saltwater Estuary at level 78. Brings Fishing Together to freshwater. Expect PC/console first, Switch later."}
];

/* ---------- LICENSES (1 real day each, credits) ---------- */
const LICENSES = [
 ["Texas",100,200,true],["Czech",150,300,false],["Missouri",200,400,true],["Colorado",300,600,false],["New York",400,900,true],
 ["North Carolina",500,1100,false],["Netherlands",500,1500,false],["Oregon",1000,2000,true],["Florida",2000,4000,false],
 ["Italy",2000,4000,true],["Alberta",2000,4000,true],["Louisiana",2500,5000,false],["Michigan",4000,8000,true],
 ["California",4000,8000,true],["Alaska",4000,8000,false],["Germany",4000,8000,true],["Ukraine",4000,8000,true],
 ["Mongolia",4000,8000,true],["United Kingdom",4000,8000,false],["Russia",4000,8000,true],["Mississippi",5000,10000,true],
 ["Peru",5000,10000,true],["Bolivia",5000,10000,true],["Brazil",6000,12000,true],["Congo",6000,12000,true],
 ["Japan",10000,15000,true],["Maldives",10000,15000,true],["Norway",15000,22000,true]
];

/* ---------- SETUP ARCHETYPES ---------- */
const SETUPS = {
 micro:{t:"Small baitfish (float)",icon:"🐟",rod:"Light float rod 3.0–4.0 m (or telescopic), cast weight 2–10 g",reel:"Small spinning reel, size 1000–2000",line:"Mono 1.5–2.5 kg (3–5 lb)",leader:"None needed (or 1 kg mono)",hook:"#12–#16",float:"Small sensitive float 1–3 g; depth just off bottom",bait:["Maggots","Pinkies","Bread","Bloodworms","Red Worms (small)","Dough Balls"],lures:["Nano Spinners","Nano Spoons (perch/shiner types)"],how:"Set float depth so bait sits 10–20 cm above bottom. Strike on any dip. These are worth little alone — use them as live bait (Shiners/Minnows) for bass, pike, catfish.",when:"All day; best morning/evening.",drag:"Low (25–35% of line)"},
 panfish:{t:"Panfish (sunfish, crappie, perch)",icon:"🐠",rod:"Ultralight/light spinning or float rod, 1.8–3.5 m, 1–10 g",reel:"Spinning 1000–2500",line:"Mono or fluoro 2–3 kg (4–6 lb)",leader:"Optional fluoro 2 kg",hook:"#8–#12",float:"Small float, bait mid-depth near weeds/structure",bait:["Red Worms","Crickets","Wax Worms","Mayflies","Maggots","Small Minnows (crappie/perch)"],lures:["Nano Spinners","Spinners #0–#1","Grubs on light jigheads","Mini Cranks","Larvae"],how:"Float a worm or cricket near weed edges, docks, and lily pads. For crappie and perch, slow-twitch tiny grubs or spinners. Perch school — when you catch one, stay.",when:"Daytime; crappie best at dusk.",drag:"Low–medium"},
 bass:{t:"Black bass (largemouth, smallmouth, spotted…)",icon:"🎯",rod:"Medium or medium-heavy casting/spinning rod 2.0–2.3 m, 7–28 g",reel:"Baitcaster or spinning 2500–3000, drag ≥ 6 kg",line:"Braid 9–14 kg (20–30 lb) or mono/fluoro 5–7 kg",leader:"Fluorocarbon 5–7 kg (helps in clear water)",hook:"#1 to #4/0 (live Shiners on #4/0)",float:"—",bait:["Shiners","Small Minnows","Crawfish","Night Crawlers","Leeches"],lures:["Bass Jigs","Worms (Texas rig)","Spinnerbaits","Crankbaits","Craws","Frogs","Poppers","Walkers","Buzzbaits","Tubes (smallmouth)","Minnows/Jerkbaits"],how:"Work cover: weeds, lily pads, logs, rock drops. Morning/evening = topwater (Poppers, Walkers, Frogs, Buzzbaits). Midday = slow bottom presentations (jigs, worms, craws) with Lift & Drop or Twitching. Smallmouth love rocks + current — crankbaits and tubes.",when:"Dawn & dusk peaks; overcast days are great for spinnerbaits.",drag:"Medium (~40–50% of line)"},
 peacock:{t:"Peacock bass & tropical predators",icon:"🦚",rod:"Medium-heavy/heavy casting rod 2.0–2.3 m, 14–56 g",reel:"Baitcaster, drag ≥ 8–10 kg",line:"Braid 18–27 kg (40–60 lb)",leader:"Fluorocarbon 14–23 kg",hook:"#2/0–#6/0",float:"—",bait:["Small Tilapia","Aracu Minnow","Dead Lambari Fish","Shiners (US venues)"],lures:["Poppers","Walkers","Minnows","Jerkbaits","Spinnerbaits","Swimbaits","Bucktails"],how:"Explosive topwater hits — keep fishing the lure after a miss. Fast, erratic retrieves (Twitching / walk-the-dog) near submerged trees and drop-offs. Don't set the hook until the rod loads.",when:"Mornings and late afternoon; sunny days fine.",drag:"Medium-high"},
 pike:{t:"Pike, pickerel, taimen",icon:"🐊",rod:"Medium-heavy spinning or casting rod 2.1–2.7 m, 15–60 g",reel:"Spinning 3000–4000 or baitcaster, drag ≥ 8 kg",line:"Braid 11–18 kg (25–40 lb)",leader:"STEEL or TITANIUM leader — mandatory (teeth cut fluoro)",hook:"#1/0–#5/0 (live bait on #2/0–#4/0)",float:"Big pike float for live bait",bait:["Large Minnows","Shiners","Small Cutbait","Frog","Drowned Mouse (taimen)"],lures:["Casting Spoons","Spinners #3–#5","Minnows","Jerkbaits","Spinnerbaits","Swimbaits","Shads on jigheads","Mouse Lures (taimen at dusk)"],how:"Retrieve spoons and minnow lures along weed lines and drop-offs. Stop & Go triggers following fish. Pickerel are smaller pike — downsize everything (spinners, small spoons, 5–7 kg braid). Taimen: big spoons/mouse lures in current at dusk.",when:"Morning, evening, cloudy days.",drag:"Medium"},
 muskie:{t:"Muskie (incl. Tiger & Clear)",icon:"👑",rod:"Heavy/X-heavy casting rod 2.3–2.6 m, 40–150 g",reel:"Large baitcaster, drag ≥ 12–15 kg",line:"Braid 27–36 kg (60–80 lb)",leader:"Steel/titanium 25+ kg",hook:"#4/0–#8/0",float:"Big float for live suckers/large minnows",bait:["Large Minnows","Large Cutbait"],lures:["Bucktails","Jerkbaits","Swimbaits","Big Minnows","Plugs","Big Spinnerbaits"],how:"Fish of 10,000 casts: cover water with big lures. Muskie follow lures — use Stop & Go and erratic twitches at the end of the retrieve. Fight with the rod low; keep steady pressure.",when:"Low light, overcast, wind.",drag:"High (set below line test!)"},
 zander:{t:"Walleye, zander, sauger",icon:"🌙",rod:"Medium spinning rod 2.1–2.7 m, 7–35 g",reel:"Spinning 2500–3000",line:"Braid 7–11 kg",leader:"Fluoro 4–7 kg (zander teeth are small; fluoro is fine)",hook:"#2–#2/0",float:"Float at dusk with live minnow just off bottom",bait:["Small Minnows","Night Crawlers","Leeches"],lures:["Shads / Grubs / Saltwater Twisters on jigheads","Crankbaits (deep)","Minnows","Jigging Spoons"],how:"Bottom-oriented: cast, let the jig hit bottom, then Lift & Drop. Bites come on the drop — watch the line. Deep crankbaits trolled/retrieved along drop-offs also work.",when:"Dawn, dusk and night (Advanced license for night).",drag:"Medium"},
 trout:{t:"Trout, char, grayling, lenok",icon:"🎣",rod:"Ultralight/light spinning rod 1.8–2.4 m, 2–15 g (or float rod)",reel:"Spinning 1000–2500",line:"Fluoro or mono 2–4 kg (4–8 lb)",leader:"Fluoro 2–3 kg",hook:"#6–#12",float:"Light float, drift with current",bait:["Artificial Salmon Eggs","Natural Eggs","Caddis Larva","Mayflies","Red Worms","Grasshoppers","Brown Trout Eggs"],lures:["Spinners #0–#3","Nano/Narrow/Flat Spoons","Minnows (small)","Nymphs","Mini Cranks","Larvae"],how:"Clear water = light line. Cast upstream/across and retrieve with current. Stop & Go spinners. Float-drift eggs through riffles. Lake trout & big char go deep — heavier spoons/jigs and 5–7 kg line.",when:"Morning & evening; overcast.",drag:"Low (light line breaks fast)"},
 salmon:{t:"Salmon, steelhead, sea trout",icon:"🐉",rod:"Medium-heavy spinning rod 2.4–3.0 m, 15–50 g",reel:"Spinning 3000–4000, drag ≥ 8 kg",line:"Braid 11–18 kg or mono 7–9 kg",leader:"Fluoro 7–9 kg",hook:"#1–#3/0",float:"Float-drift rig for eggs/spawn sacks",bait:["Spawn Sack","Natural Eggs","Artificial Salmon Eggs","Shrimp","Lesser Sand Eel (Norway, PC)"],lures:["Casting Spoons","Spinners #3–#5","Minnows","Plugs","Jigging Spoons"],how:"Find runs and pools. Cast across current, let the spoon swing downstream. Salmon jump and run hard — let them run, recover line when they stop. Steelhead respond well to float-drifted eggs.",when:"Morning; cloudy days.",drag:"Medium"},
 lightspin:{t:"Light predators (shad, whitefish, sleeper)",icon:"✨",rod:"Light spinning or float rod 2.1–3.5 m, 3–15 g",reel:"Spinning 1500–2500",line:"Mono/fluoro 2–4 kg",leader:"Fluoro 2 kg",hook:"#6–#12",float:"Small float, mid-depth",bait:["Maggots","Bloodworms","Caddis Larva","Red Worms","Small Minnows"],lures:["Nano Spinners","Small Spoons","Mini Cranks","Larvae","Nymphs"],how:"Small, quick presentations. Shad and whitefish school — a small spoon or nymph retrieved steadily will find them. Float with larvae for whitefish.",when:"Daytime.",drag:"Low"},
 spinpred:{t:"Schooling predators (asp, white/yellow bass)",icon:"⚡",rod:"Medium-light/medium spinning 2.1–2.7 m, 5–30 g",reel:"Spinning 2500",line:"Braid 5–9 kg",leader:"Fluoro 3–5 kg",hook:"#4–#1/0",float:"—",bait:["Small Minnows","Shiners"],lures:["Casting Spoons","Spinners","Minnows","Mini Cranks","Jigging Spoons"],how:"Look for surface activity. Long casts with spoons, fast retrieve. Asp love fast lures near the surface in current.",when:"Morning/evening feeding frenzies.",drag:"Medium"},
 cyprinid:{t:"Coarse fish (bream, roach, tench, barbel…)",icon:"🍞",rod:"Feeder/bottom rod 3.0–3.9 m (or match/float rod)",reel:"Spinning 2500–4000 (bait-runner style for bottom)",line:"Mono 3–6 kg",leader:"Mono 2–4 kg",hook:"#8–#14 (barbel/tench #4–#8)",float:"Waggler/float with bait on bottom; or feeder basket",bait:["Maggots","Caster Maggots","Corn","Sweet Corn","Bread","Pearl Barley","Peas","Bloodworms","Red Worms","Pellets (barbel)"],lures:["—"],how:"Feed the swim! Use a feeder with groundbait to pull fish in, then cast to the same spot every time. Put the rod on a rod stand and watch the tip / float. Barbel & tench: heavier hooks with pellets/worms on the bottom.",when:"Morning & evening; bream at night.",drag:"Low–medium"},
 carp:{t:"Carp (common, mirror, grass, F1…)",icon:"🥔",rod:"Carp/feeder rod 3.6–3.9 m, high max load",reel:"Big-pit spinning 5000–6000 with free-spool, drag ≥ 10 kg",line:"Mono 7–11 kg (or braid 14+ kg)",leader:"Hooklink 5–9 kg",hook:"#2–#8 on hair rig",float:"Method/cage feeder; bite alarm + rod stand",bait:["Boilies (sinking & pop-up)","Pellets","Corn","Sweet Corn","Bread with Honey","Dough Balls","Pea Dough"],lures:["—"],how:"Bait a spot with groundbait/feeder, cast repeatedly to the same spot, set rods on stands with bite alarms. Pop-ups over weed/silt, sinking boilies on clean bottom. Grass carp also take Vegetables/corn. Bighead & silver carp feed on plankton-like baits.",when:"Dawn, dusk, night.",drag:"Medium; let it run"},
 catfish:{t:"Catfish (channel, blue, flathead, wels, Amazon/African)",icon:"🐋",rod:"Heavy bottom rod 2.4–3.3 m, max load 15–40 kg",reel:"Large spinning 6000–8000 or baitcaster, drag ≥ 12–20 kg",line:"Braid 23–45 kg (50–100 lb)",leader:"Strong mono/fluoro 18–36 kg (wire in Amazon/Congo)",hook:"#2/0–#10/0 (circle hooks preferred)",float:"Big float or bottom sinker 28–70 g on rod stand",bait:["Chicken Liver","Large Liver","Medium/Large/Huge Cutbait","Fish Head","Gutted Fish","Large Minnows","Night Crawlers","Canned Meat","Buffalo Kidneys"],lures:["—"],how:"Bottom rig on rod stands near deep holes and channels. Let the fish take line and then set. Channel cats are fine on 9–14 kg; blues, flatheads, wels, piraiba, vundu need your heaviest gear.",when:"Dusk & night (Advanced license).",drag:"High"},
 gar:{t:"Gar & bowfin",icon:"🦖",rod:"Medium-heavy/heavy casting rod 2.1–2.7 m",reel:"Baitcaster, drag ≥ 8–15 kg",line:"Braid 14–36 kg",leader:"Wire or heavy fluoro (gar teeth fray line)",hook:"#2/0–#8/0",float:"Big float with live/dead fish",bait:["Large Minnows","Shiners","Small Cutbait","Large Cutbait (alligator gar)"],lures:["Minnows","Spinnerbaits","Frogs (bowfin)"],how:"Gar have bony mouths — let them run with bait before striking, then set hard. Alligator gar are giants; treat like big catfish.",when:"Warm afternoons.",drag:"Medium-high"},
 bottomfeeder:{t:"Drum, suckers, buffalo, bullheads, flounder",icon:"🪨",rod:"Medium bottom/feeder rod 2.7–3.6 m",reel:"Spinning 3000–4000",line:"Mono 4–9 kg",leader:"Mono 3–6 kg",hook:"#2–#8",float:"Bottom sinker 14–28 g or feeder",bait:["Night Crawlers","Red Worms","Crawfish Cut","Corn","Dough Balls","Shrimp","Mussel Meat"],lures:["—"],how:"Simple bottom rig on a rod stand. Buffalo respond to corn/dough with groundbait. Drum love crawfish and worms.",when:"All day.",drag:"Medium"},
 sturgeon:{t:"Sturgeon & beluga",icon:"🦕",rod:"X-heavy bottom rod, max load 30+ kg",reel:"Large spinning 8000–10000 / saltwater reel, drag ≥ 20 kg",line:"Braid 36–60 kg",leader:"Heavy mono 30–45 kg",hook:"#4/0–#10/0 (sterlet: #2–#6)",float:"Heavy sinker 56–70 g, rod stand",bait:["Night Crawlers (bunch)","Large Cutbait","Fish Head","Mussel Meat","Shrimp","Sea Worms"],lures:["—"],how:"Long waits on the bottom in deep channels. When it bites, it pulls slowly — let it load the rod. Fights are long; keep drag below line strength and avoid overloading the rod. Sterlet is small — use light carp gear.",when:"Night & early morning.",drag:"High, steady"},
 eel:{t:"Eels, burbot, weatherfish",icon:"〰️",rod:"Medium bottom rod 2.7–3.3 m",reel:"Spinning 3000",line:"Mono 4–7 kg",leader:"Mono 3–5 kg",hook:"#2–#8",float:"Bottom sinker, rod stand",bait:["Night Crawlers","Red Worms","Small Cutbait","Small Minnows","Bloodworms"],lures:["—"],how:"Bottom fish at night. Eels try to wrap you in snags — reel immediately and firmly.",when:"Night (Advanced license).",drag:"Medium-high"},
 toothy:{t:"Toothy predators (piranha, payara, tigerfish, arowana…)",icon:"🦷",rod:"Medium-heavy/heavy spinning or casting 2.1–2.7 m, 14–60 g",reel:"Spinning 4000 or baitcaster, drag ≥ 8–12 kg",line:"Braid 14–27 kg",leader:"STEEL/TITANIUM — mandatory",hook:"#1/0–#6/0",float:"Float with fish chunks for piranhas",bait:["Amazonian Sardine","Dead Lambari Fish","Small Cutbait","Meat Chunk","Small Tilapia"],lures:["Spoons","Minnows","Poppers (arowana)","Spinners","Swimbaits","Bucktails"],how:"Wire leader always. Piranhas: chunk baits on a float. Payara/tigerfish: fast minnows and spoons in current; they jump — keep tension. Arowana take surface lures and insects.",when:"Day; payara mornings.",drag:"Medium-high"},
 bigpred:{t:"Giant predators (arapaima, Nile perch, goliath tiger)",icon:"🦈",rod:"X-heavy casting/bottom rod, max load 25–40 kg",reel:"Big baitcaster or saltwater reel, drag ≥ 15–25 kg",line:"Braid 36–60 kg",leader:"Steel/titanium 30+ kg (fluoro 45 kg for arapaima)",hook:"#6/0–#10/0",float:"Huge float or bottom rig",bait:["Small Tilapia","Large Cutbait","Huge Cutbait","Aracu Minnow","Gutted Fish"],lures:["Big Swimbaits","Big Minnows","Plugs"],how:"Arapaima surface to breathe — cast near rolls. Long fights: keep the rod angle, ease drag when tension goes red, never let slack happen.",when:"Morning & evening.",drag:"High"},
 omni:{t:"Tropical omnivores (tambaqui, aracu, tilapia, labeo…)",icon:"🌴",rod:"Medium feeder/bottom rod or float rod",reel:"Spinning 3000–4000",line:"Mono 5–9 kg",leader:"Mono/fluoro 4–7 kg",hook:"#2–#1/0 (tilapia #6–#8)",float:"Float or bottom feeder",bait:["Jauari Palm Fruit","Moriche Palm Fruit","Camu-Camu","Rubber Tree Seeds","Corn","Dough Balls","Bread","Vegetables","Red Worms"],lures:["Small spinners (aracu)"],how:"Fruit and seed baits on the bottom or under a float near flooded trees. Tambaqui fight hard — medium-heavy gear. Groundbait helps.",when:"Daytime.",drag:"Medium"},
 inshore:{t:"Inshore saltwater (redfish, snook, bonefish, permit, stripers)",icon:"🦀",rod:"Medium-heavy saltwater spinning 2.1–2.7 m",reel:"Saltwater spinning 4000–6000, drag ≥ 10 kg",line:"Braid 14–23 kg",leader:"Fluoro 11–18 kg",hook:"#1–#5/0",float:"Popping float for shrimp",bait:["Shrimp","Gulf Shrimp","Peeler Crab","Crab","Sand Fleas","Finger Mullets","Split Tail Mullet","Clam Meat"],lures:["Saltwater Slugs","Saltwater Twisters","Saltwater Spoons","Swimbaits","Shads","Poppers"],how:"Fish structure, grass flats and channel edges. Bonefish & permit are spooky — crabs/shrimp on light leaders. Snook hide under mangroves. Striped bass hit swimbaits and live shiners.",when:"Moving tide/moving light.",drag:"Medium-high"},
 tarpon:{t:"Tarpon",icon:"🌊",rod:"Heavy saltwater rod 2.1–2.4 m",reel:"Saltwater spinning/baitcaster, drag ≥ 15 kg",line:"Braid 27–36 kg",leader:"Heavy fluoro 27–36 kg",hook:"#4/0–#7/0",float:"—",bait:["Finger Mullets","Split Tail Mullet","Crab","Large Minnows"],lures:["Swimbaits","Plugs","Saltwater Slugs"],how:"Tarpon jump repeatedly — bow the rod (lower it) on jumps to avoid breaking off. Hard-mouthed: strong hookset.",when:"Dawn, dusk, night.",drag:"High"},
 pelagic:{t:"Offshore pelagics (tuna, mahi, wahoo, mackerel, barracuda)",icon:"🛥️",rod:"Trolling rod (rod holder) or heavy saltwater spinning",reel:"Lever-drag trolling reel / large saltwater reel, drag ≥ 15–40 kg",line:"Braid 36–80 kg",leader:"Fluoro 36–60 kg (wire for wahoo/barracuda/king mackerel)",hook:"#4/0–#10/0",float:"—",bait:["Scaled Sardines","Small/Large Flying Fish","Indian Ocean Squid","Japanese Flying Squid","Japanese Jack Mackerel","Bluey"],lures:["Trolling Skirts","Trolling Octopuses","Jigging Spoons","Saltwater Spoons","Saltwater Poppers","Plugs","Pilkers"],how:"Troll from the yacht with rods in holders at the right speed for the lure. When a rod goes off, take it and fight. Bonito/skipjack/mackerel = small skirts; yellowfin/bigeye/bluefin = big gear. Wahoo & barracuda need wire.",when:"Morning; follow bird/fish activity.",drag:"High"},
 gt:{t:"Reef brawlers (GT, amberjack, dogtooth)",icon:"💪",rod:"Heavy jigging/popping rod",reel:"Large saltwater spinning, drag ≥ 20 kg",line:"Braid 45–80 kg",leader:"Fluoro 45–80 kg",hook:"#5/0–#10/0",float:"—",bait:["Japanese Jack Mackerel","Scaled Sardines","Indian Ocean Squid"],lures:["Saltwater Poppers","Jigging Spoons","Pilkers","Swimbaits"],how:"Poppers over reef edges for GT; vertical jigging for amberjack and dogtooth. Lock down drag and pull them away from the reef immediately or they cut you off.",when:"Morning & tide changes.",drag:"Very high"},
 billfish:{t:"Billfish (marlin, sailfish, swordfish)",icon:"🗡️",rod:"Big-game trolling rod",reel:"Big-game lever-drag reel, max drag",line:"Braid/mono 60–130 kg",leader:"Mono/fluoro 60–130 kg",hook:"#7/0–#12/0",float:"—",bait:["Large Flying Fish","Luminous Flying Fish (night)","Japanese Flying Squid","Split Tail Mullet"],lures:["Trolling Skirts","Trolling Octopuses","Plugs"],how:"Troll big skirts/flying fish. Swordfish = night deep-drop with luminous baits. Fights are long: pump and wind, keep tension, ease drag on runs. Team up in Fishing Together for these.",when:"Day trolling; swordfish at night.",drag:"Max safe"},
 reef:{t:"Reef bottom fish (grouper, snapper, jobfish, sweetlips…)",icon:"🪸",rod:"Heavy saltwater bottom/jigging rod",reel:"Saltwater reel, drag ≥ 15–25 kg",line:"Braid 36–60 kg",leader:"Fluoro 30–60 kg",hook:"#3/0–#10/0 (small reef fish #1–#2/0)",float:"Heavy sinker / Head Starter Sinker",bait:["Indian Ocean Squid","Indo-Pacific Swimming Crab","Shrimp","Small Cutbait","Scaled Sardines","Japanese Spiny Lobster"],lures:["Jigging Spoons","Pilkers","Saltwater Twisters","Squid Jigs"],how:"Drop straight to the bottom over reefs. Groupers dive into rocks after hookup — crank hard and pump immediately. Smaller reef fish (unicornfish, swallowtail, scad) use light saltwater gear.",when:"Day; grouper all day.",drag:"Very high (groupers)"},
 coldbottom:{t:"Cold-water bottom fish (cod, ling, halibut, hake…) — Norway",icon:"❄️",rod:"Heavy saltwater jigging/bottom rod",reel:"Saltwater reel (AquaVolt electric reels shine for deep drops), drag ≥ 15–30 kg",line:"Braid 30–60 kg",leader:"Fluoro 30–45 kg",hook:"#2/0–#10/0",float:"Heavy sinkers / Head Starter Sinker",bait:["Atlantic Herring","Atlantic Mackerel Cut Baits","Lesser Sand Eel","Clam Meat","Sea Worms","Japanese Flying Squid"],lures:["Pilkers","Nordic Pilkers","Mini Pilkers","Fish Pilkers","Baby Halibuts","Jigging Spoons","Saltwater Twisters"],how:"Find depth on the sonar, drop pilkers to the bottom and jig. Halibut: big baits/Baby Halibut lures, they make powerful dives. Use the Valkyrie for rough-water zones. PC/PS/Xbox only right now.",when:"All day.",drag:"High"},
 shark:{t:"Sharks",icon:"🦈",rod:"Heavy saltwater bottom/trolling rod",reel:"Large saltwater reel, drag ≥ 20–40 kg",line:"Braid 45–100 kg",leader:"Steel/titanium — mandatory",hook:"#6/0–#12/0",float:"Big float or heavy bottom rig",bait:["Huge Cutbait","Large Fish Strips","Gutted Fish","Fish Head","Seal Blubber (Greenland Shark)","Atlantic Herring"],lures:["—"],how:"Wire leaders always. Blacktips are smaller — medium-heavy saltwater. Greenland shark sits very deep in the fjord: heavy sinker, Seal Blubber, patience. Spiny dogfish: light saltwater bottom rig.",when:"Dusk & night.",drag:"High"},
 smallsalt:{t:"Small saltwater baitfish (herring, mackerel, scad, anchovy)",icon:"🐡",rod:"Light saltwater spinning/float rod",reel:"Spinning 2500–3000",line:"Braid/mono 3–7 kg",leader:"Fluoro 2–4 kg",hook:"#6–#12",float:"Float or small sinker",bait:["Shrimp","Small Cutbait","Sea Worms","Ragworms","Clam Meat"],lures:["Mini Pilkers","Saltwater Spoons (small)","Nano Spoons","Saltwater Twisters (small)"],how:"These school near the surface/mid-water. Small spoons or tiny pilkers. Great live/cut bait for bigger predators (keep a few!).",when:"Day.",drag:"Low"},
 squid:{t:"Squid",icon:"🦑",rod:"Light-medium saltwater (eging) rod",reel:"Spinning 2500–3000",line:"Braid 4–7 kg",leader:"Fluoro 3–5 kg",hook:"Squid jig (no hook)",float:"—",bait:["—"],lures:["Squid Jigs","Glowing Squids","Squid Chains"],how:"Cast, let the jig sink, then sharp upward jerks with pauses (Lift & Drop). Squid grab on the fall. Glowing jigs at night.",when:"Night best.",drag:"Low (squid tear off)"},
 monster:{t:"Monster fish",icon:"👹",rod:"Your strongest rod for that species type",reel:"Highest-drag reel you own",line:"Max test you can balance",leader:"Max (wire for toothy species)",hook:"Largest suitable",float:"—",bait:["Special monster baits from missions (e.g. Zombie Bait, Skull Bait, Voodoo Shells, Technoplankton, Mutant Lobster, Frankenbait)"],lures:["Monster Lures"],how:"Monsters are mission/event fish. Check the Missions tab — many require a specific bait or lure. Use the strongest balanced gear and manage drag carefully.",when:"See mission description.",drag:"Max safe"},
};

/* ---------- FISH ----------
 name | classes (Y C T U M) | waterways (; separated, + = more locations) | setup | note  */
const FISH_RAW = `African Big Eye Catfish|CTU|Congo River|catfish|
African Pike|CTU|Congo River|toothy|Wire leader.
African Sharptooth Catfish|CTU|Congo River|catfish|
African Tigerfish|CTU|Congo River|toothy|Fast spoons in current; jumps a lot.
Alaska Blackfish|CT|Kaniq Creek|micro|
Albacore|CTU|Kaiji No Ri;Noomaa Kuda Atholhu|pelagic|Medium trolling skirts.
Albino Blackfish|M|Kaniq Creek|micro|Monster version of the blackfish — tiny gear still applies.
Alligator Gar|CT|Quanchkin Lake|gar|Giant — heavy gar gear, big cutbait.
American Gizzard Shad|CTU|Blue Crab Island|micro|The 'one fish everyone misses' — float with bread/dough.
American Shad|CT|Neherrin River;Saint-Croix Lake|lightspin|
Amur Bitterling|C|Selegne River|micro|
Apapa|CTU|Marron River;Amazonian Maze|toothy|
Arapaima|YCTU|Maku-Maku Lake;Amazonian Maze|bigpred|
Arctic Char|CTU|Skårland Fjord|trout|
Arctic Grayling|CTU|Selegne River|trout|
Asp|CTU|Tiber River;Dnipro River+|spinpred|
Atlantic Cod|CTU|Skårland Fjord|coldbottom|
Atlantic Halibut|YCTU|Skårland Fjord|coldbottom|One of the giants — heaviest jigging gear.
Atlantic Herring|CTU|Skårland Fjord|smallsalt|
Atlantic Horse Mackerel|CTU|Skårland Fjord|smallsalt|
Atlantic Mackerel|CTU|Skårland Fjord|smallsalt|
Atlantic Salmon|CT|White Moose Lake;Saint-Croix Lake|salmon|
Atlantic Saury|CTU|Skårland Fjord|smallsalt|
Atlantic Wolffish|CTU|Skårland Fjord|coldbottom|Crushing jaws — crab/clam baits.
Azov Shad|CT|Dnipro River|lightspin|
Baikal Omul|CTU|Selegne River|lightspin|
Banded Aracu|CTU|Amazonian Maze|omni|
Banded Tilapia|CTU|Congo River|omni|
Beluga|C|Dnipro River|sturgeon|Biggest freshwater fish on the river.
Biara|CTU|Maku-Maku Lake;Marron River+|toothy|
Bicuda|CTU|Amazonian Maze|toothy|
Bigeye Tuna|CTU|Kaiji No Ri;Noomaa Kuda Atholhu|pelagic|
Bigfin Reef Squid|YCTU|Kaiji No Ri|squid|
Bighead Carp|CTU|Sander Baggersee Lake|carp|
Bigmouth Buffalo|CTU|Blue Crab Island|bottomfeeder|
Black Bullhead|CT|Mudwater River|bottomfeeder|
Black Crappie|CTU|Emerald Lake;Rocky Lake+|panfish|
Black Drum|CTU|Blue Crab Island|inshore|
Black Marlin|YCTU|Noomaa Kuda Atholhu|billfish|
Black Sea Roach|CTU|Dnipro River|cyprinid|
Black Whisker|M|Sander Baggersee Lake|catfish|Monster wels.
Blacktail Shiner|C|Lone Star Lake;Mudwater River+|micro|
Blacktip Reef Shark|CTU|Noomaa Kuda Atholhu|shark|
Blue Bream|CTU|Dnipro River|cyprinid|
Blue Catfish|CTU|Quanchkin Lake;Saint-Croix Lake|catfish|
Bluegill|CTU|Lone Star Lake;Mudwater River+|panfish|
Bluntnose Minnow|C|Mudwater River;Emerald Lake+|micro|
Bonefish|CTU|Blue Crab Island|inshore|Spooky — shrimp/crab, light leader.
Bowfin|CTU|Mudwater River;Everglades+|gar|
Brill|CTU|Skårland Fjord|coldbottom|
Brook Trout|CTU|White Moose Lake;Saint-Croix Lake|trout|
Brown Bullhead|CT|Everglades;Saint-Croix Lake+|bottomfeeder|
Brown Trout|CTU|Falcon Lake;Saint-Croix Lake|trout|
Brycon|CTU|Maku-Maku Lake;Marron River|toothy|Omnivore: also takes fruit baits.
Bull Shark|YCT|Amazonian Maze|shark|
Bull Trout|CTU|Kaniq Creek|trout|
Bulldog Fish|CTU|Congo River|omni|
Burbot|CTU|White Moose Lake;Selegne River|eel|
Butterfly Peacock Bass|CTU|Everglades;Blue Crab Island+|peacock|
California Roach|C|San Joaquin Delta|micro|
Carp Colossus|M|Weeping Willow Fisheries|carp|
Chain Pickerel|CTU|Mudwater River;Emerald Lake+|pike|Downsize: small spinners & spoons.
Channel Catfish|YCTU|Lone Star Lake;Mudwater River+|catfish|Medium catfish gear is plenty.
Chinese Sleeper|CT|Dnipro River|lightspin|
Chinook Salmon|CTU|San Joaquin Delta;Kaniq Creek|salmon|Biggest salmon — go heavy.
Chum Salmon|CTU|Kaniq Creek|salmon|
Clear Muskie|CTU|Saint-Croix Lake|muskie|
Coalfish|CTU|Skårland Fjord|coldbottom|
Coho Salmon|CTU|Kaniq Creek|salmon|
Colorado Golden Trout|CTU|Rocky Lake|trout|
Common Barbel|CTU|Tiber River|cyprinid|Heavier hooks, pellets/worms in current.
Common Bleak|C|Dnipro River;Lesni Vila Fishery|micro|
Common Bream|YCTU|Ghent-Terneuzen Canal;Sander Baggersee Lake+|cyprinid|
Common Carp|YCTU|Neherrin River;San Joaquin Delta+|carp|
Common Dace|CTU|Selegne River|micro|
Common Ling|CTU|Skårland Fjord|coldbottom|
Common Minnow|C|Selegne River|micro|
Common Nase|CTU|Dnipro River|cyprinid|
Common Roach|CTU|Lesni Vila Fishery;Ghent-Terneuzen Canal+|cyprinid|
Common Rudd|CTU|Dnipro River;Ghent-Terneuzen Canal+|cyprinid|
Common Shiner|C|Mudwater River;Emerald Lake|micro|
Common Snook|CTU|Everglades;Blue Crab Island|inshore|
Congo Yellowfish|CTU|Congo River|omni|
Cornish Jack|CTU|Congo River|toothy|
Creek Brown Trout|CTU|Tiber River|trout|
Crucian Carp|CTU|Tiber River;Weeping Willow Fisheries+|cyprinid|
Cusk|CTU|Skårland Fjord|coldbottom|
Cutthroat Trout|YCTU|Rocky Lake;Falcon Lake|trout|
Cyber Piranha|M|Maku-Maku Lake;Marron River+|toothy|
Dendrofin|M|Mudwater River|monster|
Dogtooth Tuna|CTU|Kaiji No Ri;Noomaa Kuda Atholhu|gt|
Dolly Varden|CTU|Kaniq Creek|trout|
Eel Cannibal|M|Ghent-Terneuzen Canal|eel|
Eldergar|M|Neherrin River|gar|
Electric Eel|CTU|Amazonian Maze|eel|Heavier gear than European eels.
Elephant Fish|CTU|Congo River|omni|
Elusive Arapaima|M|Maku-Maku Lake|bigpred|
Eurasian Ruffe|C|Sander Baggersee Lake;Dnipro River+|micro|
European Angler|CTU|Skårland Fjord|coldbottom|
European Bitterling|C|Tiber River|micro|
European Brown Trout|CTU|Tiber River|trout|
European Chub|CTU|Tiber River;Weeping Willow Fisheries+|cyprinid|Also hits small spinners.
European Eel|CTU|Ghent-Terneuzen Canal;Tiber River+|eel|
European Flounder|CTU|Ghent-Terneuzen Canal|bottomfeeder|
European Grayling|CT|Tiber River|trout|
European Hake|CTU|Skårland Fjord|coldbottom|
European Perch|CTU|Lesni Vila Fishery;Ghent-Terneuzen Canal+|panfish|
European Sea Sturgeon|YCTU|Skårland Fjord|sturgeon|
European Weatherfish|CTU|Lesni Vila Fishery;Dnipro River+|eel|
Fenrivore|M|Skårland Fjord|monster|
Fighter Shark|M|Amazonian Maze|shark|
Flag-tailed Prochilodus|CTU|Maku-Maku Lake;Amazonian Maze|omni|
Flathead Catfish|CTU|Neherrin River;Quanchkin Lake|catfish|Live bait at night.
Flatwhiskered Catfish|CTU|Maku-Maku Lake;Marron River+|catfish|
Florida Gar|CTU|Everglades|gar|
Freshwater Drum|CTU|Mudwater River;Quanchkin Lake+|bottomfeeder|
Gafftopsail Catfish|CTU|Everglades;Blue Crab Island|inshore|
Ghost Carp|CTU|Weeping Willow Fisheries|carp|
Ghost Peacock Bass|M|Blue Crab Island|peacock|
Giant Grouper|YCTU|Kaiji No Ri;Noomaa Kuda Atholhu|reef|
Giant Sweetlips|CTU|Noomaa Kuda Atholhu|reef|
Giant Trevally|CTU|Kaiji No Ri;Noomaa Kuda Atholhu|gt|
Gilded Catfish|CTU|Maku-Maku Lake;Marron River|catfish|
Giraffe Catfish|CTU|Congo River|catfish|
Golden Shiner|C|Lone Star Lake;Emerald Lake+|micro|
Golden Tench|CTU|Weeping Willow Fisheries|cyprinid|
Goliath Tigerfish|CTU|Congo River|bigpred|Wire leader!
Gorgeous Swallowtail|CTU|Noomaa Kuda Atholhu|reef|
Gourmet Bass|M|San Joaquin Delta|bass|
Grass Carp|CTU|Sander Baggersee Lake;Weeping Willow Fisheries+|carp|Vegetables / corn work well.
Grass Pickerel|CT|Lone Star Lake;Mudwater River+|pike|Small — light spinning.
Grayling Wrestler|M|Tiber River|trout|
Great Barracuda|CTU|Noomaa Kuda Atholhu|pelagic|Wire leader.
Greater Amberjack|CTU|Kaiji No Ri;Noomaa Kuda Atholhu|gt|
Green Jobfish|CTU|Kaiji No Ri;Noomaa Kuda Atholhu|reef|
Green Sunfish|C|Lone Star Lake;Mudwater River+|panfish|
Greenback Cutthroat Trout|CTU|Rocky Lake|trout|
Greenland Halibut|CTU|Skårland Fjord|coldbottom|
Greenland Shark|YCTU|Skårland Fjord|shark|Deep, slow; Seal Blubber.
Grouperzilla|M|Kaiji No Ri|reef|
Guadalupe Bass|CTU|Lone Star Lake|bass|
Gudgeon|C|Dnipro River;Lesni Vila Fishery|micro|
Haddock|CTU|Skårland Fjord|coldbottom|
Helgaflut|M|Skårland Fjord|coldbottom|Monster halibut.
Hordecuda|M|Noomaa Kuda Atholhu|pelagic|
Humpback Whitefish|CTU|Selegne River|lightspin|
Hybrid F1 Carp|CTU|Weeping Willow Fisheries|carp|
Ide|CTU|Ghent-Terneuzen Canal;Selegne River+|cyprinid|
Indo-Pacific King Mackerel|CTU|Noomaa Kuda Atholhu|pelagic|Wire leader.
Jacunda|CTU|Maku-Maku Lake;Marron River+|peacock|
Japanese Amberjack|CTU|Kaiji No Ri|gt|
Japanese Anchovy|C|Kaiji No Ri|smallsalt|
Japanese Jack Mackerel|CT|Kaiji No Ri|smallsalt|
Kamba Catfish|CTU|Congo River|catfish|
Lake Chub|C|White Moose Lake|micro|
Lake Sturgeon|C|Saint-Croix Lake|sturgeon|
Lake Trout|CTU|White Moose Lake|trout|Deep — heavier spoons/jigs and 5–7 kg line.
Lake Whitefish|CTU|White Moose Lake|lightspin|
Largemouth Bass|YCTU|Mudwater River;Neherrin River;Everglades;Quanchkin Lake;San Joaquin Delta;Blue Crab Island;Lone Star Lake|bass|Biggest in Everglades (~6.3 kg max).
Leather Carp|CTU|Sander Baggersee Lake;Weeping Willow Fisheries|carp|
Lenok|CTU|Selegne River|trout|
Longnose Dace|CT|Rocky Lake|micro|
Longnose Gar|CTU|Neherrin River;Blue Crab Island|gar|
Longnose Sucker|CT|Kaniq Creek|bottomfeeder|
Mad-Eye Buffalo|M|Lone Star Lake|bottomfeeder|
Mahi-Mahi|CTU|Kaiji No Ri;Noomaa Kuda Atholhu|pelagic|
Marble Trout|CTU|Tiber River|trout|
Meagre|CTU|Skårland Fjord|coldbottom|
Mega Piranha|M|Maku-Maku Lake;Marron River+|toothy|
Mighty M'Benga|M|Congo River|bigpred|
Mirror Carp|YCTU|Lesni Vila Fishery;Sander Baggersee Lake+|carp|
Monkey Goby|C|Dnipro River|micro|
Muskie|CTU|Saint-Croix Lake|muskie|
Muskie Golem|M|Saint-Croix Lake|muskie|
Narrow-Barred Mackerel|CTU|Kaiji No Ri;Noomaa Kuda Atholhu|pelagic|
Night Windrazor|M|Noomaa Kuda Atholhu|billfish|Night monster.
Nile Perch|YCTU|Congo River|bigpred|
Nile Tilapia|CTU|Congo River|omni|
Northern Pike|YCTU|Emerald Lake;White Moose Lake+|pike|
Norway Atlantic Salmon|CTU|Skårland Fjord|salmon|
Norway Seaperch|CTU|Skårland Fjord|coldbottom|
Oregon Redband Trout|CTU|Falcon Lake|trout|
Orinoco Peacock Bass|CTU|Amazonian Maze|peacock|
Oscar|CTU|Everglades;Blue Crab Island+|peacock|Smaller — medium gear.
Pacific Bluefin Tuna|YCT|Kaiji No Ri|pelagic|Heaviest tuna gear.
Payara|CTU|Maku-Maku Lake;Marron River|toothy|
Perch Bully|M|Lesni Vila Fishery|panfish|
Permit|CTU|Blue Crab Island|inshore|Crabs!
Pikeslasher|M|Emerald Lake|pike|
Pink Salmon|CTU|Kaniq Creek|salmon|
Piraiba|CTU|Amazonian Maze|catfish|Giant — max catfish gear.
Porbeagle Shark|YCTU|Skårland Fjord|shark|
Prussian Carp|CTU|Lesni Vila Fishery;Sander Baggersee Lake+|cyprinid|
Pumpkinseed|CT|Mudwater River;Emerald Lake+|panfish|
Purple Labeo|CTU|Congo River|omni|
Rainbow Outlaw|M|Falcon Lake|trout|
Rainbow Trout|YCTU|Rocky Lake;Falcon Lake|trout|
Red Drum|CTU|Everglades;Blue Crab Island|inshore|
Red Peacock Bass|CTU|Marron River|peacock|
Red Tail Barracuda|C|Maku-Maku Lake;Marron River+|toothy|
Red-bellied Piranha|CTU|Maku-Maku Lake;Marron River+|toothy|
Redbreast Sunfish|C|Falcon Lake|panfish|
Redear Sunfish|CTU|Lone Star Lake;Neherrin River+|panfish|
Redeye Piranha|CTU|Maku-Maku Lake;Marron River+|toothy|
Redfin Pickerel|CT|Emerald Lake;Neherrin River|pike|Small — light spinning.
Rednose Labeo|CTU|Congo River|omni|
Redtail Catfish|CTU|Marron River|catfish|
Ripsaw Catfish|CTU|Maku-Maku Lake;Marron River+|catfish|
Rock Bass|C|Falcon Lake;Saint-Croix Lake|panfish|
Round Goby|CT|Ghent-Terneuzen Canal;Sander Baggersee Lake+|micro|
Ruby Snapper|CTU|Kaiji No Ri;Noomaa Kuda Atholhu|reef|
Sailfish|CTU|Noomaa Kuda Atholhu|billfish|
Sauger|CTU|Emerald Lake|zander|
Sea Trout|CTU|Skårland Fjord|salmon|
Shoal Bass|CTU|Blue Crab Island|bass|
Shortnose Gar|CTU|Mudwater River|gar|
Siberian Taimen|CTU|Selegne River|pike|Go heavy — Mouse Lures at dusk.
Sickle Pomfret|CTU|Noomaa Kuda Atholhu|reef|
Silver Arowana|CTU|Maku-Maku Lake;Amazonian Maze|toothy|Surface lures/insects.
Silver Bream|CTU|Lesni Vila Fishery;Dnipro River+|cyprinid|
Silver Carp|CTU|Sander Baggersee Lake;Dnipro River|carp|
Silver Croaker|CTU|Maku-Maku Lake;Marron River+|omni|
Skipjack Tuna|CTU|Kaiji No Ri;Noomaa Kuda Atholhu|pelagic|
Sleek Unicornfish|CTU|Noomaa Kuda Atholhu|reef|
Smallmouth Bass|YCTU|Neherrin River;Falcon Lake+|bass|
Smallmouth Buffalo|CTU|Lone Star Lake;Quanchkin Lake+|bottomfeeder|
Sockeye Salmon|CTU|Kaniq Creek|salmon|
Sorubim|CTU|Maku-Maku Lake;Marron River+|catfish|
Southern Flounder|CTU|Blue Crab Island|inshore|
Speckled Peacock Bass|CTU|Blue Crab Island;Amazonian Maze|peacock|
Spiny Dogfish|CTU|Skårland Fjord|shark|Small shark — lighter rig.
Splake|CTU|White Moose Lake|trout|
Spotfin Flyingfish|CT|Noomaa Kuda Atholhu|smallsalt|
Spotted Aracu|CTU|Maku-Maku Lake;Marron River+|omni|
Spotted Bass|CTU|Lone Star Lake;Quanchkin Lake+|bass|
Steelhead Trout|CTU|San Joaquin Delta|salmon|
Sterlet|CTU|Dnipro River|sturgeon|Small sturgeon — carp gear.
Striped Bass|CTU|San Joaquin Delta;Blue Crab Island|inshore|
Striped Blade|M|Kaiji No Ri|billfish|
Striped Bonito|CTU|Kaiji No Ri;Noomaa Kuda Atholhu|pelagic|
Striped Marlin|CTU|Kaiji No Ri;Noomaa Kuda Atholhu|billfish|
Sturgeon Leviathan|M|Dnipro River|sturgeon|
Swordfish|YCTU|Noomaa Kuda Atholhu|billfish|Night deep-drop.
Taimen-Khan|M|Selegne River|pike|
Tambaqui|CTU|Marron River|omni|Palm fruits.
Tarpon|CTU|Everglades;Blue Crab Island|tarpon|
Tench|CTU|Lesni Vila Fishery;Sander Baggersee Lake+|cyprinid|
Terror Tarpon|M|Everglades|tarpon|
Thicklip Grey Mullet|CTU|Ghent-Terneuzen Canal|cyprinid|Bread on a float.
Thorn-Ripper|M|Dnipro River|monster|
Threadfin Shad|CT|Lone Star Lake|micro|
Tiger Muskie|CTU|Saint-Croix Lake|muskie|
Tiger Trout|CTU|Saint-Croix Lake|trout|
Trahira|CTU|Marron River;Amazonian Maze|toothy|
Two-Spot Red Snapper|CTU|Noomaa Kuda Atholhu|reef|
Tyrannotrout|M|Rocky Lake|trout|
Voodoo Fish|M|White Moose Lake|monster|
Vundu Catfish|CTU|Congo River|catfish|
Wahoo|CTU|Noomaa Kuda Atholhu|pelagic|Wire leader, fast trolling.
Wailing Catfish|M|Marron River|catfish|
Walleye|CTU|Emerald Lake;Saint-Croix Lake|zander|
Warmouth|CT|Everglades;Quanchkin Lake+|panfish|
Wels Catfish|YCTU|Tiber River;Sander Baggersee Lake+|catfish|
White Bass|CTU|Rocky Lake;Quanchkin Lake+|spinpred|
White Catfish|C|San Joaquin Delta|catfish|
White Crappie|CTU|Lone Star Lake;Mudwater River+|panfish|
White Sturgeon|C|San Joaquin Delta|sturgeon|
White Sucker|CT|Rocky Lake;White Moose Lake|bottomfeeder|
White-Eye Bream|CTU|Dnipro River|cyprinid|
Whiting|CTU|Skårland Fjord|coldbottom|
Yellow Bass|CTU|Mudwater River;Quanchkin Lake+|spinpred|
Yellow Perch|CTU|Emerald Lake;White Moose Lake+|panfish|
Yellowfin Tuna|CTU|Kaiji No Ri;Noomaa Kuda Atholhu|pelagic|
Yellowstripe Scad|CT|Noomaa Kuda Atholhu|smallsalt|
Zander|CTU|Ghent-Terneuzen Canal;Sander Baggersee Lake+|zander|
Ziege|CTU|Dnipro River|cyprinid|
Zombie Cat|M|Quanchkin Lake|catfish|`;

/* species added only by the PC "Back to Basics" rework (Switch availability unconfirmed) */
const REWORK_ONLY = ["Guadalupe Bass","Threadfin Shad"];

/* ---------- ITEMS ---------- */
const ITEM_CATS = [
 {id:"rods",name:"Rods",icon:"🎣",intro:"The rod decides which techniques you can use and how much load the setup survives. Read the rod's type, length, casting weight (g) and max load (kg).",items:[
  {n:"Float rods",w:"Long (3–8 m), soft rods for floats. Also telescopic and match rods.",h:"Pair with a small spinning reel and light mono. Set float depth in the tackle screen. Strike when the float dips/submerges.",t:"Can't cast heavy lures. Best for panfish, coarse fish, baitfish."},
  {n:"Spinning rods",w:"All-round lure rods (UL → XH). Casting weight range printed on the rod.",h:"Choose lure weight inside the rod's range. Use with spinning reels. Retrieve styles: Straight, Stop & Go, Twitching, Lift & Drop.",t:"A float CAN'T be used on a spinning rod — the game blocks incompatible items."},
  {n:"Casting rods",w:"Rods for baitcasting reels; more power and accuracy for heavy lures.",h:"Use for bass, muskie, peacock bass, big topwater. Pair ONLY with baitcasting reels.",t:"Higher max load than similar spinning rods."},
  {n:"Bottom / feeder rods",w:"Long rods with sensitive tips for sinker and feeder rigs.",h:"Cast, place on a rod stand, watch the tip/bite indicator. Add a feeder + groundbait to attract fish.",t:"Main rod for carp, bream, catfish, sturgeon."},
  {n:"Carp rods",w:"Heavy bottom rods built for long casts and big carp.",h:"Use with big-pit reels, hair rigs, boilies, rod stands and bite alarms.",t:"Weeping Willow Fisheries is built around these."},
  {n:"Saltwater spinning / casting rods",w:"Corrosion-proof, high-load rods for inshore and reef fishing.",h:"Use saltwater reels and braid. Needed for Blue Crab Island, Japan, Maldives{pc:, and Norway (PC)}.",t:""},
  {n:"Trolling rods",w:"Rods made to sit in the boat's rod holders while you drive.",h:"Set lure, put rod in a holder, drive at trolling speed. When a rod bends — grab it.",t:"Ocean yachts come with rod holders for trolling."},
  {n:"Jigging rods",w:"Short, very strong rods for vertical jigging (pilkers, jigging spoons).",h:"Drop to bottom, jerk up, let fall. Bites on the fall.",t:"Core gear for amberjack and grouper{pc:, and in Norway (PC)}."},
 ]},
 {id:"reels",name:"Reels",icon:"⚙️",intro:"Key stats: max drag (kg), gear ratio (speed), line capacity. Drag must be HIGHER than what you expect to need but you always set it BELOW the line's breaking strength.",items:[
  {n:"Spinning reels",w:"Fixed-spool reels; size number ≈ capacity (1000 = small, 6000+ = big).",h:"Match to spinning, float and bottom rods. Higher size = more line + drag.",t:""},
  {n:"Baitcasting reels",w:"Low-profile reels that sit on top of casting rods.",h:"Use only with casting rods. Great for heavy lures and big fish.",t:""},
  {n:"Big-pit / carp reels",w:"Large spinning reels with long casting spools.",h:"Long casts to your baited spot.",t:""},
  {n:"Saltwater reels",w:"Sealed high-drag reels.",h:"Required for most ocean fish.",t:""},
  {n:"Lever-drag trolling reels",w:"Big-game reels for tuna and billfish.",h:"Use with trolling rods on yachts.",t:""},
  {n:"Electric reels (AquaVolt)",w:"Electric-assist reels from the AquaVolt brand added with Norway.",h:"Speeds up deep-water retrieves in the fjord.",t:"PC/PS/Xbox only for now (came with the Norway update).",plat:"pc"},
 ]},
 {id:"lines",name:"Lines & Leaders",icon:"🧵",intro:"Line test (kg/lb) is usually the weakest part of your setup. A leader protects against teeth, abrasion, or makes the setup less visible.",items:[
  {n:"Monofilament",w:"Stretchy, cheap, forgiving.",h:"Float, bottom and beginner setups. Stretch absorbs head-shakes.",t:""},
  {n:"Fluorocarbon",w:"Low visibility, abrasion resistant, sinks.",h:"Clear-water trout/bass, and as a leader on braid.",t:""},
  {n:"Braid",w:"Thin and very strong for its diameter, no stretch.",h:"Main line for lures, big fish and deep water. Add a fluoro leader when fish are line-shy.",t:"No stretch = set drag carefully."},
  {n:"Fluorocarbon leaders",w:"Invisible leader between line and lure.",h:"Bass, trout, salmon, inshore.",t:""},
  {n:"Steel / titanium leaders",w:"Bite-proof wire leaders.",h:"MANDATORY for pike, muskie, piranha, payara, tigerfish, barracuda, wahoo, king mackerel, sharks.",t:"Without wire you'll lose fish and lures to bite-offs."},
  {n:"Feeder / hook links",w:"Short leaders for feeder and carp rigs.",h:"Slightly weaker than main line so you only lose the hook if snagged.",t:""},
 ]},
 {id:"terminal",name:"Hooks, Jigheads, Sinkers, Floats, Feeders",icon:"🪝",intro:"Terminal tackle. Bigger hook NUMBER = SMALLER hook (#16 tiny → #1), then 1/0, 2/0… 12/0 = bigger and bigger.",items:[
  {n:"Hooks",w:"Hold natural bait. Sizes #16 → 12/0. Barbless versions exist.",h:"Match hook to bait weight class: Light → #10–#16, Med-Light → #8–#10, Medium → #4–#8, Med-Heavy → #1–#4, Heavy → 1/0–3/0, X Heavy → 4/0–7/0, XXL Heavy → 8/0+.",t:"Too big a hook = fewer bites; too small = poor hookups on big fish."},
  {n:"Jigheads",w:"Weighted hooks for soft plastics (shads, grubs, twisters, worms, slugs).",h:"Heavier jighead = faster sink/deeper. Use Lift & Drop along the bottom.",t:""},
  {n:"Bullet Sinkers",w:"Cone-shaped sliding weights, 2–70 g (levels 13–76).",h:"Texas-rig worms/craws through weeds.",t:""},
  {n:"Drop Sinkers",w:"Pear-shaped weights, 2–70 g (levels 12–76).",h:"Bottom rigs, drop-shot style presentations.",t:""},
  {n:"Head Starter Sinkers",w:"Very heavy ocean sinkers, 50–350 g (levels 86–96).",h:"Get baits down fast in deep ocean water (Japan, Maldives{pc:, Norway (PC)}).",t:""},
  {n:"Trolling Skirt Heads",w:"Weighted heads 170–255 g (levels 94–99).",h:"Build trolling skirts for big pelagics.",t:""},
  {n:"Floats / bobbers",w:"Bite indicators that hold bait at a set depth.",h:"Set depth so bait is just off the bottom (or mid-water for predators). Bigger float for live bait.",t:"Only on float/match/telescopic rods."},
  {n:"Feeders (cage / method)",w:"Hold groundbait next to your hook.",h:"Cast to the same spot repeatedly to build a feeding area.",t:"Huge catch-rate boost for carp and bream."},
  {n:"Groundbait / chum",w:"Attracts fish to your area.",h:"Fill feeder, cast regularly.",t:""},
 ]},
 {id:"lures",name:"Lure types (all 60)",icon:"🪱",intro:"Every lure category in the game and how to fish it.",items:"LURES"},
 {id:"baits",name:"Natural baits",icon:"🪱",intro:"Every bait in the shop with its weight class (which tells you the hook size) and best targets.",items:"BAITS"},
 {id:"boilies",name:"Boilies & Pellets",icon:"⚪",intro:"Carp baits used on hair rigs (level ~34–50). 10 flavors: Banana, Bloodworm, Caviar, Chocolate, Citrus, Crab, Fishmeal, Garlic, Halibut, Hemp. Each comes as Pop-up or Sinking; boilies 10–25 mm, pellets 8–14 mm. 'Golden' packs cost baitcoins and hold more.",items:[
  {n:"Pop-up boilies / pellets",w:"Float above the bottom.",h:"Use over weed or silt so the bait stays visible.",t:""},
  {n:"Sinking boilies / pellets",w:"Lie on the bottom.",h:"Use on clean, hard bottom.",t:""},
  {n:"Size choice",w:"Small (8–15 mm) vs big (20–25 mm).",h:"Small = more bites, any size carp. Big = selects bigger carp, avoids small nuisance fish.",t:""},
  {n:"Flavor choice",w:"Sweet (Banana, Chocolate, Citrus) vs fishy (Fishmeal, Crab, Halibut, Caviar) vs natural (Hemp, Bloodworm, Garlic).",h:"Rotate flavors if bites stop; fishy flavors are strong in cold water.",t:""},
 ]},
 {id:"keepnets",name:"Keepnets & Stringers",icon:"🧺",intro:"Hold your catch until you sell it. Capacity is in kg — if it's full, you have to release fish. Buy the biggest you can afford before trophy/ocean trips.",items:"KEEPNETS"},
 {id:"boats",name:"Boats & Kayaks",icon:"🚤",intro:"Boats reach spots you can't cast to from shore. Basic licenses NEVER allow boat fishing, and some Advanced licenses don't either (Alaska, Colorado, Czech, Florida, Louisiana, Netherlands, North Carolina, UK).",items:[
  {n:"Kayaks",w:"Cheap, slow, quiet. Paddle-powered.",h:"Good for early lakes and sneaking into weedy bays.",t:""},
  {n:"Motor boats (3 types)",w:"Faster, more durable; each has its own speed and durability.",h:"Rent or buy in the shop; use on waterways that allow boats.",t:"Boats wear and need fuel/repairs."},
  {n:"Ocean yachts",w:"Saltwater boats with rod holders for trolling. Fit 2, 3 or 4 friends.",h:"Used for trolling and deep-sea fishing in Japan and Maldives{pc: (and Norway on PC)}. Supports Fishing Together.",t:""},
  {n:"Valkyrie",w:"Ice-breaking boat built for Skårland Fjord's rough-water zones and high waves.",h:"Required to work the rough zones of the fjord.",t:"PC/PS/Xbox only for now.",plat:"pc"},
 ]},
 {id:"accessories",name:"Accessories & Equipment",icon:"🎒",intro:"",items:[
  {n:"Rod stands",w:"Hold bottom/feeder rods so you can run several at once.",h:"Equip, cast, place the rod. Watch tip/alarm. Allowed in many tournaments.",t:""},
  {n:"Bite alarms / bells",w:"Sound when a fish takes the bait.",h:"Use on stands for carp and catfish.",t:""},
  {n:"Torch Flashlights (addon)",w:"Lights in 12 cm and 17 cm sizes (red/green/blue/yellow) plus Enchanted and X-Series versions. Unlock at levels 105–108.",h:"Equip for night fishing visibility.",t:"Level 105+ requires the level-110 cap from the Norway update → PC/PS/Xbox only for now.",plat:"pc"},
  {n:"Fishing Tablet",w:"In-game device with firmware upgrades unlocked through play.",h:"Gives fishing info and tools.",t:"{pc:The newest firmware upgrades came with the Norway update (PC first).}"},
  {n:"Echo sounder / sonar",w:"Shows depth and fish on boats.",h:"Find drop-offs, ledges and schools before you drop baits.",t:""},
  {n:"Clothing",w:"Hats, jackets, etc. Mostly cosmetic; some event items (e.g. the free Shark Cap).",h:"Equip in the Inventory character screen.",t:""},
 ]},
 {id:"consumables",name:"Currencies, Passes & Consumables",icon:"💰",intro:"",items:[
  {n:"Credits",w:"Main currency earned by selling fish and completing missions.",h:"Buy gear, licenses, travel and stays.",t:""},
  {n:"Baitcoins (BC)",w:"Premium currency (bought or earned from events/missions).",h:"Buy 'Plus'/'Golden' items, premium gear, licenses, DLC-type perks.",t:"Spend BC on keepnets and permanent upgrades, not consumables."},
  {n:"Premium account",w:"Time-limited boost to XP/credit gains.",h:"Activate before long sessions or events.",t:""},
  {n:"Pond Passes",w:"Let you visit a waterway before you reach its unlock level.",h:"Earned from events (Anniversary), tournaments (participating waterways), and personal offers.",t:"Tournament registration gives passes to all its waterways."},
  {n:"DLC packs",w:"Give 30- or 60-day access to a waterway plus an Advanced License and Premium for the same period (e.g. Japan, Maldives{pc:, Norway (PC)}).",h:"Buy in the platform store.",t:"Japan and Maldives packs were 50% off during the 2026 Anniversary."},
  {n:"Repair Kits",w:"Fix worn gear.{pc: Repair was made easier in the Norway update (PC first).}",h:"Use from the inventory on worn rods/reels.",t:"Worn gear breaks sooner under load."},
  {n:"Boxes & personal offers",w:"Reward boxes (e.g. Lone Star Welcome Box, Fishing Celebration Box).",h:"Claim from the Personal Offers tab.",t:"Switch/Mobile got a special Fishing Celebration Box during the 2026 Anniversary."},
  {n:"Fireworks",w:"Event collectible (Independence Day) launched on US waterways.",h:"Raise the flag on US waterways daily during the event.",t:""},
 ]},
];

const LURES = [
 ["Spinners","Rotating blade lure — the most universal lure in the game.","Steady retrieve or Stop & Go. Size #0–#1 trout/panfish, #3–#5 pike/salmon."],
 ["Nano Spinners","Tiny spinners.","Panfish, trout, chub, shad, small perch."],
 ["Bullet Spinners","Weighted spinners that cast far and sink.","Deeper or faster water; trout, asp, perch."],
 ["Spinner Tails","Heavy body with rear spinning blade.","Long casts for asp, perch, white bass; Lift & Drop."],
 ["Spinnerbaits","Wire-arm lure with blades + skirt.","Bass/pike through weeds; slow-roll or burn on cloudy days."],
 ["Buzzbaits","Surface lure with a propeller blade.","Fast steady retrieve on top at dawn/dusk for bass and pike."],
 ["Casting Spoons","Heavy wobbling spoons for long casts.","Pike, bass, salmon, asp. Straight or Stop & Go."],
 ["Flat Spoons","Wide, slow-wobbling spoons.","Slow retrieve for pike and trout."],
 ["Narrow Spoons","Slim fast spoons.","Fast retrieve for trout, salmon, asp."],
 ["Medium Spoons","All-round spoons.","General pike/trout/salmon use."],
 ["Single Spoons","Spoons with a single hook.","Salmon/trout; fewer snags."],
 ["Slop Spoons","Weedless spoons.","Drag over lily pads and thick weed for bass and pike."],
 ["Nano Spoons","Tiny spoons.","Trout, perch, panfish, small saltwater fish."],
 ["Jigging Spoons","Heavy compact spoons for vertical jigging.","Drop and jerk: walleye, lake trout, tuna, amberjack."],
 ["Saltwater Spoons","Big corrosion-proof spoons.","Inshore and pelagic casting/trolling."],
 ["Crankbaits","Diving hard baits; lip decides depth.","Steady retrieve. Deep runners for drop-offs (bass, walleye, pike)."],
 ["Mini Cranks","Small diving crankbaits.","Panfish, trout, perch, chub."],
 ["Minnows","Slim baitfish-imitating hard lures.","Twitching or steady for bass, pike, trout, peacock bass."],
 ["Jerkbaits","Suspending minnow lures for erratic twitches.","Twitch-twitch-pause for bass, pike, muskie."],
 ["Plugs","Big hard lures (incl. metallic plugs).","Muskie, tarpon, trolling for pelagics."],
 ["Swimbaits","Realistic swimming fish (hard/soft, incl. duo).","Slow steady retrieve for big bass, striped bass, pike, muskie, tigerfish."],
 ["Poppers","Cupped-face topwater lures that 'pop'.","Pop-pause at dawn/dusk: bass, peacock bass."],
 ["Saltwater Poppers","Big ocean poppers.","GT and tuna over reefs/schools."],
 ["Walkers","Topwater stick baits that walk side-to-side.","Walk-the-dog (rhythmic twitches) for bass, peacock bass."],
 ["Frogs","Weedless hollow frogs (incl. frog-poppers).","Over lily pads for bass, pike, bowfin."],
 ["Cicadas","Insect topwater lures.","Twitch on top for bass, trout, chub."],
 ["Mouse Lures","Rodent-imitating surface lures.","Slow wake retrieve at dusk for taimen, big pike, bass."],
 ["Bass Jigs","Skirted jig with weed guard.","Hop along bottom/cover for bass. Add a trailer."],
 ["Bucktails","Hair-dressed jigs/inline spinners.","Muskie and pike; also saltwater."],
 ["Worms","Soft plastic worms.","Texas/weightless rigs for bass; slow Lift & Drop."],
 ["Craws","Soft craw imitations with big claws.","Texas-rig or jig trailer; hop through cover for bass."],
 ["Crayfish","Realistic soft crayfish.","Drag/hop on rocky bottom for bass, drum, catfish."],
 ["Newts","Soft salamander imitations.","Bass near weeds/bottom."],
 ["Grubs","Curly-tail soft baits on jigheads.","Crappie, perch, walleye, zander."],
 ["Shads","Paddle-tail soft baits on jigheads.","Zander, walleye, pike, perch — Lift & Drop."],
 ["Slugs","Soft stick baits.","Twitching for bass."],
 ["Saltwater Slugs","Ocean stick baits.","Snook, redfish, striped bass, tarpon."],
 ["Saltwater Twisters","Ocean curly-tail plastics.","Jig for cod, snapper, grouper, inshore species."],
 ["Tubes","Hollow soft baits.","Smallmouth bass around rocks."],
 ["Larvae","Soft insect larvae imitations.","Trout, panfish, whitefish."],
 ["Nymphs","Tiny insect nymph lures.","Trout, grayling, whitefish."],
 ["Pilkers","Heavy metal jigs.","Vertical jigging for cod and other cold-water fish."],
 ["Mini Pilkers","Small pilkers.","Mackerel, herring, small cod."],
 ["Fish Pilkers","Fish-shaped pilkers.","Cod, coalfish, ling."],
 ["Nordic Pilkers","Norway-specific pilkers.","Skårland Fjord bottom species. (PC for now)"],
 ["Baby Halibuts","Soft lures shaped like small halibut.","Halibut and big bottom predators in Norway. (PC for now)"],
 ["Squid Jigs","Shrimp-shaped jigs with a crown of pins.","Jerk-and-pause for squid."],
 ["Glowing Squids","Luminous squid lures.","Night squid / deep-water predators."],
 ["Squid Chains","Teaser chains of squid.","Trolling teasers for pelagics."],
 ["Trolling Octopuses","Soft octopus skirts.","Troll for tuna, mahi, marlin."],
 ["Trolling Skirts","Skirted trolling heads.","Big-game trolling for tuna and billfish."],
 ["Monster Lures","Special lures tied to monster fish.","Use for specific monster missions."],
 ["Trophy Lures","High-tier premium lures.","Strong all-rounders for trophy hunting."],
 ["Club-Series Lures","Club/premium lure line.","Same use as their base lure type."],
 ["X-Series Lures","Premium X-Series lure line.","Same use as their base lure type."],
 ["Anniversary Lures","Event lures (spinnerbaits, frogs, runners, poppers…).","Fish like their base type."],
 ["Christmas Lures","Holiday event lures.","Fish like their base type."],
 ["Halloween Lures","Halloween event lures.","Fish like their base type."],
 ["Independence Day Lures","July 4th event lures.","Fish like their base type."],
 ["Irish Lures","St. Patrick's event lures.","Fish like their base type."],
];

// [name, weight class, best for]
const BAITS = [
 ["African Giant Water Bug","Heavy","Congo predators"],["Amazonian Sardine","Heavy","Piranhas, payara, Amazon predators"],["Aracu Minnow","X Heavy","Peacock bass, big Amazon predators"],
 ["Artificial Salmon Eggs","Light","Trout, salmon, char"],["Atlantic Herring","X Heavy","Cod, halibut, sharks (Norway)"],["Atlantic Mackerel Cut Baits","Heavy","Norway bottom fish"],
 ["Banana Bread","Light","Carp, coarse fish"],["Banded Aracu Minnow","X Heavy","Big Amazon predators"],["Bark Beetle Larva","Med-Light","Trout, panfish"],["Bassy Bait","X Heavy","Bass"],
 ["Black Lugworms","Med-Heavy","Saltwater bottom fish"],["Blood","Light","Catfish attractant baits"],["Bloodworms","Light","Roach, bream, baitfish"],["Blue-Winged Grasshopper","Medium","Trout, chub, panfish"],
 ["Bluey","X Heavy","Saltwater predators"],["Boiled Red Roe","Light","Trout, whitefish"],["Bread","Light","Carp, roach, rudd, mullet"],["Bread with Honey","Light","Carp, bream"],
 ["Brown Trout Eggs","Med-Light","Trout, salmon"],["Buffalo Kidneys","X Heavy","Big catfish"],["Caddis Larva","Light","Trout, grayling, whitefish"],["Camu-Camu","Medium","Amazon omnivores"],
 ["Canned Meat","Heavy","Catfish, carp"],["Caster Maggots","Light","Coarse fish"],["Caviar Bait","Med-Light","Sturgeon (sterlet), trout"],["Centipedes","Light","Panfish, trout"],
 ["Cheese","Light","Chub, carp, catfish"],["Chicken Liver","X Heavy","Channel/blue catfish"],["Clam Meat","Medium","Saltwater bottom fish, drum"],["Cockchafer","Medium","Chub, ide, trout"],
 ["Common Minnow","Med-Heavy","Perch, pike, zander (live bait)"],["Corn","Light","Carp, bream, tench"],["Crab","Heavy","Permit, redfish, black drum"],["Crawfish","X Heavy","Bass, catfish, drum"],
 ["Crawfish Cut","Med-Heavy","Drum, catfish, bass"],["Crawling Worm","Medium","Almost everything freshwater"],["Crickets","Light","Panfish, trout"],["Curd Dough","Light","Carp, crucian"],
 ["Dead Lambari Fish","Heavy","Piranhas, Amazon predators"],["Dobsonfly","Heavy","Bass, big trout"],["Dobsonfly Larva","Med-Heavy","Bass, smallmouth"],["Dough Balls","Light","Carp, catfish, buffalo"],
 ["Dragonflies","Light","Panfish, trout, arowana"],["Dragonfly Nymphs","Light","Trout, panfish"],["Drowned Mouse","Heavy","Taimen, pike, big bass"],["Duck Mussel Meat","Heavy","Catfish, bream, sturgeon"],
 ["Eel Doll Bait","X Heavy","Big predators"],["Filamentous Red Algae","Medium-Light","Grass carp, mullet"],["Finger Mullets","Med-Heavy","Snook, redfish, tarpon"],["Fish Head","X Heavy","Big catfish, sharks"],
 ["Flies","Light","Trout, chub, rudd"],["Frankenbait","Med-Light","Monster/event targets"],["Freshwater Crab","X Heavy","Big catfish, drum"],["Freshwater Prawns","Med-Heavy","Amazon/African fish, catfish"],
 ["Frog","X Heavy","Pike, bass, catfish"],["Giant Silk Moth Larva","Med-Heavy","Amazon fish"],["Giant Tiger Prawn","Med-Heavy","Reef and inshore fish"],["Grasshoppers","Light","Trout, panfish, chub"],
 ["Gulf Shrimp","Med-Heavy","Redfish, bonefish, snook"],["Gutted Fish","XXL Heavy","Sharks, giant catfish"],["Huge Cutbait","X Heavy","Giant catfish, sharks, gar"],["Indian Ocean Squid","Heavy","Reef fish, tuna"],
 ["Indo-Pacific Swimming Crab","Heavy","Reef fish, GT"],["Japanese Anchovy","Med-Heavy","Mackerel, small tuna"],["Japanese Flying Squid","X Heavy","Big pelagics, billfish"],["Japanese Jack Mackerel","X Heavy","Amberjack, GT, tuna"],
 ["Japanese Spiny Lobster","X Heavy","Giant grouper"],["Jauari Palm Fruit","Med-Heavy","Tambaqui, brycon"],["Large Cutbait","X Heavy","Blue/flathead catfish, gar"],["Large Fish Strips","X Heavy","Sharks, big saltwater fish"],
 ["Large Flying Fish","XXL Heavy","Marlin, sailfish"],["Large Liver","X Heavy","Wels, big catfish"],["Large Minnows","X Heavy","Pike, muskie, big bass"],["Leeches","Medium","Walleye, bass"],
 ["Lesser Sand Eel","Med-Heavy","Cod, sea trout, salmon (Norway)"],["Luminous Flying Fish","XXL Heavy","Swordfish (night)"],["Maggots","Light","Coarse fish, panfish, baitfish"],["Marshmallows","Light","Trout (float), carp"],
 ["Mayflies","Light","Trout, grayling"],["Meat Chunk","Med-Heavy","Piranhas, catfish"],["Medium Cutbait","Heavy","Catfish, gar"],["Medium Fish Strips","Heavy","Saltwater predators"],
 ["Mole Cricket","Medium","Bass, panfish"],["Mole Cricket Larva","Med-Heavy","Bass, catfish"],["Moriche Palm Fruit","Med-Heavy","Tambaqui"],["Mussel Meat","Heavy","Sturgeon, catfish, bream"],
 ["Mutant Lobster","X Heavy","Monster fish"],["Natal Rock Oyster Meat","Med-Heavy","Saltwater bottom fish"],["Natural Eggs","Light","Trout, salmon"],["Night Crawlers","Med-Light","Almost everything freshwater"],
 ["Oat Flakes","Light","Carp, bream"],["Pea Dough","Light","Carp, crucian"],["Pearl Barley","Light","Bream, carp, roach"],["Peas","Light","Carp, tench"],["Peeler Crab","Med-Heavy","Inshore fish"],
 ["Pet Food","Light","Carp, catfish"],["Pinkies","Light","Small coarse fish"],["Ragworms","Medium-light","Saltwater fish"],["Razor Shell","Medium","Saltwater bottom fish"],
 ["Red Maggots","Light","Roach, rudd"],["Red Worms","Light","Panfish, perch, everything small"],["Rubber Tree Seeds","Medium","Tambaqui, Amazon omnivores"],["Salo","Med-Heavy","Catfish, carp"],
 ["Sand Fleas","Medium","Permit, pompano-type fish"],["Scaled Sardines","X Heavy","Tuna, GT, reef fish"],["Sea Worms","Med-Light","Saltwater bottom fish"],["Seal Blubber","XXL Heavy","Greenland Shark"],
 ["Semolina Balls","Light","Carp, bream"],["Shiners","Heavy","Bass, pike, catfish, striped bass"],["Shrimp","Medium","Inshore fish, carp-type fish"],["Sideswimmers","Med-Light","Trout, whitefish"],
 ["Skull Bait","X Heavy","Monster fish"],["Small Cutbait","Med-Heavy","Catfish, gar, piranhas"],["Small Flying Fish","X Heavy","Mahi, tuna"],["Small Minnows","Med-Heavy","Bass, perch, walleye, crappie"],
 ["Small Tilapia","X Heavy","Peacock bass, arapaima, tigerfish"],["Spawn Sack","Med-Light","Salmon, steelhead"],["Split Tail Mullet","X Heavy","Tarpon, billfish"],["Sweet Corn","Light","Carp, tench, bream"],
 ["Sweet Peas","Light","Carp, crucian"],["Technoplankton","Med-Heavy","Monster/event fish"],["Vegetables","Medium","Grass carp, omnivores"],["Voodoo Shells","Med-Heavy","Monster fish"],
 ["Wax Worms","Light","Panfish, trout"],["Yellow Maggots","Light","Coarse fish"],["Zombie Bait","X Heavy","Monster fish (Zombie Cat)"],
];

const KEEPNETS = [
 ["FishHut XS","Keepnet",2,1,"100 cr"],["FishHut S","Keepnet",4,2,"320 cr"],["FishHut S Plus","Keepnet",14,3,"20 BC"],["FishHut M","Keepnet",7,4,"640 cr"],
 ["FishCell XS","Stringer",10,6,"1,200 cr"],["FishHut L","Keepnet",12,8,"2,000 cr"],["FishJail XS","Stringer",15,10,"2,880 cr"],["FishJail S","Stringer",20,13,"5,160 cr"],
 ["FishCabin XS Plus","Keepnet",30,14,"90 BC"],["FishCabin XS","Keepnet",25,15,"6,620 cr"],["FishJail M","Stringer",30,16,"7,680 cr"],["FishCabin S","Keepnet",25,18,"8,080 cr"],
 ["FishCabin M","Keepnet",30,20,"9,220 cr"],["FishCabin M Plus","Keepnet",70,22,"150 BC"],["FishCabin L","Keepnet",40,23,"14,020 cr"],["FishJail L","Stringer",50,24,"11,520 cr"],
 ["FishFort XS","Keepnet",70,26,"18,045 cr"],["FishFort S","Keepnet",90,28,"24,580 cr"],["FishFort S Plus","Keepnet",120,30,"420 BC"],["FishFort M","Keepnet",100,31,"37,500 cr"],
 ["FishFort L","Keepnet",120,34,"42,770 cr"],["FishFort XL","Keepnet",150,36,"66,870 cr"],["FishFort XL Plus","Keepnet",150,38,"660 BC"],["FishBastille L","Stringer",150,39,"65,230 cr"],
 ["FishCastle L","Keepnet",200,40,"100,000 cr"],["FishCastle L Plus","Keepnet",200,42,"1,130 BC"],["FishCastle XL","Keepnet",220,44,"120,890 cr"],["FishTower XL","Stringer",250,45,"145,230 cr"],
 ["FishCitadel L Plus","Keepnet",250,46,"1,640 BC"],["FishCitadel L","Keepnet",250,48,"157,340 cr"],["FishCitadel XL","Keepnet",300,50,"185,000 cr"],["FishStronghold M Plus","Keepnet",420,50,"1,980 BC"],
 ["FishStronghold M","Keepnet",400,53,"205,400 cr"],["FishGarrison L Plus","Keepnet",575,54,"2,130 BC"],["FishStronghold L","Keepnet",500,55,"257,500 cr"],["FishCasemate L","Stringer",330,56,"182,040 cr"],
 ["FishGarrison L","Keepnet",550,64,"298,425 cr"],["FishCasemate XL","Stringer",450,68,"255,800 cr"],["FishGarrison XL","Keepnet",620,70,"347,220 cr"],["FishGarrison XL Plus","Keepnet",650,75,"2,570 BC"],
 ["FishGarrison Pro","Keepnet",700,80,"390,760 cr"],
];

/* ---------- PC vs SWITCH ---------- */
// s: "confirmed" | "likely" | "verify"
const PLATFORM_DIFFS = [
 {topic:"Release",pc:"Steam since Aug 28, 2017 (also Epic). Free-to-play.",sw:"Nintendo Switch since June 11, 2025. Free-to-play, ~5 GB, runs on Switch 2 (behaves the same as on Switch).",s:"confirmed"},
 {topic:"Waterways",pc:"27 waterways, including Skårland Fjord (Norway).",sw:"Store page lists 26 waterways. Skårland Fjord is not on Switch yet — the devs said Switch and Mobile versions are still being worked on.",s:"confirmed",only:"pc"},
 {topic:"Norway content",pc:"Skårland Fjord, its 25 new species (79 forms) and monsters Fenrivore & Helgaflut, the Valkyrie boat, rough-water zones, Nordic Pilkers / Baby Halibut lures, Njörinvik / AquaVolt / Tungsten brands.",sw:"Not available yet.",s:"confirmed",only:"pc"},
 {topic:"Level cap",pc:"110 (raised from 100 with the Norway update).",sw:"Most likely still 100 until the Norway update reaches Switch. That also locks out gear that needs level 101+, like Torch Flashlights (levels 105–108).",s:"likely",only:"pc"},
 {topic:"Content updates",pc:"Gets updates first (with PlayStation and Xbox).",sw:"Updates arrive later. In the 2026 Anniversary event the devs said they're still working on bringing updates to Mobile and Switch.",s:"confirmed"},
 {topic:"Lone Star Lake rework ('Back to Basics')",pc:"Live on Steam: rebuilt Lone Star Lake, new missions, a Trophy Room, better inventory sorting. Adds Guadalupe Bass and Threadfin Shad.",sw:"Not confirmed. If Lone Star on your Switch doesn't have Guadalupe Bass or Threadfin Shad, you don't have the rework yet.",s:"verify"},
 {topic:"Crossplay & accounts",pc:"Crossplay between PC and Xbox needs the Microsoft Store version linked to your account. Mobile is a separate game.",sw:"No crossplay with PC is documented. Treat Switch progress as its own account.",s:"likely"},
 {topic:"Save data",pc:"Saved on Fishing Planet's servers, tied to your account.",sw:"Saved on Fishing Planet's servers. Nintendo Switch Online cloud saves are NOT supported.",s:"confirmed"},
 {topic:"Online",pc:"Online multiplayer; Fishing Together on yachts (2–4 players).",sw:"Internet connection required; up to 100 players online; Fishing Together on yachts.",s:"confirmed"},
 {topic:"Controls",pc:"Mouse & keyboard or controller.",sw:"Joy-Con / Pro Controller, plus touch screen in handheld mode. TV, tabletop and handheld modes.",s:"confirmed"},
 {topic:"Graphics & settings",pc:"Full graphics settings; performance depends on your PC.",sw:"Fixed settings. Long-distance detail may be lower in handheld mode.",s:"likely"},
 {topic:"Special offers",pc:"Steam sales and Twitch Drops campaigns (e.g. 'Spin the Globe').",sw:"Platform-specific gifts, like the Fishing Celebration Box (Pond Passes + extras) in Personal Offers during the 2026 Anniversary.",s:"confirmed"},
 {topic:"Purchases",pc:"Baitcoins & DLC through Steam/Epic.",sw:"Baitcoins & DLC through the Nintendo eShop. Purchases don't carry over between platforms.",s:"likely"},
 {topic:"Upcoming: Cassowary Coast (Australia)",pc:"In development (River area at level 44, Estuary at level 78). Expected on PC/consoles first.",sw:"Expect it later than on PC.",s:"likely"},
];

/* ---------- GUIDE (what the game explains badly) ---------- */
const GUIDE = [
 {t:"Start here: the core loop",b:`<p>Catch fish → sell them (keepnet) → earn <b>credits</b> + <b>XP</b> → level up → unlock new waterways and gear.</p><ul><li>Do the <b>missions</b> on each waterway: they pay much better than selling fish and teach you the technique for that place.</li><li>Unique and Trophy fish pay far more than Common ones.</li><li>Move to the next waterway as soon as you unlock it and can afford the license + travel. Early waterways pay very little.</li></ul>`},
 {t:"Fish classes",b:`<ul><li><b>Young (Y)</b> — small fish.</li><li><b>Common (C)</b> — normal size.</li><li><b>Trophy (T)</b> — big, worth much more XP/credits.</li><li><b>Unique (U)</b> — the biggest, rarest, best payout.</li><li><b>Monster (M)</b> — special named fish (Pikeslasher, Zombie Cat…) tied to missions/events, usually with special baits.</li></ul>`},
 {t:"Licenses (the #1 beginner mistake)",b:`<ul><li>You need a license for the region (state/country) you fish in, or you get <b>fined</b>.</li><li>Licenses count down in <b>real time</b> (1 real day each) and can be extended for any number of days.</li><li><b>Basic</b> licenses are cheaper but do <b>not</b> allow night fishing or boat fishing.</li><li><b>Advanced</b> licenses let you catch any fish in the region and allow night fishing. Boat fishing depends on the region — Alaska, Colorado, Czech, Florida, Louisiana, Netherlands, North Carolina and UK Advanced licenses still don't allow boats.</li><li>The full price table is in Locations → Licenses.</li></ul>`},
 {t:"Tackle balance & the weakest link",b:`<p>Your rod, reel drag, line, leader and hook each have a strength. <b>The weakest one fails first.</b></p><ul><li>Keep reel drag <b>below</b> the line's test. Leader ≈ same as or slightly under the main line.</li><li>Watch the <b>Load Indicator</b> on the right side of the screen. You can switch between a 1-bar and a 3-bar indicator in Options → Game Settings.</li><li>If line tension goes <b>red</b>, lower the drag right away. Overloaded gear wears faster and breaks.</li><li>To take stress off the rod: lower the drag and change the angle between rod and line. Don't move so much load onto the reel that it becomes the problem.</li><li>A lure that's too heavy for the rod can break it on the cast. Too light = short casts. Stay inside the rod's casting weight.</li><li>Not every item works with every other — for example, you can't put a float on a spinning rod. An item's properties tell you what it's compatible with.</li></ul>`},
 {t:"Drag: how to actually set it",b:`<ul><li>Start around <b>40–50%</b> of the line test for most fish, <b>25–35%</b> on light lines, and higher (60–75%) for ocean fish where you have to stop them reaching structure.</li><li>Lower it when the fish makes a run or tension turns red. Raise it when the fish is tired and you need to gain line.</li><li>Fight: reel when the fish isn't pulling, hold when it runs, and pump (rod up, reel on the way down) for big fish.</li></ul>`},
 {t:"Hook sizes explained",b:`<p>Small hooks are <b>#16 → #1</b> (higher number = smaller). Big hooks are <b>1/0 → 12/0</b> (higher number = bigger).</p><p>Match the hook to the bait's weight class: Light #10–16 · Med-Light #8–10 · Medium #4–8 · Med-Heavy #1–4 · Heavy 1/0–3/0 · X Heavy 4/0–7/0 · XXL Heavy 8/0+.</p>`},
 {t:"Retrieve types",b:`<ul><li><b>Straight</b> — steady wind (spinners, spoons, crankbaits, swimbaits).</li><li><b>Stop & Go</b> — wind, pause, wind. Triggers fish that are following.</li><li><b>Twitching</b> — sharp rod-tip jerks (jerkbaits, minnows, walkers).</li><li><b>Lift & Drop</b> — lift the rod, let the lure fall back to the bottom (jigs, shads, pilkers). Most bites come on the drop.</li><li><b>Walk-the-dog</b> — rhythmic twitches so a walker zig-zags on the surface.</li><li><b>Popping</b> — short jerks with pauses (poppers).</li></ul>`},
 {t:"Float fishing",b:`<ul><li>Set the depth in the tackle settings: bait just off the bottom for bottom feeders, mid-water for predators.</li><li>If the float lies flat, your bait is on the bottom — shorten the depth.</li><li>Strike when the float goes under or moves off sideways.</li></ul>`},
 {t:"Bottom, feeder & carp fishing",b:`<ul><li>Cast, put the rod on a <b>rod stand</b>, and watch the rod tip or bite alarm.</li><li>Use a <b>feeder + groundbait</b> and cast to the <b>same spot</b> every time to build a feeding area.</li><li>Run several rods on stands to catch more.</li><li>Carp: pop-up boilies over weed, sinking boilies on a clean bottom.</li></ul>`},
 {t:"Time, weather & skipping time",b:`<ul><li>Weather has a big effect on fish activity — check the forecast before a trip.</li><li>The <b>Fish Activity Chart</b> on the Local Map (left side of the menu) lets you skip ahead to a more active time.</li><li>After skipping time you have to wait before you can do it again; the wait depends on how many hours you skipped. <b>No cooldown between 9:00 pm and 5:00 am.</b></li><li>Dawn and dusk are the best times for most predators. Catfish, eels, burbot and sturgeon are best at night (Advanced license needed).</li></ul>`},
 {t:"Travel, stays & making money",b:`<ul><li>Each waterway has a travel fare plus a daily stay cost. Fares climb fast: Kaiji No Ri costs 33,000 credits to travel to and Noomaa Kuda Atholhu 40,000{pc:, and Skårland Fjord (PC) costs 50,000 plus 10,000 per game day to stay}.</li><li>Fill your keepnet with the most valuable fish you can and sell often. Buy a bigger keepnet early — it pays for itself.</li><li>Use Premium during long sessions.</li><li>Don't buy gear far above your waterway's needs — save for licenses and travel.</li></ul>`},
 {t:"Gear wear & repair",b:`<p>Gear wears down with use and under load. Worn gear breaks more easily. Use <b>Repair Kits</b> {pc:(made easier to use in the Norway update — PC first) } and check durability before trophy hunts.</p>`},
 {t:"Boats, sonar & Fishing Together",b:`<ul><li>Boats need a license that allows boat fishing.</li><li>Use the echo sounder to find ledges, drop-offs and schools of fish.</li><li>Ocean yachts hold 2–4 friends (<b>Fishing Together</b>) and have rod holders for trolling.</li></ul>`},
 {t:"Missions, tournaments & events",b:`<ul><li>Missions on each waterway teach techniques and pay well. Monster fish missions need special baits/lures.</li><li>Tournaments (in the Sports tab), e.g. the Mighty Carp Tour and Winter Pike Tour. Registering gives you <b>Pond Passes</b> to every waterway in the tournament, even ones you haven't unlocked.</li><li>Events like the Anniversary send you across all waterways and reward Pond Passes and special items.</li></ul>`},
];

/* ---------- LEVEL 1 → MAX, FREE-TO-PLAY ROADMAP ---------- */
const F2P_RULES = [
  "Do every mission on a waterway before you leave it. Missions pay far more credits and XP than selling fish, and they teach you the technique for that place.",
  "Do your Daily Missions every day. They give extra XP plus in-game currencies, including free baitcoins.",
  "XP depends on the fish's size and class and on the tackle you used, so one Trophy or Unique is worth more than a pile of Commons. Fish for the big ones.",
  "Buy licenses one real day at a time, and only Basic unless you'll fish at night or from a boat. Licenses tick down in real time even when you're offline.",
  "Before travelling, keep enough credits for the next waterway's travel fare, license and a few days' stay, plus repairs.",
  "Own three working setups (float, spinning, bottom) and upgrade them at the milestones below. Don't buy a rod for every fish.",
  "Make the line the weakest part of your setup. Line is cheap to replace, while rods and reels are expensive to repair.",
  "Skip time between 9 pm and 5 am, when there's no cooldown. Use it to jump straight to the best bite windows.",
  "Fill your keepnet with the most valuable fish and sell before leaving. A bigger keepnet is one of the best early upgrades.",
  "Rent boats instead of buying them until you live on a boat-heavy waterway.",
  "Spend free baitcoins only on permanent value (the 'Plus' keepnets are the best deal). Never spend them on consumables like bait.",
  "Register for every tournament you can. Registration gives free Pond Passes to all its waterways, even ones you haven't unlocked.",
  "Play events (Anniversary, holidays): they hand out free Pond Passes, gear and boxes. Leaderboards also pay weekly, monthly and yearly rewards.",
];

const PROGRESSION = [
 {from:1,to:5,title:"Learn the basics",icon:"🌱",waters:["lone-star","lesni-vila"],
  fish:["bluegill","largemouth-bass","channel-catfish","common-roach","european-perch"],setups:["panfish","bass","cyprinid"],
  goals:["Finish the tutorial and every Lone Star Lake mission. On PC the 'Back to Basics' rework added new early missions.","Float + Red Worms for sunfish and crappie; small jigs/worms for bass along weed edges.","Lesni Vila (Lv 3) has dirt-cheap licenses (150 cr) and easy roach, perch and bream for float practice."],
  buy:["Keep the starter gear. Only buy worms, maggots and a small hook pack.","FishHut keepnets are cheap: a FishHut M or L once you can."],
  avoid:["Don't buy rods or reels yet. You'll outgrow them in an hour.","Don't buy an Advanced license. Basic is all you need here."],
  sw:"The Switch version may not have the Lone Star rework yet, so missions there can differ. Same strategy either way.",pc:""},
 {from:5,to:10,title:"First real money",icon:"💵",waters:["mudwater","rocky","emerald"],
  fish:["channel-catfish","freshwater-drum","rainbow-trout","cutthroat-trout","walleye","northern-pike"],setups:["catfish","trout","zander","pike"],
  goals:["Mudwater River (Lv 4): a bottom rig with Night Crawlers or Chicken Liver catches catfish, drum and gar. This is your first real income.","Rocky Lake (Lv 5): trout on small spinners and float-drifted salmon eggs. Easy missions.","Emerald Lake (Lv 8): walleye and sauger on jigs at dawn/dusk, pike on spoons with a steel leader."],
  buy:["Your first bottom rod + reel + rod stand. This is the most important early buy.","A light spinning rod for trout and walleye.","A FishCell XS or FishJail stringer for more space."],
  avoid:["Don't chase every species. Do the missions and move on when you unlock the next waterway."],
  sw:"",pc:""},
 {from:10,to:18,title:"Specialise",icon:"🎯",waters:["neherrin","ghent","falcon"],
  fish:["smallmouth-bass","flathead-catfish","common-carp","zander","european-eel","brown-trout","oregon-redband-trout"],setups:["bass","catfish","zander","trout","eel"],
  goals:["Neherrin River (Lv 10): smallmouth on crankbaits, and big flatheads if you fish at night.","Ghent-Terneuzen Canal (Lv 12): zander on shads and jigheads. Cheap license (500 cr).","Falcon Lake (Lv 14): trout and bass missions."],
  buy:["Upgrade the bottom setup first (heavier line, more drag). Catfish pay the bills from here to the late game.","A FishCabin keepnet around Lv 14–20."],
  avoid:["Don't buy Advanced licenses for daytime fishing. Only pay for them on night catfish/eel trips."],
  sw:"",pc:""},
 {from:18,to:30,title:"Mid-game engine",icon:"⚙️",waters:["everglades","tiber","white-moose","quanchkin"],
  fish:["tarpon","common-snook","wels-catfish","common-barbel","lake-trout","burbot","blue-catfish","alligator-gar"],setups:["tarpon","catfish","trout","gar"],
  goals:["Everglades (Lv 18): peacock bass and snook on lures; tarpon need heavy gear, so skip them until you have it.","Tiber (Lv 20): wels catfish on Large Liver is a strong earner.","Quanchkin Lake (Lv 26): blue catfish and alligator gar are big, high-value fish. Make it a money base."],
  buy:["Your first medium-heavy/heavy bottom setup (20+ kg braid range) for wels, blues and gar.","FishFort keepnet (70–150 kg) by Lv 26–30. Big catfish fill small nets in minutes.","If you've saved free baitcoins: FishCabin M Plus (70 kg) or FishFort S Plus (120 kg)."],
  avoid:["Don't buy a boat. Rent when you need one."],
  sw:"",pc:""},
 {from:30,to:46,title:"Trophy hunting",icon:"🏆",waters:["saint-croix","san-joaquin","kaniq","sander"],
  fish:["muskie","tiger-muskie","lake-sturgeon","striped-bass","white-sturgeon","chinook-salmon","coho-salmon","zander","silver-carp"],setups:["muskie","salmon","sturgeon","carp","inshore"],
  goals:["Saint-Croix (Lv 30): muskie missions (heavy casting gear + wire leader) and lake sturgeon.","San Joaquin (Lv 34): striped bass and white sturgeon.","Kaniq Creek (Lv 38): salmon runs. Note that Alaska's Advanced license doesn't allow boats.","Sander Baggersee (Lv 42): zander, wels and carp."],
  buy:["A heavy casting setup for muskie and big predators.","Carp gear (big-pit reel, rod stands, feeder, boilies from Lv ~42).","FishCastle/FishTower (200–250 kg) around Lv 40–45."],
  avoid:["Don't fish Commons at expensive waterways. Target Trophies and Uniques."],
  sw:"",pc:""},
 {from:46,to:58,title:"Carp & saltwater warm-up",icon:"🥔",waters:["dnipro","selegne","weeping-willow","blue-crab"],
  fish:["beluga","asp","siberian-taimen","lenok","common-carp","mirror-carp","red-drum","black-drum","permit","bonefish"],setups:["carp","sturgeon","pike","inshore"],
  goals:["Weeping Willow (Lv 50) and Blue Crab Island (Lv 54) are widely recommended earners at this stage. Carp with boilies on rod stands, redfish/drum on crab and shrimp.","Dnipro (Lv 46): beluga on your heaviest bottom setup.","Selegne (Lv 48): taimen on mouse lures and big spoons at dusk."],
  buy:["Saltwater-capable inshore gear for Blue Crab.","FishCitadel/FishStronghold keepnets (250–500 kg) as your income grows."],
  avoid:["Don't buy every boilie flavour. Two or three (one sweet, one fishy) is plenty."],
  sw:"",pc:""},
 {from:58,to:75,title:"The Amazon",icon:"🌴",waters:["maku-maku","marron","amazonian-maze"],
  fish:["arapaima","red-bellied-piranha","payara","red-peacock-bass","redtail-catfish","tambaqui","piraiba","speckled-peacock-bass"],setups:["bigpred","toothy","catfish","omni","peacock"],
  goals:["Maku-Maku (Lv 58): always use wire/titanium leaders, because piranhas bite through everything else.","Marron River (Lv 63): its catfish are considered one of the best XP farms at this stage. Fish redtails at night.","Amazonian Maze (Lv 68): piraiba (giant catfish) and arapaima pay very well."],
  buy:["X-heavy bottom setup (36–60 kg braid) for piraiba/arapaima.","Titanium/steel leaders in bulk.","Start saving: the ocean (Lv 83) needs a big investment."],
  avoid:["Don't fish without wire leaders. Lost lures and fish drain credits fast."],
  sw:"",pc:""},
 {from:75,to:94,title:"Big water",icon:"🌊",waters:["congo","kaiji"],
  fish:["nile-perch","goliath-tigerfish","vundu-catfish","yellowfin-tuna","giant-trevally","greater-amberjack","bigfin-reef-squid","giant-grouper"],setups:["bigpred","pelagic","gt","reef","squid"],
  goals:["Congo (Lv 75): Nile perch and goliath tigerfish. Players report night farming with time skips as very profitable (no skip cooldown 9 pm–5 am).","Kaiji No Ri (Lv 83): your first ocean. Trolling, jigging and squid at night. Team up in Fishing Together for the group missions.","Ocean licenses (Japan 10,000–15,000 cr/day) and travel (33,000 cr) are expensive. Arrive with a buffer."],
  buy:["Ocean kit: saltwater rods + saltwater/lever-drag reels + 36–80 kg braid. Buy it in stages (jigging first, then trolling).","Head Starter sinkers and trolling skirts as they unlock.","FishGarrison keepnet (550–700 kg). Tuna and groupers are huge."],
  avoid:["Don't buy a DLC pond pass to rush Japan. Reaching Lv 83 with savings is much stronger."],
  sw:"",pc:""},
 {from:94,to:100,title:"Maldives endgame",icon:"🏝️",waters:["noomaa"],
  fish:["black-marlin","sailfish","swordfish","wahoo","blacktip-reef-shark","giant-trevally","yellowfin-tuna"],setups:["billfish","pelagic","gt","shark"],
  goals:["Noomaa Kuda Atholhu (Lv 94): billfish trolling, GT popping, swordfish deep-drops at night.","Fishing Together makes billfish and group missions much easier.","Work through the monster missions (Hordecuda, Night Windrazor) for big rewards."],
  buy:["Big-game trolling rods + lever-drag reels at max drag.","Luminous Flying Fish for night swordfish."],
  avoid:["Don't overspend on cosmetic or event lures. Core trolling gear does the job."],
  sw:"🎮 Level 100 is the cap on Switch for now. Once you're here, finish every Maldives mission, chase Uniques and Monsters, and fill your Trophy Room. Norway (PC levels 101–110) will arrive in a future Switch update.",pc:""},
 {from:100,to:110,title:"Norway (PC only)",icon:"❄️",pc_only:true,waters:["skarland"],
  fish:["atlantic-cod","atlantic-halibut","common-ling","greenland-shark","porbeagle-shark","norway-atlantic-salmon","european-sea-sturgeon"],setups:["coldbottom","shark","salmon"],
  goals:["Levels 101–110 exist only on PC (the Norway update raised the cap from 100 to 110).","Skårland Fjord unlocks at Lv 105: travel 50,000 cr, 10,000 cr per game day, Norway license 15,000–22,000 cr/day. Save at least 200k before going.","Until 105, keep farming the Maldives. At 105+, jig cod, ling and halibut with pilkers, and target Greenland Shark with Seal Blubber."],
  buy:["Heavy jigging setup + Nordic Pilkers / Baby Halibut lures.","Torch Flashlights (Lv 105–108) for night fishing."],
  avoid:["Don't buy the 30/60-day Norway DLC to rush in. Reaching Lv 105 on your own is free."],
  sw:"",pc:"Hidden in Switch mode."},
];
