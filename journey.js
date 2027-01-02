// Optional save-v1 extension. A missing tutorial field means a returning player.
const journey={};
const bounded=(value,max=1e9)=>Number.isSafeInteger(value)&&value>=0&&value<=max?value:0;
function loadJourney(raw){
 const data=raw&&typeof raw==="object"?raw:{};
 loadExpedition(data);loadCrown(data.crown);
 journey.fame=bounded(data.fame,10);
 journey.drills={aim:data.drills?.aim===true,pick:data.drills?.pick===true,guard:data.drills?.guard===true};
 journey.stored=Array.isArray(data.stored)?data.stored.filter(i=>i&&typeof i.id==="string"&&i.quantity>0).slice(0,6):[];
 journey.chest=data.chest===true||journey.stored.length>0;
 journey.hearth=journey.chest&&data.hearth===true;
 journey.focus=data.focus===true;journey.cooked=data.cooked===true;
 journey.eventUsed=data.eventUsed===true;
 journey.paidDay=bounded(data.paidDay);
 journey.rumorDay=bounded(data.rumorDay);
 journey.solved=data.solved===true;journey.sun=journey.solved?0:bounded(data.sun,2);
 journey.ending=Object.hasOwn(verdicts,data.ending)?data.ending:"";
 journey.wins=bounded(data.wins);journey.bought=data.bought===true;journey.warden=data.warden===true;
 journey.honors=Array.isArray(data.honors)?honors.map(h=>h[0]).filter(id=>data.honors.includes(id)):[];
 journey.lesson=bounded(data.lesson,4);
}
const lessons=[
 ["Главное меню открывается через настройки героя. Сначала загляни в сумку.","Открыть сумку","inventory"],
 ["Нажми на ячейку, чтобы осмотреть вещь. В таверне дают поручения.","Найти таверну","tavern"],
 ["Выбери поручение. Список целей всегда доступен в журнале.","К заданиям","quests"],
 ["Выбери лес на карте. Путешествие начнётся только после нажатия «В путь».","Показать лес","forest"]
];
function showLesson(){
 const node=document.getElementById("lesson");
 if(!node)return;
 node.hidden=!journey.lesson;
 if(node.hidden)return;
 node.querySelector("strong").textContent="Первые шаги · "+journey.lesson+" / 4";
 node.querySelector("p").textContent=lessons[journey.lesson-1][0];
 node.querySelector("button").textContent=lessons[journey.lesson-1][1];
}
function nextObjective(){
 if(journey.depth)return "ruins";
 if(completedOrder("inn-estate")&&!journey.ending)return "tavern";
 const order=orders.find(o=>orderReady(o,activeOrder(o.id)))||orders.find(o=>activeOrder(o.id));
 if(!order&&crownGoal())return crownGoal();
 if(!order)return orders.every(o=>completedOrder(o.id))?"quests":"tavern";
 const step=activeOrder(order.id).objectives.find(o=>!o.done)?.id;
 if(step==="order")return worldState.ruinsUnlocked?"ruins":worldState.forestSearched?"forest":"camp";
 if(step==="wax")return worldState.keykeeperKeyFound?"gremlinLair":"forest";
 return ({sleep:"home",scout:"forest",win:"forest",herbs:"forest",buyer:"buyer",merchant:"merchant",link:"board",voices:"tavern"})[step]||"tavern";
}
function mapTarget(goal){
 if(["board","quests","inventory"].includes(goal))return null;
 if(goal==="camp")return "forest";
 return Object.hasOwn(worldLocations,goal)?goal:"city";
}
function guideTo(goal){
 const screen=key=>document.querySelector('[data-screen="'+key+'"]').click();
 const key=mapTarget(goal);
 let target;
 if(!key){
  screen(goal==="inventory"?goal:"investigation");
  if(goal!=="inventory"){
   document.querySelector('[data-investigation-tab="'+goal+'"]').click();
   if(goal==="quests")document.querySelector("#quest-tab-"+(questState.active.length?"active":"history")).click();
  }
 }else if(worldState.current!==key||goal==="camp"){
  screen("map");renderLocation(key);
  target=document.getElementById(worldState.current===key?"location-action":"travel-button");
 }else{
  screen("adventures");
  if(key==="city"){
   openCityPlace(goal);
   if(goal==="tavern"){
    const details=document.querySelector(".inn-board");details.open=true;renderOrders();
    target=activeOrder("inn-estate")?.objectives.some(o=>o.id==="voices"&&!o.done)?document.getElementById("innkeeper"):details;
   }else target=placeDetail;
  }
 }
 window.requestAnimationFrame(()=>{if(target&&!journey.lesson)target.scrollIntoView({block:"center"});else window.scrollTo(0,0)});
}
function paintGuide(){
 const button=document.querySelector("#guide-go");
 if(!button)return;
 const goal=nextObjective(),target=mapTarget(goal);
 button.textContent=target&&worldState.current!==target?"На карте · "+worldLocations[target].title:
 (crownZones[goal]?"Открыть · "+worldLocations[goal].title:({quests:"История заданий",board:"К доске связей",camp:"Показать лагерь",forest:"В чащу",ruins:"Осмотреть руины",gremlinLair:"К логову",tavern:"В таверну",home:"Домой",merchant:"К продавцу",buyer:"К скупщику"})[goal]);
 document.querySelectorAll(".map-pin").forEach(pin=>{
  const key=pin.dataset.location;
  let marker="";
  if(key===target)marker="◆";
  else if(!worldLocations[key].locked){
   const chapter=journey.crown[key];
   if(chapter)marker=chapter.stage===3?(chapter.claimed?"✓":"+"):(chapter.stage===2?"!":"?");
   else if(routes[key]&&passages[key]!==2)marker="?";
   else if(key==="forest"&&!worldState.forestSearched)marker="+";
   else if(key!=="city")marker="!";
  }
  pin.dataset.mark=marker;
  pin.setAttribute("aria-label",worldLocations[key].title+" · "+routeStatus(key)+(marker==="◆"?" · цель":""));
 });
}
function bindGuide(){
 document.querySelector('[data-screen="character"]').classList.toggle("can-train",unspentPaths()>0);
 document.getElementById("guide-go").onclick=()=>guideTo(nextObjective());
 document.getElementById("lesson-skip").onclick=()=>{journey.lesson=0;showLesson();saveGame()};
 document.getElementById("lesson-go").onclick=()=>{
  const step=lessons[journey.lesson-1];if(!step)return;
  journey.lesson=journey.lesson===4?0:journey.lesson+1;showLesson();saveGame();guideTo(step[2]);
 };
 showLesson();paintGuide();
}

function readLetter(){
 const api=window.AshesInvestigation;
 const ok=api?.addDocument({id:"letter-gate",title:"Письмо караульного",description:"У ворот смена начинается на рассвете. На замке три знака пути солнца. Сначала оно встаёт, потом стоит над башней и наконец уходит за реку.",status:"confirmed"});
 showPlaceFeedback(ok?"Караульный пишет о трёх знаках солнца. Письмо хранится в документах журнала.":"Нужен доступ к журналу. Письмо останется дома.");
}
function dailyTerms(){
 const special=journey.fame>=3&&gameDay%3===0;
 const id=special?"thornCore":gameDay%2?"berries":"eggs";
 return {id,count:special?1:2,gold:special?20:id==="berries"?5:10};
}
function deliverDaily(training=false){
 if(!cityReady()||journey.paidDay===gameDay)return;
 const {id,count,gold}=dailyTerms();
 if(!takeItems(id,count))return showPlaceFeedback("Нужно принести из леса: "+forestItems[id].name+" × "+count+".");
 journey.paidDay=gameDay;earnFame();if(training===true)awardExperience(gold);else currentGold+=gold;
 updateGoldHud();renderInventory();refreshOrders();renderQuestJournal();renderOrders();saveGame();
 showPlaceFeedback("Заказ дня выполнен. Получено "+(training===true?gold+" опыта":coinsText(gold))+".");
}
function showDaily(list){
 const {id,count,gold}=dailyTerms(),done=journey.paidDay===gameDay;
 const card=document.createElement("article"),title=document.createElement("strong"),copy=document.createElement("p");
 title.textContent="Заказ дня · день "+gameDay;
 copy.textContent=done?"Выполнено. Следующий заказ после полуночи.":forestItems[id].name+" · "+countItem(id)+"/"+count+" в сумке. Заказ сменится в полночь.";
 card.append(title,copy);list.append(card);
 if(!done)actionRow(card,"Передать в дозор · обучение +"+gold+" опыта вместо денег",()=>deliverDaily(true)).id="daily-train";
 if(!done)actionRow(card,"Отдать "+count+" шт. за "+gold+" золота",deliverDaily).id="daily-deliver";
}
function drawEvent(){
 if(journey.eventUsed||Math.random()>=.20)return "";
 journey.eventUsed=true;scheduleSave();
 let roll=Math.random()*100;
 for(const [name,weight] of [["merchant",22],["chest",20],["scout",18],["coins",15],["rumor",15],["ambush",10]]){
  roll-=weight;if(roll<0)return name;
 }
 return "coins";
}
function resolveEvent(kind){
 if(kind==="ambush"){startForestCombat("gremlin");return true}
 if(kind==="coins"){currentGold+=4;updateGoldHud();setForestFeedback("У поваленного дуба лежал кошель с четырьмя золотыми.");}
 if(kind==="scout"){
  const n=Math.min(8,maximumEnergy-currentEnergy);currentEnergy+=n;updateEnergyHud();
  setForestFeedback("Следопыт делится припасами у костра. Энергия +"+n+".");
 }
 if(kind==="rumor"){
  const api=window.AshesInvestigation;
  journey.rumorDay=gameDay;
  const ok=api?.addRumor({id:"forest-market",title:"Вечерняя распродажа",description:"До конца дня "+gameDay+" лесной настой в лавке стоит на 2 золота дешевле.",status:"unverified"});
  setForestFeedback("Путник сообщил о скидке на настой до полуночи."+(ok?" Слух записан.":""));
 }
 saveGame();return true;
}

function earnFame(n=1){journey.fame=Math.min(10,journey.fame+n)}
function homeUpgrade(confirmed=false){
 if(!cityReady()||!worldState.hasBed||journey.hearth)return;
 const chest=!journey.chest,price=chest?20:30;
 if(currentGold<price)return showPlaceFeedback("Не хватает "+(price-currentGold)+" золота.");
 if(confirmed!==true)return requestChoice({title:chest?"Сундук":"Очаг",text:chest?"Дома можно будет хранить 6 стопок.":"После сна ещё +10 здоровья и энергии.",accept:"Купить · "+coinsText(price)},()=>homeUpgrade(true));
 currentGold-=price;journey[chest?"chest":"hearth"]=true;
 updateGoldHud();saveGame();renderHome();showPlaceFeedback(chest?"Сундук установлен. Можно оставить 6 стопок.":"Огонь в очаге даёт ещё 10 энергии и 10 здоровья после сна.");
}
function transferStack(index,withdraw){
 if(!cityReady()||!journey.chest)return;
 const bag=inventoryState.items,stored=journey.stored;
 if(withdraw){
  if(!stored[index])return;
  let slot=0;
  while(slot<getInventoryCapacity()&&bag[slot])slot++;
  if(slot===getInventoryCapacity())return showPlaceFeedback("Нужна свободная ячейка для всей стопки.");
  bag[slot]=stored.splice(index,1)[0];
 }else{
  if(!bag[index]||index>=getInventoryCapacity())return;
  if(stored.length>=6)return showPlaceFeedback("Сундук заполнен.");
  stored.push(bag[index]);bag[index]=null;
 }
 saveGame();renderInventory();refreshOrders();renderQuestJournal();renderStorage();
 showPlaceFeedback(withdraw?"Стопка возвращена в сумку.":"Стопка перенесена в сундук.");
}
function renderStorage(){
 const list=document.querySelector("#storage-list");if(!list)return;
 list.replaceChildren();
 const label=document.createElement("p");label.textContent="Сундук · "+journey.stored.length+"/6. Переносятся целые стопки.";list.append(label);
 const rows=(items,withdraw)=>items.forEach((item,i)=>{
  if(item)actionRow(list,(withdraw?"Взять":"Оставить")+" · "+item.name+" × "+item.quantity,()=>transferStack(i,withdraw));
 });
 rows(journey.stored,true);rows(inventoryState.items.slice(0,getInventoryCapacity()),false);
}
function homeExtras(actions){
 if(!worldState.hasBed)return;
 if(!journey.hearth)actionRow(actions,journey.chest?"Очаг · 30 золота · сон +10 здоровья и энергии":"Сундук · 20 золота · 6 стопок",homeUpgrade).id="upgrade-home";
 if(journey.chest){
  const list=document.createElement("div");list.id="storage-list";list.className="journey-list";actions.append(list);renderStorage();
 }
}
const recipes={tonic:{herb:2,berries:1},remedy:{herb:2,eggs:1},stew:{eggs:2,berries:1},focus:{herb:1,thornCore:1}};
function cook(id){
 if(!cityReady()||!Object.hasOwn(recipes,id))return;
 const before=inventoryState.items.map(item=>item&&{...item});
 for(const [key,n] of Object.entries(recipes[id])){
  if(!takeItems(key,n)){
   inventoryState.items=before;
   return showPlaceFeedback("Не хватает: "+forestItems[key].name+" × "+(n-countItem(key))+".");
  }
 }
 if(!addForestItem(id)){inventoryState.items=before;return showPlaceFeedback("Освободи место в сумке. Ингредиенты сохранены.")}
 journey.cooked=true;saveGame();renderOrders();renderRecipes();
 showPlaceFeedback("В сумке: "+supplies[id].name+". "+supplies[id].description);
}
function renderRecipes(){
 const list=document.querySelector("#recipes");if(!list)return;
 list.replaceChildren();
 for(const [id,parts] of Object.entries(recipes)){
  const label=Object.entries(parts).map(([k,n])=>forestItems[k].name+" "+countItem(k)+"/"+n).join(" · ");
  const b=actionRow(list,"Приготовить · "+supplies[id].name,()=>cook(id));
  b.dataset.recipe=id;const info=document.createElement("small");
  info.textContent=label+" → "+supplies[id].description;b.append(info);
 }
}
function useProvision(index){
 const item=inventoryState.items[index];
 if(!item||activeEnemy)return;
 if(item.id==="stew"&&currentEnergy<maximumEnergy)currentEnergy=Math.min(maximumEnergy,currentEnergy+20);
 else if(item.id==="focus"&&!journey.focus)journey.focus=true;
 else if(item.id==="remedy"&&diseaseRemainingMs>0)diseaseRemainingMs=0;
 else return;
 if(--item.quantity===0)inventoryState.items[index]=null;
 updateEnergyHud();updateForestStatus();inspectInventorySlot("bag:"+index);saveGame();
 document.querySelector("#inspection-description").textContent=({stew:"Энергия восстановлена до "+currentEnergy+".",focus:"Следующий бой · точность +10 п. п.",remedy:"Недуг снят."})[item.id];
}
const drills={
 aim:[12,"Прицел","Точность обоих ударов +3 п. п."],
 pick:[16,"Сборщик","Шанс второй находки +8 п. п. и обход охраны тайников."],
 guard:[24,"Стойка","Защита +1"]
};
function learnDrill(key){
 const [cost]=drills[key];
 if(journey.drills[key]||experiencePoints<cost)return;
 experiencePoints-=cost;journey.drills[key]=true;
 renderCharacterProgression();updateForestStatus();saveGame();
}
function renderDrills(){
 const list=document.querySelector("#drills");if(!list)return;
 list.replaceChildren();
 const info=document.createElement("p");
 info.textContent="Златобор · доверие "+journey.fame+"/10. С 3 — скидка и особый заказ каждый третий день. С 6 — скидка 2 золота.";
 list.append(info);
 for(const [key,[price,title,effect]] of Object.entries(drills)){
  const known=journey.drills[key];
  const b=actionRow(list,title+(known?" · изучено":" · "+price+" XP"),()=>learnDrill(key));
  b.disabled=known||experiencePoints<price;
  const note=document.createElement("small");note.textContent=effect;b.append(note);
 }
}

const sunMarks=["Восход","Зенит","Закат"];
function pressMark(mark){
 if(worldState.current!=="ruins"||activeEnemy||isTravelling||journey.solved||!worldState.ruinsUnlocked)return;
 const correct=mark===sunMarks[journey.sun];
 journey.sun=correct?journey.sun+1:0;
 if(journey.sun===3){
  journey.solved=true;journey.sun=0;currentGold+=7;updateGoldHud();recordSeal();
 }
 saveGame();renderPassage();
 if(!correct)document.querySelector("#route-note").textContent="Замок сбросился. Начни с востока.";
}
function recordSeal(){
 return window.AshesInvestigation?.addDocument({id:"guard-book",title:"Вторая страница караульной книги",description:"Приказ подписал капитан дозора. Накануне он получил от казначея плату за освобождение поместья. На полях — рисунок стража с трещиной в панцире.",status:"confirmed"});
}
function sneakPast(){
 const key=worldState.current;
 if(!journey.drills.pick||!routes[key]||passages[key]!==0||worldLocations[key].locked||activeEnemy||isTravelling)return;
 if(currentEnergy<8){document.querySelector("#route-note").textContent="Для обхода нужно 8 энергии.";return}
 spendEnergy(8);advanceGameTime(30);passages[key]=1;saveGame();renderPassage();
}
function renderExploration(panel,key,stage){
 if(stage===0&&journey.drills.pick)actionRow(panel,"Обойти по следам · 8 энергии · 30 мин · без опыта",sneakPast);
 if(key!=="ruins")return;
 renderVault(panel);
 if(stage===2&&!journey.warden)actionRow(panel,"Вызвать Пепельного стража · от 18 энергии. Ниже половины здоровья он бьёт сильнее. Разгадай замок для удара в трещину.",awakenWarden).id="fight-warden";
 const box=document.createElement("section");box.className="trail-note journey-list";
 const note=document.createElement("p");note.id="sun-step";box.append(note);
 panel.append(box);
 if(journey.solved){
  note.textContent="Замок открыт. В нише было 7 золота и страница из караульной книги.";
  if(!window.AshesInvestigation?.getSnapshot().documents.some(r=>r.id==="guard-book")){
   actionRow(box,"Восстановить страницу в журнале",()=>{
    if(recordSeal())renderPassage();else note.textContent="Сначала восстанови доступ к журналу.";
   });
  }
  return;
 }
 note.textContent="Солнечный замок · "+journey.sun+"/3. Повтори путь солнца. Подсказка — в письме дома.";
 for(const mark of ["Закат","Восход","Зенит"])actionRow(box,mark,()=>pressMark(mark)).dataset.markName=mark;
}

const verdicts={
 family:{label:"Передать копии семье",gold:12,xp:16,story:"К рассвету у поместья собрались бывшие работники. Наследники открыли ворота и вернули им ключи от мастерских."},
 council:{label:"Обнародовать караульную книгу",gold:5,xp:40,story:"На рыночной площади зачитали имя капитана. Караул сложил печати перед советом, а изгнанникам вернули землю."}
};
function canPublish(){
 return journey.solved&&window.AshesInvestigation?.getSnapshot().documents.some(r=>r.id==="guard-book");
}
function chooseEnding(key,confirmed=false){
 const choice=verdicts[key];
 if(!cityReady()||!completedOrder("inn-estate")||journey.ending||!Object.hasOwn(verdicts,key)||(key==="council"&&!canPublish()))return;
 if(confirmed!==true)return requestChoice({title:"Решение по делу",text:choice.label+". Изменить решение будет нельзя.",accept:"Принять решение",danger:true},()=>chooseEnding(key,true));
 const api=window.AshesInvestigation;
 if(!api?.setFlag("estate_ending_"+key,true))return showPlaceFeedback("Журнал защищён. Решение не принято.");
 journey.ending=key;currentGold+=choice.gold;updateGoldHud();awardExperience(choice.xp);earnFame();
 questState.history.find(q=>q.id==="inn-estate").outcome+=" "+choice.story;
 saveGame();api.addDocument({id:"estate-epilogue",title:choice.label,description:choice.story,status:"confirmed"});
 renderQuestJournal();renderOrders();
 window.TavernUI?.show("Хозяин таверны","source-tavern-keeper",choice.story+"\n\n+"+choice.gold+" золота · +"+choice.xp+" XP");
}
function renderVerdict(list){
 if(!completedOrder("inn-estate"))return;
 const card=document.createElement("article"),title=document.createElement("strong"),copy=document.createElement("p");
 title.textContent="Судьба поместья";card.append(title,copy);list.append(card);
 if(journey.ending){copy.textContent=verdicts[journey.ending].story;return}
 copy.textContent="Семья получила весть. Кому доверить доказательства? Решение принимается один раз.";
 for(const [key,v] of Object.entries(verdicts)){
  const locked=key==="council"&&!canPublish();
  const button=actionRow(card,locked?"Для огласки найди страницу за солнечным замком в руинах":v.label+" · "+v.gold+" золота · "+v.xp+" XP",()=>chooseEnding(key));
  button.disabled=locked;button.dataset.ending=key;
 }
}
function codexEntry(parent,title,text){
 const card=document.createElement("details"),label=document.createElement("summary"),body=document.createElement("p");
 label.textContent=title;body.textContent=text;card.append(label,body);parent.append(card);
}
function renderCodex(){
 const list=document.querySelector("#codex-list");if(!list||!selectedRace)return;
 list.replaceChildren();
 const race=races[selectedRace];codexEntry(list,race.name,race.lore);
 for(const [id,place] of Object.entries(worldLocations)){
  if(!place.locked)codexEntry(list,place.title,place.description+" "+place.hint);
 }
 const s=window.AshesInvestigation?.getSnapshot();
 if(s){
  for(const key of ["merchant","buyer"])if(s.dialogueFlags["market_"+key+"_crates"])codexEntry(list,traders[key].name,traders[key].story);
  for(const item of [...s.sources,...s.clues,...s.documents])codexEntry(list,item.title,item.description);
 }
}

function awakenWarden(){
 if(worldState.current!=="ruins"||activeEnemy||isTravelling||passages.ruins!==2||journey.warden)return;
 if(currentEnergy<18){document.querySelector("#route-note").textContent="Для вызова стража нужно 18 энергии.";return}
 startForestCombat("warden");
}
const honors=[
 ["dawn","Первый звон · верни жизнь в Пепельные Дворы",()=>journey.crown.courts.secret],
 ["vault","Вынеси угольную печать из погреба",()=>journey.vaultWon],
 ["trade","Первая покупка",()=>journey.bought],
 ["rest","Свой угол · купи кровать",()=>worldState.hasBed],
 ["fire","Хранитель очага",()=>journey.hearth],
 ["cook","Первый рецепт",()=>journey.cooked],
 ["path","За туманом · открой руины",()=>worldState.ruinsUnlocked],
 ["key","Отбери ключ от логова",()=>worldState.keykeeperKeyFound],
 ["three","Три победы",()=>journey.wins>=3],
 ["ten","Десять побед",()=>journey.wins>=10],
 ["name","Заслужи доверие 3",()=>journey.fame>=3],
 ["case","Заверши «Ночной обоз»",()=>completedOrder("inn-estate")],
 ["sun","Открой солнечный замок",()=>journey.solved],
 ["warden","Сломи Пепельного стража",()=>journey.warden],
 ["end","Определи судьбу поместья",()=>!!journey.ending]
];
function checkHonors(){
 for(const [id,,check] of honors)if(!journey.honors.includes(id)&&check())journey.honors.push(id);
}
function renderHonors(){
 checkHonors();
 const list=document.querySelector("#honor-list");list.replaceChildren();
 const count=document.createElement("strong");
 count.textContent="Достижения · "+journey.honors.length+"/"+honors.length+" · Победы "+journey.wins;
 list.append(count);
 for(const [id,title] of honors){
  const row=document.createElement("p"),earned=journey.honors.includes(id);
  row.textContent=(earned?"✓ ":"◇ ")+title;row.className=earned?"earned":"";list.append(row);
 }
}
loadJourney();
