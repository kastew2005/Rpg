const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const source = ["activities","app"].map(name=>fs.readFileSync(require.resolve("../"+name+".js"), "utf8")).join("\n");
const html = fs.readFileSync(require.resolve("../index.html"), "utf8");

// Minimal DOM for exercising the real startup and event handlers in isolation.
function boot(saved) {
  const elements = new Map();
  function element() {
    const listeners = {};
    return {
      value: "", textContent: "", hidden: true, style: {}, dataset: {},
      classList: { add() {}, remove() {}, toggle() {} },
      setAttribute() {}, setAttributeNS() {}, removeAttribute() {}, remove() {},
      replaceChildren() {}, append() {}, appendChild() {}, focus() {},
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
assert.match(dusk.find('[data-combat-action="normal"] small').textContent,/70% попадания · 3–5/);
console.log("Gameplay regression checks passed.");

const town=boot(hero);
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
assert.equal(hunter.run("currentGold"),15);
assert.equal(hunter.run("totalExperience"),13);
assert.equal(hunter.run("questState.history.length"),1);
const healer=boot(forest);
healer.run('currentHealth=50;currentEnergy=70;addForestItem("tonic");startForestCombat("keykeeper");useCombatItem(0)');
assert.equal(healer.run("currentHealth"),58);
assert.equal(healer.run("currentEnergy"),67);
assert.equal(healer.run('countItem("tonic")'),0);
console.log("Hunt hand-in and combat tonic passed.");
