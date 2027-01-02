// One set of engraved glyphs for controls and map markers.
window.Atlas=(()=>{
 const shapes={
  spark:"M13 2c1 6-7 7-5 12q-3-1-3-4C-1 24 22 26 20 12l-3-6q1 5-2 6 2-6-2-10zM12 14q-5 6 0 7 5-2 0-7",
  step:"M21 6l-7 6 7 6M13 6l-7 6 7 6M6 4L2 12l4 8",
  parry:"M3 5l8-3 8 3v6q0 7-8 11-7-4-8-11zM8 16l8-9M8 11l5 5M16 7l5-4",
  aim:"M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M12 2v6m0 8v6M2 12h6m8 0h6",
  sprig:"M4 21l13-14M8 17C0 4 15 7 21 2q0 19-13 15M12 13v-3m0 3h4",
  drain:"M12 2Q5 11 5 15a7 7 0 0 0 14 0Q19 11 12 2M8 14l4 4 4-4M12 18v-8",
  xp:"M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z",
  gardens:"M12 21V10M12 18Q3 18 2 10q8 0 10 8M12 18q9 0 10-8-8 0-10 8 M12 2Q5 7 12 11 19 7 12 2Z",
  kilns:"M3 21V10L8 4h8l5 6v11H3z M9 20c-5-6 2-6 3-11 0 4 8 6 3 11M7 2h10",
  courts:"M2 5l5 5 5-7 5 7 5-5-3 13H5z M5 21h14M11 13l1-2 1 2-1 2z",
  map:"M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z M9 2v17 M15 5v17 M4 12l3-3m10 5 3-3",
  adventures:"M4 20 18 6m-2-1 6-3-2 6-11 10-3-3z M3 13l8 8M3 3l4 1 4 5-2 2-5-4z M14 16l6 5m-6 0 7-7",
  inventory:"M4 9Q4 5 8 5h8q4 0 4 4l1 11q0 2-3 2H6q-3 0-3-2z M9 5V2h6v3M4 10l8 4 8-4M10 13v3h4v-3M7 17v4m10-4v4",
  character:"M3 5l9-3 9 3v6q0 7-9 11-9-4-9-11z M12 6l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z",
  investigation:"M5 2h15v17H6a2 2 0 0 0 0 4h14M4 21V4Q4 2 6 2 M8 3v15 M11 7h6m-6 4h4 M15 19v4l2-2 2 2v-4",
  city:"M2 21V7h5v5h10V7h5v14H2z M2 7l2-4 3 4m10 0 3-4 2 4M9 12V6l3-5 3 5v6M10 21v-4a2 2 0 0 1 4 0v4",
  forest:"M12 1 6 10h3l-5 5h4l-6 5h20l-6-5h4l-5-5h3z M12 20v3",
  ruins:"M2 21h20M4 18h16M6 17V9h3v8m6 0V9h3v8M3 7l9-5 4 2-2 3z M18 6h3v2",
  gremlinLair:"M2 20 4 10l6-7 8 2 4 11v4h-5l-1-8-4-3-4 4-1 7z M10 5l2 4m6-3-2 6",
  lock:"M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0v3 M12 14v3",
  buyer:"M12 2v18M6 21h12M3 6h18M5 6l-4 9h8zM19 6l-4 9h8z",
  merchant:"M3 10v11h18V10M2 10l3-7h14l3 7q-2 4-5 0-2 4-5 0-3 4-5 0-3 4-5 0zM9 21v-6h6v6",
  home:"M2 12 12 3l10 9M5 10v11h14V10M10 21v-7h4v7M16 6V3h3v6",
  tavern:"M4 7h13v13H4z M17 9h3q4 6-3 7M8 10v7m5-7v7M4 7q-2-5 4-4 4-4 6 0 5-1 3 4",
  helmet:"M3 13Q3 3 12 3t9 10v7l-6 2v-7l4-3-7 1-7-1 4 3v7l-6-2zM12 2v15",
  chest:"M8 2q4 7 8 0l6 4-4 6 1 8-7 2-7-2 1-8-4-6zM12 7v12M6 11l6 3 6-3",
  pants:"M6 3h12l2 18h-6l-2-10-2 10H4zM6 7h12",
  boots:"M8 2h12v18l-3 2H3v-4l8-5zM9 6h10M4 19h15",
  weapon:"M3 21l6-6m-5-2 7 7M7 13 16 4l6-2-2 6-9 9zM10 14l8-8",
  amulet1:"M4 2l8 8 8-8M12 10l6 6-6 6-6-6zM12 15v2",
  amulet2:"M5 2l7 8 7-8M12 10a6 6 0 1 1-1 0zM10 16l2-2 2 2-2 2z",
  strong:"M3 21 19 5M8 3q7 1 13 8l-4 8-5-8-8-4z",
  hide:"M2 12q10-13 20 0-10 13-20 0zM12 9a3 3 0 1 0 .1 0M3 21 21 3",
  settings:"M12 2l3 3 4 0 0 4 3 3-3 3v4h-4l-3 3-3-3H5v-4l-3-3 3-3V5h4zM12 8a4 4 0 1 0 .1 0",
  health:"M12 21 3 12Q-1 5 6 4q4-1 6 4 3-5 6-4 7 1 3 8z",
  mana:"M12 2 4 10l8 12 8-12zM4 10h16M12 2v20",
  energy:"M14 1 4 14h7l-1 9 10-14h-7z",
  sun:"M12 7a5 5 0 1 0 .1 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2",
  moon:"M19 18A10 10 0 0 1 8 3Q4 17 19 18z M16 3v6m-3-3h6",
  horizon:"M2 16h20M6 16a6 6 0 0 1 12 0M12 3v4M3 7l3 3m12 0 3-3M5 20h14",
  compass:"M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M16 7l-2 7-7 3 3-7z"
 };
 function glyph(name){
  name=({dodge:"step",gather:"sprig",accuracy:"aim",trade:"buyer",damage:"weapon",heal:"health",victoryHeal:"health",lowDamage:"strong",edge:"weapon",ash:"spark",watch:"parry"})[name]||name;
  const ns="http://www.w3.org/2000/svg";
  const svg=document.createElementNS(ns,"svg"),path=document.createElementNS(ns,"path");
  svg.setAttribute("class","etch");
  svg.setAttribute("viewBox","0 0 24 24");
  svg.setAttribute("aria-hidden","true");
  path.setAttribute("d",shapes[name]||shapes.compass);
  svg.append(path);
  return svg;
 }
 function pin(button){
  button.querySelector(".pin-symbol").replaceChildren(glyph(button.disabled||button.classList.contains("is-locked")?"lock":button.dataset.location));
 }
 function equipment(button,texture){
  const name=button.dataset.equipmentSlot;
  button.querySelector(".equipment-slot-icon").replaceChildren(texture||glyph(name==="backpack"?"inventory":name));
 }
 document.querySelectorAll(".map-pin").forEach(pin);
 document.querySelectorAll(".nav-item").forEach(b=>b.querySelector("svg").replaceWith(glyph(b.dataset.screen)));
 document.querySelectorAll(".city-place-card").forEach(b=>b.querySelector(".city-place-icon").replaceChildren(glyph(b.dataset.cityPlace)));
 document.querySelectorAll(".combat-action strong").forEach(title=>{
  const action=title.parentElement.dataset.combatAction;
  title.prepend(glyph(action==="normal"?"weapon":action||"inventory"));
 });
 for(const key of ["health","mana","energy"]){
  document.querySelector(".vital-row."+key+" .vital-label span").replaceChildren(glyph(key));
 }
 document.querySelectorAll(".settings-open-button span,#screen-settings .future-screen-icon").forEach(el=>el.replaceChildren(glyph("settings")));
 document.querySelector(".current-location-icon").replaceChildren(glyph("compass"));

 const zoom=document.querySelector("#map-zoom");
 const frame=document.querySelector("#map-frame");
 function magnify(enabled){
  frame.classList.toggle("magnified",enabled);
  zoom.setAttribute("aria-pressed",String(enabled));
  zoom.textContent=enabled?"Вся карта":"Увеличить";
  const target=frame.querySelector(".map-pin.is-selected");
  frame.scrollLeft=enabled?target.offsetLeft-frame.clientWidth/2:0;
  frame.scrollTop=enabled?target.offsetTop-frame.clientHeight/2:0;
 }
 zoom.addEventListener("click",()=>magnify(!frame.classList.contains("magnified")));
 frame.addEventListener("keydown",event=>{if(event.key==="Escape")magnify(false)});
 let drag;
 frame.addEventListener("pointerdown",event=>{
  if(event.pointerType!=="mouse"||event.button!==0||!frame.classList.contains("magnified")||event.target.closest("button"))return;
  frame.setPointerCapture(event.pointerId);
  drag={x:event.clientX+frame.scrollLeft,y:event.clientY+frame.scrollTop};
  frame.querySelector(".map-canvas").classList.add("dragging");
 });
 frame.addEventListener("pointermove",e=>{
  if(!drag)return;
  frame.scrollLeft=drag.x-e.clientX;
  frame.scrollTop=drag.y-e.clientY;
 });
 frame.addEventListener("lostpointercapture",()=>{drag=null;frame.querySelector(".map-canvas").classList.remove("dragging")});
 return {pin,equipment,glyph};
})();
