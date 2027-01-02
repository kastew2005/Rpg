// Dev-only browser checks. Run against a temporary localhost origin, never a player's profile.
const assert=require("node:assert/strict");
const { chromium, webkit }=require("playwright-core");
const http=require("node:http");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const types={html:"text/html; charset=utf-8",css:"text/css",js:"application/javascript",webp:"image/webp",svg:"image/svg+xml",webmanifest:"application/manifest+json"};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,"http://localhost");
 const file=path.resolve(root,"."+ (url.pathname==="/" ? "/index.html":url.pathname));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){
  res.writeHead(404).end();return;
 }
 res.setHeader("Content-Type",types[file.split(".").pop()]||"application/octet-stream");
 fs.createReadStream(file).pipe(res);
});
async function run(){
 const browser=process.argv[2]==="webkit"?await webkit.launch():await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:"chrome",headless:true});
 try{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const origin="http://127.0.0.1:"+server.address().port;
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:"block"});
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on("pageerror",err=>errors.push(err.message));
  await page.route("https://**/*",route=>route.abort());
  const tap=async selector=>{
   const button=page.locator(selector);
   // WebKit can deliver the synthetic click after touchend.
   await page.evaluate(()=>{
    window.tapHandled=false;
    document.addEventListener("click",()=>window.tapHandled=true,{once:true,capture:true});
   });
   await button.tap();
   await page.waitForFunction(()=>window.tapHandled===true);
  };
  const data=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("ashes-kingdom-save-v1")));
  const size=async(label)=>{
   const issues=await page.evaluate(()=>{
    const problems=[];
    const dialog=document.querySelector("dialog[open]");
    const scope=dialog||document;
    if(document.documentElement.scrollWidth>innerWidth+1)problems.push("page width "+document.documentElement.scrollWidth+" > "+innerWidth);
    for(const button of scope.querySelectorAll("button:not(:disabled)")){
     const box=button.getBoundingClientRect();
     if(!box.width||!box.height)continue;
     if(box.width<43.9||box.height<43.9||box.left<-.5||box.right>innerWidth+.5){
      problems.push([button.id||button.className,box.x,box.width,box.height]);
     }
    }
    return problems;
   });
   assert.deepEqual(issues,[],label+" "+JSON.stringify(issues));
  };
  await page.goto(origin);
  await size("menu");
  await tap("#title-settings");
  await tap("#nav-sound");
  await tap("#large-text");
  await tap("#scene-motion");
  for(const on of [false,true]){
   assert.deepEqual(await page.locator("#scene-motion").evaluate(input=>{
    const rect=input.getBoundingClientRect();
    return [rect.width,rect.height,input.checked];
   }),[52,30,on]);
   await tap("#scene-motion");
  }
  await size("settings");
  await tap("#settings-back-button");
  await tap("#new-game");
  await page.fill("#character-name","СледопытЗлатобора123");
  await tap("#creation-back");
  assert.equal(await data(),null);
  await tap("#new-game");
  await tap('[data-race="elf"]');
  await size("creation");
  await page.evaluate(()=>{
   const box=document.getElementById("arrival");
   const observer=new MutationObserver(()=>{
    if(box.open&&box.getBoundingClientRect().height>0){window.arrivalSeen=true;observer.disconnect()}
   });
   observer.observe(box,{attributes:true,attributeFilter:["open"]});
  });
  await tap("#start-button");
  assert.equal(await page.evaluate(()=>window.arrivalSeen),true,JSON.stringify(errors));
  assert.equal(await page.getAttribute("#arrival .likeness","data-face"),"elf");
  await size("arrival");
  const original=await data();
  assert.equal(original.character.race,"elf");
  await page.waitForSelector("#arrival",{state:"hidden"});
  assert(await page.isVisible("#game-menu"));
  await page.reload();
  assert(await page.isDisabled("#new-game"));
  assert.equal(await page.isChecked("#nav-sound"),false);
  assert.equal(await page.isChecked("#large-text"),true);
  assert.equal(await page.isChecked("#scene-motion"),false);
  await tap("#continue-game");
  assert.deepEqual((await data()).character,original.character);
  assert(await page.isVisible("#lesson"));
  await tap("#lesson-go");
  assert(await page.isVisible("#screen-inventory"));
  await tap("#lesson-skip");
  assert.equal((await data()).journey.lesson,0);
  for(const [width,height] of [[320,568],[390,844],[844,390],[1280,860]]){
   await page.setViewportSize({width,height});
   for(const screen of ["map","inventory","character","investigation","adventures"]){
    await tap('[data-screen="'+screen+'"]');
    await size(width+" "+screen);
   }
   console.log("Checked gameplay controls",width,height);
  }
  await page.setViewportSize({width:390,height:844});
  await tap('[data-city-place="tavern"]');
  await tap("#innkeeper");
  await tap("#choices .primary");
  await page.locator("#choices").getByRole("button",{name:"Поговорить: Старожил",exact:true}).tap();
  await size("talk");
  await page.locator("#choices").getByRole("button",{name:"Поговорить: Бывший работник",exact:true}).tap();
  assert.equal(await page.evaluate(()=>AshesInvestigation.getSnapshot().contradictions.length),1);
  await tap("#talk form button");
  await tap('[data-screen="investigation"]');
  await tap('[data-investigation-tab="notes"]');
  await tap("#settings-open-button");
  await tap("#settings-back-button");
  assert(await page.isVisible("#investigation-note-text"));
  await tap("#settings-open-button");
  await tap("#return-title");
  await tap("#continue-game");
  assert(await page.isVisible("#investigation-note-text"));
  await tap('[data-screen="inventory"]');
  assert(await page.isVisible("#empty-bag"));
  await page.evaluate(()=>{addForestItem("berries",2);saveGame()});
  await tap('[data-bag-index="0"]');
  assert(await page.isVisible("#inspection-actions button"));
  assert.equal((await data()).inventory.items[0].quantity,2);
  await page.reload();
  await tap("#continue-game");
  assert.equal((await data()).inventory.items[0].quantity,2);
  assert.equal(await page.evaluate(()=>AshesInvestigation.getSnapshot().contradictions.length),1);
  await page.evaluate(()=>{worldState.current="forest";Math.random=()=>.99});
  await tap('[data-screen="adventures"]');
  await tap('[data-gather="herb"]');
  assert.equal(await page.locator("[data-gather]:disabled").count(),4);
  assert(await page.isDisabled("#forest-scout-button"));
  await page.reload();
  await tap("#continue-game");
  await tap('[data-screen="adventures"]');
  assert(await page.isDisabled("#forest-scout-button"));
  await page.waitForSelector("#forest-scout-button:enabled",{timeout:6500});
  const section=async name=>tap('[data-screen="'+name+'"]');
  const travel=async destination=>{
   await section("map");
   await tap('[data-location="'+destination+'"]');
   await tap("#travel-button");
   await page.waitForFunction(key=>!isTravelling&&worldState.current===key,destination,{timeout:8500});
  };
  await section("map");
  await tap('[data-location="forest"]');
  await tap("#location-action");
  await travel("city");
  await page.evaluate(()=>{currentGold=60;Math.random=()=>.4});
  await section("adventures");
  await tap('[data-city-place="merchant"]');
  await size("merchant");
  await tap("#shop-filter");
  assert.equal(await page.getAttribute("#shop-filter","aria-pressed"),"true");
  await tap("#shop-filter");
  await tap('[data-buy="cap"]');
  await tap("#choice-no");
  assert.equal(await page.evaluate(()=>currentGold),60);
  await tap('[data-buy="cap"]');
  assert.match(await page.innerText("#choice-text"),/Защита: 0 → 1/);
  await tap("#choice-yes");
  await section("inventory");
  await tap("#gear-tab");
  await size("gear");
  await tap("#bag-tab");
  await tap('[data-bag-index="2"]');
  await tap("#inspection-actions button");
  assert.equal((await data()).inventory.equipment.helmet.id,"cap");
  await section("map");
  await tap("#open-here");
  await tap('[data-order="inn-estate"]');
  await size("contracts");
  await tap("#innkeeper");
  await page.locator("#choices").getByRole("button",{name:"Поговорить: Путешественник",exact:true}).tap();
  await tap("#talk form button");
  await page.evaluate(()=>unlockGremlinLair());
  for(const key of ["ruins","gremlinLair"]){
   await travel(key);
   await tap("#open-here");
   await size(key);
   await tap("#route-actions > button:first-child");
   for(let i=0;i<8&&await page.isHidden("#combat-finish");i++)await tap('[data-combat-action="normal"]');
   await tap("#combat-finish");
   await tap("#route-actions > button:first-child");
   assert.equal((await data()).world.passages[key],2);
   if(key==="ruins"){
    for(const mark of ["Восход","Зенит","Закат"])await tap('[data-mark-name="'+mark+'"]');
    assert.equal((await data()).journey.solved,true);
    await size("sun lock");
   }
  }
  await section("investigation");await tap('[data-investigation-tab="board"]');
  await page.selectOption("#investigation-link-from","ruins-order");
  await page.selectOption("#investigation-link-to","lair-wax");
  await tap("#investigation-link-form button");
  await travel("city");
  await tap("#open-here");
  await tap('[data-order="inn-estate"]');
  assert.equal((await data()).quests.history.filter(q=>q.id==="inn-estate").length,1);
  assert.equal(await page.evaluate(()=>AshesInvestigation.getSnapshot().contradictions[0].status),"resolved");
  await tap("#talk form button");
  await tap('[data-ending="council"]');
  await tap("#choice-no");
  assert(!await page.evaluate(()=>journey.ending));
  await tap('[data-ending="council"]');
  await tap("#choice-yes");
  assert.equal((await data()).journey.ending,"council");
  await tap("#talk form button");
  await tap('[data-order="inn-market"]');
  await tap('[data-order="inn-patrol"]');
  await tap("#place-back-button");
  await tap('[data-city-place="merchant"]');
  await tap("#talk-merchant");
  await tap("#choices button:nth-child(2)");
  await tap("#talk form button");
  await tap(".trade-actions button:first-child");
  await tap("#talk-buyer");
  await tap("#choices button:nth-child(2)");
  await tap("#talk form button");
  await tap("#place-back-button");
  await tap('[data-city-place="home"]');
  await size("home");
  await tap("#buy-bed");
  await tap("#choice-yes");
  await page.waitForSelector("#sleep-bed");
  assert.equal((await data()).world.hasBed,true);
  await tap("#sleep-bed");
  await tap("#choice-yes");
  await page.reload();
  await tap("#continue-game");
  assert.equal((await data()).world.hasBed,true);
  assert(await page.evaluate(()=>AshesInvestigation.hasFlag("market_buyer_crates")));
  assert.equal((await data()).journey.ending,"council");
  await section("investigation");
  await tap('[data-investigation-tab="codex"]');
  assert(await page.isVisible("#codex-list details"));
  await tap('[data-investigation-tab="honors"]');
  assert(await page.isVisible("#honor-list .earned"));
  await section("map");
  await tap("#open-here");
  await tap('[data-order="inn-market"]');
  assert.equal((await data()).quests.history.filter(q=>q.id==="inn-market").length,1);
  await travel("forest");
  await tap("#open-here");
  await page.evaluate(()=>{Math.random=()=>.99});
  await tap("#forest-scout-button");
  await travel("city");
  await tap("#open-here");
  await tap('[data-order="inn-patrol"]');
  assert.equal((await data()).quests.history.filter(q=>q.id==="inn-patrol").length,1);
  await page.evaluate(()=>{worldState.current="forest";startForestCombat("rat");saveGame()});
  await page.reload();
  assert(await page.isVisible("#combat-overlay"));
  assert(!await page.isVisible("#title-screen"));
  await size("combat");
  // The original screenshots showed a clipped second row, enemy intent and reward.
  const fits=async selector=>{
   const boxes=await page.locator(selector).evaluateAll(nodes=>nodes.map(el=>{
    const {top,bottom,width,height}=el.getBoundingClientRect();
    return [el.id||el.className,top,bottom,width,height,el.scrollHeight-el.clientHeight];
   }));
   assert(boxes.length,selector);
   for(const box of boxes)assert(box[1]>=-1&&box[2]<=page.viewportSize().height+1&&box[3]>0&&box[4]>0&&box[5]<=2,JSON.stringify(box));
  };
  await page.evaluate(()=>{currentEnergy=100;currentHealth=100;startForestCombat("thornStalker");setEnemyIntent("attack",true);Math.random=()=>.4;playerCombatAction("normal")});
  for(const [width,height] of [[393,670],[375,667],[320,568],[390,844]]){
   await page.setViewportSize({width,height});
   assert.equal(await page.locator("#combat-overlay").evaluate(el=>el.getBoundingClientRect().top),0);
   console.log("Combat layout",width,await page.locator(".combat-panel > :visible").evaluateAll(nodes=>nodes.map(el=>[el.id||el.className,el.offsetTop,el.offsetHeight])));
   await fits("#enemy-intent,#combat-log,#combat-actions > button");
  }
  await page.evaluate(()=>finishCombat(true));
  assert(await page.isHidden("#enemy-intent"));
  await fits("#combat-log,#combat-finish");
  await tap("#combat-finish");
  await page.evaluate(()=>{currentGold=0;journey.eventUsed=false;Math.random=()=>.01;triggerForestRandomEvent()});
  assert(await page.isDisabled("#choice-yes"));
  await tap("#choice-no");
  await page.waitForFunction(()=>!document.querySelector("#choice").open);
  assert.equal(await page.evaluate(()=>currentGold),0);
  await page.evaluate(()=>{currentGold=8;journey.eventUsed=false;inventoryState.items.fill(null);triggerForestRandomEvent()});
  await tap("#choice-yes");
  assert.equal(await page.evaluate(()=>currentGold),0);
  assert.equal(await page.evaluate(()=>countItem("enchantedShard")),1);
  await page.reload();
  await tap("#continue-game");
  assert.equal(await page.evaluate(()=>countItem("enchantedShard")),1);
  await section("character");
  await tap('[data-path="ash"]');
  assert.equal(await page.evaluate(()=>pathRank("ash")),1);
  await page.evaluate(()=>{currentEnergy=100;currentHealth=100;currentMana=100;startForestCombat("thornStalker")});
  await tap('[data-combat-action="step"]');
  await page.reload();
  assert.equal(await page.evaluate(()=>activeEnemy.tactics.far),true);
  assert.equal(await page.evaluate(()=>pathRank("ash")),1);
  assert(await page.isDisabled('[data-combat-action="strong"]'));
  await tap('[data-combat-action="normal"]');
  assert.equal(await page.evaluate(()=>activeEnemy.tactics.open),true);
  await tap('[data-combat-action="parry"]');
  assert.equal(await page.evaluate(()=>currentHealth),100);
  await tap('[data-combat-action="strong"]');
  // Follow the three new pins with touch controls, keep a fight across reload.
  await page.evaluate(()=>finishCombat(true));
  await tap("#combat-finish");
  const royal=async id=>tap('[data-crown="'+id+'"]');
  const enter=async key=>{
   await travel(key);
   assert(await page.isVisible("#realm-preview"));
   await tap("#open-here");
   assert.equal(await page.getAttribute("#crown-view","data-realm"),key);
   await size(key);
  };
  await page.setViewportSize({width:375,height:667});
  await enter("courts");
  for(const id of ["crypt","bell2","bell0","bell1","challenge"])await royal(id);
  await tap("#choice-yes");
  await tap('[data-combat-action="strong"]');
  await page.reload();
  assert.equal(await page.evaluate(()=>activeEnemy.kind),"courts");
  await tap('[data-combat-action="parry"]');
  const collect=async id=>{
   await page.evaluate(()=>finishCombat(true));
   await tap("#combat-finish");
   await section("adventures");
   await royal("claim");
   assert.equal(await page.evaluate(key=>countItem(key),id),1);
  };
  await collect("chimeBlade");
  await enter("kilns");
  for(const id of ["chain","pump","vent","pump","garden"])await royal(id);
  await tap("#choice-yes");
  await royal("challenge");
  await tap("#choice-yes");
  await tap('[data-combat-action="spark"]');
  assert.match(await page.innerText("#enemy-intent"),/Разлив/);
  await tap('[data-combat-action="step"]');
  await collect("kilnPlate");
  await enter("gardens");
  for(const id of ["boat","moon","challenge"])await royal(id);
  await tap("#choice-yes");
  await tap('[data-combat-action="normal"]');
  await collect("roseHeart");
  await enter("courts");
  await royal("seed");
  await section("investigation");
  await tap('[data-investigation-tab="quests"]');
  await tap("#crown-journal summary");
  assert.equal(await page.innerText("#crown-count"),"3 / 3");
  assert.equal(await page.locator("#crown-stops article").count(),3);
  await size("crown journal");
  await page.setViewportSize({width:320,height:568});
  await size("compact crown journal");
  await tap("#investigation-unread");
  assert(await page.isHidden("#investigation-unread"));
  await page.reload();
  assert.equal((await data()).journey.crown.courts.secret,true);
  await page.addInitScript(()=>localStorage.setItem("ashes-kingdom-save-v1","{broken"));
  await page.reload();
  assert(await page.isDisabled("#new-game"));
  assert(await page.isVisible("#retry-save"));
  assert.equal(await page.evaluate(()=>localStorage.getItem("ashes-kingdom-save-v1")),"{broken");
  assert.deepEqual(errors,[]);
  console.log("Menu, persistence, inventory, conversations, settings and combat passed.");
 }finally{await browser.close();server.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});
