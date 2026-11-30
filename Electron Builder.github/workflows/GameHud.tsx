import React from 'react';
import {
  Award,
  BedDouble,
  Bike,
  CableCar,
  Camera,
  ChevronDown,
  ChevronUp,
  Coffee,
  DoorOpen,
  Film,
  Flame,
  Footprints,
  Home,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Mountain,
  Pause,
  Play,
  SlidersHorizontal,
  Sparkles,
  Store,
  Tent,
  TramFront,
  Users,
  Video,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ACHIEVEMENTS } from '../game/achievements';
import { ConnectionStatus } from '../game/multiplayer';
import {
  AtmospherePreset,
  CameraMode,
  DockMode,
  GameHudSnapshot,
  MovementMode,
  PoseId,
  ReplayCameraMode,
} from '../game/types';
import { SettingsTab } from './SettingsModal';

interface GameHudProps {
  hud: GameHudSnapshot;
  atmosphere: AtmospherePreset;
  cameraMode: CameraMode;
  muted: boolean;
  dockMode: DockMode;
  onlineCount: number;
  mpStatus: ConnectionStatus;
  onChangeDockMode: (mode: DockMode) => void;
  onOpenMap: () => void;
  onOpenSettings: (tab?: SettingsTab) => void;
  onOpenPhotoAlbum: () => void;
  onSelectMovementMode: (mode: MovementMode) => void;
  onChangeAtmosphere: (preset: AtmospherePreset) => void;
  onChangeCameraMode: (mode: CameraMode) => void;
  onTeleportSummit: () => void;
  onTeleportVillage: () => void;
  onTeleportLift: () => void;
  onTeleportChairlift: () => void;
  onTeleportTelepherique: () => void;
  onTeleportHighSummit: () => void;
  onTeleportCinema: () => void;
  onTeleportSledTrack: () => void;
  onTeleportOlympicLuge: () => void;
  onToggleChairlift: () => void;
  onInteractProp: () => void;
  onInteractNpc: () => void;
  onAcceptHotChocolate: () => void;
  onSelectDialogueTopic: (reply: string) => void;
  onDismissDialogue: () => void;
  onTriggerPose: (pose?: PoseId) => void;
  onStartReplay: () => void;
  onStopReplay: () => void;
  onToggleReplayPlay: () => void;
  onSetReplaySpeed: (speed: number) => void;
  onSetReplayCamera: (mode: ReplayCameraMode) => void;
  onSeekReplay: (timeSec: number) => void;
  onToggleMute: () => void;
  onPause: () => void;
  onCustomizeActiveChalet: () => void;
}

function relativeDirectionLabel(playerYaw: number, targetBearing: number): string {
  let diff = targetBearing - playerYaw;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  const deg = (diff * 180) / Math.PI;
  if (Math.abs(deg) < 28) return '↑';
  if (deg >= 28 && deg < 70) return '↖';
  if (deg <= -28 && deg > -70) return '↗';
  if (deg >= 70 && deg < 130) return '←';
  if (deg <= -70 && deg > -130) return '→';
  return '↓';
}

function formatClockSec(sec: number): string {
  const s = Math.max(0, sec);
  const mins = Math.floor(s / 60);
  const rem = s - mins * 60;
  return mins > 0 ? `${mins}:${rem.toFixed(1).padStart(4, '0')}` : `${rem.toFixed(1)} s`;
}

const POSE_BUTTONS: Array<{ id: PoseId; label: string }> = [
  { id: 'peace', label: 'Paix' },
  { id: 'ski_pro', label: 'Skieur Pro' },
  { id: 'wave', label: 'Salut' },
  { id: 'celebrate', label: 'Victoire' },
];

const REPLAY_CAMERAS: Array<{ id: ReplayCameraMode; label: string }> = [
  { id: 'gopro', label: 'GoPro' },
  { id: 'freecam', label: 'Free Cam' },
  { id: 'drone', label: 'Drone' },
  { id: 'cinematic', label: 'Cinématique' },
  { id: 'tv', label: 'TV' },
  { id: 'pov', label: 'POV' },
];

const REPLAY_SPEEDS = [0.25, 0.5, 1, 2] as const;

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  atmosphere,
  cameraMode,
  muted,
  dockMode,
  onlineCount,
  mpStatus,
  onChangeDockMode,
  onOpenMap,
  onOpenSettings,
  onOpenPhotoAlbum,
  onSelectMovementMode,
  onChangeAtmosphere,
  onChangeCameraMode,
  onTeleportSummit,
  onTeleportVillage,
  onTeleportLift,
  onTeleportChairlift,
  onTeleportTelepherique,
  onTeleportHighSummit,
  onTeleportCinema,
  onTeleportSledTrack,
  onTeleportOlympicLuge,
  onToggleChairlift,
  onInteractProp,
  onInteractNpc,
  onAcceptHotChocolate,
  onSelectDialogueTopic,
  onDismissDialogue,
  onTriggerPose,
  onStartReplay,
  onStopReplay,
  onToggleReplayPlay,
  onSetReplaySpeed,
  onSetReplayCamera,
  onSeekReplay,
  onToggleMute,
  onPause,
  onCustomizeActiveChalet,
}) => {
  const villageArrow = relativeDirectionLabel(hud.compassAngleRad, hud.villageBearingRad);
  const liftArrow = relativeDirectionLabel(hud.compassAngleRad, hud.liftBearingRad);
  const summitArrow = relativeDirectionLabel(hud.compassAngleRad, hud.summitBearingRad);
  const questArrow = hud.activeQuest
    ? relativeDirectionLabel(hud.compassAngleRad, hud.activeQuestBearingRad)
    : '↑';

  const modeLabel: Record<MovementMode, string> = {
    walk: 'À pied',
    ski: 'Skis',
    snowboard: 'Snowboard',
    skates: 'Patins',
    sled: 'Luge',
    fatbike: 'Fat Bike',
  };

  const sledSpeedFactor =
    hud.movementMode === 'sled' && !hud.onLiftId && !hud.replay.active
      ? Math.max(0, Math.min(1, (hud.speedKmh - 34) / 62))
      : 0;

  const nextDockMode = (): DockMode => {
    if (dockMode === 'full') return 'compact';
    if (dockMode === 'compact') return 'hidden';
    return 'full';
  };

  const currentLiftLabel =
    hud.onLiftId === 'gondola'
      ? 'Télécabine du Glacier'
      : hud.onLiftId === 'telepherique'
      ? 'Téléphérique Aiguille Blanche'
      : 'Télésiège des Mélèzes';

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-4 md:p-6">
      {/* Peaceful Sleeping Fade Curtain */}
      {hud.sleepingProgress > 0.01 && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 pointer-events-none flex items-center justify-center bg-slate-950"
          style={{ opacity: Math.min(0.96, hud.sleepingProgress) }}
        >
          {hud.sleepingProgress > 0.25 && (
            <div className="text-center px-6">
              <BedDouble className="w-10 h-10 text-amber-300 mx-auto mb-3" />
              <div className="font-display text-2xl font-bold text-white">
                Bonne nuit à Val-Blanche…
              </div>
              <div className="text-sm text-amber-200/85 mt-1">
                Réveil doux au lever du soleil alpin
              </div>
            </div>
          )}
        </div>
      )}

      {/* Dynamic Speed-Rush Edge Overlay when riding fast on the Sled */}
      {sledSpeedFactor > 0.02 && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none transition-opacity duration-150"
          style={{
            opacity: sledSpeedFactor * 0.85,
            background:
              'radial-gradient(circle at 50% 50%, rgba(255,255,255,0) 54%, rgba(56,189,248,0.16) 84%, rgba(249,115,22,0.28) 100%)',
          }}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
            {Array.from({ length: 24 }).map((_, idx) => {
              const angle = (idx / 24) * Math.PI * 2;
              const inner = 37 + (idx % 3) * 4;
              const x1 = 50 + Math.cos(angle) * inner;
              const y1 = 50 + Math.sin(angle) * inner;
              const x2 = 50 + Math.cos(angle) * 65;
              const y2 = 50 + Math.sin(angle) * 65;
              return (
                <line
                  key={idx}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={idx % 2 === 0 ? 'rgba(255,255,255,0.65)' : 'rgba(186,230,253,0.5)'}
                  strokeWidth={0.28 + sledSpeedFactor * 0.28}
                  strokeLinecap="round"
                />
              );
            })}
          </svg>
        </div>
      )}

      {/* Top Row */}
      <div className="flex items-start justify-between gap-4">
        {/* Top-Left: Zone, Mode, Speed, Altitude & Active Quest */}
        <div className="flex flex-col gap-2 max-w-xs">
          <div className="bg-[#0d192b]/88 border border-white/15 rounded-xl px-4 py-3 text-slate-100">
            <div className="font-display font-bold text-base leading-tight text-white truncate">
              {hud.zoneName}
            </div>
            <div className="text-xs text-slate-300 mt-0.5 truncate">{hud.zoneSubtitle}</div>

            <div className="mt-2.5 pt-2.5 border-t border-white/10 flex items-center gap-3.5 text-xs">
              <div>
                <span className="text-slate-400 mr-1">Mode</span>
                <span className="font-semibold text-emerald-300">
                  {modeLabel[hud.movementMode]}
                </span>
              </div>
              <span aria-hidden="true" className="text-white/20">
                |
              </span>
              <div>
                <span className="font-mono-tabular font-semibold text-amber-300 text-sm">
                  {hud.speedKmh}
                </span>
                <span className="text-slate-400 ml-1">km/h</span>
              </div>
              <span aria-hidden="true" className="text-white/20">
                |
              </span>
              <div>
                <span className="font-mono-tabular font-semibold text-sky-200 text-sm">
                  {hud.altitudeM}
                </span>
                <span className="text-slate-400 ml-1">m</span>
              </div>
            </div>

            <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-300">
              <span>
                <span className="text-amber-300 font-bold mr-1">{villageArrow}</span>
                Place
              </span>
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <span>
                <span className="text-rose-300 font-bold mr-1">{liftArrow}</span>
                Remontées
              </span>
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <span>
                <span className="text-sky-300 font-bold mr-1">{summitArrow}</span>
                Sommet
              </span>
            </div>
          </div>

          {!hud.replay.active && hud.activeQuest && (
            <button
              type="button"
              onClick={onOpenMap}
              className="pointer-events-auto text-left bg-[#0d192b]/88 hover:bg-[#13233b] border border-emerald-400/35 rounded-xl px-3.5 py-2.5 text-slate-100 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-emerald-300">
                <span>Quête en cours</span>
                <span className="font-mono-tabular text-amber-300">
                  {questArrow} {hud.activeQuestDistanceM} m
                </span>
              </div>
              <div className="text-xs font-semibold text-white mt-0.5 truncate">
                {hud.activeQuest.title}
              </div>
              <div className="text-[11px] text-slate-300 mt-0.5 line-clamp-2 leading-snug">
                {hud.activeQuest.description}
              </div>
            </button>
          )}

          {!hud.replay.active &&
            (hud.seasonalEvent.marketActive || hud.seasonalEvent.fireworksActive) && (
              <button
                type="button"
                onClick={() => {
                  if (hud.seasonalEvent.distanceToSquareM > 42) {
                    onTeleportVillage();
                  } else {
                    onOpenSettings('weather');
                  }
                }}
                className={`pointer-events-auto text-left bg-[#0d192b]/88 hover:bg-[#13233b] rounded-xl px-3.5 py-2.5 text-slate-100 transition-colors cursor-pointer border ${
                  hud.seasonalEvent.fireworksActive
                    ? 'border-amber-400/40'
                    : 'border-rose-400/35'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                  <span
                    className={`flex items-center gap-1.5 ${
                      hud.seasonalEvent.fireworksActive ? 'text-amber-300' : 'text-rose-300'
                    }`}
                  >
                    {hud.seasonalEvent.fireworksActive ? (
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Store className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>Place de Noël · En direct</span>
                  </span>
                  <span className="font-mono-tabular text-slate-300">
                    {hud.seasonalEvent.distanceToSquareM > 42
                      ? `${villageArrow} ${hud.seasonalEvent.distanceToSquareM} m`
                      : 'Ici'}
                  </span>
                </div>
                <div className="text-xs font-semibold text-white mt-0.5 truncate">
                  {hud.seasonalEvent.activeLabel}
                </div>
                <div className="text-[11px] text-slate-300 mt-0.5 truncate">
                  {hud.seasonalEvent.distanceToSquareM > 42
                    ? 'Cliquer pour rejoindre la Place de Noël'
                    : hud.seasonalEvent.activeSubtitle}
                </div>
              </button>
            )}
        </div>

        {/* Top-Right: Collectibles, Landmarks, Photos, Achievements, Online, Map & Controls */}
        <div className="flex flex-wrap items-center justify-end gap-2 pointer-events-auto">
          <div className="bg-[#0d192b]/88 border border-white/15 rounded-xl px-3.5 py-2.5 flex items-center gap-3 text-xs text-slate-200">
            <div className="whitespace-nowrap">
              <span className="text-slate-400 mr-1.5">Insignes</span>
              <span className="font-mono-tabular font-semibold text-amber-300">
                {hud.badgesCollected}/{hud.totalBadges}
              </span>
            </div>
            <span aria-hidden="true" className="text-white/20">
              ·
            </span>
            <div className="whitespace-nowrap">
              <span className="text-slate-400 mr-1.5">Lieux</span>
              <span className="font-mono-tabular font-semibold text-sky-200">
                {hud.landmarksDiscovered}/{hud.totalLandmarks}
              </span>
            </div>
            {hud.hotChocolatesShared > 0 && (
              <>
                <span aria-hidden="true" className="text-white/20">
                  ·
                </span>
                <div className="whitespace-nowrap hidden sm:flex items-center gap-1">
                  <Coffee className="w-3.5 h-3.5 text-amber-300" />
                  <span className="font-mono-tabular font-semibold text-amber-200">
                    {hud.hotChocolatesShared}
                  </span>
                </div>
              </>
            )}
            {hud.bestSlalomSec !== null && (
              <>
                <span aria-hidden="true" className="text-white/20">
                  ·
                </span>
                <div className="whitespace-nowrap hidden md:block">
                  <span className="text-slate-400 mr-1.5">Slalom</span>
                  <span className="font-mono-tabular font-semibold text-emerald-300">
                    {hud.bestSlalomSec.toFixed(1)} s
                  </span>
                </div>
              </>
            )}
            {hud.bestSledSec !== null && (
              <>
                <span aria-hidden="true" className="text-white/20">
                  ·
                </span>
                <div className="whitespace-nowrap hidden md:block">
                  <span className="text-slate-400 mr-1.5">Luge</span>
                  <span className="font-mono-tabular font-semibold text-orange-300">
                    {hud.bestSledSec.toFixed(1)} s
                  </span>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenPhotoAlbum}
            title="Album photo d’Arthur"
            className="h-10 px-3 rounded-xl bg-[#0d192b]/88 border border-white/15 hover:bg-[#162742] text-slate-100 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Camera className="w-4 h-4 text-amber-300" />
            <span className="font-mono-tabular">{hud.photoCount}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenSettings('achievements')}
            title="Voir les succès et trophées"
            className="h-10 px-3 rounded-xl bg-[#0d192b]/88 border border-white/15 hover:bg-[#162742] text-slate-100 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Award className="w-4 h-4 text-emerald-300" />
            <span className="font-mono-tabular">
              {hud.unlockedAchievements.length}/{ACHIEVEMENTS.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenSettings('account')}
            title="Compte & Multijoueur en direct"
            className="h-10 px-3 rounded-xl bg-[#0d192b]/88 border border-white/15 hover:bg-[#162742] text-slate-100 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span
              className={`w-2 h-2 rounded-full ${
                mpStatus === 'connected'
                  ? 'bg-emerald-400'
                  : mpStatus === 'connecting'
                  ? 'bg-amber-400'
                  : 'bg-slate-500'
              }`}
            />
            <Users className="w-4 h-4 text-violet-300" />
            <span className="hidden sm:inline font-mono-tabular">{onlineCount + 1}</span>
          </button>

          <button
            type="button"
            onClick={onOpenMap}
            title="Ouvrir la carte du domaine (N)"
            className="h-10 px-3 rounded-xl bg-[#0d192b]/88 border border-white/15 hover:bg-[#162742] text-slate-100 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <MapIcon className="w-4 h-4 text-amber-300" />
            <span className="hidden sm:inline">Carte (N)</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenSettings('skin')}
            title="Réglages : Skins, Météo, Succès & Compte"
            className="h-10 px-3 rounded-xl bg-[#0d192b]/88 border border-white/15 hover:bg-[#162742] text-slate-100 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="w-4 h-4 text-sky-300" />
            <span className="hidden sm:inline">Réglage</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Activer le son' : 'Couper le son'}
            title={muted ? 'Activer le son (M)' : 'Couper le son (M)'}
            className="w-10 h-10 rounded-xl bg-[#0d192b]/88 border border-white/15 hover:bg-[#162742] text-slate-100 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onPause}
            aria-label="Pause"
            title="Pause (Échap)"
            className="w-10 h-10 rounded-xl bg-[#0d192b]/88 border border-white/15 hover:bg-[#162742] text-slate-100 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Top-Center Live Event Notifications */}
      <div className="fixed top-5 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none z-20">
        {hud.recentAchievement && (
          <div className="bg-[#0d192b]/95 border border-amber-400/60 rounded-xl px-4 py-2.5 shadow-xl flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-400/20 border border-amber-300/40 flex items-center justify-center text-amber-300 shrink-0">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                Trophée débloqué !
              </div>
              <div className="text-sm font-bold text-white leading-tight">
                {hud.recentAchievement.title}
              </div>
              <div className="text-[11px] text-emerald-300">{hud.recentAchievement.reward}</div>
            </div>
          </div>
        )}

        {hud.nearCinemaFilmTitle && !hud.replay.active && (
          <div className="bg-[#0d192b]/92 border border-rose-400/45 rounded-lg px-4 py-1.5 flex items-center gap-2 text-xs text-rose-100">
            <Film className="w-3.5 h-3.5 text-rose-300 shrink-0" />
            <span>
              En projection : <strong className="text-white">{hud.nearCinemaFilmTitle}</strong> ·{' '}
              <span className="text-rose-300">Touche E : Film suivant</span>
            </span>
          </div>
        )}

        {hud.slalomActive && (
          <div className="bg-[#0d192b]/92 border border-emerald-400/40 rounded-lg px-4 py-2 text-center">
            <div className="text-[11px] text-emerald-300 font-medium">
              Slalom · Porte {hud.slalomGateIndex}/{hud.slalomTotalGates}
            </div>
            <div className="font-mono-tabular text-xl font-bold text-white">
              {hud.slalomTimeSec.toFixed(1)} s
            </div>
          </div>
        )}

        {hud.sledRunActive && (
          <div
            className={`bg-[#0d192b]/92 border rounded-lg px-4 py-2 text-center ${
              hud.nearOlympicLuge ? 'border-cyan-400/50' : 'border-orange-400/45'
            }`}
          >
            <div
              className={`text-[11px] font-medium ${
                hud.nearOlympicLuge ? 'text-cyan-300' : 'text-orange-300'
              }`}
            >
              {hud.nearOlympicLuge ? 'Piste Olympique de Luge' : 'Descente de Luge'} · Balise{' '}
              {hud.sledGateIndex}/{hud.sledTotalGates}
            </div>
            <div className="font-mono-tabular text-xl font-bold text-white">
              {hud.sledTimeSec.toFixed(1)} s
            </div>
          </div>
        )}

        {hud.slalomFinishedMessage && (
          <div className="bg-[#0d192b]/92 border border-amber-400/45 rounded-lg px-4 py-2 text-sm font-semibold text-amber-200">
            {hud.slalomFinishedMessage}
          </div>
        )}

        {hud.sledFinishedMessage && (
          <div className="bg-[#0d192b]/92 border border-orange-400/50 rounded-lg px-4 py-2 text-sm font-semibold text-orange-200">
            {hud.sledFinishedMessage}
          </div>
        )}

        {hud.recentDiscovery && (
          <div className="bg-[#0d192b]/92 border border-sky-300/35 rounded-lg px-4 py-2 text-sm font-medium text-sky-100">
            {hud.recentDiscovery}
          </div>
        )}

        {hud.airTrickLabel && (
          <div className="bg-[#0d192b]/90 border border-amber-300/40 rounded-lg px-3.5 py-1.5 text-sm font-display font-bold text-amber-300">
            {hud.airTrickLabel}
          </div>
        )}
      </div>

      {/* Bottom Area: Replay Controls OR Contextual Prompts + 3-State Dock */}
      {hud.replay.active ? (
        <div className="flex flex-col items-center gap-2 pointer-events-auto">
          <div className="bg-[#0d192b]/94 border border-rose-400/35 rounded-xl px-4 py-3 text-slate-100 shadow-2xl max-w-[96vw] w-full sm:w-auto flex flex-col gap-2.5">
            {/* Row 1: Status, Play/Pause, Scrubber, Speed, Exit */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-rose-500/20 border border-rose-400/40 text-[11px] font-bold tracking-wider text-rose-200">
                  REPLAY
                </span>
                <button
                  type="button"
                  onClick={onToggleReplayPlay}
                  aria-label={hud.replay.playing ? 'Mettre en pause' : 'Lire'}
                  className="w-8 h-8 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  {hud.replay.playing ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4 fill-current" />
                  )}
                </button>
                <span className="font-mono-tabular text-xs text-slate-200 whitespace-nowrap">
                  {formatClockSec(hud.replay.currentTime)} / {formatClockSec(hud.replay.duration)}
                </span>
              </div>

              <input
                type="range"
                min={0}
                max={Math.max(0.1, hud.replay.duration)}
                step={0.05}
                value={Math.min(hud.replay.currentTime, hud.replay.duration)}
                onChange={(e) => onSeekReplay(Number(e.target.value))}
                aria-label="Position temporelle du replay"
                className="flex-1 min-w-[140px] sm:min-w-[200px] accent-amber-400 cursor-pointer"
              />

              <div className="flex items-center gap-1 bg-black/30 p-0.5 rounded-lg">
                {REPLAY_SPEEDS.map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => onSetReplaySpeed(spd)}
                    className={`px-2 py-1 rounded text-[11px] font-mono-tabular font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      Math.abs(hud.replay.speed - spd) < 0.01
                        ? 'bg-amber-400 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {spd}×
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onStopReplay}
                className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-xs font-semibold text-rose-100 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <X className="w-3.5 h-3.5" />
                <span>Quitter (Échap)</span>
              </button>
            </div>

            {/* Row 2: 6 Camera Modes */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
              <div className="flex flex-wrap items-center gap-1">
                {REPLAY_CAMERAS.map((cam) => (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => onSetReplayCamera(cam.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      hud.replay.cameraMode === cam.id
                        ? 'bg-sky-400 text-slate-950'
                        : 'bg-white/6 hover:bg-white/12 text-slate-200'
                    }`}
                  >
                    {cam.label}
                  </button>
                ))}
              </div>
              {hud.replay.cameraMode === 'freecam' && (
                <span className="text-[11px] text-sky-200">
                  WASD + Souris : Déplacer la caméra libre
                </span>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2.5">
          {hud.activeDialogue && (
            <div className="pointer-events-auto max-w-xl w-full bg-[#0d192b]/95 border border-amber-400/45 rounded-xl px-4 py-3.5 text-slate-100 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center flex-wrap gap-2 text-xs">
                  <span className="font-semibold text-amber-300 text-sm">
                    {hud.activeDialogue.npcName}
                  </span>
                  <span className="text-slate-400">· {hud.activeDialogue.npcRole}</span>
                  <span className="font-mono-tabular text-[11px] px-1.5 py-0.5 rounded bg-white/8 text-slate-300">
                    {hud.activeDialogue.lineIndex + 1}/{hud.activeDialogue.totalLines}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onDismissDialogue}
                  aria-label="Fermer le dialogue"
                  className="text-slate-400 hover:text-white p-1 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-sm text-slate-100 mt-2 leading-relaxed">
                {hud.activeDialogue.line}
              </p>

              {hud.activeDialogue.canDrinkHotChocolate && !hud.activeDialogue.hotChocolateTaken && (
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={onAcceptHotChocolate}
                    className="w-full py-2 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow"
                  >
                    <Coffee className="w-4 h-4" />
                    <span>Accepter l’invitation · Boire un chocolat chaud</span>
                  </button>
                </div>
              )}

              <div className="mt-3 pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {hud.activeDialogue.topics.map((topic) => (
                    <button
                      key={topic.label}
                      type="button"
                      onClick={() => onSelectDialogueTopic(topic.reply)}
                      className="px-2.5 py-1 rounded-md bg-white/8 hover:bg-amber-400/20 border border-white/12 hover:border-amber-300/45 text-[11px] font-medium text-amber-100 transition-colors cursor-pointer"
                    >
                      {topic.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={onInteractNpc}
                  className="px-2.5 py-1 rounded-md bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-[11px] font-semibold text-emerald-200 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Suite (F)
                </button>
              </div>
            </div>
          )}

          {/* Photographer Pose Picker when near Arthur */}
          {hud.nearPhotographer && !hud.onLiftId && !hud.activeDialogue && (
            <div className="pointer-events-auto bg-[#0d192b]/92 border border-amber-400/45 rounded-xl px-3.5 py-2 flex flex-wrap items-center justify-center gap-2 shadow-lg">
              <span className="text-xs font-semibold text-amber-300 flex items-center gap-1.5 whitespace-nowrap">
                <Camera className="w-3.5 h-3.5" />
                <span>Arthur · Prendre une pose (K) :</span>
              </span>
              <div className="flex flex-wrap items-center gap-1">
                {POSE_BUTTONS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onTriggerPose(p.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      hud.activePose === p.id
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-white/8 hover:bg-amber-400/25 text-slate-100 border border-white/10'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onOpenPhotoAlbum}
                className="px-2.5 py-1 rounded-md bg-sky-400/20 hover:bg-sky-400/35 border border-sky-300/40 text-xs font-semibold text-sky-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Clichés ({hud.photoCount})
              </button>
            </div>
          )}

          {/* Contextual Action Prompts (NPC Talk / Doors, Beds, Films / Three-Way Lift Boarding) */}
          <div className="flex flex-wrap items-center justify-center gap-2 pointer-events-auto">
            {hud.nearbyProp && !hud.onLiftId && (
              <button
                type="button"
                onClick={onInteractProp}
                className="px-4 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-xs tracking-wide transition-colors cursor-pointer shadow-md whitespace-nowrap flex items-center gap-1.5"
              >
                {hud.nearbyProp.kind === 'bed' ? (
                  <BedDouble className="w-4 h-4" />
                ) : hud.nearbyProp.kind === 'film' ? (
                  <Film className="w-4 h-4" />
                ) : (
                  <DoorOpen className="w-4 h-4" />
                )}
                <span>
                  {hud.nearbyProp.kind === 'bed'
                    ? `Appuyer sur E · Dormir (${hud.nearbyProp.label})`
                    : hud.nearbyProp.kind === 'film'
                    ? `Appuyer sur E · Changer de film (${hud.nearbyProp.label})`
                    : `Appuyer sur E · ${hud.nearbyProp.isOpen ? 'Fermer' : 'Ouvrir'} (${hud.nearbyProp.label})`}
                </span>
              </button>
            )}

            {hud.nearbyNpcName && !hud.activeDialogue && (
              <button
                type="button"
                onClick={onInteractNpc}
                className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs tracking-wide transition-colors cursor-pointer shadow-md whitespace-nowrap"
              >
                Appuyer sur F · Parler à {hud.nearbyNpcName}
              </button>
            )}

            {hud.activeChaletId && !hud.onLiftId && !hud.activeDialogue && (
              <button
                type="button"
                onClick={onCustomizeActiveChalet}
                className="px-3.5 py-2 rounded-lg bg-orange-400/90 hover:bg-orange-300 text-slate-950 font-semibold text-xs tracking-wide transition-colors cursor-pointer shadow-md whitespace-nowrap flex items-center gap-1.5"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Appuyer sur G · Personnaliser ce chalet</span>
              </button>
            )}

            {(hud.nearLiftName || hud.onLiftId) && (
              <button
                type="button"
                onClick={onToggleChairlift}
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs tracking-wide transition-colors cursor-pointer shadow-md whitespace-nowrap"
              >
                {hud.onLiftId
                  ? `${currentLiftLabel} (${
                      hud.liftDirection === 'down' ? 'Descente' : 'Montée'
                    }) · ${Math.round(hud.liftProgress * 100)} % · Souris : Regarder · E : Quitter`
                  : `Appuyer sur E · ${
                      hud.nearLiftDirection === 'down' ? 'Redescendre' : 'Monter'
                    } (${hud.nearLiftName})`}
              </button>
            )}
          </div>

          {/* 3-State Bottom Control Dock (Full / Compact / Hidden) */}
          <div className="flex flex-col items-center pointer-events-auto">
            <button
              type="button"
              onClick={() => onChangeDockMode(nextDockMode())}
              className={`px-3 py-1 bg-[#0d192b]/88 border border-white/15 text-[11px] font-medium text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                dockMode === 'hidden' ? 'rounded-lg' : 'rounded-t-lg border-b-0'
              }`}
            >
              {dockMode === 'hidden' ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span>Afficher barre (H)</span>
                </>
              ) : dockMode === 'compact' ? (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span>Masquer (H)</span>
                </>
              ) : (
                <>
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span>Mode compact (H)</span>
                </>
              )}
            </button>

            {dockMode === 'compact' && (
              <div className="bg-[#0d192b]/90 border border-white/15 rounded-xl px-3 py-2 flex flex-wrap items-center justify-center gap-2 max-w-[97vw]">
                {/* Compact Mode Selector */}
                <div
                  className="flex items-center gap-1 bg-black/25 p-0.5 rounded-lg"
                  title="Changer d’équipement (V)"
                >
                  {(
                    [
                      ['walk', 'À pied'],
                      ['ski', 'Skis'],
                      ['snowboard', 'Snow'],
                      ['skates', 'Patins'],
                      ['sled', 'Luge'],
                      ['fatbike', 'Fat Bike'],
                    ] as const
                  ).map(([modeKey, label]) => (
                    <button
                      key={modeKey}
                      type="button"
                      onClick={() => onSelectMovementMode(modeKey)}
                      className={`px-2 py-1 rounded-md text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        hud.movementMode === modeKey
                          ? modeKey === 'walk'
                            ? 'bg-emerald-500 text-slate-950'
                            : modeKey === 'ski'
                            ? 'bg-sky-400 text-slate-950'
                            : modeKey === 'snowboard'
                            ? 'bg-amber-400 text-slate-950'
                            : modeKey === 'skates'
                            ? 'bg-cyan-300 text-slate-950'
                            : modeKey === 'fatbike'
                            ? 'bg-lime-400 text-slate-950'
                            : 'bg-orange-400 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {modeKey === 'walk' && <Footprints className="w-3.5 h-3.5" />}
                      {modeKey === 'fatbike' && <Bike className="w-3.5 h-3.5" />}
                      <span>{label}</span>
                    </button>
                  ))}
                </div>

                <span aria-hidden="true" className="h-5 w-px bg-white/15 hidden sm:block" />

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onTeleportVillage}
                    className="px-2.5 py-1 rounded-lg bg-white/8 hover:bg-white/15 text-xs font-medium text-slate-100 flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Home className="w-3.5 h-3.5 text-amber-300" />
                    <span>Village</span>
                  </button>
                  <button
                    type="button"
                    onClick={onTeleportHighSummit}
                    className="px-2.5 py-1 rounded-lg bg-white/8 hover:bg-white/15 text-xs font-medium text-slate-100 flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Tent className="w-3.5 h-3.5 text-amber-300" />
                    <span>Camp 2890m</span>
                  </button>
                  <button
                    type="button"
                    onClick={onStartReplay}
                    disabled={hud.onLiftId !== null}
                    className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 disabled:opacity-40 border border-rose-400/35 text-xs font-semibold text-rose-100 flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Video className="w-3.5 h-3.5 text-rose-300" />
                    <span>Replay</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeDockMode('full')}
                    className="px-2.5 py-1 rounded-lg bg-white/8 hover:bg-white/15 text-xs font-medium text-sky-200 flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Complet</span>
                  </button>
                </div>
              </div>
            )}

            {dockMode === 'full' && (
              <div className="bg-[#0d192b]/90 border border-white/15 rounded-xl px-3 py-2 flex flex-wrap items-center justify-center gap-2 md:gap-2.5 max-w-[97vw]">
                {/* 6-Mode Selector: Walk / Skis / Snowboard / Skates / Luge / Fat Bike */}
                <div
                  className="flex items-center gap-1 bg-black/25 p-0.5 rounded-lg"
                  title="Changer d’équipement (V)"
                >
                  {(
                    [
                      ['walk', 'À pied'],
                      ['ski', 'Skis'],
                      ['snowboard', 'Snowboard'],
                      ['skates', 'Patins'],
                      ['sled', 'Luge'],
                      ['fatbike', 'Fat Bike'],
                    ] as const
                  ).map(([modeKey, label]) => (
                    <button
                      key={modeKey}
                      type="button"
                      onClick={() => onSelectMovementMode(modeKey)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        hud.movementMode === modeKey
                          ? modeKey === 'walk'
                            ? 'bg-emerald-500 text-slate-950'
                            : modeKey === 'ski'
                            ? 'bg-sky-400 text-slate-950'
                            : modeKey === 'snowboard'
                            ? 'bg-amber-400 text-slate-950'
                            : modeKey === 'skates'
                            ? 'bg-cyan-300 text-slate-950'
                            : modeKey === 'fatbike'
                            ? 'bg-lime-400 text-slate-950'
                            : 'bg-orange-400 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {modeKey === 'walk' && <Footprints className="w-3.5 h-3.5" />}
                      {modeKey === 'fatbike' && <Bike className="w-3.5 h-3.5" />}
                      <span>{label}</span>
                    </button>
                  ))}
                  <span className="text-[10px] text-slate-400 px-1.5 hidden md:inline">V</span>
                </div>

                <span aria-hidden="true" className="h-5 w-px bg-white/15 hidden sm:block" />

                {/* Fast Travel */}
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <button
                    type="button"
                    onClick={onTeleportVillage}
                    className="px-2.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-xs font-medium text-slate-100 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Home className="w-3.5 h-3.5 text-amber-300" />
                    <span>Village</span>
                  </button>
                  <button
                    type="button"
                    onClick={onTeleportCinema}
                    className="px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/28 border border-rose-400/25 text-xs font-medium text-rose-100 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Film className="w-3.5 h-3.5 text-rose-300" />
                    <span>Cinéma</span>
                  </button>
                  <button
                    type="button"
                    onClick={onTeleportLift}
                    className="px-2.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-xs font-medium text-slate-100 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <CableCar className="w-3.5 h-3.5 text-rose-300" />
                    <span>Télécabine</span>
                  </button>
                  <button
                    type="button"
                    onClick={onTeleportChairlift}
                    className="px-2.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-xs font-medium text-slate-100 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <TramFront className="w-3.5 h-3.5 text-sky-300" />
                    <span>Télésiège</span>
                  </button>
                  <button
                    type="button"
                    onClick={onTeleportTelepherique}
                    className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/25 text-xs font-medium text-amber-100 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <CableCar className="w-3.5 h-3.5 text-amber-300" />
                    <span>Téléphérique</span>
                  </button>
                  <button
                    type="button"
                    onClick={onTeleportSummit}
                    className="px-2.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-xs font-medium text-slate-100 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Mountain className="w-3.5 h-3.5 text-cyan-200" />
                    <span>Glacier</span>
                  </button>
                  <button
                    type="button"
                    onClick={onTeleportHighSummit}
                    className="px-2.5 py-1.5 rounded-lg bg-amber-500/18 hover:bg-amber-500/30 border border-amber-400/30 text-xs font-medium text-amber-100 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Tent className="w-3.5 h-3.5 text-amber-300" />
                    <span>Camp 2890m</span>
                  </button>
                  <button
                    type="button"
                    onClick={onTeleportSledTrack}
                    title="Téléporter au départ de la Piste de Luge"
                    className="px-2.5 py-1.5 rounded-lg bg-orange-500/18 hover:bg-orange-500/30 border border-orange-400/25 text-xs font-medium text-orange-100 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Flame className="w-3.5 h-3.5 text-orange-300" />
                    <span>Luge</span>
                  </button>
                  <button
                    type="button"
                    onClick={onTeleportOlympicLuge}
                    title="Téléporter à la Piste Olympique de Luge"
                    className="px-2.5 py-1.5 rounded-lg bg-cyan-500/18 hover:bg-cyan-500/30 border border-cyan-400/25 text-xs font-medium text-cyan-100 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Flame className="w-3.5 h-3.5 text-cyan-300" />
                    <span>Luge Olymp.</span>
                  </button>
                </div>

                <span aria-hidden="true" className="h-5 w-px bg-white/15 hidden sm:block" />

                {/* Atmosphere */}
                <div className="flex items-center gap-1 bg-black/25 p-0.5 rounded-lg">
                  {(
                    [
                      ['morning', 'Matin'],
                      ['afternoon', 'Soleil'],
                      ['dusk', 'Crépuscule'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onChangeAtmosphere(key)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        atmosphere === key
                          ? 'bg-amber-500 text-slate-950 font-semibold'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <span aria-hidden="true" className="h-5 w-px bg-white/15 hidden sm:block" />

                {/* Camera Mode */}
                <div
                  className="flex items-center gap-1 bg-black/25 p-0.5 rounded-lg"
                  title="Caméra · Touche P pour POV 1ère personne"
                >
                  {(
                    [
                      ['dynamic', 'Dynamique'],
                      ['close', 'Proche'],
                      ['panoramic', 'Large'],
                      ['firstperson', 'POV (P)'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onChangeCameraMode(key)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        cameraMode === key
                          ? 'bg-sky-400 text-slate-950 font-semibold'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {/* Replay Trigger */}
                <button
                  type="button"
                  onClick={onStartReplay}
                  disabled={hud.onLiftId !== null}
                  title="Revoir les dernières actions (GoPro, Drone, Free Cam, Cinématique, TV, POV)"
                  className="px-2.5 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 disabled:opacity-40 border border-rose-400/35 text-xs font-semibold text-rose-100 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Video className="w-3.5 h-3.5 text-rose-300" />
                  <span>Replay</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
