import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ACHIEVEMENTS } from './achievements';
import { AlpineAudioEngine } from './audio';
import { CHALET_BLUEPRINTS, getDefaultChaletCustomization } from './chalets';
import { DEFAULT_EQUIPPED_GEAR, getEquipmentModel } from './equipment';
import { applySkierEquipment, applySkierSkin, createSkierRig, SkierRig } from './models';
import { DEFAULT_SKIN_CONFIG } from './skins';
import {
  CHAIRLIFT_BOTTOM,
  CHAIRLIFT_TOP,
  CINEMA_POS,
  COLLECTIBLES,
  getBluePisteX,
  getLiftCircuitPose,
  getOlympicLugeSample,
  getPowderBowlX,
  getRedPisteX,
  getSouthPisteX,
  getTerrainHeight,
  getWalkableGroundHeight,
  getWalkableGroundNormal,
  getZoneInfo,
  GONDOLA_BOTTOM,
  GONDOLA_TOP,
  INTERIOR_ZONES,
  LANDMARKS,
  OLYMPIC_LUGE_FINISH,
  OLYMPIC_LUGE_START,
  PHOTOGRAPHER_POS,
  QUESTS,
  SLALOM_FINISH,
  SLALOM_GATES,
  SLALOM_START,
  SLED_FINISH,
  SLED_GATES,
  SLED_START,
  SUMMIT_CAMP_POS,
  SUMMIT_SPAWN,
  TELEPHERIQUE_BOTTOM,
  TELEPHERIQUE_TOP,
  VILLAGE_CENTER,
  VILLAGE_SPAWN,
  WORLD_PLAYABLE_CENTER_Z,
  WORLD_PLAYABLE_RADIUS,
} from './terrain';
import { createProceduralTextures, ProceduralTextures } from './textures';
import {
  AccountProfile,
  ActiveDialogue,
  AtmospherePreset,
  CameraMode,
  ChaletCustomization,
  ChaletSummary,
  EquippedGear,
  GameHudSnapshot,
  GamePhase,
  InteractivePropHandle,
  LiftId,
  MovementMode,
  MusicState,
  PoseId,
  QuestSnapshot,
  RemotePlayerState,
  ReplayCameraMode,
  ReplayFrame,
  SeasonalEventMode,
  SessionPhoto,
  SkinConfig,
  SnowWeatherPreset,
} from './types';
import { AnimatedChair, AnimatedNpc, buildAlpineWorld, WorldHandles } from './worldBuilder';

// Pre-allocated math helpers at module scope (Zero GC in render loop)
const _normal = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _slopeAccel = new THREE.Vector3();
const _camTargetPos = new THREE.Vector3();
const _camLookAt = new THREE.Vector3();
const _liftPos = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _skyZenith = new THREE.Color();
const _skyHorizon = new THREE.Color();
const _fogCol = new THREE.Color();
const _sunCol = new THREE.Color();
const _hemiSky = new THREE.Color();
const _hemiGnd = new THREE.Color();
const _sunDirTmp = new THREE.Vector3();

const CINEMATIC_DURATION = 11.5;
const LIFT_LOOP_SPEED = 0.0052;
const TELEPHERIQUE_SPEED = 0.011;
const DAY_NIGHT_CYCLE_SECONDS = 190;
const MAX_REPLAY_FRAMES = 600;
const REPLAY_SAMPLE_INTERVAL = 1 / 15;

interface RemotePlayerEntry {
  rig: SkierRig;
  labelSprite: THREE.Sprite;
  labelTex: THREE.CanvasTexture;
  targetX: number;
  targetY: number;
  targetZ: number;
  targetYaw: number;
  currX: number;
  currY: number;
  currZ: number;
  currYaw: number;
  state: RemotePlayerState;
  lastPseudo: string;
  lastSkinKey: string;
  lastEquipmentKey: string;
}

function makeNameplateSprite(pseudo: string): { sprite: THREE.Sprite; tex: THREE.CanvasTexture } {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = 'rgba(13, 25, 43, 0.85)';
  ctx.beginPath();
  ctx.roundRect(8, 10, 240, 44, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 24px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(pseudo.slice(0, 16), 128, 33);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.1, 0.52, 1);
  sprite.position.set(0, 2.38, 0);
  return { sprite, tex };
}

interface AtmosphereConfig {
  zenith: THREE.Color;
  horizon: THREE.Color;
  fogColor: THREE.Color;
  fogDensity: number;
  sunColor: THREE.Color;
  sunIntensity: number;
  sunDir: THREE.Vector3;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  villageLampIntensity: number;
  exposure: number;
}

const ATMOSPHERES: Record<AtmospherePreset, AtmosphereConfig> = {
  morning: {
    zenith: new THREE.Color(0x2867a8),
    horizon: new THREE.Color(0xcce4f8),
    fogColor: new THREE.Color(0xcce4f8),
    fogDensity: 0.0014,
    sunColor: new THREE.Color(0xfff4e0),
    sunIntensity: 2.3,
    sunDir: new THREE.Vector3(75, 85, 55),
    hemiSky: new THREE.Color(0xa6d1fa),
    hemiGround: new THREE.Color(0x88a4c4),
    hemiIntensity: 1.05,
    villageLampIntensity: 10,
    exposure: 1.08,
  },
  afternoon: {
    zenith: new THREE.Color(0x1e4c8a),
    horizon: new THREE.Color(0xe6d7ca),
    fogColor: new THREE.Color(0xdde4ee),
    fogDensity: 0.0013,
    sunColor: new THREE.Color(0xffe1b5),
    sunIntensity: 2.45,
    sunDir: new THREE.Vector3(90, 62, 70),
    hemiSky: new THREE.Color(0x9bc4f2),
    hemiGround: new THREE.Color(0x7c8ea8),
    hemiIntensity: 0.95,
    villageLampIntensity: 22,
    exposure: 1.1,
  },
  dusk: {
    zenith: new THREE.Color(0x0d1733),
    horizon: new THREE.Color(0xb86f72),
    fogColor: new THREE.Color(0x6d5d7a),
    fogDensity: 0.00155,
    sunColor: new THREE.Color(0xff9f66),
    sunIntensity: 1.45,
    sunDir: new THREE.Vector3(-95, 30, 65),
    hemiSky: new THREE.Color(0x52699c),
    hemiGround: new THREE.Color(0x3a435c),
    hemiIntensity: 0.85,
    villageLampIntensity: 42,
    exposure: 1.04,
  },
};

interface ParticleSlot {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  maxAge: number;
}

export class AlpineGameEngine {
  private container: HTMLElement;
  private onHudUpdate: (snapshot: GameHudSnapshot) => void;
  private onContextLostChange: (lost: boolean) => void;
  private onCinematicComplete: () => void;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;
  private textures: ProceduralTextures;
  private world: WorldHandles;
  private skier: SkierRig;
  private audio = new AlpineAudioEngine();

  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private skyMat: THREE.ShaderMaterial;
  private auroraMat: THREE.ShaderMaterial;
  private auroraMesh: THREE.Mesh;
  private auroraEnabled = true;
  private auroraOpacity = 0;
  private envRT: THREE.WebGLRenderTarget;

  private phase: GamePhase = 'title';
  private movementMode: MovementMode = 'walk';
  private atmosphere: AtmospherePreset = 'afternoon';
  private snowWeather: SnowWeatherPreset = 'light';
  private snowIntensity = 0.28;
  private skinConfig: SkinConfig = { ...DEFAULT_SKIN_CONFIG };
  private equippedGear: EquippedGear = { ...DEFAULT_EQUIPPED_GEAR };
  private chaletCustomizations: Record<string, ChaletCustomization> = {};
  private cameraMode: CameraMode = 'dynamic';

  // Opening intro flyover spline
  private cinematicElapsed = 0;
  private cinematicPosCurve: THREE.CatmullRomCurve3;
  private cinematicLookCurve: THREE.CatmullRomCurve3;

  // Player simulation state (starts in Christmas Village)
  private px = VILLAGE_SPAWN.x;
  private py = getTerrainHeight(VILLAGE_SPAWN.x, VILLAGE_SPAWN.z);
  private pz = VILLAGE_SPAWN.z;
  private vx = 0;
  private vy = 0;
  private vz = 0;
  private yaw = VILLAGE_SPAWN.yaw;
  private walkStridePhase = 0;
  private skateStridePhase = 0;
  private edgeLean = 0;
  private crouch = 0;
  private isGrounded = true;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private airTime = 0;
  private airSpinRad = 0;
  private airFlipRad = 0;
  private airGrabHeld = false;
  private airGrabLabel = '';
  private flatTrickType: 'none' | 'butter' | 'arabesque' | 'pirouette' = 'none';
  private flatTrickTimer = 0;
  private flatTrickSpin = 0;
  private nextSkateFlatTrick: 'arabesque' | 'pirouette' = 'arabesque';
  private trickLabel = '';
  private trickBannerTimer = 0;
  private liftImpactCooldown = 0;

  // Interior, NPC, Interactive Props, Sleep & Evening Hot Chocolate state
  private insideBuilding: string | null = null;
  private nearbyNpc: AnimatedNpc | null = null;
  private nearbyProp: InteractivePropHandle | null = null;
  private activeDialogue: ActiveDialogue | null = null;
  private npcLineIndex = new Map<string, number>();
  private hotChocolatesShared = 0;
  private playerCocoaTimer = 0;
  private sleepingTimer = 0;
  private sleepCount = 0;
  private doorsOpened = 0;
  private tricksLanded = 0;
  private footstepAccum = 0;

  // Automatic Day / Night Cycle state
  private autoDayNight = true;
  private dayTimeProgress = 0.46;

  // Dual Two-Way Lift riding state
  private onLiftId: LiftId | null = null;
  private liftDirection: 'up' | 'down' = 'up';
  private ridingVehicle: AnimatedChair | null = null;
  private liftProgress = 0;
  private liftLookOffset = 0;
  private liftPitchOffset = -0.14;
  private teleDirs: [number, number] = [1, 1];

  // Fat Bike & Olympic Luge state
  private bikeSteer = 0;
  private bikeWheelAngle = 0;
  private bikePedalPhase = 0;
  private nearOlympicLuge = false;
  private olympicBankRoll = 0;

  // Photographer NPC, Poses & Session Photos
  private nearPhotographer = false;
  private activePose: PoseId | null = null;
  private poseTimer = 0;
  private pendingPhotoCapture: { poseId: PoseId | null } | null = null;
  private photoCaptureDelay = 0;
  private flashDecay = 0;
  private sessionPhotos: SessionPhoto[] = [];
  private captureCanvas: HTMLCanvasElement | null = null;

  // Replay Recorder & 6-Camera Player
  private replayBuffer: ReplayFrame[] = [];
  private replaySampleAccum = 0;
  private replayClock = 0;
  private replayActive = false;
  private replayPlaying = false;
  private replayCameraMode: ReplayCameraMode = 'gopro';
  private replaySpeed = 1;
  private replayTime = 0;
  private replaySavedState: {
    px: number;
    py: number;
    pz: number;
    yaw: number;
    mode: MovementMode;
    cameraMode: CameraMode;
  } | null = null;
  private freecamPos = new THREE.Vector3();
  private freecamYaw = 0;
  private freecamPitch = -0.15;
  private tvCamPos = new THREE.Vector3();
  private tvAnchorDist = 999;

  // Reusable HUD snapshot caches (zero GC)
  private questSnapshotsCache: QuestSnapshot[] = QUESTS.map((q) => ({ ...q, completed: false }));
  private collectedBadgeIdsCache: number[] = [];
  private lastBadgeCacheSize = -1;
  private discoveredLandmarkIdsCache: string[] = [];
  private lastLandmarkCacheSize = -1;
  private unlockedAchievementIdsCache: string[] = [];
  private lastAchievementCacheSize = -1;

  // Camera & Mouse Orbit / POV state
  private camPos = new THREE.Vector3(VILLAGE_SPAWN.x, 22, VILLAGE_SPAWN.z - 14);
  private camLook = new THREE.Vector3(VILLAGE_CENTER.x, 15, VILLAGE_CENTER.z);
  private camYawOffset = 0;
  private camPitchOffset = 0;
  private fpPitch = -0.05;
  private prevThirdPersonCamMode: CameraMode = 'dynamic';
  private camZoomOffset = 0;
  private camShake = 0;
  private camBank = 0;
  private titleTime = 0;
  private isPointerDragging = false;
  private dragPointerId: number | null = null;
  private lastPointerX = 0;
  private lastPointerY = 0;

  // Progression, Quests & Achievements state
  private collectedBadges = new Set<number>();
  private discoveredLandmarks = new Set<string>();
  private completedQuests = new Set<string>();
  private unlockedAchievements = new Set<string>();
  private recentDiscovery: string | null = null;
  private recentDiscoveryTimer = 0;
  private recentAchievement: { id: string; title: string; reward: string } | null = null;
  private recentAchievementTimer = 0;

  // Multiplayer Remote Players
  private remotePlayerRigs = new Map<string, RemotePlayerEntry>();

  // Slalom challenge state
  private slalomActive = false;
  private slalomGateIndex = 0;
  private slalomTimeSec = 0;
  private bestSlalomSec: number | null = null;
  private slalomFinishedMessage: string | null = null;
  private slalomFinishTimer = 0;

  // Secondary-slope Sledding run state
  private sledRunActive = false;
  private sledGateIndex = 0;
  private sledTimeSec = 0;
  private bestSledSec: number | null = null;
  private sledFinishedMessage: string | null = null;
  private sledFinishTimer = 0;

  // Input state
  private heldKeys = new Set<string>();

  // Pooled snow spray + ambient snowfall + smoke
  private sprayCount = 160;
  private spraySlots: ParticleSlot[] = [];
  private sprayGeo: THREE.BufferGeometry;
  private sprayPositions: Float32Array;
  private sprayMat: THREE.PointsMaterial;

  private snowFlakeCount = 1200;
  private snowPositions: Float32Array;
  private snowGeo: THREE.BufferGeometry;
  private snowMat: THREE.PointsMaterial;

  private smokeCount = 42;
  private smokeSlots: ParticleSlot[] = [];
  private smokeGeo: THREE.BufferGeometry;
  private smokePositions: Float32Array;
  private smokeMat: THREE.PointsMaterial;

  // Carve track ring buffer
  private trackMax = 240;
  private trackCursor = 0;
  private trackTimer = 0;
  private trackInst: THREE.InstancedMesh;
  private trackMat: THREE.MeshBasicMaterial;

  private frameId = 0;
  private lastTimeMs = 0;
  private hudAccum = 0;
  private disposed = false;

  constructor(
    container: HTMLElement,
    onHudUpdate: (snapshot: GameHudSnapshot) => void,
    onContextLostChange: (lost: boolean) => void,
    onCinematicComplete: () => void = () => {}
  ) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.onContextLostChange = onContextLostChange;
    this.onCinematicComplete = onCinematicComplete;

    this.cinematicPosCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(76, 222, -435),
      new THREE.Vector3(46, 152, -165),
      new THREE.Vector3(-56, 76, 85),
      new THREE.Vector3(-48, 36, 315),
      new THREE.Vector3(38, 28, 355),
      new THREE.Vector3(VILLAGE_SPAWN.x, this.py + 5.2, VILLAGE_SPAWN.z - 10),
    ]);
    this.cinematicLookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(52, 168, -260),
      new THREE.Vector3(12, 95, -40),
      new THREE.Vector3(-35, 32, 235),
      new THREE.Vector3(-12, 18, 320),
      new THREE.Vector3(0, 16, 305),
      new THREE.Vector3(VILLAGE_CENTER.x, 15, VILLAGE_CENTER.z),
    ]);

    this.isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = ATMOSPHERES.afternoon.exposure;
    renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    renderer.shadowMap.enabled = !this.isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(
      container.clientWidth || window.innerWidth,
      container.clientHeight || window.innerHeight
    );
    container.appendChild(renderer.domElement);
    this.renderer = renderer;

    renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored);
    renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
    renderer.domElement.addEventListener('pointermove', this.handlePointerMove);
    renderer.domElement.addEventListener('pointerup', this.handlePointerUp);
    renderer.domElement.addEventListener('pointercancel', this.handlePointerUp);
    renderer.domElement.addEventListener('wheel', this.handleWheel, { passive: false });
    renderer.domElement.addEventListener('dblclick', this.handleDoubleClick);
    renderer.domElement.addEventListener('contextmenu', this.handleContextMenu);

    const scene = new THREE.Scene();
    this.scene = scene;

    const aspect =
      (container.clientWidth || window.innerWidth) /
      (container.clientHeight || window.innerHeight);
    const camera = new THREE.PerspectiveCamera(62, aspect, 0.2, 1900);
    this.camera = camera;

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    this.envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = this.envRT.texture;
    pmremGenerator.dispose();

    const atm = ATMOSPHERES[this.atmosphere];
    scene.fog = new THREE.FogExp2(atm.fogColor.getHex(), atm.fogDensity);
    scene.background = atm.horizon.clone();

    const skyGeo = new THREE.SphereGeometry(1500, 24, 16);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: atm.zenith.clone() },
        bottomColor: { value: atm.horizon.clone() },
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 bottomColor;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition).y;
          float t = pow(max(h, 0.0), 0.55);
          gl_FragColor = vec4(mix(bottomColor, topColor, t), 1.0);
        }
      `,
    });
    this.skyMat = skyMat;
    scene.add(new THREE.Mesh(skyGeo, skyMat));

    // Evening Aurora Borealis Sky Curtain (shimmers overhead at Dusk / Crépuscule)
    const auroraGeo = new THREE.CylinderGeometry(
      880,
      960,
      360,
      72,
      20,
      true,
      Math.PI * 0.48,
      Math.PI * 1.12
    );
    const auroraMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
      },
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 p = position;
          float wave = sin(uv.x * 16.0 + uTime * 0.45) * 32.0 + cos(uv.x * 9.0 - uTime * 0.3) * 18.0;
          p.x += wave * (1.0 - uv.y * 0.3);
          p.z += cos(uv.x * 12.0 + uTime * 0.35) * 24.0;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          float vertFade = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.45, vUv.y);
          float edgeFade = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
          float ribbon1 = sin(vUv.x * 26.0 + uTime * 0.75 + sin(vUv.y * 5.0 + uTime * 0.4)) * 0.5 + 0.5;
          float ribbon2 = cos(vUv.x * 42.0 - uTime * 0.55) * 0.5 + 0.5;
          float streaks = pow(ribbon1 * 0.65 + ribbon2 * 0.35, 1.8);
          vec3 emerald = vec3(0.14, 0.96, 0.55);
          vec3 cyan = vec3(0.16, 0.82, 0.95);
          vec3 violet = vec3(0.66, 0.33, 0.96);
          vec3 col = mix(emerald, cyan, smoothstep(0.25, 0.65, vUv.y));
          col = mix(col, violet, smoothstep(0.55, 0.95, vUv.y));
          float alpha = vertFade * edgeFade * (0.25 + streaks * 0.75) * uOpacity;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    this.auroraMat = auroraMat;
    this.auroraMesh = new THREE.Mesh(auroraGeo, auroraMat);
    this.auroraMesh.position.set(0, 390, 120);
    this.auroraMesh.visible = false;
    this.auroraMesh.frustumCulled = false;
    scene.add(this.auroraMesh);

    const hemi = new THREE.HemisphereLight(atm.hemiSky, atm.hemiGround, atm.hemiIntensity);
    scene.add(hemi);
    this.hemiLight = hemi;

    const sun = new THREE.DirectionalLight(atm.sunColor, atm.sunIntensity);
    sun.position.copy(atm.sunDir);
    sun.castShadow = !this.isSoftwareGl;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 360;
    const d = 105;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.03;
    scene.add(sun);
    scene.add(sun.target);
    this.sunLight = sun;

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextures(maxAniso);
    this.world = buildAlpineWorld(scene, this.textures, this.isSoftwareGl);
    this.skier = createSkierRig(this.textures, this.isSoftwareGl);
    applySkierSkin(this.skier, this.skinConfig);
    applySkierEquipment(this.skier, this.equippedGear);
    this.skier.root.position.set(this.px, this.py, this.pz);
    this.applyGearVisibility();
    scene.add(this.skier.root);

    // Snow spray pool
    this.sprayPositions = new Float32Array(this.sprayCount * 3);
    for (let i = 0; i < this.sprayCount; i++) {
      this.spraySlots.push({
        active: false,
        x: 0,
        y: -999,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        age: 0,
        maxAge: 0.5,
      });
      this.sprayPositions[i * 3 + 1] = -999;
    }
    this.sprayGeo = new THREE.BufferGeometry();
    this.sprayGeo.setAttribute('position', new THREE.BufferAttribute(this.sprayPositions, 3));
    this.sprayMat = new THREE.PointsMaterial({
      size: 1.05,
      map: this.textures.particleSoft,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
      color: 0xffffff,
    });
    const sprayPoints = new THREE.Points(this.sprayGeo, this.sprayMat);
    sprayPoints.frustumCulled = false;
    scene.add(sprayPoints);

    // Configurable Ambient Snowfall Pool (0 to 1200 active flakes)
    this.snowPositions = new Float32Array(this.snowFlakeCount * 3);
    for (let i = 0; i < this.snowFlakeCount; i++) {
      this.snowPositions[i * 3] = this.px + (Math.random() - 0.5) * 90;
      this.snowPositions[i * 3 + 1] = this.py + Math.random() * 38;
      this.snowPositions[i * 3 + 2] = this.pz + (Math.random() - 0.5) * 90;
    }
    this.snowGeo = new THREE.BufferGeometry();
    this.snowGeo.setAttribute('position', new THREE.BufferAttribute(this.snowPositions, 3));
    this.snowGeo.setDrawRange(0, Math.round(this.snowFlakeCount * this.snowIntensity));
    this.snowMat = new THREE.PointsMaterial({
      size: 0.42,
      map: this.textures.particleSoft,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
      color: 0xf8fcff,
    });
    const snowPoints = new THREE.Points(this.snowGeo, this.snowMat);
    snowPoints.frustumCulled = false;
    scene.add(snowPoints);

    // Chimney smoke
    this.smokePositions = new Float32Array(this.smokeCount * 3);
    for (let i = 0; i < this.smokeCount; i++) {
      this.smokeSlots.push({
        active: false,
        x: 0,
        y: -999,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        age: 0,
        maxAge: 3.5,
      });
      this.smokePositions[i * 3 + 1] = -999;
    }
    this.smokeGeo = new THREE.BufferGeometry();
    this.smokeGeo.setAttribute('position', new THREE.BufferAttribute(this.smokePositions, 3));
    this.smokeMat = new THREE.PointsMaterial({
      size: 2.6,
      map: this.textures.particleSoft,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
      color: 0xe2e8f0,
    });
    const smokePoints = new THREE.Points(this.smokeGeo, this.smokeMat);
    smokePoints.frustumCulled = false;
    scene.add(smokePoints);

    // Carve tracks
    const trackGeo = new THREE.PlaneGeometry(0.24, 1.35);
    trackGeo.rotateX(-Math.PI / 2);
    this.trackMat = new THREE.MeshBasicMaterial({
      color: 0xb7cde6,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    this.trackInst = new THREE.InstancedMesh(trackGeo, this.trackMat, this.trackMax);
    this.trackInst.frustumCulled = false;
    _dummy.position.set(0, -999, 0);
    _dummy.updateMatrix();
    for (let i = 0; i < this.trackMax; i++) {
      this.trackInst.setMatrixAt(i, _dummy.matrix);
    }
    this.trackInst.instanceMatrix.needsUpdate = true;
    scene.add(this.trackInst);

    if (!this.isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);

    this.lastTimeMs = performance.now();
    this.tick();
  }

  private applyGearVisibility(): void {
    const mode = this.movementMode;
    const isSki = mode === 'ski';
    const isBoard = mode === 'snowboard';
    const isSkates = mode === 'skates';
    const isSled = mode === 'sled';
    const isFatBike = mode === 'fatbike';
    this.skier.skisGroup.visible = isSki;
    this.skier.leftPole.visible = isSki;
    this.skier.rightPole.visible = isSki;
    this.skier.snowboardGroup.visible = isBoard;
    this.skier.sledGroup.visible = isSled;
    this.skier.fatBikeGroup.visible = isFatBike;
    this.skier.leftSkate.visible = isSkates;
    this.skier.rightSkate.visible = isSkates;
  }

  public startIntroCinematic(): void {
    this.cinematicElapsed = 0;
    this.setPhase('cinematic');
  }

  public skipCinematic(): void {
    if (this.phase !== 'cinematic') return;
    this.setPhase('playing');
    this.onCinematicComplete();
  }

  public setPhase(phase: GamePhase): void {
    this.phase = phase;
    this.renderer.domElement.style.cursor =
      phase === 'playing'
        ? this.cameraMode === 'firstperson'
          ? 'crosshair'
          : 'grab'
        : 'default';
    if (phase === 'cinematic') {
      this.audio.unlock();
      this.cinematicElapsed = 0;
      this.emitHud();
    } else if (phase === 'playing') {
      this.audio.unlock();
      if (this.titleTime > 0) {
        this.camPos.set(
          this.px - Math.sin(this.yaw) * 8.5,
          this.py + 4.4,
          this.pz - Math.cos(this.yaw) * 8.5
        );
        this.titleTime = 0;
      }
      this.emitHud();
    } else {
      this.heldKeys.clear();
      this.isPointerDragging = false;
      this.dragPointerId = null;
      if (document.pointerLockElement === this.renderer.domElement) {
        try {
          document.exitPointerLock?.();
        } catch {
          // Ignore
        }
      }
      this.audio.updateSkiLoop(0, 0, false, false, true);
    }
  }

  public setMovementMode(mode: MovementMode): void {
    if (this.movementMode === mode) return;
    this.movementMode = mode;
    this.applyGearVisibility();
    this.edgeLean = 0;
    this.crouch = 0;
    this.bikeSteer = 0;
    this.bikePedalPhase = 0;
    this.airFlipRad = 0;
    this.airSpinRad = 0;
    this.airGrabHeld = false;
    this.airGrabLabel = '';
    this.flatTrickType = 'none';
    this.flatTrickTimer = 0;
    this.flatTrickSpin = 0;
    this.skier.leftLeg.rotation.set(0, 0, 0);
    this.skier.rightLeg.rotation.set(0, 0, 0);
    this.skier.leftLeg.position.set(-0.18, 0.86, 0);
    this.skier.rightLeg.position.set(0.18, 0.86, 0);
    this.skier.leftArm.rotation.set(0, 0, 0);
    this.skier.rightArm.rotation.set(0, 0, 0);
    this.skier.leftSki.rotation.set(0, 0, 0);
    this.skier.rightSki.rotation.set(0, 0, 0);
    this.skier.fatBikeFrontFork.rotation.y = 0;
    this.skier.torso.position.set(0, 0.9, 0);
    this.skier.torso.rotation.set(0, 0, 0);
    this.skier.head.rotation.set(0, 0, 0);
    this.skier.bodyTilt.rotation.set(0, 0, 0);
    if (mode === 'walk') {
      this.vx *= 0.25;
      this.vz *= 0.25;
      this.slalomActive = false;
      this.sledRunActive = false;
    } else if (mode !== 'sled') {
      this.sledRunActive = false;
      if (mode === 'fatbike') this.slalomActive = false;
    } else {
      this.slalomActive = false;
    }
    this.audio.playGatePass();
    this.emitHud();
  }

  public toggleMovementMode(): void {
    if (this.onLiftId || this.replayActive) return;
    const order: MovementMode[] = ['walk', 'ski', 'snowboard', 'skates', 'sled', 'fatbike'];
    const next = order[(order.indexOf(this.movementMode) + 1) % order.length];
    this.setMovementMode(next);
  }

  public setAutoDayNight(enabled: boolean): void {
    this.autoDayNight = enabled;
    this.emitHud();
  }

  public setAtmosphere(preset: AtmospherePreset): void {
    this.atmosphere = preset;
    this.dayTimeProgress =
      preset === 'morning' ? 0.16 : preset === 'afternoon' ? 0.48 : 0.84;
    this.applyAtmosphereVisuals(ATMOSPHERES[preset]);
    this.emitHud();
  }

  private applyAtmosphereVisuals(
    atm: {
      zenith: THREE.Color;
      horizon: THREE.Color;
      fogColor: THREE.Color;
      fogDensity: number;
      sunColor: THREE.Color;
      sunIntensity: number;
      sunDir: THREE.Vector3;
      hemiSky: THREE.Color;
      hemiGround: THREE.Color;
      hemiIntensity: number;
      villageLampIntensity: number;
      exposure: number;
    }
  ): void {
    this.skyMat.uniforms.topColor.value.copy(atm.zenith);
    this.skyMat.uniforms.bottomColor.value.copy(atm.horizon);
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.copy(atm.horizon);
    } else {
      this.scene.background = atm.horizon.clone();
    }
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.copy(atm.fogColor);
      this.scene.fog.density = atm.fogDensity + this.snowIntensity * 0.0014;
    } else {
      this.scene.fog = new THREE.FogExp2(
        atm.fogColor.getHex(),
        atm.fogDensity + this.snowIntensity * 0.0014
      );
    }
    this.sunLight.color.copy(atm.sunColor);
    this.sunLight.intensity = atm.sunIntensity;
    this.hemiLight.color.copy(atm.hemiSky);
    this.hemiLight.groundColor.copy(atm.hemiGround);
    this.hemiLight.intensity = atm.hemiIntensity;
    this.renderer.toneMappingExposure = atm.exposure;
    for (const pl of this.world.villagePointLights) {
      pl.intensity = atm.villageLampIntensity;
    }
  }

  private updateDayNightCycle(dt: number): void {
    if (this.autoDayNight && this.phase === 'playing' && this.sleepingTimer <= 0) {
      this.dayTimeProgress = (this.dayTimeProgress + dt / DAY_NIGHT_CYCLE_SECONDS) % 1;
    }

    const p = this.dayTimeProgress;
    const smooth = (edge0: number, edge1: number, x: number) => {
      const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
      return t * t * (3 - 2 * t);
    };

    let fromCfg = ATMOSPHERES.morning;
    let toCfg = ATMOSPHERES.afternoon;
    let alpha = 0;

    if (p < 0.34) {
      fromCfg = ATMOSPHERES.morning;
      toCfg = ATMOSPHERES.afternoon;
      alpha = smooth(0.24, 0.34, p);
      this.atmosphere = alpha > 0.55 ? 'afternoon' : 'morning';
    } else if (p < 0.7) {
      fromCfg = ATMOSPHERES.afternoon;
      toCfg = ATMOSPHERES.dusk;
      alpha = smooth(0.6, 0.7, p);
      this.atmosphere = alpha > 0.55 ? 'dusk' : 'afternoon';
    } else {
      fromCfg = ATMOSPHERES.dusk;
      toCfg = ATMOSPHERES.morning;
      alpha = smooth(0.9, 1.0, p);
      this.atmosphere = alpha > 0.55 ? 'morning' : 'dusk';
    }

    _skyZenith.copy(fromCfg.zenith).lerp(toCfg.zenith, alpha);
    _skyHorizon.copy(fromCfg.horizon).lerp(toCfg.horizon, alpha);
    _fogCol.copy(fromCfg.fogColor).lerp(toCfg.fogColor, alpha);
    _sunCol.copy(fromCfg.sunColor).lerp(toCfg.sunColor, alpha);
    _hemiSky.copy(fromCfg.hemiSky).lerp(toCfg.hemiSky, alpha);
    _hemiGnd.copy(fromCfg.hemiGround).lerp(toCfg.hemiGround, alpha);
    _sunDirTmp.copy(fromCfg.sunDir).lerp(toCfg.sunDir, alpha);

    this.applyAtmosphereVisuals({
      zenith: _skyZenith,
      horizon: _skyHorizon,
      fogColor: _fogCol,
      fogDensity: THREE.MathUtils.lerp(fromCfg.fogDensity, toCfg.fogDensity, alpha),
      sunColor: _sunCol,
      sunIntensity: THREE.MathUtils.lerp(fromCfg.sunIntensity, toCfg.sunIntensity, alpha),
      sunDir: _sunDirTmp,
      hemiSky: _hemiSky,
      hemiGround: _hemiGnd,
      hemiIntensity: THREE.MathUtils.lerp(fromCfg.hemiIntensity, toCfg.hemiIntensity, alpha),
      villageLampIntensity: THREE.MathUtils.lerp(
        fromCfg.villageLampIntensity,
        toCfg.villageLampIntensity,
        alpha
      ),
      exposure: THREE.MathUtils.lerp(fromCfg.exposure, toCfg.exposure, alpha),
    });

    this.sunLight.position.set(
      this.px + _sunDirTmp.x,
      this.py + _sunDirTmp.y,
      this.pz + _sunDirTmp.z
    );
    this.sunLight.target.position.set(this.px, this.py, this.pz);
    this.sunLight.target.updateMatrixWorld();
  }

  public setSnowWeather(preset: SnowWeatherPreset, customIntensity?: number): void {
    this.snowWeather = preset;
    const defaultByPreset: Record<SnowWeatherPreset, number> = {
      clear: 0,
      light: 0.28,
      snow: 0.65,
      blizzard: 1.0,
    };
    this.snowIntensity =
      customIntensity !== undefined
        ? THREE.MathUtils.clamp(customIntensity, 0, 1)
        : defaultByPreset[preset];
    const activeCount = Math.round(this.snowFlakeCount * this.snowIntensity);
    this.snowGeo.setDrawRange(0, activeCount);
    this.snowMat.opacity = 0.55 + this.snowIntensity * 0.35;
    this.snowMat.size = 0.36 + this.snowIntensity * 0.22;

    const atm = ATMOSPHERES[this.atmosphere];
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.density = atm.fogDensity + this.snowIntensity * 0.0014;
    }
  }

  public setAuroraEnabled(enabled: boolean): void {
    this.auroraEnabled = enabled;
  }

  public setSeasonalEventMode(mode: SeasonalEventMode): void {
    this.world.seasonalEvents.setMode(mode);
    this.emitHud();
  }

  public getSeasonalEventMode(): SeasonalEventMode {
    return this.world.seasonalEvents.getMode();
  }

  public triggerFireworkSalvo(): void {
    this.world.seasonalEvents.triggerSalvo(5);
    this.emitHud();
  }

  public setSkinConfig(skin: SkinConfig): void {
    this.skinConfig = { ...skin };
    applySkierSkin(this.skier, this.skinConfig);
  }

  public getSkinConfig(): SkinConfig {
    return { ...this.skinConfig };
  }

  public setEquippedGear(gear: EquippedGear): void {
    this.equippedGear = { ...gear };
    applySkierEquipment(this.skier, this.equippedGear);
    this.emitHud();
  }

  public getEquippedGear(): EquippedGear {
    return { ...this.equippedGear };
  }

  public getChaletSummaries(): ChaletSummary[] {
    const list: ChaletSummary[] = [];
    for (const id of this.world.chaletOrder) {
      const handle = this.world.chalets.get(id);
      if (!handle) continue;
      const bp = CHALET_BLUEPRINTS[id];
      list.push({
        id: handle.id,
        name: handle.name,
        craftLabel: handle.craftLabel,
        floors: bp?.floors ?? 2,
        residentNpcs: bp?.residentNpcs ?? [],
        recommendedTheme: bp?.recommendedTheme ?? handle.defaultCustomization.theme,
        defaultCustomization: { ...handle.defaultCustomization },
        currentCustomization: { ...handle.currentCustomization },
      });
    }
    return list;
  }

  public customizeChalet(id: string, customization: ChaletCustomization): void {
    const handle = this.world.chalets.get(id);
    if (!handle) return;
    const clean: ChaletCustomization = { ...customization };
    handle.applyCustomization(
      clean,
      (col) => this.world.orientedObstacleBoxes.push(col),
      (prop) => this.world.interactiveProps.push(prop)
    );
    this.chaletCustomizations[id] = clean;
    this.audio.playCabinetToggle(true);
    this.emitHud();
  }

  public resetChaletCustomization(id: string): void {
    this.customizeChalet(id, getDefaultChaletCustomization(id));
  }

  public getLocalPose(): {
    x: number;
    y: number;
    z: number;
    yaw: number;
    mode: MovementMode;
    crouch: number;
    speed: number;
    trick: string;
    onLiftId: LiftId | null;
  } {
    return {
      x: this.px,
      y: this.py,
      z: this.pz,
      yaw: this.yaw,
      mode: this.movementMode,
      crouch: this.crouch,
      speed: Math.hypot(this.vx, this.vz),
      trick: this.trickLabel,
      onLiftId: this.onLiftId,
    };
  }

  public exportProgressState(): Omit<AccountProfile, 'pseudo' | 'updatedAt'> {
    return {
      skin: { ...this.skinConfig },
      equipment: { ...this.equippedGear },
      chaletCustomizations: { ...this.chaletCustomizations },
      atmosphere: this.atmosphere,
      snowWeather: this.snowWeather,
      snowIntensity: this.snowIntensity,
      auroraEnabled: this.auroraEnabled,
      autoDayNight: this.autoDayNight,
      seasonalEventMode: this.world.seasonalEvents.getMode(),
      collectedBadges: Array.from(this.collectedBadges),
      discoveredLandmarks: Array.from(this.discoveredLandmarks),
      completedQuests: Array.from(this.completedQuests),
      unlockedAchievements: Array.from(this.unlockedAchievements),
      bestSlalomSec: this.bestSlalomSec,
      bestSledSec: this.bestSledSec,
      hotChocolatesShared: this.hotChocolatesShared,
      sleepCount: this.sleepCount,
      doorsOpened: this.doorsOpened,
      tricksLanded: this.tricksLanded,
    };
  }

  public importProgressState(profile: AccountProfile): void {
    this.setSkinConfig(profile.skin);
    this.setEquippedGear(profile.equipment ?? DEFAULT_EQUIPPED_GEAR);
    this.chaletCustomizations = {};
    const savedChalets = profile.chaletCustomizations ?? {};
    for (const id of this.world.chaletOrder) {
      const handle = this.world.chalets.get(id);
      if (!handle) continue;
      const custom = savedChalets[id]
        ? { ...savedChalets[id] }
        : getDefaultChaletCustomization(id);
      handle.applyCustomization(
        custom,
        (col) => this.world.orientedObstacleBoxes.push(col),
        (prop) => this.world.interactiveProps.push(prop)
      );
      if (savedChalets[id]) {
        this.chaletCustomizations[id] = custom;
      }
    }

    this.setSnowWeather(profile.snowWeather, profile.snowIntensity);
    this.setAuroraEnabled(profile.auroraEnabled);
    this.autoDayNight = profile.autoDayNight ?? true;
    this.setAtmosphere(profile.atmosphere);
    this.world.seasonalEvents.setMode(profile.seasonalEventMode ?? 'auto');

    this.collectedBadges = new Set(profile.collectedBadges || []);
    for (const b of COLLECTIBLES) {
      const mesh = this.world.badgeMeshes.get(b.id);
      if (mesh) {
        mesh.visible = !this.collectedBadges.has(b.id);
      }
    }
    this.discoveredLandmarks = new Set(profile.discoveredLandmarks || []);
    this.completedQuests = new Set(profile.completedQuests || []);
    this.unlockedAchievements = new Set(profile.unlockedAchievements || []);
    this.bestSlalomSec = profile.bestSlalomSec ?? null;
    this.bestSledSec = profile.bestSledSec ?? null;
    this.hotChocolatesShared = profile.hotChocolatesShared ?? 0;
    this.sleepCount = profile.sleepCount ?? 0;
    this.doorsOpened = profile.doorsOpened ?? 0;
    this.tricksLanded = profile.tricksLanded ?? 0;
    this.emitHud();
  }

  public setRemotePlayers(players: RemotePlayerState[]): void {
    const activeIds = new Set<string>();
    for (const p of players) {
      activeIds.add(p.id);
      let entry = this.remotePlayerRigs.get(p.id);
      const skinKey = JSON.stringify(p.skin);
      const equip = p.equipment ?? DEFAULT_EQUIPPED_GEAR;
      const equipKey = JSON.stringify(equip);
      if (!entry) {
        const rig = createSkierRig(this.textures, this.isSoftwareGl);
        applySkierSkin(rig, p.skin);
        applySkierEquipment(rig, equip);
        const { sprite, tex } = makeNameplateSprite(p.pseudo);
        rig.root.add(sprite);
        rig.root.position.set(p.x, p.y, p.z);
        rig.root.rotation.y = p.yaw;
        this.scene.add(rig.root);
        entry = {
          rig,
          labelSprite: sprite,
          labelTex: tex,
          targetX: p.x,
          targetY: p.y,
          targetZ: p.z,
          targetYaw: p.yaw,
          currX: p.x,
          currY: p.y,
          currZ: p.z,
          currYaw: p.yaw,
          state: p,
          lastPseudo: p.pseudo,
          lastSkinKey: skinKey,
          lastEquipmentKey: equipKey,
        };
        this.remotePlayerRigs.set(p.id, entry);
      } else {
        entry.targetX = p.x;
        entry.targetY = p.y;
        entry.targetZ = p.z;
        entry.targetYaw = p.yaw;
        entry.state = p;
        if (entry.lastSkinKey !== skinKey) {
          applySkierSkin(entry.rig, p.skin);
          entry.lastSkinKey = skinKey;
        }
        if (entry.lastEquipmentKey !== equipKey) {
          applySkierEquipment(entry.rig, equip);
          entry.lastEquipmentKey = equipKey;
        }
        if (entry.lastPseudo !== p.pseudo) {
          entry.rig.root.remove(entry.labelSprite);
          (entry.labelSprite.material as THREE.SpriteMaterial).dispose();
          entry.labelTex.dispose();
          const { sprite, tex } = makeNameplateSprite(p.pseudo);
          entry.rig.root.add(sprite);
          entry.labelSprite = sprite;
          entry.labelTex = tex;
          entry.lastPseudo = p.pseudo;
        }
      }
    }

    for (const [id, entry] of this.remotePlayerRigs.entries()) {
      if (!activeIds.has(id)) {
        this.scene.remove(entry.rig.root);
        (entry.labelSprite.material as THREE.SpriteMaterial).dispose();
        entry.labelTex.dispose();
        this.remotePlayerRigs.delete(id);
      }
    }
  }

  public setCameraMode(mode: CameraMode): void {
    if (mode !== 'firstperson') {
      this.prevThirdPersonCamMode = mode;
      if (document.pointerLockElement === this.renderer.domElement) {
        try {
          document.exitPointerLock?.();
        } catch {
          // Ignore
        }
      }
    } else {
      this.camYawOffset = 0;
      this.fpPitch = -0.05;
    }
    this.cameraMode = mode;
    if (this.phase === 'playing') {
      this.renderer.domElement.style.cursor = mode === 'firstperson' ? 'crosshair' : 'grab';
    }
    this.emitHud();
  }

  public toggleFirstPersonPov(): void {
    const next =
      this.cameraMode === 'firstperson' ? this.prevThirdPersonCamMode : 'firstperson';
    this.setCameraMode(next);
  }

  public setMuted(muted: boolean): void {
    this.audio.setMuted(muted);
  }

  public getMusicState(): MusicState {
    return this.audio.getMusicState();
  }

  public setMusicEnabled(enabled: boolean): void {
    this.audio.setMusicEnabled(enabled);
  }

  public setMusicVolume(volume: number): void {
    this.audio.setMusicVolume(volume);
  }

  public selectMusicTrack(index: number): void {
    this.audio.selectMusicTrack(index);
  }

  public nextMusicTrack(): void {
    this.audio.nextMusicTrack();
  }

  public prevMusicTrack(): void {
    this.audio.prevMusicTrack();
  }

  private exitLiftInternal(): void {
    this.onLiftId = null;
    this.ridingVehicle = null;
    this.skier.root.visible = true;
    this.skier.torso.visible = true;
    this.liftLookOffset = 0;
    this.liftPitchOffset = -0.14;
    this.airFlipRad = 0;
    this.airSpinRad = 0;
    this.airGrabHeld = false;
    this.airGrabLabel = '';
    this.flatTrickType = 'none';
    this.flatTrickTimer = 0;
  }

  public teleportToSummit(): void {
    this.exitLiftInternal();
    this.slalomActive = false;
    this.activeDialogue = null;
    this.px = SUMMIT_SPAWN.x;
    this.pz = SUMMIT_SPAWN.z;
    this.py = getWalkableGroundHeight(this.px, this.pz);
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.yaw = SUMMIT_SPAWN.yaw;
    this.camYawOffset = 0;
    this.isGrounded = true;
    this.camPos.set(this.px, this.py + 6, this.pz - 12);
    this.emitHud();
  }

  public teleportToVillage(): void {
    this.exitLiftInternal();
    this.slalomActive = false;
    this.activeDialogue = null;
    this.px = VILLAGE_SPAWN.x;
    this.pz = VILLAGE_SPAWN.z;
    this.py = getWalkableGroundHeight(this.px, this.pz);
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.yaw = VILLAGE_SPAWN.yaw;
    this.camYawOffset = 0;
    this.isGrounded = true;
    this.camPos.set(this.px, this.py + 5, this.pz - 10);
    this.emitHud();
  }

  public teleportToLift(): void {
    this.exitLiftInternal();
    this.slalomActive = false;
    this.activeDialogue = null;
    // Foot of the accessible East Gondola entrance ramp
    this.px = GONDOLA_BOTTOM.x;
    this.pz = GONDOLA_BOTTOM.z + 21;
    this.py = getWalkableGroundHeight(this.px, this.pz);
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.yaw = Math.PI;
    this.camYawOffset = 0;
    this.isGrounded = true;
    this.camPos.set(this.px, this.py + 5, this.pz + 10);
    this.emitHud();
  }

  public teleportToChairlift(): void {
    this.exitLiftInternal();
    this.slalomActive = false;
    this.sledRunActive = false;
    this.activeDialogue = null;
    // Foot of the accessible South Chairlift red-carpet ramp on Avenue Centrale
    this.px = CHAIRLIFT_BOTTOM.x;
    this.pz = CHAIRLIFT_BOTTOM.z - 22;
    this.py = getWalkableGroundHeight(this.px, this.pz);
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.yaw = 0;
    this.camYawOffset = 0;
    this.isGrounded = true;
    this.camPos.set(this.px, this.py + 5, this.pz - 10);
    this.emitHud();
  }

  public teleportToSledTrack(): void {
    this.exitLiftInternal();
    this.slalomActive = false;
    this.sledRunActive = false;
    this.activeDialogue = null;
    const startZ = SLED_START.z - 12;
    const startX = getBluePisteX(startZ);
    const nextX = getBluePisteX(startZ + 18);
    this.px = startX;
    this.pz = startZ;
    this.py = getWalkableGroundHeight(this.px, this.pz);
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.yaw = Math.atan2(nextX - startX, 18);
    this.camYawOffset = 0;
    this.isGrounded = true;
    this.setMovementMode('sled');
    this.camPos.set(this.px - Math.sin(this.yaw) * 7, this.py + 4, this.pz - Math.cos(this.yaw) * 7);
    this.emitHud();
  }

  public teleportToOlympicLuge(): void {
    this.exitLiftInternal();
    this.slalomActive = false;
    this.sledRunActive = false;
    this.activeDialogue = null;
    const s0 = getOlympicLugeSample(0.01);
    this.px = s0.x;
    this.pz = s0.z;
    this.py = s0.baseY + 0.15;
    this.vx = s0.tangentX * 4;
    this.vy = 0;
    this.vz = s0.tangentZ * 4;
    this.yaw = Math.atan2(s0.tangentX, s0.tangentZ);
    this.camYawOffset = 0;
    this.isGrounded = true;
    this.setMovementMode('sled');
    this.camPos.set(this.px - Math.sin(this.yaw) * 6, this.py + 3.2, this.pz - Math.cos(this.yaw) * 6);
    this.emitHud();
  }

  public teleportToTelepherique(): void {
    this.exitLiftInternal();
    this.slalomActive = false;
    this.sledRunActive = false;
    this.activeDialogue = null;
    this.px = TELEPHERIQUE_BOTTOM.x + 8;
    this.pz = TELEPHERIQUE_BOTTOM.z + 18;
    this.py = getWalkableGroundHeight(this.px, this.pz);
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.yaw = Math.atan2(TELEPHERIQUE_BOTTOM.x - this.px, TELEPHERIQUE_BOTTOM.z - this.pz);
    this.camYawOffset = 0;
    this.isGrounded = true;
    this.camPos.set(this.px, this.py + 5, this.pz + 11);
    this.emitHud();
  }

  public teleportToHighSummit(): void {
    this.exitLiftInternal();
    this.slalomActive = false;
    this.sledRunActive = false;
    this.activeDialogue = null;
    this.px = SUMMIT_CAMP_POS.x;
    this.pz = SUMMIT_CAMP_POS.z + 11;
    this.py = getWalkableGroundHeight(this.px, this.pz);
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.yaw = Math.PI;
    this.camYawOffset = 0;
    this.isGrounded = true;
    this.camPos.set(this.px, this.py + 5, this.pz + 10);
    this.emitHud();
  }

  public teleportToCinema(): void {
    this.exitLiftInternal();
    this.slalomActive = false;
    this.sledRunActive = false;
    this.activeDialogue = null;
    this.px = CINEMA_POS.x;
    this.pz = CINEMA_POS.z + 15;
    this.py = getWalkableGroundHeight(this.px, this.pz);
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.yaw = Math.PI;
    this.camYawOffset = 0;
    this.isGrounded = true;
    this.setMovementMode('walk');
    this.camPos.set(this.px, this.py + 4.5, this.pz + 9);
    this.emitHud();
  }

  private getNearestLiftStation(): { id: LiftId; name: string; direction: 'up' | 'down' } | null {
    if (Math.hypot(this.px - GONDOLA_BOTTOM.x, this.pz - GONDOLA_BOTTOM.z) < 26) {
      return { id: 'gondola', name: 'Télécabine du Glacier', direction: 'up' };
    }
    if (Math.hypot(this.px - GONDOLA_TOP.x, this.pz - GONDOLA_TOP.z) < 26) {
      return { id: 'gondola', name: 'Télécabine du Glacier', direction: 'down' };
    }
    if (Math.hypot(this.px - CHAIRLIFT_BOTTOM.x, this.pz - CHAIRLIFT_BOTTOM.z) < 26) {
      return { id: 'chairlift', name: 'Télésiège des Mélèzes', direction: 'up' };
    }
    if (Math.hypot(this.px - CHAIRLIFT_TOP.x, this.pz - CHAIRLIFT_TOP.z) < 26) {
      return { id: 'chairlift', name: 'Télésiège des Mélèzes', direction: 'down' };
    }
    if (Math.hypot(this.px - TELEPHERIQUE_BOTTOM.x, this.pz - TELEPHERIQUE_BOTTOM.z) < 28) {
      return { id: 'telepherique', name: 'Téléphérique Aiguille Blanche', direction: 'up' };
    }
    if (Math.hypot(this.px - TELEPHERIQUE_TOP.x, this.pz - TELEPHERIQUE_TOP.z) < 28) {
      return { id: 'telepherique', name: 'Téléphérique Aiguille Blanche', direction: 'down' };
    }
    return null;
  }

  public toggleChairliftAction(): void {
    if (this.replayActive) return;
    if (this.onLiftId) {
      this.exitLiftInternal();
      this.py = getWalkableGroundHeight(this.px, this.pz) + 0.35;
      this.vy = 1.2;
      this.vz = this.movementMode !== 'walk' ? 3.5 : 0.8;
      this.vx = 0;
      this.yaw = 0;
      this.emitHud();
      return;
    }

    const near = this.getNearestLiftStation();
    if (!near) return;

    const liftVehicles = this.world.animatedChairs.filter((ch) => ch.liftId === near.id);

    if (near.id === 'telepherique' && liftVehicles.length >= 2) {
      const cabin = near.direction === 'up' ? liftVehicles[0] : liftVehicles[1];
      if (near.direction === 'up') {
        cabin.t = 0.015;
        this.teleDirs[0] = 1;
        this.liftProgress = 0.02;
      } else {
        cabin.t = 0.515;
        this.teleDirs[1] = 1;
        this.liftProgress = 0.02;
      }
      this.ridingVehicle = cabin;
    } else {
      const desiredT = near.direction === 'up' ? 0.012 : 0.512;
      let bestCandidate: AnimatedChair | null = null;
      let bestScore = Infinity;

      for (const ch of liftVehicles) {
        if (near.direction === 'up') {
          if (ch.t >= 0.42 && ch.t < 0.94) continue;
          const distToBoarding = ch.t >= 0.94 ? 1 - ch.t + 0.012 : Math.abs(ch.t - 0.012);
          if (distToBoarding < bestScore) {
            bestScore = distToBoarding;
            bestCandidate = ch;
          }
        } else {
          if (ch.t < 0.44 || ch.t >= 0.92) continue;
          const distToBoarding = Math.abs(ch.t - 0.512);
          if (distToBoarding < bestScore) {
            bestScore = distToBoarding;
            bestCandidate = ch;
          }
        }
      }
      if (!bestCandidate && liftVehicles.length > 0) {
        bestCandidate = liftVehicles[0];
      }

      if (bestCandidate) {
        let safeToSnap = true;
        for (const other of liftVehicles) {
          if (other === bestCandidate) continue;
          const rawDiff = Math.abs(other.t - desiredT);
          const loopDiff = Math.min(rawDiff, 1 - rawDiff);
          if (loopDiff < 0.055) {
            safeToSnap = false;
            break;
          }
        }
        if (safeToSnap) {
          if (near.direction === 'up' && (bestCandidate.t > 0.05 || bestCandidate.t >= 0.94)) {
            bestCandidate.t = desiredT;
          } else if (near.direction === 'down' && Math.abs(bestCandidate.t - desiredT) > 0.05) {
            bestCandidate.t = desiredT;
          }
        }
        this.ridingVehicle = bestCandidate;
        this.liftProgress =
          near.direction === 'up'
            ? THREE.MathUtils.clamp(bestCandidate.t / 0.46, 0, 1)
            : THREE.MathUtils.clamp((bestCandidate.t - 0.5) / 0.46, 0, 1);
      } else {
        this.liftProgress = 0.02;
      }
    }

    this.onLiftId = near.id;
    this.liftDirection = near.direction;
    this.liftLookOffset = 0;
    this.liftPitchOffset = -0.14;
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.slalomActive = false;
    this.activeDialogue = null;
    this.audio.playGatePass();
    this.emitHud();
  }

  public interactWithNearbyNpc(): void {
    if (!this.nearbyNpc) {
      this.activeDialogue = null;
      return;
    }
    const def = this.nearbyNpc.def;
    const prevIdx = this.npcLineIndex.get(def.id) ?? -1;
    const nextIdx = (prevIdx + 1) % def.lines.length;
    this.npcLineIndex.set(def.id, nextIdx);

    const isEvening = this.atmosphere === 'dusk';
    const isFreshEveningInvite = isEvening && prevIdx < 0;
    const eveningGreeting = `Quel beau crépuscule sous les aurores boréales ! Il fait frais ce soir à Val-Blanche… Viens donc partager un chocolat chaud bien fumant avec moi !`;

    this.activeDialogue = {
      npcId: def.id,
      npcName: def.name,
      npcRole: def.role,
      line: isFreshEveningInvite ? eveningGreeting : def.lines[nextIdx],
      lineIndex: nextIdx,
      totalLines: def.lines.length,
      topics: def.topics,
      canDrinkHotChocolate: isEvening,
      hotChocolateTaken: false,
    };
    this.audio.playDiscoveryChime();
    this.emitHud();
  }

  public interactWithNearbyProp(): void {
    if (!this.nearbyProp) return;
    const prop = this.nearbyProp;
    if (prop.kind === 'bed') {
      if (this.sleepingTimer > 0) return;
      this.sleepingTimer = 1.9;
      this.sleepCount += 1;
      this.vx = 0;
      this.vz = 0;
      this.audio.playSleepChime();
      this.dayTimeProgress = 0.14;
      this.setAtmosphere('morning');
      this.recentDiscovery = '☀️ Repos réparateur ! Le soleil se lève sur Val-Blanche.';
      this.recentDiscoveryTimer = 3.8;
      this.checkAchievements();
      this.emitHud();
      return;
    }

    const opened = prop.toggle();
    this.doorsOpened += 1;
    if (prop.kind === 'door') {
      this.audio.playDoorToggle(opened);
    } else {
      this.audio.playCabinetToggle(opened);
    }
    this.checkAchievements();
    this.emitHud();
  }

  public acceptHotChocolate(): void {
    if (!this.activeDialogue || this.activeDialogue.hotChocolateTaken) return;
    this.hotChocolatesShared += 1;
    this.playerCocoaTimer = 6.5;
    this.skier.cocoaMug.visible = true;
    const hostName = this.activeDialogue.npcName;
    this.activeDialogue = {
      ...this.activeDialogue,
      hotChocolateTaken: true,
      line: `À ta santé ! Tiens, une grande tasse de chocolat noir aux épices et crème chantilly. Profite bien de la soirée sous les aurores boréales de Val-Blanche !`,
    };
    this.recentDiscovery = `☕ Chocolat chaud dégusté avec ${hostName} !`;
    this.recentDiscoveryTimer = 3.6;
    this.audio.playDiscoveryChime();
    this.checkAchievements();
    this.emitHud();
  }

  public selectDialogueTopic(reply: string): void {
    if (!this.activeDialogue) return;
    this.activeDialogue = {
      ...this.activeDialogue,
      line: reply,
    };
    this.audio.playDiscoveryChime();
    this.emitHud();
  }

  public dismissDialogue(): void {
    this.activeDialogue = null;
    this.emitHud();
  }

  public triggerPose(pose: PoseId = 'peace'): void {
    if (this.phase !== 'playing' || this.onLiftId !== null || this.replayActive) return;
    this.activePose = pose;
    this.poseTimer = 1.85;
    const poseNames: Record<PoseId, string> = {
      peace: 'Signe de Paix',
      ski_pro: 'Posture Skieur Pro',
      wave: 'Grand Salut',
      celebrate: 'Pose Victoire',
    };

    if (this.nearPhotographer) {
      this.flashDecay = 1.0;
      this.photoCaptureDelay = 0.14;
      this.pendingPhotoCapture = { poseId: pose };
      this.audio.playCameraShutter();
      this.recentDiscovery = `📸 Cliché capturé par Arthur · ${poseNames[pose]}`;
      this.recentDiscoveryTimer = 3.2;
    } else {
      this.recentDiscovery = `Pose · ${poseNames[pose]}`;
      this.recentDiscoveryTimer = 2.0;
      this.audio.playGatePass();
    }
    this.emitHud();
  }

  public getSessionPhotos(): SessionPhoto[] {
    return [...this.sessionPhotos];
  }

  public deleteSessionPhoto(id: string): void {
    this.sessionPhotos = this.sessionPhotos.filter((p) => p.id !== id);
    this.emitHud();
  }

  private captureSessionPhotoNow(poseId: PoseId | null): void {
    if (!this.captureCanvas) {
      this.captureCanvas = document.createElement('canvas');
      this.captureCanvas.width = 640;
      this.captureCanvas.height = 360;
    }
    const ctx = this.captureCanvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(this.renderer.domElement, 0, 0, 640, 360);
    const zone = getZoneInfo(this.px, this.pz);
    const locationName = this.insideBuilding ?? zone.name;
    const dataUrl = this.captureCanvas.toDataURL('image/jpeg', 0.85);
    const photo: SessionPhoto = {
      id: `photo-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      dataUrl,
      capturedAt: Date.now(),
      poseId,
      locationName,
    };
    this.sessionPhotos.unshift(photo);
    if (this.sessionPhotos.length > 24) {
      this.sessionPhotos.length = 24;
    }
    this.emitHud();
  }

  public startReplay(): void {
    if (this.phase !== 'playing' || this.replayActive || this.onLiftId) return;
    if (this.replayBuffer.length < 3) {
      this.recentDiscovery = 'Pas encore assez d’action enregistrée pour le Replay.';
      this.recentDiscoveryTimer = 2.4;
      this.emitHud();
      return;
    }
    this.replaySavedState = {
      px: this.px,
      py: this.py,
      pz: this.pz,
      yaw: this.yaw,
      mode: this.movementMode,
      cameraMode: this.cameraMode,
    };
    const firstT = this.replayBuffer[0].t;
    const lastT = this.replayBuffer[this.replayBuffer.length - 1].t;
    const duration = Math.max(0.1, lastT - firstT);
    this.replayTime = Math.max(0, duration - 12);
    this.replayActive = true;
    this.replayPlaying = true;
    this.replaySpeed = 1;
    this.replayCameraMode = 'gopro';
    this.freecamYaw = this.yaw + Math.PI;
    this.freecamPitch = -0.18;
    this.freecamPos.set(this.px - Math.sin(this.yaw) * 7, this.py + 3.5, this.pz - Math.cos(this.yaw) * 7);
    this.tvAnchorDist = 999;
    this.heldKeys.clear();
    this.audio.updateSkiLoop(0, 0, false, false, true);
    this.emitHud();
  }

  public stopReplay(): void {
    if (!this.replayActive) return;
    this.replayActive = false;
    this.replayPlaying = false;
    if (this.replaySavedState) {
      this.px = this.replaySavedState.px;
      this.py = this.replaySavedState.py;
      this.pz = this.replaySavedState.pz;
      this.yaw = this.replaySavedState.yaw;
      this.movementMode = this.replaySavedState.mode;
      this.cameraMode = this.replaySavedState.cameraMode;
      this.replaySavedState = null;
    }
    this.skier.root.position.set(this.px, this.py, this.pz);
    this.skier.root.rotation.set(0, this.yaw, 0);
    this.skier.torso.visible = this.cameraMode !== 'firstperson';
    this.applyGearVisibility();
    this.emitHud();
  }

  public toggleReplayPlay(): void {
    if (!this.replayActive || this.replayBuffer.length < 2) return;
    const duration = this.replayBuffer[this.replayBuffer.length - 1].t - this.replayBuffer[0].t;
    if (!this.replayPlaying && this.replayTime >= duration - 0.05) {
      this.replayTime = 0;
    }
    this.replayPlaying = !this.replayPlaying;
    this.emitHud();
  }

  public setReplaySpeed(speed: number): void {
    this.replaySpeed = speed;
    this.emitHud();
  }

  public setReplayCamera(mode: ReplayCameraMode): void {
    this.replayCameraMode = mode;
    if (mode === 'freecam') {
      this.freecamPos.copy(this.camPos);
      this.freecamYaw = Math.atan2(this.camLook.x - this.camPos.x, this.camLook.z - this.camPos.z);
    } else if (mode === 'tv') {
      this.tvAnchorDist = 999;
    }
    this.emitHud();
  }

  public seekReplay(timeSec: number): void {
    if (!this.replayActive || this.replayBuffer.length < 2) return;
    const duration = this.replayBuffer[this.replayBuffer.length - 1].t - this.replayBuffer[0].t;
    this.replayTime = THREE.MathUtils.clamp(timeSec, 0, duration);
    this.emitHud();
  }

  public triggerFlatTrick(): void {
    if (this.phase !== 'playing' || this.onLiftId !== null || this.replayActive) return;
    if (!this.isGrounded || this.movementMode === 'walk' || this.flatTrickTimer > 0) return;

    if (this.movementMode === 'skates') {
      const style = this.nextSkateFlatTrick;
      this.nextSkateFlatTrick = style === 'arabesque' ? 'pirouette' : 'arabesque';
      this.flatTrickType = style;
      this.flatTrickTimer = 1.15;
      this.flatTrickSpin = 0;
      this.trickLabel =
        style === 'arabesque' ? 'Patins · Arabesque Planée' : 'Patins · Pirouette 360°';
      this.trickBannerTimer = 1.6;
      this.tricksLanded += 1;
      this.spawnSnowSpray(this.px, this.py + 0.08, this.pz, -this.vx, -this.vz, 8);
      this.audio.playGatePass();
      this.checkAchievements();
    } else if (this.movementMode === 'ski') {
      this.flatTrickType = 'butter';
      this.flatTrickTimer = 0.95;
      this.flatTrickSpin = 0;
      this.trickLabel = 'Ski · Nose Butter 360°';
      this.trickBannerTimer = 1.6;
      this.tricksLanded += 1;
      this.spawnSnowSpray(this.px, this.py + 0.1, this.pz, -this.vx, -this.vz, 8);
      this.audio.playGatePass();
      this.checkAchievements();
    } else if (this.movementMode === 'snowboard') {
      this.flatTrickType = 'butter';
      this.flatTrickTimer = 0.95;
      this.flatTrickSpin = 0;
      this.trickLabel = 'Snowboard · Tail Press 360°';
      this.trickBannerTimer = 1.6;
      this.tricksLanded += 1;
      this.spawnSnowSpray(this.px, this.py + 0.1, this.pz, -this.vx, -this.vz, 8);
      this.audio.playGatePass();
      this.checkAchievements();
    } else if (this.movementMode === 'sled') {
      this.flatTrickType = 'butter';
      this.flatTrickTimer = 0.85;
      this.flatTrickSpin = 0;
      this.trickLabel = 'Luge · Drift 360°';
      this.trickBannerTimer = 1.6;
      this.tricksLanded += 1;
      this.spawnSnowSpray(this.px, this.py + 0.12, this.pz, -this.vx, -this.vz, 12);
      this.audio.playGatePass();
      this.checkAchievements();
    } else if (this.movementMode === 'fatbike') {
      this.flatTrickType = 'butter';
      this.flatTrickTimer = 0.9;
      this.flatTrickSpin = 0;
      this.trickLabel = 'Fat Bike · Wheelie Barspin';
      this.trickBannerTimer = 1.6;
      this.tricksLanded += 1;
      this.spawnSnowSpray(this.px, this.py + 0.1, this.pz, -this.vx, -this.vz, 10);
      this.audio.playGatePass();
      this.checkAchievements();
    }
  }

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.onContextLostChange(true);
  };

  private handleContextRestored = (): void => {
    this.onContextLostChange(false);
  };

  private handleResize = (): void => {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
    ) {
      return;
    }

    const code = e.code;
    this.heldKeys.add(code);

    if (this.phase === 'cinematic') {
      if (code === 'Space' || code === 'Enter') {
        e.preventDefault();
        this.skipCinematic();
      }
      return;
    }

    if (this.phase === 'playing') {
      if (this.replayActive) {
        if (code === 'Space') {
          e.preventDefault();
          this.toggleReplayPlay();
        } else if (code === 'Escape') {
          this.stopReplay();
        }
        return;
      }
      if (code === 'Space') {
        this.jumpBufferTimer = 0.14;
      } else if (code === 'KeyE') {
        if (this.onLiftId) {
          this.toggleChairliftAction();
        } else if (this.nearbyProp) {
          this.interactWithNearbyProp();
        } else {
          this.toggleChairliftAction();
        }
      } else if (code === 'KeyV') {
        this.toggleMovementMode();
      } else if (code === 'KeyF') {
        this.interactWithNearbyNpc();
      } else if (code === 'KeyR') {
        this.triggerFlatTrick();
      } else if (code === 'KeyK') {
        this.triggerPose(this.activePose ?? 'peace');
      } else if (code === 'KeyP') {
        this.toggleFirstPersonPov();
      } else if (code === 'KeyC') {
        this.camYawOffset = 0;
        this.camPitchOffset = 0;
        this.fpPitch = -0.05;
        this.camZoomOffset = 0;
        this.liftLookOffset = 0;
        this.liftPitchOffset = -0.14;
      }
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.heldKeys.delete(e.code);
  };

  private handleBlur = (): void => {
    this.heldKeys.clear();
    this.isPointerDragging = false;
    this.dragPointerId = null;
  };

  private handlePointerDown = (e: PointerEvent): void => {
    if (this.phase !== 'playing') return;
    if (e.button !== 0 && e.button !== 1 && e.button !== 2) return;

    if (
      (this.cameraMode === 'firstperson' || this.onLiftId !== null) &&
      document.pointerLockElement !== this.renderer.domElement
    ) {
      try {
        this.renderer.domElement.requestPointerLock?.();
      } catch {
        // Fallback smoothly to drag-look if pointer lock is unavailable
      }
    }

    this.isPointerDragging = true;
    this.dragPointerId = e.pointerId;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.renderer.domElement.style.cursor =
      this.cameraMode === 'firstperson' || this.onLiftId ? 'crosshair' : 'grabbing';
    try {
      this.renderer.domElement.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors in headless environments
    }
  };

  private handlePointerMove = (e: PointerEvent): void => {
    const isLocked = document.pointerLockElement === this.renderer.domElement;
    if (!isLocked && (!this.isPointerDragging || e.pointerId !== this.dragPointerId)) return;

    const dx = isLocked ? e.movementX : e.clientX - this.lastPointerX;
    const dy = isLocked ? e.movementY : e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;

    if (this.replayActive && this.replayCameraMode === 'freecam') {
      const sens = isLocked ? 0.003 : 0.0048;
      this.freecamYaw -= dx * sens;
      this.freecamPitch = THREE.MathUtils.clamp(this.freecamPitch - dy * sens, -1.25, 1.15);
    } else if (this.onLiftId) {
      const sens = isLocked ? 0.003 : 0.0048;
      this.liftLookOffset = THREE.MathUtils.clamp(
        this.liftLookOffset - dx * sens,
        -Math.PI,
        Math.PI
      );
      this.liftPitchOffset = THREE.MathUtils.clamp(
        this.liftPitchOffset - dy * sens,
        -1.28,
        0.72
      );
    } else if (this.cameraMode === 'firstperson') {
      const sens = isLocked ? 0.0028 : 0.0045;
      if (this.movementMode === 'walk') {
        this.yaw -= dx * sens;
        this.camYawOffset = 0;
      } else {
        this.camYawOffset = THREE.MathUtils.clamp(
          this.camYawOffset - dx * sens,
          -Math.PI * 0.72,
          Math.PI * 0.72
        );
      }
      this.fpPitch = THREE.MathUtils.clamp(this.fpPitch - dy * sens, -0.95, 0.72);
    } else {
      this.camYawOffset -= dx * 0.0055;
      while (this.camYawOffset > Math.PI) this.camYawOffset -= Math.PI * 2;
      while (this.camYawOffset < -Math.PI) this.camYawOffset += Math.PI * 2;
      this.camPitchOffset = THREE.MathUtils.clamp(
        this.camPitchOffset + dy * 0.0042,
        -0.22,
        0.72
      );
    }
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (e.pointerId !== this.dragPointerId) return;
    this.isPointerDragging = false;
    this.dragPointerId = null;
    this.renderer.domElement.style.cursor =
      this.phase === 'playing'
        ? this.cameraMode === 'firstperson'
          ? 'crosshair'
          : 'grab'
        : 'default';
    try {
      this.renderer.domElement.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  private handleWheel = (e: WheelEvent): void => {
    if (this.phase !== 'playing' || this.onLiftId || this.cameraMode === 'firstperson') return;
    e.preventDefault();
    this.camZoomOffset = THREE.MathUtils.clamp(
      this.camZoomOffset + e.deltaY * 0.0045,
      -2.5,
      8.0
    );
  };

  private handleDoubleClick = (): void => {
    if (this.phase !== 'playing') return;
    this.camYawOffset = 0;
    this.camPitchOffset = 0;
    this.fpPitch = -0.05;
    this.camZoomOffset = 0;
    this.liftLookOffset = 0;
    this.liftPitchOffset = -0.14;
  };

  private handleContextMenu = (e: MouseEvent): void => {
    e.preventDefault();
  };

  private isForwardHeld(): boolean {
    return (
      this.heldKeys.has('KeyW') ||
      this.heldKeys.has('KeyZ') ||
      this.heldKeys.has('ArrowUp')
    );
  }

  private isBackHeld(): boolean {
    return this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown');
  }

  private isLeftHeld(): boolean {
    return (
      this.heldKeys.has('KeyA') ||
      this.heldKeys.has('KeyQ') ||
      this.heldKeys.has('ArrowLeft')
    );
  }

  private isRightHeld(): boolean {
    return this.heldKeys.has('KeyD') || this.heldKeys.has('ArrowRight');
  }

  private isSprintHeld(): boolean {
    return this.heldKeys.has('ShiftLeft') || this.heldKeys.has('ShiftRight');
  }

  private spawnSnowSpray(x: number, y: number, z: number, vx: number, vz: number, count: number): void {
    let spawned = 0;
    for (let i = 0; i < this.sprayCount && spawned < count; i++) {
      const slot = this.spraySlots[i];
      if (!slot.active) {
        slot.active = true;
        slot.x = x + (Math.random() - 0.5) * 0.6;
        slot.y = y + 0.15;
        slot.z = z + (Math.random() - 0.5) * 0.6;
        slot.vx = vx * 0.3 + (Math.random() - 0.5) * 4.5;
        slot.vy = 1.6 + Math.random() * 2.8;
        slot.vz = vz * 0.3 + (Math.random() - 0.5) * 4.5;
        slot.age = 0;
        slot.maxAge = 0.35 + Math.random() * 0.3;
        spawned++;
      }
    }
  }

  private placeCarveTracks(x: number, y: number, z: number, yaw: number): void {
    if (this.movementMode === 'snowboard') {
      _dummy.position.set(x, y + 0.04, z);
      _dummy.rotation.set(0, yaw, 0);
      _dummy.scale.set(1.5, 1, 1);
      _dummy.updateMatrix();
      this.trackInst.setMatrixAt(this.trackCursor, _dummy.matrix);
      this.trackCursor = (this.trackCursor + 1) % this.trackMax;
    } else {
      const halfTrack = this.movementMode === 'sled' ? 0.25 : 0.2;
      const trackWidthScale = this.movementMode === 'sled' ? 0.45 : 0.75;
      const rx = Math.cos(yaw) * halfTrack;
      const rz = -Math.sin(yaw) * halfTrack;
      for (const side of [-1, 1]) {
        _dummy.position.set(x + side * rx, y + 0.04, z + side * rz);
        _dummy.rotation.set(0, yaw, 0);
        _dummy.scale.set(trackWidthScale, 1, 1);
        _dummy.updateMatrix();
        this.trackInst.setMatrixAt(this.trackCursor, _dummy.matrix);
        this.trackCursor = (this.trackCursor + 1) % this.trackMax;
      }
    }
    this.trackInst.instanceMatrix.needsUpdate = true;
  }

  private updateWorldAnimations(dt: number, elapsed: number): void {
    // 1. Move ALL Gondola Cabins, Téléphérique Tramway & Resort Chairs
    const invDt = 1 / Math.max(dt, 0.001);
    let teleCabinIdx = 0;
    for (const ch of this.world.animatedChairs) {
      ch.prevPos.copy(ch.group.position);
      if (ch.liftId === 'telepherique') {
        const idx = teleCabinIdx++;
        if (idx === 0) {
          ch.t += this.teleDirs[0] * dt * TELEPHERIQUE_SPEED;
          if (ch.t >= 0.498) {
            ch.t = 0.498;
            this.teleDirs[0] = -1;
          } else if (ch.t <= 0.002) {
            ch.t = 0.002;
            this.teleDirs[0] = 1;
          }
        } else {
          ch.t += this.teleDirs[1] * dt * TELEPHERIQUE_SPEED;
          if (ch.t >= 0.998) {
            ch.t = 0.998;
            this.teleDirs[1] = -1;
          } else if (ch.t <= 0.502) {
            ch.t = 0.502;
            this.teleDirs[1] = 1;
          }
        }
        const pose = getLiftCircuitPose('telepherique', ch.t, _liftPos);
        ch.goingUp = idx === 0 ? this.teleDirs[0] > 0 : this.teleDirs[1] < 0;
        ch.group.position.copy(_liftPos);
        ch.group.rotation.y = pose.yaw;
      } else {
        ch.t = (ch.t + dt * LIFT_LOOP_SPEED) % 1;
        const pose = getLiftCircuitPose(ch.liftId, ch.t, _liftPos);
        ch.goingUp = pose.goingUp;
        ch.group.position.copy(_liftPos);
        ch.group.rotation.y = pose.yaw;
      }
      ch.vel.subVectors(_liftPos, ch.prevPos).multiplyScalar(invDt);
    }

    for (const bw of this.world.bullwheels) {
      bw.rotation.y += dt * 0.26;
    }

    // 2. Distance-culled flickering fireplaces & Place de Noël braziers (> 90m culled!)
    for (let i = 0; i < this.world.fireMeshes.length; i++) {
      const fm = this.world.fireMeshes[i];
      fm.getWorldPosition(_camTargetPos);
      const dx = this.px - _camTargetPos.x;
      const dz = this.pz - _camTargetPos.z;
      if (dx * dx + dz * dz > 8100) continue;
      const flicker =
        0.86 + Math.sin(elapsed * 14 + i * 2.1) * 0.16 + Math.cos(elapsed * 23 + i) * 0.08;
      fm.scale.set(1, flicker, 1);
    }
    for (let i = 0; i < this.world.fireLights.length; i++) {
      const fl = this.world.fireLights[i];
      fl.getWorldPosition(_camTargetPos);
      const dx = this.px - _camTargetPos.x;
      const dz = this.pz - _camTargetPos.z;
      if (dx * dx + dz * dz > 8100) {
        fl.intensity = 0;
        continue;
      }
      const flicker =
        0.86 + Math.sin(elapsed * 14 + i * 2.1) * 0.16 + Math.cos(elapsed * 23 + i) * 0.08;
      fl.intensity = 15 * flicker;
    }

    // 3. Animate Interactive Doors & Armoire Hinges
    for (let i = 0; i < this.world.interactiveProps.length; i++) {
      const prop = this.world.interactiveProps[i];
      if (prop.disabled) continue;
      prop.updateAnim?.(dt);
    }

    // 3b. Dynamic Cinema Screen & Reindeer Paddock (distance-culled)
    const nearCinema = Math.hypot(this.px - CINEMA_POS.x, this.pz - CINEMA_POS.z) < 34;
    this.world.updateCinemaScreen(dt, nearCinema);
    if (Math.hypot(this.px - 116, this.pz - 382) < 65) {
      this.world.updateReindeerPaddock(elapsed);
    }

    // 3c. Dynamic Seasonal Events at Place de Noël (Night Fireworks & Weekend Market Pop-Up)
    this.world.seasonalEvents.update({
      dt,
      elapsed,
      phase: this.phase,
      dayTimeProgress: this.dayTimeProgress,
      atmosphere: this.atmosphere,
      playerX: this.px,
      playerY: this.py,
      playerZ: this.pz,
      insideBuilding: this.insideBuilding,
      audio: this.audio,
    });

    // 4. Photographer Flash Decay + Distance-Culled Living Sport & Villager NPCs
    if (this.flashDecay > 0) {
      this.flashDecay = Math.max(0, this.flashDecay - dt * 6);
    }
    const isDusk = this.atmosphere === 'dusk';
    for (const npc of this.world.animatedNpcs) {
      if (npc.isEventManaged) continue;
      const activity = npc.def.activity ?? 'walk';
      const distToPlayer = Math.hypot(this.px - npc.x, this.pz - npc.z);

      if ((activity === 'ski' || activity === 'snowboard') && npc.def.routeSlopeZ) {
        const [zStart, zEnd] = npc.def.routeSlopeZ;
        const goingNorth = zEnd < zStart;
        const speed = activity === 'ski' ? 11.8 : 10.6;
        const dir = goingNorth ? -1 : 1;
        npc.z += dir * speed * dt;
        if ((goingNorth && npc.z < zEnd) || (!goingNorth && npc.z > zEnd)) {
          npc.z = zStart;
        }
        const zAhead = npc.z + dir * 4.5;
        const getTrackX = (zPos: number) => {
          if (npc.def.routeSlopeZ![0] > 400) return getSouthPisteX(zPos);
          if (npc.baseX > 120) return getPowderBowlX(zPos);
          if (npc.baseX < -40) return getBluePisteX(zPos);
          return getRedPisteX(zPos);
        };
        const weave = Math.sin(npc.z * 0.045 + npc.phaseOffset) * 4.8;
        const weaveAhead = Math.sin(zAhead * 0.045 + npc.phaseOffset) * 4.8;
        const nextX = getTrackX(npc.z) + weave;
        const aheadX = getTrackX(zAhead) + weaveAhead;
        const dx = aheadX - nextX;
        const dz = zAhead - npc.z;
        npc.x = nextX;
        npc.yaw = Math.atan2(dx, dz);
        const ny = getTerrainHeight(npc.x, npc.z);
        npc.rig.root.position.set(npc.x, ny, npc.z);
        npc.rig.root.rotation.set(0, npc.yaw, -Math.cos(npc.z * 0.045 + npc.phaseOffset) * 0.14);

        if (distToPlayer > 85) continue;
        npc.rig.cocoaMug.visible = false;
        npc.rig.torso.scale.y = 1 + Math.sin(elapsed * 2.2 + npc.phaseOffset) * 0.015;
        if (activity === 'snowboard') {
          npc.rig.torso.rotation.y = Math.PI * 0.42;
          npc.rig.head.rotation.y = -Math.PI * 0.36;
          npc.rig.leftArm.rotation.set(0, 0, -0.45);
          npc.rig.rightArm.rotation.set(0, 0, 0.45);
        } else {
          npc.rig.torso.rotation.set(0.18, 0, 0);
          npc.rig.leftLeg.rotation.x = -0.22;
          npc.rig.rightLeg.rotation.x = -0.22;
          npc.rig.leftArm.rotation.x = -0.35 + Math.sin(elapsed * 2.5 + npc.phaseOffset) * 0.12;
          npc.rig.rightArm.rotation.x = -0.35 + Math.sin(elapsed * 2.5 + npc.phaseOffset) * 0.12;
        }
        continue;
      }

      if (distToPlayer > 85) continue;

      npc.rig.cocoaMug.visible = !npc.def.hasCamera && isDusk && (activity === 'walk' || activity === 'stand');
      npc.rig.torso.scale.y = 1 + Math.sin(elapsed * 2.2 + npc.phaseOffset) * 0.015;

      if (npc.def.hasCamera && npc.rig.flashMesh) {
        (npc.rig.flashMesh.material as THREE.MeshStandardMaterial).emissiveIntensity =
          0.35 + this.flashDecay * 14;
      }

      if (activity === 'skate') {
        const radius = Math.max(7.5, npc.def.patrolRadius || 12);
        const angle = elapsed * 0.48 + npc.phaseOffset;
        const nextX = 118 + Math.cos(angle) * radius;
        const nextZ = 325 + Math.sin(angle) * radius * 0.72;
        const dx = nextX - npc.x;
        const dz = nextZ - npc.z;
        npc.x = nextX;
        npc.z = nextZ;
        if (Math.hypot(dx, dz) > 0.001) {
          npc.yaw = Math.atan2(dx, dz);
        }
        npc.rig.root.position.set(npc.x, 10.02, npc.z);
        npc.rig.root.rotation.set(0, npc.yaw, 0.16);
        const stride = Math.sin(elapsed * 4.8 + npc.phaseOffset);
        npc.rig.leftLeg.rotation.set(stride * 0.35, 0.18, -0.14);
        npc.rig.rightLeg.rotation.set(-stride * 0.35, -0.18, 0.14);
        npc.rig.leftArm.rotation.set(-stride * 0.45, 0, -0.2);
        npc.rig.rightArm.rotation.set(stride * 0.45, 0, 0.2);
      } else if (activity === 'cook') {
        if (distToPlayer < 5.5 && this.phase === 'playing') {
          npc.rig.root.rotation.y = Math.atan2(this.px - npc.x, this.pz - npc.z);
        } else {
          npc.rig.root.rotation.y = npc.def.yaw;
        }
        npc.rig.leftArm.rotation.x = -0.58 + Math.sin(elapsed * 4.2 + npc.phaseOffset) * 0.18;
        npc.rig.rightArm.rotation.x = -0.62 + Math.cos(elapsed * 4.2 + npc.phaseOffset) * 0.18;
        npc.rig.head.rotation.y = Math.sin(elapsed * 1.4 + npc.phaseOffset) * 0.14;
      } else if (activity === 'snowclear') {
        if (npc.def.patrolRadius > 0 && distToPlayer > 5.0) {
          const angle = elapsed * 0.34 + npc.phaseOffset;
          const targetX = npc.baseX + Math.cos(angle) * npc.def.patrolRadius;
          const targetZ = npc.baseZ + Math.sin(angle) * npc.def.patrolRadius;
          const dx = targetX - npc.x;
          const dz = targetZ - npc.z;
          npc.x += dx * dt * 0.7;
          npc.z += dz * dt * 0.7;
          npc.yaw = Math.atan2(dx, dz);
          const ny = getTerrainHeight(npc.x, npc.z);
          npc.rig.root.position.set(npc.x, ny + (npc.def.baseYOffset ?? 0), npc.z);
          npc.rig.root.rotation.y = npc.yaw;
          const stride = Math.sin(elapsed * 4.4 + npc.phaseOffset) * 0.32;
          npc.rig.leftLeg.rotation.x = stride;
          npc.rig.rightLeg.rotation.x = -stride;
        } else if (distToPlayer < 5.5 && this.phase === 'playing') {
          npc.rig.root.rotation.y = Math.atan2(this.px - npc.x, this.pz - npc.z);
        }
        npc.rig.rightArm.rotation.x = -0.52 + Math.sin(elapsed * 3.4 + npc.phaseOffset) * 0.25;
        npc.rig.leftArm.rotation.x = -0.35 + Math.cos(elapsed * 3.4 + npc.phaseOffset) * 0.15;
      } else if (npc.def.patrolRadius > 0 && distToPlayer > 5.2) {
        const angle = elapsed * 0.42 + npc.phaseOffset;
        const targetX = npc.baseX + Math.cos(angle) * npc.def.patrolRadius;
        const targetZ = npc.baseZ + Math.sin(angle) * npc.def.patrolRadius;
        const dx = targetX - npc.x;
        const dz = targetZ - npc.z;
        npc.x += dx * dt * 0.85;
        npc.z += dz * dt * 0.85;
        npc.yaw = Math.atan2(dx, dz);
        const ny = getTerrainHeight(npc.x, npc.z);
        npc.rig.root.position.set(npc.x, ny + (npc.def.baseYOffset ?? 0), npc.z);
        npc.rig.root.rotation.y = npc.yaw;

        const stride = Math.sin(elapsed * 5.2 + npc.phaseOffset) * 0.38;
        npc.rig.leftLeg.rotation.x = stride;
        npc.rig.rightLeg.rotation.x = -stride;
        npc.rig.leftArm.rotation.x = -stride * 0.7;
        npc.rig.rightArm.rotation.x = isDusk ? -0.62 : stride * 0.7;
      } else {
        if (npc.def.hasCamera && distToPlayer < 14 && this.phase === 'playing') {
          npc.rig.root.rotation.y = Math.atan2(this.px - npc.x, this.pz - npc.z);
          npc.rig.leftArm.rotation.x = -0.82;
          npc.rig.rightArm.rotation.x = -0.82;
        } else if (distToPlayer < 6.0 && this.phase === 'playing') {
          const targetYaw = Math.atan2(this.px - npc.x, this.pz - npc.z);
          npc.rig.root.rotation.y = targetYaw;
          npc.rig.rightArm.rotation.x = isDusk
            ? -0.82 + Math.sin(elapsed * 2.5) * 0.08
            : -0.35 + Math.sin(elapsed * 5) * 0.22;
          npc.rig.leftArm.rotation.x = 0;
        } else {
          npc.rig.root.rotation.y = npc.def.yaw;
          npc.rig.rightArm.rotation.x = npc.def.hasCamera ? -0.42 : isDusk ? -0.62 : 0;
          npc.rig.leftArm.rotation.x = npc.def.hasCamera ? -0.42 : 0;
        }
        npc.rig.leftLeg.rotation.x = 0;
        npc.rig.rightLeg.rotation.x = 0;
        npc.rig.head.rotation.y = Math.sin(elapsed * 1.4 + npc.phaseOffset) * 0.16;
      }
    }

    // 5. Smoothly Interpolate Remote Multiplayer Riders
    for (const entry of this.remotePlayerRigs.values()) {
      entry.currX = THREE.MathUtils.damp(entry.currX, entry.targetX, 12, dt);
      entry.currY = THREE.MathUtils.damp(entry.currY, entry.targetY, 12, dt);
      entry.currZ = THREE.MathUtils.damp(entry.currZ, entry.targetZ, 12, dt);
      let dy = entry.targetYaw - entry.currYaw;
      while (dy > Math.PI) dy -= Math.PI * 2;
      while (dy < -Math.PI) dy += Math.PI * 2;
      entry.currYaw += dy * Math.min(1, dt * 12);

      entry.rig.root.position.set(entry.currX, entry.currY, entry.currZ);
      entry.rig.root.rotation.set(0, entry.currYaw, 0);
      const m = entry.state.mode;
      entry.rig.skisGroup.visible = m === 'ski';
      entry.rig.leftPole.visible = m === 'ski';
      entry.rig.rightPole.visible = m === 'ski';
      entry.rig.snowboardGroup.visible = m === 'snowboard';
      entry.rig.sledGroup.visible = m === 'sled';
      entry.rig.fatBikeGroup.visible = m === 'fatbike';
      entry.rig.leftSkate.visible = m === 'skates';
      entry.rig.rightSkate.visible = m === 'skates';
      if (m === 'walk' && entry.state.speed > 0.6) {
        const s = Math.sin(elapsed * 8) * 0.42;
        entry.rig.leftLeg.rotation.x = s;
        entry.rig.rightLeg.rotation.x = -s;
        entry.rig.torso.position.set(0, 0.9, 0);
        entry.rig.torso.rotation.set(0, 0, 0);
      } else if (m === 'sled') {
        entry.rig.torso.position.set(0, 0.36, -0.18);
        entry.rig.torso.rotation.set(0, 0, 0);
        entry.rig.leftLeg.rotation.set(-1.35, 0.1, 0);
        entry.rig.rightLeg.rotation.set(-1.35, -0.1, 0);
      } else if (m === 'fatbike') {
        entry.rig.torso.position.set(0, 0.78, -0.2);
        entry.rig.torso.rotation.set(0.38, 0, 0);
        const p = Math.sin(elapsed * (4 + entry.state.speed * 0.6)) * 0.32;
        entry.rig.leftLeg.rotation.set(-0.62 + p, 0, 0);
        entry.rig.rightLeg.rotation.set(-0.62 - p, 0, 0);
        entry.rig.leftArm.rotation.set(-1.05, 0, -0.14);
        entry.rig.rightArm.rotation.set(-1.05, 0, 0.14);
        entry.rig.fatBikeFrontWheel.rotation.x += entry.state.speed * dt * 2.7;
        entry.rig.fatBikeRearWheel.rotation.x += entry.state.speed * dt * 2.7;
      } else {
        entry.rig.torso.position.set(0, 0.9, 0);
        entry.rig.torso.rotation.set(0, 0, 0);
        entry.rig.leftLeg.rotation.x = 0;
        entry.rig.rightLeg.rotation.x = 0;
      }
    }

    // Smoothly animate Evening Aurora Borealis Curtain
    const targetAurora = isDusk && this.auroraEnabled ? 0.92 : 0;
    this.auroraOpacity = THREE.MathUtils.damp(this.auroraOpacity, targetAurora, 2.2, dt);
    this.auroraMesh.visible = this.auroraOpacity > 0.01;
    if (this.auroraMesh.visible) {
      this.auroraMat.uniforms.uTime.value = elapsed;
      this.auroraMat.uniforms.uOpacity.value = this.auroraOpacity;
    }

    // 4. Float & spin Badges
    for (const b of COLLECTIBLES) {
      const mesh = this.world.badgeMeshes.get(b.id);
      if (mesh && mesh.visible) {
        mesh.rotation.y = elapsed * 1.9 + b.id;
        mesh.position.y =
          getTerrainHeight(b.x, b.z) + b.heightOffset + Math.sin(elapsed * 2.6 + b.id) * 0.22;
      }
    }

    // 5. Chimney Smoke Particles
    for (let i = 0; i < this.smokeCount; i++) {
      const s = this.smokeSlots[i];
      if (!s.active) {
        if (Math.random() < dt * 2.4 && this.world.smokeSources.length > 0) {
          const src = this.world.smokeSources[i % this.world.smokeSources.length];
          s.active = true;
          s.x = src.x + (Math.random() - 0.5) * 0.5;
          s.y = src.y;
          s.z = src.z + (Math.random() - 0.5) * 0.5;
          s.vx = 0.55 + Math.random() * 0.35;
          s.vy = 1.7 + Math.random() * 0.8;
          s.vz = 0.25;
          s.age = 0;
          s.maxAge = 3.6;
        }
      } else {
        s.age += dt;
        if (s.age >= s.maxAge) {
          s.active = false;
          this.smokePositions[i * 3 + 1] = -999;
        } else {
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.z += s.vz * dt;
          this.smokePositions[i * 3] = s.x;
          this.smokePositions[i * 3 + 1] = s.y;
          this.smokePositions[i * 3 + 2] = s.z;
        }
      }
    }
    this.smokeGeo.attributes.position.needsUpdate = true;
  }

  private updateParticles(dt: number): void {
    for (let i = 0; i < this.sprayCount; i++) {
      const slot = this.spraySlots[i];
      if (!slot.active) continue;
      slot.age += dt;
      if (slot.age >= slot.maxAge) {
        slot.active = false;
        this.sprayPositions[i * 3 + 1] = -999;
      } else {
        slot.vy -= 14 * dt;
        slot.x += slot.vx * dt;
        slot.y += slot.vy * dt;
        slot.z += slot.vz * dt;
        this.sprayPositions[i * 3] = slot.x;
        this.sprayPositions[i * 3 + 1] = slot.y;
        this.sprayPositions[i * 3 + 2] = slot.z;
      }
    }
    this.sprayGeo.attributes.position.needsUpdate = true;

    const activeSnow = Math.round(this.snowFlakeCount * this.snowIntensity);
    if (activeSnow > 0) {
      const centerX = this.phase === 'title' || this.phase === 'cinematic' ? this.camPos.x : this.px;
      const centerY = this.phase === 'title' || this.phase === 'cinematic' ? this.camPos.y : this.py;
      const centerZ = this.phase === 'title' || this.phase === 'cinematic' ? this.camPos.z : this.pz;
      const windX = 0.6 + this.snowIntensity * 6.5;
      const fallBase = 2.2 + this.snowIntensity * 4.8;

      for (let i = 0; i < activeSnow; i++) {
        const idx = i * 3;
        this.snowPositions[idx] += (Math.sin(i + this.lastTimeMs * 0.001) * 0.9 + windX * 0.35) * dt;
        this.snowPositions[idx + 1] -= (fallBase + (i % 5) * 0.45) * dt;
        this.snowPositions[idx + 2] += (0.5 + windX * 0.22) * dt;

        if (
          this.snowPositions[idx + 1] < centerY - 12 ||
          Math.abs(this.snowPositions[idx] - centerX) > 48 ||
          Math.abs(this.snowPositions[idx + 2] - centerZ) > 48
        ) {
          this.snowPositions[idx] = centerX + (Math.random() - 0.5) * 90;
          this.snowPositions[idx + 1] = centerY + 18 + Math.random() * 18;
          this.snowPositions[idx + 2] = centerZ + (Math.random() - 0.5) * 90;
        }
      }
      this.snowGeo.attributes.position.needsUpdate = true;
    }
  }

  private resolveCollisions(speedHoriz: number, dt: number): void {
    const playerRadius = this.movementMode === 'walk' ? 0.42 : 0.66;
    for (let i = 0; i < this.world.obstacleBoxes.length; i++) {
      const b = this.world.obstacleBoxes[i];
      const baseB = getTerrainHeight(b.x, b.z);
      if (this.py > baseB + b.height) continue;
      const dx = this.px - b.x;
      const dz = this.pz - b.z;
      const ox = b.halfW + playerRadius - Math.abs(dx);
      const oz = b.halfD + playerRadius - Math.abs(dz);
      if (ox > 0 && oz > 0) {
        if (ox < oz) {
          this.px += dx > 0 ? ox : -ox;
          if (this.movementMode !== 'walk') this.vx *= -0.35;
          else this.vx = 0;
        } else {
          this.pz += dz > 0 ? oz : -oz;
          if (this.movementMode !== 'walk') this.vz *= -0.35;
          else this.vz = 0;
        }
        if (this.movementMode !== 'walk' && speedHoriz > 5) {
          this.camShake = Math.min(0.5, speedHoriz * 0.022);
          this.audio.playBump();
          this.spawnSnowSpray(this.px, this.py + 0.5, this.pz, 0, 0, 8);
        }
      }
    }

    for (let i = 0; i < this.world.obstacleCircles.length; i++) {
      const c = this.world.obstacleCircles[i];
      const baseC = getTerrainHeight(c.x, c.z);
      if (this.py > baseC + c.height) continue;
      const dx = this.px - c.x;
      const dz = this.pz - c.z;
      const dist = Math.hypot(dx, dz);
      const minD = c.radius + playerRadius;
      if (dist < minD && dist > 0.001) {
        const nx = dx / dist;
        const nz = dz / dist;
        this.px = c.x + nx * minD;
        this.pz = c.z + nz * minD;
        const dot = this.vx * nx + this.vz * nz;
        if (dot < 0) {
          if (this.movementMode !== 'walk') {
            this.vx -= 1.35 * dot * nx;
            this.vz -= 1.35 * dot * nz;
            this.vx *= 0.65;
            this.vz *= 0.65;
            if (speedHoriz > 6) {
              this.camShake = Math.min(0.45, speedHoriz * 0.02);
              this.audio.playBump();
            }
          } else {
            this.vx -= dot * nx;
            this.vz -= dot * nz;
          }
        }
      }
    }

    for (let i = 0; i < this.world.orientedObstacleBoxes.length; i++) {
      const b = this.world.orientedObstacleBoxes[i];
      if (b.disabled) continue;
      if (this.py + 1.65 < b.minY || this.py > b.maxY) continue;
      const dx = this.px - b.x;
      const dz = this.pz - b.z;
      const lx = dx * b.cos - dz * b.sin;
      const lz = dx * b.sin + dz * b.cos;
      const ox = b.halfW + playerRadius - Math.abs(lx);
      const oz = b.halfD + playerRadius - Math.abs(lz);
      if (ox > 0 && oz > 0) {
        let plx = 0;
        let plz = 0;
        if (ox < oz) {
          plx = lx > 0 ? ox : -ox;
        } else {
          plz = lz > 0 ? oz : -oz;
        }
        const wx = plx * b.cos + plz * b.sin;
        const wz = -plx * b.sin + plz * b.cos;
        this.px += wx;
        this.pz += wz;

        const len = Math.hypot(wx, wz);
        if (len > 0.0001) {
          const nx = wx / len;
          const nz = wz / len;
          const dot = this.vx * nx + this.vz * nz;
          if (dot < 0) {
            if (this.movementMode !== 'walk') {
              this.vx -= 1.35 * dot * nx;
              this.vz -= 1.35 * dot * nz;
              this.vx *= 0.65;
              this.vz *= 0.65;
            } else {
              this.vx -= dot * nx;
              this.vz -= dot * nz;
            }
          }
        }
      }
    }

    // Dynamic Moving Lift Vehicle Collisions (Cabins & Chairs physically push & carry the player!)
    if (!this.onLiftId) {
      for (let i = 0; i < this.world.animatedChairs.length; i++) {
        const ch = this.world.animatedChairs[i];
        const chPos = ch.group.position;
        const isGondola = ch.liftId === 'gondola';
        const isTele = ch.liftId === 'telepherique';
        const minRelY = isTele ? -5.85 : isGondola ? -3.98 : -3.55;
        const maxRelY = isTele ? -3.1 : isGondola ? -1.52 : -1.62;
        if (this.py + 1.75 < chPos.y + minRelY || this.py > chPos.y + maxRelY) continue;

        const halfW = isTele ? 1.9 : isGondola ? 1.32 : 1.65;
        const halfD = isTele ? 2.6 : isGondola ? 1.28 : 0.68;
        const zOffset = isTele || isGondola ? 0 : 0.12;

        const cos = Math.cos(ch.group.rotation.y);
        const sin = Math.sin(ch.group.rotation.y);
        const dx = this.px - chPos.x;
        const dz = this.pz - chPos.z;
        const lx = dx * cos - dz * sin;
        const lz = dx * sin + dz * cos - zOffset;

        const ox = halfW + playerRadius - Math.abs(lx);
        const oz = halfD + playerRadius - Math.abs(lz);
        if (ox > 0 && oz > 0) {
          let plx = 0;
          let plz = 0;
          if (ox < oz) {
            plx = lx >= 0 ? ox : -ox;
          } else {
            plz = lz >= 0 ? oz : -oz;
          }
          const wx = plx * cos + plz * sin;
          const wz = -plx * sin + plz * cos;

          // Push player cleanly outside cabin/chair AND carry along with vehicle motion
          this.px += wx + ch.vel.x * dt * 0.85;
          this.pz += wz + ch.vel.z * dt * 0.85;

          const len = Math.hypot(wx, wz) || 1;
          const nx = wx / len;
          const nz = wz / len;

          // Transfer vehicle momentum + lateral shove
          this.vx = THREE.MathUtils.lerp(this.vx, ch.vel.x * 1.45, 0.78) + nx * 5.2;
          this.vz = THREE.MathUtils.lerp(this.vz, ch.vel.z * 1.45, 0.78) + nz * 5.2;

          if (this.liftImpactCooldown <= 0) {
            this.liftImpactCooldown = 0.38;
            if (this.isGrounded) {
              this.vy = 2.8;
              this.isGrounded = false;
              this.airTime = 0;
            }
            this.camShake = Math.max(this.camShake, 0.34);
            this.audio.playBump();
            this.spawnSnowSpray(this.px, this.py + 0.65, this.pz, ch.vel.x, ch.vel.z, 10);
          }
        }
      }
    }
  }

  private updateWalkSimulation(dt: number): void {
    const isPov = this.cameraMode === 'firstperson';
    const arrowTurnInput =
      (this.heldKeys.has('ArrowLeft') ? 1 : 0) - (this.heldKeys.has('ArrowRight') ? 1 : 0);
    const strafeInput =
      (this.heldKeys.has('KeyD') ? 1 : 0) -
      (this.heldKeys.has('KeyA') || this.heldKeys.has('KeyQ') ? 1 : 0);
    const turnInput = isPov
      ? arrowTurnInput
      : (this.isLeftHeld() ? 1 : 0) - (this.isRightHeld() ? 1 : 0);
    const forwardHeld = this.isForwardHeld();
    const backHeld = this.isBackHeld();
    const sprintHeld = this.isSprintHeld();

    this.yaw += turnInput * 2.5 * dt;
    _forward.set(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    _right.set(-Math.cos(this.yaw), 0, Math.sin(this.yaw));

    const moveDir = (forwardHeld ? 1 : 0) - (backHeld ? 1 : 0);
    const strafeDir = isPov ? strafeInput : 0;
    const walkSpeed = sprintHeld ? 9.8 : 5.6;

    const dampRate = this.liftImpactCooldown > 0 ? 2.2 : 10;
    if (moveDir !== 0 || strafeDir !== 0) {
      const rawX = _forward.x * moveDir + _right.x * strafeDir;
      const rawZ = _forward.z * moveDir + _right.z * strafeDir;
      const len = Math.hypot(rawX, rawZ) || 1;
      const targetVx = (rawX / len) * walkSpeed;
      const targetVz = (rawZ / len) * walkSpeed;
      this.vx = THREE.MathUtils.damp(this.vx, targetVx, this.liftImpactCooldown > 0 ? 2.6 : 8.5, dt);
      this.vz = THREE.MathUtils.damp(this.vz, targetVz, this.liftImpactCooldown > 0 ? 2.6 : 8.5, dt);
    } else {
      this.vx = THREE.MathUtils.damp(this.vx, 0, dampRate, dt);
      this.vz = THREE.MathUtils.damp(this.vz, 0, dampRate, dt);
    }

    if (this.isGrounded) {
      this.coyoteTimer = 0.14;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
      this.vy -= 24.0 * dt;
    }

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer -= dt;
      if (this.coyoteTimer > 0) {
        this.jumpBufferTimer = 0;
        this.coyoteTimer = 0;
        this.isGrounded = false;
        this.vy = 8.4;
        this.audio.playJump();
      }
    }

    this.px += this.vx * dt;
    this.pz += this.vz * dt;

    const distFromCenter = Math.hypot(this.px, this.pz - WORLD_PLAYABLE_CENTER_Z);
    if (distFromCenter > WORLD_PLAYABLE_RADIUS) {
      const nx = this.px / distFromCenter;
      const nz = (this.pz - WORLD_PLAYABLE_CENTER_Z) / distFromCenter;
      this.px = nx * WORLD_PLAYABLE_RADIUS;
      this.pz = WORLD_PLAYABLE_CENTER_Z + nz * WORLD_PLAYABLE_RADIUS;
    }

    const speedHoriz = Math.hypot(this.vx, this.vz);
    this.resolveCollisions(speedHoriz, dt);

    const groundY = getWalkableGroundHeight(this.px, this.pz, this.py);
    if (this.isGrounded) {
      this.py = groundY;
      this.vy = 0;
    } else {
      this.py += this.vy * dt;
      if (this.py <= groundY) {
        this.py = groundY;
        this.vy = 0;
        this.isGrounded = true;
        this.audio.playLand(0.4);
      }
    }

    this.skier.root.position.set(this.px, this.py, this.pz);
    this.skier.root.rotation.set(0, this.yaw, 0);
    this.skier.bodyTilt.rotation.set(0, 0, 0);
    this.skier.leftLeg.position.set(-0.18, 0.86, 0);
    this.skier.rightLeg.position.set(0.18, 0.86, 0);
    this.skier.leftLeg.rotation.y = 0;
    this.skier.rightLeg.rotation.y = 0;
    this.skier.leftLeg.rotation.z = 0;
    this.skier.rightLeg.rotation.z = 0;
    this.skier.torso.position.y = 0.9;
    this.skier.torso.rotation.set(speedHoriz > 1 ? 0.08 : 0, 0, 0);
    this.skier.head.rotation.y = 0;

    if (speedHoriz > 0.4 && this.isGrounded) {
      this.walkStridePhase += dt * (sprintHeld ? 11 : 8);
      const swing = Math.sin(this.walkStridePhase) * (sprintHeld ? 0.62 : 0.45);
      this.skier.leftLeg.rotation.x = swing;
      this.skier.rightLeg.rotation.x = -swing;
      this.skier.leftArm.rotation.x = -swing * 0.72;
      this.skier.rightArm.rotation.x = this.playerCocoaTimer > 0 ? -0.78 : swing * 0.72;

      this.footstepAccum += dt * (sprintHeld ? 2.95 : 2.15);
      if (this.footstepAccum >= 1) {
        this.footstepAccum -= 1;
        const zone = getZoneInfo(this.px, this.pz);
        this.audio.playFootstep(this.insideBuilding ? 'wood' : zone.surface);
      }
    } else {
      this.footstepAccum = 0.75;
      this.skier.leftLeg.rotation.x = THREE.MathUtils.damp(this.skier.leftLeg.rotation.x, 0, 12, dt);
      this.skier.rightLeg.rotation.x = THREE.MathUtils.damp(this.skier.rightLeg.rotation.x, 0, 12, dt);
      this.skier.leftArm.rotation.x = THREE.MathUtils.damp(this.skier.leftArm.rotation.x, 0, 12, dt);
      this.skier.rightArm.rotation.x = THREE.MathUtils.damp(
        this.skier.rightArm.rotation.x,
        this.playerCocoaTimer > 0 ? -0.78 : 0,
        12,
        dt
      );
    }

    this.skier.scarf.rotation.x = 0.1 + Math.sin(this.lastTimeMs * 0.008) * (0.04 + speedHoriz * 0.01);
    this.skier.shadowPlane.visible = true;
    const heightAbove = Math.max(0, this.py - groundY);
    this.skier.shadowPlane.position.y = -heightAbove + 0.04;
  }

  private updateSkatesSimulation(dt: number): void {
    const turnInput = (this.isLeftHeld() ? 1 : 0) - (this.isRightHeld() ? 1 : 0);
    const forwardHeld = this.isForwardHeld();
    const brakeHeld = this.isBackHeld();
    const sprintHeld = this.isSprintHeld();
    const zone = getZoneInfo(this.px, this.pz);
    const onIce = zone.surface === 'ice';
    const speedHoriz = Math.hypot(this.vx, this.vz);

    const skateModel = getEquipmentModel('skates', this.equippedGear.skateId);
    const grabHeld = this.isSprintHeld() || this.heldKeys.has('KeyR');
    if (this.isGrounded) {
      this.coyoteTimer = 0.14;
      const turnRate =
        (onIce ? 2.8 : 2.1) *
        skateModel.handlingMult *
        (0.55 + 0.45 * Math.min(1, speedHoriz / 8));
      this.yaw += turnInput * turnRate * dt;

      _forward.set(Math.sin(this.yaw), 0, Math.cos(this.yaw));
      _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

      if (forwardHeld) {
        const push = (onIce ? (sprintHeld ? 16.5 : 12.2) : 6.2) * skateModel.speedMult;
        this.vx += _forward.x * push * dt;
        this.vz += _forward.z * push * dt;
      } else if (onIce) {
        // Gentle coast boost on ice
        const curForward = this.vx * _forward.x + this.vz * _forward.z;
        if (curForward > 1.5 && curForward < 7) {
          this.vx += _forward.x * 0.6 * dt;
          this.vz += _forward.z * 0.6 * dt;
        }
      }

      const vForward = this.vx * _forward.x + this.vz * _forward.z;
      const vLateral = this.vx * _right.x + this.vz * _right.z;

      const edgeGrip = (onIce ? 5.6 : 8.5) * skateModel.handlingMult;
      const newLateral = vLateral * Math.exp(-edgeGrip * dt);

      const baseDrag = onIce ? 0.16 : 1.5;
      const brakeDrag = brakeHeld ? (onIce ? 3.2 : 4.5) : 0;
      const newForward = vForward * Math.exp(-(baseDrag + brakeDrag) * dt);

      this.vx = _forward.x * newForward + _right.x * newLateral;
      this.vz = _forward.z * newForward + _right.z * newLateral;

      const maxSpeed = (onIce ? (sprintHeld ? 18.5 : 14.5) : 6.4) * skateModel.speedMult;
      const curSpd = Math.hypot(this.vx, this.vz);
      if (curSpd > maxSpeed) {
        const ratio = maxSpeed / curSpd;
        this.vx *= ratio;
        this.vz *= ratio;
      }

      if (onIce && curSpd > 3.5 && (Math.abs(turnInput) > 0 || brakeHeld)) {
        if (Math.random() < 0.55) {
          this.spawnSnowSpray(this.px, this.py + 0.05, this.pz, -this.vx, -this.vz, 2);
        }
      }
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
      this.airTime += dt;
      this.vy -= 22.0 * dt;
      if (turnInput !== 0) {
        const spin = turnInput * 6.0 * dt;
        this.yaw += spin;
        this.airSpinRad += Math.abs(spin);
      }
      if (forwardHeld) {
        this.airFlipRad += 5.1 * dt;
      } else if (brakeHeld) {
        this.airFlipRad -= 5.1 * dt;
      }
      if (grabHeld) {
        this.airGrabHeld = true;
        this.airGrabLabel = 'Arabesque Aérienne';
      } else {
        this.airGrabHeld = false;
      }
    }

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer -= dt;
      if (this.coyoteTimer > 0) {
        this.jumpBufferTimer = 0;
        this.coyoteTimer = 0;
        this.isGrounded = false;
        this.airTime = 0;
        this.airSpinRad = 0;
        this.airFlipRad = 0;
        this.airGrabHeld = false;
        this.airGrabLabel = '';
        this.flatTrickType = 'none';
        this.flatTrickTimer = 0;
        this.vy = 9.5;
        this.audio.playJump();
        if (onIce) this.spawnSnowSpray(this.px, this.py, this.pz, this.vx, this.vz, 6);
      }
    }

    this.px += this.vx * dt;
    this.pz += this.vz * dt;

    const distFromCenter = Math.hypot(this.px, this.pz - WORLD_PLAYABLE_CENTER_Z);
    if (distFromCenter > WORLD_PLAYABLE_RADIUS) {
      const nx = this.px / distFromCenter;
      const nz = (this.pz - WORLD_PLAYABLE_CENTER_Z) / distFromCenter;
      this.px = nx * WORLD_PLAYABLE_RADIUS;
      this.pz = WORLD_PLAYABLE_CENTER_Z + nz * WORLD_PLAYABLE_RADIUS;
    }

    const curSpeed = Math.hypot(this.vx, this.vz);
    this.resolveCollisions(curSpeed, dt);

    const groundY = getWalkableGroundHeight(this.px, this.pz, this.py);
    if (this.isGrounded) {
      this.py = groundY;
      this.vy = 0;
    } else {
      this.py += this.vy * dt;
      if (this.py <= groundY) {
        this.py = groundY;
        this.vy = 0;
        this.isGrounded = true;
        if (this.airTime > 0.36) {
          const flips = Math.round(Math.abs(this.airFlipRad) / (Math.PI * 1.62));
          const spins180 = Math.round(this.airSpinRad / (Math.PI * 0.86));
          const parts: string[] = [];
          if (flips >= 1) {
            const flipName = this.airFlipRad >= 0 ? 'Frontflip' : 'Backflip';
            parts.push(flips >= 2 ? `Double ${flipName}` : flipName);
          }
          if (spins180 >= 1) {
            const spinName =
              spins180 === 1
                ? 'Salchow 180°'
                : spins180 === 2
                ? 'Axel 360°'
                : spins180 === 3
                ? 'Double Axel 540°'
                : `Triple Lutz ${spins180 * 180}°`;
            parts.push(spinName);
          }
          if (this.airGrabLabel) {
            parts.push(this.airGrabLabel);
          }
          if (parts.length > 0) {
            this.trickLabel = `Patinage · ${parts.join(' + ')}`;
            this.trickBannerTimer = 2.2;
            this.tricksLanded += 1;
            this.audio.playGatePass();
            this.checkAchievements();
          }
        }
        this.airFlipRad = 0;
        this.airGrabHeld = false;
        this.airGrabLabel = '';
        this.audio.playLand(0.45);
      }
    }

    this.skier.root.position.set(this.px, this.py + 0.04, this.pz);
    this.skier.root.rotation.set(0, this.yaw, 0);

    this.edgeLean = THREE.MathUtils.damp(
      this.edgeLean,
      turnInput * Math.min(1, curSpeed / 9) * 0.45,
      10,
      dt
    );

    if (this.isGrounded && this.flatTrickTimer > 0) {
      this.flatTrickTimer -= dt;
      if (this.flatTrickType === 'pirouette') {
        this.flatTrickSpin += dt * ((Math.PI * 2) / 1.15);
        this.skier.bodyTilt.rotation.set(0, this.flatTrickSpin, 0);
        this.skier.torso.rotation.set(0.06, 0, 0);
        this.skier.leftLeg.rotation.set(-0.22, 0.2, 0);
        this.skier.rightLeg.rotation.set(0.15, -0.3, 0.35);
        this.skier.leftArm.rotation.set(-1.35, 0, -0.35);
        this.skier.rightArm.rotation.set(-1.35, 0, 0.35);
      } else if (this.flatTrickType === 'arabesque') {
        this.skier.bodyTilt.rotation.set(0, 0, -this.edgeLean * 0.5);
        this.skier.torso.rotation.set(0.58, 0, 0);
        this.skier.leftLeg.rotation.set(-0.25, 0, 0);
        this.skier.rightLeg.rotation.set(1.06, 0, 0);
        this.skier.leftArm.rotation.set(0, 0, -1.24);
        this.skier.rightArm.rotation.set(0, 0, 1.24);
      }
      if (onIce && Math.random() < 0.4) {
        this.spawnSnowSpray(this.px, this.py + 0.06, this.pz, -this.vx * 0.5, -this.vz * 0.5, 2);
      }
      if (this.flatTrickTimer <= 0) {
        this.flatTrickType = 'none';
      }
    } else if (!this.isGrounded) {
      this.skier.bodyTilt.rotation.set(this.airFlipRad, 0, -this.edgeLean);
      if (this.airGrabHeld) {
        this.skier.torso.rotation.set(0.58, 0, 0);
        this.skier.leftLeg.rotation.set(-0.42, 0, 0);
        this.skier.rightLeg.rotation.set(1.02, 0, 0);
        this.skier.leftArm.rotation.set(0, 0, -1.25);
        this.skier.rightArm.rotation.set(0, 0, 1.25);
      } else {
        this.skier.torso.rotation.set(0.2, 0, 0);
        this.skier.leftLeg.rotation.set(-0.32, 0.15, 0);
        this.skier.rightLeg.rotation.set(-0.18, -0.15, 0);
        this.skier.leftArm.rotation.set(-0.3, 0, -0.65);
        this.skier.rightArm.rotation.set(-0.3, 0, 0.65);
      }
    } else {
      this.skier.bodyTilt.rotation.set(0, brakeHeld ? 0.42 : 0, -this.edgeLean);
      this.skier.torso.rotation.set(curSpeed > 2 ? 0.14 : 0, 0, 0);
      if (curSpeed > 0.8) {
        this.skateStridePhase += dt * (3.6 + curSpeed * 0.42);
        const stride = Math.sin(this.skateStridePhase);
        this.skier.leftLeg.rotation.set(stride * 0.36, 0.22, -Math.max(0, stride) * 0.18);
        this.skier.rightLeg.rotation.set(-stride * 0.36, -0.22, Math.max(0, -stride) * 0.18);
        this.skier.leftArm.rotation.set(-stride * 0.5, 0, -0.18);
        this.skier.rightArm.rotation.set(stride * 0.5, 0, 0.18);
      } else {
        this.skier.leftLeg.rotation.set(0, 0.12, 0);
        this.skier.rightLeg.rotation.set(0, -0.12, 0);
        this.skier.leftArm.rotation.set(0, 0, -0.1);
        this.skier.rightArm.rotation.set(0, 0, 0.1);
      }
    }

    this.skier.leftLeg.position.set(-0.18, 0.86, 0);
    this.skier.rightLeg.position.set(0.18, 0.86, 0);
    this.skier.head.rotation.y = 0;

    this.skier.scarf.rotation.x = 0.12 + Math.sin(this.lastTimeMs * 0.014) * (0.06 + curSpeed * 0.01);
    this.skier.shadowPlane.visible = true;
    const heightAbove = Math.max(0, this.py - groundY);
    this.skier.shadowPlane.position.y = -heightAbove + 0.04;
  }

  private updateRideSimulation(dt: number): void {
    const isBoard = this.movementMode === 'snowboard';
    const turnInput = (this.isLeftHeld() ? 1 : 0) - (this.isRightHeld() ? 1 : 0);
    const forwardHeld = this.isForwardHeld();
    const brakeHeld = this.isBackHeld();
    const grabHeld = this.isSprintHeld() || this.heldKeys.has('KeyR');
    const speedHoriz = Math.hypot(this.vx, this.vz);
    const zone = getZoneInfo(this.px, this.pz);

    const rideModel = isBoard
      ? getEquipmentModel('snowboard', this.equippedGear.snowboardId)
      : getEquipmentModel('ski', this.equippedGear.skiId);

    if (this.isGrounded) {
      this.coyoteTimer = 0.14;
      const turnRate =
        (isBoard ? 2.15 : 2.35) *
        rideModel.handlingMult *
        (0.45 + 0.55 * Math.min(1, speedHoriz / 10));
      this.yaw += turnInput * turnRate * dt;

      _forward.set(Math.sin(this.yaw), 0, Math.cos(this.yaw));
      _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

      getWalkableGroundNormal(this.px, this.pz, _normal, this.py);

      const g = (isBoard ? 13.8 : 14.5) * rideModel.speedMult;
      _slopeAccel.set(_normal.x * g, 0, _normal.z * g);
      this.vx += _slopeAccel.x * dt;
      this.vz += _slopeAccel.z * dt;

      if (forwardHeld) {
        const pushPower =
          (speedHoriz < 7 ? 7.2 : speedHoriz < 14 ? 4.8 : 2.8) * rideModel.speedMult;
        this.vx += _forward.x * pushPower * dt;
        this.vz += _forward.z * pushPower * dt;
      }

      const vForward = this.vx * _forward.x + this.vz * _forward.z;
      const vLateral = this.vx * _right.x + this.vz * _right.z;

      const edgeGrip =
        (zone.surface === 'ice' ? 2.2 : isBoard ? 6.4 : 7.8) * rideModel.handlingMult;
      const newLateral = vLateral * Math.exp(-edgeGrip * dt);

      const baseDrag =
        zone.surface === 'piste'
          ? 0.24
          : zone.surface === 'ice'
          ? 0.1
          : zone.surface === 'cobble'
          ? 0.65
          : 0.45;
      const brakeDrag = brakeHeld ? 2.8 : 0;
      const tuckBoost = forwardHeld ? 0.78 : 1.0;
      const newForward = vForward * Math.exp(-(baseDrag * tuckBoost + brakeDrag) * dt);

      this.vx = _forward.x * newForward + _right.x * newLateral;
      this.vz = _forward.z * newForward + _right.z * newLateral;

      const maxSpeed = 24.5 * rideModel.speedMult;
      const curSpd = Math.hypot(this.vx, this.vz);
      if (curSpd > maxSpeed) {
        const ratio = maxSpeed / curSpd;
        this.vx *= ratio;
        this.vz *= ratio;
      }

      if (curSpd > 3.2 && (Math.abs(turnInput) > 0 || brakeHeld || curSpd > 12)) {
        if (Math.random() < (brakeHeld ? 0.92 : 0.48)) {
          this.spawnSnowSpray(
            this.px - _forward.x * 0.8,
            this.py,
            this.pz - _forward.z * 0.8,
            -this.vx,
            -this.vz,
            brakeHeld ? 4 : 2
          );
        }
        this.trackTimer += dt;
        if (this.trackTimer > 0.045 && zone.surface !== 'cobble' && !this.insideBuilding) {
          this.trackTimer = 0;
          this.placeCarveTracks(this.px, this.py, this.pz, this.yaw);
        }
      }
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
      this.airTime += dt;
      this.vy -= 22.0 * dt;
      if (turnInput !== 0) {
        const spin = turnInput * (isBoard ? 5.4 : 4.8) * dt;
        this.yaw += spin;
        this.airSpinRad += Math.abs(spin);
      }
      if (forwardHeld) {
        this.airFlipRad += 5.0 * dt;
      } else if (brakeHeld) {
        this.airFlipRad -= 5.0 * dt;
      }
      if (grabHeld) {
        this.airGrabHeld = true;
        this.airGrabLabel = isBoard ? 'Method Grab' : 'Mute Grab';
      } else {
        this.airGrabHeld = false;
      }
    }

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer -= dt;
      if (this.coyoteTimer > 0) {
        this.jumpBufferTimer = 0;
        this.coyoteTimer = 0;
        this.isGrounded = false;
        this.airTime = 0;
        this.airSpinRad = 0;
        this.airFlipRad = 0;
        this.airGrabHeld = false;
        this.airGrabLabel = '';
        this.flatTrickType = 'none';
        this.flatTrickTimer = 0;
        this.vy = 10.2 + Math.min(3.5, speedHoriz * 0.14);
        this.audio.playJump();
        this.spawnSnowSpray(this.px, this.py, this.pz, this.vx, this.vz, 8);
      }
    }

    this.px += this.vx * dt;
    this.pz += this.vz * dt;

    const distFromCenter = Math.hypot(this.px, this.pz - WORLD_PLAYABLE_CENTER_Z);
    if (distFromCenter > WORLD_PLAYABLE_RADIUS) {
      const nx = this.px / distFromCenter;
      const nz = (this.pz - WORLD_PLAYABLE_CENTER_Z) / distFromCenter;
      this.px = nx * WORLD_PLAYABLE_RADIUS;
      this.pz = WORLD_PLAYABLE_CENTER_Z + nz * WORLD_PLAYABLE_RADIUS;
      this.vx -= nx * 10 * dt;
      this.vz -= nz * 10 * dt;
    }

    this.resolveCollisions(speedHoriz, dt);

    const groundY = getWalkableGroundHeight(this.px, this.pz, this.py);
    const prevGroundY = this.py;

    if (this.isGrounded) {
      const dropRate = (prevGroundY - groundY) / Math.max(dt, 0.001);
      if (dropRate > 11 && speedHoriz > 11) {
        this.isGrounded = false;
        this.vy = Math.max(1.5, speedHoriz * 0.22);
        this.airTime = 0;
        this.airSpinRad = 0;
        this.airFlipRad = 0;
        this.airGrabHeld = false;
        this.airGrabLabel = '';
      } else {
        this.py = groundY;
        this.vy = 0;
      }
    } else {
      this.py += this.vy * dt;
      if (this.py <= groundY) {
        const impact = Math.abs(this.vy);
        this.py = groundY;
        this.vy = 0;
        this.isGrounded = true;

        if (this.airTime > 0.38) {
          const flips = Math.round(Math.abs(this.airFlipRad) / (Math.PI * 1.62));
          const spins180 = Math.round(this.airSpinRad / (Math.PI * 0.86));
          const parts: string[] = [];
          if (flips >= 1 && spins180 >= 2) {
            parts.push(`${isBoard ? 'Rodeo' : 'Cork'} ${spins180 * 180}°`);
          } else {
            if (flips >= 1) {
              const flipName = this.airFlipRad >= 0 ? 'Frontflip' : 'Backflip';
              parts.push(flips >= 2 ? `Double ${flipName}` : flipName);
            }
            if (spins180 >= 1) {
              parts.push(`${spins180 * 180}°`);
            }
          }
          if (this.airGrabLabel) {
            parts.push(this.airGrabLabel);
          }

          if (parts.length > 0) {
            this.trickLabel = `${isBoard ? 'Snowboard' : 'Ski'} · ${parts.join(' + ')}`;
            this.trickBannerTimer = 2.2;
            this.tricksLanded += 1;
            this.audio.playGatePass();
            this.checkAchievements();
          } else if (this.airTime > 1.0) {
            this.trickLabel = isBoard ? 'Big Air Snowboard' : 'Grand Saut Alpin';
            this.trickBannerTimer = 1.6;
            this.tricksLanded += 1;
            this.checkAchievements();
          }
        }
        this.airFlipRad = 0;
        this.airGrabHeld = false;
        this.airGrabLabel = '';
        this.audio.playLand(impact / 16);
        this.spawnSnowSpray(this.px, this.py, this.pz, this.vx, this.vz, 10);
        if (impact > 11) {
          this.camShake = Math.min(0.45, (impact - 10) * 0.03);
        }
      }
    }

    this.skier.root.position.set(this.px, this.py, this.pz);
    this.skier.root.rotation.set(0, this.yaw, 0);

    getWalkableGroundNormal(this.px, this.pz, _normal, this.py);
    _forward.set(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    const slopePitch = this.isGrounded
      ? -Math.asin(THREE.MathUtils.clamp(_normal.dot(_forward), -0.75, 0.75))
      : THREE.MathUtils.clamp(-this.vy * 0.035, -0.45, 0.35);

    this.edgeLean = THREE.MathUtils.damp(
      this.edgeLean,
      turnInput * Math.min(1, speedHoriz / 10) * (isBoard ? 0.52 : 0.42),
      10,
      dt
    );
    const targetCrouch = !this.isGrounded
      ? this.airGrabHeld
        ? 0.7
        : 0.38
      : forwardHeld
      ? 0.32
      : brakeHeld
      ? 0.28
      : 0.14;
    this.crouch = THREE.MathUtils.damp(this.crouch, targetCrouch, 10, dt);

    let flatSpinOffset = 0;
    let flatPitchOffset = 0;
    if (this.isGrounded && this.flatTrickTimer > 0 && this.flatTrickType === 'butter') {
      this.flatTrickTimer -= dt;
      this.flatTrickSpin += dt * ((Math.PI * 2) / 0.95);
      flatSpinOffset = this.flatTrickSpin;
      flatPitchOffset = isBoard ? -0.26 : 0.24;
      if (Math.random() < 0.45) {
        this.spawnSnowSpray(this.px, this.py + 0.06, this.pz, -this.vx * 0.5, -this.vz * 0.5, 2);
      }
      if (this.flatTrickTimer <= 0) {
        this.flatTrickType = 'none';
      }
    }

    if (isBoard) {
      this.skier.leftSki.rotation.set(0, 0, 0);
      this.skier.rightSki.rotation.set(0, 0, 0);
      this.skier.bodyTilt.rotation.set(
        slopePitch + (this.isGrounded ? flatPitchOffset : this.airFlipRad),
        (brakeHeld && this.isGrounded ? 0.48 : 0) + flatSpinOffset,
        -this.edgeLean + (!this.isGrounded && this.airGrabHeld ? 0.52 : 0)
      );
      this.skier.torso.rotation.y = Math.PI * 0.5;
      this.skier.head.rotation.y = -Math.PI * 0.44;
      this.skier.leftLeg.position.set(0, 0.86, 0.25);
      this.skier.rightLeg.position.set(0, 0.86, -0.25);
      if (!this.isGrounded && this.airGrabHeld) {
        this.skier.leftLeg.rotation.set(-0.78, Math.PI * 0.5 + 0.2, -0.2);
        this.skier.rightLeg.rotation.set(-0.78, Math.PI * 0.5 - 0.18, 0.2);
        this.skier.leftArm.rotation.set(-1.25, 0, -0.7);
        this.skier.rightArm.rotation.set(0.35, 0, 0.82);
      } else {
        this.skier.leftLeg.rotation.set(-this.crouch * 0.34, Math.PI * 0.5 + 0.22, -0.14);
        this.skier.rightLeg.rotation.set(-this.crouch * 0.34, Math.PI * 0.5 - 0.18, 0.14);
        this.skier.leftArm.rotation.set(0, 0, -0.55);
        this.skier.rightArm.rotation.set(0, 0, 0.55);
      }
    } else {
      this.skier.torso.rotation.y = 0;
      this.skier.head.rotation.y = 0;
      this.skier.leftLeg.position.set(-0.18, 0.86, 0);
      this.skier.rightLeg.position.set(0.18, 0.86, 0);
      this.skier.bodyTilt.rotation.set(
        slopePitch + (this.isGrounded ? flatPitchOffset : this.airFlipRad),
        (brakeHeld && this.isGrounded ? 0.55 : 0) + flatSpinOffset,
        -this.edgeLean
      );
      if (!this.isGrounded && this.airGrabHeld) {
        // Mute Grab / Spread Eagle crossed skis
        this.skier.leftSki.rotation.set(0.24, -0.38, this.edgeLean * 0.4);
        this.skier.rightSki.rotation.set(-0.24, 0.38, this.edgeLean * 0.4);
        this.skier.leftLeg.rotation.set(-0.78, -0.15, 0);
        this.skier.rightLeg.rotation.set(-0.78, 0.15, 0);
        this.skier.leftArm.rotation.set(-0.6, 0, -0.52);
        this.skier.rightArm.rotation.set(-1.35, 0, -0.45);
      } else {
        this.skier.leftSki.rotation.set(0, 0, this.edgeLean * 0.5);
        this.skier.rightSki.rotation.set(0, 0, this.edgeLean * 0.5);
        this.skier.leftLeg.rotation.set(-this.crouch * 0.45, 0, 0);
        this.skier.rightLeg.rotation.set(-this.crouch * 0.45, 0, 0);
        const poleSwing =
          this.isGrounded && forwardHeld && speedHoriz < 12
            ? Math.sin(this.lastTimeMs * 0.01) * 0.45
            : 0;
        this.skier.leftArm.rotation.set(poleSwing, 0, 0);
        this.skier.rightArm.rotation.set(poleSwing, 0, 0);
      }
    }

    this.skier.torso.position.y = 0.9 - this.crouch * 0.24;
    this.skier.torso.rotation.x = this.crouch * 0.65;
    this.skier.scarf.rotation.x =
      0.15 + Math.sin(this.lastTimeMs * 0.016) * (0.08 + speedHoriz * 0.012);

    this.skier.shadowPlane.visible = true;
    const heightAboveGround = Math.max(0, this.py - groundY);
    this.skier.shadowPlane.position.y = -heightAboveGround + 0.04;
    const shadowScale = Math.max(0.35, 1 - heightAboveGround * 0.08);
    this.skier.shadowPlane.scale.setScalar(shadowScale);
    (this.skier.shadowPlane.material as THREE.MeshBasicMaterial).opacity = 0.5 * shadowScale;
  }

  private updateSledSimulation(dt: number): void {
    const turnInput = (this.isLeftHeld() ? 1 : 0) - (this.isRightHeld() ? 1 : 0);
    const forwardHeld = this.isForwardHeld();
    const brakeHeld = this.isBackHeld();
    const grabHeld = this.isSprintHeld() || this.heldKeys.has('KeyR');
    const speedHoriz = Math.hypot(this.vx, this.vz);
    const zone = getZoneInfo(this.px, this.pz);
    const isSecondarySlope = zone.id === 'blue-piste' || zone.id === 'south-piste';

    if (this.isGrounded) {
      this.coyoteTimer = 0.14;
      // Tighter, super-responsive alpine sled steering!
      const turnRate = 3.65 * (0.48 + 0.52 * Math.min(1, speedHoriz / 8));
      this.yaw += turnInput * turnRate * dt;

      _forward.set(Math.sin(this.yaw), 0, Math.cos(this.yaw));
      _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

      getWalkableGroundNormal(this.px, this.pz, _normal, this.py);

      // Low-drag steel runners accelerate fast down slopes (especially secondary pistes)
      const g = isSecondarySlope ? 18.4 : zone.surface === 'piste' ? 16.8 : 15.2;
      _slopeAccel.set(_normal.x * g, 0, _normal.z * g);
      this.vx += _slopeAccel.x * dt;
      this.vz += _slopeAccel.z * dt;

      if (forwardHeld) {
        const pushPower = speedHoriz < 8 ? 8.8 : speedHoriz < 18 ? 6.2 : 4.2;
        this.vx += _forward.x * pushPower * dt;
        this.vz += _forward.z * pushPower * dt;
      }

      const vForward = this.vx * _forward.x + this.vz * _forward.z;
      const vLateral = this.vx * _right.x + this.vz * _right.z;

      // Strong twin-steel-runner rail bite for sharp hairpin turns without washing out
      const edgeGrip = zone.surface === 'ice' ? 4.4 : 12.6;
      const newLateral = vLateral * Math.exp(-edgeGrip * dt);

      const baseDrag =
        isSecondarySlope
          ? 0.13
          : zone.surface === 'piste'
          ? 0.17
          : zone.surface === 'ice'
          ? 0.08
          : zone.surface === 'cobble'
          ? 0.55
          : 0.36;
      const brakeDrag = brakeHeld ? 3.8 : 0;
      const tuckBoost = forwardHeld ? 0.68 : 1.0;
      const newForward = vForward * Math.exp(-(baseDrag * tuckBoost + brakeDrag) * dt);

      this.vx = _forward.x * newForward + _right.x * newLateral;
      this.vz = _forward.z * newForward + _right.z * newLateral;

      const maxSpeed = isSecondarySlope ? 31.0 : zone.surface === 'piste' ? 28.0 : 23.0;
      const curSpd = Math.hypot(this.vx, this.vz);
      if (curSpd > maxSpeed) {
        const ratio = maxSpeed / curSpd;
        this.vx *= ratio;
        this.vz *= ratio;
      }

      if (curSpd > 3.5 && (Math.abs(turnInput) > 0 || brakeHeld || curSpd > 11)) {
        if (Math.random() < (brakeHeld ? 0.96 : 0.6)) {
          this.spawnSnowSpray(
            this.px - _forward.x * 0.65,
            this.py + 0.06,
            this.pz - _forward.z * 0.65,
            -this.vx,
            -this.vz,
            brakeHeld ? 5 : 2
          );
        }
        this.trackTimer += dt;
        if (this.trackTimer > 0.036 && zone.surface !== 'cobble' && !this.insideBuilding) {
          this.trackTimer = 0;
          this.placeCarveTracks(this.px, this.py, this.pz, this.yaw);
        }
      }
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
      this.airTime += dt;
      this.vy -= 22.5 * dt;
      if (turnInput !== 0) {
        const spin = turnInput * 5.6 * dt;
        this.yaw += spin;
        this.airSpinRad += Math.abs(spin);
      }
      if (forwardHeld) {
        this.airFlipRad += 4.8 * dt;
      } else if (brakeHeld) {
        this.airFlipRad -= 4.8 * dt;
      }
      if (grabHeld) {
        this.airGrabHeld = true;
        this.airGrabLabel = 'Aero Superman';
      } else {
        this.airGrabHeld = false;
      }
    }

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer -= dt;
      if (this.coyoteTimer > 0) {
        this.jumpBufferTimer = 0;
        this.coyoteTimer = 0;
        this.isGrounded = false;
        this.airTime = 0;
        this.airSpinRad = 0;
        this.airFlipRad = 0;
        this.airGrabHeld = false;
        this.airGrabLabel = '';
        this.flatTrickType = 'none';
        this.flatTrickTimer = 0;
        this.vy = 9.4 + Math.min(3.5, speedHoriz * 0.13);
        this.audio.playJump();
        this.spawnSnowSpray(this.px, this.py, this.pz, this.vx, this.vz, 8);
      }
    }

    this.px += this.vx * dt;
    this.pz += this.vz * dt;

    const distFromCenter = Math.hypot(this.px, this.pz - WORLD_PLAYABLE_CENTER_Z);
    if (distFromCenter > WORLD_PLAYABLE_RADIUS) {
      const nx = this.px / distFromCenter;
      const nz = (this.pz - WORLD_PLAYABLE_CENTER_Z) / distFromCenter;
      this.px = nx * WORLD_PLAYABLE_RADIUS;
      this.pz = WORLD_PLAYABLE_CENTER_Z + nz * WORLD_PLAYABLE_RADIUS;
      this.vx -= nx * 10 * dt;
      this.vz -= nz * 10 * dt;
    }

    this.resolveCollisions(speedHoriz, dt);

    // Check Compact Olympic Banked Ice Chute ("Piste Olympique de Luge")
    let chuteGroundY: number | null = null;
    let chuteBankRoll = 0;
    let inChute = false;
    if (
      this.pz >= OLYMPIC_LUGE_START.z - 5 &&
      this.pz <= OLYMPIC_LUGE_FINISH.z + 5 &&
      this.px > -238 &&
      this.px < -154
    ) {
      const roughT = THREE.MathUtils.clamp(
        (this.pz - OLYMPIC_LUGE_START.z) / (OLYMPIC_LUGE_FINISH.z - OLYMPIC_LUGE_START.z),
        0,
        1
      );
      const roughSample = getOlympicLugeSample(roughT);
      const alongOffset =
        (this.px - roughSample.x) * roughSample.tangentX +
        (this.pz - roughSample.z) * roughSample.tangentZ;
      const sample = getOlympicLugeSample(THREE.MathUtils.clamp(roughT + alongOffset / 355, 0, 1));
      const rightX = -sample.tangentZ;
      const rightZ = sample.tangentX;
      const lat = (this.px - sample.x) * rightX + (this.pz - sample.z) * rightZ;

      if (Math.abs(lat) < 3.55 && this.py >= sample.baseY - 1.6) {
        inChute = true;
        // Contain within banked ice chute walls smoothly
        if (Math.abs(lat) > 2.25) {
          const sign = lat > 0 ? 1 : -1;
          const clampedLat = sign * 2.25;
          const push = clampedLat - lat;
          this.px += rightX * push;
          this.pz += rightZ * push;
          const vLat = this.vx * rightX + this.vz * rightZ;
          if (vLat * sign > 0) {
            this.vx -= rightX * vLat * 1.25;
            this.vz -= rightZ * vLat * 1.25;
          }
        }
        // Assist forward glide down ice chute tangent
        this.vx += sample.tangentX * 15.5 * dt;
        this.vz += sample.tangentZ * 15.5 * dt;

        const uLat = Math.min(1, Math.abs(lat) / 2.65);
        const wallClimb = Math.pow(uLat, 2.15) * 1.45;
        const bankShift = -lat * Math.sin(sample.bankAngle) * 0.48;
        chuteGroundY = sample.baseY + Math.max(0, wallClimb + bankShift) + 0.08;
        chuteBankRoll = sample.bankAngle + (lat / 2.4) * 0.42;
      }
    }
    this.nearOlympicLuge = inChute;
    this.olympicBankRoll = THREE.MathUtils.damp(this.olympicBankRoll, inChute ? chuteBankRoll : 0, 10, dt);

    const groundY =
      chuteGroundY !== null ? chuteGroundY : getWalkableGroundHeight(this.px, this.pz, this.py);
    const prevGroundY = this.py;

    if (this.isGrounded) {
      const dropRate = (prevGroundY - groundY) / Math.max(dt, 0.001);
      if (!inChute && dropRate > 12 && speedHoriz > 12) {
        this.isGrounded = false;
        this.vy = Math.max(1.2, speedHoriz * 0.2);
        this.airTime = 0;
        this.airSpinRad = 0;
        this.airFlipRad = 0;
        this.airGrabHeld = false;
        this.airGrabLabel = '';
      } else {
        this.py = groundY;
        this.vy = 0;
      }
    } else {
      this.py += this.vy * dt;
      if (this.py <= groundY) {
        const impact = Math.abs(this.vy);
        this.py = groundY;
        this.vy = 0;
        this.isGrounded = true;

        if (this.airTime > 0.38) {
          const flips = Math.round(Math.abs(this.airFlipRad) / (Math.PI * 1.62));
          const spins180 = Math.round(this.airSpinRad / (Math.PI * 0.86));
          const parts: string[] = [];
          if (flips >= 1) {
            const flipName = this.airFlipRad >= 0 ? 'Frontflip' : 'Backflip';
            parts.push(flips >= 2 ? `Double ${flipName}` : flipName);
          }
          if (spins180 >= 1) {
            parts.push(`${spins180 * 180}°`);
          }
          if (this.airGrabLabel) {
            parts.push(this.airGrabLabel);
          }
          if (parts.length > 0) {
            this.trickLabel = `Luge · ${parts.join(' + ')}`;
            this.trickBannerTimer = 2.2;
            this.tricksLanded += 1;
            this.audio.playGatePass();
            this.checkAchievements();
          }
        }
        this.airFlipRad = 0;
        this.airGrabHeld = false;
        this.airGrabLabel = '';
        this.audio.playLand(impact / 15);
        this.spawnSnowSpray(this.px, this.py, this.pz, this.vx, this.vz, 12);
        if (impact > 10) {
          this.camShake = Math.min(0.45, (impact - 9) * 0.03);
        }
      }
    }

    this.skier.root.position.set(this.px, this.py, this.pz);
    this.skier.root.rotation.set(0, this.yaw, 0);

    getWalkableGroundNormal(this.px, this.pz, _normal, this.py);
    _forward.set(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    const slopePitch = this.isGrounded
      ? -Math.asin(THREE.MathUtils.clamp(_normal.dot(_forward), -0.75, 0.75))
      : THREE.MathUtils.clamp(-this.vy * 0.032, -0.42, 0.32);

    this.edgeLean = THREE.MathUtils.damp(
      this.edgeLean,
      turnInput * Math.min(1, speedHoriz / 8) * 0.62,
      10,
      dt
    );
    this.crouch = THREE.MathUtils.damp(this.crouch, forwardHeld ? 0.55 : 0.2, 10, dt);

    let flatSpinOffset = 0;
    if (this.isGrounded && this.flatTrickTimer > 0 && this.flatTrickType === 'butter') {
      this.flatTrickTimer -= dt;
      this.flatTrickSpin += dt * ((Math.PI * 2) / 0.85);
      flatSpinOffset = this.flatTrickSpin;
      if (Math.random() < 0.65) {
        this.spawnSnowSpray(this.px, this.py + 0.06, this.pz, -this.vx * 0.5, -this.vz * 0.5, 3);
      }
      if (this.flatTrickTimer <= 0) {
        this.flatTrickType = 'none';
      }
    }

    this.skier.bodyTilt.rotation.set(
      slopePitch + (this.isGrounded ? 0 : this.airFlipRad),
      (brakeHeld && this.isGrounded ? 0.25 : 0) + flatSpinOffset,
      -this.edgeLean * 0.78 + this.olympicBankRoll
    );

    // Seated alpine sled rider posture
    this.skier.torso.position.set(0, 0.36, -0.18);
    this.skier.torso.rotation.set(
      forwardHeld ? 0.34 : brakeHeld ? -0.28 : -0.1,
      0,
      -this.edgeLean * 0.35
    );
    this.skier.head.rotation.y = 0;
    this.skier.leftLeg.position.set(-0.17, 0.42, -0.1);
    this.skier.rightLeg.position.set(0.17, 0.42, -0.1);

    if (!this.isGrounded && this.airGrabHeld) {
      this.skier.leftLeg.rotation.set(-0.15, 0, -0.2);
      this.skier.rightLeg.rotation.set(-0.15, 0, 0.2);
      this.skier.leftArm.rotation.set(-2.35, 0, -0.25);
      this.skier.rightArm.rotation.set(-2.35, 0, 0.25);
    } else {
      const legBrace = brakeHeld && this.isGrounded ? -1.05 : -1.42;
      this.skier.leftLeg.rotation.set(legBrace, 0.12, 0);
      this.skier.rightLeg.rotation.set(legBrace, -0.12, 0);
      this.skier.leftArm.rotation.set(-0.88 - turnInput * 0.14, 0, -0.18);
      this.skier.rightArm.rotation.set(-0.88 + turnInput * 0.14, 0, 0.18);
    }

    this.skier.scarf.rotation.x =
      0.22 + Math.sin(this.lastTimeMs * 0.024) * (0.1 + speedHoriz * 0.014);

    this.skier.shadowPlane.visible = true;
    const heightAboveGround = Math.max(0, this.py - groundY);
    this.skier.shadowPlane.position.y = -heightAboveGround + 0.04;
    const shadowScale = Math.max(0.35, 1 - heightAboveGround * 0.08);
    this.skier.shadowPlane.scale.setScalar(shadowScale);
    (this.skier.shadowPlane.material as THREE.MeshBasicMaterial).opacity = 0.5 * shadowScale;
  }

  private updateFatBikeSimulation(dt: number): void {
    const turnInput = (this.isLeftHeld() ? 1 : 0) - (this.isRightHeld() ? 1 : 0);
    const forwardHeld = this.isForwardHeld();
    const brakeHeld = this.isBackHeld();
    const sprintHeld = this.isSprintHeld();
    const grabHeld = sprintHeld || this.heldKeys.has('KeyR');
    const speedHoriz = Math.hypot(this.vx, this.vz);
    const zone = getZoneInfo(this.px, this.pz);

    this.bikeSteer = THREE.MathUtils.damp(this.bikeSteer, turnInput * 0.42, 12, dt);

    if (this.isGrounded) {
      this.coyoteTimer = 0.14;
      const turnRate = 2.75 * (0.48 + 0.52 * Math.min(1, speedHoriz / 8));
      this.yaw += turnInput * turnRate * dt;

      _forward.set(Math.sin(this.yaw), 0, Math.cos(this.yaw));
      _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

      getWalkableGroundNormal(this.px, this.pz, _normal, this.py);

      const g = 13.0;
      _slopeAccel.set(_normal.x * g, 0, _normal.z * g);
      this.vx += _slopeAccel.x * dt;
      this.vz += _slopeAccel.z * dt;

      if (forwardHeld) {
        const push = sprintHeld ? 17.5 : 12.6;
        this.vx += _forward.x * push * dt;
        this.vz += _forward.z * push * dt;
      }

      const vForward = this.vx * _forward.x + this.vz * _forward.z;
      const vLateral = this.vx * _right.x + this.vz * _right.z;

      const edgeGrip = zone.surface === 'ice' ? 4.2 : 11.4;
      const newLateral = vLateral * Math.exp(-edgeGrip * dt);

      const baseDrag =
        zone.surface === 'cobble' ? 0.35 : zone.surface === 'piste' ? 0.25 : 0.42;
      const brakeDrag = brakeHeld ? 5.6 : 0;
      const newForward = vForward * Math.exp(-(baseDrag + brakeDrag) * dt);

      this.vx = _forward.x * newForward + _right.x * newLateral;
      this.vz = _forward.z * newForward + _right.z * newLateral;

      const maxSpeed = sprintHeld ? 24.5 : 19.5;
      const curSpd = Math.hypot(this.vx, this.vz);
      if (curSpd > maxSpeed) {
        const ratio = maxSpeed / curSpd;
        this.vx *= ratio;
        this.vz *= ratio;
      }

      this.bikeWheelAngle += (newForward * dt) / 0.365;
      if (forwardHeld || Math.abs(newForward) > 0.6) {
        this.bikePedalPhase += dt * (4.0 + Math.abs(newForward) * 0.72);
      }

      if (curSpd > 3.5 && (brakeHeld || Math.abs(turnInput) > 0.2)) {
        if (Math.random() < (brakeHeld ? 0.85 : 0.42)) {
          this.spawnSnowSpray(
            this.px - _forward.x * 0.7,
            this.py + 0.06,
            this.pz - _forward.z * 0.7,
            -this.vx,
            -this.vz,
            brakeHeld ? 4 : 2
          );
        }
        this.trackTimer += dt;
        if (this.trackTimer > 0.045 && zone.surface !== 'cobble' && !this.insideBuilding) {
          this.trackTimer = 0;
          this.placeCarveTracks(this.px, this.py, this.pz, this.yaw);
        }
      }
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
      this.airTime += dt;
      this.vy -= 22.5 * dt;
      if (turnInput !== 0) {
        const spin = turnInput * 5.0 * dt;
        this.yaw += spin;
        this.airSpinRad += Math.abs(spin);
      }
      if (forwardHeld) {
        this.airFlipRad += 4.6 * dt;
      } else if (brakeHeld) {
        this.airFlipRad -= 4.6 * dt;
      }
      if (grabHeld) {
        this.airGrabHeld = true;
        this.airGrabLabel = 'No-Hander';
      } else {
        this.airGrabHeld = false;
      }
    }

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer -= dt;
      if (this.coyoteTimer > 0) {
        this.jumpBufferTimer = 0;
        this.coyoteTimer = 0;
        this.isGrounded = false;
        this.airTime = 0;
        this.airSpinRad = 0;
        this.airFlipRad = 0;
        this.airGrabHeld = false;
        this.airGrabLabel = '';
        this.flatTrickType = 'none';
        this.flatTrickTimer = 0;
        this.vy = 9.2 + Math.min(2.8, speedHoriz * 0.12);
        this.audio.playJump();
        this.spawnSnowSpray(this.px, this.py, this.pz, this.vx, this.vz, 8);
      }
    }

    this.px += this.vx * dt;
    this.pz += this.vz * dt;

    const distFromCenter = Math.hypot(this.px, this.pz - WORLD_PLAYABLE_CENTER_Z);
    if (distFromCenter > WORLD_PLAYABLE_RADIUS) {
      const nx = this.px / distFromCenter;
      const nz = (this.pz - WORLD_PLAYABLE_CENTER_Z) / distFromCenter;
      this.px = nx * WORLD_PLAYABLE_RADIUS;
      this.pz = WORLD_PLAYABLE_CENTER_Z + nz * WORLD_PLAYABLE_RADIUS;
    }

    this.resolveCollisions(speedHoriz, dt);

    const groundY = getWalkableGroundHeight(this.px, this.pz, this.py);
    const prevGroundY = this.py;

    if (this.isGrounded) {
      const dropRate = (prevGroundY - groundY) / Math.max(dt, 0.001);
      if (dropRate > 12 && speedHoriz > 11) {
        this.isGrounded = false;
        this.vy = Math.max(1.4, speedHoriz * 0.18);
        this.airTime = 0;
        this.airSpinRad = 0;
        this.airFlipRad = 0;
        this.airGrabHeld = false;
        this.airGrabLabel = '';
      } else {
        this.py = groundY;
        this.vy = 0;
      }
    } else {
      this.py += this.vy * dt;
      if (this.py <= groundY) {
        const impact = Math.abs(this.vy);
        this.py = groundY;
        this.vy = 0;
        this.isGrounded = true;

        if (this.airTime > 0.4) {
          const flips = Math.round(Math.abs(this.airFlipRad) / (Math.PI * 1.62));
          const spins180 = Math.round(this.airSpinRad / (Math.PI * 0.86));
          const parts: string[] = [];
          if (flips >= 1) parts.push(this.airFlipRad >= 0 ? 'Frontflip' : 'Backflip');
          if (spins180 >= 1) parts.push(`${spins180 * 180}°`);
          if (this.airGrabLabel) parts.push(this.airGrabLabel);
          if (parts.length > 0) {
            this.trickLabel = `Fat Bike · ${parts.join(' + ')}`;
            this.trickBannerTimer = 2.2;
            this.tricksLanded += 1;
            this.audio.playGatePass();
            this.checkAchievements();
          }
        }
        this.airFlipRad = 0;
        this.airGrabHeld = false;
        this.airGrabLabel = '';
        this.audio.playLand(impact / 15);
        this.spawnSnowSpray(this.px, this.py, this.pz, this.vx, this.vz, 10);
      }
    }

    this.skier.root.position.set(this.px, this.py, this.pz);
    this.skier.root.rotation.set(0, this.yaw, 0);

    getWalkableGroundNormal(this.px, this.pz, _normal, this.py);
    _forward.set(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    const slopePitch = this.isGrounded
      ? -Math.asin(THREE.MathUtils.clamp(_normal.dot(_forward), -0.75, 0.75))
      : THREE.MathUtils.clamp(-this.vy * 0.032, -0.42, 0.32);

    this.edgeLean = THREE.MathUtils.damp(
      this.edgeLean,
      turnInput * Math.min(1, speedHoriz / 8) * 0.42,
      10,
      dt
    );

    let wheeliePitch = 0;
    let barspinYaw = 0;
    if (this.isGrounded && this.flatTrickTimer > 0 && this.flatTrickType === 'butter') {
      this.flatTrickTimer -= dt;
      this.flatTrickSpin += dt * ((Math.PI * 2) / 0.9);
      wheeliePitch = -0.38;
      barspinYaw = this.flatTrickSpin;
      if (this.flatTrickTimer <= 0) this.flatTrickType = 'none';
    }

    this.skier.bodyTilt.rotation.set(
      slopePitch + (this.isGrounded ? wheeliePitch : this.airFlipRad),
      0,
      -this.edgeLean
    );
    this.skier.fatBikeFrontFork.rotation.y = this.bikeSteer + barspinYaw;
    this.skier.fatBikeFrontWheel.rotation.x = this.bikeWheelAngle;
    this.skier.fatBikeRearWheel.rotation.x = this.bikeWheelAngle;

    this.skier.torso.position.set(0, 0.78, -0.2);
    this.skier.torso.rotation.set(0.38, 0, -this.edgeLean * 0.24);
    this.skier.head.rotation.y = 0;
    this.skier.leftLeg.position.set(-0.15, 0.78, -0.18);
    this.skier.rightLeg.position.set(0.15, 0.78, -0.18);
    const pedalSwing = Math.sin(this.bikePedalPhase) * 0.34;
    this.skier.leftLeg.rotation.set(-0.62 + pedalSwing, 0, 0);
    this.skier.rightLeg.rotation.set(-0.62 - pedalSwing, 0, 0);

    if (!this.isGrounded && this.airGrabHeld) {
      this.skier.leftArm.rotation.set(-0.2, 0, -0.95);
      this.skier.rightArm.rotation.set(-0.2, 0, 0.95);
    } else {
      this.skier.leftArm.rotation.set(-1.05, 0, -this.bikeSteer * 0.35 - 0.14);
      this.skier.rightArm.rotation.set(-1.05, 0, -this.bikeSteer * 0.35 + 0.14);
    }

    this.skier.scarf.rotation.x =
      0.16 + Math.sin(this.lastTimeMs * 0.018) * (0.08 + speedHoriz * 0.012);
    this.skier.shadowPlane.visible = true;
    const heightAboveGround = Math.max(0, this.py - groundY);
    this.skier.shadowPlane.position.y = -heightAboveGround + 0.04;
    const shadowScale = Math.max(0.35, 1 - heightAboveGround * 0.08);
    this.skier.shadowPlane.scale.setScalar(shadowScale);
    (this.skier.shadowPlane.material as THREE.MeshBasicMaterial).opacity = 0.5 * shadowScale;
  }

  private checkAchievements(): void {
    const unlock = (id: string) => {
      if (this.unlockedAchievements.has(id)) return;
      const def = ACHIEVEMENTS.find((a) => a.id === id);
      if (!def) return;
      this.unlockedAchievements.add(id);
      this.recentAchievement = { id: def.id, title: def.title, reward: def.reward };
      this.recentAchievementTimer = 4.2;
      this.audio.playAchievementUnlock();
    };

    const speedKmh = Math.hypot(this.vx, this.vz) * 3.6;
    const zone = getZoneInfo(this.px, this.pz);

    if (this.tricksLanded >= 1 && (this.movementMode === 'ski' || this.movementMode === 'snowboard')) {
      unlock('ski-first-trick');
    }
    if ((this.movementMode === 'ski' || this.movementMode === 'snowboard') && !this.onLiftId && speedKmh >= 75) {
      unlock('ski-speed-75');
    }
    if (this.bestSlalomSec !== null) {
      unlock('ski-slalom-finish');
      if (this.bestSlalomSec < 38) unlock('ski-slalom-gold');
    }
    if (
      this.movementMode === 'sled' &&
      !this.onLiftId &&
      (speedKmh >= 45 || this.flatTrickType === 'butter')
    ) {
      unlock('luge-first-glide');
    }
    if (this.movementMode === 'sled' && !this.onLiftId && speedKmh >= 75) {
      unlock('luge-speed-75');
    }
    if (this.bestSledSec !== null) {
      unlock('luge-course-finish');
    }
    if (
      zone.id === 'frozen-lake' &&
      this.movementMode === 'skates' &&
      (this.flatTrickTimer > 0 || this.trickLabel.startsWith('Patinage'))
    ) {
      unlock('skate-lake-trick');
    }
    if (zone.id === 'frozen-lake' && this.movementMode === 'skates' && speedKmh >= 50) {
      unlock('skate-ice-sprint');
    }
    if (this.collectedBadges.size >= 5) unlock('explore-badges-5');
    if (this.collectedBadges.size >= COLLECTIBLES.length) unlock('explore-badges-all');
    if (this.discoveredLandmarks.size >= LANDMARKS.length) unlock('explore-all-landmarks');
    if (this.doorsOpened >= 3) unlock('village-doors-armoires');
    if (this.sleepCount >= 1) unlock('village-sleep-bed');
    if (this.hotChocolatesShared >= 1) unlock('village-cocoa-friend');
  }

  private updateAudioSpatial(dt: number): void {
    let minChaletDist = 999;
    for (let i = 0; i < this.world.chaletPositions.length; i++) {
      const c = this.world.chaletPositions[i];
      const d = Math.hypot(this.px - c.x, this.pz - c.z);
      if (d < minChaletDist) minChaletDist = d;
    }
    let minHearthDist = 999;
    for (let i = 0; i < this.world.hearthPositions.length; i++) {
      const h = this.world.hearthPositions[i];
      const d = Math.hypot(this.px - h.x, this.py - h.y, this.pz - h.z);
      if (d < minHearthDist) minHearthDist = d;
    }
    const zone = getZoneInfo(this.px, this.pz);
    const altitudeM = Math.round(1450 + this.py * 6.2);
    const speedMs = this.onLiftId ? 4.5 : Math.hypot(this.vx, this.vz);
    this.audio.updateSpatialAmbience({
      speedMs,
      edgeAmount: this.edgeLean,
      isGrounded: this.isGrounded,
      isBraking: this.isBackHeld(),
      onChairlift: this.onLiftId !== null,
      movementMode: this.movementMode,
      surface: this.insideBuilding ? 'wood' : zone.surface,
      altitudeM,
      insideBuilding: this.insideBuilding,
      distToNearestChalet: minChaletDist,
      distToNearestHearth: minHearthDist,
      dt,
    });
  }

  private checkQuestProgress(): void {
    const zone = getZoneInfo(this.px, this.pz);
    const completeQuest = (id: string) => {
      if (this.completedQuests.has(id)) return;
      this.completedQuests.add(id);
      const q = QUESTS.find((item) => item.id === id);
      if (q) {
        this.audio.playDiscoveryChime();
        this.recentDiscovery = `Quête accomplie : ${q.title}`;
        this.recentDiscoveryTimer = 3.5;
      }
    };

    if (Math.hypot(this.px - 0, this.pz - 305) < 28) {
      completeQuest('q-village-heart');
    }
    if (this.insideBuilding !== null) {
      completeQuest('q-visit-chalet');
    }
    if (zone.id === 'frozen-lake' && this.movementMode === 'skates') {
      completeQuest('q-frozen-lake');
    }
    if (
      Math.hypot(this.px - GONDOLA_TOP.x, this.pz - GONDOLA_TOP.z) < 42 ||
      (this.onLiftId === 'gondola' && this.liftDirection === 'up' && this.liftProgress > 0.9)
    ) {
      completeQuest('q-gondola-summit');
    }
    if (
      Math.hypot(this.px - CHAIRLIFT_TOP.x, this.pz - CHAIRLIFT_TOP.z) < 42 ||
      (this.onLiftId === 'chairlift' && this.liftDirection === 'up' && this.liftProgress > 0.9)
    ) {
      completeQuest('q-west-chairlift');
    }
    if (this.insideBuilding === 'Chapelle Saint-Bernard') {
      completeQuest('q-chapel-visit');
    }
    if (
      this.movementMode === 'sled' &&
      (zone.id === 'blue-piste' || zone.id === 'south-piste' || this.nearOlympicLuge) &&
      Math.hypot(this.vx, this.vz) > 12.5
    ) {
      completeQuest('q-sled-run');
    }
    if (
      Math.hypot(this.px - TELEPHERIQUE_TOP.x, this.pz - TELEPHERIQUE_TOP.z) < 46 ||
      Math.hypot(this.px - SUMMIT_CAMP_POS.x, this.pz - SUMMIT_CAMP_POS.z) < 34 ||
      (this.onLiftId === 'telepherique' && this.liftDirection === 'up' && this.liftProgress > 0.9)
    ) {
      completeQuest('q-telepherique-camp');
    }
    if (this.insideBuilding === 'Cinéma Le Flocon d’Or') {
      completeQuest('q-cinema-flocon');
    }
  }

  private updateSimulation(dt: number): void {
    if (this.recentDiscoveryTimer > 0) {
      this.recentDiscoveryTimer -= dt;
      if (this.recentDiscoveryTimer <= 0) this.recentDiscovery = null;
    }
    if (this.recentAchievementTimer > 0) {
      this.recentAchievementTimer -= dt;
      if (this.recentAchievementTimer <= 0) this.recentAchievement = null;
    }
    if (this.sleepingTimer > 0) {
      this.sleepingTimer = Math.max(0, this.sleepingTimer - dt);
    }
    if (this.trickBannerTimer > 0) {
      this.trickBannerTimer -= dt;
      if (this.trickBannerTimer <= 0) this.trickLabel = '';
    }
    if (this.slalomFinishTimer > 0) {
      this.slalomFinishTimer -= dt;
      if (this.slalomFinishTimer <= 0) this.slalomFinishedMessage = null;
    }
    if (this.sledFinishTimer > 0) {
      this.sledFinishTimer -= dt;
      if (this.sledFinishTimer <= 0) this.sledFinishedMessage = null;
    }
    if (this.camShake > 0) {
      this.camShake = Math.max(0, this.camShake - dt * 2.4);
    }
    if (this.liftImpactCooldown > 0) {
      this.liftImpactCooldown = Math.max(0, this.liftImpactCooldown - dt);
    }
    if (this.playerCocoaTimer > 0) {
      this.playerCocoaTimer = Math.max(0, this.playerCocoaTimer - dt);
      if (this.playerCocoaTimer <= 0) {
        this.skier.cocoaMug.visible = false;
      }
    }

    if (this.photoCaptureDelay > 0) {
      this.photoCaptureDelay = Math.max(0, this.photoCaptureDelay - dt);
    }
    if (this.poseTimer > 0) {
      this.poseTimer = Math.max(0, this.poseTimer - dt);
      if (this.poseTimer <= 0) this.activePose = null;
    }

    // 1. Two-Way Gondola Cabin, South Chairlift & Grand Téléphérique Ride Mode
    if (this.onLiftId && this.ridingVehicle) {
      const lookTurn = (this.isLeftHeld() ? 1 : 0) - (this.isRightHeld() ? 1 : 0);
      this.liftLookOffset = THREE.MathUtils.clamp(
        this.liftLookOffset + lookTurn * 1.4 * dt,
        -Math.PI,
        Math.PI
      );

      const bottom =
        this.onLiftId === 'gondola'
          ? GONDOLA_BOTTOM
          : this.onLiftId === 'telepherique'
            ? TELEPHERIQUE_BOTTOM
            : CHAIRLIFT_BOTTOM;
      const top =
        this.onLiftId === 'gondola'
          ? GONDOLA_TOP
          : this.onLiftId === 'telepherique'
            ? TELEPHERIQUE_TOP
            : CHAIRLIFT_TOP;
      const lineYaw = Math.atan2(top.x - bottom.x, top.z - bottom.z);
      const ux = Math.sin(lineYaw);
      const uz = Math.cos(lineYaw);

      if (this.onLiftId === 'telepherique') {
        const pose = getLiftCircuitPose('telepherique', this.ridingVehicle.t, _liftPos);
        this.liftProgress = this.liftDirection === 'up' ? pose.lineT : 1 - pose.lineT;
        if (
          (this.liftDirection === 'up' && pose.lineT >= 0.96) ||
          (this.liftDirection === 'down' && pose.lineT <= 0.04)
        ) {
          const isUp = this.liftDirection === 'up';
          this.exitLiftInternal();
          const station = isUp ? top : bottom;
          this.px = station.x + (isUp ? ux : -ux) * 11.5;
          this.pz = station.z + (isUp ? uz : -uz) * 11.5;
          this.py = getWalkableGroundHeight(this.px, this.pz);
          this.vx = 0;
          this.vz = 0;
          this.yaw = isUp ? lineYaw : lineYaw + Math.PI;
          this.isGrounded = true;
          this.audio.playDiscoveryChime();
          this.checkQuestProgress();
        } else {
          this.applyLiftPassengerPose(pose.yaw);
          this.checkQuestProgress();
          this.audio.updateSkiLoop(0, 0, false, false, true);
          return;
        }
      } else if (this.liftDirection === 'up') {
        this.liftProgress = THREE.MathUtils.clamp(this.ridingVehicle.t / 0.46, 0, 1);
        if (this.ridingVehicle.t >= 0.456 && this.ridingVehicle.t < 0.5) {
          this.exitLiftInternal();
          this.px = top.x + ux * 10.5;
          this.pz = top.z + uz * 10.5;
          this.py = getWalkableGroundHeight(this.px, this.pz);
          this.vx = 0;
          this.vz = 0;
          this.yaw = lineYaw;
          this.isGrounded = true;
          this.audio.playDiscoveryChime();
          this.checkQuestProgress();
        } else {
          const pose = getLiftCircuitPose(this.onLiftId, this.ridingVehicle.t, _liftPos);
          this.applyLiftPassengerPose(pose.yaw);
          this.checkQuestProgress();
          this.audio.updateSkiLoop(0, 0, false, false, true);
          return;
        }
      } else {
        this.liftProgress = THREE.MathUtils.clamp((this.ridingVehicle.t - 0.5) / 0.46, 0, 1);
        if (this.ridingVehicle.t >= 0.955 || this.ridingVehicle.t < 0.04) {
          this.exitLiftInternal();
          this.px = bottom.x - ux * 10.5;
          this.pz = bottom.z - uz * 10.5;
          this.py = getWalkableGroundHeight(this.px, this.pz);
          this.vx = 0;
          this.vz = 0;
          this.yaw = lineYaw + Math.PI;
          this.isGrounded = true;
          this.audio.playDiscoveryChime();
          this.checkQuestProgress();
        } else {
          const pose = getLiftCircuitPose(this.onLiftId, this.ridingVehicle.t, _liftPos);
          this.applyLiftPassengerPose(pose.yaw);
          this.checkQuestProgress();
          this.audio.updateSkiLoop(0, 0, false, false, true);
          return;
        }
      }
    }

    // 2. Check Walkable Christmas Chalet, Cinema & Chapel Interiors (Oriented Bounds!)
    let currentInterior: string | null = null;
    for (let i = 0; i < INTERIOR_ZONES.length; i++) {
      const iz = INTERIOR_ZONES[i];
      const dx = this.px - iz.x;
      const dz = this.pz - iz.z;
      const lx = dx * iz.cos - dz * iz.sin;
      const lz = dx * iz.sin + dz * iz.cos;
      if (Math.abs(lx) <= iz.halfW && Math.abs(lz) <= iz.halfD) {
        currentInterior = iz.name;
        break;
      }
    }
    this.insideBuilding = currentInterior;

    // 3. Dispatch Walk / Ice Skates / Sled / Fat Bike / Ski & Snowboard simulation
    if (this.sleepingTimer <= 0) {
      if (this.movementMode === 'walk') {
        this.updateWalkSimulation(dt);
      } else if (this.movementMode === 'skates') {
        this.updateSkatesSimulation(dt);
      } else if (this.movementMode === 'sled') {
        this.updateSledSimulation(dt);
      } else if (this.movementMode === 'fatbike') {
        this.updateFatBikeSimulation(dt);
      } else {
        this.updateRideSimulation(dt);
      }
    }

    // Apply Expressive Character Pose Animation Override (K)
    if (this.activePose && this.poseTimer > 0) {
      const waveAnim = Math.sin(this.lastTimeMs * 0.012);
      if (this.activePose === 'peace') {
        this.skier.leftArm.rotation.set(-0.4, 0, -0.45);
        this.skier.rightArm.rotation.set(-2.25, 0.2, 0.38);
        this.skier.head.rotation.z = 0.14;
      } else if (this.activePose === 'ski_pro') {
        this.skier.torso.rotation.x = 0.48;
        this.skier.leftArm.rotation.set(-0.92, 0, -0.32);
        this.skier.rightArm.rotation.set(-0.92, 0, 0.32);
        this.skier.leftLeg.rotation.x = -0.35;
        this.skier.rightLeg.rotation.x = -0.35;
      } else if (this.activePose === 'wave') {
        this.skier.rightArm.rotation.set(-2.55, 0, 0.35 + waveAnim * 0.28);
        this.skier.leftArm.rotation.set(-0.2, 0, -0.25);
      } else if (this.activePose === 'celebrate') {
        this.skier.leftArm.rotation.set(-2.75, 0, -0.38);
        this.skier.rightArm.rotation.set(-2.75, 0, 0.38);
        this.skier.torso.rotation.x = -0.12;
      }
    }

    // Record Replay Frame at 15 Hz
    this.replaySampleAccum += dt;
    if (this.replaySampleAccum >= REPLAY_SAMPLE_INTERVAL) {
      this.replaySampleAccum -= REPLAY_SAMPLE_INTERVAL;
      this.replayClock += REPLAY_SAMPLE_INTERVAL;
      this.replayBuffer.push({
        t: this.replayClock,
        x: this.px,
        y: this.py,
        z: this.pz,
        yaw: this.yaw,
        mode: this.movementMode,
        crouch: this.crouch,
        speed: Math.hypot(this.vx, this.vz),
        trick: this.trickLabel,
        lean: this.edgeLean,
        bikeSteer: this.bikeSteer,
      });
      if (this.replayBuffer.length > MAX_REPLAY_FRAMES) {
        this.replayBuffer.shift();
      }
    }

    this.nearPhotographer =
      Math.hypot(this.px - PHOTOGRAPHER_POS.x, this.pz - PHOTOGRAPHER_POS.z) < 14 &&
      this.py < 20;

    this.updateAudioSpatial(dt);
    this.checkAchievements();

    // 4. Nearby NPC & Interactive Prop Detection (doors, armoires, beds)
    let closestNpc: AnimatedNpc | null = null;
    let closestDist = this.insideBuilding ? 6.2 : 4.8;
    for (const npc of this.world.animatedNpcs) {
      if (!npc.rig.root.visible) continue;
      const d = Math.hypot(this.px - npc.x, this.pz - npc.z);
      if (d < closestDist && Math.abs(this.py - npc.rig.root.position.y) < 2.2) {
        closestDist = d;
        closestNpc = npc;
      }
    }
    this.nearbyNpc = closestNpc;
    if (
      this.activeDialogue &&
      (!closestNpc || Math.hypot(this.px - closestNpc.x, this.pz - closestNpc.z) > 7.5)
    ) {
      this.activeDialogue = null;
    }

    let closestProp: InteractivePropHandle | null = null;
    let bestPropScore = 2.85;
    const chestY = this.py + 0.9;
    for (let i = 0; i < this.world.interactiveProps.length; i++) {
      const prop = this.world.interactiveProps[i];
      if (prop.disabled) continue;
      const dH = Math.hypot(this.px - prop.worldX, this.pz - prop.worldZ);
      const dV = Math.abs(chestY - prop.worldY);
      if (dH < bestPropScore && dV < 1.65) {
        bestPropScore = dH;
        closestProp = prop;
      }
    }
    this.nearbyProp = closestProp;

    // 5. Collectibles, Landmarks & Quests
    for (const b of COLLECTIBLES) {
      if (this.collectedBadges.has(b.id)) continue;
      const by = getTerrainHeight(b.x, b.z) + b.heightOffset;
      if (
        Math.hypot(this.px - b.x, this.pz - b.z) < 3.2 &&
        Math.abs(this.py + 1.0 - by) < 3.2
      ) {
        this.collectedBadges.add(b.id);
        const mesh = this.world.badgeMeshes.get(b.id);
        if (mesh) mesh.visible = false;
        this.audio.playBadgePickup();
        this.recentDiscovery = `Insigne trouvé : ${b.label}`;
        this.recentDiscoveryTimer = 2.6;
      }
    }

    for (const lm of LANDMARKS) {
      if (this.discoveredLandmarks.has(lm.id)) continue;
      if (Math.hypot(this.px - lm.x, this.pz - lm.z) < lm.radius) {
        this.discoveredLandmarks.add(lm.id);
        this.audio.playDiscoveryChime();
        this.recentDiscovery = `${lm.name} — ${lm.description}`;
        this.recentDiscoveryTimer = 3.5;
      }
    }

    this.checkQuestProgress();

    // 6. Slalom Challenge (Ski or Snowboard)
    if (this.movementMode === 'ski' || this.movementMode === 'snowboard') {
      if (!this.slalomActive) {
        if (
          Math.hypot(this.px - SLALOM_START.x, this.pz - SLALOM_START.z) < 8.5 &&
          this.vz > 1
        ) {
          this.slalomActive = true;
          this.slalomGateIndex = 0;
          this.slalomTimeSec = 0;
          this.slalomFinishedMessage = null;
          this.audio.playGatePass();
        }
      } else {
        this.slalomTimeSec += dt;
        if (this.slalomGateIndex < SLALOM_GATES.length) {
          const g = SLALOM_GATES[this.slalomGateIndex];
          if (
            this.pz >= g.z - 2 &&
            this.pz <= g.z + 5 &&
            Math.abs(this.px - g.x) < g.width * 0.65
          ) {
            this.slalomGateIndex++;
            this.audio.playGatePass();
          } else if (this.pz > g.z + 10) {
            this.slalomTimeSec += 2.0;
            this.slalomGateIndex++;
          }
        }

        if (Math.hypot(this.px - SLALOM_FINISH.x, this.pz - SLALOM_FINISH.z) < 11) {
          this.slalomActive = false;
          const finalTime = Number(this.slalomTimeSec.toFixed(1));
          const isRecord = this.bestSlalomSec === null || finalTime < this.bestSlalomSec;
          if (isRecord) this.bestSlalomSec = finalTime;
          this.slalomFinishedMessage = isRecord
            ? `Nouveau record Slalom : ${finalTime.toFixed(1)} s`
            : `Slalom terminé : ${finalTime.toFixed(1)} s`;
          this.slalomFinishTimer = 4.5;
          this.audio.playDiscoveryChime();
        } else if (this.pz > SLALOM_FINISH.z + 35) {
          this.slalomActive = false;
        }
      }
    }

    // 7. Secondary-Slope Sledding Chrono Challenge (Luge on Piste Bleue)
    if (this.movementMode === 'sled') {
      if (!this.sledRunActive) {
        if (
          Math.hypot(this.px - SLED_START.x, this.pz - SLED_START.z) < 10.5 &&
          this.vz > 1
        ) {
          this.sledRunActive = true;
          this.sledGateIndex = 0;
          this.sledTimeSec = 0;
          this.sledFinishedMessage = null;
          this.audio.playGatePass();
        }
      } else {
        this.sledTimeSec += dt;
        if (this.sledGateIndex < SLED_GATES.length) {
          const g = SLED_GATES[this.sledGateIndex];
          if (
            this.pz >= g.z - 2.5 &&
            this.pz <= g.z + 6 &&
            Math.abs(this.px - g.x) < g.width * 0.65
          ) {
            this.sledGateIndex++;
            this.audio.playGatePass();
          } else if (this.pz > g.z + 11) {
            this.sledTimeSec += 1.5;
            this.sledGateIndex++;
          }
        }

        if (Math.hypot(this.px - SLED_FINISH.x, this.pz - SLED_FINISH.z) < 12) {
          this.sledRunActive = false;
          const finalTime = Number(this.sledTimeSec.toFixed(1));
          const isRecord = this.bestSledSec === null || finalTime < this.bestSledSec;
          if (isRecord) this.bestSledSec = finalTime;
          this.sledFinishedMessage = isRecord
            ? `Nouveau record Luge : ${finalTime.toFixed(1)} s`
            : `Descente en Luge terminée : ${finalTime.toFixed(1)} s`;
          this.sledFinishTimer = 4.5;
          this.audio.playDiscoveryChime();
        } else if (this.pz > SLED_FINISH.z + 40) {
          this.sledRunActive = false;
        }
      }
    }
  }

  private applyLiftPassengerPose(poseYaw: number): void {
    const cabinCenterX = _liftPos.x;
    const cabinCenterZ = _liftPos.z;
    this.yaw = poseYaw;

    if (this.onLiftId === 'gondola') {
      this.px = cabinCenterX;
      this.py = _liftPos.y - 3.35;
      this.pz = cabinCenterZ;
      this.skier.root.visible = false;
    } else if (this.onLiftId === 'telepherique') {
      this.px = cabinCenterX;
      this.py = _liftPos.y - 5.45;
      this.pz = cabinCenterZ;
      this.skier.root.visible = false;
    } else {
      this.px = cabinCenterX;
      this.py = _liftPos.y - 2.9;
      this.pz = cabinCenterZ;
      this.skier.root.visible = true;
      this.skier.root.position.set(this.px, this.py - 0.55, this.pz);
      this.skier.root.rotation.set(0, poseYaw, 0);
      this.skier.bodyTilt.rotation.set(0, 0, 0);
      this.skier.torso.rotation.set(0, 0, 0);
      this.skier.head.rotation.set(0, 0, 0);
      this.skier.leftLeg.position.set(-0.18, 0.86, 0);
      this.skier.rightLeg.position.set(0.18, 0.86, 0);
      this.skier.leftLeg.rotation.set(-1.25, 0, 0);
      this.skier.rightLeg.rotation.set(-1.25, 0, 0);
      this.skier.leftArm.rotation.set(-0.35, 0, 0);
      this.skier.rightArm.rotation.set(-0.35, 0, 0);
      this.skier.shadowPlane.visible = false;
    }
  }

  private getCinematicCaption(): string {
    const u = THREE.MathUtils.clamp(this.cinematicElapsed / CINEMATIC_DURATION, 0, 1);
    if (u < 0.28) {
      return 'Bienvenue à Val-Blanche · Le Glacier du Sommet à 2 480 mètres';
    }
    if (u < 0.56) {
      return 'Deux versants alpins reliés par télécabine et télésiège panoramique';
    }
    if (u < 0.82) {
      return 'La Chapelle Saint-Bernard, le Grand Hôtel et les chalets illuminés pour Noël';
    }
    return 'Place de Noël de Val-Blanche · Bonne exploration et joyeuses fêtes !';
  }

  private sampleReplayFrame(): ReplayFrame {
    const firstT = this.replayBuffer[0].t;
    const targetT = firstT + this.replayTime;
    let lo = 0;
    let hi = this.replayBuffer.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (this.replayBuffer[mid].t <= targetT) lo = mid;
      else hi = mid;
    }
    const a = this.replayBuffer[lo];
    const b = this.replayBuffer[hi];
    const span = Math.max(0.0001, b.t - a.t);
    const alpha = THREE.MathUtils.clamp((targetT - a.t) / span, 0, 1);
    let dy = b.yaw - a.yaw;
    while (dy > Math.PI) dy -= Math.PI * 2;
    while (dy < -Math.PI) dy += Math.PI * 2;
    return {
      t: targetT,
      x: THREE.MathUtils.lerp(a.x, b.x, alpha),
      y: THREE.MathUtils.lerp(a.y, b.y, alpha),
      z: THREE.MathUtils.lerp(a.z, b.z, alpha),
      yaw: a.yaw + dy * alpha,
      mode: a.mode,
      crouch: THREE.MathUtils.lerp(a.crouch, b.crouch, alpha),
      speed: THREE.MathUtils.lerp(a.speed, b.speed, alpha),
      trick: b.trick || a.trick,
      lean: THREE.MathUtils.lerp(a.lean, b.lean, alpha),
      bikeSteer: THREE.MathUtils.lerp(a.bikeSteer, b.bikeSteer, alpha),
    };
  }

  private updateReplaySimulation(dt: number): void {
    if (this.replayBuffer.length < 2) {
      this.stopReplay();
      return;
    }
    const firstT = this.replayBuffer[0].t;
    const lastT = this.replayBuffer[this.replayBuffer.length - 1].t;
    const duration = Math.max(0.1, lastT - firstT);
    if (this.replayPlaying) {
      const speedMult = this.replayCameraMode === 'cinematic' ? this.replaySpeed * 0.65 : this.replaySpeed;
      this.replayTime += dt * speedMult;
      if (this.replayTime >= duration) {
        this.replayTime = 0;
      }
    }
    const f = this.sampleReplayFrame();
    this.px = f.x;
    this.py = f.y;
    this.pz = f.z;
    this.yaw = f.yaw;
    this.movementMode = f.mode;
    this.applyGearVisibility();
    this.skier.root.visible = true;
    this.skier.root.position.set(f.x, f.y, f.z);
    this.skier.root.rotation.set(0, f.yaw, 0);
    this.skier.bodyTilt.rotation.set(0, 0, -f.lean * 0.7);
    this.skier.fatBikeFrontFork.rotation.y = f.bikeSteer;
    this.skier.torso.visible = this.replayCameraMode !== 'pov';
    if (f.mode === 'fatbike') {
      this.skier.torso.position.set(0, 0.78, -0.2);
      this.skier.torso.rotation.set(0.38, 0, 0);
      this.skier.fatBikeFrontWheel.rotation.x += f.speed * dt * 2.7;
      this.skier.fatBikeRearWheel.rotation.x += f.speed * dt * 2.7;
    } else if (f.mode === 'sled') {
      this.skier.torso.position.set(0, 0.36, -0.18);
      this.skier.torso.rotation.set(0.1, 0, 0);
    } else {
      this.skier.torso.position.set(0, 0.9 - f.crouch * 0.22, 0);
      this.skier.torso.rotation.set(f.crouch * 0.6, 0, 0);
    }
  }

  private updateCamera(dt: number): void {
    if (this.replayActive && this.replayBuffer.length >= 2) {
      const f = this.sampleReplayFrame();
      const mode = this.replayCameraMode;
      const fx = Math.sin(f.yaw);
      const fz = Math.cos(f.yaw);
      const rx = Math.cos(f.yaw);
      const rz = -Math.sin(f.yaw);

      if (mode === 'gopro') {
        this.camPos.set(f.x - fx * 3.1 + rx * 0.65, f.y + 2.05, f.z - fz * 3.1 + rz * 0.65);
        this.camLook.set(f.x + fx * 10, f.y + 1.15, f.z + fz * 10);
        this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 94, 8, dt);
      } else if (mode === 'freecam') {
        const flySpeed = this.isSprintHeld() ? 24 : 12;
        const fwd = (this.isForwardHeld() ? 1 : 0) - (this.isBackHeld() ? 1 : 0);
        const side = (this.isRightHeld() ? 1 : 0) - (this.isLeftHeld() ? 1 : 0);
        const cosP = Math.cos(this.freecamPitch);
        const sinP = Math.sin(this.freecamPitch);
        const lookDx = Math.sin(this.freecamYaw) * cosP;
        const lookDz = Math.cos(this.freecamYaw) * cosP;
        this.freecamPos.x += (lookDx * fwd + Math.cos(this.freecamYaw) * side) * flySpeed * dt;
        this.freecamPos.y += sinP * fwd * flySpeed * dt;
        this.freecamPos.z += (lookDz * fwd - Math.sin(this.freecamYaw) * side) * flySpeed * dt;
        const minH = getTerrainHeight(this.freecamPos.x, this.freecamPos.z) + 1.0;
        if (this.freecamPos.y < minH) this.freecamPos.y = minH;
        this.camPos.copy(this.freecamPos);
        this.camLook.set(
          this.freecamPos.x + lookDx * 20,
          this.freecamPos.y + sinP * 20,
          this.freecamPos.z + lookDz * 20
        );
        this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 64, 6, dt);
      } else if (mode === 'drone') {
        const orbit = this.replayTime * 0.45;
        _camTargetPos.set(f.x + Math.sin(orbit) * 14, f.y + 8.5, f.z + Math.cos(orbit) * 14);
        const gH = getTerrainHeight(_camTargetPos.x, _camTargetPos.z) + 2.5;
        if (_camTargetPos.y < gH) _camTargetPos.y = gH;
        this.camPos.lerp(_camTargetPos, 1 - Math.exp(-5 * dt));
        this.camLook.set(f.x, f.y + 1.1, f.z);
        this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 58, 5, dt);
      } else if (mode === 'cinematic') {
        const sweep = Math.sin(this.replayTime * 0.55);
        _camTargetPos.set(
          f.x + fx * 5.2 + rx * sweep * 6.5,
          f.y + 2.3,
          f.z + fz * 5.2 + rz * sweep * 6.5
        );
        const gH = getTerrainHeight(_camTargetPos.x, _camTargetPos.z) + 1.1;
        if (_camTargetPos.y < gH) _camTargetPos.y = gH;
        this.camPos.lerp(_camTargetPos, 1 - Math.exp(-4.5 * dt));
        this.camLook.set(f.x, f.y + 1.05, f.z);
        this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 42, 5, dt);
      } else if (mode === 'tv') {
        this.tvAnchorDist = Math.hypot(f.x - this.tvCamPos.x, f.z - this.tvCamPos.z);
        if (this.tvAnchorDist > 36) {
          this.tvCamPos.set(f.x + fx * 18 + rx * 8.5, 0, f.z + fz * 18 + rz * 8.5);
          this.tvCamPos.y = getTerrainHeight(this.tvCamPos.x, this.tvCamPos.z) + 3.8;
        }
        this.camPos.copy(this.tvCamPos);
        this.camLook.set(f.x, f.y + 1.0, f.z);
        this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 46, 6, dt);
      } else {
        // POV replay
        const eyeY = f.y + (f.mode === 'sled' ? 0.94 : 1.54);
        this.camPos.set(f.x + fx * 0.14, eyeY, f.z + fz * 0.14);
        this.camLook.set(f.x + fx * 22, eyeY - 1.2, f.z + fz * 22);
        this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 82, 7, dt);
      }
      this.camera.position.copy(this.camPos);
      this.camera.lookAt(this.camLook);
      this.camera.updateProjectionMatrix();
      return;
    }

    if (this.phase === 'title') {
      this.skier.torso.visible = true;
      this.titleTime += dt;
      const t = this.titleTime * 0.14;
      const cx = Math.sin(t) * 82;
      const cz = 225 + Math.cos(t * 0.7) * 65;
      const groundH = getTerrainHeight(cx, cz);
      this.camPos.set(cx, groundH + 28, cz);
      this.camLook.set(0, 15, 300);
      this.camera.position.copy(this.camPos);
      this.camera.lookAt(this.camLook);
      return;
    }

    if (this.phase === 'cinematic') {
      this.skier.torso.visible = true;
      const rawU = THREE.MathUtils.clamp(this.cinematicElapsed / CINEMATIC_DURATION, 0, 1);
      const u = rawU < 0.5 ? 2 * rawU * rawU : 1 - Math.pow(-2 * rawU + 2, 2) / 2;
      this.cinematicPosCurve.getPointAt(u, this.camPos);
      this.cinematicLookCurve.getPointAt(u, this.camLook);
      this.camera.position.copy(this.camPos);
      this.camera.lookAt(this.camLook);
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 64, 4, dt);
      this.camera.updateProjectionMatrix();
      return;
    }

    // 1. Dedicated Authentic POVs inside Gondola, Téléphérique & Seated on Resort Chairlift!
    if (this.onLiftId) {
      const lineYaw = this.yaw;
      const lookYaw = lineYaw + this.liftLookOffset;
      const cosP = Math.cos(this.liftPitchOffset);
      const sinP = Math.sin(this.liftPitchOffset);

      if (this.onLiftId === 'gondola' || this.onLiftId === 'telepherique') {
        const cabinEyeX = this.px + Math.sin(lineYaw) * (this.onLiftId === 'telepherique' ? 0.55 : 0.3);
        const cabinEyeY = this.py + (this.onLiftId === 'telepherique' ? 1.15 : 1.04);
        const cabinEyeZ = this.pz + Math.cos(lineYaw) * (this.onLiftId === 'telepherique' ? 0.55 : 0.3);
        this.camPos.set(cabinEyeX, cabinEyeY, cabinEyeZ);
        this.camLook.set(
          cabinEyeX + Math.sin(lookYaw) * cosP * 28,
          cabinEyeY + sinP * 28,
          cabinEyeZ + Math.cos(lookYaw) * cosP * 28
        );
        this.camera.position.copy(this.camPos);
        this.camera.lookAt(this.camLook);
        this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 68, 6, dt);
        this.camera.updateProjectionMatrix();
        return;
      } else {
        this.skier.torso.visible = false;
        const eyeX = this.px + Math.sin(lineYaw) * 0.36;
        const eyeY = this.py + 1.38;
        const eyeZ = this.pz + Math.cos(lineYaw) * 0.36;
        this.camPos.set(eyeX, eyeY, eyeZ);
        this.camLook.set(
          eyeX + Math.sin(lookYaw) * cosP * 30,
          eyeY + sinP * 30,
          eyeZ + Math.cos(lookYaw) * cosP * 30
        );
        this.camera.position.copy(this.camPos);
        this.camera.lookAt(this.camLook);
        this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 68, 6, dt);
        this.camera.updateProjectionMatrix();
        return;
      }
    }

    const speedHoriz = Math.hypot(this.vx, this.vz);

    // 2. Immersive First-Person POV Simulation Mode (Key P or HUD "POV")
    if (this.cameraMode === 'firstperson') {
      this.skier.torso.visible = false;
      const walkBob =
        this.movementMode === 'walk' && speedHoriz > 0.4 && this.isGrounded
          ? Math.sin(this.walkStridePhase * 2) * 0.032
          : 0;
      const eyeY =
        this.py +
        (this.movementMode === 'sled'
          ? 0.94 - this.crouch * 0.14
          : this.movementMode === 'walk' || this.movementMode === 'skates'
          ? 1.62 + walkBob
          : 1.48 - this.crouch * 0.24);
      const lookYaw = this.yaw + this.camYawOffset;
      const cosPitch = Math.cos(this.fpPitch);
      const sinPitch = Math.sin(this.fpPitch);

      this.camPos.set(
        this.px + Math.sin(lookYaw) * 0.14,
        eyeY,
        this.pz + Math.cos(lookYaw) * 0.14
      );
      this.camLook.set(
        this.camPos.x + Math.sin(lookYaw) * cosPitch * 22,
        eyeY + sinPitch * 22,
        this.camPos.z + Math.cos(lookYaw) * cosPitch * 22
      );

      this.camera.position.copy(this.camPos);
      const sledRumble =
        this.movementMode === 'sled' && this.isGrounded && speedHoriz > 13
          ? Math.min(0.06, (speedHoriz - 13) * 0.0038)
          : 0;
      const totalShake = this.camShake * 0.65 + sledRumble;
      if (totalShake > 0) {
        this.camera.position.x += (Math.random() - 0.5) * totalShake;
        this.camera.position.y += (Math.random() - 0.5) * totalShake;
      }
      this.camera.lookAt(this.camLook);

      const fpFov =
        this.movementMode === 'sled'
          ? 74 + Math.min(18, speedHoriz * 0.62)
          : this.movementMode !== 'walk'
          ? 72 + Math.min(12, speedHoriz * 0.42)
          : 68;
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, fpFov, 7, dt);
      this.camera.updateProjectionMatrix();

      this.camBank = THREE.MathUtils.damp(
        this.camBank,
        this.movementMode === 'sled'
          ? -this.edgeLean * 0.22
          : this.movementMode !== 'walk'
          ? -this.edgeLean * 0.18
          : 0,
        7,
        dt
      );
      this.camera.rotateZ(this.camBank);
      return;
    }

    this.skier.torso.visible = true;

    const isSledCam = this.movementMode === 'sled';
    const baseDist =
      this.cameraMode === 'close' ? 5.8 : this.cameraMode === 'panoramic' ? 13.5 : 8.2;
    const basePitch =
      this.cameraMode === 'close' ? 0.24 : this.cameraMode === 'panoramic' ? 0.36 : 0.28;

    let distBack = Math.max(2.8, baseDist + this.camZoomOffset - (isSledCam ? 1.15 : 0));
    let pitchAngle = THREE.MathUtils.clamp(
      basePitch + this.camPitchOffset - (isSledCam ? 0.05 : 0),
      -0.15,
      0.95
    );

    if (this.insideBuilding) {
      distBack = 3.8;
      pitchAngle = THREE.MathUtils.clamp(0.24 + this.camPitchOffset * 0.6, -0.05, 0.55);
    }

    const lookYaw = this.yaw + this.camYawOffset;
    const horizDist = Math.cos(pitchAngle) * distBack;
    const vertDist = Math.sin(pitchAngle) * distBack + (isSledCam ? 0.88 : 1.35);

    _camTargetPos.set(
      this.px - Math.sin(lookYaw) * horizDist,
      this.py + vertDist,
      this.pz - Math.cos(lookYaw) * horizDist
    );
    if (!this.insideBuilding) {
      const camGround = getWalkableGroundHeight(_camTargetPos.x, _camTargetPos.z) + (isSledCam ? 0.85 : 1.25);
      if (_camTargetPos.y < camGround) _camTargetPos.y = camGround;
    }

    _camLookAt.set(
      this.px + Math.sin(lookYaw) * (this.insideBuilding ? 2.5 : isSledCam ? 6.8 : 5.5),
      this.py + (isSledCam ? 0.92 : 1.5) - Math.sin(this.camPitchOffset) * 2.0,
      this.pz + Math.cos(lookYaw) * (this.insideBuilding ? 2.5 : isSledCam ? 6.8 : 5.5)
    );

    const dampLambda = this.insideBuilding ? 11 : isSledCam ? 10.5 : 7.5;
    this.camPos.x = THREE.MathUtils.damp(this.camPos.x, _camTargetPos.x, dampLambda, dt);
    this.camPos.y = THREE.MathUtils.damp(this.camPos.y, _camTargetPos.y, dampLambda, dt);
    this.camPos.z = THREE.MathUtils.damp(this.camPos.z, _camTargetPos.z, dampLambda, dt);

    this.camLook.x = THREE.MathUtils.damp(this.camLook.x, _camLookAt.x, 11, dt);
    this.camLook.y = THREE.MathUtils.damp(this.camLook.y, _camLookAt.y, 11, dt);
    this.camLook.z = THREE.MathUtils.damp(this.camLook.z, _camLookAt.z, 11, dt);

    this.camera.position.copy(this.camPos);
    const sledRumble =
      isSledCam && this.isGrounded && speedHoriz > 13
        ? Math.min(0.08, (speedHoriz - 13) * 0.0048)
        : 0;
    const totalShake = this.camShake + sledRumble;
    if (totalShake > 0) {
      this.camera.position.x += (Math.random() - 0.5) * totalShake;
      this.camera.position.y += (Math.random() - 0.5) * totalShake;
    }
    this.camera.lookAt(this.camLook);

    const targetFov = isSledCam
      ? 62 + Math.min(24, speedHoriz * 0.85)
      : this.movementMode !== 'walk'
      ? 60 + Math.min(12, speedHoriz * 0.42)
      : 58;
    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, isSledCam ? 6.5 : 5, dt);
    this.camera.updateProjectionMatrix();

    this.camBank = THREE.MathUtils.damp(
      this.camBank,
      isSledCam
        ? -this.edgeLean * 0.22
        : this.movementMode !== 'walk'
        ? -this.edgeLean * 0.14
        : 0,
      isSledCam ? 8 : 6,
      dt
    );
    this.camera.rotateZ(this.camBank);
  }

  private emitHud(): void {
    const speedKmh = Math.round(Math.hypot(this.vx, this.vz) * 3.6);
    const altitudeM = Math.round(1450 + this.py * 6.2);
    const zone = getZoneInfo(this.px, this.pz);
    const nearLift = this.getNearestLiftStation();

    let activeQuest: QuestSnapshot | null = null;
    for (let i = 0; i < this.questSnapshotsCache.length; i++) {
      const q = this.questSnapshotsCache[i];
      q.completed = this.completedQuests.has(q.id);
      if (!q.completed && !activeQuest) {
        activeQuest = q;
      }
    }
    const activeQuestDistanceM = activeQuest
      ? Math.round(Math.hypot(activeQuest.targetX - this.px, activeQuest.targetZ - this.pz))
      : 0;
    const activeQuestBearingRad = activeQuest
      ? Math.atan2(activeQuest.targetX - this.px, activeQuest.targetZ - this.pz)
      : 0;

    if (this.lastBadgeCacheSize !== this.collectedBadges.size) {
      this.collectedBadgeIdsCache = Array.from(this.collectedBadges);
      this.lastBadgeCacheSize = this.collectedBadges.size;
    }
    if (this.lastLandmarkCacheSize !== this.discoveredLandmarks.size) {
      this.discoveredLandmarkIdsCache = Array.from(this.discoveredLandmarks);
      this.lastLandmarkCacheSize = this.discoveredLandmarks.size;
    }
    if (this.lastAchievementCacheSize !== this.unlockedAchievements.size) {
      this.unlockedAchievementIdsCache = Array.from(this.unlockedAchievements);
      this.lastAchievementCacheSize = this.unlockedAchievements.size;
    }

    const dGondola = Math.hypot(GONDOLA_BOTTOM.x - this.px, GONDOLA_BOTTOM.z - this.pz);
    const dChair = Math.hypot(CHAIRLIFT_BOTTOM.x - this.px, CHAIRLIFT_BOTTOM.z - this.pz);
    const nearestLiftBottom = dGondola <= dChair ? GONDOLA_BOTTOM : CHAIRLIFT_BOTTOM;

    let activeChaletId: string | null = null;
    if (this.insideBuilding) {
      for (const id of this.world.chaletOrder) {
        const ch = this.world.chalets.get(id);
        if (ch && ch.name === this.insideBuilding) {
          activeChaletId = id;
          break;
        }
      }
    }
    if (!activeChaletId) {
      let bestDist = Infinity;
      for (const id of this.world.chaletOrder) {
        const ch = this.world.chalets.get(id);
        if (!ch) continue;
        const d = Math.hypot(this.px - ch.cx, this.pz - ch.cz);
        const reach = Math.max(ch.halfW, ch.halfD) + 5.5;
        if (d < reach && d < bestDist) {
          bestDist = d;
          activeChaletId = id;
        }
      }
    }

    const replayDuration =
      this.replayBuffer.length >= 2
        ? this.replayBuffer[this.replayBuffer.length - 1].t - this.replayBuffer[0].t
        : 0;

    this.onHudUpdate({
      movementMode: this.movementMode,
      cameraMode: this.cameraMode,
      speedKmh: this.onLiftId ? 10 : speedKmh,
      altitudeM,
      zoneName: this.insideBuilding ?? zone.name,
      zoneSubtitle: this.insideBuilding ? 'Intérieur chaleureux · Noël' : zone.subtitle,
      insideBuilding: this.insideBuilding,
      activeChaletId,
      isVillage: zone.isVillage,
      isAirborne: !this.isGrounded && !this.onLiftId,
      airTrickLabel: this.trickLabel,
      onLiftId: this.onLiftId,
      liftDirection: this.onLiftId ? this.liftDirection : null,
      liftProgress: this.liftProgress,
      nearLiftId: !this.onLiftId && !this.nearbyProp && nearLift ? nearLift.id : null,
      nearLiftName: !this.onLiftId && !this.nearbyProp && nearLift ? nearLift.name : null,
      nearLiftDirection: !this.onLiftId && !this.nearbyProp && nearLift ? nearLift.direction : null,
      nearbyProp:
        !this.onLiftId && this.nearbyProp
          ? {
              id: this.nearbyProp.id,
              label: this.nearbyProp.label,
              kind: this.nearbyProp.kind,
              isOpen: this.nearbyProp.isOpen,
            }
          : null,
      nearbyNpcName: this.nearbyNpc ? this.nearbyNpc.def.name : null,
      activeDialogue: this.activeDialogue,
      badgesCollected: this.collectedBadges.size,
      totalBadges: COLLECTIBLES.length,
      collectedBadgeIds: this.collectedBadgeIdsCache,
      landmarksDiscovered: this.discoveredLandmarks.size,
      totalLandmarks: LANDMARKS.length,
      discoveredLandmarkIds: this.discoveredLandmarkIdsCache,
      recentDiscovery: this.recentDiscovery,
      unlockedAchievements: this.unlockedAchievementIdsCache,
      recentAchievement: this.recentAchievement,
      slalomActive: this.slalomActive,
      slalomGateIndex: this.slalomGateIndex,
      slalomTotalGates: SLALOM_GATES.length,
      slalomTimeSec: this.slalomTimeSec,
      bestSlalomSec: this.bestSlalomSec,
      slalomFinishedMessage: this.slalomFinishedMessage,
      sledRunActive: this.sledRunActive,
      sledGateIndex: this.sledGateIndex,
      sledTotalGates: SLED_GATES.length,
      sledTimeSec: this.sledTimeSec,
      bestSledSec: this.bestSledSec,
      sledFinishedMessage: this.sledFinishedMessage,
      quests: this.questSnapshotsCache,
      activeQuest,
      activeQuestDistanceM,
      activeQuestBearingRad,
      cinematicCaption: this.phase === 'cinematic' ? this.getCinematicCaption() : '',
      compassAngleRad: this.yaw,
      villageBearingRad: Math.atan2(VILLAGE_CENTER.x - this.px, VILLAGE_CENTER.z - this.pz),
      summitBearingRad: Math.atan2(SUMMIT_SPAWN.x - this.px, SUMMIT_SPAWN.z - this.pz),
      liftBearingRad: Math.atan2(
        nearestLiftBottom.x - this.px,
        nearestLiftBottom.z - this.pz
      ),
      playerX: this.px,
      playerY: this.py,
      playerZ: this.pz,
      hotChocolatesShared: this.hotChocolatesShared,
      sleepCount: this.sleepCount,
      doorsOpened: this.doorsOpened,
      tricksLanded: this.tricksLanded,
      sleepingProgress: this.sleepingTimer > 0 ? Math.sin((this.sleepingTimer / 1.9) * Math.PI) : 0,
      dayTimeProgress: this.dayTimeProgress,
      autoDayNight: this.autoDayNight,
      atmosphere: this.atmosphere,
      seasonalEvent: this.world.seasonalEvents.getSnapshot(this.px, this.pz),
      nearPhotographer: this.nearPhotographer,
      activePose: this.activePose,
      photoCount: this.sessionPhotos.length,
      nearCinemaFilmTitle:
        this.insideBuilding === 'Cinéma Le Flocon d’Or' ? this.world.getCinemaFilmTitle() : null,
      replay: {
        active: this.replayActive,
        playing: this.replayPlaying,
        cameraMode: this.replayCameraMode,
        speed: this.replaySpeed,
        currentTime: this.replayTime,
        duration: replayDuration,
        frameCount: this.replayBuffer.length,
      },
      nearOlympicLuge: this.nearOlympicLuge,
    });
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = (): void => {
    if (this.disposed) return;
    const nowMs = performance.now();
    const rawDt = (nowMs - this.lastTimeMs) / 1000;
    this.lastTimeMs = nowMs;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
    const elapsed = nowMs * 0.001;

    this.updateDayNightCycle(dt);
    this.updateWorldAnimations(dt, elapsed);

    if (this.phase === 'cinematic') {
      this.cinematicElapsed += dt;
      if (this.cinematicElapsed >= CINEMATIC_DURATION) {
        this.skipCinematic();
      }
    } else if (this.phase === 'playing') {
      if (this.replayActive) {
        this.updateReplaySimulation(dt);
      } else {
        this.updateSimulation(dt);
      }
    }

    this.updateParticles(dt);
    this.updateCamera(dt);

    if (this.phase === 'playing' || this.phase === 'cinematic') {
      this.hudAccum += dt;
      if (this.hudAccum >= 0.065) {
        this.hudAccum = 0;
        this.emitHud();
      }
    }

    this.renderer.render(this.scene, this.camera);

    if (this.pendingPhotoCapture && this.photoCaptureDelay <= 0) {
      const req = this.pendingPhotoCapture;
      this.pendingPhotoCapture = null;
      this.captureSessionPhotoNow(req.poseId);
    }

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.removeEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.removeEventListener('pointerup', this.handlePointerUp);
    this.renderer.domElement.removeEventListener('pointercancel', this.handlePointerUp);
    this.renderer.domElement.removeEventListener('wheel', this.handleWheel);
    this.renderer.domElement.removeEventListener('dblclick', this.handleDoubleClick);
    this.renderer.domElement.removeEventListener('contextmenu', this.handleContextMenu);

    for (const entry of this.remotePlayerRigs.values()) {
      this.scene.remove(entry.rig.root);
      (entry.labelSprite.material as THREE.SpriteMaterial).dispose();
      entry.labelTex.dispose();
    }
    this.remotePlayerRigs.clear();

    this.audio.dispose();
    this.world.dispose();
    this.textures.dispose();
    this.sprayGeo.dispose();
    this.sprayMat.dispose();
    this.snowGeo.dispose();
    this.snowMat.dispose();
    this.smokeGeo.dispose();
    this.smokeMat.dispose();
    this.trackInst.geometry.dispose();
    this.trackMat.dispose();
    this.skyMat.dispose();
    this.auroraMesh.geometry.dispose();
    this.auroraMat.dispose();
    this.envRT.dispose();
    this.renderer.dispose();

    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
