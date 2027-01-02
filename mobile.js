// The outer view is separate from #game-menu, whose hidden state is part of save v1.
(() => {
 const byId=id=>document.getElementById(id);
 const title=byId("title-screen"),play=byId("play-view"),game=byId("game-menu");
 const resume=byId("continue-game"),create=byId("new-game"),summary=byId("hero-summary");
 let returnY=0;
 function mainMenu(){
  const hasHero=!game.hidden;
  returnY=window.scrollY;
  play.hidden=true;
  title.hidden=false;
  resume.hidden=!hasHero;
  create.disabled=hasHero||saveBlocked;
  create.classList.toggle("primary",!create.disabled);
  byId("retry-save").hidden=!saveBlocked;
  summary.classList.toggle("save-error",saveBlocked);
  const portrait=byId("resume-portrait");
  portrait.hidden=!hasHero||saveBlocked;
  portrait.dataset.face=byId("hero-avatar-art").dataset.face||"human";
  create.hidden=hasHero&&!saveBlocked;
  summary.textContent=saveBlocked
   ? byId("save-status").textContent+" Новый герой не заменит эти данные."
   : hasHero ? [byId("hero-display-name").textContent,byId("hero-display-race").textContent,"ур. "+characterLevel].join(" · ")+"\n"+worldLocations[worldState.current].title
   : "Создай героя и начни путь в Златоборе.";
  window.scrollTo({top:0,behavior:"instant"});
  (saveBlocked?byId("retry-save"):hasHero?resume:create).focus({preventScroll:true});
 }
 function enter(){
  title.hidden=true;
  play.hidden=false;
  window.scrollTo({top:returnY,behavior:"instant"});
  const heading=document.querySelector(game.hidden?".masthead h1":".game-screen.is-active h2");
  if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
 }
 resume.onclick=enter;
 create.onclick=enter;
 byId("creation-back").onclick=mainMenu;
 byId("retry-save").onclick=()=>location.reload();
 byId("about-open").onclick=()=>byId("about-game").showModal();
 const settings=byId("screen-settings");
 const status=byId("preferences-status");
 const openSettings=()=>{
  byId("return-title").hidden=!title.hidden;
  settings.showModal();
  settings.scrollTop=0;
 };
 byId("title-settings").onclick=openSettings;
 byId("settings-open-button").onclick=openSettings;
 byId("return-title").onclick=()=>{settings.close();mainMenu()};
 const prefs=[["show-marks","ashes-map-marks"],["nav-sound","ashes-nav-sound"],["large-text","ashes-large-text"],["scene-motion","ashes-motion"]];
 const unsaved=new Set();
 const updateSize=()=>{document.documentElement.classList.toggle("large-type",byId("large-text").checked);document.documentElement.classList.toggle("no-marks",!byId("show-marks").checked)};
 for(const [id,key] of prefs){
  const control=byId(id);
  try{
   const stored=localStorage.getItem(key);
   if(stored!==null&&id!=="scene-motion")control.checked=stored==="on";
  }catch{status.textContent="Настройки доступны только до закрытия страницы."}
  control.addEventListener("change",()=>{
   updateSize();
   try{
    localStorage.setItem(key,control.checked?"on":"off");
    unsaved.delete(id);
   }catch{unsaved.add(id)}
   status.textContent=unsaved.size?"Не удалось сохранить все настройки. Изменения действуют до закрытия страницы.":"Настройки сохранены на устройстве.";
  });
 }
 updateSize();
 if(!activeEnemy)mainMenu();
})();

// Keep the original dialogue buttons as the sole owners of flags and quest events.
window.TavernUI=(()=>{
 const talk=document.getElementById("talk");
 const transcript=document.getElementById("transcript");
 const lines=document.getElementById("lines");
 const reply=document.getElementById("reply");
 const speaker=document.getElementById("speaker");
 const choices=document.getElementById("choices");
 const scroller=talk.querySelector(".talk-scroll");
 let history=[];
 function show(name,id,text,next,options=[]){
  const portrait=witnessPortrait(id)||window.Atlas?.glyph(id);
  speaker.textContent="";
  if(portrait)speaker.append(portrait);
  speaker.append(document.createTextNode(name));
  reply.textContent=text;
  choices.replaceChildren();
  function choice(button,primary=false){
   const option=document.createElement("button");
   option.type="button";
   option.className="ui-button"+(primary?" primary":"");
   option.textContent=button.textContent;
   option.addEventListener("click",()=>button.click(),{once:true});
   choices.append(option);
  }
  if(next)choice(next,true);
  for(const [label,respond] of options){
   const option=document.createElement("button");
   option.type="button";option.className="ui-button";option.textContent=label;
   option.addEventListener("click",respond,{once:true});choices.append(option);
  }
  document.querySelectorAll(".investigation-witnesses button:enabled").forEach(button=>{
   if(button.dataset.speaker!==id)choice(button);
  });
  transcript.open=false;
  transcript.hidden=!history.length;
  lines.replaceChildren(...history.map(entry=>{
   const line=document.createElement("p");
   const who=document.createElement("strong");
   who.textContent=entry.name;
   line.append(who,document.createTextNode(entry.text));
   return line;
  }));
  history.push({name,text});
  if(history.length>12)history.shift();
  if(!talk.open)talk.showModal();
  scroller.scrollTop=0;
  scroller.focus({preventScroll:true});
 }

 return {show,reset(){history=[]}};
})();

// Mirror feedback only if the existing status region is outside the visible area.
(() => {
 const toast=document.getElementById("action-message");
 const nav=document.getElementById("bottom-game-nav");
 let timer;
 const hide=()=>{toast.hidden=true;window.clearTimeout(timer)};
 nav.addEventListener("click",hide);
 window.actionMessage=source=>{
  hide();
  const box=source.getBoundingClientRect();
  const bottom=Math.min(window.visualViewport?.height||innerHeight,nav.getBoundingClientRect().top||innerHeight);
  if(!box.height||(box.top>=0&&box.bottom<=bottom))return;
  toast.textContent=source.textContent;
  toast.hidden=false;
  timer=window.setTimeout(hide,3500);
 };
})();

// The hero is already saved before this one-time transition starts.
window.showArrival=()=>{
 const panel=document.getElementById("arrival");
 if(!panel.showModal)return;
 const duration=1800;
 panel.style.setProperty("--arrival-time",duration+"ms");
 panel.querySelector(".likeness").dataset.face=document.getElementById("hero-avatar-art").dataset.face;
 document.getElementById("arrival-name").textContent=document.getElementById("hero-display-name").textContent+" · "+document.getElementById("hero-display-race").textContent;
 panel.showModal();
 const panorama=document.querySelector(".city-location-art");
 const ready=panorama?.decode?.().catch(()=>{});
 const wait=ms=>new Promise(resolve=>window.setTimeout(resolve,ms));
 Promise.all([wait(duration),Promise.race([ready,wait(3500)])]).then(()=>{
  if(panel.open)panel.close();
 });
};
bindGuide();
