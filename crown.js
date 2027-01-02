// The drowned capital. Saved data contains decisions and counters only.
// Each chapter supplies its own scene, actions, boss pattern and relic.
const crownZones={};
const crownMoves={};
function loadCrown(raw){
 journey.crown={};
 for(const [key,zone] of Object.entries(crownZones)){
  const old=raw?.[key];
  const state=journey.crown[key]={
   stage:bounded(old?.stage,3),claimed:old?.claimed===true,secret:old?.secret===true,
   harvest:bounded(old?.harvest),...zone.restore(old||{})
  };
  if(state.stage<3)state.claimed=false;
 }
}
function crownAccess(key){
 const prior=crownZones[key].prior;
 return worldState.ruinsUnlocked&&passages.ruins===2&&(!prior||journey.crown[prior].stage===3);
}
function syncCrown(){
 for(const [key,zone] of Object.entries(crownZones)){
  const p=worldLocations[key],s=journey.crown[key],open=crownAccess(key);
  p.locked=!open;
  p.state=!open?"ЗАКРЫТО":s.stage===3?(s.claimed?"Победа":"Забери реликвию"):s.stage===2?"Босс рядом":"Открыто";
  p.hint=open?zone.objective(s):zone.gate;
  const pin=document.querySelector('[data-location="'+key+'"]');
  pin.classList.toggle("is-locked",!open);
  pin.setAttribute("aria-label",p.title+" · "+p.hint);
  window.Atlas?.pin(pin);
 }
}
function crownGoal(){
 for(const key of Object.keys(crownZones)){
  if(crownAccess(key)&&!journey.crown[key].claimed)return key;
 }
 return Object.keys(crownZones).find(k=>crownAccess(k)&&!journey.crown[k].secret);
}
function crownHint(){
 const key=crownGoal();
 return key?worldLocations[key].title+" · "+crownZones[key].objective(journey.crown[key]):"";
}
function crownRecord(key,title,description){
 window.AshesInvestigation?.addClue?.({id:"crown-"+key,title,description,status:"confirmed"});
}
function crownActions(key){
 const zone=crownZones[key],s=journey.crown[key],loot=supplies[zone.loot];
 const rows=zone.actions(s);
 if(s.stage===2)rows.push({id:"challenge",text:"Вызвать · "+zone.boss.name+" · от 24 энергии",confirm:zone.lesson+" Каждый ход стоит 3 энергии. Поражение сохранит открытый путь.",run:()=>{
  if(currentEnergy<24)return "Нужно 24 энергии. Отдохни в Златоборе.";
  startForestCombat(key);
 }});
 if(s.stage===3&&!s.claimed)rows.unshift({id:"claim",text:"Забрать · "+loot.name,run:()=>{
  if(!addForestItem(zone.loot))return "Сумка полна. Реликвия останется здесь.";
  s.claimed=true;
  return loot.name+" в сумке. "+loot.description;
 }});
 if(s.stage===3&&s.harvest!==gameDay)rows.push({id:"harvest",text:zone.harvest+" · 15 мин · раз в день",run:()=>{
  if(!addForestItem(zone.supply))return "Освободи место в сумке и попробуй снова.";
  advanceGameTime(15);s.harvest=gameDay;
  return "Получено: "+forestItems[zone.supply].name+". Новая находка завтра.";
 }});
 return rows;
}
function actInCrown(key,id,accepted=false){
 if(worldState.current!==key||activeEnemy||isTravelling||!crownAccess(key))return;
 const row=crownActions(key).find(r=>r.id===id);
 if(!row)return;
 if(row.confirm&&!accepted)return requestChoice({title:row.text,text:row.confirm,accept:"Продолжить"},()=>actInCrown(key,id,true));
 const message=row.run();
 if(activeEnemy)return;
 syncCrown();renderQuestJournal();saveGame();renderCrown(key,message);
}
function renderCrown(key,message){
 const zone=crownZones[key],s=journey.crown[key];
 const box=document.querySelector("#route-actions");
 box.replaceChildren();
 const view=document.querySelector("#crown-view");
 view.hidden=false;view.dataset.realm=key;view.dataset.stage=s.stage;
 view.dataset.water=journey.crown.kilns.water;
 view.dataset.restored=String(journey.crown.courts.secret);
 document.querySelector("#crown-chapter").textContent=zone.place.kicker;
 document.querySelector("#route-title").textContent=zone.place.title;
 document.querySelector("#route-note").textContent=message||zone.story(s);
 const step=document.createElement("p");step.className="crown-step";
 step.textContent=zone.objective(s);box.append(step);
 if(s.stage===1&&key!=="gardens"){
  const dial=document.createElement("div");
  dial.className="crown-dial";
  dial.setAttribute("aria-hidden","true");
  const pressure=key==="kilns",length=pressure?6:3;
  for(let i=0;i<length;i++){
   const tick=document.createElement("span");
   if(i<(pressure?s.pressure:s.notes))tick.className="lit";
   tick.textContent=pressure?String(i+1):i<s.notes?bells[bellScore(s)[i]]:"◇";
   if(pressure&&i===3)tick.classList.add("target");
   dial.append(tick);
  }
  box.append(dial);
 }
 if(s.stage>=2){
  const card=document.createElement("div");card.className="crown-card";
  const copy=document.createElement("span");
  copy.textContent=s.stage===2?zone.boss.name+" · "+zone.boss.maxHp+" ОЗ. "+zone.lesson:
   supplies[zone.loot].name+" · "+supplies[zone.loot].description;
  card.append(s.stage===2?createCreatureTexture(key):createItemTexture(zone.loot),copy);box.append(card);
 }
 for(const row of crownActions(key)){
  const b=actionRow(box,row.text,()=>actInCrown(key,row.id),row.confirm||row.id==="claim"?"primary":"secondary");
  b.dataset.crown=row.id;
  if(window.Atlas){
   const glyph={bell0:"spark",bell1:"parry",bell2:"courts",pump:"kilns",vent:"step",challenge:"adventures",seed:"sprig",moon:"moon",sun:"sun",shade:"hide",garden:"gardens",wheel:"settings",claim:"inventory"}[row.id];
   if(glyph)b.prepend(window.Atlas.glyph(glyph));
  }
 }
}
function crownVictory(key){
 const zone=crownZones[key],s=journey.crown[key];
 if(s.stage!==2)return;
 s.stage=3;journey.wins++;
 currentGold+=zone.gold;updateGoldHud();awardExperience(zone.boss.xp);earnFame();
 crownRecord(key,zone.boss.name,zone.end);
 syncCrown();renderQuestJournal();
 combatLog("+"+zone.boss.xp+" опыта · "+coinsText(zone.gold)+" · доверие "+journey.fame+"/10\n"+zone.end+" Забери реликвию в «Делах».");
}
function crownIntent(e){
 const zone=crownZones[e.kind],t=e.tactics;
 if(!t.fury&&e.hp<=e.maxHp/2){t.fury=true;t.phaseTurn=0}
 const list=zone.pattern(journey.crown[e.kind],t);
 return list[t.phaseTurn%list.length];
}
function wears(id){return inventoryState.equipment[supplies[id].slot]?.id===id}

// I. Both readings of the inscription are valid. A funeral peal breaks the
// captain's guard. A coronation peal lets the hero begin with a finisher.
const bells=["Пепел","Страж","Корона"];
const bellScore=s=>s.first===1?[1,0,2]:[2,0,1];
crownMoves.toll={name:"Погребальный звон",answer:"сорви связкой",factor:2};
supplies.chimeBlade={name:"Клинок звона",slot:"weapon",damage:2,value:35,relic:true,description:"+2 к урону. Успешное парирование сразу возвращает искру и 4 маны."};
crownZones.courts={
 place:{title:"Пепельные Дворы",kicker:"I · СТОЛИЦА БЕЗ КОРОЛЯ",description:"На ступенях суда застыл последний караул. Из башни тянутся три обгоревшие верёвки.",details:["Склеп звонарей","Три колокола","Клинок звона"],locked:true,state:"ЗАКРЫТО",hint:"Обыщи тайник в Забытых руинах."},
 gate:"Обыщи тайник в Забытых руинах.",loot:"chimeBlade",gold:22,harvest:"Проверить походную аптечку",supply:"tonic",
 boss:{name:"Сир Велан",maxHp:34,damageMin:3,damageMax:5,xp:34},
 lesson:"Велан клянётся мёртвому королю. Сорви звон связкой или парируй удар меча. При половине здоровья он ускорится.",
 end:"Велан сложил меч. Под троном открыт спуск в Старые Печи.",
 restore:old=>({first:old.first===1?1:2,notes:bounded(old.notes,2)}),
 objective:s=>["Найди вход в склеп звонарей.","Звон · "+s.notes+"/3. "+(s.notes?"Начало: "+bellScore(s).slice(0,s.notes).map(i=>bells[i]).join(" → "):"Выбери, кому отдать честь."),s.first===1?"Поминальный звон · первый удар можно парировать.":"Коронация · начнёшь с готовой связкой.",!s.claimed?"Забери меч со ступеней суда.":s.secret?"В городе снова горят окна.":"Вернись с семенем из Садов к пустому трону."][s.stage],
 story:s=>["Под статуей звонаря нет пепла. Снизу веет холодом.","Надпись в склепе. «Пепел всегда между ними. Первым зовут Стража, когда хоронят. Корону — когда клянутся».","Доспехи на ступенях шевельнулись. «Присяга не умирает вместе с королём».",s.secret?"Сквозь трещины в мраморе поднялись белые побеги. Ударил первый живой колокол.":"На троне темнеет лунка в форме семени."][s.stage],
 actions(s){
  if(!s.stage)return [{id:"crypt",text:"Сдвинуть статую · 10 мин",run(){
   s.stage=1;advanceGameTime(10);crownRecord("bells","Склеп звонарей","Пепел звучит вторым. Первым можно позвать Корону или Стража.");
  }}];
  if(s.stage===1)return bells.map((name,i)=>({id:"bell"+i,text:"Позвонить · "+name,run(){
   if(!s.notes&&i)s.first=i;
   if(bellScore(s)[s.notes]!==i){s.notes=0;return "Верёвки замерли. Пепел звучит вторым. Начни со Стража или Короны."}
   if(++s.notes===3){s.stage=2;s.notes=0}
  }}));
  if(s.stage===3&&!s.secret&&journey.crown.gardens?.stage===3)return [{id:"seed",text:"Посадить семя в трон · 35 опыта",run(){
   s.secret=true;awardExperience(35);crownRecord("dawn","Первый звон","Под троном короля распустилась белая роза. Дворы снова открыты людям.");
  }}];
  return [];
 },
 pattern:(s,t)=>t.fury?["attack","toll","crush","prepare"]:s.first===1?["attack","toll","prepare","crush"]:["toll","attack","crush","prepare"]
};

// II. The pressure dial and the boss's heat are separate. One is permanent,
// the other is reconstructed from the active fight on reload.
crownMoves.pour={name:"Разлив",answer:"отскочи",factor:2};
supplies.kilnPlate={name:"Панцирь литейщика",slot:"chest",defense:2,value:40,relic:true,description:"Защита +2. Отскок создаёт щит на 4 урона. Щиты не складываются."};
crownZones.kilns={
 prior:"courts",gate:"Сломи присягу сира Велана во Дворах.",
 place:{title:"Старые Печи",kicker:"II · УГОЛЬНЫЕ НИЗЫ",description:"Здесь переплавляли колокола в панцири. Последний литейщик до сих пор держит заслонку.",details:["Водяное колесо","Каналы под шахтой","Панцирь литейщика"],locked:true,state:"ЗАКРЫТО",hint:"Победи сира Велана."},
 boss:{name:"Горн Девятый",maxHp:44,damageMin:4,damageMax:6,xp:46},
 gold:30,loot:"kilnPlate",harvest:"Забрать паёк из вагонетки",supply:"stew",
 lesson:"Жар растёт каждый ход, искра даёт ещё +1. При жаре 3/3 отскочи от разлива. Связка сбрасывает жар до разлива.",
 end:"Остывший мастер выпустил рычаг. Подъёмник ведёт в Сады.",
 restore:old=>({pressure:bounded(old.pressure,6),water:old.water==="garden"?"garden":"wheel"}),
 objective:s=>["Спустись по цепи в затопленную штольню.","Давление "+s.pressure+"/6 · удержи стрелку на 4. Выбери одно русло для воды.",s.water==="wheel"?"Колесо вращается · бой без начального жара.":"Вода течёт к Садам · начальный жар 2/3.",!s.claimed?"Забери панцирь у наковальни.":s.secret?"Камера мастера открыта.":"Вернись после победы в Садах. Корни у решётки высохнут."][s.stage],
 story:s=>["За горячим завалом гулко бьётся цепь. Один конец уходит под воду.","Насос цел. Большой вентиль подаёт три деления, малый сбрасывает два. На шестом делении предохранитель спустит весь пар.","Из решётки доносится глухое «Ещё одну отливку. И домой». Железное лицо медленно раскрывается.","Подъёмник скрипит под весом мокрых лиан. За решёткой блестит личное клеймо мастера."][s.stage],
 actions(s){
  if(!s.stage)return [{id:"chain",text:"Спуститься по цепи · 15 мин",run(){advanceGameTime(15);s.stage=1}}];
  if(s.stage===1&&s.pressure!==4)return [3,-2].map(n=>({id:n>0?"pump":"vent",text:n>0?"Открыть пар · +3":"Стравить · −2",run(){
   s.pressure=Math.max(0,s.pressure+n);
   if(s.pressure>=6){s.pressure=0;return "Предохранитель сбросил давление. Попробуй чередовать вентили."}
  }}));
  if(s.stage===1)return ["wheel","garden"].map(w=>({id:w,text:w==="wheel"?"Охладить горн":"Напоить Сады",confirm:w==="wheel"?"Бой начнётся без жара. Для прохода в Садах придётся расчистить сухое русло.":"В Садах сразу откроется лодочная пристань. Горн начнёт бой с жаром 2 из 3. Изменить русло уже не получится.",run(){
   s.stage=2;s.water=w;
   crownRecord("sluice","Решение у шлюза",w==="wheel"?"Вода ушла в печи. Сады остались сухими.":"Орошение восстановлено. На поверхность всплыла лодка.");
  }}));
  if(s.stage===3&&!s.secret&&journey.crown.gardens?.stage===3)return [{id:"stamp",text:"Вскрыть камеру мастера · 24 монеты",run(){
   s.secret=true;currentGold+=24;updateGoldHud();crownRecord("stamp","Клеймо Девятого","Литейщик прятал жалованье для рабочих, которым запретили покинуть шахту.");
   return "Под клеймом мастера лежали 24 монеты. В журнале появилась запись.";
  }}];
  return [];
 },
 pattern:(s,t)=>t.heat>=3?["pour"]:t.fury?["attack","ambush","attack"]:["prepare","attack","ward"]
};

// III. Both sluice choices converge at the pavilion. A dry crossing takes
// time but uncovers a way to interrupt the first bloom without mana.
crownMoves.bloom={name:"Цветение",answer:"сорви огнём",factor:0};
supplies.roseHeart={name:"Сердце розы",slot:"amulet1",value:48,relic:true,description:"Каждый тик горения возвращает 2 здоровья. Занимает место оберега следопыта."};
crownZones.gardens={
 prior:"kilns",gate:"Запусти подъёмник после победы над Горном Девятым.",
 place:{title:"Сады Увядания",kicker:"III · ПОСЛЕДНЯЯ ОРАНЖЕРЕЯ",description:"Пруд отражает только мёртвых. В разбитой оранжерее королевская садовница хранит последнее живое семя.",details:["Павильон отражений","Лунные зеркала","Сердце розы"],locked:true,state:"ЗАКРЫТО",hint:"Запусти подъёмник в Старых Печах."},
 boss:{name:"Леди Терния",maxHp:52,damageMin:4,damageMax:6,xp:60},
 gold:40,loot:"roseHeart",harvest:"Собрать росу · отвар шипокорня",supply:"focus",
 lesson:"Цветение лечит Тернию на 8. Сожги бутоны или сбей их выпадом после отскока. На второй фазе берегись шипов.",
 end:"Терния отдала живое семя. Посади его на троне во Дворах.",
 restore:old=>({drained:old.drained===true,mirror:old.mirror==="shade"?"shade":"moon"}),
 objective:s=>[journey.crown.kilns.water==="garden"?"У причала всплыла лодка.":s.drained?"Открой люк под корнями.":"В сухом русле есть ход под прудом.","Отражение луны раскроет оранжерею. Тень защитит от первого удара.","Сорви цветение, пока корни не набрались сил.",!s.claimed?"Сними Сердце розы с ветвей.":s.secret?"В питомнике распустились новые розы.":journey.crown.courts.secret?"Загляни в оживший питомник.":"Возьми семя с собой во Дворы."][s.stage],
 story:s=>["От лодочного причала до павильона тянутся корни. Внизу виден перевёрнутый купол.","На раме зеркала вырезано «Я прихожу без солнца, расту без корней и таю к утру». Куда направить стекло?",s.mirror==="shade"?"Зеркало поглотило свет. Теневой щит укроет тебя на 8 урона.":"Лунный луч поджёг первые бутоны. «Зачем тебе весна? Она всё равно закончится».","Там, где стояла Терния, тонкие ветви тянутся к свету."][s.stage],
 actions(s){
  if(!s.stage){
   if(journey.crown.kilns.water==="garden")return [{id:"boat",text:"Переплыть к павильону · 5 мин",run(){advanceGameTime(5);s.stage=1}}];
   if(!s.drained)return [{id:"roots",text:"Расчистить русло · 25 мин",run(){advanceGameTime(25);s.drained=true;return "У люка — рисунок всадника. Выпад разрывает цветущие плети. Начнёшь бой вдали."}}];
   return [{id:"hatch",text:"Спуститься в тоннель под прудом",run(){s.stage=1}}];
  }
  if(s.stage===1)return ["sun","moon","shade"].map((id,i)=>({id,text:["К солнцу","К луне · поджечь бутоны","К тени · щит на 8 урона"][i],run(){
   if(id==="sun")return "Солнце исчезло за куполом. Светило, которое растёт и убывает, отражается в воде.";
   s.mirror=id;s.stage=2;
   crownRecord("mirror","Зеркало садовницы",id==="moon"?"Луна обожгла цветы.":"Тень садовницы встала между мной и шипами.");
  }}));
  if(s.stage===3&&journey.crown.courts.secret&&!s.secret)return [{id:"nursery",text:"Осмотреть питомник · 30 опыта",run(){
   s.secret=true;awardExperience(30);crownRecord("spring","Запись садовницы","У каждого погибшего караульного теперь растёт своя белая роза.");
   return "На бирках — имена погибших. Первое имя — Велан. +30 опыта.";
  }}];
  return [];
 },
 pattern:(s,t)=>t.fury?["ambush","volley","bloom","attack"]:["bloom","attack","crush","volley"]
};

// Keep the route visible alongside active inn orders, including any unclaimed relics.
function renderCrownJournal(){
 const journal=document.querySelector("#crown-journal");
 journal.hidden=!crownAccess("courts");
 if(journal.hidden)return;
 const list=document.querySelector("#crown-stops"),keys=Object.keys(crownZones);
 const won=keys.filter(k=>journey.crown[k].stage===3).length;
 document.querySelector("#crown-count").textContent=won+" / "+keys.length;
 list.replaceChildren();
 for(const key of keys){
  const zone=crownZones[key],s=journey.crown[key];
  const row=document.createElement("article");
  const title=document.createElement("strong"),hint=document.createElement("p");
  title.textContent=zone.place.title;
  hint.textContent=zone.place.locked?zone.gate:zone.objective(s);
  row.append(title,hint);
  if(!zone.place.locked){
   if(s.stage===3)title.append(" · "+(s.claimed?"Победа":"Реликвия ждёт"));
   actionRow(row,worldState.current===key?"Открыть дела":"Показать на карте",()=>guideTo(key));
  }
  list.append(row);
 }
}
