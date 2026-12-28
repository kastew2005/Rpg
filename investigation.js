/* Investigation foundation. Kept in a separate save slot so v1 character saves remain untouched. */
(function(){
  "use strict";
  const STORAGE_KEY="ashes-kingdom-investigation-v1";
  const VALID_STATUS=new Set(["unverified","confirmed","disproved"]);
  const MAX_RECORDS=500;
  let idCounter=0;

  function cleanText(value,max=500){
    return typeof value==="string"?value.trim().replace(/[\u0000-\u001f\u007f]/g,"").slice(0,max):"";
  }
  function makeId(prefix){
    idCounter+=1;
    return prefix+"-"+Date.now().toString(36)+"-"+idCounter.toString(36);
  }
  function normalizeRecord(record,kind){
    if(!record||typeof record!=="object")return null;
    const title=cleanText(record.title||record.name,120);
    if(!title)return null;
    return {
      id:cleanText(record.id,100)||makeId(kind),
      title,
      description:cleanText(record.description,1000),
      sourceId:cleanText(record.sourceId,100),
      status:VALID_STATUS.has(record.status)?record.status:"unverified",
      createdAt:Number.isFinite(record.createdAt)?record.createdAt:Date.now(),
      updatedAt:Number.isFinite(record.updatedAt)?record.updatedAt:Date.now()
    };
  }
  function normalizeState(raw){
    const source=raw&&typeof raw==="object"?raw:{};
    const take=(key,kind)=>Array.isArray(source[key])?source[key].slice(0,MAX_RECORDS).map(item=>normalizeRecord(item,kind)).filter(Boolean):[];
    const notes=Array.isArray(source.notes)?source.notes.slice(0,MAX_RECORDS).map(note=>{
      if(!note||typeof note!=="object")return null;
      const text=cleanText(note.text,2000);
      return text?{id:cleanText(note.id,100)||makeId("note"),text,createdAt:Number.isFinite(note.createdAt)?note.createdAt:Date.now(),updatedAt:Number.isFinite(note.updatedAt)?note.updatedAt:Date.now()}:null;
    }).filter(Boolean):[];
    const links=Array.isArray(source.links)?source.links.slice(0,MAX_RECORDS).map(link=>{
      if(!link||typeof link!=="object")return null;
      const fromId=cleanText(link.fromId,100),toId=cleanText(link.toId,100),label=cleanText(link.label,240);
      return fromId&&toId&&fromId!==toId?{id:cleanText(link.id,100)||makeId("link"),fromId,toId,label}:null;
    }).filter(Boolean):[];
    const contradictions=Array.isArray(source.contradictions)?source.contradictions.slice(0,MAX_RECORDS).map(item=>{
      if(!item||typeof item!=="object")return null;
      const firstId=cleanText(item.firstId,100),secondId=cleanText(item.secondId,100),description=cleanText(item.description,1000);
      return firstId&&secondId&&firstId!==secondId?{id:cleanText(item.id,100)||makeId("conflict"),firstId,secondId,description,status:["open","resolved"].includes(item.status)?item.status:"open"}:null;
    }).filter(Boolean):[];
    return {
      version:1,
      caseStatus:["not_started","investigating","ready_for_handoff"].includes(source.caseStatus)?source.caseStatus:"not_started",
      rumors:take("rumors","rumor"),
      clues:take("clues","clue"),
      sources:take("sources","source"),
      notes,
      links,
      contradictions,
      dialogueFlags:source.dialogueFlags&&typeof source.dialogueFlags==="object"?Object.fromEntries(Object.entries(source.dialogueFlags).filter(([key,value])=>/^[a-z0-9_]{1,80}$/i.test(key)&&typeof value==="boolean").slice(0,200)): {},
      updatedAt:Number.isFinite(source.updatedAt)?source.updatedAt:Date.now()
    };
  }
  let state=normalizeState(null);
  let storageAvailable=true;
  function persist(){
    state.updatedAt=Date.now();
    if(!storageAvailable)return false;
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));return true;}
    catch(error){storageAvailable=false;console.warn("Investigation data could not be saved:",error);return false;}
  }
  function load(){
    try{
      const raw=localStorage.getItem(STORAGE_KEY);
      if(!raw){state=normalizeState(null);return false;}
      const parsed=JSON.parse(raw);
      if(!parsed||parsed.version!==1)return false;
      state=normalizeState(parsed);
      return true;
    }catch(error){console.warn("Investigation data could not be loaded:",error);state=normalizeState(null);return false;}
  }
  function addRecord(collection,kind,data){
    const record=normalizeRecord(data,kind);
    if(!record)return null;
    if(state[collection].some(item=>item.id===record.id))return null;
    state[collection].push(record);
    if(state[collection].length>MAX_RECORDS)state[collection].shift();
    persist();
    return record.id;
  }
  function setStatus(collection,id,status){
    if(!VALID_STATUS.has(status))return false;
    const record=state[collection].find(item=>item.id===id);
    if(!record)return false;
    record.status=status;record.updatedAt=Date.now();persist();return true;
  }
  function addNote(text){
    const value=cleanText(text,2000);if(!value)return null;
    const note={id:makeId("note"),text:value,createdAt:Date.now(),updatedAt:Date.now()};
    state.notes.push(note);if(state.notes.length>MAX_RECORDS)state.notes.shift();persist();return note.id;
  }
  function addLink(fromId,toId,label){
    fromId=cleanText(fromId,100);toId=cleanText(toId,100);
    if(!fromId||!toId||fromId===toId)return null;
    const known=new Set([...state.rumors,...state.clues,...state.sources].map(item=>item.id));
    if(!known.has(fromId)||!known.has(toId))return null;
    if(state.links.some(item=>(item.fromId===fromId&&item.toId===toId)||(item.fromId===toId&&item.toId===fromId)))return null;
    const link={id:makeId("link"),fromId,toId,label:cleanText(label,240)};
    state.links.push(link);persist();return link.id;
  }
  function addContradiction(firstId,secondId,description){
    firstId=cleanText(firstId,100);secondId=cleanText(secondId,100);
    if(!firstId||!secondId||firstId===secondId)return null;
    const known=new Set([...state.rumors,...state.clues,...state.sources].map(item=>item.id));
    if(!known.has(firstId)||!known.has(secondId))return null;
    const exists=state.contradictions.some(item=>(item.firstId===firstId&&item.secondId===secondId)||(item.firstId===secondId&&item.secondId===firstId));
    if(exists)return null;
    const item={id:makeId("conflict"),firstId,secondId,description:cleanText(description,1000),status:"open"};
    state.contradictions.push(item);persist();return item.id;
  }
  function setCaseStatus(status){
    if(!["not_started","investigating","ready_for_handoff"].includes(status))return false;
    state.caseStatus=status;persist();return true;
  }
  function getSnapshot(){
    return JSON.parse(JSON.stringify(state));
  }
  load();
  window.AshesInvestigation=Object.freeze({
    storageKey:STORAGE_KEY,
    load,
    save:persist,
    getSnapshot,
    setCaseStatus,
    hasFlag:key=>state.dialogueFlags[cleanText(key,80)]===true,
    setFlag:(key,value=true)=>{
      key=cleanText(key,80);
      if(!/^[a-z0-9_]{1,80}$/i.test(key))return false;
      state.dialogueFlags[key]=value===true;persist();return true;
    },
    addRumor:data=>addRecord("rumors","rumor",data),
    addClue:data=>addRecord("clues","clue",data),
    addSource:data=>addRecord("sources","source",data),
    setRumorStatus:(id,status)=>setStatus("rumors",id,status),
    setClueStatus:(id,status)=>setStatus("clues",id,status),
    setSourceStatus:(id,status)=>setStatus("sources",id,status),
    addNote,
    addLink,
    addContradiction
  });
})();