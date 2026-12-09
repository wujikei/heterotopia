import { audioAsset, scoreFrame, trackById, UI_EFFECTS } from './score';
import type { AmbienceId, Effect, MusicId, ScoreFrame, SoundEvent, UiSoundKind } from './score';
import type { Settings } from './types';

type Bus = 'music' | 'ambience' | 'sfx';
interface Voice {
  file: string; bus: Bus; key: string; level: number; startedAt: number; offset: number; seconds: number;
  source?: AudioBufferSourceNode; node?: GainNode; pan?: StereoPannerNode; media?: HTMLAudioElement;
  timer?: number; startTimer?: number; fadeTimer?: number; stopped?: boolean; retiringAt?: number; mediaPlaying?: boolean; event?: string;
}
export interface AudioState {
  unlocked: boolean; needsGesture: boolean; available: boolean; track: MusicId | null; sceneTrack: MusicId | null; preview: MusicId | null;
  previewPaused: boolean; playing: boolean; loading: boolean; loadingTrack: MusicId | null; error: string | null;
  dialogue?: string; dialoguePending?: string;
}
interface DirectOptions { suppressEffects?: boolean; discontinuous?: boolean; blocked?: boolean; dimmed?: boolean; skipping?: boolean }
type DialogueRequest = { id: string; timeout: number; controller: AbortController; voice?: Voice };

// Site-owned files, or embedded data URLs in the offline edition. Inference
// services are never contacted while the game is running.
export class Soundscape {
  private context?: AudioContext;
  private buses?: Record<Bus, GainNode>;
  private settings?: Settings;
  private activated = false;
  private mediaSupported = true;
  private frame: ScoreFrame = scoreFrame('', null);
  private options: DirectOptions = {};
  private musicVoice?: Voice;
  private musicTarget?: MusicId | null;
  private musicLoad?: AbortController;
  private ambience = new Map<AmbienceId, Voice>();
  private ambienceTargets = new Map<AmbienceId, number>();
  private ambienceRequests = new Map<AmbienceId, AbortController>();
  private active = new Set<Voice>();
  private cache = new Map<string, { buffer: AudioBuffer; bytes: number; used: number }>();
  private loading = new Map<string, { promise: Promise<AudioBuffer>; signal?: AbortSignal }>();
  private deferredPlayback = false;
  private warmFiles: string[] = [];
  private warming = false;
  private cacheClock = 0;
  private seen = new Set<string>();
  private pendingEvents = new Set<string>();
  private eventStarts = new Map<string, number>();
  private cueGeneration = 0;
  private dialogueRequest?: DialogueRequest;
  private previewId: MusicId | null = null;
  private previewPaused = false;
  private previewOffset = 0;
  private resumePosition: { id: MusicId; offset: number } | null = null;
  private lastPageClick = 0;
  private uiRequest = 0;
  private listeners = new Set<() => void>();
  private state: AudioState = { unlocked: false, needsGesture: false, available: true, track: null, sceneTrack: 'river-home', preview: null, previewPaused: false, playing: false, loading: false, loadingTrack: null, error: null };

  readonly subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  readonly getSnapshot = () => this.state;

  private publish(patch: Partial<AudioState>): void {
    if (Object.entries(patch).every(([key, value]) => this.state[key as keyof AudioState] === value)) return;
    this.state = { ...this.state, ...patch };
    this.listeners.forEach(listener => listener());
  }

  private clock(): number { return this.context?.currentTime ?? performance.now() / 1000; }

  private publishPlayback(): void {
    const voice = this.musicVoice;
    const running = this.context ? this.context.state === 'running' : !!voice?.mediaPlaying && !!voice.media && !voice.media.paused && !voice.media.ended;
    const unlocked = this.context ? this.context.state === 'running' : this.state.unlocked;
    this.publish({
      unlocked,
      needsGesture: this.activated && this.state.available && !this.settings?.muted && !unlocked && !document.hidden,
      playing: !!voice && !voice.stopped && running && !this.settings?.muted && !!this.settings?.musicVolume && !document.hidden,
    });
  }

  private contextChanged = (): void => {
    if (this.context?.state !== 'running') this.stopDialogue();
    this.publishPlayback();
    if (this.context?.state === 'running' && !document.hidden) this.sync();
  };

  async unlock(settings: Settings, deferPlayback = false): Promise<void> {
    if (deferPlayback) this.deferredPlayback = true;
    this.update(settings);
    if (settings.muted) return;
    if (!this.activated) {
      this.activated = true;
      const Context = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Context) {
        try {
          this.context = new Context();
          this.context.addEventListener('statechange', this.contextChanged);
          this.buses = { music: this.context.createGain(), ambience: this.context.createGain(), sfx: this.context.createGain() };
          const limiter = this.context.createDynamicsCompressor();
          limiter.threshold.value = -6; limiter.knee.value = 5; limiter.ratio.value = 6;
          limiter.attack.value = .006; limiter.release.value = .22;
          const master = this.context.createGain(); master.gain.value = .88;
          Object.values(this.buses).forEach(bus => { bus.gain.value = 0; bus.connect(limiter); });
          limiter.connect(master); master.connect(this.context.destination);
        } catch { this.context = undefined; this.buses = undefined; }
      }
      document.addEventListener('visibilitychange', this.visibility);
      if (!this.context) {
        this.mediaSupported = typeof Audio !== 'undefined' && !!new Audio().canPlayType('audio/mpeg');
        if (!this.mediaSupported) this.publish({ available: false, error: '当前浏览器暂时无法播放音频，仍可继续阅读。' });
      }
    }
    // Call resume/play synchronously in this event, before any fetch/decode.
    const resume = this.context && this.context.state !== 'running' && this.context.state !== 'closed'
      ? this.context.resume().catch(() => {}) : Promise.resolve();
    if (!this.context) {
      for (const voice of this.active) if (voice.media && !voice.stopped && !voice.startTimer) {
        void voice.media.play().then(() => {
          voice.mediaPlaying = true;
          if (voice.bus === 'music' || !this.musicChoice()) this.publish({ unlocked: true });
          this.publishPlayback();
        }, () => {
          if (voice.bus === 'music') this.publish({ unlocked: false });
          this.publishPlayback();
        });
      }
    }
    this.update(settings);
    this.publishPlayback();
    await resume;
    this.publishPlayback();
    this.sync();
  }

  update(settings: Settings): void {
    const wasMuted = this.settings?.muted;
    this.settings = settings;
    if (this.buses && this.context) {
      for (const bus of ['music', 'ambience', 'sfx'] as Bus[]) this.buses[bus].gain.setTargetAtTime(this.busLevel(bus), this.context.currentTime, .035);
    }
    this.refreshMediaVolumes();
    if (settings.muted) {
      this.cancelEvents();
      this.frame.events.forEach(event => this.seen.add(event.id));
    } else if (!settings.sfxVolume || settings.voiceEnabled === false) this.stopDialogue();
    if (this.activated && (!settings.muted || wasMuted !== settings.muted)) this.sync();
    this.publishPlayback();
  }

  resumePlayback(): void {
    this.deferredPlayback = false;
    this.sync();
  }

  direct(frame: ScoreFrame, options: DirectOptions = {}): void {
    this.deferredPlayback = false;
    const previous = this.frame;
    const sceneChanged = frame.scene !== previous.scene;
    const cueChanged = frame.cue !== previous.cue;
    const dialogue = previous.events.find(event => event.dialogue);
    const upcomingDialogue = frame.events.find(event => event.dialogue);
    const dialogueChanged = dialogue?.effects[0]?.file !== upcomingDialogue?.effects[0]?.file;
    if (sceneChanged || cueChanged || options.discontinuous || options.skipping || options.blocked && !this.options.blocked) this.cancelEvents();
    else if (dialogueChanged && dialogue) this.stopDialogue();
    if (dialogueChanged && upcomingDialogue) this.seen.delete(upcomingDialogue.id);
    if (sceneChanged || options.discontinuous) { this.seen.clear(); this.eventStarts.clear(); }
    this.frame = frame; this.options = options;
    this.publish({ sceneTrack: frame.music });
    // On a cut, a slow incoming file must not extend the previous scene's mix.
    if (!this.previewId && (options.discontinuous || frame.releaseBeforeLoad ||
        (sceneChanged && previous.releaseBeforeLoad) || frame.music !== previous.music && frame.transition < .3)) {
      this.releaseMusic(frame.music, options.discontinuous ? .20 : Math.min(frame.transition, .35));
    }
    if (options.suppressEffects || options.discontinuous || options.skipping || this.settings?.muted) frame.events.forEach(event => this.seen.add(event.id));
    if (this.activated) this.sync();
  }

  private sync(): void {
    if (this.deferredPlayback || !this.settings || !this.activated || document.hidden || !this.context && !this.mediaSupported) return;
    if (this.context && this.context.state !== 'running') { this.publishPlayback(); return; }
    // Fast-forward keeps one bed and does not fetch every passing cue.
    if (!this.options.skipping || this.previewId) { this.syncMusic(); this.syncAmbience(); }
    if (this.settings.muted || this.options.skipping || this.previewId || document.hidden) return;
    if (this.context && this.settings.musicVolume && this.frame.prepareMusic &&
        !this.state.dialoguePending && this.musicVoice?.key === this.musicChoice()) {
      void this.buffer(trackById(this.frame.prepareMusic).file, 'low').catch(() => {});
    }
    if (this.context && this.settings.sfxVolume) {
      for (const id of this.frame.prepareEffects ?? []) void this.buffer(`sfx-${id}.mp3`).catch(() => {});
    }
    if (this.options.blocked) return;
    for (const event of this.frame.events) {
      if (!event.id || this.seen.has(event.id) || this.pendingEvents.has(event.id)) continue;
      if (!event.effects.length) { this.seen.add(event.id); continue; }
      if (event.dialogue) {
        this.playDialogue(event);
        continue;
      }
      this.pendingEvents.add(event.id);
      const generation = this.cueGeneration, origin = this.clock() + .06;
      let started = false;
      void Promise.all(event.effects.map(async effect => {
        const guard = () => generation === this.cueGeneration && !this.options.blocked && !this.options.skipping && !this.previewId && !this.settings?.muted && !document.hidden;
        const voice = await this.effect(effect, origin, guard, event.id);
        if (voice) {
          started = true; this.seen.add(event.id);
          this.eventStarts.set(event.id, Math.min(this.eventStarts.get(event.id) ?? Infinity, voice.startedAt));
        }
      })).finally(() => {
        if (generation === this.cueGeneration) {
          this.pendingEvents.delete(event.id);
          if (!started && !this.options.blocked) this.seen.add(event.id);
        }
      });
    }
  }

  private musicChoice(): MusicId | null { return this.previewId ? this.previewPaused ? null : this.previewId : this.frame.music; }

  private musicGain(): number {
    if (this.previewId) return 1;
    return this.frame.musicGain * (this.options.dimmed ? .68 : 1) * (this.state.dialogue ? .48 : 1);
  }

  private releaseMusic(desired: MusicId | null, seconds: number): void {
    if (this.musicTarget !== desired) {
      this.musicLoad?.abort();
      this.musicTarget = undefined;
      this.publish({ loading: false, loadingTrack: null });
    }
    const current = this.musicVoice?.key === desired ? this.musicVoice : undefined;
    this.musicVoice = current;
    for (const voice of this.active) {
      if (voice.bus === 'music' && voice !== current && (voice.key !== desired || voice.stopped)) this.retire(voice, seconds, true);
    }
    if (!current) this.publish({ track: null, playing: false });
  }

  private syncMusic(): void {
    const desired = this.settings?.musicVolume ? this.musicChoice() : null;
    const gain = this.musicGain();
    const transition = this.previewId ? .7 : this.frame.transition;
    if (this.musicVoice?.key === desired) {
      if (this.musicTarget !== desired) this.musicLoad?.abort();
      this.musicTarget = desired;
      const fade = this.previewId ? Math.max(1, transition) : this.frame.musicFade ?? (this.frame.events.some(event => event.dialogue) ? .20 : Math.max(1, transition));
      if (this.musicVoice.level !== gain) this.fade(this.musicVoice, gain, fade);
      this.publish({ loading: false, loadingTrack: null, track: desired, error: null });
      this.publishPlayback();
      return;
    }
    if (this.musicTarget === desired) return;
    this.musicLoad?.abort();
    this.musicTarget = desired;
    if (!desired) {
      if (this.musicVoice) this.retire(this.musicVoice, this.previewId ? .45 : transition);
      this.musicVoice = undefined;
      this.publish({ playing: false, loading: false, loadingTrack: null, track: null });
      return;
    }
    if (this.settings?.muted) { this.musicTarget = undefined; return; }
    this.publish({ loading: true, loadingTrack: desired, error: null });
    const track = trackById(desired);
    const offset = this.previewId === desired ? this.previewOffset : this.resumePosition?.id === desired ? this.resumePosition.offset : 0;
    this.resumePosition = null;
    const load = this.musicLoad = new AbortController();
    void this.makeVoice(track.file, 'music', desired, true, offset, () => !load.signal.aborted, undefined, track.seconds, 0, load.signal)
      .then(voice => {
        if (!voice) {
          if (!load.signal.aborted) { this.musicTarget = undefined; this.publish({ loading: false, loadingTrack: null }); this.publishPlayback(); }
          return;
        }
        if (load.signal.aborted) { this.cleanup(voice); return; }
        const previous = this.musicVoice;
        this.musicVoice = voice;
        this.fade(voice, this.musicGain(), transition < .3 ? 2.8 : Math.max(1.2, transition));
        if (previous) this.retire(previous, transition);
        for (const old of this.active) if (old.bus === 'music' && old !== voice && old !== previous) this.retire(old, .12, true);
        this.publish({ loading: false, loadingTrack: null, track: desired, available: true, error: null });
        this.publishPlayback();
        this.trimCache();
      }).catch(() => {
        if (load.signal.aborted) return;
        this.musicTarget = undefined;
        this.publish({ loading: false, loadingTrack: null, error: '这首曲子暂时未能载入，点击播放可重试。' });
        this.publishPlayback();
      });
  }

  private syncAmbience(): void {
    const wanted = this.previewId || !this.settings?.ambienceVolume ? [] : this.frame.ambience;
    const fade = this.previewId ? undefined : this.frame.ambienceFade ?? (this.frame.events.some(event => event.dialogue) ? .20 : undefined);
    const mix = (this.options.dimmed ? .65 : 1) * (this.state.dialogue ? .62 : 1);
    this.ambienceTargets = new Map(wanted);
    for (const [id, voice] of this.ambience) {
      if (this.ambienceTargets.has(id)) continue;
      this.retire(voice, fade ?? 2.6); this.ambience.delete(id);
    }
    for (const [id, load] of this.ambienceRequests) if (!this.ambienceTargets.has(id)) {
      load.abort();
      this.ambienceRequests.delete(id);
    }
    for (const [id, level] of wanted) {
      const gain = level * mix;
      const existing = this.ambience.get(id);
      if (existing) { if (existing.level !== gain) this.fade(existing, gain, fade ?? 2.8); continue; }
      if (this.ambienceRequests.has(id) || this.settings?.muted) continue;
      const load = new AbortController();
      this.ambienceRequests.set(id, load);
      const guard = () => !load.signal.aborted && this.ambienceTargets.has(id);
      void this.makeVoice(`amb-${id}.mp3`, 'ambience', id, true, 0, guard, undefined, 24, 0, load.signal).then(voice => {
        if (!guard()) { if (voice) this.cleanup(voice); return; }
        if (!voice) { this.ambienceRequests.delete(id); return; }
        this.ambienceRequests.delete(id);
        this.ambience.set(id, voice);
        const liveMix = (this.options.dimmed ? .65 : 1) * (this.state.dialogue ? .62 : 1);
        this.fade(voice, (this.ambienceTargets.get(id) ?? 0) * liveMix, this.frame.ambienceFade ?? 3.2);
        this.trimCache();
      }).catch(() => { if (this.ambienceRequests.get(id) === load) this.ambienceRequests.delete(id); });
    }
  }

  private async buffer(file: string, priority: RequestPriority = 'auto', signal?: AbortSignal): Promise<AudioBuffer> {
    const cached = this.cache.get(file);
    if (cached) { cached.used = ++this.cacheClock; return cached.buffer; }
    const pending = this.loading.get(file);
    if (pending && !pending.signal?.aborted) return pending.promise;
    const task: Promise<AudioBuffer> = (async () => {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 25_000);
      const requestSignal = signal ? AbortSignal.any([controller.signal, signal]) : controller.signal;
      try {
        const response = await fetch(audioAsset(file), { signal: requestSignal, priority });
        if (!response.ok) throw new Error('Audio unavailable');
        const bytes = await response.arrayBuffer();
        requestSignal.throwIfAborted();
        const buffer = await this.context!.decodeAudioData(bytes);
        requestSignal.throwIfAborted();
        this.cache.set(file, { buffer, bytes: buffer.length * buffer.numberOfChannels * 4, used: ++this.cacheClock });
        this.trimCache();
        return buffer;
      } finally {
        clearTimeout(timeout);
        if (this.loading.get(file)?.signal === signal) this.loading.delete(file);
      }
    })();
    this.loading.set(file, { promise: task, signal });
    return task;
  }

  private trimCache(): void {
    let total = [...this.cache.values()].reduce((sum, item) => sum + item.bytes, 0);
    const pinned = new Set([...this.active].map(voice => voice.file));
    const entries = [...this.cache.entries()].sort((a, b) => a[1].used - b[1].used);
    for (const [file, entry] of entries) {
      if (total <= 48 * 1024 * 1024) break;
      if (pinned.has(file) || this.loading.has(file)) continue;
      this.cache.delete(file); total -= entry.bytes;
    }
  }

  private async makeVoice(file: string, bus: Bus, key: string, loop: boolean, offset: number,
                          guard: () => boolean, start?: number, loopSeconds?: number, pan = 0, signal?: AbortSignal): Promise<Voice | undefined> {
    if (!guard()) return;
    if (this.context && this.buses) {
      const buffer = await this.buffer(file, bus === 'sfx' && signal ? 'high' : 'low', signal);
      if (!guard() || this.context.state === 'closed') return;
      const source = this.context.createBufferSource(); source.buffer = buffer; source.loop = loop;
      const seconds = Math.min(loopSeconds ?? buffer.duration, buffer.duration);
      if (loop) { source.loopStart = 0; source.loopEnd = seconds; }
      const node = this.context.createGain(); node.gain.value = 0;
      source.connect(node);
      let panner: StereoPannerNode | undefined;
      if (pan && this.context.createStereoPanner) { panner = this.context.createStereoPanner(); panner.pan.value = pan; node.connect(panner); panner.connect(this.buses[bus]); }
      else node.connect(this.buses[bus]);
      const at = Math.max(this.context.currentTime + .02, start ?? 0);
      const voice: Voice = { file, bus, key, source, node, pan: panner, level: 0, startedAt: at, offset, seconds };
      source.onended = () => this.cleanup(voice);
      this.active.add(voice);
      source.start(at, offset % seconds);
      return voice;
    }
    // Media fallback for embedded browsers that omit Web Audio.
    const media = new Audio(audioAsset(file)); media.loop = loop; media.preload = 'auto'; media.volume = 0;
    const voice: Voice = { file, bus, key, media, level: 0, startedAt: start ?? this.clock(), offset, seconds: loopSeconds ?? 0 };
    media.addEventListener('loadedmetadata', () => {
      voice.seconds = loopSeconds ?? media.duration;
      if (offset && Number.isFinite(media.duration)) media.currentTime = offset % media.duration;
    }, { once: true });
    media.addEventListener('playing', () => {
      if (voice.stopped || !guard()) return;
      voice.mediaPlaying = true;
      if (bus === 'music' || !this.musicChoice()) this.publish({ unlocked: true });
      this.publishPlayback();
    });
    for (const event of ['pause', 'waiting', 'ended']) media.addEventListener(event, () => { voice.mediaPlaying = false; this.publishPlayback(); });
    media.addEventListener('ended', () => this.cleanup(voice), { once: true });
    media.addEventListener('error', () => {
      this.cleanup(voice);
      if (bus === 'music') this.publish({ available: false, playing: false, loading: false, error: '当前浏览器暂时无法播放音频，仍可继续阅读。' });
    }, { once: true });
    this.active.add(voice);
    const play = async () => {
      voice.startTimer = undefined;
      if (!guard() || voice.stopped) { this.cleanup(voice); return; }
      try {
        await media.play();
        if (!guard() || voice.stopped) this.cleanup(voice);
        else {
          voice.mediaPlaying = true;
          if (bus === 'music' || !this.musicChoice()) this.publish({ unlocked: true });
          this.publishPlayback();
        }
      } catch (error) {
        this.cleanup(voice);
        if (bus === 'music') {
          const blocked = error instanceof Error && error.name === 'NotAllowedError';
          this.publish({ unlocked: false, available: blocked || this.state.available, needsGesture: blocked, playing: false, loading: false,
            error: blocked ? '点击开启声音' : '这首曲子暂时未能播放，点击播放可重试。' });
        }
      }
    };
    const delay = Math.max(0, (start ?? this.clock()) - this.clock());
    if (delay > .025) voice.startTimer = window.setTimeout(() => void play(), delay * 1000);
    else if (loop) await play();
    else void play();
    return this.active.has(voice) && guard() ? voice : undefined;
  }

  private fade(voice: Voice, target: number, seconds: number): void {
    voice.level = target;
    if (voice.node && this.context) {
      const param = voice.node.gain, now = this.context.currentTime;
      const from = param.value;
      param.cancelScheduledValues(now);
      param.setValueAtTime(from, now);
      if (seconds < .025) { param.setValueAtTime(target, now); return; }
      // Piecewise ramps approximate equal-power curves without the uninterruptible
      // setValueCurveAtTime events found in several Firefox/WebKit backends.
      for (let i = 1; i <= 32; i++) {
        const t = i / 32;
        const value = from < .0001 ? target * Math.sin(t * Math.PI / 2)
          : target === 0 ? from * Math.cos(t * Math.PI / 2)
          : from + (target - from) * (.5 - .5 * Math.cos(t * Math.PI));
        param.linearRampToValueAtTime(value, now + seconds * t);
      }
      return;
    }
    if (voice.media) {
      clearInterval(voice.fadeTimer);
      const from = Number(voice.media.dataset.level ?? 0), at = performance.now();
      const step = () => {
        const t = seconds ? Math.min(1, (performance.now() - at) / (seconds * 1000)) : 1;
        const level = from + (target - from) * (.5 - .5 * Math.cos(t * Math.PI));
        voice.media!.dataset.level = String(level);
        voice.media!.volume = Math.min(1, Math.max(0, level * this.busLevel(voice.bus) * .88));
        if (t === 1) clearInterval(voice.fadeTimer);
      };
      step();
      if (seconds) voice.fadeTimer = window.setInterval(step, 40);
    }
  }

  private retire(voice: Voice, seconds: number, shorten = false): void {
    const at = this.clock() + seconds;
    if (voice.stopped && (!shorten || (voice.retiringAt ?? 0) <= at)) return;
    voice.stopped = true;
    voice.retiringAt = at;
    clearTimeout(voice.startTimer);
    clearTimeout(voice.timer);
    this.fade(voice, 0, seconds);
    if (voice.source && this.context) {
      try { voice.source.stop(this.context.currentTime + seconds + .025); } catch { this.cleanup(voice); }
    } else voice.timer = window.setTimeout(() => this.cleanup(voice), seconds * 1000 + 30);
  }

  private cleanup(voice: Voice): void {
    if (!this.active.has(voice)) return;
    this.active.delete(voice);
    voice.stopped = true;
    if (this.dialogueRequest?.voice === voice) this.finishDialogue();
    if (this.musicVoice === voice) { this.musicVoice = undefined; this.musicTarget = undefined; this.publish({ track: null }); }
    if (voice.source) { voice.source.onended = null; try { voice.source.stop(); } catch { /* Already ended. */ } }
    clearTimeout(voice.timer); clearTimeout(voice.startTimer); clearInterval(voice.fadeTimer);
    voice.source?.disconnect(); voice.node?.disconnect(); voice.pan?.disconnect();
    if (voice.media) { voice.media.pause(); voice.media.removeAttribute('src'); voice.media.load(); }
    this.publishPlayback();
    this.trimCache();
  }

  private busLevel(bus: Bus): number {
    if (!this.settings || this.settings.muted) return 0;
    return (bus === 'music' ? this.settings.musicVolume : bus === 'ambience' ? this.settings.ambienceVolume : this.settings.sfxVolume) / 100;
  }

  private refreshMediaVolumes(): void {
    for (const voice of this.active) if (voice.media) voice.media.volume = Math.min(1, Math.max(0, Number(voice.media.dataset.level ?? voice.level) * this.busLevel(voice.bus) * .88));
  }

  private async effect(effect: Effect, origin: number, guard: () => boolean, event?: string, signal?: AbortSignal): Promise<Voice | undefined> {
    try {
      const file = effect.file ?? `sfx-${effect.id}.mp3`;
      const voice = await this.makeVoice(file, 'sfx', effect.id ?? file, false, 0, guard, origin + (effect.at ?? 0), undefined, effect.pan ?? 0, signal);
      if (!voice) return;
      voice.event = event;
      this.fade(voice, effect.gain ?? .65, .012);
      const effects = [...this.active].filter(v => v.bus === 'sfx' && !v.stopped);
      if (effects.length > 8) this.retire(effects[0], .035);
      return voice;
    } catch { return; }
  }

  private cancelEvents(): void {
    ++this.cueGeneration; this.pendingEvents.clear();
    this.stopDialogue();
    const now = this.clock();
    for (const [id, start] of this.eventStarts) if (start > now) { this.seen.delete(id); this.eventStarts.delete(id); }
    for (const voice of this.active) if (voice.event && !voice.stopped) this.retire(voice, .045);
  }

  private playDialogue(event: SoundEvent, fromGesture = false): void {
    this.seen.add(event.id);
    if (!this.settings?.sfxVolume || this.settings.voiceEnabled === false) return;
    this.stopDialogue();
    const request: DialogueRequest = { id: event.id, timeout: 0, controller: new AbortController() };
    this.dialogueRequest = request;
    this.publish({ dialoguePending: event.id });
    request.timeout = window.setTimeout(() => {
      if (this.dialogueRequest === request) this.finishDialogue();
    }, 5000);
    const current = () => this.dialogueRequest === request && !document.hidden;
    void this.effect(event.effects[0], this.clock() + (fromGesture ? 0 : .06), current, event.id, request.controller.signal).then(voice => {
      if (!current()) {
        if (voice) this.retire(voice, .045);
        return;
      }
      if (!voice) { this.finishDialogue(); return; }
      request.voice = voice;
      const started = () => {
        if (!current()) return;
        clearTimeout(request.timeout);
        this.publish({ dialogue: request.id, dialoguePending: undefined });
        this.syncMusic(); this.syncAmbience();
      };
      if (voice.media && !voice.mediaPlaying) voice.media.addEventListener('playing', started, { once: true });
      else started();
    });
  }

  private stopDialogue(): void {
    const request = this.dialogueRequest;
    if (!request) return;
    this.dialogueRequest = undefined;
    request.controller.abort();
    clearTimeout(request.timeout);
    this.publish({ dialogue: undefined, dialoguePending: undefined });
    if (request.voice && !request.voice.stopped) this.retire(request.voice, .045);
  }

  private finishDialogue(): void {
    this.stopDialogue();
    this.syncMusic(); this.syncAmbience();
  }

  /** Explicit replay, including after restoring a save. */
  replayDialogue(id: string, settings: Settings): void {
    const replay = () => {
      if (this.options.blocked || this.options.skipping || this.settings?.muted || this.previewId || document.hidden) return;
      if (this.context ? this.context.state !== 'running' : !this.mediaSupported) return;
      const event = this.frame.events.find(item => item.id === id && item.dialogue);
      if (event) this.playDialogue(event, true);
    };
    const ready = this.unlock(settings);
    if (this.context && this.context.state !== 'running') void ready.then(replay);
    else replay();
  }

  /** Warm a timed UI accent while its control is visible, before the gesture. */
  prepareUi(kind: UiSoundKind): void {
    if (!this.activated || !this.context || this.settings?.muted || !this.settings?.sfxVolume || document.hidden) return;
    void this.buffer(`sfx-${UI_EFFECTS[kind].id}.mp3`, 'low').catch(() => {});
  }

  warmDialogue(files: string[]): void {
    this.warmFiles = [...new Set(files)].slice(0, 2);
    this.warmNextDialogue();
  }

  private warmNextDialogue(): void {
    if (this.warming || !this.warmFiles.length || this.context?.state !== 'running' || document.hidden ||
        this.settings?.muted || !this.settings?.sfxVolume || this.settings.voiceEnabled === false ||
        this.options.skipping || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const file = this.warmFiles.shift()!;
    if (this.cache.has(file) || this.loading.has(file)) { this.warmNextDialogue(); return; }
    this.warming = true;
    void this.buffer(file, 'high').catch(() => {}).finally(() => {
      this.warming = false;
      this.warmNextDialogue();
    });
  }

  click(kind: UiSoundKind = 'page'): void {
    if (!this.activated || this.settings?.muted || !this.settings?.sfxVolume || document.hidden || this.options.skipping) return;
    const now = performance.now();
    if (kind === 'page' && now - this.lastPageClick < 110) return;
    if (kind === 'page') this.lastPageClick = now;
    const request = ++this.uiRequest;
    void this.effect(UI_EFFECTS[kind], this.clock(), () => request === this.uiRequest && !this.settings?.muted && !!this.settings?.sfxVolume && !document.hidden && !this.options.skipping);
  }

  togglePreview(id: MusicId, forcePlay = false): void {
    this.cancelEvents();
    // Scene music and a preview share one transport, including the first pause.
    const current = this.musicVoice?.key === id && !this.musicVoice.stopped;
    if (!forcePlay && (this.previewId === id && !this.previewPaused && !this.state.error || current && this.state.playing)) {
      this.previewOffset = this.position(id); this.previewId = id; this.previewPaused = true;
    } else {
      if (this.previewId !== id) this.previewOffset = current ? this.position(id) : 0;
      this.previewId = id; this.previewPaused = false;
    }
    this.publish({ preview: this.previewId, previewPaused: this.previewPaused, error: !this.context && !this.mediaSupported ? '当前浏览器暂时无法播放音频，仍可继续阅读。' : null });
    this.sync();
    this.publishPlayback();
  }

  seek(id: MusicId, seconds: number): void {
    if (!Number.isFinite(seconds)) return;
    const paused = this.previewId === id && this.previewPaused;
    this.previewOffset = Math.max(0, Math.min(seconds, trackById(id).seconds - .01));
    this.previewId = id; this.previewPaused = paused;
    this.musicLoad?.abort(); this.musicTarget = undefined;
    if (this.musicVoice) this.cleanup(this.musicVoice);
    this.publish({ preview: id, previewPaused: paused, loading: false, loadingTrack: null });
    this.sync();
  }

  endPreview(): void {
    if (!this.previewId) return;
    this.resumePosition = this.previewId === this.frame.music && this.previewPaused
      ? { id: this.previewId, offset: this.position(this.previewId) } : null;
    this.previewId = null; this.previewPaused = false; this.previewOffset = 0;
    this.publish({ preview: null, previewPaused: false, error: null });
    this.releaseMusic(this.frame.music, .25);
    this.sync();
  }

  position(id: MusicId): number {
    if (this.previewId === id && this.previewPaused) return this.previewOffset;
    const voice = this.musicVoice;
    if (voice?.key === id && !voice.stopped) {
      if (voice.media) return voice.media.currentTime;
      return Math.max(0, this.clock() - voice.startedAt + voice.offset) % voice.seconds;
    }
    return this.previewId === id ? this.previewOffset : 0;
  }

  private visibility = (): void => {
    if (document.hidden) {
      this.cancelEvents();
      void this.context?.suspend().catch(() => {});
      for (const voice of this.active) voice.media?.pause();
      this.publishPlayback();
    } else if (this.settings && !this.settings.muted) {
      void this.unlock(this.settings);
    }
  };

  dispose(): void {
    this.warmFiles = [];
    this.stopDialogue();
    this.musicLoad?.abort();
    for (const load of this.ambienceRequests.values()) load.abort();
    ++this.cueGeneration; ++this.uiRequest; this.ambienceRequests.clear();
    document.removeEventListener('visibilitychange', this.visibility);
    for (const voice of this.active) this.cleanup(voice);
    this.active.clear(); this.cache.clear(); this.loading.clear();
    this.context?.removeEventListener('statechange', this.contextChanged);
    void this.context?.close().catch(() => {});
  }
}

export const sound = new Soundscape();
