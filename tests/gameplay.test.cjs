const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const source = ["activities","expedition","crown","journey","tactics","app"].map(name=>fs.readFileSync(require.resolve("../"+name+".js"), "utf8")).join("\n");
const html = fs.readFileSync(require.resolve("../index.html"), "utf8");

// Minimal DOM for exercising the real startup and event handlers in isolation.
function boot(saved) {
  const elements = new Map();
  function element() {
    const listeners = {};
    return {
      children: [],value: "", textContent: "", hidden: true, style: {}, dataset: {},
      classList: { add() {}, remove() {}, toggle() {} },
      setAttribute() {}, setAttributeNS() {}, removeAttribute() {}, remove() {},
      replaceChildren() {}, prepend() {}, append() {}, appendChild() {}, focus() {},
      querySelector: find, querySelectorAll: () => [],
      addEventListener(type, handler) { (listeners[type] ??= []).push(handler); },
      click() { for (const handler of listeners.click || []) handler(); }
    };
  }
  function find(key) {
    if (/^#[a-zA-Z0-9_-]+$/.test(key) && !html.includes('id="' + key.slice(1) + '"')) return null;
    if (!elements.has(key)) elements.set(key, element());
    return elements.get(key);
  }
  const document = { ...element(), body: element(), createElement: element,
    createElementNS: element, getElementById: find };
  const window = { ...element(), requestAnimationFrame() {}, setTimeout() {},
    clearTimeout() {}, scrollTo() {}, matchMedia: () => ({ matches: false }) };
  const localStorage = { getItem: () => saved, setItem(key, value) { saved = value; } };
  const context = vm.createContext({document, window, localStorage, navigator: {},
    HTMLElement: class {}, console});
  const run = script => vm.runInContext(script, context);
  run(source);
  // The headless model has no native <dialog>. Mobile tests exercise its real controls.
  run("requestChoice=(options,yes,no)=>window.confirm?.(options.text)&&!options.issue?yes():no?.()");
  return {run, find, save: () => saved};
}
const hero = JSON.stringify({version: 1, character: {created: true, name: "Борис", race: "human"}});
assert.equal(boot().run("hiddenTurns"), 0);
assert.equal(boot(hero).find("#hero-display-name").textContent, "Борис");

const fresh = boot();
fresh.run("saveGame()");
assert.equal(fresh.save(), undefined);
const draft = boot(JSON.stringify({version: 1, character: {created: false, race: null, name: ""}}));
assert.equal(draft.run("saveBlocked"), false);
draft.run('selectRace("elf"); nameInput.value="Лира"; startButton.click()');
assert.equal(boot(draft.save()).run("selectedRace"), "elf");
for (const raw of ["{", '{"version":2}', '{"version":1,"character":{"created":true,"race":null}}']) {
  const damaged = boot(raw);
  assert.equal(damaged.run("saveBlocked"), true);
  damaged.run('selectedRace="human"; nameInput.value="Борис"; startButton.click(); saveGame()');
  assert.equal(damaged.save(), raw);
}

const map = boot(hero);
map.run('renderLocation("forest"); locationAction.click()');
assert.equal(map.find("#location-action").hidden, true);
assert.equal(map.run("worldState.ruinsUnlocked"), false);
assert.equal(map.run("gameTimeMinutes"), 480);
map.run('const timers={}; window.setTimeout=(fn,ms)=>timers[ms]=fn; travelButton.click(); locationAction.click()');
assert.equal(map.run("worldState.keyFound"), false);
assert.equal(map.run("gameTimeMinutes"), 480);
map.run("timers[2300](); timers[650]()");
assert.equal(map.find("#location-action").hidden, false);
map.run("locationAction.click(); locationAction.click(); saveGame()");
assert.equal(map.run("gameTimeMinutes"), 540);
assert.equal(boot(map.save()).run("worldState.ruinsUnlocked"), true);

const forest = JSON.stringify({...JSON.parse(hero),world:{current:"forest",selected:"forest"}});
const pause = boot(forest);
pause.run('Math.random=()=>.99; currentEnergy=0; gatherForest("herb")');
assert.equal(pause.run("searchReadyAt"),0);
pause.run('currentEnergy=50; gatherForest("herb"); saveGame()');
const afterSearch=pause.run("gameTimeMinutes");
pause.run('gatherForest("eggs"); document.querySelector("#forest-scout-button").click()');
assert.equal(pause.run("gameTimeMinutes"),afterSearch);
const reloaded=boot(pause.save());
reloaded.run('Math.random=()=>.99; const deadline=searchReadyAt; Date.now=()=>deadline-1; gatherForest("berries")');
assert.equal(reloaded.run("gameTimeMinutes"),afterSearch);
reloaded.run('Date.now=()=>deadline; document.querySelector("#forest-scout-button").click(); gatherForest("berries")');
assert.equal(reloaded.run("gameTimeMinutes"),afterSearch+15);
const low = boot(forest);
low.run('currentEnergy=5; Math.random=()=>0.01; gatherForest("herb")');
assert.equal(low.run("activeEnemy.kind"), "keykeeper");
assert.equal(low.run("currentEnergy"), 0);
assert.equal(low.find("#combat-finish").hidden, false);
low.find("#combat-finish").click();
assert.equal(low.run("activeEnemy"), null);
assert.equal(low.run("totalExperience"), 0);
assert.equal(low.run("worldState.keykeeperKeyFound"), false);

const battle = boot(forest);
battle.run('currentEnergy=6; Math.random=()=>0.01; startForestCombat("keykeeper"); playerCombatAction("normal"); saveGame()');
const resumed = boot(battle.save());
assert.equal(resumed.run("activeEnemy.hp"), 16);
assert.equal(resumed.run("activeEnemy.intent"), "attack");
assert.equal(resumed.run("combatRound"), 2);
assert.equal(resumed.find("#combat-finish").hidden, true);
resumed.run('Math.random=()=>0.01; playerCombatAction("normal")');
assert.equal(resumed.find("#combat-finish").hidden, false);
resumed.run('document.querySelector("#combat-finish").click(); saveGame()');
assert.equal(boot(resumed.save()).run("activeEnemy"), null);

const win = boot(forest);
win.run('currentEnergy=3; Math.random=()=>0.4; startForestCombat("rat"); playerCombatAction("normal")');
assert.equal(win.find("#combat-finish").textContent, "Продолжить");
assert.equal(win.find("#enemy-intent").hidden,true);
assert.match(win.find("#combat-log").textContent,/1 монета/);
assert.equal(win.run('[1,2,5,11,14,21,24].map(coinsText).join(",")'),"1 монета,2 монеты,5 монет,11 монет,14 монет,21 монета,24 монеты");
assert.equal(boot(win.save()).run("totalExperience"), 1);
assert.equal(boot(win.save()).run("activeEnemy"), null);
const loss = boot(forest);
loss.run('currentHealth=1; Math.random=()=>0.9; startForestCombat("rat"); playerCombatAction("normal")');
assert.equal(loss.run("currentHealth"), 0);
assert.equal(boot(loss.save()).run("currentHealth"), 1);

const dusk = boot(forest);
dusk.run("gameTimeMinutes=19*60+46;updateGameClockHud()");
assert.match(dusk.find("#forest-risk").textContent,/27%/);
assert.match(dusk.find("#forest-risk-detail").textContent,/36%/);
dusk.run("worldState.keykeeperKeyFound=true;advanceGameTime(14)");
assert.match(dusk.find("#forest-risk").textContent,/29%/);
dusk.run('startForestCombat("keykeeper"); setEnemyIntent("prepare",false)');
assert.equal(dusk.find("#enemy-intent").dataset.intent,"unknown");
dusk.run('inventoryState.equipment.weapon={damage:1}; diseaseRemainingMs=60000; renderCombatVitals()');
assert.match(dusk.find('[data-combat-action="normal"] small').textContent,/70% · 3–5/);
console.log("Gameplay regression checks passed.");

const town=boot(hero);
assert.equal(town.run('gearComparison(forestItems.cap)'),"Защита: 0 → 1");
assert.equal(town.run('gearComparison(forestItems.pack)'),"Ячеек: 10 → 20");
town.run('currentGold=0; purchase("cap"); runOrder(orders[0]); addForestItem("herb",2); runOrder(orders[0])');
assert.equal(town.run('countItem("cap")+currentGold'),0);
town.run('addForestItem("herb"); runOrder(orders[0]); runOrder(orders[0]); saveGame()');
assert.equal(town.run('currentGold'),12);
assert.equal(town.run('totalExperience'),8);
const returned=boot(town.save());
returned.run("runOrder(orders[0])");
assert.equal(returned.run('currentGold'),12);
assert.equal(returned.run('countItem("herb")'),0);
returned.run('currentGold=100; purchase("cap"); changeGear(0,"helmet"); purchase("pack"); changeGear(0,"backpack");saveGame()');
const equipped=boot(returned.save());
assert.equal(equipped.run('gearDefense()'),1);
assert.equal(equipped.run("getInventoryCapacity()"),20);
equipped.run('addForestItem("cap",10); changeGear(null,"backpack",true)');
assert.equal(equipped.run("getInventoryCapacity()"),20);
equipped.run('takeItems("cap",1);changeGear(null,"backpack",true);purchase("vest")');
assert.equal(equipped.run("getInventoryCapacity()"),10);
assert.equal(equipped.run('countItem("pack")'),1);
assert.equal(equipped.run("currentGold"),46);
const brew=boot(hero);
brew.run('addForestItem("herb",3);addForestItem("berries",2);addForestItem("cap",8);brewTonic()');
assert.equal(brew.run('countItem("herb")'),3);
assert.equal(brew.run('countItem("berries")'),2);
brew.run('takeItems("cap",1);brewTonic()');
assert.equal(brew.run('countItem("tonic")'),1);
assert.equal(brew.run('countItem("herb")'),1);
for(const [zone,loot,enemy] of [["ruins","seal","thornStalker"],["gremlinLair","charm","gremlin"]]){
 const trip=boot(JSON.stringify({...JSON.parse(hero),world:{current:zone,selected:zone,forestSearched:true,ruinsUnlocked:true,keykeeperKeyFound:true}}));
 trip.run('currentEnergy=7;enterPassage()');
 assert.equal(trip.run("activeEnemy"),null);
 trip.run('currentEnergy=80;enterPassage();saveGame()');
 const continued=boot(trip.save());
 assert.equal(continued.run("activeEnemy.kind"),enemy);
 continued.run('Math.random=()=>.99;finishCombat(true);document.querySelector("#combat-finish").click();addForestItem("cap",10);claimPassage();saveGame()');
 const retry=boot(continued.save());
 assert.equal(retry.run("passages[worldState.current]"),1);
 retry.run('takeItems("cap",2);claimPassage();claimPassage();saveGame()');
 const cleared=boot(retry.save());
 assert.equal(cleared.run("passages[worldState.current]"),2);
 assert.equal(cleared.run("countItem('"+loot+"')"),1);
}
console.log("Orders, purchases, equipment, brewing, encounters and caches passed.");
const hunter=boot(hero);
hunter.run('runOrder(orders[1]);worldState.current="forest"; Math.random=()=>.4; startForestCombat("rat");playerCombatAction("normal");finishCombat(true);document.querySelector("#combat-finish").click();worldState.current="city";runOrder(orders[1]);runOrder(orders[1])');
assert.equal(hunter.run("currentGold"),16);
assert.equal(hunter.run("totalExperience"),13);
assert.equal(hunter.run("questState.history.length"),1);
const healer=boot(forest);
healer.run('currentHealth=50;currentEnergy=70;addForestItem("tonic");startForestCombat("keykeeper");useCombatItem(0)');
assert.equal(healer.run("currentHealth"),58);
assert.equal(healer.run("currentEnergy"),67);
assert.equal(healer.run('countItem("tonic")'),0);
console.log("Hunt hand-in and combat tonic passed.");
const home=boot(hero);
assert.equal(home.run("worldState.hasBed"),false);
home.run('currentEnergy=0;currentHealth=5;currentMana=1;currentGold=27;window.confirm=()=>true;buyBed();sleepAtHome("bed")');
assert.equal(home.run("currentEnergy+currentGold"),27);
home.run('currentGold=40;window.confirm=()=>false;buyBed();sleepAtHome("floor")');
assert.equal(home.run('gameTimeMinutes'),480);
assert.equal(home.run('currentGold'),40);
home.run('window.confirm=()=>true;runOrder(orders[3]);sleepAtHome("floor")');
assert.equal(home.run('gameTimeMinutes'),960);
assert.equal(home.run('currentHealth+currentMana+currentEnergy'),66);
home.run('buyBed();buyBed()');
assert.equal(home.run('currentGold'),12);
const rested=boot(home.save());
assert.equal(rested.run("worldState.hasBed"),true);
rested.run('window.confirm=()=>true;sleepAtHome("bed")');
assert.equal(rested.run('gameTimeMinutes'),1320);
assert.equal(rested.run('currentHealth'),55);
assert.equal(rested.run('currentMana'),36);
assert.equal(rested.run('currentEnergy'),100);
rested.run('Math.random=()=>.99;worldState.current="forest";document.querySelector("#forest-scout-button").click();saveGame()');
const patrol=boot(rested.save());
patrol.run('worldState.current="city";runOrder(orders[3]);runOrder(orders[3])');
assert.equal(patrol.run("currentGold"),22);
assert.equal(patrol.run("questState.history.length"),1);
const stacks=boot(hero);
stacks.run('currentGold=90;addForestItem("cap",9);addForestItem("berries",19);purchase("berries");purchase("berries")');
assert.equal(stacks.run('countItem("berries")'),20);
assert.equal(stacks.run('currentGold'),87);
assert.equal(stacks.run('purchaseIssue("berries")'),"Нет места в сумке");
const skillHero=boot(hero);
skillHero.run('awardExperience(experienceAtLevel(25));purchaseCharacterAbility("human_lunge");purchaseCharacterAbility("human_lunge");saveGame()');
assert.equal(boot(skillHero.save()).run('getAbilityLevel("human_lunge")'),2);
assert.match(skillHero.run('abilityPreview(raceProgression.human.abilities[0],2)'),/8 · 14 маны → 10 · 16 маны/);
console.log("Rest, single bed purchase, patrol, partial stacks and ability upgrades passed.");
const marketSave=boot(hero);
marketSave.run('currentGold=20;purchase("tonic");buyerSelectedIndex=0;sellBuyerItem(false)');
assert.equal(boot(marketSave.save()).run('currentGold'),15);
assert.equal(boot(marketSave.save()).run('countItem("tonic")'),0);
assert.equal(boot(hero).run('journey.lesson'),0);
assert.equal(boot(draft.save()).run('journey.lesson'),1);
assert.equal(boot(hero).run('nextObjective()'),"tavern");
const day=boot(hero);
day.run('addForestItem("berries",4);deliverDaily();deliverDaily()');
assert.equal(day.run('currentGold'),5);
const duskSale=boot(day.save());
duskSale.run('deliverDaily();gameTimeMinutes=1300; Math.random=()=>.01;drawEvent();saveGame()');
assert.equal(duskSale.run('currentGold'),5);
assert.equal(duskSale.run('shopPrice("tonic")'),11);
assert.equal(boot(duskSale.save()).run('Math.random=()=>.01;drawEvent()'),"");
duskSale.run('advanceGameTime(180);addForestItem("eggs",2);deliverDaily()');
assert.equal(duskSale.run('currentGold'),15);
const hearth=boot(home.save());
hearth.run('currentGold=70;window.confirm=()=>true;homeUpgrade();homeUpgrade();addForestItem("eggs",2);transferStack(0,false)');
const cellar=boot(hearth.save());
assert.equal(cellar.run('journey.hearth'),true);
cellar.run('transferStack(0,true);addForestItem("berries");cook("stew");currentEnergy=5;useProvision(0);experiencePoints=12;learnDrill("aim")');
assert.equal(cellar.run('currentEnergy'),25);
assert.equal(boot(cellar.save()).run('journey.drills.aim'),true);
const ruinsSave=JSON.stringify({...JSON.parse(hero),world:{current:"ruins",selected:"ruins",forestSearched:true,ruinsUnlocked:true}});
const lock=boot(ruinsSave);
lock.run('pressMark("Зенит");pressMark("Восход")');
const pageTwo=boot(lock.save());
pageTwo.run('pressMark("Зенит");pressMark("Закат");pressMark("Закат");journey.drills.pick=true;sneakPast();sneakPast()');
assert.equal(pageTwo.run("currentGold"),7);
assert.equal(pageTwo.run("currentEnergy"),93);
assert.equal(boot(pageTwo.save()).run("journey.solved&&passages.ruins===1"),true);
const verdict=boot(hero);
verdict.run('window.confirm=()=>true;window.AshesInvestigation={getSnapshot:()=>({documents:[{id:"guard-book"}]}),setFlag:()=>true,addDocument:()=>true};questState.history.push({id:"inn-estate",title:"Обоз",status:"completed",objectives:[],outcome:""});chooseEnding("council")');
assert.equal(verdict.run('currentGold'),0);
verdict.run('journey.solved=true;chooseEnding("council");chooseEnding("family")');
assert.equal(verdict.run('currentGold'),5);
assert.equal(boot(verdict.save()).run('journey.ending'),"council");
const warden=boot(ruinsSave);
warden.run('passages.ruins=2;journey.solved=true;awakenWarden();activeEnemy.hp=13;saveGame()');
const rage=boot(warden.save());
assert.equal(rage.run('activeEnemy.kind'),"warden");
assert.equal(rage.run('attackStats("normal").damage(0)'),4);
rage.run('Math.random=()=>.4;playerCombatAction("normal");playerCombatAction("normal");playerCombatAction("normal")');
assert.equal(rage.run('journey.warden'),true);
const bossEnd=boot(rage.save());
assert.equal(bossEnd.run('journey.honors.includes("warden")'),true);
bossEnd.run("awakenWarden()");
assert.equal(bossEnd.run("activeEnemy"),null);

// An intentional response beats a repeated normal attack. Save in mid-combo.
const duel=boot(forest);
duel.run('Math.random=()=>.99; startForestCombat("thornStalker");playerCombatAction("step")');
assert.equal(duel.run('currentHealth'),100);
assert.equal(duel.run('activeEnemy.intent'),"volley");
const distant=boot(duel.save());
assert.equal(distant.run("activeEnemy.tactics.far"),true);
distant.run('Math.random=()=>.99;playerCombatAction("strong");playerCombatAction("step")');
assert.equal(distant.run("combatRound"),2);
distant.run('playerCombatAction("normal")');
assert.equal(distant.run("currentHealth"),100);
assert.equal(distant.run("activeEnemy.tactics.open"),true);
const combo=boot(distant.save());
combo.run('Math.random=()=>.99;playerCombatAction("strong")');
assert.equal(combo.run("combatFinished"),true);
const ward=boot(forest);
ward.run('Math.random=()=>.4;startForestCombat("gremlin");playerCombatAction("parry")');
assert.equal(ward.run("activeEnemy.intent"),"ward");
assert.equal(ward.run("currentHealth"),100);
ward.run('playerCombatAction("spark");playerCombatAction("spark")');
assert.equal(ward.run("currentMana"),88);
assert.equal(ward.run("combatRound"),3);
const burned=boot(ward.save());
burned.run('playerCombatAction("spark");playerCombatAction("step")');
assert.equal(burned.run("activeEnemy.hp"),5);
assert.equal(burned.run("activeEnemy.tactics.cooldowns.spark"),1);
const builds=boot(hero);
builds.run('choosePath("ash");choosePath("watch");awardExperience(25);choosePath("ash");purchaseCharacterAbility("human_lunge");saveGame()');
assert.equal(builds.run("pathRank('watch')"),0);
const skilled=boot(builds.save());
assert.equal(skilled.run("pathRank('ash')"),2);
skilled.run('worldState.current="forest";startForestCombat("keykeeper");playerCombatAction("ability:human_lunge");playerCombatAction("ability:human_lunge")');
assert.equal(skilled.run("combatRound"),2);
assert.equal(skilled.run("maximumMana-currentMana"),12);
const legacy=JSON.parse(skilled.save());
delete legacy.combat.tactics;delete legacy.progression.paths;
assert.equal(boot(JSON.stringify(legacy)).run('unspentPaths()'),2);
console.log("Tactical turns, range, cooldowns, combos, powers and legacy defaults passed.");
const messenger=boot(hero);
messenger.run('runOrder(orders[0]);worldState.current="forest";fieldApproach("aid");fieldApproach("aid")');
assert.equal(messenger.run("currentMana"),82);
const aided=boot(messenger.save());
aided.run('worldState.current="city";runOrder(orders[0]);runOrder(orders[0])');
assert.equal(aided.run('journey.fame'),2);
assert.equal(aided.run('currentGold'),0);
assert.equal(aided.run('totalExperience'),14);
assert.equal(aided.run('journey.cellarKnown'),true);
const decoy=boot(hero);
decoy.run('runOrder(orders[1]);worldState.current="forest";fieldApproach("divert")');
assert.equal(decoy.run("journey.divert"),false);
decoy.run('addForestItem("eggs",2);fieldApproach("divert");worldState.current="city";runOrder(orders[1]);runOrder(orders[1])');
assert.equal(decoy.run('currentGold'),6);
assert.equal(decoy.run('countItem("eggs")'),0);
const vault=boot(ruinsSave);
vault.run('passages.ruins=2;journey.solved=true;journey.warden=true;currentGold=31;descend();Math.random=()=>.4;playerCombatAction("parry")');
assert.equal(vault.run("activeEnemy.vault"),true);
const cellar2=boot(vault.save());
assert.equal(cellar2.run("activeEnemy.tactics.open"),true);
cellar2.run('finishCombat(true);finishCombat(true);document.querySelector("#combat-finish").click()');
assert.equal(cellar2.run("currentGold"),31);
assert.equal(cellar2.run("journey.depth"),1);
const paid=boot(cellar2.save());
paid.run('takeVault();takeVault();descend()');
assert.equal(paid.run("currentGold"),39);
assert.equal(paid.run("activeEnemy"),null);
const drowned=boot(cellar2.save());
drowned.run('descend();currentHealth=1;Math.random=()=>.99;playerCombatAction("normal");document.querySelector("#combat-finish").click();takeVault()');
assert.equal(drowned.run("currentGold"),31);
assert.equal(drowned.run("journey.depth"),0);
assert.equal(drowned.run("journey.vaultDay"),1);
const deepest=boot(cellar2.save());
deepest.run('descend();finishCombat(true);document.querySelector("#combat-finish").click();descend();saveGame()');
const last=boot(deepest.save());
assert.equal(last.run('activeEnemy.name'),"Остывший король");
last.run('finishCombat(true);document.querySelector("#combat-finish").click();addForestItem("cap",10);takeVault()');
assert.equal(last.run("journey.depth"),3);
last.run('takeItems("cap",1);takeVault();takeVault()');
assert.equal(last.run('countItem("coalSeal")'),1);
assert.equal(last.run('currentGold'),71);
assert.equal(last.run('journey.vaultWon'),true);
assert.equal(boot(last.save()).run('countItem("coalSeal")'),1);
console.log("Alternate contracts, expedition risks, reload and one-time settlement passed.");

// Full run using real combat inputs. The king switches to fury mid-fight.
const raid=boot(ruinsSave);
raid.run('journey.solved=true; passages.ruins=2; choosePath("ash"); Math.random=()=>.4; gameTimeMinutes=480');
for(const [index,sequence] of [
 "parry strong spark parry",
 "step normal strong parry strong step normal",
 "normal step normal strong normal parry step normal strong"
].entries()){
 raid.run("descend()");
 for(const move of sequence.split(" ")){
  assert.equal(raid.run("combatFinished"),false);
  raid.run('playerCombatAction("'+move+'")');
 }
 assert.equal(raid.run("activeEnemy.hp"),0);
 assert.equal(raid.run("journey.depth"),index+1);
 if(index===2)assert.equal(raid.run("activeEnemy.tactics.fury"),true);
 raid.find("#combat-finish").click();
}
assert.equal(raid.run("currentGold"),0);
raid.run("takeVault()");
assert.equal(raid.run("totalExperience"),42);
assert.equal(raid.run("currentGold"),40);
assert.equal(raid.run("countItem('coalSeal')"),1);
console.log("Full three-room combat and extraction passed.");

// ASHES_BALANCE=1 node tests/gameplay.test.cjs
// Each policy sees the same 200 seeds, a fresh level-one hero and a daytime fight.
if(process.env.ASHES_BALANCE==="1"){
 const rows=[];
 for(const enemy of ["gremlin","thornStalker","keykeeper","warden"]){
  for(const policy of ["normal","combo","adaptive"]){
   let lost=0,unfinished=0,turns=0,hpSpent=0,manaSpent=0;
   const game=boot(ruinsSave);
   for(let i=1;i<=200;i++){
    const result=game.run(`(()=>{
     activeEnemy=null;
     localStorage.setItem(SAVE_KEY,${JSON.stringify(ruinsSave)});
     restoreGame();
     let seed=${i}*1419;
     Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
     gameTimeMinutes=480;
     startForestCombat("${enemy}");
     let turns=0;
     while(!combatFinished&&currentEnergy>=ENERGY_COMBAT_COST&&turns<40){
      const t=activeEnemy.tactics,move=activeEnemy.intent;
      let action="normal";
      if("${policy}"!=="normal"&&t.open&&!t.far)action="strong";
      if("${policy}"==="adaptive"){
       if(move==="attack"&&!t.cooldowns.parry)action="parry";
       else if(["ambush","crush"].includes(move)&&!t.cooldowns.step)action="step";
       else if(action!=="strong"&&["ward","mend"].includes(move)&&!t.cooldowns.spark)action="spark";
      }
      playerCombatAction(action);
      turns++;
     }
     return {lost:currentHealth===0,unfinished:!combatFinished,turns,hp:maximumHealth-currentHealth,mana:maximumMana-currentMana};
    })()`);
    lost+=Number(result.lost);unfinished+=Number(result.unfinished);
    turns+=result.turns;hpSpent+=result.hp;manaSpent+=result.mana;
   }
   rows.push({enemy,policy,lost,unfinished,turns:turns/200,hpSpent:hpSpent/200,manaSpent:manaSpent/200});
  }
 }
 console.table(rows);
}

const capital=boot(ruinsSave);
capital.run('passages.ruins=2; syncCrown();worldState.current="courts";actInCrown("courts","crypt");actInCrown("courts","bell0");actInCrown("courts","bell2")');
const bellsGame=boot(capital.save());
assert.equal(bellsGame.run("journey.crown.courts.notes"),1);
bellsGame.run('actInCrown("courts","bell0");actInCrown("courts","bell1");actInCrown("courts","challenge",true)');
const captain=boot(bellsGame.save());
assert.equal(captain.run('activeEnemy.intent'),"toll");
captain.run('Math.random=()=>.4;playerCombatAction("strong")');
assert.equal(captain.run("currentHealth"),100);
captain.run('finishCombat(true);document.querySelector("#combat-finish").click();actInCrown("courts","claim");actInCrown("courts","claim")');
assert.equal(captain.run('countItem("chimeBlade")'),1);
captain.run('changeGear(0,"weapon")');
assert.equal(captain.run('inventoryState.equipment.weapon.id'),"chimeBlade");
console.log("Capital bells, boss reload, counter and sword passed.");
const forge=boot(captain.save());
forge.run('worldState.current="kilns";for(const a of ["chain","pump","vent","pump"])actInCrown("kilns",a)');
const wet=boot(forge.save());
wet.run('actInCrown("kilns","garden",true);actInCrown("kilns","challenge",true);playerCombatAction("spark")');
const hot=boot(wet.save());
assert.equal(hot.run("activeEnemy.intent"),"pour");
assert.equal(hot.run("activeEnemy.tactics.heat"),3);
hot.run('playerCombatAction("step")');
assert.equal(hot.run("currentHealth"),hot.run("maximumHealth"));
assert.equal(hot.run("activeEnemy.tactics.heat"),0);
hot.run('finishCombat(true);document.querySelector("#combat-finish").click();actInCrown("kilns","claim");changeGear(0,"chest")');
assert.equal(hot.run("gearDefense()"),2);
console.log("Kiln pressure, diversion, heat, evasion and plate passed.");
const park=boot(hot.save());
park.run('worldState.current="gardens";actInCrown("gardens","boat");actInCrown("gardens","sun")');
assert.equal(park.run("journey.crown.gardens.stage"),1);
park.run('actInCrown("gardens","moon");actInCrown("gardens","challenge",true);Math.random=()=>.4;playerCombatAction("normal")');
assert(park.run("activeEnemy.hp<activeEnemy.maxHp"));
const rose=boot(park.save());
rose.run('finishCombat(true);document.querySelector("#combat-finish").click();addForestItem("cap",10);actInCrown("gardens","claim")');
assert.equal(rose.run("journey.crown.gardens.claimed"),false);
rose.run('takeItems("cap",1);actInCrown("gardens","claim");actInCrown("gardens","claim")');
assert.equal(rose.run('countItem("roseHeart")'),1);
rose.run('worldState.current="courts";actInCrown("courts","seed");actInCrown("courts","seed")');
assert.equal(rose.run("totalExperience"),34+46+60+35);
const spring=boot(rose.save());
spring.run('worldState.current="gardens";actInCrown("gardens","nursery");worldState.current="kilns";actInCrown("kilns","stamp");actInCrown("kilns","stamp")');
assert.equal(spring.run("crownGoal()"),undefined);
assert.equal(spring.run("currentGold"),22+30+40+24);
const dry=boot(forge.save());
dry.run('actInCrown("kilns","wheel",true);actInCrown("kilns","challenge",true);finishCombat(true);document.querySelector("#combat-finish").click();worldState.current="gardens";for(const a of ["boat","roots","hatch","shade","challenge"])actInCrown("gardens",a,true)');
assert.equal(dry.run("activeEnemy.tactics.far"),true);
assert.equal(dry.run("activeEnemy.tactics.shield"),8);
dry.run('playerCombatAction("normal")');
assert(dry.run("activeEnemy.hp<activeEnemy.maxHp"));
console.log("Both garden routes, full bag, secret returns and one-time rewards passed.");

// No shortcuts to victory. Start with one free point, no gear, no extra stats.
// Each new encounter uses the previous relic. The rest of the world stays available.
const road=boot(ruinsSave);
road.run('passages.ruins=2;syncCrown();choosePath("ash");Math.random=()=>.4;gameTimeMinutes=480');
for(const [key,steps,turns,slot] of [
 ["courts","crypt bell1 bell0 bell2","parry strong normal step parry strong parry strong step normal","weapon"],
 ["kilns","chain pump vent pump garden","normal step spark normal step parry strong parry strong","chest"],
 ["gardens","boat moon","normal parry step normal strong parry step normal strong normal strong","amulet1"]
]){
 assert.equal(road.run('crownAccess("'+key+'")'),true);
 road.run('worldState.current="'+key+'"');
 for(const id of steps.split(" ").concat("challenge"))road.run('actInCrown(worldState.current,"'+id+'",true)');
 for(const action of turns.split(" ")){
  assert.equal(road.run("combatFinished"),false);
  road.run('playerCombatAction("'+action+'")');
 }
 assert.equal(road.run("activeEnemy.hp"),0);
 road.find("#combat-finish").click();
 road.run('actInCrown(worldState.current,"claim");changeGear(0,"'+slot+'")');
}
const geared=boot(road.save());
geared.run('worldState.current="forest";currentEnergy=90;currentHealth=50;startForestCombat("keykeeper");playerCombatAction("spark");playerCombatAction("parry")');
assert.equal(geared.run("currentHealth"),52);
assert.equal(geared.run("activeEnemy.tactics.cooldowns.spark"),0);
geared.run('playerCombatAction("step")');
assert.equal(geared.run("activeEnemy.tactics.shield"),4);
console.log("Three consecutive boss victories and equipped relic effects passed.");
