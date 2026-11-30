import * as THREE from 'three';
import { DEFAULT_EQUIPPED_GEAR, getEquipmentModel } from './equipment';
import { CHAIRLIFT_HALF_SPAN, GONDOLA_HALF_SPAN, TELEPHERIQUE_HALF_SPAN } from './terrain';
import { ProceduralTextures } from './textures';
import {
  ChaletCustomization,
  ChaletLightingMood,
  ChaletThemeKey,
  EquippedGear,
  HeadgearStyle,
  InteractivePropHandle,
  InteriorZone,
  NpcActivity,
  OrientedObstacleBox,
  SkinConfig,
  WalkablePlatform,
} from './types';

export interface SkierRig {
  root: THREE.Group;
  bodyTilt: THREE.Group;
  skisGroup: THREE.Group;
  snowboardGroup: THREE.Group;
  sledGroup: THREE.Group;
  fatBikeGroup: THREE.Group;
  fatBikeFrontFork: THREE.Group;
  fatBikeFrontWheel: THREE.Group;
  fatBikeRearWheel: THREE.Group;
  leftSkate: THREE.Group;
  rightSkate: THREE.Group;
  leftSki: THREE.Group;
  rightSki: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  torso: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftPole: THREE.Group;
  rightPole: THREE.Group;
  head: THREE.Group;
  scarf: THREE.Mesh;
  cocoaMug: THREE.Group;
  shadowPlane: THREE.Mesh;
  headgearGroups: Record<HeadgearStyle, THREE.Group>;
  materials: {
    jacketMat: THREE.MeshStandardMaterial;
    accentMat: THREE.MeshStandardMaterial;
    pantsMat: THREE.MeshStandardMaterial;
    helmetMat: THREE.MeshStandardMaterial;
    goggleMat: THREE.MeshPhysicalMaterial;
    boardMat: THREE.MeshStandardMaterial;
    boardAccentMat: THREE.MeshStandardMaterial;
    skiMat: THREE.MeshStandardMaterial;
    skiAccentMat: THREE.MeshStandardMaterial;
    skateBootMat: THREE.MeshStandardMaterial;
    skateBladeMat: THREE.MeshStandardMaterial;
  };
}

export interface NpcRig {
  root: THREE.Group;
  torso: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  head: THREE.Group;
  cocoaMug: THREE.Group;
  activity: NpcActivity;
  skisGroup?: THREE.Group;
  snowboardGroup?: THREE.Group;
  leftSkate?: THREE.Group;
  rightSkate?: THREE.Group;
  polesGroup?: THREE.Group;
  snowShovel?: THREE.Group;
  cameraGroup?: THREE.Group;
  flashMesh?: THREE.Mesh;
}

export type ChaletStyle = 'timber' | 'savoyard' | 'stone' | 'hotel';
export type InteriorTheme = ChaletThemeKey;

export interface WalkableChaletOptions {
  width?: number;
  depth?: number;
  wallH?: number;
  floors?: 1 | 2 | 3 | 4;
  style?: ChaletStyle;
  interiorTheme?: InteriorTheme;
  shutterColor?: number;
  hasBalcony?: boolean;
  hasFireLight?: boolean;
  startDoorOpen?: boolean;
  craftLabel?: string;
  initialCustomization?: ChaletCustomization;
  textures?: ProceduralTextures;
}

export type LocalWalkablePlatform = Omit<WalkablePlatform, 'x' | 'z' | 'baseY' | 'cos' | 'sin'>;

export interface ChaletHandle {
  id: string;
  name: string;
  craftLabel: string;
  cx: number;
  cz: number;
  cos: number;
  sin: number;
  halfW: number;
  halfD: number;
  defaultCustomization: ChaletCustomization;
  currentCustomization: ChaletCustomization;
  applyCustomization: (
    next: ChaletCustomization,
    onColliderAdded: (box: OrientedObstacleBox) => void,
    onPropAdded: (prop: InteractivePropHandle) => void
  ) => void;
}

export interface WalkableChaletResult {
  group: THREE.Group;
  orientedWalls: OrientedObstacleBox[];
  localPlatforms: LocalWalkablePlatform[];
  interiorZone: InteriorZone;
  fireMesh: THREE.Group;
  fireLight: THREE.PointLight | null;
  interactiveProps: InteractivePropHandle[];
  hearthLocalPos: THREE.Vector3;
  chaletHandle: ChaletHandle;
}

export interface WalkableChapelResult {
  group: THREE.Group;
  orientedWalls: OrientedObstacleBox[];
  interiorZone: InteriorZone;
}

export interface LocalStationCollider {
  lx: number;
  lz: number;
  halfW: number;
  halfD: number;
  minY: number;
  maxY: number;
}

export interface LiftStationResult {
  group: THREE.Group;
  bullwheel: THREE.Mesh;
  localColliders: LocalStationCollider[];
  walkableSpec: {
    deckMinX: number;
    deckMaxX: number;
    deckMinZ: number;
    deckMaxZ: number;
    deckHeight: number;
    rampMinX: number;
    rampMaxX: number;
    rampStartZ: number;
    rampEndZ: number;
  };
}

export interface SharedMaterials {
  snowRoofMat: THREE.MeshStandardMaterial;
  timberMat: THREE.MeshStandardMaterial;
  darkTimberMat: THREE.MeshStandardMaterial;
  interiorWoodMat: THREE.MeshStandardMaterial;
  stoneMat: THREE.MeshStandardMaterial;
  plasterCreamMat: THREE.MeshStandardMaterial;
  plasterOchreMat: THREE.MeshStandardMaterial;
  plasterSageMat: THREE.MeshStandardMaterial;
  windowMat: THREE.MeshStandardMaterial;
  stainedGlassMat: THREE.MeshStandardMaterial;
  roofSlateMat: THREE.MeshStandardMaterial;
  copperMat: THREE.MeshStandardMaterial;
  steelMat: THREE.MeshStandardMaterial;
  goldMat: THREE.MeshStandardMaterial;
  silverMat: THREE.MeshStandardMaterial;
  lampGlowMat: THREE.MeshStandardMaterial;
  festiveRedMat: THREE.MeshStandardMaterial;
  festiveGreenMat: THREE.MeshStandardMaterial;
  blueOrnamentMat: THREE.MeshStandardMaterial;
  fireEmissiveMat: THREE.MeshStandardMaterial;
  emberGlowMat: THREE.MeshStandardMaterial;
  charredLogMat: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createSharedMaterials(textures: ProceduralTextures): SharedMaterials {
  const snowRoofMat = new THREE.MeshStandardMaterial({
    color: 0xf4f8ff,
    roughness: 0.78,
    metalness: 0.02,
  });

  const timberMat = new THREE.MeshStandardMaterial({
    map: textures.timberAlbedo,
    roughness: 0.82,
    metalness: 0.05,
  });

  const darkTimberMat = new THREE.MeshStandardMaterial({
    map: textures.timberAlbedo,
    color: 0x5c3c24,
    roughness: 0.85,
    metalness: 0.05,
  });

  const interiorWoodMat = new THREE.MeshStandardMaterial({
    map: textures.timberAlbedo,
    color: 0xb98556,
    roughness: 0.74,
    metalness: 0.04,
  });

  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.stoneAlbedo,
    roughness: 0.9,
    metalness: 0.04,
  });

  const plasterCreamMat = new THREE.MeshStandardMaterial({
    map: textures.plasterWall,
    color: 0xf5efe4,
    roughness: 0.86,
    metalness: 0.02,
  });

  const plasterOchreMat = new THREE.MeshStandardMaterial({
    map: textures.plasterWall,
    color: 0xe6c89d,
    roughness: 0.86,
    metalness: 0.02,
  });

  const plasterSageMat = new THREE.MeshStandardMaterial({
    map: textures.plasterWall,
    color: 0xd3dfd6,
    roughness: 0.86,
    metalness: 0.02,
  });

  const windowMat = new THREE.MeshStandardMaterial({
    map: textures.windowGlow,
    emissive: new THREE.Color(0xffb44c),
    emissiveMap: textures.windowGlow,
    emissiveIntensity: 1.2,
    roughness: 0.25,
    metalness: 0.1,
  });

  const stainedGlassMat = new THREE.MeshStandardMaterial({
    map: textures.stainedGlass,
    emissive: new THREE.Color(0xfbbf24),
    emissiveMap: textures.stainedGlass,
    emissiveIntensity: 1.35,
    roughness: 0.2,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });

  const roofSlateMat = new THREE.MeshStandardMaterial({
    color: 0x323b48,
    roughness: 0.65,
    metalness: 0.18,
  });

  const copperMat = new THREE.MeshStandardMaterial({
    color: 0x457d6e,
    roughness: 0.36,
    metalness: 0.75,
  });

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x6b7785,
    roughness: 0.32,
    metalness: 0.82,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: new THREE.Color(0xd97706),
    emissiveIntensity: 0.4,
    roughness: 0.22,
    metalness: 0.9,
  });

  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.2,
    metalness: 0.92,
  });

  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfff3c4,
    emissive: new THREE.Color(0xffb84d),
    emissiveIntensity: 1.75,
    roughness: 0.2,
    metalness: 0.05,
  });

  const festiveRedMat = new THREE.MeshStandardMaterial({
    color: 0xc81e1e,
    roughness: 0.5,
    metalness: 0.12,
  });

  const festiveGreenMat = new THREE.MeshStandardMaterial({
    color: 0x166534,
    roughness: 0.82,
    metalness: 0.02,
  });

  const blueOrnamentMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    emissive: new THREE.Color(0x1d4ed8),
    emissiveIntensity: 0.35,
    roughness: 0.28,
    metalness: 0.35,
  });

  const fireEmissiveMat = new THREE.MeshStandardMaterial({
    color: 0xffedd5,
    emissive: new THREE.Color(0xf97316),
    emissiveIntensity: 2.4,
    roughness: 0.3,
  });

  const emberGlowMat = new THREE.MeshStandardMaterial({
    color: 0x9a3412,
    emissive: new THREE.Color(0xea580c),
    emissiveIntensity: 1.8,
    roughness: 0.75,
  });

  const charredLogMat = new THREE.MeshStandardMaterial({
    color: 0x291b14,
    roughness: 0.95,
    metalness: 0.02,
  });

  return {
    snowRoofMat,
    timberMat,
    darkTimberMat,
    interiorWoodMat,
    stoneMat,
    plasterCreamMat,
    plasterOchreMat,
    plasterSageMat,
    windowMat,
    stainedGlassMat,
    roofSlateMat,
    copperMat,
    steelMat,
    goldMat,
    silverMat,
    lampGlowMat,
    festiveRedMat,
    festiveGreenMat,
    blueOrnamentMat,
    fireEmissiveMat,
    emberGlowMat,
    charredLogMat,
    dispose: () => {
      snowRoofMat.dispose();
      timberMat.dispose();
      darkTimberMat.dispose();
      interiorWoodMat.dispose();
      stoneMat.dispose();
      plasterCreamMat.dispose();
      plasterOchreMat.dispose();
      plasterSageMat.dispose();
      windowMat.dispose();
      stainedGlassMat.dispose();
      roofSlateMat.dispose();
      copperMat.dispose();
      steelMat.dispose();
      goldMat.dispose();
      silverMat.dispose();
      lampGlowMat.dispose();
      festiveRedMat.dispose();
      festiveGreenMat.dispose();
      blueOrnamentMat.dispose();
      fireEmissiveMat.dispose();
      emberGlowMat.dispose();
      charredLogMat.dispose();
    },
  };
}

// Helper: Realistic layered flame cluster + glowing ember logs for chalets & village braziers
export function createRealisticFlameGroup(mats: SharedMaterials, scale = 1): THREE.Group {
  const flameGroup = new THREE.Group();

  const outerMat = new THREE.MeshBasicMaterial({
    color: 0xf97316,
    transparent: true,
    opacity: 0.88,
  });
  const midMat = new THREE.MeshBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.92,
  });
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });

  const tongues: Array<[number, number, number, number, number, THREE.Material]> = [
    [0, 0.34, 0, 0.24, 0.72, outerMat],
    [-0.18, 0.26, 0.05, 0.16, 0.54, outerMat],
    [0.19, 0.24, -0.04, 0.16, 0.5, outerMat],
    [0.03, 0.28, 0.04, 0.16, 0.58, midMat],
    [-0.11, 0.22, -0.03, 0.11, 0.42, midMat],
    [0, 0.2, 0.02, 0.09, 0.38, coreMat],
  ];

  for (const [tx, ty, tz, r, h, mat] of tongues) {
    const tMesh = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mat);
    tMesh.position.set(tx, ty, tz);
    tMesh.rotation.z = tx * -0.45;
    flameGroup.add(tMesh);
  }

  // Ember glow sphere at base
  const emberCore = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), mats.emberGlowMat);
  emberCore.scale.set(1.6, 0.4, 1.1);
  emberCore.position.y = 0.05;
  flameGroup.add(emberCore);

  flameGroup.scale.setScalar(scale);
  return flameGroup;
}

// Sculpted 3D Alpine Reindeer with branched antlers, harness collar & bell
export function createReindeerMesh(mats: SharedMaterials, seed = 0): THREE.Group {
  const group = new THREE.Group();
  const coatHex = seed % 2 === 0 ? 0x7c4a2d : 0x6b3f26;
  const furMat = new THREE.MeshStandardMaterial({ color: coatHex, roughness: 0.86 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xd6b89c, roughness: 0.9 });
  const antlerMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.78 });
  const hoofMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  const noseMat = new THREE.MeshStandardMaterial({
    color: seed === 0 ? 0xdc2626 : 0x1f1917,
    emissive: new THREE.Color(seed === 0 ? 0x991b1b : 0x000000),
    emissiveIntensity: seed === 0 ? 0.5 : 0,
    roughness: 0.45,
  });

  // Torso barrel
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.78, 6, 12), furMat);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 0.98, 0);
  body.castShadow = true;
  group.add(body);

  const chestMane = new THREE.Mesh(new THREE.SphereGeometry(0.27, 10, 8), bellyMat);
  chestMane.scale.set(0.95, 1.15, 0.85);
  chestMane.position.set(0, 1.02, 0.36);
  group.add(chestMane);

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.18, 6), bellyMat);
  tail.position.set(0, 1.06, -0.58);
  tail.rotation.x = -0.6;
  group.add(tail);

  // 4 Legs + hooves
  for (const [lx, lz] of [
    [-0.14, 0.36],
    [0.14, 0.36],
    [-0.14, -0.34],
    [0.14, -0.34],
  ] as const) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.038, 0.88, 8), furMat);
    leg.position.set(lx, 0.46, lz);
    leg.castShadow = true;
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.08, 8), hoofMat);
    hoof.position.set(lx, 0.04, lz);
    group.add(leg, hoof);
  }

  // Red festive harness collar + gold bell
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 8, 16), mats.festiveRedMat);
  collar.position.set(0, 1.18, 0.44);
  collar.rotation.x = 0.78;
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), mats.goldMat);
  bell.position.set(0, 0.98, 0.6);
  group.add(collar, bell);

  // Neck + Head Pivot (animated gently by caller)
  const headPivot = new THREE.Group();
  headPivot.name = 'reindeerHead';
  headPivot.position.set(0, 1.24, 0.44);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.48, 10), furMat);
  neck.position.set(0, 0.18, 0.08);
  neck.rotation.x = 0.42;
  neck.castShadow = true;

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), furMat);
  skull.position.set(0, 0.42, 0.22);
  skull.scale.set(0.88, 0.92, 1.18);

  const muzzle = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.16, 4, 8), bellyMat);
  muzzle.rotation.x = Math.PI / 2.2;
  muzzle.position.set(0, 0.37, 0.38);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), noseMat);
  nose.position.set(0, 0.37, 0.5);

  headPivot.add(neck, skull, muzzle, nose);

  for (const side of [-1, 1] as const) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), hoofMat);
    eye.position.set(side * 0.095, 0.44, 0.3);

    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.15, 6), furMat);
    ear.position.set(side * 0.14, 0.49, 0.14);
    ear.rotation.z = side * -1.05;
    ear.rotation.x = -0.2;

    // Branched Antler
    const mainBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.026, 0.52, 6), antlerMat);
    mainBeam.position.set(side * 0.14, 0.72, 0.16);
    mainBeam.rotation.z = side * -0.45;
    mainBeam.rotation.x = -0.28;

    const tine1 = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.015, 0.22, 5), antlerMat);
    tine1.position.set(side * 0.17, 0.75, 0.26);
    tine1.rotation.x = 0.65;

    const tine2 = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.014, 0.2, 5), antlerMat);
    tine2.position.set(side * 0.26, 0.88, 0.14);
    tine2.rotation.z = side * -0.95;

    headPivot.add(eye, ear, mainBeam, tine1, tine2);
  }

  group.add(headPivot);
  return group;
}

// Helper: Abundantly decorated evergreen Christmas tree with colorful baubles & lights
function populateTreeOrnaments(
  group: THREE.Group,
  cx: number,
  cz: number,
  tiers: Array<{ y: number; r: number; h: number }>,
  mats: SharedMaterials,
  bulbSize = 0.08
): void {
  const ornMats = [
    mats.festiveRedMat,
    mats.goldMat,
    mats.lampGlowMat,
    mats.blueOrnamentMat,
    mats.silverMat,
  ];
  const geo = new THREE.SphereGeometry(bulbSize, 7, 7);
  for (let ti = 0; ti < tiers.length; ti++) {
    const t = tiers[ti];
    const count = Math.max(6, Math.round(t.r * 9));
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + ti * 0.45;
      const heightFrac = (i % 3) * 0.24;
      const rad = t.r * (0.88 - heightFrac * 0.6);
      const yPos = t.y - t.h * 0.36 + t.h * heightFrac * 0.72;
      const bulb = new THREE.Mesh(geo, ornMats[(i + ti) % ornMats.length]);
      bulb.position.set(cx + Math.cos(a) * rad, yPos, cz + Math.sin(a) * rad);
      group.add(bulb);
    }
  }
}

// Sculpted Anatomical Human Rider Rig (Natural Proportions, Tailored Alpine Parka & Curved Goggles)
export function createSkierRig(
  textures: ProceduralTextures,
  isSoftwareGl: boolean
): SkierRig {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const skiShellMat = new THREE.MeshStandardMaterial({
    color: 0xd93829,
    roughness: 0.24,
    metalness: 0.35,
  });
  const skiEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.18,
    metalness: 0.9,
  });
  const bootMat = new THREE.MeshStandardMaterial({
    color: 0x1b222d,
    roughness: 0.48,
    metalness: 0.18,
  });
  const soleMat = new THREE.MeshStandardMaterial({
    color: 0x0f131a,
    roughness: 0.86,
    metalness: 0.05,
  });
  const skateBootMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.4,
    metalness: 0.08,
  });
  const skateBladeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.12,
    metalness: 0.96,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x1e2e44,
    roughness: 0.78,
    metalness: 0.04,
  });
  const jacketMat = new THREE.MeshStandardMaterial({
    color: 0xdc382c,
    roughness: 0.56,
    metalness: 0.08,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.36,
    metalness: 0.32,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xedc09e,
    roughness: 0.66,
    metalness: 0.02,
  });
  const lipMat = new THREE.MeshStandardMaterial({
    color: 0xc97b70,
    roughness: 0.62,
  });
  const cheekMat = new THREE.MeshStandardMaterial({
    color: 0xe58f85,
    roughness: 0.82,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x3b271c,
    roughness: 0.86,
  });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.25,
  });
  const eyeIrisMat = new THREE.MeshStandardMaterial({
    color: 0x263445,
    roughness: 0.2,
  });
  const packMat = new THREE.MeshStandardMaterial({
    color: 0x181f29,
    roughness: 0.72,
    metalness: 0.08,
  });
  const helmetMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.24,
    metalness: 0.24,
  });
  const goggleMat = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b,
    roughness: 0.08,
    metalness: 0.82,
    clearcoat: isSoftwareGl ? 0 : 1.0,
    clearcoatRoughness: 0.06,
    side: THREE.DoubleSide,
  });
  const goggleFrameMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.45,
    metalness: 0.12,
  });
  const scarfMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.9,
    metalness: 0,
  });
  const poleMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.26,
    metalness: 0.86,
  });

  // Helper to sculpt non-uniform oval LatheGeometry cleanly
  const makeSculptedLathe = (
    points: Array<[number, number]>,
    segments: number,
    scaleX = 1,
    scaleZ = 1,
    sculptFn?: (x: number, y: number, z: number) => [number, number, number]
  ): THREE.LatheGeometry => {
    const vecs = points.map(([r, y]) => new THREE.Vector2(r, y));
    const geo = new THREE.LatheGeometry(vecs, segments);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let vx = pos.getX(i) * scaleX;
      let vy = pos.getY(i);
      let vz = pos.getZ(i) * scaleZ;
      if (sculptFn) {
        [vx, vy, vz] = sculptFn(vx, vy, vz);
      }
      pos.setXYZ(i, vx, vy, vz);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  };

  // --- Skis ---
  const skiProfile = new THREE.Shape();
  skiProfile.moveTo(-1.05, 0.0);
  skiProfile.lineTo(0.82, 0.0);
  skiProfile.quadraticCurveTo(1.06, 0.02, 1.14, 0.16);
  skiProfile.lineTo(1.08, 0.19);
  skiProfile.quadraticCurveTo(0.98, 0.06, 0.8, 0.045);
  skiProfile.lineTo(-1.05, 0.045);
  skiProfile.closePath();

  const skiGeo = new THREE.ExtrudeGeometry(skiProfile, {
    depth: 0.13,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  skiGeo.rotateY(-Math.PI / 2);
  skiGeo.translate(0.065, 0, 0);

  const skiAccentMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.25,
    metalness: 0.4,
  });
  const boardAccentMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.25,
    metalness: 0.45,
  });

  const skisGroup = new THREE.Group();
  bodyTilt.add(skisGroup);

  const buildSki = (xOffset: number): THREE.Group => {
    const skiGroup = new THREE.Group();
    skiGroup.position.set(xOffset, 0.02, 0);

    const plank = new THREE.Mesh(skiGeo, skiShellMat);
    plank.castShadow = true;
    skiGroup.add(plank);

    const tipStripe = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.01, 0.44), skiAccentMat);
    tipStripe.position.set(0, 0.052, 0.5);
    skiGroup.add(tipStripe);

    const binding = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.055, 0.34), skiEdgeMat);
    binding.position.set(0, 0.068, -0.02);
    skiGroup.add(binding);

    return skiGroup;
  };

  const leftSki = buildSki(-0.145);
  const rightSki = buildSki(0.145);
  skisGroup.add(leftSki, rightSki);

  // --- Freeride Twin-Tip Snowboard ---
  const snowboardGroup = new THREE.Group();
  bodyTilt.add(snowboardGroup);

  const boardShape = new THREE.Shape();
  boardShape.moveTo(-0.88, 0.14);
  boardShape.quadraticCurveTo(-0.76, 0.02, -0.58, 0.0);
  boardShape.lineTo(0.58, 0.0);
  boardShape.quadraticCurveTo(0.76, 0.02, 0.88, 0.14);
  boardShape.lineTo(0.84, 0.175);
  boardShape.quadraticCurveTo(0.72, 0.055, 0.56, 0.04);
  boardShape.lineTo(-0.56, 0.04);
  boardShape.quadraticCurveTo(-0.72, 0.055, -0.84, 0.175);
  boardShape.closePath();

  const boardGeo = new THREE.ExtrudeGeometry(boardShape, {
    depth: 0.35,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  boardGeo.rotateY(-Math.PI / 2);
  boardGeo.translate(0.175, 0, 0);

  const boardMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.22,
    metalness: 0.42,
  });

  const boardMesh = new THREE.Mesh(boardGeo, boardMat);
  boardMesh.position.y = 0.02;
  boardMesh.castShadow = true;
  snowboardGroup.add(boardMesh);

  const boardStripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.012, 1.18),
    boardAccentMat
  );
  boardStripe.position.set(0, 0.068, 0);
  snowboardGroup.add(boardStripe);

  for (const [bz, angle] of [
    [0.24, 0.26],
    [-0.24, -0.22],
  ] as const) {
    const bindBase = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.045, 0.17), skiEdgeMat);
    bindBase.position.set(0, 0.074, bz);
    bindBase.rotation.y = angle;
    const highback = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.15, 0.15), bootMat);
    highback.position.set(-0.105, 0.14, bz);
    highback.rotation.y = angle;
    snowboardGroup.add(bindBase, highback);
  }

  // --- Alpine Sport Racing Sled (Luge Alpine) ---
  const sledGroup = new THREE.Group();
  bodyTilt.add(sledGroup);

  const sledWoodMat = new THREE.MeshStandardMaterial({
    color: 0xc28b52,
    roughness: 0.62,
    metalness: 0.06,
  });
  const sledRopeMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.85,
  });

  const runnerProfile = new THREE.Shape();
  runnerProfile.moveTo(-0.68, 0.015);
  runnerProfile.lineTo(0.48, 0.015);
  runnerProfile.quadraticCurveTo(0.76, 0.03, 0.9, 0.28);
  runnerProfile.lineTo(0.84, 0.32);
  runnerProfile.quadraticCurveTo(0.7, 0.09, 0.46, 0.065);
  runnerProfile.lineTo(-0.68, 0.065);
  runnerProfile.closePath();

  const runnerGeo = new THREE.ExtrudeGeometry(runnerProfile, {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  runnerGeo.rotateY(-Math.PI / 2);
  runnerGeo.translate(0.02, 0, 0);

  for (const sx of [-0.25, 0.25]) {
    const runner = new THREE.Mesh(runnerGeo, skiEdgeMat);
    runner.position.set(sx, 0, 0);
    runner.castShadow = true;
    sledGroup.add(runner);

    for (const sz of [-0.42, 0.26]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.23, 8), skiEdgeMat);
      strut.position.set(sx, 0.14, sz);
      strut.rotation.z = sx > 0 ? 0.16 : -0.16;
      sledGroup.add(strut);
    }
  }

  const frontBumper = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.56, 8), boardMat);
  frontBumper.rotation.z = Math.PI / 2;
  frontBumper.position.set(0, 0.28, 0.87);
  sledGroup.add(frontBumper);

  const deckFrame = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.055, 1.18), boardMat);
  deckFrame.position.set(0, 0.255, -0.08);
  deckFrame.castShadow = true;
  sledGroup.add(deckFrame);

  for (let i = 0; i < 4; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.024, 1.08), sledWoodMat);
    slat.position.set(-0.18 + i * 0.12, 0.292, -0.09);
    sledGroup.add(slat);
  }

  const sledSeatPad = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.045, 0.62), accentMat);
  sledSeatPad.position.set(0, 0.31, -0.22);
  sledGroup.add(sledSeatPad);

  const backLip = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.12, 0.08), boardMat);
  backLip.position.set(0, 0.34, -0.62);
  sledGroup.add(backLip);

  const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.38, 8), accentMat);
  handleBar.rotation.z = Math.PI / 2;
  handleBar.position.set(0, 0.49, 0.38);
  sledGroup.add(handleBar);

  for (const sx of [-0.17, 0.17]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.52, 6), sledRopeMat);
    cord.position.set(sx, 0.39, 0.61);
    cord.rotation.x = 1.15;
    sledGroup.add(cord);
  }

  // --- Alpine Snow Fat Bike (Fat-tire winter MTB) ---
  const fatBikeGroup = new THREE.Group();
  bodyTilt.add(fatBikeGroup);

  const bikeTireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });
  const bikeAlloyMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.85 });

  const buildFatWheel = (): THREE.Group => {
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.085, 10, 22), bikeTireMat);
    tire.rotation.y = Math.PI / 2;
    tire.castShadow = true;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.028, 8, 20), accentMat);
    rim.rotation.y = Math.PI / 2;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.15, 8), bikeAlloyMat);
    hub.rotation.z = Math.PI / 2;
    wg.add(tire, rim, hub);
    for (let s = 0; s < 6; s++) {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.42, 4), bikeAlloyMat);
      sp.rotation.x = (s / 6) * Math.PI;
      wg.add(sp);
    }
    for (let k = 0; k < 12; k++) {
      const ka = (k / 12) * Math.PI * 2;
      const lug = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.024, 0.034), bikeTireMat);
      lug.position.set(0, Math.cos(ka) * 0.365, Math.sin(ka) * 0.365);
      lug.rotation.x = -ka;
      wg.add(lug);
    }
    return wg;
  };

  const fatBikeRearWheel = buildFatWheel();
  fatBikeRearWheel.position.set(0, 0.36, -0.54);
  fatBikeGroup.add(fatBikeRearWheel);

  const fatBikeFrontFork = new THREE.Group();
  fatBikeFrontFork.position.set(0, 0.78, 0.44);
  fatBikeGroup.add(fatBikeFrontFork);

  const fatBikeFrontWheel = buildFatWheel();
  fatBikeFrontWheel.position.set(0, -0.42, 0.14);
  fatBikeFrontFork.add(fatBikeFrontWheel);

  for (const fx of [-0.095, 0.095]) {
    const forkBlade = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.018, 0.56, 8), bikeAlloyMat);
    forkBlade.position.set(fx, -0.2, 0.07);
    forkBlade.rotation.x = 0.3;
    forkBlade.castShadow = true;
    fatBikeFrontFork.add(forkBlade);
  }
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.18, 8), bikeAlloyMat);
  stem.position.set(0, 0.12, -0.02);
  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.68, 8), bikeTireMat);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 0.22, -0.02);
  fatBikeFrontFork.add(stem, handlebar);
  for (const gx of [-0.31, 0.31]) {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.12, 8), accentMat);
    grip.rotation.z = Math.PI / 2;
    grip.position.set(gx, 0.22, -0.02);
    fatBikeFrontFork.add(grip);
  }

  // Diamond winter frame + crank + saddle
  const addFrameTube = (x1: number, y1: number, z1: number, x2: number, y2: number, z2: number, r = 0.024) => {
    const a = new THREE.Vector3(x1, y1, z1);
    const b = new THREE.Vector3(x2, y2, z2);
    const len = a.distanceTo(b);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), boardMat);
    tube.position.copy(a).add(b).multiplyScalar(0.5);
    tube.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    tube.castShadow = true;
    fatBikeGroup.add(tube);
  };
  addFrameTube(0, 0.38, -0.1, 0, 0.78, 0.44, 0.028); // down tube
  addFrameTube(0, 0.81, -0.22, 0, 0.84, 0.41, 0.025); // top tube
  addFrameTube(0, 0.38, -0.1, 0, 0.94, -0.24, 0.024); // seat tube
  addFrameTube(0, 0.78, 0.44, 0, 0.86, 0.41, 0.03); // head tube
  for (const sx of [-0.085, 0.085]) {
    addFrameTube(sx * 0.5, 0.38, -0.1, sx, 0.36, -0.54, 0.015); // chainstay
    addFrameTube(sx * 0.45, 0.78, -0.21, sx, 0.36, -0.54, 0.014); // seatstay
  }
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.055, 0.26), bikeTireMat);
  saddle.position.set(0, 0.96, -0.24);
  const crank = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 12), bikeAlloyMat);
  crank.rotation.z = Math.PI / 2;
  crank.position.set(0, 0.38, -0.1);
  fatBikeGroup.add(saddle, crank);

  // --- Shared Sculpted Boot & Skate Geometries ---
  const thighGeo = makeSculptedLathe(
    [
      [0.01, 0.02],
      [0.098, 0.0],
      [0.106, -0.10],
      [0.098, -0.22],
      [0.085, -0.34],
      [0.076, -0.41],
      [0.01, -0.42],
    ],
    18,
    0.94,
    1.05
  );

  const calfGeo = makeSculptedLathe(
    [
      [0.01, -0.39],
      [0.075, -0.41],
      [0.083, -0.51],
      [0.078, -0.60],
      [0.071, -0.68],
      [0.078, -0.73],
      [0.01, -0.73],
    ],
    18,
    0.94,
    1.03
  );

  // Anatomical contoured boot profile (side silhouette extruded with smooth bevel)
  const bootProfile = new THREE.Shape();
  bootProfile.moveTo(-0.085, -0.842);
  bootProfile.lineTo(0.155, -0.842);
  bootProfile.quadraticCurveTo(0.185, -0.838, 0.185, -0.805);
  bootProfile.quadraticCurveTo(0.182, -0.772, 0.115, -0.762);
  bootProfile.quadraticCurveTo(0.048, -0.748, 0.038, -0.68);
  bootProfile.lineTo(-0.068, -0.68);
  bootProfile.quadraticCurveTo(-0.088, -0.75, -0.085, -0.842);
  bootProfile.closePath();

  const bootShellGeo = new THREE.ExtrudeGeometry(bootProfile, {
    depth: 0.092,
    bevelEnabled: true,
    bevelThickness: 0.024,
    bevelSize: 0.018,
    bevelSegments: 4,
  });
  bootShellGeo.rotateY(-Math.PI / 2);
  bootShellGeo.translate(0.046, 0, 0);
  bootShellGeo.computeVertexNormals();

  const soleProfile = new THREE.Shape();
  soleProfile.moveTo(-0.088, -0.86);
  soleProfile.lineTo(0.175, -0.86);
  soleProfile.quadraticCurveTo(0.19, -0.858, 0.19, -0.836);
  soleProfile.lineTo(-0.088, -0.836);
  soleProfile.closePath();

  const soleGeo = new THREE.ExtrudeGeometry(soleProfile, {
    depth: 0.098,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  soleGeo.rotateY(-Math.PI / 2);
  soleGeo.translate(0.049, 0, 0);

  const skateUpperProfile = new THREE.Shape();
  skateUpperProfile.moveTo(-0.082, -0.822);
  skateUpperProfile.lineTo(0.15, -0.822);
  skateUpperProfile.quadraticCurveTo(0.178, -0.818, 0.176, -0.788);
  skateUpperProfile.quadraticCurveTo(0.172, -0.76, 0.105, -0.748);
  skateUpperProfile.quadraticCurveTo(0.046, -0.73, 0.04, -0.64);
  skateUpperProfile.lineTo(-0.064, -0.64);
  skateUpperProfile.quadraticCurveTo(-0.082, -0.73, -0.082, -0.822);
  skateUpperProfile.closePath();

  const skateShellGeo = new THREE.ExtrudeGeometry(skateUpperProfile, {
    depth: 0.084,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 3,
  });
  skateShellGeo.rotateY(-Math.PI / 2);
  skateShellGeo.translate(0.042, 0, 0);
  skateShellGeo.computeVertexNormals();

  const bladeProfile = new THREE.Shape();
  bladeProfile.moveTo(-0.11, -0.878);
  bladeProfile.lineTo(0.185, -0.878);
  bladeProfile.quadraticCurveTo(0.225, -0.87, 0.232, -0.844);
  bladeProfile.lineTo(0.214, -0.836);
  bladeProfile.quadraticCurveTo(0.205, -0.858, 0.178, -0.86);
  bladeProfile.lineTo(-0.11, -0.86);
  bladeProfile.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeProfile, {
    depth: 0.012,
    bevelEnabled: false,
  });
  bladeGeo.rotateY(-Math.PI / 2);
  bladeGeo.translate(0.006, 0, 0);

  const buildLeg = (xOffset: number): { leg: THREE.Group; skate: THREE.Group } => {
    const leg = new THREE.Group();
    leg.position.set(xOffset, 0.86, 0);

    const hipJoint = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), pantsMat);
    hipJoint.scale.set(0.88, 0.86, 0.94);
    leg.add(hipJoint);

    const thigh = new THREE.Mesh(thighGeo, pantsMat);
    thigh.castShadow = true;
    leg.add(thigh);

    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.064, 12, 10), pantsMat);
    knee.position.set(0, -0.405, 0.008);
    knee.scale.set(0.88, 0.96, 0.94);
    leg.add(knee);

    const shin = new THREE.Mesh(calfGeo, pantsMat);
    shin.castShadow = true;
    leg.add(shin);

    const boot = new THREE.Mesh(bootShellGeo, bootMat);
    boot.castShadow = true;
    const bootSole = new THREE.Mesh(soleGeo, soleMat);
    bootSole.castShadow = true;
    const buckleTop = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.022, 0.032), skiEdgeMat);
    buckleTop.position.set(0, -0.715, 0.038);
    const buckleMid = new THREE.Mesh(new THREE.BoxGeometry(0.116, 0.02, 0.032), skiEdgeMat);
    buckleMid.position.set(0, -0.768, 0.072);
    leg.add(boot, bootSole, buckleTop, buckleMid);

    // Sculpted Ice Skate Assembly
    const skate = new THREE.Group();
    const skateUpper = new THREE.Mesh(skateShellGeo, skateBootMat);
    skateUpper.castShadow = true;
    const skateSole = new THREE.Mesh(
      new THREE.BoxGeometry(0.115, 0.024, 0.275),
      soleMat
    );
    skateSole.position.set(0, -0.832, 0.038);
    const heelStanchion = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.014, 0.042, 8),
      skateBladeMat
    );
    heelStanchion.position.set(0, -0.848, -0.055);
    const toeStanchion = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.014, 0.042, 8),
      skateBladeMat
    );
    toeStanchion.position.set(0, -0.848, 0.125);
    const steelBlade = new THREE.Mesh(bladeGeo, skateBladeMat);
    skate.add(skateUpper, skateSole, heelStanchion, toeStanchion, steelBlade);
    leg.add(skate);

    return { leg, skate };
  };

  const leftLegRes = buildLeg(-0.116);
  const rightLegRes = buildLeg(0.116);
  bodyTilt.add(leftLegRes.leg, rightLegRes.leg);

  // --- Torso, Pelvis & Tailored Alpine Parka (Natural Athletic Proportions, Zero Exposed Joint Balls!) ---
  const torso = new THREE.Group();
  torso.position.set(0, 0.9, 0);

  const pelvisGeo = makeSculptedLathe(
    [
      [0.01, -0.11],
      [0.145, -0.09],
      [0.172, -0.02],
      [0.168, 0.06],
      [0.01, 0.07],
    ],
    22,
    0.96,
    0.80
  );
  const pelvis = new THREE.Mesh(pelvisGeo, pantsMat);
  pelvis.castShadow = true;
  torso.add(pelvis);

  const jacketGeo = makeSculptedLathe(
    [
      [0.01, -0.025],
      [0.178, -0.01],
      [0.188, 0.05],
      [0.176, 0.115],
      [0.186, 0.185],
      [0.178, 0.245],
      [0.20, 0.32],
      [0.19, 0.375],
      [0.205, 0.44],
      [0.188, 0.495],
      [0.125, 0.54],
      [0.102, 0.575],
      [0.01, 0.575],
    ],
    28,
    0.96,
    0.78,
    (x, y, z) => {
      const chestNorm = THREE.MathUtils.clamp((y - 0.16) / 0.3, 0, 1);
      const waistPinch = 1 - 0.08 * Math.exp(-Math.pow((y - 0.13) / 0.09, 2));
      let nz = z * waistPinch;
      if (z > 0) {
        nz += chestNorm * 0.026 * Math.cos(Math.min(1, Math.abs(x) / 0.22) * Math.PI * 0.5);
      } else {
        nz -= chestNorm * 0.012;
      }
      return [x * waistPinch, y, nz];
    }
  );
  const jacket = new THREE.Mesh(jacketGeo, jacketMat);
  jacket.castShadow = true;
  torso.add(jacket);

  // Tailored High Storm Collar
  const collarGeo = makeSculptedLathe(
    [
      [0.086, 0.53],
      [0.118, 0.545],
      [0.124, 0.61],
      [0.112, 0.625],
      [0.09, 0.61],
      [0.084, 0.54],
    ],
    22,
    1.0,
    0.96
  );
  const collar = new THREE.Mesh(collarGeo, jacketMat);
  collar.castShadow = true;
  torso.add(collar);

  const collarRim = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.012, 8, 22), accentMat);
  collarRim.rotation.x = Math.PI / 2;
  collarRim.position.set(0, 0.618, 0.004);
  torso.add(collarRim);

  // Draped Insulated Parka Hood neatly folded behind neck
  const hoodCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.105, 0.555, 0.01),
    new THREE.Vector3(-0.128, 0.525, -0.105),
    new THREE.Vector3(0, 0.505, -0.165),
    new THREE.Vector3(0.128, 0.525, -0.105),
    new THREE.Vector3(0.105, 0.555, 0.01),
  ]);
  const foldedHood = new THREE.Mesh(
    new THREE.TubeGeometry(hoodCurve, 18, 0.044, 10, false),
    jacketMat
  );
  foldedHood.castShadow = true;
  torso.add(foldedHood);

  // Sleek Vertical Front Zipper Placket + Fine Piping
  const placket = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.565, 0.024), goggleFrameMat);
  placket.position.set(0, 0.285, 0.168);
  placket.rotation.x = -0.055;
  torso.add(placket);

  const zipPiping = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.555, 0.026), accentMat);
  zipPiping.position.set(0, 0.285, 0.17);
  zipPiping.rotation.x = -0.055;
  torso.add(zipPiping);

  const pocketZip = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.105, 0.018), accentMat);
  pocketZip.position.set(0.095, 0.365, 0.152);
  pocketZip.rotation.set(-0.08, 0.34, 0.12);
  torso.add(pocketZip);

  for (const side of [-1, 1] as const) {
    const shoulderPiping = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.014, 0.026),
      accentMat
    );
    shoulderPiping.position.set(side * 0.145, 0.525, 0.012);
    shoulderPiping.rotation.z = side * -0.26;
    torso.add(shoulderPiping);
  }

  // Ergonomic Contoured Alpine Backpack + Shoulder Straps
  const packProfile = new THREE.Shape();
  packProfile.moveTo(-0.105, -0.15);
  packProfile.lineTo(0.105, -0.15);
  packProfile.quadraticCurveTo(0.125, -0.02, 0.108, 0.13);
  packProfile.quadraticCurveTo(0.0, 0.18, -0.108, 0.13);
  packProfile.quadraticCurveTo(-0.125, -0.02, -0.105, -0.15);
  packProfile.closePath();

  const packGeo = new THREE.ExtrudeGeometry(packProfile, {
    depth: 0.072,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.016,
    bevelSegments: 3,
  });
  packGeo.translate(0, 0, -0.036);
  const backpack = new THREE.Mesh(packGeo, packMat);
  backpack.position.set(0, 0.3, -0.182);
  backpack.rotation.x = 0.05;
  backpack.castShadow = true;
  torso.add(backpack);

  const packAccent = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.018, 0.022), accentMat);
  packAccent.position.set(0, 0.37, -0.23);
  torso.add(packAccent);

  for (const side of [-1, 1] as const) {
    const strapCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.088, 0.49, -0.148),
      new THREE.Vector3(side * 0.118, 0.515, 0.01),
      new THREE.Vector3(side * 0.112, 0.36, 0.148),
      new THREE.Vector3(side * 0.116, 0.16, 0.132),
      new THREE.Vector3(side * 0.095, 0.14, -0.15),
    ]);
    const strap = new THREE.Mesh(
      new THREE.TubeGeometry(strapCurve, 14, 0.013, 6, false),
      packMat
    );
    torso.add(strap);
  }

  // Flowing Scarf Tail anchored at collar back (rotates cleanly around X)
  const scarfTailGeo = new THREE.BoxGeometry(0.088, 0.026, 0.38);
  scarfTailGeo.translate(0, 0, -0.19);
  const scarf = new THREE.Mesh(scarfTailGeo, scarfMat);
  scarf.position.set(0.055, 0.555, -0.105);
  torso.add(scarf);

  // --- Realistic Human Neck, Head, Face, Hair & Curved Panoramic Goggles ---
  const head = new THREE.Group();
  head.position.set(0, 0.655, 0.012);

  // Sculpted Human Neck
  const neckGeo = makeSculptedLathe(
    [
      [0.01, -0.10],
      [0.066, -0.095],
      [0.058, -0.04],
      [0.055, 0.005],
      [0.01, 0.02],
    ],
    16,
    0.96,
    1.02
  );
  const neck = new THREE.Mesh(neckGeo, skinMat);
  neck.castShadow = true;
  head.add(neck);

  // Sculpted Human Cranium + Tapered Jaw & Chin
  const headGeo = makeSculptedLathe(
    [
      [0.006, -0.045],
      [0.068, -0.036],
      [0.096, 0.005],
      [0.108, 0.055],
      [0.112, 0.115],
      [0.095, 0.172],
      [0.052, 0.205],
      [0.001, 0.214],
    ],
    24,
    0.92,
    1.06,
    (x, y, z) => {
      // Taper lower jaw & project chin gently forward (+Z)
      const jawFactor = THREE.MathUtils.clamp((0.035 - y) / 0.08, 0, 1);
      const nx = x * (1 - jawFactor * 0.16);
      const nz = z + (z > 0 ? jawFactor * 0.016 : -jawFactor * 0.008);
      return [nx, y, nz];
    }
  );
  const faceMesh = new THREE.Mesh(headGeo, skinMat);
  faceMesh.castShadow = true;
  head.add(faceMesh);

  // Hair fringe at nape & temples (visible cleanly with beanie / Santa hat)
  const hairBackGeo = new THREE.SphereGeometry(0.114, 16, 12, Math.PI * 0.15, Math.PI * 1.7, Math.PI * 0.15, Math.PI * 0.62);
  const hairBack = new THREE.Mesh(hairBackGeo, hairMat);
  hairBack.position.set(0, 0.092, -0.012);
  hairBack.scale.set(0.93, 1.0, 1.04);
  head.add(hairBack);

  // Ears
  for (const side of [-1, 1] as const) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), skinMat);
    ear.position.set(side * 0.102, 0.052, -0.008);
    ear.scale.set(0.45, 1.25, 0.8);
    head.add(ear);
  }

  // Human Eyes, Eyebrows, Nose & Mouth
  for (const ex of [-0.038, 0.038]) {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), eyeWhiteMat);
    sclera.position.set(ex, 0.072, 0.103);
    sclera.scale.set(1.15, 0.72, 0.5);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 8), eyeIrisMat);
    iris.position.set(ex, 0.072, 0.109);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.007, 0.01), hairMat);
    brow.position.set(ex, 0.095, 0.106);
    brow.rotation.z = ex < 0 ? 0.08 : -0.08;
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), cheekMat);
    cheek.position.set(ex * 1.35, 0.035, 0.096);
    cheek.scale.set(1.2, 0.75, 0.45);
    head.add(sclera, iris, brow, cheek);
  }

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.044, 8), skinMat);
  nose.position.set(0, 0.048, 0.118);
  nose.rotation.x = Math.PI * 0.36;
  head.add(nose);

  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.009, 0.012), lipMat);
  mouth.position.set(0, 0.005, 0.104);
  head.add(mouth);

  // Sculpted Pro Ski Goggles (Black TPU Frame + Nose-Bridge Cutout + Mirror Lens + Graffiti Elastic Strap!)
  const goggleStrapMat = new THREE.MeshStandardMaterial({
    map: textures.goggleStrapGraffiti,
    roughness: 0.78,
    metalness: 0.06,
    side: THREE.DoubleSide,
  });
  const goggleStrapGeo = new THREE.CylinderGeometry(
    0.134,
    0.134,
    0.044,
    26,
    1,
    true,
    0.58,
    Math.PI * 2 - 1.16
  );
  const goggleStrap = new THREE.Mesh(goggleStrapGeo, goggleStrapMat);
  goggleStrap.position.set(0, 0.088, -0.008);
  goggleStrap.scale.set(0.99, 1, 1.13);
  head.add(goggleStrap);

  // Curved cylindrical helper projecting flat 2D goggle silhouette onto brow arc
  const bendGoggleGeo = (geo: THREE.BufferGeometry, radius: number, zOffset: number) => {
    const posAttr = geo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const lx = posAttr.getX(i);
      const ly = posAttr.getY(i);
      const lz = posAttr.getZ(i);
      const angle = lx / radius;
      const r = radius + lz;
      posAttr.setXYZ(
        i,
        Math.sin(angle) * r * 0.96,
        ly,
        Math.cos(angle) * r * 1.05 + zOffset
      );
    }
    posAttr.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  };

  // Sculpted Frame with distinctive central nose-bridge arch cutout
  const frameShape = new THREE.Shape();
  frameShape.moveTo(-0.095, -0.018);
  frameShape.quadraticCurveTo(-0.102, 0.032, -0.072, 0.038);
  frameShape.quadraticCurveTo(0, 0.043, 0.072, 0.038);
  frameShape.quadraticCurveTo(0.102, 0.032, 0.095, -0.018);
  frameShape.quadraticCurveTo(0.065, -0.034, 0.025, -0.028);
  frameShape.quadraticCurveTo(0, -0.004, -0.025, -0.028);
  frameShape.quadraticCurveTo(-0.065, -0.034, -0.095, -0.018);

  const lensHole = new THREE.Path();
  lensHole.moveTo(-0.084, -0.014);
  lensHole.quadraticCurveTo(-0.088, 0.024, -0.064, 0.029);
  lensHole.quadraticCurveTo(0, 0.034, 0.064, 0.029);
  lensHole.quadraticCurveTo(0.088, 0.024, 0.084, -0.014);
  lensHole.quadraticCurveTo(0.055, -0.025, 0.022, -0.02);
  lensHole.quadraticCurveTo(0, 0.003, -0.022, -0.02);
  lensHole.quadraticCurveTo(-0.055, -0.025, -0.084, -0.014);
  frameShape.holes.push(lensHole);

  const goggleFrameGeo = bendGoggleGeo(
    new THREE.ExtrudeGeometry(frameShape, {
      depth: 0.026,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
      curveSegments: 12,
    }),
    0.124,
    0.002
  );
  const goggleFrameMesh = new THREE.Mesh(goggleFrameGeo, goggleFrameMat);
  goggleFrameMesh.position.set(0, 0.078, 0);
  head.add(goggleFrameMesh);

  const lensShape = new THREE.Shape();
  lensShape.moveTo(-0.085, -0.014);
  lensShape.quadraticCurveTo(-0.089, 0.024, -0.064, 0.029);
  lensShape.quadraticCurveTo(0, 0.034, 0.064, 0.029);
  lensShape.quadraticCurveTo(0.089, 0.024, 0.085, -0.014);
  lensShape.quadraticCurveTo(0.055, -0.025, 0.022, -0.02);
  lensShape.quadraticCurveTo(0, 0.003, -0.022, -0.02);
  lensShape.quadraticCurveTo(-0.055, -0.025, -0.085, -0.014);

  const goggleMirrorGeo = bendGoggleGeo(
    new THREE.ShapeGeometry(lensShape, 12),
    0.126,
    0.017
  );
  const visor = new THREE.Mesh(goggleMirrorGeo, goggleMat);
  visor.position.set(0, 0.078, 0);
  head.add(visor);

  // Outrigger strap hinges connecting goggles cleanly to elastic graffiti band
  for (const side of [-1, 1] as const) {
    const outrigger = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.038, 0.032), goggleFrameMat);
    outrigger.position.set(side * 0.112, 0.084, 0.062);
    outrigger.rotation.y = side * 0.45;
    head.add(outrigger);
  }

  // --- Headgear Options ---
  // 1. Sculpted Aerodynamic Pro Ski Helmet
  const helmetGroup = new THREE.Group();
  const helmetShellGeo = makeSculptedLathe(
    [
      [0.124, 0.055],
      [0.134, 0.105],
      [0.132, 0.165],
      [0.104, 0.212],
      [0.048, 0.234],
      [0.001, 0.239],
    ],
    26,
    0.98,
    1.12,
    (x, y, z) => {
      // Slight aerodynamic visor peak forward and occipital drop in back
      const backDrop = z < -0.02 ? 0.022 * Math.min(1, -z / 0.12) : 0;
      const frontCut = z > 0.04 && y < 0.11 ? (0.11 - y) * 0.4 : 0;
      return [x, y - backDrop + frontCut, z];
    }
  );
  const helmetShell = new THREE.Mesh(helmetShellGeo, helmetMat);
  helmetShell.castShadow = true;
  helmetGroup.add(helmetShell);

  const helmetBrim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.132, 0.138, 0.016, 20, 1, true, -0.52, 1.04),
    helmetMat
  );
  helmetBrim.position.set(0, 0.124, 0.016);
  helmetBrim.rotation.x = 0.25;
  helmetBrim.scale.set(0.96, 1, 1.08);
  helmetGroup.add(helmetBrim);

  for (const side of [-1, 1] as const) {
    const earPad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.036, 0.024, 12),
      goggleFrameMat
    );
    earPad.rotation.z = Math.PI / 2;
    earPad.position.set(side * 0.116, 0.045, -0.012);
    earPad.scale.set(1.2, 1, 1.15);
    helmetGroup.add(earPad);
  }
  head.add(helmetGroup);

  // 2. Freestyle Slouch Knit Beanie
  const beanieGroup = new THREE.Group();
  const beanieCuff = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.032, 10, 22), accentMat);
  beanieCuff.rotation.x = Math.PI / 2;
  beanieCuff.position.set(0, 0.128, -0.008);
  beanieCuff.scale.set(0.95, 1.08, 1.0);
  const beanieCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.126, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
    helmetMat
  );
  beanieCrown.position.set(0, 0.132, -0.016);
  beanieCrown.rotation.x = -0.14;
  beanieCrown.scale.set(0.94, 1.24, 1.05);
  const beaniePom = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), accentMat);
  beaniePom.position.set(0, 0.295, -0.045);
  beanieGroup.add(beanieCuff, beanieCrown, beaniePom);
  head.add(beanieGroup);

  // 3. Holiday Draped Santa Hat
  const santaGroup = new THREE.Group();
  const santaFurMat = new THREE.MeshStandardMaterial({ color: 0xfefefe, roughness: 0.92 });
  const santaBrim = new THREE.Mesh(new THREE.TorusGeometry(0.122, 0.036, 10, 22), santaFurMat);
  santaBrim.rotation.x = Math.PI / 2;
  santaBrim.position.set(0, 0.128, -0.008);
  santaBrim.scale.set(0.95, 1.08, 1);
  const santaCone = new THREE.Mesh(new THREE.ConeGeometry(0.128, 0.34, 16), helmetMat);
  santaCone.position.set(0.02, 0.255, -0.065);
  santaCone.rotation.set(-0.42, 0, -0.18);
  const santaPom = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), santaFurMat);
  santaPom.position.set(0.05, 0.39, -0.145);
  santaGroup.add(santaBrim, santaCone, santaPom);
  head.add(santaGroup);

  torso.add(head);

  // --- Sculpted Human Arms, Sleeves, Cuffs & Gloves ---
  const upperArmGeo = makeSculptedLathe(
    [
      [0.01, 0.03],
      [0.068, 0.0],
      [0.071, -0.06],
      [0.063, -0.15],
      [0.056, -0.22],
      [0.01, -0.23],
    ],
    14,
    0.96,
    1.02
  );
  const forearmGeo = makeSculptedLathe(
    [
      [0.01, -0.20],
      [0.057, -0.21],
      [0.055, -0.29],
      [0.048, -0.37],
      [0.044, -0.41],
      [0.01, -0.42],
    ],
    14,
    0.95,
    1.02
  );

  const buildArm = (side: -1 | 1): { arm: THREE.Group; pole: THREE.Group } => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.198, 0.495, 0.01);

    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), jacketMat);
    shoulder.scale.set(0.88, 0.96, 0.94);
    shoulder.castShadow = true;
    arm.add(shoulder);

    const upperGroup = new THREE.Group();
    upperGroup.rotation.z = side * 0.105;
    const upperArm = new THREE.Mesh(upperArmGeo, jacketMat);
    upperArm.castShadow = true;
    upperGroup.add(upperArm);

    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), jacketMat);
    elbow.scale.set(0.9, 0.95, 0.92);
    elbow.position.set(0, -0.215, 0);
    upperGroup.add(elbow);

    const forearmPivot = new THREE.Group();
    forearmPivot.rotation.x = -0.14;
    const forearm = new THREE.Mesh(forearmGeo, jacketMat);
    forearm.castShadow = true;
    forearmPivot.add(forearm);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.049, 0.032, 12), accentMat);
    cuff.position.set(0, -0.405, 0);
    forearmPivot.add(cuff);

    // Sculpted Glove + Thumb
    const glove = new THREE.Group();
    glove.position.set(0, -0.455, 0.012);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 10), bootMat);
    palm.scale.set(0.84, 1.25, 1.02);
    palm.castShadow = true;
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.028, 4, 8), bootMat);
    thumb.position.set(-side * 0.028, -0.005, 0.032);
    thumb.rotation.set(0.55, 0, side * 0.45);
    glove.add(palm, thumb);
    forearmPivot.add(glove);

    upperGroup.add(forearmPivot);
    arm.add(upperGroup);

    // Ski Pole gripped neatly by hand
    const pole = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.009, 1.08, 6), poleMat);
    shaft.position.set(side * 0.055, -0.62, -0.19);
    shaft.rotation.x = 0.62;
    pole.add(shaft);

    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.012, 8), bootMat);
    basket.position.set(side * 0.055, -1.02, -0.45);
    basket.rotation.x = 0.62;
    pole.add(basket);
    arm.add(pole);

    return { arm, pole };
  };

  const leftArmRes = buildArm(-1);
  const rightArmRes = buildArm(1);
  torso.add(leftArmRes.arm, rightArmRes.arm);

  // Hot Chocolate Mug nestled in sculpted right hand
  const cocoaMug = new THREE.Group();
  cocoaMug.position.set(0.055, -0.45, 0.14);
  const mugBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.05, 0.125, 12),
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.35 })
  );
  const cocoaTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.054, 0.054, 0.02, 12),
    new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.4 })
  );
  cocoaTop.position.y = 0.056;
  const creamCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 8, 6),
    new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.7 })
  );
  creamCap.position.y = 0.075;
  cocoaMug.add(mugBody, cocoaTop, creamCap);
  cocoaMug.visible = false;
  rightArmRes.arm.add(cocoaMug);

  bodyTilt.add(torso);

  const shadowGeo = new THREE.PlaneGeometry(1.5, 1.9);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    depthWrite: false,
    opacity: 0.48,
  });
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.position.y = 0.03;
  root.add(shadowPlane);

  const rig: SkierRig = {
    root,
    bodyTilt,
    skisGroup,
    snowboardGroup,
    sledGroup,
    fatBikeGroup,
    fatBikeFrontFork,
    fatBikeFrontWheel,
    fatBikeRearWheel,
    leftSkate: leftLegRes.skate,
    rightSkate: rightLegRes.skate,
    leftSki,
    rightSki,
    leftLeg: leftLegRes.leg,
    rightLeg: rightLegRes.leg,
    torso,
    leftArm: leftArmRes.arm,
    rightArm: rightArmRes.arm,
    leftPole: leftArmRes.pole,
    rightPole: rightArmRes.pole,
    head,
    scarf,
    cocoaMug,
    shadowPlane,
    headgearGroups: {
      helmet: helmetGroup,
      beanie: beanieGroup,
      santa: santaGroup,
    },
    materials: {
      jacketMat,
      accentMat,
      pantsMat,
      helmetMat,
      goggleMat,
      boardMat,
      boardAccentMat,
      skiMat: skiShellMat,
      skiAccentMat,
      skateBootMat,
      skateBladeMat,
    },
  };

  applySkierSkin(rig, {
    jacketColor: '#dc382c',
    accentColor: '#f8fafc',
    pantsColor: '#1e2e44',
    helmetColor: '#f8fafc',
    goggleColor: '#f59e0b',
    boardColor: '#dc382c',
    headgear: 'helmet',
  });
  applySkierEquipment(rig, DEFAULT_EQUIPPED_GEAR);

  return rig;
}

export function applySkierSkin(rig: SkierRig, skin: SkinConfig): void {
  rig.materials.jacketMat.color.set(skin.jacketColor);
  rig.materials.accentMat.color.set(skin.accentColor);
  rig.materials.pantsMat.color.set(skin.pantsColor);
  rig.materials.helmetMat.color.set(skin.helmetColor);
  rig.materials.goggleMat.color.set(skin.goggleColor);

  rig.headgearGroups.helmet.visible = skin.headgear === 'helmet';
  rig.headgearGroups.beanie.visible = skin.headgear === 'beanie';
  rig.headgearGroups.santa.visible = skin.headgear === 'santa';
}

export function applySkierEquipment(rig: SkierRig, gear: EquippedGear): void {
  const skiModel = getEquipmentModel('ski', gear.skiId);
  const boardModel = getEquipmentModel('snowboard', gear.snowboardId);
  const skateModel = getEquipmentModel('skates', gear.skateId);

  rig.materials.skiMat.color.set(skiModel.primaryColor);
  rig.materials.skiAccentMat.color.set(skiModel.accentColor);
  const skiWidthScale =
    skiModel.profileStyle === 'freeride'
      ? 1.24
      : skiModel.profileStyle === 'race'
      ? 0.92
      : 1.0;
  const skiLenScale =
    skiModel.profileStyle === 'race'
      ? 1.08
      : skiModel.profileStyle === 'freeride'
      ? 1.05
      : 1.0;
  rig.leftSki.scale.set(skiWidthScale, 1, skiLenScale);
  rig.rightSki.scale.set(skiWidthScale, 1, skiLenScale);

  rig.materials.boardMat.color.set(boardModel.primaryColor);
  rig.materials.boardAccentMat.color.set(boardModel.accentColor);
  const boardWidthScale =
    boardModel.profileStyle === 'freeride'
      ? 1.12
      : boardModel.profileStyle === 'race'
      ? 0.94
      : 1.0;
  const boardLenScale =
    boardModel.profileStyle === 'race'
      ? 1.06
      : boardModel.profileStyle === 'freeride'
      ? 1.04
      : 1.0;
  rig.snowboardGroup.scale.set(boardWidthScale, 1, boardLenScale);

  rig.materials.skateBootMat.color.set(skateModel.primaryColor);
  rig.materials.skateBladeMat.color.set(skateModel.accentColor);
}

// Sculpted Realistic Human Villager Rig (Natural Proportions, Tailored Winter Coat & Human Face)
export function createNpcRig(
  coatColor: number,
  hatColor: number,
  scarfColor: number,
  activity: NpcActivity = 'walk',
  hasCamera = false
): NpcRig {
  const root = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.72 });
  const furTrimMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.92 });
  const hatMat = new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.85 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: scarfColor, roughness: 0.88 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.82 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.65 });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0x14181f, roughness: 0.88 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xedc09e, roughness: 0.68 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x422b1e, roughness: 0.86 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x16202e, roughness: 0.25 });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 });
  const lipMat = new THREE.MeshStandardMaterial({ color: 0xc97b70, roughness: 0.65 });
  const cheekMat = new THREE.MeshStandardMaterial({ color: 0xe98c84, roughness: 0.85 });

  const npcBootProfile = new THREE.Shape();
  npcBootProfile.moveTo(-0.072, -0.78);
  npcBootProfile.lineTo(0.142, -0.78);
  npcBootProfile.quadraticCurveTo(0.165, -0.775, 0.162, -0.742);
  npcBootProfile.quadraticCurveTo(0.155, -0.715, 0.095, -0.706);
  npcBootProfile.quadraticCurveTo(0.042, -0.695, 0.036, -0.635);
  npcBootProfile.lineTo(-0.06, -0.635);
  npcBootProfile.quadraticCurveTo(-0.075, -0.705, -0.072, -0.78);
  npcBootProfile.closePath();

  const npcBootGeo = new THREE.ExtrudeGeometry(npcBootProfile, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.014,
    bevelSegments: 3,
  });
  npcBootGeo.rotateY(-Math.PI / 2);
  npcBootGeo.translate(0.04, 0, 0);
  npcBootGeo.computeVertexNormals();

  const bladeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.18 });
  const makeLeg = (ox: number) => {
    const leg = new THREE.Group();
    leg.position.set(ox, 0.8, 0);
    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.082, 0.07, 0.42, 12),
      pantsMat
    );
    thigh.position.y = -0.2;
    thigh.castShadow = true;
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), pantsMat);
    knee.position.y = -0.39;
    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.064, 0.3, 12),
      pantsMat
    );
    shin.position.y = -0.52;
    const bootCuff = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.02, 8, 14), furTrimMat);
    bootCuff.rotation.x = Math.PI / 2;
    bootCuff.position.y = -0.625;
    const boot = new THREE.Mesh(npcBootGeo, bootMat);
    boot.castShadow = true;
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.245), soleMat);
    sole.position.set(0, -0.788, 0.042);
    leg.add(thigh, knee, shin, bootCuff, boot, sole);

    let skate: THREE.Group | undefined;
    if (activity === 'skate') {
      skate = new THREE.Group();
      const runner = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.048, 0.31), bladeMat);
      runner.position.set(0, -0.822, 0.05);
      const heelPost = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.036, 0.032), bladeMat);
      heelPost.position.set(0, -0.805, -0.04);
      const toePost = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.036, 0.032), bladeMat);
      toePost.position.set(0, -0.805, 0.13);
      skate.add(runner, heelPost, toePost);
      leg.add(skate);
    }
    return { leg, skate };
  };
  const leftLegRes = makeLeg(-0.11);
  const rightLegRes = makeLeg(0.11);
  const leftLeg = leftLegRes.leg;
  const rightLeg = rightLegRes.leg;
  root.add(leftLeg, rightLeg);

  const torso = new THREE.Group();
  torso.position.y = 0.82;
  root.add(torso);

  // Tailored Winter Coat (natural shoulder-to-waist-to-skirt silhouette)
  const coatPoints = [
    new THREE.Vector2(0.01, -0.11),
    new THREE.Vector2(0.232, -0.1),
    new THREE.Vector2(0.214, 0.02),
    new THREE.Vector2(0.184, 0.16),
    new THREE.Vector2(0.198, 0.34),
    new THREE.Vector2(0.204, 0.52),
    new THREE.Vector2(0.12, 0.61),
    new THREE.Vector2(0.01, 0.62),
  ];
  const coatGeo = new THREE.LatheGeometry(coatPoints, 20);
  coatGeo.scale(0.95, 1.0, 0.80);
  coatGeo.computeVertexNormals();
  const coatMesh = new THREE.Mesh(coatGeo, coatMat);
  coatMesh.castShadow = true;

  const coatFurHem = new THREE.Mesh(
    new THREE.TorusGeometry(0.23, 0.026, 8, 22),
    furTrimMat
  );
  coatFurHem.rotation.x = Math.PI / 2;
  coatFurHem.position.y = -0.105;
  coatFurHem.scale.set(0.95, 0.80, 1);

  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.186, 0.186, 0.045, 18),
    bootMat
  );
  belt.position.y = 0.16;
  belt.scale.set(0.95, 1, 0.80);

  const placket = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.64, 0.02), bootMat);
  placket.position.set(0, 0.25, 0.16);
  torso.add(coatMesh, coatFurHem, belt, placket);

  if (activity === 'cook') {
    const apronMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.78 });
    const apron = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.68, 0.03), apronMat);
    apron.position.set(0, 0.14, 0.18);
    torso.add(apron);
  }

  for (const by of [0.24, 0.36, 0.48]) {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), furTrimMat);
    btn.position.set(0, by, 0.172);
    torso.add(btn);
  }

  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.128, 0.044, 8, 16), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.62;
  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.22, 0.03), scarfMat);
  scarfTail.position.set(0.068, 0.5, 0.155);
  scarfTail.rotation.z = -0.16;
  torso.add(scarf, scarfTail);

  const makeArm = (side: -1 | 1) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.205, 0.55, 0.01);
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.054, 10, 8), coatMat);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.052, 0.24, 10), coatMat);
    upper.position.set(side * 0.015, -0.11, 0);
    upper.rotation.z = side * 0.1;
    upper.castShadow = true;
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.22, 10), coatMat);
    forearm.position.set(side * 0.032, -0.32, 0.02);
    forearm.rotation.set(-0.14, 0, side * 0.08);
    forearm.castShadow = true;
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.017, 8, 12), furTrimMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(side * 0.038, -0.42, 0.032);
    const mitten = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), hatMat);
    mitten.position.set(side * 0.042, -0.47, 0.042);
    mitten.scale.set(0.85, 1.2, 1.0);
    arm.add(shoulder, upper, forearm, cuff, mitten);
    return arm;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  torso.add(leftArm, rightArm);

  // Activity Gear Attachments (Skis, Snowboard, Poles, Snow Shovel)
  let skisGroup: THREE.Group | undefined;
  let snowboardGroup: THREE.Group | undefined;
  let polesGroup: THREE.Group | undefined;
  let snowShovel: THREE.Group | undefined;
  const gearMat = new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.35, metalness: 0.25 });

  if (activity === 'ski') {
    skisGroup = new THREE.Group();
    for (const sx of [-0.145, 0.145]) {
      const ski = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.024, 1.56), gearMat);
      ski.position.set(sx, 0.018, 0.06);
      ski.castShadow = true;
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.024, 0.18), gearMat);
      tip.position.set(sx, 0.055, 0.88);
      tip.rotation.x = -0.38;
      skisGroup.add(ski, tip);
    }
    root.add(skisGroup);

    polesGroup = new THREE.Group();
    for (const side of [-1, 1] as const) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.01, 1.02, 6), bladeMat);
      pole.position.set(side * 0.058, -0.62, -0.14);
      pole.rotation.x = 0.55;
      if (side < 0) leftArm.add(pole);
      else rightArm.add(pole);
    }
    root.add(polesGroup);
  } else if (activity === 'snowboard') {
    snowboardGroup = new THREE.Group();
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.028, 1.52), gearMat);
    board.position.set(0, 0.022, 0);
    board.rotation.y = Math.PI * 0.5;
    board.castShadow = true;
    const tipL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.026, 0.18), gearMat);
    tipL.position.set(-0.8, 0.058, 0);
    tipL.rotation.y = Math.PI * 0.5;
    tipL.rotation.x = -0.35;
    const tipR = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.026, 0.18), gearMat);
    tipR.position.set(0.8, 0.058, 0);
    tipR.rotation.y = Math.PI * 0.5;
    tipR.rotation.x = 0.35;
    snowboardGroup.add(board, tipL, tipR);
    root.add(snowboardGroup);
  } else if (activity === 'snowclear') {
    snowShovel = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.25, 8), bootMat);
    shaft.position.set(0.06, -0.45, 0.25);
    shaft.rotation.x = 0.65;
    const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.36), gearMat);
    scoop.position.set(0.06, -0.92, 0.66);
    scoop.rotation.x = 0.32;
    snowShovel.add(shaft, scoop);
    rightArm.add(snowShovel);
  }

  // Hot Chocolate Mug in NPC's right hand (shown during evening dusk!)
  const cocoaMug = new THREE.Group();
  cocoaMug.position.set(0.055, -0.47, 0.105);
  const npcMug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.058, 0.048, 0.12, 10),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 })
  );
  const npcCocoa = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 0.02, 10),
    new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.4 })
  );
  npcCocoa.position.y = 0.055;
  const npcCream = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), furTrimMat);
  npcCream.position.y = 0.072;
  cocoaMug.add(npcMug, npcCocoa, npcCream);
  cocoaMug.visible = false;
  rightArm.add(cocoaMug);

  // Sculpted Human Head with Neck, Ears, Eyes, Nose, Smile & Knit Beanie (or Chef Toque!)
  const head = new THREE.Group();
  head.position.y = 0.72;

  const npcNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.064, 0.11, 12), skinMat);
  npcNeck.position.y = -0.045;
  head.add(npcNeck);

  const face = new THREE.Mesh(new THREE.SphereGeometry(0.138, 16, 14), skinMat);
  face.position.y = 0.08;
  face.scale.set(0.92, 1.06, 1.02);
  face.castShadow = true;
  head.add(face);

  const npcHair = new THREE.Mesh(
    new THREE.SphereGeometry(0.141, 14, 10, Math.PI * 0.2, Math.PI * 1.6, Math.PI * 0.15, Math.PI * 0.58),
    hairMat
  );
  npcHair.position.set(0, 0.09, -0.01);
  npcHair.scale.set(0.93, 1.05, 1.03);
  head.add(npcHair);

  for (const side of [-1, 1] as const) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), skinMat);
    ear.position.set(side * 0.122, 0.08, -0.005);
    ear.scale.set(0.45, 1.2, 0.8);
    head.add(ear);
  }

  for (const ex of [-0.044, 0.044]) {
    const eyeBg = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), eyeWhiteMat);
    eyeBg.position.set(ex, 0.096, 0.125);
    eyeBg.scale.set(1.1, 0.75, 0.5);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 8, 6), eyeMat);
    pupil.position.set(ex, 0.096, 0.132);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.007, 0.01), hairMat);
    brow.position.set(ex, 0.118, 0.126);
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), cheekMat);
    cheek.position.set(ex * 1.38, 0.058, 0.115);
    cheek.scale.set(1.2, 0.7, 0.45);
    head.add(eyeBg, pupil, brow, cheek);
  }
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.038, 8), skinMat);
  nose.position.set(0, 0.076, 0.142);
  nose.rotation.x = Math.PI * 0.36;
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.008, 0.01), lipMat);
  mouth.position.set(0, 0.035, 0.126);
  head.add(nose, mouth);

  if (activity === 'cook') {
    const toqueBand = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.11, 14), furTrimMat);
    toqueBand.position.set(0, 0.21, -0.005);
    const toquePuff = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 12), furTrimMat);
    toquePuff.position.set(0, 0.31, -0.01);
    toquePuff.scale.set(1.02, 0.85, 1.02);
    head.add(toqueBand, toquePuff);
  } else {
    const beanieBrim = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.034, 8, 18), furTrimMat);
    beanieBrim.rotation.x = Math.PI / 2;
    beanieBrim.position.y = 0.155;
    beanieBrim.scale.set(0.94, 1.04, 1);
    const beanie = new THREE.Mesh(new THREE.ConeGeometry(0.142, 0.25, 14), hatMat);
    beanie.position.set(0, 0.265, -0.015);
    beanie.rotation.x = -0.14;
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), furTrimMat);
    pom.position.set(0, 0.385, -0.035);
    head.add(beanieBrim, beanie, pom);
  }

  torso.add(head);

  let cameraGroup: THREE.Group | undefined;
  let flashMesh: THREE.Mesh | undefined;
  if (hasCamera) {
    cameraGroup = new THREE.Group();
    cameraGroup.position.set(0, 0.42, 0.26);
    const camBodyMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.42, metalness: 0.35 });
    const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.11), camBodyMat);
    const lensBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.16, 14), camBodyMat);
    lensBarrel.rotation.x = Math.PI / 2;
    lensBarrel.position.set(0, -0.01, 0.1);
    const lensGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044, 0.044, 0.02, 12),
      new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.05, metalness: 0.9 })
    );
    lensGlass.rotation.x = Math.PI / 2;
    lensGlass.position.set(0, -0.01, 0.18);
    const flashHousing = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.055, 0.06), camBodyMat);
    flashHousing.position.set(0, 0.105, 0.02);
    flashMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.074, 0.036, 0.015),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: new THREE.Color(0xfef9c3),
        emissiveIntensity: 0.35,
        roughness: 0.15,
      })
    );
    flashMesh.position.set(0, 0.105, 0.055);
    cameraGroup.add(camBody, lensBarrel, lensGlass, flashHousing, flashMesh);
    torso.add(cameraGroup);
  }

  return {
    root,
    torso,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    head,
    cocoaMug,
    activity,
    skisGroup,
    snowboardGroup,
    leftSkate: leftLegRes.skate,
    rightSkate: rightLegRes.skate,
    polesGroup,
    snowShovel,
    cameraGroup,
    flashMesh,
  };
}

// Diversified Walk-In Alpine Chalet (1 to 3 floors, or 4-story Grand Ski Hotel; varied interiors, openable doors & armoires, sleepable beds & accessible balconies!)
export function createWalkableChalet(
  id: string,
  name: string,
  cx: number,
  groundY: number,
  cz: number,
  rotY: number,
  opts: WalkableChaletOptions,
  mats: SharedMaterials
): WalkableChaletResult {
  const width = opts.width ?? 13.5;
  const depth = opts.depth ?? 11.0;
  const floors = opts.floors ?? 1;
  const style: ChaletStyle = opts.style ?? 'timber';
  const theme: InteriorTheme =
    opts.interiorTheme ??
    (style === 'hotel' ? 'hotel' : 'cozy');
  const wallH = opts.wallH ?? (floors === 1 ? 4.4 : 4.0 + (floors - 1) * 3.1);
  const hasBalcony = opts.hasBalcony ?? (floors > 1);
  const hasFireLight = opts.hasFireLight ?? false;
  const startDoorOpen = opts.startDoorOpen ?? false;
  const craftLabel = opts.craftLabel ?? 'Chalet de Val-Blanche';

  const defaultShutterHex =
    '#' + (opts.shutterColor ?? (style === 'hotel' ? 0x991b1b : 0x166534)).toString(16).padStart(6, '0');
  const defaultWallHex =
    style === 'savoyard' ? '#f6e7cb' : style === 'hotel' ? '#faf3e0' : '#f5ebe0';
  const defaultFabricHex =
    theme === 'bakery'
      ? '#d97706'
      : theme === 'skishop' || theme === 'observatory' || theme === 'skater'
      ? '#1d4ed8'
      : theme === 'tavern' || theme === 'library' || theme === 'florist'
      ? '#166534'
      : '#9f1239';

  const defaultCustomization: ChaletCustomization = {
    theme,
    interiorColor: defaultWallHex,
    shutterColor: defaultShutterHex,
    fabricColor: defaultFabricHex,
    lightingMood: 'warm',
  };
  let currentCustomization: ChaletCustomization = opts.initialCustomization
    ? { ...defaultCustomization, ...opts.initialCustomization }
    : { ...defaultCustomization };

  const shutterMat = new THREE.MeshStandardMaterial({
    color: currentCustomization.shutterColor,
    roughness: 0.7,
  });
  const interiorWallMat = new THREE.MeshStandardMaterial({
    color: currentCustomization.interiorColor,
    roughness: 0.82,
  });
  const rugMat = new THREE.MeshStandardMaterial({
    color: currentCustomization.fabricColor,
    roughness: 0.88,
  });
  const fabricMat = new THREE.MeshStandardMaterial({
    color: currentCustomization.fabricColor,
    roughness: 0.76,
  });

  const groundWallMat =
    style === 'savoyard' || style === 'hotel'
      ? mats.plasterCreamMat
      : style === 'stone'
      ? mats.stoneMat
      : mats.timberMat;

  const upperWallMat =
    style === 'hotel'
      ? mats.plasterCreamMat
      : style === 'savoyard'
      ? mats.plasterOchreMat
      : mats.timberMat;

  const wallThick = 0.45;
  const doorW = Math.min(3.4, width * 0.34);
  const doorH = 2.95;
  const sideWallSegW = (width - doorW) / 2;

  const group = new THREE.Group();
  group.position.set(cx, groundY, cz);
  group.rotation.y = rotY;

  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const toWorld = (lx: number, ly: number, lz: number) => ({
    x: cx + lx * cos + lz * sin,
    y: groundY + ly,
    z: cz - lx * sin + lz * cos,
  });
  const toOriented = (
    lx: number,
    lz: number,
    hw: number,
    hd: number,
    minRelY = -0.6,
    maxRelY = wallH,
    disabled = false
  ): OrientedObstacleBox => ({
    x: cx + lx * cos + lz * sin,
    z: cz - lx * sin + lz * cos,
    cos,
    sin,
    halfW: hw,
    halfD: hd,
    minY: groundY + minRelY,
    maxY: groundY + maxRelY,
    disabled,
  });

  const orientedWalls: OrientedObstacleBox[] = [];
  const interactiveProps: InteractivePropHandle[] = [];

  // 1. Stone Foundation Base + Interior Timber Plank Floor (with stairwell cutout & cellar bar in Taverne!)
  const hasBasement = id === 'chalet-vin-chaud';
  const bCutMinX = 2.0;
  const bCutMaxX = 4.2;
  const bCutMinZ = -2.2;
  const bCutMaxZ = 1.6;

  if (!hasBasement) {
    const stonePlinth = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.55, 1.35, depth + 0.55),
      mats.stoneMat
    );
    stonePlinth.position.y = -0.66;
    stonePlinth.receiveShadow = true;
    group.add(stonePlinth);

    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.25, 0.34, depth + 0.25),
      mats.interiorWoodMat
    );
    floor.position.y = 0.02;
    floor.receiveShadow = true;
    group.add(floor);
  } else {
    // Hollow stone plinth walls framing the Taverne cellar
    const pW = width + 0.55;
    const pD = depth + 0.55;
    const plinthBack = new THREE.Mesh(new THREE.BoxGeometry(pW, 1.35, 0.55), mats.stoneMat);
    plinthBack.position.set(0, -0.66, -pD / 2 + 0.275);
    const plinthFront = new THREE.Mesh(new THREE.BoxGeometry(pW, 1.35, 0.55), mats.stoneMat);
    plinthFront.position.set(0, -0.66, pD / 2 - 0.275);
    const plinthLeft = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.35, pD - 1.1), mats.stoneMat);
    plinthLeft.position.set(-pW / 2 + 0.275, -0.66, 0);
    const plinthRight = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.35, pD - 1.1), mats.stoneMat);
    plinthRight.position.set(pW / 2 - 0.275, -0.66, 0);
    group.add(plinthBack, plinthFront, plinthLeft, plinthRight);

    // Split ground floor slab around stairwell opening [bCutMinX..bCutMaxX] x [bCutMinZ..bCutMaxZ]
    const fMinX = -width / 2 - 0.12;
    const fMaxX = width / 2 + 0.12;
    const fMinZ = -depth / 2 - 0.12;
    const fMaxZ = depth / 2 + 0.12;
    const addFloorPiece = (x0: number, x1: number, z0: number, z1: number) => {
      if (x1 - x0 <= 0.05 || z1 - z0 <= 0.05) return;
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(x1 - x0, 0.34, z1 - z0),
        mats.interiorWoodMat
      );
      m.position.set((x0 + x1) / 2, 0.02, (z0 + z1) / 2);
      m.receiveShadow = true;
      group.add(m);
    };
    addFloorPiece(fMinX, bCutMinX, fMinZ, fMaxZ);
    addFloorPiece(bCutMaxX, fMaxX, fMinZ, fMaxZ);
    addFloorPiece(bCutMinX, bCutMaxX, fMinZ, bCutMinZ);
    addFloorPiece(bCutMinX, bCutMaxX, bCutMaxZ, fMaxZ);

    // Stone Cellar Vault & Cave Bar (-3.1m below ground level!)
    const cellarY = -3.1;
    const cWallH = 3.25;
    const cFloor = new THREE.Mesh(new THREE.BoxGeometry(width - 0.3, 0.28, depth - 0.3), mats.stoneMat);
    cFloor.position.set(0, cellarY - 0.14, 0);
    cFloor.receiveShadow = true;
    const cBack = new THREE.Mesh(new THREE.BoxGeometry(width - 0.2, cWallH, 0.45), mats.stoneMat);
    cBack.position.set(0, cellarY + cWallH / 2, -depth / 2 + 0.22);
    const cFront = new THREE.Mesh(new THREE.BoxGeometry(width - 0.2, cWallH, 0.45), mats.stoneMat);
    cFront.position.set(0, cellarY + cWallH / 2, depth / 2 - 0.22);
    const cLeft = new THREE.Mesh(new THREE.BoxGeometry(0.45, cWallH, depth - 0.4), mats.stoneMat);
    cLeft.position.set(-width / 2 + 0.22, cellarY + cWallH / 2, 0);
    const cRight = new THREE.Mesh(new THREE.BoxGeometry(0.45, cWallH, depth - 0.4), mats.stoneMat);
    cRight.position.set(width / 2 - 0.22, cellarY + cWallH / 2, 0);
    group.add(cFloor, cBack, cFront, cLeft, cRight);

    // Cellar perimeter colliders
    orientedWalls.push(
      toOriented(0, -depth / 2 + 0.25, width / 2, 0.36, cellarY - 0.3, 0.1),
      toOriented(0, depth / 2 - 0.25, width / 2, 0.36, cellarY - 0.3, 0.1),
      toOriented(-width / 2 + 0.25, 0, 0.36, depth / 2, cellarY - 0.3, 0.1),
      toOriented(width / 2 - 0.25, 0, 0.36, depth / 2, cellarY - 0.3, 0.1)
    );

    // Descending timber staircase from ground floor (1.6 -> -2.2) into cellar bar
    const bStairCX = (bCutMinX + bCutMaxX) / 2;
    const bRunLen = bCutMaxZ - bCutMinZ;
    const bSteps = 12;
    for (let s = 0; s < bSteps; s++) {
      const u = (s + 0.5) / bSteps;
      const sy = THREE.MathUtils.lerp(0.19, cellarY, u);
      const sz = THREE.MathUtils.lerp(bCutMaxZ, bCutMinZ, u);
      const tread = new THREE.Mesh(
        new THREE.BoxGeometry(bCutMaxX - bCutMinX - 0.14, 0.16, bRunLen / bSteps + 0.08),
        mats.interiorWoodMat
      );
      tread.position.set(bStairCX, sy - 0.06, sz);
      group.add(tread);
    }
    const bSlopeLen = Math.hypot(bRunLen, 0.19 - cellarY);
    const bSlopeAng = Math.atan2(0.19 - cellarY, bRunLen);
    for (const rxOff of [bCutMinX + 0.06, bCutMaxX - 0.06]) {
      const bStringer = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.26, bSlopeLen), mats.darkTimberMat);
      bStringer.position.set(rxOff, (0.19 + cellarY) / 2 - 0.15, (bCutMaxZ + bCutMinZ) / 2);
      bStringer.rotation.x = -bSlopeAng;
      group.add(bStringer);
    }
    // Handrail framing ground-floor opening on the left edge
    const openRail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.92, bRunLen), mats.darkTimberMat);
    openRail.position.set(bCutMinX - 0.06, 0.65, (bCutMaxZ + bCutMinZ) / 2);
    const openBackRail = new THREE.Mesh(new THREE.BoxGeometry(bCutMaxX - bCutMinX, 0.92, 0.1), mats.darkTimberMat);
    openBackRail.position.set(bStairCX, 0.65, bCutMinZ - 0.06);
    group.add(openRail, openBackRail);
    orientedWalls.push(
      toOriented(bCutMinX - 0.06, (bCutMaxZ + bCutMinZ) / 2, 0.09, bRunLen / 2, 0.15, 1.9),
      toOriented(bStairCX, bCutMinZ - 0.06, (bCutMaxX - bCutMinX) / 2, 0.09, 0.15, 1.9)
    );

    // Cellar Bar Counter, Brass Footrail, Stools, Wine Barrels & Warm Lanterns
    const cBarX = -2.45;
    const cBarZ = -1.65;
    const cBarBase = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.04, 0.92), mats.darkTimberMat);
    cBarBase.position.set(cBarX, cellarY + 0.52, cBarZ);
    const cBarTop = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.12, 1.12), mats.interiorWoodMat);
    cBarTop.position.set(cBarX, cellarY + 1.08, cBarZ);
    const cFootRail = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.7, 8), mats.goldMat);
    cFootRail.rotation.z = Math.PI / 2;
    cFootRail.position.set(cBarX, cellarY + 0.2, cBarZ + 0.56);
    group.add(cBarBase, cBarTop, cFootRail);
    orientedWalls.push(toOriented(cBarX, cBarZ, 2.02, 0.62, cellarY - 0.2, cellarY + 2.0));

    for (let st = -1; st <= 2; st++) {
      const sx = cBarX - 0.5 + st * 0.9;
      const sz = cBarZ + 0.92;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.14, 0.68, 8), mats.darkTimberMat);
      post.position.set(sx, cellarY + 0.34, sz);
      const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.09, 10), mats.festiveRedMat);
      seat.position.set(sx, cellarY + 0.72, sz);
      group.add(post, seat);
    }

    // Backlit Bottle Display Rack behind the bar
    const rackBack = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.15, 0.28), mats.darkTimberMat);
    rackBack.position.set(cBarX, cellarY + 1.2, -depth / 2 + 0.62);
    group.add(rackBack);
    for (let row = 0; row < 2; row++) {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.07, 0.34), mats.interiorWoodMat);
      shelf.position.set(cBarX, cellarY + 1.05 + row * 0.62, -depth / 2 + 0.68);
      group.add(shelf);
      for (let b = 0; b < 6; b++) {
        const bottle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.08, 0.34, 8),
          b % 2 === 0 ? mats.festiveGreenMat : mats.goldMat
        );
        bottle.position.set(cBarX - 1.2 + b * 0.48, cellarY + 1.25 + row * 0.62, -depth / 2 + 0.72);
        group.add(bottle);
      }
    }

    // Stacked Oak Barrels & Candlelit Cellar Tasting Table
    for (let br = 0; br < 2; br++) {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.95, 14), mats.interiorWoodMat);
      barrel.rotation.z = Math.PI / 2;
      barrel.position.set(-width / 2 + 1.15, cellarY + 0.48 + br * 0.88, 1.85);
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.03, 6, 16), mats.steelMat);
      hoop.rotation.y = Math.PI / 2;
      hoop.position.set(-width / 2 + 1.15, cellarY + 0.48 + br * 0.88, 1.85);
      group.add(barrel, hoop);
    }
    orientedWalls.push(toOriented(-width / 2 + 1.15, 1.85, 0.62, 0.56, cellarY - 0.2, cellarY + 2.0));

    const cTableX = -0.35;
    const cTableZ = 2.1;
    const ctTop = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.1, 14), mats.interiorWoodMat);
    ctTop.position.set(cTableX, cellarY + 0.82, cTableZ);
    const ctLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 0.78, 8), mats.darkTimberMat);
    ctLeg.position.set(cTableX, cellarY + 0.4, cTableZ);
    const ctCandle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.18, 8), mats.lampGlowMat);
    ctCandle.position.set(cTableX, cellarY + 0.96, cTableZ);
    group.add(ctTop, ctLeg, ctCandle);
    orientedWalls.push(toOriented(cTableX, cTableZ, 0.92, 0.92, cellarY - 0.2, cellarY + 1.6));

    const cellarLight = new THREE.PointLight(0xff9b42, 12, 16, 1.4);
    cellarLight.position.set(-0.8, cellarY + 2.55, 0.3);
    group.add(cellarLight);
  }

  const doorstep = new THREE.Mesh(
    new THREE.BoxGeometry(doorW + 0.8, 0.2, 1.2),
    mats.stoneMat
  );
  doorstep.position.set(0, 0.04, depth / 2 + 0.5);
  doorstep.receiveShadow = true;
  group.add(doorstep);

  if (style === 'hotel') {
    const carpetRunner = new THREE.Mesh(
      new THREE.BoxGeometry(doorW * 0.72, 0.04, 3.6),
      mats.festiveRedMat
    );
    carpetRunner.position.set(0, 0.16, depth / 2 + 0.6);
    group.add(carpetRunner);
  }

  // 2. Ground Story + Upper Stories (Back, Left, Right, Front with Balcony Doorways!)
  const firstH = floors > 1 ? 3.85 : wallH;
  const addWallBox = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  };

  // Ground story perimeter
  addWallBox(width, firstH, wallThick, 0, firstH / 2, -depth / 2 + wallThick / 2, groundWallMat);
  addWallBox(wallThick, firstH, depth - wallThick * 2, -width / 2 + wallThick / 2, firstH / 2, 0, groundWallMat);
  addWallBox(wallThick, firstH, depth - wallThick * 2, width / 2 - wallThick / 2, firstH / 2, 0, groundWallMat);
  addWallBox(sideWallSegW, firstH, wallThick, -width / 2 + sideWallSegW / 2, firstH / 2, depth / 2 - wallThick / 2, groundWallMat);
  addWallBox(sideWallSegW, firstH, wallThick, width / 2 - sideWallSegW / 2, firstH / 2, depth / 2 - wallThick / 2, groundWallMat);

  // Customizable painted interior plaster lining (ground story)
  const linerH = firstH - 0.36;
  const linerY = 0.19 + linerH / 2;
  const backSegW = Math.max(0.6, (width - 3.2) / 2 - wallThick);
  if (backSegW > 0.3) {
    addWallBox(backSegW, linerH, 0.06, -width / 2 + wallThick + backSegW / 2, linerY, -depth / 2 + wallThick + 0.03, interiorWallMat);
    addWallBox(backSegW, linerH, 0.06, width / 2 - wallThick - backSegW / 2, linerY, -depth / 2 + wallThick + 0.03, interiorWallMat);
  }
  addWallBox(0.06, linerH, depth - wallThick * 2 - 0.2, -width / 2 + wallThick + 0.03, linerY, 0, interiorWallMat);
  addWallBox(0.06, linerH, depth - wallThick * 2 - 0.2, width / 2 - wallThick - 0.03, linerY, 0, interiorWallMat);
  if (sideWallSegW - wallThick > 0.4) {
    const fSegW = sideWallSegW - wallThick;
    addWallBox(fSegW, linerH, 0.06, -width / 2 + wallThick + fSegW / 2, linerY, depth / 2 - wallThick - 0.03, interiorWallMat);
    addWallBox(fSegW, linerH, 0.06, width / 2 - wallThick - fSegW / 2, linerY, depth / 2 - wallThick - 0.03, interiorWallMat);
  }

  orientedWalls.push(
    toOriented(0, -depth / 2 + wallThick / 2, width / 2, wallThick * 0.85),
    toOriented(-width / 2 + wallThick / 2, 0, wallThick * 0.85, depth / 2),
    toOriented(width / 2 - wallThick / 2, 0, wallThick * 0.85, depth / 2),
    toOriented(-width / 2 + sideWallSegW / 2, depth / 2 - wallThick / 2, sideWallSegW / 2, wallThick * 0.85),
    toOriented(width / 2 - sideWallSegW / 2, depth / 2 - wallThick / 2, sideWallSegW / 2, wallThick * 0.85)
  );

  // Balcony levels aligned exactly with each upper floor's deck height!
  const balcLevels: number[] = hasBalcony && floors >= 2
    ? Array.from({ length: floors - 1 }, (_, i) => firstH + i * 3.1)
    : [];

  // Interactive hinged door helper (front, interior room, or balcony French door)
  const addInteractiveDoor = (
    propId: string,
    label: string,
    hingeX: number,
    baseY: number,
    hingeZ: number,
    leafW: number,
    leafH: number,
    openAngle: number,
    closedAngle: number,
    initiallyOpen: boolean,
    colliderCenterX: number,
    colliderCenterZ: number,
    colliderHalfW: number,
    colliderHalfD: number
  ) => {
    const pivot = new THREE.Group();
    pivot.position.set(hingeX, baseY, hingeZ);
    pivot.rotation.y = initiallyOpen ? openAngle : closedAngle;

    const leaf = new THREE.Mesh(
      new THREE.BoxGeometry(leafW, leafH, 0.12),
      mats.interiorWoodMat
    );
    leaf.position.set(leafW / 2, leafH / 2, 0);
    leaf.castShadow = true;

    const handle = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), mats.goldMat);
    handle.position.set(leafW - 0.15, Math.min(1.12, leafH * 0.45), 0.08);
    pivot.add(leaf, handle);
    group.add(pivot);

    const doorCollider = toOriented(
      colliderCenterX,
      colliderCenterZ,
      colliderHalfW,
      colliderHalfD,
      baseY - 0.15,
      baseY + leafH + 0.15,
      initiallyOpen
    );
    orientedWalls.push(doorCollider);

    const wp = toWorld(colliderCenterX, baseY + 1.0, colliderCenterZ);
    const prop: InteractivePropHandle = {
      id: propId,
      label,
      kind: 'door',
      worldX: wp.x,
      worldY: wp.y,
      worldZ: wp.z,
      isOpen: initiallyOpen,
      toggle: () => {
        prop.isOpen = !prop.isOpen;
        doorCollider.disabled = prop.isOpen;
        return prop.isOpen;
      },
      updateAnim: (dt: number) => {
        const target = prop.isOpen ? openAngle : closedAngle;
        pivot.rotation.y = THREE.MathUtils.damp(pivot.rotation.y, target, 10, dt);
      },
    };
    interactiveProps.push(prop);
  };

  // Upper stories (floors 2..N) with pierced French Balcony Doorways!
  const balcDoorW = 2.15;
  const balcDoorH = 2.45;
  if (floors > 1) {
    const upperH = wallH - firstH;
    const upperY = firstH + upperH / 2;
    addWallBox(width, upperH, wallThick, 0, upperY, -depth / 2 + wallThick / 2, upperWallMat);
    addWallBox(wallThick, upperH, depth - wallThick * 2, -width / 2 + wallThick / 2, upperY, 0, upperWallMat);
    addWallBox(wallThick, upperH, depth - wallThick * 2, width / 2 - wallThick / 2, upperY, 0, upperWallMat);

    for (let fl = 1; fl < floors; fl++) {
      const flBaseY = firstH + (fl - 1) * 3.1;
      const flH = fl === floors - 1 ? wallH - flBaseY : 3.1;
      const flCenterY = flBaseY + flH / 2;

      if (hasBalcony && balcLevels.includes(flBaseY)) {
        const segW = (width - balcDoorW) / 2;
        addWallBox(segW, flH, wallThick, -width / 2 + segW / 2, flCenterY, depth / 2 - wallThick / 2, upperWallMat);
        addWallBox(segW, flH, wallThick, width / 2 - segW / 2, flCenterY, depth / 2 - wallThick / 2, upperWallMat);
        const balcLintelH = flH - balcDoorH;
        if (balcLintelH > 0.05) {
          addWallBox(balcDoorW, balcLintelH, wallThick, 0, flBaseY + balcDoorH + balcLintelH / 2, depth / 2 - wallThick / 2, upperWallMat);
        }
        // Timber door frame + glass-paneled balcony door (starts closed, opens inward onto balcony!)
        for (const sx of [-balcDoorW / 2 + 0.07, balcDoorW / 2 - 0.07]) {
          addWallBox(0.14, balcDoorH, wallThick + 0.1, sx, flBaseY + balcDoorH / 2, depth / 2 - wallThick / 2, mats.darkTimberMat);
        }
        addWallBox(balcDoorW + 0.28, 0.16, wallThick + 0.1, 0, flBaseY + balcDoorH + 0.04, depth / 2 - wallThick / 2, mats.darkTimberMat);
        orientedWalls.push(
          toOriented(-width / 2 + segW / 2, depth / 2 - wallThick / 2, segW / 2, wallThick * 0.72, flBaseY + 0.05, flBaseY + flH),
          toOriented(width / 2 - segW / 2, depth / 2 - wallThick / 2, segW / 2, wallThick * 0.72, flBaseY + 0.05, flBaseY + flH)
        );
        addInteractiveDoor(
          `${id}-balc-door-${fl}`,
          `Porte-fenêtre du balcon (Étage ${fl})`,
          -balcDoorW / 2 + 0.13,
          flBaseY,
          depth / 2 - wallThick * 0.56,
          balcDoorW - 0.26,
          balcDoorH - 0.02,
          1.36,
          0,
          false,
          0,
          depth / 2 - wallThick / 2,
          balcDoorW * 0.48,
          wallThick * 0.65
        );
      } else {
        addWallBox(width, flH, wallThick, 0, flCenterY, depth / 2 - wallThick / 2, upperWallMat);
      }

      // Exterior-only timber belt-course trim (never blocks interior stairwells!)
      const beltBack = new THREE.Mesh(new THREE.BoxGeometry(width + 0.24, 0.2, 0.18), mats.darkTimberMat);
      beltBack.position.set(0, flBaseY, -depth / 2 - 0.03);
      const beltFront = new THREE.Mesh(new THREE.BoxGeometry(width + 0.24, 0.2, 0.18), mats.darkTimberMat);
      beltFront.position.set(0, flBaseY, depth / 2 + 0.03);
      const beltLeft = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, depth + 0.24), mats.darkTimberMat);
      beltLeft.position.set(-width / 2 - 0.03, flBaseY, 0);
      const beltRight = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, depth + 0.24), mats.darkTimberMat);
      beltRight.position.set(width / 2 + 0.03, flBaseY, 0);
      group.add(beltBack, beltFront, beltLeft, beltRight);
    }
  }

  // Timber Corner Posts for realistic Savoyard framing
  for (const sx of [-width / 2 + 0.12, width / 2 - 0.12]) {
    for (const sz of [-depth / 2 + 0.12, depth / 2 - 0.12]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, wallH, 0.32), mats.darkTimberMat);
      post.position.set(sx, wallH / 2, sz);
      group.add(post);
    }
  }

  // Clean Doorway Timber Frame + Interactive Hinged Front Door!
  const lintelH = firstH - doorH;
  if (lintelH > 0.05) {
    const lintel = new THREE.Mesh(
      new THREE.BoxGeometry(doorW, lintelH, wallThick),
      groundWallMat
    );
    lintel.position.set(0, doorH + lintelH / 2, depth / 2 - wallThick / 2);
    group.add(lintel);
  }

  const doorHeaderBeam = new THREE.Mesh(
    new THREE.BoxGeometry(doorW + 0.42, 0.22, wallThick + 0.12),
    mats.darkTimberMat
  );
  doorHeaderBeam.position.set(0, doorH + 0.06, depth / 2 - wallThick / 2);
  group.add(doorHeaderBeam);

  for (const sx of [-doorW / 2 + 0.08, doorW / 2 - 0.08]) {
    const jamb = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, doorH, wallThick + 0.12),
      mats.darkTimberMat
    );
    jamb.position.set(sx, doorH / 2, depth / 2 - wallThick / 2);
    group.add(jamb);
  }

  // Interactive Front Door Leaf (opens smoothly inward with E!)
  addInteractiveDoor(
    `${id}-front-door`,
    `Porte d'entrée · ${name}`,
    -doorW / 2 + 0.16,
    0.17,
    depth / 2 - wallThick * 0.58,
    doorW - 0.32,
    doorH - 0.19,
    1.38,
    0,
    startDoorOpen,
    0,
    depth / 2 - wallThick / 2,
    doorW * 0.48,
    wallThick * 0.72
  );

  // Hotel Canopy Entrance or Cozy Timber Porch Hood
  const hood = new THREE.Mesh(
    new THREE.BoxGeometry(doorW + 1.4, 0.16, 1.4),
    style === 'hotel' ? mats.festiveRedMat : mats.roofSlateMat
  );
  hood.position.set(0, doorH + 0.42, depth / 2 + 0.62);
  hood.rotation.x = 0.18;
  group.add(hood);

  // Exterior Facade Signage (Grand Hôtel, Boulangerie, Atelier Alpin, Taverne + Craft Plaques on Village Chalets)
  if (opts.textures) {
    const signTex =
      theme === 'hotel'
        ? opts.textures.hotelSign
        : theme === 'bakery'
        ? opts.textures.bakerySign
        : theme === 'skishop'
        ? opts.textures.skishopSign
        : theme === 'tavern'
        ? opts.textures.tavernSign
        : opts.textures.createChaletPlaqueTexture(name, craftLabel);
    const isMajorShop =
      theme === 'hotel' || theme === 'bakery' || theme === 'skishop' || theme === 'tavern';
    const signW = theme === 'hotel' ? 7.6 : isMajorShop ? 4.8 : 3.4;
    const signH = theme === 'hotel' ? 1.85 : isMajorShop ? 1.15 : 0.84;
    const signY = theme === 'hotel' ? firstH + 2.45 : isMajorShop ? doorH + 1.35 : doorH + 1.62;
    const signZ = theme === 'hotel' ? depth / 2 + 1.32 : depth / 2 + 0.22;
    const signBacking = new THREE.Mesh(
      new THREE.BoxGeometry(signW + 0.22, signH + 0.22, 0.14),
      mats.darkTimberMat
    );
    signBacking.position.set(0, signY, signZ - 0.04);
    const signPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(signW, signH),
      new THREE.MeshStandardMaterial({
        map: signTex,
        emissiveMap: signTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: isMajorShop ? 0.45 : 0.28,
        roughness: 0.4,
      })
    );
    signPlane.position.set(0, signY, signZ + 0.04);
    group.add(signBacking, signPlane);
  }

  // Festive Christmas Wreath, Red Bow, Porch Lanterns & Flanking Decorated Mini Trees
  const wreath = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.12, 8, 16),
    mats.festiveGreenMat
  );
  wreath.position.set(0, doorH + 0.96, depth / 2 + 0.12);
  const wreathBow = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.14), mats.festiveRedMat);
  wreathBow.position.set(0, doorH + 0.56, depth / 2 + 0.16);
  group.add(wreath, wreathBow);

  for (let b = -3; b <= 3; b++) {
    const bx = b * (doorW / 7);
    const bulbMat = Math.abs(b) % 2 === 0 ? mats.lampGlowMat : mats.festiveRedMat;
    const doorBulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 6), bulbMat);
    doorBulb.position.set(bx, doorH + 0.18, depth / 2 + 0.14);
    group.add(doorBulb);
  }

  for (const sx of [-doorW / 2 - 0.48, doorW / 2 + 0.48]) {
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.36), mats.darkTimberMat);
    bracket.position.set(sx, 2.65, depth / 2 + 0.16);
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), mats.lampGlowMat);
    lantern.position.set(sx, 2.5, depth / 2 + 0.28);
    group.add(bracket, lantern);
  }

  for (const side of [-1, 1]) {
    const treeX = side * Math.min(width / 2 - 1.0, doorW / 2 + 1.4);
    const treeZ = depth / 2 + 0.58;
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.36, 8), mats.festiveRedMat);
    pot.position.set(treeX, 0.2, treeZ);
    const cone1 = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.95, 7), mats.festiveGreenMat);
    cone1.position.set(treeX, 0.78, treeZ);
    const cone2 = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.75, 7), mats.festiveGreenMat);
    cone2.position.set(treeX, 1.28, treeZ);
    const topper = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), mats.goldMat);
    topper.position.set(treeX, 1.72, treeZ);
    group.add(pot, cone1, cone2, topper);
    populateTreeOrnaments(
      group,
      treeX,
      treeZ,
      [
        { y: 0.78, r: 0.5, h: 0.95 },
        { y: 1.28, r: 0.36, h: 0.75 },
      ],
      mats,
      0.055
    );
    orientedWalls.push(toOriented(treeX, treeZ, 0.58, 0.58, -0.4, 2.2));
  }

  // Windows + Shutters across ALL floors (avoiding center balcony doorways!)
  const winGeo = new THREE.PlaneGeometry(1.45, 1.38);
  const shutterGeo = new THREE.BoxGeometry(0.42, 1.42, 0.08);
  const frontWinOffset = doorW / 2 + sideWallSegW * 0.5;

  const addWindowWithShutters = (wx: number, wy: number, wz: number, ry: number) => {
    const wGroup = new THREE.Group();
    wGroup.position.set(wx, wy, wz);
    wGroup.rotation.y = ry;
    const pane = new THREE.Mesh(winGeo, mats.windowMat);
    wGroup.add(pane);
    for (const side of [-0.96, 0.96]) {
      const sh = new THREE.Mesh(shutterGeo, shutterMat);
      sh.position.set(side, 0, 0.02);
      wGroup.add(sh);
    }
    group.add(wGroup);
  };

  for (let fl = 0; fl < floors; fl++) {
    const flBaseY = fl === 0 ? 0 : firstH + (fl - 1) * 3.1;
    const wy = fl === 0 ? 2.2 : flBaseY + 1.55;
    if (wy + 0.8 > wallH) continue;

    if (fl === 0) {
      for (const wx of [-frontWinOffset, frontWinOffset]) {
        addWindowWithShutters(wx, wy, depth / 2 + 0.04, 0);
      }
    } else {
      const hasBalcDoorHere = hasBalcony && balcLevels.includes(flBaseY);
      const cols =
        style === 'hotel'
          ? hasBalcDoorHere
            ? [-width * 0.35, width * 0.35]
            : [-width * 0.35, 0, width * 0.35]
          : hasBalcDoorHere
          ? [-frontWinOffset, frontWinOffset]
          : [-frontWinOffset, 0, frontWinOffset];
      for (const wx of cols) {
        addWindowWithShutters(wx, wy, depth / 2 + 0.04, 0);
      }
    }

    for (const [wx, ry] of [
      [-width / 2 - 0.04, -Math.PI / 2],
      [width / 2 + 0.04, Math.PI / 2],
    ] as const) {
      for (const wz of [-depth * 0.25, depth * 0.22]) {
        addWindowWithShutters(wx, wy, wz, ry);
      }
    }
  }

  const localPlatforms: LocalWalkablePlatform[] = hasBasement
    ? [
        // 4 Ground floor slabs framing stairwell opening
        {
          deckMinX: -width / 2 + 0.25,
          deckMaxX: bCutMinX,
          deckMinZ: -depth / 2 + 0.25,
          deckMaxZ: depth / 2 - 0.25,
          deckHeight: 0.19,
          rampMinX: 0,
          rampMaxX: 0,
          rampStartZ: 0,
          rampEndZ: 0,
          isInteriorFloor: true,
        },
        {
          deckMinX: bCutMaxX,
          deckMaxX: width / 2 - 0.25,
          deckMinZ: -depth / 2 + 0.25,
          deckMaxZ: depth / 2 - 0.25,
          deckHeight: 0.19,
          rampMinX: 0,
          rampMaxX: 0,
          rampStartZ: 0,
          rampEndZ: 0,
          isInteriorFloor: true,
        },
        {
          deckMinX: bCutMinX,
          deckMaxX: bCutMaxX,
          deckMinZ: -depth / 2 + 0.25,
          deckMaxZ: bCutMinZ,
          deckHeight: 0.19,
          rampMinX: 0,
          rampMaxX: 0,
          rampStartZ: 0,
          rampEndZ: 0,
          isInteriorFloor: true,
        },
        {
          deckMinX: bCutMinX,
          deckMaxX: bCutMaxX,
          deckMinZ: bCutMaxZ,
          deckMaxZ: depth / 2 - 0.25,
          deckHeight: 0.19,
          rampMinX: 0,
          rampMaxX: 0,
          rampStartZ: 0,
          rampEndZ: 0,
          isInteriorFloor: true,
        },
        // Basement Cellar Floor + Descending Staircase Ramp
        {
          deckMinX: -width / 2 + 0.45,
          deckMaxX: width / 2 - 0.45,
          deckMinZ: -depth / 2 + 0.45,
          deckMaxZ: depth / 2 - 0.45,
          deckHeight: -3.1,
          rampMinX: bCutMinX,
          rampMaxX: bCutMaxX,
          rampStartZ: bCutMinZ,
          rampEndZ: bCutMaxZ,
          rampStartHeight: 0.19,
          isBasementFloor: true,
        },
      ]
    : [
        {
          deckMinX: -width / 2 + 0.25,
          deckMaxX: width / 2 - 0.25,
          deckMinZ: -depth / 2 + 0.25,
          deckMaxZ: depth / 2 - 0.25,
          deckHeight: 0.19,
          rampMinX: 0,
          rampMaxX: 0,
          rampStartZ: 0,
          rampEndZ: 0,
          isInteriorFloor: true,
        },
      ];

  // Accessible Walkable Multi-Story Balconies with Solid Safety Railings & Christmas Garlands!
  if (hasBalcony && balcLevels.length > 0) {
    for (const balcY of balcLevels) {
      const balcDepth = 1.45;
      const balcZCenter = depth / 2 + balcDepth / 2 - 0.1;
      const balc = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.4, 0.2, balcDepth),
        mats.darkTimberMat
      );
      balc.position.set(0, balcY - 0.08, balcZCenter);
      balc.castShadow = true;
      balc.receiveShadow = true;

      const railZ = depth / 2 + balcDepth - 0.18;
      const rail = new THREE.Mesh(new THREE.BoxGeometry(width + 0.4, 0.14, 0.14), mats.darkTimberMat);
      rail.position.set(0, balcY + 0.85, railZ);
      const railSnow = new THREE.Mesh(new THREE.BoxGeometry(width + 0.45, 0.1, 0.18), mats.snowRoofMat);
      railSnow.position.set(0, balcY + 0.95, railZ);
      const garland = new THREE.Mesh(new THREE.BoxGeometry(width + 0.2, 0.2, 0.18), mats.festiveGreenMat);
      garland.position.set(0, balcY + 0.52, railZ + 0.02);

      // Balusters + side end rails
      for (const sx of [-width / 2 - 0.1, width / 2 + 0.1]) {
        const sideRail = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 0.92, balcDepth),
          mats.darkTimberMat
        );
        sideRail.position.set(sx, balcY + 0.45, balcZCenter);
        group.add(sideRail);
        orientedWalls.push(
          toOriented(sx, balcZCenter, 0.14, balcDepth / 2, balcY - 0.1, balcY + 2.2)
        );
      }
      group.add(balc, rail, railSnow, garland);

      // Front balcony safety railing collider (solid waist-high barrier)
      orientedWalls.push(
        toOriented(0, railZ, width / 2 + 0.2, 0.16, balcY - 0.1, balcY + 2.2)
      );

      // Register walkable balcony deck!
      localPlatforms.push({
        deckMinX: -width / 2 - 0.05,
        deckMaxX: width / 2 + 0.05,
        deckMinZ: depth / 2 - 0.35,
        deckMaxZ: railZ - 0.15,
        deckHeight: balcY + 0.02,
        rampMinX: 0,
        rampMaxX: 0,
        rampStartZ: 0,
        rampEndZ: 0,
        isInteriorFloor: true,
      });

      const ornCount = Math.max(6, Math.round(width * 0.55));
      for (let i = 0; i < ornCount; i++) {
        const ox = THREE.MathUtils.lerp(-width * 0.44, width * 0.44, i / (ornCount - 1));
        const ornMat = i % 3 === 0 ? mats.lampGlowMat : i % 3 === 1 ? mats.festiveRedMat : mats.goldMat;
        const orn = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), ornMat);
        orn.position.set(ox, balcY + 0.43, railZ + 0.1);
        group.add(orn);
      }
    }
  }

  // 3. Steep Snow-Capped Gable Roof + Dormer Windows + Eave Fairy Lights
  const overhang = 1.35;
  const roofH = width * (floors >= 3 ? 0.3 : 0.36);
  const halfW = width / 2 + overhang;

  const roofShape = new THREE.Shape();
  roofShape.moveTo(-halfW, 0);
  roofShape.lineTo(0, roofH);
  roofShape.lineTo(halfW, 0);
  roofShape.lineTo(halfW - 0.35, -0.3);
  roofShape.lineTo(0, roofH - 0.42);
  roofShape.lineTo(-halfW + 0.35, -0.3);
  roofShape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: depth + overhang * 2,
    bevelEnabled: false,
  });
  roofGeo.translate(0, 0, -(depth / 2 + overhang));
  const roof = new THREE.Mesh(roofGeo, mats.roofSlateMat);
  roof.position.y = wallH;
  roof.castShadow = true;
  group.add(roof);

  const hasAtticMezzanine = floors >= 2 && theme !== 'hotel';
  if (!hasAtticMezzanine) {
    const ceilingDeck = new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.3, 0.28, depth - 0.3),
      mats.darkTimberMat
    );
    ceilingDeck.position.y = wallH - 0.05;
    group.add(ceilingDeck);
  } else {
    // Cozy Attic Mezzanine Floor under the gable roof with open stairwell hole!
    const atticY = wallH + 0.12;
    const atticSlabY = atticY - 0.12;
    const atticStartZ = 1.9;
    const atticTopZ = -1.6;
    const stairOnLeft = floors === 3;
    const aMinX = stairOnLeft ? -width / 2 + 0.45 : width / 2 - 2.35;
    const aMaxX = stairOnLeft ? -width / 2 + 2.35 : width / 2 - 0.45;
    const aCenterX = (aMinX + aMaxX) / 2;
    const aBalX = stairOnLeft ? aMaxX + 0.08 : aMinX - 0.08;
    const topFloorY = firstH + (floors - 2) * 3.1;

    // Attic Floor Slabs (back + opposite side leaving stairwell clear)
    const backD = atticTopZ - (-depth / 2 + 0.3);
    if (backD > 0.2) {
      const backAttic = new THREE.Mesh(
        new THREE.BoxGeometry(width - 0.4, 0.24, backD),
        mats.interiorWoodMat
      );
      backAttic.position.set(0, atticSlabY, -depth / 2 + 0.3 + backD / 2);
      group.add(backAttic);
    }
    const frontAtticD = depth / 2 - 0.3 - atticTopZ;
    const mainAtticW = stairOnLeft ? width / 2 - 0.3 - (aMaxX + 0.05) : (aMinX - 0.05) - (-width / 2 + 0.3);
    const mainAtticCX = stairOnLeft
      ? aMaxX + 0.05 + mainAtticW / 2
      : -width / 2 + 0.3 + mainAtticW / 2;
    const mainAtticSlab = new THREE.Mesh(
      new THREE.BoxGeometry(mainAtticW, 0.24, frontAtticD),
      mats.interiorWoodMat
    );
    mainAtticSlab.position.set(mainAtticCX, atticSlabY, atticTopZ + frontAtticD / 2);
    group.add(mainAtticSlab);

    // Attic Staircase from topFloorY up to atticY
    const aSteps = 10;
    const aRun = atticStartZ - atticTopZ;
    for (let s = 0; s < aSteps; s++) {
      const u = (s + 0.5) / aSteps;
      const tread = new THREE.Mesh(
        new THREE.BoxGeometry(1.85, 0.16, aRun / aSteps + 0.08),
        mats.interiorWoodMat
      );
      tread.position.set(
        aCenterX,
        THREE.MathUtils.lerp(topFloorY, atticY, u) - 0.06,
        THREE.MathUtils.lerp(atticStartZ, atticTopZ, u)
      );
      group.add(tread);
    }
    const aSlopeLen = Math.hypot(aRun, atticY - topFloorY);
    const aSlopeAng = Math.atan2(atticY - topFloorY, aRun);
    const aRail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, aSlopeLen), mats.darkTimberMat);
    aRail.position.set(aBalX, (topFloorY + atticY) / 2 + 0.85, (atticStartZ + atticTopZ) / 2);
    aRail.rotation.x = aSlopeAng;
    const atticGuardLen = depth / 2 - 0.45 - atticTopZ;
    const atticGuard = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.88, atticGuardLen),
      mats.darkTimberMat
    );
    atticGuard.position.set(aBalX, atticY + 0.44, atticTopZ + atticGuardLen / 2);
    group.add(aRail, atticGuard);
    orientedWalls.push(
      toOriented(aBalX, atticTopZ + atticGuardLen / 2, 0.08, atticGuardLen / 2, atticY + 0.02, atticY + 1.9)
    );

    localPlatforms.push(
      {
        deckMinX: -width / 2 + 0.3,
        deckMaxX: width / 2 - 0.3,
        deckMinZ: -depth / 2 + 0.3,
        deckMaxZ: atticTopZ + 0.35,
        deckHeight: atticY,
        rampMinX: aMinX,
        rampMaxX: aMaxX,
        rampStartZ: atticTopZ - 0.1,
        rampEndZ: atticStartZ + 0.2,
        rampStartHeight: topFloorY,
        isInteriorFloor: true,
      },
      {
        deckMinX: stairOnLeft ? aMaxX + 0.05 : -width / 2 + 0.3,
        deckMaxX: stairOnLeft ? width / 2 - 0.3 : aMinX - 0.05,
        deckMinZ: atticTopZ,
        deckMaxZ: depth / 2 - 0.3,
        deckHeight: atticY,
        rampMinX: 0,
        rampMaxX: 0,
        rampStartZ: 0,
        rampEndZ: 0,
        isInteriorFloor: true,
      }
    );

    // Cozy Mezzanine Decor: Timber rafters, warm wool rug, floor cushions, low table, bookshelf & string lights
    const aRug = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.04, 2.2), fabricMat);
    aRug.position.set(stairOnLeft ? 1.2 : -1.2, atticY + 0.02, 0.4);
    const aTable = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.36, 0.72), mats.interiorWoodMat);
    aTable.position.set(stairOnLeft ? 1.2 : -1.2, atticY + 0.18, 0.4);
    const aLamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), mats.lampGlowMat);
    aLamp.position.set(stairOnLeft ? 1.2 : -1.2, atticY + 0.48, 0.4);
    const cushion1 = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.18, 10), mats.festiveRedMat);
    cushion1.position.set(stairOnLeft ? 0.3 : -2.1, atticY + 0.09, 0.4);
    const cushion2 = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.18, 10), mats.goldMat);
    cushion2.position.set(stairOnLeft ? 2.1 : -0.3, atticY + 0.09, 0.4);
    const aShelf = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.35, 0.44), mats.darkTimberMat);
    aShelf.position.set(0, atticY + 0.68, -depth / 2 + 0.65);
    const aBooks = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.3, 0.3), mats.blueOrnamentMat);
    aBooks.position.set(0, atticY + 0.85, -depth / 2 + 0.72);
    group.add(aRug, aTable, aLamp, cushion1, cushion2, aShelf, aBooks);
    for (const rz of [-depth * 0.25, 0, depth * 0.25]) {
      const rafter = new THREE.Mesh(new THREE.BoxGeometry(width - 2.4, 0.16, 0.18), mats.darkTimberMat);
      rafter.position.set(0, atticY + 2.15, rz);
      group.add(rafter);
    }
  }

  const snowShape = new THREE.Shape();
  snowShape.moveTo(-halfW - 0.1, 0.08);
  snowShape.lineTo(0, roofH + 0.25);
  snowShape.lineTo(halfW + 0.1, 0.08);
  snowShape.lineTo(halfW - 0.15, -0.1);
  snowShape.lineTo(0, roofH - 0.05);
  snowShape.lineTo(-halfW + 0.15, -0.1);
  snowShape.closePath();

  const snowRoofGeo = new THREE.ExtrudeGeometry(snowShape, {
    depth: depth + overhang * 2 + 0.16,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.12,
    bevelSegments: 2,
  });
  snowRoofGeo.translate(0, 0, -(depth / 2 + overhang + 0.08));
  const snowRoof = new THREE.Mesh(snowRoofGeo, mats.snowRoofMat);
  snowRoof.position.y = wallH + 0.22;
  snowRoof.castShadow = true;
  group.add(snowRoof);

  const eaveBulbGeo = new THREE.SphereGeometry(0.11, 6, 6);
  const steps = 6;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const lx = THREE.MathUtils.lerp(-halfW + 0.2, 0, u);
    const ly = wallH + THREE.MathUtils.lerp(-0.18, roofH - 0.12, u);
    const m1 = i % 3 === 0 ? mats.lampGlowMat : i % 3 === 1 ? mats.festiveRedMat : mats.goldMat;
    const bL = new THREE.Mesh(eaveBulbGeo, m1);
    bL.position.set(lx, ly, depth / 2 + overhang + 0.05);
    group.add(bL);

    if (i < steps) {
      const rx = THREE.MathUtils.lerp(halfW - 0.2, 0, u);
      const m2 = i % 3 === 0 ? mats.goldMat : i % 3 === 1 ? mats.lampGlowMat : mats.festiveRedMat;
      const bR = new THREE.Mesh(eaveBulbGeo, m2);
      bR.position.set(rx, ly, depth / 2 + overhang + 0.05);
      group.add(bR);
    }
  }

  const gableShape = new THREE.Shape();
  gableShape.moveTo(-width / 2, 0);
  gableShape.lineTo(0, roofH - 0.15);
  gableShape.lineTo(width / 2, 0);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.35, bevelEnabled: false });
  const gableF = new THREE.Mesh(gableGeo, upperWallMat);
  gableF.position.set(0, wallH - 0.02, depth / 2 - 0.38);
  const gableB = new THREE.Mesh(gableGeo, upperWallMat);
  gableB.position.set(0, wallH - 0.02, -depth / 2 + 0.02);
  group.add(gableF, gableB);

  const gableWin = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), mats.windowMat);
  gableWin.position.set(0, wallH + roofH * 0.36, depth / 2 + 0.02);
  group.add(gableWin);

  if (floors >= 2) {
    for (const sx of [-width * 0.32, width * 0.32]) {
      const dormerBody = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.4, 2.2), upperWallMat);
      dormerBody.position.set(sx, wallH + roofH * 0.42, 0);
      const dormerRoof = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.28, 2.4), mats.snowRoofMat);
      dormerRoof.position.set(sx, wallH + roofH * 0.42 + 0.8, 0);
      group.add(dormerBody, dormerRoof);
    }
  }

  // 4. REALISTIC RECESSED STONE FIREPLACE & EXTERIOR-FLUSH CONNECTED CHIMNEY FLUE!
  // Keeps upper floors and hotel hallways 100% free of intruding stone columns while maintaining seamless chimney exterior!
  const chimZ = -depth / 2 + 0.64;
  const hearthLocalPos = new THREE.Vector3(0, 0.8, chimZ + 0.32);
  const hearthSlab = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.24, 1.05), mats.stoneMat);
  hearthSlab.position.set(0, 0.24, chimZ + 0.16);
  group.add(hearthSlab);

  const fireBackWall = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.35, 0.34), mats.stoneMat);
  fireBackWall.position.set(0, 1.32, chimZ - 0.22);
  const fireJambL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.15, 0.72), mats.stoneMat);
  fireJambL.position.set(-1.05, 1.25, chimZ + 0.1);
  const fireJambR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.15, 0.72), mats.stoneMat);
  fireJambR.position.set(1.05, 1.25, chimZ + 0.1);
  const fireHeader = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.55, 0.78), mats.stoneMat);
  fireHeader.position.set(0, 2.18, chimZ + 0.1);
  group.add(fireBackWall, fireJambL, fireJambR, fireHeader);

  const sootBack = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.45, 0.12), mats.charredLogMat);
  sootBack.position.set(0, 1.05, chimZ - 0.02);
  group.add(sootBack);

  const mantel = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.2, 0.96), mats.darkTimberMat);
  mantel.position.set(0, 2.48, chimZ + 0.12);
  group.add(mantel);

  for (const [lx, lz, ry] of [
    [0, 0.1, 0.22],
    [-0.2, 0.18, -0.35],
    [0.2, 0.14, 0.6],
  ] as const) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.95, 7), mats.charredLogMat);
    log.rotation.z = Math.PI / 2;
    log.rotation.y = ry;
    log.position.set(lx, 0.44, chimZ + lz);
    group.add(log);
  }

  const fireMesh = createRealisticFlameGroup(mats, 0.96);
  fireMesh.position.set(0, 0.46, chimZ + 0.12);
  group.add(fireMesh);

  // Tapered hood above ground mantel connecting cleanly into exterior back chimney stack
  const hoodFlue = new THREE.Mesh(new THREE.BoxGeometry(1.55, Math.max(1.2, firstH - 2.45), 0.56), mats.stoneMat);
  hoodFlue.position.set(0, 2.45 + Math.max(1.2, firstH - 2.45) / 2, -depth / 2 + 0.36);
  group.add(hoodFlue);

  // 2nd-Floor Cozy Fireplace linked directly to rear stone chimney stack (for multi-story chalets except Grand Hotel)
  if (floors >= 2 && theme !== 'hotel') {
    const f2Y = firstH;
    const f2Hearth = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.2, 0.88), mats.stoneMat);
    f2Hearth.position.set(0, f2Y + 0.1, chimZ + 0.12);
    const f2Back = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.95, 0.28), mats.stoneMat);
    f2Back.position.set(0, f2Y + 1.05, chimZ - 0.22);
    const f2JambL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.75, 0.56), mats.stoneMat);
    f2JambL.position.set(-0.84, f2Y + 0.96, chimZ + 0.04);
    const f2JambR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.75, 0.56), mats.stoneMat);
    f2JambR.position.set(0.84, f2Y + 0.96, chimZ + 0.04);
    const f2Header = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.45, 0.62), mats.stoneMat);
    f2Header.position.set(0, f2Y + 1.78, chimZ + 0.06);
    const f2Mantel = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.16, 0.78), mats.darkTimberMat);
    f2Mantel.position.set(0, f2Y + 2.04, chimZ + 0.08);
    const f2Log = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.72, 7), mats.charredLogMat);
    f2Log.rotation.z = Math.PI / 2;
    f2Log.position.set(0, f2Y + 0.26, chimZ + 0.08);
    const f2Flame = createRealisticFlameGroup(mats, 0.68);
    f2Flame.position.set(0, f2Y + 0.28, chimZ + 0.08);
    const f2Flue = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.95, 0.44), mats.stoneMat);
    f2Flue.position.set(0, f2Y + 2.52, -depth / 2 + 0.36);
    group.add(f2Hearth, f2Back, f2JambL, f2JambR, f2Header, f2Mantel, f2Log, f2Flame, f2Flue);
    orientedWalls.push(toOriented(0, chimZ + 0.06, 1.15, 0.44, f2Y + 0.02, f2Y + 2.4));
  }

  const chimTopY = wallH + roofH + 2.35;
  const flueHeight = Math.max(2.0, chimTopY - 0.5);
  const chimExtZ = -depth / 2 - 0.34;
  const chimneyBreast = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, flueHeight, 0.88),
    mats.stoneMat
  );
  chimneyBreast.position.set(0, 0.5 + flueHeight / 2, chimExtZ);
  chimneyBreast.castShadow = true;
  group.add(chimneyBreast);

  const chimCap = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.24, 1.2), mats.stoneMat);
  chimCap.position.set(0, chimTopY + 0.1, chimExtZ);
  const chimSnow = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.14, 1.26), mats.snowRoofMat);
  chimSnow.position.set(0, chimTopY + 0.26, chimExtZ);
  group.add(chimCap, chimSnow);

  // Ground-floor-only fireplace collider + exterior chimney base collider
  orientedWalls.push(
    toOriented(0, chimZ + 0.12, 1.48, 0.54, -0.3, firstH - 0.25),
    toOriented(0, chimExtZ, 0.78, 0.48, -0.3, wallH)
  );

  let fireLight: THREE.PointLight | null = null;
  if (hasFireLight) {
    fireLight = new THREE.PointLight(0xff9f43, 15, 18, 1.5);
    fireLight.position.set(0, 2.0, chimZ + 1.8);
    group.add(fireLight);
  }

  const interiorLight = new THREE.PointLight(0xffb36b, 10, 17, 1.5);
  interiorLight.position.set(0, Math.min(firstH, wallH) - 0.85, 0.2);
  group.add(interiorLight);

  const applyLightingMood = (mood: ChaletLightingMood) => {
    if (mood === 'festive') {
      interiorLight.color.setHex(0xff8a5c);
      interiorLight.intensity = 13;
    } else if (mood === 'aurora') {
      interiorLight.color.setHex(0x67e8f9);
      interiorLight.intensity = 12;
    } else if (mood === 'candle') {
      interiorLight.color.setHex(0xff9c42);
      interiorLight.intensity = 7.2;
    } else {
      interiorLight.color.setHex(0xffb870);
      interiorLight.intensity = 10.5;
    }
  };
  applyLightingMood(currentCustomization.lightingMood);

  // Interactive Helpers: Armoires & Sleepable Beds
  const addArmoire = (
    propId: string,
    label: string,
    lx: number,
    baseY: number,
    lz: number,
    rotLocalY: number,
    targetGroup: THREE.Group = group,
    pushCollider: (b: OrientedObstacleBox) => void = (b) => orientedWalls.push(b),
    pushProp: (p: InteractivePropHandle) => void = (p) => interactiveProps.push(p)
  ) => {
    const arm = new THREE.Group();
    arm.position.set(lx, baseY, lz);
    arm.rotation.y = rotLocalY;

    const cabW = 1.45;
    const cabH = 2.05;
    const cabD = 0.72;
    const body = new THREE.Mesh(new THREE.BoxGeometry(cabW, cabH, cabD), mats.darkTimberMat);
    body.position.y = cabH / 2;
    body.castShadow = true;
    const crown = new THREE.Mesh(new THREE.BoxGeometry(cabW + 0.12, 0.12, cabD + 0.1), mats.interiorWoodMat);
    crown.position.y = cabH + 0.04;

    // Warm interior shelves & folded linen/plates visible when doors swing open!
    const innerBack = new THREE.Mesh(new THREE.BoxGeometry(cabW - 0.16, cabH - 0.16, 0.06), mats.interiorWoodMat);
    innerBack.position.set(0, cabH / 2, cabD / 2 - 0.12);
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(cabW - 0.18, 0.06, cabD - 0.14), mats.interiorWoodMat);
    shelf.position.set(0, 1.15, 0.04);
    const fold1 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, 0.36), fabricMat);
    fold1.position.set(-0.3, 1.29, 0.08);
    const fold2 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, 0.36), mats.snowRoofMat);
    fold2.position.set(0.3, 1.29, 0.08);

    const leftDoorPivot = new THREE.Group();
    leftDoorPivot.position.set(-cabW / 2 + 0.08, 0.08, cabD / 2 + 0.02);
    const leftLeaf = new THREE.Mesh(new THREE.BoxGeometry(cabW / 2 - 0.1, cabH - 0.18, 0.06), mats.interiorWoodMat);
    leftLeaf.position.set((cabW / 2 - 0.1) / 2, (cabH - 0.18) / 2, 0);
    const knobL = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), mats.goldMat);
    knobL.position.set(cabW / 2 - 0.2, 0.95, 0.05);
    leftDoorPivot.add(leftLeaf, knobL);

    const rightDoorPivot = new THREE.Group();
    rightDoorPivot.position.set(cabW / 2 - 0.08, 0.08, cabD / 2 + 0.02);
    const rightLeaf = new THREE.Mesh(new THREE.BoxGeometry(cabW / 2 - 0.1, cabH - 0.18, 0.06), mats.interiorWoodMat);
    rightLeaf.position.set(-(cabW / 2 - 0.1) / 2, (cabH - 0.18) / 2, 0);
    const knobR = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), mats.goldMat);
    knobR.position.set(-(cabW / 2 - 0.2), 0.95, 0.05);
    rightDoorPivot.add(rightLeaf, knobR);

    arm.add(body, crown, innerBack, shelf, fold1, fold2, leftDoorPivot, rightDoorPivot);
    targetGroup.add(arm);

    const isSideways = Math.abs(Math.sin(rotLocalY)) > 0.7;
    pushCollider(
      toOriented(
        lx,
        lz,
        isSideways ? cabD * 0.52 : cabW * 0.52,
        isSideways ? cabW * 0.52 : cabD * 0.52,
        baseY - 0.15,
        baseY + cabH + 0.2
      )
    );

    const wp = toWorld(lx, baseY + 1.0, lz);
    const prop: InteractivePropHandle = {
      id: propId,
      label,
      kind: 'armoire',
      worldX: wp.x,
      worldY: wp.y,
      worldZ: wp.z,
      isOpen: false,
      toggle: () => {
        prop.isOpen = !prop.isOpen;
        return prop.isOpen;
      },
      updateAnim: (dt: number) => {
        const tgtL = prop.isOpen ? -1.45 : 0;
        const tgtR = prop.isOpen ? 1.45 : 0;
        leftDoorPivot.rotation.y = THREE.MathUtils.damp(leftDoorPivot.rotation.y, tgtL, 10, dt);
        rightDoorPivot.rotation.y = THREE.MathUtils.damp(rightDoorPivot.rotation.y, tgtR, 10, dt);
      },
    };
    pushProp(prop);
  };

  const addSleepableBed = (
    propId: string,
    label: string,
    lx: number,
    baseY: number,
    lz: number,
    quiltMat: THREE.Material
  ) => {
    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.52, 2.45), mats.darkTimberMat);
    bedFrame.position.set(lx, baseY + 0.26, lz);
    const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.95, 1.08, 0.14), mats.darkTimberMat);
    headboard.position.set(lx, baseY + 0.56, lz - 1.18);
    const bedQuilt = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.2, 1.92), quiltMat);
    bedQuilt.position.set(lx, baseY + 0.6, lz + 0.18);
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 0.5), mats.snowRoofMat);
    pillow.position.set(lx, baseY + 0.64, lz - 0.88);
    group.add(bedFrame, headboard, bedQuilt, pillow);
    orientedWalls.push(toOriented(lx, lz, 1.05, 1.28, baseY - 0.15, baseY + 2.0));

    const wp = toWorld(lx, baseY + 0.7, lz);
    const prop: InteractivePropHandle = {
      id: propId,
      label,
      kind: 'bed',
      worldX: wp.x,
      worldY: wp.y,
      worldZ: wp.z,
      isOpen: false,
      toggle: () => true,
    };
    interactiveProps.push(prop);
  };

  // 5. VARIED & LIVE-CUSTOMIZABLE GROUND-FLOOR INTERIOR DESIGN (12 THEMES!)
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(Math.min(5.0, width * 0.36), 0.04, Math.min(3.6, depth * 0.32)),
    rugMat
  );
  rug.position.set(0, 0.21, 0.2);
  rug.receiveShadow = true;
  group.add(rug);

  const addChandelier = (lx: number, ceilY: number, lz: number) => {
    const ch = new THREE.Group();
    ch.position.set(lx, ceilY, lz);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.45, 6), mats.darkTimberMat);
    rod.position.y = -0.22;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.055, 6, 16), mats.goldMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.45;
    ch.add(rod, ring);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), mats.lampGlowMat);
      bulb.position.set(Math.cos(a) * 0.55, -0.38, Math.sin(a) * 0.55);
      ch.add(bulb);
    }
    group.add(ch);
  };
  addChandelier(0, Math.min(firstH, wallH), 0);

  // Framed Alpine Art on Side Walls
  for (const side of [-1, 1] as const) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.05, 1.45), mats.darkTimberMat);
    frame.position.set(side * (width / 2 - wallThick - 0.04), 2.15, -depth * 0.22);
    const canvas = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.85, 1.25),
      side < 0 ? mats.blueOrnamentMat : fabricMat
    );
    canvas.position.set(side * (width / 2 - wallThick - 0.05), 2.15, -depth * 0.22);
    group.add(frame, canvas);
  }

  const decorGroup = new THREE.Group();
  group.add(decorGroup);
  let decorColliders: OrientedObstacleBox[] = [];
  let decorProps: InteractivePropHandle[] = [];

  const NO_BED_THEMES = new Set<ChaletThemeKey>(['skishop', 'tavern', 'stable', 'skater', 'cinema']);
  const NO_BED_IDS = new Set([
    'atelier-ski',
    'chalet-patineur',
    'chalet-vin-chaud',
    'chalet-rennes',
    'chalet-cloches',
    'cinema-flocon',
  ]);
  const allowBedsHere = !NO_BED_IDS.has(id) && !NO_BED_THEMES.has(theme);
  const variantSeed = Array.from(id).reduce((acc, ch, idx) => acc + ch.charCodeAt(0) * (idx + 3), 0);

  const buildDecorGroup = (
    targetTheme: ChaletThemeKey,
    pushCollider: (b: OrientedObstacleBox) => void,
    pushProp: (p: InteractivePropHandle) => void
  ) => {
    const treeX = -width / 2 + 1.55;
    const treeZ = -depth / 2 + 1.55;
    if (targetTheme !== 'bakery' && targetTheme !== 'observatory' && targetTheme !== 'stable') {
      const treeTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.6, 7), mats.darkTimberMat);
      treeTrunk.position.set(treeX, 0.42, treeZ);
      const treeT1 = new THREE.Mesh(new THREE.ConeGeometry(0.88, 1.35, 8), mats.festiveGreenMat);
      treeT1.position.set(treeX, 1.25, treeZ);
      const treeT2 = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.15, 8), mats.festiveGreenMat);
      treeT2.position.set(treeX, 2.02, treeZ);
      const treeT3 = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.85, 8), mats.festiveGreenMat);
      treeT3.position.set(treeX, 2.68, treeZ);
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), mats.goldMat);
      star.position.set(treeX, 3.2, treeZ);
      decorGroup.add(treeTrunk, treeT1, treeT2, treeT3, star);
      populateTreeOrnaments(
        decorGroup,
        treeX,
        treeZ,
        [
          { y: 1.25, r: 0.88, h: 1.35 },
          { y: 2.02, r: 0.68, h: 1.15 },
          { y: 2.68, r: 0.42, h: 0.85 },
        ],
        mats,
        0.075
      );
      const gift1 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.36, 0.45), fabricMat);
      gift1.position.set(treeX + 0.62, 0.38, treeZ + 0.34);
      const gift2 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.36), mats.goldMat);
      gift2.position.set(treeX + 0.22, 0.35, treeZ + 0.66);
      decorGroup.add(gift1, gift2);
      pushCollider(toOriented(treeX, treeZ, 0.92, 0.92, -0.2, 3.3));
    }

    if (targetTheme === 'bakery') {
      // Compact realistic cast-iron range & sloped hood tucked cleanly against back wall away from windows!
      const ovenX = -width / 2 + 2.1;
      const ovenZ = -depth / 2 + 0.88;
      const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.65 });
      const copperPotMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.3, metalness: 0.82 });
      const doughMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.68 });
      const counterCreamMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.72 });

      const ovenBody = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.9, 0.68), ironMat);
      ovenBody.position.set(ovenX, 0.64, ovenZ);
      const ovenFire = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.3, 0.06), mats.fireEmissiveMat);
      ovenFire.position.set(ovenX, 0.58, ovenZ + 0.35);
      const hoodCap = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.42, 4), mats.steelMat);
      hoodCap.position.set(ovenX, 2.38, ovenZ);
      hoodCap.rotation.y = Math.PI / 4;
      const fluePipeH = Math.max(0.6, firstH - 2.65);
      const fluePipe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, fluePipeH, 10),
        mats.steelMat
      );
      fluePipe.position.set(ovenX, 2.55 + fluePipeH / 2, ovenZ);
      const stockpot = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.17, 0.28, 12), copperPotMat);
      stockpot.position.set(ovenX - 0.22, 1.24, ovenZ + 0.04);
      const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.08, 12), ironMat);
      pan.position.set(ovenX + 0.22, 1.14, ovenZ + 0.05);
      decorGroup.add(ovenBody, ovenFire, hoodCap, fluePipe, stockpot, pan);
      pushCollider(toOriented(ovenX, ovenZ, 0.56, 0.42, -0.2, 2.8));

      const sideCounterX = -width / 2 + 0.95;
      const sideCounterZ = -0.35;
      const sCounter = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.92, 2.3), counterCreamMat);
      sCounter.position.set(sideCounterX, 0.64, sideCounterZ);
      const sCounterTop = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.12, 2.4), mats.interiorWoodMat);
      sCounterTop.position.set(sideCounterX, 1.16, sideCounterZ);
      const wallShelf = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 2.2), mats.darkTimberMat);
      wallShelf.position.set(sideCounterX - 0.22, 2.15, sideCounterZ);
      for (let j = -1; j <= 1; j++) {
        const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.34, 8), j === 0 ? copperPotMat : mats.snowRoofMat);
        jar.position.set(sideCounterX - 0.2, 2.36, sideCounterZ + j * 0.62);
        decorGroup.add(jar);
      }
      decorGroup.add(sCounter, sCounterTop, wallShelf);
      pushCollider(toOriented(sideCounterX, sideCounterZ, 0.56, 1.24, -0.2, 2.4));

      const islandX = -2.6;
      const islandZ = 0.65;
      const islandBase = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.92, 1.05), mats.darkTimberMat);
      islandBase.position.set(islandX, 0.64, islandZ);
      const islandTop = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.14, 1.2), mats.interiorWoodMat);
      islandTop.position.set(islandX, 1.16, islandZ);
      const loaf1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.44, 4, 8), doughMat);
      loaf1.rotation.z = Math.PI / 2;
      loaf1.position.set(islandX - 0.72, 1.35, islandZ + 0.14);
      const loaf2 = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), doughMat);
      loaf2.scale.set(1.2, 0.72, 1.0);
      loaf2.position.set(islandX + 0.05, 1.34, islandZ - 0.12);
      const tart = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.12, 12), fabricMat);
      tart.position.set(islandX + 0.78, 1.29, islandZ + 0.12);
      decorGroup.add(islandBase, islandTop, loaf1, loaf2, tart);
      pushCollider(toOriented(islandX, islandZ, 1.3, 0.64, -0.2, 2.0));

      const cafeX = 1.65;
      const cafeZ = 0.4;
      const cTop = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.1, 14), mats.interiorWoodMat);
      cTop.position.set(cafeX, 0.96, cafeZ);
      const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.28, 0.78, 10), mats.darkTimberMat);
      cLeg.position.set(cafeX, 0.56, cafeZ);
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.18, 8), fabricMat);
      cup.position.set(cafeX, 1.1, cafeZ);
      decorGroup.add(cTop, cLeg, cup);
      pushCollider(toOriented(cafeX, cafeZ, 0.8, 0.8, -0.2, 1.8));

      addArmoire(`${id}-kitchen-armoire`, 'Vaisselier de la Boulangerie', -width / 2 + 1.1, 0.19, 3.1, Math.PI / 2, decorGroup, pushCollider, pushProp);
    } else if (targetTheme === 'santa') {
      const benchX = -width / 2 + 1.65;
      const benchZ = 0.45;
      const toyBench = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.92, 2.55), mats.darkTimberMat);
      toyBench.position.set(benchX, 0.64, benchZ);
      const toyTop = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.12, 2.7), mats.interiorWoodMat);
      toyTop.position.set(benchX, 1.16, benchZ);
      const wGift1 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.38, 0.45), fabricMat);
      wGift1.position.set(benchX, 1.4, benchZ - 0.65);
      const wGift2 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.34, 0.4), mats.goldMat);
      wGift2.position.set(benchX + 0.12, 1.38, benchZ + 0.15);
      const wGift3 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.38), mats.blueOrnamentMat);
      wGift3.position.set(benchX - 0.1, 1.37, benchZ + 0.78);
      decorGroup.add(toyBench, toyTop, wGift1, wGift2, wGift3);
      pushCollider(toOriented(benchX, benchZ, 0.7, 1.38, -0.2, 2.0));

      const sofaX = 0.85;
      const sofaZ = -0.35;
      const sofa = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.6, 0.95), fabricMat);
      sofa.position.set(sofaX, 0.48, sofaZ);
      const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.62, 0.22), fabricMat);
      sofaBack.position.set(sofaX, 0.86, sofaZ + 0.36);
      const cocoaTable = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.44, 0.75), mats.interiorWoodMat);
      cocoaTable.position.set(sofaX, 0.4, sofaZ - 1.05);
      const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.18, 8), mats.goldMat);
      mug.position.set(sofaX, 0.71, sofaZ - 1.05);
      decorGroup.add(sofa, sofaBack, cocoaTable, mug);
      pushCollider(toOriented(sofaX, sofaZ - 0.45, 1.2, 1.05, -0.2, 1.8));

      addArmoire(`${id}-santa-armoire`, 'Armoire aux Jouets du Père Noël', -width / 2 + 1.1, 0.19, 3.0, Math.PI / 2, decorGroup, pushCollider, pushProp);
    } else if (targetTheme === 'hotel') {
      const deskX = -3.1;
      const deskZ = 0.6;
      const desk = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.12, 1.02), mats.darkTimberMat);
      desk.position.set(deskX, 0.74, deskZ);
      const deskTop = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.12, 1.18), mats.interiorWoodMat);
      deskTop.position.set(deskX, 1.34, deskZ);
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), mats.goldMat);
      bell.position.set(deskX + 0.9, 1.46, deskZ + 0.32);
      const deskLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.34, 8), mats.lampGlowMat);
      deskLamp.position.set(deskX - 1.1, 1.56, deskZ);
      decorGroup.add(desk, deskTop, bell, deskLamp);
      pushCollider(toOriented(deskX, deskZ, 2.02, 0.62, -0.2, 2.2));

      // Plush central lounge seating + brass luggage trolley
      const sofa = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.62, 1.0), fabricMat);
      sofa.position.set(2.4, 0.48, -1.6);
      const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.65, 0.24), fabricMat);
      sofaBack.position.set(2.4, 0.88, -1.22);
      const coffeeTbl = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.44, 12), mats.interiorWoodMat);
      coffeeTbl.position.set(2.4, 0.42, -2.9);
      const trolleyBase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 0.72), mats.goldMat);
      trolleyBase.position.set(4.5, 0.3, 2.8);
      const trolleyRail = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.04, 6, 14, Math.PI), mats.goldMat);
      trolleyRail.position.set(4.5, 1.15, 2.8);
      const suitcase = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.48), mats.darkTimberMat);
      suitcase.position.set(4.5, 0.58, 2.8);
      decorGroup.add(sofa, sofaBack, coffeeTbl, trolleyBase, trolleyRail, suitcase);
      pushCollider(toOriented(2.4, -1.5, 1.35, 0.56, -0.2, 1.8));
      pushCollider(toOriented(4.5, 2.8, 0.65, 0.45, -0.2, 1.8));

      addArmoire(`${id}-lobby-armoire`, 'Vestiaire du Grand Hôtel', -width / 2 + 1.1, 0.19, 3.0, Math.PI / 2, decorGroup, pushCollider, pushProp);
    } else if (targetTheme === 'skishop') {
      const benchX = -2.0;
      const benchZ = 0.25;
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.96, 1.05), mats.darkTimberMat);
      bench.position.set(benchX, 0.66, benchZ);
      const benchTop = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.12, 1.2), mats.interiorWoodMat);
      benchTop.position.set(benchX, 1.18, benchZ);
      const waxSki = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.04, 0.14), fabricMat);
      waxSki.position.set(benchX - 0.15, 1.28, benchZ + 0.15);
      const waxBoard = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.04, 0.34), mats.blueOrnamentMat);
      waxBoard.position.set(benchX + 0.15, 1.28, benchZ - 0.2);
      decorGroup.add(bench, benchTop, waxSki, waxBoard);
      pushCollider(toOriented(benchX, benchZ, 1.52, 0.62, -0.2, 2.0));

      for (let k = 0; k < 4; k++) {
        const dispSki = new THREE.Mesh(
          new THREE.BoxGeometry(0.11, 1.85, 0.04),
          k % 2 === 0 ? fabricMat : mats.goldMat
        );
        dispSki.position.set(-width / 2 + 0.6, 1.15, 0.1 + k * 0.45);
        dispSki.rotation.y = Math.PI / 2;
        decorGroup.add(dispSki);
      }
      addArmoire(`${id}-gear-armoire`, 'Armoire à Chaussures & Casques', -width / 2 + 1.1, 0.19, 3.0, Math.PI / 2, decorGroup, pushCollider, pushProp);
    } else if (targetTheme === 'tavern') {
      const barX = -2.35;
      const barZ = 0.25;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.06, 0.92), mats.darkTimberMat);
      bar.position.set(barX, 0.72, barZ);
      const barTop = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.12, 1.08), mats.interiorWoodMat);
      barTop.position.set(barX, 1.28, barZ);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.82, 12), mats.interiorWoodMat);
      barrel.rotation.z = Math.PI / 2;
      barrel.position.set(barX - 0.75, 1.64, barZ - 0.08);
      const tapMug = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.2, 8), mats.goldMat);
      tapMug.position.set(barX + 0.65, 1.44, barZ + 0.18);
      decorGroup.add(bar, barTop, barrel, tapMug);
      pushCollider(toOriented(barX, barZ, 1.56, 0.58, -0.2, 2.2));

      // Round bistro table + stools + hanging wall lantern ambiance
      const tTable = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.1, 12), mats.interiorWoodMat);
      tTable.position.set(0.3, 0.96, -1.6);
      const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 0.78, 8), mats.darkTimberMat);
      tLeg.position.set(0.3, 0.56, -1.6);
      const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 8), mats.lampGlowMat);
      candle.position.set(0.3, 1.08, -1.6);
      decorGroup.add(tTable, tLeg, candle);
      pushCollider(toOriented(0.3, -1.6, 0.8, 0.8, -0.2, 1.8));
      addArmoire(`${id}-tavern-armoire`, 'Buffet de la Taverne', -width / 2 + 1.1, 0.19, 2.9, Math.PI / 2, decorGroup, pushCollider, pushProp);
    } else if (targetTheme === 'library') {
      const shelfX = -width / 2 + 0.92;
      const shelfZ = 0.45;
      const bookcase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 2.35, 2.15), mats.darkTimberMat);
      bookcase.position.set(shelfX, 1.36, shelfZ);
      for (let row = 0; row < 3; row++) {
        const books = new THREE.Mesh(
          new THREE.BoxGeometry(0.42, 0.34, 1.8),
          row === 0 ? fabricMat : row === 1 ? mats.blueOrnamentMat : mats.goldMat
        );
        books.position.set(shelfX + 0.15, 0.78 + row * 0.65, shelfZ);
        decorGroup.add(books);
      }
      decorGroup.add(bookcase);
      pushCollider(toOriented(shelfX, shelfZ, 0.38, 1.12, -0.2, 2.5));

      const deskX = -0.7;
      const deskZ = 0.55;
      const dTop = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.12, 1.0), mats.interiorWoodMat);
      dTop.position.set(deskX, 0.98, deskZ);
      const dLeg = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.84, 0.74), mats.darkTimberMat);
      dLeg.position.set(deskX, 0.52, deskZ);
      const readLamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), mats.lampGlowMat);
      readLamp.position.set(deskX + 0.42, 1.2, deskZ - 0.18);
      decorGroup.add(dTop, dLeg, readLamp);
      pushCollider(toOriented(deskX, deskZ, 0.88, 0.56, -0.2, 2.0));
      addArmoire(`${id}-library-armoire`, 'Armoire à Manuscrits', -width / 2 + 1.1, 0.19, 2.8, Math.PI / 2, decorGroup, pushCollider, pushProp);
    } else if (targetTheme === 'woodcraft') {
      const benchX = -2.25;
      const benchZ = 0.4;
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.9, 1.0), mats.darkTimberMat);
      bench.position.set(benchX, 0.62, benchZ);
      const benchTop = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.12, 1.15), mats.interiorWoodMat);
      benchTop.position.set(benchX, 1.12, benchZ);
      const carvedLog = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.95, 10), mats.interiorWoodMat);
      carvedLog.rotation.z = Math.PI / 2;
      carvedLog.position.set(benchX - 0.25, 1.38, benchZ);
      const chisel = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.05, 0.08), mats.steelMat);
      chisel.position.set(benchX + 0.68, 1.21, benchZ + 0.22);
      decorGroup.add(bench, benchTop, carvedLog, chisel);
      pushCollider(toOriented(benchX, benchZ, 1.48, 0.62, -0.2, 2.0));

      for (let i = 0; i < 3; i++) {
        const log = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.92, 8), mats.charredLogMat);
        log.rotation.z = Math.PI / 2;
        log.position.set(-width / 2 + 1.05, 0.36 + (i === 2 ? 0.28 : 0), 2.5 + (i % 2) * 0.36);
        decorGroup.add(log);
      }
      addArmoire(`${id}-woodcraft-armoire`, 'Coffre du Sculpteur', -width / 2 + 1.1, 0.19, 3.2, Math.PI / 2, decorGroup, pushCollider, pushProp);
    } else if (targetTheme === 'skater') {
      const benchX = -1.6;
      const benchZ = 0.55;
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.42, 0.88), fabricMat);
      bench.position.set(benchX, 0.44, benchZ);
      const benchLegs = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.26, 0.68), mats.darkTimberMat);
      benchLegs.position.set(benchX, 0.26, benchZ);
      decorGroup.add(bench, benchLegs);
      pushCollider(toOriented(benchX, benchZ, 1.15, 0.48, -0.2, 1.2));

      const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.25, 1.85), mats.darkTimberMat);
      mirrorFrame.position.set(-width / 2 + 0.58, 1.38, 0.35);
      const mirrorGlass = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 2.0, 1.62),
        new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.08, metalness: 0.92 })
      );
      mirrorGlass.position.set(-width / 2 + 0.64, 1.38, 0.35);
      const trophy = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.1, 0.38, 10), mats.goldMat);
      trophy.position.set(1.4, 0.42, -depth / 2 + 1.4);
      decorGroup.add(mirrorFrame, mirrorGlass, trophy);
      addArmoire(`${id}-skater-armoire`, 'Penderie & Patins de Gala', -width / 2 + 1.1, 0.19, 2.9, Math.PI / 2, decorGroup, pushCollider, pushProp);
    } else if (targetTheme === 'observatory') {
      const deskX = -1.85;
      const deskZ = 0.35;
      const chartDesk = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.96, 1.15), mats.darkTimberMat);
      chartDesk.position.set(deskX, 0.66, deskZ);
      const chartGlow = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.04, 0.85), mats.windowMat);
      chartGlow.position.set(deskX, 1.17, deskZ);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), mats.blueOrnamentMat);
      globe.position.set(deskX + 0.78, 1.42, deskZ - 0.25);
      decorGroup.add(chartDesk, chartGlow, globe);
      pushCollider(toOriented(deskX, deskZ, 1.12, 0.64, -0.2, 2.0));

      const scopeStand = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.32, 1.35, 8), mats.darkTimberMat);
      scopeStand.position.set(-width / 2 + 1.55, 0.86, -depth / 2 + 1.65);
      const scopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 1.55, 12), mats.goldMat);
      scopeTube.position.set(-width / 2 + 1.55, 1.68, -depth / 2 + 1.75);
      scopeTube.rotation.x = 0.68;
      scopeTube.rotation.z = -0.35;
      decorGroup.add(scopeStand, scopeTube);
      pushCollider(toOriented(-width / 2 + 1.55, -depth / 2 + 1.65, 0.55, 0.55, -0.2, 2.3));

      addArmoire(`${id}-obs-armoire`, 'Archives Météo & Aurores', -width / 2 + 1.1, 0.19, 2.9, Math.PI / 2, decorGroup, pushCollider, pushProp);
    } else if (targetTheme === 'stable') {
      // Authentic Reindeer Stable Box Stalls, Straw Mangers, Trough, Sleigh Bells & 2 Live-Scaled Reindeer Inside!
      for (const [sz, seedIdx] of [
        [-depth / 2 + 2.1, 0],
        [1.15, 1],
      ] as const) {
        const stallX = -width / 2 + 2.25;
        // Timber stall partitions
        const partFront = new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.35, 0.14), mats.darkTimberMat);
        partFront.position.set(stallX, 0.86, sz + 1.35);
        const partSide = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.35, 2.7), mats.darkTimberMat);
        partSide.position.set(stallX + 1.55, 0.86, sz);
        // Straw bed & hay manger
        const straw = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 2.2), mats.plasterOchreMat);
        straw.position.set(stallX, 0.25, sz);
        const manger = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.65, 1.4), mats.interiorWoodMat);
        manger.position.set(-width / 2 + 0.92, 0.52, sz);
        const hayTop = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.26, 1.18), mats.plasterOchreMat);
        hayTop.position.set(-width / 2 + 0.92, 0.92, sz);
        // Sculpted Reindeer resting inside stall!
        const stableDeer = createReindeerMesh(mats, seedIdx);
        stableDeer.position.set(stallX + 0.15, 0.26, sz);
        stableDeer.rotation.y = seedIdx === 0 ? 1.4 : 1.75;
        decorGroup.add(partFront, partSide, straw, manger, hayTop, stableDeer);
        pushCollider(toOriented(stallX, sz, 1.55, 1.38, -0.2, 2.1));
      }

      const trough = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.55, 0.72), mats.interiorWoodMat);
      trough.position.set(width / 2 - 1.65, 0.45, -depth / 2 + 1.5);
      decorGroup.add(trough);
      pushCollider(toOriented(width / 2 - 1.65, -depth / 2 + 1.5, 0.76, 0.42, -0.2, 1.2));

      for (let b = 0; b < 4; b++) {
        const bell = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), mats.goldMat);
        bell.position.set(width / 2 - 0.65, 1.85, -0.6 + b * 0.45);
        decorGroup.add(bell);
      }
      addArmoire(`${id}-stable-armoire`, 'Sellerie des Rennes', width / 2 - 1.2, 0.19, 2.9, -Math.PI / 2, decorGroup, pushCollider, pushProp);
    } else if (targetTheme === 'florist') {
      const tableX = -2.1;
      const tableZ = 0.35;
      const potBench = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.92, 1.15), mats.interiorWoodMat);
      potBench.position.set(tableX, 0.64, tableZ);
      for (let p = -1; p <= 1; p++) {
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.28, 8), fabricMat);
        pot.position.set(tableX + p * 0.72, 1.24, tableZ);
        const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), p === 0 ? mats.snowRoofMat : mats.festiveGreenMat);
        bloom.position.set(tableX + p * 0.72, 1.5, tableZ);
        decorGroup.add(pot, bloom);
      }
      decorGroup.add(potBench);
      pushCollider(toOriented(tableX, tableZ, 1.32, 0.64, -0.2, 2.0));
      addArmoire(`${id}-florist-armoire`, 'Herbier des Alpes', -width / 2 + 1.1, 0.19, 2.9, Math.PI / 2, decorGroup, pushCollider, pushProp);
    } else {
      // Cozy Alpine Chalet Living & Dining Room with per-chalet variant layout (no copy-paste!)
      const variant = variantSeed % 3;
      if (variant === 0) {
        // Variant A: Round fondue table + two stools + tall alpine clock
        const tableX = -1.2;
        const tableZ = 0.45;
        const tTop = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.12, 14), mats.interiorWoodMat);
        tTop.position.set(tableX, 1.0, tableZ);
        const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.32, 0.82, 8), mats.darkTimberMat);
        tLeg.position.set(tableX, 0.56, tableZ);
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.22, 10), fabricMat);
        pot.position.set(tableX, 1.16, tableZ);
        const clockCase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 2.1, 0.42), mats.darkTimberMat);
        clockCase.position.set(width / 2 - 1.15, 1.24, 2.6);
        const clockDial = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 12), mats.goldMat);
        clockDial.rotation.x = Math.PI / 2;
        clockDial.position.set(width / 2 - 1.15, 1.9, 2.38);
        decorGroup.add(tTop, tLeg, pot, clockCase, clockDial);
        pushCollider(toOriented(tableX, tableZ, 0.95, 0.95, -0.2, 2.0));
      } else if (variant === 1) {
        // Variant B: Cozy corner velvet sofa facing fireplace + coffee table + upright bookshelf
        const sofaX = -1.1;
        const sofaZ = 0.8;
        const sofa = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.56, 0.9), fabricMat);
        sofa.position.set(sofaX, 0.46, sofaZ);
        const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.6, 0.2), fabricMat);
        sofaBack.position.set(sofaX, 0.84, sofaZ + 0.35);
        const cTbl = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.42, 0.68), mats.interiorWoodMat);
        cTbl.position.set(sofaX, 0.39, sofaZ - 0.95);
        decorGroup.add(sofa, sofaBack, cTbl);
        pushCollider(toOriented(sofaX, sofaZ - 0.35, 1.15, 1.0, -0.2, 1.8));
      } else {
        // Variant C: Rectangular refectory dining table + benches
        const tableX = -1.25;
        const tableZ = 0.35;
        const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.14, 1.25), mats.interiorWoodMat);
        tableTop.position.set(tableX, 1.02, tableZ);
        const tableLeg = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.88, 0.82), mats.darkTimberMat);
        tableLeg.position.set(tableX, 0.54, tableZ);
        const mug1 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.2, 8), fabricMat);
        mug1.position.set(tableX - 0.3, 1.2, tableZ + 0.16);
        const mug2 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.2, 8), mats.snowRoofMat);
        mug2.position.set(tableX + 0.3, 1.2, tableZ - 0.14);
        decorGroup.add(tableTop, tableLeg, mug1, mug2);
        for (const side of [-1, 1]) {
          const chairZ = tableZ + side * 0.88;
          const seat = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.1, 0.52), mats.interiorWoodMat);
          seat.position.set(tableX, 0.62, chairZ);
          const legB = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.44, 0.44), mats.darkTimberMat);
          legB.position.set(tableX, 0.36, chairZ);
          const back = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.54, 0.09), mats.darkTimberMat);
          back.position.set(tableX, 0.92, chairZ + side * 0.21);
          decorGroup.add(seat, legB, back);
        }
        pushCollider(toOriented(tableX, tableZ, 0.96, 1.12, -0.2, 2.0));
      }
      addArmoire(`${id}-ground-armoire`, 'Armoire Savoyarde', -width / 2 + 1.1, 0.19, 2.6, Math.PI / 2, decorGroup, pushCollider, pushProp);
    }
  };

  buildDecorGroup(
    currentCustomization.theme,
    (col) => {
      decorColliders.push(col);
      orientedWalls.push(col);
    },
    (prop) => {
      decorProps.push(prop);
      interactiveProps.push(prop);
    }
  );

  // On 1-floor sleeping chalets, add a cozy sleepable bed in the back-right corner (never in stables/skishop/skater/tavern!)
  if (floors === 1 && allowBedsHere) {
    addSleepableBed(`${id}-bed-0`, 'Lit douillet du chalet', width / 2 - 2.0, 0.19, -depth / 2 + 2.15, fabricMat);
  }

  // 6. WALKABLE UPPER FLOORS, TIMBER STAIRCASES WITH STRINGERS & MULTI-ROOM HOTEL SUITES!
  if (floors >= 2) {
    const stairW = 1.9;
    const stairMinX = width / 2 - 2.35;
    const stairMaxX = width / 2 - 0.45;
    const stairCenterX = (stairMinX + stairMaxX) / 2;
    const stairStartZ = 2.4;
    const stairTopZ = -1.6;

    const buildFlight = (
      fromY: number,
      toY: number,
      cxStair: number,
      sMinX: number,
      sMaxX: number,
      balustradeX: number,
      wellCutMinX: number,
      wellCutMaxX: number
    ) => {
      const stepsCount = 11;
      const runLen = stairStartZ - stairTopZ;
      for (let s = 0; s < stepsCount; s++) {
        const u = (s + 0.5) / stepsCount;
        const stepY = THREE.MathUtils.lerp(fromY, toY, u);
        const stepZ = THREE.MathUtils.lerp(stairStartZ, stairTopZ, u);
        const tread = new THREE.Mesh(
          new THREE.BoxGeometry(stairW, 0.18, runLen / stepsCount + 0.1),
          mats.interiorWoodMat
        );
        tread.position.set(cxStair, stepY - 0.06, stepZ);
        tread.receiveShadow = true;
        group.add(tread);
      }

      // Solid Stair Stringers (limons) under steps so stairs never look floating
      const slopeLen = Math.hypot(runLen, toY - fromY);
      const slopeAng = Math.atan2(toY - fromY, runLen);
      for (const sxOff of [-stairW / 2 + 0.08, stairW / 2 - 0.08]) {
        const stringer = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, slopeLen), mats.darkTimberMat);
        stringer.position.set(cxStair + sxOff, (fromY + toY) / 2 - 0.18, (stairStartZ + stairTopZ) / 2);
        stringer.rotation.x = slopeAng;
        group.add(stringer);
      }

      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, slopeLen), mats.darkTimberMat);
      rail.position.set(balustradeX, (fromY + toY) / 2 + 0.9, (stairStartZ + stairTopZ) / 2);
      rail.rotation.x = slopeAng;
      group.add(rail);

      const slabH = 0.24;
      const slabY = toY - slabH / 2;
      const backDepth = stairTopZ - (-depth / 2 + 0.3);
      if (backDepth > 0.2) {
        const backSlab = new THREE.Mesh(
          new THREE.BoxGeometry(width - 0.6, slabH, backDepth),
          mats.interiorWoodMat
        );
        backSlab.position.set(0, slabY, -depth / 2 + 0.3 + backDepth / 2);
        backSlab.receiveShadow = true;
        group.add(backSlab);
      }
      const frontSpanZ = depth / 2 - 0.3 - stairTopZ;
      const leftW = wellCutMinX - (-width / 2 + 0.3);
      if (leftW > 0.4) {
        const leftSlab = new THREE.Mesh(
          new THREE.BoxGeometry(leftW, slabH, frontSpanZ),
          mats.interiorWoodMat
        );
        leftSlab.position.set(-width / 2 + 0.3 + leftW / 2, slabY, stairTopZ + frontSpanZ / 2);
        leftSlab.receiveShadow = true;
        group.add(leftSlab);
      }
      const rightW = width / 2 - 0.3 - wellCutMaxX;
      if (rightW > 0.4) {
        const rightSlab = new THREE.Mesh(
          new THREE.BoxGeometry(rightW, slabH, frontSpanZ),
          mats.interiorWoodMat
        );
        rightSlab.position.set(wellCutMaxX + rightW / 2, slabY, stairTopZ + frontSpanZ / 2);
        rightSlab.receiveShadow = true;
        group.add(rightSlab);
      }

      const balLen = depth / 2 - 0.45 - stairTopZ;
      const balRail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.92, balLen), mats.darkTimberMat);
      balRail.position.set(balustradeX, toY + 0.46, stairTopZ + balLen / 2);
      group.add(balRail);
      orientedWalls.push(
        toOriented(balustradeX, stairTopZ + balLen / 2, 0.08, balLen / 2, toY + 0.02, toY + 2.0)
      );

      localPlatforms.push(
        {
          deckMinX: -width / 2 + 0.3,
          deckMaxX: width / 2 - 0.3,
          deckMinZ: -depth / 2 + 0.3,
          deckMaxZ: stairTopZ + 0.35,
          deckHeight: toY,
          rampMinX: sMinX,
          rampMaxX: sMaxX,
          rampStartZ: stairTopZ - 0.1,
          rampEndZ: stairStartZ + 0.2,
          rampStartHeight: fromY,
          isInteriorFloor: true,
        },
        {
          deckMinX: leftW > 0.4 ? -width / 2 + 0.3 : wellCutMaxX,
          deckMaxX: leftW > 0.4 ? wellCutMinX : width / 2 - 0.3,
          deckMinZ: stairTopZ,
          deckMaxZ: depth / 2 - 0.3,
          deckHeight: toY,
          rampMinX: 0,
          rampMaxX: 0,
          rampStartZ: 0,
          rampEndZ: 0,
          isInteriorFloor: true,
        }
      );
    };

    const populateUpperFloorRooms = (floorIdx: number, fy: number) => {
      addChandelier(0, fy + 2.9, 0.35);

      if (theme === 'hotel' && width >= 15) {
        // Partition each Hotel upper floor into 2 separate private guest suites (West & East)
        // with roomFrontZ = -2.9 so BOTH staircases land in a wide 1.3m central corridor!
        const partWallH = 2.85;
        const roomFrontZ = -2.9;
        const roomBackDepth = roomFrontZ - (-depth / 2 + 0.45);
        for (const side of [-1, 1] as const) {
          const hallWallX = side * 2.1;
          addWallBox(0.24, partWallH, roomBackDepth, hallWallX, fy + partWallH / 2, -depth / 2 + 0.45 + roomBackDepth / 2, upperWallMat);
          orientedWalls.push(
            toOriented(hallWallX, -depth / 2 + 0.45 + roomBackDepth / 2, 0.15, roomBackDepth / 2, fy + 0.05, fy + partWallH)
          );

          const roomInnerW = width / 2 - 0.45 - 2.2;
          const rDoorW = 1.6;
          const rDoorH = 2.3;
          const sidePartW = (roomInnerW - rDoorW) / 2;
          const suiteCenterX = side * (2.2 + roomInnerW / 2);

          addWallBox(sidePartW, partWallH, 0.24, suiteCenterX - roomInnerW / 2 + sidePartW / 2, fy + partWallH / 2, roomFrontZ, upperWallMat);
          addWallBox(sidePartW, partWallH, 0.24, suiteCenterX + roomInnerW / 2 - sidePartW / 2, fy + partWallH / 2, roomFrontZ, upperWallMat);
          addWallBox(rDoorW, partWallH - rDoorH, 0.24, suiteCenterX, fy + rDoorH + (partWallH - rDoorH) / 2, roomFrontZ, upperWallMat);

          orientedWalls.push(
            toOriented(suiteCenterX - roomInnerW / 2 + sidePartW / 2, roomFrontZ, sidePartW / 2, 0.15, fy + 0.05, fy + partWallH),
            toOriented(suiteCenterX + roomInnerW / 2 - sidePartW / 2, roomFrontZ, sidePartW / 2, 0.15, fy + 0.05, fy + partWallH)
          );

          const roomNum = floorIdx * 2 - (side < 0 ? 1 : 0);
          addInteractiveDoor(
            `${id}-suite-door-${roomNum}`,
            `Chambre ${100 * floorIdx + (side < 0 ? 1 : 2)} · Grand Hôtel`,
            suiteCenterX - rDoorW / 2 + 0.01,
            fy,
            roomFrontZ,
            rDoorW - 0.02,
            rDoorH - 0.02,
            1.35,
            0,
            false,
            suiteCenterX,
            roomFrontZ,
            rDoorW * 0.46,
            0.2
          );

          const roomRug = new THREE.Mesh(
            new THREE.BoxGeometry(2.6, 0.04, 2.0),
            side < 0 ? mats.festiveRedMat : mats.blueOrnamentMat
          );
          roomRug.position.set(suiteCenterX, fy + 0.02, -4.45);
          group.add(roomRug);

          const sBedX = side < 0 ? -width / 2 + 1.9 : width / 2 - 1.9;
          addSleepableBed(
            `${id}-suite-bed-${roomNum}`,
            `Lit de la Chambre ${100 * floorIdx + (side < 0 ? 1 : 2)}`,
            sBedX,
            fy,
            -depth / 2 + 1.8,
            side < 0 ? mats.festiveRedMat : mats.blueOrnamentMat
          );
          addArmoire(
            `${id}-suite-armoire-${roomNum}`,
            `Armoire Chambre ${100 * floorIdx + (side < 0 ? 1 : 2)}`,
            side * 3.15,
            fy,
            -depth / 2 + 1.0,
            0
          );

          const nightLamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), mats.lampGlowMat);
          nightLamp.position.set(sBedX - side * 1.25, fy + 0.85, -depth / 2 + 1.2);
          group.add(nightLamp);
        }

        // Furnish Grand Hotel central upper corridor with plush runner, armchair & console table!
        const corrRunner = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.04, 4.2), mats.festiveRedMat);
        corrRunner.position.set(0, fy + 0.02, -3.9);
        const corrConsole = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.86, 0.56), mats.darkTimberMat);
        corrConsole.position.set(0, fy + 0.43, -depth / 2 + 0.72);
        const corrLamp = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), mats.lampGlowMat);
        corrLamp.position.set(0, fy + 1.02, -depth / 2 + 0.72);
        const corrArmchair = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.52, 0.85), fabricMat);
        corrArmchair.position.set(-1.35, fy + 0.26, 0.8);
        group.add(corrRunner, corrConsole, corrLamp, corrArmchair);
        orientedWalls.push(toOriented(0, -depth / 2 + 0.72, 0.8, 0.34, fy + 0.05, fy + 1.4));
      } else {
        // Multi-story chalet upper room (bedrooms ONLY on sleeping chalets; themed lounge/workshop/tasting tables on skishop/tavern!)
        const rugColor = floorIdx % 2 === 1 ? mats.festiveRedMat : mats.festiveGreenMat;
        const upRug = new THREE.Mesh(
          new THREE.BoxGeometry(Math.min(3.8, width * 0.32), 0.04, 2.4),
          rugColor
        );
        upRug.position.set(0, fy + 0.02, 0.35);
        group.add(upRug);

        const placeX = floors >= 3 ? 0 : -width / 2 + 2.2;
        if (allowBedsHere) {
          addSleepableBed(
            `${id}-bed-${floorIdx}`,
            `Lit · Étage ${floorIdx}`,
            placeX,
            fy,
            -depth / 2 + 1.85,
            rugColor
          );
        } else if (theme === 'tavern') {
          // Banquet tasting table & benches on upper Tavern floor (zero beds!)
          const bTable = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 1.15), mats.interiorWoodMat);
          bTable.position.set(placeX, fy + 0.86, -depth / 2 + 2.15);
          const bLegs = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.78, 0.75), mats.darkTimberMat);
          bLegs.position.set(placeX, fy + 0.4, -depth / 2 + 2.15);
          group.add(bTable, bLegs);
          orientedWalls.push(toOriented(placeX, -depth / 2 + 2.15, 1.26, 0.64, fy + 0.02, fy + 1.6));
        } else {
          // Workshop/equipment showcase rack & bench for Ski Shop / non-sleeping upper floors
          const rackBench = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.72, 0.88), mats.darkTimberMat);
          rackBench.position.set(placeX, fy + 0.36, -depth / 2 + 2.0);
          group.add(rackBench);
          orientedWalls.push(toOriented(placeX, -depth / 2 + 2.0, 1.1, 0.48, fy + 0.02, fy + 1.5));
        }

        // Place armoire cleanly away from fireplace & stairwells
        const armSideX = floors >= 3 ? (placeX + 2.2) : width / 2 - 1.8;
        const armSideZ = -depth / 2 + 1.0;
        addArmoire(
          `${id}-armoire-${floorIdx}`,
          `Armoire · Étage ${floorIdx}`,
          armSideX,
          fy,
          armSideZ,
          0
        );

        // Cozy reading table + bedside lamp on front-center lounge rug
        const loungeX = 0;
        const loungeZ = 0.65;
        const lTable = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.08, 12), mats.interiorWoodMat);
        lTable.position.set(loungeX, fy + 0.56, loungeZ);
        const lLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.24, 0.52, 8), mats.darkTimberMat);
        lLeg.position.set(loungeX, fy + 0.28, loungeZ);
        const lLamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), mats.lampGlowMat);
        lLamp.position.set(loungeX, fy + 0.72, loungeZ);
        group.add(lTable, lLeg, lLamp);
        orientedWalls.push(toOriented(loungeX, loungeZ, 0.68, 0.68, fy + 0.05, fy + 1.5));
      }
    };

    // Flight 1 (Ground Floor 0.19m -> 1st Upper Floor at firstH = 3.85m)
    buildFlight(
      0.19,
      firstH,
      stairCenterX,
      stairMinX,
      stairMaxX,
      stairMinX - 0.08,
      stairMinX - 0.05,
      width / 2 - 0.3
    );
    populateUpperFloorRooms(1, firstH);

    // Flight 2 (1st Upper Floor -> 2nd Upper Floor when floors >= 3!)
    if (floors >= 3) {
      const f2Y = firstH + 3.1;
      const stair2MinX = -width / 2 + 0.45;
      const stair2MaxX = -width / 2 + 2.35;
      const stair2CenterX = (stair2MinX + stair2MaxX) / 2;
      buildFlight(
        firstH,
        f2Y,
        stair2CenterX,
        stair2MinX,
        stair2MaxX,
        stair2MaxX + 0.08,
        -width / 2 + 0.3,
        stair2MaxX + 0.05
      );
      populateUpperFloorRooms(2, f2Y);

      // Flight 3 (2nd Upper Floor -> 3rd Upper Floor when floors >= 4, e.g. Grand Hôtel!)
      if (floors >= 4) {
        const f3Y = firstH + 6.2;
        buildFlight(
          f2Y,
          f3Y,
          stairCenterX,
          stairMinX,
          stairMaxX,
          stairMinX - 0.08,
          stairMinX - 0.05,
          width / 2 - 0.3
        );
        populateUpperFloorRooms(3, f3Y);
      }
    }
  }

  const chaletHandle: ChaletHandle = {
    id,
    name,
    craftLabel,
    cx,
    cz,
    cos,
    sin,
    halfW: width / 2 - 0.35,
    halfD: depth / 2 - 0.35,
    defaultCustomization,
    currentCustomization,
    applyCustomization: (next, onColliderAdded, onPropAdded) => {
      const themeChanged = next.theme !== currentCustomization.theme;
      currentCustomization = { ...next };
      chaletHandle.currentCustomization = currentCustomization;

      interiorWallMat.color.set(next.interiorColor);
      shutterMat.color.set(next.shutterColor);
      rugMat.color.set(next.fabricColor);
      fabricMat.color.set(next.fabricColor);
      applyLightingMood(next.lightingMood);

      if (themeChanged) {
        for (const col of decorColliders) {
          col.disabled = true;
        }
        for (const pr of decorProps) {
          pr.disabled = true;
        }
        decorColliders = [];
        decorProps = [];

        decorGroup.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            mesh.geometry?.dispose();
          }
        });
        decorGroup.clear();

        buildDecorGroup(
          next.theme,
          (col) => {
            decorColliders.push(col);
            onColliderAdded(col);
          },
          (prop) => {
            decorProps.push(prop);
            onPropAdded(prop);
          }
        );
      }
    },
  };

  const interiorZone: InteriorZone = {
    id,
    name,
    x: cx,
    z: cz,
    cos,
    sin,
    halfW: width / 2 - 0.35,
    halfD: depth / 2 - 0.35,
  };

  return {
    group,
    orientedWalls,
    localPlatforms,
    interiorZone,
    fireMesh,
    fireLight,
    interactiveProps,
    hearthLocalPos,
    chaletHandle,
  };
}

// Monumental Stationary Christmas Tree with spiral lights, colorful baubles & wrapped presents
export function createGiantChristmasTree(mats: SharedMaterials): THREE.Group {
  const group = new THREE.Group();

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.05, 3.5, 10), mats.darkTimberMat);
  trunk.position.y = 1.6;
  trunk.castShadow = true;
  group.add(trunk);

  const tiers = [
    { y: 4.3, r: 5.4, h: 4.4 },
    { y: 7.0, r: 4.4, h: 4.0 },
    { y: 9.6, r: 3.4, h: 3.7 },
    { y: 12.0, r: 2.3, h: 3.2 },
    { y: 14.0, r: 1.35, h: 2.6 },
  ];

  for (const t of tiers) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 14), mats.festiveGreenMat);
    cone.position.y = t.y;
    cone.castShadow = true;
    cone.receiveShadow = true;
    group.add(cone);
  }

  populateTreeOrnaments(group, 0, 0, tiers, mats, 0.24);

  // Spiral golden fairy garland wrapping up the Giant Tree
  const spiralCount = 46;
  const fairyGeo = new THREE.SphereGeometry(0.17, 6, 6);
  for (let i = 0; i < spiralCount; i++) {
    const u = i / (spiralCount - 1);
    const angle = u * Math.PI * 10;
    const y = THREE.MathUtils.lerp(2.6, 14.6, u);
    const r = THREE.MathUtils.lerp(5.1, 0.8, u);
    const bulb = new THREE.Mesh(
      fairyGeo,
      i % 2 === 0 ? mats.lampGlowMat : mats.goldMat
    );
    bulb.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
    group.add(bulb);
  }

  // Radiant Golden Star on top
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), mats.goldMat);
  star.position.y = 16.0;
  group.add(star);

  // Low festive wooden fence ring & wrapped Gift Boxes around base
  const fenceCount = 12;
  for (let i = 0; i < fenceCount; i++) {
    const a = (i / fenceCount) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.9, 6), mats.festiveRedMat);
    post.position.set(Math.cos(a) * 4.5, 0.45, Math.sin(a) * 4.5);
    group.add(post);
  }

  const giftConfigs: Array<[number, number, number, number, THREE.Material]> = [
    [-2.4, 1.4, 1.3, 1.0, mats.festiveRedMat],
    [2.3, 1.6, 1.4, 1.2, mats.goldMat],
    [1.6, -2.1, 1.2, 0.9, mats.blueOrnamentMat],
    [-1.8, -2.2, 1.5, 1.1, mats.lampGlowMat],
    [0.2, 2.5, 1.1, 0.85, mats.goldMat],
    [-2.8, -0.4, 1.0, 0.8, mats.festiveRedMat],
    [2.9, -0.3, 1.1, 0.95, mats.silverMat],
  ];
  for (const [gx, gz, s, h, mat] of giftConfigs) {
    const box = new THREE.Mesh(new THREE.BoxGeometry(s, h, s), mat);
    box.position.set(gx, h / 2, gz);
    box.rotation.y = gx * 0.4;
    box.castShadow = true;
    group.add(box);
  }

  return group;
}

// Populated Festive Wooden Christmas Market Stall (vin chaud cauldron, mugs, pastries, gifts, toys & lantern!)
export function createChristmasMarketStall(
  awningColor: number,
  mats: SharedMaterials
): THREE.Group {
  const group = new THREE.Group();

  const floor = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.2, 3.2), mats.darkTimberMat);
  floor.position.y = 0.1;
  group.add(floor);

  const counter = new THREE.Mesh(new THREE.BoxGeometry(4.3, 1.05, 0.85), mats.timberMat);
  counter.position.set(0, 0.62, 1.05);
  counter.castShadow = true;
  group.add(counter);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.8, 0.25), mats.timberMat);
  backWall.position.set(0, 1.5, -1.35);
  backWall.castShadow = true;
  group.add(backWall);

  // Back Display Shelf with stacked festive jars & gift parcels
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.12, 0.45), mats.interiorWoodMat);
  shelf.position.set(0, 1.75, -1.05);
  group.add(shelf);
  for (let i = -2; i <= 2; i++) {
    const jarMat = i % 2 === 0 ? mats.festiveRedMat : mats.goldMat;
    const jar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.36), jarMat);
    jar.position.set(i * 0.72, 2.02, -1.05);
    group.add(jar);
  }

  // Merchandise directly on the front counter!
  const counterY = 1.15;
  // Copper Vin Chaud Cauldron
  const cauldron = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.38, 12), mats.copperMat);
  cauldron.position.set(-1.35, counterY + 0.19, 1.05);
  const ladle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.48, 6), mats.goldMat);
  ladle.position.set(-1.25, counterY + 0.42, 1.05);
  ladle.rotation.z = -0.35;
  group.add(cauldron, ladle);

  // Ceramic cocoa mugs
  for (const [mx, mz, mat] of [
    [-0.55, 1.15, mats.festiveRedMat],
    [-0.25, 0.95, mats.snowRoofMat],
    [0.05, 1.15, mats.festiveGreenMat],
  ] as const) {
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.18, 8), mat);
    mug.position.set(mx, counterY + 0.09, mz);
    group.add(mug);
  }

  // Gingerbread / pastry wooden tray
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.06, 0.55), mats.interiorWoodMat);
  tray.position.set(0.75, counterY + 0.03, 1.08);
  const cake1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.14, 8), mats.plasterOchreMat);
  cake1.position.set(0.6, counterY + 0.13, 1.05);
  const cake2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.24), mats.festiveRedMat);
  cake2.position.set(0.95, counterY + 0.13, 1.1);
  group.add(tray, cake1, cake2);

  // Mini wrapped gift boxes on right end of counter
  const giftBox = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.36, 0.45), mats.goldMat);
  giftBox.position.set(1.55, counterY + 0.18, 1.05);
  const giftRib = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.38, 0.1), mats.festiveRedMat);
  giftRib.position.set(1.55, counterY + 0.18, 1.05);
  group.add(giftBox, giftRib);

  for (const px of [-2.05, 2.05]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.9, 0.18), mats.darkTimberMat);
    post.position.set(px, 1.55, 1.35);
    group.add(post);
  }

  const awningMat = new THREE.MeshStandardMaterial({
    color: awningColor,
    roughness: 0.72,
  });
  const roof = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.22, 3.8), awningMat);
  roof.position.set(0, 3.05, 0.05);
  roof.rotation.x = 0.14;
  roof.castShadow = true;
  group.add(roof);

  const snowCap = new THREE.Mesh(new THREE.BoxGeometry(5.05, 0.16, 3.85), mats.snowRoofMat);
  snowCap.position.set(0, 3.22, 0.05);
  snowCap.rotation.x = 0.14;
  group.add(snowCap);

  // Hanging interior brass lantern illuminating stall merchandise
  const stallLantern = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), mats.lampGlowMat);
  stallLantern.position.set(0, 2.65, 0.35);
  group.add(stallLantern);

  const garlandCord = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.04, 0.04), mats.darkTimberMat);
  garlandCord.position.set(0, 2.82, 1.85);
  group.add(garlandCord);
  for (let i = -3; i <= 3; i++) {
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 6, 6),
      i % 2 === 0 ? mats.lampGlowMat : mats.festiveRedMat
    );
    bulb.position.set(i * 0.65, 2.75, 1.85);
    group.add(bulb);
  }

  return group;
}

// Cozy Village Heart Stone Fire Brazier + Flanking Timber Benches
export function createVillageBrazierLounge(
  mats: SharedMaterials
): { group: THREE.Group; fireMesh: THREE.Group; light: THREE.PointLight } {
  const group = new THREE.Group();

  const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.2, 0.55, 12), mats.stoneMat);
  baseRing.position.y = 0.28;
  baseRing.castShadow = true;
  baseRing.receiveShadow = true;
  group.add(baseRing);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.14, 8, 14), mats.steelMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.58;
  group.add(rim);

  for (const rot of [0.2, 1.3, 2.2]) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.9, 6), mats.charredLogMat);
    log.rotation.z = Math.PI / 2;
    log.rotation.y = rot;
    log.position.y = 0.6;
    group.add(log);
  }

  const fireMesh = createRealisticFlameGroup(mats, 0.85);
  fireMesh.position.y = 0.62;
  group.add(fireMesh);

  const light = new THREE.PointLight(0xff9f43, 18, 22, 1.5);
  light.position.y = 1.6;
  group.add(light);

  // Two rustic timber benches facing the firepit
  for (const side of [-1, 1]) {
    const bench = new THREE.Group();
    bench.position.set(side * 2.55, 0, 0);
    bench.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 0.58), mats.interiorWoodMat);
    seat.position.y = 0.5;
    seat.castShadow = true;
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.48, 0.5), mats.darkTimberMat);
    legL.position.set(-0.82, 0.24, 0);
    const legR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.48, 0.5), mats.darkTimberMat);
    legR.position.set(0.82, 0.24, 0);
    bench.add(seat, legL, legR);
    group.add(bench);
  }

  return { group, fireMesh, light };
}

// Outdoor Alpine Wooden Bistro Table + Hot Cocoa Mugs + 2 Stools (solid colliders added in worldBuilder)
export function createOutdoorBistroTable(mats: SharedMaterials): THREE.Group {
  const group = new THREE.Group();

  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.12, 14), mats.interiorWoodMat);
  top.position.y = 0.92;
  top.castShadow = true;
  top.receiveShadow = true;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.86, 10), mats.darkTimberMat);
  post.position.y = 0.45;
  post.castShadow = true;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.1, 12), mats.darkTimberMat);
  base.position.y = 0.05;
  group.add(top, post, base);

  for (const [mx, mz, mat] of [
    [-0.25, 0.18, mats.festiveRedMat],
    [0.24, -0.14, mats.snowRoofMat],
  ] as const) {
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.16, 8), mat);
    mug.position.set(mx, 1.06, mz);
    group.add(mug);
  }
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.22, 8), mats.lampGlowMat);
  lantern.position.set(0.02, 1.09, 0.02);
  group.add(lantern);

  for (const sx of [-1.25, 1.25]) {
    const stoolTop = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 10), mats.interiorWoodMat);
    stoolTop.position.set(sx, 0.56, 0);
    stoolTop.castShadow = true;
    const stoolLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.54, 8), mats.darkTimberMat);
    stoolLeg.position.set(sx, 0.27, 0);
    group.add(stoolTop, stoolLeg);
  }

  return group;
}

// Classic Winter Snowman
export function createSnowman(mats: SharedMaterials): THREE.Group {
  const group = new THREE.Group();
  const base = new THREE.Mesh(new THREE.SphereGeometry(0.65, 12, 10), mats.snowRoofMat);
  base.position.y = 0.58;
  base.castShadow = true;
  const mid = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), mats.snowRoofMat);
  mid.position.y = 1.45;
  mid.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), mats.snowRoofMat);
  head.position.y = 2.08;
  head.castShadow = true;

  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 8, 14), mats.festiveRedMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 1.82;

  const carrot = new THREE.Mesh(
    new THREE.ConeGeometry(0.06, 0.34, 8),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.65 })
  );
  carrot.rotation.x = Math.PI / 2;
  carrot.position.set(0, 2.08, 0.42);

  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.42, 10), mats.roofSlateMat);
  hat.position.y = 2.52;
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 12), mats.roofSlateMat);
  brim.position.y = 2.34;

  group.add(base, mid, head, scarf, carrot, hat, brim);
  return group;
}

// Grand Savoyard Alpine Chapelle Saint-Bernard (Buttresses, Apse, Stained Glass, Rose Window & Onion-Dome Steeple!)
export function createAlpineChapel(
  cx: number,
  groundY: number,
  cz: number,
  rotY: number,
  mats: SharedMaterials,
  textures: ProceduralTextures
): WalkableChapelResult {
  const group = new THREE.Group();
  group.position.set(cx, groundY, cz);
  group.rotation.y = rotY;

  const width = 12.8;
  const depth = 17.5;
  const wallH = 8.6;
  const wallT = 0.68;
  const portalW = 3.4;
  const portalH = 3.85;
  const frontSegW = (width - portalW) / 2;

  // Stone foundation & warm timber interior floor
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.8, 1.5, depth + 1.2),
    mats.stoneMat
  );
  plinth.position.y = -0.74;
  plinth.receiveShadow = true;
  group.add(plinth);

  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.1, 0.3, depth + 0.1),
    mats.interiorWoodMat
  );
  floor.position.y = 0.02;
  floor.receiveShadow = true;
  group.add(floor);

  const aisleCarpet = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 0.05, depth - 2.6),
    mats.festiveRedMat
  );
  aisleCarpet.position.set(0, 0.2, 0.4);
  group.add(aisleCarpet);

  // Perimeter Nave Walls (Open central portal + stone side buttresses)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(width, wallH, wallT), mats.plasterCreamMat);
  backWall.position.set(0, wallH / 2, -depth / 2 + wallT / 2);
  backWall.castShadow = true;
  backWall.receiveShadow = true;

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, wallH, depth), mats.plasterCreamMat);
  leftWall.position.set(-width / 2 + wallT / 2, wallH / 2, 0);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, wallH, depth), mats.plasterCreamMat);
  rightWall.position.set(width / 2 - wallT / 2, wallH / 2, 0);
  rightWall.castShadow = true;
  rightWall.receiveShadow = true;

  const frontLeft = new THREE.Mesh(new THREE.BoxGeometry(frontSegW, wallH, wallT), mats.stoneMat);
  frontLeft.position.set(-width / 2 + frontSegW / 2, wallH / 2, depth / 2 - wallT / 2);
  frontLeft.castShadow = true;

  const frontRight = new THREE.Mesh(new THREE.BoxGeometry(frontSegW, wallH, wallT), mats.stoneMat);
  frontRight.position.set(width / 2 - frontSegW / 2, wallH / 2, depth / 2 - wallT / 2);
  frontRight.castShadow = true;

  const portalLintel = new THREE.Mesh(
    new THREE.BoxGeometry(portalW + 0.2, wallH - portalH, wallT + 0.08),
    mats.stoneMat
  );
  portalLintel.position.set(0, portalH + (wallH - portalH) / 2, depth / 2 - wallT / 2);
  group.add(backWall, leftWall, rightWall, frontLeft, frontRight, portalLintel);

  // Exterior stone buttresses & semicircular rear apse
  for (const bz of [-6.0, -1.5, 3.0]) {
    for (const sx of [-width / 2 - 0.3, width / 2 + 0.3]) {
      const buttress = new THREE.Mesh(new THREE.BoxGeometry(0.75, wallH * 0.88, 0.9), mats.stoneMat);
      buttress.position.set(sx, wallH * 0.44, bz);
      buttress.castShadow = true;
      group.add(buttress);
    }
  }
  const apse = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 4.6, wallH * 0.82, 12, 1, false, Math.PI / 2, Math.PI),
    mats.stoneMat
  );
  apse.position.set(0, wallH * 0.41, -depth / 2 + 0.2);
  apse.castShadow = true;
  const apseRoof = new THREE.Mesh(new THREE.ConeGeometry(4.8, 3.2, 12), mats.snowRoofMat);
  apseRoof.position.set(0, wallH * 0.82 + 1.5, -depth / 2 - 0.6);
  group.add(apse, apseRoof);

  // Open Carved Timber Double Doors swung inward
  for (const side of [-1, 1]) {
    const hinge = new THREE.Group();
    hinge.position.set(side * (portalW / 2 - 0.1), 0.16, depth / 2 - 0.55);
    hinge.rotation.y = side * -1.25;
    const leaf = new THREE.Mesh(
      new THREE.BoxGeometry(portalW * 0.46, portalH - 0.35, 0.14),
      mats.darkTimberMat
    );
    leaf.position.set(-side * (portalW * 0.23), (portalH - 0.35) / 2, 0);
    hinge.add(leaf);
    group.add(hinge);
  }

  // Vaulted Interior Timber Roof Trusses
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(width - 0.2, 0.35, depth - 0.2), mats.darkTimberMat);
  ceiling.position.y = wallH;
  group.add(ceiling);
  for (let rz = -6; rz <= 5; rz += 3.6) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(width - 0.6, 0.42, 0.38), mats.darkTimberMat);
    beam.position.set(0, wallH - 0.3, rz);
    group.add(beam);
  }

  // Pitched Slate + Snow Nave Roof (ExtrudeGeometry — clean alpine church silhouette)
  const naveHalfW = width / 2 + 0.85;
  const naveRoofH = 4.6;
  const naveRoofShape = new THREE.Shape();
  naveRoofShape.moveTo(-naveHalfW, 0);
  naveRoofShape.lineTo(0, naveRoofH);
  naveRoofShape.lineTo(naveHalfW, 0);
  naveRoofShape.lineTo(naveHalfW - 0.4, -0.35);
  naveRoofShape.lineTo(0, naveRoofH - 0.45);
  naveRoofShape.lineTo(-naveHalfW + 0.4, -0.35);
  naveRoofShape.closePath();
  const naveRoofGeo = new THREE.ExtrudeGeometry(naveRoofShape, {
    depth: depth + 1.4,
    bevelEnabled: false,
  });
  naveRoofGeo.translate(0, 0, -(depth / 2 + 0.7));
  const naveSlate = new THREE.Mesh(naveRoofGeo, mats.roofSlateMat);
  naveSlate.position.y = wallH;
  naveSlate.castShadow = true;
  const naveSnow = new THREE.Mesh(naveRoofGeo, mats.snowRoofMat);
  naveSnow.position.y = wallH + 0.28;
  naveSnow.scale.set(1.01, 1.0, 1.01);
  group.add(naveSlate, naveSnow);

  // Savoyard Baroque Bell Tower with Copper Onion Dome ("Clocher à Bulbe") & Spire!
  const towerZ = 7.4;
  const towerUpper = new THREE.Mesh(new THREE.BoxGeometry(5.8, 12.6, 5.8), mats.stoneMat);
  towerUpper.position.set(0, 10.6, towerZ);
  towerUpper.castShadow = true;
  towerUpper.receiveShadow = true;
  group.add(towerUpper);

  for (const sx of [-2.45, 2.45]) {
    const towerLeg = new THREE.Mesh(new THREE.BoxGeometry(0.95, 4.5, 4.8), mats.stoneMat);
    towerLeg.position.set(sx, 2.25, towerZ + 0.4);
    towerLeg.castShadow = true;
    group.add(towerLeg);
  }

  const belfry = new THREE.Mesh(new THREE.BoxGeometry(5.1, 3.8, 5.1), mats.plasterCreamMat);
  belfry.position.set(0, 18.4, towerZ);
  belfry.castShadow = true;
  group.add(belfry);

  // Suspended Golden Bronze Bell inside belfry collar
  const bell = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.35, 12), mats.goldMat);
  bell.position.set(0, 18.6, towerZ);
  group.add(bell);

  // Copper Onion Bulb + Slender Spire + Golden Cross
  const onionPoints = [
    new THREE.Vector2(0.0, 0),
    new THREE.Vector2(3.6, 0.35),
    new THREE.Vector2(4.0, 1.6),
    new THREE.Vector2(2.6, 3.1),
    new THREE.Vector2(1.1, 4.2),
    new THREE.Vector2(0.45, 8.8),
    new THREE.Vector2(0.06, 10.5),
  ];
  const onionGeo = new THREE.LatheGeometry(onionPoints, 16);
  const onionSteeple = new THREE.Mesh(onionGeo, mats.copperMat);
  onionSteeple.position.set(0, 20.3, towerZ);
  onionSteeple.castShadow = true;
  group.add(onionSteeple);

  const finialV = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.2, 6), mats.goldMat);
  finialV.position.set(0, 31.6, towerZ);
  const finialH = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 0.14), mats.goldMat);
  finialH.position.set(0, 32.0, towerZ);
  group.add(finialV, finialH);

  const clockMat = new THREE.MeshStandardMaterial({
    map: textures.clockFace,
    roughness: 0.35,
    metalness: 0.1,
  });
  const clockGeo = new THREE.CircleGeometry(1.35, 20);
  const clockFront = new THREE.Mesh(clockGeo, clockMat);
  clockFront.position.set(0, 14.5, towerZ + 2.95);
  const clockLeft = new THREE.Mesh(clockGeo, clockMat);
  clockLeft.position.set(-2.95, 14.5, towerZ);
  clockLeft.rotation.y = -Math.PI / 2;
  const clockRight = new THREE.Mesh(clockGeo, clockMat);
  clockRight.position.set(2.95, 14.5, towerZ);
  clockRight.rotation.y = Math.PI / 2;
  group.add(clockFront, clockLeft, clockRight);

  // Glowing Rose Window on front tower face + Jewel-Toned Stained Glass Lancets along both nave sides!
  const roseWin = new THREE.Mesh(new THREE.CircleGeometry(1.45, 24), mats.stainedGlassMat);
  roseWin.position.set(0, 6.8, towerZ + 2.95);
  const roseFrame = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.16, 8, 24), mats.stoneMat);
  roseFrame.position.set(0, 6.8, towerZ + 2.94);
  group.add(roseWin, roseFrame);

  const lancetGeo = new THREE.PlaneGeometry(1.45, 3.4);
  for (const lz of [-4.0, 0.8, 4.8]) {
    const wR = new THREE.Mesh(lancetGeo, mats.stainedGlassMat);
    wR.position.set(width / 2 - wallT + 0.18, 4.9, lz);
    wR.rotation.y = Math.PI / 2;
    const wL = new THREE.Mesh(lancetGeo, mats.stainedGlassMat);
    wL.position.set(-width / 2 + wallT - 0.18, 4.9, lz);
    wL.rotation.y = -Math.PI / 2;
    group.add(wR, wL);
  }

  // Festive Christmas Wreath & Brass Lanterns framing the entrance
  const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.16, 8, 16), mats.festiveGreenMat);
  wreath.position.set(0, 4.45, towerZ + 2.96);
  const bow = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 0.16), mats.festiveRedMat);
  bow.position.set(0, 3.85, towerZ + 3.0);
  group.add(wreath, bow);

  for (const sx of [-2.25, 2.25]) {
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), mats.lampGlowMat);
    lantern.position.set(sx, 3.25, towerZ + 2.98);
    group.add(lantern);
  }

  // Interior Ornate Altar, Golden Candelabra, Pews & Decorated Christmas Tree
  const altar = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.35, 1.6), mats.stoneMat);
  altar.position.set(0, 0.72, -depth / 2 + 2.2);
  const altarCloth = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.14, 1.7), mats.festiveRedMat);
  altarCloth.position.set(0, 1.44, -depth / 2 + 2.2);
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.4, 0.14), mats.goldMat);
  crossV.position.set(0, 2.25, -depth / 2 + 1.8);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.14, 0.14), mats.goldMat);
  crossH.position.set(0, 2.55, -depth / 2 + 1.8);
  group.add(altar, altarCloth, crossV, crossH);

  for (const cxOff of [-1.4, -0.8, 0.8, 1.4]) {
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.6, 8), mats.snowRoofMat);
    candle.position.set(cxOff, 1.76, -depth / 2 + 2.2);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), mats.lampGlowMat);
    flame.position.set(cxOff, 2.12, -depth / 2 + 2.2);
    group.add(candle, flame);
  }

  const cTreeX = -4.2;
  const cTreeZ = -depth / 2 + 2.8;
  const cTree1 = new THREE.Mesh(new THREE.ConeGeometry(1.45, 2.2, 8), mats.festiveGreenMat);
  cTree1.position.set(cTreeX, 1.45, cTreeZ);
  const cTree2 = new THREE.Mesh(new THREE.ConeGeometry(1.05, 1.8, 8), mats.festiveGreenMat);
  cTree2.position.set(cTreeX, 2.7, cTreeZ);
  const cStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), mats.goldMat);
  cStar.position.set(cTreeX, 3.8, cTreeZ);
  group.add(cTree1, cTree2, cStar);
  populateTreeOrnaments(
    group,
    cTreeX,
    cTreeZ,
    [
      { y: 1.45, r: 1.45, h: 2.2 },
      { y: 2.7, r: 1.05, h: 1.8 },
    ],
    mats,
    0.09
  );

  for (const pz of [-3.2, -0.6, 2.0, 4.4]) {
    for (const side of [-1, 1]) {
      const pew = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.95, 0.75), mats.darkTimberMat);
      pew.position.set(side * 3.5, 0.52, pz);
      group.add(pew);
    }
  }

  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const toOriented = (
    lx: number,
    lz: number,
    hw: number,
    hd: number
  ): OrientedObstacleBox => ({
    x: cx + lx * cos + lz * sin,
    z: cz - lx * sin + lz * cos,
    cos,
    sin,
    halfW: hw,
    halfD: hd,
    minY: groundY - 0.6,
    maxY: groundY + wallH,
  });

  const orientedWalls: OrientedObstacleBox[] = [
    toOriented(0, -depth / 2 + wallT / 2, width / 2, wallT * 0.85),
    toOriented(-width / 2 + wallT / 2, 0, wallT * 0.85, depth / 2),
    toOriented(width / 2 - wallT / 2, 0, wallT * 0.85, depth / 2),
    toOriented(-width / 2 + frontSegW / 2, depth / 2 - wallT / 2, frontSegW / 2, wallT * 0.85),
    toOriented(width / 2 - frontSegW / 2, depth / 2 - wallT / 2, frontSegW / 2, wallT * 0.85),
    toOriented(-2.45, towerZ + 0.4, 0.52, 2.3),
    toOriented(2.45, towerZ + 0.4, 0.52, 2.3),
    // Solid Altar & Interior Chapel Tree & Rear Apse & Exterior Buttresses
    toOriented(0, -depth / 2 + 2.2, 1.92, 0.82),
    toOriented(-4.2, -depth / 2 + 2.8, 1.15, 1.15),
    toOriented(0, -depth / 2 - 1.9, 4.35, 2.2),
    ...[-6.0, -1.5, 3.0].flatMap((bz) => [
      toOriented(-width / 2 - 0.3, bz, 0.45, 0.52),
      toOriented(width / 2 + 0.3, bz, 0.45, 0.52),
    ]),
    // Solid Oak Pews / Benches (leaving center aisle open)
    ...[ -3.2, -0.6, 2.0, 4.4 ].flatMap((pz) => [
      toOriented(-3.5, pz, 1.65, 0.38),
      toOriented(3.5, pz, 1.65, 0.38),
    ]),
  ];

  const interiorZone: InteriorZone = {
    id: 'chapelle-saint-bernard',
    name: 'Chapelle Saint-Bernard',
    x: cx,
    z: cz,
    cos,
    sin,
    halfW: width / 2 - 0.45,
    halfD: depth / 2 - 0.45,
  };

  return { group, orientedWalls, interiorZone };
}

export function createVillageFountain(mats: SharedMaterials): THREE.Group {
  const group = new THREE.Group();

  const basinOuter = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 1.1, 12), mats.stoneMat);
  basinOuter.position.y = 0.55;
  basinOuter.castShadow = true;
  basinOuter.receiveShadow = true;
  group.add(basinOuter);

  const iceWater = new THREE.Mesh(
    new THREE.CylinderGeometry(2.9, 2.9, 0.15, 12),
    new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      roughness: 0.12,
      metalness: 0.25,
    })
  );
  iceWater.position.y = 0.98;
  group.add(iceWater);

  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, 2.7, 10), mats.stoneMat);
  pillar.position.y = 1.8;
  pillar.castShadow = true;
  group.add(pillar);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.85, 8), mats.snowRoofMat);
  cap.position.y = 3.5;
  group.add(cap);

  return group;
}

function createRailingSegment(
  length: number,
  rotY: number,
  mat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  g.rotation.y = rotY;
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(length, 0.06, 0.06), mat);
  topRail.position.y = 1.05;
  const midRail = new THREE.Mesh(new THREE.BoxGeometry(length, 0.04, 0.04), mat);
  midRail.position.y = 0.56;
  g.add(topRail, midRail);

  const postCount = Math.max(2, Math.round(length / 2.2) + 1);
  for (let i = 0; i < postCount; i++) {
    const px = -length / 2 + (i / (postCount - 1)) * length;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 6), mat);
    post.position.set(px, 0.55, 0);
    g.add(post);
  }
  return g;
}

function createAccessRampMesh(
  width: number,
  length: number,
  deckHeight: number,
  deckMat: THREE.Material,
  baseMat: THREE.Material,
  railMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.35);
  shape.lineTo(length, -0.35);
  shape.lineTo(length, -0.12);
  shape.lineTo(0, deckHeight);
  shape.closePath();

  const wedgeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: false,
  });
  wedgeGeo.rotateY(-Math.PI / 2);
  wedgeGeo.translate(width / 2, 0, 0);

  const rampBody = new THREE.Mesh(wedgeGeo, baseMat);
  rampBody.receiveShadow = true;
  rampBody.castShadow = true;
  g.add(rampBody);

  const slopeLen = Math.hypot(length, deckHeight + 0.12);
  const slopeAngle = Math.atan2(deckHeight + 0.12, length);
  const surface = new THREE.Mesh(new THREE.BoxGeometry(width - 0.25, 0.06, slopeLen), deckMat);
  surface.position.set(0, (deckHeight - 0.12) / 2 + 0.01, length / 2);
  surface.rotation.x = slopeAngle;
  surface.receiveShadow = true;
  g.add(surface);

  for (const sx of [-width / 2 + 0.12, width / 2 - 0.12]) {
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, slopeLen), railMat);
    railBar.position.set(sx, (deckHeight - 0.12) / 2 + 0.98, length / 2);
    railBar.rotation.x = slopeAngle;
    g.add(railBar);

    for (const frac of [0.1, 0.5, 0.9]) {
      const pz = length * frac;
      const py = THREE.MathUtils.lerp(deckHeight, -0.12, frac);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.02, 6), railMat);
      post.position.set(sx, py + 0.5, pz);
      g.add(post);
    }
  }

  return g;
}

// Modern Leitner / Poma Panoramic Gondola Terminal (3.6m bullwheel clearance, zero central column clipping, crisp flat signage, NO red barrier cordons!)
export function createGondolaStation(
  isTop: boolean,
  mats: SharedMaterials,
  textures: ProceduralTextures
): LiftStationResult {
  const group = new THREE.Group();
  const localColliders: LocalStationCollider[] = [];

  const deckW = 18.2;
  const deckD = 22.8;
  const deckH = 0.9;
  const rampW = 8.4;
  const rampLen = 10.5;
  const signDir = isTop ? -1 : 1;

  const anthraciteMat = new THREE.MeshStandardMaterial({
    color: 0x262f3b,
    roughness: 0.34,
    metalness: 0.68,
  });
  const silverTrimMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.28,
    metalness: 0.85,
  });
  const rubberDeckMat = new THREE.MeshStandardMaterial({
    color: 0x1e2530,
    roughness: 0.92,
    metalness: 0.08,
  });
  const smokedGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b1424,
    roughness: 0.08,
    metalness: 0.72,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    transparent: false,
  });
  const signageMat = new THREE.MeshStandardMaterial({
    map: textures.gondolaSign,
    roughness: 0.3,
    metalness: 0.22,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const pisteMapMat = new THREE.MeshStandardMaterial({
    map: textures.pisteMap,
    roughness: 0.4,
  });

  // 1. Concrete Plinth & Non-Slip Boarding Deck
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(deckW, 2.2, deckD), mats.stoneMat);
  plinth.position.y = deckH - 1.18;
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  group.add(plinth);

  const deckSurface = new THREE.Mesh(
    new THREE.BoxGeometry(deckW - 0.4, 0.12, deckD - 0.4),
    rubberDeckMat
  );
  deckSurface.position.y = deckH - 0.06;
  deckSurface.receiveShadow = true;
  group.add(deckSurface);

  // 2. Wide Accessible Ramp
  const ramp = createAccessRampMesh(
    rampW,
    rampLen,
    deckH,
    rubberDeckMat,
    mats.stoneMat,
    silverTrimMat
  );
  if (isTop) {
    ramp.position.set(0, 0, -deckD / 2);
    ramp.rotation.y = Math.PI;
  } else {
    ramp.position.set(0, 0, deckD / 2);
  }
  group.add(ramp);

  localColliders.push(
    { lx: -deckW / 2 + 0.3, lz: 0, halfW: 0.4, halfD: deckD / 2, minY: -0.6, maxY: deckH - 0.05 },
    { lx: deckW / 2 - 0.3, lz: 0, halfW: 0.4, halfD: deckD / 2, minY: -0.6, maxY: deckH - 0.05 },
    {
      lx: 0,
      lz: -signDir * (deckD / 2 - 0.3),
      halfW: deckW / 2,
      halfD: 0.4,
      minY: -0.6,
      maxY: deckH - 0.05,
    },
    {
      lx: -6.7,
      lz: signDir * (deckD / 2 - 0.3),
      halfW: 2.3,
      halfD: 0.4,
      minY: -0.6,
      maxY: deckH - 0.05,
    },
    {
      lx: 6.7,
      lz: signDir * (deckD / 2 - 0.3),
      halfW: 2.3,
      halfD: 0.4,
      minY: -0.6,
      maxY: deckH - 0.05,
    }
  );

  // 3. Complete Perimeter & Ramp Safety Railings (wide open boarding area — NO red barrier cordons!)
  const sideRailL = createRailingSegment(deckD - 0.8, Math.PI / 2, silverTrimMat);
  sideRailL.position.set(-deckW / 2 + 0.25, deckH, 0);
  const sideRailR = createRailingSegment(deckD - 0.8, Math.PI / 2, silverTrimMat);
  sideRailR.position.set(deckW / 2 - 0.25, deckH, 0);
  group.add(sideRailL, sideRailR);

  for (const sx of [-6.65, 6.65]) {
    const fRail = createRailingSegment(4.6, 0, silverTrimMat);
    fRail.position.set(sx, deckH, signDir * (deckD / 2 - 0.25));
    const rRail = createRailingSegment(4.6, 0, silverTrimMat);
    rRail.position.set(sx, deckH, -signDir * (deckD / 2 - 0.25));
    group.add(fRail, rRail);
    localColliders.push(
      {
        lx: sx,
        lz: signDir * (deckD / 2 - 0.25),
        halfW: 2.35,
        halfD: 0.55,
        minY: -0.9,
        maxY: deckH + 2.6,
      },
      {
        lx: sx,
        lz: -signDir * (deckD / 2 - 0.25),
        halfW: 2.35,
        halfD: 0.55,
        minY: -0.9,
        maxY: deckH + 2.6,
      }
    );
  }
  const midRearRail = createRailingSegment(2.6, 0, silverTrimMat);
  midRearRail.position.set(0, deckH, -signDir * (deckD / 2 - 0.25));
  group.add(midRearRail);

  localColliders.push(
    { lx: -deckW / 2 + 0.25, lz: 0, halfW: 0.55, halfD: deckD / 2, minY: -0.9, maxY: deckH + 2.6 },
    { lx: deckW / 2 - 0.25, lz: 0, halfW: 0.55, halfD: deckD / 2, minY: -0.9, maxY: deckH + 2.6 },
    { lx: 0, lz: -signDir * (deckD / 2 - 0.25), halfW: 1.35, halfD: 0.55, minY: -0.9, maxY: deckH + 2.6 },
    // Access ramp side handrail colliders
    {
      lx: -rampW / 2 + 0.12,
      lz: signDir * (deckD / 2 + rampLen / 2),
      halfW: 0.48,
      halfD: rampLen / 2,
      minY: -0.9,
      maxY: deckH + 2.5,
    },
    {
      lx: rampW / 2 - 0.12,
      lz: signDir * (deckD / 2 + rampLen / 2),
      halfW: 0.48,
      halfD: rampLen / 2,
      minY: -0.9,
      maxY: deckH + 2.5,
    }
  );

  // 4. Compact Central Support Columns (placed tightly at z = ±0.55 inside 3.6m bullwheel -> cabins have >1.3m clearance!)
  for (const cz of [-0.55, 0.55]) {
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.5, 4.35, 16),
      silverTrimMat
    );
    col.position.set(0, deckH + 2.15, cz);
    col.castShadow = true;
    group.add(col);
  }
  const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.45, 2.0), anthraciteMat);
  basePlinth.position.set(0, deckH + 0.22, 0);
  group.add(basePlinth);

  localColliders.push({
    lx: 0,
    lz: 0,
    halfW: 0.65,
    halfD: 1.15,
    minY: deckH - 0.2,
    maxY: deckH + 4.4,
  });

  // Rotating Steel Bullwheel (radius = GONDOLA_HALF_SPAN = 3.6m!)
  const bullwheel = new THREE.Mesh(
    new THREE.CylinderGeometry(GONDOLA_HALF_SPAN, GONDOLA_HALF_SPAN, 0.44, 32),
    anthraciteMat
  );
  bullwheel.position.set(0, 5.25, 0);
  group.add(bullwheel);

  const bullwheelRim = new THREE.Mesh(
    new THREE.TorusGeometry(GONDOLA_HALF_SPAN, 0.12, 8, 32),
    silverTrimMat
  );
  bullwheelRim.rotation.x = Math.PI / 2;
  bullwheel.add(bullwheelRim);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.9, 14), mats.goldMat);
  hub.position.set(0, 5.25, 0);
  group.add(hub);

  // 5. Modern Streamlined Canopy Dome Overhead (sized wider for 3.6m bullwheel + clean flat fascia signage!)
  const canopyRadius = 5.15;
  const canopyBodyLen = 13.6;
  const canopyBaseY = 4.92;
  const cowlingH = 1.65;

  const makeStadiumGeo = (r: number, bodyLen: number, height: number): THREE.ExtrudeGeometry => {
    const halfLen = bodyLen / 2;
    const shape = new THREE.Shape();
    shape.moveTo(-r, -halfLen);
    shape.absarc(0, -halfLen, r, Math.PI, 0, false);
    shape.lineTo(r, halfLen);
    shape.absarc(0, halfLen, r, 0, Math.PI, false);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: false,
      curveSegments: 24,
    });
    g.rotateX(-Math.PI / 2);
    return g;
  };

  const soffit = new THREE.Mesh(
    makeStadiumGeo(canopyRadius - 0.12, canopyBodyLen, 0.24),
    silverTrimMat
  );
  soffit.position.y = canopyBaseY - 0.04;
  soffit.castShadow = true;
  group.add(soffit);

  for (const lz of [-5.5, 0, 5.5]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.08, 0.34), mats.lampGlowMat);
    strip.position.set(0, canopyBaseY - 0.07, lz);
    group.add(strip);
  }

  const lowerCowling = new THREE.Mesh(
    makeStadiumGeo(canopyRadius, canopyBodyLen, cowlingH),
    anthraciteMat
  );
  lowerCowling.position.y = canopyBaseY + 0.18;
  lowerCowling.castShadow = true;
  group.add(lowerCowling);

  const domeBaseY = canopyBaseY + 0.18 + cowlingH;
  const domeCylGeo = new THREE.CylinderGeometry(
    canopyRadius - 0.03,
    canopyRadius - 0.03,
    canopyBodyLen,
    24,
    1,
    true,
    0,
    Math.PI
  );
  domeCylGeo.rotateZ(Math.PI / 2);
  domeCylGeo.rotateY(Math.PI / 2);
  const domeCyl = new THREE.Mesh(domeCylGeo, smokedGlassMat);
  domeCyl.position.y = domeBaseY;
  domeCyl.scale.set(1, 0.54, 1);
  group.add(domeCyl);

  for (const sz of [-canopyBodyLen / 2, canopyBodyLen / 2]) {
    const phiStart = sz > 0 ? -Math.PI / 2 : Math.PI / 2;
    const domeEndGeo = new THREE.SphereGeometry(
      canopyRadius - 0.03,
      20,
      10,
      phiStart,
      Math.PI,
      0,
      Math.PI / 2
    );
    const domeEnd = new THREE.Mesh(domeEndGeo, smokedGlassMat);
    domeEnd.position.set(0, domeBaseY, sz);
    domeEnd.scale.set(1, 0.54, 1);
    group.add(domeEnd);
  }

  for (const sx of [-canopyRadius - 0.02, canopyRadius + 0.02]) {
    const sideTrim = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, canopyBodyLen), silverTrimMat);
    sideTrim.position.set(sx, domeBaseY, 0);
    group.add(sideTrim);
  }

  // Crisp Flat Framed Signage Plates (zero UV distortion or cutoff!)
  const signY = canopyBaseY + 0.18 + cowlingH * 0.5;
  const frontSignBoard = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.32, 0.14), anthraciteMat);
  frontSignBoard.position.set(0, signY, canopyBodyLen / 2 + canopyRadius + 0.06);
  const frontSignFace = new THREE.Mesh(new THREE.PlaneGeometry(5.3, 1.18), signageMat);
  frontSignFace.position.set(0, signY, canopyBodyLen / 2 + canopyRadius + 0.15);

  const backSignBoard = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.32, 0.14), anthraciteMat);
  backSignBoard.position.set(0, signY, -canopyBodyLen / 2 - canopyRadius - 0.06);
  const backSignFace = new THREE.Mesh(new THREE.PlaneGeometry(5.3, 1.18), signageMat);
  backSignFace.position.set(0, signY, -canopyBodyLen / 2 - canopyRadius - 0.15);
  backSignFace.rotation.y = Math.PI;

  const sideSignL = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.2), signageMat);
  sideSignL.position.set(-canopyRadius - 0.05, signY, 0);
  sideSignL.rotation.y = -Math.PI / 2;
  const sideSignR = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.2), signageMat);
  sideSignR.position.set(canopyRadius + 0.05, signY, 0);
  sideSignR.rotation.y = Math.PI / 2;
  group.add(frontSignBoard, frontSignFace, backSignBoard, backSignFace, sideSignL, sideSignR);

  // Cable Portal Roller Battery aligned to ±GONDOLA_HALF_SPAN
  const cableMouthZ = -signDir * (deckD / 2 + 0.4);
  const exitPortalCol = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.42, 5.4, 10),
    silverTrimMat
  );
  exitPortalCol.position.set(0, 2.7, cableMouthZ - signDir * 1.2);
  const exitCrossBeam = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.42, 0.55), silverTrimMat);
  exitCrossBeam.position.set(0, 5.35, cableMouthZ - signDir * 1.2);
  group.add(exitPortalCol, exitCrossBeam);
  for (const sx of [-GONDOLA_HALF_SPAN, GONDOLA_HALF_SPAN]) {
    for (let g = -2; g <= 2; g++) {
      const galet = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.22, 0.12, 10),
        anthraciteMat
      );
      galet.rotation.z = Math.PI / 2;
      galet.position.set(sx, 5.65, cableMouthZ - signDir * 1.2 + g * 0.48);
      group.add(galet);
    }
  }

  // 6. Operator Booth (positioned cleanly outside cabin clearance!) + Piste Map Board
  const boothZ = signDir * 5.2;
  const boothX = 6.9;
  const boothBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.9, 3.8), anthraciteMat);
  boothBase.position.set(boothX, deckH + 1.45, boothZ);
  boothBase.castShadow = true;
  const boothWin = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.5), mats.windowMat);
  boothWin.position.set(boothX - 1.32, deckH + 1.7, boothZ);
  boothWin.rotation.y = -Math.PI / 2;
  const boothRoof = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.22, 4.2), silverTrimMat);
  boothRoof.position.set(boothX, deckH + 2.98, boothZ);
  group.add(boothBase, boothWin, boothRoof);
  localColliders.push({
    lx: boothX,
    lz: boothZ,
    halfW: 1.4,
    halfD: 2.0,
    minY: deckH - 0.1,
    maxY: deckH + 3.2,
  });

  const mapX = -6.7;
  const mapZ = signDir * (deckD / 2 - 1.4);
  for (const px of [-0.95, 0.95]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.6, 8), silverTrimMat);
    leg.position.set(mapX + px, deckH + 1.3, mapZ);
    group.add(leg);
  }
  const mapBoard = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.1, 0.16), anthraciteMat);
  mapBoard.position.set(mapX, deckH + 1.9, mapZ);
  const mapFace = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 1.85), pisteMapMat);
  mapFace.position.set(mapX, deckH + 1.9, mapZ + signDir * 0.09);
  if (isTop) mapFace.rotation.y = Math.PI;
  group.add(mapBoard, mapFace);
  localColliders.push({
    lx: mapX,
    lz: mapZ,
    halfW: 1.25,
    halfD: 0.35,
    minY: deckH - 0.1,
    maxY: deckH + 3.0,
  });

  return {
    group,
    bullwheel,
    localColliders,
    walkableSpec: {
      deckMinX: -deckW / 2,
      deckMaxX: deckW / 2,
      deckMinZ: -deckD / 2,
      deckMaxZ: deckD / 2,
      deckHeight: deckH,
      rampMinX: -rampW / 2,
      rampMaxX: rampW / 2,
      rampStartZ: signDir * (deckD / 2),
      rampEndZ: signDir * (deckD / 2 + rampLen),
    },
  };
}

// Grand Alpine Chairlift Terminal (Matches user Image 2: Red/White Interlocking Conveyor Carpet, Left Pylon Support, Right Timber Chalet, Clean Non-Bugged Roof!)
export function createImposingLiftStation(
  isTop: boolean,
  mats: SharedMaterials,
  textures: ProceduralTextures
): LiftStationResult {
  const group = new THREE.Group();
  const localColliders: LocalStationCollider[] = [];

  const deckW = 16.8;
  const deckD = 18.8;
  const deckH = 0.85;
  const rampW = 7.8;
  const rampLen = 8.8;
  const signDir = isTop ? -1 : 1;

  const rubberMat = new THREE.MeshStandardMaterial({
    color: 0x242c37,
    roughness: 0.9,
    metalness: 0.08,
  });
  const carpetMat = new THREE.MeshStandardMaterial({
    map: textures.loadingCarpetRed,
    roughness: 0.72,
    metalness: 0.05,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  // 1. Stone platform + rubberized boarding deck + accessible ramp
  const deck = new THREE.Mesh(new THREE.BoxGeometry(deckW, 2.1, deckD), mats.stoneMat);
  deck.position.y = deckH - 1.05;
  deck.receiveShadow = true;
  deck.castShadow = true;
  group.add(deck);

  const deckTop = new THREE.Mesh(new THREE.BoxGeometry(deckW - 0.5, 0.1, deckD - 0.5), rubberMat);
  deckTop.position.y = deckH - 0.04;
  deckTop.receiveShadow = true;
  group.add(deckTop);

  // Red & White Interlocking Conveyor Carpet on the Boarding/Exit Lane (aligned with ascending chairs at lx = -3.0!)
  const carpetLaneX = -CHAIRLIFT_HALF_SPAN;
  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 11.4), carpetMat);
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.set(carpetLaneX, deckH + 0.025, signDir * 2.8);
  carpet.receiveShadow = true;
  group.add(carpet);

  // Black rubber anti-slip aprons flanking the red conveyor carpet (as seen in Image 2!)
  for (const bx of [carpetLaneX - 2.05, carpetLaneX + 2.05]) {
    const blackSideMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.95 });
    const apron = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 11.4), blackSideMat);
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(bx, deckH + 0.02, signDir * 2.8);
    group.add(apron);
  }

  const ramp = createAccessRampMesh(
    rampW,
    rampLen,
    deckH,
    rubberMat,
    mats.stoneMat,
    mats.steelMat
  );
  if (isTop) {
    ramp.position.set(0, 0, -deckD / 2);
    ramp.rotation.y = Math.PI;
  } else {
    ramp.position.set(0, 0, deckD / 2);
  }
  group.add(ramp);

  // Under-deck retaining walls
  localColliders.push(
    { lx: -deckW / 2 + 0.3, lz: 0, halfW: 0.4, halfD: deckD / 2, minY: -0.6, maxY: deckH - 0.05 },
    { lx: deckW / 2 - 0.3, lz: 0, halfW: 0.4, halfD: deckD / 2, minY: -0.6, maxY: deckH - 0.05 },
    {
      lx: 0,
      lz: -signDir * (deckD / 2 - 0.3),
      halfW: deckW / 2,
      halfD: 0.4,
      minY: -0.6,
      maxY: deckH - 0.05,
    },
    {
      lx: -6.2,
      lz: signDir * (deckD / 2 - 0.3),
      halfW: 2.2,
      halfD: 0.4,
      minY: -0.6,
      maxY: deckH - 0.05,
    },
    {
      lx: 6.2,
      lz: signDir * (deckD / 2 - 0.3),
      halfW: 2.2,
      halfD: 0.4,
      minY: -0.6,
      maxY: deckH - 0.05,
    }
  );

  // 2. Cream Concrete Main Pylon Support & Timber Lift Attendant Chalet (matching Image 2!)
  const mainPylon = new THREE.Mesh(new THREE.BoxGeometry(1.4, 5.2, 2.2), mats.plasterCreamMat);
  mainPylon.position.set(-5.8, deckH + 2.5, 0);
  mainPylon.castShadow = true;
  group.add(mainPylon);
  localColliders.push({
    lx: -5.8,
    lz: 0,
    halfW: 0.85,
    halfD: 1.25,
    minY: deckH - 0.1,
    maxY: deckH + 5.2,
  });

  // Overhead horizontal cantilever beam supporting the bullwheel from the side pylon (zero central post obstruction!)
  const cantileverBeam = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.55, 1.3), mats.steelMat);
  cantileverBeam.position.set(-2.5, 5.45, 0);
  cantileverBeam.castShadow = true;
  group.add(cantileverBeam);

  // Cozy Timber Attendant Chalet on the right side (as in Image 2)
  const chaletX = 6.2;
  const chaletZ = signDir * 3.2;
  const opChalet = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.9, 4.2), mats.interiorWoodMat);
  opChalet.position.set(chaletX, deckH + 1.45, chaletZ);
  opChalet.castShadow = true;
  const opWin = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.35), mats.windowMat);
  opWin.position.set(chaletX - 1.62, deckH + 1.75, chaletZ);
  opWin.rotation.y = -Math.PI / 2;
  const opRoof = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.25, 4.8), mats.snowRoofMat);
  opRoof.position.set(chaletX, deckH + 2.98, chaletZ);
  group.add(opChalet, opWin, opRoof);
  localColliders.push({
    lx: chaletX,
    lz: chaletZ,
    halfW: 1.7,
    halfD: 2.2,
    minY: deckH - 0.1,
    maxY: deckH + 3.2,
  });

  // Outer perimeter portal columns outside chair sweep (|x| = 7.4 >> CHAIRLIFT_HALF_SPAN + 1.6)
  for (const [px, pz] of [
    [-7.4, -7.2],
    [7.4, -7.2],
    [-7.4, 7.2],
    [7.4, 7.2],
  ] as const) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.65, 6.2, 0.65), mats.darkTimberMat);
    col.position.set(px, deckH + 3.1, pz);
    col.castShadow = true;
    group.add(col);
    localColliders.push({
      lx: px,
      lz: pz,
      halfW: 0.45,
      halfD: 0.45,
      minY: deckH - 0.2,
      maxY: deckH + 6.0,
    });
  }

  // Full Perimeter & Ramp Safety Railings (solid colliders preventing any pass-through!)
  const sideRailL = createRailingSegment(deckD - 0.8, Math.PI / 2, mats.steelMat);
  sideRailL.position.set(-deckW / 2 + 0.25, deckH, 0);
  const sideRailR = createRailingSegment(deckD - 0.8, Math.PI / 2, mats.steelMat);
  sideRailR.position.set(deckW / 2 - 0.25, deckH, 0);
  group.add(sideRailL, sideRailR);

  for (const sx of [-6.15, 6.15]) {
    const fRail = createRailingSegment(4.2, 0, mats.steelMat);
    fRail.position.set(sx, deckH, signDir * (deckD / 2 - 0.25));
    const rRail = createRailingSegment(4.2, 0, mats.steelMat);
    rRail.position.set(sx, deckH, -signDir * (deckD / 2 - 0.25));
    group.add(fRail, rRail);
    localColliders.push(
      {
        lx: sx,
        lz: signDir * (deckD / 2 - 0.25),
        halfW: 2.15,
        halfD: 0.55,
        minY: -0.9,
        maxY: deckH + 2.6,
      },
      {
        lx: sx,
        lz: -signDir * (deckD / 2 - 0.25),
        halfW: 2.15,
        halfD: 0.55,
        minY: -0.9,
        maxY: deckH + 2.6,
      }
    );
  }
  const midRearRail = createRailingSegment(2.0, 0, mats.steelMat);
  midRearRail.position.set(0, deckH, -signDir * (deckD / 2 - 0.25));
  group.add(midRearRail);

  localColliders.push(
    { lx: -deckW / 2 + 0.25, lz: 0, halfW: 0.55, halfD: deckD / 2, minY: -0.9, maxY: deckH + 2.6 },
    { lx: deckW / 2 - 0.25, lz: 0, halfW: 0.55, halfD: deckD / 2, minY: -0.9, maxY: deckH + 2.6 },
    { lx: 0, lz: -signDir * (deckD / 2 - 0.25), halfW: 1.05, halfD: 0.55, minY: -0.9, maxY: deckH + 2.6 },
    // Access ramp side handrail colliders
    {
      lx: -rampW / 2 + 0.12,
      lz: signDir * (deckD / 2 + rampLen / 2),
      halfW: 0.48,
      halfD: rampLen / 2,
      minY: -0.9,
      maxY: deckH + 2.5,
    },
    {
      lx: rampW / 2 - 0.12,
      lz: signDir * (deckD / 2 + rampLen / 2),
      halfW: 0.48,
      halfD: rampLen / 2,
      minY: -0.9,
      maxY: deckH + 2.5,
    }
  );

  // 3. Clean Non-Bugged Sloped Terminal Roof (distinct Y separation between slate & snow layers — ZERO Z-fighting!)
  const roofW = 17.6;
  const roofL = 19.6;
  const roofBaseY = 7.05;
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-roofW / 2, 0);
  roofShape.lineTo(0, 2.2);
  roofShape.lineTo(roofW / 2, 0);
  roofShape.lineTo(roofW / 2 - 0.25, -0.28);
  roofShape.lineTo(0, 1.85);
  roofShape.lineTo(-roofW / 2 + 0.25, -0.28);
  roofShape.closePath();

  const slateGeo = new THREE.ExtrudeGeometry(roofShape, { depth: roofL, bevelEnabled: false });
  slateGeo.translate(0, 0, -roofL / 2);
  const roofSlate = new THREE.Mesh(slateGeo, mats.roofSlateMat);
  roofSlate.position.y = roofBaseY;
  roofSlate.castShadow = true;
  group.add(roofSlate);

  const snowCap = new THREE.Mesh(slateGeo, mats.snowRoofMat);
  snowCap.position.y = roofBaseY + 0.26;
  snowCap.scale.set(1.015, 1.0, 1.01);
  group.add(snowCap);

  // Illuminated Boarding Header Lights
  for (let i = -3; i <= 3; i++) {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), mats.lampGlowMat);
    lamp.position.set(i * 2.1, 6.72, signDir * (roofL / 2 - 0.3));
    group.add(lamp);
  }

  // Rotating Steel Bullwheel (radius = CHAIRLIFT_HALF_SPAN = 3.0m)
  const bullwheel = new THREE.Mesh(
    new THREE.CylinderGeometry(CHAIRLIFT_HALF_SPAN, CHAIRLIFT_HALF_SPAN, 0.42, 28),
    mats.steelMat
  );
  bullwheel.position.set(0, 4.75, 0);
  group.add(bullwheel);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.9, 12), mats.goldMat);
  hub.position.set(0, 4.75, 0);
  group.add(hub);

  return {
    group,
    bullwheel,
    localColliders,
    walkableSpec: {
      deckMinX: -deckW / 2,
      deckMaxX: deckW / 2,
      deckMinZ: -deckD / 2,
      deckMaxZ: deckD / 2,
      deckHeight: deckH,
      rampMinX: -rampW / 2,
      rampMaxX: rampW / 2,
      rampStartZ: signDir * (deckD / 2),
      rampEndZ: signDir * (deckD / 2 + rampLen),
    },
  };
}

// Tall Imposing Twin-Leg Truss Ski Lift Pylon with EXACT cableY height & exact ±halfSpan roller batteries!
export function createImposingLiftTower(
  cableHeightAboveGround: number,
  halfSpan: number,
  mats: SharedMaterials
): THREE.Group {
  const group = new THREE.Group();

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.8, 2.8), mats.stoneMat);
  plinth.position.y = 0.5;
  group.add(plinth);

  const legTopY = Math.max(4.0, cableHeightAboveGround - 0.45);
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.56, legTopY + 0.5, 8),
      mats.steelMat
    );
    leg.position.set(side * 0.72, legTopY / 2 + 0.25, 0);
    leg.rotation.z = side * 0.075;
    leg.castShadow = true;
    group.add(leg);
  }

  for (const frac of [0.35, 0.68]) {
    const brace = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.26, 0.35), mats.steelMat);
    brace.position.y = legTopY * frac + 0.4;
    group.add(brace);
  }

  // Cross-Arm & Dual Roller Batteries aligned to exact cableHeightAboveGround!
  const crossArm = new THREE.Mesh(
    new THREE.BoxGeometry(halfSpan * 2 + 1.4, 0.5, 0.7),
    mats.steelMat
  );
  crossArm.position.y = cableHeightAboveGround - 0.35;
  crossArm.castShadow = true;
  group.add(crossArm);

  for (const sx of [-halfSpan, halfSpan]) {
    const battery = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 2.4), mats.darkTimberMat);
    battery.position.set(sx, cableHeightAboveGround - 0.02, 0);
    group.add(battery);

    for (let r = -2; r <= 2; r++) {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.1, 8),
        mats.steelMat
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(sx, cableHeightAboveGround + 0.05, r * 0.48);
      group.add(wheel);
    }
  }

  return group;
}

// High-Detail Panoramic Modern Alpine Gondola Cabin (Interior matches Photo 4: Brushed Aluminum Pillars, Charcoal Benches, Dark Diamond-Plate Floor, Overhead Notice!)
export function createGondolaCabin(mats: SharedMaterials): THREE.Group {
  const group = new THREE.Group();

  const cabinDarkMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.34,
    metalness: 0.72,
  });
  const cabinSilverMat = new THREE.MeshStandardMaterial({
    color: 0xdbe2ea,
    roughness: 0.26,
    metalness: 0.86,
  });
  const brushedAlumMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.36,
    metalness: 0.78,
  });
  const benchCharcoalMat = new THREE.MeshStandardMaterial({
    color: 0x2d333d,
    roughness: 0.88,
    metalness: 0.04,
  });
  const floorDiamondMat = new THREE.MeshStandardMaterial({
    color: 0x1f242c,
    roughness: 0.84,
    metalness: 0.32,
  });

  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.52), cabinSilverMat);
  const gripRoller = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.42, 10), cabinDarkMat);
  gripRoller.rotation.z = Math.PI / 2;
  gripRoller.position.y = 0.06;
  group.add(grip, gripRoller);

  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.1, 0),
    new THREE.Vector3(0.42, -0.58, 0),
    new THREE.Vector3(0.44, -1.12, 0),
    new THREE.Vector3(0.0, -1.56, 0),
  ]);
  const armGeo = new THREE.TubeGeometry(armCurve, 16, 0.075, 8, false);
  const armMesh = new THREE.Mesh(armGeo, cabinSilverMat);
  armMesh.castShadow = true;
  group.add(armMesh);

  const cabinTopY = -1.56;
  const cabinH = 2.34;
  const cabinW = 2.52;
  const cabinD = 2.42;
  const cabinBottomY = cabinTopY - cabinH;

  const chamfer = 0.34;
  const makeOctShape = (w: number, d: number): THREE.Shape => {
    const hw = w / 2;
    const hd = d / 2;
    const s = new THREE.Shape();
    s.moveTo(-hw + chamfer, -hd);
    s.lineTo(hw - chamfer, -hd);
    s.lineTo(hw, -hd + chamfer);
    s.lineTo(hw, hd - chamfer);
    s.lineTo(hw - chamfer, hd);
    s.lineTo(-hw + chamfer, hd);
    s.lineTo(-hw, hd - chamfer);
    s.lineTo(-hw, -hd + chamfer);
    s.closePath();
    return s;
  };

  const roofGeo = new THREE.ExtrudeGeometry(makeOctShape(cabinW + 0.14, cabinD + 0.14), {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  roofGeo.rotateX(-Math.PI / 2);
  const roof = new THREE.Mesh(roofGeo, cabinDarkMat);
  roof.position.y = cabinTopY - 0.04;
  roof.castShadow = true;
  group.add(roof);

  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(cabinW * 0.72, 0.12, cabinD * 0.72), cabinSilverMat);
  roofCap.position.y = cabinTopY + 0.18;
  const roofSnow = new THREE.Mesh(new THREE.BoxGeometry(cabinW * 0.68, 0.09, cabinD * 0.68), mats.snowRoofMat);
  roofSnow.position.y = cabinTopY + 0.27;
  const cabinLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 12), mats.lampGlowMat);
  cabinLamp.position.set(0, cabinTopY - 0.06, 0);
  group.add(roofCap, roofSnow, cabinLamp);

  const chassisGeo = new THREE.ExtrudeGeometry(makeOctShape(cabinW, cabinD), {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  chassisGeo.rotateX(-Math.PI / 2);
  const chassis = new THREE.Mesh(chassisGeo, cabinDarkMat);
  chassis.position.y = cabinBottomY;
  chassis.castShadow = true;
  group.add(chassis);

  // Dark Diamond-Plate Non-Slip Cabin Floor (Photo 4)
  const floorPlate = new THREE.Mesh(
    new THREE.BoxGeometry(cabinW - 0.42, 0.06, cabinD - 0.42),
    floorDiamondMat
  );
  floorPlate.position.y = cabinBottomY + 0.18;
  group.add(floorPlate);

  // Exterior red waist panels + brushed aluminum interior waist backing
  const lowerH = 0.74;
  const wallT = 0.06;
  const straightW = cabinW - chamfer * 2;
  const straightD = cabinD - chamfer * 2;

  const lowerFront = new THREE.Mesh(new THREE.BoxGeometry(straightW, lowerH, wallT), mats.festiveRedMat);
  lowerFront.position.set(0, cabinBottomY + lowerH / 2 + 0.14, cabinD / 2 - wallT / 2);
  const lowerBack = new THREE.Mesh(new THREE.BoxGeometry(straightW, lowerH, wallT), mats.festiveRedMat);
  lowerBack.position.set(0, cabinBottomY + lowerH / 2 + 0.14, -cabinD / 2 + wallT / 2);
  const lowerLeft = new THREE.Mesh(new THREE.BoxGeometry(wallT, lowerH, straightD), mats.festiveRedMat);
  lowerLeft.position.set(-cabinW / 2 + wallT / 2, cabinBottomY + lowerH / 2 + 0.14, 0);
  const lowerRight = new THREE.Mesh(new THREE.BoxGeometry(wallT, lowerH, straightD), mats.festiveRedMat);
  lowerRight.position.set(cabinW / 2 - wallT / 2, cabinBottomY + lowerH / 2 + 0.14, 0);
  group.add(lowerFront, lowerBack, lowerLeft, lowerRight);

  // Brushed aluminum interior lower kick-panels
  const innerFront = new THREE.Mesh(new THREE.BoxGeometry(straightW - 0.06, lowerH - 0.04, 0.03), brushedAlumMat);
  innerFront.position.set(0, cabinBottomY + lowerH / 2 + 0.14, cabinD / 2 - wallT - 0.015);
  const innerBack = new THREE.Mesh(new THREE.BoxGeometry(straightW - 0.06, lowerH - 0.04, 0.03), brushedAlumMat);
  innerBack.position.set(0, cabinBottomY + lowerH / 2 + 0.14, -cabinD / 2 + wallT + 0.015);
  const innerLeft = new THREE.Mesh(new THREE.BoxGeometry(0.03, lowerH - 0.04, straightD - 0.06), brushedAlumMat);
  innerLeft.position.set(-cabinW / 2 + wallT + 0.015, cabinBottomY + lowerH / 2 + 0.14, 0);
  const innerRight = new THREE.Mesh(new THREE.BoxGeometry(0.03, lowerH - 0.04, straightD - 0.06), brushedAlumMat);
  innerRight.position.set(cabinW / 2 - wallT - 0.015, cabinBottomY + lowerH / 2 + 0.14, 0);
  group.add(innerFront, innerBack, innerLeft, innerRight);

  const cornerOffsets: Array<[number, number, number]> = [
    [-cabinW / 2 + chamfer * 0.5, cabinD / 2 - chamfer * 0.5, -Math.PI / 4],
    [cabinW / 2 - chamfer * 0.5, cabinD / 2 - chamfer * 0.5, Math.PI / 4],
    [-cabinW / 2 + chamfer * 0.5, -cabinD / 2 + chamfer * 0.5, Math.PI / 4],
    [cabinW / 2 - chamfer * 0.5, -cabinD / 2 + chamfer * 0.5, -Math.PI / 4],
  ];
  const cornerPanelW = Math.hypot(chamfer, chamfer);
  for (const [cx, cz, ry] of cornerOffsets) {
    const cPanel = new THREE.Mesh(new THREE.BoxGeometry(cornerPanelW, lowerH, wallT), brushedAlumMat);
    cPanel.position.set(cx, cabinBottomY + lowerH / 2 + 0.14, cz);
    cPanel.rotation.y = ry;
    group.add(cPanel);
  }

  // Brushed aluminum vertical window pillars (Photo 4)
  for (const sx of [-cabinW / 2 + chamfer, cabinW / 2 - chamfer]) {
    for (const sz of [-cabinD / 2 + 0.06, cabinD / 2 - 0.06]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, cabinH, 0.1), brushedAlumMat);
      m.position.set(sx, cabinTopY - cabinH / 2, sz);
      m.castShadow = true;
      group.add(m);
    }
  }
  for (const sx of [-cabinW / 2 + 0.06, cabinW / 2 - 0.06]) {
    for (const sz of [-cabinD / 2 + chamfer, cabinD / 2 - chamfer]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, cabinH, 0.1), brushedAlumMat);
      m.position.set(sx, cabinTopY - cabinH / 2, sz);
      m.castShadow = true;
      group.add(m);
    }
  }

  // Exterior ski quivers
  for (const sx of [-cabinW / 2 - 0.12, cabinW / 2 + 0.12]) {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.85, 0.65), cabinSilverMat);
    rack.position.set(sx, cabinBottomY + 0.56, 0);
    group.add(rack);
  }

  // Charcoal/Dark-Grey Side Padded Benches + Thin Backrests + Brushed Aluminum Under-Frame (Photo 4!)
  for (const zSign of [-1, 1]) {
    const seat = new THREE.Mesh(
      new THREE.BoxGeometry(cabinW - 0.7, 0.12, 0.44),
      benchCharcoalMat
    );
    seat.position.set(0, cabinBottomY + 0.58, zSign * (cabinD / 2 - 0.34));
    const endTrimL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.44, 8), brushedAlumMat);
    endTrimL.rotation.x = Math.PI / 2;
    endTrimL.position.set(-(cabinW - 0.7) / 2, cabinBottomY + 0.58, zSign * (cabinD / 2 - 0.34));
    const endTrimR = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.44, 8), brushedAlumMat);
    endTrimR.rotation.x = Math.PI / 2;
    endTrimR.position.set((cabinW - 0.7) / 2, cabinBottomY + 0.58, zSign * (cabinD / 2 - 0.34));
    const backrest = new THREE.Mesh(
      new THREE.BoxGeometry(cabinW - 0.74, 0.24, 0.09),
      benchCharcoalMat
    );
    backrest.position.set(0, cabinBottomY + 0.88, zSign * (cabinD / 2 - 0.15));
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 6), brushedAlumMat);
    legL.position.set(-(cabinW - 1.0) / 2, cabinBottomY + 0.36, zSign * (cabinD / 2 - 0.45));
    const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 6), brushedAlumMat);
    legR.position.set((cabinW - 1.0) / 2, cabinBottomY + 0.36, zSign * (cabinD / 2 - 0.45));
    group.add(seat, endTrimL, endTrimR, backrest, legL, legR);
  }

  // White/Blue Safety Notice Placard mounted over panoramic end windows (Photo 4)
  const noticeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  const noticeAccentMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.4 });
  for (const sz of [-cabinD / 2 + 0.14, cabinD / 2 - 0.14]) {
    const placard = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.11, 0.02), noticeMat);
    placard.position.set(0, cabinTopY - 0.14, sz);
    const blueBox = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, 0.025), noticeAccentMat);
    blueBox.position.set(0.14, cabinTopY - 0.14, sz);
    group.add(placard, blueBox);
  }

  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    roughness: 0.08,
    metalness: 0.15,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const glassH = cabinH - lowerH - 0.24;
  const glassY = cabinBottomY + lowerH + 0.14 + glassH / 2;

  const glassFB = new THREE.PlaneGeometry(straightW - 0.08, glassH);
  const gFront = new THREE.Mesh(glassFB, glassMat);
  gFront.position.set(0, glassY, cabinD / 2 - 0.04);
  gFront.renderOrder = 2;
  const gBack = new THREE.Mesh(glassFB, glassMat);
  gBack.position.set(0, glassY, -cabinD / 2 + 0.04);
  gBack.renderOrder = 2;

  const glassLR = new THREE.PlaneGeometry(straightD - 0.08, glassH);
  const gLeft = new THREE.Mesh(glassLR, glassMat);
  gLeft.position.set(-cabinW / 2 + 0.04, glassY, 0);
  gLeft.rotation.y = Math.PI / 2;
  gLeft.renderOrder = 2;
  const gRight = new THREE.Mesh(glassLR, glassMat);
  gRight.position.set(cabinW / 2 - 0.04, glassY, 0);
  gRight.rotation.y = Math.PI / 2;
  gRight.renderOrder = 2;
  group.add(gFront, gBack, gLeft, gRight);

  return group;
}

// Authentic Ski-Station 4-Seater Open Resort Chairlift
export function createImposingLiftChair(mats: SharedMaterials): THREE.Group {
  const group = new THREE.Group();

  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.34, 0.45), mats.steelMat);
  group.add(grip);

  const hangerVert = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.0, 8), mats.steelMat);
  hangerVert.position.set(0, -1.5, -0.25);
  group.add(hangerVert);

  const seatMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    roughness: 0.65,
    metalness: 0.12,
  });
  const padMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.85,
  });

  const seatFrame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 0.95), mats.steelMat);
  seatFrame.position.set(0, -3.05, 0.15);
  seatFrame.castShadow = true;
  const seatPad = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.14, 0.82), padMat);
  seatPad.position.set(0, -2.93, 0.18);
  group.add(seatFrame, seatPad);

  const backFrame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.15, 0.14), seatMat);
  backFrame.position.set(0, -2.42, -0.28);
  backFrame.castShadow = true;
  group.add(backFrame);

  for (const sx of [-1.55, 1.55]) {
    const hoopArm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 6), mats.steelMat);
    hoopArm.position.set(sx, -2.35, -0.15);
    group.add(hoopArm);
  }
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.1, 0.1), mats.steelMat);
  topBar.position.set(0, -1.68, -0.15);
  group.add(topBar);

  const safetyBar = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.07, 0.07), mats.steelMat);
  safetyBar.position.set(0, -2.35, 0.56);
  group.add(safetyBar);

  for (const fx of [-1.1, -0.35, 0.35, 1.1]) {
    const drop = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.15, 6), mats.steelMat);
    drop.position.set(fx, -2.92, 0.56);
    const footPad = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.2), mats.steelMat);
    footPad.position.set(fx, -3.48, 0.52);
    group.add(drop, footPad);
  }

  return group;
}

export function createVillageLamp(mats: SharedMaterials): THREE.Group {
  const group = new THREE.Group();
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 4.4, 8), mats.steelMat);
  post.position.y = 2.2;
  post.castShadow = true;
  group.add(post);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.1, 0.1), mats.steelMat);
  arm.position.set(0.32, 4.3, 0);
  group.add(arm);

  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 10), mats.lampGlowMat);
  globe.position.set(0.65, 4.1, 0);
  group.add(globe);

  return group;
}

export function createSlalomArch(labelColor: number, mats: SharedMaterials): THREE.Group {
  const group = new THREE.Group();
  const postMat = new THREE.MeshStandardMaterial({
    color: labelColor,
    roughness: 0.4,
    metalness: 0.25,
  });

  const leftPost = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 7.0, 10), postMat);
  leftPost.position.set(-7.5, 2.7, 0);
  leftPost.castShadow = true;

  const rightPost = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 7.0, 10), postMat);
  rightPost.position.set(7.5, 2.7, 0);
  rightPost.castShadow = true;

  const banner = new THREE.Mesh(new THREE.BoxGeometry(15.6, 1.45, 0.45), postMat);
  banner.position.set(0, 6.1, 0);
  banner.castShadow = true;

  const trim = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.35, 0.52), mats.snowRoofMat);
  trim.position.set(0, 6.9, 0);

  group.add(leftPost, rightPost, banner, trim);
  return group;
}

export function createSlalomGate(color: 'red' | 'blue'): THREE.Group {
  const group = new THREE.Group();
  const hex = color === 'red' ? 0xdc2626 : 0x2563eb;
  const poleMat = new THREE.MeshStandardMaterial({
    color: hex,
    roughness: 0.35,
    metalness: 0.15,
  });
  const flagMat = new THREE.MeshStandardMaterial({
    color: hex,
    emissive: new THREE.Color(hex),
    emissiveIntensity: 0.22,
    roughness: 0.65,
    side: THREE.DoubleSide,
  });

  for (const sx of [-4.2, 4.2]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.4, 8), poleMat);
    pole.position.set(sx, 1.1, 0);
    pole.castShadow = true;
    group.add(pole);
  }

  const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.9), flagMat);
  flag.position.set(3.15, 2.25, 0);
  group.add(flag);

  return group;
}

export function createCollectibleBadge(mats: SharedMaterials): THREE.Group {
  const group = new THREE.Group();

  const medallion = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.18, 18), mats.goldMat);
  medallion.rotation.x = Math.PI / 2;
  group.add(medallion);

  const innerStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), mats.lampGlowMat);
  group.add(innerStar);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.18, 0.06, 8, 24),
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.6,
    })
  );
  group.add(ring);

  return group;
}

export function createSledGateBeacon(color: 'red' | 'blue', mats: SharedMaterials): THREE.Group {
  const group = new THREE.Group();
  const hex = color === 'red' ? 0xea580c : 0x0284c7;
  const beaconMat = new THREE.MeshStandardMaterial({
    color: hex,
    roughness: 0.38,
    metalness: 0.2,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: new THREE.Color(hex),
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });

  for (const sx of [-6.8, 6.8]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.7, 8), mats.timberMat);
    post.position.set(sx, 1.35, 0);
    post.castShadow = true;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), glowMat);
    cap.position.set(sx, 2.75, 0);
    const banner = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 0.08), beaconMat);
    banner.position.set(sx > 0 ? sx - 0.55 : sx + 0.55, 2.25, 0);
    group.add(post, cap, banner);
  }

  return group;
}

// Grand Téléphérique Aiguille Blanche Terminal Station (glacier bottom -> 2 890m summit)
export function createTelepheriqueStation(
  isTop: boolean,
  mats: SharedMaterials,
  textures: ProceduralTextures
): LiftStationResult {
  const group = new THREE.Group();
  const localColliders: LocalStationCollider[] = [];

  const deckW = 19.6;
  const deckD = 20.0;
  const deckH = 0.85;
  const rampW = 9.0;
  const rampLen = 8.4;
  const signDir = isTop ? 1 : -1;

  const darkConcreteMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.82 });
  const navySteelMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.36,
    metalness: 0.72,
  });
  const signMat = new THREE.MeshStandardMaterial({
    map: textures.telepheriqueSign,
    emissiveMap: textures.telepheriqueSign,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.35,
    roughness: 0.38,
  });

  // Stone foundation & concrete boarding bay
  const baseBlock = new THREE.Mesh(new THREE.BoxGeometry(deckW, 2.2, deckD), mats.stoneMat);
  baseBlock.position.y = deckH - 1.1;
  baseBlock.receiveShadow = true;
  group.add(baseBlock);

  const deckTop = new THREE.Mesh(new THREE.BoxGeometry(deckW - 0.5, 0.14, deckD - 0.5), darkConcreteMat);
  deckTop.position.y = deckH - 0.04;
  deckTop.receiveShadow = true;
  group.add(deckTop);

  // Access ramp
  const rampLenDiag = Math.hypot(rampLen, deckH + 0.15);
  const rampSlope = Math.atan2(deckH + 0.15, rampLen);
  const rampMesh = new THREE.Mesh(new THREE.BoxGeometry(rampW, 0.24, rampLenDiag), darkConcreteMat);
  rampMesh.position.set(0, deckH / 2 - 0.08, signDir * (deckD / 2 + rampLen / 2));
  rampMesh.rotation.x = signDir * rampSlope;
  rampMesh.receiveShadow = true;
  group.add(rampMesh);

  // Heavy Overhead Steel Cantilever Archway supporting dual track cables at y = 7.6m
  for (const sx of [-deckW / 2 + 0.85, deckW / 2 - 0.85]) {
    for (const sz of [-deckD / 2 + 1.4, deckD / 2 - 1.4]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.75, 7.8, 0.75), navySteelMat);
      col.position.set(sx, 3.9, sz);
      col.castShadow = true;
      group.add(col);
      localColliders.push({ lx: sx, lz: sz, halfW: 0.5, halfD: 0.5, minY: -0.5, maxY: 7.5 });
    }
    const sideBeam = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, deckD), navySteelMat);
    sideBeam.position.set(sx, 7.8, 0);
    group.add(sideBeam);
  }

  const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(deckW + 0.8, 0.36, deckD + 0.6), navySteelMat);
  roofSlab.position.y = 8.25;
  roofSlab.castShadow = true;
  const roofSnow = new THREE.Mesh(new THREE.BoxGeometry(deckW + 0.6, 0.18, deckD + 0.4), mats.snowRoofMat);
  roofSnow.position.y = 8.52;
  const frontRedTrim = new THREE.Mesh(new THREE.BoxGeometry(deckW + 0.84, 0.48, 0.35), mats.festiveRedMat);
  frontRedTrim.position.set(0, 8.05, signDir * (deckD / 2 + 0.2));
  group.add(roofSlab, roofSnow, frontRedTrim);

  // Crisp Station Banner
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.55), signMat);
  signFace.position.set(0, 6.85, signDir * (deckD / 2 + 0.24));
  if (signDir < 0) signFace.rotation.y = Math.PI;
  const signBack = new THREE.Mesh(new THREE.BoxGeometry(7.5, 1.7, 0.18), navySteelMat);
  signBack.position.set(0, 6.85, signDir * (deckD / 2 + 0.12));
  group.add(signBack, signFace);

  // Dual Bullwheel & Cable Portal
  const bullwheel = new THREE.Mesh(
    new THREE.CylinderGeometry(TELEPHERIQUE_HALF_SPAN, TELEPHERIQUE_HALF_SPAN, 0.42, 28),
    navySteelMat
  );
  bullwheel.position.set(0, 7.6, -signDir * 4.2);
  group.add(bullwheel);

  // Side safety guardrails + operator cabin
  for (const sx of [-deckW / 2 + 0.35, deckW / 2 - 0.35]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.05, deckD - 1.2), mats.steelMat);
    rail.position.set(sx, deckH + 0.52, 0);
    group.add(rail);
    localColliders.push({ lx: sx, lz: 0, halfW: 0.35, halfD: deckD / 2, minY: -0.5, maxY: deckH + 2.4 });
  }

  return {
    group,
    bullwheel,
    localColliders,
    walkableSpec: {
      deckMinX: -deckW / 2,
      deckMaxX: deckW / 2,
      deckMinZ: -deckD / 2,
      deckMaxZ: deckD / 2,
      deckHeight: deckH,
      rampMinX: -rampW / 2,
      rampMaxX: rampW / 2,
      rampStartZ: signDir * (deckD / 2),
      rampEndZ: signDir * (deckD / 2 + rampLen),
    },
  };
}

// Grand Téléphérique Aiguille Blanche Cabin (Exterior matches Photo 3: Dual Cable Chariot + Suspente Ladder + Navy/Red Cabin; Interior matches Photos 1 & 2: Heather-Grey & Black Benches, Ski-Slot Floor Strip, Perforated Transom Grille)
export function createTelepheriqueCabin(mats: SharedMaterials): THREE.Group {
  const group = new THREE.Group();

  const navyMat = new THREE.MeshStandardMaterial({ color: 0x121926, roughness: 0.36, metalness: 0.55 });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.42, metalness: 0.25 });
  const steelDarkMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.45, metalness: 0.78 });
  const brushedSilverMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.32, metalness: 0.85 });
  const heatherGreyMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.9 });
  const blackPadMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.78 });
  const floorSpeckleMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.82 });

  // 1. 8-Wheel Chariot Trolley riding along overhead Câble Porteur & Câble Tracteur (Photo 3!)
  const chariotBar = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.32, 3.6), steelDarkMat);
  chariotBar.position.set(0, 0.14, 0);
  group.add(chariotBar);
  for (let w = 0; w < 8; w++) {
    const wz = THREE.MathUtils.lerp(-1.55, 1.55, w / 7);
    const sheave = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 12), steelDarkMat);
    sheave.rotation.z = Math.PI / 2;
    sheave.position.set(0, 0.22, wz);
    group.add(sheave);
  }

  // 2. Tall Vertical Suspente Arm + Maintenance Ladder Rungs (Photo 3!)
  const suspenteLen = 3.2;
  const suspente = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.22, suspenteLen, 12), steelDarkMat);
  suspente.position.set(0, -suspenteLen / 2, 0);
  suspente.castShadow = true;
  group.add(suspente);
  for (const lz of [-0.26, 0.26]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, suspenteLen - 0.3, 6), steelDarkMat);
    rail.position.set(0.24, -suspenteLen / 2, lz);
    group.add(rail);
  }
  for (let r = 0; r < 8; r++) {
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.52, 6), steelDarkMat);
    rung.rotation.x = Math.PI / 2;
    rung.position.set(0.24, -0.35 - r * 0.36, 0);
    group.add(rung);
  }
  const yoke = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.22, 1.6), steelDarkMat);
  yoke.position.set(0, -suspenteLen, 0);
  group.add(yoke);

  // 3. Wide 60-Passenger Panoramic Cabin Body (w = 3.8, d = 5.2, h = 2.55)
  const cabTopY = -suspenteLen - 0.06;
  const cabH = 2.55;
  const cabW = 3.8;
  const cabD = 5.2;
  const cabBotY = cabTopY - cabH;

  // Ceiling + Dark Center Ceiling Spine (Photos 1 & 2!)
  const roofShell = new THREE.Mesh(new THREE.BoxGeometry(cabW, 0.16, cabD), navyMat);
  roofShell.position.set(0, cabTopY, 0);
  roofShell.castShadow = true;
  const darkSpine = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.08, cabD - 0.4), blackPadMat);
  darkSpine.position.set(0, cabTopY - 0.1, 0);
  const interiorLight = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 1.4), mats.lampGlowMat);
  interiorLight.position.set(0, cabTopY - 0.15, 0);
  group.add(roofShell, darkSpine, interiorLight);

  // Floor Chassis + Crimson Bottom Skirt (Photo 3) + Central Brushed-Silver Ski-Slot Strip (Photo 1!)
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(cabW, 0.24, cabD), navyMat);
  chassis.position.set(0, cabBotY + 0.12, 0);
  const crimsonSkirt = new THREE.Mesh(new THREE.BoxGeometry(cabW + 0.06, 0.28, cabD + 0.06), crimsonMat);
  crimsonSkirt.position.set(0, cabBotY + 0.08, 0);
  const floorBase = new THREE.Mesh(new THREE.BoxGeometry(cabW - 0.28, 0.05, cabD - 0.28), floorSpeckleMat);
  floorBase.position.set(0, cabBotY + 0.25, 0);
  const skiStrip = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, cabD - 1.2), brushedSilverMat);
  skiStrip.position.set(0, cabBotY + 0.26, 0);
  group.add(chassis, crimsonSkirt, floorBase, skiStrip);
  for (let s = -2; s <= 2; s++) {
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.07, 0.09), blackPadMat);
    slot.position.set(0, cabBotY + 0.265, s * 0.42);
    slot.rotation.y = 0.35;
    group.add(slot);
  }

  // Side Navy Lower Panels + Painted "AIGUILLE BLANCHE" Exterior Nameplate (Photo 3!)
  const nameCanvas = document.createElement('canvas');
  nameCanvas.width = 512;
  nameCanvas.height = 96;
  const nCtx = nameCanvas.getContext('2d')!;
  nCtx.fillStyle = '#121926';
  nCtx.fillRect(0, 0, 512, 96);
  nCtx.fillStyle = '#ffffff';
  nCtx.font = '800 44px sans-serif';
  nCtx.textAlign = 'center';
  nCtx.textBaseline = 'middle';
  nCtx.fillText('AIGUILLE BLANCHE', 256, 48);
  const nameTex = new THREE.CanvasTexture(nameCanvas);
  nameTex.colorSpace = THREE.SRGBColorSpace;
  const nameMat = new THREE.MeshStandardMaterial({ map: nameTex, roughness: 0.45 });

  const lowerH = 0.78;
  for (const sx of [-cabW / 2 + 0.05, cabW / 2 - 0.05]) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.1, lowerH, cabD - 0.2), navyMat);
    panel.position.set(sx, cabBotY + 0.24 + lowerH / 2, 0);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(cabD - 0.7, 0.56), nameMat);
    sign.position.set(sx + (sx > 0 ? 0.06 : -0.06), cabBotY + 0.24 + lowerH * 0.52, 0);
    sign.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    group.add(panel, sign);
  }
  for (const sz of [-cabD / 2 + 0.05, cabD / 2 - 0.05]) {
    const endPanel = new THREE.Mesh(new THREE.BoxGeometry(cabW - 0.2, lowerH, 0.1), navyMat);
    endPanel.position.set(0, cabBotY + 0.24 + lowerH / 2, sz);
    group.add(endPanel);
  }

  // Structural Corner & Mullion Pillars
  for (const sx of [-cabW / 2 + 0.07, cabW / 2 - 0.07]) {
    for (const sz of [-cabD / 2 + 0.07, -cabD / 6, cabD / 6, cabD / 2 - 0.07]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.12, cabH, 0.12), navyMat);
      col.position.set(sx, cabBotY + cabH / 2, sz);
      group.add(col);
    }
  }

  // Perforated Dark Rectangular Transom Grille above panoramic end windows (Photo 1 & 2!)
  for (const sz of [-cabD / 2 + 0.1, cabD / 2 - 0.1]) {
    const grilleFrame = new THREE.Mesh(new THREE.BoxGeometry(cabW - 0.65, 0.34, 0.06), blackPadMat);
    grilleFrame.position.set(0, cabTopY - 0.26, sz);
    group.add(grilleFrame);
    for (let g = -5; g <= 5; g++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.26, 0.08), brushedSilverMat);
      bar.position.set(g * 0.24, cabTopY - 0.26, sz);
      group.add(bar);
    }
  }

  // Opposing Heather-Grey & Black Bolstered Padded Benches along both sides (Photos 1 & 2!)
  for (const sx of [-cabW / 2 + 0.42, cabW / 2 - 0.42]) {
    const dir = sx < 0 ? 1 : -1;
    for (let s = 0; s < 4; s++) {
      const bz = THREE.MathUtils.lerp(-cabD / 2 + 0.85, cabD / 2 - 0.85, s / 3);
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.92), heatherGreyMat);
      cushion.position.set(sx, cabBotY + 0.68, bz);
      const bolster = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.15, 0.18), blackPadMat);
      bolster.position.set(sx, cabBotY + 0.68, bz + 0.42);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.9), heatherGreyMat);
      back.position.set(sx - dir * 0.22, cabBotY + 1.02, bz);
      group.add(cushion, bolster, back);
    }
  }

  // Panoramic Tinted Windows
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    roughness: 0.08,
    metalness: 0.15,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const gH = cabH - lowerH - 0.45;
  const gY = cabBotY + lowerH + 0.24 + gH / 2;
  for (const sx of [-cabW / 2 + 0.04, cabW / 2 - 0.04]) {
    const gSide = new THREE.Mesh(new THREE.PlaneGeometry(cabD - 0.28, gH), glassMat);
    gSide.position.set(sx, gY, 0);
    gSide.rotation.y = Math.PI / 2;
    gSide.renderOrder = 2;
    group.add(gSide);
  }
  for (const sz of [-cabD / 2 + 0.04, cabD / 2 - 0.04]) {
    const gEnd = new THREE.Mesh(new THREE.PlaneGeometry(cabW - 0.28, gH), glassMat);
    gEnd.position.set(0, gY, sz);
    gEnd.renderOrder = 2;
    group.add(gEnd);
  }

  return group;
}
