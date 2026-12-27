const races = {
  human:{name:"Человек",kicker:"НАСЛЕДИЕ КОРОЛЕВСТВ",lore:"Люди строили королевства, заключали союзы и переживали империи. Их сила — не в древней крови, а в способности приспосабливаться и находить путь там, где другие сдаются.",abilities:["Быстрая адаптация — навыки осваиваются немного быстрее.","Слово дипломата — проще находить общий язык с жителями."],pros:["Равномерное развитие характеристик.","Больше возможностей в торговле и переговорах."],cons:["Нет выраженной расовой специализации.","Не обладают врождённой магической защитой."]},
  elf:{name:"Эльф",kicker:"ДИТЯ ДРЕВНИХ ЛЕСОВ",lore:"Эльфы помнят времена, когда леса были старше человеческих городов. Их чувства обострены, движения легки, а связь с первозданной магией глубже, чем у большинства народов.",abilities:["Зов чащи — обострённое восприятие скрытых следов.","Искра первородных — повышенный запас магической энергии."],pros:["Высокая ловкость и точность дальних атак.","Быстрое восстановление магической энергии."],cons:["Ниже физическая стойкость.","Тяжёлая броня ограничивает природную подвижность."]},
  dwarf:{name:"Дворф",kicker:"РОЖДЁННЫЙ В КАМНЕ",lore:"Дворфы вырастают среди грохота молотов и жара подземных кузниц. Они ценят крепкое слово, искусную работу и вещи, способные пережить своего создателя.",abilities:["Каменная кровь — повышенная стойкость к физическим ранам.","Мастер горна — врождённое чутьё к обработке металла."],pros:["Высокий запас здоровья и выносливость.","Бонус к кузнечному делу и тяжёлому оружию."],cons:["Ниже скорость передвижения.","Сложнее даются скрытность и бесшумное перемещение."]},
  orc:{name:"Орк",kicker:"КРОВЬ ДРЕВНИХ ВОИТЕЛЕЙ",lore:"Орочьи кланы закалены суровыми землями и бесконечной борьбой за выживание. Для них сила — язык, который понимают даже те, кто не желает слушать.",abilities:["Боевая ярость — кратковременное усиление физических атак.","Закалённая плоть — сопротивление боли и ранениям."],pros:["Высокая сила и мощь тяжёлых ударов.","Повышенная устойчивость в ближнем бою."],cons:["Сложнее добиваться доверия некоторых народов.","Магическое обучение даётся медленнее."]},
  "dark-elf":{name:"Тёмный эльф",kicker:"ПОРОЖДЕНИЕ СУМРАКА",lore:"Тёмные эльфы поколениями жили там, куда не проникал солнечный свет. Они научились читать движение теней, скрывать намерения и обращаться с опасной магией.",abilities:["Шаг сумрака — врождённый талант к скрытному движению.","Теневая искра — предрасположенность к магии теней."],pros:["Высокая ловкость и скрытность.","Сильная предрасположенность к теневым заклинаниям."],cons:["Слабее переносят ослепляющий свет.","Многие поселения встречают их с подозрением."]},
  demonkin:{name:"Полукровка демонов",kicker:"НАСЛЕДИЕ ЗАПРЕТНОЙ КРОВИ",lore:"В их жилах течёт кровь, происхождение которой предпочитают не называть вслух. Рога и необычный взгляд выдают наследие, которое одновременно пугает и притягивает.",abilities:["Пепельное сердце — врождённое сопротивление огню.","Проклятый импульс — доступ к уникальной демонической магии."],pros:["Сопротивление огню и жару.","Особые возможности в магии проклятий."],cons:["Уязвимость к некоторым священным воздействиям.","Недоверие и страх со стороны части жителей."]}
};
const nameInput=document.querySelector("#character-name");
const cards=[...document.querySelectorAll(".race-card")];
const details=document.querySelector("#race-details");
const startArea=document.querySelector("#start-area");
const startButton=document.querySelector("#start-button");
let selectedRace=null;
function updateHeroAvatar(raceKey){const avatarArt=document.querySelector("#hero-avatar-art");if(!avatarArt)return;const raceId=Object.prototype.hasOwnProperty.call(races,raceKey)?raceKey:"human";avatarArt.setAttribute("href","./assets/races.svg#"+raceId);avatarArt.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href","./assets/races.svg#"+raceId);}
function fillList(id,items){const list=document.getElementById(id);list.replaceChildren(...items.map(item=>{const li=document.createElement("li");li.textContent=item;return li;}));}
function updateStart(){const validName=nameInput.value.trim().length>=2;startArea.hidden=!selectedRace;if(selectedRace){document.querySelector("#start-caption").textContent=validName?`ТВОЯ ИСТОРИЯ ЖДЁТ, ${nameInput.value.trim().toLocaleUpperCase("ru-RU")}`:"ВВЕДИ ИМЯ, ЧТОБЫ НАЧАТЬ";}}
function selectRace(key){const race=races[key];if(!race)return;selectedRace=key;cards.forEach(card=>card.setAttribute("aria-pressed",String(card.dataset.race===key)));document.querySelector("#details-kicker").textContent=race.kicker;document.querySelector("#details-title").textContent=race.name;document.querySelector("#race-lore").textContent=race.lore;fillList("race-abilities",race.abilities);fillList("race-pros",race.pros);fillList("race-cons",race.cons);details.hidden=false;updateStart();
  // iOS Safari/PWA may calculate scroll position before the reveal animation
  // has finished changing the panel's geometry. Scroll after that layout settles.
  const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.setTimeout(()=>{
    const top=details.getBoundingClientRect().top+(window.scrollY||document.documentElement.scrollTop)-18;
    window.scrollTo({top:Math.max(0,top),behavior:reduceMotion?"auto":"smooth"});
  },420);}
cards.forEach(card=>card.addEventListener("click",()=>selectRace(card.dataset.race)));
nameInput.addEventListener("input",()=>{nameInput.value=nameInput.value.replace(/[<>]/g,"");updateStart();});
startButton.addEventListener("click",()=>{if(!selectedRace)return;if(nameInput.value.trim().length<2){nameInput.focus();nameInput.setAttribute("aria-invalid","true");document.querySelector("#name-hint").textContent="Сначала введи имя персонажа (минимум 2 символа).";return;}nameInput.removeAttribute("aria-invalid");document.querySelector("#name-hint").textContent="От 2 до 20 символов. Имя можно будет увидеть в игровом мире.";const race=races[selectedRace];document.querySelector("#hero-display-name").textContent=nameInput.value.trim();document.querySelector("#hero-display-race").textContent=race.name;updateHeroAvatar(selectedRace);document.querySelector(".creation-shell").hidden=true;document.querySelector("#game-menu").hidden=false;saveGame();document.title="Пепел королевства — "+nameInput.value.trim();window.scrollTo({top:0,behavior:"instant"});});
if("serviceWorker" in navigator&&location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(error=>console.warn("PWA cache registration failed:",error)));}


/* World map: location discovery and key-gated progression */
const worldState={selected:"city",current:"city",forestSearched:false,keyFound:false,ruinsUnlocked:false};
const worldLocations={
  city:{kicker:"ЦЕНТРАЛЬНЫЙ ГОРОД",title:"Златобор",state:"ДОСТУПНО",description:"Главный город приграничья. За каменными стенами расположились рынок, торговые ряды, кузницы и постоялые дворы. Здесь можно встретить торговцев, купцов и других жителей королевства.",details:["Рынок и лавки","Торговцы и купцы","Городские улицы"],hint:"Безопасное место, где начинается твоё путешествие.",action:"",locked:false},
  forest:{kicker:"ПЕРВАЯ ЗОНА ДЛЯ ИССЛЕДОВАНИЯ",title:"Дремучий лес",state:"ДОСТУПНО",description:"Неподалёку от Златобора начинается густая чаща. Среди деревьев скрываются гоблины и другая мелкая нечисть. В глубине леса можно отыскать старый железный ключ, оставленный прежними путниками.",details:["Слабые гоблины","Заброшенный лагерь","Поиск старого ключа"],hint:"Осмотри заброшенный лагерь в чаще. Там может найтись то, что откроет дорогу дальше.",action:"Обыскать заброшенный лагерь",locked:false},
  ruins:{kicker:"ЗЕМЛИ ЗА ТУМАНОМ",title:"Забытые руины",state:"ЗАКРЫТО",description:"Старые руины скрыты плотным туманом. Говорят, за древними воротами остались ценные находки, но путь туда преграждает запертая каменная дверь.",details:["Более опасные противники","Редкая добыча","Древние сооружения"],hint:"Найди ключ в Дремучем лесу, чтобы открыть путь к руинам.",action:"",locked:true}
};
const locationButtons=[...document.querySelectorAll(".map-pin")];
const locationAction=document.querySelector("#location-action");
function renderLocation(key){
 const place=worldLocations[key];if(!place)return;
 worldState.selected=key;
 document.querySelector("#current-location-name").textContent=worldLocations[worldState.current].title;
 const travelButton=document.querySelector("#travel-button");
 travelButton.hidden=key===worldState.current||place.locked;

 locationButtons.forEach(button=>{const active=button.dataset.location===key;button.classList.toggle("is-selected",active);});
 document.querySelector("#location-kicker").textContent=place.kicker;
 document.querySelector("#location-title").textContent=place.title;
 document.querySelector("#location-state").textContent=place.state;
 document.querySelector("#location-state").classList.toggle("locked",place.locked);
 document.querySelector("#location-description").textContent=place.description;
 const detail=document.querySelector("#location-details");detail.replaceChildren(...place.details.map(value=>{const span=document.createElement("span");span.textContent="◆ "+value;return span;}));
 document.querySelector("#location-hint").textContent=place.hint;
 locationAction.hidden=!place.action;
 locationAction.textContent=place.action;
}
locationButtons.forEach(button=>button.addEventListener("click",()=>{
 const key=button.dataset.location;
 if(key==="ruins"&&!worldState.ruinsUnlocked)return;
 renderLocation(key);
 document.querySelector("#location-panel").scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"nearest"});
}));
const travelButton=document.querySelector("#travel-button");
let isTravelling=false;
travelButton.addEventListener("click",()=>{
 if(isTravelling||worldState.selected===worldState.current)return;
 const destination=worldState.selected;
 if(!worldLocations[destination]||worldLocations[destination].locked)return;
 isTravelling=true;travelButton.disabled=true;
 const fog=document.querySelector("#travel-fog");fog.classList.add("is-active");
 window.setTimeout(()=>{
  worldState.current=destination;
  renderLocation(destination);
  document.querySelector("#current-location-name").textContent=worldLocations[destination].title;
  fog.classList.remove("is-active");
  isTravelling=false;travelButton.disabled=false;
  saveGame();
 },2300);
});
locationAction.addEventListener("click",()=>{
 if(worldState.selected!=="forest"||worldState.forestSearched)return;
 worldState.forestSearched=true;worldState.keyFound=true;worldState.ruinsUnlocked=true;
 const forest=worldLocations.forest;
 forest.description="Ты пробрался к заброшенному лагерю и нашёл под прогнившими досками старый железный ключ. На его бородке видны следы древней гравировки. Теперь каменные ворота Забытых руин можно отпереть.";
 forest.details=["Слабые гоблины","Заброшенный лагерь обыскан","Найден старый железный ключ"];
 forest.hint="Ключ найден! Туман рассеивается, и путь к Забытым руинам открыт.";
 forest.action="";
 const ruins=worldLocations.ruins;ruins.locked=false;ruins.state="ОТКРЫТО";ruins.hint="Ключ подходит к древнему замку. Теперь можно отправиться к руинам.";
 const ruinsPin=document.querySelector('[data-location="ruins"]');
 ruinsPin.disabled=false;ruinsPin.classList.remove("is-locked");ruinsPin.setAttribute("aria-label","Забытые руины, открыто");ruinsPin.querySelector(".pin-symbol").textContent="✦";ruinsPin.querySelector(".pin-label").textContent="Забытые руины";
 document.querySelector("#fog-ruins").classList.add("is-cleared");
 document.querySelector("#map-overlay-note").innerHTML="<span>✦</span> Найден ключ — новая область открыта";
 renderLocation("forest");
});
renderLocation("city");



/* Persistent game save: local device storage, with graceful fallback. */
const SAVE_KEY="ashes-kingdom-save-v1";
let currentMana=100;
const maximumMana=100;
function updateManaHud(){
 const value=document.querySelector("#mana-value");
 const fill=document.querySelector(".vital-row.mana .vital-track span");
 if(value)value.textContent=currentMana+" / "+maximumMana;
 if(fill)fill.style.width=(currentMana/maximumMana*100)+"%";
}

let saveAvailable=true;
let saveTimer=0;
function collectSaveData(){
 return {
  version:1,
  savedAt:Date.now(),
  character:{
   name:document.querySelector("#hero-display-name").textContent,
   race:selectedRace,
   created:!document.querySelector("#game-menu").hidden
  },
  mana:currentMana,
  world:{
   selected:worldState.selected,
   current:worldState.current,
   forestSearched:worldState.forestSearched,
   keyFound:worldState.keyFound,
   ruinsUnlocked:worldState.ruinsUnlocked
  }
 };
}
function setSaveStatus(message,isError=false){
 const el=document.querySelector("#save-status");
 if(el){el.textContent=(isError?"! ":"● ")+message;el.classList.toggle("save-error",isError);}
}
function saveGame(){
 if(!saveAvailable)return;
 try{
  localStorage.setItem(SAVE_KEY,JSON.stringify(collectSaveData()));
  setSaveStatus("Сохранено");
 }catch(error){
  saveAvailable=false;setSaveStatus("Не удалось сохранить",true);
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
  if(!raw)return false;
  saved=JSON.parse(raw);
  if(!saved||saved.version!==1||!saved.character||typeof saved.character.name!=="string"||!races[saved.character.race])return false;
 }catch(error){
  console.warn("Game save could not be read:",error);return false;
 }
 const name=saved.character.name.trim();
 if(name.length<2)return false;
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
 currentMana=Number.isFinite(saved.mana)?Math.max(0,Math.min(maximumMana,Math.floor(saved.mana))):maximumMana;
 updateManaHud();
 const world=saved.world||{};
 worldState.forestSearched=world.forestSearched===true;
 worldState.keyFound=world.keyFound===true;
 worldState.ruinsUnlocked=world.ruinsUnlocked===true||worldState.keyFound;
 const ruinsPin=document.querySelector('[data-location="ruins"]');
 if(worldState.ruinsUnlocked){
  const ruins=worldLocations.ruins;ruins.locked=false;ruins.state="ОТКРЫТО";ruins.hint="Ключ подходит к древнему замку. Теперь можно отправиться к руинам.";
  ruinsPin.disabled=false;ruinsPin.classList.remove("is-locked");ruinsPin.setAttribute("aria-label","Забытые руины, открыто");ruinsPin.querySelector(".pin-symbol").textContent="✦";ruinsPin.querySelector(".pin-label").textContent="Забытые руины";
  document.querySelector("#fog-ruins").classList.add("is-cleared");
  document.querySelector("#map-overlay-note").innerHTML="<span>✦</span> Найден ключ — новая область открыта";
 }
 if(worldState.forestSearched){
  const forest=worldLocations.forest;
  forest.description="Ты пробрался к заброшенному лагерю и нашёл под прогнившими досками старый железный ключ. На его бородке видны следы древней гравировки. Теперь каменные ворота Забытых руин можно отпереть.";
  forest.details=["Слабые гоблины","Заброшенный лагерь обыскан","Найден старый железный ключ"];
  forest.hint="Ключ найден! Туман рассеивается, и путь к Забытым руинам открыт.";forest.action="";
 }
 const current=["city","forest","ruins"].includes(world.current)?world.current:"city";
 worldState.current=current==="ruins"&&!worldState.ruinsUnlocked?"city":current;
 const selected=["city","forest","ruins"].includes(world.selected)?world.selected:worldState.current;
 renderLocation(selected==="ruins"&&!worldState.ruinsUnlocked?worldState.current:selected);
 document.querySelector("#current-location-name").textContent=worldLocations[worldState.current].title;
 setSaveStatus("Сохранение загружено");
 return true;
}
function clearSaveDraft(){
 scheduleSave();
}
nameInput.addEventListener("input",scheduleSave);
cards.forEach(card=>card.addEventListener("click",scheduleSave));
locationButtons.forEach(button=>button.addEventListener("click",scheduleSave));
const originalRenderLocation=renderLocation;
renderLocation=function(key){originalRenderLocation(key);scheduleSave();};
locationAction.addEventListener("click",()=>scheduleSave());
window.addEventListener("pagehide",saveGame);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")saveGame();});
const originalStartHandlerNote="start handler save hook";

const restoredFromSave=restoreGame();
if(!restoredFromSave)updateStart();
updateManaHud();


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
 buyer:{kicker:"ТОРГОВЫЕ РЯДЫ",title:"Скупщик",description:"Здесь можно будет продавать найденный мусор, ненужные вещи и старую экипировку. Скупщик платит мало и старается оставить себе большую часть выгоды.",actions:[]},
 merchant:{kicker:"ГОРОДСКАЯ ЛАВКА",title:"Продавец",description:"У продавца можно будет покупать полезные предметы, снаряжение и припасы. Ассортимент добавим отдельно.",actions:[]},
 tavern:{kicker:"ТЁПЛЫЙ ОЧАГ ЗЛАТОБОРА",title:"Бар",description:"Здесь путники отдыхают после дороги, восстанавливают ману, обмениваются слухами и берут поручения у местных жителей.",actions:["mana","rumor","quest"]},
 home:{kicker:"ЛИЧНОЕ ЖИЛИЩЕ",title:"Дом",description:"В будущем здесь можно будет обустроить собственное жильё, приобрести хранилище для вещей и кровать.",actions:[]}
};
const cityAdventure=document.querySelector("#city-adventures");
const adventuresAway=document.querySelector("#adventures-away");
const placeDetail=document.querySelector("#city-place-detail");
const placeGrid=document.querySelector(".city-place-grid");
const placeFeedback=document.querySelector("#place-feedback");
function showPlaceFeedback(message){
 placeFeedback.textContent=message;
 placeFeedback.hidden=false;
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
 if(key==="tavern"){
  const manaButton=document.createElement("button");
  manaButton.type="button";manaButton.className="place-action-button";manaButton.textContent="Восстановить ману";
  manaButton.addEventListener("click",()=>{
   if(currentMana>=maximumMana){showPlaceFeedback("Запас маны уже полностью восстановлен.");return;}
   currentMana=maximumMana;updateManaHud();scheduleSave();showPlaceFeedback("Ты отдохнул у очага. Запас маны полностью восстановлен.");
  });
  const rumorButton=document.createElement("button");
  rumorButton.type="button";rumorButton.className="place-action-button secondary";rumorButton.textContent="Послушать слухи";
  rumorButton.addEventListener("click",()=>{
   if(Math.random()<0.05)showPlaceFeedback("Тебе удалось уловить интересный слух. Подробные городские слухи появятся в будущих обновлениях.");
   else showPlaceFeedback("Ты прислушался к разговорам, но ничего полезного не услышал. Шанс узнать слух — 5%.");
  });
  const questButton=document.createElement("button");
  questButton.type="button";questButton.className="place-action-button secondary";questButton.textContent="Взять задание";
  questButton.addEventListener("click",()=>showPlaceFeedback("Система заданий ещё разрабатывается. Здесь появятся поручения: поиск трав, охота на существ и помощь жителям."));
  actions.append(manaButton,rumorButton,questButton);
 }
}
function renderAdventuresLocation(){
 const inCity=worldState.current==="city";
 cityAdventure.hidden=!inCity;adventuresAway.hidden=inCity;
 document.querySelector("#adventure-location-name").textContent=worldLocations[worldState.current].title;
 if(!inCity){placeDetail.hidden=true;placeGrid.hidden=false;}
}
document.querySelectorAll("[data-city-place]").forEach(button=>button.addEventListener("click",()=>openCityPlace(button.dataset.cityPlace)));
document.querySelector("#place-back-button").addEventListener("click",()=>{
 placeDetail.hidden=true;placeGrid.hidden=false;placeFeedback.hidden=true;
});

/* Inventory state and UI. Empty slots are intentional until items are added to the game. */
const inventoryState={
 equipment:{helmet:null,chest:null,pants:null,boots:null,weapon:null,amulet1:null,amulet2:null,backpack:null},
 items:Array(10).fill(null),
 selected:null
};
const equipmentLabels={helmet:"Шлем",chest:"Нагрудник",pants:"Штаны",boots:"Сапоги",weapon:"Оружие",amulet1:"Амулет I",amulet2:"Амулет II",backpack:"Рюкзак"};
const raceWeaponHints={human:"Меч · лук",elf:"Лук · посох",dwarf:"Молот · топор",orc:"Топор · меч","dark-elf":"Клинки · посох",demonkin:"Клинок · посох"};
function renderInventory(){
 const raceKey=Object.prototype.hasOwnProperty.call(races,selectedRace)?selectedRace:"human";
 const race=races[raceKey];
 const art=document.querySelector("#inventory-race-art");
 if(art){const href="./assets/races.svg#"+raceKey;art.setAttribute("href",href);art.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",href);}
 document.querySelector("#inventory-character-race").textContent=race.name;
 document.querySelector("#screen-inventory").dataset.race=raceKey;
 document.querySelector("#inventory-character-name").textContent=document.querySelector("#hero-display-name").textContent||"Путник";
 document.querySelector("#weapon-slot-hint").textContent=raceWeaponHints[raceKey]||"Оружие этой расы";
 const backpack=inventoryState.equipment.backpack;
 const capacity=backpack&&Number.isInteger(backpack.capacity)?Math.max(10,Math.min(50,backpack.capacity)):10;
 const slots=document.querySelector("#inventory-slots");
 slots.replaceChildren();
 for(let index=0;index<capacity;index++){
  const item=inventoryState.items[index]||null;
  const button=document.createElement("button");
  button.type="button";button.className="inventory-slot"+(item?" has-item":"")+(inventoryState.selected==="bag:"+index?" is-selected":"");
  button.dataset.bagIndex=String(index);
  button.setAttribute("aria-label",item?("Ячейка "+(index+1)+": "+item.name):("Пустая ячейка "+(index+1)));
  const number=document.createElement("span");number.className="inventory-slot-number";number.textContent=String(index+1);
  const symbol=document.createElement("span");symbol.className="inventory-slot-symbol";symbol.textContent=item?(item.icon||"✧"):"＋";
  button.append(number,symbol);
  button.addEventListener("click",()=>inspectInventorySlot("bag:"+index));
  slots.append(button);
 }
 document.querySelector("#inventory-count").textContent=inventoryState.items.filter(Boolean).length+" / "+capacity;
 document.querySelector("#bag-capacity").textContent=capacity+" ячеек";
 document.querySelectorAll("[data-equipment-slot]").forEach(button=>{
  const key=button.dataset.equipmentSlot;
  const item=inventoryState.equipment[key];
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
 panel.classList.toggle("has-item",Boolean(item));
 if(item){
  kicker.textContent=isEquipment?"ЭКИПИРОВКА":"ПРЕДМЕТ В СУМКЕ";
  title.textContent=item.name||"Неизвестный предмет";
  description.textContent=item.description||"Описание этого предмета пока не добавлено.";
  icon.textContent=item.icon||"✧";
 }else{
  kicker.textContent=isEquipment?"СЛОТ ЭКИПИРОВКИ":"ЯЧЕЙКА СУМКИ";
  title.textContent=isEquipment?equipmentLabels[key]:"Ячейка "+(Number(key)+1);
  description.textContent=isEquipment?"Здесь пока ничего нет. Когда найдёшь подходящий предмет, его можно будет экипировать в этот слот.":"Эта ячейка пуста. Найденные предметы будут появляться здесь.";
  icon.textContent=isEquipment?"◇":"＋";
 }
 renderInventory();
}
document.querySelectorAll("[data-equipment-slot]").forEach(button=>button.addEventListener("click",()=>inspectInventorySlot("equipment:"+button.dataset.equipmentSlot)));
renderInventory();

/* Main navigation: screen switching and subtle synthesized UI feedback. */
const gameNav=document.querySelector("#bottom-game-nav");
if(gameNav){
 const navButtons=[...gameNav.querySelectorAll(".nav-item")];
 const screenPanels=[...document.querySelectorAll("[data-screen-panel]")];
 let activeScreen="map";
 let uiAudioContext=null;
 function playNavigationSound(){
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
  if(key===activeScreen)return;
  const target=screenPanels.find(panel=>panel.dataset.screenPanel===key);
  if(!target)return;
  activeScreen=key;
  if(key==="adventures")renderAdventuresLocation();
  const gameShell=document.querySelector(".game-shell");
  if(gameShell)gameShell.classList.toggle("inventory-mode",key==="inventory");
  if(key==="inventory")renderInventory();
  screenPanels.forEach(panel=>{
   const active=panel===target;
   panel.hidden=!active;
   panel.classList.toggle("is-active",active);
  });
  navButtons.forEach(button=>{
   const active=button.dataset.screen===key;
   button.classList.toggle("is-active",active);
   if(active)button.setAttribute("aria-current","page");
   else button.removeAttribute("aria-current");
  });
  window.scrollTo({top:0,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
 }
 navButtons.forEach(button=>button.addEventListener("click",()=>{
  playNavigationSound();
  switchGameScreen(button.dataset.screen);
 }));
}
