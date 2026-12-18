"use strict";
// Live windows keep their original controls and listeners; only their presentation changes.
(()=>{
 const top=document.querySelector(".live-top-grid");
 const deck=document.createElement("main");deck.className="window-deck";deck.setAttribute("aria-label","Live performance windows");
 top.before(deck);
 const windows=new Map(),activePointers=new Map();let active=null;
 let followPausedUntil=0,followScrollUntil=0;
 const now=()=>Date.now(),IDLE_MS=5*60*1000;
 const windowIcons={transport:"⏱️",performance:"⚡",synth:"🎹",ms:"🔉",rhythm:"🎼",kit:"🧰",drums:"💥",variation:"🎲",levels:"🎚️",compressor:"🗜️",sequence:"🟩"};
 const eventIcons={mute:"🔇",solo:"🎧",fill:"🥁",repeat:"🔁",hall:"🏛️",clap:"👏",delay:"🕰️",release:"✂️",filters:"🔻",synth:windowIcons.levels,tempo:windowIcons.transport,rhythm:windowIcons.rhythm,compressor:windowIcons.compressor,drums:windowIcons.drums,synthdesign:windowIcons.synth,basspattern:"🎸",melodypattern:"🎵",arppattern:"✨",swing:"🪇",kit:windowIcons.kit,variation:windowIcons.variation,sequence:windowIcons.sequence,ready:"⚡"};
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
 const groupOrder=["synth","drums","performance","compressor","ms","levels","transport","rhythm","kit","sequence","variation"];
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
 create("sequence","Step sequencer","▦","theme-sequence",one("#gridDetails"),{closed:true,heading:"h2"});
 // Start every session in a compact alphabetical layout.
 organizeWindows();
 top.remove();controls.remove();
 one("#collapseAllWindows").onclick=closeWindows;one("#sortWindowGroups").onclick=sortGroups;
 // A compact always-available transport button, without duplicating playback state.
 const quick=one("#quickPlay"),play=one("#play");
 function updateQuick(){const playing=play.getAttribute("aria-pressed")==="true";quick.textContent=playing?"⏹ STOP":"▶ PLAY";quick.setAttribute("aria-pressed",String(playing));quick.disabled=play.disabled}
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
  const item=targetItem(e.target);if(!item)return;select(item);activePointers.set(e.pointerId,item);followPausedUntil=now()+3500;
 },true);
 function pointerEnd(e){const item=activePointers.get(e.pointerId);activePointers.delete(e.pointerId);if(item){item.last=now();followPausedUntil=now()+3500}}
 document.addEventListener("pointerup",pointerEnd,true);document.addEventListener("pointercancel",pointerEnd,true);
 window.addEventListener("blur",()=>activePointers.clear());
 for(const event of ["click","input","change","focusin"])deck.addEventListener(event,e=>{
  const item=targetItem(e.target);if(item){select(item);if(e.isTrusted&&(event==="input"||event==="change"||event==="click"))followPausedUntil=now()+3500}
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
 let stageOn=false,dockName=null,docked=null,sequenceHome=null,sequenceWasOpen=false,followScene=null,followQueue=[],followBar=-1,followBeat=-1,lastFollow=false,lastNarration="",lastPresentedAt=0,preparing=null,queueSignature="";
 const FOCUS_MS=10000;
 let consolePast=[],consoleCurrent=new Map(),consoleSignature="",consoleWasRunning=false;
 let consoleRows=[[],[],[]],tickerLanes=[],tickerFrame=0,tickerLast=0,tickerScroll=false;
 let tickerQueue=[],tickerSentence=null,tickerMessages=new Map(),tickerSeen=new Set(),tickerCandidates=[],tickerCycle=0;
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
  tickerQueue=[];tickerSentence=null;tickerMessages.clear();tickerSeen.clear();tickerCandidates=[];tickerCycle=0;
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
    const next=tickerCandidates[tickerCycle++%tickerCandidates.length];
    enqueueTicker(next.entry,next.phase,true);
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
  const speed=window.innerWidth<650?95:155;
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
 function renderConsoleOutput(rows,force=false){
  consoleRows=rows;
  // Current events receive their identities before entering the moving feed.
  for(const e of rows[1])eventNumber(e,1);
  const animate=one("#p01Prompter").getAttribute("aria-pressed")==="true"&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root=one(".p01-console");root.classList.toggle("ticker-on",animate);
  if(!animate){
   tickerScroll=false;resetTicker();
   for(const [phase,id] of consoleIds.entries()){
    const nodes=Array.from({length:4},(_,i)=>{const n=createConsoleLine(rows[phase][i]);if(!rows[phase][i]&&i===0)n.textContent=phase===0?"No completed events yet":phase===1?"Waiting for playback":"No planned event";return n});
    one("#"+id).replaceChildren(...nodes);
   }
   return;
  }
  tickerScroll=true;initTicker();
  const phases=new Map();
  for(const phase of [0,2,1])for(const entry of rows[phase])phases.set(tickerKey(entry),phase);
  // Color follows the event's actual status, independently of its position.
  // Every word remains on its own uninterrupted six-line path.
  for(const [key,messages] of tickerMessages)for(const message of messages){
   const exact=phases.get(key);
   const current=rows[1].find(e=>e.name===message.entry.name&&e.bar===message.entry.bar);
   const phase=exact??(current&&message.originPhase===2?1:message.phase===1||message.phase===2?0:message.phase);
   setTickerPhase(message,phase);
  }
  tickerCandidates=[];
  for(const phase of [1,2,0])for(const entry of rows[phase]){
   if(phase!==0)tickerCandidates.push({entry,phase});
   enqueueTicker(entry,phase);
  }
  if(!tickerFrame){tickerLast=0;tickerFrame=requestAnimationFrame(animateTicker)}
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
 function renderTerminal(scene){
  const clock=now();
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
  const rows=[consolePast.slice(0,4),current.slice(0,4),upcoming.slice(0,4)];
  const sig=JSON.stringify(rows.map(row=>row.map(({name,bar,title,detail})=>({name,bar,title,detail}))));
  if(sig===consoleSignature){if(tickerScroll&&!tickerFrame&&stageOn){tickerLast=0;tickerFrame=requestAnimationFrame(animateTicker)}return}consoleSignature=sig;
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
  release:{key:"performance",target:".release-box",label:"Release"},
  filters:{key:"performance",target:".filter-box",label:"Global filters"},
  synth:{key:"levels",target:".voice-volume-panel",label:"Mixer · voice levels"},
  tempo:{key:"transport",target:".transport-panel",label:"Transport · tempo"},
  rhythm:{key:"rhythm",target:".preset-panel",label:"Rhythms"},
  compressor:{key:"compressor",target:".multiband-panel",label:"Multiband compressor"},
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
 prompter.onclick=()=>{const on=prompter.getAttribute("aria-pressed")!=="true";prompter.setAttribute("aria-pressed",String(on));prompter.textContent="PROMPTER · "+(on?"ON":"OFF");narration.classList.toggle("no-motion",!on);renderConsoleOutput(consoleRows,true)};
 function announce(tone,title,detail="",tag=""){
  const sig=[tone,title,detail,tag].join("|");if(lastNarration===sig)return;
  lastNarration=sig;narration.dataset.tone=tone;
  one("#p01NarrationKind").textContent=eventLabel(tone,tag||followTargets[tone]?.label.toUpperCase()||"PERFORMANCE 01");
  const titleNode=one("#p01NarrationTitle");titleNode.textContent=title;one("#p01NarrationDetail").textContent=detail;
  if(tag==="LIVE CONTROL"&&followScene){recordConsole("manual:"+tone,followScene.bar,title,detail);renderTerminal(followScene)}
  titleNode.classList.remove("p01-prompt-motion");void titleNode.offsetWidth;titleNode.classList.add("p01-prompt-motion");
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
   delay:[s.delayTarget?"Adding some delay":"Removing delay",pct(s.delayTarget)+" target wet · "+(s.delaySync===.75?"dotted 1/8":"1/"+Math.round(4/s.delaySync))+" sync · "+pct(s.feedback)+" feedback"],
   release:[s.tight?"Shortening global release":"Adjusting global release",s.tight?"Tightening the sounds to "+pct(s.tight)+" or shorter.":((s.release||"").split("|")[0]==="true"?"Global release "+(s.release||"").split("|")[1]+"%":"Restoring original release lengths.")],
   compressor:[s.comp==="Off"?"Removing multiband compressor":s.compAuto?"Adding multiband compressor":"Adjusting multiband compressor",s.comp==="Off"?"Returning to uncompressed master dynamics.":s.comp+" · low, mid and high bands"+(s.compAuto?" · automatic":" · manual")],
   drums:[s.tuneVoice!==null?"Changing the drum sound · "+s.tuneName:"Changing the drum sound design",s.tuneVoice!==null?"Temporary pitch "+(s.tuneOffset>0?"+":"")+s.tuneOffset+" semitones":s.drumName+" · "+s.drumSample+" · "+s.drumTune+" st"],
   synth:["Adjusting the mixer",s.synthLevels],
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
   one("#p01LearningStatus").textContent=elapsed<900?"Starting setting · demonstration":p<1?"Moving toward target · demonstration":"Target setting · live controls below";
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
  stageOn=on;one(".machine").classList.toggle("p01-stage-mode",on);stage.hidden=!on;deck.hidden=on;
  if(on){
   const seq=one("#gridDetails");sequenceWasOpen=seq.open;sequenceHome=document.createComment("performance sequence home");seq.before(sequenceHome);seqSlot.append(seq);seq.open=true;
   showTimeline(true);dockView("fill");followPausedUntil=0;lastPresentedAt=0;preparing=null;announce("ready","Ready to perform","Press Play to hear and see each change.");renderUpcoming(null,false);
  }else{
   hideLearning();learningChanges.clear();restoreDock();dockName=null;if(sequenceHome){const seq=one("#gridDetails");sequenceHome.replaceWith(seq);seq.open=sequenceWasOpen;sequenceHome=null}
   followScene=null;followQueue=[];followBar=-1;followBeat=-1;lastFollow=false;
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
  if(!prev||s.comp!==prev.comp||s.compAuto!==prev.compAuto)if(s.comp!=="Off"||prev?.comp&&prev.comp!=="Off")add("compressor");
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
 for(const event of ["click","input","change"])slot.addEventListener(event,e=>{followPausedUntil=now()+3500;manualNarration(e)});
 // Manual scrolling/dragging takes priority; automatic navigation never moves focus.
 document.addEventListener("wheel",()=>{if(now()>followScrollUntil)followPausedUntil=now()+4000},{passive:true});
 document.addEventListener("touchmove",()=>{if(now()>followScrollUntil)followPausedUntil=now()+4000},{passive:true});
 window.jimmyWindows={
  editVoice,setPerformanceStage,
  showWindow(key){manualView(key)},
  followPerformance(keys,follow,scene){
   if(!stageOn)return;
   one("#p01DockMode").textContent=one("#performanceFollow").getAttribute("aria-pressed")==="true"?"Follow windows on":"Manual view · follow off";
   if(!scene){
    if(followScene)announce("ready","Ready to perform","Press Play to hear and see each change.");
    hideLearning();learningChanges.clear();followScene=null;followQueue=[];followBar=-1;followBeat=-1;lastFollow=false;lastPresentedAt=0;preparing=null;renderUpcoming(null,false);return;
   }
   const prev=followScene,newBar=scene.bar!==prev?.bar,urgent=changedViews(scene,prev);
   const meaningful=urgent.filter(n=>n!=="synth");followScene=scene;recordSceneChanges(scene,prev,urgent);captureLearning(scene,prev,urgent);
   // Keep unshown changes in order and coalesce duplicates. The real current view is updated immediately.
   if(!prev)followQueue=urgent.slice();else if(scene.stage!==prev.stage)followQueue=[...new Set([...urgent,...followQueue])];
   else if(meaningful.length){const priority=urgent.filter(n=>["tempo","rhythm","basspattern","melodypattern","arppattern","compressor","drums","fill","repeat","solo"].includes(n));followQueue=[...priority,...followQueue.filter(n=>!priority.includes(n)),...urgent.filter(n=>!priority.includes(n)&&!followQueue.includes(n))]}
   else if(newBar&&!followQueue.length&&urgent.length)followQueue=urgent.slice();
   if(!follow){if(meaningful.includes(dockName))narrate(dockName,scene);lastFollow=false;renderUpcoming(scene,false);return}
   if(!lastFollow){lastFollow=true;lastPresentedAt=0;followPausedUntil=0}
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
    const upcoming=scene.upcoming?.find(e=>e.bar>scene.bar&&e.bar-scene.bar<=2&&["tempo","rhythm","basspattern","melodypattern","arppattern","compressor","drums","delay","fill","solo"].includes(e.name));
    const importantPending=followQueue.some(n=>["tempo","rhythm","basspattern","melodypattern","arppattern","compressor","drums","fill","repeat","solo"].includes(n));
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
