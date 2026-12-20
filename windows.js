"use strict";
// Live windows keep their original controls and listeners; only their presentation changes.
(()=>{
 const top=document.querySelector(".live-top-grid");
 const deck=document.createElement("main");deck.className="window-deck";deck.setAttribute("aria-label","Live performance windows");
 top.before(deck);
 const windows=new Map(),activePointers=new Map();let active=null;
 let followPausedUntil=0,followScrollUntil=0,pinnedGraphName=null,pinnedGraphUntil=0;
 const now=()=>Date.now(),IDLE_MS=5*60*1000;
 const windowIcons={transport:"⏱️",performance:"⚡",synth:"🎹",ms:"🔉",rhythm:"🎼",kit:"🧰",drums:"💥",variation:"🎲",levels:"🎚️",compressor:"🗜️",sequence:"🟩",masterfx:"🌀"};
 const eventIcons={mute:"🔇",solo:"🎧",fill:"🥁",repeat:"🔁",hall:"🏛️",clap:"👏",delay:"🕰️",synthdelay:"🎛️",release:"✂️",filters:"🔻",synth:windowIcons.levels,tempo:windowIcons.transport,rhythm:windowIcons.rhythm,compressor:windowIcons.compressor,drums:windowIcons.drums,synthdesign:windowIcons.synth,basspattern:"🎸",melodypattern:"🎵",arppattern:"✨",swing:"🪇",kit:windowIcons.kit,variation:windowIcons.variation,sequence:windowIcons.sequence,ready:"⚡"};
 function eventIcon(name){return eventIcons[String(name).replace(/^manual:/,"")]||"⚡"}
 function eventLabel(name,label){return eventIcon(name)+" "+label}
 function one(selector){return document.querySelector(selector)}
 function group(node,cls){
  const panel=document.createElement("section");panel.className="panel "+cls;panel.append(node);return panel;
 }
 function create(key,title,emoji,theme,node,{closed=true,heading=null}={}){
  if(!node)return;
  emoji=windowIcons[key]||emoji;
  const win=document.createElement("article");win.className="workspace-window "+theme;win.dataset.window=key;win.setAttribute("aria-label",title);
  const header=document.createElement("div");header.className="window-header";
  const titleBtn=document.createElement("button");titleBtn.type="button";titleBtn.className="window-title";titleBtn.innerHTML='<span class="window-emoji" aria-hidden="true">'+emoji+'</span><span>'+title+'</span>';titleBtn.setAttribute("aria-controls","window-body-"+key);
  const toggle=document.createElement("button");toggle.type="button";toggle.className="window-toggle";
  const lock=document.createElement("button");lock.type="button";lock.className="window-lock";lock.setAttribute("aria-pressed","false");
  const toTop=document.createElement("button");toTop.type="button";toTop.className="window-to-top";toTop.textContent="↑ TOP";toTop.title="Move "+title+" to the top and lock its position";toTop.setAttribute("aria-label",toTop.title);
  header.append(titleBtn,toTop,lock,toggle);
  const body=document.createElement("div");body.className="window-body";body.id="window-body-"+key;
  if(heading){const h=node.querySelector(heading);if(h)h.classList.add("window-original-title")}
  body.append(node);win.append(header,body);deck.append(win);
  const item={key,title,win,body,titleBtn,toggle,lock,toTop,last:now(),closed:false,locked:false};windows.set(key,item);
  updateLock(item);
  lock.onclick=()=>{item.locked=!item.locked;select(item);updateLock(item)};
  toTop.onclick=()=>{
   select(item);item.locked=true;
   // Explicit promotion is allowed to change position; all later sorting honors locks.
   applyOrder([item,...orderedItems().filter(x=>x!==item)]);
   updateLock(item);window.scrollTo({top:0,behavior:"instant"});
  };
  const toggleWindow=()=>{select(item);setClosed(item,!item.closed)};
  toggle.onclick=toggleWindow;titleBtn.onclick=toggleWindow;
  setClosed(item,closed,false);
  return item;
 }
 function updateLock(item){
  const position=Array.from(deck.children).indexOf(item.win)+1;
  item.lock.textContent=item.locked?"🔒":"🔓";
  item.lock.setAttribute("aria-pressed",String(item.locked));
  item.lock.setAttribute("aria-label",(item.locked?"Unlock ":"Lock ")+item.title+" position "+position);
  item.lock.title=item.locked?"Locked at position "+position+" · click to unlock":"Lock "+item.title+" at position "+position;
  item.win.classList.toggle("window-locked",item.locked);
 }
 function setClosed(item,closed,focus=true){
  item.closed=closed;item.win.classList.toggle("window-closed",closed);item.body.hidden=closed;
  item.titleBtn.setAttribute("aria-expanded",String(!closed));item.toggle.setAttribute("aria-expanded",String(!closed));
  item.toggle.textContent=closed?"+":"×";item.toggle.setAttribute("aria-label",(closed?"Open ":"Close ")+item.title);
  if(item.key==="sequence"){const details=item.body.querySelector("details");if(details)details.open=!closed}
  if(!closed)item.last=now();
  if(closed&&focus&&item.body.contains(document.activeElement))item.titleBtn.focus({preventScroll:true});
 }
 function select(item){
  if(!item)return;
  item.last=now();if(active&&active!==item)active.win.classList.remove("window-active");active=item;item.win.classList.add("window-active");
 }
 function orderedItems(){return Array.from(deck.children).map(win=>windows.get(win.dataset.window))}
 function applyOrder(order,anchor=null){
  const focused=document.activeElement,previousY=anchor?.win.getBoundingClientRect().top;
  order.forEach((item,i)=>{
   const ref=deck.children[i];if(item.win===ref)return;
   if(typeof deck.moveBefore==="function")deck.moveBefore(item.win,ref||null);
   else deck.insertBefore(item.win,ref||null);
  });
  if(focused instanceof HTMLElement&&focused.isConnected&&document.activeElement!==focused)focused.focus({preventScroll:true});
  order.forEach(updateLock);
  if(anchor&&previousY!==undefined)window.scrollBy({top:anchor.win.getBoundingClientRect().top-previousY,behavior:"instant"});
 }
 function reorderUnlocked(reorder,anchor=null){
  const current=orderedItems(),unlocked=reorder(current.filter(item=>!item.locked));
  let n=0;applyOrder(current.map(item=>item.locked?item:unlocked[n++]),anchor);
 }
 function organizeWindows(){
  reorderUnlocked(items=>items.sort((a,b)=>a.title.localeCompare(b.title,"en")));
 }
 const groupOrder=["synth","drums","performance","compressor","masterfx","ms","levels","transport","rhythm","kit","sequence","variation"];
 function sortGroups(){
  reorderUnlocked(items=>items.sort((a,b)=>groupOrder.indexOf(a.key)-groupOrder.indexOf(b.key)));
 }
 function closeWindows(){
  for(const item of windows.values())setClosed(item,true);
 }
 const transport=one(".transport-panel"),performance=one(".performance-panel");
 const repeat=group(performance.querySelector(".repeat-section"),"repeat-window-panel");
 const mixer=one(".live-mixer-panel");
 const synth=document.createElement("section");synth.className="panel synth-combined";
 synth.append(one(".bass-design-panel"),one(".melodic-panel"),one(".arp-synth-panel"));
 const controls=one(".performance-controls");
 const kit=group(controls.querySelector(".kit-box"),"performance-controls kit-inner"),
  filters=group(controls.querySelector(".filter-box"),"performance-controls"),
  release=group(controls.querySelector(".release-box"),"performance-controls");
 function sectionTitle(panel,text){const h=document.createElement("h2");h.className="performance-section-title";h.textContent=text;panel.prepend(h)}
 performance.querySelector("h2").textContent=eventLabel("fill","FILLS & BREAKS");
 sectionTitle(release,eventLabel("release","RELEASE"));sectionTitle(filters,eventLabel("filters","GLOBAL FILTERS"));
 const swing=one(".swing-panel");sectionTitle(swing,eventLabel("swing","SWING & MASTER"));
 const composite=document.createElement("section");composite.className="panel live-performance-combined";
 composite.append(performance,release,repeat,one(".percussion-fx-panel"),filters,swing);
 const arrangement=one(".arrangement-panel");
 arrangement.prepend(arrangement.querySelector(".rate-section"));
 const rhythm=one(".preset-panel");rhythm.append(one("#bankBottom"));
 create("transport","Transport & tempo","▶️","theme-v27-green",transport,{heading:"h2"});
 create("performance","Live performance","🥁","theme-v27-orange",composite);
 create("synth","Bass 1 · Bass 2 · Arp Synth 1","🎹","theme-v27-indigo",synth);
 create("ms","Mute & solo","🎛️","theme-v27-orange",mixer,{heading:"h2"});
 create("rhythm","Rhythms","🎵","theme-v27-blue",rhythm,{heading:"h2"});
 create("kit","Drum kit","🪘","theme-v27-blue",kit);
 create("drums","Drum sound design","💥","theme-v27-indigo",one(".drum-sound-panel"),{heading:"h2"});
 create("variation","Change style & variations","🎲","theme-variation",arrangement);
 create("levels","Mixer","🎚️","theme-v27-yellow",one(".voice-volume-panel"),{heading:"h2"});
 create("compressor","Multiband compressor","🎛️","theme-v27-orange",one(".multiband-panel"));
 create("masterfx","Master FX","🌀","theme-v27-orange",one(".master-fx-panel"));
 create("sequence","Step sequencer","▦","theme-sequence",one("#gridDetails"),{closed:true,heading:"h2"});
 // Start every session in a compact alphabetical layout.
 organizeWindows();
 top.remove();controls.remove();
 one("#collapseAllWindows").onclick=closeWindows;one("#sortWindowGroups").onclick=sortGroups;one("#sortAlphabetical").onclick=organizeWindows;
 one("#p01CollapseWindows").onclick=closeWindows;one("#p01SortWindows").onclick=organizeWindows;
 // A compact always-available transport button, without duplicating playback state.
 const quick=one("#quickPlay"),play=one("#play");
 function updateQuick(){const playing=play.getAttribute("aria-pressed")==="true";quick.textContent=playing?"⏹ STOP":"▶ PLAY";quick.setAttribute("aria-pressed",String(playing));quick.disabled=play.disabled;if(playing){one("#startHint").hidden=true;quick.classList.remove("start-prompt");quick.removeAttribute("aria-describedby")}}
 quick.onclick=()=>{play.click();select(windows.get("transport"))};
 new MutationObserver(updateQuick).observe(play,{attributes:true,attributeFilter:["aria-pressed","disabled"]});updateQuick();
 function targetItem(target){
  const win=target?.closest?.(".workspace-window");
  if(win)return windows.get(win.dataset.window);
  if(target?.closest?.("#p01SequenceSlot"))return windows.get("sequence");
  if(target?.closest?.("#p01ControlSlot"))return windows.get(followTargets[dockName]?.key);
  return null;
 }
 document.addEventListener("pointerdown",e=>{
  const item=targetItem(e.target);if(!item)return;select(item);activePointers.set(e.pointerId,item);followPausedUntil=Math.max(followPausedUntil,now()+15000);
 },true);
 function pointerEnd(e){const item=activePointers.get(e.pointerId);activePointers.delete(e.pointerId);if(item){item.last=now();followPausedUntil=Math.max(followPausedUntil,now()+15000)}}
 document.addEventListener("pointerup",pointerEnd,true);document.addEventListener("pointercancel",pointerEnd,true);
 window.addEventListener("blur",()=>activePointers.clear());
 for(const event of ["click","input","change","focusin"])deck.addEventListener(event,e=>{
  const item=targetItem(e.target);if(item){select(item);if(e.isTrusted&&(event==="input"||event==="change"||event==="click"))followPausedUntil=Math.max(followPausedUntil,now()+15000)}
 },true);
 const keyWindow=(key,shift)=>{
  if(["1","2"].includes(key))return "ms";
  if(key==="p"&&shift)return "rhythm";
  if(["i","o","p","å"].includes(key))return "performance";
  if(key==="c"||(key==="l"&&shift))return "performance";
  if(key==="h"&&shift)return "transport";
  if(["g","h","j","k","l","ø","b","n","m",",",".","f","v"].includes(key))return "performance";
  if(["q","w","e","r","t","y","u","s"," "].includes(key))return "transport";
  if(["arrowup","arrowdown"].includes(key))return "rhythm";
  return null;
 };
 function editVoice(i){
  const isSynth=i===13||i===14||i===15;
  const item=windows.get(isSynth?"synth":"drums");if(!item)return;
  setClosed(item,false);select(item);
  if(stageOn){if(!isSynth)selectDrumEditor(i);dockView(isSynth?"synthdesign":"drums",true);if(isSynth)one(i===13?".bass-design-panel":i===14?".melodic-panel":".arp-synth-panel")?.scrollIntoView({block:"nearest"});return}
  const target=isSynth?one(i===13?".bass-design-panel":i===14?".melodic-panel":".arp-synth-panel"):selectDrumEditor(i);
  if(!target)return;
  // Scroll to the actual instrument without promoting its window or toggling M/S.
  target.tabIndex=-1;target.focus({preventScroll:true});
  const sticky=one(".machine>.brand")?.getBoundingClientRect().height||0;
  window.scrollTo({top:Math.max(0,window.scrollY+target.getBoundingClientRect().top-sticky-12),behavior:"instant"});
 }
 let stageOn=false,dockName=null,docked=null,sequenceHome=null,timelineHome=null,notationHome=null,sequenceWasOpen=false,rightPromptHomes=[],followScene=null,followQueue=[],followBar=-1,followBeat=-1,lastFollow=false,lastNarration="",lastPresentedAt=0,preparing=null,queueSignature="";
 const FOCUS_MS=10000;
 let consolePast=[],consoleCurrent=new Map(),consoleSignature="",consoleWasRunning=false;
 let consoleRows=[[],[],[]],tickerLanes=[],tickerFrame=0,tickerLast=0,tickerScroll=false;
 let tickerQueue=[],tickerSentence=null,tickerMessages=new Map(),tickerSeen=new Set(),tickerCandidates=[],tickerCycle=0;
 let tickerPlanClock=null,tickerShown=new Map();
 const TICKER_LINE_SECONDS=6;
 const tickerPlanKey=e=>e.name+"|"+e.bar;
 function secondsToEvent(entry){
  if(!tickerPlanClock)return 999;
  const elapsed=Math.max(0,(now()-tickerPlanClock.time)/1000);
  return ((entry.bar-tickerPlanClock.bar)*4-tickerPlanClock.beat)*60/tickerPlanClock.bpm-elapsed;
 }
 function chooseTickerCandidate(){
  if(!tickerCandidates.length)return null;
  const clock=now(),lead=TICKER_LINE_SECONDS*3-1.5;
  const recent=c=>clock-(tickerShown.get(tickerKey(c.entry))??-1e9);
  // Admit upcoming messages approximately 2½–3 lanes before their scheduled bar.
  // A near-deadline copy can follow an earlier preview, but not immediately repeat it.
  const due=tickerCandidates.filter(c=>c.phase===2&&secondsToEvent(c.entry)>=0&&secondsToEvent(c.entry)<=lead+4&&recent(c)>10000)
   .sort((a,b)=>Math.abs(secondsToEvent(a.entry)-lead)-Math.abs(secondsToEvent(b.entry)-lead));
  if(due.length)return due[0];
  // Live changes with no matching preview still enter at the bottom immediately.
  const urgent=tickerCandidates.find(c=>c.phase===1&&recent(c)>18000&&![...tickerMessages.values()].some(g=>[...g].some(m=>m.phase===1&&m.entry.name===c.entry.name&&m.nodes.size)));
  if(urgent)return urgent;
  // Keep the conveyor occupied with genuine past and future messages, rather
  // than continually injecting repeated red copies at the bottom.
  const order=++tickerCycle%3===0?[0,2,1]:[2,0,1];
  for(const phase of order){
   const pool=tickerCandidates.filter(c=>c.phase===phase).sort((a,b)=>recent(b)-recent(a));
   if(pool.length)return pool[0];
  }
  return null;
 }
 const consoleIds=["p01ConsolePast","p01ConsoleCurrent","p01ConsoleNext"];
 const tickerKey=e=>e.active?[e.name,e.title,e.detail,"active"].join("|"):[e.bar,e.name,e.title,e.detail].join("|");
 let eventSequence=0;
 const eventNumbers=new Map(),plannedNumbers=new Map();
 function eventNumber(entry,phase){
  const key=tickerKey(entry),planKey=entry.name+"|"+entry.bar;
  if(!eventNumbers.has(key)){
   const n=phase===1&&plannedNumbers.has(planKey)?plannedNumbers.get(planKey):++eventSequence;
   eventNumbers.set(key,n);if(phase===2)plannedNumbers.set(planKey,n);
   if(eventNumbers.size>512)eventNumbers.delete(eventNumbers.keys().next().value);
   if(plannedNumbers.size>256)plannedNumbers.delete(plannedNumbers.keys().next().value);
  }
  return "#"+String(eventNumbers.get(key)).padStart(3,"0");
 }
 function createConsoleLine(entry){
  const line=document.createElement("div");line.className="p01-console-line";
  if(!entry){line.classList.add("empty");line.textContent="—";return line}
  const icon=document.createElement("span");icon.className="event-icon";icon.textContent=eventIcon(entry.name);icon.setAttribute("aria-hidden","true");
  const stamp=document.createElement("strong");stamp.className="event-number";stamp.textContent=eventNumber(entry,0);
  const title=document.createElement("span");title.className="event-theme";title.textContent=entry.title;
  const detail=document.createElement("span");detail.className="event-detail";detail.textContent=entry.detail||"";
  line.append(icon,stamp,title,detail);return line;
 }
 function initTicker(){
  if(tickerLanes.length)return;
  const root=one("#p01Ticker");root.replaceChildren();
  for(let k=0;k<6;k++){
   const node=document.createElement("div");node.className="p01-ticker-lane";node.dataset.line=String(k+1);node.setAttribute("aria-hidden","true");
   root.append(node);tickerLanes.push({node,items:[],waiting:[]});
  }
 }
 function resetTicker(){
  if(tickerFrame)cancelAnimationFrame(tickerFrame);tickerFrame=0;tickerLast=0;tickerLanes=[];
  tickerQueue=[];tickerSentence=null;tickerMessages.clear();tickerSeen.clear();tickerCandidates=[];tickerCycle=0;tickerShown.clear();
  one("#p01Ticker").replaceChildren();
 }
 function setTickerPhase(message,phase){
  if(message.phase===phase)return;
  message.phase=phase;for(const node of message.nodes){node.classList.toggle("is-current",phase===1);node.classList.toggle("is-upcoming",phase===2)}
 }
 function enqueueTicker(entry,phase,repeat=false){
  const key=tickerKey(entry);
  if(!repeat&&tickerSeen.has(key))return;
  if(tickerQueue.length>=12){
   if(phase!==1)return;
   const older=tickerQueue.findLastIndex(m=>m.phase!==1);
   const discard=older<0?0:older;
   const old=tickerQueue.splice(discard,1)[0];old.index=old.words.length;forgetTickerMessage(old);
  } // never delete a word already in motion
  if(!repeat){tickerSeen.add(key);if(tickerSeen.size>256)tickerSeen.delete(tickerSeen.values().next().value)}
  const stamp=eventNumber(entry,phase);
  const tokens=(value,kind)=>String(value||"").trim().split(/\s+/).filter(Boolean).map(text=>({text,kind}));
  const words=[{text:eventIcon(entry.name),kind:"event-icon"},{text:stamp,kind:"event-number"},...tokens(entry.title,"event-theme"),...tokens(entry.detail?"· "+entry.detail:"","event-detail"),{text:"•",kind:"event-detail"}];
  const message={key,entry,phase,originPhase:phase,words,index:0,nodes:new Set()};
  if(!tickerMessages.has(key))tickerMessages.set(key,new Set());
  tickerMessages.get(key).add(message);
  // Finish the sentence already entering line 6; put genuinely new live
  // changes ahead of sentences that haven't begun entering the screen.
  if(phase===1){const i=tickerQueue.findIndex(m=>m.phase!==1);if(i<0)tickerQueue.push(message);else tickerQueue.splice(i,0,message)}
  else tickerQueue.push(message);
 }
 function forgetTickerMessage(message){
  if(message.index<message.words.length||message.nodes.size||tickerQueue.includes(message)||tickerSentence===message)return;
  const group=tickerMessages.get(message.key);if(group){group.delete(message);if(!group.size)tickerMessages.delete(message.key)}
 }
 function nextTickerWord(){
  if(!tickerSentence||tickerSentence.index>=tickerSentence.words.length){
   const prev=tickerSentence;tickerSentence=null;forgetTickerMessageIfPresent(prev);
   if(!tickerQueue.length&&tickerCandidates.length){
    // Continue the live feed in quiet moments rather than freezing the screen.
    const next=chooseTickerCandidate();
    if(next){tickerShown.set(tickerKey(next.entry),now());enqueueTicker(next.entry,next.phase,true)}
   }
   tickerSentence=tickerQueue.shift()||null;
  }
  if(!tickerSentence)return null;
  const message=tickerSentence,node=document.createElement("span");node.className="p01-ticker-word";
  const token=message.words[message.index++];node.textContent=token.text;node.classList.add(token.kind);node.classList.toggle("is-current",message.phase===1);node.classList.toggle("is-upcoming",message.phase===2);message.nodes.add(node);
  return {node,message,x:0,width:0};
 }
 function forgetTickerMessageIfPresent(message){if(message)forgetTickerMessage(message)}
 function tickCanEnter(lane,w){
  const tail=lane.items[lane.items.length-1];return !tail||tail.x+tail.width<=w-10;
 }
 function enterTickerWord(word,lane,w){
  lane.node.append(word.node);word.width=word.node.offsetWidth||Math.max(8,word.node.textContent.length*8);
  word.x=w;word.node.style.transform="translate3d("+w+"px,0,0)";lane.items.push(word);
 }
 function animateTicker(t){
  tickerFrame=0;if(!tickerScroll||!stageOn)return;
  const dt=tickerLast?Math.min(.10,(t-tickerLast)/1000):0;tickerLast=t;
  const speed=Math.max(20,(tickerLanes[5]?.node.clientWidth||320)/TICKER_LINE_SECONDS);
  // First move every individual word left. Once its right edge leaves a
  // line, send that same word to the right of the immediately higher line.
  // There is no grouping, recycling within pairs, or jumping between phases.
  for(let i=0;i<6;i++){
   const lane=tickerLanes[i];
   for(const word of lane.items)word.x-=dt*speed;
   while(lane.items.length&&lane.items[0].x+lane.items[0].width<=0){
    const word=lane.items.shift();word.node.remove();
    if(i>0)tickerLanes[i-1].waiting.push(word);
    else{word.message.nodes.delete(word.node);forgetTickerMessage(word.message)}
   }
   for(const word of lane.items)word.node.style.transform="translate3d("+word.x.toFixed(1)+"px,0,0)";
  }
  for(let i=0;i<6;i++){
   const lane=tickerLanes[i],w=lane.node.clientWidth;if(!w||!tickCanEnter(lane,w))continue;
   // Only the sixth/bottom line accepts new words. The five other lines
   // accept words exclusively from the line directly below them, in order.
   const word=i===5?nextTickerWord():lane.waiting.shift();
   if(word)enterTickerWord(word,lane,w);
  }
  tickerFrame=requestAnimationFrame(animateTicker);
 }
 function renderConsoleOutput(rows){
  consoleRows=rows;tickerScroll=false;resetTicker();
  const root=one(".p01-console");root.classList.remove("ticker-on");root.classList.add("p01-console-static");
  for(const group of root.querySelectorAll(".p01-console-group"))group.hidden=group.dataset.status!=="current";
  const current=rows[1][0]||null;
  const node=current?createConsoleLine(current):createConsoleLine({name:"ready",title:"Ready",detail:"Waiting for activity"});
  node.classList.add("p01-current-line");one("#p01ConsoleCurrent").replaceChildren(node);
  one("#p01Ticker").hidden=true;
 }
 const CONSOLE_MS=5000;
 function archiveConsole(item){
  if(!item)return;
  consolePast.unshift(item);consolePast=consolePast.slice(0,16);
 }
 function recordConsole(name,bar,title,detail){
  const item={name,bar,title,detail,time:now()},old=consoleCurrent.get(name);
  if(old&&old.title===title&&old.detail===detail)return;
  if(old&&name!=="synth"&&name!=="tempo")archiveConsole(old);
  consoleCurrent.set(name,item);
 }
 function recordSceneChanges(scene,prev,changes){
  if(!consoleWasRunning){consolePast=[];consoleCurrent.clear();consoleWasRunning=true;}
  for(const name of changes){
   const [title,detail]=describeEvent(name,scene);
   recordConsole(name,scene.bar,title,detail);
  }
 }
 const promptSoundPairs=[["p01BassSound","bassSound"],["p01MelodySound","melodySound"],["p01ArpSound","arpSound"]];
 for(const [mirrorId,sourceId] of promptSoundPairs){const mirror=one("#"+mirrorId),source=one("#"+sourceId);mirror.replaceChildren(...Array.from(source.children,n=>n.cloneNode(true)));mirror.value=source.value;
  mirror.addEventListener("pointerdown",()=>{followPausedUntil=now()+15000;p01HoldUser()});
  mirror.addEventListener("change",()=>{source.value=mirror.value;source.dispatchEvent(new Event("change",{bubbles:true}));if(ctx&&running)nextSoundChangeTime=ctx.currentTime+120;followPausedUntil=now()+15000;pinnedGraphUntil=followPausedUntil;pinnedGraphName="synthdesign";p01HoldUser();dockView("synthdesign");updatePerformanceDisplay()});
 }
 const promptComp=one("#p01CompPreset");multibandPresets.forEach((preset,i)=>{const option=document.createElement("option");option.value=String(i);option.textContent=preset.name;promptComp.append(option)});
 promptComp.onchange=()=>{const button=one('[data-mb-preset="'+promptComp.value+'"]');if(button)button.click();p01HoldUser();followPausedUntil=now()+15000;pinnedGraphName="compressor";pinnedGraphUntil=followPausedUntil;dockView("compressor");updatePerformanceDisplay()};
 one("#p01CompBypass").onclick=()=>{one("#multibandBypass").click();p01HoldUser();followPausedUntil=now()+15000;updatePerformanceDisplay()};
 one("#p01CompToggle").onclick=()=>{one("#multibandOn").click();p01HoldUser();followPausedUntil=now()+15000;pinnedGraphName="compressor";pinnedGraphUntil=followPausedUntil;dockView("compressor");updatePerformanceDisplay()};
 for(const [id,delta] of [["p01TempoDown",-1],["p01TempoUp",1]])one("#"+id).onclick=()=>{if(tempoLocked)return;setBpm(bpm+delta);p01HoldUser();followPausedUntil=now()+15000;updatePerformanceDisplay()};
 for(const [id,voice] of [["p01LatchBass1",BASS],["p01LatchBass2",MELODY],["p01LatchArp",ARP]])one("#"+id).onclick=()=>{toggleMSMode("solo",voice);followPausedUntil=now()+15000;updatePerformanceDisplay()};
 for(const [buttonId,voice] of [["p01SoloBass1",BASS],["p01SoloBass2",MELODY],["p01SoloArp",ARP]])one("#"+buttonId).onclick=()=>{toggleMS(voice,"solo");p01HoldUser();followPausedUntil=now()+15000;pinnedGraphName="solo";pinnedGraphUntil=followPausedUntil;updatePerformanceDisplay()};
 for(const [buttonId,sourceId,delta,kind] of [["p01SwingDown","swing",-1,"swing"],["p01SwingUp","swing",1,"swing"],["p01MasterDown","master",-1,"swing"],["p01MasterUp","master",1,"swing"],["p01ReleaseDown","releaseAmount",-1,"release"],["p01ReleaseUp","releaseAmount",1,"release"],["p01ReverbDown","reverbAmount",-1,"hall"],["p01ReverbUp","reverbAmount",1,"hall"]])one("#"+buttonId).onclick=()=>{const el=one("#"+sourceId);let val=Number(el.value);if(kind==="release"&&performance01.on&&running&&performance01.tight)val=performance01.tight;if(kind==="hall"&&performance01.on&&running)val=Math.round(performance01.wet*100);p01HoldUser();const desired=Math.max(Number(el.min||0),Math.min(Number(el.max||100),val+delta));if(kind==="release"){p01ManualReleaseUntil=performance.now()+15000;el.step="1";changeRelease("release",desired)}else{el.value=String(desired);el.dispatchEvent(new Event("input",{bubbles:true}))}followPausedUntil=now()+15000;pinnedGraphUntil=followPausedUntil;pinnedGraphName=kind;updatePerformanceDisplay()};
 const synthFxRows=[];
 const synthFxDefs=[
  {host:"p01SynthDelayControls",key:"bassEcho",label:"BASS 1 + 2 DELAY",min:0,max:100,get:()=>Math.round((p01UserHeld()?synthEchoBase.bass:(performance01.bassEchoWet||0))*100),set:v=>{synthEchoBase.bass=v/100;updateP01AdditionalFx()}},
  {host:"p01SynthDelayControls",key:"arpEcho",label:"ARP DELAY",min:0,max:100,get:()=>Math.round((p01UserHeld()?synthEchoBase.arp:(performance01.arpEchoWet||0))*100),set:v=>{synthEchoBase.arp=v/100;updateP01AdditionalFx()}},
  {host:"p01SynthReverbControls",key:"bassVerb",label:"BASS 1 + 2 REVERB",min:0,max:100,get:()=>Math.round((p01UserHeld()?synthVerbBase.bass:(performance01.bassVerbWet||0))*100),set:v=>{synthVerbBase.bass=v/100;updateP01AdditionalFx()}},
  {host:"p01SynthReverbControls",key:"arpVerb",label:"ARP REVERB",min:0,max:100,get:()=>Math.round((p01UserHeld()?synthVerbBase.arp:(performance01.arpVerbWet||0))*100),set:v=>{synthVerbBase.arp=v/100;updateP01AdditionalFx()}},
  {host:"p01SynthReleaseControls",key:"bassRelease",label:"BASS 1 RELEASE",min:0,max:100,get:()=>Math.round(p01UserHeld()?bassNoteReleasePercent:synthReleaseValue("bassRelease",bassNoteReleasePercent)),set:v=>{bassNoteReleasePercent=v}},
  {host:"p01SynthRandomControls",key:"bassRandom",label:"BASS 1 RANDOM",min:0,max:100,get:()=>Math.round(p01UserHeld()?bassReleaseRandom:synthReleaseValue("bassRandom",bassReleaseRandom)),set:v=>{bassReleaseRandom=v}},
  {host:"p01SynthReleaseControls",key:"melodyRelease",label:"BASS 2 RELEASE",min:0,max:100,get:()=>Math.round(p01UserHeld()?melodyBaseReleasePercent:synthReleaseValue("melodyRelease",melodyBaseReleasePercent)),set:v=>{melodyBaseReleasePercent=v}},
  {host:"p01SynthRandomControls",key:"melodyRandom",label:"BASS 2 RANDOM",min:0,max:100,get:()=>Math.round(p01UserHeld()?melodyReleaseVariation:synthReleaseValue("melodyRandom",melodyReleaseVariation)),set:v=>{const el=one("#melodyReleaseVariation");el.step="1";el.value=String(v);el.dispatchEvent(new Event("input",{bubbles:true}))}},
  {host:"p01SynthReleaseControls",key:"arpRelease",label:"ARP RELEASE",min:0,max:100,get:()=>Math.round(p01UserHeld()?arpRelease:synthReleaseValue("arpRelease",arpRelease)),set:v=>{const el=one("#arpRelease");el.step="1";el.value=String(v);el.dispatchEvent(new Event("input",{bubbles:true}))}},
  {host:"p01SynthRandomControls",key:"arpRandom",label:"ARP RANDOM",min:0,max:100,get:()=>Math.round(p01UserHeld()?arpReleaseRandom:synthReleaseValue("arpRandom",arpReleaseRandom)),set:v=>{arpReleaseRandom=v}}
 ];
 for(const def of synthFxDefs){const row=document.createElement("div"),heading=document.createElement("label"),output=document.createElement("output"),controls=document.createElement("div"),minus=document.createElement("button"),input=document.createElement("input"),plus=document.createElement("button");row.className="p01-synth-fx-row";row.dataset.voice=def.key.startsWith("arp")?"arp":def.key.startsWith("melody")?"bass2":["bassEcho","bassVerb"].includes(def.key)?"both":"bass1";
  if(row.dataset.voice==="both"){const a=document.createElement("span"),b=document.createElement("span"),tail=document.createElement("span");a.className="synth-bass1";b.className="synth-bass2";a.textContent="BASS 1";b.textContent="BASS 2";tail.textContent=def.label.includes("DELAY")?" DELAY":" REVERB";heading.append(a,document.createTextNode(" + "),b,tail)}else{const title=document.createElement("span");title.textContent=def.label;heading.append(title)}heading.append(output);controls.className="p01-synth-fx-controls";minus.type=plus.type="button";minus.textContent="−";plus.textContent="+";minus.setAttribute("aria-label","Decrease "+def.label);plus.setAttribute("aria-label","Increase "+def.label);input.type="range";input.min=String(def.min);input.max=String(def.max);input.step="1";input.setAttribute("aria-label",def.label);controls.append(minus,input,plus);row.append(heading,controls);one("#"+def.host).append(row);
  const apply=v=>{v=Math.max(def.min,Math.min(def.max,Math.round(Number(v)||0)));p01HoldUser();def.set(v);followPausedUntil=now()+15000;pinnedGraphUntil=followPausedUntil;pinnedGraphName="synthdelay";input.value=String(v);output.textContent=v+"%";updatePerformanceDisplay()};
  input.addEventListener("input",()=>apply(input.value));minus.onclick=()=>apply(Number(input.value)-1);plus.onclick=()=>apply(Number(input.value)+1);synthFxRows.push({def,input,output});
 }
 function renderStatusScreens(scene,current,upcoming){
  const toBars=(host,items)=>{
   const values=items.slice(0,5);
   const actionFor=(label,isVolume)=>{
    if(host.id==="p01PreviewBars")return null;
    if(host.id==="p01TempoBars"||label==="Tempo"||label==="BPM")return {kind:"tempo",id:"bpm"};
    if(host.id==="p01ReleaseBars"||label.includes("release")||label==="Release")return {kind:"release",id:"releaseAmount"};
    if(host.id==="p01ReverbBars"||label==="Reverb"||label==="Percussion reverb")return {kind:"hall",id:"reverbAmount"};
    if(host.id==="p01DelayBars"||label==="Delay"||label==="Percussion delay")return {kind:"delay",id:"space"};
    if(label==="Swing")return {kind:"swing",id:"swing"};
    if(label==="Master vol")return {kind:"swing",id:"master"};
    if(["flanger","phaser","crusher"].includes(label.toLowerCase()))return {kind:"masterfx",id:"fx-"+label.toLowerCase()};
    if(["Low ratio","Mid ratio","High ratio"].includes(label))return {kind:"compressor",band:["Low ratio","Mid ratio","High ratio"].indexOf(label)};
    if(isVolume){const names=synthIds.map(voiceName),idx=names.indexOf(label);if(idx>=0)return {kind:"synth",voice:synthIds[idx]}}
    return null;
   };
   while(host.children.length>values.length)host.lastElementChild.remove();
   values.forEach(([label,value,max=100,min=0,isVolume=false],i)=>{
    const numeric=Number(value)||0;let row=host.children[i];
    if(!row){
     row=document.createElement("div");row.className="p01-mini-bar-row";
     const name=document.createElement("span"),track=document.createElement("span"),fill=document.createElement("i"),zoom=document.createElement("button"),range=document.createElement("small"),input=document.createElement("input");
     track.className="p01-mini-bar";input.type="range";input.className="p01-bar-input";track.append(fill,input);zoom.type="button";zoom.className="p01-bar-zoom";zoom.textContent="FULL";zoom.setAttribute("aria-pressed","false");range.className="p01-bar-range";
     row.append(name,track,zoom,range);
     if(["p01DelayBars","p01MasterFxBars","p01CompBars"].includes(host.id)){
      const controls=document.createElement("div");controls.className="p01-graph-steps";
      for(const delta of [-1,1]){const button=document.createElement("button");button.type="button";button.textContent=delta<0?"−":"+";
       button.onclick=()=>{const action=row._action;if(!action)return;const step=action.kind==="compressor"?.1:1;const value=Math.max(row._minimum,Math.min(row._maximum,Math.round((row._numeric+delta*step)*10)/10));input.min=String(row._minimum);input.max=String(row._maximum);input.value=String(value);input.dispatchEvent(new Event("input",{bubbles:true}));pinnedGraphUntil=now()+15000;followPausedUntil=pinnedGraphUntil};controls.append(button)}
      row.append(controls);
     }
     host.append(row);
     input.addEventListener("pointerdown",()=>{row.classList.add("p01-dragging");const act=row._action;if(!act)return;pinnedGraphName=act.kind;pinnedGraphUntil=now()+15000;followPausedUntil=pinnedGraphUntil;p01HoldUser();if(followTargets[act.kind])dockView(act.kind)});
     input.addEventListener("input",()=>{
      const act=row._action;if(!act)return;
      pinnedGraphName=act.kind;pinnedGraphUntil=now()+15000;followPausedUntil=pinnedGraphUntil;p01HoldUser();
      const value=Number(input.value),lo=Number(input.min),hi=Number(input.max);row._target=value;row._applyDone=false;row.classList.add("p01-pending");
      const fill=row.children[1].firstElementChild;fill.style.transition="none";fill.style.width=Math.max(0,Math.min(100,100*(value-lo)/Math.max(.01,hi-lo)))+"%";
      row.children[0].textContent=row.dataset.label+" · "+(row._isVolume?"VOL. ":"")+(Math.round(value*10)/10);
      row._pendingChange={act,value};
      if(!row._applyScheduled){row._applyScheduled=true;requestAnimationFrame(()=>setTimeout(()=>{
       row._applyScheduled=false;const pending=row._pendingChange;row._pendingChange=null;if(!pending)return;
       const {act,value}=pending;
       if(act.kind==="compressor")p01SetCompressorRatio(act.band,value);
       else if(act.kind==="synth"){const factor=performance01.on&&running?performance01.factors[synthIds.indexOf(act.voice)]:1;setVoiceLevel(act.voice,value/Math.max(.1,factor))}
       else if(act.kind==="tempo")setBpm(value);
       else if(act.kind==="release"){p01ManualReleaseUntil=performance.now()+15000;changeRelease("release",value)}
       else{const control=one("#"+act.id);if(control){control.value=value;control.dispatchEvent(new Event("input",{bubbles:true}))}}
       row._applyDone=true;fill.style.transition="";updatePerformanceDisplay();
      },0))}
     });
     for(const event of ["pointerup","pointercancel","change"])input.addEventListener(event,()=>{row.classList.remove("p01-dragging");pinnedGraphUntil=now()+15000;followPausedUntil=pinnedGraphUntil});
     zoom.onclick=()=>{row.dataset.zoom=row.dataset.zoom!=="true"?"true":"false";delete row.dataset.center;renderStatusScreens(followScene,consoleRows[1],consoleRows[2])};
    }
    if(row.dataset.label!==label){row.dataset.label=label;delete row.dataset.center;delete row._target;row.classList.remove("p01-pending")}
    if(row._applyDone&&row._target!==undefined&&Math.abs(numeric-row._target)<(label.includes("ratio")?.11:1.1)&&!row.classList.contains("p01-dragging")){delete row._target;row.classList.remove("p01-pending")}
    const shown=row._target!==undefined?row._target:numeric;row._isVolume=isVolume;
    const zoom=row.dataset.zoom==="true",span=Math.max(.01,(max-min)*.2);
    let center=Number(row.dataset.center);if(!Number.isFinite(center)||!row.dataset.center)center=shown;
    if(zoom&&(shown<center-span*.48||shown>center+span*.48))center=Math.max(min+span/2,Math.min(max-span/2,shown));
    if(zoom)row.dataset.center=String(center);
    const lo=zoom?Math.max(min,Math.min(max-span,center-span/2)):min,hi=zoom?Math.min(max,lo+span):max;
    const fmt=n=>Math.round(n*10)/10;
    const action=actionFor(label,isVolume),input=row.children[1].lastElementChild;row._action=action;row._numeric=shown;row._minimum=min;row._maximum=max;
    if(row.children[4]){row.children[4].children[0].setAttribute("aria-label","Decrease "+label);row.children[4].children[1].setAttribute("aria-label","Increase "+label)}row.classList.toggle("p01-adjustable",!!action);input.hidden=!action;input.disabled=!!(action?.kind==="tempo"&&tempoLocked);input.min=String(lo);input.max=String(hi);input.step=action?.kind==="compressor"?"0.1":"1";input.setAttribute("aria-label",label+" adjustment" );if(document.activeElement!==input)input.value=String(Math.max(lo,Math.min(hi,shown)));
    row.children[0].textContent=label+" · "+(isVolume?"VOL. ":"")+fmt(shown);row.children[1].firstElementChild.style.width=Math.max(0,Math.min(100,100*(shown-lo)/Math.max(.01,hi-lo)))+"%";
    row.children[2].textContent=zoom?"ZOOM":"FULL";row.children[2].setAttribute("aria-pressed",String(zoom));row.children[2].setAttribute("aria-label",label+" graph: "+(zoom?"zoomed range, switch to full range":"full range, zoom in"));
    row.children[3].textContent=fmt(lo)+"–"+fmt(hi)+(label==="BPM"||label==="Tempo"?" BPM":max===100?"%":"");
   });
  };
  const pending=preparing||followQueue.map(name=>({name,bar:scene?.bar+1,detail:"Queued live change"}))[0]||upcoming?.[0];
  const previewTitle=one("#p01PreviewTitle"),previewDetail=one("#p01PreviewDetail");
  if(pending){
   const label=followTargets[pending.name]?.label||pending.name;
   previewTitle.textContent=(pending.name==="rhythm"?"🎼 ":eventIcon(pending.name)+" ")+label.toUpperCase();
   const detail=pending.detail||pending.title||"Next bar";
   previewDetail.textContent=(pending.bar?"BAR "+String(pending.bar).padStart(2,"0")+" · ":"")+detail;
   const queued=pending.name==="rhythm"?scene?.queuedRhythmName:pending.name==="basspattern"?scene?.queuedBass!==null?bassPatterns[scene.queuedBass]?.name:null:pending.name==="melodypattern"?scene?.queuedMelody!==null?melodicPatterns[scene.queuedMelody]?.name:null:pending.name==="arppattern"?scene?.queuedArp!==null?arpPatterns[scene.queuedArp]?.name:null:null;
   if(queued)previewDetail.textContent=(scene?.[pending.name==="rhythm"?"rhythmName":pending.name==="basspattern"?"bassPatternName":pending.name==="melodypattern"?"melodyPatternName":"arpPatternName"]||"Current")+" → "+queued;
   const f=scene?.faders?.[pending.name]||[];toBars(one("#p01PreviewBars"),f.map(x=>[x.label,x.target??x.value,x.max??100,x.min??0,pending.name==="synth"]));
  }else{previewTitle.textContent="WAITING FOR NEXT CHANGE";previewDetail.textContent="Live events appear here before they happen";toBars(one("#p01PreviewBars"),[])}
  const active=pinnedGraphName&&now()<pinnedGraphUntil&&scene?{name:pinnedGraphName,title:followTargets[pinnedGraphName]?.label||pinnedGraphName,detail:"Manual adjustment · held for 15 seconds"}:(current?.[0]||null),title=one("#p01ActiveTitle"),detail=one("#p01ActiveDetail");
  if(active){title.textContent=eventIcon(active.name)+" "+active.title.toUpperCase();detail.textContent=active.detail||"Active now"}
  else{title.textContent=eventIcon("ready")+" READY";detail.textContent=scene?"Playing · "+(scene.rhythmName||"current rhythm"):"Press Play to start the performance"}
  let faders=scene?.faders?.[active?.name]||scene?.faders?.[dockName]||[];
  let bars=faders.map(x=>[x.label,x.value,x.max??100,x.min??0,(active?.name||dockName)==="synth"]);
  if(active?.name==="masterfx")bars=(scene?.fxLive?Object.entries(scene.fxLive).map(([k,v])=>[k,Number(v)*100]):[]);
  if(active?.name==="swing")bars=[["Swing",scene?.swing??13,45,0]];
  if(active?.name==="tempo")bars=[["Tempo",scene?.bpm||90,220,40]];
  if(active?.name==="release")bars=[["Release",scene?.tight||(scene?.release?.startsWith("true|")?Number(scene.release.split("|")[1]):100),100,0]];
  if(active?.name==="hall")bars=[["Reverb",scene?.wet??0,100,0]];
  if(active?.name==="delay")bars=[["Delay",scene?.delay??0,100,0]];
  if(active?.name==="compressor")bars=(scene?.faders?.compressor||[]).map(f=>[f.label,f.value,f.max,f.min]);
  if(!bars.length)bars=[["Bass 1",scene?.faders?.synth?.[0]?.value??0,100,0,true],["Bass 2",scene?.faders?.synth?.[1]?.value??0,100,0,true],["Arp",scene?.faders?.synth?.[2]?.value??0,100,0,true]];
  toBars(one("#p01ActiveBars"),bars);
  const info=one("#p01PatternNames");info.replaceChildren();
  for(const [label,value] of [["Rhythm",scene?.rhythmName||presets[activePreset].name],["Bass 1 pattern",scene?.bassPatternName||bassPatterns[bassActive===0?defaultBass[activePreset]:bassActive].name],["Bass 2 pattern",scene?.melodyPatternName||melodicPatterns[melodyActive].name],["Arp pattern",scene?.arpPatternName||arpPatterns[arpActive].name],["Bass 1 sound",scene?.soundNameList?.[0]||one("#bassSound").selectedOptions[0]?.textContent],["Bass 2 sound",scene?.soundNameList?.[1]||one("#melodySound").selectedOptions[0]?.textContent],["Arp sound",scene?.soundNameList?.[2]||one("#arpSound").selectedOptions[0]?.textContent]]){const line=document.createElement("div"),name=document.createElement("strong"),val=document.createElement("span");name.textContent=label;val.textContent=value||"—";line.append(name,val);info.append(line)}
  one("#p01ReleaseDetail").textContent=scene?.tight?"Tight release · "+scene.tight+"%":(releaseActive?"Global "+releasePercent+"%":"Global release off");
  toBars(one("#p01ReleaseBars"),[["Release",scene?.tight||(releaseActive?releasePercent:100)]]);
  one("#p01ReverbDetail").textContent="Hall · "+(scene?.wet??0)+"% · clap separate";
  toBars(one("#p01ReverbBars"),[["Wet",scene?.wet??0]]);
  one("#p01DelayDetail").textContent="Synced · "+(scene?.delay??0)+"%";
  toBars(one("#p01DelayBars"),[["Wet",scene?.delay??0]]);
  for(const [mirrorId,sourceId] of promptSoundPairs){const mirror=one("#"+mirrorId),source=one("#"+sourceId);if(document.activeElement!==mirror)mirror.value=source.value}
  if(document.activeElement!==promptComp)promptComp.value=String(mbEffectivePreset());
  one("#p01CompToggle").textContent=mbEffectiveOn()&&!mbBypass?"COMPRESSOR ON":"COMPRESSOR OFF";one("#p01CompToggle").setAttribute("aria-pressed",String(mbEffectiveOn()&&!mbBypass));
  toBars(one("#p01CompBars"),multibandPresets[mbEffectivePreset()].bands.map((b,i)=>[["Low ratio","Mid ratio","High ratio"][i],mbEffectiveOn()?(mbManualRatios?.[i]??b[1]):1,10,1]));
  toBars(one("#p01MasterFxBars"),masterFxKeys.map(k=>[k,Math.round(masterFxLive[k]*100),100,0]));
  for(const {def,input,output} of synthFxRows){const value=def.get();if(document.activeElement!==input&&!p01EditingControls.has(input))input.value=String(value);output.textContent=value+"%"+(def.key==="bassEcho"?" · LIVE "+Math.round((performance01.bassEchoWet||0)*100)+"%":def.key==="arpEcho"?" · LIVE "+Math.round((performance01.arpEchoWet||0)*100)+"%":def.key==="bassVerb"?" · LIVE "+Math.round((performance01.bassVerbWet||0)*100)+"%":def.key==="arpVerb"?" · LIVE "+Math.round((performance01.arpVerbWet||0)*100)+"%":"");}
  one("#p01SwingOutput").textContent=Math.round(swing*100)+"%";one("#p01MasterOutput").textContent=Math.round(volume*100)+"%";
  toBars(one("#p01SwingMasterBars"),[["Swing",Math.round(swing*100),45,0],["Master vol",Math.round(volume*100),100,0]]);
  for(const [buttonId,voice] of [["p01SoloBass1",BASS],["p01SoloBass2",MELODY],["p01SoloArp",ARP]]){const button=one("#"+buttonId),selected=soloSelected(voice),auto=performance01.on&&running&&autoSolo===voice;button.setAttribute("aria-pressed",String(selected||auto));button.dataset.auto=auto&&!selected?"true":"false";button.title=auto&&!selected?"Automatic solo active":"Follows solo timing and hold settings"}
  for(const [id,voice] of [["p01LatchBass1",BASS],["p01LatchBass2",MELODY],["p01LatchArp",ARP]]){const latched=!timedBassMS.solo[voice],button=one("#"+id);button.setAttribute("aria-pressed",String(latched));button.textContent=latched?"LATCH":"TIMED";button.title=latched?"Solo stays on until tapped again":"Solo follows bar timing"}
  one("#p01TempoBar").textContent="BAR "+String(Math.max(1,visibleBar||barNumber||1)).padStart(2,"0");
  one("#p01TempoDown").disabled=tempoLocked;one("#p01TempoUp").disabled=tempoLocked;
  const displayedTempo=scene?.bpm??Number(one("#bpm").value)??90;
  one("#p01TempoTitle").textContent=displayedTempo+" BPM";
  one("#p01TempoDetail").textContent=scene?.tempoTarget!==null&&scene?.tempoTarget!==undefined?"Ramping to "+scene.tempoTarget+" BPM":"Steady tempo";
  toBars(one("#p01TempoBars"),[["BPM",displayedTempo,220,40]]);
 }
 function renderTerminal(scene){
  const clock=now();
  if(scene){
   if(!tickerPlanClock||tickerPlanClock.bar!==scene.bar||tickerPlanClock.beat!==scene.beat||tickerPlanClock.bpm!==scene.bpm)tickerPlanClock={bar:scene.bar,beat:scene.beat,bpm:Math.max(40,scene.bpm),time:clock};
  }else tickerPlanClock=null;
  // A current adjustment remains red for five seconds; after that it is a
  // completed event. Ongoing active effects can still occupy empty red slots.
  if(!scene&&consoleWasRunning){
   for(const item of consoleCurrent.values())archiveConsole(item);
   consoleCurrent.clear();consoleWasRunning=false;
  }
  for(const [name,item] of consoleCurrent)if(clock-item.time>=CONSOLE_MS){
   archiveConsole(item);consoleCurrent.delete(name);
  }
  const current=[...consoleCurrent.values()].sort((a,b)=>b.time-a.time);
  if(scene){
   const active=[];
   const add=(name,condition,title,detail)=>{if(condition&&!current.some(x=>x.name===name))active.push({name,bar:scene.bar,title,detail,active:true})};
   add("fill",scene.fill||scene.brk,scene.fill?("Fill "+(scene.fill>5?"break "+(scene.fill-5):scene.fill)):"Bass break","Playing now");
   add("repeat",scene.riff,"Beat repeat 1/"+scene.riff,"Playing now");
   add("tempo",scene.tempoTarget!==null,"Tempo ramp",scene.bpm+" → "+scene.tempoTarget+" BPM");
   add("solo",scene.solo,"Solo active","Only selected voices");
   add("hall",scene.wet>0,"Percussion reverb",scene.wet+"% wet");
   add("release",scene.tight>0,"Tight release","≤ "+scene.tight+"%");
   add("mute",scene.muted,"Muted voices",scene.muted.split(",").join(" · "));
   add("compressor",scene.comp!=="Off","Multiband compression",scene.comp);
   add("delay",scene.delay>0,"Percussion delay",scene.delay+"% wet");
   add("synth",true,"Bass & arp",scene.synthLevels);
   current.push(...active);
  }
  const upcoming=[],seen=new Set(),addNext=(name,bar,detail)=>{
   const key=name+"|"+bar;if(seen.has(key)||!followTargets[name])return;seen.add(key);
   upcoming.push({name,bar,title:followTargets[name].label,detail});
  };
  if(scene){
   if(scene.queuedRhythm!==null)addNext("rhythm",scene.bar+1,scene.queuedRhythmName);
   if(scene.queuedBass!==null)addNext("basspattern",scene.bar+1,bassPatterns[scene.queuedBass].name);
   if(scene.queuedMelody!==null)addNext("melodypattern",scene.bar+1,melodicPatterns[scene.queuedMelody].name);
   if(scene.queuedArp!==null)addNext("arppattern",scene.bar+1,arpPatterns[scene.queuedArp].name);
  }
  for(const event of scene?.upcoming||plannedPerformanceWindows())if(!scene||event.bar>scene.bar)addNext(event.name,event.bar,event.detail);
  upcoming.sort((a,b)=>a.bar-b.bar);
  const rows=[[],current.slice(0,12),upcoming.slice(0,12)];
  renderStatusScreens(scene,current,upcoming);
  const sig=JSON.stringify(rows.map(row=>row.map(({name,bar,title,detail})=>({name,bar,title,detail}))));
  if(sig===consoleSignature)return;consoleSignature=sig;
  renderConsoleOutput(rows);
 }
 const stage=one("#p01Stage"),slot=one("#p01ControlSlot"),seqSlot=one("#p01SequenceSlot");
 const followTargets={
  mute:{key:"ms",target:".mute-bank",label:"Mute · individual voices"},
  solo:{key:"ms",target:".solo-bank",label:"Solo · individual voices"},
  fill:{key:"performance",target:".performance-panel",label:"Fills & breaks"},
  repeat:{key:"performance",target:".repeat-window-panel",label:"Beat repeat"},
  hall:{key:"performance",target:".percussion-fx-panel",label:"Percussion reverb"},
  clap:{key:"performance",target:".percussion-fx-panel",label:"Clap reverb"},
  delay:{key:"performance",target:".percussion-fx-panel",label:"Percussion delay"},
  synthdelay:{key:"synth",target:".synth-combined",label:"Bass & arp delay"},
  release:{key:"performance",target:".release-box",label:"Release"},
  filters:{key:"performance",target:".filter-box",label:"Global filters"},
  synth:{key:"levels",target:".voice-volume-panel",label:"Mixer · voice levels"},
  tempo:{key:"transport",target:".transport-panel",label:"Transport · tempo"},
  rhythm:{key:"rhythm",target:".preset-panel",label:"Rhythms"},
  compressor:{key:"compressor",target:".multiband-panel",label:"Multiband compressor"},
  masterfx:{key:"masterfx",target:".master-fx-panel",label:"Mix FX · flanger · phaser · bit crusher"},
  drums:{key:"drums",target:".drum-sound-panel",label:"Drum sound design"},
  synthdesign:{key:"synth",target:".synth-combined",label:"Bass 1 · Bass 2 · Arp"},
  basspattern:{key:"synth",target:".bass-design-panel",label:"Bass 1 · pattern"},
  melodypattern:{key:"synth",target:".melodic-panel",label:"Bass 2 · pattern"},
  arppattern:{key:"synth",target:".arp-synth-panel",label:"Arp Synth 1 · pattern"},
  swing:{key:"performance",target:".swing-panel",label:"Swing & master"},
  kit:{key:"kit",target:".kit-inner",label:"Drum kits"},
  variation:{key:"variation",target:".arrangement-panel",label:"Change style & variation"}
 };
 const viewLabel=one("#p01View"),narration=one("#p01Narration"),prompter=one("#p01Prompter");
 prompter.onclick=()=>{};
 function announce(tone,title,detail="",tag=""){
  const sig=[tone,title,detail,tag].join("|");if(lastNarration===sig)return;
  lastNarration=sig;narration.dataset.tone=tone;
  one("#p01NarrationKind").textContent=eventLabel(tone,tag||followTargets[tone]?.label.toUpperCase()||"PERFORMANCE 01");
  const titleNode=one("#p01NarrationTitle");titleNode.textContent=title;one("#p01NarrationDetail").textContent=detail;
  if(tag==="LIVE CONTROL"&&followScene){recordConsole("manual:"+tone,followScene.bar,title,detail);renderTerminal(followScene)}
  titleNode.classList.remove("p01-prompt-motion");
 }
 function describeEvent(name,s){
  const label=followTargets[name]?.label||name;
  const pct=(v)=>String(v)+"%";
  const room=(v)=>v>=2.7?"Large hall":v>=1.6?"Medium hall":v>=.9?"Studio room":"Small room";
  const messages={
   mute:[s.muted?"Muting sounds":"Removing mutes",s.muted?s.muted.split(",").join(" · "):"All unmuted voices can play."],
   solo:[s.solo?"Soloing selected sounds":"Releasing solo",s.solo?"Only the selected voices are playing.":"Returning to the arrangement."],
   fill:[s.fill?"Pressing "+(s.fill>5?"break fill "+(s.fill-5):"fill "+s.fill):s.brk?"Dropping into a break":"Returning to main rhythm",s.phase],
   repeat:[s.riff?"Repeating the beat · 1/"+s.riff:"Releasing beat repeat","Quantized to the live beat."],
   hall:[s.wetTarget?"Adding "+room(s.room).toLowerCase()+" reverb":"Removing percussion reverb","Percussion "+pct(s.wetTarget)+" target · clap separate · no toms"],
   clap:[s.clap?"Adjusting clap reverb":"Removing clap reverb","Clap only · "+room(s.clapRoom)+" · "+pct(s.clap)],
   synthdelay:["Adjusting bass / arp effects","Delay: bass "+s.bassEcho+"% · arp "+s.arpEcho+"% · Reverb: bass "+s.bassVerb+"% · arp "+s.arpVerb+"%"],
   delay:[s.delayTarget?"Adding some delay":"Removing delay",pct(s.delayTarget)+" target wet · "+(s.delaySync===.75?"dotted 1/8":"1/"+Math.round(4/s.delaySync))+" sync · "+pct(s.feedback)+" feedback"],
   release:[s.tight?"Shortening global release":"Adjusting global release",s.tight?"Tightening the sounds to "+pct(s.tight)+" or shorter.":((s.release||"").split("|")[0]==="true"?"Global release "+(s.release||"").split("|")[1]+"%":"Restoring original release lengths.")],
   compressor:[s.comp==="Off"?"Removing multiband compressor":s.compAuto?"Adding multiband compressor":"Adjusting multiband compressor",s.comp==="Off"?"Returning to uncompressed master dynamics.":s.comp+" · low, mid and high bands"+(s.compAuto?" · automatic":" · manual")],
   drums:[s.tuneVoice!==null?"Changing the drum sound · "+s.tuneName:"Changing the drum sound design",s.tuneVoice!==null?"Temporary pitch "+(s.tuneOffset>0?"+":"")+s.tuneOffset+" semitones":s.drumName+" · "+s.drumSample+" · "+s.drumTune+" st"],
   synth:["Adjusting the mixer",s.synthLevels],
   synthdesign:["Changing bass and arp sounds",s.soundNames],
   tempo:[s.tempoTarget!==null?"Gradually changing the tempo":"Changing the tempo",s.bpm+" BPM"+(s.tempoTarget!==null?" · target "+s.tempoTarget+" BPM · 1 BPM / 2 bars":"")+(s.halfTempo?" · half tempo":"")+(s.rit?" · ritardando":"")],
   rhythm:[s.queuedRhythm!==null?"Queuing a new rhythm":"Changing the rhythm",s.queuedRhythm!==null?s.queuedRhythmName+" · next bar":s.rhythmName],
   basspattern:[s.queuedBass!==null?"Queuing Bass 1 pattern":"Changing Bass 1 pattern",s.queuedBass!==null?bassPatterns[s.queuedBass].name+" · next bar":s.bassPatternName],
   melodypattern:[s.queuedMelody!==null?"Queuing Bass 2 pattern":"Changing Bass 2 pattern",s.queuedMelody!==null?melodicPatterns[s.queuedMelody].name+" · next bar":s.melodyPatternName],
   arppattern:[s.queuedArp!==null?"Queuing arp pattern":"Changing the arp pattern",s.queuedArp!==null?arpPatterns[s.queuedArp].name+" · next bar":s.arpPatternName],
   filters:["Adjusting global filters","High cut "+(s.filters.startsWith("true")?"ON":"OFF")+" · high pass "+(s.filters.endsWith("true")?"ON":"OFF")]
  };
  return messages[name]||["Adjusting "+label,s.phase];
 }
 function narrate(name,s,viewing=false){
  const label=followTargets[name]?.label||name;
  if(viewing){announce(name,"Viewing "+label,"Adjust the live controls below.","MANUAL VIEW");return}
  if(!s)return;const m=describeEvent(name,s);announce(name,m[0],m[1]);
 }
 function pulseControl(el){
  if(!el||!slot.contains(el))return;
  el.classList.remove("p01-control-changed");void el.offsetWidth;el.classList.add("p01-control-changed");
 }
 function highlightDock(name){
  const extra={tempo:"#bpm",rhythm:"#rhythmPicker",basspattern:"#bassPicker",melodypattern:"#melodyPicker",arppattern:"#arpPicker",hall:"#reverbAmount,#reverbSize",delay:"#space",release:"#releaseAmount,#releaseOn",compressor:"#multibandOn,[data-mb-preset][aria-pressed=true]",drums:".sound-card:not([hidden]) input[type=range].p01-live-slider",synth:"#p01LiveFaders input",mute:".p01-auto-muted",solo:".p01-auto-solo",fill:".fill-pad[aria-pressed=true],#break[aria-pressed=true]",repeat:".repeat-pads [aria-pressed=true]"};
  if(extra[name])slot.querySelectorAll(extra[name]).forEach(pulseControl);
 }
 // React to actual button-state changes; no synthetic click or change events.
 new MutationObserver(records=>{
  const changes=new Set();
  for(const r of records)if(r.type==="attributes"&&r.target.getAttribute(r.attributeName)!==r.oldValue)changes.add(r.target);
  for(const el of changes)if(el.matches("button")&&slot.contains(el))pulseControl(el);
 }).observe(slot,{subtree:true,attributes:true,attributeFilter:["aria-pressed"],attributeOldValue:true});
 function renderUpcoming(scene,follow){
  renderTerminal(scene);
  const entries=[],seen=new Set();
  if(dockName){entries.push({name:dockName,detail:preparing?"Preparing · bar "+preparing.bar:"Currently displayed",state:"now"});seen.add(dockName)}
  for(const name of followQueue)if(!seen.has(name)&&followTargets[name]){entries.push({name,detail:"Queued change",state:"queued"});seen.add(name)}
  for(const item of scene?.upcoming||plannedPerformanceWindows()){
   if(entries.length>=7)break;
   if(!seen.has(item.name)&&followTargets[item.name]){entries.push({...item,state:"planned"});seen.add(item.name)}
  }
  const sig=JSON.stringify(entries);
  one("#p01NextStatus").textContent=scene?(follow?"Auto focus · minimum 10 seconds":"Follow off · planned actions"):"Planned arrangement · min. 10 sec";
  if(sig===queueSignature)return;queueSignature=sig;
  const nodes=entries.map((entry,i)=>{
   const card=document.createElement("div");card.className="p01-next-card";card.dataset.state=entry.state;
   const when=document.createElement("small");when.textContent=entry.state==="now"?"NOW":entry.state==="queued"?"QUEUED":("BAR "+entry.bar);
   const title=document.createElement("strong");title.textContent=eventLabel(entry.name,followTargets[entry.name].label);
   const detail=document.createElement("span");detail.textContent=entry.detail;
   card.append(when,title,detail);return card;
  });
  one("#p01NextWindows").replaceChildren(...nodes);
 }
 const learningChanges=new Map();let learningFrame=0,learningDemo=null;
 function captureLearning(scene,previous,urgent){
  for(const name of urgent){
   if(name==="synth"&&previous&&previous.stage===scene.stage)continue;
   const values=scene.faders?.[name];if(!values)continue;
   const before=previous?.faders?.[name]||values.map(f=>({...f,value:f.base}));
   const rows=values.map((f,i)=>({...f,from:before[i]?.value??f.base,to:f.target??f.value})).filter(f=>Math.abs(f.from-f.to)>.001);
   if(!rows.length)continue;
   const pending=learningChanges.get(name);
   if(pending)for(const row of rows){const prior=pending.rows.find(f=>f.label===row.label);if(prior)row.from=prior.from}
   learningChanges.set(name,{rows,bar:scene.bar});
  }
 }
 function hideLearning(){
  if(learningFrame)cancelAnimationFrame(learningFrame);learningFrame=0;learningDemo=null;one("#p01Learning").hidden=true;
 }
 function showLearning(name){
  const change=learningChanges.get(name);if(!change)return false;
  learningChanges.delete(name);hideLearning();
  const box=one("#p01Learning"),root=one("#p01LearningRows");box.hidden=false;
  const fmt=(v,f)=>String(f.unit===":1"?Math.round(v*10)/10:Math.round(v))+f.unit;
  const data=change.rows.map(f=>{
   const row=document.createElement("div");row.className="p01-learning-row";
   const label=document.createElement("strong");label.textContent=f.label;
   const start=document.createElement("span");start.textContent=fmt(f.from,f);
   const track=document.createElement("div");track.className="p01-learning-track";
   const thumb=document.createElement("i");track.append(thumb);
   const finish=document.createElement("span");finish.textContent=fmt(f.to,f);
   const value=document.createElement("output");value.textContent=fmt(f.from,f);
   row.append(label,start,track,finish,value);return {f,row,thumb,value};
  });
  root.replaceChildren(...data.map(d=>d.row));
  const start=now();learningDemo={name,end:start+8000};lastPresentedAt=start;
  const step=()=>{
   const elapsed=now()-start,p=Math.max(0,Math.min(1,(elapsed-900)/5000)),ease=(1-Math.cos(Math.PI*p))/2;
   for(const {f,thumb,value} of data){const v=f.from+(f.to-f.from)*ease;thumb.style.left=(100*(v-f.min)/(f.max-f.min))+"%";value.textContent=fmt(v,f)}
   one("#p01LearningStatus").textContent=elapsed<900?"Starting value":p<1?"Fader moving toward target":"Target reached · live controls below";
   if(elapsed<8000&&stageOn&&dockName===name)learningFrame=requestAnimationFrame(step);else learningFrame=0;
  };
  step();return true;
 }
 function restoreDock(){
  if(docked){docked.home.replaceWith(docked.node);docked=null}
 }
 function dockView(name,manual=false){
  const spec=followTargets[name];if(!stageOn||!spec)return;
  if(manual){followPausedUntil=now()+FOCUS_MS;lastPresentedAt=now();preparing=null;followQueue=followQueue.filter(n=>n!==name)}
  if(name==="drums"&&!manual&&followScene?.tuneVoice!==null&&followScene?.tuneVoice!==undefined)selectDrumEditor(followScene.tuneVoice);
  if(dockName!==name||!docked){
   hideLearning();
   const existing=one(spec.target);
   if(!docked||existing!==docked.node){
    restoreDock();const node=one(spec.target);if(!node)return;
    const home=document.createComment("performance dock");node.before(home);docked={node,home};slot.append(node);slot.scrollTop=0;
   }
   dockName=name;one("#p01DockTitle").textContent=eventLabel(name,spec.label);
   stage.dataset.view=name;
   for(const b of stage.querySelectorAll("[data-dock-view]"))b.setAttribute("aria-pressed",String(b.dataset.dockView===name));
  }
  viewLabel.textContent=eventLabel(name,spec.label);
  if(manual)narrate(name,followScene,true);
  if(!manual){highlightDock(name);showLearning(name)}
 }
 function setPerformanceStage(on){
  if(on===stageOn)return;
  stageOn=on;one(".machine").classList.toggle("p01-stage-mode",on);stage.hidden=!on;deck.hidden=false;
  if(on){
   const seq=one("#gridDetails");sequenceWasOpen=seq.open;sequenceHome=document.createComment("performance sequence home");seq.before(sequenceHome);seqSlot.append(seq);seq.open=true;
   const timelineDock=one(".p01-sequence-dock");timelineHome=document.createComment("performance timeline home");timelineDock.before(timelineHome);one("#performanceInfo").append(timelineDock);
   const notation=one(".p01-notation");notationHome=document.createComment("performance notation home");notation.before(notationHome);one(".p01-grid-panel").append(notation);
   const promptArea=document.createElement("div");promptArea.className="p01-sheet-prompts";one(".p01-grid-panel").append(promptArea);rightPromptHomes=[];
   for(const selector of [".p01-release-card",".p01-reverb-card",".p01-compressor-card"]){const card=one(selector),home=document.createComment("prompt home");card.before(home);rightPromptHomes.push({card,home});promptArea.append(card)}
   showTimeline(true);dockView("fill");followPausedUntil=0;lastPresentedAt=0;preparing=null;announce("ready","Ready to perform","Press Play to hear and see each change.");renderUpcoming(null,false);
  }else{
   hideLearning();learningChanges.clear();restoreDock();dockName=null;if(sequenceHome){const seq=one("#gridDetails");sequenceHome.replaceWith(seq);seq.open=sequenceWasOpen;sequenceHome=null}
   followScene=null;followQueue=[];followBar=-1;followBeat=-1;lastFollow=false;
   if(timelineHome){timelineHome.replaceWith(one(".p01-sequence-dock"));timelineHome=null}
   if(notationHome){notationHome.replaceWith(one(".p01-notation"));notationHome=null}
   for(const {card,home} of rightPromptHomes)home.replaceWith(card);rightPromptHomes=[];one(".p01-sheet-prompts")?.remove();
  }
 }
 for(const b of stage.querySelectorAll("[data-dock-view]")){
  b.textContent=eventLabel(b.dataset.dockView,b.textContent);
  b.onclick=()=>dockView(b.dataset.dockView,true);
 }
 for(const b of document.querySelectorAll(".p01-nav [data-p01-window]"))b.textContent=(windowIcons[b.dataset.p01Window]||"⚡")+" "+b.textContent;
 for(const [name,selector] of Object.entries({mute:"#muteBankTitle",solo:"#soloBankTitle",repeat:".repeat-section .pad-row-title strong",hall:'label[for="reverbAmount"]',clap:'label[for="clapReverbAmount"]',delay:'label[for="space"]',basspattern:"#bassDesignTitle",melodypattern:".melodic-panel h2",arppattern:".arp-synth-panel h2"})){
  const node=one(selector);if(node)node.prepend(document.createTextNode(eventIcon(name)+" "));
 }
 function scrollView(target){
  const sticky=one(".machine>.brand")?.getBoundingClientRect().height||0;
  const top=Math.max(0,window.scrollY+target.getBoundingClientRect().top-sticky-12);
  followScrollUntil=now()+1200;window.scrollTo({top,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
 }
 function manualView(key){
  const item=windows.get(key);if(!item)return;
  if(stageOn){
   if(key==="sequence"){followPausedUntil=now()+5000;showTimeline(false);scrollView(seqSlot);return}
   const name=Object.keys(followTargets).find(n=>followTargets[n].key===key);if(name)dockView(name,true);return;
  }
  setClosed(item,false);select(item);scrollView(item.win);
 }
 function changedViews(s,prev){
  const q=[],add=n=>{if(!q.includes(n))q.push(n)};
  if(prev&&s.soundNames!==prev.soundNames)add("synthdesign");
  if(!prev||s.comp!==prev.comp||s.compAuto!==prev.compAuto)if(s.comp!=="Off"||prev?.comp&&prev.comp!=="Off")add("compressor");
  if(prev&&(JSON.stringify(s.fxLive)!==JSON.stringify(prev.fxLive)||JSON.stringify(s.fxTarget)!==JSON.stringify(prev.fxTarget)))add("masterfx");
  if(prev&&s.swing!==prev.swing)add("swing");
  if(prev&&(s.queuedRhythm!==prev.queuedRhythm||s.rhythm!==prev.rhythm))add("rhythm");
  if(prev&&(s.bpm!==prev.bpm||s.halfTempo!==prev.halfTempo||s.rit!==prev.rit))add("tempo");
  if(prev&&(s.bassPattern!==prev.bassPattern||s.bassPatternName!==prev.bassPatternName||s.queuedBass!==prev.queuedBass))add("basspattern");
  if(prev&&(s.melodyPattern!==prev.melodyPattern||s.queuedMelody!==prev.queuedMelody))add("melodypattern");
  if(prev&&(s.arpPattern!==prev.arpPattern||s.queuedArp!==prev.queuedArp))add("arppattern");
  if(!prev||s.riff!==prev.riff)if(s.riff||prev?.riff)add("repeat");
  if(!prev||s.fill!==prev.fill||s.brk!==prev.brk)if(s.fill||s.brk||prev?.fill||prev?.brk)add("fill");
  if(!prev||s.solo!==prev.solo||s.solo&&s.muted!==prev.muted)if(s.solo||prev?.solo)add("solo");
  if(!prev||s.muted!==prev.muted)add("mute");
  if(!prev||s.tuneVoice!==prev.tuneVoice||s.tuneOffset!==prev.tuneOffset||s.drumTune!==prev.drumTune||s.drumSample!==prev.drumSample)if(s.tuneVoice!==null||prev?.tuneVoice!==null&&prev?.tuneVoice!==undefined||prev&&s.drumSelection===prev.drumSelection)add("drums");
  if(!prev||s.delayTarget!==prev.delayTarget||s.delaySync!==prev.delaySync||s.feedback!==prev.feedback)add("delay");
  if(prev&&(s.bassEchoTarget!==prev.bassEchoTarget||s.arpEchoTarget!==prev.arpEchoTarget||s.bassVerbTarget!==prev.bassVerbTarget||s.arpVerbTarget!==prev.arpVerbTarget||s.synthReleaseTargets!==prev.synthReleaseTargets))add("synthdelay");
  if(!prev||s.hall!==prev.hall||s.wetTarget!==prev.wetTarget||s.room!==prev.room)add("hall");
  if(prev&&(s.clap!==prev.clap||s.clapRoom!==prev.clapRoom))add("clap");
  if(!prev||s.tight!==prev.tight||s.release!==prev.release)add("release");
  if(prev&&s.filters!==prev.filters)add("filters");
  if(!prev||s.stage!==prev.stage||s.bar!==prev.bar&&s.synthLevels!==prev.synthLevels)add("synth");
  return q;
 }
 // Use live control labels and actual readouts when the user edits the dock.
 function manualNarration(e){
  const el=e.target.closest("button,input,select");if(!el||!stageOn||!e.isTrusted)return;
  if(e.type==="click"&&el.tagName!=="BUTTON"||e.type==="input"&&el.tagName==="SELECT")return;
  const name=dockName;if(!name)return;
  const id=el.id||"",type=el.type;
  if(type==="range"||el.tagName==="SELECT"||type==="number"){
   const label=(el.labels?.[0]?.textContent||el.getAttribute("aria-label")||el.closest(".design-control,.knob-control,.filter-control")?.querySelector("label")?.textContent||el.title||followTargets[name].label).trim().replace(/\s+/g," ");
   const val=el.tagName==="SELECT"?el.selectedOptions[0]?.textContent:el.value;
   const tone=id.startsWith("clapReverb")?"clap":id==="space"||id.startsWith("delay")?"delay":id.startsWith("reverb")?"hall":name;
   announce(tone,"Adjusting "+(tone==="clap"?"clap reverb":tone==="delay"?"percussion delay":tone==="hall"?"percussion reverb":followTargets[name].label),label+" · "+val,"LIVE CONTROL");
  }else if(name==="drums"||name==="compressor"||name==="synth"||name==="synthdesign"||name==="kit"||name==="swing"||name==="variation"){
   const label=(el.getAttribute("aria-label")||el.textContent).trim().replace(/\s+/g," ");
   if(label)announce(name,"Adjusting "+followTargets[name].label,label,"LIVE CONTROL");
  }
 }
 for(const event of ["click","input","change"])slot.addEventListener(event,e=>{followPausedUntil=Math.max(followPausedUntil,now()+15000);manualNarration(e)});
 // Manual scrolling/dragging takes priority; automatic navigation never moves focus.
 document.addEventListener("wheel",()=>{if(now()>followScrollUntil)followPausedUntil=now()+4000},{passive:true});
 document.addEventListener("touchmove",()=>{if(now()>followScrollUntil)followPausedUntil=now()+4000},{passive:true});
 window.jimmyWindows={
  editVoice,setPerformanceStage,
  showWindow(key){manualView(key)},
  followPerformance(keys,follow,scene){
   if(!stageOn)return;
   one("#p01DockMode").textContent=one("#performanceFollow").getAttribute("aria-pressed")==="true"?"Follow windows on":"Manual view · follow off";
   one("#p01ConstantTempo").textContent=(scene?.bpm||90)+" BPM";one("#p01ConstantTempo").style.setProperty("--tempo",String(Math.max(0,Math.min(1,((scene?.bpm||90)-40)/180))));
   if(!scene){
    if(followScene)announce("ready","Ready to perform","Press Play to hear and see each change.");
    hideLearning();learningChanges.clear();followScene=null;followQueue=[];followBar=-1;followBeat=-1;lastFollow=false;lastPresentedAt=0;preparing=null;renderUpcoming(null,false);return;
   }
   const prev=followScene,newBar=scene.bar!==prev?.bar,urgent=changedViews(scene,prev);
   const meaningful=urgent.filter(n=>n!=="synth");followScene=scene;recordSceneChanges(scene,prev,urgent);captureLearning(scene,prev,urgent);
   // Keep unshown changes in order and coalesce duplicates. The real current view is updated immediately.
   if(!prev)followQueue=urgent.slice();else if(scene.stage!==prev.stage)followQueue=[...new Set([...urgent,...followQueue])];
   else if(meaningful.length){const priority=urgent.filter(n=>["tempo","rhythm","basspattern","melodypattern","arppattern","compressor","masterfx","swing","drums","synthdesign","synthdelay","fill","repeat","solo","release","hall","delay"].includes(n));followQueue=[...priority,...followQueue.filter(n=>!priority.includes(n)),...urgent.filter(n=>!priority.includes(n)&&!followQueue.includes(n))]}
   else if(newBar&&!followQueue.length&&urgent.length)followQueue=urgent.slice();
   if(!follow){if(meaningful.includes(dockName))narrate(dockName,scene);lastFollow=false;renderUpcoming(scene,false);return}
   if(!lastFollow){lastFollow=true;lastPresentedAt=0;if(now()>=pinnedGraphUntil)followPausedUntil=0}
   if(urgent.includes(dockName)){
    if(!learningDemo||learningDemo.name!==dockName||now()>=learningDemo.end)showLearning(dockName);
    if(meaningful.includes(dockName)||newBar){narrate(dockName,scene);if(meaningful.includes(dockName))highlightDock(dockName)}
    followQueue=followQueue.filter(n=>n!==dockName);
    if(preparing?.name===dockName&&scene.bar>=preparing.bar){preparing=null;lastPresentedAt=now()}
   }
   if(activePointers.size||now()<followPausedUntil||document.querySelector("dialog[open]")){renderUpcoming(scene,true);return}
   // A planned change may be previewed up to two bars in advance; stay on that window as it is applied.
   if(preparing&&scene.bar>=preparing.bar&&!urgent.includes(preparing.name)){preparing=null}
   if((!lastPresentedAt||now()-lastPresentedAt>=FOCUS_MS)&&!preparing&&(!learningDemo||now()>=learningDemo.end)){
    const upcoming=scene.upcoming?.find(e=>e.bar>scene.bar&&e.bar-scene.bar<=2&&["tempo","rhythm","basspattern","melodypattern","arppattern","compressor","masterfx","swing","drums","delay","synthdelay","fill","solo"].includes(e.name));
    const importantPending=followQueue.some(n=>["tempo","rhythm","basspattern","melodypattern","arppattern","compressor","masterfx","swing","drums","fill","repeat","solo"].includes(n));
    if(upcoming&&!importantPending&&upcoming.name!==dockName){
     preparing=upcoming;followQueue=followQueue.filter(n=>n!==upcoming.name);lastPresentedAt=now();dockView(upcoming.name);
     announce(upcoming.name,"Preparing "+followTargets[upcoming.name].label,"Bar "+upcoming.bar+" · "+upcoming.detail,"UPCOMING CHANGE");
    }else if(followQueue.length){
     const name=followQueue.shift();if(name!==dockName){lastPresentedAt=now();dockView(name);narrate(name,scene)}
    }
   }
   renderUpcoming(scene,true);
  },
  shortcut(key){if(key==="a"){organizeWindows();return}if(key==="d"){closeWindows();return}const item=active||windows.get("transport");if(!item)return;select(item);setClosed(item,key==="x");},
  keyActivity(key,shift,target){if(target?.tagName==="SELECT"||target?.type==="range"&&key.startsWith("arrow"))return;const item=windows.get(keyWindow(key,shift));if(item)select(item)}

 };
 setInterval(()=>{
  const t=now();
  if(activePointers.size)return;
  for(const item of windows.values())if(!item.closed&&t-item.last>=IDLE_MS){
   setClosed(item,true);
  }
 },1000);
 if(!performance01.on)togglePerformance01();
})();
