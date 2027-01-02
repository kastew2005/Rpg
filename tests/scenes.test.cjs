// Run in a fresh Chrome profile on the CI runner. No changes to the game save.
const fs=require("node:fs");
const path=require("node:path");
const os=require("node:os");
const {pathToFileURL}=require("node:url");
const {spawnSync}=require("node:child_process");
const profile=fs.mkdtempSync(path.join(os.tmpdir(),"ashes-scenes-"));
const file=path.resolve(".scene-check-"+process.pid+".html");
function check(){
 const find=s=>document.querySelector(s);
 const assert=(ok,label)=>{if(!ok)throw Error(label)};
 window.addEventListener("error",event=>document.body.dataset.failure=event.message);
 window.addEventListener("load",()=>{
  try{
   for(const name of ["city","forest","tavern"]){
    const image=find("#preload-"+name);
    assert(image.complete && image.naturalWidth===1086 && image.naturalHeight===478,name+" panorama");
   }
   for(const name of ["heroes","figures","foes","loot","realm","locals","dominion","regalia","foundry"]){
    assert(find("#preload-"+name).naturalWidth>0,name+" artwork");
   }
   const positions=selector=>new Set([...document.querySelectorAll(selector)].map(el=>getComputedStyle(el).backgroundPosition));
   assert(positions(".portrait .likeness").size===6,"six distinct portraits");
   assert(document.querySelectorAll(".nav-item .etch").length===5,"navigation");
   assert(!find("#title-screen").hidden && find("#continue-game").hidden,"initial menu");
   find("#new-game").click();
   find("#character-name").value="Лира";
   find('[data-race="elf"]').click();
   find("#start-button").click();
   assert(find("#arrival").open,"arrival");
   find("#arrival").close(); // Automatic dismissal is checked in the touch suite.
   assert(!find("#game-menu").hidden,"create character");
   assert(find("#hero-avatar-art").dataset.face==="elf","selected portrait");
   assert(find(".kingdom-map").naturalWidth===1440,"world map");
   const frame=find("#map-frame");
   const bounds=frame.getBoundingClientRect();
   for(const label of document.querySelectorAll(".map-pin .pin-label")){
    const rect=label.getBoundingClientRect();
    assert(rect.left>=bounds.left && rect.right<=bounds.right && rect.bottom<=bounds.bottom,"label "+label.textContent);
   }
   find("#map-zoom").click();
   assert(frame.scrollWidth>frame.clientWidth*1.5 && frame.scrollLeft>0,"zoom");
   find("#map-zoom").click();
   assert(frame.scrollLeft===0,"zoom reset");
   find('[data-screen="inventory"]').click();
   assert(!find("#bag-page").hidden && find("#gear-page").hidden,"bag opens first");
   find("#gear-tab").click();
   assert(find("#bag-page").hidden && !find("#gear-page").hidden,"gear view");
   assert(find(".figure").offsetHeight>100,"inventory figure");
   assert(document.querySelectorAll(".equipment-slot-icon .etch").length===8,"equipment glyphs");
   const sheet=document.createElement("div");
   for(const id of Object.keys(forestItems))sheet.append(createItemTexture(id));
   document.body.append(sheet);
   assert(positions(".loot").size===15,"loot and coins");
   assert(positions(".regalia").size===3,"three relics");
   assert(positions(".provision").size===10,"ten supplies");
   sheet.remove();
   find('[data-screen="map"]').click();
   find('[data-location="forest"]').click();
   assert(find("#journey-line").getTotalLength()>0,"route");
   find('[data-screen="adventures"]').click();
   find('[data-city-place="tavern"]').click();
   assert(find(".tavern-room-art .mote").parentElement.offsetWidth>0,"tavern");
   assert(positions(".tavern-occupants .local-portrait").size===4,"four local portraits");
   const keeper=[...document.querySelectorAll("#place-actions button")].find(b=>b.textContent.includes("хозяином"));
   keeper.click();
   assert(find("#talk").open,"dialog visible");
   find("#choices button").click();
   assert(!find("#transcript").hidden,"conversation history");
   assert(document.querySelectorAll(".investigation-witnesses .local-portrait").length===3,"witness conversations");
   [...document.querySelectorAll("#choices button")].find(b=>b.textContent==="Поговорить: Старожил").click();
   assert(find("#speaker").textContent==="Старожил","source speaker");
   find("#talk").close();
   assert(find(".witness-heading .local-portrait"),"source attribution");
   worldState.current="forest";
   renderAdventuresLocation();
   advanceGameTime(12*60);
   assert(document.body.dataset.period==="Ночь","night");
   assert(find(".forest-location-art").offsetHeight>80,"forest art");
   assert(find("#forest-risk").textContent.includes("36%"),"night odds");
   startForestCombat("keykeeper");
   assert(find("#enemy-art .foe").dataset.foe==="keykeeper","enemy portrait");
   assert(find(".player-combatant .likeness").dataset.face==="elf","battle portrait");
   setEnemyIntent("prepare",false);
   assert(find(".combatants").dataset.threat==="unknown","hidden intent");
   Math.random=()=>.1;
   find('[data-combat-action="strong"]').click();
   assert(find("#enemy-art .spark-field.heavy"),"impact");
   assert(find(".combatants").dataset.threat==="attack","revealed attack");
   find("#scene-motion").click();
   assert(getComputedStyle(find(".motes")).display==="none","motion setting");
   document.body.dataset.scenes="passed";
  }catch(err){document.body.dataset.failure=String(err)}
 });
}
try{
 const preload=["city","forest","tavern","heroes","figures","foes","loot","realm","locals","dominion","regalia","foundry"].map(name=>'<img hidden id="preload-'+name+'" src="./assets/'+name+'.webp">').join("");
 const source=fs.readFileSync("index.html","utf8");
 fs.writeFileSync(file,source.replace("</body>",preload+"<script>document.addEventListener('DOMContentLoaded',"+check.toString()+")</script></body>"),{flag:"wx"});
 for(const width of [390,1280]){
  const result=spawnSync("google-chrome",["--headless","--disable-gpu","--no-first-run",
    "--user-data-dir="+path.join(profile,String(width)),"--window-size="+width+",844",
    "--virtual-time-budget=5000","--dump-dom",pathToFileURL(file).href],
    {encoding:"utf8",timeout:60000,maxBuffer:4*1024*1024});
  if(result.error)throw result.error;
  const body=result.stdout.match(/<body[^>]*>/)?.[0];
  if(!body?.includes('data-scenes="passed"')||body.includes("data-failure"))
    throw Error(body||result.stderr.slice(-500));
  console.log("Scene smoke test passed at requested width",width);
 }
}finally{
 fs.rmSync(file,{force:true});
 fs.rmSync(profile,{recursive:true,force:true});
}
