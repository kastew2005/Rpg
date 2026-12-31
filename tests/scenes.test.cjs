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
   find("#character-name").value="Лира";
   find('[data-race="human"]').click();
   find("#start-button").click();
   assert(!find("#game-menu").hidden,"create character");
   find('[data-location="forest"]').click();
   assert(find("#journey-line").getTotalLength()>0,"route");
   find('[data-screen="adventures"]').click();
   find('[data-city-place="tavern"]').click();
   assert(find(".tavern-room-art .mote").parentElement.offsetWidth>0,"tavern");
   worldState.current="forest";
   renderAdventuresLocation();
   advanceGameTime(12*60);
   assert(document.body.dataset.period==="Ночь","night");
   assert(find(".forest-location-art").offsetHeight>80,"forest art");
   assert(find("#forest-risk").textContent.includes("36%"),"night odds");
   startForestCombat("keykeeper");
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
 const preload=["city","forest","tavern"].map(name=>'<img hidden id="preload-'+name+'" src="./assets/'+name+'.webp">').join("");
 const source=fs.readFileSync("index.html","utf8");
 fs.writeFileSync(file,source.replace("</body>",preload+"<script>("+check.toString()+")()</script></body>"),{flag:"wx"});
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
