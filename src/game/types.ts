export type GamePhase = 'title' | 'cinematic' | 'playing' | 'paused';

export type MovementMode = 'walk' | 'ski' | 'snowboard' | 'skates' | 'sled' | 'fatbike';

export type LiftId = 'gondola' | 'chairlift' | 'telepherique';

export type DockMode = 'full' | 'compact' | 'hidden';

export type PoseId = 'peace' | 'ski_pro' | 'wave' | 'celebrate';

export interface SessionPhoto {
  id: string;
  dataUrl: string;
  capturedAt: number;
  poseId: PoseId | null;
  locationName: string;
}

export type ReplayCameraMode = 'gopro' | 'freecam' | 'drone' | 'cinematic' | 'tv' | 'pov';

export interface ReplayFrame {
  t: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  mode: MovementMode;
  crouch: number;
  speed: number;
  trick: string;
  lean: number;
  bikeSteer: number;
}

export interface ReplayHudState {
  active: boolean;
  playing: boolean;
  cameraMode: ReplayCameraMode;
  speed: number;
  currentTime: number;
  duration: number;
  frameCount: number;
}

export type AtmospherePreset = 'morning' | 'afternoon' | 'dusk';

export type SnowWeatherPreset = 'clear' | 'light' | 'snow' | 'blizzard';

export type SeasonalEventMode =
  | 'auto'
  | 'weekend_market'
  | 'night_fireworks'
  | 'both'
  | 'off';

export interface SeasonalEventSnapshot {
  mode: SeasonalEventMode;
  marketActive: boolean;
  fireworksActive: boolean;
  activeLabel: string;
  activeSubtitle: string;
  distanceToSquareM: number;
}

export type HeadgearStyle = 'helmet' | 'beanie' | 'santa';

export interface SkinConfig {
  jacketColor: string;
  accentColor: string;
  pantsColor: string;
  helmetColor: string;
  goggleColor: string;
  boardColor: string;
  headgear: HeadgearStyle;
}

export interface CharacterSkinPreset {
  id: string;
  name: string;
  tag: string;
  config: SkinConfig;
}

export type CameraMode = 'dynamic' | 'close' | 'panoramic' | 'firstperson';

export interface ZoneInfo {
  id: string;
  name: string;
  subtitle: string;
  isVillage: boolean;
  isPiste: boolean;
  surface: 'powder' | 'piste' | 'cobble' | 'ice' | 'wood';
}

export interface LandmarkDef {
  id: string;
  name: string;
  description: string;
  x: number;
  z: number;
  radius: number;
}

export interface CollectibleDef {
  id: number;
  x: number;
  z: number;
  heightOffset: number;
  label: string;
}

export interface SlalomGateDef {
  index: number;
  x: number;
  z: number;
  color: 'red' | 'blue';
  width: number;
}

export interface QuestDef {
  id: string;
  title: string;
  description: string;
  locationLabel: string;
  targetX: number;
  targetZ: number;
}

export interface QuestSnapshot {
  id: string;
  title: string;
  description: string;
  locationLabel: string;
  targetX: number;
  targetZ: number;
  completed: boolean;
}

export type AchievementCategory = 'ski' | 'luge' | 'patins' | 'exploration';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
  reward: string;
}

export type EquipmentCategory = 'ski' | 'snowboard' | 'skates';

export interface EquipmentModelDef {
  id: string;
  category: EquipmentCategory;
  name: string;
  tagline: string;
  speedMult: number;
  handlingMult: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  profileStyle: 'classic' | 'race' | 'freeride' | 'alpine';
}

export interface EquippedGear {
  skiId: string;
  snowboardId: string;
  skateId: string;
}

export type ChaletThemeKey =
  | 'santa'
  | 'bakery'
  | 'hotel'
  | 'skishop'
  | 'tavern'
  | 'library'
  | 'woodcraft'
  | 'skater'
  | 'observatory'
  | 'stable'
  | 'florist'
  | 'cozy'
  | 'cinema';

export type ChaletLightingMood = 'warm' | 'festive' | 'aurora' | 'candle';

export interface ChaletCustomization {
  theme: ChaletThemeKey;
  interiorColor: string;
  shutterColor: string;
  fabricColor: string;
  lightingMood: ChaletLightingMood;
}

export interface ChaletResidentRef {
  id: string;
  name: string;
  role: string;
}

export interface ChaletSummary {
  id: string;
  name: string;
  craftLabel: string;
  floors: 1 | 2 | 3 | 4;
  residentNpcs: ChaletResidentRef[];
  recommendedTheme: ChaletThemeKey;
  defaultCustomization: ChaletCustomization;
  currentCustomization: ChaletCustomization;
}

export interface MusicTrackDef {
  id: string;
  title: string;
  artist: string;
  url: string;
}

export interface MusicState {
  enabled: boolean;
  volume: number;
  trackIndex: number;
  isPlaying: boolean;
}

export type InteractivePropKind = 'door' | 'armoire' | 'bed' | 'film';

export interface InteractivePropHandle {
  id: string;
  label: string;
  kind: InteractivePropKind;
  worldX: number;
  worldY: number;
  worldZ: number;
  isOpen: boolean;
  disabled?: boolean;
  toggle: () => boolean;
  updateAnim?: (dt: number) => void;
}

export interface NearbyPropPrompt {
  id: string;
  label: string;
  kind: InteractivePropKind;
  isOpen: boolean;
}

export interface ObstacleBox {
  x: number;
  z: number;
  halfW: number;
  halfD: number;
  height: number;
}

export interface ObstacleCircle {
  x: number;
  z: number;
  radius: number;
  height: number;
}

export interface OrientedObstacleBox {
  x: number;
  z: number;
  cos: number;
  sin: number;
  halfW: number;
  halfD: number;
  minY: number;
  maxY: number;
  disabled?: boolean;
}

export interface WalkablePlatform {
  x: number;
  z: number;
  baseY: number;
  cos: number;
  sin: number;
  deckMinX: number;
  deckMaxX: number;
  deckMinZ: number;
  deckMaxZ: number;
  deckHeight: number;
  rampMinX: number;
  rampMaxX: number;
  rampStartZ: number;
  rampEndZ: number;
  rampStartHeight?: number;
  isInteriorFloor?: boolean;
  isBasementFloor?: boolean;
}

export interface InteriorZone {
  id: string;
  name: string;
  x: number;
  z: number;
  cos: number;
  sin: number;
  halfW: number;
  halfD: number;
}

export interface NpcDialogueTopic {
  label: string;
  reply: string;
}

export type NpcActivity =
  | 'stand'
  | 'walk'
  | 'ski'
  | 'snowboard'
  | 'skate'
  | 'cook'
  | 'snowclear';

export interface NpcDef {
  id: string;
  name: string;
  role: string;
  x: number;
  z: number;
  yaw: number;
  coatColor: number;
  hatColor: number;
  scarfColor: number;
  patrolRadius: number;
  activity?: NpcActivity;
  baseYOffset?: number;
  routeSlopeZ?: [number, number];
  hasCamera?: boolean;
  lines: string[];
  topics: NpcDialogueTopic[];
}

export interface ActiveDialogue {
  npcId: string;
  npcName: string;
  npcRole: string;
  line: string;
  lineIndex: number;
  totalLines: number;
  topics: NpcDialogueTopic[];
  canDrinkHotChocolate?: boolean;
  hotChocolateTaken?: boolean;
}

export interface RemotePlayerState {
  id: string;
  pseudo: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  mode: MovementMode;
  crouch: number;
  speed: number;
  trick: string;
  onLiftId: LiftId | null;
  skin: SkinConfig;
  equipment?: EquippedGear;
  updatedAt: number;
}

export interface ChatMessage {
  id: string;
  pseudo: string;
  text: string;
  ts: number;
}

export interface AccountProfile {
  pseudo: string;
  skin: SkinConfig;
  equipment: EquippedGear;
  chaletCustomizations: Record<string, ChaletCustomization>;
  atmosphere: AtmospherePreset;
  snowWeather: SnowWeatherPreset;
  snowIntensity: number;
  auroraEnabled: boolean;
  autoDayNight: boolean;
  seasonalEventMode?: SeasonalEventMode;
  collectedBadges: number[];
  discoveredLandmarks: string[];
  completedQuests: string[];
  unlockedAchievements: string[];
  bestSlalomSec: number | null;
  bestSledSec: number | null;
  hotChocolatesShared: number;
  sleepCount: number;
  doorsOpened: number;
  tricksLanded: number;
  updatedAt: number;
}

export interface GameHudSnapshot {
  movementMode: MovementMode;
  cameraMode: CameraMode;
  speedKmh: number;
  altitudeM: number;
  zoneName: string;
  zoneSubtitle: string;
  insideBuilding: string | null;
  activeChaletId: string | null;
  isVillage: boolean;
  isAirborne: boolean;
  airTrickLabel: string;
  onLiftId: LiftId | null;
  liftDirection: 'up' | 'down' | null;
  liftProgress: number;
  nearLiftId: LiftId | null;
  nearLiftName: string | null;
  nearLiftDirection: 'up' | 'down' | null;
  nearbyProp: NearbyPropPrompt | null;
  nearbyNpcName: string | null;
  activeDialogue: ActiveDialogue | null;
  badgesCollected: number;
  totalBadges: number;
  collectedBadgeIds: number[];
  landmarksDiscovered: number;
  totalLandmarks: number;
  discoveredLandmarkIds: string[];
  recentDiscovery: string | null;
  unlockedAchievements: string[];
  recentAchievement: { id: string; title: string; reward: string } | null;
  slalomActive: boolean;
  slalomGateIndex: number;
  slalomTotalGates: number;
  slalomTimeSec: number;
  bestSlalomSec: number | null;
  slalomFinishedMessage: string | null;
  sledRunActive: boolean;
  sledGateIndex: number;
  sledTotalGates: number;
  sledTimeSec: number;
  bestSledSec: number | null;
  sledFinishedMessage: string | null;
  quests: QuestSnapshot[];
  activeQuest: QuestSnapshot | null;
  activeQuestDistanceM: number;
  activeQuestBearingRad: number;
  cinematicCaption: string;
  compassAngleRad: number;
  villageBearingRad: number;
  summitBearingRad: number;
  liftBearingRad: number;
  playerX: number;
  playerY: number;
  playerZ: number;
  hotChocolatesShared: number;
  sleepCount: number;
  doorsOpened: number;
  tricksLanded: number;
  sleepingProgress: number;
  dayTimeProgress: number;
  autoDayNight: boolean;
  atmosphere: AtmospherePreset;
  seasonalEvent: SeasonalEventSnapshot;
  nearPhotographer: boolean;
  activePose: PoseId | null;
  photoCount: number;
  nearCinemaFilmTitle: string | null;
  replay: ReplayHudState;
  nearOlympicLuge: boolean;
}
