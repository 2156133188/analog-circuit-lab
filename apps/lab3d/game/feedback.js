// Quiet, procedural bench sounds. Call unlock() directly in a user gesture.
export function createFeedback({volume = 0.13} = {}) {
  let ctx = null, master = null, muted = false, lastTick = 0;
  function unlock() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return Promise.resolve(false);
    if (!ctx) {
      ctx = new AudioContextClass();
      master = ctx.createGain(); master.gain.value = muted ? 0 : volume; master.connect(ctx.destination);
    }
    return ctx.resume().then(() => true).catch(() => false);
  }
  function click(at, frequency, duration, level, noisy = false) {
    if (!ctx || !master || muted || ctx.state !== 'running') return;
    const g = ctx.createGain(); g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(level,at+.002);
    g.gain.exponentialRampToValueAtTime(.0001,at+duration); g.connect(master);
    if (noisy) {
      const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate), samples=buffer.getChannelData(0);
      for(let i=0;i<samples.length;i++) samples[i]=(Math.random()*2-1)*Math.exp(-i/samples.length*5);
      const source=ctx.createBufferSource(), filter=ctx.createBiquadFilter(); source.buffer=buffer;filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=.8;
      source.connect(filter);filter.connect(g);source.start(at);source.stop(at+duration);
    } else {
      const o=ctx.createOscillator();o.type='sine';o.frequency.setValueAtTime(frequency,at);o.frequency.exponentialRampToValueAtTime(frequency*.52,at+duration);
      o.connect(g);o.start(at);o.stop(at+duration);
    }
  }
  function play(kind) {
    if(!ctx || muted || ctx.state!=='running')return;
    const now=ctx.currentTime+.003;
    if(kind==='button') {click(now,950,.035,.25,true);click(now,180,.055,.18);}
    else if(kind==='dial') {if(now-lastTick<.045)return;lastTick=now;click(now,1600,.022,.16,true);}
    else if(kind==='insert') {click(now,1200,.025,.16,true);click(now+.065,550,.05,.25,true);click(now+.065,180,.06,.15);}
    else if(kind==='unplug') {click(now,720,.035,.18,true);click(now+.025,240,.055,.14);}
    else if(kind==='drop') {click(now,220,.085,.20);click(now,900,.025,.12,true);}
    else if(kind==='alarm') {click(now,2400,.18,.3);}
  }
  function setMuted(value) {muted=!!value;if(master)master.gain.setTargetAtTime(muted?0:volume,ctx.currentTime,.015);return muted;}
  function toggleMute(){return setMuted(!muted);}
  function onKey(e){if(e.key.toLowerCase()==='m'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName||''))toggleMute();}
  window.addEventListener('keydown',onKey);
  return {unlock,play,setMuted,toggleMute,get muted(){return muted;},dispose(){window.removeEventListener('keydown',onKey);if(ctx)ctx.close();ctx=null;master=null;}};
}
