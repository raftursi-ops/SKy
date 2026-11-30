import { MovementMode, MusicState, MusicTrackDef } from './types';

export const ALPINE_MUSIC_TRACKS: MusicTrackDef[] = [
  {
    id: 'osynthw',
    title: 'Winter Gaming Beat',
    artist: 'Osynthw',
    url: '/assets/aistudio/osynthw-winter-gaming-beat-641460_e7d29fb4.mp3',
  },
  {
    id: 'home-at-last',
    title: 'Home at Last',
    artist: 'EchoGate Studios',
    url: '/assets/aistudio/echogatestudios-home-at-last-434318_c55056f6.mp3',
  },
  {
    id: 'last-winter',
    title: 'Last Winter Hip-Hop',
    artist: 'Kontraa',
    url: '/assets/aistudio/kontraa-last-winter-hiphop-music-118089_bf1d518c.mp3',
  },
  {
    id: 'happy-winter',
    title: 'Happy Winter Day',
    artist: 'AlexRockBeat',
    url: '/assets/aistudio/alexrockbeat-happy-winter-day-595611_ae9b00c3.mp3',
  },
  {
    id: 'winter-jazz',
    title: 'Winter Jazz',
    artist: 'Val-Blanche Lounge',
    url: '/assets/aistudio/no-copyright-music-2026-winter-jazz-632290_e94092e2.mp3',
  },
  {
    id: 'christmas-winter',
    title: 'Christmas Winter',
    artist: 'Atlas Audio',
    url: '/assets/aistudio/atlasaudio-christmas-winter-625694_30a4d38e.mp3',
  },
];

export interface SpatialAudioUpdate {
  speedMs: number;
  edgeAmount: number;
  isGrounded: boolean;
  isBraking: boolean;
  onChairlift: boolean;
  movementMode: MovementMode;
  surface: 'powder' | 'piste' | 'cobble' | 'ice' | 'wood';
  altitudeM: number;
  insideBuilding: string | null;
  distToNearestChalet: number;
  distToNearestHearth: number;
  dt: number;
}

export class AlpineAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private musicMuffleFilter: BiquadFilterNode | null = null;

  private audioEl: HTMLAudioElement | null = null;
  private audioElSource: MediaElementAudioSourceNode | null = null;
  private musicEnabled = true;
  private musicVolume = 0.52;
  private trackIndex = 0;
  private isPlayingTrack = false;
  private handleTrackEnded = () => {
    this.nextMusicTrack();
  };

  private noiseBuffer: AudioBuffer | null = null;

  private carveFilter: BiquadFilterNode | null = null;
  private carveGain: GainNode | null = null;

  private windFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;

  private whistleFilter: BiquadFilterNode | null = null;
  private whistleGain: GainNode | null = null;

  private hearthFilter: BiquadFilterNode | null = null;
  private hearthGain: GainNode | null = null;

  private muffledIndoorFilter: BiquadFilterNode | null = null;
  private muffledIndoorGain: GainNode | null = null;

  private crackleTimer = 0;
  private musicTimer = 0;
  private musicStep = 0;

  private muted = false;
  private initialized = false;

  public unlock(): void {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      if (this.musicEnabled && !this.muted && this.audioEl && this.audioEl.paused) {
        this.startCurrentTrackPlayback();
      }
      return;
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = this.muted ? 0 : 0.48;
      master.connect(ctx.destination);
      this.masterGain = master;

      const musicMuffle = ctx.createBiquadFilter();
      musicMuffle.type = 'lowpass';
      musicMuffle.frequency.value = 18000;
      musicMuffle.connect(master);
      this.musicMuffleFilter = musicMuffle;

      const musicBus = ctx.createGain();
      musicBus.gain.value = this.musicEnabled ? this.musicVolume : 0;
      musicBus.connect(musicMuffle);
      this.musicGain = musicBus;

      this.initBackgroundAudioElement(ctx, musicBus);

      // 2-second looping pink-ish noise buffer
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.15;
      }
      this.noiseBuffer = noiseBuffer;

      // 1. Surface carving / skate blade / sled runner glide channel
      const carveSrc = ctx.createBufferSource();
      carveSrc.buffer = noiseBuffer;
      carveSrc.loop = true;

      const carveFilter = ctx.createBiquadFilter();
      carveFilter.type = 'bandpass';
      carveFilter.frequency.value = 900;
      carveFilter.Q.value = 0.95;

      const carveGain = ctx.createGain();
      carveGain.gain.value = 0;

      carveSrc.connect(carveFilter);
      carveFilter.connect(carveGain);
      carveGain.connect(master);
      carveSrc.start();

      this.carveFilter = carveFilter;
      this.carveGain = carveGain;

      // 2. Alpine wind rush channel
      const windSrc = ctx.createBufferSource();
      windSrc.buffer = noiseBuffer;
      windSrc.loop = true;

      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'lowpass';
      windFilter.frequency.value = 300;

      const windGain = ctx.createGain();
      windGain.gain.value = 0;

      windSrc.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(master);
      windSrc.start();

      this.windFilter = windFilter;
      this.windGain = windGain;

      // 3. High-altitude alpine whistling wind resonance
      const whistleSrc = ctx.createBufferSource();
      whistleSrc.buffer = noiseBuffer;
      whistleSrc.loop = true;

      const whistleFilter = ctx.createBiquadFilter();
      whistleFilter.type = 'bandpass';
      whistleFilter.frequency.value = 620;
      whistleFilter.Q.value = 8.5;

      const whistleGain = ctx.createGain();
      whistleGain.gain.value = 0;

      whistleSrc.connect(whistleFilter);
      whistleFilter.connect(whistleGain);
      whistleGain.connect(master);
      whistleSrc.start();

      this.whistleFilter = whistleFilter;
      this.whistleGain = whistleGain;

      // 4. Spatialized Chalet Fireplace Hearth Rumbling + Warm Muffled Indoor Ambience
      const hearthSrc = ctx.createBufferSource();
      hearthSrc.buffer = noiseBuffer;
      hearthSrc.loop = true;

      const hearthFilter = ctx.createBiquadFilter();
      hearthFilter.type = 'lowpass';
      hearthFilter.frequency.value = 420;

      const hearthGain = ctx.createGain();
      hearthGain.gain.value = 0;

      hearthSrc.connect(hearthFilter);
      hearthFilter.connect(hearthGain);
      hearthGain.connect(master);
      hearthSrc.start();

      this.hearthFilter = hearthFilter;
      this.hearthGain = hearthGain;

      // 5. Muffled Cozy Chalet Interior Ambience (heard softly through chalet walls outside, warmer inside)
      const indoorOsc = ctx.createOscillator();
      indoorOsc.type = 'triangle';
      indoorOsc.frequency.value = 130.81; // Warm C3 hearth resonance

      const muffledFilter = ctx.createBiquadFilter();
      muffledFilter.type = 'lowpass';
      muffledFilter.frequency.value = 210;

      const muffledGain = ctx.createGain();
      muffledGain.gain.value = 0;

      indoorOsc.connect(muffledFilter);
      muffledFilter.connect(muffledGain);
      muffledGain.connect(master);
      indoorOsc.start();

      this.muffledIndoorFilter = muffledFilter;
      this.muffledIndoorGain = muffledGain;

      this.initialized = true;
      if (this.musicEnabled && !this.muted) {
        this.startCurrentTrackPlayback();
      }
    } catch {
      // AudioContext unavailable in restricted environment
    }
  }

  private initBackgroundAudioElement(ctx: AudioContext, musicBus: GainNode): void {
    try {
      const el = new Audio(ALPINE_MUSIC_TRACKS[this.trackIndex].url);
      el.crossOrigin = 'anonymous';
      el.preload = 'auto';
      el.volume = 1;
      el.addEventListener('ended', this.handleTrackEnded);
      el.addEventListener('play', () => {
        this.isPlayingTrack = true;
      });
      el.addEventListener('pause', () => {
        this.isPlayingTrack = false;
      });
      this.audioEl = el;
      try {
        const src = ctx.createMediaElementSource(el);
        src.connect(musicBus);
        this.audioElSource = src;
      } catch {
        el.volume = this.musicEnabled && !this.muted ? this.musicVolume * 0.65 : 0;
      }
    } catch {
      // Fallback to procedural music box
    }
  }

  private startCurrentTrackPlayback(): void {
    if (!this.audioEl || !this.musicEnabled || this.muted) return;
    const targetUrl = ALPINE_MUSIC_TRACKS[this.trackIndex].url;
    if (!this.audioEl.src.endsWith(targetUrl)) {
      this.audioEl.src = targetUrl;
    }
    this.syncMusicGain();
    void this.audioEl.play().catch(() => {
      // Autoplay will succeed on next user interaction
    });
  }

  private syncMusicGain(): void {
    const eff = this.musicEnabled && !this.muted ? this.musicVolume : 0;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(eff, this.ctx.currentTime, 0.08);
    }
    if (this.audioEl && !this.audioElSource) {
      this.audioEl.volume = eff * 0.65;
    }
  }

  public getMusicState(): MusicState {
    return {
      enabled: this.musicEnabled,
      volume: this.musicVolume,
      trackIndex: this.trackIndex,
      isPlaying: this.isPlayingTrack && this.musicEnabled && !this.muted,
    };
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    this.syncMusicGain();
    if (!this.audioEl) return;
    if (enabled && !this.muted) {
      this.startCurrentTrackPlayback();
    } else {
      this.audioEl.pause();
    }
  }

  public setMusicVolume(volume: number): void {
    this.musicVolume = Math.max(0, Math.min(1, volume));
    this.syncMusicGain();
  }

  public selectMusicTrack(index: number): void {
    const count = ALPINE_MUSIC_TRACKS.length;
    this.trackIndex = ((index % count) + count) % count;
    if (this.audioEl) {
      this.audioEl.src = ALPINE_MUSIC_TRACKS[this.trackIndex].url;
      this.audioEl.currentTime = 0;
      if (this.musicEnabled && !this.muted) {
        this.startCurrentTrackPlayback();
      }
    }
  }

  public nextMusicTrack(): void {
    this.selectMusicTrack(this.trackIndex + 1);
  }

  public prevMusicTrack(): void {
    this.selectMusicTrack(this.trackIndex - 1);
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.48, this.ctx.currentTime, 0.05);
    }
    this.syncMusicGain();
    if (this.audioEl) {
      if (mute) {
        this.audioEl.pause();
      } else if (this.musicEnabled) {
        this.startCurrentTrackPlayback();
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public updateSpatialAmbience(s: SpatialAudioUpdate): void {
    if (
      !this.initialized ||
      !this.ctx ||
      !this.carveGain ||
      !this.carveFilter ||
      !this.windGain ||
      !this.windFilter ||
      !this.whistleGain ||
      !this.whistleFilter ||
      !this.hearthGain ||
      !this.hearthFilter ||
      !this.muffledIndoorGain ||
      !this.muffledIndoorFilter
    ) {
      return;
    }

    const now = this.ctx.currentTime;
    const speedNorm = Math.min(1, s.speedMs / 28);
    const altFactor = Math.max(0, Math.min(1, (s.altitudeM - 1540) / 920));
    const isInside = s.insideBuilding !== null;

    // 1. Activity-specific continuous surface sound (skis, snowboard, skates, sled)
    let targetCarve = 0;
    let targetFreq = 800;
    let targetQ = 0.9;

    if (s.isGrounded && !s.onChairlift && s.movementMode !== 'walk') {
      if (s.movementMode === 'skates') {
        if (s.surface === 'ice') {
          targetCarve = Math.min(
            0.38,
            speedNorm * (0.1 + Math.abs(s.edgeAmount) * 0.28 + (s.isBraking ? 0.34 : 0))
          );
          targetFreq = 1950 + speedNorm * 1400 + Math.abs(s.edgeAmount) * 750;
          targetQ = 3.2; // Crisp metallic skate blade resonance
        }
      } else if (s.movementMode === 'sled') {
        targetCarve = Math.min(
          0.46,
          speedNorm * (0.16 + Math.abs(s.edgeAmount) * 0.25 + (s.isBraking ? 0.3 : 0))
        );
        targetFreq = 520 + speedNorm * 1150 + Math.abs(s.edgeAmount) * 480;
        targetQ = 1.4; // Twin steel runner slide on snow
      } else if (s.movementMode === 'snowboard') {
        targetCarve = Math.min(
          0.45,
          speedNorm * (0.14 + Math.abs(s.edgeAmount) * 0.28 + (s.isBraking ? 0.32 : 0))
        );
        targetFreq = 520 + speedNorm * 1050 + Math.abs(s.edgeAmount) * 780;
        targetQ = 0.78;
      } else if (s.movementMode === 'fatbike') {
        targetCarve = Math.min(
          0.32,
          speedNorm * (0.1 + Math.abs(s.edgeAmount) * 0.14 + (s.isBraking ? 0.25 : 0))
        );
        targetFreq = s.surface === 'cobble' ? 380 + speedNorm * 420 : 460 + speedNorm * 650;
        targetQ = 1.65; // Knobby wide fat-bike tire rumble on snow & cobble
      } else {
        targetCarve = Math.min(
          0.42,
          speedNorm * (0.12 + Math.abs(s.edgeAmount) * 0.24 + (s.isBraking ? 0.32 : 0))
        );
        targetFreq = 720 + speedNorm * 1420 + Math.abs(s.edgeAmount) * 860;
        targetQ = 0.95;
      }
    }

    this.carveGain.gain.setTargetAtTime(targetCarve, now, 0.06);
    this.carveFilter.frequency.setTargetAtTime(targetFreq, now, 0.06);
    this.carveFilter.Q.setTargetAtTime(targetQ, now, 0.08);

    // 2. Wind rush + High-altitude whistling wind (muffled cleanly inside chalets)
    const outdoorDamp = isInside ? 0.14 : 1.0;
    const baseWind = s.onChairlift
      ? 0.09 + altFactor * 0.1
      : Math.min(0.32, Math.max(0, (speedNorm - 0.1) * 0.3) + (!s.isGrounded ? 0.09 : 0) + altFactor * 0.09);
    const windFreq = isInside ? 170 : 210 + speedNorm * 620 + altFactor * 260;

    this.windGain.gain.setTargetAtTime(baseWind * outdoorDamp, now, 0.09);
    this.windFilter.frequency.setTargetAtTime(windFreq, now, 0.09);

    const whistleAmount =
      (altFactor * 0.065 + Math.max(0, speedNorm - 0.45) * 0.05 + (s.onChairlift ? altFactor * 0.04 : 0)) *
      (isInside ? 0.06 : 1.0);
    const whistlePitch = 540 + altFactor * 420 + Math.sin(now * 0.7) * 55 + speedNorm * 180;
    this.whistleGain.gain.setTargetAtTime(whistleAmount, now, 0.12);
    this.whistleFilter.frequency.setTargetAtTime(whistlePitch, now, 0.15);

    // 3. Spatialized Chalet Fireplace & Muffled Cozy Interior Sounds
    const hearthProx = Math.max(0, 1 - s.distToNearestHearth / 14);
    const chaletProx = Math.max(0, 1 - s.distToNearestChalet / 16);

    const hearthLevel = isInside
      ? 0.08 + hearthProx * 0.13
      : chaletProx * 0.042;
    const hearthCut = isInside ? 920 + hearthProx * 480 : 280; // Muffled through walls outside!
    this.hearthGain.gain.setTargetAtTime(hearthLevel, now, 0.1);
    this.hearthFilter.frequency.setTargetAtTime(hearthCut, now, 0.1);

    // Warm muffled indoor life / acoustic warmth outside chalets & gentle cozy interior glow inside
    const indoorBuzz = isInside ? 0.024 : chaletProx * 0.032;
    const indoorCutoff = isInside ? 340 : 185;
    this.muffledIndoorGain.gain.setTargetAtTime(indoorBuzz, now, 0.14);
    this.muffledIndoorFilter.frequency.setTargetAtTime(indoorCutoff, now, 0.14);

    // 4. Random fireplace wood crackle bursts when near or inside a hearth
    if (!this.muted && (isInside || s.distToNearestHearth < 11)) {
      this.crackleTimer -= s.dt;
      if (this.crackleTimer <= 0) {
        this.crackleTimer = isInside ? 0.18 + Math.random() * 0.45 : 0.45 + Math.random() * 0.9;
        this.playFireplaceCrackle(isInside ? 0.11 * (0.4 + hearthProx * 0.6) : 0.03 * chaletProx);
      }
    }

    // 5. MP3 Background Filter Warmth + Subtle Fallback Alpine Chimes (only when MP3 paused/disabled)
    if (this.musicMuffleFilter) {
      const targetMusicCut = isInside ? 14500 : 18000 - altFactor * 2200;
      this.musicMuffleFilter.frequency.setTargetAtTime(targetMusicCut, now, 0.25);
    }
    const mp3Active = this.musicEnabled && this.isPlayingTrack && this.audioEl && !this.audioEl.paused;
    if (!this.muted && !mp3Active && this.musicEnabled) {
      this.musicTimer -= s.dt;
      if (this.musicTimer <= 0) {
        this.musicTimer = isInside ? 1.55 : 2.15;
        this.playAmbientAlpineNote(isInside, s.movementMode);
      }
    }
  }

  // Keep compatibility signature
  public updateSkiLoop(
    speedMs: number,
    edgeAmount: number,
    isGrounded: boolean,
    isBraking: boolean,
    onChairlift: boolean
  ): void {
    this.updateSpatialAmbience({
      speedMs,
      edgeAmount,
      isGrounded,
      isBraking,
      onChairlift,
      movementMode: 'ski',
      surface: 'piste',
      altitudeM: 1550,
      insideBuilding: null,
      distToNearestChalet: 40,
      distToNearestHearth: 40,
      dt: 0.016,
    });
  }

  public playFootstep(surface: 'powder' | 'piste' | 'cobble' | 'ice' | 'wood'): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted || !this.noiseBuffer) {
      return;
    }
    const now = this.ctx.currentTime;

    if (surface === 'powder' || surface === 'piste') {
      // Crisp two-stage snow crunch under boots
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(surface === 'powder' ? 1350 : 1850, now);
      filter.frequency.exponentialRampToValueAtTime(920, now + 0.09);
      filter.Q.value = 1.1;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(surface === 'powder' ? 0.16 : 0.13, now + 0.014);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      src.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      src.start(now, Math.random() * 1.2, 0.12);
    } else if (surface === 'wood') {
      // Warm hollow chalet plank step
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(118 + Math.random() * 14, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.075);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.09);
    } else {
      // Cobblestone / hard packed crisp tap
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(surface === 'ice' ? 260 : 175, now);
      osc.frequency.exponentialRampToValueAtTime(68, now + 0.055);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.065);
    }
  }

  private playFireplaceCrackle(volume: number): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || volume <= 0.002) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'highpass';
    bp.frequency.value = 1900 + Math.random() * 2400;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(volume, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.045);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    src.start(now, Math.random() * 1.4, 0.05);
  }

  private playAmbientAlpineNote(isInside: boolean, mode: MovementMode): void {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;
    // Cozy winter Fmaj7 / Cmaj9 pentatonic chime sequence
    const indoorScale = [523.25, 659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 440];
    const outdoorScale = [392.0, 523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 523.25];
    const scale = isInside ? indoorScale : outdoorScale;
    const freq = scale[this.musicStep % scale.length];
    this.musicStep++;

    const osc = this.ctx.createOscillator();
    osc.type = isInside ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = isInside ? 1400 : 1850;

    const g = this.ctx.createGain();
    const peak = mode === 'sled' ? 0.045 : isInside ? 0.085 : 0.06;
    g.gain.setValueAtTime(0.0005, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0005, now + (isInside ? 1.45 : 1.75));

    osc.connect(filter);
    filter.connect(g);
    g.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + 1.85);
  }

  public playDoorToggle(opening: boolean): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(opening ? 145 : 195, now);
    osc.frequency.exponentialRampToValueAtTime(opening ? 225 : 110, now + 0.16);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  public playCabinetToggle(opening: boolean): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(opening ? 240 : 290, now);
    osc.frequency.exponentialRampToValueAtTime(opening ? 340 : 180, now + 0.12);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playCameraShutter(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted || !this.noiseBuffer) {
      return;
    }
    const now = this.ctx.currentTime;
    // Crisp mechanical leaf-shutter click + soft mirror slap
    const click1 = this.ctx.createBufferSource();
    click1.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2800, now);
    hp.Q.value = 1.8;
    const g1 = this.ctx.createGain();
    g1.gain.setValueAtTime(0.24, now);
    g1.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
    click1.connect(hp);
    hp.connect(g1);
    g1.connect(this.masterGain);
    click1.start(now, 0.1, 0.035);

    const click2 = this.ctx.createBufferSource();
    click2.buffer = this.noiseBuffer;
    const g2 = this.ctx.createGain();
    g2.gain.setValueAtTime(0.18, now + 0.048);
    g2.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    click2.connect(hp);
    g2.connect(this.masterGain);
    click2.start(now + 0.048, 0.3, 0.04);
  }

  public playSleepChime(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = [392.0, 493.88, 587.33, 783.99];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.16;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.75);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.78);
    });
  }

  public playAchievementUnlock(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.07;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  public playJump(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.14);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playLand(impactStrength: number): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    const strength = Math.min(1, Math.max(0.2, impactStrength));
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    gain.gain.setValueAtTime(0.26 * strength, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playBump(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(95, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.18);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  public playBadgePickup(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = [587.33, 880, 1174.66];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.28);
    });
  }

  public playGatePass(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(990, now + 0.09);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playDiscoveryChime(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.08;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  public playFireworkLaunch(distToSquare: number, isInside: boolean): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted || !this.noiseBuffer) {
      return;
    }
    const atten = Math.max(0, 1 - distToSquare / 260);
    if (atten <= 0.02) return;

    const now = this.ctx.currentTime;
    const indoorDamp = isInside ? 0.22 : 1.0;
    const vol = atten * indoorDamp;

    // Rising pyrotechnic whistle
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    const baseF = 540 + Math.random() * 140;
    osc.frequency.setValueAtTime(baseF, now);
    osc.frequency.exponentialRampToValueAtTime(baseF * 2.8, now + 0.52);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = isInside ? 420 : 2800;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0005, now);
    g.gain.linearRampToValueAtTime(0.055 * vol, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0005, now + 0.56);

    osc.connect(lp);
    lp.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.58);
  }

  public playFireworkBurst(distToSquare: number, isInside: boolean, isWillow = false): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted || !this.noiseBuffer) {
      return;
    }
    const atten = Math.max(0, 1 - distToSquare / 300);
    if (atten <= 0.02) return;

    const now = this.ctx.currentTime;
    const indoorDamp = isInside ? 0.3 : 1.0;
    const vol = atten * indoorDamp;

    // Deep atmospheric boom
    const boomOsc = this.ctx.createOscillator();
    boomOsc.type = 'sine';
    boomOsc.frequency.setValueAtTime(98 + Math.random() * 22, now);
    boomOsc.frequency.exponentialRampToValueAtTime(28, now + 0.42);
    const boomGain = this.ctx.createGain();
    boomGain.gain.setValueAtTime(0.24 * vol, now);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
    boomOsc.connect(boomGain);
    boomGain.connect(this.masterGain);
    boomOsc.start(now);
    boomOsc.stop(now + 0.48);

    // Warm air shockwave noise
    const puffSrc = this.ctx.createBufferSource();
    puffSrc.buffer = this.noiseBuffer;
    const puffFilter = this.ctx.createBiquadFilter();
    puffFilter.type = 'lowpass';
    puffFilter.frequency.setValueAtTime(isInside ? 320 : 1200, now);
    puffFilter.frequency.exponentialRampToValueAtTime(180, now + 0.55);
    const puffGain = this.ctx.createGain();
    puffGain.gain.setValueAtTime(0.18 * vol, now);
    puffGain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
    puffSrc.connect(puffFilter);
    puffFilter.connect(puffGain);
    puffGain.connect(this.masterGain);
    puffSrc.start(now, Math.random() * 0.8, 0.6);

    // Crisp shimmering crackle pops (subtler inside chalets)
    if (!isInside) {
      const popCount = isWillow ? 5 : 4;
      for (let i = 0; i < popCount; i++) {
        const delay = 0.08 + i * 0.075 + Math.random() * 0.05;
        const t = now + delay;
        const crSrc = this.ctx.createBufferSource();
        crSrc.buffer = this.noiseBuffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 2100 + Math.random() * 1800;
        const cg = this.ctx.createGain();
        cg.gain.setValueAtTime(0.075 * vol, t);
        cg.gain.exponentialRampToValueAtTime(0.0008, t + 0.065);
        crSrc.connect(hp);
        hp.connect(cg);
        cg.connect(this.masterGain);
        crSrc.start(t, Math.random() * 1.4, 0.07);
      }
    }
  }

  public playMarketBell(): void {
    if (!this.initialized || !this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = [659.25, 880.0, 1046.5];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.09;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  public dispose(): void {
    if (this.audioEl) {
      this.audioEl.removeEventListener('ended', this.handleTrackEnded);
      this.audioEl.pause();
      this.audioEl.src = '';
      this.audioEl = null;
    }
    this.audioElSource = null;
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.initialized = false;
  }
}
