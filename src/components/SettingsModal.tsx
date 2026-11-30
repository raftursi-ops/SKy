import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  CloudSnow,
  Eye,
  EyeOff,
  Home,
  Lock,
  Music,
  Palette,
  Pause as PauseIcon,
  Play,
  RotateCcw,
  Save,
  Send,
  Shirt,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Snowflake,
  Sparkles,
  Sun,
  UserCheck,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { ACHIEVEMENTS } from '../game/achievements';
import { ALPINE_MUSIC_TRACKS } from '../game/audio';
import {
  CHALET_FABRIC_COLORS,
  CHALET_LIGHTING_MOODS,
  CHALET_SHUTTER_COLORS,
  CHALET_THEME_META,
  CHALET_WALL_COLORS,
} from '../game/chalets';
import { getEquipmentList } from '../game/equipment';
import { ConnectionStatus, normalizePseudo } from '../game/multiplayer';
import { SKIN_PRESETS } from '../game/skins';
import {
  AchievementCategory,
  AtmospherePreset,
  ChaletCustomization,
  ChaletSummary,
  ChaletThemeKey,
  ChatMessage,
  EquipmentCategory,
  EquippedGear,
  HeadgearStyle,
  MovementMode,
  MusicState,
  RemotePlayerState,
  SeasonalEventMode,
  SeasonalEventSnapshot,
  SkinConfig,
  SnowWeatherPreset,
} from '../game/types';
import { CharacterPreview3D } from './CharacterPreview3D';

export type SettingsTab =
  | 'skin'
  | 'equipment'
  | 'chalets'
  | 'weather'
  | 'achievements'
  | 'account';

interface SettingsModalProps {
  activeTab: SettingsTab;
  onChangeTab: (tab: SettingsTab) => void;
  atmosphere: AtmospherePreset;
  autoDayNight: boolean;
  dayTimeProgress: number;
  onToggleAutoDayNight: (enabled: boolean) => void;
  onChangeAtmosphere: (preset: AtmospherePreset) => void;
  snowWeather: SnowWeatherPreset;
  snowIntensity: number;
  onChangeSnowWeather: (preset: SnowWeatherPreset, intensity?: number) => void;
  auroraEnabled: boolean;
  onToggleAurora: (enabled: boolean) => void;
  seasonalEvent: SeasonalEventSnapshot;
  onChangeSeasonalEventMode: (mode: SeasonalEventMode) => void;
  onTriggerFireworkSalvo: () => void;
  skinConfig: SkinConfig;
  onChangeSkin: (skin: SkinConfig) => void;
  equipment: EquippedGear;
  onChangeEquipment: (gear: EquippedGear) => void;
  chalets: ChaletSummary[];
  activeChaletId: string | null;
  onCustomizeChalet: (id: string, custom: ChaletCustomization) => void;
  onResetChalet: (id: string) => void;
  musicState: MusicState;
  onToggleMusic: (enabled: boolean) => void;
  onChangeMusicVolume: (volume: number) => void;
  onSelectMusicTrack: (index: number) => void;
  onNextMusicTrack: () => void;
  onPrevMusicTrack: () => void;
  unlockedAchievements: string[];
  hudStats: {
    badgesCollected: number;
    totalBadges: number;
    bestSlalomSec: number | null;
    bestSledSec: number | null;
    sleepCount: number;
    doorsOpened: number;
    tricksLanded: number;
    hotChocolatesShared: number;
  };
  pseudo: string;
  onChangePseudo: (nextPseudo: string) => void;
  onSaveNow: () => void;
  saveStatus: string | null;
  mpStatus: ConnectionStatus;
  remotePlayers: RemotePlayerState[];
  chatMessages: ChatMessage[];
  onSendChat: (text: string) => void;
  onClose: () => void;
}

const JACKET_COLORS = [
  '#dc382c',
  '#b91c1c',
  '#0284c7',
  '#14532d',
  '#4c1d95',
  '#1e232d',
  '#ea580c',
  '#be185d',
];

const ACCENT_COLORS = [
  '#f8fafc',
  '#fef3c7',
  '#22d3ee',
  '#d4af37',
  '#34d399',
  '#f472b6',
];

const PANTS_COLORS = [
  '#1e2e44',
  '#0f172a',
  '#141820',
  '#991b1b',
  '#78350f',
  '#334155',
];

const HELMET_COLORS = [
  '#f8fafc',
  '#dc2626',
  '#1e293b',
  '#252b37',
  '#991b1b',
  '#0284c7',
];

const GOGGLE_COLORS = [
  '#f59e0b',
  '#e5b84b',
  '#38bdf8',
  '#a855f7',
  '#10b981',
  '#ec4899',
];

const CATEGORY_LABELS: Record<AchievementCategory, { label: string; color: string }> = {
  ski: { label: 'Ski & Freestyle', color: 'text-sky-300 bg-sky-500/15 border-sky-400/30' },
  luge: { label: 'Luge Alpine', color: 'text-orange-300 bg-orange-500/15 border-orange-400/30' },
  patins: { label: 'Patinage sur Glace', color: 'text-cyan-300 bg-cyan-500/15 border-cyan-400/30' },
  exploration: {
    label: 'Village & Exploration',
    color: 'text-amber-300 bg-amber-500/15 border-amber-400/30',
  },
};

function formatDayClock(progress: number): string {
  const totalMinutes = Math.round(((progress % 1) + 1) % 1 * 24 * 60);
  const hh = Math.floor(totalMinutes / 60) % 24;
  const mm = totalMinutes % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function statPercent(mult: number): number {
  return Math.max(25, Math.min(100, Math.round(52 + (mult - 1.0) * 520)));
}

function statDeltaLabel(mult: number): string {
  const pct = Math.round((mult - 1.0) * 100);
  if (pct > 0) return `+${pct} %`;
  if (pct < 0) return `${pct} %`;
  return 'Équilibré';
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  activeTab,
  onChangeTab,
  atmosphere,
  autoDayNight,
  dayTimeProgress,
  onToggleAutoDayNight,
  onChangeAtmosphere,
  snowWeather,
  snowIntensity,
  onChangeSnowWeather,
  auroraEnabled,
  onToggleAurora,
  seasonalEvent,
  onChangeSeasonalEventMode,
  onTriggerFireworkSalvo,
  skinConfig,
  onChangeSkin,
  equipment,
  onChangeEquipment,
  chalets,
  activeChaletId,
  onCustomizeChalet,
  onResetChalet,
  musicState,
  onToggleMusic,
  onChangeMusicVolume,
  onSelectMusicTrack,
  onNextMusicTrack,
  onPrevMusicTrack,
  unlockedAchievements,
  hudStats,
  pseudo,
  onChangePseudo,
  onSaveNow,
  saveStatus,
  mpStatus,
  remotePlayers,
  chatMessages,
  onSendChat,
  onClose,
}) => {
  const [pseudoDraft, setPseudoDraft] = useState(pseudo);
  const [chatDraft, setChatDraft] = useState('');
  const [equipCategory, setEquipCategory] = useState<EquipmentCategory>('ski');
  const [selectedChaletId, setSelectedChaletId] = useState<string>(
    activeChaletId ?? chalets[0]?.id ?? 'chalet-noel'
  );
  const [showMobilePreview, setShowMobilePreview] = useState(false);

  useEffect(() => {
    setPseudoDraft(pseudo);
  }, [pseudo]);

  useEffect(() => {
    if (activeChaletId && chalets.some((c) => c.id === activeChaletId)) {
      setSelectedChaletId(activeChaletId);
    }
  }, [activeChaletId, chalets]);

  const weatherOptions: Array<{
    key: SnowWeatherPreset;
    label: string;
    desc: string;
    intensity: number;
  }> = [
    { key: 'clear', label: 'Ciel dégagé', desc: '0 % · Air pur', intensity: 0 },
    { key: 'light', label: 'Neige douce', desc: '28 % · Flocons légers', intensity: 0.28 },
    { key: 'snow', label: 'Chute de neige', desc: '65 % · Ambiance Noël', intensity: 0.65 },
    { key: 'blizzard', label: 'Tempête alpine', desc: '100 % · Poudreuse intense', intensity: 1.0 },
  ];

  const headgearOptions: Array<{ key: HeadgearStyle; label: string; sub: string }> = [
    { key: 'helmet', label: 'Casque Pro', sub: 'Coque profilée' },
    { key: 'beanie', label: 'Bonnet Tricot', sub: 'Maille & pompon' },
    { key: 'santa', label: 'Bonnet de Noël', sub: 'Velours & fourrure' },
  ];

  const isPresetSelected = (preset: SkinConfig) =>
    preset.jacketColor === skinConfig.jacketColor &&
    preset.accentColor === skinConfig.accentColor &&
    preset.pantsColor === skinConfig.pantsColor &&
    preset.helmetColor === skinConfig.helmetColor &&
    preset.goggleColor === skinConfig.goggleColor &&
    preset.headgear === skinConfig.headgear;

  const unlockedSet = new Set(unlockedAchievements);
  const clockLabel = formatDayClock(dayTimeProgress);

  const selectedChalet =
    chalets.find((c) => c.id === selectedChaletId) ?? chalets[0] ?? null;

  const previewSuggestedMode: MovementMode | undefined =
    activeTab === 'equipment' ? equipCategory : undefined;

  const handleApplyPseudo = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = normalizePseudo(pseudoDraft);
    if (clean.length >= 2) {
      onChangePseudo(clean);
    }
  };

  const handleSubmitChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatDraft.trim()) return;
    onSendChat(chatDraft);
    setChatDraft('');
  };

  const equipmentModels = getEquipmentList(equipCategory);
  const currentEquipId =
    equipCategory === 'ski'
      ? equipment.skiId
      : equipCategory === 'snowboard'
      ? equipment.snowboardId
      : equipment.skateId;

  const handleSelectEquipment = (id: string) => {
    if (equipCategory === 'ski') {
      onChangeEquipment({ ...equipment, skiId: id });
    } else if (equipCategory === 'snowboard') {
      onChangeEquipment({ ...equipment, snowboardId: id });
    } else {
      onChangeEquipment({ ...equipment, skateId: id });
    }
  };

  const updateSelectedChalet = (patch: Partial<ChaletCustomization>) => {
    if (!selectedChalet) return;
    onCustomizeChalet(selectedChalet.id, {
      ...selectedChalet.currentCustomization,
      ...patch,
    });
  };

  const handleApplyRecommendedTheme = () => {
    if (!selectedChalet) return;
    const tMeta = CHALET_THEME_META[selectedChalet.recommendedTheme];
    onCustomizeChalet(selectedChalet.id, {
      ...selectedChalet.currentCustomization,
      theme: selectedChalet.recommendedTheme,
      interiorColor: tMeta.defaultInterior,
      shutterColor: selectedChalet.defaultCustomization.shutterColor,
      fabricColor: tMeta.defaultFabric,
      lightingMood: tMeta.defaultMood,
    });
  };

  const tabs: Array<{ id: SettingsTab; label: string; activeClass: string; icon: React.ReactNode }> = [
    {
      id: 'skin',
      label: 'Vestiaire',
      activeClass: 'bg-amber-400 text-slate-950',
      icon: <Shirt className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: 'equipment',
      label: 'Équipement',
      activeClass: 'bg-cyan-400 text-slate-950',
      icon: <Snowflake className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: 'chalets',
      label: 'Chalets',
      activeClass: 'bg-orange-400 text-slate-950',
      icon: <Home className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: 'weather',
      label: 'Météo & Son',
      activeClass: 'bg-sky-400 text-slate-950',
      icon: <CloudSnow className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: 'achievements',
      label: `Succès (${unlockedAchievements.length}/${ACHIEVEMENTS.length})`,
      activeClass: 'bg-emerald-400 text-slate-950',
      icon: <Award className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: 'account',
      label: 'Compte & Multi',
      activeClass: 'bg-violet-400 text-slate-950',
      icon: <Users className="w-3.5 h-3.5 shrink-0" />,
    },
  ];

  const currentTrack =
    ALPINE_MUSIC_TRACKS[musicState.trackIndex] ?? ALPINE_MUSIC_TRACKS[0];

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-2.5 sm:p-5 bg-slate-950/80">
      <div className="w-full max-w-6xl bg-[#0e1b2e] border border-white/15 rounded-2xl p-3.5 sm:p-5 md:p-6 text-slate-100 shadow-2xl h-[92vh] max-h-[92vh] flex flex-col overflow-hidden">
        {/* Pinned Top Header */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center text-amber-300 shrink-0">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-xl font-bold text-white truncate">
                Réglages &amp; Atelier · Val-Blanche
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-300 truncate">
                Tenues, équipement, personnalisation des chalets, météo, bande sonore &amp; trophées
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowMobilePreview((v) => !v)}
              className="md:hidden px-2.5 h-9 rounded-xl bg-white/8 hover:bg-white/15 text-xs font-semibold text-sky-200 flex items-center gap-1.5 cursor-pointer"
            >
              {showMobilePreview ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Masquer 3D</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>Aperçu 3D</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer les réglages"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/8 hover:bg-white/15 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Pinned Navigation Tabs Bar (Always accessible across full width!) */}
        <div className="mt-3 grid grid-cols-3 sm:grid-cols-6 gap-1.5 bg-black/35 p-1.5 rounded-xl shrink-0">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              className={`py-2 px-2 rounded-lg text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? tab.activeClass
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              {tab.icon}
              <span className="truncate">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Mobile Expandable 3D Preview (Hidden by default on narrow viewports so controls stay front & center) */}
        {showMobilePreview && (
          <div className="mt-3 h-56 shrink-0 md:hidden">
            <CharacterPreview3D
              skinConfig={skinConfig}
              equipment={equipment}
              atmosphere={atmosphere}
              snowIntensity={snowIntensity}
              suggestedMode={previewSuggestedMode}
            />
          </div>
        )}

        {/* Main Split Body: Independently Scrollable Controls + Desktop 3D Character Replica */}
        <div className="mt-3.5 flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_280px] lg:grid-cols-[minmax(0,1fr)_340px] gap-4 overflow-hidden">
          {/* Left Scrollable Controls Column */}
          <div className="min-h-0 overflow-y-auto pr-1.5 space-y-5">
            {activeTab === 'skin' && (
              <>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-2">
                    <Shirt className="w-4 h-4 text-amber-300" />
                    <span>Tenues de Rider · Collection Val-Blanche</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {SKIN_PRESETS.map((preset) => {
                      const active = isPresetSelected(preset.config);
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => onChangeSkin({ ...preset.config })}
                          className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                            active
                              ? 'bg-amber-500/20 border-amber-400 text-white'
                              : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold truncate">{preset.name}</span>
                            <div className="flex items-center -space-x-1.5 shrink-0">
                              <span
                                className="w-4 h-4 rounded-full border border-white/40"
                                style={{ backgroundColor: preset.config.jacketColor }}
                              />
                              <span
                                className="w-4 h-4 rounded-full border border-white/40"
                                style={{ backgroundColor: preset.config.accentColor }}
                              />
                              <span
                                className="w-4 h-4 rounded-full border border-white/40"
                                style={{ backgroundColor: preset.config.pantsColor }}
                              />
                            </div>
                          </div>
                          <div className="text-xs text-slate-400 mt-1">{preset.tag}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                    Couvre-chef
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {headgearOptions.map((h) => (
                      <button
                        key={h.key}
                        type="button"
                        onClick={() => onChangeSkin({ ...skinConfig, headgear: h.key })}
                        className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                          skinConfig.headgear === h.key
                            ? 'bg-amber-400 text-slate-950 border-amber-300'
                            : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
                        }`}
                      >
                        <div className="text-xs md:text-sm font-bold">{h.label}</div>
                        <div
                          className={`text-[11px] mt-0.5 ${
                            skinConfig.headgear === h.key ? 'text-slate-800' : 'text-slate-400'
                          }`}
                        >
                          {h.sub}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-2">
                    <Palette className="w-4 h-4 text-sky-300" />
                    <span>Personnalisation des couleurs</span>
                  </div>
                  <div className="space-y-3 bg-white/5 border border-white/10 rounded-xl p-3.5">
                    {(
                      [
                        ['Veste / Parka', 'jacketColor', JACKET_COLORS],
                        ['Finitions & Col', 'accentColor', ACCENT_COLORS],
                        ['Pantalon', 'pantsColor', PANTS_COLORS],
                        ['Casque / Bonnet', 'helmetColor', HELMET_COLORS],
                        ['Écran du masque', 'goggleColor', GOGGLE_COLORS],
                      ] as const
                    ).map(([label, field, palette]) => (
                      <div
                        key={field}
                        className="flex flex-wrap items-center justify-between gap-2 py-1 border-b border-white/5 last:border-b-0 last:pb-0"
                      >
                        <span className="text-xs md:text-sm text-slate-200 font-medium">
                          {label}
                        </span>
                        <div className="flex items-center gap-2">
                          {palette.map((hex) => {
                            const selected = skinConfig[field] === hex;
                            return (
                              <button
                                key={hex}
                                type="button"
                                aria-label={`${label} ${hex}`}
                                onClick={() => onChangeSkin({ ...skinConfig, [field]: hex })}
                                className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                                  selected
                                    ? 'border-white scale-115 shadow-md'
                                    : 'border-white/25 hover:scale-105'
                                }`}
                                style={{ backgroundColor: hex }}
                              />
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {activeTab === 'equipment' && (
              <>
                <div className="bg-cyan-500/10 border border-cyan-400/25 rounded-xl p-3.5">
                  <div className="text-sm font-bold text-cyan-200">
                    Atelier Équipement · Skis, Snowboards &amp; Patins
                  </div>
                  <p className="text-xs text-slate-300 mt-1">
                    Chaque modèle ajuste l’apparence 3D en temps réel ainsi que la vitesse et la maniabilité sur la neige et la glace.
                  </p>
                </div>

                {/* Category Tabs */}
                <div className="grid grid-cols-3 gap-2 bg-black/30 p-1.5 rounded-xl">
                  {(
                    [
                      ['ski', 'Skis Alpins'],
                      ['snowboard', 'Snowboards'],
                      ['skates', 'Patins à glace'],
                    ] as const
                  ).map(([cat, label]) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setEquipCategory(cat)}
                      className={`py-2 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        equipCategory === cat
                          ? 'bg-cyan-400 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {/* Equipment Model Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {equipmentModels.map((model) => {
                    const selected = currentEquipId === model.id;
                    return (
                      <button
                        key={model.id}
                        type="button"
                        onClick={() => handleSelectEquipment(model.id)}
                        className={`text-left p-4 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-3 ${
                          selected
                            ? 'bg-cyan-500/18 border-cyan-400 text-white'
                            : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-sm font-bold flex items-center gap-1.5">
                                <span>{model.name}</span>
                                {selected && (
                                  <CheckCircle2 className="w-4 h-4 text-cyan-300 shrink-0" />
                                )}
                              </div>
                              <div className="text-xs text-slate-300 mt-1 leading-snug">
                                {model.tagline}
                              </div>
                            </div>
                            <div className="flex items-center -space-x-1.5 shrink-0">
                              <span
                                className="w-4 h-4 rounded-full border border-white/40"
                                style={{ backgroundColor: model.primaryColor }}
                              />
                              <span
                                className="w-4 h-4 rounded-full border border-white/40"
                                style={{ backgroundColor: model.accentColor }}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2 pt-2 border-t border-white/10">
                          <div>
                            <div className="flex justify-between text-[11px] mb-1">
                              <span className="text-slate-400">Vitesse</span>
                              <span className="font-mono-tabular font-semibold text-sky-300">
                                {statDeltaLabel(model.speedMult)}
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-black/35 overflow-hidden">
                              <div
                                className="h-full bg-sky-400"
                                style={{ width: `${statPercent(model.speedMult)}%` }}
                              />
                            </div>
                          </div>

                          <div>
                            <div className="flex justify-between text-[11px] mb-1">
                              <span className="text-slate-400">Maniabilité</span>
                              <span className="font-mono-tabular font-semibold text-emerald-300">
                                {statDeltaLabel(model.handlingMult)}
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-black/35 overflow-hidden">
                              <div
                                className="h-full bg-emerald-400"
                                style={{ width: `${statPercent(model.handlingMult)}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {activeTab === 'chalets' && selectedChalet && (
              <>
                {/* Chalet Selector & Residents Info */}
                <div className="bg-orange-500/10 border border-orange-400/25 rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-orange-200 flex items-center gap-2">
                        <Home className="w-4 h-4" />
                        <span>Décoration &amp; Aménagement des Chalets</span>
                      </div>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Chaque chalet reflète ses habitants et peut être remeublé et repeint en direct en 3D.
                      </p>
                    </div>
                    {activeChaletId && (
                      <button
                        type="button"
                        onClick={() => setSelectedChaletId(activeChaletId)}
                        className="px-2.5 py-1 rounded-lg bg-orange-400/20 border border-orange-300/40 text-[11px] font-semibold text-orange-200 cursor-pointer"
                      >
                        Chalet actuel
                      </button>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="chalet-selector"
                      className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5"
                    >
                      Chalet sélectionné ({chalets.length} bâtiments)
                    </label>
                    <select
                      id="chalet-selector"
                      value={selectedChalet.id}
                      onChange={(e) => setSelectedChaletId(e.target.value)}
                      className="w-full bg-[#091322] border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-400 cursor-pointer"
                    >
                      {chalets.map((ch) => (
                        <option key={ch.id} value={ch.id}>
                          {ch.name} · {ch.craftLabel}
                          {ch.id === activeChaletId ? ' (Ici)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Residents & Recommended Theme */}
                  <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {selectedChalet.residentNpcs.length > 0 ? (
                        selectedChalet.residentNpcs.map((res) => (
                          <span
                            key={res.id}
                            className="px-2 py-1 rounded-md bg-white/8 border border-white/10 text-[11px] text-slate-200"
                          >
                            <strong className="text-amber-300">{res.name}</strong> · {res.role}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-400">
                          {selectedChalet.craftLabel} · {selectedChalet.floors} niveau(x)
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleApplyRecommendedTheme}
                        className="px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[11px] cursor-pointer"
                      >
                        Thème des habitants
                      </button>
                      <button
                        type="button"
                        onClick={() => onResetChalet(selectedChalet.id)}
                        title="Réinitialiser ce chalet"
                        className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 font-semibold text-[11px] flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Défaut</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* 12 Interior Themes */}
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                    Aménagement &amp; Mobilier intérieur (13 thèmes)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {(Object.keys(CHALET_THEME_META) as ChaletThemeKey[]).map((themeKey) => {
                      const meta = CHALET_THEME_META[themeKey];
                      const active = selectedChalet.currentCustomization.theme === themeKey;
                      const isRec = selectedChalet.recommendedTheme === themeKey;
                      return (
                        <button
                          key={themeKey}
                          type="button"
                          onClick={() => updateSelectedChalet({ theme: themeKey })}
                          className={`text-left p-2.5 rounded-xl border transition-colors cursor-pointer ${
                            active
                              ? 'bg-orange-500/20 border-orange-400 text-white'
                              : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold truncate">{meta.label}</span>
                            {isRec && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 shrink-0">
                                Conseillé
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-2 leading-snug">
                            {meta.desc}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Colors & Lighting Mood */}
                <div className="space-y-3 bg-white/5 border border-white/10 rounded-xl p-3.5">
                  {(
                    [
                      ['Murs intérieurs', 'interiorColor', CHALET_WALL_COLORS],
                      ['Volets extérieurs', 'shutterColor', CHALET_SHUTTER_COLORS],
                      ['Tapis, canapés & literie', 'fabricColor', CHALET_FABRIC_COLORS],
                    ] as const
                  ).map(([label, field, palette]) => (
                    <div
                      key={field}
                      className="flex flex-wrap items-center justify-between gap-2 py-1 border-b border-white/5 last:border-b-0"
                    >
                      <span className="text-xs md:text-sm text-slate-200 font-medium">{label}</span>
                      <div className="flex items-center gap-2">
                        {palette.map((hex) => {
                          const selected = selectedChalet.currentCustomization[field] === hex;
                          return (
                            <button
                              key={hex}
                              type="button"
                              aria-label={`${label} ${hex}`}
                              onClick={() => updateSelectedChalet({ [field]: hex })}
                              className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                                selected
                                  ? 'border-white scale-115 shadow-md'
                                  : 'border-white/25 hover:scale-105'
                              }`}
                              style={{ backgroundColor: hex }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  <div className="pt-2 border-t border-white/10">
                    <div className="text-xs text-slate-300 font-medium mb-2">
                      Éclairage intérieur
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {CHALET_LIGHTING_MOODS.map((mood) => {
                        const active =
                          selectedChalet.currentCustomization.lightingMood === mood.key;
                        return (
                          <button
                            key={mood.key}
                            type="button"
                            onClick={() => updateSelectedChalet({ lightingMood: mood.key })}
                            className={`text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                              active
                                ? 'bg-amber-400 text-slate-950 border-amber-300'
                                : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
                            }`}
                          >
                            <div className="text-xs font-bold">{mood.label}</div>
                            <div
                              className={`text-[10px] mt-0.5 ${
                                active ? 'text-slate-800' : 'text-slate-400'
                              }`}
                            >
                              {mood.desc}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'weather' && (
              <>
                {/* Soundtrack & MP3 Player */}
                <div className="bg-sky-500/10 border border-sky-400/25 rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-sky-200">
                      <Music className="w-4 h-4 text-sky-300" />
                      <span>Bande Sonore Alpine ({ALPINE_MUSIC_TRACKS.length} pistes)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleMusic(!musicState.enabled)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        musicState.enabled
                          ? 'bg-sky-400 text-slate-950'
                          : 'bg-white/10 text-slate-300 hover:bg-white/20'
                      }`}
                    >
                      {musicState.enabled ? 'Musique activée' : 'Musique coupée'}
                    </button>
                  </div>

                  {/* Now Playing Controls */}
                  <div className="bg-black/30 border border-white/10 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        {currentTrack.title}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {currentTrack.artist} · Piste {musicState.trackIndex + 1}/
                        {ALPINE_MUSIC_TRACKS.length}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={onPrevMusicTrack}
                        aria-label="Piste précédente"
                        className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
                      >
                        <SkipBack className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleMusic(!musicState.enabled)}
                        aria-label={musicState.enabled ? 'Pause musique' : 'Lire musique'}
                        className="w-8 h-8 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 flex items-center justify-center cursor-pointer"
                      >
                        {musicState.enabled ? (
                          <PauseIcon className="w-3.5 h-3.5" />
                        ) : (
                          <Play className="w-3.5 h-3.5 fill-current" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={onNextMusicTrack}
                        aria-label="Piste suivante"
                        className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
                      >
                        <SkipForward className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Music Volume */}
                  <div className="flex items-center gap-3">
                    <Volume2 className="w-4 h-4 text-sky-300 shrink-0" />
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(musicState.volume * 100)}
                      onChange={(e) => onChangeMusicVolume(Number(e.target.value) / 100)}
                      className="flex-1 accent-sky-400 cursor-pointer"
                    />
                    <span className="font-mono-tabular text-xs font-bold text-sky-200 w-10 text-right">
                      {Math.round(musicState.volume * 100)} %
                    </span>
                  </div>

                  {/* Track List */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {ALPINE_MUSIC_TRACKS.map((track, idx) => {
                      const active = musicState.trackIndex === idx;
                      return (
                        <button
                          key={track.id}
                          type="button"
                          onClick={() => onSelectMusicTrack(idx)}
                          className={`text-left px-2.5 py-2 rounded-lg border text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                            active
                              ? 'bg-sky-400/20 border-sky-400 text-white'
                              : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300'
                          }`}
                        >
                          <div className="truncate">
                            <span className="font-semibold">{track.title}</span>
                            <span className="text-slate-400"> · {track.artist}</span>
                          </div>
                          {active && (
                            <span className="text-[10px] font-bold text-sky-300 shrink-0">
                              En cours
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Automatic Day / Night Cycle Toggle */}
                <div className="bg-amber-500/10 border border-amber-400/25 rounded-xl p-4 flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
                      <Clock className="w-4 h-4" />
                      <span>Cycle jour / nuit automatique</span>
                      <span className="font-mono-tabular text-xs px-2 py-0.5 rounded bg-black/30 text-amber-200">
                        {clockLabel}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      La lumière alpine évolue doucement du matin jusqu’au crépuscule boréal. Vous pouvez figer l’heure à tout moment.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleAutoDayNight(!autoDayNight)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                      autoDayNight
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-white/10 text-slate-300 hover:bg-white/20'
                    }`}
                  >
                    {autoDayNight ? 'Auto activé' : 'Manuel (Figé)'}
                  </button>
                </div>

                {/* Snowfall Presets */}
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-2">
                    <CloudSnow className="w-4 h-4 text-sky-300" />
                    <span>Précipitations de neige</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {weatherOptions.map((opt) => {
                      const active = snowWeather === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => onChangeSnowWeather(opt.key, opt.intensity)}
                          className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                            active
                              ? 'bg-sky-500/20 border-sky-400 text-white'
                              : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
                          }`}
                        >
                          <div className="text-sm font-bold">{opt.label}</div>
                          <div className="text-xs text-slate-400 mt-0.5">{opt.desc}</div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Fine Slider */}
                  <div className="mt-3 bg-white/5 border border-white/10 rounded-xl p-3.5">
                    <div className="flex items-center justify-between text-xs md:text-sm mb-2">
                      <span className="text-slate-200 font-medium">
                        Densité des chutes de neige
                      </span>
                      <span className="font-mono-tabular font-bold text-sky-300">
                        {Math.round(snowIntensity * 100)} % ({Math.round(snowIntensity * 1200)} flocons)
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(snowIntensity * 100)}
                      onChange={(e) => {
                        const val = Number(e.target.value) / 100;
                        const preset: SnowWeatherPreset =
                          val < 0.05
                            ? 'clear'
                            : val < 0.45
                            ? 'light'
                            : val < 0.85
                            ? 'snow'
                            : 'blizzard';
                        onChangeSnowWeather(preset, val);
                      }}
                      className="w-full accent-sky-400 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Moment of Day */}
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-2">
                    <Sun className="w-4 h-4 text-amber-300" />
                    <span>Atmosphère &amp; Heure du jour</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {(
                      [
                        ['morning', 'Matin', 'Lumière bleue pure'],
                        ['afternoon', 'Soleil', 'Après-midi doré'],
                        ['dusk', 'Crépuscule', 'Soirée, chocolat & aurores'],
                      ] as const
                    ).map(([key, label, sub]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => onChangeAtmosphere(key)}
                        className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                          atmosphere === key
                            ? 'bg-amber-500/20 border-amber-400 text-white'
                            : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
                        }`}
                      >
                        <div className="text-sm font-bold">{label}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{sub}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Aurora Borealis Toggle */}
                <div className="bg-emerald-500/10 border border-emerald-400/25 rounded-xl p-4 flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                      <Sparkles className="w-4 h-4" />
                      <span>Aurores boréales le soir</span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      Au crépuscule, des voiles émeraude et violets illuminent le ciel pendant que les habitants partagent un chocolat chaud.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleAurora(!auroraEnabled)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                      auroraEnabled
                        ? 'bg-emerald-400 text-slate-950'
                        : 'bg-white/10 text-slate-300 hover:bg-white/20'
                    }`}
                  >
                    {auroraEnabled ? 'Activées' : 'Désactivées'}
                  </button>
                </div>

                {/* Seasonal Events at Place de Noël */}
                <div className="bg-rose-500/10 border border-rose-400/25 rounded-xl p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-sm font-bold text-rose-200">
                        <Sparkles className="w-4 h-4 text-amber-300" />
                        <span>Événements saisonniers · Place de Noël</span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        {seasonalEvent.activeLabel} — {seasonalEvent.activeSubtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onTriggerFireworkSalvo}
                      className="px-3 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      Lancer une salve
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {(
                      [
                        ['auto', 'Auto Jour/Nuit', 'Marché le jour, fusées la nuit'],
                        ['weekend_market', 'Marché Pop-Up', '4 échoppes & villageois'],
                        ['night_fireworks', 'Feu d’Artifice', 'Spectacle au-dessus du sapin'],
                        ['both', 'Les deux', 'Marché + fusées ensemble'],
                        ['off', 'Pause', 'Place calme'],
                      ] as const
                    ).map(([key, label, sub]) => {
                      const active = seasonalEvent.mode === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => onChangeSeasonalEventMode(key)}
                          className={`text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                            active
                              ? 'bg-rose-400/25 border-rose-300 text-white'
                              : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300'
                          }`}
                        >
                          <div className="text-xs font-bold truncate">{label}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{sub}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {activeTab === 'achievements' && (
              <>
                <div className="bg-emerald-500/10 border border-emerald-400/25 rounded-xl p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                      <Award className="w-5 h-5" />
                      <span>Trophées de Val-Blanche</span>
                    </div>
                    <span className="font-mono-tabular text-sm font-bold text-white">
                      {unlockedAchievements.length} / {ACHIEVEMENTS.length} débloqués
                    </span>
                  </div>
                  <div className="mt-2.5 h-2 rounded-full bg-black/35 overflow-hidden">
                    <div
                      className="h-full bg-emerald-400 transition-all duration-300"
                      style={{
                        width: `${Math.round(
                          (unlockedAchievements.length / ACHIEVEMENTS.length) * 100
                        )}%`,
                      }}
                    />
                  </div>
                </div>

                {(['ski', 'luge', 'patins', 'exploration'] as AchievementCategory[]).map(
                  (cat) => {
                    const items = ACHIEVEMENTS.filter((a) => a.category === cat);
                    const catMeta = CATEGORY_LABELS[cat];
                    return (
                      <div key={cat}>
                        <div className="flex items-center justify-between mb-2.5">
                          <span
                            className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md border ${catMeta.color}`}
                          >
                            {catMeta.label}
                          </span>
                          <span className="text-xs text-slate-400 font-mono-tabular">
                            {items.filter((i) => unlockedSet.has(i.id)).length}/{items.length}
                          </span>
                        </div>
                        <div className="space-y-2">
                          {items.map((ach) => {
                            const unlocked = unlockedSet.has(ach.id);
                            return (
                              <div
                                key={ach.id}
                                className={`p-3.5 rounded-xl border flex items-start justify-between gap-3 ${
                                  unlocked
                                    ? 'bg-emerald-500/12 border-emerald-400/40'
                                    : 'bg-white/4 border-white/10 opacity-85'
                                }`}
                              >
                                <div className="flex items-start gap-3">
                                  <div
                                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                                      unlocked
                                        ? 'bg-amber-400/20 text-amber-300 border border-amber-300/40'
                                        : 'bg-white/5 text-slate-500 border border-white/10'
                                    }`}
                                  >
                                    {unlocked ? (
                                      <CheckCircle2 className="w-5 h-5 text-emerald-300" />
                                    ) : (
                                      <Lock className="w-4 h-4" />
                                    )}
                                  </div>
                                  <div>
                                    <div className="text-sm font-bold text-white">
                                      {ach.title}
                                    </div>
                                    <div className="text-xs text-slate-300 mt-0.5 leading-snug">
                                      {ach.description}
                                    </div>
                                  </div>
                                </div>
                                <span
                                  className={`text-[11px] font-semibold px-2 py-1 rounded-md shrink-0 ${
                                    unlocked
                                      ? 'bg-amber-400/20 text-amber-200 border border-amber-300/35'
                                      : 'bg-white/5 text-slate-400'
                                  }`}
                                >
                                  {ach.reward}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  }
                )}
              </>
            )}

            {activeTab === 'account' && (
              <>
                <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-violet-300">
                      <UserCheck className="w-4 h-4" />
                      <span>Profil &amp; Sauvegarde de progression</span>
                    </div>
                    <button
                      type="button"
                      onClick={onSaveNow}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Sauvegarder</span>
                    </button>
                  </div>

                  <form onSubmit={handleApplyPseudo} className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={pseudoDraft}
                      onChange={(e) => setPseudoDraft(e.target.value)}
                      maxLength={20}
                      placeholder="Votre pseudo (ex: Rider74)"
                      className="flex-1 bg-black/35 border border-white/15 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-400"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-violet-500 hover:bg-violet-400 text-slate-950 font-bold text-xs cursor-pointer whitespace-nowrap"
                    >
                      Charger / Changer
                    </button>
                  </form>

                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>
                      Compte actif : <strong className="text-white">{pseudo}</strong>
                    </span>
                    {saveStatus && <span className="text-emerald-300">{saveStatus}</span>}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                    <div className="text-[11px] text-slate-400">Insignes</div>
                    <div className="font-mono-tabular text-base font-bold text-amber-300 mt-0.5">
                      {hudStats.badgesCollected}/{hudStats.totalBadges}
                    </div>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                    <div className="text-[11px] text-slate-400">Trophées</div>
                    <div className="font-mono-tabular text-base font-bold text-emerald-300 mt-0.5">
                      {unlockedAchievements.length}/{ACHIEVEMENTS.length}
                    </div>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                    <div className="text-[11px] text-slate-400">Record Slalom</div>
                    <div className="font-mono-tabular text-base font-bold text-sky-300 mt-0.5">
                      {hudStats.bestSlalomSec !== null
                        ? `${hudStats.bestSlalomSec.toFixed(1)} s`
                        : '—'}
                    </div>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                    <div className="text-[11px] text-slate-400">Record Luge</div>
                    <div className="font-mono-tabular text-base font-bold text-orange-300 mt-0.5">
                      {hudStats.bestSledSec !== null
                        ? `${hudStats.bestSledSec.toFixed(1)} s`
                        : '—'}
                    </div>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                    <div className="text-[11px] text-slate-400">Figures</div>
                    <div className="font-mono-tabular text-base font-bold text-white mt-0.5">
                      {hudStats.tricksLanded}
                    </div>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                    <div className="text-[11px] text-slate-400">Portes / Armoires</div>
                    <div className="font-mono-tabular text-base font-bold text-white mt-0.5">
                      {hudStats.doorsOpened}
                    </div>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                    <div className="text-[11px] text-slate-400">Nuits passées</div>
                    <div className="font-mono-tabular text-base font-bold text-white mt-0.5">
                      {hudStats.sleepCount}
                    </div>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                    <div className="text-[11px] text-slate-400">Chocolats bus</div>
                    <div className="font-mono-tabular text-base font-bold text-amber-200 mt-0.5">
                      {hudStats.hotChocolatesShared}
                    </div>
                  </div>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-sky-300">
                      <Users className="w-4 h-4" />
                      <span>Multijoueur en direct ({remotePlayers.length + 1} sur le domaine)</span>
                    </div>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md ${
                        mpStatus === 'connected'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35'
                          : mpStatus === 'connecting'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-400/35'
                          : 'bg-white/10 text-slate-400'
                      }`}
                    >
                      {mpStatus === 'connected'
                        ? 'Connecté'
                        : mpStatus === 'connecting'
                        ? 'Connexion…'
                        : 'Hors ligne'}
                    </span>
                  </div>

                  {remotePlayers.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      Vous êtes actuellement seul sur cette session. Ouvrez un autre onglet ou invitez un ami sur Val-Blanche pour skier ensemble !
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {remotePlayers.map((rp) => (
                        <div
                          key={rp.id}
                          className="px-3 py-2 rounded-lg bg-black/25 border border-white/10 flex items-center justify-between text-xs"
                        >
                          <span className="font-semibold text-white truncate">{rp.pseudo}</span>
                          <span className="text-sky-300 font-mono-tabular shrink-0">
                            {rp.mode} · {Math.round(rp.speed * 3.6)} km/h
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="pt-2 border-t border-white/10 space-y-2">
                    <div className="text-xs font-semibold text-slate-300">
                      Radio de la station (Chat)
                    </div>
                    <div className="max-h-28 overflow-y-auto space-y-1 bg-black/30 rounded-lg p-2.5 text-xs">
                      {chatMessages.length === 0 ? (
                        <div className="text-slate-500 italic">
                          Aucun message pour l’instant.
                        </div>
                      ) : (
                        chatMessages.map((m) => (
                          <div key={m.id} className="leading-snug">
                            <span className="font-bold text-amber-300 mr-1.5">{m.pseudo} :</span>
                            <span className="text-slate-200">{m.text}</span>
                          </div>
                        ))
                      )}
                    </div>
                    <form onSubmit={handleSubmitChat} className="flex gap-2">
                      <input
                        type="text"
                        value={chatDraft}
                        onChange={(e) => setChatDraft(e.target.value)}
                        maxLength={140}
                        placeholder="Envoyer un message aux riders…"
                        className="flex-1 bg-black/35 border border-white/15 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                      />
                      <button
                        type="submit"
                        disabled={mpStatus !== 'connected'}
                        className="px-3 py-1.5 rounded-lg bg-sky-400 hover:bg-sky-300 disabled:opacity-40 text-slate-950 font-bold text-xs flex items-center gap-1 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Envoyer</span>
                      </button>
                    </form>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Right Column: Live 3D Character Replica Viewport (Always constrained inside height on md+) */}
          <div className="hidden md:block min-h-0 h-full">
            <CharacterPreview3D
              skinConfig={skinConfig}
              equipment={equipment}
              atmosphere={atmosphere}
              snowIntensity={snowIntensity}
              suggestedMode={previewSuggestedMode}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
