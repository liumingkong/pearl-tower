import {narrationCues, cueAt, defaultMix, musicGain} from './audio-design.js?v=3';

const MUSIC_URL = './assets/audio/music.wav';
const RETRY_DELAY = 2000;
const ENABLED_STATUS = '音乐与中文解说已开启';

export class StoryAudio {
  constructor(onStatus = () => {}) {
    this.onStatus = onStatus;
    this.enabled = false;
    this.mix = {...defaultMix};
    this.buffers = new Map();
    this.pending = new Map();
    this.retryAfter = new Map();
    this.lastTime = null;
    this.wasActive = false;
    this.voiceSource = null;
    this.musicSource = null;
    this.cueId = null;
  }

  setStatus(message) {
    if (this.status === message) return;
    this.status = message;
    this.onStatus(message);
  }

  async enable() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) throw new Error('当前浏览器不支持音频播放');
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = .85;
      this.master.connect(this.ctx.destination);
      this.voiceGain = this.ctx.createGain();
      this.voiceGain.gain.value = this.mix.voice;
      this.voiceGain.connect(this.master);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.mix.music;
      this.musicGain.connect(this.master);
      this.effectsGain = this.ctx.createGain();
      this.effectsGain.gain.value = .1;
      this.effectsGain.connect(this.master);
    }

    // Call resume directly from the user's click, before waiting on network requests.
    let timer;
    try {
      await Promise.race([
        this.ctx.resume(),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error('音频启动超时')), 3000);
        }),
      ]);
    } catch {
      throw new Error('浏览器暂时无法播放声音，请再次点击「开启声音」');
    } finally {
      clearTimeout(timer);
    }
    this.retryAfter.clear();
    this.enabled = true;
    this.setStatus('声音已开启，正在加载音频…');
  }

  resumeFromGesture() {
    if (this.enabled && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  }

  loadBuffer(url) {
    if (this.buffers.has(url) || this.pending.has(url)) return;
    if (Date.now() < this.retryAfter.get(url)) return;

    const request = (async () => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      try {
        const response = await fetch(url + '?v=moon-audio-3', {signal: controller.signal});
        if (!response.ok) throw new Error('音频文件加载失败');
        const bytes = await response.arrayBuffer();
        this.buffers.set(url, await this.ctx.decodeAudioData(bytes));
        this.retryAfter.delete(url);
      } catch {
        this.retryAfter.set(url, Date.now() + RETRY_DELAY);
      } finally {
        clearTimeout(timer);
      }
    })();
    this.pending.set(url, request);
    request.then(() => this.pending.delete(url));
  }

  disable() {
    this.enabled = false;
    this.stopAll();
    this.lastTime = null;
    this.wasActive = false;
    this.setStatus('声音已关闭');
  }

  stopVoice() {
    if (this.voiceSource) {
      const source = this.voiceSource;
      this.voiceSource = null;
      source.onended = null;
      try { source.stop(); } catch {}
      source.disconnect();
    }
    this.duck(false);
  }

  stopAll() {
    this.stopVoice();
    if (this.musicSource) {
      try { this.musicSource.stop(); } catch {}
      this.musicSource.disconnect();
      this.musicSource = null;
    }
    this.cueId = null;
  }

  duck(speaking) {
    if (!this.ctx) return;
    this.musicGain.gain.setTargetAtTime(musicGain(this.mix.music, speaking), this.ctx.currentTime, speaking ? .07 : .35);
    this.effectsGain.gain.setTargetAtTime(speaking ? .025 : .1, this.ctx.currentTime, .07);
  }

  setMix(kind, value) {
    this.mix[kind] = Math.max(0, Math.min(1, value));
    if (!this.ctx) return;
    if (kind === 'voice') this.voiceGain.gain.setTargetAtTime(this.mix.voice, this.ctx.currentTime, .05);
    this.duck(Boolean(this.voiceSource));
  }

  sync(time, playing, visible = true) {
    if (!this.enabled || !playing || !visible) {
      if (this.wasActive) this.stopAll();
      this.wasActive = false;
      this.lastTime = null;
      if (this.enabled && !playing) this.setStatus('声音已开启，随动画继续播放');
      return;
    }

    // Stop the sources during pauses but keep the context unlocked for playback.
    const jump = this.lastTime === null || Math.abs(time - this.lastTime) > .3;
    if (jump) this.stopAll();
    this.wasActive = true;
    this.lastTime = time;

    const cue = cueAt(time);
    if (this.voiceSource && cue?.id !== this.cueId) this.stopVoice();

    if (cue) this.loadBuffer(cue.url);
    this.loadBuffer(MUSIC_URL);
    const voice = cue && this.buffers.get(cue.url);
    const music = this.buffers.get(MUSIC_URL);

    if (this.ctx.state && this.ctx.state !== 'running') {
      this.setStatus('声音已暂停，点击播放或章节恢复');
      return;
    }
    if (music && !this.musicSource) {
      const source = this.ctx.createBufferSource();
      source.buffer = music;
      source.loop = true;
      source.connect(this.musicGain);
      source.start(0, time % music.duration);
      this.musicSource = source;
    }
    if (voice && cue.id !== this.cueId) {
      this.cueId = cue.id;
      const offset = time - cue.start;
      if (offset < voice.duration) {
        const source = this.ctx.createBufferSource();
        source.buffer = voice;
        source.connect(this.voiceGain);
        this.voiceSource = source;
        this.duck(true);
        source.onended = () => {
          if (this.voiceSource !== source) return;
          this.voiceSource = null;
          source.disconnect();
          this.duck(false);
        };
        source.start(0, Math.max(0, offset));
      }
    }

    const next = narrationCues[cue ? (cue.id + 1) % narrationCues.length : 0];
    if (voice) this.loadBuffer(next.url);
    if (music && (!cue || voice)) this.setStatus(ENABLED_STATUS);
    else if ((!music && this.retryAfter.has(MUSIC_URL)) || (cue && !voice && this.retryAfter.has(cue.url))) {
      this.setStatus('部分音频加载失败，正在重试…');
    } else this.setStatus('声音已开启，正在加载音频…');
  }

  chime() {
    if (!this.enabled || !this.wasActive) return;
    const now = this.ctx.currentTime;
    [0, 4, 7].forEach((note, index) => {
      const oscillator = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      oscillator.frequency.value = 523.25 * 2 ** (note / 12);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(.15, now + .02 + index * .07);
      gain.gain.exponentialRampToValueAtTime(.001, now + .7 + index * .07);
      oscillator.connect(gain);
      gain.connect(this.effectsGain);
      oscillator.onended = () => {
        oscillator.disconnect();
        gain.disconnect();
      };
      oscillator.start(now + index * .07);
      oscillator.stop(now + .8 + index * .07);
    });
  }
}
