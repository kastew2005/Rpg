/* Investigation journal v2. Separate from the character save; migrates v1 data in place. */
(function(){
 "use strict";
 const STORAGE_KEY="ashes-kingdom-investigation-v1";
 const BACKUP_KEY="ashes-kingdom-investigation-backup-v1";
 const PREVIOUS_BACKUP_KEY="ashes-kingdom-investigation-backup-previous-v1";
 const RECOVERY_PREFIX="ashes-kingdom-investigation-recovery-v1-";
 const VALID_STATUS=new Set(["unverified","confirmed","disproved"]);
 const MAX_RECORDS=500,MAX_EVENTS=1000;
 let idCounter=0,storageAvailable=true,storageBlocked=false,gameTime={day:1,minutes:480};
 function cleanText(value,max=500){return typeof value==="string"?value.trim().replace(/[\u0000-\u001f\u007f]/g,"").slice(0,max):"";}
 function makeId(prefix){idCounter++;return prefix+"-"+Date.now().toString(36)+"-"+idCounter.toString(36);}
 function stamp(){return {day:gameTime.day,minutes:gameTime.minutes};}
 function normalizeRecord(record,kind){
  if(!record||typeof record!=="object")return null;
  const title=cleanText(record.title||record.name,120);if(!title)return null;
  return {id:cleanText(record.id,100)||makeId(kind),title,description:cleanText(record.description,1000),sourceId:cleanText(record.sourceId,100),status:VALID_STATUS.has(record.status)?record.status:"unverified",createdAt:Number.isFinite(record.createdAt)?record.createdAt:Date.now(),updatedAt:Number.isFinite(record.updatedAt)?record.updatedAt:Date.now(),gameTime:record.gameTime&&Number.isFinite(record.gameTime.day)&&Number.isFinite(record.gameTime.minutes)?{day:Math.max(1,Math.floor(record.gameTime.day)),minutes:Math.max(0,Math.min(1439,Math.floor(record.gameTime.minutes)))}:stamp()};
 }
 function normalizeState(raw){
  const source=raw&&typeof raw==="object"?raw:{};
  const take=(key,kind)=>Array.isArray(source[key])?source[key].slice(0,MAX_RECORDS).map(item=>normalizeRecord(item,kind)).filter(Boolean):[];
  const notes=Array.isArray(source.notes)?source.notes.slice(0,MAX_RECORDS).map(note=>{
   if(!note||typeof note!=="object")return null;const text=cleanText(note.text,2000);if(!text)return null;
   return {id:cleanText(note.id,100)||makeId("note"),text,relatedId:cleanText(note.relatedId,100),important:note.important===true,createdAt:Number.isFinite(note.createdAt)?note.createdAt:Date.now(),updatedAt:Number.isFinite(note.updatedAt)?note.updatedAt:Date.now(),gameTime:note.gameTime&&Number.isFinite(note.gameTime.day)?note.gameTime:stamp()};
  }).filter(Boolean):[];
  const links=Array.isArray(source.links)?source.links.slice(0,MAX_RECORDS).map(link=>{
   if(!link||typeof link!=="object")return null;const fromId=cleanText(link.fromId,100),toId=cleanText(link.toId,100),label=cleanText(link.label,240);
   return fromId&&toId&&fromId!==toId?{id:cleanText(link.id,100)||makeId("link"),fromId,toId,label,createdAt:Number.isFinite(link.createdAt)?link.createdAt:Date.now()}:null;
  }).filter(Boolean):[];
  const contradictions=Array.isArray(source.contradictions)?source.contradictions.slice(0,MAX_RECORDS).map(item=>{
   if(!item||typeof item!=="object")return null;const firstId=cleanText(item.firstId,100),secondId=cleanText(item.secondId,100),description=cleanText(item.description,1000);
   return firstId&&secondId&&firstId!==secondId?{id:cleanText(item.id,100)||makeId("conflict"),firstId,secondId,description,status:["open","resolved"].includes(item.status)?item.status:"open",createdAt:Number.isFinite(item.createdAt)?item.createdAt:Date.now(),updatedAt:Number.isFinite(item.updatedAt)?item.updatedAt:Date.now()}:null;
  }).filter(Boolean):[];
  const events=Array.isArray(source.events)?source.events.slice(-MAX_EVENTS).map(event=>{
   if(!event||typeof event!=="object")return null;const title=cleanText(event.title,140);if(!title)return null;
   return {id:cleanText(event.id,100)||makeId("event"),type:cleanText(event.type,40)||"note",title,description:cleanText(event.description,500),createdAt:Number.isFinite(event.createdAt)?event.createdAt:Date.now(),gameTime:event.gameTime&&Number.isFinite(event.gameTime.day)?event.gameTime:stamp()};
  }).filter(Boolean):[];
  const prefs=source.notificationPrefs&&typeof source.notificationPrefs==="object"?source.notificationPrefs:{};
  return {version:2,caseStatus:["not_started","investigating","ready_for_handoff"].includes(source.caseStatus)?source.caseStatus:"not_started",rumors:take("rumors","rumor"),clues:take("clues","clue"),documents:take("documents","document"),sources:take("sources","source"),notes,links,contradictions,events,unreadCount:Math.max(0,Math.min(MAX_EVENTS,Math.floor(Number(source.unreadCount)||0))),notificationPrefs:{newRecords:prefs.newRecords!==false,conflicts:prefs.conflicts!==false,changes:prefs.changes!==false},dialogueFlags:source.dialogueFlags&&typeof source.dialogueFlags==="object"?Object.fromEntries(Object.entries(source.dialogueFlags).filter(([key,value])=>/^[a-z0-9_]{1,80}$/i.test(key)&&typeof value==="boolean").slice(0,200)): {},updatedAt:Number.isFinite(source.updatedAt)?source.updatedAt:Date.now()};
 }
 let state=normalizeState(null);
 function event(type,title,description){
  const item={id:makeId("event"),type,title:cleanText(title,140),description:cleanText(description,500),createdAt:Date.now(),gameTime:stamp()};
  state.events.push(item);if(state.events.length>MAX_EVENTS)state.events.shift();state.unreadCount=Math.min(MAX_EVENTS,state.unreadCount+1);
  if(state.notificationPrefs[type==="conflict"?"conflicts":type==="change"?"changes":"newRecords"])window.dispatchEvent(new CustomEvent("ashes-investigation-notice",{detail:item}));
 }
 function persist(allowRecovery=false){
  if(storageBlocked&&!allowRecovery)return false;
  state.updatedAt=Date.now();
  try{
   localStorage.setItem(STORAGE_KEY,JSON.stringify(state));
   storageAvailable=true;storageBlocked=false;
   window.dispatchEvent(new CustomEvent("ashes-investigation-updated"));
   return true;
  }catch(error){
   storageAvailable=false;
   console.warn("Investigation data could not be saved:",error);
   return false;
  }
 }
 function load(){
  try{
   const raw=localStorage.getItem(STORAGE_KEY);
   if(!raw){state=normalizeState(null);storageAvailable=true;storageBlocked=false;return false;}
   let parsed;
   try{parsed=JSON.parse(raw);}
   catch(error){storageBlocked=true;console.warn("Investigation data is corrupt; writes are blocked to protect the original journal.",error);return false;}
   if(!parsed||![1,2].includes(parsed.version)){
    storageBlocked=true;
    console.warn("Investigation data uses an unsupported version; writes are blocked to protect the original journal.");
    return false;
   }
   state=normalizeState(parsed);
   storageAvailable=true;storageBlocked=false;
   return true;
  }catch(error){
   storageAvailable=false;
   storageBlocked=true;
   console.warn("Investigation data could not be read; journal writes are blocked.",error);
   return false;
  }
 }
 function addRecord(collection,kind,data){
  if(storageBlocked)return null;
  const record=normalizeRecord(data,kind);if(!record)return null;
  const existing=state[collection].find(item=>item.id===record.id);
  if(existing){if(data.description&&existing.description!==record.description){existing.description=record.description;existing.updatedAt=Date.now();event("change","Запись дополнена: "+existing.title,"В журнал добавлены новые сведения.");persist();}return existing.id;}
  state[collection].push(record);if(state[collection].length>MAX_RECORDS)state[collection].shift();
  event("record","Новая запись: "+record.title,"Добавлено в журнал расследования.");persist();return record.id;
 }
 function setStatus(collection,id,status){
  if(storageBlocked)return false;
  if(!VALID_STATUS.has(status))return false;const record=state[collection].find(item=>item.id===id);if(!record)return false;
  if(record.status===status)return true;record.status=status;record.updatedAt=Date.now();event("change","Изменён статус: "+record.title,"Новый статус: "+statusLabel(status)+".");persist();return true;
 }
 function statusLabel(status){return status==="confirmed"?"Подтверждено":status==="disproved"?"Опровергнуто":"Не проверено";}
 function addNote(text,relatedId="",important=false){
  if(storageBlocked)return null;
  const value=cleanText(text,2000);if(!value)return null;const note={id:makeId("note"),text:value,relatedId:cleanText(relatedId,100),important:important===true,createdAt:Date.now(),updatedAt:Date.now(),gameTime:stamp()};
  state.notes.push(note);if(state.notes.length>MAX_RECORDS)state.notes.shift();event("record","Новая заметка героя","Добавлена личная запись.");persist();return note.id;
 }
 function updateNote(id,changes){
  if(storageBlocked)return false;
  const note=state.notes.find(item=>item.id===id);if(!note||!changes||typeof changes!=="object")return false;
  if(typeof changes.text==="string"){const text=cleanText(changes.text,2000);if(!text)return false;note.text=text;}
  if("relatedId" in changes)note.relatedId=cleanText(changes.relatedId,100);
  if("important" in changes)note.important=changes.important===true;
  note.updatedAt=Date.now();event("change","Изменена личная заметка","Герой обновил собственные записи.");persist();return true;
 }
 function deleteNote(id){if(storageBlocked)return false;const index=state.notes.findIndex(item=>item.id===id);if(index<0)return false;state.notes.splice(index,1);event("change","Удалена личная заметка","Одна из записей героя удалена.");persist();return true;}
 function addLink(fromId,toId,label){
  if(storageBlocked)return null;
  fromId=cleanText(fromId,100);toId=cleanText(toId,100);if(!fromId||!toId||fromId===toId)return null;
  const known=new Set([...state.rumors,...state.clues,...state.documents,...state.sources].map(item=>item.id));if(!known.has(fromId)||!known.has(toId))return null;
  if(state.links.some(item=>(item.fromId===fromId&&item.toId===toId)||(item.fromId===toId&&item.toId===fromId)))return null;
  const link={id:makeId("link"),fromId,toId,label:cleanText(label,240),createdAt:Date.now()};state.links.push(link);event("record","Создана связь между записями",link.label||"Игрок связал два свидетельства.");persist();return link.id;
 }
 function addContradiction(firstId,secondId,description){
  if(storageBlocked)return null;
  firstId=cleanText(firstId,100);secondId=cleanText(secondId,100);if(!firstId||!secondId||firstId===secondId)return null;
  const known=new Set([...state.rumors,...state.clues,...state.documents,...state.sources].map(item=>item.id));if(!known.has(firstId)||!known.has(secondId))return null;
  const exists=state.contradictions.find(item=>(item.firstId===firstId&&item.secondId===secondId)||(item.firstId===secondId&&item.secondId===firstId));if(exists)return exists.id;
  const item={id:makeId("conflict"),firstId,secondId,description:cleanText(description,1000),status:"open",createdAt:Date.now(),updatedAt:Date.now()};state.contradictions.push(item);
  event("conflict","Обнаружено противоречие",item.description||"Две записи содержат несовпадающие версии.");persist();return item.id;
 }
 function setContradictionStatus(id,status){if(storageBlocked)return false;const item=state.contradictions.find(value=>value.id===id);if(!item||!["open","resolved"].includes(status))return false;if(item.status===status)return true;item.status=status;item.updatedAt=Date.now();event("change",status==="resolved"?"Противоречие отмечено как разрешённое":"Противоречие снова открыто",item.description);persist();return true;}
 function setCaseStatus(status){if(storageBlocked)return false;if(!["not_started","investigating","ready_for_handoff"].includes(status))return false;state.caseStatus=status;persist();return true;}
 function setGameTime(day,minutes){gameTime={day:Math.max(1,Math.floor(Number(day)||1)),minutes:Math.max(0,Math.min(1439,Math.floor(Number(minutes)||0)))};}
 function setNotificationPrefs(prefs){if(storageBlocked)return false;if(!prefs||typeof prefs!=="object")return false;state.notificationPrefs={newRecords:prefs.newRecords!==false,conflicts:prefs.conflicts!==false,changes:prefs.changes!==false};persist();return true;}
 function markRead(){if(storageBlocked)return false;state.unreadCount=0;return persist();}
 function createBackup(){
  if(storageBlocked)return false;
  try{
   const serialized=JSON.stringify({backupVersion:1,createdAt:Date.now(),data:state});
   localStorage.setItem(BACKUP_KEY,serialized);
   if(localStorage.getItem(BACKUP_KEY)!==serialized)return false;
   return true;
  }catch(error){console.warn("Investigation backup failed:",error);return false;}
 }
 function restoreBackup(){
  let backupRaw,backup,previousRaw;
  try{
   backupRaw=localStorage.getItem(BACKUP_KEY);
   if(!backupRaw)return false;
   backup=JSON.parse(backupRaw);
   if(!backup||backup.backupVersion!==1||!backup.data||![1,2].includes(backup.data.version))return false;
   previousRaw=localStorage.getItem(STORAGE_KEY);
  }catch(error){
   console.warn("Investigation backup could not be inspected:",error);
   return false;
  }
  const previousState=state;
  try{
   if(storageBlocked){
    const archive={format:"ashes-kingdom-investigation-recovery",version:1,createdAt:Date.now(),primaryRaw:previousRaw,backupRaw};
    const serialized=JSON.stringify(archive);
    let recoveryKey="";
    for(let attempt=0;attempt<20;attempt++){
     recoveryKey=RECOVERY_PREFIX+Date.now().toString(36)+"-"+attempt.toString(36);
     if(localStorage.getItem(recoveryKey)===null)break;
     recoveryKey="";
    }
    if(!recoveryKey)return false;
    localStorage.setItem(recoveryKey,serialized);
    if(localStorage.getItem(recoveryKey)!==serialized)return false;
   }else{
    const previousBackup=JSON.stringify({backupVersion:1,createdAt:Date.now(),data:previousState});
    localStorage.setItem(PREVIOUS_BACKUP_KEY,previousBackup);
    if(localStorage.getItem(PREVIOUS_BACKUP_KEY)!==previousBackup)return false;
   }
   state=normalizeState(backup.data);
   if(persist(true))return true;
   state=previousState;
   return false;
  }catch(error){
   state=previousState;
   console.warn("Investigation backup restore failed:",error);
   return false;
  }
 }
 function exportData(){return JSON.stringify({format:"ashes-kingdom-investigation",exportVersion:1,exportedAt:Date.now(),data:state},null,2);}
 function importData(raw){
  if(storageBlocked)return false;
  let previousState=state;
  try{
   const parsed=typeof raw==="string"?JSON.parse(raw):raw;
   if(!parsed||parsed.format!=="ashes-kingdom-investigation"||![1,2].includes(parsed.data?.version))return false;
   const payload=parsed.data;
   const requiredCollections=["rumors","clues","documents","sources","notes","links","contradictions","events"];
   if(!payload||typeof payload!=="object"||Array.isArray(payload)||
      requiredCollections.some(key=>!Array.isArray(payload[key]))||
      (payload.dialogueFlags!==undefined&&(!payload.dialogueFlags||typeof payload.dialogueFlags!=="object"||Array.isArray(payload.dialogueFlags)))||
      (payload.caseStatus!==undefined&&!["not_started","investigating","ready_for_handoff"].includes(payload.caseStatus)))return false;
   const incoming=normalizeState(payload);
   if(!createBackup())return false;
   state=incoming;
   if(persist())return true;
   state=previousState;
   return false;
  }catch(error){
   state=previousState;
   console.warn("Investigation import failed:",error);
   return false;
  }
 }
 function getSnapshot(){return JSON.parse(JSON.stringify(state));}
 load();
 window.AshesInvestigation=Object.freeze({storageKey:STORAGE_KEY,backupKey:BACKUP_KEY,load,save:persist,getSnapshot,setGameTime,markRead,createBackup,restoreBackup,exportData,importData,setCaseStatus,hasFlag:key=>state.dialogueFlags[cleanText(key,80)]===true,setFlag:(key,value=true)=>{if(storageBlocked)return false;key=cleanText(key,80);if(!/^[a-z0-9_]{1,80}$/i.test(key))return false;const changed=state.dialogueFlags[key]!== (value===true);state.dialogueFlags[key]=value===true;if(changed&&value===true)event("record","Новая зацепка","Герой получил новую информацию.");persist();return true;},addRumor:data=>addRecord("rumors","rumor",data),addClue:data=>addRecord("clues","clue",data),addDocument:data=>addRecord("documents","document",data),addSource:data=>addRecord("sources","source",data),setRumorStatus:(id,status)=>setStatus("rumors",id,status),setClueStatus:(id,status)=>setStatus("clues",id,status),setDocumentStatus:(id,status)=>setStatus("documents",id,status),setNotificationPrefs,setSourceStatus:(id,status)=>setStatus("sources",id,status),addNote,updateNote,deleteNote,addLink,addContradiction,setContradictionStatus});
})();