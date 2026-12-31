const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const source = fs.readFileSync(require.resolve("../app.js"), "utf8");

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
draft.run('selectedRace="elf"; nameInput.value="Лира"; startButton.click()');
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
