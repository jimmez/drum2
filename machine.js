"use strict";
const $ = id => document.getElementById(id);
// Prefer lighter visuals, while preserving the audio scheduler and effect settings.
let lowCpuMode=true;
try{const saved=localStorage.getItem("jimmy-low-cpu-v96");if(saved!==null)lowCpuMode=saved==="on"}catch{}
function updateCpuButton(){const b=$("lowCpuToggle");b.setAttribute("aria-pressed",String(lowCpuMode));b.textContent="LOW CPU · "+(lowCpuMode?"ON":"OFF")}
updateCpuButton();
$("lowCpuToggle").addEventListener("click",()=>{lowCpuMode=!lowCpuMode;try{localStorage.setItem("jimmy-low-cpu-v96",lowCpuMode?"on":"off")}catch{}updateCpuButton();lastTimelinePaint=0;updateTimeline()});
function shouldPaintOnScreen(element){
 if(!lowCpuMode)return true;
 if(document.hidden||!element||!element.getClientRects().length)return false;
 const r=element.getBoundingClientRect();return r.bottom>=-120&&r.top<=window.innerHeight+120&&r.right>=0&&r.left<=window.innerWidth;
}

const voices = [
  {name:"Kick",color:"#ff995e",low:true,level:.26},
  {name:"Sub pulse",color:"#f3b273",low:true,level:.65},
  {name:"Snare",color:"#e6de9e",level:.289},
  {name:"Clap",color:"#ded5a7",level:.56},
  {name:"Rim click",color:"#d9ec92",level:.47},
  {name:"Closed hat",color:"#c7ef77",level:.49},
  {name:"Open hat",color:"#b0e38b",level:.42},
  {name:"808 tom",color:"#eab379",low:true,level:.64},
  {name:"Blip",color:"#77e6cc",level:.55},
  {name:"Zap",color:"#6bcbef",level:.48},
  {name:"Metal ping",color:"#a8b6fb",level:.44},
  {name:"Glitch / hiss",color:"#db9aef",level:.43},
  {name:"Finger snap",color:"#f6a5bc",level:.42},
  {name:"Bass 1",color:"#f1c27b",low:true,level:.48},
  {name:"Bass 2",color:"#8fdccd",low:true,level:.42},
  {name:"Arp Synth 1",color:"#c0a6ff",level:.25}
];
// 16-step original patterns, in voice order. Each character is a step: 1–9, A–G = 10–16.
const presets=[
  {name:"Circuit House",genre:"Tech house",bpm:122,swing:8,desc:"Rubbery low toms, tight kicks and little electrical flickers.",p:["159D","3B","","5D","7F","37BF","BF","46AC","28E","G","B","6"]},
  {name:"Machine Soul",genre:"Electronic soul",bpm:106,swing:15,desc:"Laid-back syncopation, snaps and a warm pulsing sub.",p:["17BE","169","5D","D","3ACG","13579BDF","F","8G","4A","C","","7"]},
  {name:"Mirrorball",genre:"Disco",bpm:118,swing:4,desc:"Bright four-on-the-floor with backbeats and offbeat hats.",p:["159D","37BF","5D","5D","AE","2468ACEG","37BF","G","6C","","B",""]},
  {name:"Glass Arcade",genre:"New-wave disco",bpm:116,swing:6,desc:"Cool, insistent disco pulse with crisp machine percussion.",p:["159D","48CG","5D","","8G","13579BDF","37BF","E","2AE","F","",""]},
  {name:"Robot Transit",genre:"Electro / synth machine",bpm:126,swing:0,desc:"Straight mechanical pulse and alternating robot bleeps.",p:["159D","19","5D","","37BF","159D","BF","","13579BDF","48CG","6E",""]},
  {name:"Concrete Bounce",genre:"Hip hop",bpm:92,swing:19,desc:"Heavy pocket, offset kick and clipped electronic accents.",p:["16BG","1B","5D","D","8F","13579BEG","","A","3C","","F","7"]},
  {name:"Broken Cassette",genre:"Lo-fi hip hop",bpm:82,swing:25,desc:"Drowsy wonky drums with scattered static and bent notes.",p:["18BE","17","5D","","4AG","1379BCF","","F","6","G","9","2C"]},
  {name:"Neon Warehouse",genre:"Detroit-inspired techno",bpm:132,swing:0,desc:"Driving metallic percussion, rapid hats and sequenced tones.",p:["159D","13579BDF","","5D","48CG","13579BDF","37BF","AF","26AE","8G","37B","6"]},
  {name:"Zero Gravity",genre:"Minimal techno",bpm:128,swing:8,desc:"Space between the beats, a sparse kick and resonant plucks.",p:["159D","9","","D","6F","37BF","B","7","2C","G","A",""]},
  {name:"Acid Relays",genre:"Acid electro",bpm:130,swing:5,desc:"Pitched squelches, bright pulses and off-grid relay clicks.",p:["159D","12479ACF","5D","","8E","13579BDF","F","6","37BF","48G","B","A"]},
  {name:"Zip Current",genre:"Tech house",bpm:124,swing:13,desc:"Zips and zaps over a syncopated low-end conversation.",p:["159D","3ACF","","5D","26AG","37BF","B","48CE","28B","467CG","F","9"]},
  {name:"Dark Matter",genre:"Industrial techno",bpm:138,swing:2,desc:"Heavy low hits, electric arcs and grinding metallic noise.",p:["159D","159D","9","","4CG","37BF","F","6A","8","5DF","1357B","2ACG"]},
  {name:"Chromatic Dust",genre:"Experimental electro",bpm:110,swing:12,desc:"Irregular kick, pitched blips and sparks between the beats.",p:["17BF","1B","4C","","26AG","38BE","","9","136AF","58DG","24C","7B"]},
  {name:"Deep Space",genre:"Ambient percussion",bpm:72,swing:5,desc:"Sparse sub thud, distant metal notes and grainy air.",p:["19","1","","","A","","F","","3B","G","6D","28"]},
  {name:"Future Dub",genre:"Dub / halftime",bpm:98,swing:17,desc:"Half-time snare, deep bass and spacious echo-ready hits.",p:["17B","18B","9","","4CG","37BF","","E","2C","F","6A","8"]},
  {name:"Pocket Signal",genre:"Electro funk",bpm:112,swing:18,desc:"A funky kick conversation, snappy claps and elastic blips.",p:["1369CG","39F","","5D","8AF","1379BDF","E","46","23BE","G","A",""]},
  {name:"Micro Orbit",genre:"Glitch / IDM",bpm:114,swing:11,desc:"Pointillist microbeats, fractured clicks and strange little noises.",p:["16CF","1B","5C","","238AG","14679CF","E","B","257DG","49AB","6F","38EG"]},
  {name:"Night Service",genre:"Deep house",bpm:121,swing:10,desc:"Soft, spacious house groove with round toms and mellow pings.",p:["159D","37BF","","5D","8G","37BF","BF","46A","2E","","B",""]},
  {name:"Broken Grid",genre:"Breakbeat",bpm:142,swing:9,desc:"Staggered kicks, double snare and racing electronic hats.",p:["17BE","1B","5CD","D","4G","123579ABDF","8F","G","6C","E","","2"]},
  {name:"Strange Weather",genre:"Soundscape / abstract",bpm:88,swing:23,desc:"Unsettled pulses, electric chirps and clusters of distant metallic noise.",p:["1B","9","","","27E","5D","","A","246BG","18CF","37AD","59G"]},
  {name:"Afrobeats Pop",genre:"Afrobeats",bpm:102,swing:13,desc:"Bouncy syncopated kicks, rim accents, shakers and conga responses.",p:["147BE","1B","7F","","5D","13579BDF","4C","6AF","38EG","2B","37F","9D"]},
  {name:"Afro Groove",genre:"Afrobeat",bpm:108,swing:13,desc:"Interlocking hand percussion, bell timeline and a loose dance pulse.",p:["159C","1C","5D","","48CF","13579BDF","BG","36A","27BE","4AF","147ACF","58CG"]},
  {name:"Reggaeton",genre:"Reggaeton / dembow",bpm:94,swing:13,desc:"Dembow kick and syncopated snare, dry claps and a driving bass.",p:["159D","1B","47CF","47CF","7F","13579BDF","BF","6E","2A","","","G"]},
  {name:"Velvet Ballad",genre:"Soul ballad",bpm:72,swing:13,desc:"Warm downbeats, gentle backbeat and restrained percussion.",p:["19B","1","5D","","F","159D","B","","7F","","",""]},
  {name:"Midnight Ballad",genre:"Pop ballad",bpm:78,swing:13,desc:"Spacious kick and snare, soft cymbal texture and sparse melodic pulses.",p:["17B","1B","5D","","C","13579BDF","F","G","3B","","9",""]},
  {name:"Slow Cinematic",genre:"Cinematic ballad",bpm:64,swing:13,desc:"Slow heartbeat, delicate distant percussion and atmospheric accents.",p:["19","1","D","","7","5D","F","","3B","","9","G"]}
];
presets.push(
 {name:"Bachata · Coastal steps",genre:"Bachata",bpm:124,swing:9,desc:"Bongo-like responses, guira-style eighths and syncopated bass.",p:["159D","1D","5D","","4BFG","13579BDF","BF","38CF","2A","7E","48CG",""]},
 {name:"District Pocket · A",genre:"Washington go-go / funk",bpm:98,swing:16,desc:"Original pocket with interlocking congas, cowbell and chunky kick.",cowbell:true,p:["1369BE","1B","5D","5D","248ACG","13579BDF","8F","27ACF","36BE","","1358BDF",""]},
 {name:"Rio Evening",genre:"Bossa nova",bpm:118,swing:6,desc:"Light bossa pulse with syncopated rim accents and soft percussion.",p:["1 7 9 F","19","","","147AD","13579BDF","","3B","2C","","",""]},
 {name:"Pop Flashback",genre:"Late-90s teen pop / R&B",bpm:93,swing:8,desc:"Original punchy pop backbeat and syncopated kick.",p:["139CF","1B","5D","5D","","13579BDF","F","7","A","","",""]},
 {name:"Midnight Party",genre:"80s electro hip hop",bpm:98,swing:11,desc:"Original old-school drum machine party groove.",p:["1279CE","1B","5D","5D","4G","13579BDF","8F","6B","2A","F","7D",""]},
 {name:"Friends in the City",genre:"80s hip hop / electro funk",bpm:96,swing:14,desc:"Original spacious electro-funk backbeat and bass pulse.",p:["1389BF","1B","5D","","4C","13579BDF","F","7G","2E","","B",""]}
);
const symbols="123456789ABCDEFG";
const toPattern = preset => [...preset.p,preset.snap||""].map(s=>Array.from(symbols,c=>s.includes(c)));
const SEQ_BARS=4, SEQ_STEPS=64;
const mod=(n,m)=>((n%m)+m)%m;
const makeDrumPhrase=(preset,blank=false)=>Array.from({length:SEQ_BARS},()=>toPattern(preset).map(row=>blank?row.map(()=>false):row));
let drumPhrase=makeDrumPhrase(presets[0]),drumPhraseStart=1,drumPhraseIndex=0;
let selected=0, pattern=drumPhrase[0], muted=voices.map((_,i)=>i===0), soloed=voices.map(()=>false), levels=voices.map(v=>v.level);
const SNAP=12, BASS=13, MELODY=14, ARP=15;
// Performance is an independent live automation layer. All manual values remain editable.
let startupKickMute=true;
const performance01={on:false,follow:true,factors:[1,1,1],from:[1,1,1],target:[1,1,1],tight:0,hall:false,wet:0,room:1.6,delayWet:.20,compAuto:null,compOverride:false,tuneVoice:null,tuneOffset:0,lastEvent:"",eventBar:0,history:[],gridKey:"",timelineTick:-1,timelineTime:0,timelineDuration:.15,tempoTarget:null,tempoStepBar:0};
const synthIds=[BASS,MELODY,ARP];
// Retain the actual scheduled notes in the current four-bar cycle. The monitor
// mirrors the sequencer without moving or duplicating its editable controls.
const p01PlayedBars=Array(4).fill(null),p01TimelineHistory=new Map();
const seqHitEvents=voices.map(()=>[]),seqMeterLevels=voices.map(()=>0);
let showMutedSequence=false;
function recordSequenceHit(i,time,velocity){
 const level=i===0?Math.max(performanceGain(i),kickLayer.on?kickLayer.volume/100:0):performanceGain(i);
 if(level<=0||velocity<=0)return;
 const hits=seqHitEvents[i];hits.push({time,strength:Math.min(1,Math.max(.15,Math.sqrt(level)*velocity))});
 if(hits.length>128)hits.splice(0,hits.length-128);
 updateTimeline();
}
// Advance visuals from the audio device's output clock when available, rather
// than the look-ahead scheduler or the (sometimes delayed) UI callback.
const desktopSync=window.matchMedia("(hover: hover) and (pointer: fine)").matches&&!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
const seqSyncDefault=desktopSync?-261:0;
const seqSyncStorageKey="jimmy-visual-sync-v46-"+(desktopSync?"desktop":"mobile");
let seqSyncMs=seqSyncDefault;
try{const raw=localStorage.getItem(seqSyncStorageKey);if(raw!==null&&Number.isFinite(Number(raw)))seqSyncMs=Math.max(-1000,Math.min(1000,Math.round(Number(raw))))}catch{}
function setSequenceSync(value,save=true){
 seqSyncMs=Math.max(-1000,Math.min(1000,Math.round(Number(value)||0)));
 const display=$("seqSyncReset");if(display){display.textContent="RESET";display.title="Restore device default ("+seqSyncDefault+" ms). + delays visuals; − advances visuals."}
 $("seqSyncMinus").disabled=seqSyncMs<=-1000;$("seqSyncPlus").disabled=seqSyncMs>=1000;
 $("seqSyncRange").value=String(seqSyncMs);$("seqSyncInput").value=String(seqSyncMs);if($("scopeSyncValue"))$("scopeSyncValue").value=String(seqSyncMs);
 if(save)try{localStorage.setItem(seqSyncStorageKey,String(seqSyncMs))}catch{}
 updateTimeline();
}
function sequenceAudioTime(syncOffset=seqSyncMs){
 if(!ctx)return 0;
 const stamp=typeof ctx.getOutputTimestamp==="function"?ctx.getOutputTimestamp():null;
 const now=performance.now();
 if(stamp&&stamp.contextTime>0&&stamp.performanceTime>0&&Math.abs(now-stamp.performanceTime)<1000)
  return Math.max(0,Math.min(ctx.currentTime,stamp.contextTime+Math.max(0,now-stamp.performanceTime)/1000)-syncOffset/1000);
 return Math.max(0,ctx.currentTime-syncOffset/1000);
}
function updateSequenceMeters(time=sequenceAudioTime()){
 for(let i=0;i<voices.length;i++){
  const hits=seqHitEvents[i];let amount=0;
  while(hits.length&&(ctx?.currentTime??time)-hits[0].time>3)hits.shift();
  if(running)for(const hit of hits){
   const age=time-hit.time;
   if(age>=0&&age<.16)amount=1;
  }
  seqMeterLevels[i]=amount;
  const count=amount>0?1:0;
  for(const r of gridVoiceRows[i]||[]){
   if(r.meter.dataset.level!==String(count))r.meter.dataset.level=String(count);
  }
 }
}
function sequenceMuted(i){return running?performanceBlocked(i,performanceFill(),performanceBreak(performanceFill())):effectiveBlocked(i)}
function visibleSequenceVoices(includeMuted=false){return voices.map((_,i)=>i).filter(i=>i<BASS&&(includeMuted||!sequenceMuted(i)))}
function syncSequenceRows(){
 for(let i=0;i<voices.length;i++){
  const hidden=!showMutedSequence&&sequenceMuted(i);
  for(const r of gridVoiceRows[i]||[])if(r.row.hidden!==hidden)r.row.hidden=hidden;
 }
 const status=$("seqHiddenCount");
 if(status){const hidden=voices.length-visibleSequenceVoices().length;status.textContent=showMutedSequence?hidden+" muted shown":hidden+" muted hidden"}
}
function drawSequenceLed(c,x,y,size,on,color="#c9ff80"){
 c.fillStyle=on?color:"#35483b";
 if(on){c.shadowColor=color;c.shadowBlur=6}
 c.fillRect(x,y,size,size);c.shadowBlur=0;
}

function rememberP01Step(bar,phraseIndex,step,hits){
 if(!performance01.on||!hits)return;
 let record=p01PlayedBars[phraseIndex];
 if(!record||record.bar!==bar)record=p01PlayedBars[phraseIndex]={bar,steps:Array(16).fill(null)};
 record.steps[step]=hits;
 if(step===0)for(let i=0;i<voices.length;i++)for(let st=0;st<16;st++)cells[i]?.[phraseIndex*16+st]?.classList.remove("p01-played","p01-skipped");
 for(let i=0;i<voices.length;i++){
  const cell=cells[i]?.[phraseIndex*16+step];if(!cell)continue;
  cell.classList.toggle("p01-played",!!hits[i]);
  cell.classList.toggle("p01-skipped",!hits[i]&&cell.classList.contains("active"));
 }
}
function performanceGain(i){
 const index=synthIds.indexOf(i);
 return Math.min(1,levels[i]*(performance01.on&&running&&index!==-1?performance01.factors[index]:1));
}
function advanceDrums(bar){drumPhraseIndex=mod(bar-drumPhraseStart,SEQ_BARS);pattern=drumPhrase[drumPhraseIndex]}
function resetDrums(blank=false,restart=false){
 drumPhrase=makeDrumPhrase(presets[activePreset],blank);
 if(restart){drumPhraseStart=running?Math.max(1,barNumber):1;drumPhraseIndex=0}
 pattern=drumPhrase[drumPhraseIndex];
}
const fourBars=rows=>Array.from({length:SEQ_BARS},(_,b)=>rows[b%rows.length].slice());
const timedBassMS={mute:{[BASS]:true,[MELODY]:true,[ARP]:true},solo:{[BASS]:false,[MELODY]:false,[ARP]:false}};
let timedMS={mute:true,solo:true}, queuedM=voices.map(()=>0), queuedS=voices.map(()=>0), barM=voices.map(()=>false), barS=voices.map(()=>false);
let heldM=voices.map(()=>false),heldS=voices.map(()=>false),holdMode={mute:false,solo:false};
let previousBarM=voices.map(()=>false),previousBarS=voices.map(()=>false);
function tapTiming(){
 const ahead=running&&barNumber>visibleBar,heard=running&&visibleBar>0;
 return {ahead,heard,late:heard&&currentStep>=12,now:heard||ahead};
}
let kit="electro", kitReady=false, kitRequest=0, sampleBuffers={}, sampleLoading={};
const bassPatterns=[
  {name:"Default for rhythm",notes:[]},
  {name:"Off",notes:[]},
  {name:"Offbeat bounce",notes:["3:0","7:0","B:7","F:3"]},
  {name:"Octave disco",notes:["1:0","3:12","5:0","7:12","9:3","B:15","D:7","F:19"]},
  {name:"Deep sub",notes:["1:0","9:0","E:-5"]},
  {name:"Walking soul",notes:["1:0","4:3","5:5","8:7","9:10","C:7","D:5","F:3"]},
  {name:"Acid zigzag",notes:["1:0","2:12","4:3","5:0","7:7","8:3","A:10","B:12","D:7","F:3","G:0"]},
  {name:"Robot pulse",notes:["1:0","5:0","9:7","D:0"]},
  {name:"Syncopated funk",notes:["1:0","4:0","6:7","9:3","A:5","D:0","G:7"]},
  {name:"Half-time dub",notes:["1:0","7:0","9:-2","F:3"]},
  {name:"Minimal pluck",notes:["3:0","8:7","E:3"]},
  {name:"Broken bass",notes:["1:0","3:3","6:7","8:0","B:10","E:3","G:7"]},
  {name:"Dark chromatic",notes:["1:0","4:1","7:-1","9:0","C:6","F:3"]},
  {name:"Glitch intervals",notes:["2:0","5:7","6:1","9:12","C:3","G:6"]},
  {name:"Space drone",notes:["1:0","9:-5"]},
  {name:"Minor ascent",bars:[["1:0","3:3","6:5","9:7","B:10","F:12"],["1:12","4:10","7:7","9:5","C:3","F:0"]]},
  {name:"Night walk · 4 bars",bars:[["1:0","4:3","7:7","9:10","F:7"],["1:5","4:8","7:12","9:15","F:12"],["1:8","4:12","7:15","9:12","F:8"],["1:7","4:10","7:14","9:10","F:3"]]},
  {name:"Disco arpeggio",bars:[["1:0","3:12","5:7","7:12","9:3","B:15","D:7","F:12"],["1:5","3:17","5:12","7:17","9:3","B:15","D:7","F:19"]]},
  {name:"Funky octave skip",bars:[["1:0","3:12","6:7","8:3","9:0","B:10","E:7","G:12"],["1:3","4:15","7:10","9:5","B:17","E:12","G:7"]]},
  {name:"Chromatic machine",bars:[["1:0","3:1","5:3","7:6","9:7","B:6","D:3","F:1"],["1:0","4:-1","6:3","8:2","9:7","C:10","E:6","G:1"]]},
  {name:"Soul turnaround · 4 bars",bars:[["1:0","3:3","5:7","7:10","9:12","C:7","F:3"],["1:5","3:8","5:12","7:15","9:17","C:12","F:8"],["1:3","3:7","5:10","7:14","9:15","C:10","F:7"],["1:7","3:10","5:14","7:17","9:19","C:10","F:11"]]},
  {name:"Neon triplet motion",bars:[["1:0","4:7","7:12","A:3","D:10","G:7"],["1:5","4:12","7:17","A:7","D:14","G:10"]]},
  {name:"Ascending electro",bars:[["1:0","3:2","5:3","7:5","9:7","B:8","D:10","F:12"],["1:12","3:10","5:8","7:7","9:5","B:3","D:2","F:0"]]},
  {name:"Broken jazz bass",bars:[["1:0","4:4","6:7","8:9","A:10","D:7","G:6"],["1:5","4:9","6:12","8:14","A:15","D:12","G:11"]]},
  {name:"Sub call and response",bars:[["1:0","5:0","8:7","B:3"],["1:5","4:5","9:-2","D:0","G:7"]]},
  {name:"Elastic acid · 4 bars",bars:[["1:0","2:12","4:3","5:7","7:10","8:12","A:7","C:3","E:0","G:7"],["1:3","2:15","4:7","6:10","8:3","A:7","B:15","D:12","F:10"],["1:5","3:17","4:12","6:8","8:10","9:5","B:12","D:17","F:8"],["1:7","2:19","4:14","6:10","8:12","A:7","B:19","D:14","F:3","G:0"]]},
  {name:"Dream pulse · 4 bars",bars:[["1:0","7:7","B:12"],["1:8","7:15","B:20"],["1:3","7:10","B:15"],["1:10","7:17","B:19"]]},
  {name:"Walking chromatic jazz",bars:[["1:0","5:4","9:7","D:11"],["1:12","5:9","9:7","D:3"],["1:5","5:9","9:12","D:6"],["1:7","5:10","9:14","D:-1"]]},
  {name:"Space funk melody",bars:[["1:0","4:7","6:12","A:15","D:19","G:12"],["1:3","4:10","6:15","A:19","D:22","G:7"]]},
  {name:"Dorian night · 4 bars",bars:[["1:0","5:3","9:7","D:9","F:10"],["1:5","5:9","9:12","D:14","F:15"],["1:3","5:7","9:10","D:12","F:14"],["1:7","5:10","9:14","D:12","F:7"]]}
];
bassPatterns.push(
 {name:"303 · Sixteenth staircase",notes:["1:0","2:3","3:7","4:12","5:7","6:3","7:0","8:12","9:3","A:7","B:10","C:15","D:10","E:7","F:3","G:12"]},
 {name:"303 · Stuttering octaves",notes:["1:0","2:12","4:0","5:7","6:19","8:7","9:3","A:15","B:3","D:10","E:22","G:7"]},
 {name:"303 · Acid trip · 2 bars",bars:[["1:0","2:7","3:12","5:3","6:15","8:7","9:0","A:10","C:12","D:3","F:7","G:12"],["1:5","2:12","3:17","5:8","6:20","8:12","9:3","A:10","C:15","D:7","F:14","G:0"]]},
 {name:"303 · Winding sequence",notes:["1:0","2:12","3:7","4:3","5:0","7:10","8:12","9:7","A:3","B:6","C:7","D:12","E:10","F:3","G:0"]},
 {name:"FM · Syncopated slap",notes:["1:0","3:12","4:7","6:0","8:3","9:5","B:12","C:10","E:7","G:3"]}
);
const defaultBass=[2,5,3,3,7,4,9,6,10,6,8,12,13,14,9,8,13,2,11,14,8,5,24,26,16,14,5,8,27,3,7,18];
let bassChoice=0,bassActive=0,queuedBass=null,bassNotes=Array(16).fill(null),bassPhrase=[bassNotes],bassPhraseIndex=0,bassPhraseStart=1,bassRoot=0,bassSound="round",bassPitchEdit=false,bassPaintNote=0;
const noteNames=["C","C♯","D","E♭","E","F","F♯","G","A♭","A","B♭","B"];
function decodeBass(notes){
 const row=Array(16).fill(null);
 notes.forEach(pair=>{const [st,n]=pair.split(":");row[symbols.indexOf(st)]=Number(n)});
 return row;
}
function bassLabel(){
 const definition=bassPatterns[bassActive===0?defaultBass[activePreset]:bassActive];
 $("bassHint").textContent=bassActive===1?"Bassline disabled":(bassActive===0?"Default · ":"")+definition.name+(bassPhrase.length>1?" · "+(bassPhraseIndex+1)+"/"+bassPhrase.length:"");
}
function advanceBass(bar,redraw=true){
 bassPhraseIndex=((bar-bassPhraseStart)%bassPhrase.length+bassPhrase.length)%bassPhrase.length;
 bassNotes=bassPhrase[bassPhraseIndex];bassLabel();
 if(redraw&&cells.length)renderSteps();
}
function applyBass(i,redraw=true){
 bassActive=i;queuedBass=null;
 const definition=bassPatterns[i===0?defaultBass[activePreset]:i];
 bassPhrase=fourBars((definition.bars||[definition.notes]).map(decodeBass));
 bassPhraseStart=running?Math.max(1,barNumber):1;advanceBass(bassPhraseStart,redraw);
}
const melodicPatterns=[{"name":"Off","bars":[[]]},{"name":"Minor constellation","bars":[["3:0","6:7","8:10","B:12","E:7","G:3"],["2:5","5:8","8:12","A:15","D:12","F:8"],["3:3","6:7","9:10","C:15","F:10"],["2:7","5:10","7:14","B:12","D:7","G:0"]]},{"name":"Velvet soul","bars":[["2:0","5:3","8:7","A:9","D:10","F:7"],["2:5","6:8","9:12","C:10","E:8","G:3"]]},{"name":"Neon arp","bars":[["2:0","4:7","6:12","8:15","A:12","C:7","E:3","G:10"],["2:5","4:12","6:17","8:20","A:17","C:12","E:8","G:15"]]},{"name":"Dreaming in Dorian","bars":[["3:0","7:9","A:7","E:3"],["2:5","6:12","B:9","F:14"],["3:3","8:10","B:14","F:12"],["2:7","7:12","A:9","G:0"]]},{"name":"Broken octave","bars":[["1:0","4:12","6:7","9:3","C:15","F:10"],["3:5","5:17","8:12","B:8","E:15","G:12"]]},{"name":"Night melody","bars":[["1:0","7:3","B:7","F:10"],["1:8","6:12","A:15","E:12"],["2:3","7:7","C:10","F:7"],["1:7","5:10","B:14","F:7"]]},{"name":"Chromatic whispers","bars":[["2:0","5:1","8:3","B:6","E:7","G:10"],["2:12","5:10","8:7","A:6","D:3","G:1"]]},{"name":"Counterpoint","bars":[["2:12","6:10","9:7","C:3","F:7"],["2:15","6:12","9:8","D:5","G:3"],["3:10","6:7","A:3","D:7","G:10"],["2:14","6:10","9:7","F:0"]]},{"name":"Acid cascade","bars":[["2:0","3:12","5:7","7:10","8:3","A:12","C:7","D:15","F:10"],["2:5","4:17","5:12","8:8","A:15","B:17","D:12","G:7"]]},{"name":"Space echoes","bars":[["3:0","9:7","F:12"],["3:8","B:12","G:15"],["2:3","9:10","E:15"],["3:7","B:14","G:0"]]},{"name":"Disco counterline","bars":[["3:12","4:7","7:3","8:7","B:15","C:12","F:10"],["3:17","4:12","7:8","8:12","B:20","D:17","F:15"]]},{"name":"Jazz steps","bars":[["2:0","6:4","A:7","D:9","G:10"],["2:5","6:9","A:12","D:14","G:15"],["2:3","6:7","A:10","D:14","G:12"],["2:7","6:10","A:14","D:17","G:11"]]},{"name":"Electric birds","bars":[["2:7","4:12","9:15","C:19","G:12"],["3:10","6:15","B:19","D:22","G:7"]]}];
melodicPatterns.push(
 {name:"303 · Glitter arp",bars:[["1:0","2:3","3:7","4:12","5:15","6:12","7:7","8:3","9:5","A:8","B:12","C:17","D:20","E:17","F:12","G:8"]]},
 {name:"303 · Crossed octaves",bars:[["1:0","2:12","3:7","4:19","6:3","7:15","9:5","A:17","B:12","C:24","E:7","F:19","G:12"]]},
 {name:"303 · Minor spiral",bars:[["1:0","2:7","3:10","4:12","5:15","6:19","7:15","8:12","9:10","A:7","B:3","C:0","D:12","E:7","F:3","G:7"],["1:5","2:12","3:15","4:17","5:20","6:24","7:20","8:17","9:15","A:12","B:8","C:5","D:17","E:12","F:8","G:0"]]},
 {name:"FM · Glass steps",bars:[["1:0","4:12","6:7","8:3","A:10","D:15","F:7"],["1:5","4:17","6:12","8:8","A:15","D:20","F:12"]]}
);
let melodyChoice=10,melodyActive=10,queuedMelody=null,melodyNotes=Array(16).fill(null),melodyPhrase=[melodyNotes],melodyPhraseIndex=0,melodyPhraseStart=1,melodyRoot=0,melodySound="pluck",melodyReleaseVariation=25;
let sidechainOn=false,sidechainDepth=55;
const arpPatterns=[
 {name:"Off",bars:[[]]},
 {name:"Glass orbit",bars:[["1:0","9:0"],["1:3","9:3"],["1:5","9:5"],["1:7","9:7"]]},
 {name:"Robot staircase",bars:[["1:0","5:3","9:7","D:10"],["1:5","5:8","9:12","D:7"]]},
 {name:"Electric pulse",bars:[["1:0","7:7","B:12","F:3"],["1:3","7:10","B:15","F:7"]]},
 {name:"Space bells",bars:[["3:12","B:7"],["5:15","D:10"],["3:17","B:12"],["5:19","D:14"]]},
 {name:"Disco prism",bars:[["1:0","5:12","9:7","D:12"],["1:5","5:17","9:12","D:17"]]},
 {name:"Chromatic grid",bars:[["1:0","5:1","9:3","D:6"],["1:7","5:6","9:3","D:1"]]},
 {name:"Dorian light",bars:[["1:0","9:9"],["1:5","9:7"],["1:3","9:10"],["1:7","9:12"]]},
 {name:"Dream cascade",bars:[["1:0","9:12"],["1:8","9:15"],["1:3","9:10"],["1:7","9:14"]]},
 {name:"Zigzag sparks",bars:[["1:0","4:7","8:12","B:3","F:10"],["1:5","4:12","8:17","B:8","F:7"]]},
 {name:"Minimal shimmer",bars:[["3:7","F:12"],["3:10","F:15"]]},
 {name:"Acid galaxy",bars:[["1:0","5:7","9:3","D:12"],["1:5","5:12","9:8","D:17"]]}
];
let arpChoice=1,arpActive=1,queuedArp=null,arpNotes=Array(16).fill(null),arpPhrase=[arpNotes],arpPhraseIndex=0,arpPhraseStart=1,arpRoot=0,arpSound="glass",arpRelease=45;
function arpLabel(){$("arpHint").textContent=arpActive===0?"Arp synth off":arpPatterns[arpActive].name+" · "+(arpPhraseIndex+1)+"/"+arpPhrase.length+" bars"}
function advanceArp(bar,redraw=true){arpPhraseIndex=mod(bar-arpPhraseStart,arpPhrase.length);arpNotes=arpPhrase[arpPhraseIndex];arpLabel();if(redraw&&cells.length)renderSteps()}
function applyArp(i,redraw=true){arpActive=i;queuedArp=null;arpPhrase=fourBars(arpPatterns[i].bars.map(decodeBass));arpPhraseStart=running?Math.max(1,barNumber):1;advanceArp(arpPhraseStart,redraw)}
function chooseArp(i){if(!arpPatterns[i])return;arpChoice=i;$("arpSelect").value=i;if(running){queuedArp=i===arpActive?null:i;if(queuedArp!==null)$("arpHint").textContent="Queued · next bar";else arpLabel()}else applyArp(i);updateEventStatus()}
function isBassVoice(i){return i===BASS||i===MELODY||i===ARP}
function noteRow(i){return i===ARP?arpNotes:i===MELODY?melodyNotes:bassNotes}
function sequenceRow(i,b){
 if(i===BASS)return bassPhrase[mod(drumPhraseStart+b-bassPhraseStart,bassPhrase.length)];
 if(i===MELODY)return melodyPhrase[mod(drumPhraseStart+b-melodyPhraseStart,melodyPhrase.length)];
 if(i===ARP)return arpPhrase[mod(drumPhraseStart+b-arpPhraseStart,arpPhrase.length)];
 return drumPhrase[b][i];
}
function stepLabel(i,index){return voiceName(i)+" bar "+(Math.floor(index/16)+1)+" step "+(index%16+1)}
const arpSettings={ [BASS]:{mode:"off",rate:16,chord:"minor",oct:2,gate:.58}, [MELODY]:{mode:"off",rate:16,chord:"minor",oct:2,gate:.58}, [ARP]:{mode:"up",rate:16,chord:"minor",oct:2,gate:.48} };
const arpChords={minor:[0,3,7],major:[0,4,7],minor7:[0,3,7,10],fifth:[0,7],sus:[0,5,7],chromatic:[0,1,3,6,7,10]};
function bassNoteEvents(i,step,bar,rate,duration){
 const row=noteRow(i),a=arpSettings[i],raw=row[step];
 if(a.mode==="off")return raw===null?[]:[{note:raw,offset:0,length:null}];
 if(row.every(n=>n===null))return [];
 if(a.rate===8&&step%2)return [];
 let anchor=raw;
 if(anchor===null){for(let n=step-1;n>=0;n--)if(row[n]!==null){anchor=row[n];break}if(anchor===null)anchor=row.find(n=>n!==null)}
 const chord=a.mode==="octave"?[0]:arpChords[a.chord],tones=Array.from({length:a.oct},(_,oct)=>chord.map(n=>n+oct*12)).flat();
 const count=a.rate===32?2:1, base=60/rate*4/a.rate;
 return Array.from({length:count},(_,j)=>{
  const index=Math.floor(((bar-1)*16+step)*a.rate/16)+j, n=tones.length;
  let k=index%n;
  if(a.mode==="down")k=n-1-k;
  if(a.mode==="ping"){const cycle=Math.max(1,n*2-2),pos=index%cycle;k=pos<n?pos:cycle-pos}
  if(a.mode==="random")k=Math.floor(Math.random()*n);
  return {note:anchor+tones[k],offset:j*duration/count,length:base*a.gate};
 });
}
function noteRoot(i){return i===ARP?arpRoot:i===MELODY?melodyRoot:bassRoot}
function melodyLabel(){$("melodyHint").textContent=melodyActive===0?"Melodic bass off":melodicPatterns[melodyActive].name+" · "+(melodyPhraseIndex+1)+"/"+melodyPhrase.length+" bars"}
function advanceMelody(bar,redraw=true){
 melodyPhraseIndex=((bar-melodyPhraseStart)%melodyPhrase.length+melodyPhrase.length)%melodyPhrase.length;
 melodyNotes=melodyPhrase[melodyPhraseIndex];melodyLabel();if(redraw&&cells.length)renderSteps();
}
function applyMelody(i,redraw=true){
 melodyActive=i;queuedMelody=null;melodyPhrase=fourBars(melodicPatterns[i].bars.map(decodeBass));
 melodyPhraseStart=running?Math.max(1,barNumber):1;advanceMelody(melodyPhraseStart,redraw);
}
function chooseMelody(i){
 if(!melodicPatterns[i])return;melodyChoice=i;$("melodySelect").value=i;
 if(running){queuedMelody=i===melodyActive?null:i;if(queuedMelody!==null)$("melodyHint").textContent="Queued · next bar";else melodyLabel()}
 else applyMelody(i);updateEventStatus();
}
function melodyNoteRelease(random=Math.random()){
 return Math.max(.10,1+(random*2-1)*synthReleaseValue("melodyRandom",melodyReleaseVariation)/100);
}
function updateMelodyControls(){
 $("melodyReleaseValue").textContent=melodyReleaseVariation+"%";
 $("sidechainValue").textContent=sidechainDepth+"%";
 $("sidechainToggle").setAttribute("aria-pressed",String(sidechainOn));
 $("sidechainLabel").textContent=sidechainOn?"ON":"OFF";
}
const kitMap={
 electro:{0:"e-kick",2:"e-snare",3:"e-clap",4:"e-rim",5:"e-hat",6:"e-open",7:"e-tom"},
 brush:{0:"ac-kick",2:"brush",3:"brush",4:"ac-stick",5:"ac-hat",6:"ac-open",7:"ac-tom",10:"ac-ride"},
 disco:{0:"ac-kick",2:"ac-snare",3:"h-clap",4:"ac-rim",5:"ac-hat",6:"ac-open",7:"ac-tom",10:"tamb"},
 house:{0:"h-kick",2:"h-snare",3:"h-clap",4:"cow",5:"h-hat",6:"h-open",7:"h-tom"},
 tech:{0:"t-kick",2:"t-snare",3:"t-clap",4:"wood",5:"t-hat",6:"t-open",7:"t-tom",10:"shake"},
 hiphop:{0:"ac-dirty",2:"hip-snare",3:"hip-clap",4:"e-rim",5:"hip-hat",6:"hip-open",7:"hip-tom"},
 afro:{0:"af-kick",1:"af-dunun",2:"af-snare",3:"af-clap",4:"af-rim",5:"af-shaker",6:"af-shekere",7:"af-conga-low",8:"af-conga-high",9:"af-clave",10:"af-bell",11:"af-talking"}
};
// Independent instrument choices override only their voice, not the selected kit.
const drumChoices={
 0:[["e-kick","Electro kick"],["h-kick","House kick"],["t-kick","Tech kick"],["hip-kick","Hip hop kick"],["ac-kick","Acoustic kick · 3 layers"],["ac-dirty","Dirty acoustic · 3 layers"],["af-kick","Warm Afro kick"],["jj-kick-sub","Long 808-style sub"],["jj-kick-tight","Short punch"],["jj-kick-soft","Soft rounded kick"]],
 2:[["e-snare","Electro snare"],["h-snare","House snare"],["t-snare","Tech snare"],["hip-snare","Hip hop snare"],["ac-snare","Acoustic snare · 3 layers"],["brush","Brush snare · 3 layers"],["af-snare","Dry Afro snare"],["jj-snare-crack","Short crack"],["jj-snare-room","Roomy snare"],["jj-snare-soft","Soft ballad snare"]],
 3:[["e-clap","Electro clap"],["h-clap","House clap"],["t-clap","Tech clap"],["hip-clap","Hip hop clap"],["af-clap","Afro handclap"],["jj-clap-dry","Dry single clap"],["jj-clap-wide","Layered clap"],["jj-clap-soft","Soft handclap"],["brush","Brush accent"]],
 [SNAP]:[["jj-snap-dry","Dry finger snap"],["jj-snap-bright","Bright snap"],["jj-snap-soft","Soft snap"],["jj-snap-double","Double snap"],["jj-snap-room","Room snap"],["ac-stick","Recorded stick click · 3 layers"],["ac-rim","Recorded rim click · 3 layers"],["af-rim","Afro rim click"]]
};
const kickSynths={
 "synth-kick-click":{freq:220,end:51,decay:.17,bend:.022,click:.27,body:.96,harm:.10},
 "synth-kick-warehouse":{freq:137,end:43,decay:.39,bend:.055,click:.12,body:.86,harm:.38},
 "synth-kick-tape":{freq:119,end:48,decay:.29,bend:.095,click:.06,body:.93,harm:.20},
 "synth-kick-laser":{freq:680,end:52,decay:.22,bend:.11,click:.04,body:.82,harm:.22},
 "synth-kick-hard":{freq:190,end:54,decay:.33,bend:.044,click:.22,body:.93,harm:.48},
 "synth-kick-tiny":{freq:170,end:75,decay:.072,bend:.024,click:.20,body:.95,harm:.15}
};
drumChoices[0].push(["synth-kick-click","Synth · Click punch"],["synth-kick-warehouse","Synth · Warehouse rumble"],["synth-kick-tape","Synth · Tape thud"],["synth-kick-laser","Synth · Laser sweep"],["synth-kick-hard","Synth · Hard techno"],["synth-kick-tiny","Synth · Micro kick"]);
// Dedicated sub-bass percussion patches; never fetched as sample assets.
const subPulseSynths={
 "sub-sine":{label:"Pure sine sub",shape:"sine",start:1,end:1,body:.82,harm:.02},
 "sub-round":{label:"Round analog triangle",shape:"triangle",start:1,end:1,body:.65,harm:.15},
 "sub-808":{label:"808-style downward pitch",shape:"sine",start:1.65,end:1,body:.84,harm:.08,bend:.12},
 "sub-rubber":{label:"Rubber square sub",shape:"square",start:1.1,end:1,body:.26,harm:.47,bend:.06},
 "sub-growl":{label:"Analog saw growl",shape:"sawtooth",start:1,end:1,body:.25,harm:.44},
 "sub-wide":{label:"Detuned analog bass",shape:"triangle",start:1,end:1,body:.38,harm:.26,detune:true},
 "sub-pluck":{label:"Electric bass pluck",shape:"triangle",start:1.06,end:1,body:.61,harm:.23,bend:.04}
};
drumChoices[1]=Object.entries(subPulseSynths).map(([key,spec])=>[key,"Synth · "+spec.label]);
let subAttackMs=5,subReleaseMs=230,subFollowPitch=true;
// A second, synthesized sound layered over every kick hit, independent of its sample and tuning.
const kickLayer={on:true,tone:"sub-sine",pitch:-5,volume:63,attack:5,release:1030};
// The layer has its own volume and a separate timed kick mute/solo gate.
let kickLayerGain,kickLayerGate,kickLayerAuditionGain;
function updateKickLayerGain(){
 if(!kickLayerGain)return;
 smooth(kickLayerGain.gain,kickLayer.on?kickLayer.volume/100:0,.006);
 smooth(kickLayerAuditionGain.gain,kickLayer.volume/100,.006);
}
function updateKickLayerControls(){
 const button=$("kickLayerOn");if(!button)return;
 button.setAttribute("aria-pressed",String(kickLayer.on));button.textContent=kickLayer.on?"LAYER ON":"LAYER OFF";
 $("kickLayerTone").value=kickLayer.tone;
 $("kickLayerPitch").value=kickLayer.pitch;$("kickLayerPitchValue").textContent=(kickLayer.pitch>0?"+":"")+kickLayer.pitch+" st · "+Math.round(55*Math.pow(2,kickLayer.pitch/12))+" Hz";
 $("kickLayerVolume").value=kickLayer.volume;$("kickLayerVolumeValue").textContent=kickLayer.volume+"%";
 if($("mixKickLayerVolume")){$("mixKickLayerVolume").value=kickLayer.volume;$("mixKickLayerVolumeValue").textContent=kickLayer.volume+"%"}
 $("kickLayerAttack").value=kickLayer.attack;$("kickLayerAttackValue").textContent=kickLayer.attack+" ms";
 $("kickLayerRelease").value=kickLayer.release;$("kickLayerReleaseValue").textContent=kickLayer.release+" ms";
 updateKickLayerGain();
}
function buildKickLayerControls(card){
 const panel=document.createElement("div");panel.className="kick-layer-box";
 panel.innerHTML='<div class="kick-layer-heading"><h3>KICK + BASS SYNTH LAYER</h3><button id="kickLayerOn" class="filter-toggle" type="button" aria-pressed="true">LAYER ON</button></div><small>Independent volume; plays with every kick hit. Kick mute, solo, filters and live release affect both.</small><div class="select-wrap"><select id="kickLayerTone" aria-label="Kick bass layer synth type"></select></div><div class="sound-pitch"><label for="kickLayerVolume">INDEPENDENT LAYER VOLUME <output id="kickLayerVolumeValue"></output></label><input id="kickLayerVolume" type="range" min="0" max="100" step="1" aria-label="Kick bass layer volume"></div><div class="sound-pitch"><label for="kickLayerPitch">LAYER PITCH <output id="kickLayerPitchValue"></output></label><input id="kickLayerPitch" type="range" min="-24" max="24" step="1" aria-label="Kick bass layer pitch"></div><div class="sound-pitch"><label for="kickLayerAttack">LAYER ATTACK <output id="kickLayerAttackValue"></output></label><input id="kickLayerAttack" type="range" min="0" max="250" step="5" aria-label="Kick bass layer attack in milliseconds"></div><div class="sound-pitch"><label for="kickLayerRelease">LAYER RELEASE <output id="kickLayerReleaseValue"></output></label><input id="kickLayerRelease" type="range" min="20" max="1200" step="10" aria-label="Kick bass layer release in milliseconds"></div><button class="utility kick-layer-audition" id="testKickLayer" type="button">AUDITION BASS LAYER</button>';
 const before=card.querySelector(".kick-filter-box")||card.querySelector(".sound-actions");
 before.before(panel);
 for(const [key,spec] of Object.entries(subPulseSynths)){const opt=document.createElement("option");opt.value=key;opt.textContent=spec.label;$("kickLayerTone").append(opt)}
 $("kickLayerOn").onclick=()=>{kickLayer.on=!kickLayer.on;updateKickLayerControls()};
 $("kickLayerTone").onchange=e=>{kickLayer.tone=e.target.value;updateKickLayerControls()};
 $("testKickLayer").onclick=auditionKickLayer;
 for(const [field,id] of [["pitch","kickLayerPitch"],["volume","kickLayerVolume"],["attack","kickLayerAttack"],["release","kickLayerRelease"]]){
  $(id).oninput=e=>{kickLayer[field]=Number(e.target.value);updateKickLayerControls()};
 }
 updateKickLayerControls();
}
const drumVoiceIds=Array.from({length:SNAP+1},(_,i)=>i),
 drumOverrides=Object.fromEntries(drumVoiceIds.map(i=>[i,i===0?"synth-kick-hard":"kit"])),
 drumTunes=Object.fromEntries(drumVoiceIds.map(i=>[i,0])),
 drumEnabled=Object.fromEntries(drumVoiceIds.map(i=>[i,true])),
 drumReleasePercent=Object.fromEntries(drumVoiceIds.map(i=>[i,100]));
const customSampleNames={},customSoundRequests={};
const voiceControlKey={0:"kick",1:"sub",2:"snare",3:"clap",4:"rim",5:"closedhat",6:"openhat",7:"tom",8:"blip",9:"zap",10:"metal",11:"glitch",[SNAP]:"snap"};
let drumEditorVoice=0;
const kitNames={electro:"Electro",brush:"Jazz brush",disco:"Disco",house:"House",tech:"Tech house",hiphop:"Hip hop",afro:"Afrobeat"};
const sampleLabels={"af-dunun":"Dunun","af-shaker":"Shaker","af-shekere":"Shekere","af-conga-low":"Low conga","af-conga-high":"High conga","af-clave":"Clave","af-bell":"Agogo bell","af-talking":"Talking drum","af-rim":"Rim / stick","ac-stick":"Recorded stick click","ac-ride":"Acoustic ride","tamb":"Tambourine","cow":"Cowbell","wood":"Woodblock","shake":"Shaker"};
function nameSample(sample,i){
 if(!sample)return "Original synthesized "+voices[i].name.toLowerCase();
 if(sample.startsWith("custom-"))return customSampleNames[i]||"Custom sample";
 return drumChoices[i]?.find(x=>x[0]===sample)?.[1]||sampleLabels[sample]||sample.replace(/^(e|h|t|hip|ac|af)-/,(_,n)=>({e:"Electro ",h:"House ",t:"Tech ",hip:"Hip hop ",ac:"Acoustic ",af:"Afro "})[n]).replaceAll("-"," ");
}
for(const i of drumVoiceIds){
 const options=drumChoices[i]||(drumChoices[i]=[]);
 for(const [kitId,voicesInKit] of Object.entries(kitMap)){
  const sample=voicesInKit[i];if(!sample||options.some(x=>x[0]===sample))continue;
  options.push([sample,kitNames[kitId]+" · "+nameSample(sample,i)]);
 }
}
function voiceEnabled(i){return drumEnabled[i]!==false}
function defaultVoiceSample(i,value=kit){return i===10&&presets[activePreset]?.cowbell?"cow":i===SNAP?"jj-snap-dry":kitMap[value][i]}
function chosenVoiceSample(i,value=kit){return drumOverrides[i]&&drumOverrides[i]!=="kit"?drumOverrides[i]:defaultVoiceSample(i,value)}
function performanceTune(i){return performance01.on&&running&&performance01.tuneVoice===i?performance01.tuneOffset:0}
function tuneRatio(i){return Math.pow(2,((drumTunes[i]||0)+performanceTune(i))/12)}
function updateSubEnvelope(){
 if(!$("subAttack"))return;
 const sample=chosenVoiceSample(1),synthetic=!sample||!!subPulseSynths[sample];
 $("subAttack").value=subAttackMs;$("subAttackValue").textContent=subAttackMs+" ms";
 $("subReleaseTime").value=subReleaseMs;$("subReleaseTimeValue").textContent=subReleaseMs+" ms";
 $("subFollowPitch").setAttribute("aria-pressed",String(subFollowPitch));
 $("subFollowPitch").textContent=subFollowPitch?"FOLLOW PATTERN · ON":"FIXED PITCH · A1";
 for(const id of ["subAttack","subReleaseTime","subFollowPitch"])$(id).disabled=!synthetic;
 $("subEnvelopeHint").textContent=synthetic?"Synth envelope · drum and global release can shorten the tail.":"Sample selected · choose a synth type for attack and release time.";
}
function refreshDrumRelease(i){
 const key=voiceControlKey[i];if(!$("drumRel"+key))return;
 $("drumRel"+key).value=drumReleasePercent[i];
 $("drumRelValue"+key).textContent=drumReleasePercent[i]+"%";
 $("drumRelEffective"+key).textContent="Effective with live releases: "+Math.round(releaseFactor(i)*100)+"%";
}
function updateDrumVoiceControls(i){
 const key=voiceControlKey[i],selected=drumOverrides[i],select=$("sound"+key),name=voiceName(i);
 if(!select)return;
 select.value=selected;
 const kitOption=select.querySelector('option[value="kit"]');if(kitOption)kitOption.textContent="Kit default · "+nameSample(defaultVoiceSample(i),i);
 const card=select.closest(".sound-card");card.querySelector("h3").textContent=name;
 select.setAttribute("aria-label",name+" sample");
 $("tune"+key).value=drumTunes[i];$("tuneValue"+key).textContent=(drumTunes[i]>0?"+":"")+drumTunes[i]+" st"+(performanceTune(i)?" · AUTO "+(performanceTune(i)>0?"+":"")+performanceTune(i)+" st":"");
 $("enable"+key).setAttribute("aria-pressed",String(voiceEnabled(i)));$("enable"+key).textContent=voiceEnabled(i)?"ON":"OFF";
 $("enable"+key).setAttribute("aria-label","Enable "+name);
 $("soundHint"+key).textContent="Current: "+nameSample(chosenVoiceSample(i),i)+(selected==="kit"?" · "+kitNames[kit]+" kit":selected.startsWith("custom-")?" · session sample":" · independent sound");
 const option=$("drumEditorVoice")?.querySelector('option[value="'+i+'"]');if(option)option.textContent=name;
 refreshDrumRelease(i);if(i===1)updateSubEnvelope();
}
function selectDrumEditor(i){
 if(!drumVoiceIds.includes(i))return null;
 drumEditorVoice=i;$("drumEditorVoice").value=i;
 document.querySelectorAll(".sound-cards .sound-card").forEach(card=>{card.hidden=Number(card.dataset.voiceIndex)!==i});
 updateDrumVoiceControls(i);
 return $("sound"+voiceControlKey[i]).closest(".sound-card");
}
function setDrumEnabled(i,on){drumEnabled[i]=on;updateDrumVoiceControls(i);updateMS();updateEventStatus()}
async function auditionVoice(i){
 try{setupAudio();await ctx.resume();const name=chosenVoiceSample(i);if(name)await Promise.all(sampleNames(name).map(ensureSample));hit(i,ctx.currentTime+.012,.9,Math.floor(Math.random()*16),0,true)}catch(e){showAudioError(e)}
}
async function auditionKickLayer(){
 // Audition the synth only, even if its live toggle is off or the kick is muted.
 try{setupAudio();await ctx.resume();hitKickLayer(kickLayerAuditionGain,ctx.currentTime+.012,.9*.94,true)}catch(e){showAudioError(e)}
}
function setDrumChoice(i,value){
 if(value!=="kit"&&!drumChoices[i].some(x=>x[0]===value)&&value!=="custom-"+voiceControlKey[i])return;
 drumOverrides[i]=value;updateDrumVoiceControls(i);updateKitLabels();if(ctx)loadKit(kit);
}
async function importDrumSample(i,file){
 if(!file)return;
 const key=voiceControlKey[i],token=(customSoundRequests[i]||0)+1;customSoundRequests[i]=token;
 if(file.size>20*1024*1024){$("soundHint"+key).textContent="Choose an audio file under 20 MB";return}
 try{
  setupAudio();await ctx.resume();const buffer=await ctx.decodeAudioData(await file.arrayBuffer());
  if(customSoundRequests[i]!==token)return;
  if(!buffer.duration||buffer.duration>15)throw new Error("Choose a one-shot shorter than 15 seconds");
  const name="custom-"+key;sampleBuffers[name]=buffer;customSampleNames[i]=file.name;
  const select=$("sound"+key);
  if(!Array.from(select.children).some(o=>o.value===name)){const opt=document.createElement("option");opt.value=name;opt.textContent="My sample";select.append(opt)}
  setDrumChoice(i,name);
 }catch(e){if(customSoundRequests[i]===token)$("soundHint"+key).textContent=e.message||"Could not decode audio"}
}
function buildDrumVoiceControls(){
 const cards=document.querySelector(".sound-cards"),picker=$("drumEditorVoice");
 picker.replaceChildren();
 for(const i of drumVoiceIds){
  const key=voiceControlKey[i],name=voices[i].name;
  if(!$("sound"+key)){
   const card=document.createElement("div");card.className="sound-card";
   card.innerHTML='<div class="sound-card-title"><h3></h3><button id="enable'+key+'" class="filter-toggle" aria-pressed="true">ON</button></div><div class="select-wrap"><select id="sound'+key+'"></select></div><div class="sound-pitch"><label for="tune'+key+'">TUNE <output id="tuneValue'+key+'">0 st</output></label><input id="tune'+key+'" type="range" min="-12" max="12" step="1" value="0" aria-label="'+name+' pitch"></div><div class="sound-pitch"><label for="vol'+key+'">VOLUME <output id="volValue'+key+'"></output></label><input id="vol'+key+'" type="range" min="0" max="100" value="'+Math.round(levels[i]*100)+'" aria-label="'+name+' volume"></div><div class="sound-actions"><button id="test'+key+'" class="utility">AUDITION</button><label class="utility sound-upload">LOAD SAMPLE<input type="file" id="file'+key+'" aria-label="Load '+name+' sample" accept="audio/*,.wav,.mp3,.ogg,.aif,.aiff,.m4a"></label></div><small id="soundHint'+key+'"></small>';
   cards.append(card);
  }
  const select=$("sound"+key),card=select.closest(".sound-card");card.dataset.voiceIndex=i;card.tabIndex=-1;
  const release=document.createElement("div");release.className="sound-pitch drum-release-design";
  release.innerHTML='<label for="drumRel'+key+'">DRUM RELEASE <output id="drumRelValue'+key+'">100%</output></label><input type="range" id="drumRel'+key+'" min="5" max="100" step="5" value="100" aria-label="'+name+' release"><small id="drumRelEffective'+key+'"></small>';
  card.querySelector(".sound-actions").before(release);
  if(i===0)buildKickLayerControls(card);
  if(i===1){
   $("tune"+key).min=-24;$("tune"+key).max=24;
   const envelope=document.createElement("div");envelope.className="sub-envelope";
   envelope.innerHTML='<h3>SUB BASS ENVELOPE</h3><button id="subFollowPitch" class="filter-toggle" type="button" aria-pressed="true">FOLLOW PATTERN · ON</button><div class="sound-pitch"><label for="subAttack">ATTACK <output id="subAttackValue">5 ms</output></label><input type="range" id="subAttack" min="0" max="250" step="5" value="5" aria-label="Sub bass attack in milliseconds"></div><div class="sound-pitch"><label for="subReleaseTime">RELEASE TIME <output id="subReleaseTimeValue">230 ms</output></label><input type="range" id="subReleaseTime" min="20" max="1200" step="10" value="230" aria-label="Sub bass release in milliseconds"></div><small id="subEnvelopeHint"></small>';
   release.before(envelope);
   $("subAttack").oninput=e=>{subAttackMs=Number(e.target.value);updateSubEnvelope()};
   $("subReleaseTime").oninput=e=>{subReleaseMs=Number(e.target.value);updateSubEnvelope()};
   $("subFollowPitch").onclick=()=>{subFollowPitch=!subFollowPitch;updateSubEnvelope()};
  }
  const voiceOption=document.createElement("option");voiceOption.value=i;voiceOption.textContent=name;picker.append(voiceOption);
  select.innerHTML="";
  for(const [value,label] of [["kit","Kit default"],...drumChoices[i]]){const opt=document.createElement("option");opt.value=value;opt.textContent=label;select.append(opt)}
  select.onchange=e=>setDrumChoice(i,e.target.value);
  $("tune"+key).addEventListener("input",e=>{drumTunes[i]=Number(e.target.value);updateDrumVoiceControls(i)});
  $("drumRel"+key).addEventListener("input",e=>{
   drumReleasePercent[i]=Number(e.target.value);
   // When the initial standing snare setting is still active, edit it in tandem.
   if(i===2&&snareDefaultOn){releaseGroups.snare.percent=drumReleasePercent[i];$("snareReleaseAmount").value=drumReleasePercent[i];updateFilters()}
   refreshDrumRelease(i);
  });
  $("test"+key).onclick=()=>auditionVoice(i);
  bindVolumeDrag($("vol"+key),i,true);
  $("enable"+key).onclick=()=>setDrumEnabled(i,!voiceEnabled(i));
  $("file"+key).onchange=e=>{importDrumSample(i,e.target.files?.[0]);e.target.value=""};
  updateDrumVoiceControls(i);
 }
 picker.onchange=e=>selectDrumEditor(Number(e.target.value));
 selectDrumEditor(0);
}
const afroVoiceNames=["Warm kick","Dunun","Dry snare","Hand clap","Rim / stick","Shaker","Shekere","Low conga","High conga","Clave","Agogo bell","Talking drum"];
function voiceName(i){return kit==="afro"&&i<afroVoiceNames.length&&(!drumOverrides[i]||drumOverrides[i]==="kit")?afroVoiceNames[i]:voices[i].name}
function updateKitLabels(){
 for(const i of drumVoiceIds)updateDrumVoiceControls(i);
 gridVoiceRows.forEach((trackRows,i)=>{
  const name=voiceName(i);
  for(const r of trackRows){
   r.aud.textContent=name;r.aud.title="Audition "+name;r.meter?.setAttribute("aria-label",name+" note hit");
   r.level.title=name+" volume";r.level.setAttribute("aria-label",name+" volume");
   r.mute.setAttribute("aria-label","Mute "+name);r.solo.setAttribute("aria-label","Solo "+name);
  }
  cells[i].forEach((cell,j)=>cell.setAttribute("aria-label",stepLabel(i,j)));
  const live=liveRows[i];if(live){live.aud.textContent=name;live.aud.title="Audition "+name;live.level.setAttribute("aria-label",name+" volume");live.mute.setAttribute("aria-label","Mute "+name);live.solo.setAttribute("aria-label","Solo "+name);live.mute.textContent=name;live.solo.textContent=name;
   if(live.mix){live.mix.mute.setAttribute("aria-label","Mixer mute "+name);live.mix.solo.setAttribute("aria-label","Mixer solo "+name)}
   for(const [kind,suffix] of voiceFilterKinds){const id="mix"+i+suffix,label=name+" "+(kind==="low"?"low":"high")+" cut";$(id)?.setAttribute("aria-label",label);$(id+"Freq")?.setAttribute("aria-label",label+" frequency")}
  }
 })

}
function sampleNames(name){
 if(kickSynths[name]||subPulseSynths[name])return [];
 if(name==="brush")return ["brush-tap","brush-hit","brush-hard"];
 if(name.startsWith("ac-"))return ["soft","medium","hard"].map(x=>name+"-"+x);
 return [name];
}
function getSampleName(name,velocity=.8){
 const names=sampleNames(name);return names[names.length===1?0:velocity<.70?0:velocity<.94?1:2]
}
function ensureSample(name){
 if(sampleBuffers[name])return Promise.resolve(true);
 if(!sampleLoading[name]) sampleLoading[name]=fetch("samples/"+name+".mp3").then(r=>{if(!r.ok)throw new Error("Sample missing");return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(b=>{sampleBuffers[name]=b;return true}).catch(()=>{delete sampleLoading[name];return false});
 return sampleLoading[name];
}
async function loadKit(value){
 const token=++kitRequest;
 kitReady=false;$("kitStatus").textContent="Loading drum samples…";
 const names=[...new Set([...Object.values(kitMap[value]),...drumVoiceIds.map(i=>chosenVoiceSample(i,value)).filter(Boolean),"jj-snap-dry","crash-real","crash-elec"].flatMap(sampleNames))];
 const results=await Promise.all(names.map(ensureSample));
 if(token!==kitRequest)return;
 kitReady=results.every(Boolean);
 $("kitStatus").textContent=kitReady?(value==="afro"?"Original Afro percussion · 12 sounds":"Sampled drums · synth FX"):"Some samples unavailable · synth fallback";
}
function playSample(name,d,t,v,i){
 const buffer=sampleBuffers[getSampleName(name,v)];if(!buffer)return false;
 const source=ctx.createBufferSource();source.buffer=buffer;
 const gain=ctx.createGain();gain.gain.value=.76*v;
 const filter=ctx.createBiquadFilter();filter.type="lowpass";filter.frequency.value=18000;filter.Q.value=.25;
 const kitRate=drumOverrides[i]&&drumOverrides[i]!=="kit"?1:kit==="hiphop"?.91:kit==="tech"&&i!==0?1.11:kit==="brush"?.96:1;
 source.playbackRate.value=kitRate*tuneRatio(i);
 source.connect(filter);filter.connect(gain);gain.connect(d);source.start(t);
 const factor=releaseFactor(i);
 if(factor<.999&&Number.isFinite(buffer.duration)){
   const length=Math.max(.012,buffer.duration/source.playbackRate.value*factor);
   gain.gain.setValueAtTime(Math.max(.0001,.76*v),t);gain.gain.setValueAtTime(Math.max(.0001,.76*v),t+length*.55);gain.gain.exponentialRampToValueAtTime(.0001,t+length);source.stop(t+length+.005);
 }
 source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect()};
 return true;
}
function soloSelected(i,s=barS){return soloed[i]||heldS[i]||s[i]}
function anyManualSolo(s=barS){return soloed.some(Boolean)||heldS.some(Boolean)||s.some(Boolean)}
function manualMuted(i,m=barM){return (muted[i]&&!(i===0&&startupKickMute&&performance01.on&&running))||heldM[i]||m[i]}
function effectiveBlocked(i,m=barM,s=barS,anySolo=anyManualSolo(s)){
 return !voiceEnabled(i)||manualMuted(i,m)||(anySolo&&!soloSelected(i,s));
}
let bpm=90, referenceBpm=90, tempoOffset=0, keepTempo=true, tempoLocked=true, swing=.13, baseSwing=.13, space=.20, volume=.75;
let hiCutOn=false,hiPassOn=false,hiCutHz=3400,hiPassHz=180;
let filterTimed=true,releaseTimed=true,releaseActive=false,releasePercent=0;
// The initial tight snare is a standing sound setting until its first explicit toggle.
let snareDefaultOn=true;
const releaseGroups={kick:{active:false,percent:25},perc:{active:false,percent:25},snare:{active:true,percent:5},bass:{active:false,percent:25}};
const releaseKinds=["release","kick","perc","snare","bass"],fxKinds=["cut","pass",...releaseKinds];
let queuedFx=Object.fromEntries(fxKinds.map(k=>[k,0]));
function fxActive(kind){return kind==="cut"?hiCutOn:kind==="pass"?hiPassOn:kind==="release"?releaseActive:releaseGroups[kind].active}
function setFxActive(kind,v){if(kind==="cut")hiCutOn=v;else if(kind==="pass")hiPassOn=v;else if(kind==="release")releaseActive=v;else releaseGroups[kind].active=v}
function fxTimed(kind){return kind==="snare"&&snareDefaultOn?false:releaseKinds.includes(kind)?releaseTimed:filterTimed}
function releaseFactor(i=null){
 const factor=Math.min(releaseActive?releasePercent/100:1,autoPerforming()&&autoTight&&!p01UserHeld()?autoTight/100:1,performance01.on&&running&&performance01.tight?performance01.tight/100:1);
 const group=i===0?"kick":i===2?"snare":(i===BASS||i===MELODY)?"bass":i>=3&&i<BASS&&i!==7?"perc":null;
 const groupFactor=group&&releaseGroups[group].active?releaseGroups[group].percent/100:1;
 const local=(drumReleasePercent[i]??100)/100;
 return Math.max(.05,factor*Math.min(groupFactor,local));
}
function updateEffectModes(){
 $("filterControl").setAttribute("aria-pressed",String(filterTimed));$("releaseControl").setAttribute("aria-pressed",String(releaseTimed));
 $("filterModeDesc").textContent=filterTimed?"Timed":"Latch";$("releaseModeDesc").textContent=releaseTimed?"Timed":"Latch";
}
function toggleFX(kind){
 if(kind==="snare"&&snareDefaultOn){snareDefaultOn=false;setFxActive(kind,false);queuedFx[kind]=0;updateFilters();updateEventStatus();return}
 if(!fxTimed(kind)){setFxActive(kind,!fxActive(kind));queuedFx[kind]=0;updateFilters();updateEventStatus();return}
 const timing=tapTiming();
 if(!timing.now){queuedFx[kind]=Math.min(32,queuedFx[kind]+1);updateFilters(null,false)}
 else {
  if(fxActive(kind))queuedFx[kind]=Math.min(32,queuedFx[kind]+1);
  else {setFxActive(kind,true);if(timing.late&&!timing.ahead)queuedFx[kind]=Math.max(1,queuedFx[kind])}
  updateFilters();
 }
 updateEventStatus();
}
function changeRelease(kind,value){
 const percent=Math.max(kind==="release"?0:5,Math.min(100,Number(value)));
 if(!Number.isFinite(percent))return;
 if(kind==="release")releasePercent=percent;else releaseGroups[kind].percent=percent;
 if(!fxActive(kind)){
  setFxActive(kind,true);
  const timing=tapTiming();
  if(fxTimed(kind)&&(!timing.now||(timing.late&&!timing.ahead)))queuedFx[kind]=Math.max(1,queuedFx[kind]);
 }else if(fxTimed(kind)&&!running)queuedFx[kind]=Math.max(1,queuedFx[kind]);
 if(!fxTimed(kind))queuedFx[kind]=0;
 updateFilters();updateEventStatus();
}
function advanceFx(atTime){
 for(const kind of fxKinds){if(!fxTimed(kind))continue;if(kind==="release"&&performance.now()<p01ManualReleaseUntil)continue;setFxActive(kind,queuedFx[kind]>0);queuedFx[kind]=Math.max(0,queuedFx[kind]-1)}
 updateFilters(atTime);
}
function clearTimedFx(){
 for(const kind of fxKinds){if(fxTimed(kind)){setFxActive(kind,false);queuedFx[kind]=0}}
 updateFilters();
}
function setReferenceTempo(value){if(tempoLocked){$("bpm").value=bpm;return}setBpm(value);referenceBpm=bpm;tempoOffset=0;updateTempoFX(running?nextTickNumber():0)}
function tempoShift(amount){
 if(tempoLocked)return;
 const desired=Math.max(40,Math.min(220,referenceBpm*(1+(tempoOffset+amount)/100)));
 setBpm(desired);tempoOffset=100*(desired/referenceBpm-1);updateTempoFX(running?nextTickNumber():0);
}
function tempoStep(amount){if(tempoLocked)return;setBpm(bpm+amount);tempoOffset=100*(bpm/referenceBpm-1);updateTempoFX(running?nextTickNumber():0)}
function resetTempoShift(){setReferenceTempo(referenceBpm)}
function saveTempoShift(){setReferenceTempo(bpm)}

let halfTempo=false,ritPct=25,ritStartTick=null,ritEndTick=null,ritStartProgress=0;
let scheduledBarStart=0,lastEffectiveBpm=90;
function nextTickNumber(){return nextStep===0?barNumber*16:(barNumber-1)*16+nextStep}
function ritProgress(tick){
 if(ritEndTick===null||tick<ritStartTick||tick>=ritEndTick)return 0;
 const steps=Math.max(1,ritEndTick-ritStartTick-1);
 return Math.min(1,ritStartProgress+(1-ritStartProgress)*(tick-ritStartTick)/steps);
}
function effectiveTempo(tick){return bpm*(halfTempo?.5:1)*(1-ritPct/100*ritProgress(tick))}
function ritRemaining(tick){return ritEndTick===null?0:Math.max(0,Math.ceil((ritEndTick-Math.max(0,Math.floor(tick/16)*16))/16))}
function updateTempoFX(tick=nextTickNumber(),rate=null){
 const count=ritRemaining(tick);
 $("halfTempo").setAttribute("aria-pressed",String(halfTempo));
 $("rit").setAttribute("aria-pressed",String(count>0));
 $("ritCount").textContent=count?count+"×":"";
 $("ritValue").textContent="−"+ritPct+"%";
 const effective=rate===null?effectiveTempo(tick):rate;lastEffectiveBpm=effective;
 $("liveTempo").textContent="LIVE · "+(Math.round(effective*10)/10)+" BPM";
 $("tempoReference").textContent="BASE "+referenceBpm+" BPM"+(Math.abs(tempoOffset)>.01?" · "+(tempoOffset>0?"+":"")+Math.round(tempoOffset)+"%":"");
}
function clearRit(){
 ritStartTick=null;ritEndTick=null;ritStartProgress=0;
 updateTempoFX(running?nextTickNumber():0);
}
function triggerRit(){
 if(tempoLocked)return;
 const tick=running?Math.max(0,nextTickNumber()):0;
 if(ritEndTick!==null&&tick<ritEndTick){
   const progress=ritProgress(tick);
   ritStartTick=tick;ritStartProgress=progress;ritEndTick+=16;
 }else{
   ritStartTick=tick;ritStartProgress=0;ritEndTick=(Math.floor(tick/16)+1)*16;
 }
 updateTempoFX(tick);updateEventStatus();
}
function formatHz(hz){return hz>=1000?((hz/1000).toFixed(hz>=10000?1:2).replace(/0$/,"").replace(/\.$/,""))+" kHz":Math.round(hz)+" Hz"}
function hzFromSlider(value,min,max){return min*Math.pow(max/min,Number(value)/100)}
function sliderFromHz(hz,min,max){return Math.round(100*Math.log(hz/min)/Math.log(max/min))}
function updateFilters(atTime=null,applyAudio=true){
 for(const [kind,id,stateId] of [["cut","hiCut","hiCutState"],["pass","hiPass","hiPassState"],["release","releaseOn","releaseState"],["kick","kickReleaseOn","kickReleaseState"],["perc","percReleaseOn","percReleaseState"],["snare","snareReleaseOn","snareReleaseState"],["bass","bassReleaseOn","bassReleaseState"]]){
  const active=fxActive(kind),count=queuedFx[kind]+Number(active),timed=fxTimed(kind);
  $(id).setAttribute("aria-pressed",String(active||queuedFx[kind]>0));
  if(releaseKinds.includes(kind)){
   const bars=running?count:Math.max(Number(active),queuedFx[kind]);
   $(stateId).textContent=active?(timed&&bars>1?"ON "+bars+"×":"ON"):queuedFx[kind]?"NEXT "+queuedFx[kind]+"×":"OFF";
  }else $(stateId).textContent=timed&&count?count+"×":active?"ON":"OFF";
  $(id).classList.toggle("queued-fx",!active&&queuedFx[kind]>0);
 }
 $("hiCutValue").textContent=formatHz(hiCutHz);$("hiPassValue").textContent=formatHz(hiPassHz);$("releaseValue").textContent=releasePercent+"%"+(performance01.on&&running&&performance01.tight?" · AUTO ≤"+performance01.tight+"%":"");for(const k of Object.keys(releaseGroups))$(k+"ReleaseValue").textContent=releaseGroups[k].percent+"%";
 for(const i of drumVoiceIds)refreshDrumRelease(i);
 if(ctx&&cutStage&&passStage&&applyAudio){
   smooth(cutStage.filter.frequency,hiCutHz);smooth(passStage.filter.frequency,hiPassHz);
   const time=atTime===null?ctx.currentTime:Math.max(ctx.currentTime,atTime);
   for(const [stage,on] of [[cutStage,hiCutOn],[passStage,hiPassOn]]){
     stage.dry.gain.cancelScheduledValues(time);stage.wet.gain.cancelScheduledValues(time);
     stage.dry.gain.setTargetAtTime(on?0:1,time,.008);stage.wet.gain.setTargetAtTime(on?1:0,time,.008);
   }
 }
}
function filterStage(input,type,frequency,enabled){
 const filter=ctx.createBiquadFilter(),dry=ctx.createGain(),wet=ctx.createGain(),out=ctx.createGain();
 filter.type=type;filter.frequency.value=frequency;filter.Q.value=.707;
 dry.gain.value=enabled?0:1;wet.gain.value=enabled?1:0;
 input.connect(dry);dry.connect(out);input.connect(filter);filter.connect(wet);wet.connect(out);
 return {filter,dry,wet,out};
}
let running=false, starting=false, generation=0, timer=null, nextTime=0, nextStep=0, barNumber=0;
let queuedFill=0, fillBarsQueued=0, fillHeld=false, queuedBreak=0, activeFill=0, breakActive=false, visibleBar=0, currentStep=-1, audio=null;
let activePreset=0, queuedPreset=null;
// Audio is generated locally, using original synthesized voices.
let ctx, master, comp, sends, delay, feedback, wet, noiseBuffer, channels, runBus, auditionBus, cutStage, passStage, drumDuck,reverbNode,reverbWet,reverbSends,clapReverbNode,clapReverbWet,clapReverbSend;
let synthEchoNodes=null,synthVerbNodes=null;const synthEchoBase={bass:0,arp:0},synthVerbBase={bass:0,arp:0};
let bassNoteReleasePercent=100,melodyBaseReleasePercent=100,bassReleaseRandom=0,arpReleaseRandom=0;
const synthReleaseLive={bassRelease:100,bassRandom:0,melodyRelease:100,melodyRandom:25,arpRelease:45,arpRandom:0};
function synthReleaseValue(key,base){return performance01.on&&running&&Number.isFinite(synthReleaseLive[key])?synthReleaseLive[key]:base}
let delayDivision=.75,delayFeedback=.35,reverbAmount=0,reverbSize=1.6,appliedRoom=1.6,clapReverbAmount=0,clapReverbSize=1.6;
let bassCutoff=78,melodyCutoff=82,arpCutoff=85,acidSlide=35,acidSlideTime=90,acidResonance=55,acidAccent=35;
const bassFilters={},lastAcidPitch={};
let acidEnv=70,acidDrive=15;
const kickFX={low:false,high:true,lowHz:35,highHz:hzFromSlider(75,150,18000),stages:[]};
const voiceFX=voices.map((_,i)=>i===0?kickFX:{low:false,high:false,lowHz:35,highHz:8000,stages:[]});
const voiceFilterKinds=[["low","LowCut",20,500],["high","HighCut",150,18000]];
const voiceAuditionBuses=[];
function voiceFilterChain(input,i){
 const fx=voiceFX[i],low=filterStage(input,"highpass",fx.lowHz,fx.low),high=filterStage(low.out,"lowpass",fx.highHz,fx.high);
 fx.stages.push({low,high});return high.out;
}
function kickFilterChain(input,dest){voiceFilterChain(input,0).connect(dest)}
function updateVoiceFilters(i){
 const fx=voiceFX[i];
 for(const [kind,suffix,min,max] of voiceFilterKinds){
  const on=fx[kind],hz=fx[kind+"Hz"];
  const ids=["mix"+i+suffix,...(i===0?["kick"+suffix]:[])];
  for(const id of ids){
   const button=$(id);if(!button)continue;
   button.setAttribute("aria-pressed",String(on));button.textContent=(kind==="low"?"LOW CUT":"HIGH CUT")+" · "+(on?"ON":"OFF");
   $(id+"Value").textContent=formatHz(hz);$(id+"Freq").value=sliderFromHz(hz,min,max);
  }
  for(const stages of fx.stages){const stage=stages[kind];smooth(stage.filter.frequency,hz,.025);smooth(stage.dry.gain,on?0:1);smooth(stage.wet.gain,on?1:0)}
 }
}
function updateKickFilters(){updateVoiceFilters(0)}
function addVoiceMixerFilters(row,i){
 const make=(kind,suffix,min,max)=>{
  const id="mix"+i+suffix,container=document.createElement("div");container.className="voice-mix-filter";
  container.innerHTML='<div class="voice-mix-filter-head"><button type="button" id="'+id+'" class="filter-toggle" aria-pressed="false"></button><output id="'+id+'Value"></output></div><input type="range" id="'+id+'Freq" min="0" max="100" step="1" aria-label="'+voiceName(i)+' '+(kind==="low"?"low":"high")+' cut frequency">';
  row.append(container);
  $(id).setAttribute("aria-label",voiceName(i)+" "+(kind==="low"?"low":"high")+" cut");
  $(id).onclick=()=>{voiceFX[i][kind]=!voiceFX[i][kind];updateVoiceFilters(i)};
  $(id+"Freq").oninput=e=>{voiceFX[i][kind+"Hz"]=hzFromSlider(e.target.value,min,max);voiceFX[i][kind]=true;updateVoiceFilters(i)};
 };
 for(const args of voiceFilterKinds)make(...args);
 if(i===0){
  const wrap=document.createElement("div");wrap.className="voice-mix-layer";
  wrap.innerHTML='<label for="mixKickLayerVolume">KICK SYNTH LAYER <output id="mixKickLayerVolumeValue"></output></label><input id="mixKickLayerVolume" type="range" min="0" max="100" step="1" aria-label="Kick synth layer mixer volume">';
  row.append(wrap);
  $("mixKickLayerVolume").oninput=e=>{kickLayer.volume=Number(e.target.value);updateKickLayerControls()};
  updateKickLayerControls();
 }
 updateVoiceFilters(i);
}
let kickAuditionBus;
// Master three-band dynamics; fixed Linkwitz-Riley crossovers at 140 Hz and 2.5 kHz.
// Each band: threshold dB, ratio, attack ms, release ms, makeup dB.
const multibandPresets=[
 {name:"Clean master",bands:[[-19,2,28,160,1],[-20,1.7,24,130,.6],[-21,1.6,12,105,.4]]},
 {name:"Deep punch",bands:[[-24,3.5,38,170,2],[-18,2,22,120,.5],[-17,1.5,12,95,0]]},
 {name:"Tight low end",bands:[[-26,4.5,6,90,1.5],[-20,2,16,110,0],[-20,1.7,10,95,0]]},
 {name:"Warm groove",bands:[[-23,2.6,25,240,1.5],[-25,2.4,28,210,1],[-17,1.4,18,140,0]]},
 {name:"Club pressure",bands:[[-28,5,12,120,2],[-26,3.8,15,100,1.5],[-24,3,9,85,1]]},
 {name:"Soft ballad",bands:[[-19,1.8,45,300,.4],[-22,1.8,40,260,.7],[-21,1.6,25,200,.4]]},
 {name:"Percussion snap",bands:[[-20,2.4,32,125,.5],[-24,3,36,95,1.5],[-25,3.2,25,75,1.4]]},
 {name:"Crisp highs",bands:[[-21,2.5,16,140,.5],[-20,2,18,110,.5],[-25,2.7,18,75,2]]},
 {name:"Bass control",bands:[[-30,6,4,190,1.3],[-17,1.8,22,150,0],[-17,1.5,15,110,0]]},
 {name:"Pump & squeeze",bands:[[-32,9,3,260,2],[-28,6,5,170,1.5],[-26,4.5,3,130,1]]}
];
let mbOn=false,mbBypass=false,mbPreset=0,mbNodes=null,mbManualRatios=null;
let p01UserHoldUntil=0,p01ManualReleaseUntil=0;
function p01HoldUser(){p01UserHoldUntil=performance.now()+15000}
function p01UserHeld(){return performance.now()<p01UserHoldUntil}
function p01SetCompressorRatio(i,v){if(!mbManualRatios)mbManualRatios=multibandPresets[mbEffectivePreset()].bands.map(b=>b[1]);mbManualRatios[i]=Math.max(1,Math.min(10,Number(v)));mbPreset=mbEffectivePreset();mbOn=true;performance01.compOverride=true;p01HoldUser();updateMultiband();updatePerformanceDisplay()}
function mbEffectiveOn(){return mbOn||performance01.on&&running&&!performance01.compOverride&&performance01.compAuto!==null}
function mbEffectivePreset(){return !mbOn&&performance01.on&&running&&!performance01.compOverride&&performance01.compAuto!==null?performance01.compAuto:mbPreset}
function linkwitzRiley(input,type,hz){
 let out=input;
 for(let n=0;n<2;n++){const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=hz;f.Q.value=Math.SQRT1_2;out.connect(f);out=f}
 return out;
}
function setupMultiband(input,dest){
 const dry=ctx.createGain(),wet=ctx.createGain(),pre=ctx.createAnalyser(),post=ctx.createAnalyser(),trim=ctx.createGain();
 pre.fftSize=post.fftSize=4096;input.connect(pre);pre.connect(dry);post.connect(trim);trim.connect(wet);
 dry.gain.value=mbEffectiveOn()&&!mbBypass?0:1;wet.gain.value=mbEffectiveOn()&&!mbBypass?1:0;dry.connect(dest);wet.connect(dest);
 const low=linkwitzRiley(pre,"lowpass",140),rest=linkwitzRiley(pre,"highpass",140);
 // Match the phase of the second crossover on the low branch before recombining.
 const phase=ctx.createBiquadFilter();phase.type="allpass";phase.frequency.value=2500;phase.Q.value=Math.SQRT1_2;low.connect(phase);
 const mids=linkwitzRiley(rest,"lowpass",2500),high=linkwitzRiley(rest,"highpass",2500);
 const bands=[phase,mids,high].map(src=>{const compressor=ctx.createDynamicsCompressor(),makeup=ctx.createGain();compressor.knee.value=14;src.connect(compressor);compressor.connect(makeup);makeup.connect(post);return {compressor,makeup}});
 mbNodes={dry,wet,bands,pre,post,trim,buf1:new Float32Array(pre.fftSize),buf2:new Float32Array(post.fftSize),p1:0,p2:0,db:0};updateMultiband(true);
}
function updateMultiband(initial=false){
 const active=mbEffectiveOn(),processed=active&&!mbBypass,index=mbEffectivePreset(),preset=multibandPresets[index],btn=$("multibandOn");
 for(const id of ["multibandBypass","p01CompBypass"]){const b=$(id);if(b){b.disabled=!active;b.setAttribute("aria-pressed",String(active&&mbBypass));b.textContent=active&&mbBypass?"BYPASS · ON":"BYPASS · OFF";b.title=active?"Compare compressed and bypassed signals at matched average levels":"Turn the compressor on to compare"}}
 if(btn){btn.setAttribute("aria-pressed",String(processed));btn.textContent=processed?(mbOn?"COMPRESSOR ON":"COMPRESSOR · AUTO"):"COMPRESSOR OFF";
  document.querySelectorAll("[data-mb-preset]").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.mbPreset)===index)));
  preset.bands.forEach(([th,ratio,attack,release,makeup],i)=>{$("mbSettings"+i).textContent=th+" dB · "+(mbManualRatios?.[i]??ratio)+":1 · "+attack+"/"+release+" ms · +"+makeup+" dB"});
 }
 if(mbNodes){
  const set=(param,val)=>initial?param.value=val:smooth(param,val,.025);
  set(mbNodes.dry.gain,processed?0:1);set(mbNodes.wet.gain,processed?1:0);
  preset.bands.forEach(([th,ratio,attack,release,makeup],i)=>{const b=mbNodes.bands[i],c=b.compressor;set(c.threshold,th);set(c.ratio,mbManualRatios?.[i]??ratio);set(c.attack,attack/1000);set(c.release,release/1000);set(b.makeup.gain,Math.pow(10,makeup/20))});
 }
}
function measurePower(analyser,buf){analyser.getFloatTimeDomainData(buf);let sum=0;for(const x of buf)sum+=x*x;return sum/buf.length}
function updateMBLevelMatch(){
 const n=mbNodes,active=mbEffectiveOn();if(!n||!ctx)return;
 if(!active){$("mbMatchStatus").textContent="Level matching ready";return}
 const a=measurePower(n.pre,n.buf1),b=measurePower(n.post,n.buf2);
 n.p1=.82*n.p1+.18*a;n.p2=.82*n.p2+.18*b;
 // Ignore silence and keep compensation bounded so transients cannot cause large jumps.
 if(n.p1>1e-6&&n.p2>1e-7){const target=Math.max(-9,Math.min(6,10*Math.log10(n.p1/n.p2)));n.db+=.16*(target-n.db)}
 smooth(n.trim.gain,Math.pow(10,n.db/20),.18);
 $("mbTrimValue").textContent=(n.db>=0?"+":"")+n.db.toFixed(1)+" dB";$("mbTrimMeter").value=n.db;
 $("mbMatchStatus").textContent=active?(mbBypass?"Bypassed · matching stays ready":"Automatic RMS level matching"):"Level matching ready";
 const match=$("p01CompMatch");if(match)match.textContent=(mbBypass?"Bypassed · ":"")+"Auto match "+(n.db>=0?"+":"")+n.db.toFixed(1)+" dB";
}
function buildMultibandUI(){
 const root=$("mbPresets");
 multibandPresets.forEach((preset,i)=>{const b=document.createElement("button");b.type="button";b.className="mb-preset";b.dataset.mbPreset=i;b.textContent=preset.name;b.onclick=()=>{mbPreset=i;mbOn=true;mbBypass=false;mbManualRatios=null;performance01.compOverride=true;updateMultiband();if(performance01.on)updatePerformanceDisplay()};root.append(b)});
 $("multibandOn").onclick=()=>{if(mbEffectiveOn()&&mbBypass){mbOn=true;mbBypass=false}else{mbOn=!mbEffectiveOn();if(mbOn)mbBypass=false}performance01.compOverride=true;updateMultiband();if(performance01.on)updatePerformanceDisplay()};
 $("multibandBypass").onclick=()=>{if(!mbEffectiveOn())return;mbBypass=!mbBypass;updateMultiband();if(performance01.on)updatePerformanceDisplay()};
 updateMultiband();
 setInterval(()=>{
  updateMBLevelMatch();
  if(!$("multibandOn").getClientRects().length)return;
  for(let i=0;i<3;i++){const db=mbEffectiveOn()&&mbNodes?Math.max(0,-mbNodes.bands[i].compressor.reduction):0;$("mbMeter"+i).value=db;$("mbReduction"+i).textContent=db.toFixed(1)+" dB"}
 },120);
}
function bassHz(value){return 85*Math.pow(12000/85,value/100)}
function bassCutoffFor(i){return bassHz(i===ARP?arpCutoff:i===MELODY?melodyCutoff:bassCutoff)}
function delaySeconds(rate){return Math.min(1.9,60/rate*delayDivision)}
function makeRoom(seconds){
 const len=Math.round(ctx.sampleRate*seconds),buffer=ctx.createBuffer(2,len,ctx.sampleRate);
 for(let ch=0;ch<2;ch++){
  const a=buffer.getChannelData(ch);let smoothNoise=0;
  for(let j=0;j<a.length;j++){smoothNoise=.35*smoothNoise+.65*(Math.random()*2-1);a[j]=smoothNoise*Math.pow(1-j/len,2.5)*.5}
 }
 return buffer;
}
function setBassCutoff(i,value){
 if(i===BASS)bassCutoff=value;else if(i===ARP)arpCutoff=value;else melodyCutoff=value;
 const key=i===ARP?"arpCutoff":i===BASS?"bassCutoff":"melodyCutoff";$(key+"Value").textContent=formatHz(bassCutoffFor(i));
 if(ctx&&bassFilters[i])smooth(bassFilters[i].frequency,bassCutoffFor(i),.025);
}

const repeatKeys={i:4,o:8,p:16,"å":64};
let repeatNode=null,repeatInstall=null,repeatUnavailable=false,repeatHeldKeys=[],repeatLatch=0,repeatDivision=0;
let repeatAnchors=[],repeatTriggerId=0,repeatPressIds={},repeatLatchId=null,repeatAudioDivision=0;
const repeatTouches=new Map();
function updateRepeatUI(){
 const n=repeatDivision||repeatAudioDivision;
 for(const division of [4,8,16,64])$("repeat"+division).setAttribute("aria-pressed",String(n===division));
 $("repeatInfo").textContent=repeatUnavailable?"Audio repeat unavailable in this browser":n?"1/"+n+" · "+(repeatTouches.size||repeatHeldKeys.length?"HELD":repeatLatch?"LATCHED":"TAP")+" · 1/16 SYNC":"Touch & hold · I O P Å · 1/16 sync";
 if(performance01.on)updatePerformanceDisplay();
}
// Publish every actual sixteenth-note onset even when no repeat is armed.
// A key event can therefore be caught by the next onset, regardless of loop size.
function postRepeatStep(a){
 if(!repeatNode||!running||!ctx)return;
 const spans={},capture={},offset={},current={};
 for(const n of [4,8,16,64]){
  const steps=n===64?1:16/n;
  let seconds=0;
  for(let j=0;j<steps;j++)seconds+=j===0?a.duration:60/effectiveTempo(a.tick+j)/4*((a.step+j)%2===0?1+swing:1-swing);
  spans[n]=n===64?a.duration/4:seconds;
  const previous=repeatAnchors.at(-1-steps);
  const previousLength=previous?Math.max(.001,a.time-previous.time):seconds;
  capture[n]=n===64?previousLength/4:previousLength;
  // For 1/64 start at the preceding sixteenth's onset, rather than its tail.
  offset[n]=n===64?previousLength*3/4:0;
  if(n===4||n===8){
   // Capture the beat/eighth containing this trigger, including its kick.
   const phase=a.tick%steps,anchor=repeatAnchors.at(-1-phase)||a;
   let length=a.time-anchor.time;
   for(let j=0;j<steps-phase;j++)length+=j===0?a.duration:60/effectiveTempo(a.tick+j)/4*((a.step+j)%2===0?1+swing:1-swing);
   current[n]={time:anchor.time,seconds:length};
  }
 }
 repeatNode.port.postMessage({type:"step",time:a.time,tick:a.tick,duration:a.duration,spans,capture,offset,current});
}
function syncRepeat(){
 repeatDivision=repeatTouches.size?Array.from(repeatTouches.values()).at(-1).division:repeatHeldKeys.length?repeatKeys[repeatHeldKeys.at(-1)]:repeatLatch;
 updateRepeatUI();
}
function newRepeatTrigger(division,momentary=false){
 const id=++repeatTriggerId;
 if(repeatNode&&running)repeatNode.port.postMessage({type:"trigger",division,id,momentary});
 return id;
}
function releaseRepeatTrigger(id){
 if(id!==null&&id!==undefined&&repeatNode)repeatNode.port.postMessage({type:"key-release",id});
}
function holdRepeat(key){
 if(repeatHeldKeys.includes(key))return;
 repeatHeldKeys.push(key);repeatPressIds[key]=newRepeatTrigger(repeatKeys[key]);syncRepeat();
}
function releaseRepeat(key){
 releaseRepeatTrigger(repeatPressIds[key]);delete repeatPressIds[key];
 repeatHeldKeys=repeatHeldKeys.filter(k=>k!==key);syncRepeat();
}
function releaseAllRepeatKeys(){
 for(const key of [...repeatHeldKeys])releaseRepeat(key);
}
function latchRepeat(n){
 if(repeatLatchId!==null)releaseRepeatTrigger(repeatLatchId);
 repeatLatch=repeatLatch===n?0:n;
 repeatLatchId=repeatLatch?newRepeatTrigger(repeatLatch):null;syncRepeat();
}
function clearRepeat(reset=false){
 repeatTouches.clear();repeatHeldKeys=[];repeatPressIds={};repeatLatch=0;repeatLatchId=null;repeatDivision=repeatAudioDivision=0;
 if(repeatNode)repeatNode.port.postMessage({type:reset?"reset":"release"});
 if(reset)repeatAnchors=[];
 updateRepeatUI();
}
async function installRepeat(){
 if(repeatNode||repeatUnavailable)return;
 if(!repeatInstall)repeatInstall=(async()=>{
  if(!ctx.audioWorklet||!window.AudioWorkletNode){repeatUnavailable=true;updateRepeatUI();return}
  try{
   await ctx.audioWorklet.addModule("beat-repeat.js?v=36");
   const node=new window.AudioWorkletNode(ctx,"beat-repeat",{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2]});
   node.connect(master);runBus.connect(node);runBus.disconnect(master);repeatNode=node;
   node.port.onmessage=({data})=>{if(data.type==="repeat-state"){repeatAudioDivision=data.division;updateRepeatUI()}};
   updateRepeatUI();
  }catch(e){repeatUnavailable=true;updateRepeatUI()}
 })();
 await repeatInstall;
}

const masterFxKeys=["flanger","phaser","crusher"],masterFxBase={flanger:0,phaser:0,crusher:0},masterFxLive={flanger:0,phaser:0,crusher:0};
let masterFxNodes=null,masterFxRate=.25,masterFxBits=8,masterFxStage=-1;
function crusherCurve(bits){const n=65536,curve=new Float32Array(n),steps=Math.pow(2,bits-1);for(let k=0;k<n;k++){const v=2*k/(n-1)-1;curve[k]=Math.max(-1,Math.min(1,Math.round(v*steps)/steps))}return curve}
function setupMasterFx(input){
 const nodes={};let source=input;
 function stage(key,build){const dry=ctx.createGain(),wet=ctx.createGain(),out=ctx.createGain();source.connect(dry);dry.connect(out);let processed=build(source);processed.connect(wet);wet.connect(out);dry.gain.value=1;wet.gain.value=0;nodes[key]={dry,wet};source=out}
 let lfo=ctx.createOscillator();lfo.frequency.value=masterFxRate;
 stage("flanger",src=>{const d=ctx.createDelay(.03),depth=ctx.createGain();d.delayTime.value=.004;depth.gain.value=.0028;src.connect(d);lfo.connect(depth);depth.connect(d.delayTime);return d});
 stage("phaser",src=>{let out=src;for(let i=0;i<5;i++){const f=ctx.createBiquadFilter(),depth=ctx.createGain();f.type="allpass";f.frequency.value=550+i*180;f.Q.value=.7;depth.gain.value=300+i*45;out.connect(f);lfo.connect(depth);depth.connect(f.frequency);out=f}return out});
 let shaper;
 stage("crusher",src=>{shaper=ctx.createWaveShaper();shaper.curve=crusherCurve(masterFxBits);src.connect(shaper);return shaper});
 lfo.start();masterFxNodes={nodes,lfo,shaper};updateMasterFx(false);return source;
}
function updateMasterFx(automatic=performance01.on&&running,time=null){
 const stage=automatic?performanceStages[autoStage]:null;
 for(const key of masterFxKeys){
  const target=Math.max(masterFxBase[key],p01UserHeld()?0:(stage?.fx?.[key]||0));
  const rampKey="masterFx-"+key;performance01[rampKey]=masterFxLive[key];const value=p01WetRamp(rampKey,target,!!stage,time);
  masterFxLive[key]=Number.isFinite(value)?value:target;
  const v=masterFxLive[key],n=masterFxNodes?.nodes[key];
  if(n){smooth(n.dry.gain,1-v*.72,.07);smooth(n.wet.gain,v*.72,.07)}
  const el=$("fx-"+key);if(el&&!p01EditingControls.has(el))el.value=Math.round(v*100);
  $("fx-"+key+"-value").textContent=Math.round(v*100)+"%";$("fx-"+key+"-meter").value=Math.round(v*100);
 }
}
function setupAudio(){
  if(ctx)return;
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)throw new Error("Your browser does not support Web Audio.");
  ctx=new AC({latencyHint:"interactive"});
  master=ctx.createGain(); master.gain.value=volume*.65;
  comp=ctx.createDynamicsCompressor();comp.threshold.value=-15;comp.knee.value=20;comp.ratio.value=5;comp.attack.value=.003;comp.release.value=.15;
  passStage=filterStage(master,"highpass",hiPassHz,hiPassOn);cutStage=filterStage(passStage.out,"lowpass",hiCutHz,hiCutOn);setupMultiband(setupMasterFx(cutStage.out),comp);comp.connect(ctx.destination);
  runBus=ctx.createGain();runBus.gain.value=0;runBus.connect(master);
  drumDuck=ctx.createGain();drumDuck.gain.value=1;drumDuck.connect(runBus);
  auditionBus=ctx.createGain();auditionBus.gain.value=.85;auditionBus.connect(master);kickAuditionBus=ctx.createGain();kickFilterChain(kickAuditionBus,auditionBus);
  voices.forEach((_,i)=>{if(i===0){voiceAuditionBuses[i]=kickAuditionBus;return}const g=ctx.createGain();voiceAuditionBuses[i]=g;voiceFilterChain(g,i).connect(auditionBus)});
  delay=ctx.createDelay(2);delay.delayTime.value=delaySeconds(effectiveTempo(0));feedback=ctx.createGain();feedback.gain.value=delayFeedback;
  wet=ctx.createGain();wet.gain.value=space*.65;
  const filter=ctx.createBiquadFilter();filter.type="bandpass";filter.frequency.value=1900;filter.Q.value=.45;
  delay.connect(filter);filter.connect(feedback);feedback.connect(delay);filter.connect(wet);wet.connect(drumDuck);
  reverbNode=ctx.createConvolver();reverbNode.buffer=makeRoom(reverbSize);appliedRoom=reverbSize;reverbWet=ctx.createGain();reverbWet.gain.value=reverbAmount*.7;reverbNode.connect(reverbWet);reverbWet.connect(drumDuck);
  clapReverbNode=ctx.createConvolver();clapReverbNode.buffer=makeRoom(clapReverbSize);
  clapReverbWet=ctx.createGain();clapReverbWet.gain.value=clapReverbAmount*.7;clapReverbNode.connect(clapReverbWet);clapReverbWet.connect(drumDuck);
  // Mix the two independently adjustable kick components before the shared kick filters.
  const kickMix=ctx.createGain();kickFilterChain(kickMix,drumDuck);
  kickLayerGain=ctx.createGain();kickLayerGain.gain.value=kickLayer.on?kickLayer.volume/100:0;
  kickLayerGate=ctx.createGain();kickLayerGate.gain.value=effectiveBlocked(0)?0:1;
  kickLayerGain.connect(kickLayerGate);kickLayerGate.connect(kickMix);
  kickLayerAuditionGain=ctx.createGain();kickLayerAuditionGain.gain.value=kickLayer.volume/100;kickLayerAuditionGain.connect(kickAuditionBus);
  const voiceOutputs=[];
  channels=voices.map((v,i)=>{
   const g=ctx.createGain();g.gain.value=effectiveBlocked(i)?0:performanceGain(i);
   if(i===0){g.connect(kickMix);return g}
   let src=g;
   if(isBassVoice(i)){const f=ctx.createBiquadFilter();f.type="lowpass";f.frequency.value=bassCutoffFor(i);f.Q.value=.55;bassFilters[i]=f;g.connect(f);src=f}
   const out=voiceFilterChain(src,i);voiceOutputs[i]=out;out.connect(isBassVoice(i)?runBus:drumDuck);return g;
  });
  synthEchoNodes={};synthVerbNodes={};const synthRoom=makeRoom(1.8);
  for(const [key,voicesForDelay,beats,fb] of [["bass",[BASS,MELODY],.5,.26],["arp",[ARP],.75,.30]]){
   const input=ctx.createGain(),d=ctx.createDelay(2),feedback=ctx.createGain(),out=ctx.createGain();input.gain.value=1;d.delayTime.value=Math.min(1.9,60/effectiveTempo(0)*beats);feedback.gain.value=fb;out.gain.value=0;
   const hp=ctx.createBiquadFilter(),lp=ctx.createBiquadFilter();hp.type="highpass";hp.frequency.value=300;lp.type="lowpass";lp.frequency.value=5200;
   for(const i of voicesForDelay)voiceOutputs[i].connect(input);input.connect(d);d.connect(hp);hp.connect(lp);lp.connect(feedback);feedback.connect(d);lp.connect(out);out.connect(runBus);synthEchoNodes[key]={delay:d,wet:out,beats};
   const room=ctx.createConvolver(),roomCut=ctx.createBiquadFilter(),roomWet=ctx.createGain();room.buffer=synthRoom;roomCut.type="highpass";roomCut.frequency.value=200;roomWet.gain.value=0;input.connect(roomCut);roomCut.connect(room);room.connect(roomWet);roomWet.connect(runBus);synthVerbNodes[key]={wet:roomWet};
  }
  sends=channels.map((g,i)=>{if(i<2||i===7||isBassVoice(i))return null;const s=ctx.createGain();s.gain.value=i>=8?.65:i===2||i===3?.24:.32;voiceOutputs[i].connect(s);s.connect(delay);return s});
  reverbSends=channels.map((g,i)=>{if(i<2||i===3||i===7||isBassVoice(i))return null;const s=ctx.createGain();s.gain.value=i===2?.7:.48;voiceOutputs[i].connect(s);s.connect(reverbNode);return s});
  clapReverbSend=ctx.createGain();clapReverbSend.gain.value=.7;voiceOutputs[3].connect(clapReverbSend);clapReverbSend.connect(clapReverbNode);
  noiseBuffer=ctx.createBuffer(1,ctx.sampleRate*1.5,ctx.sampleRate);
  const a=noiseBuffer.getChannelData(0);let z=0;for(let i=0;i<a.length;i++){const n=Math.random()*2-1;z=.25*z+.75*n;a[i]=z}
  audio=true;
}
function resetSidechain(){
 if(ctx&&drumDuck){drumDuck.gain.cancelScheduledValues(ctx.currentTime);drumDuck.gain.setTargetAtTime(1,ctx.currentTime,.012)}
}
function duckDrums(t,length){
 if(!sidechainOn||!drumDuck||!sidechainDepth||levels[MELODY]<=0)return;
 const gain=drumDuck.gain,depth=Math.min(.92,sidechainDepth/100*.92);
 gain.cancelScheduledValues(t);gain.setTargetAtTime(1-depth,t,.004);
 gain.setTargetAtTime(1,t+Math.min(.22,Math.max(.025,length*.48)),.065);
}
function smooth(param,value,tau=.015){if(ctx)param.setTargetAtTime(value,ctx.currentTime,tau)}
function setBpm(value,automatic=false){
  if(tempoLocked){$("bpm").value=bpm;return}
  const n=Math.round(Number(value));if(!Number.isFinite(n))return;
  if(!automatic)performance01.tempoTarget=null;
  bpm=Math.max(40,Math.min(220,n));$("bpm").value=bpm;
  if(ctx)smooth(delay.delayTime,delaySeconds(effectiveTempo(nextTickNumber())),.09); updateTempoFX(running?nextTickNumber():0);
}
function env(dest,t,amp,attack,decay){
  const g=ctx.createGain();g.gain.setValueAtTime(.0001,t);
  g.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),t+Math.max(.001,attack));
  g.gain.exponentialRampToValueAtTime(.0001,t+attack+decay);g.connect(dest);return g;
}
function osc(dest,t,{type="sine",freq=440,end=freq,amp=.5,attack=.002,decay=.15,bend=.1},voice=null){
  decay=Math.max(.007,decay*releaseFactor(voice));
  const o=ctx.createOscillator(),g=env(dest,t,amp,attack,decay);
  o.type=type;o.frequency.setValueAtTime(Math.max(10,freq),t);
  if(end!==freq)o.frequency.exponentialRampToValueAtTime(Math.max(10,end),t+Math.min(bend,attack+decay));
  o.connect(g);o.start(t);o.stop(t+attack+decay+.02);
  o.onended=()=>{o.disconnect();g.disconnect()};
}
function noise(dest,t,{type="bandpass",freq=1800,q=1,end=freq,amp=.2,attack=.001,decay=.08},voice=null){
  decay=Math.max(.007,decay*releaseFactor(voice));
  const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=env(dest,t,amp,attack,decay);
  s.buffer=noiseBuffer;f.type=type;f.frequency.setValueAtTime(Math.max(20, Math.min(18000,freq)),t);f.Q.value=q;
  if(end!==freq)f.frequency.exponentialRampToValueAtTime(Math.max(20,Math.min(18000,end)),t+attack+decay);
  s.connect(f);f.connect(g);s.start(t,Math.random()*.4);s.stop(t+attack+decay+.02);
  s.onended=()=>{s.disconnect();f.disconnect();g.disconnect()};
}
const fmTones={
 "fm":{ratio:2,index:2.4,modDecay:.30,amp:.68,sub:.17},
 "fm-lately":{ratio:1,index:4.4,modDecay:.16,amp:.75,sub:.26,second:2},
 "fm-rubber":{ratio:1.5,index:2.8,modDecay:.22,amp:.71,sub:.22},
 "fm-metal":{ratio:3.01,index:5.8,modDecay:.18,amp:.65,sub:.10},
 "fm-glass":{ratio:4,index:3.2,modDecay:.11,amp:.63,sub:.20},
 "fm-deep":{ratio:1,index:1.4,modDecay:.50,amp:.78,sub:.28},
 "fm-slap":{ratio:2,index:6.5,modDecay:.085,amp:.69,sub:.22,second:3},
 "fm-pluck":{ratio:3,index:4.2,modDecay:.055,amp:.67,sub:.15,second:2}
};
function fmBass(i,d,t,hz,length,v,preset){
 const spec=fmTones[preset],decay=Math.max(.009,length*releaseFactor(i));
 const carrier=ctx.createOscillator(),mod=ctx.createOscillator(),modGain=ctx.createGain();
 carrier.type="sine";carrier.frequency.value=hz;mod.type="sine";mod.frequency.value=hz*spec.ratio;
 modGain.gain.setValueAtTime(Math.max(1,hz*spec.index),t);modGain.gain.exponentialRampToValueAtTime(.01,t+Math.max(.015,decay*spec.modDecay+.025));
 mod.connect(modGain);modGain.connect(carrier.frequency);
 const g=env(d,t,spec.amp*v,.003,decay);carrier.connect(g);carrier.start(t);mod.start(t);carrier.stop(t+decay+.04);mod.stop(t+decay+.04);
 carrier.onended=()=>{carrier.disconnect();mod.disconnect();modGain.disconnect();g.disconnect()};
 if(spec.second)osc(d,t,{type:"triangle",freq:hz*spec.second,amp:.12*v,attack:.003,decay:length*.32},i);
 osc(d,t,{freq:hz*.5,amp:spec.sub*v,attack:.008,decay:length*.93},i);
}
const acidTones={
 "acid":{shape:"sawtooth",res:1,env:1,drive:.12,decay:1,sub:.17,slide:1},
 "acid-square":{shape:"square",res:.9,env:.88,drive:.08,decay:.94,sub:.13,slide:1},
 "acid-liquid":{shape:"sawtooth",res:1.2,env:1.22,drive:.10,decay:1.4,sub:.12,slide:1.8},
 "acid-rubber":{shape:"square",res:1.15,env:.72,drive:.23,decay:.82,sub:.24,slide:1.25},
 "acid-drive":{shape:"sawtooth",res:1.1,env:1.05,drive:.74,decay:1.08,sub:.18,slide:1},
 "acid-scream":{shape:"sawtooth",res:1.7,env:1.55,drive:.38,decay:.8,sub:.06,slide:1.2},
 "acid-deep":{shape:"square",res:.62,env:.48,drive:.15,decay:1.25,sub:.48,slide:1.35},
 "acid-pluck":{shape:"sawtooth",res:1.05,env:1.35,drive:.2,decay:.42,sub:.13,slide:.72}
};
const driveCurves=new Map();
function acidCurve(amount){
 const key=Math.round(amount*30);
 if(!driveCurves.has(key)){const curve=new Float32Array(1024),k=1+key*.32;for(let i=0;i<curve.length;i++){let x=i*2/(curve.length-1)-1;curve[i]=Math.tanh(x*k)/Math.tanh(k)}driveCurves.set(key,curve)}
 return driveCurves.get(key);
}
function acidBass(i,d,t,hz,length,v,preset,preview){
 const spec=acidTones[preset],o=ctx.createOscillator(),f=ctx.createBiquadFilter();
 const prev=lastAcidPitch[i],slide=!preview&&prev&&t-prev.time<1.25&&prev.hz!==hz&&Math.random()<Math.min(1,acidSlide/100*spec.slide);
 const accent=1+(Math.random()*2-1)*acidAccent/100*.48;
 const decay=Math.max(.012,length*releaseFactor(i)*spec.decay);
 o.type=spec.shape;o.frequency.setValueAtTime(slide?prev.hz:hz,t);
 if(slide)o.frequency.exponentialRampToValueAtTime(hz,t+Math.min(decay*.85,acidSlideTime/1000));
 if(!preview)lastAcidPitch[i]={hz,time:t};
 const cutoff=bassCutoffFor(i),floor=Math.max(65,cutoff*(.38-.22*acidEnv/100)),start=Math.max(floor,Math.min(17000,cutoff*accent*(.55+acidEnv/100*1.8*spec.env)));
 f.type="lowpass";f.Q.value=Math.min(24,(1.2+acidResonance/100*11)*spec.res);f.frequency.setValueAtTime(start,t);f.frequency.exponentialRampToValueAtTime(floor,t+Math.max(.015,decay*.65));
 const shaper=ctx.createWaveShaper();shaper.curve=acidCurve(Math.min(1,spec.drive+acidDrive/100));shaper.oversample="2x";
 const g=env(d,t,.44*v*accent,.003,decay);o.connect(f);f.connect(shaper);shaper.connect(g);o.start(t);o.stop(t+decay+.03);o.onended=()=>{o.disconnect();f.disconnect();shaper.disconnect();g.disconnect()};
 osc(d,t,{freq:hz,amp:spec.sub*v,attack:.007,decay:length*.83},i);
}
const notes=[0,3,7,10,5,12,2,7];
function hitKickLayer(d,t,v,force=false){
 if((!kickLayer.on&&!force)||kickLayer.volume<=0)return;
 const spec=subPulseSynths[kickLayer.tone],freq=55*Math.pow(2,kickLayer.pitch/12);
 const attack=Math.max(.001,kickLayer.attack/1000),decay=kickLayer.release/1000,bend=spec.bend||.06;
 const gain=v; // Independent gain nodes set the layer volume for live and audition paths.
 osc(d,t,{type:spec.shape,freq:freq*spec.start,end:freq*spec.end,amp:spec.body*gain,attack,decay,bend},0);
 if(spec.harm>0)osc(d,t,{type:"sine",freq:freq*(spec.shape==="sine"?2:1),amp:spec.harm*gain,attack,decay:decay*.88},0);
 if(spec.detune)osc(d,t,{type:"triangle",freq:freq*1.008,amp:.22*gain,attack,decay},0);
}
function hit(i,t,velocity=1,step=0,bar=0,preview=false,noteOverride=null,lengthOverride=null){
  if(!ctx)return;
  const ratio=tuneRatio(i);
  const tone=(dest,time,options)=>osc(dest,time,{...options,freq:(options.freq??440)*ratio,end:(options.end??options.freq??440)*ratio},i),texture=(dest,time,options)=>noise(dest,time,{...options,freq:(options.freq??1800)*ratio,end:(options.end??options.freq??1800)*ratio},i);
  let d=preview?voiceAuditionBuses[i]:channels[i];const v=velocity*(preview?levels[i]:1)*.94;
  if(preview&&isBassVoice(i)){const f=ctx.createBiquadFilter();f.type="lowpass";f.frequency.value=bassCutoffFor(i);f.Q.value=.55;f.connect(voiceAuditionBuses[i]);d=f;setTimeout(()=>f.disconnect(),5000)}
  if(!preview&&!voiceEnabled(i))return;
  if(!preview&&running)recordSequenceHit(i,t,velocity);
  if(i===0)hitKickLayer(preview?kickLayerAuditionGain:kickLayerGain,t,velocity*.94);
  const sample=chosenVoiceSample(i),fallback=defaultVoiceSample(i);
  if(i===0&&kickSynths[sample]){
   const k=kickSynths[sample];tone(d,t,{freq:k.freq,end:k.end,amp:k.body*v,decay:k.decay,bend:k.bend});
   tone(d,t,{type:"triangle",freq:k.freq*1.8,end:k.end*2,amp:k.harm*v,decay:k.decay*.43,bend:k.bend*.65});
   texture(d,t,{type:"highpass",freq:2700,amp:k.click*v,decay:.024});return;
  }
  const pitch=Math.pow(2,notes[(Math.floor(step/2)+bar+activePreset)%notes.length]/12);
  if(i===1&&subPulseSynths[sample]){
   const spec=subPulseSynths[sample],freq=55*(subFollowPitch?Math.min(1.4,pitch):1);
   const attack=Math.max(.001,subAttackMs/1000),decay=subReleaseMs/1000,bend=spec.bend||.06;
   tone(d,t,{type:spec.shape,freq:freq*spec.start,end:freq*spec.end,amp:spec.body*v,attack,decay,bend});
   if(spec.harm>0)tone(d,t,{type:"sine",freq:freq*(spec.shape==="sine"?2:1),amp:spec.harm*v,attack,decay:decay*.88});
   if(spec.detune)tone(d,t,{type:"triangle",freq:freq*1.008,amp:.22*v,attack,decay});
   return;
  }
  if(!isBassVoice(i)&&((sample&&playSample(sample,d,t,v,i))||(fallback&&fallback!==sample&&playSample(fallback,d,t,v,i))))return;
  switch(i){
    case 0:
      tone(d,t,{freq:155,end:43,amp:1.0*v,decay:.31,bend:.055});texture(d,t,{type:"highpass",freq:2000,amp:.09*v,decay:.024});break;
    case 1:
      {const f=subFollowPitch?Math.min(1.4,pitch):1,attack=Math.max(.001,subAttackMs/1000),decay=subReleaseMs/1000;
      tone(d,t,{freq:56*f,end:48*f,amp:.67*v,attack,decay,bend:.10});
      tone(d,t,{type:"triangle",freq:112*f,end:96*f,amp:.13*v,attack,decay:decay*.70});}break;
    case 2:
      tone(d,t,{type:"triangle",freq:187,end:118,amp:.32*v,decay:.095,bend:.045});
      texture(d,t,{freq:1650,q:.55,amp:.75*v,decay:.15});texture(d,t,{type:"highpass",freq:5200,amp:.25*v,decay:.11});break;
    case 3:
      [0,.013,.026].forEach((o,j)=>texture(d,t+o,{freq:1260+j*340,q:.8,amp:.42*v,decay:j===2?.14:.028}));break;
    case 4:
      tone(d,t,{type:"triangle",freq:890,end:430,amp:.4*v,decay:.045,bend:.025});
      texture(d,t,{freq:2900,q:2.2,amp:.26*v,decay:.035});break;
    case 5:
      texture(d,t,{type:"highpass",freq:7800,q:.8,amp:.57*v,decay:.048});
      texture(d,t,{freq:11200,q:1.4,amp:.20*v,decay:.035});break;
    case 6:
      texture(d,t,{type:"highpass",freq:6500,q:.6,amp:.52*v,decay:.29});
      [3700,5410,7560].forEach(f=>tone(d,t,{type:"square",freq:f,amp:.016*v,decay:.18}));break;
    case 7:
      tone(d,t,{freq:147*Math.min(1.75,pitch),end:79*Math.min(1.75,pitch),amp:.75*v,decay:.24,bend:.06});
      tone(d,t,{type:"triangle",freq:220*Math.min(1.6,pitch),end:121*Math.min(1.6,pitch),amp:.13*v,decay:.085,bend:.035});break;
    case 8:
      tone(d,t,{type:"sine",freq:580*pitch,end:510*pitch,amp:.35*v,decay:.105,bend:.06});
      tone(d,t,{type:"triangle",freq:1160*pitch,end:640*pitch,amp:.09*v,decay:.056,bend:.05});break;
    case 9:
      if((step+bar)%2===0){
        tone(d,t,{type:"sawtooth",freq:1800*pitch,end:140,amp:.16*v,decay:.16,bend:.135});
      }else{
        tone(d,t,{type:"triangle",freq:180,end:2200*pitch,amp:.34*v,decay:.125,bend:.1});
      }
      texture(d,t,{freq:4400,q:3,end:500,amp:.19*v,decay:.14});break;
    case 10:
      [721,1180,1930,2759].forEach((f,j)=>tone(d,t,{freq:f*pitch,amp:.17*v/(j+1),decay:.17+j*.018}));break;
    case 11:
      [0,.028,.075].forEach((o,j)=>{
        texture(d,t+o,{type:"bandpass",freq:[2400,6700,3900][j],q:5,amp:.36*v,decay:.028+j*.015});
        tone(d,t+o,{type:"square",freq:[190,1430,390][j]*pitch,end:[83,2170,560][j],amp:.07*v,decay:.035,bend:.03});
      });break;
    case SNAP:
      texture(d,t,{freq:3200,q:1.35,amp:.48*v,decay:.018});texture(d,t+.006,{type:"highpass",freq:5400,amp:.19*v,decay:.012});tone(d,t,{type:"triangle",freq:980,end:570,amp:.11*v,decay:.018});break;
    case ARP:{
      const note=(noteOverride??arpNotes[step]??0)+arpRoot,hz=261.626*Math.pow(2,note/12);
      const tick=(Math.max(1,bar)-1)*16+step,stepLength=60/effectiveTempo(tick)/4;
      const length=Math.max(.018,(lengthOverride??stepLength*.8)*(.35+synthReleaseValue("arpRelease",arpRelease)/100*1.4)*Math.max(.1,1+(Math.random()*2-1)*synthReleaseValue("arpRandom",arpReleaseRandom)/100));
      if(arpSound==="glass"){fmBass(i,d,t,hz,length,.72*v,"fm-glass")}
      else if(arpSound==="bell"){tone(d,t,{freq:hz,amp:.40*v,attack:.002,decay:length});tone(d,t,{type:"sine",freq:hz*2.76,amp:.16*v,decay:length*.68});tone(d,t,{freq:hz*5.4,amp:.04*v,decay:length*.3})}
      else if(arpSound==="acid"){acidBass(i,d,t,hz,length,.66*v,"acid-pluck",preview)}
      else if(arpSound==="pulse"){tone(d,t,{type:"square",freq:hz,amp:.26*v,attack:.004,decay:length});tone(d,t,{type:"triangle",freq:hz*2,amp:.16*v,decay:length*.65})}
      else if(arpSound==="saw"){tone(d,t,{type:"sawtooth",freq:hz*.997,amp:.17*v,attack:.006,decay:length});tone(d,t,{type:"sawtooth",freq:hz*1.003,amp:.17*v,attack:.006,decay:length})}
      else{tone(d,t,{freq:hz,amp:.55*v,attack:.006,decay:length});tone(d,t,{freq:hz*2,amp:.09*v,decay:length*.8})}
      break;
    }
    case MELODY:{
      const n=(noteOverride??melodyNotes[step]??7)+melodyRoot,hz=65.406*Math.pow(2,n/12);
      const tick=(Math.max(1,bar)-1)*16+step,stepLength=60/effectiveTempo(tick)/4;
      const length=(lengthOverride??stepLength*1.7)*melodyNoteRelease()*synthReleaseValue("melodyRelease",melodyBaseReleasePercent)/100;
      if(!preview&&!effectiveBlocked(MELODY))duckDrums(t,length*releaseFactor(MELODY));
      if(acidTones[melodySound]){acidBass(i,d,t,hz,length,v,melodySound,preview);
      }else if(fmTones[melodySound]){fmBass(i,d,t,hz,length,v,melodySound);
      }else if(melodySound==="sine"){
        tone(d,t,{freq:hz,amp:.72*v,attack:.012,decay:length});tone(d,t,{freq:hz*2,amp:.13*v,attack:.009,decay:length*.7});
      }else if(melodySound==="round"){
        tone(d,t,{type:"triangle",freq:hz,amp:.55*v,attack:.009,decay:length});tone(d,t,{freq:hz*2,amp:.28*v,attack:.006,decay:length*.82});
      }else{
        tone(d,t,{type:"triangle",freq:hz,amp:.58*v,attack:.003,decay:length*.78});tone(d,t,{freq:hz*2,amp:.18*v,attack:.002,decay:length*.58});tone(d,t,{freq:hz*3,amp:.07*v,decay:length*.28});
      }break;
    }
    case BASS:{
      const n=(noteOverride??bassNotes[step]??0)+bassRoot, hz=65.406*Math.pow(2,n/12);
      const chosen=bassActive===0?defaultBass[activePreset]:bassActive;
      const tick=(Math.max(1,bar)-1)*16+step;
      const length=(lengthOverride??60/effectiveTempo(tick)/4*(chosen===14?3.5:chosen===9?2.0:1.37))*Math.max(.05,synthReleaseValue("bassRelease",bassNoteReleasePercent)/100)*Math.max(.1,1+(Math.random()*2-1)*synthReleaseValue("bassRandom",bassReleaseRandom)/100);
      if(bassSound==="sub"){tone(d,t,{freq:hz,amp:.83*v,attack:.009,decay:length*1.13});}
      else if(acidTones[bassSound]){acidBass(i,d,t,hz,length,v,bassSound,preview);
      }else if(fmTones[bassSound]){fmBass(i,d,t,hz,length,v,bassSound);
      }else if(bassSound==="pluck"){
       tone(d,t,{type:"triangle",freq:hz,amp:.61*v,attack:.002,decay:length*.38});tone(d,t,{type:"sine",freq:hz*3,amp:.13*v,decay:length*.22});
      }else{
       tone(d,t,{freq:hz,end:hz,amp:.68*v,attack:.007,decay:length});
       tone(d,t,{type:"triangle",freq:hz*2,end:hz*2,amp:.23*v,attack:.004,decay:length*.71});
      }
      break;
    }
  }
}
const fillPatterns = [
 null,
 // Kick and bass support; percussion gradually gives way to snares.
 ["159D","19","5D","","248CG","37BF","F","6AC","28E","G","B","6"],
 ["159D","1D","5D","D","48G","13579BDF","BF","4679ACDEG","3B","G","6F","C"],
 ["159D","1F","5DG","D","24ACEG","13579BDF","BF","7BFG","2468ACEG","3579BDFG","28C","1469BCEFG"],
 ["159D","19","5D EFG","5D","4C","13579BDF","BF","89ACDFG","6C","F","B","8G"],
 ["159D","1D","5 7 9 ABCDEFG","5D","4C","13579BDF","BF","8A","3B","G","B","6G"],
 // Break fills — no kick, sub, tom, or bassline.
 ["","","","","248CG","37BF","F","","28E","G","B","6"],
 ["","","","","2468ACEG","13579BDF","BF","","3B","F","6F","C"],
 ["","","","","24ACEG","13579BDF","BF","","2468ACEG","3579BDFG","28C","1469BCEFG"],
 ["","","5D EFG","D","4CG","13579BDF","BF","","6C","F","B","8G"],
 ["","","5 7 9 ABCDEFG","5D","4C","13579BDF","BF","","3B","G","B","6G"]
].map(f=>f&&[...f,""].map(s=>Array.from(symbols,c=>s.includes(c))));
// Fills and solo passages resolve with one crash accent on the next bar.
let crashEnabled=true,crashBeat=1,crashVolume=.52,crashPending=false,crashDue=false,crashStep=0,barHadFill=false,soloOccurred=false,vCrashPending=false;
function manualSoloActive(){return anyManualSolo()}
function soloActive(){return manualSoloActive()||(autoPerforming()&&autoSolo!==null)}
function updateCrash(){
 $("crashToggle").setAttribute("aria-pressed",String(crashEnabled));
 $("crashBeat1").setAttribute("aria-pressed",String(crashBeat===1));$("crashBeat2").setAttribute("aria-pressed",String(crashBeat===2));
 $("crashLevelValue").textContent=Math.round(crashVolume*100)+"%";
}
function resetCrash(){crashPending=false;crashDue=false;barHadFill=false;soloOccurred=false}
function advanceCrash(){
 if(!crashEnabled){resetCrash();return}
 if(barHadFill&&!activeFill&&!(autoPerforming()&&autoFill))crashPending=true;barHadFill=false;
 if(soloOccurred&&!soloActive()){crashPending=true;soloOccurred=false}
 if(soloActive())soloOccurred=true;
 // Avoid sounding a crash over an isolated voice. A pending accent waits until solo ends.
 if(crashDue)crashPending=true;
 crashDue=crashPending&&!soloActive()&&!activeFill&&!(autoPerforming()&&autoFill);crashStep=(crashBeat-1)*4;
 if(crashDue)crashPending=false;
}
function transitionCrash(time,force=false,destination=drumDuck){
 if((!crashEnabled&&!force)||!crashVolume)return;
 const name=kit==="brush"||kit==="disco"||kit==="hiphop"||kit==="afro"?"crash-real":"crash-elec";
 if(!playSample(name,destination,time,crashVolume,10)){
  noise(destination,time,{type:"highpass",freq:4400,amp:.44*crashVolume,decay:1.25},10);
  noise(destination,time,{freq:6100,q:.65,amp:.2*crashVolume,decay:.8},10);
  [3173,4787,7130].forEach(f=>osc(destination,time,{type:"triangle",freq:f,amp:.036*crashVolume,decay:.52},10));
 }
}
const isBreakFill=n=>n>5;
const fillName=n=>n?(isBreakFill(n)?"Break fill "+(n-5):"Fill "+n):"";
let variation=1,autoEnabled=false,changeStyleEnabled=true,autoIntensity=3,autoSpeed=3,autoAge=0,autoStage=0,autoDuration=4,autoFill=0,autoDrop=false,autoLayers=1,autoVariant=1,autoPhaseName="Groove";
let autoSolo=null,autoTight=0,autoBaseFill=1,autoBreakFillCursor=0,autoBreakCursor=0,autoTightCursor=0,autoLastSolo=null,autoMute=[];
let playedPattern=null,bankPreview=null,bassBankType=null,bassBankPreview=null;
const autoStages=[
 {name:"Groove",kind:"groove"},{name:"Mute parts",kind:"mute"},{name:"Build",kind:"build"},{name:"Solo",kind:"solo"},
 {name:"Drop",kind:"break"},{name:"Rebuild",kind:"rebuild"},{name:"Break fill",kind:"breakfill"},
 {name:"Peak",kind:"peak"},{name:"Solo",kind:"solo"},{name:"Break fill",kind:"breakfill"},
 {name:"Release",kind:"release"},{name:"Fill",kind:"fill"}
];
const performanceStages=[
 {name:"Opening · percussion in space",kind:"mute",bars:8,swing:0.13,fx:{},mutes:[0,1,7],mix:[.38,.95,.30],events:{4:{tempo:.95},8:{bass:10}}},
 {name:"Build · bass swells",kind:"build",bars:8,swing:0.22,bassEcho:.24,bassVerb:.12,synthRelease:{bassRelease:65,bassRandom:22,arpRelease:55,arpRandom:15},fx:{"flanger":0.2},mutes:[0],mix:[1.14,.46,.80],delay:.38,events:{8:{arp:4}}},
 {name:"Groove · interlocking synths",kind:"groove",bars:12,swing:0.1,arpEcho:.27,arpVerb:.18,synthRelease:{melodyRelease:72,melodyRandom:32,arpRelease:70,arpRandom:25},fx:{"phaser":0.3},mix:[.85,1.12,1.28],compressor:0,events:{4:{melody:1},8:{bass:6},12:{tempo:1.05}}},
 {name:"Solo · spotlight",kind:"solo",bars:2,swing:0.18,fx:{},mix:[.65,.85,1.10]},
 {name:"Break · high percussion",kind:"break",bars:2,swing:0.26,arpEcho:.34,synthRelease:{bassRelease:42,melodyRelease:50,arpRelease:25,arpRandom:35},fx:{"crusher":0.38},mix:[.30,.38,.52],delay:.48,tune:[5,3]},
 {name:"Break fill · gradual",kind:"breakfill",bars:2,swing:0.08,fx:{"flanger":0.32},mix:[.36,.65,.86]},
 {name:"Rebuild · rise",kind:"rebuild",bars:8,swing:0.18,bassEcho:.18,arpEcho:.22,bassVerb:.10,arpVerb:.20,synthRelease:{bassRelease:85,bassRandom:12,arpRelease:68,arpRandom:20},fx:{"phaser":0.22},mix:[1.18,.84,.44],delay:.32,tune:[4,2],events:{8:{bass:17}}},
 {name:"Peak · full texture",kind:"peak",bars:12,swing:0.12,fx:{"crusher":0.15},mix:[1.02,1.24,1.35],compressor:4,events:{4:{arp:5},8:{melody:3},12:{tempo:1.09}}},
 {name:"Fill · transition",kind:"fill",bars:1,swing:0.2,fx:{"flanger":0.36},mix:[.74,.94,1.12]},
 {name:"Release · fade down",kind:"release",bars:8,swing:0.13,fx:{},mutes:[0],mix:[.47,.40,.70],events:{8:{tempo:1}}}
];
function currentStages(){return performance01.on?performanceStages:autoStages}
function styleActive(){return performance01.on||changeStyleEnabled}
function autoPerforming(){return styleActive()&&!activeFill&&!breakActive&&!manualSoloActive()}
function stageDuration(kind=currentStages()[autoStage].kind){
 if(performance01.on)return Math.max(currentStages()[autoStage].bars,Math.ceil(bpm*10/240));
 const speed=autoSpeed-1;
 if(kind==="breakfill")return [1,2,4][autoBreakFillCursor++%3];
 if(kind==="break")return [1,2,4][autoBreakCursor++%3];
 if(kind==="mute")return [4,3,2,2,1][speed];
 if(kind==="solo")return [2,2,2,1,1][speed]+(Math.random()<.28?1:0);
 if(kind==="fill")return autoSpeed>=4?1:2;
 if(kind==="build"||kind==="rebuild")return [4,4,3,2,1][speed];
 return [8,6,4,3,2][speed];
}
function clearAutoPhrase(){
 autoFill=0;autoDrop=false;autoSolo=null;autoTight=0;autoLayers=1;autoMute=[];
}
function autoReset(){
 clearAutoPhrase();autoAge=0;autoStage=0;autoBreakFillCursor=0;autoBreakCursor=0;autoTightCursor=0;autoLastSolo=null;
 autoDuration=stageDuration(currentStages()[0].kind);autoVariant=autoEnabled?autoIntensity:1;autoPhaseName=styleActive()?"Groove":"Style off";
 if(performance01.on){performance01.from=performance01.factors.slice();beginAutoPhrase();autoPhaseName=currentStages()[0].name}
}
function beginAutoPhrase(){
 clearAutoPhrase();
 const stage=currentStages()[autoStage];autoDuration=stageDuration(stage.kind);autoAge=0;
 if(performance01.on){performance01.from=performance01.factors.slice();performance01.target=stage.mix.slice()}
 autoBaseFill=Math.max(1,Math.min(5,autoSpeed+(Math.random()<.5?-1:0)));
 if(stage.kind==="solo"){
   let available=voices.map((_,i)=>i).filter(i=>!manualMuted(i)&&voiceEnabled(i)&&(isBassVoice(i)?noteRow(i).some(n=>n!==null):pattern[i].some(Boolean)));
   if(available.length>1)available=available.filter(i=>i!==autoLastSolo);
   autoSolo=available.length?available[Math.floor(Math.random()*available.length)]:null;autoLastSolo=autoSolo;
 }
 if(performance01.on){autoMute.push(...(stage.mutes||[]))}
 else if(stage.kind==="mute"){
   const possible=voices.map((_,i)=>i).filter(i=>i!==0&&i!==5&&!manualMuted(i)&&voiceEnabled(i)&&(isBassVoice(i)?noteRow(i).some(n=>n!==null):pattern[i].some(Boolean)));
   const count=Math.min(possible.length,1+autoSpeed);
   for(let i=0;i<count;i++)autoMute.push(possible.splice(Math.floor(Math.random()*possible.length),1)[0]);
 }
 if(stage.kind==="break"||stage.kind==="breakfill"){
   autoDrop=true;
   // Alternate tight and natural breaks; manual release values are never modified.
   autoTight=performance01.on?0:autoTightCursor++%2===0?[25,20,15,15,10][autoSpeed-1]:0;
 }
}
function updateArrangement(){
 $("variationStatus").textContent=["Original","Loose","Moving","Dense","Wild"][variation-1];
 for(let i=1;i<=5;i++){
  $("var"+i)?.setAttribute("aria-pressed",String(i===variation));
  $("autoInt"+i)?.setAttribute("aria-pressed",String(i===autoIntensity));
  $("autoSpeed"+i)?.setAttribute("aria-pressed",String(i===autoSpeed));
  $("autoSpeed"+i).disabled=performance01.on||!styleActive();
 }
 $("autoToggle").setAttribute("aria-pressed",String(autoEnabled));$("autoToggleLabel").textContent=autoEnabled?"ON":"OFF";
 $("styleToggle").setAttribute("aria-pressed",String(changeStyleEnabled));$("styleToggleLabel").textContent=performance01.on?"P01":changeStyleEnabled?"ON":"OFF";
 $("styleToggle").disabled=performance01.on;
 $("autoPhase").textContent=styleActive()?autoPhaseName+" · "+Math.max(1,Math.min(autoAge,autoDuration))+"/"+autoDuration+(autoTight&&autoPerforming()?" · "+autoTight+"% release":""):"Style off";
}
function advanceAuto(){
 autoVariant=autoEnabled?autoIntensity:1;
 if(!styleActive()){clearAutoPhrase();autoPhaseName="Style off";updateArrangement();return}
 if(autoAge>=autoDuration){autoStage=(autoStage+1)%currentStages().length;beginAutoPhrase()}
 const stage=currentStages()[autoStage],kind=stage.kind;autoAge++;
 // Note variation responds exclusively to Auto Variation, not to Change Style.
 autoVariant=autoEnabled?autoIntensity:1;
 const progress=autoAge/Math.max(1,autoDuration);
 if(kind==="build"||kind==="rebuild")autoLayers=autoSpeed>=4?1:.36+.64*progress;
 else if(kind==="release")autoLayers=autoSpeed>=4?.56:1-.48*progress;
 else if(kind==="break")autoLayers=.74;
 else autoLayers=1;
 autoFill=0;
 if(kind==="breakfill"){
   let level=autoDuration>1?Math.min(5,1+Math.round((autoAge-1)*Math.max(2,autoSpeed-1)/Math.max(1,autoDuration-1))):autoBaseFill;
   autoFill=5+level;
 }else if(kind==="fill")autoFill=Math.min(5,autoBaseFill+(autoAge-1));
 autoPhaseName=performance01.on?(kind==="solo"&&autoSolo!==null?"Solo · "+voiceName(autoSolo):kind==="breakfill"?fillName(autoFill)+" · percussion":kind==="fill"?fillName(autoFill)+" · transition":stage.name):kind==="mute"?"Mute · "+autoMute.length+" parts":kind==="solo"&&autoSolo!==null?"Solo · "+voiceName(autoSolo):kind==="breakfill"?"Break fill "+(autoFill-5):kind==="fill"?"Fill "+autoFill:stage.name;
 updateArrangement();
}
let autoNextRhythmBar=0,autoNextBassBar=0,autoNextArpBar=0;
let nextSoundChangeTime=null,soundCycle=0;
const performanceSounds=[
 ["fm-lately","fm-glass","glass"],["acid","fm-deep","acid"],["fm-rubber","fm-lately","pulse"],["round","fm-pluck","bell"],["fm-deep","acid-liquid","saw"],["fm-slap","fm-rubber","glass"]
];
function advancePerformancePatterns(manual){
 if(!performance01.on||!running)return;
 if(nextSoundChangeTime===null)nextSoundChangeTime=ctx.currentTime+120;
 if(ctx.currentTime>=nextSoundChangeTime){
  const sounds=performanceSounds[soundCycle++%performanceSounds.length];
  for(const [id,value] of [["bassSound",sounds[0]],["melodySound",sounds[1]],["arpSound",sounds[2]]]){const select=$(id);if([...select.options].some(o=>o.value===value)){select.value=value;select.dispatchEvent(new Event("change",{bubbles:true}))}}
  nextSoundChangeTime=ctx.currentTime+120;
 }
 if(barNumber>=autoNextRhythmBar&&!manual.rhythm&&queuedPreset===null){let next;do{next=Math.floor(Math.random()*presets.length)}while(next===activePreset);selected=next;updatePresetDetails();applyPreset(next,true);autoNextRhythmBar=barNumber+Math.round((120000+Math.random()*240000)*bpm/240000)}
 if(barNumber>=autoNextBassBar&&!manual.bass&&queuedBass===null){bassChoice=1+Math.floor(Math.random()*(bassPatterns.length-1));$("bassSelect").value=bassChoice;applyBass(bassChoice,false);autoNextBassBar=barNumber+Math.round(120000*bpm/240000)}
 if(barNumber>=autoNextArpBar&&!manual.arp&&queuedArp===null&&bpm<108){arpChoice=1+Math.floor(Math.random()*(arpPatterns.length-1));$("arpSelect").value=arpChoice;applyArp(arpChoice,false);autoNextArpBar=barNumber+Math.round(120000*bpm/240000)}
 const p=performance01,e=performanceStages[autoStage].events?.[autoAge]||{};
 if(e.tempo!==undefined&&!tempoLocked)p.tempoTarget=Math.max(40,Math.min(220,Math.round(referenceBpm*e.tempo)));
 if(!tempoLocked&&ritEndTick===null&&p.tempoTarget!==null){
  if(bpm===p.tempoTarget)p.tempoTarget=null;
  else if(barNumber>=p.tempoStepBar){
   setBpm(bpm+Math.sign(p.tempoTarget-bpm),true);p.tempoStepBar=barNumber+2;
   tempoOffset=100*(bpm/referenceBpm-1);updateTempoFX(nextTickNumber());
   if(bpm===p.tempoTarget)p.tempoTarget=null;
  }
 }
 if(e.rhythm!==undefined&&!manual.rhythm&&queuedPreset===null&&e.rhythm!==activePreset){
  selected=e.rhythm;updatePresetDetails();applyPreset(e.rhythm,true);
 }
 if(e.bass!==undefined&&!manual.bass&&queuedBass===null&&bassChoice!==1&&e.bass!==bassActive){
  bassChoice=e.bass;$("bassSelect").value=bassChoice;applyBass(bassChoice,false);
 }
 if(e.melody!==undefined&&!manual.melody&&queuedMelody===null&&melodyChoice!==0&&e.melody!==melodyActive){
  melodyChoice=e.melody;$("melodySelect").value=melodyChoice;applyMelody(melodyChoice,false);
 }
 if(e.arp!==undefined&&!manual.arp&&queuedArp===null&&arpChoice!==0&&e.arp!==arpActive){
  arpChoice=e.arp;$("arpSelect").value=arpChoice;applyArp(arpChoice,false);
 }
 renderBank();
}
function plannedPerformanceWindows(){
 const out=[],add=(name,bar,detail)=>out.push({name,bar,detail});
 let stageIndex=autoStage,age=autoAge,bar=Math.max(0,barNumber);
 if(!running){stageIndex=0;age=0;bar=0}
 if(performance01.tempoTarget!==null&&!tempoLocked)add("tempo",Math.max(bar+1,performance01.tempoStepBar), "Step toward "+performance01.tempoTarget+" BPM");
 for(let n=1;n<=64&&out.length<14;n++){
  bar++;let stage=performanceStages[stageIndex];
  if(age>=Math.max(stage.bars,Math.ceil(bpm*10/240))){stageIndex=(stageIndex+1)%performanceStages.length;stage=performanceStages[stageIndex];age=0}
  age++;
  if(age===1){
   add("swing",bar,"Swing "+Math.round(stage.swing*100)+"%");
   if(stageIndex===0||JSON.stringify(stage.fx)!==JSON.stringify(performanceStages[mod(stageIndex-1,performanceStages.length)].fx))add("masterfx",bar,Object.keys(stage.fx).length?Object.entries(stage.fx).map(([k,v])=>k+" "+Math.round(v*100)+"%").join(" · "):"Return to dry mix");
   if(stage.kind==="mute"||stage.mutes?.length)add("mute",bar,"Arrangement · "+stage.name);
   if(stage.kind==="solo")add("solo",bar,stage.name);
   if(["fill","breakfill","break"].includes(stage.kind))add("fill",bar,stage.name);
   if(stage.compressor!==undefined&&!mbOn&&!performance01.compOverride)add("compressor",bar,multibandPresets[stage.compressor].name);
   if(stage.delay!==undefined)add("delay",bar,"Delay "+Math.round(stage.delay*100)+"%");
   if(stage.synthRelease)add("synthdelay",bar,"Changing bass / arp release and randomness");
   if(stage.bassEcho||stage.arpEcho)add("synthdelay",bar,"Bass "+Math.round((stage.bassEcho||0)*100)+"% · Arp "+Math.round((stage.arpEcho||0)*100)+"%");
   if(stage.tune)add("drums",bar,"Pitch "+voiceName(stage.tune[0])+" "+(stage.tune[1]>0?"+":"")+stage.tune[1]+" st");
   if(stage.kind==="mute"||stage.kind==="break"||stage.kind==="breakfill"||stage.mutes?.includes(0)){add("hall",bar,"Hall when kick is absent");add("release",bar,"Tighter release")}
   if(stage.kind==="solo")add("solo",bar,"Spotlight · "+(autoSolo===null?"selected voice":voiceName(autoSolo)));
   if(stage.kind==="fill"||stage.kind==="breakfill")add("fill",bar,stage.name);
   add("synth",bar,stage.name+" · gradual faders");
  }
  const e=stage.events?.[age];if(!e)continue;
  if(e.tempo!==undefined&&!tempoLocked)add("tempo",bar,"Gradual target "+Math.round(referenceBpm*e.tempo)+" BPM");
  if(e.rhythm!==undefined)add("rhythm",bar,presets[e.rhythm].name);
  if(e.bass!==undefined&&bassChoice!==1)add("basspattern",bar,bassPatterns[e.bass].name);
  if(e.melody!==undefined&&melodyChoice!==0)add("melodypattern",bar,melodicPatterns[e.melody].name);
  if(e.arp!==undefined&&arpChoice!==0)add("arppattern",bar,arpPatterns[e.arp].name);
 }
 return out.sort((a,b)=>a.bar-b.bar).slice(0,12);
}
function variantPattern(base,level,seed){
 const out=base.map(row=>row.slice());if(level===1||!base.some(row=>row.some(Boolean)))return out;
 const extras=[4,5,6,7,8,9,10,11];
 for(let n=0;n<extras.length;n++){
   const i=extras[n],hits=(level>=4?2:1)+(level===5&&i>=8?1:0);
   if(((n+seed)%4)>=level-1&&level<5)continue;
   for(let z=0;z<hits;z++){
     const step=(n*3+z*5+seed+(level===2?7:0))%16;out[i][step]=true;
   }
 }
 if(level>=3&&out[0].some(Boolean))out[0][(seed+10)%16]=true;
 if(level>=4){out[2][12+(seed%3)]=true;out[3][7]=true}
 if(level===5){out[2][14]=true;out[5][15]=true}
 return out;
}
function autoRhythmPattern(base,level,seed){
 const out=base.map(row=>row.slice()),rows=[4,5,6,8,9,10,11];
 for(let j=0;j<Math.min(3,Math.ceil(level/2));j++){
   const row=out[rows[(seed+j*3)%rows.length]],direction=(seed+j)%2?1:-1,start=(seed*3+j*5)%16;
   for(let k=0;k<16;k++){
     const at=(start+k)%16,to=(at+direction+16)%16;
     if(at%4!==0&&to%4!==0&&row[at]&&!row[to]){row[at]=false;row[to]=true;break}
   }
 }
 return out;
}
function refreshPlayback(redraw=true){
 const seed=(activePreset*3+Math.max(0,barNumber-1))%16;
 playedPattern=variantPattern(pattern,Math.max(variation,autoEnabled?autoVariant:1),seed);
 if(autoEnabled)playedPattern=autoRhythmPattern(playedPattern,autoVariant,seed);
 if(redraw&&cells.length)renderSteps();
}
function autoAllowed(i){
 if(!autoPerforming()||heldS[i])return true;
 if(autoSolo!==null)return i===autoSolo;
 if(autoMute.includes(i))return false;
 if(autoDrop&&voices[i].low)return false;
 if(i===0||i===2||i===3||i===5||performance01.on&&isBassVoice(i))return true;
 const threshold=[0,.71,0,0,.47,0,.68,.75,.43,.78,.59,.91,.65,.8,.88,.78][i];
 return autoLayers>=threshold;
}
function drawHeader(){
  const select=$("presetSelect");select.innerHTML="";
  const groups=[["House / techno",[0,7,8,9,10,11,17]],["Disco / soul / funk",[1,2,3,15]],["Hip hop / breaks / dub",[5,6,14,18]],["Electro / experimental / ambient",[4,12,13,16,19]],["Afrobeat / Latin",[20,21,22]],["Ballads",[23,24,25]]];
  for(const [genre,ids] of groups){const group=document.createElement("optgroup");group.label=genre;ids.forEach(i=>{let op=document.createElement("option");op.value=i;op.textContent=presets[i].name;group.append(op)});select.append(group)}
  select.value=selected;updatePresetDetails();
  const bassSelect=$("bassSelect");
  bassSelect.innerHTML="";
  bassPatterns.forEach((b,i)=>{const opt=document.createElement("option");opt.value=i;opt.textContent=b.name;bassSelect.append(opt)});
  bassSelect.value=bassChoice;
 const root=$("bassRoot");root.innerHTML="";
 noteNames.forEach((name,i)=>{const option=document.createElement("option");option.value=i;option.textContent=name;root.append(option)});root.value=bassRoot;
 const pitch=$("bassPitch");pitch.innerHTML="";
 for(let n=-12;n<=24;n++){const option=document.createElement("option");option.value=n;option.textContent=noteNames[(n%12+12)%12]+(2+Math.floor(n/12));pitch.append(option)}pitch.value=0;
 const melodicSelect=$("melodySelect");melodicSelect.innerHTML="";
 melodicPatterns.forEach((m,i)=>{const option=document.createElement("option");option.value=i;option.textContent=m.name+(i?" · "+m.bars.length+" bars":"");melodicSelect.append(option)});melodicSelect.value=melodyChoice;
 const arpSelect=$("arpSelect");arpPatterns.forEach((pattern,i)=>{const opt=document.createElement("option");opt.value=i;opt.textContent=pattern.name;arpSelect.append(opt)});arpSelect.value=arpChoice;
 const arpRootSelect=$("arpRoot");noteNames.forEach((name,i)=>{const opt=document.createElement("option");opt.value=i;opt.textContent=name;arpRootSelect.append(opt)});arpRootSelect.value=arpRoot;
 const melodyRootSelect=$("melodyRoot");melodyRootSelect.innerHTML="";
 noteNames.forEach((name,i)=>{const option=document.createElement("option");option.value=i;option.textContent=name;melodyRootSelect.append(option)});melodyRootSelect.value=melodyRoot;
  const bank=$("bankGrid");bank.innerHTML="";
  presets.forEach((p,i)=>{
   const button=document.createElement("button");button.className="bank-item";button.dataset.preset=i;button.setAttribute("aria-pressed",String(i===selected));
   button.innerHTML="<strong>"+p.name+"</strong><small>"+p.genre+"</small><span class='bank-bpm'>"+p.bpm+" BPM</span>";
   button.addEventListener("click",()=>{bankPreview=i;choosePreset(i);renderBank()});bank.append(button)
  });
  renderBank();
}
function renderBank(){
  $("bankGrid").querySelectorAll(".bank-item").forEach(b=>{
   const i=Number(b.dataset.preset);b.setAttribute("aria-pressed",String(i===selected));b.classList.toggle("queued",queuedPreset===i);b.classList.toggle("keyboard-preview",bankPreview===i&&$("patternBank").open);
  });
  const current=queuedPreset!==null?presets[queuedPreset].name+" · next bar":presets[activePreset].name+" · active";
  $("bankQueue").textContent=$("patternBank").open&&bankPreview!==null&&bankPreview!==selected?"Browse: "+presets[bankPreview].name+" · Enter to select | "+current:current;
  $("rhythmPicker").querySelector("span").textContent=presets[selected].name+(queuedPreset!==null?" · queued":"");
  renderBassBank();
}
function updatePresetDetails(){
  const p=presets[selected];$("presetSelect").value=selected;$("genre").textContent=p.genre;$("description").textContent=p.desc;$("nativeBpm").textContent=p.bpm+" BPM";
}
function applyPreset(i,automatic=false){
  activePreset=i; resetDrums(false,true); queuedPreset=null;
  if(!keepTempo&&!tempoLocked){if(automatic&&performance01.on)performance01.tempoTarget=presets[i].bpm;else setReferenceTempo(presets[i].bpm)}
  if(bassChoice===0)applyBass(0,false);
  refreshPlayback();renderBank();
}
function choosePreset(i){
  selected=(i+presets.length)%presets.length;updatePresetDetails();
  if(running){queuedPreset=selected===activePreset?null:selected;updateEventStatus()}else{applyPreset(selected);updateEventStatus()} renderBank()
}
let rows=[],gridVoiceRows=[],cells=[],headCells=[],liveRows=[];
function setVoiceLevel(i,percent){
 const value=Math.max(0,Math.min(100,Math.round(Number(percent))));if(!Number.isFinite(value))return;
 levels[i]=value/100;
 for(const r of gridVoiceRows[i]||[])r.level.value=value;
 if(liveRows[i]){const el=liveRows[i].level;el.textContent="VOL. "+value+"%";el.setAttribute("aria-valuenow",String(value));el.setAttribute("aria-valuetext",value+" percent")}
 if(voiceControlKey[i]){$("vol"+voiceControlKey[i]).value=value;$("volValue"+voiceControlKey[i]).textContent="VOL. "+value+"%"}
 if(i===BASS){$("bassVolume").value=value;$("bassVolumeValue").textContent="VOL. "+value+"%"}
 if(i===MELODY){$("melodyVolume").value=value;$("melodyVolumeValue").textContent="VOL. "+value+"%"}
 if(i===ARP){$("arpVolume").value=value;$("arpVolumeValue").textContent="VOL. "+value+"%"}
 if(ctx)smooth(channels[i].gain,effectiveBlocked(i)?0:performanceGain(i));
 if(performance01.on&&running)updatePerformanceDisplay();
}
function bindVolumeDrag(el,i,native=false){
 let drag=null;
 el.addEventListener("pointerdown",e=>{
  if(native&&e.pointerType!=="mouse")return;
  if(e.button!==undefined&&e.button!==0)return;
  e.preventDefault();el.focus?.();el.setPointerCapture?.(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:levels[i]*100};
 });
 el.addEventListener("pointermove",e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=drag.y-e.clientY;
  setVoiceLevel(i,drag.start+(dx+dy)*.65);
 });
 const finish=e=>{if(drag&&drag.id===e.pointerId){drag=null;el.releasePointerCapture?.(e.pointerId)}};
 el.addEventListener("pointerup",finish);el.addEventListener("pointercancel",finish);el.addEventListener("lostpointercapture",()=>{drag=null});
 if(native)el.addEventListener("input",e=>setVoiceLevel(i,e.target.value));
 else el.addEventListener("keydown",e=>{
  if(["ArrowUp","ArrowRight","ArrowDown","ArrowLeft","Home","End"].includes(e.key)){
   e.preventDefault();e.stopPropagation();
   setVoiceLevel(i,e.key==="Home"?0:e.key==="End"?100:levels[i]*100+(e.key==="ArrowUp"||e.key==="ArrowRight"?1:-1)*(e.shiftKey?5:1));
  }
 });
}
// Track the path of the gesture, not just its endpoint. HOLD allows the
// whole starting bank; ordinary timed gestures remain on their starting row.
function swipeEntry(x1,y1,x2,y2,rect,padding=0){
 let from=0,to=1;
 for(const [start,end,min,max] of [[x1,x2,rect.left,rect.right],[y1,y2,rect.top-padding,rect.bottom+padding]]){
  const d=end-start;
  if(!d){if(start<min||start>max)return null;continue}
  const a=(min-start)/d,b=(max-start)/d;
  from=Math.max(from,Math.min(a,b));to=Math.min(to,Math.max(a,b));
  if(from>to)return null;
 }
 return from;
}
function bindLiveMSSwipe(root){
 const gestures=new Map();
 const hit=(g,i)=>{if(g.free||!g.visited.has(i)){g.visited.add(i);toggleMS(i,g.type)}};
 const movePoint=(g,x,y)=>{
  if(!Number.isFinite(x)||!Number.isFinite(y))return;
  // In free HOLD mode, each entry toggles once. A pad can be toggled again
  // by leaving and returning, but standing on it never retriggers it.
  const crossed=g.candidates.map(c=>({...c,t:swipeEntry(g.x,g.y,x,y,c.rect,g.free?0:7)}))
   .filter(c=>c.t!==null&&(g.free?!g.inside.has(c.i):!g.visited.has(c.i)))
   .sort((a,b)=>a.t-b.t);
  crossed.forEach(c=>hit(g,c.i));
  if(g.free)g.inside=new Set(g.candidates.filter(c=>x>=c.rect.left&&x<=c.rect.right&&y>=c.rect.top&&y<=c.rect.bottom).map(c=>c.i));
  g.x=x;g.y=y;
 };
 const move=e=>{
  const g=gestures.get(e.pointerId);if(!g)return;
  // Coalesced events preserve bends in a fast swiping gesture, when available.
  const points=e.getCoalescedEvents?.()||[];
  for(const p of points)movePoint(g,p.clientX,p.clientY);
  movePoint(g,e.clientX,e.clientY);
 };
 root.addEventListener("pointerdown",e=>{
  const button=e.target.closest?.(".live-ms-swipe");
  if(!button||!root.contains(button)||(e.button!==undefined&&e.button!==0))return;
  e.preventDefault();
  const i=Number(button.dataset.voiceIndex),type=button.dataset.msType,origin=button.getBoundingClientRect(),free=holdMode[type];
  const candidates=liveRows.map((r,i)=>({i,rect:r[type].getBoundingClientRect()})).filter(c=>free||Math.abs(c.rect.top-origin.top)<4);
  const g={type,free,x:e.clientX,y:e.clientY,candidates,visited:new Set(),inside:new Set([i])};
  gestures.set(e.pointerId,g);root.setPointerCapture?.(e.pointerId);hit(g,i);
 });
 root.addEventListener("pointermove",move);
 root.addEventListener("pointerup",e=>{if(gestures.has(e.pointerId)){move(e);gestures.delete(e.pointerId);if(root.hasPointerCapture?.(e.pointerId))root.releasePointerCapture(e.pointerId)}});
 root.addEventListener("pointercancel",e=>gestures.delete(e.pointerId));
 root.addEventListener("lostpointercapture",e=>gestures.delete(e.pointerId));
}
function buildLivePads(){
 const root=$("liveVoicePads"),soloRoot=$("soloPads"),muteRoot=$("mutePads");root.innerHTML="";soloRoot.innerHTML="";muteRoot.innerHTML="";liveRows=[];
 const grids={};
 for(const [type,bank] of [["solo",soloRoot],["mute",muteRoot]]){
  const bassGrid=document.createElement("div");bassGrid.className="bass-ms-grid";bassGrid.setAttribute("role","group");bassGrid.setAttribute("aria-label","Synth "+type+" controls");
  const arpGrid=document.createElement("div");arpGrid.className="bass-ms-grid arp-ms-grid";arpGrid.setAttribute("role","group");arpGrid.setAttribute("aria-label","Arp "+type+" controls");
  const drums=document.createElement("div");drums.className="drum-ms-grid";drums.setAttribute("role","group");drums.setAttribute("aria-label","Drum "+type+" pads");
  const synthGroups=document.createElement("div");synthGroups.className="synth-ms-groups";
  for(const [title,grid] of [["BASS",bassGrid],["ARP",arpGrid]]){const section=document.createElement("div");section.className="synth-ms-group";const label=document.createElement("h3");label.textContent=title;section.append(label,grid);synthGroups.append(section)}
  bank.append(synthGroups,drums);grids[type]={bassGrid,arpGrid,drums};
 }
 function appendMSPad(type,i,button){
  const {bassGrid,arpGrid,drums}=grids[type];
  if(!isBassVoice(i)){drums.append(button);return}
  const card=document.createElement("div");card.className="bass-ms-card";card.style.setProperty("--voice",voices[i].color);
  const control=document.createElement("button");control.type="button";control.id=type+"ModeBass"+i;control.className="bass-ms-mode";control.setAttribute("aria-label",voiceName(i)+" "+type+" timing control");
  control.addEventListener("click",()=>toggleMSMode(type,i));
  card.append(button,control);(i===ARP?arpGrid:bassGrid).append(card);
 }
 voices.forEach((voice,i)=>{
  const row=document.createElement("div");row.className="voice-volume-card";row.style.setProperty("--voice",voice.color);
  const aud=document.createElement("button");aud.className="live-voice-name";aud.textContent=voiceName(i);aud.title="Audition "+voiceName(i);aud.addEventListener("click",()=>auditionVoice(i));
  const level=document.createElement("button");level.className="live-volume";level.setAttribute("role","slider");level.setAttribute("aria-label",voiceName(i)+" volume");level.setAttribute("aria-valuemin","0");level.setAttribute("aria-valuemax","100");level.title="Click and drag up/right for louder, down/left for quieter";
  const makeSwipeButton=type=>{
   const button=document.createElement("button");button.className=type+" live-ms-swipe";button.textContent=voiceName(i);button.style.setProperty("--voice",voice.color);
   button.dataset.voiceIndex=String(i);button.dataset.msType=type;
   button.setAttribute("aria-label",type[0].toUpperCase()+type.slice(1)+" "+voiceName(i));
   // Physical pointers are handled on pointerdown, before a swipe starts.
   // Keyboard and assistive-technology clicks still activate the button.
   button.addEventListener("click",e=>{if(!e||e.detail===0)toggleMS(i,type)});
   button.addEventListener("contextmenu",e=>{e.preventDefault();e.stopPropagation();window.jimmyWindows?.editVoice(i)});
   return button;
  };
  const mute=makeSwipeButton("mute"),solo=makeSwipeButton("solo");
  const mixButtons=document.createElement("div");mixButtons.className="mixer-ms-buttons";
  const makeMixerButton=type=>{
   const button=document.createElement("button");button.type="button";button.id="mix"+(type==="solo"?"Solo":"Mute")+i;button.className=type+" mixer-ms-button";button.textContent=type.toUpperCase();
   button.setAttribute("aria-label","Mixer "+type+" "+voiceName(i));button.setAttribute("aria-pressed","false");
   if(i===0)button.setAttribute("aria-keyshortcuts",type==="solo"?"3":"2");
   button.addEventListener("click",()=>toggleMS(i,type));
   button.addEventListener("contextmenu",e=>{e.preventDefault();e.stopPropagation();window.jimmyWindows?.editVoice(i)});
   return button;
  };
  const mixSolo=makeMixerButton("solo"),mixMute=makeMixerButton("mute");mixButtons.append(mixSolo,mixMute);
  const autoLevel=document.createElement("output");autoLevel.className="p01-mixer-level";autoLevel.hidden=true;
  row.append(aud,level,mixButtons,autoLevel);root.append(row);addVoiceMixerFilters(row,i);appendMSPad("solo",i,solo);appendMSPad("mute",i,mute);liveRows.push({row,aud,level,mute,solo,autoLevel,mix:{row,mute:mixMute,solo:mixSolo}});
  bindVolumeDrag(level,i);
 });
 const faders=document.createElement("div");faders.id="p01LiveFaders";faders.className="p01-live-faders";faders.hidden=true;
 for(const i of synthIds){
  const card=document.createElement("div"),label=document.createElement("label"),output=document.createElement("output"),input=document.createElement("input");
  input.type="range";input.min=0;input.max=100;input.id="p01LiveFader"+i;input.value=Math.round(levels[i]*100);
  label.htmlFor=input.id;label.textContent=voiceName(i);output.id="p01LiveFaderValue"+i;label.append(output);
  card.append(label,input);faders.append(card);bindVolumeDrag(input,i,true);
 }
 root.before(faders);
 bindLiveMSSwipe(soloRoot);bindLiveMSSwipe(muteRoot);
 voices.forEach((_,i)=>setVoiceLevel(i,levels[i]*100));updateMS();
}
function buildGrid(barsPerRow=4){
 const seq=$("sequencer");seq.replaceChildren();seq.dataset.bars=String(barsPerRow);
 rows=[];gridVoiceRows=voices.map(()=>[]);cells=voices.map(()=>Array(SEQ_STEPS));headCells=Array(SEQ_STEPS);
 for(let start=0;start<SEQ_BARS;start+=barsPerRow){
  const end=Math.min(SEQ_BARS,start+barsPerRow),block=document.createElement("div");block.className="sequence-block";block.style.setProperty("--steps",String((end-start)*16));
  const barHeader=document.createElement("div");barHeader.className="grid-row grid-bars";
  const barLabel=document.createElement("span");barLabel.className="track-heading";barLabel.textContent="BARS";barHeader.append(barLabel);
  for(let b=start;b<end;b++){const label=document.createElement("span");label.className="bar-heading";label.textContent="BAR "+(b+1);barHeader.append(label)}
  block.append(barHeader);
  const header=document.createElement("div");header.className="grid-row grid-head";
  const th=document.createElement("div");th.className="track-heading";th.innerHTML="<span>VOICE</span><span>LVL&nbsp; / &nbsp;M &nbsp; S</span>";header.append(th);
  for(let s=start*16;s<end*16;s++){const c=document.createElement("span");c.textContent=(s%4===0)?String(s%16/4+1):"·";if(s%4===0)c.classList.add("beat-start");if(s%16===0)c.classList.add("bar-start");header.append(c);headCells[s]=c}
  block.append(header);
  voices.forEach((voice,i)=>{
    const row=document.createElement("div");row.className="grid-row"+(isBassVoice(i)?" bassline-row"+(i===MELODY?" melodic-row":""):"");row.style.setProperty("--voice",voice.color);
    const label=document.createElement("div");label.className="track-label";
    const name=voiceName(i);
    const aud=document.createElement("button");aud.className="audition";aud.textContent=name;aud.title="Audition "+name;aud.addEventListener("click",()=>auditionVoice(i));
    const level=document.createElement("input");level.className="track-level";level.type="range";level.min=0;level.max=100;level.value=Math.round(levels[i]*100);level.setAttribute("aria-label",name+" volume");level.title=name+" volume";bindVolumeDrag(level,i,true);
    const mute=document.createElement("button");mute.className="mute";mute.textContent="M";mute.setAttribute("aria-label","Mute "+name);mute.setAttribute("aria-pressed","false");mute.addEventListener("click",()=>toggleMS(i,"mute"));
    const solo=document.createElement("button");solo.className="solo";solo.textContent="S";solo.setAttribute("aria-label","Solo "+name);solo.setAttribute("aria-pressed","false");solo.addEventListener("click",()=>toggleMS(i,"solo"));
    const meter=document.createElement("span");meter.className="seq-hit-meter";meter.dataset.level="0";meter.setAttribute("aria-label",name+" note hit");meter.title="Lights on when the instrument is triggered";
    label.append(meter,aud,level,mute,solo);row.append(label);
    const entry={row,mute,solo,aud,level,meter};gridVoiceRows[i].push(entry);if(start===0)rows[i]=entry;
    for(let s=start*16;s<end*16;s++){
      const cell=document.createElement("button"),b=Math.floor(s/16),step=s%16;
      cell.className="grid-step"+(step===0?" bar-start":step%4===0?" beat-start":"");
      cell.setAttribute("aria-label",stepLabel(i,s));cell.setAttribute("aria-pressed","false");
      cell.addEventListener("click",e=>{
        const notes=sequenceRow(i,b);
        if(i===BASS)notes[step]=bassPitchEdit?(notes[step]===bassPaintNote?null:bassPaintNote):e.shiftKey?mod((notes[step]??-1)+1,12):notes[step]===null?0:null;
        else if(i===MELODY||i===ARP)notes[step]=e.shiftKey?mod((notes[step]??-1)+1,24):notes[step]===null?7:null;
        else notes[step]=!notes[step];
        refreshPlayback();
      });
      if(isBassVoice(i)){
        cell.title="Tap to toggle; Shift-click / right-click to change pitch";
        cell.addEventListener("contextmenu",e=>{e.preventDefault();const notes=sequenceRow(i,b);notes[step]=mod((notes[step]??-1)+1,i===BASS?12:24);renderStep(i,s)});
      }
      row.append(cell);cells[i][s]=cell;
    }
    block.append(row);
  });
  seq.append(block);
 }
 renderSteps();performance01.gridKey="";syncSequenceRows();
 if(currentGridStep>=0){headCells[currentGridStep].classList.add("head-play");cells.forEach(row=>row[currentGridStep].classList.add("playhead"))}
}
$("seqShowMuted").onclick=()=>{
 showMutedSequence=!showMutedSequence;$("seqShowMuted").setAttribute("aria-pressed",String(showMutedSequence));
 $("seqShowMuted").textContent=showMutedSequence?"HIDE MUTED":"SHOW MUTED";syncSequenceRows();
};
document.querySelectorAll(".sequence-view button").forEach(btn=>btn.onclick=()=>{
 const view=Number(btn.dataset.bars);
 if(Number($("sequencer").dataset.bars)===view)return;
 document.querySelectorAll(".sequence-view button").forEach(b=>b.setAttribute("aria-pressed",String(b===btn)));
 buildGrid(view);updateMS(null,false);updateEventStatus();
});
function renderStep(i,s){
 const b=Math.floor(s/16),step=s%16,row=sequenceRow(i,b),on=isBassVoice(i)?row[step]!==null:row[step];
 const cell=cells[i][s];cell.classList.toggle("active",on);cell.setAttribute("aria-pressed",String(on));
 if(isBassVoice(i))cell.dataset.note=on?noteNames[mod(row[step]+noteRoot(i),12)]:"";
 else {const v=b===drumPhraseIndex?(playedPattern?.[i]?.[step]??on):on;cell.classList.toggle("variant-added",v&&!on);cell.classList.toggle("variant-omitted",on&&!v)}
}
function renderSteps(){for(let i=0;i<voices.length;i++)for(let s=0;s<SEQ_STEPS;s++)renderStep(i,s)}
function updateHoldControls(){
 for(const type of ["solo","mute"]){
  const btn=$(type+"Hold");btn.setAttribute("aria-pressed",String(holdMode[type]));
  btn.textContent="HOLD · "+(holdMode[type]?"ON":"OFF");
 }
 $("clearHolds").disabled=!(heldS.some(Boolean)||heldM.some(Boolean)||holdMode.solo||holdMode.mute);
}
function updateMS(atTime=null,applyAudio=true){
  const anySolo=anyManualSolo();
  voices.forEach((_,i)=>{
    const m=queuedM[i]+Number(barM[i]),so=queuedS[i]+Number(barS[i]),latchedMute=muted[i]&&!(i===0&&startupKickMute&&performance01.on&&running);
    for(const r of [...gridVoiceRows[i],liveRows[i],liveRows[i]?.mix].filter(Boolean)){
     r.mute.setAttribute("aria-pressed",String(heldM[i]||latchedMute||m>0));r.solo.setAttribute("aria-pressed",String(heldS[i]||soloed[i]||so>0));
     if(r===liveRows[i]){
      r.mute.textContent=voiceName(i);r.solo.textContent=voiceName(i);
      r.mute.dataset.count=m&&!heldM[i]?String(m):"";r.solo.dataset.count=so&&!heldS[i]?String(so):"";
      r.mute.title="Mute "+voiceName(i)+(heldM[i]||muted[i]?" · Tap to unmute":"")+" · Right-click for sound design";
      r.solo.title="Solo "+voiceName(i)+(heldS[i]?" · Held until tapped again":"")+" · Right-click for sound design";
     }else if(r===liveRows[i]?.mix){
      r.mute.textContent=heldM[i]?"MUTE ∞":m?"MUTE · "+m:"MUTE";
      r.solo.textContent=heldS[i]?"SOLO ∞":so?"SOLO · "+so:"SOLO";
      r.mute.title="Mute "+voiceName(i)+(heldM[i]?" · Held until tapped again":" · Follows M/S timing and HOLD")+(i===0?" · Key 2":"");
      r.solo.title="Solo "+voiceName(i)+(heldS[i]?" · Held until tapped again":" · Follows M/S timing and HOLD")+(i===0?" · Key 3":"");
     }else{r.mute.textContent=heldM[i]?"M∞":m?"M"+m:"M";r.solo.textContent=heldS[i]?"S∞":so?"S"+so:"S"}
     r.mute.classList.toggle("held",heldM[i]);r.solo.classList.toggle("held",heldS[i]);
     r.mute.classList.toggle("timed",m>0&&!heldM[i]);r.solo.classList.toggle("timed",so>0&&!heldS[i]);
     r.mute.classList.toggle("armed",queuedM[i]>0&&!barM[i]&&!heldM[i]);r.solo.classList.toggle("armed",queuedS[i]>0&&!barS[i]&&!heldS[i]);
     r.row.classList.toggle("muted",!voiceEnabled(i)||manualMuted(i));r.row.classList.toggle("solo-muted",anySolo&&!soloSelected(i));
    }
    if(ctx&&applyAudio){
      const blocked=effectiveBlocked(i,barM,barS,anySolo),val=blocked?0:performanceGain(i);
      const gains=[[channels[i].gain,val]];
      if(i===0)gains.push([kickLayerGate.gain,blocked?0:1]);
      for(const [gain,value] of gains){
       if(atTime!==null){gain.cancelScheduledValues(atTime);gain.setTargetAtTime(value,atTime,.007)}
       else {gain.cancelScheduledValues(ctx.currentTime);smooth(gain,value,.006)}
      }
    }
  });
  updateQuickSolos();
  updateHoldControls();
}
function applyMSAudioSnapshot(m,s,time){
 if(!ctx)return;const anySolo=anyManualSolo(s);
 voices.forEach((_,i)=>{
  const gain=channels[i].gain,blocked=effectiveBlocked(i,m,s,anySolo);
  gain.cancelScheduledValues(time);gain.setTargetAtTime(blocked?0:performanceGain(i),time,.006);
  if(i===0){kickLayerGate.gain.cancelScheduledValues(time);kickLayerGate.gain.setTargetAtTime(blocked?0:1,time,.006)}
 })
}
function clearVoiceMS(i,type){
 const [held,latch,queue,active,previous]=type==="mute"?[heldM,muted,queuedM,barM,previousBarM]:[heldS,soloed,queuedS,barS,previousBarS];
 held[i]=false;latch[i]=false;queue[i]=0;active[i]=false;previous[i]=false;
}
function updateImmediateMS(){
 const timing=tapTiming();
 if(timing.ahead&&timing.heard&&ctx){
  updateMS(null,false);applyMSAudioSnapshot(previousBarM,previousBarS,ctx.currentTime);
  applyMSAudioSnapshot(barM,barS,Math.max(ctx.currentTime,scheduledBarStart));
 }else updateMS();
}
function toggleHoldMode(type){holdMode[type]=!holdMode[type];updateHoldControls()}
function clearHolds(){
 if(running&&soloActive())soloOccurred=true;
 heldM.fill(false);heldS.fill(false);holdMode.mute=holdMode.solo=false;
 updateImmediateMS();updateEventStatus();
}
function toggleMS(i,type){
 if(running&&soloActive())soloOccurred=true;
 if(i===0&&startupKickMute&&performance01.on&&running){startupKickMute=false;muted[0]=false}
 else if(i===0)startupKickMute=false;
 // The startup kick mute is latched, not a timed mute. First tap clears it.
 if(i===0&&type==="mute"&&muted[0]&&msIsTimed(type,i)&&!holdMode.mute){clearVoiceMS(0,"mute");updateImmediateMS();updateEventStatus();return}
 const held=type==="mute"?heldM:heldS,otherType=type==="mute"?"solo":"mute",otherHeld=type==="mute"?heldS:heldM;
 if(held[i]||holdMode[type]){
   const wasHeld=held[i];clearVoiceMS(i,type);
   if(!wasHeld){clearVoiceMS(i,otherType);held[i]=true}
   updateImmediateMS();if(running&&soloActive())soloOccurred=true;updateEventStatus();return;
 }
 if(otherHeld[i])clearVoiceMS(i,otherType);
 if(msIsTimed(type,i)){
   const otherLatch=type==="mute"?soloed:muted;otherLatch[i]=false;
   const q=type==="mute"?queuedM:queuedS,a=type==="mute"?barM:barS;
   const otherQ=type==="mute"?queuedS:queuedM,otherA=type==="mute"?barS:barM;
   const timing=tapTiming();
   if(timing.now){
     if(a[i])q[i]=Math.min(32,q[i]+1);
     else{a[i]=true;otherA[i]=false;otherQ[i]=0;if(timing.late&&!timing.ahead)q[i]=Math.max(q[i],1)}
     if(timing.ahead&&timing.heard){
       const previous=type==="mute"?previousBarM:previousBarS,otherPrevious=type==="mute"?previousBarS:previousBarM;
       previous[i]=true;otherPrevious[i]=false;
       updateMS(null,false);if(ctx){applyMSAudioSnapshot(previousBarM,previousBarS,ctx.currentTime);applyMSAudioSnapshot(barM,barS,Math.max(ctx.currentTime,scheduledBarStart))}
     }else updateMS(timing.ahead?scheduledBarStart:null);
   }else{q[i]=Math.min(32,q[i]+1);otherQ[i]=0;updateMS(null,false)}
 }else{
   const latch=type==="mute"?muted:soloed;latch[i]=!latch[i];
   if(latch[i])clearVoiceMS(i,otherType);
   updateImmediateMS();
 }
 if(running&&soloActive())soloOccurred=true;
 updateEventStatus();
}
// Quick solos share the existing solo timing, hold, and clear controls.
const quickPercVoices=[4,5,6,8,9,10,11,12];
let quickSoloLatch=true;
$("topSoloLatch").addEventListener("click",()=>{quickSoloLatch=!quickSoloLatch;const b=$("topSoloLatch");b.setAttribute("aria-pressed",String(quickSoloLatch));b.textContent=quickSoloLatch?"LATCH ON":"LATCH OFF"});
function updateQuickSolos(){
 document.querySelectorAll("[data-quick-solo]").forEach(button=>{
  const ids=button.dataset.quickSolo==="perc"?quickPercVoices:[Number(button.dataset.quickSolo)];
  button.setAttribute("aria-pressed",String(ids.some(i=>soloSelected(i)||queuedS[i]>0)));
 });
}
document.querySelectorAll("[data-quick-solo]").forEach(button=>button.addEventListener("click",()=>{
 const ids=button.dataset.quickSolo==="perc"?quickPercVoices:[Number(button.dataset.quickSolo)];
 // Apply a group action consistently if some members were already soloed.
 const selected=ids.filter(i=>soloSelected(i)||queuedS[i]>0);
 const targets=selected.length>0&&selected.length<ids.length?ids.filter(i=>!selected.includes(i)):ids;
 for(const i of targets){
  const oldHold=holdMode.solo;
  if(quickSoloLatch)holdMode.solo=true;
  try{toggleMS(i,"solo")}finally{holdMode.solo=oldHold}
 }
 updateHoldControls();
}));
$("topClearSolos").addEventListener("click",()=>clearMSBank("solo"));
function clearMSBank(type){
 if(type==="mute")startupKickMute=false;
 if(type==="solo"&&running&&soloActive())soloOccurred=true;
 const clear=type==="mute"?[muted,heldM,queuedM,barM,previousBarM]:[soloed,heldS,queuedS,barS,previousBarS];
 for(const arr of clear)arr.fill(arr===queuedM||arr===queuedS?0:false);
 holdMode[type]=false;
 updateImmediateMS();updateEventStatus();
}
function clearMS(includeHolds=true){
 startupKickMute=false;
 if(running&&soloActive())soloOccurred=true;
 muted.fill(false);soloed.fill(false);queuedM.fill(0);queuedS.fill(0);barM.fill(false);barS.fill(false);previousBarM.fill(false);previousBarS.fill(false);
 if(includeHolds!==false){heldM.fill(false);heldS.fill(false);holdMode.mute=holdMode.solo=false}
 updateImmediateMS();updateEventStatus();
}
function msIsTimed(type,i){return isBassVoice(i)?timedBassMS[type][i]:timedMS[type]}
function updateMSMode(){
 for(const type of ["mute","solo"]){
  $(type+"Control").setAttribute("aria-pressed",String(timedMS[type]));
  $(type+"ModeDesc").textContent=timedMS[type]?"Timed · auto return":"Latched · tap again";
  $(type+"ModeHint").textContent="Timed: beats 1–3 rest of bar · beat 4 + next bar · tap to extend. HOLD overrides timing.";
  for(const i of [BASS,MELODY,ARP]){
   const control=$(type+"ModeBass"+i);if(!control)continue;
   const timed=msIsTimed(type,i);
   control.setAttribute("aria-pressed",String(timed));
   control.textContent=timed?"CONTROL · TIMED":"CONTROL · LATCHED";
   control.title=timed?"Auto return at bar end; tap to switch to latched":"Stays on until tapped again; tap to switch to timed";
  }
 }
}
function toggleMSMode(type,i=null){
 if(running&&soloActive())soloOccurred=true;
 const separate=isBassVoice(i);
 if(!separate&&type==="mute")startupKickMute=false;
 if(separate)timedBassMS[type][i]=!timedBassMS[type][i];else timedMS[type]=!timedMS[type];
 const [latch,queue,active,previous]=type==="mute"?[muted,queuedM,barM,previousBarM]:[soloed,queuedS,barS,previousBarS];
 const affected=separate?[i]:voices.map((_,j)=>j).filter(j=>!isBassVoice(j));
 for(const j of affected){latch[j]=false;queue[j]=0;active[j]=false;previous[j]=false}
 updateImmediateMS();updateMSMode();updateEventStatus();
}
function updateTempoLock(){
 $("tempoLock").setAttribute("aria-pressed",String(tempoLocked));$("tempoLock").textContent="TEMPO LOCK · "+(tempoLocked?"ON":"OFF");
 for(const id of ["bpm","bpmDown","bpmUp","tapTempo","halfTempo","rit","tempoQ","tempoW","tempoE","tempoR","tempoT","tempoY","tempoU","tempoS"])$(id).disabled=tempoLocked;
 updateTempoMode();
}
function toggleTempoLock(){
 if(!tempoLocked&&ritEndTick!==null){
  const actual=effectiveTempo(running?nextTickNumber():0)/(halfTempo?.5:1);clearRit();setReferenceTempo(actual);
 }
 tempoLocked=!tempoLocked;updateTempoLock();updateTempoFX(running?nextTickNumber():0);
}
function updateTempoMode(){
  $("tempoMode").setAttribute("aria-pressed",String(keepTempo));
  $("tempoModeLabel").textContent=keepTempo?"KEEP TEMPO":"PRESET TEMPO";
  $("tempoModeDesc").textContent=tempoLocked?"Tempo locked · rhythm changes keep BPM":keepTempo?"Changing rhythm preserves your BPM":"Use each rhythm’s original BPM";
}
function performanceFill(){return activeFill||(autoPerforming()?autoFill:0)}
function performanceBreak(fill){return isBreakFill(fill)||(!fill&&(breakActive||(autoPerforming()&&autoDrop)))}
function performanceBlocked(i,fill,brk){
 return effectiveBlocked(i)||(brk&&voices[i].low&&(!heldS[i]||breakActive||isBreakFill(activeFill)))||(!fill&&!autoAllowed(i));
}
function performanceKickAbsent(fill,brk){
 const kickPattern=fill?fillPatterns[fill][0]:(playedPattern||pattern)[0];
 return performanceBlocked(0,fill,brk)||(!levels[0]&&!(kickLayer.on&&kickLayer.volume))||!kickPattern.some(Boolean);
}
function p01WetRamp(key,target,enabled,time){
 const p=performance01;const targetKey=key+"Target";
 p[targetKey]=target;
 if(!enabled||!ctx){if(p.wetRamps)delete p.wetRamps[key];return target}
 const ramps=p.wetRamps||(p.wetRamps={}),t=Math.max(ctx.currentTime,time??ctx.currentTime);
 let r=ramps[key];
 const valueAt=(a,at)=>a.from+(a.target-a.from)*Math.max(0,Math.min(1,(at-a.start)/3.2));
 if(!r||r.target!==target){const from=r?valueAt(r,t):p[key];r=ramps[key]={from,target,start:t}}
 return valueAt(r,t);
}
function updatePerformanceFx(fill,brk,time=null){
 const enabled=performance01.on&&running,absent=enabled&&performanceKickAbsent(fill,brk);
 const tight=absent&&!p01UserHeld()?(autoStage===0?12:18):0,room=absent?1.6:reverbSize,target=absent&&!p01UserHeld()?Math.max(reverbAmount,.48):reverbAmount,amount=p01WetRamp("wet",target,enabled,time);
 const tightChanged=tight!==performance01.tight,changed=tightChanged||absent!==performance01.hall||room!==performance01.room||amount!==performance01.wet;
 performance01.tight=tight;performance01.hall=absent;performance01.room=room;performance01.wet=amount;
 if(ctx&&reverbNode&&(changed||appliedRoom!==room)){
  if(appliedRoom!==room){reverbNode.buffer=makeRoom(room);appliedRoom=room}
  const t=Math.max(ctx.currentTime,time??ctx.currentTime);reverbWet.gain.cancelScheduledValues(t);reverbWet.gain.setTargetAtTime(amount*.7,t,.045);
 }
 if(changed){
  $("reverbSize").value=String(room).replace(/^0\./,".");
  $("reverbAmountValue").textContent=absent?Math.round(amount*100)+"% · BASE "+Math.round(reverbAmount*100)+"%":Math.round(reverbAmount*100)+"%";
  $("performanceFxReadout").textContent=absent?"P01 · Medium hall "+Math.round(amount*100)+"% · global release capped at "+tight+"%":"Manual reverb & release";
  $("performanceFxReadout").classList.toggle("p01-effect-active",absent);
  $("releaseValue").textContent=releasePercent+"%"+(tight?" · AUTO ≤"+tight+"%":"");
  $("releaseOn").classList.toggle("p01-effect-active",!!tight);
  if(tightChanged)for(const i of drumVoiceIds)refreshDrumRelease(i);
 }
}
function updateP01AdditionalFx(time=null){
 const p=performance01,stage=p.on&&running?performanceStages[autoStage]:null;
 const releaseBases={bassRelease:bassNoteReleasePercent,bassRandom:bassReleaseRandom,melodyRelease:melodyBaseReleasePercent,melodyRandom:melodyReleaseVariation,arpRelease:arpRelease,arpRandom:arpReleaseRandom};
 for(const [key,base] of Object.entries(releaseBases)){const prop="synthRelease_"+key,target=p01UserHeld()?base:(stage?.synthRelease?.[key]??base);if(!Number.isFinite(p[prop]))p[prop]=base;synthReleaseLive[key]=p01WetRamp(prop,target,!!stage,time);p[prop]=synthReleaseLive[key]}
 for(const key of ["bass","arp"]){const prop=key+"EchoWet",target=p01UserHeld()?synthEchoBase[key]:Math.max(synthEchoBase[key],stage?.[key+"Echo"]||0);if(!Number.isFinite(p[prop]))p[prop]=0;const value=p01WetRamp(prop,target,!!stage,time);p[prop]=value;const node=synthEchoNodes?.[key];if(node&&ctx){const at=Math.max(ctx.currentTime,time??ctx.currentTime);node.wet.gain.setTargetAtTime(value*.65,at,.06);node.delay.delayTime.setTargetAtTime(Math.min(1.9,60/effectiveTempo(running?nextTickNumber():0)*node.beats),at,.08)}}
 for(const key of ["bass","arp"]){const prop=key+"VerbWet",target=p01UserHeld()?synthVerbBase[key]:Math.max(synthVerbBase[key],stage?.[key+"Verb"]||0);if(!Number.isFinite(p[prop]))p[prop]=0;const value=p01WetRamp(prop,target,!!stage,time);p[prop]=value;const node=synthVerbNodes?.[key];if(node&&ctx){const at=Math.max(ctx.currentTime,time??ctx.currentTime);node.wet.gain.setTargetAtTime(value*.55,at,.06)}}
 const delayTarget=stage?.delay&&!p01UserHeld()?Math.max(space,stage.delay):space,delayAmount=p01WetRamp("delayWet",delayTarget,!!stage,time);
 if(p.delayWet!==delayAmount){
  p.delayWet=delayAmount;
  if(ctx&&wet){const t=Math.max(ctx.currentTime,time??ctx.currentTime);wet.gain.cancelScheduledValues(t);wet.gain.setTargetAtTime(delayAmount*.65,t,.06)}
 }
 $("spaceValue").textContent=delayAmount>space?Math.round(delayAmount*100)+"% · BASE "+Math.round(space*100)+"%":Math.round(space*100)+"%";
 const targetSwing=p01UserHeld()?baseSwing:(stage?.swing??baseSwing);performance01.swingLive=swing;
 const nextSwing=p01WetRamp("swingLive",targetSwing,!!stage,time);
 swing=Number.isFinite(nextSwing)?nextSwing:targetSwing;performance01.swingTarget=targetSwing;
 if(!$("swing").matches(":active"))$("swing").value=Math.round(swing*100);
 $("swingValue").value=Math.round(swing*100)+"%";
 updateMasterFx(!!stage,time);
 const preset=stage?.compressor??null;
 if(p.compAuto!==preset){p.compAuto=preset;updateMultiband()}
 const tuneVoice=stage?.tune?.[0]??null,tuneOffset=stage?.tune?.[1]??0;
 if(tuneVoice!==p.tuneVoice||tuneOffset!==p.tuneOffset){const previous=p.tuneVoice;p.tuneVoice=tuneVoice;p.tuneOffset=tuneOffset;if(previous!==null)updateDrumVoiceControls(previous);if(tuneVoice!==null)updateDrumVoiceControls(tuneVoice)}
}
function performanceTick(step,time,fill,brk){
 if(!performance01.on)return;
 // Fade between stage targets, not the user's faders. Audio follows the actual gain.
 const progress=Math.min(1,Math.max(0,(autoAge-1+(step+1)/16)/Math.max(1,autoDuration)));
 const ease=(1-Math.cos(Math.PI*progress))/2;
 performance01.factors=performance01.from.map((v,i)=>v+(performance01.target[i]-v)*ease);
 for(const i of synthIds){
  const g=channels[i].gain,t=Math.max(ctx.currentTime,time);
  g.cancelScheduledValues(t);g.setTargetAtTime(effectiveBlocked(i)?0:performanceGain(i),t,.045);
 }
 updatePerformanceFx(fill,brk,time);updateP01AdditionalFx(time);
}
function performanceLevelText(i,fill,brk){
 if(performanceBlocked(i,fill,brk))return "MUTED";
 if(!noteRow(i).some(n=>n!==null))return "OFF";
 return Math.round(performanceGain(i)*100)+"%";
}
function paintPerformanceGrid(fill,brk){
 const key=performance01.on&&running?drumPhraseIndex+":"+fill+":"+brk:"off";
 if(key===performance01.gridKey)return;
 performance01.gridKey=key;
 document.querySelectorAll(".p01-fill-hit,.p01-fill-rest").forEach(c=>c.classList.remove("p01-fill-hit","p01-fill-rest"));
 if(!performance01.on||!running||!fill)return;
 for(let i=0;i<BASS;i++)for(let step=0;step<16;step++){
   const hit=i===SNAP?pattern[SNAP][step]:fillPatterns[fill][i][step],cell=cells[i][drumPhraseIndex*16+step];
   if(cell)cell.classList.toggle(hit?"p01-fill-hit":"p01-fill-rest",true);
 }
}
const p01ShortNames=["BD","SUB","SN","CLAP","RIM","CH","OH","TOM","BLIP","ZAP","PING","GLITCH","SNAP","BASS 1","BASS 2","ARP 1"];
function paintP01Monitor(fill=performanceFill(),brk=performanceBreak(fill)){
 const canvas=$("p01Grid");
 if(!performance01.on||!canvas||!canvas.clientWidth||!canvas.clientHeight)return;
 const width=canvas.clientWidth,height=canvas.clientHeight,dpr=Math.min(2,window.devicePixelRatio||1);
 if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){
  canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
 }
 const c=canvas.getContext("2d");if(!c)return;
 c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,width,height);
 const ids=visibleSequenceVoices(),labelW=width<450?93:158,top=13,rowH=(height-top)/Math.max(1,ids.length),stepW=(width-labelW)/64;
 const activeBar=running&&currentGridStep>=0?Math.floor(currentGridStep/16):drumPhraseIndex;
 const cycleStart=visibleBar?visibleBar-activeBar:Math.max(1,barNumber-drumPhraseIndex);
 const present=running&&currentGridStep>=0?currentGridStep:-1;
 const data=fill?fillPatterns[fill]:(playedPattern||pattern);
 c.font=(width<450?"9":"10")+"px system-ui";c.textBaseline="middle";
 for(let b=0;b<4;b++){
  const x=labelW+b*16*stepW;c.fillStyle=b===activeBar?"#294439":"#22302a";
  c.fillRect(x,0,stepW*16-1,top-2);
  c.fillStyle=b===activeBar?"#d5f7ad":"#a3bdac";c.textAlign="center";c.fillText("BAR "+(b+1),x+8*stepW,top/2);
 }
 for(let r=0;r<ids.length;r++){
  const i=ids[r],y=top+r*rowH,muted=false,voice=voices[i];
  c.textAlign="left";drawSequenceLed(c,3,y+rowH/2-4,8,seqMeterLevels[i],voice.color);c.fillStyle=voice.color;if(seqMeterLevels[i]){c.shadowColor=voice.color;c.shadowBlur=14;c.font="900 "+(width<450?"11":"13")+"px system-ui"}else c.font=(width<450?"9":"10")+"px system-ui";c.fillText(p01ShortNames[i],16,y+rowH/2);c.shadowBlur=0;
  for(let b=0;b<4;b++){
   const row=b===activeBar&&running?(isBassVoice(i)?noteRow(i):i===SNAP?pattern[SNAP]:data[i]):sequenceRow(i,b);
   const record=p01PlayedBars[b],played=running&&record?.bar===cycleStart+b?record.steps:null;
   for(let step=0;step<16;step++){
    const col=b*16+step,x=labelW+col*stepW,gap=stepW<5?.55:1.25;
    const arp=isBassVoice(i)&&arpSettings[i].mode!=="off";
    const predicted=isBassVoice(i)?(arp?row.some(v=>v!==null)&&(arpSettings[i].rate!==8||step%2===0):row[step]!==null):!!row[step];
    const history=played?.[step],fired=history?history[i]:false;
    const isCurrent=col===present;
    c.fillStyle=step%4===0?"#3c4b42":"#26352e";
    if(muted)c.fillStyle="#2e2e2a";
    c.fillRect(x,y+1,Math.max(.5,stepW-gap),Math.max(1,rowH-2));
    const hit=history?fired:predicted;
    if(hit){
     c.globalAlpha=history?(fired?(isCurrent?1:.20):.2):muted?.22:.30;
     c.fillStyle=b===activeBar&&fill&&!isBassVoice(i)?"#89dcd0":voice.color;
     c.fillRect(x,y+1,Math.max(.5,stepW-gap),Math.max(1,rowH-2));c.globalAlpha=1;
    }
    // A dim outline retains the programmed hit even when the voice is muted.
    if(history&&!fired&&predicted){c.fillStyle="#796553";c.fillRect(x,y+rowH-2,Math.max(.5,stepW-gap),1)}
   }
  }
 }
 if(present>=0){
  const x=labelW+present*stepW;c.strokeStyle="#ecffd5";c.lineWidth=1.1;
  c.strokeRect(x+.4,top+.5,Math.max(.6,stepW-.6),height-top-1);
 }
 const repeat=repeatDivision||repeatAudioDivision;
 $("p01GridRepeat").textContent=repeat?"1/"+repeat+" REPEAT · source grid":"";
 canvas.dataset.playhead=String(present);
 canvas.dataset.bar=String(visibleBar||0);
 canvas.dataset.fill=String(fill);
 canvas.dataset.muted=voices.filter((v,i)=>running?performanceBlocked(i,fill,brk):effectiveBlocked(i)).map(v=>v.name).join(",");
}
// Audio-clock scrolling timeline: future steps enter from the left, past notes leave on the right.
let p01TimelineFrame=0,p01TimelineGeometry=null,p01ViewSteps=desktopSync?32:16,p01Motion="moving";
try{const n=Number(localStorage.getItem("jimmy-grid-bars-v78"));if([8,16,32,64].includes(n))p01ViewSteps=n}catch{}
function setGridViewSteps(n,save=true){n=Number(n);if(![8,16,32,64].includes(n))return;p01ViewSteps=n;for(const b of document.querySelectorAll("[data-view-steps]"))b.setAttribute("aria-pressed",String(Number(b.dataset.viewSteps)===n));if(save)try{localStorage.setItem("jimmy-grid-bars-v78",String(n))}catch{}updateTimeline()}
const nowPositionChoices=["left","fromSixteenth","fromEighth","fromBeat","half","one","two","middle","beforeSixteenth","beforeEighth","beforeBeat","beforeHalf","beforeEnd"];
let p01NowPosition="middle";
try{const saved=localStorage.getItem("jimmy-now-position-v54");if(nowPositionChoices.includes(saved))p01NowPosition=saved}catch{}
function timelineNowX(width,labelWidth,stepWidth,choice){
 const gridStart=labelWidth,gridEnd=width-labelWidth;
 const endSteps={beforeSixteenth:1,beforeEighth:2,beforeBeat:4,beforeHalf:8,beforeEnd:16};
 const leftSteps={fromSixteenth:1,fromEighth:2,fromBeat:4,half:8,one:16,two:32};
 const x=choice in endSteps?gridEnd-endSteps[choice]*stepWidth:choice==="left"?gridStart+1:choice==="middle"?width/2:gridStart+(leftSteps[choice]??0)*stepWidth;
 return Math.max(gridStart+1,Math.min(gridEnd-1,x));
}
let p01PlayedSide="left";
function setTimelinePlayedSide(side,save=true){
 if(side!=="left"&&side!=="right")return;
 p01PlayedSide=side;for(const b of document.querySelectorAll("[data-played-side]"))b.setAttribute("aria-pressed",String(b.dataset.playedSide===side));
 if(save)try{localStorage.setItem("jimmy-played-side",side)}catch{}
 updateTimeline();
}
function setTimelineNowPosition(choice,save=true){
 if(!nowPositionChoices.includes(choice))return;
 p01NowPosition=choice;
 for(const b of document.querySelectorAll("[data-now-position]"))b.setAttribute("aria-pressed",String(b.dataset.nowPosition===choice));
 if(save)try{localStorage.setItem("jimmy-now-position-v54",choice)}catch{}
 updateTimeline();
}
function timelineRow(i,tick){
 const bar=Math.floor(tick/16)+1;
 if(i===BASS)return bassPhrase[mod(bar-bassPhraseStart,bassPhrase.length)];
 if(i===MELODY)return melodyPhrase[mod(bar-melodyPhraseStart,melodyPhrase.length)];
 if(i===ARP)return arpPhrase[mod(bar-arpPhraseStart,arpPhrase.length)];
 return drumPhrase[mod(bar-drumPhraseStart,4)][i];
}
function timelinePosition(time=sequenceAudioTime()){
 if(!running||!ctx||!p01TimelineHistory.size)return 0;
 let previous=null,first=null;
 for(const entry of p01TimelineHistory.values()){
  if(!first)first=entry;
  if(entry.time>time)break;
  previous=entry;
 }
 const point=previous||first;
 const fraction=(time-point.time)/Math.max(.01,point.duration);
 if(fraction<=1)return point.tick+Math.max(previous?0:-1,fraction);
 // A negative calibration may put the display slightly ahead of the short
 // audio scheduling horizon. Extrapolate the moving grid without inventing hits.
 let tick=point.tick+1,left=time-point.time-point.duration;
 const straight=point.duration/(point.tick%2===0?1+swing:1-swing);
 for(let k=0;k<64;k++){const d=straight*(tick%2===0?1+swing:1-swing);if(left<d)return tick+Math.max(0,left/d);left-=d;tick++}
 return tick;
}
function paintScrollingTimeline(){
 const canvas=$("p01Timeline");
 if(!performance01.on||canvas.closest("[hidden]")||!canvas.clientWidth||!canvas.clientHeight)return;
 if(!shouldPaintOnScreen(canvas))return;
 const w=canvas.clientWidth,ids=visibleSequenceVoices(),top=23,rowH=w<500?21:25;
 const desired=top+Math.max(1,ids.length)*rowH;
 if(canvas.style.height!==desired+"px")canvas.style.height=desired+"px";
 const h=canvas.clientHeight,dpr=Math.min(lowCpuMode?1:2,window.devicePixelRatio||1);
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
 const c=canvas.getContext("2d");if(!c)return;
 c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
 const labelW=w<500?Math.max(55,Math.min(83,Math.floor(w*.19))):126,gridStart=labelW,gridEnd=w-labelW,stepW=(gridEnd-gridStart)/p01ViewSteps,line=timelineNowX(w,labelW,stepW,p01NowPosition),time=sequenceAudioTime(),pos=timelinePosition(time);
 const timelineLabel=canvas.previousElementSibling;
 const fraction=(line-gridStart)/(gridEnd-gridStart),dir=p01PlayedSide==="right"?1:-1;
 timelineLabel.style.marginLeft=labelW+"px";timelineLabel.style.marginRight=labelW+"px";
 timelineLabel.style.setProperty("--now-position",fraction*100+"%");
 timelineLabel.classList.toggle("now-at-left",p01NowPosition==="left");
 timelineLabel.classList.toggle("now-near-end",p01NowPosition==="beforeSixteenth"||p01NowPosition==="beforeBeat");
 canvas.dataset.nowPosition=p01NowPosition;canvas.dataset.playedSide=p01PlayedSide;
 timelineLabel.firstElementChild.textContent=dir===1?"UPCOMING →":"PLAYED ←";
 timelineLabel.lastElementChild.textContent=dir===1?"→ PLAYED":"← UPCOMING";
 p01TimelineGeometry={labelW,gridStart,gridEnd,top,rowH,stepW,line,pos,w,h,ids,dir};
 const t1=pos-dir*(gridStart-line)/stepW,t2=pos-dir*(gridEnd-line)/stepW;const low=Math.floor(Math.min(t1,t2))-2,high=Math.ceil(Math.max(t1,t2))+2;
 const colors=voices.map(v=>v.color),gridHitLights=voices.map(()=>false);
 c.fillStyle="#14201b";c.fillRect(0,0,w,h);c.save();c.beginPath();c.rect(gridStart,0,gridEnd-gridStart,h);c.clip();
 c.textAlign="center";c.textBaseline="middle";c.font="700 11px ui-monospace,monospace";
 for(let t=low;t<=high;t++){
  // The left edge (trailing edge in this rightward-scrolling grid) crosses NOW
  // at the note onset. Every lit cell is completely to the right of the line.
  const edge=line+dir*(pos-t)*stepW,x=dir===1?edge:edge,st=mod(t,16),phaseBar=Math.floor(t/16)+1;
  const entry=t<0?null:p01TimelineHistory.get(t),actual=running&&!!entry&&time>=entry.time&&dir*(edge-line)>=-0.0001;
  if(st%4===0&&phaseBar>0){c.fillStyle="#ffffff";c.textAlign="left";c.font="bold 12px system-ui";c.fillText(String(st/4+1),edge+4,top/2);c.textAlign="center"}
  for(let r=0;r<ids.length;r++){
   const i=ids[r],y=top+r*rowH,row=timelineRow(i,t);
   let predicted=isBassVoice(i)?row[st]!==null:!!row[st];
   if(running&&phaseBar===barNumber&&!isBassVoice(i))predicted=!!(performanceFill()&&i!==SNAP?fillPatterns[performanceFill()][i][st]:i===SNAP?pattern[SNAP][st]:(playedPattern||pattern)[i][st]);
   if(isBassVoice(i)&&arpSettings[i].mode!=="off")predicted=row.some(n=>n!==null)&&(arpSettings[i].rate!==8||st%2===0);
   const scheduled=entry?entry.hits[i]:predicted;
   const fired=actual&&entry.hits[i]&&time>=entry.hitTimes[i];
   const future=t>=0&&(dir*(edge-line)<0||entry&&entry.hits[i]&&!fired&&time<entry.hitTimes[i]);
   const preview=running&&seqSyncMs<0&&p01TimelineHistory.size>0&&!entry&&t===Math.floor(pos)&&predicted&&performanceGain(i)>0;
   const pulse=fired&&t===Math.floor(pos)&&time-entry.hitTimes[i]<.085;
   const anticipatory=preview&&(pos-t)*60/Math.max(1,effectiveTempo(t))/4*(st%2===0?1+swing:1-swing)<.085;
   if(pulse||anticipatory)gridHitLights[i]=true;
   const inset=Math.min(1.5,stepW*.25),cellW=Math.max(.5,stepW-inset-0.75);
   c.fillStyle=st%4===0?"#34473d":"#25352d";c.fillRect(x+inset,y+1,cellW,rowH-2);
   if(fired||anticipatory){
    c.globalAlpha=(pulse||anticipatory)?1:.19;c.fillStyle=colors[i];
    if(pulse||anticipatory){c.shadowColor=colors[i];c.shadowBlur=6}
    c.fillRect(x+inset,y+1,cellW,rowH-2);c.globalAlpha=1;c.shadowBlur=0;
   }else if((future||preview)&&scheduled){
    // Upcoming notes are dim markers, not illuminated hits.
    c.globalAlpha=.32;c.fillStyle=colors[i];c.fillRect(x+inset,y+1,cellW,rowH-2);c.globalAlpha=1;
   }else if(actual&&predicted){c.fillStyle="#705b4a";c.fillRect(x+inset,y+rowH-3,cellW,1)}
  }
 }
 for(let t=low;t<=high;t++){const st=mod(t,16);if(t<0||st%4)continue;const edge=line+dir*(pos-t)*stepW;const bar=Math.floor(t/16)+1;c.fillStyle=st===0?(mod(bar-1,4)===0?"#ff4c55":"#79d7ff"):"#ffffff";c.fillRect(edge,0,st===0?2:1,h)}
 c.restore();
 c.font=(w<500?"10":"12")+"px system-ui";c.textAlign="left";c.textBaseline="middle";
 for(let r=0;r<ids.length;r++){
  const i=ids[r],y=top+r*rowH;
  const ledSize=w<500?10:13,hit=gridHitLights[i];
  for(const x of [0,gridEnd]){
   const right=x===gridEnd;c.fillStyle="#1d2b24";c.fillRect(x+2,y,labelW-4,rowH-1);
   const ledX=right?x+labelW-ledSize-5:x+4;
   drawSequenceLed(c,ledX,y+rowH/2-ledSize/2,ledSize,hit,colors[i]);
   c.fillStyle=colors[i];c.globalAlpha=.8;c.font="600 "+(w<500?"10":"12")+"px system-ui";c.textAlign="left";
   c.fillText(w<500?p01ShortNames[i]:voiceName(i),right?x+5:x+ledSize+8,y+rowH/2,labelW-ledSize-12);c.globalAlpha=1;
  }
 }
 if(!ids.length){c.fillStyle="#adc8ad";c.fillText("All voices muted",8,top+rowH/2)}
 canvas.dataset.voices=ids.map(voiceName).join(",");canvas.dataset.hiddenCount=String(BASS-ids.length);
 canvas.dataset.hitLevels=ids.map(i=>gridHitLights[i]?100:0).join(",");
 $("p01HiddenCount").textContent=(BASS-ids.length)+" muted hidden";

 canvas.dataset.position=String(pos);canvas.dataset.playheadX=String(line);
 canvas.dataset.latestCrossedX=String(line+dir*(pos-Math.floor(pos))*stepW);
 canvas.dataset.audioTime=String(time);canvas.dataset.syncMs=String(seqSyncMs);
 const shownTick=Math.max(0,Math.floor(pos));$("p01TimelinePosition").textContent=running?"BAR "+(Math.floor(shownTick/16)+1)+" · BEAT "+(Math.floor(mod(shownTick,16)/4)+1)+(seqSyncMs<0&&p01TimelineHistory.size&&!p01TimelineHistory.has(shownTick)?" · ANTICIPATED":""):"BAR 01 · BEAT 1";
 const repeat=repeatDivision||repeatAudioDivision;$("p01TimelineRepeat").textContent=repeat?"REPEAT 1/"+repeat+" · ":"";
}
let fixedCalibratedCells=[],fixedCalibratedHead=null;
function paintFixedCalibration(time){
 const seq=$("sequencer");
 for(const cell of fixedCalibratedCells)cell.classList.remove("p01-clock-hit","p01-clock-column");
 fixedCalibratedCells=[];if(fixedCalibratedHead)fixedCalibratedHead.classList.remove("p01-clock-header");fixedCalibratedHead=null;
 const live=performance01.on&&running&&!$("p01SequenceSlot").hidden;
 seq.classList.toggle("p01-calibrated",live);
 if(!live||!p01TimelineHistory.size)return;
 const pos=timelinePosition(time),tick=Math.floor(pos);if(tick<0)return;
 const entry=p01TimelineHistory.get(tick),step=mod(tick,16),bar=Math.floor(tick/16)+1,col=(entry?.phraseIndex??mod(bar-drumPhraseStart,4))*16+step;
 fixedCalibratedHead=headCells[col];fixedCalibratedHead?.classList.add("p01-clock-header");
 for(let i=0;i<voices.length;i++){
  const cell=cells[i]?.[col];if(!cell)continue;
  const age=entry?time-entry.hitTimes[i]:Infinity;
  cell.classList.add("p01-clock-column");
  if(entry?.hits[i]&&age>=0&&age<.085)cell.classList.add("p01-clock-hit");
  fixedCalibratedCells.push(cell);
 }
}
const sheetSyncKey="jimmy-sheet-sync-v87-"+(desktopSync?"desktop":"mobile");
let sheetSyncMs=-430;try{const saved=localStorage.getItem(sheetSyncKey);if(saved!==null&&Number.isFinite(Number(saved)))sheetSyncMs=Math.max(-1000,Math.min(1000,Math.round(Number(saved))))}catch{}
function setSheetSync(value,save=true){sheetSyncMs=Math.max(-1000,Math.min(1000,Math.round(Number(value)||0)));$("sheetSyncRange").value=String(sheetSyncMs);$("sheetSyncInput").value=String(sheetSyncMs);$("sheetSyncMinus").disabled=sheetSyncMs<=-1000;$("sheetSyncPlus").disabled=sheetSyncMs>=1000;if(save)try{localStorage.setItem(sheetSyncKey,String(sheetSyncMs))}catch{}updateTimeline()}
// Preview only notes that can be determined without changing the random generator or audio scheduler.
function previewSheetNotes(i,tick){
 const step=mod(tick,16),bar=Math.floor(tick/16)+1,row=timelineRow(i,tick),a=arpSettings[i];if(!row)return [];
 const duration=60/Math.max(1,effectiveTempo(tick))/4*(step%2===0?1+swing:1-swing),raw=row[step],root=noteRoot(i);
 if(a.mode==="off")return raw===null?[]:[{note:raw+root,offset:0,length:duration,preview:true}];
 if(row.every(n=>n===null)||a.rate===8&&step%2)return [];
 if(a.mode==="random")return [{unknown:true,offset:0,preview:true}];
 let anchor=raw;if(anchor===null){for(let n=step-1;n>=0;n--)if(row[n]!==null){anchor=row[n];break}if(anchor===null)anchor=row.find(n=>n!==null)}
 const chord=a.mode==="octave"?[0]:arpChords[a.chord],tones=Array.from({length:a.oct},(_,oct)=>chord.map(n=>n+oct*12)).flat(),count=a.rate===32?2:1;
 return Array.from({length:count},(_,j)=>{const index=Math.floor(tick*a.rate/16)+j,n=tones.length;let k=index%n;if(a.mode==="down")k=n-1-k;if(a.mode==="ping"){const cycle=Math.max(1,n*2-2),pos=index%cycle;k=pos<n?pos:cycle-pos}return {note:anchor+tones[k]+root,offset:j*duration/count,length:duration,preview:true}});
}
function paintStaff(canvasId,voiceIndex){
 const canvas=$(canvasId);if(!canvas||!canvas.clientWidth||!shouldPaintOnScreen(canvas))return;const w=canvas.clientWidth,h=voiceIndex===ARP?180:140,dpr=Math.min(lowCpuMode?1:2,devicePixelRatio||1);
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
 const c=canvas.getContext("2d");if(!c)return;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);c.fillStyle="#121914";c.fillRect(0,0,w,h);
 const left=25,right=w-10,top=voiceIndex===ARP?70:40,gap=11,staves=5;
 c.strokeStyle="#58745e";c.lineWidth=1;for(let i=0;i<staves;i++){const y=top+i*gap;c.beginPath();c.moveTo(left,y);c.lineTo(right,y);c.stroke()}
 const sheetTime=sequenceAudioTime(sheetSyncMs),position=running?timelinePosition(sheetTime):0,center=left+(right-left)/2,unit=(right-left)/16,indices=[];
 c.font="10px system-ui";c.fillStyle="#acbdb0";c.fillText(voiceIndex===BASS?"BASS":"TREBLE",2,11);
 c.save();c.beginPath();c.rect(left,0,right-left,h);c.clip();
 for(let tick=Math.floor(position)-10;tick<Math.floor(position)+11;tick++){
  if(tick<0)continue;const x=center+(tick-position)*unit,step=mod(tick,16);
  if(step%4===0){c.strokeStyle=step===0?(mod(Math.floor(tick/16),4)===0?"#ff4c55":"#79d7ff"):"#ffffff";c.lineWidth=step===0?2:1;c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}
  const entry=p01TimelineHistory.get(tick), preview=!entry&&tick>=Math.floor(position),duration=entry?.duration||60/Math.max(1,effectiveTempo(tick))/4*(step%2===0?1+swing:1-swing),notes=entry?(entry.playedNotes?.[voiceIndex]||[]):preview?previewSheetNotes(voiceIndex,tick):[];
  if(entry&&Object.prototype.hasOwnProperty.call(entry.playedNotes||{},voiceIndex)&&notes.length===0){
   let sustaining=false;
   for(let prior=tick-1;prior>=Math.max(0,tick-16)&&!sustaining;prior--){const earlier=p01TimelineHistory.get(prior);for(const note of earlier?.playedNotes?.[voiceIndex]||[])if(note.time+(note.length||earlier.duration)>entry.time+.001){sustaining=true;break}}
   if(!sustaining){c.fillStyle="#aabdab";c.font="18px 'Noto Music','Segoe UI Symbol',serif";c.textAlign="center";c.fillText("𝄾",x+unit*.5,top+gap*2.8);c.textAlign="start"}
  }
  for(const item of notes){
   indices.push(tick);const nx=x+Math.max(8,unit*.3)+(item.offset/duration)*unit;if(item.unknown){c.fillStyle="#9aaead";c.font="bold 12px system-ui";c.fillText("?",nx,top+gap*2);continue}const n=item.note,name=noteNames[mod(n,12)],oct=3+Math.floor(n/12),diatonic={C:0,"C♯":0,D:1,"E♭":2,E:2,F:3,"F♯":3,G:4,"A♭":5,A:5,"B♭":6,B:6}[name]||0;
   const y=top+gap*(4.2-(diatonic+(oct-4)*7)*.48),age=sheetTime-item.time,active=!item.preview&&age>=0&&age<Math.max(.13,Math.min(.35,item.length));
   if(active){c.fillStyle=voices[voiceIndex].color;c.globalAlpha=.23;c.fillRect(nx-9,top-10,18,gap*4+30);c.globalAlpha=1}
   c.save();c.translate(nx,y);c.rotate(-.25);c.globalAlpha=item.preview?.45:1;c.fillStyle=active?"#ffffff":voices[voiceIndex].color;if(active){c.shadowColor=voices[voiceIndex].color;c.shadowBlur=18}c.beginPath();c.ellipse(0,0,active?7:4,active?5:2.8,0,0,Math.PI*2);c.fill();c.restore();
   c.strokeStyle=active?"#ffffff":voices[voiceIndex].color;c.globalAlpha=item.preview?.45:1;c.beginPath();c.moveTo(nx+3,y);c.lineTo(nx+3,y-22);c.stroke();c.globalAlpha=1;
  }
 }c.restore();
 canvas.dataset.noteCount=String(indices.length);canvas.dataset.syncMs=String(sheetSyncMs);
}
function paintNotation(){paintStaff("notationBass1",BASS);paintStaff("notationBass2",MELODY);paintStaff("notationArp1",ARP)}
let lastTimelinePaint=0;
function timelineLoop(stamp){
 p01TimelineFrame=0;
 if(lowCpuMode&&running&&lastTimelinePaint&&stamp-lastTimelinePaint<33){p01TimelineFrame=requestAnimationFrame(timelineLoop);return}
 lastTimelinePaint=stamp;
 if(!document.hidden){const time=sequenceAudioTime();updateSequenceMeters(time);
  if(performance01.on){paintScrollingTimeline();paintNotation()}paintFixedCalibration(time);
 }
 if(running)p01TimelineFrame=requestAnimationFrame(timelineLoop);
}
function updateTimeline(){if(!p01TimelineFrame)p01TimelineFrame=requestAnimationFrame(timelineLoop)}
// Refresh the first frame when a previously off-screen sheet enters view.
window.addEventListener("scroll",()=>{if(lowCpuMode&&!running)updateTimeline()},{passive:true});
document.addEventListener("visibilitychange",()=>{if(!document.hidden){lastTimelinePaint=0;updateTimeline()}});
function showTimeline(scroll=true){
 $("p01TimelineWrap").hidden=!scroll;$("p01SequenceSlot").hidden=scroll;
 $("p01TimelineToggle").setAttribute("aria-pressed",String(scroll));$("p01StaticToggle").setAttribute("aria-pressed",String(!scroll));
 updateTimeline();
}
$("sheetSyncToggle").onclick=()=>{const panel=$("sheetSyncPanel"),open=panel.hidden;panel.hidden=!open;$("sheetSyncToggle").setAttribute("aria-expanded",String(open))};
$("sheetSyncMinus").onclick=()=>setSheetSync(sheetSyncMs-10);$("sheetSyncPlus").onclick=()=>setSheetSync(sheetSyncMs+10);$("sheetSyncMatch").onclick=()=>setSheetSync(seqSyncMs);
$("sheetSyncRange").oninput=e=>setSheetSync(e.target.value);$("sheetSyncInput").onchange=e=>setSheetSync(e.target.value);$("sheetSyncInput").onkeydown=e=>{if(e.key==="Enter"){setSheetSync(e.target.value);e.target.blur()}};setSheetSync(sheetSyncMs,false);
$("seqSyncMinus").onclick=()=>setSequenceSync(seqSyncMs-10);
$("seqSyncPlus").onclick=()=>setSequenceSync(seqSyncMs+10);
$("seqSyncReset").onclick=()=>setSequenceSync(seqSyncDefault);
$("seqSyncRange").oninput=e=>setSequenceSync(e.target.value);
$("seqSyncInput").onchange=e=>setSequenceSync(e.target.value);
$("seqSyncInput").onkeydown=e=>{if(e.key==="Enter"){setSequenceSync(e.target.value);e.target.blur()}};
setSequenceSync(seqSyncMs,false);
for(const b of document.querySelectorAll("[data-now-position]"))b.onclick=()=>setTimelineNowPosition(b.dataset.nowPosition);
$("p01GridSettings").onclick=()=>{const panel=$("p01GridSettingsPanel"),open=panel.hidden;panel.hidden=!open;$("p01GridSettings").setAttribute("aria-expanded",String(open));$("p01GridAdvanced").hidden=!open};
for(const b of document.querySelectorAll("[data-view-steps]"))b.onclick=()=>setGridViewSteps(b.dataset.viewSteps);
$("p01MotionMoving").onclick=()=>{p01Motion="moving";$("p01MotionMoving").setAttribute("aria-pressed","true");$("p01MotionBlink").setAttribute("aria-pressed","false")};$("p01MotionBlink").onclick=()=>{p01Motion="blink";$("p01MotionMoving").setAttribute("aria-pressed","false");$("p01MotionBlink").setAttribute("aria-pressed","true")};
setGridViewSteps(p01ViewSteps,false);
setTimelineNowPosition(p01NowPosition,false);
for(const b of document.querySelectorAll("[data-played-side]"))b.onclick=()=>setTimelinePlayedSide(b.dataset.playedSide);
setTimelinePlayedSide(p01PlayedSide,false);
$("p01TimelineToggle").onclick=()=>showTimeline(true);
$("p01StaticToggle").onclick=()=>showTimeline(false);
$("p01Timeline").addEventListener("click",e=>{
 const g=p01TimelineGeometry;if(!g)return;const rect=e.currentTarget.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
 if(x<g.gridStart||y<g.top||x>=g.gridEnd||y>g.h)return;
 const i=g.ids[Math.floor((y-g.top)/g.rowH)],tick=g.dir===1?Math.ceil(g.pos+(g.line-x)/g.stepW):Math.ceil(g.pos+(x-g.line)/g.stepW),step=mod(tick,16);
 if(tick<0||i===undefined)return;const row=timelineRow(i,tick);
 if(isBassVoice(i))row[step]=row[step]===null?(i===BASS?0:7):null;else row[step]=!row[step];
 refreshPlayback();paintScrollingTimeline();
});
if(typeof ResizeObserver!=="undefined")new ResizeObserver(updateTimeline).observe($("p01Timeline"));
const p01EditingControls=new Set();
document.addEventListener("pointerdown",e=>{if(e.target?.matches?.('input[type="range"]'))p01EditingControls.add(e.target)},true);
for(const ev of ["pointerup","pointercancel"])document.addEventListener(ev,()=>p01EditingControls.clear(),true);
window.addEventListener("blur",()=>p01EditingControls.clear());
function paintLiveControl(id,value,base,enabled,unit="%"){
 const el=$(id);if(!el)return;
 const v=enabled?value:base,round=Math.round(v);
 if(!p01EditingControls.has(el)&&String(el.value)!==String(round))el.value=round;
 el.classList.toggle("p01-live-slider",enabled&&Math.round(value)!==Math.round(base));
 el.title=enabled?"Live "+round+unit+" · base "+Math.round(base)+unit:"Manual "+Math.round(base)+unit;
}
function paintPerformanceControls(enabled,fill,brk){
 const p=performance01;
 $("p01LiveFaders").hidden=!enabled;
 for(const i of synthIds){
  const id=i===BASS?"bassVolume":i===MELODY?"melodyVolume":"arpVolume",base=Math.round(levels[i]*100),value=Math.round(performanceGain(i)*100);
  paintLiveControl(id,value,base,enabled);paintLiveControl("p01LiveFader"+i,value,base,enabled);
  $("p01LiveFaderValue"+i).textContent="VOL. "+value+"% · BASE "+base+"%";
  if(liveRows[i]){liveRows[i].level.textContent=enabled?"VOL. "+value+"%":"VOL. "+base+"%";liveRows[i].level.setAttribute("aria-valuenow",String(enabled?value:base))}
 }
 paintLiveControl("space",p.delayWet*100,space*100,enabled);
 paintLiveControl("reverbAmount",p.wet*100,reverbAmount*100,enabled);
 const autoRelease=enabled&&p.tight>0,globalValue=autoRelease?Math.min(releaseActive?releasePercent:100,p.tight):releasePercent;
 $("releaseAmount").step=autoRelease?1:5;
 paintLiveControl("releaseAmount",globalValue,releasePercent,autoRelease);
 if(autoRelease){$("releaseOn").setAttribute("aria-pressed","true");$("releaseState").textContent="AUTO";$("releaseValue").textContent=globalValue+"% · BASE "+releasePercent+"%"}
 else if($("releaseState").textContent==="AUTO"){updateFilters(null,false)}
 for(const i of drumVoiceIds){
  const key=voiceControlKey[i],offset=performanceTune(i);
  paintLiveControl("tune"+key,drumTunes[i]+offset,drumTunes[i],enabled," st");
  if(offset)$("tuneValue"+key).textContent=(drumTunes[i]+offset)+" st · BASE "+drumTunes[i];
 }
 // Distinct automatic pad state, preserving the user's held/latched M/S settings.
 for(let i=0;i<voices.length;i++){
  const autoMute=enabled&&performanceBlocked(i,fill,brk)&&!effectiveBlocked(i);
  const autoSoloing=enabled&&autoPerforming()&&autoSolo===i&&!manualSoloActive();
  for(const r of [liveRows[i],liveRows[i]?.mix].filter(Boolean)){
   r.mute.classList.toggle("p01-auto-muted",autoMute);
   r.solo.classList.toggle("p01-auto-solo",autoSoloing);
   r.mute.dataset.auto=autoMute?"MUTE":"";
   r.solo.dataset.auto=autoSoloing?"SOLO":"";
  }
 }
}
function updatePerformanceDisplay(){
 const p=performance01,fill=performanceFill(),brk=performanceBreak(fill),enabled=p.on&&running;
 $("performanceToggle").setAttribute("aria-pressed",String(p.on));$("performanceToggle").textContent="PERFORMANCE 01 · "+(p.on?"ON":"OFF");
 $("performanceFollow").setAttribute("aria-pressed",String(p.follow));$("performanceFollow").textContent="FOLLOW WINDOWS · "+(p.follow?"ON":"OFF");
 $("performanceInfo").hidden=!p.on;
 window.jimmyWindows?.setPerformanceStage(p.on);
 if(!p.on){paintPerformanceControls(false,0,false);updateTimeline();paintPerformanceGrid(0,false);window.jimmyWindows?.followPerformance([],false,null);return}
 paintPerformanceControls(enabled,fill,brk);
 const mutedNames=voices.map((v,i)=>(enabled?performanceBlocked(i,fill,brk):effectiveBlocked(i))?voiceName(i):null).filter(Boolean);
 const manual=activeFill||breakActive||anyManualSolo()||repeatDivision||repeatAudioDivision;
 const phase=!running?"Ready · press Play":activeFill?"Your "+fillName(activeFill):breakActive?"Your break":anyManualSolo()?"Your solo · "+voices.filter((v,i)=>soloSelected(i)).map((v,i)=>v.name).join(", "):autoPhaseName;
 const phaseLabel=enabled&&!manual?phase+" · "+Math.max(1,autoAge)+"/"+autoDuration:phase;
 if($("performancePhase").textContent!==phaseLabel)$("performancePhase").textContent=phaseLabel;
 const riff=repeatDivision||repeatAudioDivision;
 $("performancePosition").textContent=(running?"BAR "+Math.max(1,visibleBar||barNumber)+" · BEAT "+(Math.floor(Math.max(0,currentStep)/4)+1)+" · ":"")+Math.round(lastEffectiveBpm||bpm)+" BPM · "+presets[activePreset].name;
 const event=running?[fill?((activeFill?"Manual ":"Auto ")+fillName(fill)):brk?"Bass break":null,riff?"Beat repeat 1/"+riff:null,p.hall?"Hall "+Math.round(p.wet*100)+"%":null,p.tight?"Tight release ≤"+p.tight+"%":null,queuedPreset!==null?"Next: "+presets[queuedPreset].name:null].filter(Boolean).join(" · "):"";
 $("performanceNow").textContent=event||(!running?"Independent automatic arrangement":"Main rhythm · progressing through the phrase");
 $("performanceMuted").textContent=mutedNames.length?"Muted: "+mutedNames.join(", "):"No mutes";
 $("performanceMuted").title=$("performanceMuted").textContent;
 for(const [index,i] of synthIds.entries()){
   const percent=enabled?performanceLevelText(i,fill,brk):Math.round(levels[i]*100)+"%";
   $("p01Level"+index).textContent=percent;
   $("p01Meter"+index).style.width=(percent.endsWith("%")?percent:"0%");
   if(liveRows[i]?.autoLevel){liveRows[i].autoLevel.hidden=!enabled;liveRows[i].autoLevel.textContent="LIVE VOL. "+percent}
   const label=$(i===BASS?"bassVolumeValue":i===MELODY?"melodyVolumeValue":"arpVolumeValue");
   if(label)label.textContent=Math.round(levels[i]*100)+"%"+(enabled?" · LIVE "+percent:"");
 }
 const sig=phase+" | "+event+" | "+mutedNames.join(",")+" | "+activePreset+" | "+bpm;
 if(enabled&&sig!==p.lastEvent){
  p.lastEvent=sig;
  p.history.unshift("Bar "+Math.max(1,visibleBar||barNumber)+" · "+phase+(event?" · "+event:"")+" · "+presets[activePreset].name+" / "+bpm+" BPM");
  p.history=p.history.slice(0,5);
  $("performanceHistory").replaceChildren(...p.history.map(line=>{const li=document.createElement("li");li.textContent=line;return li}));
 }
 $("performancePhase").classList.toggle("p01-manual",!!manual);
 const keys=enabled?["sequence","synth","levels",...(mutedNames.length||anyManualSolo()?["ms"]:[]),...(fill||brk||riff||p.hall||p.tight?["performance"]:[])]:[];
 window.jimmyWindows?.followPerformance(keys,p.follow&&enabled,enabled?{
  bar:visibleBar||barNumber,step:currentStep,beat:Math.floor(Math.max(0,currentStep)/4),stage:autoStage,phase:phase,fill,brk,riff,muted:mutedNames.join(","),solo:soloActive(),
  hall:p.hall,wet:Math.round(p.wet*100),wetTarget:Math.round((p.wetTarget??p.wet)*100),room:p.room,clap:Math.round(clapReverbAmount*100),clapRoom:clapReverbSize,tight:p.tight,bpm,tempoTarget:p.tempoTarget,halfTempo,rit:ritEndTick!==null,rhythm:activePreset,rhythmName:presets[activePreset].name,queuedRhythm:queuedPreset,queuedRhythmName:queuedPreset===null?"":presets[queuedPreset].name,
  bassPattern:bassActive,bassPatternName:bassPatterns[bassActive===0?defaultBass[activePreset]:bassActive].name,queuedBass,melodyPattern:melodyActive,melodyPatternName:melodicPatterns[melodyActive].name,queuedMelody,arpPattern:arpActive,arpPatternName:arpPatterns[arpActive].name,queuedArp,
  bassVerb:Math.round((p.bassVerbWet||0)*100),arpVerb:Math.round((p.arpVerbWet||0)*100),bassVerbTarget:Math.round((p.bassVerbWetTarget||0)*100),arpVerbTarget:Math.round((p.arpVerbWetTarget||0)*100),
  synthReleaseTargets:JSON.stringify(performanceStages[autoStage]?.synthRelease||{}),
  bassEcho:Math.round((p.bassEchoWet||0)*100),arpEcho:Math.round((p.arpEchoWet||0)*100),bassEchoTarget:Math.round((p.bassEchoWetTarget||0)*100),arpEchoTarget:Math.round((p.arpEchoWetTarget||0)*100),
  delay:Math.round(p.delayWet*100),delayTarget:Math.round((p.delayWetTarget??p.delayWet)*100),delaySync:delayDivision,feedback:Math.round(delayFeedback*100),
  comp:mbEffectiveOn()?(mbBypass?"Bypassed · ":"")+multibandPresets[mbEffectivePreset()].name:"Off",compAuto:!mbOn&&mbEffectiveOn(),tuneVoice:p.tuneVoice,tuneName:p.tuneVoice!==null?voiceName(p.tuneVoice):"",tuneOffset:p.tuneOffset,drumSelection:drumEditorVoice,drumName:voiceName(drumEditorVoice),drumSample:nameSample(chosenVoiceSample(drumEditorVoice),drumEditorVoice),drumTune:drumTunes[drumEditorVoice],
  synthLevels:synthIds.map(i=>voiceName(i)+" "+performanceLevelText(i,fill,brk)).join(" · "),
  soundNameList:["bassSound","melodySound","arpSound"].map(id=>$(id).selectedOptions[0]?.textContent||$(id).value),
  soundNames:["bassSound","melodySound","arpSound"].map(id=>$(id).selectedOptions[0]?.textContent||$(id).value).join(" · "),
  filters:hiCutOn+"|"+hiPassOn,release:releaseActive+"|"+releasePercent,swing:Math.round(swing*100),swingTarget:Math.round((p.swingTarget??swing)*100),fxLive:{...masterFxLive},fxTarget:{...performanceStages[autoStage]?.fx},mbTrim:mbNodes?.db??0,upcoming:plannedPerformanceWindows(),soloNames:voices.filter((v,i)=>soloSelected(i)||autoSolo===i).map(v=>v.name).join(" · "),
  faders:{
   swing:[{label:"Swing",value:Math.round(swing*100),target:Math.round((p.swingTarget??swing)*100),base:Math.round(baseSwing*100),min:0,max:45,unit:"%"}],
   masterfx:masterFxKeys.map(k=>({label:k,value:Math.round(masterFxLive[k]*100),target:Math.round(Math.max(masterFxBase[k],performanceStages[autoStage]?.fx?.[k]||0)*100),base:Math.round(masterFxBase[k]*100),min:0,max:100,unit:"%"})),
   synth:synthIds.map((i,j)=>({label:voiceName(i),value:Math.round(performanceGain(i)*100),target:Math.round(Math.min(1,levels[i]*p.target[j])*100),base:Math.round(levels[i]*100),max:100,min:0,unit:"%"})),
   hall:[{label:"Percussion reverb",value:Math.round(p.wet*100),target:Math.round((p.wetTarget??p.wet)*100),base:Math.round(reverbAmount*100),min:0,max:100,unit:"%"}],
   delay:[{label:"Percussion delay",value:Math.round(p.delayWet*100),target:Math.round((p.delayWetTarget??p.delayWet)*100),base:Math.round(space*100),min:0,max:100,unit:"%"}],
   release:[{label:"Effective global release",value:p.tight?Math.min(releaseActive?releasePercent:100,p.tight):releaseActive?releasePercent:100,base:releaseActive?releasePercent:100,min:0,max:100,unit:"%"}],
   tempo:[{label:"Tempo",value:bpm,base:referenceBpm,min:40,max:220,unit:" BPM"}],
   drums:[{label:"Pitch offset",value:p.tuneOffset,base:0,min:-12,max:12,unit:" st"}],
   compressor:multibandPresets[mbEffectivePreset()].bands.map((b,i)=>({label:["Low","Mid","High"][i]+" ratio",value:mbEffectiveOn()?(mbManualRatios?.[i]??b[1]):1,base:1,min:1,max:10,unit:":1"}))
  }
 }:null);
 paintPerformanceGrid(fill,brk);updateTimeline();
}
function resetPerformanceAudio(){
 p01PlayedBars.fill(null);p01TimelineHistory.clear();performance01.timelineTick=-1;document.querySelectorAll(".p01-played,.p01-skipped").forEach(c=>c.classList.remove("p01-played","p01-skipped"));
 const p=performance01;p.tempoTarget=null;p.tempoStepBar=0;p.factors=[1,1,1];p.from=[1,1,1];p.target=[1,1,1];p.lastEvent="";p.gridKey="";
 updatePerformanceFx(0,false);updateP01AdditionalFx();updateMultiband();for(const i of synthIds){if(liveRows[i]?.autoLevel)liveRows[i].autoLevel.hidden=true;setVoiceLevel(i,Math.round(levels[i]*100))}
 paintPerformanceGrid(0,false);
}
function togglePerformance01(){
 performance01.on=!performance01.on;nextSoundChangeTime=null;
 if(performance01.on&&tempoLocked)toggleTempoLock();
 if(!performance01.on)resetPerformanceAudio();
 else{performance01.compOverride=false;p01PlayedBars.fill(null);p01TimelineHistory.clear();performance01.timelineTick=-1;performance01.history=[];$("performanceHistory").replaceChildren();performance01.lastEvent="";performance01.gridKey=""}
 autoReset();refreshPlayback();updateArrangement();updatePerformanceFx(performanceFill(),performanceBreak(performanceFill()));updateMS();updateEventStatus();updatePerformanceDisplay();
}
function updateEventStatus(){
  for(let n=1;n<=10;n++){
    const autoCount=autoPerforming()&&autoFill===n?Math.max(1,autoDuration-autoAge+1):0;
    const count=Number(activeFill===n)+(queuedFill===n?Math.max(1,fillBarsQueued):0)||autoCount;
    $("fill"+n).setAttribute("aria-pressed",String(count>0));
    $("fillCount"+n).textContent=fillHeld&&(activeFill===n||queuedFill===n)?"∞":count?count+"×":"";
  }
  $("cancelFill").disabled=false;
  $("holdFill").disabled=!(activeFill||queuedFill||(autoPerforming()&&autoFill));
  $("holdFill").setAttribute("aria-pressed",String(fillHeld));
  const autoBreakCount=autoPerforming()&&autoDrop&&!autoFill?Math.max(1,autoDuration-autoAge+1):0;
  const total=queuedBreak+(breakActive?1:0)||autoBreakCount;
  $("break").setAttribute("aria-pressed",String(total>0));
  $("breakCount").textContent=total?total+"×":"";
  $("cancelEvents").disabled=!(vCrashPending||queuedFill||queuedBreak||activeFill||breakActive||queuedPreset!==null||queuedBass!==null||queuedMelody!==null||queuedArp!==null||queuedM.some(Boolean)||queuedS.some(Boolean)||barM.some(Boolean)||barS.some(Boolean)||ritEndTick!==null||Object.values(queuedFx).some(Boolean)||fxKinds.some(k=>fxTimed(k)&&fxActive(k)));
  const status=[];
  if(activeFill)status.push(fillName(activeFill)+(fillHeld?" · HELD ∞":" · "+(1+(queuedFill===activeFill?fillBarsQueued:0))+" bar(s) left"));else if(autoPerforming()&&autoFill)status.push("Auto "+fillName(autoFill)+" · "+Math.max(1,autoDuration-autoAge+1)+" bar(s) left");
  if(breakActive)status.push(activeFill&&!isBreakFill(activeFill)?"Break overridden by fill":"Bass break active");
  if(queuedFill&&!activeFill)status.push(fillName(queuedFill)+(fillHeld?" · HOLD queued":" · "+Math.max(1,fillBarsQueued)+" bar(s) queued"));
  if(queuedBreak)status.push(queuedBreak+" break bar"+(queuedBreak===1?"":"s")+" queued");
  if(queuedPreset!==null)status.push(presets[queuedPreset].name+" next bar");
  if(queuedBass!==null)status.push("Bassline queued");
  if(queuedMelody!==null)status.push("Bass 2 queued");
  if(queuedArp!==null)status.push("Arp synth queued");
  if(barM.some(Boolean)||barS.some(Boolean))status.push("Timed M/S active");
  if(queuedM.some(Boolean)||queuedS.some(Boolean))status.push("M/S queued");
  if(heldM.some(Boolean)||heldS.some(Boolean))status.push("Held · "+(heldS.filter(Boolean).length)+" solo / "+(heldM.filter(Boolean).length)+" mute");
  if(ritEndTick!==null)status.push("Ritardando · "+ritRemaining(running?nextTickNumber():0)+" bar(s)");
 if(autoEnabled)status.push("Auto notes · "+autoIntensity);
 if(styleActive())status.push("Style · "+autoPhaseName+(autoPerforming()&&autoTight?" · tight "+autoTight+"%":""));
 if(vCrashPending)status.push("Crash next beat");
 if(Object.values(queuedFx).some(Boolean))status.push("FX bars queued");
  renderBank();
  $("eventStatus").textContent=status.length?status.join(" · "):"Ready · fills play immediately · tap to extend";
  for(let i=0;i<voices.length;i++){
   const automatic=autoPerforming();
   const p01Muted=performance01.on&&running&&!effectiveBlocked(i)&&performanceBlocked(i,performanceFill(),performanceBreak(performanceFill()));
   for(const seqRow of gridVoiceRows[i]){
   seqRow.row.classList.toggle("break-muted",!!voices[i].low&&(isBreakFill(activeFill)||(!activeFill&&(breakActive||(automatic&&(autoDrop||isBreakFill(autoFill)))))));
   seqRow.row.classList.toggle("auto-solo",automatic&&autoSolo===i);
   seqRow.row.classList.toggle("auto-muted",p01Muted||automatic&&!performanceFill()&&!autoAllowed(i));
   }
   if(liveRows[i]){
    const live=liveRows[i];live.row.classList.toggle("break-muted",rows[i].row.classList.contains("break-muted"));
    for(const r of [live,live.mix].filter(Boolean)){r.solo.classList.toggle("auto-solo",automatic&&autoSolo===i&&!manualSoloActive());r.mute.classList.toggle("auto-muted",p01Muted||automatic&&!performanceFill()&&!autoAllowed(i));r.mute.classList.toggle("p01-auto-muted",p01Muted)}
   }
  }
  syncSequenceRows();updateTimeline();
  if(performance01.on){updatePerformanceFx(performanceFill(),performanceBreak(performanceFill()));updatePerformanceDisplay()}
}
function clearEvents(){
  clearRepeat();
  queuedFill=0;fillBarsQueued=0;fillHeld=false;queuedBreak=0;activeFill=0;breakActive=false;vCrashPending=false;clearRit();clearTimedFx();
  queuedM.fill(0);queuedS.fill(0);barM.fill(false);barS.fill(false);previousBarM.fill(false);previousBarS.fill(false);updateMS();
  if(queuedBass!==null){bassChoice=bassActive;queuedBass=null;$("bassSelect").value=bassChoice;applyBass(bassChoice)}
  if(queuedMelody!==null){melodyChoice=melodyActive;queuedMelody=null;$("melodySelect").value=melodyChoice;melodyLabel()}
  if(queuedArp!==null){arpChoice=arpActive;queuedArp=null;$("arpSelect").value=arpChoice;arpLabel()}
  if(queuedPreset!==null){selected=activePreset;queuedPreset=null;updatePresetDetails()}
  updateEventStatus();
}
function queueFill(n){
 if(fillHeld){fillHeld=false;activeFill=queuedFill=fillBarsQueued=0}
 const timing=tapTiming();
 if(!timing.now){
  fillBarsQueued=queuedFill===n?Math.min(32,fillBarsQueued+1):1;queuedFill=n;
 }else if(activeFill===n){
  queuedFill=n;fillBarsQueued=Math.min(32,fillBarsQueued+1);
 }else{
  activeFill=n;fillBarsQueued=timing.late&&!timing.ahead?1:0;queuedFill=fillBarsQueued?n:0;
 }
 updateEventStatus();
}
function holdFill(){
 const n=activeFill||queuedFill||(autoPerforming()?autoFill:0);
 if(!n||fillHeld)return;
 fillHeld=true;
 if(activeFill||(autoPerforming()&&autoFill)){
   activeFill=n;queuedFill=fillBarsQueued=0;
 }
 updateEventStatus();
}
function cancelFill(){
 clearRepeat();
 fillHeld=false;activeFill=queuedFill=fillBarsQueued=0;
 if(styleActive()){autoReset();refreshPlayback();updateArrangement()}
 barHadFill=false;crashDue=false;crashPending=false;if(!manualSoloActive())soloOccurred=false;vCrashPending=true;
 updateEventStatus();
}
function queueBreak(){queuedBreak=Math.min(32,queuedBreak+1);updateEventStatus()}
function startBar(){
  barNumber++;scheduledBarStart=nextTime;
  const manuallyQueued={rhythm:queuedPreset!==null,bass:queuedBass!==null,melody:queuedMelody!==null,arp:queuedArp!==null};
  if(queuedPreset!==null)applyPreset(queuedPreset);else advanceDrums(barNumber);
  if(queuedBass!==null)applyBass(queuedBass);else advanceBass(barNumber,false);
  if(queuedMelody!==null)applyMelody(queuedMelody,false);else advanceMelody(barNumber,false);
  if(queuedArp!==null)applyArp(queuedArp,false);else advanceArp(barNumber,false);
  previousBarM=barM.slice();previousBarS=barS.slice();
  barM=queuedM.map(v=>v>0);barS=queuedS.map(v=>v>0);queuedM=queuedM.map(v=>Math.max(0,v-1));queuedS=queuedS.map(v=>Math.max(0,v-1));updateMS(nextTime);
  if(fillHeld){activeFill=activeFill||queuedFill;queuedFill=fillBarsQueued=0}else{activeFill=queuedFill;if(queuedFill){fillBarsQueued=Math.max(0,fillBarsQueued-1);if(!fillBarsQueued)queuedFill=0}}breakActive=queuedBreak>0;if(breakActive)queuedBreak--;
  advanceFx(nextTime);advanceAuto();advancePerformancePatterns(manuallyQueued);advanceCrash();refreshPlayback();
}
let currentGridStep=-1;
function visual(step,bar,fill,brk,token,rate,phraseIndex,hits,audioTime,duration){
  if(!running||generation!==token)return;
  if(currentGridStep>=0){headCells[currentGridStep].classList.remove("head-play");cells.forEach(row=>row[currentGridStep].classList.remove("playhead"))}
  rememberP01Step(bar,phraseIndex,step,hits);
  if(performance01.on){const p=performance01;p.timelineTick=(bar-1)*16+step;p.timelineTime=audioTime;p.timelineDuration=duration;

  }
  currentStep=step;currentGridStep=phraseIndex*16+step;headCells[currentGridStep].classList.add("head-play");cells.forEach(row=>row[currentGridStep].classList.add("playhead"));
  Array.from($("beats").children).forEach((c,i)=>c.classList.toggle("on",i===Math.floor(step/4)));
  $("position").textContent=(Math.floor(step/4)+1)+" . "+((step%4)+1);
  updateTempoFX((bar-1)*16+step,rate);
  if(visibleBar!==bar){visibleBar=bar;$("barDisplay").textContent="BAR "+String(bar).padStart(2,"0")+" · 4/4";updateEventStatus()}
  syncSequenceRows();
  if(performance01.on)updatePerformanceDisplay();
}
function schedule(){
  if(!running||!ctx)return;
  const token=generation;
  // Keep a short horizon so performance controls remain responsive.
  if(nextTime<ctx.currentTime-.12)nextTime=ctx.currentTime+.025;
  while(nextTime<ctx.currentTime+.045){
    if(nextStep===0)startBar();
    const step=nextStep,bar=barNumber,fill=activeFill||(autoPerforming()?autoFill:0),brk=isBreakFill(fill)||(!fill&&(breakActive||(autoPerforming()&&autoDrop))),tick=(bar-1)*16+step;
    if(ritEndTick!==null&&tick>=ritEndTick){ritStartTick=null;ritEndTick=null;ritStartProgress=0}
    const rate=effectiveTempo(tick);
    const duration=60/rate/4*(step%2===0?1+swing:1-swing);
    const anchor={time:nextTime,step,tick,duration};repeatAnchors.push(anchor);if(repeatAnchors.length>64)repeatAnchors.shift();postRepeatStep(anchor);
    const data=fill?fillPatterns[fill]:(playedPattern||pattern);
    performanceTick(step,nextTime,fill,brk);
    if(fill)barHadFill=true;
    if(soloActive())soloOccurred=true;
    if(vCrashPending&&step%4===0){transitionCrash(nextTime,true);vCrashPending=false;crashPending=false;crashDue=false;updateEventStatus()}
    else if(crashDue&&step===crashStep){
      if(soloActive())crashPending=true;
      else transitionCrash(nextTime);
      crashDue=false;
    }
    const liveHits=performance01.on?Array(voices.length).fill(false):null,hitTimes=liveHits?Array(voices.length).fill(Infinity):null, playedNotes=liveHits?{}:null;
    for(let i=0;i<voices.length;i++){
      if(effectiveBlocked(i)||(brk&&voices[i].low&&(!heldS[i]||breakActive||isBreakFill(activeFill)))||(!fill&&!autoAllowed(i)))continue;
      if(!isBassVoice(i)&&!(i===SNAP?pattern[SNAP][step]:data[i][step]))continue;
      const velocity=(step%4===0?1:.77)*(.94+Math.random()*.12)*(i>=4&&step%2===1?.85:1);
      if(isBassVoice(i)){
        const events=bassNoteEvents(i,step,bar,rate,duration);
        if(playedNotes)playedNotes[i]=events.map(e=>({note:e.note+noteRoot(i),time:nextTime+e.offset,offset:e.offset,length:e.length||duration}));
        if(liveHits){liveHits[i]=events.length>0&&performanceGain(i)>0;if(liveHits[i])hitTimes[i]=nextTime+Math.min(...events.map(e=>e.offset))}
        for(const event of events)hit(i,nextTime+event.offset,velocity,step,bar,false,event.note,event.length);
        continue;
      }
      if(liveHits){liveHits[i]=levels[i]>0||(i===0&&kickLayer.on&&kickLayer.volume>0);if(liveHits[i])hitTimes[i]=nextTime}
      hit(i,nextTime,velocity*(fill&&i===2?.75:1),step,bar);
      if(fill&&((fill%5===3&&i>=8&&i<BASS&&step>=12&&step%2)||(fill%5===0&&i===2&&step>=12)))hit(i,nextTime+60/rate/8,i===2?.46:.62,step,bar);
    }
    if(liveHits){
     p01TimelineHistory.set(tick,{tick,time:nextTime,duration,hits:liveHits.slice(),hitTimes,playedNotes,phraseIndex:drumPhraseIndex});
     for(const k of p01TimelineHistory.keys())if(k<tick-96)p01TimelineHistory.delete(k);
    }
    const phraseIndex=drumPhraseIndex,audioTime=nextTime;setTimeout(()=>visual(step,bar,fill,brk,token,rate,phraseIndex,liveHits,audioTime,duration),Math.max(0,(audioTime-ctx.currentTime)*1000));
    smooth(delay.delayTime,delaySeconds(rate),.09);
    nextTime+=duration;
    nextStep=(step+1)%16;
  }
}
function showAudioError(e){$("eventStatus").textContent="Audio unavailable: "+e.message}
async function togglePlay(){
  if(running){stop();return}
  if(starting)return; starting=true; $("play").disabled=true; $("playLabel").textContent="LOADING";
  try{
    setupAudio();await ctx.resume();
    await installRepeat();
    if(!kitReady)await loadKit(kit);
    if(running)return;
    clearRepeat(true);performance01.tempoStepBar=0;performance01.tempoTarget=null;generation++;running=true;barNumber=0;visibleBar=0;nextStep=0;nextTime=ctx.currentTime+.045; bassPhraseStart=1;melodyPhraseStart=1;arpPhraseStart=1;drumPhraseStart=1;advanceDrums(1);autoReset();resetCrash();resetSidechain();
    runBus.gain.cancelScheduledValues(ctx.currentTime);runBus.gain.setTargetAtTime(1,ctx.currentTime,.009);
    $("play").setAttribute("aria-pressed","true");$("playIcon").textContent="■";$("playLabel").textContent="STOP";
    $("engineLed").classList.add("on");$("engineText").textContent="RUNNING";
    schedule();timer=setInterval(schedule,15);if(performance01.on)updatePerformanceDisplay();
  }catch(e){showAudioError(e);$("playLabel").textContent="PLAY"}finally{starting=false;$("play").disabled=false}
}
function stop(){
  clearRepeat(true);resetSidechain();delete lastAcidPitch[BASS];delete lastAcidPitch[MELODY];delete lastAcidPitch[ARP];running=false;generation++;clearInterval(timer);timer=null;barNumber=0;visibleBar=0;nextStep=0;nextTime=0;
  for(const hits of seqHitEvents)hits.length=0;updateTimeline();
  if(ctx)smooth(runBus.gain,0,.009);
  $("play").setAttribute("aria-pressed","false");$("playIcon").textContent="▶";$("playLabel").textContent="PLAY";
  $("engineLed").classList.remove("on");$("engineText").textContent="STANDBY";
  $("barDisplay").textContent="BAR 01 · 4/4";$("position").textContent="1 . 1";
  if(currentGridStep>=0){headCells[currentGridStep].classList.remove("head-play");cells.forEach(row=>row[currentGridStep].classList.remove("playhead"))}currentStep=currentGridStep=-1;drumPhraseStart=1;advanceDrums(1);
  Array.from($("beats").children).forEach(c=>c.classList.remove("on"));
  activeFill=0;breakActive=false;queuedFill=0;fillBarsQueued=0;fillHeld=false;queuedBreak=0;vCrashPending=false;clearRit();clearTimedFx();autoReset();resetCrash();updateArrangement();
  queuedM.fill(0);queuedS.fill(0);barM.fill(false);barS.fill(false);previousBarM.fill(false);previousBarS.fill(false);updateMS();
  if(queuedPreset!==null)applyPreset(queuedPreset);if(queuedBass!==null)applyBass(queuedBass);else advanceBass(1,false);if(queuedMelody!==null)applyMelody(queuedMelody,false);else advanceMelody(1,false);if(queuedArp!==null)applyArp(queuedArp,false);else advanceArp(1,false);refreshPlayback();
  if(performance01.on)resetPerformanceAudio();
  updateEventStatus();
}
$("performanceToggle").onclick=togglePerformance01;
$("performanceFollow").onclick=()=>{performance01.follow=!performance01.follow;updatePerformanceDisplay()};
if(typeof ResizeObserver!=="undefined")new ResizeObserver(()=>{if(performance01.on)paintP01Monitor()}).observe($("p01Grid"));
document.querySelectorAll("[data-p01-window]").forEach(btn=>btn.onclick=()=>window.jimmyWindows?.showWindow(btn.dataset.p01Window));
drawHeader();applyBass(0,false);applyMelody(melodyChoice,false);applyArp(arpChoice,false);buildGrid();buildDrumVoiceControls();buildLivePads();buildMultibandUI();updateMelodyControls();updateTempoLock();updateMSMode();updateEventStatus();updateFilters();updateEffectModes();updateTempoFX(0);refreshPlayback();
$("hiCutFreq").value=sliderFromHz(hiCutHz,150,18000);$("hiPassFreq").value=sliderFromHz(hiPassHz,30,6000);
function chooseBass(n){
 bassChoice=n;
 $("bassSelect").value=n;
 if(running){queuedBass=n===bassActive?null:n;if(queuedBass!==null)$("bassHint").textContent="Queued · next bar";else bassLabel()}else applyBass(n);
 updateEventStatus();
}
$("bassSelect").onchange=e=>chooseBass(Number(e.target.value));
$("melodySelect").onchange=e=>chooseMelody(Number(e.target.value));
$("melodyRoot").onchange=e=>{melodyRoot=Number(e.target.value);renderSteps()};
$("melodySound").onchange=e=>{melodySound=e.target.value};
$("arpSelect").onchange=e=>chooseArp(Number(e.target.value));
$("arpRoot").onchange=e=>{arpRoot=Number(e.target.value);renderSteps()};
$("arpSound").onchange=e=>{arpSound=e.target.value};
$("arpRelease").addEventListener("input",e=>{arpRelease=Number(e.target.value);$("arpReleaseValue").textContent=arpRelease+"%"});

$("melodyReleaseVariation").addEventListener("input",e=>{melodyReleaseVariation=Number(e.target.value);updateMelodyControls()});
$("sidechainToggle").onclick=()=>{sidechainOn=!sidechainOn;if(!sidechainOn)resetSidechain();updateMelodyControls()};
$("sidechainDepth").addEventListener("input",e=>{sidechainDepth=Number(e.target.value);if(!sidechainDepth)resetSidechain();updateMelodyControls()});

$("kitSelect").onchange=e=>{kit=e.target.value;updateKitLabels();kitReady=false;if(ctx)loadKit(kit);else $("kitStatus").textContent="Loading kit on first play"};
for(const type of ["mute","solo"])$(type+"Control").onclick=()=>toggleMSMode(type);
$("soloHold").onclick=()=>toggleHoldMode("solo");$("muteHold").onclick=()=>toggleHoldMode("mute");$("clearHolds").onclick=clearHolds;
$("hiCut").onclick=()=>toggleFX("cut");$("hiPass").onclick=()=>toggleFX("pass");$("releaseOn").onclick=()=>toggleFX("release");
 $("filterControl").onclick=()=>{filterTimed=!filterTimed;for(const k of ["cut","pass"]){queuedFx[k]=0;setFxActive(k,false)}updateEffectModes();updateFilters();updateEventStatus()};
 $("releaseControl").onclick=()=>{snareDefaultOn=false;releaseTimed=!releaseTimed;for(const k of releaseKinds){queuedFx[k]=0;setFxActive(k,false)}updateEffectModes();updateFilters();updateEventStatus()};
 $("clearFilters").onclick=()=>{queuedFx.cut=queuedFx.pass=0;hiCutOn=hiPassOn=false;updateFilters();updateEventStatus()};
 $("clearRelease").onclick=()=>{snareDefaultOn=false;for(const k of releaseKinds){queuedFx[k]=0;setFxActive(k,false)}updateFilters();updateEventStatus()};
 $("releaseAmount").addEventListener("input",e=>changeRelease("release",e.target.value));
 for(const k of Object.keys(releaseGroups)){$(k+"ReleaseOn").onclick=()=>toggleFX(k);$(k+"ReleaseAmount").addEventListener("input",e=>changeRelease(k,e.target.value))}
 $("bassRoot").onchange=e=>{bassRoot=Number(e.target.value);renderSteps();Array.from($("bassPitch").children).forEach(option=>{const note=Number(option.value)+bassRoot;option.textContent=noteNames[(note%12+12)%12]+(2+Math.floor(note/12))})};$("bassSound").onchange=e=>{bassSound=e.target.value};
 $("pitchEdit").onclick=()=>{bassPitchEdit=!bassPitchEdit;$("pitchEdit").setAttribute("aria-pressed",String(bassPitchEdit))};$("bassPitch").onchange=e=>{bassPaintNote=Number(e.target.value);bassPitchEdit=true;$("pitchEdit").setAttribute("aria-pressed","true")};
$("hiCutFreq").addEventListener("input",e=>{hiCutHz=hzFromSlider(e.target.value,150,18000);updateFilters()});
$("hiPassFreq").addEventListener("input",e=>{hiPassHz=hzFromSlider(e.target.value,30,6000);updateFilters()});
$("halfTempo").onclick=()=>{if(tempoLocked)return;halfTempo=!halfTempo;updateTempoFX(running?nextTickNumber():0);if(ctx)smooth(delay.delayTime,delaySeconds(effectiveTempo(running?nextTickNumber():0)),.09)};
$("rit").onclick=triggerRit;
$("ritPercent").addEventListener("input",e=>{ritPct=Number(e.target.value);updateTempoFX(running?nextTickNumber():0)});
function focusBankItem(root,attr,i,scroll=false){
 const item=root.querySelector("[data-"+attr+"='"+i+"']");
 if(scroll)item?.scrollIntoView({block:"nearest",inline:"nearest"});
 item?.focus({preventScroll:true});
}
function openBank(){
 if($("patternBank").open)return;
 bankPreview=selected;$("rhythmPicker").setAttribute("aria-expanded","true");$("patternBank").showModal();renderBank();
 focusBankItem($("bankGrid"),"preset",selected,true);
}
function closeBank(){
 bankPreview=null;$("patternBank").close();$("rhythmPicker").setAttribute("aria-expanded","false");renderBank();
}
function moveBank(n){
 bankPreview=((bankPreview??selected)+n+presets.length)%presets.length;
 renderBank();focusBankItem($("bankGrid"),"preset",bankPreview,true);
}
function bassBankState(type){
 if(type==="arp")return {patterns:arpPatterns,choice:arpChoice,active:arpActive,queued:queuedArp,picker:"arpPicker",title:"ARP SYNTH 1 · PATTERNS"};
 return type==="melody"?{patterns:melodicPatterns,choice:melodyChoice,active:melodyActive,queued:queuedMelody,picker:"melodyPicker",title:"MELODIC BASSLINE 2 · PATTERNS"}:
 {patterns:bassPatterns,choice:bassChoice,active:bassActive,queued:queuedBass,picker:"bassPicker",title:"BASSLINE 1 · PATTERNS"};
}
function renderBassBank(){
 for(const type of ["bass","melody","arp"]){
  const st=bassBankState(type);
  $(st.picker).querySelector("span").textContent=st.patterns[st.choice].name+(st.queued!==null?" · queued":"");
 }
 if(!bassBankType)return;
 const st=bassBankState(bassBankType);
 $("bassBankGrid").querySelectorAll("[data-bass-pattern]").forEach(b=>{
  const i=Number(b.dataset.bassPattern);
  b.setAttribute("aria-pressed",String(i===st.choice));b.classList.toggle("queued",st.queued===i);
  b.classList.toggle("keyboard-preview",bassBankPreview===i&&$("bassPatternBank").open);
 });
 const current=st.queued!==null?st.patterns[st.queued].name+" · next bar":st.patterns[st.active].name+" · active";
 const text=bassBankPreview!==null&&bassBankPreview!==st.choice?"Browse: "+st.patterns[bassBankPreview].name+" · Enter to select | "+current:current;
 if($("bassBankQueue").textContent!==text)$("bassBankQueue").textContent=text;
}
function selectBassBank(i){
 if(!bassBankType)return;
 bassBankPreview=i;
 if(bassBankType==="arp")chooseArp(i);else if(bassBankType==="melody")chooseMelody(i);else chooseBass(i);
 renderBassBank();
}
function openBassBank(type){
 if($("bassPatternBank").open)return;
 bassBankType=type;const st=bassBankState(type);bassBankPreview=st.choice;
 $("bassBankTitle").textContent=st.title;const grid=$("bassBankGrid");grid.replaceChildren();
 st.patterns.forEach((p,i)=>{
  const button=document.createElement("button");button.type="button";button.className="bank-item";button.dataset.bassPattern=i;
  const title=document.createElement("strong");title.textContent=p.name;button.append(title);
  const detail=document.createElement("small");
  detail.textContent=p.name==="Off"?"Silence this bassline":type==="bass"&&i===0?"Follow the rhythm":((p.bars?.length||1)===1?"1 bar":p.bars.length+" bars");
  button.append(detail);button.onclick=()=>selectBassBank(i);grid.append(button);
 });
 $(st.picker).setAttribute("aria-expanded","true");$("bassPatternBank").showModal();renderBassBank();
 focusBankItem(grid,"bass-pattern",bassBankPreview,true);
}
function closeBassBank(){
 if(bassBankType)$(bassBankState(bassBankType).picker).setAttribute("aria-expanded","false");
 bassBankType=null;bassBankPreview=null;$("bassPatternBank").close();renderBassBank();
}
function moveBassBank(n){
 const st=bassBankState(bassBankType),length=st.patterns.length;
 bassBankPreview=((bassBankPreview??st.choice)+n+length)%length;renderBassBank();
 focusBankItem($("bassBankGrid"),"bass-pattern",bassBankPreview,true);
}
$("bankTop").onclick=$("bankBottom").onclick=$("rhythmPicker").onclick=openBank;
$("closeBank").onclick=closeBank;
$("bassPicker").onclick=()=>openBassBank("bass");
$("melodyPicker").onclick=()=>openBassBank("melody");
$("arpPicker").onclick=()=>openBassBank("arp");
$("closeBassBank").onclick=closeBassBank;
$("patternBank").addEventListener("cancel",e=>{e.preventDefault();closeBank()});
$("bassPatternBank").addEventListener("cancel",e=>{e.preventDefault();closeBassBank()});
$("presetSelect").addEventListener("change",e=>choosePreset(Number(e.target.value)));
$("prevPreset").onclick=()=>choosePreset(selected-1);$("nextPreset").onclick=()=>choosePreset(selected+1);
$("tempoLock").onclick=toggleTempoLock;
$("tempoMode").onclick=()=>{keepTempo=!keepTempo;updateTempoMode();if(!keepTempo&&!tempoLocked)setReferenceTempo(presets[activePreset].bpm)};
$("bpm").addEventListener("change",()=>setReferenceTempo($("bpm").value||bpm));
$("bpmDown").onclick=()=>setReferenceTempo(bpm-1);$("bpmUp").onclick=()=>setReferenceTempo(bpm+1);
let taps=[];$("tapTempo").onclick=()=>{if(tempoLocked)return;const now=performance.now();if(taps.length&&now-taps[taps.length-1]>2200)taps=[];taps.push(now);if(taps.length>6)taps.shift();if(taps.length>1)setReferenceTempo(60000/((now-taps[0])/(taps.length-1)))};
$("play").onclick=togglePlay;for(let n=1;n<=10;n++)$("fill"+n).onclick=()=>queueFill(n);
for(let n=1;n<=5;n++){
 $("var"+n).onclick=()=>{variation=n;refreshPlayback();updateArrangement()};
 $("autoInt"+n).onclick=()=>{autoIntensity=n;autoEnabled=true;autoVariant=autoIntensity;refreshPlayback();updateArrangement();updateEventStatus()};
 $("autoSpeed"+n).onclick=()=>{if(!styleActive())return;autoSpeed=n;updateArrangement()};
}
$("autoToggle").onclick=()=>{autoEnabled=!autoEnabled;autoVariant=autoEnabled?autoIntensity:1;refreshPlayback();updateArrangement();updateEventStatus()};
$("styleToggle").onclick=()=>{changeStyleEnabled=!changeStyleEnabled;autoReset();refreshPlayback();updateArrangement();updateEventStatus()};
$("tempoQ").onclick=()=>tempoShift(-20);$("tempoW").onclick=()=>tempoShift(-10);$("tempoE").onclick=()=>tempoStep(-1);$("tempoR").onclick=resetTempoShift;$("tempoT").onclick=()=>tempoStep(1);$("tempoY").onclick=()=>tempoShift(10);$("tempoU").onclick=()=>tempoShift(20);$("tempoS").onclick=saveTempoShift;
updateArrangement();updateCrash();
$("crashToggle").onclick=()=>{crashEnabled=!crashEnabled;if(!crashEnabled)resetCrash();updateCrash()};
$("crashBeat1").onclick=()=>{crashBeat=1;updateCrash()};
$("crashBeat2").onclick=()=>{crashBeat=2;updateCrash()};
$("crashLevel").addEventListener("input",e=>{crashVolume=Number(e.target.value)/100;updateCrash()});
function endRepeatTouch(pointerId){
 const touch=repeatTouches.get(pointerId);if(!touch)return;
 repeatTouches.delete(pointerId);if(repeatNode)repeatNode.port.postMessage({type:"touch-release",id:touch.id});
 if(!repeatTouches.size&&!repeatHeldKeys.length&&!repeatLatch)repeatAudioDivision=0;
 syncRepeat();
}
for(const n of [4,8,16,64]){
 const btn=$("repeat"+n);let ignoreTouchClickUntil=0;
 btn.addEventListener("contextmenu",e=>e.preventDefault());
 btn.addEventListener("pointerdown",e=>{
  if(e.pointerType==="mouse")return;
  e.preventDefault();ignoreTouchClickUntil=Date.now()+700;
  if(repeatLatchId!==null)releaseRepeatTrigger(repeatLatchId);
  repeatLatch=0;repeatLatchId=null;
  repeatTouches.set(e.pointerId,{division:n,id:newRepeatTrigger(n,true)});
  btn.setPointerCapture?.(e.pointerId);syncRepeat();
 });
 for(const event of ["pointerup","pointercancel","lostpointercapture"])btn.addEventListener(event,e=>{
  if(repeatTouches.has(e.pointerId)){ignoreTouchClickUntil=Date.now()+700;endRepeatTouch(e.pointerId)}
 });
 btn.addEventListener("click",e=>{
  if(e.pointerType==="touch"||e.pointerType==="pen"||(e.detail!==0&&!e.pointerType&&Date.now()<ignoreTouchClickUntil))return;
  latchRepeat(n);
 });
}
window.addEventListener("blur",()=>{for(const id of [...repeatTouches.keys()])endRepeatTouch(id)});
updateRepeatUI();
$("holdFill").onclick=holdFill;$("cancelFill").onclick=cancelFill;$("break").onclick=queueBreak;$("cancelEvents").onclick=clearEvents;
$("master").addEventListener("input",e=>{volume=Number(e.target.value)/100;$("masterValue").value=e.target.value+"%";if(ctx)smooth(master.gain,volume*.65)});
$("swing").addEventListener("input",e=>{baseSwing=swing=Number(e.target.value)/100;$("swingValue").value=e.target.value+"%";if(performance01.on&&running){performance01.swingTarget=swing;if(performance01.wetRamps)delete performance01.wetRamps.swingLive;updatePerformanceDisplay()}});
for(const key of masterFxKeys)$("fx-"+key).addEventListener("input",e=>{masterFxBase[key]=Number(e.target.value)/100;updateMasterFx();if(performance01.on)updatePerformanceDisplay()});
$("fxRate").oninput=e=>{masterFxRate=Number(e.target.value)/100;$("fxRateValue").textContent=masterFxRate.toFixed(2)+" Hz";if(masterFxNodes)smooth(masterFxNodes.lfo.frequency,masterFxRate,.08)};
$("fxBits").oninput=e=>{masterFxBits=Number(e.target.value);$("fxBitsValue").textContent=masterFxBits+" bit";if(masterFxNodes)masterFxNodes.shaper.curve=crusherCurve(masterFxBits)};
$("space").addEventListener("input",e=>{space=Number(e.target.value)/100;performance01.delayWet=-1;updateP01AdditionalFx();if(performance01.on)updatePerformanceDisplay()});
$("delayDivision").onchange=e=>{delayDivision=Number(e.target.value);if(ctx)smooth(delay.delayTime,delaySeconds(effectiveTempo(running?nextTickNumber():0)),.06)};
$("delayFeedback").addEventListener("input",e=>{delayFeedback=Number(e.target.value)/100;$("delayFeedbackValue").textContent=e.target.value+"%";if(ctx)smooth(feedback.gain,delayFeedback)});
$("reverbAmount").addEventListener("input",e=>{reverbAmount=Number(e.target.value)/100;
 if(performance01.on&&running){performance01.wet=-1;updatePerformanceFx(performanceFill(),performanceBreak(performanceFill()));updatePerformanceDisplay()}
 else{$("reverbAmountValue").textContent=e.target.value+"%";if(ctx)smooth(reverbWet.gain,reverbAmount*.7);performance01.wet=reverbAmount}
});
$("reverbSize").onchange=e=>{reverbSize=Number(e.target.value);if(performance01.on&&running){performance01.room=-1;updatePerformanceFx(performanceFill(),performanceBreak(performanceFill()))}else{if(ctx){reverbNode.buffer=makeRoom(reverbSize);appliedRoom=reverbSize}performance01.room=reverbSize}};
$("clapReverbAmount").oninput=e=>{clapReverbAmount=Number(e.target.value)/100;$("clapReverbAmountValue").textContent=e.target.value+"%";if(ctx&&clapReverbWet)smooth(clapReverbWet.gain,clapReverbAmount*.7);if(performance01.on)updatePerformanceDisplay()};
$("clapReverbSize").onchange=e=>{clapReverbSize=Number(e.target.value);if(ctx&&clapReverbNode)clapReverbNode.buffer=makeRoom(clapReverbSize);if(performance01.on)updatePerformanceDisplay()};
for(const [key,i] of [["bassCutoff",BASS],["melodyCutoff",MELODY],["arpCutoff",ARP]]){$(key).addEventListener("input",e=>setBassCutoff(i,Number(e.target.value)));setBassCutoff(i,i===ARP?arpCutoff:i===BASS?bassCutoff:melodyCutoff)}
bindVolumeDrag($("bassVolume"),BASS,true);bindVolumeDrag($("melodyVolume"),MELODY,true);bindVolumeDrag($("arpVolume"),ARP,true);
for(const [key,set,unit] of [["acidSlide",v=>acidSlide=v,"%"],["acidSlideTime",v=>acidSlideTime=v," ms"],["acidResonance",v=>acidResonance=v,"%"],["acidAccent",v=>acidAccent=v,"%"],["acidEnv",v=>acidEnv=v,"%"],["acidDrive",v=>acidDrive=v,"%"]]){
 $(key).addEventListener("input",e=>{const v=Number(e.target.value);set(v);$(key+"Value").textContent=v+unit});
}
for(const [prefix,i] of [["bass",BASS],["melody",MELODY],["arp",ARP]]){
 const a=arpSettings[i];
 for(const [suffix,key,convert] of [["Mode","mode",String],["Rate","rate",Number],["Chord","chord",String],["Oct","oct",Number]])$(prefix+"Arp"+suffix).onchange=e=>a[key]=convert(e.target.value);
 $(prefix+"ArpGate").addEventListener("input",e=>{a.gate=Number(e.target.value)/100;$(prefix+"ArpGateValue").textContent=e.target.value+"%"});
}
for(const [kind,id,min,max] of [["low","kickLowCut",20,500],["high","kickHighCut",150,18000]]){
 $(id).onclick=()=>{kickFX[kind]=!kickFX[kind];updateKickFilters()};
 $(id+"Freq").addEventListener("input",e=>{kickFX[kind+"Hz"]=hzFromSlider(e.target.value,min,max);kickFX[kind]=true;updateKickFilters()});
}
updateKickFilters();
$("unmuteAll").onclick=$("clearTopMS").onclick=clearMS;
$("clearSolos").onclick=()=>clearMSBank("solo");$("clearMutes").onclick=()=>clearMSBank("mute");
$("resetPattern").onclick=()=>{resetDrums();refreshPlayback()};
$("clearPattern").onclick=()=>{resetDrums(true);refreshPlayback()};
async function triggerManualCrash(){
 try{setupAudio();await ctx.resume();transitionCrash(ctx.currentTime+.005,true,running?drumDuck:auditionBus)}
 catch(error){showAudioError(error)}
}
function setKeyboardHelp(open){
 const help=$("keyboardHelp");help.hidden=!open;$("keyboardCommands").setAttribute("aria-expanded",String(open));
 if(open){help.scrollTop=0;$("closeKeyboardHelp").focus({preventScroll:true})}
 else $("keyboardCommands").focus({preventScroll:true});
}
$("keyboardCommands").onclick=()=>setKeyboardHelp($("keyboardHelp").hidden);
$("closeKeyboardHelp").onclick=()=>setKeyboardHelp(false);

document.addEventListener("keydown",e=>{
 const key=e.key.toLowerCase();const typing=e.target.tagName==="TEXTAREA"||(e.target.tagName==="INPUT"&&!["range","checkbox","button"].includes(e.target.type))||e.target.isContentEditable;
 if(!$("keyboardHelp").hidden){if(key==="escape"){e.preventDefault();setKeyboardHelp(false)}return}
 if(typing||e.ctrlKey||e.metaKey||e.altKey)return;
 if($("patternBank").open){
  if(key==="arrowup"||key==="arrowdown"||key==="arrowleft"||key==="arrowright"){e.preventDefault();moveBank(key==="arrowup"||key==="arrowleft"?-1:1);return}
  if(key==="enter"&&bankPreview!==null&&e.target.id!=="closeBank"){e.preventDefault();choosePreset(bankPreview);return}
  if(key==="escape"){e.preventDefault();closeBank();return}
 }
 if($("bassPatternBank").open){
  if(key==="arrowup"||key==="arrowdown"||key==="arrowleft"||key==="arrowright"){e.preventDefault();moveBassBank(key==="arrowup"||key==="arrowleft"?-1:1);return}
  if(key==="enter"&&bassBankPreview!==null&&e.target.id!=="closeBassBank"){e.preventDefault();selectBassBank(bassBankPreview);return}
  if(key==="escape"){e.preventDefault();closeBassBank();return}
 }
 if(["x","z","a","d"].includes(key)&&!e.repeat&&e.target.tagName!=="SELECT"&&window.jimmyWindows){e.preventDefault();window.jimmyWindows.shortcut(key);return}
 if(e.target.tagName==="SELECT")return;
 if(key!=="x"&&key!=="z")window.jimmyWindows?.keyActivity(key,e.shiftKey,e.target);
 if(/^[0-9]$/.test(key)){
  e.preventDefault();if(e.repeat)return;
  if(key==="1")clearMS();
  else if(key==="2")toggleMS(0,"mute");
  else if(key==="0")triggerManualCrash();
  else {const id=({"3":"0","4":"2","5":"3","6":"perc","7":"13","8":"14","9":"15"})[key];document.querySelector('[data-quick-solo="'+id+'"]')?.click()}
  return;
 }
 if(key==="p"&&(e.shiftKey||e.key==="P")){e.preventDefault();if(!$("bassPatternBank").open)openBank();return}
 if(repeatKeys[key]){e.preventDefault();if(!e.repeat)holdRepeat(key);return}
 if(key==="arrowup"||key==="arrowdown"){if(e.target.tagName==="SELECT"||e.target.type==="range")return;e.preventDefault();choosePreset(selected+(key==="arrowup"?-1:1));return}
 if(e.key==="H"||(key==="h"&&e.shiftKey)){e.preventDefault();if(!e.repeat)$("halfTempo").onclick();return}
 if(key==="c"||e.key==="L"||(key==="l"&&e.shiftKey)){e.preventDefault();if(!e.repeat)$("releaseOn").onclick();return}
 const fillKey={g:1,h:2,j:3,k:4,l:5,"ø":5,b:6,n:7,m:8,",":9,".":10}[key];
 if(fillKey){e.preventDefault();if(!e.repeat)queueFill(fillKey);return}
 if(key==="f"){e.preventDefault();if(!e.repeat)holdFill();return}
 if(key==="v"){e.preventDefault();if(!e.repeat)cancelFill();return}
 if("qwertyu".includes(key)&&key.length===1){e.preventDefault();if(key==="r")resetTempoShift();else if(key==="e"||key==="t")tempoStep(key==="e"?-1:1);else tempoShift(({q:-20,w:-10,y:10,u:20})[key]);return}
 if(key==="s"&&!e.repeat){e.preventDefault();saveTempoShift();return}
 if(e.code==="Space"&&e.target.tagName!=="SELECT"&&e.target.type!=="range"){e.preventDefault();if(!e.repeat)togglePlay()}
});
document.addEventListener("keyup",e=>{const key=e.key.toLowerCase();if(repeatKeys[key]&&repeatHeldKeys.includes(key)){e.preventDefault();releaseRepeat(key)}});
window.addEventListener?.("blur",releaseAllRepeatKeys);
document.addEventListener("visibilitychange",()=>{if(document.hidden){clearRepeat();if(running&&ctx&&ctx.state==="suspended")stop()}});
