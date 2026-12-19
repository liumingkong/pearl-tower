import {narrationCues,cueAt,defaultMix,musicGain} from './audio-design.js';
export class StoryAudio {
 constructor(onStatus=()=>{}){this.onStatus=onStatus;this.enabled=false;this.mix={...defaultMix};this.buffers=new Map();this.lastTime=null;this.wasActive=false;this.voiceSource=null;this.musicSource=null;this.cueId=null;this.loading=null;}
 async enable(){
  const AudioContext=window.AudioContext||window.webkitAudioContext;
  if(!AudioContext)throw new Error('当前浏览器不支持音频播放');
  if(!this.ctx){
   this.ctx=new AudioContext();this.master=this.ctx.createGain();this.master.gain.value=.85;this.master.connect(this.ctx.destination);
   this.voiceGain=this.ctx.createGain();this.voiceGain.gain.value=this.mix.voice;this.voiceGain.connect(this.master);
   this.musicGain=this.ctx.createGain();this.musicGain.gain.value=this.mix.music;this.musicGain.connect(this.master);
   this.effectsGain=this.ctx.createGain();this.effectsGain.gain.value=.1;this.effectsGain.connect(this.master);
  }
  this.enabled=true;await this.ctx.resume();this.onStatus('正在加载音乐与解说…');
  if(!this.loading)this.loading=Promise.all([...narrationCues.map(c=>c.url),'./assets/audio/music.wav'].map(async url=>{
   const response=await fetch(url);if(!response.ok)throw new Error('音频文件加载失败，请重试');
   this.buffers.set(url,await this.ctx.decodeAudioData(await response.arrayBuffer()));
  })).catch(error=>{this.loading=null;throw error;});
  try{await this.loading;if(this.enabled){this.lastTime=null;this.onStatus('音乐与中文解说已开启');}}
  catch(error){this.disable();throw error;}
 }
 disable(){this.enabled=false;this.stopAll();this.ctx?.suspend();this.lastTime=null;this.onStatus('声音已关闭');}
 stopVoice(){if(this.voiceSource){const old=this.voiceSource;this.voiceSource=null;old.onended=null;try{old.stop();}catch{}old.disconnect();}this.duck(false);}
 stopAll(){this.stopVoice();if(this.musicSource){try{this.musicSource.stop();}catch{}this.musicSource.disconnect();this.musicSource=null;}this.cueId=null;}
 duck(speaking){if(!this.ctx)return;this.musicGain.gain.setTargetAtTime(musicGain(this.mix.music,speaking),this.ctx.currentTime,speaking?.07:.35);this.effectsGain.gain.setTargetAtTime(speaking?.025:.1,this.ctx.currentTime,.07);}
 setMix(kind,value){this.mix[kind]=Math.max(0,Math.min(1,value));if(!this.ctx)return;if(kind==='voice')this.voiceGain.gain.setTargetAtTime(this.mix.voice,this.ctx.currentTime,.05);this.duck(Boolean(this.voiceSource));}
 sync(time,playing,visible=true){
  const active=this.enabled&&playing&&visible&&this.buffers.size===narrationCues.length+1;
  if(!active){if(this.wasActive){this.stopAll();this.ctx.suspend();}this.wasActive=false;this.lastTime=null;return;}
  const jump=this.lastTime===null||Math.abs(time-this.lastTime)>.3;
  if(!this.wasActive||jump){this.stopAll();this.ctx.resume().catch(()=>{});const music=this.ctx.createBufferSource();music.buffer=this.buffers.get('./assets/audio/music.wav');music.loop=true;music.connect(this.musicGain);music.start(0,time%music.buffer.duration);this.musicSource=music;}
  this.wasActive=true;this.lastTime=time;
  const cue=cueAt(time);
  if(cue&&this.cueId!==cue.id){
   this.stopVoice();this.cueId=cue.id;
   const buffer=this.buffers.get(cue.url),offset=time-cue.start;
   if(offset<buffer.duration){const source=this.ctx.createBufferSource();source.buffer=buffer;source.connect(this.voiceGain);this.voiceSource=source;this.duck(true);source.onended=()=>{if(this.voiceSource===source){this.voiceSource=null;source.disconnect();this.duck(false);}};source.start(0,Math.max(0,offset));}
  }
 }
 chime(){if(!this.enabled||!this.wasActive)return;const now=this.ctx.currentTime;[0,4,7].forEach((n,i)=>{const oscillator=this.ctx.createOscillator(),gain=this.ctx.createGain();oscillator.frequency.value=523.25*2**(n/12);gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.15,now+.02+i*.07);gain.gain.exponentialRampToValueAtTime(.001,now+.7+i*.07);oscillator.connect(gain);gain.connect(this.effectsGain);oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};oscillator.start(now+i*.07);oscillator.stop(now+.8+i*.07);});}
}
