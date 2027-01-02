// The contract remains in the normal quest log. Only the player's approach is new.
function fieldApproach(key){
 if(worldState.current!=="forest"||isTravelling||activeEnemy||refreshSearch())return;
 const healing=key==="aid",id=healing?"inn-herbs":"inn-hunt";
 const task=activeOrder(id);
 if(!task||journey[key]||(!healing&&task.objectives[0].done))return;
 if(healing&&currentMana<18)return setForestFeedback("Нужно 18 маны. Восстанови её дома или принеси травы.");
 if(!healing&&!journey.drills.pick&&countItem("eggs")<2)return setForestFeedback("Нужны два яйца для приманки или навык «Сборщик».");
 if(!spendEnergy(8,"forest"))return;
 if(healing){currentMana-=18;updateManaHud()}
 else if(!journey.drills.pick){takeItems("eggs",2);renderInventory()}
 journey[key]=true;
 task.description="Сдай поручение в таверне. Награда — "+orderReward(orders.find(o=>o.id===id))+".";
 advanceGameTime(20);
 startSearchRest();
 const text=healing?"Раненный у обоза гонец выжил. Он вычертил вход в погреб под руинами.":"Стая ушла к оврагу. В освобождённой повозке остался план погреба под руинами.";
 journey.cellarKnown=true;
 window.AshesInvestigation?.addClue?.({id:"forest-"+key,title:healing?"Схема гонца":"План из повозки",description:text,status:"confirmed"});
 refreshOrders();renderQuestJournal();renderFieldOptions();saveGame();
 setForestFeedback(text+" Вернись к трактирщику.");
}
function renderFieldOptions(){
 const box=document.querySelector("#forest-options");
 box.replaceChildren();
 if(worldState.current!=="forest")return;
 for(const [id,key,label] of [
  ["inn-herbs","aid","Спасти гонца · 18 маны и 8 энергии · план погреба и доверие вместо монет"],
  ["inn-hunt","divert","Увести стаю · 8 энергии · "+(journey.drills.pick?"по следам":"2 яйца")+" · план и 6 монет вместо 15"]
 ]){
  const task=activeOrder(id);
  if(!task||journey[key]||(key==="divert"&&task.objectives[0].done))continue;
  const b=actionRow(box,label,()=>requestChoice({title:key==="aid"?"Гонец истекает кровью":"Стая преградила дорогу",text:label+". Пройдёт 20 минут. Выбор изменит награду.",accept:key==="aid"?"Перевязать раны":"Увести стаю"},()=>fieldApproach(key)));
  b.id="field-"+key;
  b.disabled=searchReadyAt>Date.now();
 }
}
function orderPay(order){
 if(order.id==="inn-herbs"&&journey.aid)return {gold:0,xp:order.xp+6,trust:2,story:"Гонец вернулся. Его план ведёт под руины."};
 if(order.id==="inn-hunt"&&journey.divert)return {gold:6,xp:order.xp+4,trust:2,story:"Караван прошёл без боя. Найден вход под руинами."};
 return {gold:order.gold,xp:order.xp,trust:1,story:""};
}

// A single expedition is kept in escrow. Normal gold, equipment and quest items
// never enter it. Only a settled or lost run consumes today's entry.
const vaultRooms=[
 {kind:"gremlin",name:"Звонарь",hp:16,gold:8,xp:8},
 {kind:"thornStalker",name:"Плетельщик",hp:24,gold:20,xp:20},
 {kind:"warden",name:"Остывший король",hp:38,gold:40,xp:42}
];
function loadExpedition(data){
 for(const key of ["aid","divert","cellarKnown","vaultWon"])journey[key]=data[key]===true;
 journey.depth=bounded(data.depth,3);
 journey.vaultDay=bounded(data.vaultDay);
 journey.vaultLevel=bounded(data.vaultLevel,100);
}
function vaultAccessible(){
 return worldState.current==="ruins"&&!isTravelling&&!worldLocations.ruins.locked&&passages.ruins===2&&
  (journey.cellarKnown||journey.solved||journey.depth>0);
}
function vaultTemplate(depth){
 const room=vaultRooms[depth],level=journey.vaultLevel||characterLevel;
 const scale=Math.max(0,level-2);
 return {...room,maxHp:room.hp+2*scale,damageMultiplier:1.55+scale*.065};
}
function descend(){
 const d=journey.depth;
 if(activeEnemy||!vaultAccessible()||d>=3||journey.vaultDay===gameDay)return;
 if(currentEnergy<18){document.querySelector("#route-note").textContent="Для спуска нужно хотя бы 18 энергии. Награду можно забрать сейчас.";return}
 if(!d)journey.vaultLevel=characterLevel;
 startForestCombat(vaultRooms[d].kind,null,true);
}
function closeVault(){
 journey.depth=0;journey.vaultLevel=0;journey.vaultDay=gameDay;
}
function vaultResult(won){
 if(!won){
  closeVault();
  return "Погреб затопило. Потеряна только добыча вылазки. Новый спуск завтра.";
 }
 journey.wins++;
 const room=vaultRooms[journey.depth++];
 return "Глубина "+journey.depth+"/3 · в тайнике "+coinsText(room.gold)+" и "+room.xp+" опыта. "+(journey.depth===3?"Забери угольную печать в руинах.":"Забери награду или рискни ею на следующем спуске.");
}
function takeVault(){
 if(activeEnemy||!vaultAccessible()||!journey.depth)return;
 const room=vaultRooms[journey.depth-1];
 const final=journey.depth===3;
 if(final&&!addForestItem("coalSeal")){
  document.querySelector("#route-note").textContent="Освободи ячейку под печать. Награда останется здесь.";
  return;
 }
 if(final){journey.vaultWon=true;renderInventory()}
 closeVault();
 currentGold+=room.gold;updateGoldHud();awardExperience(room.xp);
 saveGame();renderPassage();
 document.querySelector("#route-note").textContent="Забрано: "+coinsText(room.gold)+" и "+room.xp+" опыта."+(final?" Угольная печать в сумке.":"");
}
function renderVault(panel){
 if(passages.ruins!==2)return;
 const box=document.createElement("section");box.className="trail-note journey-list";
 panel.append(box);
 const note=document.createElement("p");box.append(note);
 if(!vaultAccessible()){
  note.textContent="За тайником тянет дымом. Путь под руины откроет солнечный замок или план из леса.";
  return;
 }
 if(journey.vaultDay===gameDay){note.textContent="Пепельный погреб затоплен до следующего дня.";return}
 const d=journey.depth,room=vaultRooms[d-1];
 note.textContent="Пепельный погреб · "+d+"/3. "+(d===3?"Угольная печать усиливает искру на 2.":"Чем глубже, тем больше добыча. При поражении или отступлении пропадёт только награда вылазки. После выхода новый спуск завтра.");
 if(d)actionRow(box,"Забрать · "+coinsText(room.gold)+" и "+room.xp+" опыта"+(d===3?" + печать":""),takeVault,"primary").id="vault-take";
 if(d<3){
  const next=vaultTemplate(d);
  actionRow(box,"Спуск · "+next.name+" · "+next.maxHp+" ОЗ · от 18 энергии",()=>requestChoice({
   title:next.name,text:(d?"На кону "+coinsText(room.gold)+" и "+room.xp+" опыта. ":"")+"За победу в тайнике будет "+coinsText(next.gold)+" и "+next.xp+" опыта. Поражение или отступление закроет погреб до завтра.",accept:"Рискнуть"},descend)).id="vault-enter";
 }
}
