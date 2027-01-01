const races = {
  human:{name:"Человек",kicker:"НАСЛЕДИЕ КОРОЛЕВСТВ",lore:"Люди строили королевства, заключали союзы и переживали империи. Их сила — не в древней крови, а в способности приспосабливаться и находить путь там, где другие сдаются.",abilities:["Быстрая адаптация — навыки осваиваются немного быстрее.","Слово дипломата — проще находить общий язык с жителями."],pros:["Равномерное развитие характеристик.","Больше возможностей в торговле и переговорах."],cons:["Нет выраженной расовой специализации.","Не обладают врождённой магической защитой."]},
  elf:{name:"Эльф",kicker:"ДИТЯ ДРЕВНИХ ЛЕСОВ",lore:"Эльфы помнят времена, когда леса были старше человеческих городов. Их чувства обострены, движения легки, а связь с первозданной магией глубже, чем у большинства народов.",abilities:["Зов чащи — обострённое восприятие скрытых следов.","Искра первородных — повышенный запас магической энергии."],pros:["Высокая ловкость и точность дальних атак.","Быстрое восстановление магической энергии."],cons:["Ниже физическая стойкость.","Тяжёлая броня ограничивает природную подвижность."]},
  dwarf:{name:"Дворф",kicker:"РОЖДЁННЫЙ В КАМНЕ",lore:"Дворфы вырастают среди грохота молотов и жара подземных кузниц. Они ценят крепкое слово, искусную работу и вещи, способные пережить своего создателя.",abilities:["Каменная кровь — повышенная стойкость к физическим ранам.","Мастер горна — врождённое чутьё к обработке металла."],pros:["Высокий запас здоровья и выносливость.","Бонус к кузнечному делу и тяжёлому оружию."],cons:["Ниже скорость передвижения.","Сложнее даются скрытность и бесшумное перемещение."]},
  orc:{name:"Орк",kicker:"КРОВЬ ДРЕВНИХ ВОИТЕЛЕЙ",lore:"Орочьи кланы закалены суровыми землями и бесконечной борьбой за выживание. Для них сила — язык, который понимают даже те, кто не желает слушать.",abilities:["Боевая ярость — кратковременное усиление физических атак.","Закалённая плоть — сопротивление боли и ранениям."],pros:["Высокая сила и мощь тяжёлых ударов.","Повышенная устойчивость в ближнем бою."],cons:["Сложнее добиваться доверия некоторых народов.","Магическое обучение даётся медленнее."]},
  "dark-elf":{name:"Тёмный эльф",kicker:"ПОРОЖДЕНИЕ СУМРАКА",lore:"Тёмные эльфы поколениями жили там, куда не проникал солнечный свет. Они научились читать движение теней, скрывать намерения и обращаться с опасной магией.",abilities:["Шаг сумрака — врождённый талант к скрытному движению.","Теневая искра — предрасположенность к магии теней."],pros:["Высокая ловкость и скрытность.","Сильная предрасположенность к теневым заклинаниям."],cons:["Слабее переносят ослепляющий свет.","Многие поселения встречают их с подозрением."]},
  demonkin:{name:"Полукровка демонов",kicker:"НАСЛЕДИЕ ЗАПРЕТНОЙ КРОВИ",lore:"В их жилах течёт кровь, происхождение которой предпочитают не называть вслух. Рога и необычный взгляд выдают наследие, которое одновременно пугает и притягивает.",abilities:["Пепельное сердце — врождённое сопротивление огню.","Проклятый импульс — доступ к уникальной демонической магии."],pros:["Сопротивление огню и жару.","Особые возможности в магии проклятий."],cons:["Уязвимость к некоторым священным воздействиям.","Недоверие и страх со стороны части жителей."]}
};
const raceProgression={
 human:{
  skills:[
   {id:"energy",name:"Жизненная энергия",description:"Каждый уровень увеличивает максимальный запас энергии на 10.",effect:"energy"},
   {id:"blade",name:"Фехтование",description:"Каждый уровень увеличивает урон обычных и сильных атак на 1.",effect:"damage"},
   {id:"vitality",name:"Закалка",description:"Каждый уровень увеличивает максимальное здоровье на 4.",effect:"health"},
   {id:"adaptation",name:"Быстрая адаптация",description:"Каждый уровень даёт на 5% больше опыта за победы.",effect:"xp"}
  ],
  abilities:[
   {id:"human_lunge",name:"Тактический выпад",description:"Точный усиленный выпад, наносящий высокий урон.",type:"damage",power:6,mana:12,unlock:18},
   {id:"human_second_wind",name:"Воля к жизни",description:"Соберись с силами и восстанови здоровье.",type:"heal",power:5,mana:10,unlock:22}
  ]
 },
 elf:{
  skills:[
   {id:"energy",name:"Жизненная энергия",description:"Каждый уровень увеличивает максимальный запас энергии на 10.",effect:"energy"},
   {id:"precision",name:"Меткость",description:"Каждый уровень повышает шанс попадания на 4 процентных пункта.",effect:"accuracy"},
   {id:"woodcraft",name:"Зов чащи",description:"Каждый уровень повышает шанс найти дополнительный предмет в лесу на 5%.",effect:"gather"},
   {id:"mana",name:"Искра первородных",description:"Каждый уровень увеличивает максимальный запас маны на 8.",effect:"mana"}
  ],
  abilities:[
   {id:"elf_arrow",name:"Стрела первородных",description:"Пронзающая цель стрела древней магии.",type:"damage",power:7,mana:12,unlock:18},
   {id:"elf_breath",name:"Дыхание чащи",description:"Лесная энергия лечит раны и возвращает немного маны.",type:"heal",power:4,mana:8,manaRestore:3,unlock:22}
  ]
 },
 dwarf:{
  skills:[
   {id:"energy",name:"Жизненная энергия",description:"Каждый уровень увеличивает максимальный запас энергии на 10.",effect:"energy"},
   {id:"stonebody",name:"Каменное тело",description:"Каждый уровень увеличивает максимальное здоровье на 4.",effect:"health"},
   {id:"heavyhand",name:"Тяжёлая рука",description:"Каждый уровень увеличивает урон атак на 1.",effect:"damage"},
   {id:"appraisal",name:"Чутьё оценщика",description:"Каждый уровень повышает выручку от продажи вещей на 10%.",effect:"trade"}
  ],
  abilities:[
   {id:"dwarf_hammer",name:"Грохот наковальни",description:"Мощный удар, вложивший в себя силу горных кузниц.",type:"damage",power:6,mana:10,unlock:18},
   {id:"dwarf_resolve",name:"Стойкость камня",description:"Сосредоточься и восстанови здоровье.",type:"heal",power:7,mana:12,unlock:22}
  ]
 },
 orc:{
  skills:[
   {id:"energy",name:"Жизненная энергия",description:"Каждый уровень увеличивает максимальный запас энергии на 10.",effect:"energy"},
   {id:"brutality",name:"Звериная сила",description:"Каждый уровень увеличивает урон атак на 1.",effect:"damage"},
   {id:"hardiness",name:"Закалённая плоть",description:"Каждый уровень увеличивает максимальное здоровье на 4.",effect:"health"},
   {id:"bloodrage",name:"Кровавая решимость",description:"При здоровье 30% или ниже каждый уровень добавляет 2 урона.",effect:"lowDamage"}
  ],
  abilities:[
   {id:"orc_cleave",name:"Кровавый раскол",description:"Жестокий рубящий удар, сокрушающий противника.",type:"damage",power:8,mana:14,unlock:18},
   {id:"orc_ancestor",name:"Зов предков",description:"Ярость предков помогает залечить раны.",type:"heal",power:6,mana:12,unlock:22}
  ]
 },
 "dark-elf":{
  skills:[
   {id:"energy",name:"Жизненная энергия",description:"Каждый уровень увеличивает максимальный запас энергии на 10.",effect:"energy"},
   {id:"shadowstep",name:"Шаг сумрака",description:"Каждый уровень даёт 4% шанса уклониться от атаки врага.",effect:"dodge"},
   {id:"nightblade",name:"Клинок ночи",description:"Каждый уровень увеличивает урон атак на 1.",effect:"damage"},
   {id:"shadowmana",name:"Теневая искра",description:"Каждый уровень увеличивает максимальный запас маны на 8.",effect:"mana"}
  ],
  abilities:[
   {id:"dark_slash",name:"Сумрачный разрез",description:"Быстрый удар из тени, усиленный тёмной энергией.",type:"damage",power:7,mana:12,unlock:18},
   {id:"dark_veil",name:"Покров сумрака",description:"Тени закрывают раны и возвращают часть магической энергии.",type:"heal",power:4,mana:9,manaRestore:4,unlock:22}
  ]
 },
 demonkin:{
  skills:[
   {id:"energy",name:"Жизненная энергия",description:"Каждый уровень увеличивает максимальный запас энергии на 10.",effect:"energy"},
   {id:"infernal",name:"Демоническая мощь",description:"Каждый уровень увеличивает урон атак на 1.",effect:"damage"},
   {id:"ashheart",name:"Пепельное сердце",description:"Каждый уровень увеличивает максимальное здоровье на 4.",effect:"health"},
   {id:"soulharvest",name:"Пожиратель душ",description:"Каждый уровень восстанавливает 1 здоровье после победы в бою.",effect:"victoryHeal"}
  ],
  abilities:[
   {id:"demon_pulse",name:"Проклятый импульс",description:"Демоническая энергия поражает врага и частично подпитывает хозяина.",type:"drain",power:7,mana:14,unlock:18},
   {id:"demon_ash",name:"Пепельное восстановление",description:"Жар запретной крови затягивает раны.",type:"heal",power:7,mana:14,unlock:22}
  ]
 }
};
let progressionState={skills:{},abilities:{}};
const nameInput=document.querySelector("#character-name");
const cards=[...document.querySelectorAll(".race-card")];
const details=document.querySelector("#race-details");
const startArea=document.querySelector("#start-area");
const startButton=document.querySelector("#start-button");
let selectedRace=null;
function updateHeroAvatar(raceKey){
 const face=Object.hasOwn(races,raceKey)?raceKey:"human";
 document.querySelectorAll("#hero-avatar-art,.progression-emblem").forEach(el=>el.dataset.face=face);
}
function fillList(id,items){const list=document.getElementById(id);list.replaceChildren(...items.map(item=>{const li=document.createElement("li");li.textContent=item;return li;}));}
function updateStart(){const validName=nameInput.value.trim().length>=2;startArea.hidden=!selectedRace;if(selectedRace){document.querySelector("#start-caption").textContent=validName?`ТВОЯ ИСТОРИЯ ЖДЁТ, ${nameInput.value.trim().toLocaleUpperCase("ru-RU")}`:"ВВЕДИ ИМЯ, ЧТОБЫ НАЧАТЬ";}}
function selectRace(key){const race=races[key];if(!race)return;selectedRace=key;cards.forEach(card=>card.setAttribute("aria-pressed",String(card.dataset.race===key)));document.querySelector("#details-kicker").textContent=race.kicker;document.querySelector("#details-title").textContent=race.name;document.querySelector("#race-lore").textContent=race.lore;fillList("race-abilities",race.abilities);fillList("race-pros",race.pros);fillList("race-cons",race.cons);details.hidden=false;updateStart();
  // Scroll once before the next paint. A late scroll can move Start under a touch.
  window.requestAnimationFrame(()=>{
    if(selectedRace!==key||!document.querySelector("#game-menu").hidden||document.querySelector("#play-view").hidden)return;
    const reduceMotion=document.documentElement.dataset.motion==="off"||window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    details.scrollIntoView({block:"start",behavior:reduceMotion?"instant":"smooth"});
  });
}
cards.forEach(card=>card.addEventListener("click",()=>selectRace(card.dataset.race)));
nameInput.addEventListener("input",()=>{nameInput.value=nameInput.value.replace(/[<>]/g,"");updateStart();});
startButton.addEventListener("click",()=>{if(!document.querySelector("#game-menu").hidden)return;if(saveBlocked){setSaveStatus("Нельзя создать героя поверх повреждённого сохранения. Сначала восстанови или экспортируй исходные данные.",true);return;}if(!selectedRace)return;if(nameInput.value.trim().length<2){nameInput.focus();nameInput.setAttribute("aria-invalid","true");document.querySelector("#name-hint").textContent="Сначала введи имя персонажа (минимум 2 символа).";return;}nameInput.removeAttribute("aria-invalid");document.querySelector("#name-hint").textContent="От 2 до 20 символов. Имя можно будет увидеть в игровом мире.";const race=races[selectedRace];document.querySelector("#hero-display-name").textContent=nameInput.value.trim();document.querySelector("#hero-display-race").textContent=race.name;updateHeroAvatar(selectedRace);document.querySelector(".creation-shell").hidden=true;document.querySelector("#game-menu").hidden=false;journey.lesson=1;showLesson();saveGame();window.showArrival?.();document.title="Пепел королевства — "+nameInput.value.trim();window.scrollTo({top:0,behavior:"instant"});});
if("serviceWorker" in navigator&&location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js?v=full-combat-screen-1").catch(error=>console.warn("PWA cache registration failed:",error)));}


/* World map: location discovery and key-gated progression */
const worldState={hasBed:false,selected:"city",current:"city",forestSearched:false,keyFound:false,ruinsUnlocked:false,keykeeperKeyFound:false};
const worldLocations={
  city:{kicker:"ЦЕНТРАЛЬНЫЙ ГОРОД",title:"Златобор",state:"ДОСТУПНО",description:"Главный город приграничья. За каменными стенами расположились рынок, торговые ряды, кузницы и постоялые дворы. Здесь можно встретить торговцев, купцов и других жителей королевства.",details:["Рынок и лавки","Торговцы и купцы","Городские улицы"],hint:"Безопасное место, где начинается твоё путешествие.",action:"",locked:false},
  forest:{kicker:"ПЕРВАЯ ЗОНА ДЛЯ ИССЛЕДОВАНИЯ",title:"Дремучий лес",state:"ДОСТУПНО",description:"Неподалёку от Златобора начинается густая чаща. Среди деревьев скрываются гоблины и другая мелкая нечисть. В глубине леса можно отыскать старый железный ключ, оставленный прежними путниками.",details:["Слабые гоблины","Заброшенный лагерь","Поиск старого ключа"],hint:"Осмотри заброшенный лагерь в чаще. Там может найтись то, что откроет дорогу дальше.",action:"Обыскать заброшенный лагерь",locked:false},
  ruins:{kicker:"ЗЕМЛИ ЗА ТУМАНОМ",title:"Забытые руины",state:"ЗАКРЫТО",description:"Старые руины скрыты плотным туманом. Говорят, за древними воротами остались ценные находки, но путь туда преграждает запертая каменная дверь.",details:["Более опасные противники","Редкая добыча","Древние сооружения"],hint:"Найди ключ в Дремучем лесу, чтобы открыть путь к руинам.",action:"",locked:true},
  gremlinLair:{kicker:"ЗАПЕЧАТАННЫЕ НЕДРА",title:"Гниющие недра",state:"ЗАКРЫТО",description:"За корнями древнего дуба скрывается узкий проход в подземное логово. Гремлины стаскивают туда всё, что удаётся украсть у путников. Говорят, вход охраняет тот самый ключник.",details:["Опасные гремлины","Тёмные подземные ходы","Неизвестные сокровища"],hint:"Найди гремлина-ключника в Дремучем лесу и забери у него ключ.",action:"",locked:true}
};
function unlockGremlinLair(){
 worldState.keykeeperKeyFound=true;
 const lair=worldLocations.gremlinLair;lair.locked=false;lair.state="ОТКРЫТО";lair.hint="Ключ гремлина подходит к потайному замку. Проход в логово открыт.";
 const pin=document.querySelector('[data-location="gremlinLair"]');
 if(pin){pin.disabled=false;pin.classList.remove("is-locked");pin.setAttribute("aria-label","Гниющие недра, открыто");window.Atlas?.pin(pin);pin.querySelector(".pin-label").textContent="Гниющие недра";}
 const note=document.querySelector("#map-overlay-note");if(note)note.innerHTML="<span>✦</span> Ключник повержен — Гниющие недра открыты";
}
const locationButtons=[...document.querySelectorAll(".map-pin")];
const locationAction=document.querySelector("#location-action");
function renderLocation(key){
 const place=worldLocations[key];if(!place)return;
 worldState.selected=key;
 window.AshesArt?.route(worldState.current,key);
 document.querySelector("#current-location-name").textContent=worldLocations[worldState.current].title;
 const travelButton=document.querySelector("#travel-button");
 travelButton.hidden=key===worldState.current||place.locked;
 document.querySelector("#travel-label").textContent="В путь · "+place.title+" · 30 мин";

 locationButtons.forEach(button=>{const active=button.dataset.location===key;button.classList.toggle("is-selected",active);button.setAttribute("aria-pressed",String(active));});
 document.querySelector("#location-kicker").textContent=place.kicker;
 document.querySelector("#location-title").textContent=place.title;
 document.querySelector("#location-state").textContent=routeStatus(key);
 document.querySelector("#open-here").textContent=key==="city"?"К поручениям в таверне":"Открыть дела · "+place.title;
 document.querySelector("#open-here").hidden=key!==worldState.current;
 document.querySelector("#location-state").classList.toggle("locked",place.locked);
 document.querySelector("#location-description").textContent=place.description;
 const detail=document.querySelector("#location-details");detail.replaceChildren(...place.details.map(value=>{const span=document.createElement("span");span.textContent="◆ "+value;return span;}));
 document.querySelector("#location-hint").textContent=place.hint;
 locationAction.hidden=!place.action||worldState.current!==key;
 locationAction.textContent=place.action;
}
locationButtons.forEach(button=>button.addEventListener("click",()=>{
 const key=button.dataset.location;
 if(key==="ruins"&&!worldState.ruinsUnlocked)return;
 renderLocation(key);
 if(!document.querySelector("#location-panel").hidden)document.querySelector("#location-panel").scrollIntoView({behavior:(document.documentElement?.dataset.motion==="off"||window.matchMedia("(prefers-reduced-motion: reduce)").matches)?"auto":"smooth",block:"nearest"});
}));
const travelButton=document.querySelector("#travel-button");
let isTravelling=false;
travelButton.addEventListener("click",()=>{
 if(isTravelling||worldState.selected===worldState.current)return;
 const destination=worldState.selected;
 if(!worldLocations[destination]||worldLocations[destination].locked)return;
 isTravelling=true;travelButton.disabled=true;travelButton.setAttribute("aria-busy","true");
 document.querySelector("#travel-fog").dataset.destination=destination;
 const fog=document.querySelector("#travel-fog");
 document.querySelector("#travel-destination").textContent="Направление: "+worldLocations[destination].title;
 fog.classList.remove("is-arriving");fog.classList.add("is-active");
 window.setTimeout(()=>{
  worldState.current=destination;journey.eventUsed=false;
  window.resetAdventureView?.();
  advanceGameTime(30);
  renderLocation(destination);refreshOrders();renderQuestJournal();
  document.querySelector("#current-location-name").textContent=worldLocations[destination].title;
  fog.classList.add("is-arriving");
  window.setTimeout(()=>{fog.classList.remove("is-active","is-arriving");isTravelling=false;travelButton.disabled=false;travelButton.removeAttribute("aria-busy");saveGame();},650);
 },2300);
});
locationAction.addEventListener("click",()=>{
 if(isTravelling||worldState.current!=="forest"||worldState.selected!=="forest"||worldState.forestSearched)return;
 advanceGameTime(30);
 worldState.forestSearched=true;worldState.keyFound=true;worldState.ruinsUnlocked=true;
 const forest=worldLocations.forest;
 forest.description="Ты пробрался к заброшенному лагерю и нашёл под прогнившими досками старый железный ключ. На его бородке видны следы древней гравировки. Теперь каменные ворота Забытых руин можно отпереть.";
 forest.details=["Слабые гоблины","Заброшенный лагерь обыскан","Найден старый железный ключ"];
 forest.hint="Ключ найден! Туман рассеивается, и путь к Забытым руинам открыт.";
 forest.action="";
 const ruins=worldLocations.ruins;ruins.locked=false;ruins.state="ОТКРЫТО";ruins.hint="Ключ подходит к древнему замку. Теперь можно отправиться к руинам.";
 const ruinsPin=document.querySelector('[data-location="ruins"]');
 ruinsPin.disabled=false;ruinsPin.classList.remove("is-locked");ruinsPin.setAttribute("aria-label","Забытые руины, открыто");window.Atlas?.pin(ruinsPin);ruinsPin.querySelector(".pin-label").textContent="Забытые руины";
 document.querySelector("#fog-ruins")?.classList.add("is-cleared");
 document.querySelector("#map-overlay-note").innerHTML="<span>✦</span> Найден ключ — новая область открыта";
 renderLocation("forest");paintGuide();
 window.AshesArt?.burst(ruinsPin,"defeat");
});
document.querySelector("#open-here").addEventListener("click",()=>{
 if(isTravelling||worldState.selected!==worldState.current)return;
 document.querySelector('[data-screen="adventures"]').click();
 if(worldState.current==="city"){
  openCityPlace("tavern");
  const board=document.querySelector(".inn-board");board.open=true;renderOrders();
  window.requestAnimationFrame(()=>board.scrollIntoView({block:"start"}));
 }
});
renderLocation("city");



/* Persistent game save: local device storage, with graceful fallback. */
const SAVE_KEY="ashes-kingdom-save-v1";
let maximumHealth=100;
let currentHealth=100;
let experiencePoints=0;
let totalExperience=0;
let characterLevel=1;
const MAX_CHARACTER_LEVEL=100;
function experienceForNextLevel(level){return Math.floor(25+level*level*.75);}
function experienceAtLevel(level){let total=0;for(let current=1;current<level;current++)total+=experienceForNextLevel(current);return total;}
function calculateCharacterLevel(total){let level=1,remaining=Math.max(0,Math.floor(total)||0);while(level<MAX_CHARACTER_LEVEL){const required=experienceForNextLevel(level);if(remaining<required)break;remaining-=required;level++;}return level;}
function updateCharacterLevel(){const previous=characterLevel;characterLevel=calculateCharacterLevel(totalExperience);if(characterLevel!==previous){refreshProgressionVitals();setSaveStatus("Уровень повышен: "+characterLevel);return characterLevel-previous;}return 0;}
function updateLevelDisplay(){const levelEl=document.querySelector("#hero-level-value"),screenLevel=document.querySelector("#character-level-value"),progressEl=document.querySelector("#character-level-fill"),textEl=document.querySelector("#character-level-progress");if(levelEl)levelEl.textContent=characterLevel;if(screenLevel)screenLevel.textContent=characterLevel;if(progressEl||textEl){const base=experienceAtLevel(characterLevel),next=experienceForNextLevel(characterLevel),within=Math.max(0,totalExperience-base),percent=characterLevel>=MAX_CHARACTER_LEVEL?100:Math.min(100,within/next*100);if(progressEl)progressEl.style.width=percent+"%";if(textEl)textEl.textContent=characterLevel>=MAX_CHARACTER_LEVEL?"Максимальный уровень":within+" / "+next+" XP до следующего уровня";}}
function awardExperience(amount){const gained=Math.max(0,Math.floor(Number(amount)||0));if(!gained)return 0;experiencePoints+=gained;totalExperience+=gained;updateCharacterLevel();updateLevelDisplay();renderCharacterProgression();scheduleSave();return gained;}
let diseaseRemainingMs=0;
let inventoryState={
 equipment:{helmet:null,chest:null,pants:null,boots:null,weapon:null,amulet1:null,amulet2:null,backpack:null},
 items:Array(10).fill(null),
 selected:null
};
const itemStackLimits={...Object.fromEntries(Object.entries(supplies).map(([id,item])=>[id,item.maxStack||1])),herb:20,berries:20,eggs:16,scrap:20,gremlinJunk:12,ratJunk:20,enchantedShard:5,thornCore:8,weaponHuman:1,weaponElf:1,weaponDwarf:1,weaponOrc:1,weaponDarkElf:1,weaponDemonkin:1};
let currentGold=0;
function updateGoldHud(){
 const purse=document.querySelector(".gold-purse strong");
 if(purse)purse.innerHTML=currentGold+' <em>'+coinsText(currentGold).split(" ")[1]+'</em>';
}
function normalizeInventoryStacks(items){
 const normalized=Array(50).fill(null);
 (Array.isArray(items)?items:[]).forEach(entry=>{
  if(!entry||typeof entry!=="object")return;
  const id=String(entry.id||"");
  const max=itemStackLimits[id]||1;
  let remaining=Math.max(1,Math.floor(Number(entry.quantity)||1));
  while(remaining>0){
   let slot=normalized.findIndex(item=>item&&item.id===id&&item.quantity<max);
   if(slot<0)slot=normalized.findIndex(item=>!item);
   if(slot<0)break;
   if(!normalized[slot])normalized[slot]={...entry,id,quantity:0,maxStack:max};
   const add=Math.min(remaining,max-normalized[slot].quantity);
   normalized[slot].quantity+=add;remaining-=add;
  }
 });
 return normalized;
}
let currentMana=100;
let maximumMana=100;
let maximumEnergy=100;
const ENERGY_ACTION_COST=5,ENERGY_COMBAT_COST=3;
let currentEnergy=100;
let energyRegenProgressMinutes=0;
let gameDay=1,gameTimeMinutes=8*60;
function getTimePeriod(minutes=gameTimeMinutes){
 const hour=Math.floor((minutes%1440)/60);
 if(hour>=5&&hour<6)return "Рассвет";
 if(hour>=6&&hour<19)return "День";
 if(hour>=19&&hour<20)return "Закат";
 return "Ночь";
}
function updateGameClockHud(){
 document.body.dataset.period=getTimePeriod();
 showForestRisk();
 const time=document.querySelector("#game-clock-time"),period=document.querySelector("#game-clock-period"),day=document.querySelector("#game-clock-day"),icon=document.querySelector("#game-clock-icon");
 const hour=Math.floor(gameTimeMinutes/60),minute=gameTimeMinutes%60;
 if(time)time.textContent=String(hour).padStart(2,"0")+":"+String(minute).padStart(2,"0");
 if(period)period.textContent=getTimePeriod();
 if(day)day.textContent="День "+gameDay;
 if(icon&&window.Atlas)icon.replaceChildren(window.Atlas.glyph(hour<5||hour>=20?"moon":hour===5||hour===19?"horizon":"sun"));
 const clock=document.querySelector(".game-clock");if(clock)clock.dataset.period=getTimePeriod().toLowerCase();
}
function advanceGameTime(minutes,options={}){
 const passed=Math.max(0,Math.floor(minutes)||0);if(!passed)return;
 const absolute=gameTimeMinutes+passed;
 gameDay+=Math.floor(absolute/1440);
 gameTimeMinutes=absolute%1440;
 if(!options.skipEnergyRegen&&currentEnergy<maximumEnergy){
  const total=energyRegenProgressMinutes+passed,restored=Math.floor(total/30);
  currentEnergy=Math.min(maximumEnergy,currentEnergy+restored);
  energyRegenProgressMinutes=currentEnergy>=maximumEnergy?0:total%30;
  updateEnergyHud();
 }
 if(diseaseRemainingMs>0){
  diseaseRemainingMs=Math.max(0,diseaseRemainingMs-passed*60000);
  updateForestStatus();
  if(diseaseRemainingMs===0)setForestFeedback("Недуг прошёл. Ты снова чувствуешь себя лучше.");
 }
 updateGameClockHud();if(window.AshesInvestigation)window.AshesInvestigation.setGameTime(gameDay,gameTimeMinutes);scheduleSave();
}
function updateEnergyHud(){
 const value=document.querySelector("#energy-value"),fill=document.querySelector(".vital-row.energy .vital-track span");
 if(value)value.textContent=currentEnergy+" / "+maximumEnergy;if(fill)fill.style.width=(currentEnergy/maximumEnergy*100)+"%";
 updateCombatHud();
 const barButton=document.querySelector("#tavern-energy-button");if(barButton)barButton.disabled=currentEnergy>=maximumEnergy||currentGold<10;
 const barNote=document.querySelector("#tavern-energy-note");if(barNote)barNote.textContent=currentEnergy>=maximumEnergy?"Энергия уже полная":currentGold<10?"Нужно 10 золота":"10 золота · до 100 энергии";
 const exhausted=currentEnergy<ENERGY_COMBAT_COST;
 document.querySelectorAll("[data-combat-action]").forEach(button=>button.disabled=exhausted);
 document.querySelectorAll(".racial-ability-action").forEach(button=>button.disabled=exhausted||currentMana<Number(button.dataset.mana));
 if(activeEnemy&&!combatFinished){
  const exit=document.querySelector("#combat-finish");
  exit.hidden=!exhausted;
  exit.textContent=exhausted?"Нет сил · Отступить без награды":"Продолжить";
 }
}
function spendEnergy(amount,target){
 if(currentEnergy<amount){
  if(target==="forest")setForestFeedback("Ты слишком устал. Отдохни или восстанови энергию в баре Златобора.");
  else if(target==="combat")combatLog("Недостаточно энергии. Нужно ещё немного отдохнуть.");
  else showPlaceFeedback("Недостаточно энергии. Отдохни в баре Златобора.");
  return false;
 }
 currentEnergy-=amount;updateEnergyHud();scheduleSave();return true;
}

function normalizeProgression(value){
 const result={skills:{},abilities:{}},raceData=raceProgression[selectedRace];
 if(value&&typeof value==="object"&&raceData){
  const allowed={skills:raceData.skills,abilities:raceData.abilities};
  ["skills","abilities"].forEach(group=>{
   if(value[group]&&typeof value[group]==="object")Object.entries(value[group]).forEach(([id,level])=>{
    const entry=allowed[group].find(item=>item.id===id),maximum=group==="skills"?5:3;
    if(entry&&Number.isFinite(level)&&level>0)result[group][id]=Math.min(maximum,Math.floor(level));
   });
  });
 }
 return result;
}
function getSkillLevel(effect){
 const data=raceProgression[selectedRace];if(!data)return 0;
 const skill=data.skills.find(entry=>entry.effect===effect);
 return skill?Math.min(5,progressionState.skills[skill.id]||0):0;
}
function getAbilityLevel(id){return Math.min(3,progressionState.abilities[id]||0);}
function refreshProgressionVitals(){
 const levelBonus=Math.max(0,characterLevel-1);
 const nextHealth=100+levelBonus*5+getSkillLevel("health")*4;
 const nextMana=100+levelBonus*2+getSkillLevel("mana")*8;
 const nextEnergy=100+levelBonus*2+getSkillLevel("energy")*10;
 const healthGain=Math.max(0,nextHealth-maximumHealth),manaGain=Math.max(0,nextMana-maximumMana),energyGain=Math.max(0,nextEnergy-maximumEnergy);
 maximumHealth=nextHealth;maximumMana=nextMana;maximumEnergy=nextEnergy;
 currentHealth=Math.min(maximumHealth,currentHealth+healthGain);
 currentMana=Math.min(maximumMana,currentMana+manaGain);
 currentEnergy=Math.min(maximumEnergy,currentEnergy+energyGain);
 updateHealthHud();updateManaHud();updateEnergyHud();
}
function abilityPreview(ability,rank){
 const healing=ability.type==="heal",step=healing?3:2;
 const value=level=>(ability.power+(level-1)*step)+(ability.type==="drain"?" и лечение "+(2+level):"")+" · "+(ability.mana+(level-1)*2)+" маны";
 return (healing?"Лечение ":"Базовый урон ")+value(Math.max(1,rank))+(rank>0&&rank<3?" → "+value(rank+1):"");
}
function renderCharacterProgression(){
 renderDrills();
 const data=raceProgression[selectedRace];if(!data)return;
 const stats=attackStats("normal");
 document.querySelector("#gear-stats").textContent="Обычный удар · "+stats.damage(0)+"–"+stats.damage(2)+" урона · "+Math.round(stats.chance*100)+"% попадания · Защита "+gearDefense()+" · "+(inventoryState.equipment.weapon?.name||"Без оружия");
 document.querySelector("#progression-race-name").textContent=races[selectedRace].name;
 document.querySelector("#progression-xp-value").textContent=experiencePoints+" XP";
 updateLevelDisplay();
 const levelGate=document.querySelector("#progression-level-gate");
 if(levelGate){
  levelGate.hidden=characterLevel>=25;
  levelGate.querySelector("strong").textContent="Мастерство · с 25 уровня";
  levelGate.querySelector("p").textContent="До открытия навыков и способностей осталось "+Math.max(0,experienceAtLevel(25)-totalExperience)+" XP. Траты не снижают уровень.";
 }
 const progressionLocked=characterLevel<25;
 const skills=document.querySelector("#character-skills");skills.replaceChildren();
 data.skills.forEach(skill=>{
  const level=progressionState.skills[skill.id]||0,cost=[150,300,550,850,1300][level]||0,max=5;
  const card=document.createElement("article");card.className="progression-card";
  const top=document.createElement("div");top.className="progression-card-top";
  const name=document.createElement("h4");name.textContent=skill.name;
  const rank=document.createElement("span");rank.className="progression-rank";rank.textContent="УРОВЕНЬ "+level+" / "+max;
  top.append(name,rank);
  const desc=document.createElement("p");desc.textContent=skill.description;
  const track=document.createElement("div");track.className="progression-level-track";
  const fill=document.createElement("span");fill.style.width=(level/max*100)+"%";track.append(fill);
  const action=document.createElement("button");action.type="button";action.className="progression-buy-button";
  action.disabled=progressionLocked||level>=max||experiencePoints<cost;
  action.textContent=progressionLocked?"С 25 уровня · "+cost+" XP":level>=max?"Максимальный уровень":"Улучшить · "+cost+" XP";
  action.addEventListener("click",()=>upgradeCharacterSkill(skill.id));
  card.append(top,desc,track,action);skills.append(card);
 });
 const abilities=document.querySelector("#character-abilities");abilities.replaceChildren();
 data.abilities.forEach(ability=>{
  const level=getAbilityLevel(ability.id),unlocked=level>0,cost=unlocked?([0,900,1200][level]||0):(["human_lunge","elf_arrow","dwarf_hammer","orc_cleave","dark_slash","demon_pulse"].includes(ability.id)?700:900);
  const card=document.createElement("article");card.className="progression-card ability-card"+(unlocked?" is-unlocked":"");
  const top=document.createElement("div");top.className="progression-card-top";
  const name=document.createElement("h4");name.textContent=ability.name;
  const rank=document.createElement("span");rank.className="progression-rank";rank.textContent=unlocked?"УРОВЕНЬ "+level+" / 3":"НЕ ИЗУЧЕНА";
  top.append(name,rank);
  const desc=document.createElement("p");desc.textContent=ability.description+" "+abilityPreview(ability,level);
  const track=document.createElement("div");track.className="progression-level-track";
  const fill=document.createElement("span");fill.style.width=(level/3*100)+"%";track.append(fill);
  const action=document.createElement("button");action.type="button";action.className="progression-buy-button ability-buy-button";
  action.disabled=progressionLocked||level>=3||experiencePoints<cost;
  action.textContent=progressionLocked?"С 25 уровня · "+cost+" XP":level>=3?"Максимальный уровень":(unlocked?"Улучшить":"Изучить")+" · "+cost+" XP";
  action.addEventListener("click",()=>purchaseCharacterAbility(ability.id));
  card.append(top,desc,track,action);abilities.append(card);
 });
}
function upgradeCharacterSkill(id){
 if(characterLevel<25)return;
 const skill=raceProgression[selectedRace]?.skills.find(entry=>entry.id===id);if(!skill)return;
 const level=progressionState.skills[id]||0;if(level>=5)return;
 const cost=[150,300,550,850,1300][level]||0;if(experiencePoints<cost)return;
 experiencePoints-=cost;progressionState.skills[id]=level+1;
 refreshProgressionVitals();renderCharacterProgression();updateForestStatus();scheduleSave();
 showUpgrade(skill.name,level+1,cost);
}
function purchaseCharacterAbility(id){
 if(characterLevel<25)return;
 const ability=raceProgression[selectedRace]?.abilities.find(entry=>entry.id===id);if(!ability)return;
 const level=getAbilityLevel(id);if(level>=3)return;
 const cost=level?([0,900,1200][level]||0):(["human_lunge","elf_arrow","dwarf_hammer","orc_cleave","dark_slash","demon_pulse"].includes(ability.id)?700:900);if(experiencePoints<cost)return;
 experiencePoints-=cost;progressionState.abilities[id]=level+1;
 renderCharacterProgression();updateForestStatus();scheduleSave();
 showUpgrade(ability.name,level+1,cost);
}
function showUpgrade(name,rank,cost){
 const message=document.querySelector("#upgrade-result");
 message.hidden=false;message.textContent=name+" · уровень "+rank+" · потрачено "+cost+" XP";
 window.actionMessage?.(message);
}
function renderCombatAbilities(){
 const actions=document.querySelector("#combat-actions");
 actions.querySelector(".racial-combat-actions")?.remove();
 const data=raceProgression[selectedRace];if(!data)return;
 const learned=data.abilities.filter(ability=>getAbilityLevel(ability.id)>0);
 if(!learned.length)return;
 const group=document.createElement("div");group.className="racial-combat-actions";
 learned.forEach(ability=>{
  const level=getAbilityLevel(ability.id),cost=ability.mana+(level-1)*2;
  const button=document.createElement("button");button.type="button";button.className="combat-action racial-ability-action";
  button.dataset.mana=String(cost);
  button.disabled=currentMana<cost||currentEnergy<ENERGY_COMBAT_COST;
  const title=document.createElement("strong");title.textContent=ability.name+" · ур. "+level;
  const note=document.createElement("small");note.textContent="Расход маны: "+cost+" · "+(ability.type==="heal"?"восстановление":ability.type==="drain"?"урон и лечение":"особая атака");
  button.append(title,note);button.addEventListener("click",()=>playerCombatAction("ability:"+ability.id));group.append(button);
 });
 actions.append(group);
}
function useCombatAbility(id){
 if(!activeEnemy||combatFinished)return;
 const ability=raceProgression[selectedRace]?.abilities.find(entry=>entry.id===id);if(!ability)return;
 const level=getAbilityLevel(id);if(!level)return;
 const cost=ability.mana+(level-1)*2;if(currentMana<cost){combatLog("Недостаточно маны для этой способности.");return;}
 if(!spendEnergy(ENERGY_COMBAT_COST,"combat"))return;
 advanceGameTime(1);
 const beforeHealing=currentHealth;
 currentMana-=cost;let message=ability.name+"!";
 if(ability.type==="damage"||ability.type==="drain"){
  const weapon=inventoryState.equipment.weapon;
  const bonus=getSkillLevel("damage")+(currentHealth<=maximumHealth*.3?getSkillLevel("lowDamage")*2:0)+(weapon&&Number.isFinite(weapon.damage)?weapon.damage:0);
  const damage=Math.max(1,Math.floor((ability.power+(level-1)*2+bonus)*(diseaseRemainingMs>0?.9:1)));
  activeEnemy.hp=Math.max(0,activeEnemy.hp-damage);message+=" Ты наносишь "+damage+" урона.";
  playCombatEffect("#enemy-art","hit","-"+damage+" HP","magic");
  if(ability.type==="drain"){
   const healed=Math.min(maximumHealth-currentHealth,2+level);currentHealth+=healed;message+=" Поглощено здоровье: +"+healed+" HP.";
  }
 }else if(ability.type==="heal"){
  const healed=Math.min(maximumHealth-currentHealth,ability.power+(level-1)*3);currentHealth+=healed;
  message+=" Восстановлено "+healed+" HP.";
  if(ability.manaRestore){const restored=Math.min(maximumMana-currentMana,ability.manaRestore);currentMana+=restored;message+=" Мана: +"+restored+".";}
 }
 if(currentHealth>beforeHealing)playCombatEffect(".player-combatant .combatant-art","heal","+"+(currentHealth-beforeHealing)+" HP");
 updateManaHud();updateHealthHud();renderCombatVitals();
 if(activeEnemy.hp<=0){combatLog(message);finishCombat(true);return;}
 enemyTurn();
 if(currentHealth<=0){combatLog(message+" "+document.querySelector("#combat-log").textContent);return;}
 message+=" "+document.querySelector("#combat-log").textContent;
 combatLog(message);combatRound++;document.querySelector("#combat-round").textContent="ХОД "+combatRound;
 renderCombatVitals();updateForestStatus();renderCombatAbilities();saveGame();
}
function updateHealthHud(){
 const value=document.querySelector("#health-value");
 const fill=document.querySelector(".vital-row.health .vital-track span");
 if(value)value.textContent=currentHealth+" / "+maximumHealth;
 if(fill)fill.style.width=(currentHealth/maximumHealth*100)+"%";
 updateCombatHud();
}
function updateManaHud(){
 const value=document.querySelector("#mana-value");
 const fill=document.querySelector(".vital-row.mana .vital-track span");
 if(value)value.textContent=currentMana+" / "+maximumMana;
 if(fill)fill.style.width=(currentMana/maximumMana*100)+"%";
 updateCombatHud();
}

/* Persistent quest journal: active tasks and completed history. */
let questState={active:[],history:[]};
let questJournalView="active";
function normalizeQuestState(data){
 const clean=q=>{
  if(!q||typeof q.id!=="string"||typeof q.title!=="string")return null;
  return {id:q.id,title:q.title,description:typeof q.description==="string"?q.description:"",giver:typeof q.giver==="string"?q.giver:"",objectives:Array.isArray(q.objectives)?q.objectives.filter(o=>o&&typeof o.text==="string").map((o,i)=>({id:typeof o.id==="string"?o.id:"objective-"+i,text:o.text,done:o.done===true})):[],status:typeof q.status==="string"?q.status:"active",acceptedDay:Number.isFinite(q.acceptedDay)?q.acceptedDay:1,finishedDay:Number.isFinite(q.finishedDay)?q.finishedDay:null,outcome:typeof q.outcome==="string"?q.outcome:""};
 };
 return {active:Array.isArray(data?.active)?data.active.map(clean).filter(q=>q&&q.status==="active"):[],history:Array.isArray(data?.history)?data.history.map(clean).filter(q=>q&&q.status!=="active"):[]};
}
function renderQuestJournal(){
 const list=document.querySelector("#quest-list"),count=document.querySelector("#quest-active-count");
 const activeButton=document.querySelector("#quest-tab-active"),historyButton=document.querySelector("#quest-tab-history");
 if(!list||!count||!activeButton||!historyButton)return;
 const history=questJournalView==="history",items=history?questState.history:questState.active;
 const hint=journalHint();
 document.querySelector("#journal-goal").textContent=hint;
 document.querySelector("#map-goal").textContent=hint;
 paintGuide();
 count.textContent=String(questState.active.length);
 activeButton.classList.toggle("is-active",!history);historyButton.classList.toggle("is-active",history);
 activeButton.setAttribute("aria-pressed",String(!history));historyButton.setAttribute("aria-pressed",String(history));
 list.replaceChildren();
 if(!items.length){
  const empty=document.createElement("div");empty.className="quest-empty-state";
  const mark=document.createElement("span");mark.className="quest-empty-mark";mark.textContent=history?"📜":"✦";
  const title=document.createElement("strong");title.textContent=history?"Записей пока нет":"Пока нет активных заданий";
  const copy=document.createElement("p");copy.textContent=history?"Здесь будут храниться выполненные, проваленные и оставленные задания.":"Загляни в таверну Златобора. Завершённые поручения хранятся в истории.";
  empty.append(mark,title,copy);list.append(empty);return;
 }
 items.forEach(q=>{
  const card=document.createElement("article");card.className="quest-entry";
  const top=document.createElement("div");top.className="quest-entry-top";
  const title=document.createElement("h4");title.textContent=q.title;
  const status=document.createElement("span");status.className="quest-status "+q.status;
  status.textContent=q.status==="completed"?"Выполнено":q.status==="failed"?"Провалено":q.status==="abandoned"?"Оставлено":"Активно";
  top.append(title,status);card.append(top);
  if(q.description){const p=document.createElement("p");p.className="quest-entry-description";p.textContent=q.description;card.append(p);}
  if(q.giver){const giver=document.createElement("small");giver.className="quest-entry-giver";giver.textContent="Заказчик: "+q.giver;card.append(giver);}
  if(q.objectives.length){const ul=document.createElement("ul");ul.className="quest-objectives";q.objectives.forEach(o=>{const li=document.createElement("li");if(o.done)li.className="is-done";const mark=document.createElement("span");mark.textContent=o.done?"✓":"◇";const text=document.createElement("span");text.textContent=o.text;li.append(mark,text);ul.append(li);});card.append(ul);}
  if(q.outcome){const p=document.createElement("p");p.className="quest-entry-outcome";p.textContent=q.outcome;card.append(p);}
  list.append(card);
 });
}
function startQuest(quest){
 if(!quest||typeof quest.id!=="string"||typeof quest.title!=="string"||questState.active.some(q=>q.id===quest.id)||questState.history.some(q=>q.id===quest.id))return false;
 const normalized=normalizeQuestState({active:[{...quest,status:"active",acceptedDay:gameDay}],history:[]}).active[0];
 if(!normalized)return false;questState.active.push(normalized);scheduleSave();renderQuestJournal();return true;
}
function updateQuestObjective(questId,objectiveId,done=true){
 const q=questState.active.find(item=>item.id===questId);if(!q)return false;
 const o=q.objectives.find(item=>item.id===objectiveId);if(!o)return false;
 o.done=done===true;scheduleSave();renderQuestJournal();return true;
}
function finishQuest(questId,status="completed",outcome=""){
 const index=questState.active.findIndex(q=>q.id===questId);if(index<0)return false;
 const q=questState.active.splice(index,1)[0];q.status=["completed","failed","abandoned"].includes(status)?status:"completed";q.finishedDay=gameDay;q.outcome=outcome;
 questState.history.push(q);scheduleSave();renderQuestJournal();return true;
}
document.querySelector("#quest-tab-active").addEventListener("click",()=>{questJournalView="active";renderQuestJournal();});
document.querySelector("#quest-tab-history").addEventListener("click",()=>{questJournalView="history";renderQuestJournal();});
renderQuestJournal();


let saveAvailable=true;
let saveBlocked=false;
let saveTimer=0;
function collectSaveData(){
 checkHonors();
 return {
  version:1,
  journey,
  savedAt:Date.now(),
  character:{
   name:document.querySelector("#hero-display-name").textContent,
   race:selectedRace,
   created:!document.querySelector("#game-menu").hidden
  },
  mana:currentMana,
  energy:currentEnergy,
  energyRegenProgressMinutes,
  gameTime:{day:gameDay,minutes:gameTimeMinutes},
  gold:currentGold,
  health:currentHealth,
  experience:experiencePoints,
  totalExperience,
  progression:progressionState,
  diseaseRemainingMs,
  inventory:{items:inventoryState.items,equipment:inventoryState.equipment},
  world:{
   selected:worldState.selected,
   current:worldState.current,
   hasBed:worldState.hasBed,
   passages:{...passages},
   searchReadyAt,
   forestSearched:worldState.forestSearched,
   keyFound:worldState.keyFound,
   ruinsUnlocked:worldState.ruinsUnlocked,
   keykeeperKeyFound:worldState.keykeeperKeyFound
  },
  combat:activeEnemy&&!combatFinished?{
   kind:activeEnemy.kind,hp:activeEnemy.hp,nightBoosted:activeEnemy.nightBoosted,
   intent:activeEnemy.intent,intentKnown:activeEnemy.intentKnown,
   enemyActionCount:activeEnemy.enemyActionCount,round:combatRound,hiddenTurns
  }:null,
  quests:questState
 };
}
function setSaveStatus(message,isError=false){
 const el=document.querySelector("#save-status");
 if(el){el.textContent=(isError?"! ":"● ")+message;el.classList.toggle("save-error",isError);}
}
function saveGame(){
 if(document.querySelector("#game-menu").hidden||!selectedRace)return;
 if(saveBlocked){
  setSaveStatus("Сохранение повреждено или недоступно — запись заблокирована для защиты данных",true);
  return;
 }
 try{
  localStorage.setItem(SAVE_KEY,JSON.stringify(collectSaveData()));
  saveAvailable=true;
  setSaveStatus("Сохранено");
 }catch(error){
  saveAvailable=false;setSaveStatus("Не удалось сохранить — повторим при следующем изменении",true);
  console.warn("Game save failed:",error);
 }
}
function scheduleSave(){
 if(saveTimer)window.clearTimeout(saveTimer);
 saveTimer=window.setTimeout(()=>{saveTimer=0;saveGame();},120);
}
function restoreGame(){
 let saved;
 try{
  const raw=localStorage.getItem(SAVE_KEY);
  if(!raw){saveBlocked=false;return false;}
  saved=JSON.parse(raw);
  // Older builds autosaved the creation screen before a race was selected.
  if(saved?.version===1&&saved.character?.created===false){
   saveBlocked=false;
   return false;
  }
  if(!saved||saved.version!==1||!saved.character||typeof saved.character.name!=="string"||!Object.hasOwn(races,saved.character.race)){
   saveBlocked=true;
   setSaveStatus("Сохранение повреждено или имеет неизвестную версию — исходные данные защищены",true);
   return false;
  }
 }catch(error){
  saveBlocked=true;
  setSaveStatus("Не удалось прочитать сохранение — запись заблокирована",true);
  console.warn("Game save could not be read:",error);return false;
 }
 const name=saved.character.name.trim();
 if(name.length<2){
  saveBlocked=true;
  setSaveStatus("Сохранение содержит некорректное имя — запись заблокирована",true);
  return false;
 }
 loadJourney(saved.journey);
 selectedRace=saved.character.race;
 nameInput.value=name;
 cards.forEach(card=>card.setAttribute("aria-pressed",String(card.dataset.race===selectedRace)));
 const race=races[selectedRace];
 document.querySelector("#hero-display-name").textContent=name;
 document.querySelector("#hero-display-race").textContent=race.name;
 updateHeroAvatar(selectedRace);
 if(saved.character.created){
  document.querySelector(".creation-shell").hidden=true;
  document.querySelector("#game-menu").hidden=false;
  document.title="Пепел королевства — "+name;
 }
 progressionState=normalizeProgression(saved.progression);
 totalExperience=Number.isFinite(saved.totalExperience)?Math.max(0,Math.floor(saved.totalExperience)):Math.max(0,Math.floor(Number(saved.experience)||0));
 characterLevel=calculateCharacterLevel(totalExperience);
 refreshProgressionVitals();
 currentMana=Number.isFinite(saved.mana)?Math.max(0,Math.min(maximumMana,Math.floor(saved.mana))):maximumMana;
 currentEnergy=Number.isFinite(saved.energy)?Math.max(0,Math.min(maximumEnergy,Math.floor(saved.energy))):maximumEnergy;
 energyRegenProgressMinutes=Number.isFinite(saved.energyRegenProgressMinutes)?Math.max(0,Math.min(29,Math.floor(saved.energyRegenProgressMinutes))):0;
 gameDay=Number.isFinite(saved.gameTime?.day)?Math.max(1,Math.floor(saved.gameTime.day)):1;
 gameTimeMinutes=Number.isFinite(saved.gameTime?.minutes)?Math.max(0,Math.min(1439,Math.floor(saved.gameTime.minutes))):8*60;
 currentGold=Number.isFinite(saved.gold)?Math.max(0,Math.floor(saved.gold)):0;
 questState=normalizeQuestState(saved.quests);
 renderQuestJournal();
 currentHealth=Number.isFinite(saved.health)?Math.max(0,Math.min(maximumHealth,Math.floor(saved.health))):maximumHealth;
 experiencePoints=Number.isFinite(saved.experience)?Math.max(0,Math.floor(saved.experience)):0;
 updateLevelDisplay();
 diseaseRemainingMs=Number.isFinite(saved.diseaseRemainingMs)?Math.max(0,Math.min(180000,saved.diseaseRemainingMs)):0;
 if(saved.inventory&&Array.isArray(saved.inventory.items))inventoryState.items=normalizeInventoryStacks(saved.inventory.items);
 if(saved.inventory&&saved.inventory.equipment&&typeof saved.inventory.equipment==="object"){
  Object.keys(inventoryState.equipment).forEach(slot=>{const item=saved.inventory.equipment[slot];inventoryState.equipment[slot]=item&&typeof item==="object"?item:null;});
 }
 refreshProgressionVitals();updateManaHud();updateHealthHud();updateGoldHud();updateEnergyHud();
 const world=saved.world||{};
 worldState.hasBed=world.hasBed===true;
 for(const key of Object.keys(routes)){
  const stage=world.passages?.[key];
  passages[key]=stage===1||stage===2?stage:0;
 }
 searchReadyAt=Number.isSafeInteger(world.searchReadyAt)?world.searchReadyAt:0;
 worldState.keykeeperKeyFound=world.keykeeperKeyFound===true;
 if(worldState.keykeeperKeyFound)unlockGremlinLair();
 worldState.forestSearched=world.forestSearched===true;
 worldState.keyFound=world.keyFound===true;
 worldState.ruinsUnlocked=world.ruinsUnlocked===true||worldState.keyFound;
 const ruinsPin=document.querySelector('[data-location="ruins"]');
 if(worldState.ruinsUnlocked){
  const ruins=worldLocations.ruins;ruins.locked=false;ruins.state="ОТКРЫТО";ruins.hint="Ключ подходит к древнему замку. Теперь можно отправиться к руинам.";
  ruinsPin.disabled=false;ruinsPin.classList.remove("is-locked");ruinsPin.setAttribute("aria-label","Забытые руины, открыто");window.Atlas?.pin(ruinsPin);ruinsPin.querySelector(".pin-label").textContent="Забытые руины";
  document.querySelector("#fog-ruins")?.classList.add("is-cleared");
  document.querySelector("#map-overlay-note").innerHTML="<span>✦</span> Найден ключ — новая область открыта";
 }
 if(worldState.forestSearched){
  const forest=worldLocations.forest;
  forest.description="Ты пробрался к заброшенному лагерю и нашёл под прогнившими досками старый железный ключ. На его бородке видны следы древней гравировки. Теперь каменные ворота Забытых руин можно отпереть.";
  forest.details=["Слабые гоблины","Заброшенный лагерь обыскан","Найден старый железный ключ"];
  forest.hint="Ключ найден! Туман рассеивается, и путь к Забытым руинам открыт.";forest.action="";
 }
 const validLocations=["city","forest","ruins","gremlinLair"];
 const current=validLocations.includes(world.current)?world.current:"city";
 worldState.current=(current==="ruins"&&!worldState.ruinsUnlocked)||(current==="gremlinLair"&&!worldState.keykeeperKeyFound)?"city":current;
 const selected=validLocations.includes(world.selected)?world.selected:worldState.current;
 renderLocation((selected==="ruins"&&!worldState.ruinsUnlocked)||(selected==="gremlinLair"&&!worldState.keykeeperKeyFound)?worldState.current:selected);
 document.querySelector("#current-location-name").textContent=worldLocations[worldState.current].title;
 if(window.AshesInvestigation)window.AshesInvestigation.setGameTime(gameDay,gameTimeMinutes);
 // A defeated player may have closed the page before pressing Continue.
 if(currentHealth===0)currentHealth=1;
 else if(saved.combat&&(worldState.current==="forest"||routes[worldState.current]?.enemy===saved.combat.kind||(worldState.current==="ruins"&&!journey.warden&&saved.combat.kind==="warden")))startForestCombat(saved.combat.kind,saved.combat);
 setSaveStatus("Сохранение загружено");
 return true;
}
locationButtons.forEach(button=>button.addEventListener("click",scheduleSave));
const originalRenderLocation=renderLocation;
renderLocation=function(key){originalRenderLocation(key);scheduleSave();};
locationAction.addEventListener("click",()=>scheduleSave());
window.addEventListener("pagehide",saveGame);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")saveGame();});


/* On-demand location information disclosure. */
const locationDetailsToggle=document.querySelector("#location-details-toggle");
const locationDetailsPanel=document.querySelector("#location-panel");
if(locationDetailsToggle&&locationDetailsPanel){
 locationDetailsToggle.addEventListener("click",()=>{
  const expanded=locationDetailsToggle.getAttribute("aria-expanded")==="true";
  locationDetailsToggle.setAttribute("aria-expanded",String(!expanded));
  locationDetailsPanel.hidden=expanded;
  locationDetailsToggle.querySelector(".details-toggle-icon").textContent=expanded?"＋":"−";
  locationDetailsToggle.querySelector("span:nth-child(2)").textContent=expanded?"Подробнее о месте":"Скрыть описание";
 });
}


/* City destinations and tavern actions. */
const cityPlaces={
 buyer:{kicker:"ТОРГОВЫЕ РЯДЫ",title:"Скупщик",description:"Скупщик осмотрит твои находки и предложит цену за каждый предмет. Выбери вещь из сумки, чтобы продать одну штуку или всю стопку.",actions:[]},
 merchant:{kicker:"ГОРОДСКАЯ ЛАВКА",title:"Продавец",description:"Выбери товар, чтобы сравнить снаряжение или узнать свойства вещи. Покупку нужно подтвердить.",actions:[]},
 tavern:{kicker:"ТЁПЛЫЙ ОЧАГ ЗЛАТОБОРА",title:"Таверна",description:"Здесь путники отдыхают после дороги, восстанавливают ману, обмениваются слухами и берут поручения у местных жителей.",actions:["mana","rumor","quest"]},
 home:{kicker:"ЛИЧНОЕ ЖИЛИЩЕ",title:"Дом",description:"Здесь безопасно. Сон на полу бесплатный. Кровать покупается один раз и сокращает отдых на два часа.",actions:["sleep"]}
};
const cityAdventure=document.querySelector("#city-adventures");
const adventuresAway=document.querySelector("#adventures-away");
const placeDetail=document.querySelector("#city-place-detail");
const placeGrid=document.querySelector(".city-place-grid");
const placeFeedback=document.querySelector("#place-feedback");
function showPlaceFeedback(message){
 placeFeedback.textContent=message;
 placeFeedback.hidden=false;
 window.actionMessage?.(placeFeedback);
}
function renderBuyerInventory(){
 const actions=document.querySelector("#place-actions");actions.replaceChildren();
 tradeActions(actions,"buyer");
 const heading=document.createElement("p");heading.className="buyer-inventory-heading";heading.textContent="ТВОИ ПРЕДМЕТЫ";actions.append(heading);
 const list=document.createElement("div");list.className="buyer-inventory-list";
 inventoryState.items.forEach((item,index)=>{
  if(!item)return;
  const button=document.createElement("button");button.type="button";button.className="buyer-item"+(buyerSelectedIndex===index?" is-selected":"");
  button.append(createItemTexture(item.id));
  const copy=document.createElement("span");copy.className="buyer-item-copy";
  const name=document.createElement("strong");name.textContent=item.name;
  const qty=document.createElement("small");qty.textContent="Количество: "+(item.quantity||1)+" шт.";
  copy.append(name,qty);button.append(copy);
  const price=document.createElement("b");price.className="buyer-item-price";price.textContent=Math.max(0,Math.round((item.value||0)*(1+getSkillLevel("trade")*.1)))+" ◈";button.append(price);
  button.addEventListener("click",()=>{buyerSelectedIndex=index;renderBuyerInventory();});
  list.append(button);
 });
 if(!list.children.length){const empty=document.createElement("p");empty.className="buyer-empty";empty.textContent="Сумка пока пуста. Найди что-нибудь в лесу — скупщик посмотрит.";actions.append(empty);}
 else actions.append(list);
 const selected=inventoryState.items[buyerSelectedIndex];
 if(selected){
  const detail=document.createElement("div");detail.className="buyer-selected-item";
  const title=document.createElement("strong");title.textContent=selected.name;
  const info=document.createElement("p");info.textContent="Цена за 1 шт.: "+Math.max(0,Math.round((selected.value||0)*(1+getSkillLevel("trade")*.1)))+" золота. В стопке: "+selected.quantity+" шт.";
  const buttons=document.createElement("div");buttons.className="buyer-sell-actions";
  const sellOne=document.createElement("button");sellOne.type="button";sellOne.className="place-action-button secondary";sellOne.textContent="Продать";
  sellOne.addEventListener("click",()=>sellBuyerItem(false));
  const sellAll=document.createElement("button");sellAll.type="button";sellAll.className="place-action-button";sellAll.textContent="Продать все";
  sellAll.addEventListener("click",()=>sellBuyerItem(true));
  buttons.append(sellOne,sellAll);detail.append(title,info,buttons);actions.append(detail);
 }
}
let buyerSelectedIndex=-1;
function sellBuyerItem(all,confirmed=false){
 const item=inventoryState.items[buyerSelectedIndex];if(!item||!cityReady())return;
 const unique=item.id==="charm"||item.id==="seal";
 if(!confirmed&&(unique||(all&&item.quantity>1))){
  return requestChoice({title:item.name,item:item.id,text:unique?"В тайнике второго такого предмета нет.":"Продать всю стопку из "+item.quantity+" шт.?",accept:"Продать",danger:true},
   ()=>{if(inventoryState.items[buyerSelectedIndex]===item)sellBuyerItem(all,true)});
 }
 const count=all?(item.quantity||1):1;
 const unitValue=Math.max(0,Math.round((item.value||0)*(1+getSkillLevel("trade")*.1)));
 const earned=count*unitValue;
 currentGold+=earned;
 if(count>=(item.quantity||1))inventoryState.items[buyerSelectedIndex]=null;
 else item.quantity-=count;
 updateGoldHud();saveGame();renderBuyerInventory();renderInventory();
 showPlaceFeedback("Продано: "+item.name+" × "+count+". +"+coinsText(earned)+".");
}
function renderTavernInvestigationSummary(actions){
 const investigation=window.AshesInvestigation;
 if(!investigation)return;
 const previous=actions.querySelector(".investigation-entry-note:not(.investigation-witnesses)");
 if(previous)previous.remove();
 const snapshot=investigation.getSnapshot();
 const panel=document.createElement("section");panel.className="investigation-entry-note";
 const heading=document.createElement("strong");heading.textContent="Записи о поместье";
 panel.append(heading);
 if(!snapshot.rumors.length){
  const empty=document.createElement("p");empty.textContent="Пока нет записанных сведений. Поговори с хозяином таверны.";panel.append(empty);panel.append(empty);
 }else{
  snapshot.rumors.forEach(rumor=>{
   const title=document.createElement("b");title.textContent=rumor.title;
   const description=document.createElement("p");description.textContent=rumor.description;
   const status=document.createElement("small");status.textContent=rumor.status==="confirmed"?"Подтверждено":rumor.status==="disproved"?"Опровергнуто":"Не проверено";
   panel.append(title,description,status);
  });
 }
 actions.append(panel);
}
function renderTavernWitnessButtons(actions){
 const investigation=window.AshesInvestigation;
 if(!investigation)return;
 const previous=actions.querySelector(".investigation-witnesses");
 if(previous)previous.remove();
 const snapshot=investigation.getSnapshot();
 if(!snapshot.dialogueFlags.tavern_estate_first_question)return;
 const panel=document.createElement("section");panel.className="investigation-witnesses investigation-entry-note";
 const heading=document.createElement("strong");heading.textContent="Посетители со своими историями";
 panel.append(heading);
 const witnesses=[
  {key:"old_timer",sourceId:"source-tavern-old-timer",rumorId:"rumor-family-left-voluntarily",name:"Старожил",source:"Старожил Златобора",sourceDescription:"Давно живёт в городе и помнит поместье жилым.",rumorTitle:"Семья покинула поместье добровольно",rumorDescription:"Старожил утверждает, что прежняя семья сама решила покинуть поместье и уехать из Златобора. Он не знает, куда именно они отправились.",dialogue:"«Я помню те времена. Дом не был заброшен — там горели окна, приезжали гости. А потом семья собралась и уехала. Насколько я знаю, никто их не выгонял. По крайней мере, так тогда говорили»."},
  {key:"former_worker",sourceId:"source-tavern-former-worker",rumorId:"rumor-family-forced-out",name:"Бывший работник",source:"Бывший работник поместья",sourceDescription:"Когда-то работал при прежних владельцах, но рассказывает неохотно.",rumorTitle:"Семью вынудили покинуть поместье",rumorDescription:"Бывший работник считает, что прежние владельцы не уехали по собственной воле. Он намекает на давление со стороны неизвестных людей, но пока не приводит доказательств.",dialogue:"«Добровольно? Не знаю, кто тебе это сказал. В последние месяцы в доме все ходили как в воду опущенные. Хозяева получали письма, после которых запирались в кабинете. А однажды нам велели больше не приходить. Я не стану утверждать, что их выгнали, но всё выглядело именно так»."},
  {key:"traveler",sourceId:"source-tavern-traveler",rumorId:"rumor-sealed-crates",name:"Путешественник",source:"Проезжий путешественник",sourceDescription:"Недавно прибыл в Златобор и собирает необычные истории о местах, через которые проходит.",rumorTitle:"История о запечатанных ящиках",rumorDescription:"Путешественник слышал, будто перед тем, как поместье опустело, оттуда ночью вывозили запечатанные ящики. Он не видел этого сам и не может назвать свидетеля.",dialogue:"«Я сам в Златоборе впервые, но на тракте слышал занятную историю. Будто перед отъездом из поместья ночью вывозили какие-то ящики, все запечатанные. Кто их грузил и что было внутри — никто толком не знает. Может, просто дорожная байка»."}
 ];
 witnesses.forEach(witness=>{
  const button=document.createElement("button");
  button.type="button";button.className="place-action-button secondary";
  const heard=snapshot.dialogueFlags["tavern_witness_"+witness.key]===true;
  button.textContent=heard?witness.name+" — уже поговорили":"Поговорить: "+witness.name;
  button.dataset.speaker=witness.sourceId;
  if(heard)button.textContent="Ещё раз · "+witness.name;
  button.addEventListener("click",()=>{
   const current=investigation.getSnapshot();
   if(current.dialogueFlags["tavern_witness_"+witness.key])return witnessTalk(witness);
   if(!investigation.setFlag("tavern_witness_"+witness.key,true))return window.TavernUI.show(witness.name,witness.sourceId,"Журнал недоступен. Сначала восстанови его из резервной копии.");
   investigation.addSource({id:witness.sourceId,title:witness.source,description:witness.sourceDescription});
   investigation.addRumor({id:witness.rumorId,title:witness.rumorTitle,description:witness.rumorDescription,sourceId:witness.sourceId,status:"unverified"});
   const oldRumor=current.rumors.find(item=>item.id==="rumor-family-left-voluntarily");
   const workerRumor=current.rumors.find(item=>item.id==="rumor-family-forced-out");
   const hasOld=witness.rumorId==="rumor-family-left-voluntarily"||!!oldRumor;
   const hasWorker=witness.rumorId==="rumor-family-forced-out"||!!workerRumor;
   if(hasOld&&hasWorker)investigation.addContradiction("rumor-family-left-voluntarily","rumor-family-forced-out","Два свидетеля по-разному описывают отъезд прежней семьи: добровольный отъезд или вынужденное изгнание.");
   renderTavernInvestigationSummary(actions);
   renderTavernWitnessButtons(actions);
   witnessTalk(witness);
  });
  button.prepend(witnessPortrait(witness.sourceId));
  panel.append(button);
 });
 actions.insertBefore(panel,actions.querySelector(".investigation-entry-note"));
}
function witnessPortrait(id){
 if(!["source-tavern-keeper","source-tavern-old-timer","source-tavern-former-worker","source-tavern-traveler"].includes(id))return null;
 const face=makeSprite("local-portrait");
 face.dataset.person=id;
 return face;
}
function createTavernInterior(){
 const scene=document.createElement("section");scene.className="tavern-interior";scene.setAttribute("aria-label","Зал таверны");
 const header=document.createElement("div");header.className="tavern-interior-heading";
 const label=document.createElement("span");label.textContent="ЗАЛ ТАВЕРНЫ";
 const mood=document.createElement("small");mood.textContent="Треск очага · гул голосов · запах древесного дыма";header.append(label,mood);
 const room=document.createElement("div");room.className="tavern-room-art";room.setAttribute("role","img");room.setAttribute("aria-label","Тёплый деревянный зал таверны с каменным очагом, стойкой и столами");
 const roomCaption=document.createElement("div");roomCaption.className="tavern-room-caption";roomCaption.textContent="У очага можно согреться и перевести дух. За соседними столами обсуждают новости Златобора.";
 window.AshesArt?.atmosphere(room,"tavern");
 const occupants=document.createElement("div");occupants.className="tavern-occupants";
 const people=[
  ["keeper","Хозяин таверны","За стойкой · знает городские истории"],
  ["old-timer","Старожил","У очага · помнит прежний Златобор"],
  ["former-worker","Бывший работник","У дальнего стола · не любит лишних вопросов"],
  ["traveler","Путешественник","У окна · собирает дорожные байки"]
 ];
 people.forEach(([person,name,detail])=>{
  const card=document.createElement("div");card.className="tavern-occupant";
  const mark=witnessPortrait("source-tavern-"+person);
  const copy=document.createElement("span");copy.className="tavern-occupant-copy";
  const title=document.createElement("strong");title.textContent=name;
  const note=document.createElement("small");note.textContent=detail;
  copy.append(title,note);card.append(mark,copy);occupants.append(card);
 });
 scene.append(header,room,roomCaption,occupants);return scene;
}
function openCityPlace(key){
 const place=cityPlaces[key];if(!place)return;
 placeGrid.closest(".city-place-grid").hidden=true;
 placeDetail.hidden=false;
 document.querySelector("#place-kicker").textContent=place.kicker;
 document.querySelector("#place-title").textContent=place.title;
 document.querySelector("#place-description").textContent=place.description;
 placeFeedback.hidden=true;placeFeedback.textContent="";
 const actions=document.querySelector("#place-actions");actions.replaceChildren();
 const previousTavernScene=placeDetail.querySelector(".tavern-interior");if(previousTavernScene)previousTavernScene.remove();
 window.TavernUI?.reset();
 if(key==="tavern")actions.before(createTavernInterior());
 if(key==="merchant"){renderShop(actions);return;}
 if(key==="buyer"){buyerSelectedIndex=-1;renderBuyerInventory();return;}
 if(key==="home"){renderHome();return;}
 if(key==="tavern"){
  const energyButton=document.createElement("button");
  energyButton.type="button";energyButton.id="tavern-energy-button";energyButton.className="place-action-button";
  energyButton.textContent="Восстановить энергию · 10 золота";
  energyButton.addEventListener("click",()=>{
   if(currentEnergy>=maximumEnergy){showPlaceFeedback("Энергия уже полностью восстановлена.");return;}
   if(currentGold<10){showPlaceFeedback("Не хватает золота. Для отдыха нужно 10 монет.");return;}
   currentGold-=10;currentEnergy=maximumEnergy;energyRegenProgressMinutes=0;updateGoldHud();updateEnergyHud();scheduleSave();
   showPlaceFeedback("Ты отдохнул у очага и полностью восстановил энергию. Потрачено 10 золота.");
  });
  const energyNote=document.createElement("small");energyNote.id="tavern-energy-note";energyNote.className="tavern-energy-note";
  const manaButton=document.createElement("button");
  manaButton.type="button";manaButton.className="place-action-button";manaButton.textContent="Восстановить ману";
  manaButton.addEventListener("click",()=>{
   if(currentMana>=maximumMana){showPlaceFeedback("Запас маны уже полностью восстановлен.");return;}
   currentMana=maximumMana;updateManaHud();scheduleSave();showPlaceFeedback("Ты отдохнул у очага. Запас маны полностью восстановлен.");
  });
  const rumorButton=document.createElement("button");
  rumorButton.id="innkeeper";
  rumorButton.type="button";rumorButton.className="place-action-button secondary";
  const keeperFlags=window.AshesInvestigation?.getSnapshot().dialogueFlags;
  rumorButton.textContent=keeperFlags?.tavern_keeper_greeted&&!keeperFlags.tavern_estate_first_question
   ?"Расспросить о старом поместье":"Поговорить с хозяином таверны";
  const speak=(line,next)=>window.TavernUI.show("Хозяин таверны","source-tavern-keeper",line,next,next?[]:[
   ["Что мне делать дальше?",()=>{refreshOrders();window.TavernUI.show("Хозяин таверны","source-tavern-keeper",journalHint());}],
   ["Посмотреть поручения",()=>{
    document.getElementById("talk").close();
    const board=document.querySelector(".inn-board");board.open=true;renderOrders();
    window.requestAnimationFrame(()=>board.scrollIntoView({block:"start"}));
   }]
  ]);
  rumorButton.addEventListener("click",()=>{
   const investigation=window.AshesInvestigation;
   if(!investigation){showPlaceFeedback("Сейчас не удаётся открыть записи расследования. Попробуй позже.");return;}
   const flags=investigation.getSnapshot().dialogueFlags||{};
   if(!flags.tavern_keeper_greeted){
    if(!investigation.setFlag("tavern_keeper_greeted",true))return speak("Журнал недоступен. Сначала восстанови его из резервной копии.");
    investigation.addSource({id:"source-tavern-keeper",title:"Хозяин таверны",description:"Давно живёт в Златоборе, знает городские истории и собирает рассказы старожилов. Его сведения требуют проверки."});
    rumorButton.textContent="Расспросить о старом поместье";
    speak("Хозяин вытирает кружку и приветливо кивает. «Добро пожаловать в Златобор. Дорога нынче неспокойная. Если задержишься, у моего очага услышишь немало городских историй». За разговором он вскользь упоминает старое поместье на окраине.",rumorButton);
    return;
   }
   if(!flags.tavern_estate_first_question){
    if(!investigation.setFlag("tavern_estate_first_question",true))return speak("Журнал недоступен. Сначала восстанови его из резервной копии.");
    investigation.addRumor({id:"rumor-estate-prominent-family",title:"Прежняя влиятельная семья",description:"По словам хозяина таверны, когда-то в старом поместье жила влиятельная семья, имевшая вес в делах Златобора. Почему дом опустел, хозяин пока не знает. Сведения основаны на городских рассказах и не подтверждены.",sourceId:"source-tavern-keeper",status:"unverified"});
    renderTavernInvestigationSummary(actions);renderTavernWitnessButtons(actions);rumorButton.textContent="Продолжить разговор";
    speak("«Поместье? Да, прежде там жила влиятельная семья. Не простые люди — к их слову прислушивались в городе. А потом дом опустел. Что именно случилось, я тебе сейчас не скажу: одни говорят одно, другие — совсем другое». Сведения записаны для дальнейшей проверки.",rumorButton);
    return;
   }
   if(completedOrder("inn-estate"))return speak("«Приказ и печать у родных. Теперь они знают, почему семье пришлось уехать»."); 
   speak("«В руинах стоял караул. Поищи там бумаги, а ящики могли утащить гремлины. Возьми поручение „Ночной обоз“ и принеси мне доказательства».");
  });
  actions.append(energyButton,energyNote,manaButton,rumorButton);
  const jobs=document.createElement("details");jobs.className="inn-board";
  const label=document.createElement("summary");label.textContent="Поручения хозяина";
  const list=document.createElement("div");list.id="inn-orders";
  jobs.append(label,list);actions.append(jobs);
  jobs.addEventListener("toggle",()=>{if(jobs.open)renderOrders()});
  const kitchen=document.createElement("details");kitchen.className="inn-board";
  const title=document.createElement("summary");title.textContent="Кухня и настои";
  const recipesPanel=document.createElement("div");recipesPanel.id="recipes";recipesPanel.className="journey-list";
  kitchen.append(title,recipesPanel);actions.append(kitchen);renderRecipes();
  renderTavernInvestigationSummary(actions);
  renderTavernWitnessButtons(actions);
  updateEnergyHud();
 }
}
function renderAdventuresLocation(){
 const inCity=worldState.current==="city";
 const inForest=worldState.current==="forest";
 cityAdventure.hidden=!inCity;
 document.querySelector("#forest-adventures").hidden=!inForest;
 adventuresAway.hidden=inCity||inForest;
 if(!adventuresAway.hidden)renderPassage();
 if(inCity){renderOrders();refreshShop();renderRecipes();renderStorage();if(!placeDetail.hidden&&document.querySelector("#talk-buyer"))renderBuyerInventory();}
 document.querySelector("#adventure-location-name").textContent=worldLocations[worldState.current].title;
 if(!inCity){placeDetail.hidden=true;placeGrid.hidden=false;}
 updateForestStatus();
}
document.querySelectorAll("[data-city-place]").forEach(button=>button.addEventListener("click",()=>openCityPlace(button.dataset.cityPlace)));
document.querySelector("#place-back-button").addEventListener("click",()=>{
 placeDetail.hidden=true;placeGrid.hidden=false;placeFeedback.hidden=true;
});

/* Inventory state and UI. Empty slots are intentional until items are added to the game. */

const equipmentLabels={helmet:"Шлем",chest:"Нагрудник",pants:"Штаны",boots:"Сапоги",weapon:"Оружие",amulet1:"Амулет I",amulet2:"Амулет II",backpack:"Рюкзак"};
const raceWeaponHints={human:"Меч · лук",elf:"Лук · посох",dwarf:"Молот · топор",orc:"Топор · меч","dark-elf":"Клинки · посох",demonkin:"Клинок · посох"};
function getInventoryCapacity(){
 const backpack=inventoryState.equipment.backpack;
 return backpack&&Number.isInteger(backpack.capacity)?Math.max(10,Math.min(50,backpack.capacity)):10;
}
function inventoryPage(gear){
 document.querySelector("#bag-page").hidden=gear;
 document.querySelector("#gear-page").hidden=!gear;
 document.querySelector("#bag-tab").setAttribute("aria-pressed",String(!gear));
 document.querySelector("#gear-tab").setAttribute("aria-pressed",String(gear));
 document.querySelector("#item-inspection").hidden=true;
}
for(const [id,gear] of [["#bag-tab",false],["#gear-tab",true]]){
 document.querySelector(id).addEventListener("click",()=>{
  inventoryState.selected=null;
  inventoryPage(gear);
  renderInventory();
 });
}
function renderInventory(){
 const raceKey=Object.prototype.hasOwnProperty.call(races,selectedRace)?selectedRace:"human";
 const race=races[raceKey];
 document.querySelector("#inventory-character-race").textContent=race.name;
 document.querySelector("#loadout-stats").textContent="Защита "+gearDefense()+" · Урон оружия +"+(inventoryState.equipment.weapon?.damage||0);
 document.querySelector("#screen-inventory").dataset.race=raceKey;
 document.querySelector(".figure").setAttribute("aria-label",race.name+" во весь рост");
 document.querySelector("#inventory-character-name").textContent=document.querySelector("#hero-display-name").textContent||"Путник";
 document.querySelector("#weapon-slot-hint").textContent=raceWeaponHints[raceKey]||"Оружие этой расы";
 const capacity=getInventoryCapacity();
 document.querySelector("#empty-bag").hidden=inventoryState.items.slice(0,capacity).some(Boolean);
 const slots=document.querySelector("#inventory-slots");
 slots.replaceChildren();
 for(let index=0;index<capacity;index++){
  const item=inventoryState.items[index]||null;
  const button=document.createElement("button");
  button.type="button";button.className="inventory-slot"+(item?" has-item":"")+(inventoryState.selected==="bag:"+index?" is-selected":"");
  button.dataset.bagIndex=String(index);
  button.setAttribute("aria-label",item?("Ячейка "+(index+1)+": "+item.name):("Пустая ячейка "+(index+1)));
  const number=document.createElement("span");number.className="inventory-slot-number";number.textContent=String(index+1);
  const symbol=document.createElement("span");symbol.className="inventory-slot-symbol";
  if(item)symbol.append(createItemTexture(item.id));else symbol.textContent="＋";
  button.append(number,symbol);
  if(item&&item.quantity>1){const quantity=document.createElement("span");quantity.className="inventory-stack-count";quantity.textContent=String(item.quantity);button.append(quantity);}
  button.addEventListener("click",()=>inspectInventorySlot("bag:"+index));
  slots.append(button);
 }
 document.querySelector("#inventory-count").textContent=inventoryState.items.slice(0,capacity).filter(Boolean).length+" / "+capacity;
 document.querySelector("#bag-capacity").textContent=capacity+" ячеек";
 document.querySelectorAll("[data-equipment-slot]").forEach(button=>{
  const key=button.dataset.equipmentSlot;
  const item=inventoryState.equipment[key];
  window.Atlas?.equipment(button,item?createItemTexture(item.id):null);
  button.classList.toggle("has-item",Boolean(item));
  button.classList.toggle("is-selected",inventoryState.selected==="equipment:"+key);
  button.querySelector(".equipment-slot-state").textContent=item?item.name:"Пусто";
  button.setAttribute("aria-label",equipmentLabels[key]+(item?": "+item.name:": пусто"));
 });
}
function inspectInventorySlot(reference){
 inventoryState.selected=reference;
 const isEquipment=reference.startsWith("equipment:");
 const key=isEquipment?reference.slice(10):reference.slice(4);
 const item=isEquipment?inventoryState.equipment[key]:inventoryState.items[Number(key)];
 const title=document.querySelector("#inspection-title");
 const description=document.querySelector("#inspection-description");
 const kicker=document.querySelector("#inspection-kicker");
 const icon=document.querySelector("#inspection-icon");
 const panel=document.querySelector("#item-inspection");
 inventoryPage(isEquipment);
 panel.hidden=false;
 panel.classList.toggle("has-item",Boolean(item));
 if(item){
  kicker.textContent=isEquipment?"ЭКИПИРОВКА":"ПРЕДМЕТ В СУМКЕ";
  title.textContent=(item.name||"Неизвестный предмет")+(item.quantity>1?" × "+item.quantity:"");
  description.textContent=(item.description||"Выбери действие с предметом в сумке.")+(item.quantity>1?" В стопке: "+item.quantity+" шт.":"");
  const comparison=isEquipment?"":gearComparison(item);
  if(comparison&&comparison!==item.description)description.textContent=comparison+". "+description.textContent;
  icon.replaceChildren(createItemTexture(item.id));
 }else{
  kicker.textContent=isEquipment?"СЛОТ ЭКИПИРОВКИ":"ЯЧЕЙКА СУМКИ";
  title.textContent=isEquipment?equipmentLabels[key]:"Ячейка "+(Number(key)+1);
  description.textContent=isEquipment?"Выбери вещь в сумке и нажми «Снарядить». Броню продают в Златоборе, амулеты спрятаны в тайниках.":"Эта ячейка пуста. Найденные предметы будут появляться здесь.";
  if(isEquipment&&window.Atlas)icon.replaceChildren(window.Atlas.glyph(key==="backpack"?"inventory":key));
  else icon.textContent="＋";
 }
 const actions=document.querySelector("#inspection-actions");
 actions.replaceChildren();
 if(isEquipment&&item){
  actionRow(actions,"Снять",()=>changeGear(null,key,true));
 }else if(item){
  const slot=item.race&&item.damage?"weapon":supplies[item.id]?.slot;
  if(slot){
   const wrong=item.race&&item.race!==selectedRace;
   const button=actionRow(actions,wrong?"Для другой расы":"Снарядить · "+equipmentLabels[slot],()=>changeGear(Number(key),slot));
   button.disabled=!!wrong;
  }
  if(["remedy","stew","focus"].includes(item.id)){
   const block=item.id==="remedy"&&diseaseRemainingMs<=0?"Нет недуга":item.id==="focus"&&journey.focus?"Отвар уже действует":item.id==="stew"&&currentEnergy>=maximumEnergy?"Энергия полная":"";
   actionRow(actions,block||"Использовать",()=>useProvision(Number(key))).disabled=!!block;
  }
  if(item.combatHeal>0){
   const heal=actionRow(actions,currentHealth>=maximumHealth?"Здоровье полное":"Использовать · +"+Math.min(maximumHealth-currentHealth,item.combatHeal)+" здоровья",()=>{
    if(currentHealth>=maximumHealth||inventoryState.items[key]!==item||activeEnemy)return;
    if(--item.quantity<=0)inventoryState.items[key]=null;
    currentHealth=Math.min(maximumHealth,currentHealth+item.combatHeal);
    updateHealthHud();inspectInventorySlot(reference);scheduleSave();
   });
   heal.disabled=currentHealth>=maximumHealth;
  }
 }
 renderInventory();
 if(!document.querySelector("#screen-inventory").hidden&&panel.scrollIntoView){
  panel.focus({preventScroll:true});
  panel.scrollIntoView({block:"nearest",behavior:"instant"});
 }
}
document.querySelectorAll("[data-equipment-slot]").forEach(button=>button.addEventListener("click",()=>inspectInventorySlot("equipment:"+button.dataset.equipmentSlot)));
renderInventory();


/* First forest zone: gathering, rare encounters, simple turn-based combat. */
const forestItems={
 ...supplies,
 herb:{name:"Лесная трава",icon:"♧",value:2,maxStack:20,description:"Обычная трава из Дремучего леса. Хозяин таверны приготовит настой из двух трав и ягоды."},
 berries:{name:"Лесные ягоды",icon:"●",value:1,maxStack:20,combatHeal:1,description:"Горсть кислых ягод. Ягоды восстанавливают 1 единицу здоровья."},
 eggs:{name:"Птичьи яйца",icon:"◉",value:3,maxStack:16,description:"Несколько найденных птичьих яиц. Скупщик заплатит за них совсем немного."},
 scrap:{name:"Лесной хлам",icon:"⌁",value:1,maxStack:20,description:"Сломанная ветка, камешек и прочий бесполезный на вид мусор. Можно продать скупщику."},
 gremlinJunk:{name:"Ржавая безделушка",icon:"⚙",value:2,maxStack:12,description:"Грязная металлическая безделушка, найденная после схватки с гремлином. Почти ничего не стоит."},
 ratJunk:{name:"Грязный обрывок",icon:"⌁",value:1,maxStack:20,description:"Непонятный грязный обрывок. Скупщик даст за него пару медяков."},
 enchantedShard:{name:"Осколок чар",icon:"✧",value:12,maxStack:5,description:"Тёплый на ощупь осколок древнего зачарования. Торговцы ценят его выше обычных находок."},
 thornCore:{name:"Сердцевина шипокорня",icon:"❖",value:9,maxStack:8,description:"Плотный узел древесной плоти, пропитанный лесной магией. Скупщик платит за неё 9 золота до надбавок."},
 weaponHuman:{name:"Затупленный короткий меч",icon:"†",value:5,maxStack:1,damage:1,race:"human",description:"Самый простой человеческий клинок. Лезвие затупилось, а рукоять обмотана старой кожей, но он всё же лучше голых кулаков."},
 weaponElf:{name:"Старый охотничий лук",icon:"⌒",value:5,maxStack:1,damage:1,race:"elf",description:"Лёгкий эльфийский лук с потёртой тетивой. Не отличается силой, зато создан для ловких рук."},
 weaponDwarf:{name:"Потрёпанный кузнечный молот",icon:"⚒",value:5,maxStack:1,damage:1,race:"dwarf",description:"Небольшой дворфийский молот с расколотой рукоятью. Для настоящего мастера это почти хлам, но в бою пригодится."},
 weaponOrc:{name:"Зазубренный орочий топор",icon:"⚔",value:5,maxStack:1,damage:1,race:"orc",description:"Грубый топор с неровным лезвием. Орочье оружие неказисто, но всё ещё опаснее кулаков."},
 weaponDarkElf:{name:"Тусклый сумрачный клинок",icon:"†",value:5,maxStack:1,damage:1,race:"dark-elf",description:"Узкий клинок тёмных эльфов, утративший прежний блеск. Лёгкий и простой в обращении."},
 weaponDemonkin:{name:"Обугленный демонический клинок",icon:"†",value:5,maxStack:1,damage:1,race:"demonkin",description:"Короткий клинок с почерневшей кромкой. Его сила почти угасла, но демоническая сталь ещё держит удар."}
};
const raceStarterWeapons={human:"weaponHuman",elf:"weaponElf",dwarf:"weaponDwarf",orc:"weaponOrc","dark-elf":"weaponDarkElf",demonkin:"weaponDemonkin"};
function makeSprite(classes){
 const sprite=document.createElement("span");
 sprite.className=classes;
 sprite.setAttribute("aria-hidden","true");
 return sprite;
}
function createItemTexture(itemId){
 if(Object.hasOwn(supplies,itemId)&&window.Atlas){
  const icon=window.Atlas.glyph(supplies[itemId].glyph||supplies[itemId].slot);
  icon.classList.add("supply-icon");return icon;
 }
 const sprite=makeSprite("item-texture loot");
 sprite.dataset.item=Object.hasOwn(itemStackLimits,itemId)||itemId==="keykeeperKey"?itemId:"scrap";
 return sprite;
}
function createCreatureTexture(kind){
 const sprite=makeSprite("combat-portrait-svg foe");
 sprite.dataset.foe=kind;
 return sprite;
}
function createHeroCombatPortrait(){
 const sprite=makeSprite("combat-portrait-svg likeness");
 sprite.dataset.face=selectedRace||"human";
 return sprite;
}
let activeEnemy=null;
let combatRound=1;
let hiddenTurns=0;
let combatFinished=false;
let combatReturnFocus=null;
function addForestItem(itemKey,amount=1){
 const item=forestItems[itemKey];if(!item)return 0;
 const max=itemStackLimits[itemKey]||item.maxStack||1;
 const capacity=getInventoryCapacity();
 let remaining=Math.max(0,Math.floor(amount)),added=0;
 for(let index=0;index<capacity&&remaining;index++){
  const stack=inventoryState.items[index];
  if(stack&&stack.id===itemKey&&stack.quantity<max){
   const count=Math.min(remaining,max-stack.quantity);stack.quantity+=count;remaining-=count;added+=count;
  }
 }
 while(remaining>0){
  let index=-1;
  for(let candidate=0;candidate<capacity;candidate++){
   if(!inventoryState.items[candidate]){index=candidate;break;}
  }
  if(index<0)break;
  const count=Math.min(remaining,max);
  inventoryState.items[index]={...item,id:itemKey,quantity:count,maxStack:max};
  remaining-=count;added+=count;
 }
 if(added)renderInventory();
 return added;
}
function updateForestStatus(){
 const xp=document.querySelector("#forest-xp-value");
 const disease=document.querySelector("#forest-disease-state");
 if(xp)xp.textContent=experiencePoints+" опыта";
 if(disease)disease.textContent=diseaseRemainingMs>0?"Недуг: "+Math.ceil(diseaseRemainingMs/1000)+" сек.":"Здоров";
 const condition=document.querySelector("#combat-condition");
 if(condition){condition.hidden=diseaseRemainingMs<=0;condition.textContent=diseaseRemainingMs>0?"Недуг ослабляет твои атаки и усиливает врагов. Осталось "+Math.ceil(diseaseRemainingMs/1000)+" сек.":"";}
}
function setForestFeedback(message){
 const el=document.querySelector("#forest-feedback");
 if(el){el.textContent=message;window.actionMessage?.(el);}
}
function forestOdds(minutes){
 const period=getTimePeriod(minutes);
 return {keeper:worldState.keykeeperKeyFound?0:.10,stalker:.06,
  common:period==="Ночь" ? .24 : period==="День" ? .08 : .14};
}
function showForestRisk(){
 // Each roll happens only if the previous encounter did not trigger.
 const risk=duration=>{
  const {keeper,stalker,common}=forestOdds(gameTimeMinutes+duration);
  return Math.round(100*(1-(1-keeper)*(1-stalker)*(1-common)));
 };
 document.querySelector("#forest-risk").textContent="Риск встречи при сборе · "+risk(10)+"%";
 document.querySelector("#forest-risk-detail").textContent="Сбор · 10 мин. Осмотр · 15 мин, риск "+risk(15)+"%. Каждое действие стоит 5 энергии. Ночью враги бьют сильнее.";
}
function maybeForestEncounter(){
 const {keeper,stalker,common}=forestOdds(gameTimeMinutes);
 if(keeper&&Math.random()<keeper){startForestCombat("keykeeper");return true;}
 if(Math.random()<stalker){startForestCombat("thornStalker");return true;}
 if(Math.random()<common){startForestCombat(Math.random()<0.62?"gremlin":"rat");return true;}
 return false;
}
function triggerForestRandomEvent(){
 const kind=drawEvent();
 if(!kind)return false;
 if(kind!=="merchant"&&kind!=="chest")return resolveEvent(kind);
 const find=document.querySelector("#last-find");
 const prefix=find.hidden?"":find.textContent+"\n\n";
 if(kind==="merchant"){
  const price=8;
  const issue=currentGold<price?"Не хватает монет: "+(price-currentGold):!bagFits("enchantedShard")?"Нет места в сумке":"";
  requestChoice({title:"Странствующий торговец",text:prefix+"«Путник, купишь осколок чар?»\nУ тебя "+coinsText(currentGold)+".",item:"enchantedShard",accept:"Купить · "+coinsText(price),issue,decline:"Уйти"},()=>{
   if(currentGold<price||!addForestItem("enchantedShard",1))return setForestFeedback("Сделка отменена. Проверь золото и место в сумке.");
   currentGold-=price;updateGoldHud();saveGame();
   setForestFeedback("Получен осколок чар. Осталось "+coinsText(currentGold)+".");
  },()=>setForestFeedback("Торговец растворился среди деревьев."));
 }else{
  requestChoice({title:"Зачарованный сундук",text:prefix+"В корнях поваленного дерева что-то мерцает.",accept:"Открыть сундук",decline:"Пройти мимо"},
   openForestChest,()=>setForestFeedback("Ты оставил сундук нетронутым."));
 }
 return true;
}
function openForestChest(){
 if(Math.random()<0.65){
  if(addForestItem("enchantedShard",1))setForestFeedback("Сундук открылся с тихим звоном. Внутри лежал осколок чар!");
  else{currentGold+=6;updateGoldHud();setForestFeedback("Осколок не поместился в сумку. Ты забрал 6 золотых из сундука.");}
 }else{
  const coins=5+Math.floor(Math.random()*8);currentGold+=coins;updateGoldHud();
  setForestFeedback("В сундуке оказалось "+coins+" золотых монет!");
 }
 scheduleSave();return true;
}
// One deadline for every search. Real time continues while Safari is asleep.
const SEARCH_DELAY=5000;
let searchReadyAt=0,searchTimer;
const searchButtons=document.querySelectorAll("[data-gather],#forest-scout-button");
function refreshSearch(){
 window.clearTimeout(searchTimer);
 const left=searchReadyAt-Date.now();
 const waiting=left>0&&left<=SEARCH_DELAY;
 if(!waiting)searchReadyAt=0;
 searchButtons.forEach(button=>button.disabled=waiting);
 const meter=document.querySelector("#search-rest progress");
 meter.hidden=!waiting;
 meter.max=SEARCH_DELAY;
 meter.value=waiting?SEARCH_DELAY-left:SEARCH_DELAY;
 document.querySelector("#search-time").textContent=waiting?"До поиска "+Math.ceil(left/1000)+" с":"Поиск · 5 энергии · отдых 5 с";
 if(waiting)searchTimer=window.setTimeout(refreshSearch,(left-1)%1000+1);
 return waiting;
}
function startSearchRest(){
 searchReadyAt=Date.now()+SEARCH_DELAY;
 refreshSearch();
}
window.addEventListener("pageshow",refreshSearch);
document.addEventListener("visibilitychange",refreshSearch);
function gatherForest(itemKey){
 if(refreshSearch())return;
 if(worldState.current!=="forest"||document.querySelector("#combat-overlay").hidden===false)return;
 if(currentEnergy<ENERGY_ACTION_COST){spendEnergy(ENERGY_ACTION_COST,"forest");return;}
 const amount=1+(Math.random()<Math.min(.7,.24+getSkillLevel("gather")*.05+(journey.drills.pick?0.08:0))?1:0);
 const added=addForestItem(itemKey,amount);
 if(!added){setForestFeedback("В сумке нет свободного места. Освободи ячейку, прежде чем собирать находки.");return;}
 if(!spendEnergy(ENERGY_ACTION_COST,"forest"))return;
 startSearchRest();
 advanceGameTime(10);
 window.AshesArt?.burst(document.querySelector('[data-gather="'+itemKey+'"]'),"gather");
 const find=document.querySelector("#last-find");
 find.hidden=false;
 find.textContent=forestItems[itemKey].name+" × "+added+" · −"+ENERGY_ACTION_COST+" энергии · 10 мин";
 scheduleSave();
 setForestFeedback("Находка в сумке.");
 if(!maybeForestEncounter())triggerForestRandomEvent();
}
document.querySelectorAll("[data-gather]").forEach(button=>button.querySelector(".gather-icon").replaceChildren(createItemTexture(button.dataset.gather)));
document.querySelectorAll("[data-gather]").forEach(button=>button.addEventListener("click",()=>gatherForest(button.dataset.gather)));
document.querySelector("#forest-scout-button").addEventListener("click",()=>{
 if(worldState.current!=="forest"||!document.querySelector("#combat-overlay").hidden)return;
 if(refreshSearch()||!spendEnergy(ENERGY_ACTION_COST,"forest"))return;
 startSearchRest();
 document.querySelector("#last-find").hidden=true;
 advanceGameTime(15);
 const patrolled=markPatrol("scout");
 if(maybeForestEncounter()||triggerForestRandomEvent())return;
 const finds=["Ты замечаешь следы мелких лап, но никого не встречаешь.","Ветер шевелит ветви. В чаще пока спокойно.","Среди деревьев мелькает тень, но существо быстро скрывается.","Ты находишь примятую траву и старые следы."];
 setForestFeedback(finds[Math.floor(Math.random()*finds.length)]+(patrolled?" Дозор завершён. Вернись в таверну.":""));
});
function playCombatEffect(target,type,label,style=type){
 const art=document.querySelector(target);if(!art)return;
 if(type==="hit"||type==="defeat"||type==="heal")window.AshesArt?.burst(art,style);
 const className="combat-"+type;
 art.classList.remove("combat-hit","combat-dodge","combat-enter","combat-defeat","combat-hide");
 void art.offsetWidth;art.classList.add(className);
 window.setTimeout(()=>art.classList.remove(className),720);
 if(label){const float=document.createElement("span");float.className="combat-float "+(type==="hit"?"damage":type==="heal"?"heal":"miss");float.textContent=label;art.append(float);window.setTimeout(()=>float.remove(),850);}
}
function playPanelImpact(){const panel=document.querySelector(".combat-panel");if(!panel)return;panel.classList.remove("combat-impact");void panel.offsetWidth;panel.classList.add("combat-impact");window.setTimeout(()=>panel.classList.remove("combat-impact"),430);}
function startForestCombat(kind,resume=null){
 const templates={
  warden:{name:"Пепельный страж",maxHp:28,damageMin:3,damageMax:5,xp:22,dropChance:1,drop:"enchantedShard",attackVerb:"каменной лапой"},
  gremlin:{name:"Гремлин",icon:"♟",maxHp:12,damageMin:2,damageMax:4,xp:4,dropChance:.18,drop:"gremlinJunk",attackVerb:"обычным размашистым ударом"},
  keykeeper:{name:"Гремлин-ключник",icon:"♜",maxHp:18,damageMin:2,damageMax:4,damageMultiplier:1.35,xp:8,dropChance:.18,drop:"gremlinJunk",attackVerb:"подготовленным тяжёлым ударом",prepareMessage:"Гремлин-ключник отступает на шаг и собирается с силами. Он не атакует в этот ход."},
  thornStalker:{name:"Шипастый лазутчик",icon:"♣",maxHp:15,damageMin:2,damageMax:5,damageMultiplier:1.1,xp:6,dropChance:.42,drop:"thornCore",attackVerb:"резким шипастым наскоком"},
  rat:{name:"Крыса",icon:"🐀",maxHp:3,damageMin:1,damageMax:2,xp:1,dropChance:.08,drop:"ratJunk",attackVerb:"быстрым укусом"}
 };
 if(kind==="warden"&&(worldState.current!=="ruins"||journey.warden))return;
 if(typeof kind!=="string"||!Object.hasOwn(templates,kind))return;
 if(resume&&(!Number.isInteger(resume.hp)||resume.hp<1||resume.hp>templates[kind].maxHp))return;
 const nightBoosted=resume?resume.nightBoosted===true:getTimePeriod()==="Ночь";
 activeEnemy={...templates[kind],kind,hp:templates[kind].maxHp,damageMultiplier:(templates[kind].damageMultiplier||1)*(nightBoosted?1.15:1),nightBoosted,enemyActionCount:0,intent:"attack"};
 if(kind==="keykeeper")activeEnemy.intent="prepare";
 combatRound=1;hiddenTurns=0;combatFinished=false;
 if(resume){
  activeEnemy.hp=resume.hp;
  if(kind==="keykeeper"&&resume.intent==="attack")activeEnemy.intent="attack";
  if(Number.isSafeInteger(resume.enemyActionCount))activeEnemy.enemyActionCount=Math.max(0,resume.enemyActionCount);
  if(Number.isSafeInteger(resume.round))combatRound=Math.max(1,resume.round);
  if(Number.isInteger(resume.hiddenTurns))hiddenTurns=Math.max(0,Math.min(2,resume.hiddenTurns));
 }
 setEnemyIntent(activeEnemy.intent,resume?.intentKnown);
 combatReturnFocus=document.activeElement instanceof HTMLElement?document.activeElement:null;
 const combatOverlay=document.querySelector("#combat-overlay"),gameShell=document.querySelector(".game-shell");
 combatOverlay.dataset.result="";
 combatOverlay.hidden=false;
 combatOverlay.scrollTop=0;
 document.querySelector("#enemy-intent").hidden=false;
 document.querySelector("#combat-hud-toggle span").textContent="⌄";
 gameShell.classList.add("combat-active");gameShell.setAttribute("aria-hidden","true");
 document.body.classList.add("combat-screen-open");
 document.querySelector("#combat-hud-details").hidden=true;
 document.querySelector("#combat-hud-toggle").setAttribute("aria-expanded","false");
 updateCombatHud();
 window.requestAnimationFrame(()=>document.querySelector("#combat-actions [data-combat-action]:not(:disabled), #combat-finish:not([hidden])")?.focus({preventScroll:true}));
 document.querySelector("#combat-title").textContent=worldLocations[worldState.current].title;
 playCombatEffect("#enemy-art","enter");
 document.querySelector("#enemy-name").textContent=activeEnemy.name;
 document.querySelector("#enemy-art").replaceChildren(createCreatureTexture(kind));
 const playerArt=document.querySelector(".player-combatant .combatant-art");
 if(playerArt)playerArt.replaceChildren(createHeroCombatPortrait());
 document.querySelector("#combat-player-name").textContent=document.querySelector("#hero-display-name").textContent||"Путник";
 const find=document.querySelector("#last-find");
 const found=!resume&&worldState.current==="forest"&&!find.hidden?find.textContent+" · ":"";
 combatLog(found+(resume?"Бой продолжается. ":"")+"Ход · "+ENERGY_COMBAT_COST+" энергии."+(nightBoosted?" Ночью враг сильнее.":""));
 document.querySelector("#combat-actions").hidden=false;
 document.querySelector("#combat-items-panel").hidden=true;
 document.querySelector("#combat-items-toggle").hidden=false;
 document.querySelector("#combat-items-toggle").setAttribute("aria-expanded","false");
 renderCombatAbilities();
 updateEnergyHud();
 renderCombatItems();
 document.querySelector("#combat-round").textContent="ХОД "+combatRound;
 renderCombatVitals();updateForestStatus();if(!resume)saveGame();
}
function renderCombatVitals(){
 if(!activeEnemy)return;
 if(activeEnemy.kind==="warden"){
  document.querySelector("#enemy-name").textContent="Пепельный страж · "+(activeEnemy.hp<=14?"Ярость ×1,5":"Дозор")+(journey.solved?" · урон +2":"");
 }
 document.querySelector(".combatants").dataset.stealth=String(hiddenTurns>0);
 document.querySelector(".combatants").dataset.wounded=String(currentHealth<=maximumHealth*.3);
 for(const action of ["normal","strong"]){
  const stats=attackStats(action,true);
  const note=document.querySelector('[data-combat-action="'+action+'"] small');
  note.textContent=Math.round(stats.chance*100)+"% · "+stats.damage(0)+"–"+stats.damage(2)+" урона";
 }
 document.querySelector("#enemy-health-fill").style.width=(activeEnemy.hp/activeEnemy.maxHp*100)+"%";
 document.querySelector("#enemy-health-text").textContent=activeEnemy.hp+" / "+activeEnemy.maxHp+" HP";
 document.querySelector("#player-health-fill").style.width=(currentHealth/maximumHealth*100)+"%";
 document.querySelector("#player-health-text").textContent=currentHealth+" / "+maximumHealth+" HP";
 updateCombatHud();
}
function updateCombatHud(){
 const set=(id,value)=>{const el=document.querySelector("#"+id);if(el)el.textContent=value;};
 const fill=(id,value,max)=>{const el=document.querySelector("#"+id);if(el)el.style.width=(max>0?Math.max(0,Math.min(100,value/max*100)):0)+"%";};
 set("combat-hud-health-value",currentHealth+" / "+maximumHealth);fill("combat-hud-health-fill",currentHealth,maximumHealth);
 set("combat-hud-mana-value",currentMana+" / "+maximumMana);fill("combat-hud-mana-fill",currentMana,maximumMana);
 set("combat-hud-energy-value",currentEnergy+" / "+maximumEnergy);fill("combat-hud-energy-fill",currentEnergy,maximumEnergy);
 set("combat-hud-level",String(characterLevel));set("combat-hud-xp",experiencePoints+" XP");set("combat-hud-gold",String(currentGold));
 const conditions=[];if(diseaseRemainingMs>0)conditions.push("Недуг");if(hiddenTurns>0)conditions.push("Скрытность · "+hiddenTurns);
 set("combat-hud-condition",conditions.length?conditions.join(" · "):"Нет особых эффектов");
}
function combatLog(message){
 const log=document.querySelector("#combat-log");
 log.textContent=message;
 log.scrollTop=0;
}
function setEnemyIntent(intent,known){
 if(!activeEnemy)return;
 activeEnemy.intent=intent;
 activeEnemy.intentKnown=typeof known==="boolean"?known:Math.random()<.55;
 const label={
  rat:"Подбирается для быстрого укуса",
  gremlin:"Замахивается для удара",
  keykeeper:intent==="prepare"?"Собирается с силами":"Готовит тяжёлый удар",
  thornStalker:"Готовит шипастый наскок"
 };
 const element=document.querySelector("#enemy-intent");if(!element)return;
 element.dataset.intent=activeEnemy.intentKnown?intent:"unknown";
 document.querySelector(".combatants").dataset.threat=element.dataset.intent;
 element.textContent=activeEnemy.intentKnown?"Враг · "+(label[activeEnemy.kind]||"Готовится атаковать"):"Намерение неясно";
}
function advanceEnemyIntent(){
 if(!activeEnemy)return;
 activeEnemy.enemyActionCount=(activeEnemy.enemyActionCount||0)+1;
 if(activeEnemy.kind==="keykeeper"){
  setEnemyIntent(activeEnemy.intent==="prepare"?"attack":"prepare");
 }else{
  setEnemyIntent("attack");
 }
}
function finishCombat(victory){
 if(!activeEnemy||combatFinished)return;
 journey.focus=false;combatFinished=true;
 const overlay=document.querySelector("#combat-overlay");
 overlay.dataset.result=victory?"won":"lost";
 overlay.scrollTop=0;
 document.querySelector("#enemy-intent").hidden=true;
 document.querySelector(".combatants").dataset.threat="";
 document.querySelector("#combat-hud-details").hidden=true;
 document.querySelector("#combat-hud-toggle").setAttribute("aria-expanded","false");
 document.querySelector("#combat-hud-toggle span").textContent="⌄";
 document.querySelector("#combat-actions").hidden=true;
 document.querySelector("#combat-finish").textContent="Продолжить";
 document.querySelector("#combat-finish").hidden=false;
 if(victory){
  const zone=worldState.current;
  journey.wins++;
  if(activeEnemy.kind==="warden"){journey.warden=true;earnFame(2);}
  const hunted=zone==="forest"&&activeOrder("inn-hunt")?.objectives.some(o=>o.id==="win"&&!o.done);
  if(hunted)updateQuestObjective("inn-hunt","win");
  const cleared=routes[zone]?.enemy===activeEnemy.kind&&passages[zone]===0;
  if(cleared)passages[zone]=1;
  const rawGained=activeEnemy.xp+(Math.random()<.35?1:0);
  const gained=Math.max(1,Math.round(rawGained*(1+getSkillLevel("xp")*.05)));
  awardExperience(gained);
  const soulHealing=getSkillLevel("victoryHeal");
  if(soulHealing>0)currentHealth=Math.min(maximumHealth,currentHealth+soulHealing);
  const coins={warden:14,rat:1,gremlin:2,thornStalker:3,keykeeper:4}[activeEnemy.kind]||1;
  currentGold+=coins;updateGoldHud();
  let message="Награда  ·  +"+gained+" опыта  ·  +"+coinsText(coins)+"\n";
  if(hunted)message+=" Поручение «Опасная дорога» можно сдать в таверне.";
  if(cleared)message+=" Путь открыт. Обыщи тайник в разделе «Дела».";
  if(Math.random()<activeEnemy.dropChance){
   const added=addForestItem(activeEnemy.drop);
   message+=added?" Выпала находка: "+forestItems[activeEnemy.drop].name+".":" Но сумка полна — добыча осталась на земле.";
  }
  if(activeEnemy.kind==="gremlin"&&Math.random()<0.05){
   const weaponId=raceStarterWeapons[selectedRace]||raceStarterWeapons.human;
   const weaponAdded=addForestItem(weaponId);
   message+=weaponAdded?" Редкая добыча гремлина: "+forestItems[weaponId].name+"!":" Гремлин оставил редкое оружие, но сумка полна — подобрать его не удалось.";
  }
  if(activeEnemy.kind==="keykeeper"){
   unlockGremlinLair();
   showForestRisk();
   message+=" У гремлина-ключника найден старый железный ключ. На карте открылись Гниющие недра!";
  }
  document.querySelector("#combat-title").textContent="Победа!";
  if(activeEnemy.kind==="keykeeper")document.querySelector("#combat-title").prepend(createItemTexture("keykeeperKey"));
  playCombatEffect("#enemy-art","defeat","ПОБЕДА");
  combatLog(message);
 }else{
  document.querySelector("#combat-title").textContent="Ты выбился из сил";
  combatLog("Здоровье закончилось. Схватка окончена. Нажми «Продолжить», чтобы прийти в себя.");
 }
 renderCombatVitals();updateHealthHud();updateForestStatus();saveGame();
 document.querySelector("#combat-finish").focus({preventScroll:true});
}
function enemyTurn(damageScale=1,forceHit=false){
 if(activeEnemy.intent==="prepare"){
  advanceEnemyIntent();
  combatLog(activeEnemy.prepareMessage||activeEnemy.name+" тратит ход на подготовку и не атакует.");
  return;
 }
 if(hiddenTurns>0){
  hiddenTurns--;
  const healed=Math.min(2,maximumHealth-currentHealth);
  currentHealth+=healed;
  combatLog("Ты остаёшься незамеченным. Враг теряет тебя из виду, ты восстанавливаешь "+healed+" HP. Безопасных ходов осталось: "+hiddenTurns+".");
  advanceEnemyIntent();renderCombatVitals();updateHealthHud();return;
 }
 if(!forceHit&&Math.random()<Math.min(.5,getSkillLevel("dodge")*.04)){
  playCombatEffect(".player-combatant .combatant-art","dodge","УКЛОНЕНИЕ");combatLog("Ты уходишь от удара благодаря Шагу сумрака.");advanceEnemyIntent();return;
 }
 const raw=activeEnemy.damageMin+Math.floor(Math.random()*(activeEnemy.damageMax-activeEnemy.damageMin+1));
 const enemyPower=(activeEnemy.damageMultiplier||1)*(activeEnemy.kind==="warden"&&activeEnemy.hp<=14?1.5:1);
 const boosted=Math.ceil(raw*damageScale*enemyPower*(diseaseRemainingMs>0?1.3:1));
 const armorDefense=gearDefense();
 const damage=Math.max(1,boosted-armorDefense);
 currentHealth=Math.max(0,currentHealth-damage);
 let message="Ответ врага · −"+damage+" здоровья";
 if(activeEnemy.kind==="rat"&&diseaseRemainingMs<=0&&Math.random()<.05){
  diseaseRemainingMs=180000;
  message+=". Недуг на 3 минуты.";
 }
 renderCombatVitals();updateHealthHud();updateForestStatus();
 playCombatEffect(".player-combatant .combatant-art","hit","-"+damage+" HP");playPanelImpact();
 if(currentHealth<=0){finishCombat(false);return;}
 advanceEnemyIntent();combatLog(message);
}
function attackStats(action,preview=false){
 const chance=Math.min(.95,(action==="normal" ? .70 : .30)+getSkillLevel("accuracy")*.04+(journey.focus?0.10:0)+(journey.drills.aim?0.03:0)+(inventoryState.equipment.amulet1?.id==="charm" ? .05 : 0));
 const weapon=inventoryState.equipment.weapon;
 const base=(activeEnemy?.kind==="warden"&&journey.solved?2:0)+(action==="normal"?2:5)+(inventoryState.equipment.amulet2?.id==="seal"?1:0)+(Number.isFinite(weapon?.damage)?weapon.damage:0)
  +getSkillLevel("damage")+(currentHealth<=maximumHealth*.3?getSkillLevel("lowDamage")*2:0);
 const penalty=diseaseRemainingMs>(preview?60000:0) ? .9 : 1;
 return {chance,damage:roll=>Math.max(1,Math.floor((base+roll)*penalty))};
}
function playerCombatAction(action){
 if(!activeEnemy||combatFinished)return;
 if(action.startsWith("ability:")){useCombatAbility(action.slice(8));return;}
 if(!spendEnergy(ENERGY_COMBAT_COST,"combat"))return;
 advanceGameTime(1);
 if(action==="hide"){
  const caught=Math.random()<.5;
  let hideMessage="";
  if(caught){
   const reducedDamageScale=.35+Math.random()*.35;
   enemyTurn(reducedDamageScale,true);
   if(currentHealth<=0||combatFinished)return;
   hideMessage="Противник заметил тебя и задел при попытке скрыться. ";
  }else{
   hideMessage="Тебе удалось скрыться без ответного удара. ";
  }
  hiddenTurns=2;
  playCombatEffect(".player-combatant .combatant-art","hide","СКРЫТНОСТЬ");
  const healed=Math.min(2,maximumHealth-currentHealth);
  currentHealth+=healed;
  combatLog(hideMessage+"Скрытность · 2 хода. Здоровье +"+healed+".");
  combatRound++;document.querySelector("#combat-round").textContent="ХОД "+combatRound;
  renderCombatVitals();updateHealthHud();saveGame();return;
 }
 const stats=attackStats(action);
 const hit=Math.random()<stats.chance;
 let message;
 if(hit){
  const damage=stats.damage(Math.floor(Math.random()*3));
  activeEnemy.hp=Math.max(0,activeEnemy.hp-damage);
  playCombatEffect("#enemy-art","hit","-"+damage+" HP",action==="strong"?"heavy":"hit");
  message=(action==="normal"?"Удар":"Сильный удар")+" · "+damage+" урона";
 }else{playCombatEffect("#enemy-art","dodge","МИМО");message=action==="normal"?"Удар мимо.":"Сильный удар не попадает в цель.";}
 if(activeEnemy.hp<=0){combatLog(message);renderCombatVitals();finishCombat(true);return;}
 if(hiddenTurns>0){hiddenTurns--;message+="\nБез ответа · осталось скрытых ходов: "+hiddenTurns+".";}
 else{
  enemyTurn();
  if(currentHealth<=0){combatLog(message+" "+document.querySelector("#combat-log").textContent);return;}
  const enemyMessage=document.querySelector("#combat-log").textContent;
  message+="\n"+enemyMessage;
 }
 combatLog(message);
 combatRound++;document.querySelector("#combat-round").textContent="ХОД "+combatRound;
 renderCombatVitals();updateHealthHud();updateForestStatus();saveGame();
}
document.querySelectorAll("[data-combat-action]").forEach(button=>button.addEventListener("click",()=>playerCombatAction(button.dataset.combatAction)));
document.querySelector("#combat-items-toggle").addEventListener("click",()=>{
 const panel=document.querySelector("#combat-items-panel"),toggle=document.querySelector("#combat-items-toggle"),open=panel.hidden;
 panel.hidden=!open;toggle.setAttribute("aria-expanded",String(open));
 if(open){renderCombatItems();window.requestAnimationFrame(()=>{panel.scrollIntoView?.({block:"nearest"});(panel.querySelector("button[data-combat-item]:not(:disabled)")||document.querySelector("#combat-items-close")).focus()});}
});
document.querySelector("#combat-items-close").addEventListener("click",()=>{
 document.querySelector("#combat-items-panel").hidden=true;
 document.querySelector("#combat-items-toggle").setAttribute("aria-expanded","false");
 document.querySelector("#combat-items-toggle").focus();
});
function renderCombatItems(){
 const list=document.querySelector("#combat-items-list");if(!list)return;
 list.replaceChildren();
 const available=inventoryState.items.map((item,index)=>({item,index})).filter(entry=>entry.item&&Number.isFinite(entry.item.combatHeal)&&entry.item.combatHeal>0&&entry.item.quantity>0);
 if(!available.length){
  const empty=document.createElement("p");empty.className="combat-items-empty";empty.textContent="Собери ягоды в лесу или купи настой в Златоборе. Лечение расходует ход и 3 энергии.";list.append(empty);return;
 }
 available.forEach(({item,index})=>{
  const button=document.createElement("button");button.type="button";button.className="combat-item-entry";button.dataset.combatItem=String(index);
  button.disabled=currentHealth>=maximumHealth||currentEnergy<ENERGY_COMBAT_COST;
  const icon=document.createElement("span");icon.className="combat-item-icon";icon.append(createItemTexture(item.id));
  const copy=document.createElement("span");copy.className="combat-item-copy";
  const name=document.createElement("strong");name.textContent=item.name;
  const detail=document.createElement("small");detail.textContent="Восстановление "+item.combatHeal+" HP · в стопке "+item.quantity;
  copy.append(name,detail);button.append(icon,copy);list.append(button);
  button.addEventListener("click",()=>useCombatItem(index));
 });
}
function useCombatItem(index){
 if(!activeEnemy||combatFinished)return;
 const item=inventoryState.items[index];
 if(!item||!Number.isFinite(item.combatHeal)||item.combatHeal<=0||item.quantity<=0)return;
 if(currentHealth>=maximumHealth){combatLog("Здоровье уже полностью восстановлено.");return;}
 if(!spendEnergy(ENERGY_COMBAT_COST,"combat"))return;
 advanceGameTime(1);
 const restored=Math.min(maximumHealth-currentHealth,item.combatHeal);
 currentHealth+=restored;
 playCombatEffect(".player-combatant .combatant-art","heal","+"+restored+" HP");
 item.quantity--;
 if(item.quantity<=0)inventoryState.items[index]=null;
 renderInventory();renderCombatItems();updateHealthHud();
 document.querySelector("#combat-items-panel").hidden=true;
 document.querySelector("#combat-items-toggle").setAttribute("aria-expanded","false");
 const itemMessage="Ты используешь: "+item.name+". Восстановлено "+restored+" HP.";
 enemyTurn();
 if(currentHealth<=0){combatLog(itemMessage+" "+document.querySelector("#combat-log").textContent);return;}
 const enemyMessage=document.querySelector("#combat-log").textContent;
 combatLog(itemMessage+" "+enemyMessage);
 combatRound++;document.querySelector("#combat-round").textContent="ХОД "+combatRound;
 renderCombatVitals();updateForestStatus();saveGame();
}
const combatHudToggle=document.querySelector("#combat-hud-toggle");
combatHudToggle.addEventListener("click",()=>{
 const details=document.querySelector("#combat-hud-details"),expanded=combatHudToggle.getAttribute("aria-expanded")==="true";
 details.hidden=expanded;combatHudToggle.setAttribute("aria-expanded",String(!expanded));
 combatHudToggle.querySelector("span").textContent=expanded?"⌄":"⌃";
});
document.querySelector("#combat-overlay").addEventListener("keydown",event=>{
 if(event.key!=="Tab")return;
 const overlay=event.currentTarget;
 const focusable=[...overlay.querySelectorAll("button:not(:disabled):not([hidden]),[href],input:not(:disabled),[tabindex]:not([tabindex=\"-1\"])")].filter(el=>!el.closest("[hidden]"));
 if(!focusable.length)return;
 const first=focusable[0],last=focusable[focusable.length-1];
 if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
 else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
});
document.querySelector("#combat-finish").addEventListener("click",()=>{
 if(!activeEnemy||(!combatFinished&&currentEnergy>=ENERGY_COMBAT_COST))return;
 journey.focus=false;const retreated=!combatFinished;
 if(retreated&&worldState.current==="forest")setForestFeedback("Ты отступил без награды. Восстанови силы в Златоборе.");
 hiddenTurns=0;
 if(currentHealth<=0)currentHealth=1;
 const overlay=document.querySelector("#combat-overlay"),gameShell=document.querySelector(".game-shell");
 overlay.hidden=true;gameShell.classList.remove("combat-active");gameShell.removeAttribute("aria-hidden");
 document.body.classList.remove("combat-screen-open");
 activeEnemy=null;document.querySelector("#combat-items-panel").hidden=true;document.querySelector("#combat-items-toggle").setAttribute("aria-expanded","false");updateHealthHud();updateManaHud();updateEnergyHud();updateForestStatus();saveGame();
 if(routes[worldState.current]){
  renderPassage();
  if(retreated)document.querySelector("#route-note").textContent="Ты отступил без награды. Восстанови силы в Златоборе и возвращайся.";
 }
 const returnTarget=combatReturnFocus;combatReturnFocus=null;
 if(returnTarget?.isConnected)window.requestAnimationFrame(()=>returnTarget.focus());
});

/* Investigation journal UI */
function initInvestigationJournal(){
 const api=window.AshesInvestigation;if(!api)return;
 const root=document.querySelector("#screen-investigation");if(!root)return;
 const $=selector=>root.querySelector(selector);
 const allRecords=()=>{const s=api.getSnapshot();return [...s.rumors.map(x=>({...x,category:"rumors"})),...s.clues.map(x=>({...x,category:"clues"})),...s.documents.map(x=>({...x,category:"documents"})),...s.sources.map(x=>({...x,category:"sources"}))];};
 let category="all",status="all",activeTab="records",editingNoteId=null;
 const categoryName={rumors:"Слух",clues:"Улика",documents:"Документ",sources:"Свидетельство"};
 const statusName={unverified:"Не проверено",confirmed:"Подтверждено",disproved:"Опровергнуто"};
 const formatTime=t=>t?"День "+t.day+" · "+String(Math.floor(t.minutes/60)).padStart(2,"0")+":"+String(t.minutes%60).padStart(2,"0"):"Время неизвестно";
 const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;};
 function addRecordCard(item){
  const card=make("article","investigation-record");const top=make("div","investigation-record-top");
  top.append(make("span","investigation-record-category",categoryName[item.category]||"Запись"),make("span","investigation-record-status status-"+item.status,statusName[item.status]));
  const face=witnessPortrait(item.category==="sources"?item.id:item.sourceId);
  const title=make("h4","",item.title);
  if(face){title.className="witness-heading";title.prepend(face);}
  card.append(top,title,make("p","investigation-record-description",item.description||"Сведения сохранены в журнале."));
  if(item.id==="forest-market")card.append(make("strong","trail-note",journey.rumorDay===gameDay?"Действует до полуночи":"Срок скидки истёк"));
  const source=item.sourceId?allRecords().find(x=>x.id===item.sourceId):null;
  card.append(make("small","investigation-record-meta",(source?"Источник: "+source.title+" · ":"")+formatTime(item.gameTime)));
  const controls=make("div","investigation-record-controls");const select=make("select","investigation-status-select");select.setAttribute("aria-label","Изменить статус записи");
  [["unverified","Не проверено"],["confirmed","Подтверждено"],["disproved","Опровергнуто"]].forEach(([v,l])=>{const o=make("option","",l);o.value=v;select.append(o);});select.value=item.status;
  select.addEventListener("change",()=>{const fn=item.category==="rumors"?api.setRumorStatus:item.category==="clues"?api.setClueStatus:item.category==="documents"?api.setDocumentStatus:api.setSourceStatus;fn(item.id,select.value);});
  controls.append(select);card.append(controls);return card;
 }
 function refresh(){
  const s=api.getSnapshot(),records=allRecords(),query=$("#investigation-search").value.trim().toLocaleLowerCase("ru");
  const filtered=records.filter(x=>(category==="all"||category===x.category)&&(status==="all"||status===x.status)&&(!query||[x.title,x.description,x.sourceId].join(" ").toLocaleLowerCase("ru").includes(query))).sort((a,b)=>b.createdAt-a.createdAt);
  const list=$("#investigation-record-list");list.replaceChildren();
  if(!filtered.length)list.append(make("p","investigation-empty",records.length?"Нет совпадений. Измени поиск или фильтры.":"Расспроси хозяина таверны Златобора о старом поместье."));
  filtered.forEach(x=>list.append(addRecordCard(x)));
  const conflicts=$("#investigation-conflict-list");conflicts.replaceChildren();
  if(!s.contradictions.length)conflicts.append(make("p","investigation-empty","Противоречий пока не обнаружено."));
  s.contradictions.forEach(c=>{const first=records.find(x=>x.id===c.firstId),second=records.find(x=>x.id===c.secondId);const row=make("article","investigation-conflict");row.append(make("b","",((first&&first.title)||"Неизвестная запись")+" ↔ "+((second&&second.title)||"Неизвестная запись")),make("p","",c.description),make("small","",c.status==="resolved"?"Отмечено как разрешённое":"Не разрешено"));
   const btn=make("button","investigation-inline-button",c.status==="resolved"?"Вернуть в открытые":"Отметить разрешённым");btn.type="button";btn.addEventListener("click",()=>api.setContradictionStatus(c.id,c.status==="resolved"?"open":"resolved"));row.append(btn);conflicts.append(row);});
  const options=records.map(x=>({value:x.id,label:x.title}));
  ["#investigation-note-related","#investigation-link-from","#investigation-link-to"].forEach(sel=>{const el=$(sel),previous=el.value;el.replaceChildren();if(sel.includes("note")){const op=make("option","","Без связи");op.value="";el.append(op);}options.forEach(item=>{const op=make("option","",item.label);op.value=item.value;el.append(op);});if(options.some(x=>x.value===previous))el.value=previous;});
  const notes=$("#investigation-note-list");notes.replaceChildren();
  if(!s.notes.length)notes.append(make("p","investigation-empty","Личных заметок пока нет."));
  s.notes.slice().sort((a,b)=>b.updatedAt-a.updatedAt).forEach(note=>{const card=make("article","investigation-note-card");card.append(make("p","",note.text));if(note.important)card.append(make("span","investigation-important","★ Важная заметка"));const linked=records.find(x=>x.id===note.relatedId);if(linked)card.append(make("small","", "Связана с: "+linked.title));card.append(make("small","investigation-record-meta",formatTime(note.gameTime)));
   const actions=make("div","investigation-record-controls");const edit=make("button","investigation-inline-button","Изменить");edit.type="button";edit.addEventListener("click",()=>{editingNoteId=note.id;$("#investigation-note-text").value=note.text;$("#investigation-note-related").value=note.relatedId||"";$("#investigation-note-important").checked=note.important;$("#investigation-note-form button[type=submit]").textContent="Сохранить изменения";$("#investigation-note-text").focus();});
   const del=make("button","investigation-inline-button danger","Удалить");del.type="button";del.addEventListener("click",()=>{requestChoice({title:"Удалить заметку?",text:"Вернуть запись будет нельзя.",accept:"Удалить",danger:true},()=>api.deleteNote(note.id));});actions.append(edit,del);card.append(actions);notes.append(card);});
  const board=$("#investigation-board-list");board.replaceChildren();
  if(!s.links.length)board.append(make("p","investigation-empty","Пока нет собственных связей. Выбери две записи выше, чтобы соединить их."));
  s.links.forEach(link=>{const a=records.find(x=>x.id===link.fromId),b=records.find(x=>x.id===link.toId);const card=make("article","investigation-link-card");card.append(make("b","",(a&&a.title||"Запись")+" ↔ "+(b&&b.title||"Запись")),make("p","",link.label||"Связь без пояснения"));board.append(card);});
  const timeline=$("#investigation-timeline");timeline.replaceChildren();
  if(!s.events.length)timeline.append(make("p","investigation-empty","История расследования начнётся с первой зацепки."));
  s.events.slice().sort((a,b)=>(a.gameTime.day-b.gameTime.day)||(a.gameTime.minutes-b.gameTime.minutes)||(a.createdAt-b.createdAt)).forEach(item=>{const row=make("article","investigation-timeline-item");row.append(make("small","",formatTime(item.gameTime)),make("b","",item.title),make("p","",item.description));timeline.append(row);});
  const unread=$("#investigation-unread");unread.hidden=!s.unreadCount;unread.querySelector("b").textContent=String(s.unreadCount);
  ["records","conflicts","changes"].forEach((key,i)=>{$("#investigation-notify-"+(i===0?"records":i===1?"conflicts":"changes")).checked=s.notificationPrefs[key==="records"?"newRecords":key==="conflicts"?"conflicts":"changes"];});

 }
 function switchTab(tab){activeTab=tab;if(tab==="codex")renderCodex();if(tab==="honors")renderHonors();root.querySelectorAll("[data-investigation-tab]").forEach(b=>{const on=b.dataset.investigationTab===tab;b.classList.toggle("is-active",on);b.setAttribute("aria-pressed",String(on));});root.querySelectorAll("[data-investigation-pane]").forEach(p=>p.hidden=p.dataset.investigationPane!==tab);}
 root.querySelectorAll("[data-investigation-tab]").forEach(b=>b.addEventListener("click",()=>switchTab(b.dataset.investigationTab)));
 root.querySelectorAll("[data-category]").forEach(b=>b.addEventListener("click",()=>{category=b.dataset.category;root.querySelectorAll("[data-category]").forEach(x=>x.classList.toggle("is-active",x===b));refresh();}));
 root.querySelectorAll("[data-status]").forEach(b=>b.addEventListener("click",()=>{status=b.dataset.status;root.querySelectorAll("[data-status]").forEach(x=>x.classList.toggle("is-active",x===b));refresh();}));
 $("#investigation-search").addEventListener("input",refresh);
 $("#investigation-note-form").addEventListener("submit",e=>{e.preventDefault();const text=$("#investigation-note-text").value;const relatedId=$("#investigation-note-related").value;const important=$("#investigation-note-important").checked;if(editingNoteId)api.updateNote(editingNoteId,{text,relatedId,important});else api.addNote(text,relatedId,important);editingNoteId=null;$("#investigation-note-form").reset();$("#investigation-note-form button[type=submit]").textContent="Сохранить заметку";refresh();});
 $("#investigation-link-form").addEventListener("submit",e=>{e.preventDefault();const id=api.addLink($("#investigation-link-from").value,$("#investigation-link-to").value,$("#investigation-link-label").value);const status=$("#board-feedback");
  status.textContent=id?"Записи связаны.":"Выбери разные записи без готовой связи. Если журнал защищён, восстанови его из копии.";
  if(!id)return;
  $("#investigation-link-label").value="";refresh();});
 $("#investigation-backup").addEventListener("click",()=>{$("#investigation-tool-status").textContent=api.createBackup()?"Резервная копия сохранена на этом устройстве.":"Не удалось создать копию. Проверь свободное место в хранилище.";});
 $("#investigation-restore-backup").addEventListener("click",()=>requestChoice({title:"Восстановить журнал?",text:"Заменить текущий журнал последней резервной копией? Перед восстановлением текущее состояние будет сохранено отдельно, а исходная резервная копия останется нетронутой.",accept:"Восстановить",danger:true},()=>{const ok=api.restoreBackup();$("#investigation-tool-status").textContent=ok?"Резервная копия восстановлена.":"Не удалось восстановить копию. Исходные данные не удалены.";}));
 $("#investigation-export").addEventListener("click",()=>{try{const blob=new Blob([api.exportData()],{type:"application/json"}),url=URL.createObjectURL(blob),a=make("a");a.href=url;a.download="ashes-kingdom-investigation.json";document.body.append(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1500);$("#investigation-tool-status").textContent="Файл экспорта подготовлен."; }catch(error){$("#investigation-tool-status").textContent="Экспорт не удался.";console.warn(error);}});
 $("#investigation-import-trigger").addEventListener("click",()=>$("#investigation-import-file").click());
 $("#investigation-import-file").addEventListener("change",async e=>{const file=e.target.files&&e.target.files[0];if(!file)return;
  const trigger=$("#investigation-import-trigger");
  trigger.disabled=true;trigger.setAttribute("aria-busy","true");
  trigger.textContent="Чтение файла…";
  try{const raw=await file.text();const accepted=await new Promise(resolve=>requestChoice({title:"Заменить журнал?",text:"Перед импортом будет создана резервная копия.",accept:"Импортировать",danger:true},()=>resolve(true),()=>resolve(false)));if(!accepted)return;const ok=api.importData(raw);$("#investigation-tool-status").textContent=ok?"Журнал импортирован.":"Файл не распознан или повреждён.";refresh();}catch(error){$("#investigation-tool-status").textContent="Не удалось прочитать файл.";console.warn(error);}finally{e.target.value="";trigger.disabled=false;trigger.removeAttribute("aria-busy");trigger.textContent="Импортировать журнал";}});
 [["records","newRecords"],["conflicts","conflicts"],["changes","changes"]].forEach(([id,key])=>$("#investigation-notify-"+id).addEventListener("change",()=>{const snapshot=api.getSnapshot();snapshot.notificationPrefs[key]= $("#investigation-notify-"+id).checked;api.setNotificationPrefs(snapshot.notificationPrefs);}));
 $("#investigation-unread").addEventListener("click",()=>api.markRead());
 refresh();
}
window.addEventListener("load",()=>{
 initInvestigationJournal();
 refreshOrders();renderQuestJournal();
 window.addEventListener("ashes-investigation-updated",()=>{refreshOrders();renderQuestJournal();renderOrders();if(window.AshesInvestigation){const screen=document.querySelector("#screen-investigation");if(screen)screen.dispatchEvent(new CustomEvent("refresh"));}});
 window.addEventListener("ashes-investigation-notice",event=>{const detail=event.detail;if(!detail)return;const toast=document.querySelector("#investigation-toast");if(toast){toast.textContent=detail.title;toast.hidden=false;window.clearTimeout(toast._hideTimer);toast._hideTimer=window.setTimeout(()=>{toast.hidden=true;},3200);}});
 const screen=document.querySelector("#screen-investigation");if(screen)screen.addEventListener("refresh",()=>{const search=document.querySelector("#investigation-search");if(search)search.dispatchEvent(new Event("input"));});
 const api=window.AshesInvestigation;if(api){const snapshot=api.getSnapshot();api.setGameTime(gameDay,gameTimeMinutes);const nav=document.querySelector('.nav-item[data-screen="investigation"]');if(nav)nav.hidden=false;}
});

/* Main navigation: five persistent sections, settings entry and per-section scroll memory. */
const gameNav=document.querySelector("#bottom-game-nav");
if(gameNav){
 const navButtons=[...gameNav.querySelectorAll(".nav-item")];
 const screenPanels=[...document.querySelectorAll("[data-screen-panel]")];
 const screenScrollPositions={map:0,adventures:0,inventory:0,character:0,investigation:0};
 let activeScreen="map";
 window.resetAdventureView=()=>{screenScrollPositions.adventures=0;};

 let uiAudioContext=null;
 function playNavigationSound(){
  if(!document.querySelector("#nav-sound").checked)return;
  try{
   const AudioContextClass=window.AudioContext||window.webkitAudioContext;
   if(!AudioContextClass)return;
   uiAudioContext=uiAudioContext||new AudioContextClass();
   if(uiAudioContext.state==="suspended")uiAudioContext.resume();
   const now=uiAudioContext.currentTime;
   const oscillator=uiAudioContext.createOscillator();
   const gain=uiAudioContext.createGain();
   oscillator.type="sine";
   oscillator.frequency.setValueAtTime(620,now);
   oscillator.frequency.exponentialRampToValueAtTime(880,now+.055);
   gain.gain.setValueAtTime(.0001,now);
   gain.gain.exponentialRampToValueAtTime(.035,now+.012);
   gain.gain.exponentialRampToValueAtTime(.0001,now+.105);
   oscillator.connect(gain);gain.connect(uiAudioContext.destination);
   oscillator.start(now);oscillator.stop(now+.11);
  }catch(error){console.debug("UI sound unavailable:",error);}
 }
 function switchGameScreen(key){
  const target=screenPanels.find(panel=>panel.dataset.screenPanel===key);
  if(!target)return;
  if(key===activeScreen&&!target.hidden){
   window.scrollTo({top:0,behavior:"instant"});
   return;
  }
  screenScrollPositions[activeScreen]=window.scrollY||0;

  const previousIndex=navButtons.findIndex(b=>b.dataset.screen===activeScreen);
  const nextIndex=navButtons.findIndex(b=>b.dataset.screen===key);
  target.dataset.direction=nextIndex<previousIndex?"back":"forward";
  activeScreen=key;
  screenPanels.forEach(panel=>{
   const active=panel===target;
   panel.hidden=!active;
   panel.classList.toggle("is-active",active);
  });
  const gameShell=document.querySelector(".game-shell");
  if(gameShell)gameShell.classList.toggle("inventory-mode",key==="inventory");
  if(key==="adventures")renderAdventuresLocation();
  if(key==="character")renderCharacterProgression();
  if(key==="investigation"){renderCodex();renderHonors();target.dispatchEvent(new CustomEvent("refresh"));}
  if(key==="inventory"){
   inventoryState.selected=null;inventoryPage(false);renderInventory();
   screenScrollPositions.inventory=0;
  }
  if(key==="investigation"||key==="map"||key==="adventures"){
   refreshOrders();renderQuestJournal();
   if(key==="map")document.querySelector("#location-state").textContent=routeStatus(worldState.selected);
  }
  navButtons.forEach(button=>{
   const active=button.dataset.screen===key;
   button.classList.toggle("is-active",active);
   if(active)button.setAttribute("aria-current","page");
   else button.removeAttribute("aria-current");
  });
  window.requestAnimationFrame(()=>{
   if(activeScreen===key)window.scrollTo({top:screenScrollPositions[key]||0,behavior:"instant"});
  });
 }
 navButtons.forEach(button=>button.addEventListener("click",()=>{
  playNavigationSound();
  switchGameScreen(button.dataset.screen);
 }));
}
// Restore only after all gameplay state and UI handlers are initialized.
const restoredFromSave=restoreGame();
refreshSearch();
if(!restoredFromSave)updateStart();
refreshOrders();renderQuestJournal();
updateManaHud();updateHealthHud();updateGoldHud();updateEnergyHud();updateForestStatus();updateGameClockHud();
