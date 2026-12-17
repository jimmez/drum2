"use strict";
// Live windows keep their original controls and listeners; only their presentation changes.
(()=>{
 const machine=document.querySelector(".machine"),top=document.querySelector(".live-top-grid");
 const deck=document.createElement("main");deck.className="window-deck";deck.setAttribute("aria-label","Live performance windows");
 top.before(deck);
 const windows=new Map(),activePointers=new Map();let active=null,pending=null,promoteTimer=null;
 const now=()=>Date.now(),IDLE_MS=5*60*1000;
 function one(selector){return document.querySelector(selector)}
 function group(node,cls){
  const panel=document.createElement("section");panel.className="panel "+cls;panel.append(node);return panel;
 }
 function create(key,title,emoji,theme,node,{closed=false,heading=null}={}){
  if(!node)return;
  const win=document.createElement("article");win.className="workspace-window "+theme;win.dataset.window=key;win.setAttribute("aria-label",title);
  const header=document.createElement("div");header.className="window-header";
  const titleBtn=document.createElement("button");titleBtn.type="button";titleBtn.className="window-title";titleBtn.innerHTML='<span class="window-emoji" aria-hidden="true">'+emoji+'</span><span>'+title+'</span>';titleBtn.setAttribute("aria-controls","window-body-"+key);
  const toggle=document.createElement("button");toggle.type="button";toggle.className="window-toggle";
  const lock=document.createElement("button");lock.type="button";lock.className="window-lock";lock.setAttribute("aria-pressed","false");
  header.append(titleBtn,lock,toggle);
  const body=document.createElement("div");body.className="window-body";body.id="window-body-"+key;
  if(heading){const h=node.querySelector(heading);if(h)h.classList.add("window-original-title")}
  body.append(node);win.append(header,body);deck.append(win);
  const item={key,title,win,body,titleBtn,toggle,lock,last:now(),closed:false,locked:false};windows.set(key,item);
  updateLock(item);
  lock.onclick=()=>{
   // Freeze the position the user actually sees, not a pending promotion.
   clearTimeout(promoteTimer);pending=null;item.locked=!item.locked;select(item);updateLock(item);
  };
  const toggleWindow=()=>{select(item);setClosed(item,!item.closed);if(!item.closed)schedulePromote(item);else if(pending===item){clearTimeout(promoteTimer);pending=null}};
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
 function schedulePromote(item){
  if(item.locked){clearTimeout(promoteTimer);pending=null;return}
  pending=item;clearTimeout(promoteTimer);
  promoteTimer=setTimeout(commitPromotion,220);
 }
 function commitPromotion(){
  const item=pending;if(!item)return;
  if(activePointers.size){promoteTimer=setTimeout(commitPromotion,150);return}
  pending=null;if(item.locked)return;
  const first=orderedItems().find(x=>!x.locked);if(first===item)return;
  reorderUnlocked(items=>[item,...items.filter(x=>x!==item)],item);
 }
 function organizeWindows(){
  clearTimeout(promoteTimer);pending=null;
  reorderUnlocked(items=>items.sort((a,b)=>a.title.localeCompare(b.title,"en")));
 }
 function closeWindows(){
  clearTimeout(promoteTimer);pending=null;
  for(const item of windows.values())setClosed(item,true);
 }
 const transport=one(".transport-panel"),performance=one(".performance-panel");
 const repeat=group(performance.querySelector(".repeat-section"),"repeat-window-panel");
 const mixer=one(".live-mixer-panel");
 const synth=document.createElement("section");synth.className="panel synth-combined";
 synth.append(one(".bass-design-panel"),one(".melodic-panel"),one(".arp-synth-panel"));
 const controls=one(".performance-controls");
 const kit=group(controls.querySelector(".kit-box"),"performance-controls"),filters=group(controls.querySelector(".filter-box"),"performance-controls"),release=group(controls.querySelector(".release-box"),"performance-controls");
 const arrangement=one(".arrangement-panel");
 const variation=group(arrangement.querySelector(".variation-section"),"arrangement-panel"),auto=group(arrangement.querySelector(".arrange-section"),"arrangement-panel"),style=group(arrangement.querySelector(".rate-section"),"arrangement-panel");
 const rhythm=one(".preset-panel");rhythm.append(one("#bankBottom"));
 create("transport","Transport & tempo","▶️","theme-transport",transport,{heading:"h2"});
 create("fills","Fills & breaks","🥁","theme-fills",performance,{heading:"h2"});
 create("repeat","Beat repeat","🔁","theme-repeat",repeat,{heading:".pad-row-title strong"});
 create("swing","Swing & master","🎚️","theme-swing",one(".swing-panel"));
 create("synth","Bass 1 · Bass 2 · Arp Synth 1","🎹","theme-melody",synth);
 create("ms","Mute & solo","🎛️","theme-ms",mixer,{heading:"h2"});
 create("rhythm","Rhythms","🎵","theme-rhythm",rhythm,{heading:"h2"});
 create("kit","Drum kits","🪘","theme-kit",kit);
 create("filter","Global filters","🌊","theme-filter",filters);
 create("release","Release","⏳","theme-release",release);
 create("drums","Drum sound design","💥","theme-drums",one(".drum-sound-panel"),{heading:"h2"});
 create("fx","Percussion effects","✨","theme-fx",one(".percussion-fx-panel"),{heading:"h2"});
 create("variation","Variation","🎲","theme-variation",variation,{heading:"h2"});
 create("auto","Auto variation","🧬","theme-auto",auto,{heading:"h2"});
 create("style","Change style","⚡","theme-style",style,{heading:"h2"});
 create("levels","Voice levels","🎚️","theme-levels",one(".voice-volume-panel"),{heading:"h2"});
 create("sequence","Step sequencer","▦","theme-sequence",one("#gridDetails"),{closed:true,heading:"h2"});
 top.remove();controls.remove();arrangement.remove();
 // A compact always-available transport button, without duplicating playback state.
 const quick=one("#quickPlay"),play=one("#play");
 function updateQuick(){const playing=play.getAttribute("aria-pressed")==="true";quick.textContent=playing?"⏹ STOP":"▶ PLAY";quick.setAttribute("aria-pressed",String(playing));quick.disabled=play.disabled}
 quick.onclick=()=>{play.click();select(windows.get("transport"));schedulePromote(windows.get("transport"))};
 new MutationObserver(updateQuick).observe(play,{attributes:true,attributeFilter:["aria-pressed","disabled"]});updateQuick();
 function targetItem(target){const win=target?.closest?.(".workspace-window");return win?windows.get(win.dataset.window):null}
 function isControl(target){return target?.closest?.("button,input,select,summary,label,[role=slider]")}
 document.addEventListener("pointerdown",e=>{
  const item=targetItem(e.target);if(!item)return;select(item);
  const defer=!!e.target.closest?.("select,input[type=file]");
  if(defer&&pending){clearTimeout(promoteTimer);pending=null}
  activePointers.set(e.pointerId,{item,defer});
 },true);
 function pointerEnd(e){
  const entry=activePointers.get(e.pointerId),item=entry?.item;activePointers.delete(e.pointerId);if(entry?.defer)return;
  if(item&&e.type!=="pointercancel"&&isControl(e.target)&&!e.target.closest(".window-header")&&!item.closed)schedulePromote(item);
  // Captured swipe events target the pad bank, not the original button.
  else if(item&&!item.closed&&e.type!=="pointercancel"&&!e.target.closest?.(".window-header"))schedulePromote(item);
 }
 document.addEventListener("pointerup",pointerEnd,true);document.addEventListener("pointercancel",pointerEnd,true);
 window.addEventListener("blur",()=>activePointers.clear());
 for(const event of ["click","input","change"])deck.addEventListener(event,e=>{
  if(e.target.closest(".window-header")||event==="click"&&e.target.closest("select,input[type=file]"))return;
  const item=targetItem(e.target);if(!item||!isControl(e.target))return;select(item);
  if(!activePointers.size)schedulePromote(item);
 },true);
 deck.addEventListener("focusin",e=>{const item=targetItem(e.target);if(item)select(item)});
 const keyWindow=(key,shift)=>{
  if(key==="p"&&shift)return "rhythm";
  if(["i","o","p","å"].includes(key))return "repeat";
  if(key==="l"&&shift)return "release";
  if(key==="h"&&shift)return "transport";
  if(["g","h","j","k","l","ø","b","n","m",",",".","f","v"].includes(key))return "fills";
  if(["q","w","e","r","t","y","u","s"," "].includes(key))return "transport";
  if(["arrowup","arrowdown"].includes(key))return "rhythm";
  return null;
 };
 window.jimmyWindows={
  shortcut(key){if(key==="a"){organizeWindows();return}if(key==="d"){closeWindows();return}const item=active||windows.get("transport");if(!item)return;select(item);setClosed(item,key==="x");if(key==="z")schedulePromote(item);else if(pending===item){clearTimeout(promoteTimer);pending=null}},
  keyActivity(key,shift,target){if(target?.tagName==="SELECT"||target?.type==="range"&&key.startsWith("arrow"))return;const item=windows.get(keyWindow(key,shift));if(item){select(item);schedulePromote(item)}}
 };
 setInterval(()=>{
  const t=now();
  if(activePointers.size)return;
  for(const item of windows.values())if(!item.closed&&t-item.last>=IDLE_MS){
   if(pending===item){clearTimeout(promoteTimer);pending=null}setClosed(item,true);
  }
 },1000);
})();
