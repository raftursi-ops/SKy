import { useCallback, useEffect, useRef, useState } from 'react';
import { CinematicOverlay } from './components/CinematicOverlay';
import { GameHud } from './components/GameHud';
import { PauseModal } from './components/PauseModal';
import { PhotoAlbumModal } from './components/PhotoAlbumModal';
import { ResortMapModal } from './components/ResortMapModal';
import { SettingsModal, SettingsTab } from './components/SettingsModal';
import { TitleOverlay } from './components/TitleOverlay';
import { AlpineGameEngine } from './game/AlpineGameEngine';
import {
  AlpineMultiplayerClient,
  ConnectionStatus,
  getSavedPseudo,
  loadAccountProfile,
  normalizePseudo,
  saveAccountProfile,
  setSavedPseudo,
} from './game/multiplayer';
import { DEFAULT_EQUIPPED_GEAR } from './game/equipment';
import { DEFAULT_SKIN_CONFIG } from './game/skins';
import { QUESTS } from './game/terrain';
import {
  AccountProfile,
  AtmospherePreset,
  CameraMode,
  ChaletCustomization,
  ChaletSummary,
  ChatMessage,
  DockMode,
  EquippedGear,
  GameHudSnapshot,
  GamePhase,
  MovementMode,
  MusicState,
  PoseId,
  RemotePlayerState,
  ReplayCameraMode,
  SeasonalEventMode,
  SessionPhoto,
  SkinConfig,
  SnowWeatherPreset,
} from './game/types';

const INITIAL_QUESTS = QUESTS.map((q) => ({ ...q, completed: false }));

const INITIAL_HUD: GameHudSnapshot = {
  movementMode: 'walk',
  cameraMode: 'dynamic',
  speedKmh: 0,
  altitudeM: 1516,
  zoneName: 'Village de Val-Blanche',
  zoneSubtitle: 'Marché & rues de Noël',
  insideBuilding: null,
  activeChaletId: null,
  isVillage: true,
  isAirborne: false,
  airTrickLabel: '',
  onLiftId: null,
  liftDirection: null,
  liftProgress: 0,
  nearLiftId: null,
  nearLiftName: null,
  nearLiftDirection: null,
  nearbyProp: null,
  nearbyNpcName: null,
  activeDialogue: null,
  badgesCollected: 0,
  totalBadges: 15,
  collectedBadgeIds: [],
  landmarksDiscovered: 0,
  totalLandmarks: 5,
  discoveredLandmarkIds: [],
  recentDiscovery: null,
  unlockedAchievements: [],
  recentAchievement: null,
  slalomActive: false,
  slalomGateIndex: 0,
  slalomTotalGates: 12,
  slalomTimeSec: 0,
  bestSlalomSec: null,
  slalomFinishedMessage: null,
  sledRunActive: false,
  sledGateIndex: 0,
  sledTotalGates: 10,
  sledTimeSec: 0,
  bestSledSec: null,
  sledFinishedMessage: null,
  quests: INITIAL_QUESTS,
  activeQuest: INITIAL_QUESTS[0] ?? null,
  activeQuestDistanceM: 31,
  activeQuestBearingRad: 0,
  cinematicCaption: '',
  compassAngleRad: 0,
  villageBearingRad: 0,
  summitBearingRad: 0,
  liftBearingRad: 0,
  playerX: 0,
  playerY: 10.6,
  playerZ: 274,
  hotChocolatesShared: 0,
  sleepCount: 0,
  doorsOpened: 0,
  tricksLanded: 0,
  sleepingProgress: 0,
  dayTimeProgress: 0.46,
  autoDayNight: true,
  atmosphere: 'afternoon',
  seasonalEvent: {
    mode: 'auto',
    marketActive: true,
    fireworksActive: false,
    activeLabel: 'Marché Pop-Up du Week-End',
    activeSubtitle: 'Échoppes gourmandes et villageois animés sur la place',
    distanceToSquareM: 31,
  },
  nearPhotographer: false,
  activePose: null,
  photoCount: 0,
  nearCinemaFilmTitle: null,
  replay: {
    active: false,
    playing: false,
    cameraMode: 'gopro',
    speed: 1,
    currentTime: 0,
    duration: 0,
    frameCount: 0,
  },
  nearOlympicLuge: false,
};

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<AlpineGameEngine | null>(null);
  const mpClientRef = useRef<AlpineMultiplayerClient | null>(null);

  const [phase, setPhase] = useState<GamePhase>('title');
  const [hud, setHud] = useState<GameHudSnapshot>(INITIAL_HUD);
  const [atmosphere, setAtmosphere] = useState<AtmospherePreset>('afternoon');
  const [autoDayNight, setAutoDayNight] = useState<boolean>(true);
  const [snowWeather, setSnowWeather] = useState<SnowWeatherPreset>('light');
  const [snowIntensity, setSnowIntensity] = useState<number>(0.28);
  const [auroraEnabled, setAuroraEnabled] = useState<boolean>(true);
  const [skinConfig, setSkinConfig] = useState<SkinConfig>(DEFAULT_SKIN_CONFIG);
  const [equipment, setEquipment] = useState<EquippedGear>(DEFAULT_EQUIPPED_GEAR);
  const [chalets, setChalets] = useState<ChaletSummary[]>([]);
  const [musicState, setMusicState] = useState<MusicState>({
    enabled: true,
    volume: 0.52,
    trackIndex: 0,
    isPlaying: false,
  });
  const [cameraMode, setCameraMode] = useState<CameraMode>('dynamic');
  const [muted, setMuted] = useState(false);
  const [dockMode, setDockMode] = useState<DockMode>('full');
  const [mapOpen, setMapOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('skin');
  const [photoAlbumOpen, setPhotoAlbumOpen] = useState(false);
  const [sessionPhotos, setSessionPhotos] = useState<SessionPhoto[]>([]);
  const [contextLost, setContextLost] = useState(false);

  const [pseudo, setPseudo] = useState<string>(() => getSavedPseudo());
  const [remotePlayers, setRemotePlayers] = useState<RemotePlayerState[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [mpStatus, setMpStatus] = useState<ConnectionStatus>('offline');
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  const phaseRef = useRef<GamePhase>(phase);
  phaseRef.current = phase;
  const mapOpenRef = useRef<boolean>(mapOpen);
  mapOpenRef.current = mapOpen;
  const settingsOpenRef = useRef<boolean>(settingsOpen);
  settingsOpenRef.current = settingsOpen;
  const photoAlbumOpenRef = useRef<boolean>(photoAlbumOpen);
  photoAlbumOpenRef.current = photoAlbumOpen;
  const replayActiveRef = useRef<boolean>(hud.replay.active);
  replayActiveRef.current = hud.replay.active;
  const pseudoRef = useRef<string>(pseudo);
  pseudoRef.current = pseudo;

  const persistCurrentProfile = useCallback(async (targetPseudo?: string) => {
    const engine = engineRef.current;
    if (!engine) return false;
    const clean = normalizePseudo(targetPseudo ?? pseudoRef.current);
    if (clean.length < 2) return false;

    const progress = engine.exportProgressState();
    const profile: AccountProfile = {
      pseudo: clean,
      updatedAt: Date.now(),
      ...progress,
    };
    const ok = await saveAccountProfile(profile);
    setSaveStatus(ok ? 'Sauvegardé en ligne' : 'Sauvegardé localement');
    return ok;
  }, []);

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const engine = new AlpineGameEngine(
      mount,
      (snapshot) => {
        setHud(snapshot);
        if (snapshot.autoDayNight) {
          setAtmosphere(snapshot.atmosphere);
        }
      },
      (lost) => setContextLost(lost),
      () => setPhase('playing')
    );
    engineRef.current = engine;
    setChalets(engine.getChaletSummaries());
    setMusicState(engine.getMusicState());

    const initialPseudo = getSavedPseudo();
    setPseudo(initialPseudo);

    let cancelled = false;
    loadAccountProfile(initialPseudo).then((profile) => {
      if (cancelled || !engineRef.current) return;
      engineRef.current.importProgressState(profile);
      setSkinConfig({ ...profile.skin });
      setEquipment({ ...(profile.equipment ?? DEFAULT_EQUIPPED_GEAR) });
      setChalets(engineRef.current.getChaletSummaries());
      setAtmosphere(profile.atmosphere);
      setSnowWeather(profile.snowWeather);
      setSnowIntensity(profile.snowIntensity);
      setAuroraEnabled(profile.auroraEnabled);
      setAutoDayNight(profile.autoDayNight);
      mpClientRef.current?.updateIdentity(
        profile.pseudo,
        profile.skin,
        profile.equipment ?? DEFAULT_EQUIPPED_GEAR
      );
    });

    const mp = new AlpineMultiplayerClient(
      initialPseudo,
      engine.getSkinConfig(),
      {
        onPlayersUpdate: (players) => {
          setRemotePlayers(players);
          engineRef.current?.setRemotePlayers(players);
        },
        onChatMessage: (msg) => {
          setChatMessages((prev) => [...prev.slice(-24), msg]);
        },
        onStatusChange: (status) => {
          setMpStatus(status);
        },
      },
      engine.getEquippedGear()
    );
    mpClientRef.current = mp;

    return () => {
      cancelled = true;
      mp.dispose();
      mpClientRef.current = null;
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Periodic Multiplayer Pose Broadcast (~15 Hz) & Periodic Account Auto-Save (15s)
  useEffect(() => {
    const poseTimer = window.setInterval(() => {
      if (phaseRef.current !== 'playing') return;
      const engine = engineRef.current;
      const mp = mpClientRef.current;
      if (!engine || !mp) return;
      mp.sendPose(engine.getLocalPose());
    }, 66);

    const saveTimer = window.setInterval(() => {
      if (phaseRef.current !== 'playing') return;
      void persistCurrentProfile();
    }, 15000);

    return () => {
      window.clearInterval(poseTimer);
      window.clearInterval(saveTimer);
    };
  }, [persistCurrentProfile]);

  const handleStart = useCallback(() => {
    setPhase('cinematic');
    engineRef.current?.startIntroCinematic();
  }, []);

  const handleSkipCinematic = useCallback(() => {
    engineRef.current?.skipCinematic();
  }, []);

  const handlePause = useCallback(() => {
    setMapOpen(false);
    setSettingsOpen(false);
    setPhotoAlbumOpen(false);
    setPhase('paused');
    engineRef.current?.setPhase('paused');
    void persistCurrentProfile();
  }, [persistCurrentProfile]);

  const handleResume = useCallback(() => {
    setPhase('playing');
    engineRef.current?.setPhase('playing');
  }, []);

  const handleOpenMap = useCallback(() => {
    if (document.pointerLockElement) {
      try {
        document.exitPointerLock?.();
      } catch {
        // Ignore
      }
    }
    setSettingsOpen(false);
    setPhotoAlbumOpen(false);
    setMapOpen((prev) => !prev);
  }, []);

  const handleOpenSettings = useCallback((tab: SettingsTab = 'skin') => {
    if (document.pointerLockElement) {
      try {
        document.exitPointerLock?.();
      } catch {
        // Ignore
      }
    }
    if (engineRef.current) {
      setChalets(engineRef.current.getChaletSummaries());
      setMusicState(engineRef.current.getMusicState());
    }
    setMapOpen(false);
    setPhotoAlbumOpen(false);
    setSettingsTab(tab);
    setSettingsOpen(true);
  }, []);

  const handleOpenPhotoAlbum = useCallback(() => {
    if (document.pointerLockElement) {
      try {
        document.exitPointerLock?.();
      } catch {
        // Ignore
      }
    }
    if (engineRef.current) {
      setSessionPhotos(engineRef.current.getSessionPhotos());
    }
    setMapOpen(false);
    setSettingsOpen(false);
    setPhotoAlbumOpen(true);
  }, []);

  const handleDeletePhoto = useCallback((id: string) => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.deleteSessionPhoto(id);
    setSessionPhotos(engine.getSessionPhotos());
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      engineRef.current?.setMuted(next);
      return next;
    });
  }, []);

  const handleSelectMovementMode = useCallback((mode: MovementMode) => {
    engineRef.current?.setMovementMode(mode);
  }, []);

  const handleToggleAutoDayNight = useCallback((enabled: boolean) => {
    setAutoDayNight(enabled);
    engineRef.current?.setAutoDayNight(enabled);
  }, []);

  const handleAtmosphere = useCallback((preset: AtmospherePreset) => {
    setAtmosphere(preset);
    engineRef.current?.setAtmosphere(preset);
  }, []);

  const handleSnowWeather = useCallback((preset: SnowWeatherPreset, intensity?: number) => {
    const defaultByPreset: Record<SnowWeatherPreset, number> = {
      clear: 0,
      light: 0.28,
      snow: 0.65,
      blizzard: 1.0,
    };
    const nextIntensity = intensity ?? defaultByPreset[preset];
    setSnowWeather(preset);
    setSnowIntensity(nextIntensity);
    engineRef.current?.setSnowWeather(preset, nextIntensity);
  }, []);

  const handleToggleAurora = useCallback((enabled: boolean) => {
    setAuroraEnabled(enabled);
    engineRef.current?.setAuroraEnabled(enabled);
  }, []);

  const handleSeasonalEventMode = useCallback((mode: SeasonalEventMode) => {
    engineRef.current?.setSeasonalEventMode(mode);
  }, []);

  const handleTriggerFireworkSalvo = useCallback(() => {
    engineRef.current?.triggerFireworkSalvo();
  }, []);

  const handleChangeSkin = useCallback((skin: SkinConfig) => {
    setSkinConfig(skin);
    engineRef.current?.setSkinConfig(skin);
    mpClientRef.current?.updateSkin(skin);
  }, []);

  const handleChangeEquipment = useCallback((gear: EquippedGear) => {
    setEquipment(gear);
    engineRef.current?.setEquippedGear(gear);
    mpClientRef.current?.updateEquipment(gear);
  }, []);

  const handleCustomizeChalet = useCallback((id: string, custom: ChaletCustomization) => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.customizeChalet(id, custom);
    setChalets(engine.getChaletSummaries());
  }, []);

  const handleResetChalet = useCallback((id: string) => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.resetChaletCustomization(id);
    setChalets(engine.getChaletSummaries());
  }, []);

  const handleToggleMusic = useCallback((enabled: boolean) => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.setMusicEnabled(enabled);
    setMusicState(engine.getMusicState());
  }, []);

  const handleChangeMusicVolume = useCallback((volume: number) => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.setMusicVolume(volume);
    setMusicState(engine.getMusicState());
  }, []);

  const handleSelectMusicTrack = useCallback((index: number) => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.selectMusicTrack(index);
    setMusicState(engine.getMusicState());
  }, []);

  const handleNextMusicTrack = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.nextMusicTrack();
    setMusicState(engine.getMusicState());
  }, []);

  const handlePrevMusicTrack = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.prevMusicTrack();
    setMusicState(engine.getMusicState());
  }, []);

  const handleChangePseudo = useCallback(async (nextPseudo: string) => {
    const clean = normalizePseudo(nextPseudo);
    if (clean.length < 2) return;
    setSavedPseudo(clean);
    setPseudo(clean);
    setSaveStatus('Chargement du profil…');

    const profile = await loadAccountProfile(clean);
    if (engineRef.current) {
      engineRef.current.importProgressState(profile);
      setSkinConfig({ ...profile.skin });
      setEquipment({ ...(profile.equipment ?? DEFAULT_EQUIPPED_GEAR) });
      setChalets(engineRef.current.getChaletSummaries());
      setAtmosphere(profile.atmosphere);
      setSnowWeather(profile.snowWeather);
      setSnowIntensity(profile.snowIntensity);
      setAuroraEnabled(profile.auroraEnabled);
      setAutoDayNight(profile.autoDayNight);
    }
    mpClientRef.current?.updateIdentity(
      clean,
      profile.skin,
      profile.equipment ?? DEFAULT_EQUIPPED_GEAR
    );
    setSaveStatus(`Profil ${clean} actif`);
  }, []);

  const handleSaveNow = useCallback(() => {
    void persistCurrentProfile();
  }, [persistCurrentProfile]);

  const handleSendChat = useCallback((text: string) => {
    mpClientRef.current?.sendChat(text);
  }, []);

  const handleCameraMode = useCallback((mode: CameraMode) => {
    setCameraMode(mode);
    engineRef.current?.setCameraMode(mode);
  }, []);

  const handleTeleportSummit = useCallback(() => {
    engineRef.current?.teleportToSummit();
  }, []);

  const handleTeleportVillage = useCallback(() => {
    engineRef.current?.teleportToVillage();
  }, []);

  const handleTeleportLift = useCallback(() => {
    engineRef.current?.teleportToLift();
  }, []);

  const handleTeleportChairlift = useCallback(() => {
    engineRef.current?.teleportToChairlift();
  }, []);

  const handleTeleportSledTrack = useCallback(() => {
    engineRef.current?.teleportToSledTrack();
  }, []);

  const handleTeleportOlympicLuge = useCallback(() => {
    engineRef.current?.teleportToOlympicLuge();
  }, []);

  const handleTeleportTelepherique = useCallback(() => {
    engineRef.current?.teleportToTelepherique();
  }, []);

  const handleTeleportHighSummit = useCallback(() => {
    engineRef.current?.teleportToHighSummit();
  }, []);

  const handleTeleportCinema = useCallback(() => {
    engineRef.current?.teleportToCinema();
  }, []);

  const handleToggleChairlift = useCallback(() => {
    engineRef.current?.toggleChairliftAction();
  }, []);

  const handleInteractProp = useCallback(() => {
    engineRef.current?.interactWithNearbyProp();
  }, []);

  const handleInteractNpc = useCallback(() => {
    engineRef.current?.interactWithNearbyNpc();
  }, []);

  const handleAcceptHotChocolate = useCallback(() => {
    engineRef.current?.acceptHotChocolate();
  }, []);

  const handleSelectDialogueTopic = useCallback((reply: string) => {
    engineRef.current?.selectDialogueTopic(reply);
  }, []);

  const handleDismissDialogue = useCallback(() => {
    engineRef.current?.dismissDialogue();
  }, []);

  const handleTriggerPose = useCallback((pose?: PoseId) => {
    engineRef.current?.triggerPose(pose);
  }, []);

  const handleStartReplay = useCallback(() => {
    setMapOpen(false);
    setSettingsOpen(false);
    setPhotoAlbumOpen(false);
    engineRef.current?.startReplay();
  }, []);

  const handleStopReplay = useCallback(() => {
    engineRef.current?.stopReplay();
  }, []);

  const handleToggleReplayPlay = useCallback(() => {
    engineRef.current?.toggleReplayPlay();
  }, []);

  const handleSetReplaySpeed = useCallback((speed: number) => {
    engineRef.current?.setReplaySpeed(speed);
  }, []);

  const handleSetReplayCamera = useCallback((mode: ReplayCameraMode) => {
    engineRef.current?.setReplayCamera(mode);
  }, []);

  const handleSeekReplay = useCallback((timeSec: number) => {
    engineRef.current?.seekReplay(timeSec);
  }, []);

  useEffect(() => {
    if (photoAlbumOpen && engineRef.current) {
      setSessionPhotos(engineRef.current.getSessionPhotos());
    }
  }, [hud.photoCount, photoAlbumOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typingInInput =
        !!target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

      const current = phaseRef.current;
      if (current === 'title') {
        if (!typingInInput && (e.code === 'Enter' || e.code === 'Space')) {
          e.preventDefault();
          handleStart();
        }
        return;
      }

      if (current === 'cinematic') {
        if (e.code === 'Escape') {
          e.preventDefault();
          handleSkipCinematic();
        }
        return;
      }

      if (e.code === 'Escape') {
        e.preventDefault();
        if (photoAlbumOpenRef.current) {
          setPhotoAlbumOpen(false);
        } else if (settingsOpenRef.current) {
          setSettingsOpen(false);
        } else if (mapOpenRef.current) {
          setMapOpen(false);
        } else if (replayActiveRef.current) {
          handleStopReplay();
        } else if (current === 'playing') {
          handlePause();
        } else if (current === 'paused') {
          handleResume();
        }
        return;
      }

      if (typingInInput) return;

      if (e.code === 'Space' && current === 'playing' && replayActiveRef.current) {
        e.preventDefault();
        handleToggleReplayPlay();
      } else if (e.code === 'KeyN' && current === 'playing' && !replayActiveRef.current) {
        e.preventDefault();
        handleOpenMap();
      } else if (e.code === 'KeyG' && current === 'playing' && !replayActiveRef.current) {
        e.preventDefault();
        handleOpenSettings('chalets');
      } else if (e.code === 'KeyM') {
        handleToggleMute();
      } else if (e.code === 'KeyH' && current === 'playing' && !replayActiveRef.current) {
        setDockMode((prev) =>
          prev === 'full' ? 'compact' : prev === 'compact' ? 'hidden' : 'full'
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleOpenMap,
    handleOpenSettings,
    handlePause,
    handleResume,
    handleSkipCinematic,
    handleStart,
    handleStopReplay,
    handleToggleMute,
    handleToggleReplayPlay,
  ]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0b1524]">
      <div ref={canvasMountRef} className="fixed inset-0 z-0" />

      {contextLost && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0d192b]/95 p-6 text-center">
          <div className="max-w-sm">
            <h2 className="font-display text-xl font-bold text-white">
              Rendu 3D en cours de restauration
            </h2>
            <p className="text-sm text-slate-300 mt-2">
              Le contexte graphique WebGL a été interrompu. Veuillez patienter ou recharger la page.
            </p>
          </div>
        </div>
      )}

      {phase === 'title' && <TitleOverlay onStart={handleStart} />}

      {phase === 'cinematic' && (
        <CinematicOverlay caption={hud.cinematicCaption} onSkip={handleSkipCinematic} />
      )}

      {(phase === 'playing' || phase === 'paused') && (
        <GameHud
          hud={hud}
          atmosphere={atmosphere}
          cameraMode={hud.cameraMode ?? cameraMode}
          muted={muted}
          dockMode={dockMode}
          onlineCount={remotePlayers.length}
          mpStatus={mpStatus}
          onChangeDockMode={setDockMode}
          onOpenMap={handleOpenMap}
          onOpenSettings={handleOpenSettings}
          onOpenPhotoAlbum={handleOpenPhotoAlbum}
          onSelectMovementMode={handleSelectMovementMode}
          onChangeAtmosphere={handleAtmosphere}
          onChangeCameraMode={handleCameraMode}
          onTeleportSummit={handleTeleportSummit}
          onTeleportVillage={handleTeleportVillage}
          onTeleportLift={handleTeleportLift}
          onTeleportChairlift={handleTeleportChairlift}
          onTeleportTelepherique={handleTeleportTelepherique}
          onTeleportHighSummit={handleTeleportHighSummit}
          onTeleportCinema={handleTeleportCinema}
          onTeleportSledTrack={handleTeleportSledTrack}
          onTeleportOlympicLuge={handleTeleportOlympicLuge}
          onToggleChairlift={handleToggleChairlift}
          onInteractProp={handleInteractProp}
          onInteractNpc={handleInteractNpc}
          onAcceptHotChocolate={handleAcceptHotChocolate}
          onSelectDialogueTopic={handleSelectDialogueTopic}
          onDismissDialogue={handleDismissDialogue}
          onTriggerPose={handleTriggerPose}
          onStartReplay={handleStartReplay}
          onStopReplay={handleStopReplay}
          onToggleReplayPlay={handleToggleReplayPlay}
          onSetReplaySpeed={handleSetReplaySpeed}
          onSetReplayCamera={handleSetReplayCamera}
          onSeekReplay={handleSeekReplay}
          onToggleMute={handleToggleMute}
          onPause={handlePause}
          onCustomizeActiveChalet={() => handleOpenSettings('chalets')}
        />
      )}

      {mapOpen && phase === 'playing' && (
        <ResortMapModal
          hud={hud}
          onClose={() => setMapOpen(false)}
          onTeleportVillage={handleTeleportVillage}
          onTeleportLift={handleTeleportLift}
          onTeleportChairlift={handleTeleportChairlift}
          onTeleportTelepherique={handleTeleportTelepherique}
          onTeleportHighSummit={handleTeleportHighSummit}
          onTeleportCinema={handleTeleportCinema}
          onTeleportSledTrack={handleTeleportSledTrack}
          onTeleportOlympicLuge={handleTeleportOlympicLuge}
          onTeleportSummit={handleTeleportSummit}
        />
      )}

      {photoAlbumOpen && phase === 'playing' && (
        <PhotoAlbumModal
          photos={sessionPhotos}
          onDeletePhoto={handleDeletePhoto}
          onClose={() => setPhotoAlbumOpen(false)}
          onTeleportVillage={handleTeleportVillage}
        />
      )}

      {settingsOpen && phase === 'playing' && (
        <SettingsModal
          activeTab={settingsTab}
          onChangeTab={setSettingsTab}
          atmosphere={atmosphere}
          autoDayNight={autoDayNight}
          dayTimeProgress={hud.dayTimeProgress}
          onToggleAutoDayNight={handleToggleAutoDayNight}
          onChangeAtmosphere={handleAtmosphere}
          snowWeather={snowWeather}
          snowIntensity={snowIntensity}
          onChangeSnowWeather={handleSnowWeather}
          auroraEnabled={auroraEnabled}
          onToggleAurora={handleToggleAurora}
          seasonalEvent={hud.seasonalEvent}
          onChangeSeasonalEventMode={handleSeasonalEventMode}
          onTriggerFireworkSalvo={handleTriggerFireworkSalvo}
          skinConfig={skinConfig}
          onChangeSkin={handleChangeSkin}
          equipment={equipment}
          onChangeEquipment={handleChangeEquipment}
          chalets={chalets}
          activeChaletId={hud.activeChaletId}
          onCustomizeChalet={handleCustomizeChalet}
          onResetChalet={handleResetChalet}
          musicState={musicState}
          onToggleMusic={handleToggleMusic}
          onChangeMusicVolume={handleChangeMusicVolume}
          onSelectMusicTrack={handleSelectMusicTrack}
          onNextMusicTrack={handleNextMusicTrack}
          onPrevMusicTrack={handlePrevMusicTrack}
          unlockedAchievements={hud.unlockedAchievements}
          hudStats={{
            badgesCollected: hud.badgesCollected,
            totalBadges: hud.totalBadges,
            bestSlalomSec: hud.bestSlalomSec,
            bestSledSec: hud.bestSledSec,
            sleepCount: hud.sleepCount,
            doorsOpened: hud.doorsOpened,
            tricksLanded: hud.tricksLanded,
            hotChocolatesShared: hud.hotChocolatesShared,
          }}
          pseudo={pseudo}
          onChangePseudo={handleChangePseudo}
          onSaveNow={handleSaveNow}
          saveStatus={saveStatus}
          mpStatus={mpStatus}
          remotePlayers={remotePlayers}
          chatMessages={chatMessages}
          onSendChat={handleSendChat}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {phase === 'paused' && (
        <PauseModal
          onResume={handleResume}
          onOpenMap={() => setMapOpen(true)}
          onOpenSettings={handleOpenSettings}
          onTeleportSummit={handleTeleportSummit}
          onTeleportVillage={handleTeleportVillage}
          onTeleportLift={handleTeleportLift}
          onTeleportChairlift={handleTeleportChairlift}
          onTeleportTelepherique={handleTeleportTelepherique}
          onTeleportHighSummit={handleTeleportHighSummit}
          onTeleportCinema={handleTeleportCinema}
          onTeleportSledTrack={handleTeleportSledTrack}
          onTeleportOlympicLuge={handleTeleportOlympicLuge}
        />
      )}
    </div>
  );
}
