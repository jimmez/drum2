"use strict";
const $ = id => document.getElementById(id);
const voices = [
  {name:"Kick",color:"#ff995e",low:true,level:.83},
  {name:"Sub pulse",color:"#f3b273",low:true,level:.65},
  {name:"Snare",color:"#e6de9e",level:.48},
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
const symbols="123456789ABCDEFG";
const toPattern = preset => [...preset.p,preset.snap||""].map(s=>Array.from(symbols,c=>s.includes(c)));
const SEQ_BARS=4, SEQ_STEPS=64;
const mod=(n,m)=>((n%m)+m)%m;
const makeDrumPhrase=(preset,blank=false)=>Array.from({length:SEQ_BARS},()=>toPattern(preset).map(row=>blank?row.map(()=>false):row));
let drumPhrase=makeDrumPhrase(presets[0]),drumPhraseStart=1,drumPhraseIndex=0;
let selected=0, pattern=drumPhrase[0], muted=voices.map(()=>false), soloed=voices.map(()=>false), levels=voices.map(v=>v.level);
const SNAP=12, BASS=13, MELODY=14, ARP=15;
function advanceDrums(bar){drumPhraseIndex=mod(bar-drumPhraseStart,SEQ_BARS);pattern=drumPhrase[drumPhraseIndex]}
function resetDrums(blank=false,restart=false){
 drumPhrase=makeDrumPhrase(presets[activePreset],blank);
 if(restart){drumPhraseStart=running?Math.max(1,barNumber):1;drumPhraseIndex=0}
 pattern=drumPhrase[drumPhraseIndex];
}
const fourBars=rows=>Array.from({length:SEQ_BARS},(_,b)=>rows[b%rows.length].slice());
const timedBassMS={mute:{[BASS]:true,[MELODY]:true,[ARP]:true},solo:{[BASS]:true,[MELODY]:true,[ARP]:true}};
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
const defaultBass=[2,5,3,3,7,4,9,6,10,6,8,12,13,14,9,8,13,2,11,14,8,5,24,26,16,14];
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
 return Math.max(.10,1+(random*2-1)*melodyReleaseVariation/100);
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
const drumVoiceIds=[0,2,3,SNAP], drumOverrides=Object.fromEntries(drumVoiceIds.map(i=>[i,"kit"])), drumTunes=Object.fromEntries(drumVoiceIds.map(i=>[i,0])), drumEnabled=Object.fromEntries(drumVoiceIds.map(i=>[i,true]));
const customSampleNames={},customSoundRequests={};
const voiceControlKey={0:"kick",2:"snare",3:"clap",[SNAP]:"snap"};
function voiceEnabled(i){return drumEnabled[i]!==false}
function defaultVoiceSample(i,value=kit){return i===SNAP?"jj-snap-dry":kitMap[value][i]}
function chosenVoiceSample(i,value=kit){return drumOverrides[i]&&drumOverrides[i]!=="kit"?drumOverrides[i]:defaultVoiceSample(i,value)}
function tuneRatio(i){return Math.pow(2,(drumTunes[i]||0)/12)}
function updateDrumVoiceControls(i){
 const key=voiceControlKey[i],selected=drumOverrides[i],select=$("sound"+key);
 select.value=selected;
 $("tune"+key).value=drumTunes[i];$("tuneValue"+key).textContent=(drumTunes[i]>0?"+":"")+drumTunes[i]+" st";
 $("enable"+key).setAttribute("aria-pressed",String(voiceEnabled(i)));$("enable"+key).textContent=voiceEnabled(i)?"ON":"OFF";
 $("soundHint"+key).textContent=selected==="custom-"+key?(customSampleNames[i]||"Custom sample (session only)"):selected==="kit"?(i===SNAP?"Kit default · dry snap":"Follows drum kit"):kickSynths[selected]?"Original synthesized kick":"Independent sample";
}
function setDrumEnabled(i,on){drumEnabled[i]=on;updateDrumVoiceControls(i);updateMS();updateEventStatus()}
async function auditionVoice(i){
 try{setupAudio();await ctx.resume();const name=chosenVoiceSample(i);if(name)await Promise.all(sampleNames(name).map(ensureSample));hit(i,ctx.currentTime+.012,.9,Math.floor(Math.random()*16),0,true)}catch(e){showAudioError(e)}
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
 for(const i of drumVoiceIds){
  const key=voiceControlKey[i],select=$("sound"+key);select.innerHTML="";
  const options=[["kit","Kit default"],...drumChoices[i]];
  for(const [value,name] of options){const opt=document.createElement("option");opt.value=value;opt.textContent=name;select.append(opt)}
  select.onchange=e=>setDrumChoice(i,e.target.value);
  $("tune"+key).addEventListener("input",e=>{drumTunes[i]=Number(e.target.value);updateDrumVoiceControls(i)});
  $("test"+key).onclick=()=>auditionVoice(i);
  bindVolumeDrag($("vol"+key),i,true);
  $("enable"+key).onclick=()=>setDrumEnabled(i,!voiceEnabled(i));
  $("file"+key).onchange=e=>{importDrumSample(i,e.target.files?.[0]);e.target.value=""};
  updateDrumVoiceControls(i);
 }
}
const afroVoiceNames=["Warm kick","Dunun","Dry snare","Hand clap","Rim / stick","Shaker","Shekere","Low conga","High conga","Clave","Agogo bell","Talking drum"];
function voiceName(i){return kit==="afro"&&i<afroVoiceNames.length&&(!drumOverrides[i]||drumOverrides[i]==="kit")?afroVoiceNames[i]:voices[i].name}
function updateKitLabels(){
 rows.forEach((r,i)=>{const name=voiceName(i);r.aud.innerHTML='<i class="track-color"></i>'+name;r.aud.title="Audition "+name;r.level.title=name+" volume";r.level.setAttribute("aria-label",name+" volume");r.mute.setAttribute("aria-label","Mute "+name);r.solo.setAttribute("aria-label","Solo "+name);cells[i].forEach((cell,j)=>cell.setAttribute("aria-label",stepLabel(i,j)));const live=liveRows[i];if(live){live.aud.textContent=name;live.aud.title="Audition "+name;live.level.setAttribute("aria-label",name+" volume");live.mute.setAttribute("aria-label","Mute "+name);live.solo.setAttribute("aria-label","Solo "+name);live.mute.textContent=name;live.solo.textContent=name}})
}
function sampleNames(name){
 if(kickSynths[name])return [];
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
function manualMuted(i,m=barM){return muted[i]||heldM[i]||m[i]}
function effectiveBlocked(i,m=barM,s=barS,anySolo=anyManualSolo(s)){
 return !voiceEnabled(i)||manualMuted(i,m)||(anySolo&&!soloSelected(i,s));
}
let bpm=90, referenceBpm=90, tempoOffset=0, keepTempo=true, tempoLocked=true, swing=.13, space=.20, volume=.75;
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
 const factor=Math.min(releaseActive?releasePercent/100:1,autoPerforming()&&autoTight?autoTight/100:1);
 const group=i===0?"kick":i===2?"snare":(i===BASS||i===MELODY)?"bass":i>=3&&i<BASS?"perc":null;
 return Math.max(.05,factor*(group&&releaseGroups[group].active?releaseGroups[group].percent/100:1));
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
 for(const kind of fxKinds){if(!fxTimed(kind))continue;setFxActive(kind,queuedFx[kind]>0);queuedFx[kind]=Math.max(0,queuedFx[kind]-1)}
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
 $("hiCutValue").textContent=formatHz(hiCutHz);$("hiPassValue").textContent=formatHz(hiPassHz);$("releaseValue").textContent=releasePercent+"%";for(const k of Object.keys(releaseGroups))$(k+"ReleaseValue").textContent=releaseGroups[k].percent+"%";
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
let ctx, master, comp, sends, delay, feedback, wet, noiseBuffer, channels, runBus, auditionBus, cutStage, passStage, drumDuck,reverbNode,reverbWet,reverbSends;
let delayDivision=.75,delayFeedback=.35,reverbAmount=0,reverbSize=.9;
let bassCutoff=78,melodyCutoff=82,arpCutoff=85,acidSlide=35,acidSlideTime=90,acidResonance=55,acidAccent=35;
const bassFilters={},lastAcidPitch={};
let acidEnv=70,acidDrive=15;
const kickFX={low:false,high:false,lowHz:35,highHz:2500,stages:[]};
function kickFilterChain(input,dest){
 const low=filterStage(input,"highpass",kickFX.lowHz,kickFX.low),high=filterStage(low.out,"lowpass",kickFX.highHz,kickFX.high);
 high.out.connect(dest);kickFX.stages.push({low,high});
}
function updateKickFilters(){
 for(const [kind,id,min,max] of [["low","kickLowCut",20,500],["high","kickHighCut",150,18000]]){
  const on=kickFX[kind],hz=kickFX[kind+"Hz"],button=$(id);
  button.setAttribute("aria-pressed",String(on));button.textContent=(kind==="low"?"LOW CUT":"HIGH CUT")+" · "+(on?"ON":"OFF");
  $(id+"Value").textContent=formatHz(hz);
  $(id+"Freq").value=sliderFromHz(hz,min,max);
  for(const stages of kickFX.stages){const stage=stages[kind];smooth(stage.filter.frequency,hz,.025);smooth(stage.dry.gain,on?0:1);smooth(stage.wet.gain,on?1:0)}
 }
}
let kickAuditionBus;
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
   await ctx.audioWorklet.addModule("beat-repeat.js?v=24");
   const node=new window.AudioWorkletNode(ctx,"beat-repeat",{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2]});
   node.connect(master);runBus.connect(node);runBus.disconnect(master);repeatNode=node;
   node.port.onmessage=({data})=>{if(data.type==="repeat-state"){repeatAudioDivision=data.division;updateRepeatUI()}};
   updateRepeatUI();
  }catch(e){repeatUnavailable=true;updateRepeatUI()}
 })();
 await repeatInstall;
}

function setupAudio(){
  if(ctx)return;
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)throw new Error("Your browser does not support Web Audio.");
  ctx=new AC({latencyHint:"interactive"});
  master=ctx.createGain(); master.gain.value=volume*.65;
  comp=ctx.createDynamicsCompressor();comp.threshold.value=-15;comp.knee.value=20;comp.ratio.value=5;comp.attack.value=.003;comp.release.value=.15;
  passStage=filterStage(master,"highpass",hiPassHz,hiPassOn);cutStage=filterStage(passStage.out,"lowpass",hiCutHz,hiCutOn);cutStage.out.connect(comp);comp.connect(ctx.destination);
  runBus=ctx.createGain();runBus.gain.value=0;runBus.connect(master);
  drumDuck=ctx.createGain();drumDuck.gain.value=1;drumDuck.connect(runBus);
  auditionBus=ctx.createGain();auditionBus.gain.value=.85;auditionBus.connect(master);kickAuditionBus=ctx.createGain();kickFilterChain(kickAuditionBus,auditionBus);
  delay=ctx.createDelay(2);delay.delayTime.value=delaySeconds(effectiveTempo(0));feedback=ctx.createGain();feedback.gain.value=delayFeedback;
  wet=ctx.createGain();wet.gain.value=space*.65;
  const filter=ctx.createBiquadFilter();filter.type="bandpass";filter.frequency.value=1900;filter.Q.value=.45;
  delay.connect(filter);filter.connect(feedback);feedback.connect(delay);filter.connect(wet);wet.connect(drumDuck);
  reverbNode=ctx.createConvolver();reverbNode.buffer=makeRoom(reverbSize);reverbWet=ctx.createGain();reverbWet.gain.value=reverbAmount*.7;reverbNode.connect(reverbWet);reverbWet.connect(drumDuck);
  channels=voices.map((v,i)=>{const g=ctx.createGain();g.gain.value=effectiveBlocked(i)?0:levels[i];if(isBassVoice(i)){const f=ctx.createBiquadFilter();f.type="lowpass";f.frequency.value=bassCutoffFor(i);f.Q.value=.55;bassFilters[i]=f;g.connect(f);f.connect(runBus)}else if(i===0)kickFilterChain(g,drumDuck);else g.connect(drumDuck);return g});
  sends=channels.map((g,i)=>{if(i<2||isBassVoice(i))return null;const s=ctx.createGain();s.gain.value=i>=8?.65:i===2||i===3?.24:.32;g.connect(s);s.connect(delay);return s});
  reverbSends=channels.map((g,i)=>{if(i<2||isBassVoice(i))return null;const s=ctx.createGain();s.gain.value=i===2||i===3?.7:.48;g.connect(s);s.connect(reverbNode);return s});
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
function setBpm(value){
  if(tempoLocked){$("bpm").value=bpm;return}
  const n=Math.round(Number(value));if(!Number.isFinite(n))return;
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
function hit(i,t,velocity=1,step=0,bar=0,preview=false,noteOverride=null,lengthOverride=null){
  if(!ctx)return;
  const ratio=tuneRatio(i);
  const tone=(dest,time,options)=>osc(dest,time,{...options,freq:(options.freq??440)*ratio,end:(options.end??options.freq??440)*ratio},i),texture=(dest,time,options)=>noise(dest,time,{...options,freq:(options.freq??1800)*ratio,end:(options.end??options.freq??1800)*ratio},i);
  let d=preview?(i===0?kickAuditionBus:auditionBus):channels[i];const v=velocity*(preview?levels[i]:1)*.94;
  if(preview&&isBassVoice(i)){const f=ctx.createBiquadFilter();f.type="lowpass";f.frequency.value=bassCutoffFor(i);f.Q.value=.55;f.connect(auditionBus);d=f;setTimeout(()=>f.disconnect(),5000)}
  if(!preview&&!voiceEnabled(i))return;
  const sample=chosenVoiceSample(i),fallback=defaultVoiceSample(i);
  if(i===0&&kickSynths[sample]){
   const k=kickSynths[sample];tone(d,t,{freq:k.freq,end:k.end,amp:k.body*v,decay:k.decay,bend:k.bend});
   tone(d,t,{type:"triangle",freq:k.freq*1.8,end:k.end*2,amp:k.harm*v,decay:k.decay*.43,bend:k.bend*.65});
   texture(d,t,{type:"highpass",freq:2700,amp:k.click*v,decay:.024});return;
  }
  if(!isBassVoice(i)&&((sample&&playSample(sample,d,t,v,i))||(fallback&&fallback!==sample&&playSample(fallback,d,t,v,i))))return;
  const pitch=Math.pow(2,notes[(Math.floor(step/2)+bar+activePreset)%notes.length]/12);
  switch(i){
    case 0:
      tone(d,t,{freq:155,end:43,amp:1.0*v,decay:.31,bend:.055});texture(d,t,{type:"highpass",freq:2000,amp:.09*v,decay:.024});break;
    case 1:
      tone(d,t,{freq:56*Math.min(1.4,pitch),end:48*Math.min(1.4,pitch),amp:.67*v,attack:.005,decay:.23,bend:.10});
      tone(d,t,{type:"triangle",freq:112*Math.min(1.4,pitch),end:96*Math.min(1.4,pitch),amp:.13*v,decay:.16});break;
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
      const length=Math.max(.018,(lengthOverride??stepLength*.8)*(.35+arpRelease/100*1.4));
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
      const length=(lengthOverride??stepLength*1.7)*melodyNoteRelease();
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
      const length=lengthOverride??60/effectiveTempo(tick)/4*(chosen===14?3.5:chosen===9?2.0:1.37);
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
function transitionCrash(time,force=false){
 if((!crashEnabled&&!force)||!crashVolume)return;
 const name=kit==="brush"||kit==="disco"||kit==="hiphop"||kit==="afro"?"crash-real":"crash-elec";
 if(!playSample(name,drumDuck,time,crashVolume,10)){
  noise(drumDuck,time,{type:"highpass",freq:4400,amp:.44*crashVolume,decay:1.25},10);
  noise(drumDuck,time,{freq:6100,q:.65,amp:.2*crashVolume,decay:.8},10);
  [3173,4787,7130].forEach(f=>osc(drumDuck,time,{type:"triangle",freq:f,amp:.036*crashVolume,decay:.52},10));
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
function styleActive(){return changeStyleEnabled}
function autoPerforming(){return styleActive()&&!activeFill&&!breakActive&&!manualSoloActive()}
function stageDuration(kind=autoStages[autoStage].kind){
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
 autoDuration=stageDuration("groove");autoVariant=autoEnabled?autoIntensity:1;autoPhaseName=styleActive()?"Groove":"Style off";
}
function beginAutoPhrase(){
 clearAutoPhrase();
 const stage=autoStages[autoStage];autoDuration=stageDuration(stage.kind);autoAge=0;
 autoBaseFill=Math.max(1,Math.min(5,autoSpeed+(Math.random()<.5?-1:0)));
 if(stage.kind==="solo"){
   let available=voices.map((_,i)=>i).filter(i=>!manualMuted(i)&&voiceEnabled(i)&&(isBassVoice(i)?noteRow(i).some(n=>n!==null):pattern[i].some(Boolean)));
   if(available.length>1)available=available.filter(i=>i!==autoLastSolo);
   autoSolo=available.length?available[Math.floor(Math.random()*available.length)]:null;autoLastSolo=autoSolo;
 }
 if(stage.kind==="mute"){
   const possible=voices.map((_,i)=>i).filter(i=>i!==0&&i!==5&&!manualMuted(i)&&voiceEnabled(i)&&(isBassVoice(i)?noteRow(i).some(n=>n!==null):pattern[i].some(Boolean)));
   const count=Math.min(possible.length,1+autoSpeed);
   for(let i=0;i<count;i++)autoMute.push(possible.splice(Math.floor(Math.random()*possible.length),1)[0]);
 }
 if(stage.kind==="break"||stage.kind==="breakfill"){
   autoDrop=true;
   // Alternate tight and natural breaks; manual release values are never modified.
   autoTight=autoTightCursor++%2===0?[25,20,15,15,10][autoSpeed-1]:0;
 }
}
function updateArrangement(){
 $("variationStatus").textContent=["Original","Loose","Moving","Dense","Wild"][variation-1];
 for(let i=1;i<=5;i++){
  $("var"+i)?.setAttribute("aria-pressed",String(i===variation));
  $("autoInt"+i)?.setAttribute("aria-pressed",String(i===autoIntensity));
  $("autoSpeed"+i)?.setAttribute("aria-pressed",String(i===autoSpeed));
  $("autoSpeed"+i).disabled=!styleActive();
 }
 $("autoToggle").setAttribute("aria-pressed",String(autoEnabled));$("autoToggleLabel").textContent=autoEnabled?"ON":"OFF";
 $("styleToggle").setAttribute("aria-pressed",String(changeStyleEnabled));$("styleToggleLabel").textContent=changeStyleEnabled?"ON":"OFF";
 $("autoPhase").textContent=styleActive()?autoPhaseName+" · "+Math.max(1,Math.min(autoAge,autoDuration))+"/"+autoDuration+(autoTight&&autoPerforming()?" · "+autoTight+"% release":""):"Style off";
}
function advanceAuto(){
 autoVariant=autoEnabled?autoIntensity:1;
 if(!styleActive()){clearAutoPhrase();autoPhaseName="Style off";updateArrangement();return}
 if(autoAge>=autoDuration){autoStage=(autoStage+1)%autoStages.length;beginAutoPhrase()}
 const stage=autoStages[autoStage],kind=stage.kind;autoAge++;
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
 autoPhaseName=kind==="mute"?"Mute · "+autoMute.length+" parts":kind==="solo"&&autoSolo!==null?"Solo · "+voiceName(autoSolo):kind==="breakfill"?"Break fill "+(autoFill-5):kind==="fill"?"Fill "+autoFill:stage.name;
 updateArrangement();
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
 if(i===0||i===2||i===3||i===5)return true;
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
function applyPreset(i){
  activePreset=i; resetDrums(false,true); queuedPreset=null;
  if(!keepTempo&&!tempoLocked)setReferenceTempo(presets[i].bpm);
  if(bassChoice===0)applyBass(0,false);
  refreshPlayback();renderBank();
}
function choosePreset(i){
  selected=(i+presets.length)%presets.length;updatePresetDetails();
  if(running){queuedPreset=selected===activePreset?null:selected;updateEventStatus()}else{applyPreset(selected);updateEventStatus()} renderBank()
}
let rows=[],cells=[],headCells=[],liveRows=[];
function setVoiceLevel(i,percent){
 const value=Math.max(0,Math.min(100,Math.round(Number(percent))));if(!Number.isFinite(value))return;
 levels[i]=value/100;
 if(rows[i])rows[i].level.value=value;
 if(liveRows[i]){const el=liveRows[i].level;el.textContent="VOL "+value+"%";el.setAttribute("aria-valuenow",String(value));el.setAttribute("aria-valuetext",value+" percent")}
 if(voiceControlKey[i]){$("vol"+voiceControlKey[i]).value=value;$("volValue"+voiceControlKey[i]).textContent=value+"%"}
 if(i===BASS){$("bassVolume").value=value;$("bassVolumeValue").textContent=value+"%"}
 if(i===MELODY){$("melodyVolume").value=value;$("melodyVolumeValue").textContent=value+"%"}
 if(i===ARP){$("arpVolume").value=value;$("arpVolumeValue").textContent=value+"%"}
 if(ctx)smooth(channels[i].gain,effectiveBlocked(i)?0:levels[i]);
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
  const drums=document.createElement("div");drums.className="drum-ms-grid";drums.setAttribute("role","group");drums.setAttribute("aria-label","Drum "+type+" pads");
  bank.append(bassGrid,drums);grids[type]={bassGrid,drums};
 }
 function appendMSPad(type,i,button){
  const {bassGrid,drums}=grids[type];
  if(!isBassVoice(i)){drums.append(button);return}
  const card=document.createElement("div");card.className="bass-ms-card";card.style.setProperty("--voice",voices[i].color);
  const control=document.createElement("button");control.type="button";control.id=type+"ModeBass"+i;control.className="bass-ms-mode";control.setAttribute("aria-label",voiceName(i)+" "+type+" timing control");
  control.addEventListener("click",()=>toggleMSMode(type,i));
  card.append(button,control);bassGrid.append(card);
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
   return button;
  };
  const mute=makeSwipeButton("mute"),solo=makeSwipeButton("solo");
  row.append(aud,level);root.append(row);appendMSPad("solo",i,solo);appendMSPad("mute",i,mute);liveRows.push({row,aud,level,mute,solo});
  bindVolumeDrag(level,i);
 });
 bindLiveMSSwipe(soloRoot);bindLiveMSSwipe(muteRoot);
 voices.forEach((_,i)=>setVoiceLevel(i,levels[i]*100));updateMS();
}
function buildGrid(){
  const seq=$("sequencer");seq.innerHTML="";rows=[];cells=[];headCells=[];
  const barHeader=document.createElement("div");barHeader.className="grid-row grid-bars";
 const barLabel=document.createElement("span");barLabel.className="track-heading";barLabel.textContent="4-BAR LOOP";barHeader.append(barLabel);
 for(let b=0;b<SEQ_BARS;b++){const label=document.createElement("span");label.className="bar-heading";label.textContent="BAR "+(b+1);barHeader.append(label)}
 seq.append(barHeader);
 const header=document.createElement("div");header.className="grid-row grid-head";
  const th=document.createElement("div");th.className="track-heading";th.innerHTML="<span>VOICE</span><span>LVL&nbsp; / &nbsp;M &nbsp; S</span>";header.append(th);
  for(let s=0;s<SEQ_STEPS;s++){const c=document.createElement("span");c.textContent=(s%4===0)?String(s%16/4+1):"·";if(s%4===0)c.classList.add("beat-start");if(s%16===0)c.classList.add("bar-start");header.append(c);headCells.push(c)}
  seq.append(header);
  voices.forEach((voice,i)=>{
    const row=document.createElement("div");row.className="grid-row"+(isBassVoice(i)?" bassline-row"+(i===MELODY?" melodic-row":""):"");row.style.setProperty("--voice",voice.color);
    const label=document.createElement("div");label.className="track-label";
    const aud=document.createElement("button");aud.className="audition";aud.innerHTML='<i class="track-color"></i>'+voice.name;aud.title="Audition "+voice.name;aud.addEventListener("click",()=>auditionVoice(i));
    const level=document.createElement("input");level.className="track-level";level.type="range";level.min=0;level.max=100;level.value=Math.round(levels[i]*100);level.setAttribute("aria-label",voice.name+" volume");level.title=voice.name+" volume";bindVolumeDrag(level,i,true);
    const mute=document.createElement("button");mute.className="mute";mute.textContent="M";mute.setAttribute("aria-label","Mute "+voice.name);mute.setAttribute("aria-pressed","false");mute.addEventListener("click",()=>toggleMS(i,"mute"));
    const solo=document.createElement("button");solo.className="solo";solo.textContent="S";solo.setAttribute("aria-label","Solo "+voice.name);solo.setAttribute("aria-pressed","false");solo.addEventListener("click",()=>toggleMS(i,"solo"));
    label.append(aud,level,mute,solo);row.append(label);rows.push({row,mute,solo,aud,level});const steps=[];
    for(let s=0;s<SEQ_STEPS;s++){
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
      row.append(cell);steps.push(cell);
    }
    cells.push(steps);seq.append(row);
  });
  renderSteps();
}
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
    const m=queuedM[i]+Number(barM[i]),so=queuedS[i]+Number(barS[i]);
    for(const r of [rows[i],liveRows[i]].filter(Boolean)){
     r.mute.setAttribute("aria-pressed",String(heldM[i]||muted[i]||m>0));r.solo.setAttribute("aria-pressed",String(heldS[i]||soloed[i]||so>0));
     if(r===liveRows[i]){
      r.mute.textContent=voiceName(i);r.solo.textContent=voiceName(i);
      r.mute.dataset.count=m&&!heldM[i]?String(m):"";r.solo.dataset.count=so&&!heldS[i]?String(so):"";
      r.mute.title="Mute "+voiceName(i)+(heldM[i]?" · Held until tapped again":"");
      r.solo.title="Solo "+voiceName(i)+(heldS[i]?" · Held until tapped again":"");
     }else{r.mute.textContent=heldM[i]?"M∞":m?"M"+m:"M";r.solo.textContent=heldS[i]?"S∞":so?"S"+so:"S"}
     r.mute.classList.toggle("held",heldM[i]);r.solo.classList.toggle("held",heldS[i]);
     r.mute.classList.toggle("timed",m>0&&!heldM[i]);r.solo.classList.toggle("timed",so>0&&!heldS[i]);
     r.mute.classList.toggle("armed",queuedM[i]>0&&!barM[i]&&!heldM[i]);r.solo.classList.toggle("armed",queuedS[i]>0&&!barS[i]&&!heldS[i]);
     r.row.classList.toggle("muted",!voiceEnabled(i)||manualMuted(i));r.row.classList.toggle("solo-muted",anySolo&&!soloSelected(i));
    }
    if(ctx&&applyAudio){
      const val=effectiveBlocked(i,barM,barS,anySolo)?0:levels[i];
      if(atTime!==null){channels[i].gain.cancelScheduledValues(atTime);channels[i].gain.setTargetAtTime(val,atTime,.007)}
      else {channels[i].gain.cancelScheduledValues(ctx.currentTime);smooth(channels[i].gain,val,.006)}
    }
  });
  updateHoldControls();
}
function applyMSAudioSnapshot(m,s,time){
 if(!ctx)return;const anySolo=anyManualSolo(s);
 voices.forEach((_,i)=>{const gain=channels[i].gain,val=effectiveBlocked(i,m,s,anySolo)?0:levels[i];gain.cancelScheduledValues(time);gain.setTargetAtTime(val,time,.006)})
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
function clearMSBank(type){
 if(type==="solo"&&running&&soloActive())soloOccurred=true;
 const clear=type==="mute"?[muted,heldM,queuedM,barM,previousBarM]:[soloed,heldS,queuedS,barS,previousBarS];
 for(const arr of clear)arr.fill(arr===queuedM||arr===queuedS?0:false);
 holdMode[type]=false;
 updateImmediateMS();updateEventStatus();
}
function clearMS(includeHolds=true){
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
   rows[i].row.classList.toggle("break-muted",!!voices[i].low&&(isBreakFill(activeFill)||(!activeFill&&(breakActive||(automatic&&(autoDrop||isBreakFill(autoFill)))))));
   rows[i].row.classList.toggle("auto-solo",automatic&&autoSolo===i);
   rows[i].row.classList.toggle("auto-muted",automatic&&!autoAllowed(i));
   if(liveRows[i]){liveRows[i].row.classList.toggle("break-muted",rows[i].row.classList.contains("break-muted"));liveRows[i].solo.classList.toggle("auto-solo",automatic&&autoSolo===i&&!manualSoloActive());liveRows[i].mute.classList.toggle("auto-muted",automatic&&!autoAllowed(i))}
  }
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
  if(queuedPreset!==null)applyPreset(queuedPreset);else advanceDrums(barNumber);
  if(queuedBass!==null)applyBass(queuedBass);else advanceBass(barNumber,false);
  if(queuedMelody!==null)applyMelody(queuedMelody,false);else advanceMelody(barNumber,false);
  if(queuedArp!==null)applyArp(queuedArp,false);else advanceArp(barNumber,false);
  previousBarM=barM.slice();previousBarS=barS.slice();
  barM=queuedM.map(v=>v>0);barS=queuedS.map(v=>v>0);queuedM=queuedM.map(v=>Math.max(0,v-1));queuedS=queuedS.map(v=>Math.max(0,v-1));updateMS(nextTime);
  if(fillHeld){activeFill=activeFill||queuedFill;queuedFill=fillBarsQueued=0}else{activeFill=queuedFill;if(queuedFill){fillBarsQueued=Math.max(0,fillBarsQueued-1);if(!fillBarsQueued)queuedFill=0}}breakActive=queuedBreak>0;if(breakActive)queuedBreak--;
  advanceFx(nextTime);advanceAuto();advanceCrash();refreshPlayback();
}
let currentGridStep=-1;
function visual(step,bar,fill,brk,token,rate,phraseIndex){
  if(!running||generation!==token)return;
  if(currentGridStep>=0){headCells[currentGridStep].classList.remove("head-play");cells.forEach(row=>row[currentGridStep].classList.remove("playhead"))}
  currentStep=step;currentGridStep=phraseIndex*16+step;headCells[currentGridStep].classList.add("head-play");cells.forEach(row=>row[currentGridStep].classList.add("playhead"));
  Array.from($("beats").children).forEach((c,i)=>c.classList.toggle("on",i===Math.floor(step/4)));
  $("position").textContent=(Math.floor(step/4)+1)+" . "+((step%4)+1);
  updateTempoFX((bar-1)*16+step,rate);
  if(visibleBar!==bar){visibleBar=bar;$("barDisplay").textContent="BAR "+String(bar).padStart(2,"0")+" · 4/4";updateEventStatus()}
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
    if(fill)barHadFill=true;
    if(soloActive())soloOccurred=true;
    if(vCrashPending&&step%4===0){transitionCrash(nextTime,true);vCrashPending=false;crashPending=false;crashDue=false;updateEventStatus()}
    else if(crashDue&&step===crashStep){
      if(soloActive())crashPending=true;
      else transitionCrash(nextTime);
      crashDue=false;
    }
    for(let i=0;i<voices.length;i++){
      if(effectiveBlocked(i)||(brk&&voices[i].low&&(!heldS[i]||breakActive||isBreakFill(activeFill)))||(!fill&&!autoAllowed(i)))continue;
      if(!isBassVoice(i)&&!(i===SNAP?pattern[SNAP][step]:data[i][step]))continue;
      const velocity=(step%4===0?1:.77)*(.94+Math.random()*.12)*(i>=4&&step%2===1?.85:1);
      if(isBassVoice(i)){
        for(const event of bassNoteEvents(i,step,bar,rate,duration))hit(i,nextTime+event.offset,velocity,step,bar,false,event.note,event.length);
        continue;
      }
      hit(i,nextTime,velocity*(fill&&i===2?.75:1),step,bar);
      if(fill&&((fill%5===3&&i>=8&&i<BASS&&step>=12&&step%2)||(fill%5===0&&i===2&&step>=12)))hit(i,nextTime+60/rate/8,i===2?.46:.62,step,bar);
    }
    const phraseIndex=drumPhraseIndex;setTimeout(()=>visual(step,bar,fill,brk,token,rate,phraseIndex),Math.max(0,(nextTime-ctx.currentTime)*1000));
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
    clearRepeat(true);generation++;running=true;barNumber=0;visibleBar=0;nextStep=0;nextTime=ctx.currentTime+.045; bassPhraseStart=1;melodyPhraseStart=1;arpPhraseStart=1;drumPhraseStart=1;advanceDrums(1);autoReset();resetCrash();resetSidechain();
    runBus.gain.cancelScheduledValues(ctx.currentTime);runBus.gain.setTargetAtTime(1,ctx.currentTime,.009);
    $("play").setAttribute("aria-pressed","true");$("playIcon").textContent="■";$("playLabel").textContent="STOP";
    $("engineLed").classList.add("on");$("engineText").textContent="RUNNING";
    schedule();timer=setInterval(schedule,15);
  }catch(e){showAudioError(e);$("playLabel").textContent="PLAY"}finally{starting=false;$("play").disabled=false}
}
function stop(){
  clearRepeat(true);resetSidechain();delete lastAcidPitch[BASS];delete lastAcidPitch[MELODY];delete lastAcidPitch[ARP];running=false;generation++;clearInterval(timer);timer=null;barNumber=0;visibleBar=0;nextStep=0;nextTime=0;
  if(ctx)smooth(runBus.gain,0,.009);
  $("play").setAttribute("aria-pressed","false");$("playIcon").textContent="▶";$("playLabel").textContent="PLAY";
  $("engineLed").classList.remove("on");$("engineText").textContent="STANDBY";
  $("barDisplay").textContent="BAR 01 · 4/4";$("position").textContent="1 . 1";
  if(currentGridStep>=0){headCells[currentGridStep].classList.remove("head-play");cells.forEach(row=>row[currentGridStep].classList.remove("playhead"))}currentStep=currentGridStep=-1;drumPhraseStart=1;advanceDrums(1);
  Array.from($("beats").children).forEach(c=>c.classList.remove("on"));
  activeFill=0;breakActive=false;queuedFill=0;fillBarsQueued=0;fillHeld=false;queuedBreak=0;vCrashPending=false;clearRit();clearTimedFx();autoReset();resetCrash();updateArrangement();
  queuedM.fill(0);queuedS.fill(0);barM.fill(false);barS.fill(false);previousBarM.fill(false);previousBarS.fill(false);updateMS();
  if(queuedPreset!==null)applyPreset(queuedPreset);if(queuedBass!==null)applyBass(queuedBass);else advanceBass(1,false);if(queuedMelody!==null)applyMelody(queuedMelody,false);else advanceMelody(1,false);if(queuedArp!==null)applyArp(queuedArp,false);else advanceArp(1,false);refreshPlayback();
  updateEventStatus();
}
drawHeader();applyBass(0,false);applyMelody(melodyChoice,false);applyArp(arpChoice,false);buildGrid();buildDrumVoiceControls();buildLivePads();updateMelodyControls();updateTempoLock();updateMSMode();updateEventStatus();updateFilters();updateEffectModes();updateTempoFX(0);refreshPlayback();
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
$("swing").addEventListener("input",e=>{swing=Number(e.target.value)/100;$("swingValue").value=e.target.value+"%"});
$("space").addEventListener("input",e=>{space=Number(e.target.value)/100;$("spaceValue").value=e.target.value+"%";if(ctx)smooth(wet.gain,space*.65)});
$("delayDivision").onchange=e=>{delayDivision=Number(e.target.value);if(ctx)smooth(delay.delayTime,delaySeconds(effectiveTempo(running?nextTickNumber():0)),.06)};
$("delayFeedback").addEventListener("input",e=>{delayFeedback=Number(e.target.value)/100;$("delayFeedbackValue").textContent=e.target.value+"%";if(ctx)smooth(feedback.gain,delayFeedback)});
$("reverbAmount").addEventListener("input",e=>{reverbAmount=Number(e.target.value)/100;$("reverbAmountValue").textContent=e.target.value+"%";if(ctx)smooth(reverbWet.gain,reverbAmount*.7)});
$("reverbSize").onchange=e=>{reverbSize=Number(e.target.value);if(ctx)reverbNode.buffer=makeRoom(reverbSize)};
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
function setKeyboardHelp(open){
 $("keyboardHelp").hidden=!open;$("keyboardCommands").setAttribute("aria-expanded",String(open));
}
$("keyboardCommands").onclick=()=>setKeyboardHelp($("keyboardHelp").hidden);
$("closeKeyboardHelp").onclick=()=>setKeyboardHelp(false);

document.addEventListener("keydown",e=>{
 const key=e.key.toLowerCase();const typing=e.target.tagName==="TEXTAREA"||(e.target.tagName==="INPUT"&&!["range","checkbox","button"].includes(e.target.type))||e.target.isContentEditable;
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
 if(key==="escape"&&!$("keyboardHelp").hidden){e.preventDefault();setKeyboardHelp(false);return}
 if(key==="p"&&(e.shiftKey||e.key==="P")){e.preventDefault();if(!$("bassPatternBank").open)openBank();return}
 if(repeatKeys[key]){e.preventDefault();if(!e.repeat)holdRepeat(key);return}
 if(key==="arrowup"||key==="arrowdown"){if(e.target.tagName==="SELECT"||e.target.type==="range")return;e.preventDefault();choosePreset(selected+(key==="arrowup"?-1:1));return}
 if(e.key==="H"||(key==="h"&&e.shiftKey)){e.preventDefault();if(!e.repeat)$("halfTempo").onclick();return}
 if(e.key==="L"||(key==="l"&&e.shiftKey)){e.preventDefault();if(!e.repeat)$("releaseOn").onclick();return}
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
