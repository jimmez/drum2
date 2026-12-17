// Transport-synchronized repeat. Every physical press is queued, even if
// released before the next sixteenth. A tap lasts at least one grid step.
class BeatRepeatProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.capacity=Math.ceil(sampleRate*8);
    this.history=[new Float32Array(this.capacity),new Float32Array(this.capacity)];
    this.head=0;this.count=0;this.loop=null;this.record=null;this.position=0;this.span=1;
    this.steps=[];this.pending=[];this.held=new Map();this.active=null;this.activeTick=-1;
    this.mix=0;this.target=0;
    this.port.onmessage=({data})=>{
      if(data.type==="reset"){
        this.head=this.count=this.position=0;this.loop=null;this.mix=this.target=0;
        this.steps=[];this.clearRequests();
      }else if(data.type==="release"){
        this.clearRequests();
      }else if(data.type==="trigger"){
        if(![4,8,16,64].includes(data.division))return;
        const request={id:data.id,division:data.division,released:false};
        this.held.set(data.id,request);
        this.pending.push(request);
      }else if(data.type==="touch-release"){
        this.held.delete(data.id);
        this.pending=this.pending.filter(request=>request.id!==data.id);
        if(this.active?.id===data.id){
          this.active=null;this.activeTick=-1;this.target=0;this.record=null;this.report(0);
          const previous=Array.from(this.held.values()).at(-1);
          if(previous&&!this.pending.includes(previous))this.pending.push(previous);
        }
      }else if(data.type==="key-release"){
        const request=this.held.get(data.id);
        if(request)request.released=true;
        this.held.delete(data.id);
      }else if(data.type==="step"){
        const frame=Math.round(data.time*sampleRate);
        if(frame>=currentFrame&&!this.steps.some(x=>x.frame===frame)){
          this.steps.push({...data,frame});this.steps.sort((a,b)=>a.frame-b.frame);
        }
      }
    };
  }
  report(division){this.port.postMessage({type:"repeat-state",division})}
  clearRequests(){
    this.pending=[];this.held.clear();this.active=null;this.activeTick=-1;this.target=0;this.record=null;this.report(0);
  }
  captureCurrent(step,division){
    const beat=step.current?.[division];
    if(!beat){this.capture(step,division);return}
    const start=Math.round(beat.time*sampleRate);
    const length=Math.max(16,Math.min(this.capacity,Math.round(beat.seconds*sampleRate)));
    const elapsed=Math.max(0,Math.min(length,step.frame-start)),available=Math.min(elapsed,this.count);
    const from=(this.head-available+this.capacity)%this.capacity;
    this.loop=this.history.map(channel=>{
      const copy=new Float32Array(length);
      for(let i=0;i<available;i++)copy[elapsed-available+i]=channel[(from+i)%this.capacity];
      return copy;
    });
    // At an exact beat onset, record the current beat as it plays. When
    // pressed later within a beat, replay its recorded attack immediately.
    this.record=elapsed<length?{start,length,loop:this.loop}:null;
  }
  capture(step,division){
    this.record=null;
    const length=Math.max(16,Math.min(this.capacity,Math.round(step.capture[division]*sampleRate)));
    let offset=Math.max(0,Math.round(step.offset[division]*sampleRate));
    offset=Math.min(offset,this.capacity-length);
    // If the last short slice is quiet, use the most recent audible slice
    // from the rolling history. Keep the onset and loop on the transport.
    if(division>=16&&this.count>=length+offset){
      let best=offset;
      const energy=off=>{
        let sum=0;const from=(this.head-off-length+this.capacity*2)%this.capacity;
        for(let i=0;i<length;i+=Math.max(1,Math.floor(length/48)))sum+=Math.abs(this.history[0][(from+i)%this.capacity]);
        return sum;
      };
      if(energy(offset)<.08){
        const stepFrames=Math.max(1,Math.round(step.duration*sampleRate));
        for(let back=1;back<=4;back++){
          const candidate=offset+back*stepFrames;
          if(candidate+length<=this.count&&energy(candidate)>=.08){best=candidate;break}
        }
      }
      offset=best;
    }
    const available=Math.max(0,Math.min(length,this.count-offset));
    const from=(this.head-offset-available+this.capacity*2)%this.capacity;
    this.loop=this.history.map(channel=>{
      const copy=new Float32Array(length);
      for(let i=0;i<available;i++)copy[length-available+i]=channel[(from+i)%this.capacity];
      return copy;
    });
  }
  startRequest(request,step){
    this.active=request;this.activeTick=step.tick;
    if(request.division===4||request.division===8)this.captureCurrent(step,request.division);else this.capture(step,request.division);
    this.position=0;this.span=Math.max(16,step.spans[request.division]*sampleRate);
    this.target=1;this.report(request.division);
  }
  onStep(step){
    // Each press owns one sixteenth if several presses arrive before the
    // same onset; none can be erased by an early key-up.
    if(this.pending.length){this.startRequest(this.pending.shift(),step);return}
    if(this.active?.released){
      const previous=Array.from(this.held.values()).at(-1);
      if(previous){this.startRequest(previous,step);return}
      this.active=null;this.target=0;this.record=null;this.report(0);return;
    }
    if(!this.active)return;
    const division=this.active.division;
    if(division===64||(step.tick-this.activeTick)%(16/division)===0){
      this.position=0;this.span=Math.max(16,step.spans[division]*sampleRate);
    }
  }
  process(inputs,outputs){
    const input=inputs[0],output=outputs[0];
    if(!output||!output.length)return true;
    const frames=output[0].length,ramp=1/Math.max(1,sampleRate*.002);
    for(let n=0;n<frames;n++){
      const frame=currentFrame+n;
      while(this.steps.length&&this.steps[0].frame<=frame)this.onStep(this.steps.shift());
      this.mix+=Math.max(-ramp,Math.min(ramp,this.target-this.mix));
      const length=this.loop?.[0].length||0;
      const cycle=this.position%this.span;
      const phase=length?cycle/this.span:0;
      const pos=phase*length,idx=Math.min(length-1,Math.floor(pos)),frac=pos-Math.floor(pos);
      const fade=Math.max(1,Math.min(Math.floor(this.span/5),Math.round(sampleRate*.0015)));
      const envelope=length?Math.max(0,Math.min(1,cycle/fade,(this.span-1-cycle)/fade)):0;
      for(let channel=0;channel<2;channel++){
        const live=input?.[channel]?.[n]??input?.[0]?.[n]??0;
        this.history[channel][this.head]=live;
        if(this.record){
          const at=frame-this.record.start;
          if(at>=0&&at<this.record.length)this.record.loop[channel][at]=live;
        }
        const loop=length?(this.loop[channel][idx]*(1-frac)+this.loop[channel][(idx+1)%length]*frac):0;
        if(output[channel])output[channel][n]=live*(1-this.mix)+loop*envelope*this.mix;
      }
      if(this.record&&frame+1>=this.record.start+this.record.length)this.record=null;
      this.head=(this.head+1)%this.capacity;this.count=Math.min(this.capacity,this.count+1);
      if(length)this.position++;
    }
    if(this.target===0&&this.mix===0){this.loop=null;this.record=null}
    return true;
  }
}
registerProcessor("beat-repeat",BeatRepeatProcessor);
