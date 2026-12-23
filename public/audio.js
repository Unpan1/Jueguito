const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
let ctx=null, master=null, unlocked=false;

function audio() {
  const AC=globalThis.AudioContext||globalThis.webkitAudioContext;
  if(!AC) return null;
  if(!ctx) {
    ctx=new AC();
    master=ctx.createGain();
    master.gain.value=.7;
    master.connect(ctx.destination);
  }
  if(ctx.state==='suspended') ctx.resume().catch(()=>{});
  return ctx;
}

export function unlockAudio() {
  unlocked=true;
  audio();
}

function envGain(context, start, peak, attack, release) {
  const gain=context.createGain();
  gain.gain.setValueAtTime(0.0001,start);
  gain.gain.exponentialRampToValueAtTime(Math.max(.0002,peak),start+attack);
  gain.gain.exponentialRampToValueAtTime(0.0001,start+attack+release);
  gain.connect(master);
  return gain;
}

function noiseBuffer(context, seconds) {
  const length=Math.max(1,Math.floor(context.sampleRate*seconds));
  const buffer=context.createBuffer(1,length,context.sampleRate);
  const data=buffer.getChannelData(0);
  for(let i=0;i<length;i++) data[i]=Math.random()*2-1;
  return buffer;
}

function burst(context, start, peak, duration, freq, q=1.2) {
  const src=context.createBufferSource();
  src.buffer=noiseBuffer(context,duration);
  const filter=context.createBiquadFilter();
  filter.type='bandpass';
  filter.frequency.value=freq;
  filter.Q.value=q;
  src.connect(filter);
  filter.connect(envGain(context,start,peak,0.004,duration));
  src.start(start);
  src.stop(start+duration+.02);
}

function tone(context, start, peak, duration, freq, type='sine') {
  const osc=context.createOscillator();
  osc.type=type;
  osc.frequency.setValueAtTime(freq,start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40,freq*.55),start+duration);
  osc.connect(envGain(context,start,peak,0.003,duration));
  osc.start(start);
  osc.stop(start+duration+.02);
}

function clickNoise(context, start, peak, duration, freq, q) {
  const src=context.createBufferSource();
  src.buffer=noiseBuffer(context,duration);
  const filter=context.createBiquadFilter();
  filter.type='bandpass';
  filter.frequency.value=freq;
  filter.Q.value=q;
  const gain=context.createGain();
  gain.gain.setValueAtTime(Math.max(.0002,peak),start);
  gain.gain.exponentialRampToValueAtTime(0.0001,start+duration);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(start);
  src.stop(start+duration+.01);
}

function ring(context, start, peak, duration, freq, q) {
  const src=context.createBufferSource();
  src.buffer=noiseBuffer(context,Math.min(.02,duration));
  const filter=context.createBiquadFilter();
  filter.type='bandpass';
  filter.frequency.value=freq;
  filter.Q.value=q;
  const gain=context.createGain();
  gain.gain.setValueAtTime(0.0001,start);
  gain.gain.exponentialRampToValueAtTime(Math.max(.0002,peak),start+.0015);
  gain.gain.exponentialRampToValueAtTime(0.0001,start+duration);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(start);
  src.stop(start+.025);
}

const voices={
  cue(context,force) {
    const f=clamp(force,0,1), start=context.currentTime;
    burst(context,start,.18+.28*f,.045,1800+900*f,1.6);
    tone(context,start,.08+.16*f,.07,190+40*f,'triangle');
  },
  ball(context,force) {
    const f=clamp(force,0,1), start=context.currentTime;
    const loud=.05+.58*Math.pow(f,1.2);
    const decay=.05+.055*f;
    tone(context,start,loud*.62,decay,138+22*f,'sine');
    tone(context,start,loud*.34,decay*.78,290+48*f,'triangle');
    clickNoise(context,start,loud*.22,.014+.006*f,920+260*f,.75);
    ring(context,start,loud*.14,decay*.7,540+80*f,4.5+1.5*f);
  },
  rail(context,force) {
    const f=clamp(force,0,1), start=context.currentTime;
    burst(context,start,.1+.28*f,.06,420+180*f,.9);
    tone(context,start,.06+.14*f,.08,110+30*f,'sine');
  },
  pocket(context,force) {
    const f=clamp(force,.15,1), start=context.currentTime;
    tone(context,start,.05+.08*f,.16,160,'sine');
    burst(context,start+.03,.04+.06*f,.12,280,.7);
  },
  tile(context,force) {
    const f=clamp(force,.2,1), start=context.currentTime;
    burst(context,start,.08+.12*f,.04,1400,.8);
  },
  chip(context,force) {
    const f=clamp(force,.2,1), start=context.currentTime;
    tone(context,start,.05+.08*f,.05,980+200*f,'triangle');
  },
  card(context,force) {
    const f=clamp(force,.2,1), start=context.currentTime;
    burst(context,start,.05+.08*f,.05,900,.6);
  }
};

export function playSound(name, {force=.5}={}) {
  const context=audio();
  if(!context||!voices[name]) return;
  if(!unlocked&&context.state!=='running') return;
  voices[name](context,force);
}

export function playCaromEvent(event) {
  if(!event) return;
  playSound(event.type,{force:event.force??.5});
}
