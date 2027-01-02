// One action, one enemy response and one save boundary for every turn.
// Timers count future turns during which an action is unavailable.
const maneuvers={
 ...crownMoves,
 attack:{name:"Удар",answer:"парируй",factor:1,parry:true},
 prepare:{name:"Замах",answer:"готовь связку",factor:0},
 crush:{name:"Пролом",answer:"отскочи",factor:2.4},
 ambush:{name:"Наскок",answer:"отскочи",factor:1.75},
 ward:{name:"Заслон",answer:"прожги искрой",factor:0},
 mend:{name:"Зов знахаря",answer:"сорви огнём",factor:0},
 volley:{name:"Шипы",answer:"сблизься ударом",factor:1.6},
 flare:{name:"Взрыв пепла",answer:"сорви связкой",factor:2.6}
};
const patterns={
 rat:["attack","attack","ambush"],
 gremlin:["attack","ward","mend","crush"],
 keykeeper:["prepare","attack","ward","crush"],
 thornStalker:["ambush","volley","attack","ward"],
 warden:["attack","prepare","crush","ward"],
 fury:["flare","attack","crush"]
};
// In the cellar, familiar enemies change their rhythm and punish repeated counters.
const cellarPatterns={
 gremlin:["attack","mend","ward","attack","crush"],
 thornStalker:["ambush","volley","ward","attack","attack"],
 warden:["prepare","crush","attack","ward","ambush"],
 fury:["flare","attack","ambush","volley","crush"]
};
function restoreTactics(raw={}){
 const cooldowns={};
 for(const key of ["step","parry","spark","hide",...raceProgression[selectedRace].abilities.map(a=>a.id)]){
  cooldowns[key]=bounded(raw?.cooldowns?.[key],5);
 }
 return {cooldowns,heat:bounded(raw?.heat,3),far:raw?.far===true,open:raw?.open===true,burn:bounded(raw?.burn,3),
  shield:bounded(raw?.shield,15),fury:raw?.fury===true,phaseTurn:bounded(raw?.phaseTurn)};
}
function nextMove(enemy){
 if(crownZones[enemy.kind])return crownIntent(enemy);
 const t=enemy.tactics;
 if(enemy.kind==="warden"&&enemy.hp<=enemy.maxHp/2&&!t.fury){
  t.fury=true;t.phaseTurn=0;
 }
 const list=(enemy.vault?cellarPatterns:patterns)[t.fury?"fury":enemy.kind];
 let intent=list[t.phaseTurn%list.length];
 if(intent==="mend"&&enemy.maxHp-enemy.hp<3)intent="attack";
 if(t.far&&intent==="attack"&&enemy.kind!=="keykeeper")intent="ambush";
 return intent;
}
function advanceEnemyIntent(){
 activeEnemy.enemyActionCount++;
 activeEnemy.tactics.phaseTurn++;
 setEnemyIntent(nextMove(activeEnemy),true);
}
function enemyDamage(raw,preview=false){
 const e=activeEnemy;
 const multiplier=e.damageMultiplier*(e.tactics.fury?1.5:1)*(e.kind==="rat"?1:1.55);
 const disease=diseaseRemainingMs>(preview?60000:0)?1.3:1;
 return Math.max(1,Math.ceil(raw*multiplier*maneuvers[e.intent].factor*disease)-gearDefense());
}
function counterHint(e,m){
 const t=e.tactics,cd=t.cooldowns;
 if(currentEnergy<ENERGY_COMBAT_COST)return "нет сил";
 if(m.factor&&hiddenTurns)return "ты скрыт";
 if(e.intent==="bloom"){
  if(t.burn)return "бутоны горят";
  if(t.far)return "сделай выпад";
  return !cd.spark&&currentMana>=12?m.answer:"лечение до 8";
 }
 if(e.intent==="toll"&&t.open&&!t.far)return m.answer;
 if(e.intent==="attack"&&!cd.parry)return m.answer;
 if(["attack","ambush","crush","pour"].includes(e.intent)&&!cd.step)return "отскочи";
 if(e.intent==="volley"&&t.far)return "сделай выпад";
 if(e.intent==="mend"&&t.burn)return "огонь сорвёт зов";
 if(["mend","ward","flare"].includes(e.intent)&&t.open&&!t.far)return "связка";
 if(["mend","ward"].includes(e.intent)){
  if(!cd.spark&&currentMana>=12)return m.answer;
  return e.intent==="ward"?"удар нанесёт 1":"лечение до 5";
 }
 if(e.intent==="prepare")return t.open?"замах без урона":m.answer;
 if(t.shield)return "щит −"+t.shield;
 return !cd.hide?"можно скрыться":"берегись";
}
function describeMove(){
 const e=activeEnemy,t=e.tactics,m=maneuvers[e.intent];
 const line=document.querySelector("#enemy-intent");
 line.dataset.intent=e.intentKnown?e.intent:"unknown";
 document.querySelector(".combatants").dataset.threat=e.intentKnown?(m.factor?"attack":"prepare"):"unknown";
 const range=m.factor?" "+enemyDamage(e.damageMin,true)+"–"+enemyDamage(e.damageMax,true):"";
 line.textContent=e.intentKnown?m.name+range+" · "+counterHint(e,m):"Намерение неясно";
}
function setEnemyIntent(intent,known=true){
 if(!activeEnemy)return;
 activeEnemy.intent=Object.hasOwn(maneuvers,intent)?intent:"attack";
 activeEnemy.intentKnown=known;
 describeMove();
}
function firePower(){
 const e=activeEnemy;
 return 3+(inventoryState.equipment.amulet2?.id==="coalSeal"?2:0)+(e.kind==="thornStalker"?3:0)+(e.tactics.far?2:0)+pathPower("ash");
}
function strikePreview(action,preview){
 const e=activeEnemy,t=e.tactics,stats=attackStats(action,preview);
 const finisher=action==="strong"&&t.open;
 const lunge=action==="normal"&&t.far;
 const bonus=finisher?2+pathPower("edge"):lunge?2:0;
 const chance=finisher||lunge?1:stats.chance;
 const damage=roll=>e.intent==="ward"&&!finisher?1:stats.damage(roll)+bonus;
 return {chance,damage,finisher,lunge};
}
function syncTactics(){
 if(!activeEnemy||combatFinished)return;
 const e=activeEnemy,t=e.tactics;
 describeMove();
 const arena=document.querySelector(".combatants");
 arena.dataset.fire=t.burn?"burn":"";
 arena.dataset.guard=t.shield?"shield":"";
 arena.dataset.range=t.far?"far":"near";
 const state=[t.far?"Вдали":"Вблизи"];
 if(!t.open&&!t.burn&&!hiddenTurns&&!t.shield){
  if(e.kind==="thornStalker")state.push("Слабость к огню");
  if(e.kind==="keykeeper")state.push("Контрудар +2");
 }
 if(e.kind==="kilns")state.push("Жар "+t.heat+"/3");
 if(t.open)state.push("Связка");
 if(t.burn)state.push("Горение "+t.burn);
 if(t.shield)state.push("Щит "+t.shield);
 if(hiddenTurns)state.push("Скрыт "+hiddenTurns);
 if(t.fury)state.push("Ярость");
 document.querySelector("#combat-state").textContent=state.join(" · ");
 for(const action of ["normal","strong","parry","step","spark","hide"]){
  const button=document.querySelector('[data-combat-action="'+action+'"]');
  const label=document.querySelector('[data-combat-action="'+action+'"] small');
  const cd=t.cooldowns[action];
  const blocked=action==="strong"&&t.far;
  button.disabled=!!cd||blocked||currentEnergy<ENERGY_COMBAT_COST||(action==="spark"&&currentMana<12);
  button.classList.toggle("primed",action==="strong"&&t.open&&!blocked||action==="normal"&&t.far);
  if(cd)label.textContent="Откат · "+cd;
  else if(blocked)label.textContent="Нужна близость";
  else if(action==="normal"||action==="strong"){
   const hit=strikePreview(action,true);
   label.textContent=Math.round(hit.chance*100)+"% · "+hit.damage(0)+"–"+hit.damage(2);
  }else label.textContent=({parry:"Против удара",step:"Уйти вдаль",spark:firePower()+" + огонь · 12 маны",hide:"2 хода · риск 50%"})[action];
 }
 document.querySelectorAll(".racial-ability-action").forEach(button=>{
  const cd=t.cooldowns[button.dataset.skill]||0;
  button.disabled=!!cd||currentMana<Number(button.dataset.mana)||currentEnergy<ENERGY_COMBAT_COST;
  button.querySelector("small").textContent=cd?"Откат · "+cd:button.dataset.hint;
 });
}
function hitEnemy(amount,style){
 const damage=Math.min(activeEnemy.hp,amount);
 activeEnemy.hp-=damage;
 playCombatEffect("#enemy-art","hit","−"+damage,style);
 return damage;
}
function startTurn(action){
 if(!activeEnemy||combatFinished)return false;
 const t=activeEnemy.tactics;
 if(t.cooldowns[action]||action==="strong"&&t.far)return false;
 if(action==="spark"&&currentMana<12)return false;
 if(!spendEnergy(ENERGY_COMBAT_COST,"combat"))return false;
 advanceGameTime(1);
 for(const key of Object.keys(t.cooldowns))if(t.cooldowns[key])t.cooldowns[key]--;
 return true;
}
function showTechnique(action){
 if(document.documentElement?.dataset.motion!=="on"||document.hidden)return;
 const player=document.querySelector(".player-combatant .combatant-art");
 const moves={
  normal:["translateX(-14px)","translateX(0)"],
  strong:["translateX(6px)","translateX(-22px)","translateX(0)"],
  step:["translateX(15px) scale(.84)","translateX(0)"],
  parry:["scale(1.13)","scale(1)"]
 };
 if(moves[action])player.animate?.({transform:moves[action]},{duration:action==="strong"?390:260,easing:"ease-out"});
 if(action==="spark"||action==="parry")window.AshesArt?.burst(player,action==="spark"?"ember":action);
}
function playerCombatAction(action){
 if(!activeEnemy||combatFinished)return;
 if(action.startsWith("ability:"))return useCombatAbility(action.slice(8));
 if(!["normal","strong","parry","step","spark","hide"].includes(action)||!startTurn(action))return;
 const t=activeEnemy.tactics;
 showTechnique(action);
 let message;
 if(action==="normal"||action==="strong"){
  const hit=strikePreview(action,false);
  const landed=Math.random()<hit.chance;
  t.far=false;
  t.open=action==="normal"&&(landed||pathRank("edge")>=2);
  const title=hit.finisher?"Связка":hit.lunge?"Выпад":action==="strong"?"Сильный удар":"Удар";
  message=title+(landed?" · −"+hitEnemy(hit.damage(Math.floor(Math.random()*3)),action==="strong"?"heavy":"hit"):" · мимо");
  if(hit.finisher&&pathRank("edge")>=3)currentMana=Math.min(maximumMana,currentMana+5);
  return resolveRound(message,hit.finisher?"finish":hit.lunge?"lunge":action);
 }
 if(action==="spark"){
  currentMana-=12;
  t.cooldowns.spark=pathRank("ash")>=3?1:2;
  t.burn=pathRank("ash")>=2?3:2;
  message="Искра · −"+hitEnemy(firePower(),"ember");
 }else if(action==="step"){
  t.cooldowns.step=2;t.far=true;
  if(wears("kilnPlate"))t.shield=Math.max(4,t.shield);
  message="Отскок";
 }else if(action==="parry"){
  t.cooldowns.parry=1;
  message="Парирование";
 }else{
  t.cooldowns.hide=4;
  message="В тени";
  playCombatEffect(".player-combatant .combatant-art","hide","ТЕНЬ");
 }
 resolveRound(message,action);
}
function answerMove(action,burning){
 const e=activeEnemy,t=e.tactics,m=maneuvers[e.intent];
 if(e.intent==="bloom"){
  if(burning||action==="lunge")return "Бутоны осыпались";
  const n=Math.min(8,e.maxHp-e.hp);e.hp+=n;
  return n?"Корни лечат · +"+n:"Бутоны раскрылись";
 }
 if(e.intent==="mend"){
  if(burning||action==="finish")return "Зов сорван";
  const n=Math.min(5,e.maxHp-e.hp);e.hp+=n;
  return "Знахарь лечит врага +"+n;
 }
 if(e.intent==="ward")return "Заслон опущен";
 if(e.intent==="prepare")return "Враг замахнулся";
 if(action==="parry"&&m.parry){
  if(wears("chimeBlade")){t.cooldowns.spark=0;currentMana=Math.min(maximumMana,currentMana+4)}
  t.open=true;t.far=false;t.shield=Math.max(t.shield,pathPower("watch"));
  const damage=hitEnemy(2+(e.kind==="keykeeper"?2:0)+(pathRank("watch")>=2?2:0),"heavy");
  return "Ответ −"+damage+" · связка";
 }
 if(e.intent==="toll"&&action==="finish")return "Колокол смолк";
 if(e.intent==="flare"&&action==="finish")return "Взрыв сорван";
 if(e.intent==="volley"&&action==="lunge")return "Шипы прошли мимо";
 if(action==="step"&&["crush","attack","ambush","pour"].includes(e.intent))return "Враг промахнулся";
 if(hiddenTurns>0){hiddenTurns--;return "Враг потерял след"}
 if(action==="hide"&&Math.random()>=.5)return "Ушёл незамеченным";
 if(Math.random()<Math.min(.5,getSkillLevel("dodge")*.04))return "Уклонение";
 let damage=enemyDamage(e.damageMin+Math.floor(Math.random()*(e.damageMax-e.damageMin+1)));
 if(action==="hide")damage=Math.max(1,Math.ceil(damage*.5));
 const absorbed=Math.min(damage,t.shield);
 damage-=absorbed;t.shield-=absorbed;
 currentHealth=Math.max(0,currentHealth-damage);
 if(damage&&e.kind==="rat"&&diseaseRemainingMs<=0&&Math.random()<.05)diseaseRemainingMs=180000;
 if(damage){playCombatEffect(".player-combatant .combatant-art","hit","−"+damage);playPanelImpact()}
 return damage?"Враг · −"+damage+" здоровья":"Щит держит";
}
function resolveRound(message,action){
 closeTechniques();
 const e=activeEnemy,t=e.tactics;
 const burning=t.burn>0;
 if(e.hp>0&&burning&&action!=="spark"){
  t.burn--;message+=" · огонь −"+hitEnemy(2,"ember");
  if(wears("roseHeart")&&currentHealth<maximumHealth){
   const hp=Math.min(2,maximumHealth-currentHealth);
   currentHealth+=hp;message+=" · +"+hp+" ОЗ";
  }
 }
 let reply="";
 if(e.hp>0)reply=answerMove(action,burning);
 if(action==="hide"&&currentHealth>0){
  hiddenTurns=2;currentHealth=Math.min(maximumHealth,currentHealth+2);
 }
 if(action==="parry"&&maneuvers[e.intent].parry&&pathRank("watch")>=3){
  const heal=Math.min(maximumHealth-currentHealth,3);
  currentHealth+=heal;
  if(heal)message+=" · +"+heal+" ОЗ";
 }
 updateHealthHud();updateManaHud();
 if(e.hp<=0||currentHealth<=0){finishCombat(e.hp<=0);return}
 if(e.kind==="kilns"){
  t.heat=e.intent==="pour"||action==="finish"?0:Math.min(3,t.heat+(action==="spark"?2:1));
 }
 advanceEnemyIntent();
 combatRound++;
 document.querySelector("#combat-round").textContent="ХОД "+combatRound;
 combatLog(message+"\n"+reply);
 renderCombatVitals();updateForestStatus();saveGame();
}

// Points are derived from lifetime levels. Old heroes receive every unspent point.
const paths={
 edge:["Клинок","Каждый ранг даёт +1 урона связке.","Промах обычной атакой тоже открывает связку.","Связка возвращает 5 маны."],
 watch:["Дозор","Парирование даёт щит на 1 урон за ранг.","Контрудар наносит ещё 2 урона.","Парирование лечит до 3 здоровья."],
 ash:["Пепел","Каждый ранг даёт +1 урона искре.","Горение длится 3 хода.","Откат искры сокращается до 1 хода."]
};
function pathRank(key){return progressionState.paths?.[key]||0}
function pathPower(key){return pathRank(key)}
function unspentPaths(){return characterLevel-Object.keys(paths).reduce((sum,key)=>sum+pathRank(key),0)}
function restorePaths(raw){
 progressionState.paths={};
 for(const key of Object.keys(paths))progressionState.paths[key]=Math.min(unspentPaths(),bounded(raw?.[key],MAX_CHARACTER_LEVEL));
}
function choosePath(key){
 if(activeEnemy||!Object.hasOwn(paths,key)||unspentPaths()<=0)return;
 progressionState.paths[key]=pathRank(key)+1;
 renderCharacterProgression();
 saveGame();
 showPathMessage(paths[key][0]+" · ранг "+pathRank(key)+" · "+(paths[key][pathRank(key)]||paths[key][1]));
}
function showPathMessage(text){
 const note=document.querySelector("#path-message");
 note.hidden=false;note.textContent=text;
}
function renderPaths(){
 const list=document.querySelector("#paths");
 const points=unspentPaths();
 document.querySelector("#path-points").textContent="Свободно очков: "+points;
 document.querySelector('[data-screen="character"]').classList.toggle("can-train",points>0);
 list.replaceChildren();
 for(const [key,[name,first,second,third]] of Object.entries(paths)){
  const rank=pathRank(key);
  const card=document.createElement("article");
  const button=actionRow(card,name+" · "+rank+(points?"  ＋":""),()=>choosePath(key));
  if(window.Atlas)button.prepend(window.Atlas.glyph(key));
  button.dataset.path=key;button.disabled=!points;
  for(const [i,effect] of [first,second,third].entries()){
   const note=document.createElement("p");
   note.textContent=(rank>i?"✓ ":i+1+" · ")+effect;
   if(rank>i)note.className="learned";
   card.append(note);
  }
  list.append(card);
 }
 if(cityReady()&&points<characterLevel)actionRow(list,"Перераспределить очки",()=>{
  requestChoice({title:"Сменить путь?",text:"Все очки пути вернутся. Изученные навыки сохранятся.",accept:"Вернуть очки"},()=>{
   if(!cityReady())return;
   restorePaths();renderCharacterProgression();saveGame();showPathMessage("Выбери новый путь.");
  });
 });
}
