// Activities share the hero's inventory, quest history and existing combat system.
const supplies={
 coalSeal:{name:"Угольная печать",value:16,slot:"amulet2",description:"Искра наносит ещё 2 урона. Занимает место печати караула."},
 remedy:{name:"Противоядие",value:4,price:9,glyph:"health",maxStack:8,description:"Снимает крысиный недуг. Прими из сумки."},
 stew:{name:"Дорожный завтрак",value:4,price:12,glyph:"energy",maxStack:8,description:"Восстанавливает 20 энергии вне боя."},
 focus:{name:"Отвар шипокорня",value:6,glyph:"mana",maxStack:5,description:"Точность ударов +10 п. п. на следующий бой."},
 tonic:{name:"Лесной настой",value:5,price:10,combatHeal:8,maxStack:8,glyph:"health",description:"Восстанавливает 8 здоровья в бою или в дороге. В таверне его готовят из двух трав и ягоды."},
 cap:{name:"Походный шлем",slot:"helmet",price:30,value:10,defense:1,description:"Защита +1. Надевается на голову."},
 vest:{name:"Стёганый нагрудник",slot:"chest",price:36,value:12,defense:1,description:"Защита +1. Смягчает удары в бою."},
 leggings:{name:"Кожаные штаны",slot:"pants",price:32,value:10,defense:1,description:"Защита +1. Плотная кожа с железными накладками."},
 boots:{name:"Сапоги дозорного",slot:"boots",price:30,value:10,defense:1,description:"Защита +1. Укреплённые походные сапоги."},
 pack:{name:"Дорожный рюкзак",slot:"backpack",glyph:"inventory",price:24,value:8,capacity:20,description:"Расширяет сумку до 20 ячеек."},
 charm:{name:"Оберег следопыта",slot:"amulet1",value:14,description:"Точность обычных и сильных ударов +5 п. п. Ячейка I."},
 seal:{name:"Печать караула",slot:"amulet2",value:14,description:"Урон обычных и сильных ударов +1. Ячейка II."}
};
function coinsText(amount){
 const n=Math.abs(amount),last=n%10;
 const unit=n%100>=11&&n%100<=14?"монет":last===1?"монета":last>=2&&last<=4?"монеты":"монет";
 return amount+" "+unit;
}

// Resolve once, after closing, so a response can safely open the next scene.
function requestChoice({title,text,accept,decline="Отмена",item,issue="",danger=false},onAccept,onCancel){
 const dialog=document.querySelector("#choice");
 if(dialog.open)return;
 dialog.querySelector("#choice-title").textContent=title;
 dialog.querySelector("#choice-text").textContent=text;
 dialog.querySelector("#choice-note").textContent=issue;
 dialog.querySelector("#choice-item").replaceChildren(...(item?[createItemTexture(item)]:[]));
 const yes=dialog.querySelector("#choice-yes");
 yes.textContent=accept;
 yes.disabled=Boolean(issue);
 yes.classList.toggle("danger",danger);
 dialog.querySelector("#choice-no").textContent=decline;
 // The close event is queued. Commit the decision during the submit gesture.
 dialog.querySelector("form").onsubmit=event=>{
  event.preventDefault();
  if(!dialog.open)return;
  const accepted=event.submitter===yes&&!yes.disabled;
  dialog.close();
  if(accepted)onAccept();
  else onCancel?.();
 };
 dialog.oncancel=()=>onCancel?.();
 dialog.showModal();
}
function cityReady(){
 return worldState.current==="city"&&!activeEnemy&&!isTravelling;
}
function actionRow(parent,label,handler,kind="secondary"){
 const button=document.createElement("button");
 button.type="button";button.className="place-action-button "+kind;
 button.textContent=label;button.addEventListener("click",handler);parent.append(button);
 return button;
}
function countItem(id){
 return inventoryState.items.slice(0,getInventoryCapacity()).reduce((n,item)=>n+(item?.id===id?item.quantity:0),0);
}
function takeItems(id,quantity){
 if(countItem(id)<quantity)return false;
 for(let i=0;i<getInventoryCapacity()&&quantity;i++){
  const stack=inventoryState.items[i];
  if(stack?.id!==id)continue;
  const taken=Math.min(quantity,stack.quantity);
  stack.quantity-=taken;quantity-=taken;
  if(!stack.quantity)inventoryState.items[i]=null;
 }
 return true;
}
function shopPrice(id){
 const base=id===raceStarterWeapons[selectedRace]?15:id==="berries"?3:supplies[id]?.price;
 if(!base)return 0;
 const discount=journey.fame>=6?2:journey.fame>=3?1:0;
 return Math.max(Math.round(forestItems[id].value*1.5)+1,base-discount+(getTimePeriod()==="Ночь"?1:0)-(id==="tonic"&&journey.rumorDay===gameDay?2:0));
}
function bagFits(id){
 const bag=inventoryState.items,capacity=getInventoryCapacity();
 let fits=false;
 for(let i=0;i<capacity;i++){
  const stack=bag[i];
  if(!stack||(stack.id===id&&stack.quantity<itemStackLimits[id])){fits=true;break;}
 }
 return fits;
}
function purchaseIssue(id){
 const price=shopPrice(id);
 if(!price)return "Нет в продаже";
 if(!bagFits(id))return "Нет места в сумке";
 return currentGold<price?"Не хватает монет: "+(price-currentGold):"";
}
function purchase(id){
 if(!cityReady())return;
 const issue=purchaseIssue(id);
 if(issue)return showPlaceFeedback(issue);
 if(!addForestItem(id))return showPlaceFeedback("Нет места в сумке.");
 journey.bought=true;currentGold-=shopPrice(id);updateGoldHud();refreshShop();saveGame();
 showPlaceFeedback("Куплено: "+forestItems[id].name+". Осталось золота: "+currentGold+".");
}
function gearComparison(item){
 const slot=item.race&&item.damage?"weapon":item.slot||supplies[item.id]?.slot;
 if(!slot)return "";
 const old=inventoryState.equipment[slot];
 if(slot==="backpack")return "Ячеек: "+getInventoryCapacity()+" → "+item.capacity;
 if(item.defense){
  const before=gearDefense();
  return "Защита: "+before+" → "+(before-(old?.defense||0)+item.defense);
 }
 if(slot==="weapon")return "Бонус оружия: +"+(old?.damage||0)+" → +"+item.damage;
 return item.description;
}
function inspectOffer(id){
 if(!cityReady())return;
 const item=forestItems[id],price=shopPrice(id);
 const text=[gearComparison(item),item.description,"В сумке: "+countItem(id)+" · Баланс: "+coinsText(currentGold)];
 requestChoice({title:item.name,item:id,text:[...new Set(text.filter(Boolean))].join("\n"),accept:"Купить · "+coinsText(price),decline:"К товарам",issue:purchaseIssue(id)},()=>{
  if(price!==shopPrice(id)){refreshShop();inspectOffer(id);return}
  purchase(id);
 });
}
function refreshShop(){
 const prices=document.querySelector("#prices");
 if(!prices)return;
 prices.textContent="Доверие "+journey.fame+"/10 · "+(getTimePeriod()==="Ночь"?"Ночью +1 к цене":"Дневные цены")+(journey.rumorDay===gameDay?" · Настой −2 до полуночи":"");
 const wallet=document.querySelector("#shop-wallet");
 if(!wallet)return;
 wallet.textContent=coinsText(currentGold);
 const affordable=document.querySelector("#shop-filter").getAttribute("aria-pressed")==="true";
 let shown=0;
 document.querySelectorAll("[data-buy]").forEach(button=>{
  const id=button.dataset.buy,price=shopPrice(id);
  button.classList.toggle("expensive",currentGold<price);
  button.querySelector("b").textContent=String(price);
  button.hidden=affordable&&currentGold<price;
  if(!button.hidden)shown++;
  const item=forestItems[id];
  const effect={berries:"+1 здоровья в бою",tonic:"+8 здоровья · в бою и в пути",stew:"+20 энергии вне боя",remedy:"Снимает недуг"}[id];
  button.querySelector("small").textContent=gearComparison(item)||effect||item.description;
 });
 document.querySelector("#shop-empty").hidden=shown>0;
}
function tradeActions(actions,key){
 const market=key==="merchant";
 const bar=document.createElement("div");bar.className="trade-actions";
 actionRow(bar,market?"Продать вещи":"Купить товары",()=>openCityPlace(market?"buyer":"merchant"));
 const talk=actionRow(bar,"Поговорить",()=>marketTalk(key));
 talk.id="talk-"+key;
 actions.append(bar);
}
function renderShop(actions){
 tradeActions(actions,"merchant");
 const pricing=document.createElement("p");pricing.className="trail-note";pricing.id="prices";actions.append(pricing);
 const tools=document.createElement("div"),wallet=document.createElement("strong");
 tools.className="shop-tools";wallet.id="shop-wallet";tools.append(wallet);
 const filter=actionRow(tools,"По карману",()=>{
  filter.setAttribute("aria-pressed",String(filter.getAttribute("aria-pressed")!=="true"));
  refreshShop();
 });
 filter.id="shop-filter";filter.setAttribute("aria-pressed","false");
 actions.append(tools);
 const empty=document.createElement("p");
 empty.id="shop-empty";empty.textContent="Пока не хватает монет. Продай находки или отключи фильтр.";
 actions.append(empty);
 for(const id of ["tonic","berries","stew","remedy",raceStarterWeapons[selectedRace],"pack","cap","vest","leggings","boots"]){
  const button=actionRow(actions,"",()=>inspectOffer(id));
  button.dataset.buy=id;button.classList.add("shop-row");
  button.setAttribute("aria-haspopup","dialog");
  const text=document.createElement("span");
  text.textContent=forestItems[id].name;
  text.append(document.createElement("small"));
  const cost=document.createElement("span"),coin=makeSprite("loot item-texture");
  cost.className="shop-cost";coin.dataset.item="gold";
  const unit=document.createElement("span");unit.className="sr-only";unit.textContent="Цена в монетах";
  cost.append(unit,document.createElement("b"),coin);
  button.append(createItemTexture(id),text,cost);
 }
 refreshShop();
}

const restOptions={
 floor:{name:"На полу",hours:8,hp:15,energy:35,mana:10},
 bed:{name:"В кровати",hours:6,hp:35,energy:65,mana:25}
};
const bedPrice=28;
function buyBed(confirmed=false){
 if(!cityReady()||worldState.hasBed)return;
 if(currentGold<bedPrice)return showPlaceFeedback("Не хватает "+(bedPrice-currentGold)+" золота.");
 if(confirmed!==true)return requestChoice({title:"Кровать",text:"После покупки сон займёт 6 часов вместо 8.",accept:"Купить · "+coinsText(bedPrice)},()=>buyBed(true));
 currentGold-=bedPrice;worldState.hasBed=true;
 updateGoldHud();saveGame();renderHome();
 showPlaceFeedback("Кровать установлена. Можно выбрать шестичасовой сон.");
}
function sleepAtHome(key,confirmed=false){
 const rest=restOptions[key];
 if(!cityReady()||!rest||(key==="bed"&&!worldState.hasBed))return;
 if(confirmed!==true)return requestChoice({title:rest.name,text:"Пройдёт "+rest.hours+" ч. Лечь спать?",accept:"Уснуть"},()=>sleepAtHome(key,true));
 const hp=Math.min(rest.hp+(journey.hearth?10:0),maximumHealth-currentHealth);
 const energy=Math.min(rest.energy+(journey.hearth?10:0),maximumEnergy-currentEnergy);
 const mana=Math.min(rest.mana,maximumMana-currentMana);
 advanceGameTime(rest.hours*60,{skipEnergyRegen:true});
 currentHealth+=hp;currentEnergy+=energy;currentMana+=mana;
 updateHealthHud();updateEnergyHud();updateManaHud();
 const started=markPatrol("sleep");
 saveGame();
 showPlaceFeedback("Прошло "+rest.hours+" ч. Здоровье +"+hp+", энергия +"+energy+", мана +"+mana+"."+(started?" Теперь осмотри окрестности в лесу.":""));
}
function renderHome(){
 const actions=document.querySelector("#place-actions");actions.replaceChildren();
 actionRow(actions,"Прочитать письмо караульного",readLetter).id="home-letter";
 for(const [key,r] of Object.entries(restOptions)){
  const buy=key==="bed"&&!worldState.hasBed;
  const card=document.createElement("article");card.className="rest-card";
  const title=document.createElement("strong"),note=document.createElement("p");
  title.textContent=r.name+" · "+r.hours+" ч";
  note.textContent="До +"+(r.hp+(journey.hearth?10:0))+" здоровья, +"+(r.energy+(journey.hearth?10:0))+" энергии и +"+r.mana+" маны.";
  card.append(title,note);actions.append(card);
  const label=buy?"Купить кровать · "+bedPrice+" золота":"Спать "+r.hours+" ч";
  const b=actionRow(card,label,buy?buyBed:()=>sleepAtHome(key),key==="bed"?"primary":"secondary");
  b.id=buy?"buy-bed":"sleep-"+key;
  if(buy&&currentGold<bedPrice){
   b.disabled=true;note.textContent+=" Не хватает "+(bedPrice-currentGold)+" золота.";
  }
 }
 homeExtras(actions);
}
function markPatrol(step){
 const task=activeOrder("inn-patrol");
 if(!task||task.objectives.find(o=>o.id===step)?.done)return false;
 if(step==="scout"&&!task.objectives.find(o=>o.id==="sleep")?.done)return false;
 return updateQuestObjective(task.id,step);
}

const traders={
 merchant:{name:"Продавец",question:"Что взять в дорогу?",advice:"В лес возьми настой. Шлем смягчит каждый удар, а рюкзак удвоит число ячеек.",title:"Заказ для караула",story:"Перед отъездом семьи караул выкупил всю бечёвку для ящиков. Скупщик видел, какой печатью их закрывали."},
 buyer:{name:"Скупщик",question:"Что лучше оставить?",advice:"Оставь три травы для хозяина таверны. А оберег и печать не продавай сгоряча — второй пары не найдёшь.",title:"Оттиск на ящике",story:"У одного ящика треснул сургуч. Под гербом семьи я разглядел клеймо караула. Поищи обломки в Гниющих недрах."}
};
function marketTalk(key,topic="start"){
 const npc=traders[key],api=window.AshesInvestigation;
 const flag="market_"+key+"_crates";
 let line=journey.fame>=3?"Хозяин таверны за тебя поручился. Для своих есть скидка.":api?.hasFlag(flag)?"Снова об обозе или по делу?":"О чём хочешь спросить?";
 if(topic==="advice")line=npc.advice;
 if(topic==="crates"){
  const record=api?.addRumor({id:"market-"+key+"-crates",title:npc.title,description:npc.name+" говорит: «"+npc.story+"»",status:"unverified"});
  line=record&&api.setFlag(flag,true)?npc.story+"\n\nСведения занесены в журнал.":"Журнал защищён. Восстанови его из резервной копии и повтори разговор.";
 }
 const options=[];
 if(topic!=="advice")options.push([npc.question,()=>marketTalk(key,"advice")]);
 if(topic!=="crates")options.push(["Что ты знаешь о ящиках?",()=>marketTalk(key,"crates")]);
 options.push(["Вернуться к торговле",()=>document.getElementById("talk").close()]);
 window.TavernUI.show(npc.name,key,line,null,options);
}
function witnessTalk(witness){
 const followUps={
  old_timer:["Ты видел сам отъезд?","С крыльца видел две телеги. Люди ехали молча. Почему они уезжали, я не слышал."],
  former_worker:["Где хранили приказы?","Одну копию всегда забирал караул. Ищи в заросшем дворе Забытых руин."],
  traveler:["Куда вели следы?","Вдоль старого дуба. Там гремлины прячут добычу. Ключник бродит в лесу."]
 };
 const [question,answer]=followUps[witness.key];
 window.TavernUI.show(witness.name,witness.sourceId,witness.dialogue,null,[[question,()=>{
  const api=window.AshesInvestigation;
  const ok=api.addRumor({id:"detail-"+witness.key,title:question,description:answer,sourceId:witness.sourceId,status:"unverified"})&&api.setFlag("asked_"+witness.key,true);
  window.TavernUI.show(witness.name,witness.sourceId,ok?answer:answer+" Журнал защищён. Ответ не записан.");
 }]]);
}
function brewTonic(){cook("tonic")}
function changeGear(index,slot,remove=false){
 if(activeEnemy||!Object.hasOwn(equipmentLabels,slot))return;
 const bag=inventoryState.items,gear=inventoryState.equipment;
 const item=remove?gear[slot]:bag[index];
 if(!item)return;
 if(!remove&&(slot==="weapon"?(item.id!=="chimeBlade"&&item.race!==selectedRace)||!item.damage:supplies[item.id]?.slot!==slot))return;
 if(remove){
  const capacity=slot==="backpack"?10:getInventoryCapacity();
  const packed=bag.filter(Boolean);
  if(packed.length>=capacity){
   document.querySelector("#inspection-description").textContent=slot==="backpack"?"Оставь в сумке не больше 9 занятых ячеек, чтобы снять рюкзак.":"Освободи место в сумке.";
   return;
  }
  if(slot==="backpack"){
   inventoryState.items=Array(50).fill(null);
   packed.forEach((value,i)=>inventoryState.items[i]=value);
   index=packed.length;
  }else{
   index=0;while(bag[index])index++;
  }
  inventoryState.items[index]=item;gear[slot]=null;
 }else{
  bag[index]=gear[slot]||null;gear[slot]=item;
 }
 inspectInventorySlot(remove?"bag:"+index:"equipment:"+slot);saveGame();
}

const routes={
 ruins:{enemy:"thornStalker",title:"Заросший двор",fight:"Победить шипастого лазутчика",loot:"seal",record:"addDocument",id:"ruins-order",name:"Приказ о выселении",text:"Семье приказано покинуть поместье до рассвета. Велено передать опечатанные ящики караулу. Подпись сорвана."},
 gremlinLair:{enemy:"gremlin",title:"Тайник под корнями",fight:"Одолеть гремлина у тайника",loot:"charm",record:"addClue",id:"lair-wax",name:"Сургуч с гербом семьи",text:"На взломанном ящике сохранилась печать поместья. Под ней выжжено клеймо городского караула."}
};
const passages={ruins:0,gremlinLair:0};
function enterPassage(){
 const key=worldState.current,route=routes[key];
 if(!route||worldLocations[key].locked||passages[key]===1||activeEnemy||isTravelling)return;
 if(currentEnergy<ENERGY_ACTION_COST+ENERGY_COMBAT_COST){
  document.querySelector("#route-note").textContent="Нужно хотя бы 8 энергии для входа и первого удара. Отдохни в городе.";
  return;
 }
 spendEnergy(ENERGY_ACTION_COST);advanceGameTime(15);
 startForestCombat(route.enemy);
}
function recordFind(key){
 const route=routes[key];
 return window.AshesInvestigation?.[route.record]({id:route.id,title:route.name,description:route.text,status:"confirmed"});
}
function claimPassage(){
 const key=worldState.current,route=routes[key];
 if(!route||worldLocations[key].locked||passages[key]!==1||activeEnemy||isTravelling)return;
 if(!addForestItem(route.loot)){
  document.querySelector("#route-note").textContent="Сумка полна. Тайник останется здесь до твоего возвращения.";return;
 }
 passages[key]=2;syncCrown();saveGame();recordFind(key);renderPassage();renderQuestJournal();
}
function renderPassage(){
 document.querySelector("#crown-view").hidden=!crownZones[worldState.current];
 if(crownZones[worldState.current])return renderCrown(worldState.current);
 const key=worldState.current,route=routes[key];
 if(!route)return;
 const stage=passages[key],panel=document.querySelector("#route-actions");
 panel.replaceChildren();
 document.querySelector("#route-title").textContent=route.title;
 document.querySelector("#route-note").textContent=stage===0?"В тайнике — "+supplies[route.loot].name+". Вход занимает 15 минут и стоит 5 энергии. Для первого удара нужно ещё 3.":stage===1?"Путь свободен. Забери находки, когда в сумке будет место.":"Тайник обыскан. Получено: "+supplies[route.loot].name+". "+route.text;
 if(stage===1)actionRow(panel,"Обыскать тайник · "+supplies[route.loot].name,claimPassage,"primary");
 if(stage===2){
  const snapshot=window.AshesInvestigation?.getSnapshot();
  if(!snapshot?.[key==="ruins"?"documents":"clues"].some(r=>r.id===route.id)){
   actionRow(panel,"Внести находку в журнал",()=>{
    if(recordFind(key))renderPassage();
    else document.querySelector("#route-note").textContent="Запись заблокирована. Восстанови журнал и повтори попытку.";
   });
  }
 }
 if(stage!==1)actionRow(panel,(stage?"Повторный бой без тайника":route.fight)+" · 5 энергии",enterPassage);
 if(key==="ruins"&&stage===2)actionRow(panel,"За тайником · Пепельные Дворы на карте",()=>guideTo("courts"));
 renderExploration(panel,key,stage);
}

const orders=[
 {id:"inn-herbs",title:"Для дорожной аптечки",gold:12,xp:8,goals:[["herbs","Спасти гонца или собрать три травы в чаще"]]},
 {id:"inn-hunt",title:"Опасная дорога",gold:15,xp:12,goals:[["win","Победить в лесу или увести стаю без боя"]]},
 {id:"inn-estate",title:"Ночной обоз",gold:40,xp:35,goals:[
  ["voices","Расспросить хозяина о поместье и поговорить с тремя посетителями"],
  ["order","Забрать приказ в руинах · ключ в заброшенном лагере на карте леса"],
  ["wax","Найти сургуч в Гниющих недрах · победи ключника в лесу"],
  ["link","На доске связей соединить приказ и сургуч"]
 ]},
 {id:"inn-patrol",title:"Перед выходом",gold:10,xp:10,goals:[
  ["sleep","Отдохнуть дома в Златоборе"],
  ["scout","После сна нажать «Осмотреть окрестности» в Дремучем лесу"]
 ]},
 {id:"inn-market",title:"След на рынке",gold:8,xp:8,goals:[
  ["merchant","Расспросить продавца о ящиках"],
  ["buyer","Уточнить у скупщика, что он знает о ящиках"]
 ]}
];
function completedOrder(id){return questState.history.some(q=>q.id===id)}
function activeOrder(id){return questState.active.find(q=>q.id===id)}
function orderReward(order){
 const pay=orderPay(order);
 return (pay.gold?coinsText(pay.gold)+" · ":"")+pay.xp+" опыта · доверие +"+pay.trust;
}
function refreshOrders(){
 const herbs=activeOrder("inn-herbs")?.objectives[0];
 if(herbs){
  const n=Math.min(3,countItem("herb"));
  herbs.done=journey.aid||n===3;
  herbs.text=journey.aid?"Гонец спасён":"Спасти гонца в чаще или собрать травы · "+n+"/3";
 }
 const hunt=activeOrder("inn-hunt")?.objectives[0];
 if(hunt){
  if(journey.divert)hunt.done=true;
  hunt.text=journey.divert?"Стая ушла в овраг":hunt.done?"Путь расчищен":"Победить в лесу или увести стаю в чаще";
 }
 const estate=activeOrder("inn-estate"),s=window.AshesInvestigation?.getSnapshot();
 const market=activeOrder("inn-market");
 if(market&&s)for(const o of market.objectives)o.done=!!s.dialogueFlags["market_"+o.id+"_crates"];
 if(estate&&s){
  const progress={
   voices:["old_timer","former_worker","traveler"].every(id=>s.dialogueFlags["tavern_witness_"+id]),
   order:s.documents.some(r=>r.id===routes.ruins.id),
   wax:s.clues.some(r=>r.id===routes.gremlinLair.id),
   link:s.links.some(l=>[l.fromId,l.toId].includes(routes.ruins.id)&&[l.fromId,l.toId].includes(routes.gremlinLair.id))
  };
  estate.objectives.forEach(o=>o.done=!!progress[o.id]);
 }
}
function orderReady(order,q){
 return q?.objectives.length===order.goals.length&&order.goals.every(([id])=>q.objectives.some(o=>o.id===id&&o.done));
}
function journalHint(){
 if(journey.depth){
  const prize=vaultRooms[journey.depth-1];
  return "Руины · в погребе ждут "+coinsText(prize.gold)+" и "+prize.xp+" опыта"+(journey.depth===3?" и угольная печать.":". Можно рискнуть и спуститься глубже.");
 }
 if(completedOrder("inn-estate")&&!journey.ending)return "Судьба поместья · выбери исход у хозяина таверны. Солнечный замок открывает второй вариант."; 
 const current=orders.find(o=>orderReady(o,activeOrder(o.id)))||orders.find(o=>activeOrder(o.id));
 if(!current&&crownGoal())return crownHint();
 if(!current)return orders.every(o=>completedOrder(o.id))?"Поручения завершены. Итоги — в истории заданий.":"Златобор → Дела → Таверна → Поручения. Выбери дело у хозяина.";
 const task=activeOrder(current.id);
 const next=task.objectives.find(o=>!o.done);
 return current.title+" · "+(next?next.text:"Вернись в таверну за наградой.");
}
function runOrder(order){
 if(!cityReady()||completedOrder(order.id))return;
 const task=activeOrder(order.id);
 if(!task){
  if(order.id==="inn-estate"&&window.AshesInvestigation?.getSnapshot().caseStatus==="not_started")window.AshesInvestigation.setCaseStatus("investigating");
  if(!startQuest({id:order.id,title:order.title,giver:"Хозяин таверны",description:"Сдай поручение в таверне. Награда — "+orderReward(order)+".",objectives:order.goals.map(([id,text])=>({id,text}))}))return;
  refreshOrders();
  showPlaceFeedback("Принято: "+order.title+". "+(activeOrder(order.id).objectives.find(o=>!o.done)?.text||"Можно сдавать."));
 }else{
  refreshOrders();
  if(!orderReady(order,task))return showPlaceFeedback("Осталось: "+task.objectives.find(o=>!o.done)?.text);
  if(order.id==="inn-herbs"&&!journey.aid&&!takeItems("herb",3))return;
  if(order.id==="inn-estate"){
   const api=window.AshesInvestigation;
   if(!api?.setFlag("estate_report_delivered",true))return showPlaceFeedback("Журнал защищён. Сначала восстанови его из копии.");
   api.setCaseStatus("ready_for_handoff");
   const conflict=api.getSnapshot().contradictions.find(c=>[c.firstId,c.secondId].includes("rumor-family-forced-out")&&[c.firstId,c.secondId].includes("rumor-family-left-voluntarily"));
   if(conflict)api.setContradictionStatus(conflict.id,"resolved");
  }
  const pay=orderPay(order);
  const outcome=(pay.story?pay.story+" ":"")+(order.id==="inn-market"?"Оба свидетеля упомянули караул. Проверь приказ в Забытых руинах. ":"")+(order.id==="inn-estate"?"Хозяин сверил приказ с печатью. Семью вынудили уехать. Кто подписал приказ, неизвестно. ":"")+"Получено "+orderReward(order)+".";
  earnFame(pay.trust);
  finishQuest(order.id,"completed",outcome);
  currentGold+=pay.gold;updateGoldHud();awardExperience(pay.xp);renderInventory();showPlaceFeedback(outcome);
  if(order.id==="inn-estate")window.TavernUI?.show("Хозяин таверны","source-tavern-keeper","«Я узнаю печать. Старик видел, как они уезжали, а работник понял почему. Передам бумаги родным».\n\n"+outcome);
 }
 refreshOrders();renderQuestJournal();renderOrders();saveGame();
}
function renderOrders(){
 const list=document.querySelector("#inn-orders");
 if(!list)return;
 refreshOrders();list.replaceChildren();
 renderVerdict(list);
 showDaily(list);
 for(const order of orders){
  const done=completedOrder(order.id),task=activeOrder(order.id),ready=orderReady(order,task);
  const card=document.createElement("article"),name=document.createElement("strong"),note=document.createElement("p");
  name.textContent=order.title;
  note.textContent=done?"✓ Выполнено":(ready?"Всё готово":task?.objectives.find(o=>!o.done)?.text||order.goals[0][1])+" · "+orderReward(order);
  card.append(name,note);list.append(card);
  if(!done){
   const b=actionRow(card,!task?"Взять задание":ready?(order.id==="inn-herbs"&&!journey.aid?"Передать 3 травы и получить награду":"Сдать задание"):"Открыть цели",()=>{
    if(task&&!ready){
     document.querySelector('[data-screen="investigation"]').click();
     document.querySelector('[data-investigation-tab="quests"]').click();
     document.querySelector("#quest-tab-active").click();
    }else runOrder(order);
   });
   b.dataset.order=order.id;
  }
 }
}
function routeStatus(key){
 if(routes[key]&&!worldLocations[key].locked)return ["Открыто · есть тайник","Можно забрать добычу","Тайник обыскан"][passages[key]];
 if(key==="forest"&&!worldState.forestSearched)return "Лагерь не обыскан";
 if(key==="forest"&&!worldState.keykeeperKeyFound)return "Найди ключника";
 return worldLocations[key].state;
}
function gearDefense(){
 return (journey.drills.guard?1:0)+["helmet","chest","pants","boots"].reduce((total,slot)=>total+(Number.isFinite(inventoryState.equipment[slot]?.defense)?inventoryState.equipment[slot].defense:0),0);
}
