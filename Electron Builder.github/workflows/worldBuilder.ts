import * as THREE from 'three';
import {
  CHAIRLIFT_BOTTOM,
  CHAIRLIFT_HALF_SPAN,
  CHAIRLIFT_TOP,
  CINEMA_POS,
  COLLECTIBLES,
  getBluePisteX,
  getLiftCircuitPose,
  getLiftPoint,
  getLiftTowerData,
  getOlympicLugeSample,
  getPowderBowlX,
  getRedPisteX,
  getSouthPisteX,
  getTerrainHeight,
  getTerrainNormal,
  getUpperGlacierPisteX,
  GONDOLA_BOTTOM,
  GONDOLA_HALF_SPAN,
  GONDOLA_TOP,
  INTERIOR_ZONES,
  NPCS,
  OLYMPIC_LUGE_FINISH,
  OLYMPIC_LUGE_START,
  SLALOM_FINISH,
  SLALOM_GATES,
  SLALOM_START,
  SLED_FINISH,
  SLED_GATES,
  SLED_START,
  SUMMIT_CAMP_POS,
  TELEPHERIQUE_BOTTOM,
  TELEPHERIQUE_HALF_SPAN,
  TELEPHERIQUE_TOP,
  TERRAIN_SEGMENTS,
  TERRAIN_SIZE,
  VILLAGE_CENTER,
  WALKABLE_PLATFORMS,
} from './terrain';
import { CHALET_BLUEPRINTS } from './chalets';
import {
  createOlympicLugeTrack,
  createReindeerPaddock,
  createSummitCamp,
  createWalkableCinema,
} from './alpineAttractions';
import {
  ChaletHandle,
  ChaletStyle,
  createAlpineChapel,
  createChristmasMarketStall,
  createCollectibleBadge,
  createGiantChristmasTree,
  createGondolaCabin,
  createGondolaStation,
  createImposingLiftChair,
  createImposingLiftStation,
  createImposingLiftTower,
  createNpcRig,
  createOutdoorBistroTable,
  createSharedMaterials,
  createSlalomArch,
  createSlalomGate,
  createSledGateBeacon,
  createSnowman,
  createTelepheriqueCabin,
  createTelepheriqueStation,
  createVillageBrazierLounge,
  createVillageFountain,
  createVillageLamp,
  createWalkableChalet,
  InteriorTheme,
  LiftStationResult,
  NpcRig,
  SharedMaterials,
} from './models';
import { ProceduralTextures } from './textures';
import { SeasonalEventsManager } from './seasonalEvents';
import {
  InteractivePropHandle,
  LiftId,
  NpcDef,
  ObstacleBox,
  ObstacleCircle,
  OrientedObstacleBox,
} from './types';

export interface AnimatedChair {
  liftId: LiftId;
  group: THREE.Group;
  t: number;
  goingUp: boolean;
  prevPos: THREE.Vector3;
  vel: THREE.Vector3;
}

export interface AnimatedNpc {
  def: NpcDef;
  rig: NpcRig;
  baseX: number;
  baseZ: number;
  x: number;
  z: number;
  yaw: number;
  phaseOffset: number;
  isEventManaged?: boolean;
}

export interface WorldHandles {
  obstacleBoxes: ObstacleBox[];
  obstacleCircles: ObstacleCircle[];
  orientedObstacleBoxes: OrientedObstacleBox[];
  interactiveProps: InteractivePropHandle[];
  chalets: Map<string, ChaletHandle>;
  chaletOrder: string[];
  hearthPositions: THREE.Vector3[];
  chaletPositions: THREE.Vector3[];
  animatedChairs: AnimatedChair[];
  bullwheels: THREE.Mesh[];
  fireMeshes: THREE.Group[];
  fireLights: THREE.PointLight[];
  animatedNpcs: AnimatedNpc[];
  badgeMeshes: Map<number, THREE.Group>;
  gateMeshes: THREE.Group[];
  villagePointLights: THREE.PointLight[];
  sharedMats: SharedMaterials;
  smokeSources: THREE.Vector3[];
  seasonalEvents: SeasonalEventsManager;
  updateCinemaScreen: (dt: number, isActive: boolean) => void;
  getCinemaFilmTitle: () => string;
  updateReindeerPaddock: (elapsed: number) => void;
  dispose: () => void;
}

function buildTerrainMesh(textures: ProceduralTextures): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(
    TERRAIN_SIZE,
    TERRAIN_SIZE,
    TERRAIN_SEGMENTS,
    TERRAIN_SEGMENTS
  );
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const count = pos.count;
  const colors = new Float32Array(count * 3);
  const normalTmp = new THREE.Vector3();
  const colorTmp = new THREE.Color();

  const snowPure = new THREE.Color(0xf6faff);
  const snowPowder = new THREE.Color(0xe6f0fb);
  const snowPiste = new THREE.Color(0xdcebff);
  const cliffRock = new THREE.Color(0x525d6b);
  const cobbleTone = new THREE.Color(0x8a96a6);

  for (let i = 0; i < count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = getTerrainHeight(x, z);
    pos.setY(i, y);

    getTerrainNormal(x, z, normalTmp);
    const slopeSteepness = 1 - normalTmp.y;

    colorTmp.copy(snowPure);

    if (z > -425 && z < 195) {
      const dRed = Math.abs(x - getRedPisteX(z));
      const dBlue = Math.abs(x - getBluePisteX(z));
      const dBowl = Math.abs(x - getPowderBowlX(z));
      if (dRed < 20 || dBlue < 22) {
        colorTmp.lerp(snowPiste, 0.72);
      } else if (dBowl < 32) {
        colorTmp.lerp(snowPowder, 0.65);
      }
    } else if (z <= -420 && z >= -775) {
      if (Math.abs(x - getUpperGlacierPisteX(z)) < 22) {
        colorTmp.lerp(snowPiste, 0.72);
      }
    } else if (z > 432 && z < 755) {
      if (Math.abs(x - getSouthPisteX(z)) < 22) {
        colorTmp.lerp(snowPiste, 0.72);
      }
    }

    const inVillage =
      Math.hypot((x - VILLAGE_CENTER.x) / 184, (z - VILLAGE_CENTER.z) / 146) < 1;
    if (inVillage) {
      const onStreet =
        (Math.abs(x) < 11 && z > 192 && z < 430) ||
        (Math.abs(z - 305) < 9.5 && Math.abs(x) < 130) ||
        (Math.abs(z - 245) < 7.5 && Math.abs(x) < 112) ||
        (Math.abs(z - 365) < 7.5 && Math.abs(x) < 112) ||
        (z > 208 && z < 232 && Math.abs(x) < 90) ||
        (x > 72 && x < 88 && z > 196 && z < 232) ||
        (x > -79 && x < -65 && z > 206 && z < 250) ||
        Math.hypot(x, z - 305) < 31;
      if (onStreet) {
        colorTmp.lerp(cobbleTone, 0.78);
      }
    }

    if (slopeSteepness > 0.21) {
      const rockMix = Math.min(1, (slopeSteepness - 0.21) * 4.2);
      colorTmp.lerp(cliffRock, rockMix);
    }

    colors[i * 3] = colorTmp.r;
    colors[i * 3 + 1] = colorTmp.g;
    colors[i * 3 + 2] = colorTmp.b;
  }

  // Punch out terrain triangles strictly inside Taverne basement footprint (24, 388, w=13, d=10)
  const indexAttr = geo.index;
  if (indexAttr) {
    const kept: number[] = [];
    for (let t = 0; t < indexAttr.count; t += 3) {
      const i0 = indexAttr.getX(t);
      const i1 = indexAttr.getX(t + 1);
      const i2 = indexAttr.getX(t + 2);
      const inHole =
        (pos.getX(i0) >= 17.8 && pos.getX(i0) <= 30.2 && pos.getZ(i0) >= 383.3 && pos.getZ(i0) <= 392.7) ||
        (pos.getX(i1) >= 17.8 && pos.getX(i1) <= 30.2 && pos.getZ(i1) >= 383.3 && pos.getZ(i1) <= 392.7) ||
        (pos.getX(i2) >= 17.8 && pos.getX(i2) <= 30.2 && pos.getZ(i2) >= 383.3 && pos.getZ(i2) <= 392.7);
      if (!inHole) {
        kept.push(i0, i1, i2);
      }
    }
    geo.setIndex(kept);
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const terrainMat = new THREE.MeshStandardMaterial({
    map: textures.snowAlbedo,
    vertexColors: true,
    roughness: 0.84,
    metalness: 0.02,
  });

  const mesh = new THREE.Mesh(geo, terrainMat);
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  return mesh;
}

export function buildAlpineWorld(
  scene: THREE.Scene,
  textures: ProceduralTextures,
  isSoftwareGl: boolean
): WorldHandles {
  const disposables: Array<{ dispose: () => void }> = [];
  const sharedMats = createSharedMaterials(textures);
  const obstacleBoxes: ObstacleBox[] = [];
  const obstacleCircles: ObstacleCircle[] = [];
  const orientedObstacleBoxes: OrientedObstacleBox[] = [];
  const interactiveProps: InteractivePropHandle[] = [];
  const hearthPositions: THREE.Vector3[] = [];
  const chaletPositions: THREE.Vector3[] = [];
  const animatedChairs: AnimatedChair[] = [];
  const bullwheels: THREE.Mesh[] = [];
  const fireMeshes: THREE.Group[] = [];
  const fireLights: THREE.PointLight[] = [];
  const animatedNpcs: AnimatedNpc[] = [];
  const badgeMeshes = new Map<number, THREE.Group>();
  const gateMeshes: THREE.Group[] = [];
  const villagePointLights: THREE.PointLight[] = [];
  const smokeSources: THREE.Vector3[] = [];
  const chalets = new Map<string, ChaletHandle>();
  const chaletOrder: string[] = [];

  INTERIOR_ZONES.length = 0;
  WALKABLE_PLATFORMS.length = 0;

  // 1. Terrain Mesh
  const terrainMesh = buildTerrainMesh(textures);
  scene.add(terrainMesh);
  disposables.push(terrainMesh.geometry, terrainMesh.material as THREE.Material);

  // 1b. Flat snow skirt apron bridging Taverne basement terrain cutout seamlessly
  const snowApronMat = new THREE.MeshStandardMaterial({
    map: textures.snowAlbedo,
    color: 0xf0f6fd,
    roughness: 0.86,
    metalness: 0.02,
  });
  const apronY = getTerrainHeight(24, 388) - 0.02;
  const addApronStrip = (minX: number, maxX: number, minZ: number, maxZ: number) => {
    const w = maxX - minX;
    const d = maxZ - minZ;
    const g = new THREE.PlaneGeometry(w, d);
    g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, snowApronMat);
    m.position.set((minX + maxX) / 2, apronY, (minZ + maxZ) / 2);
    m.receiveShadow = true;
    scene.add(m);
    disposables.push(g);
  };
  addApronStrip(11, 37, 377, 383.1);
  addApronStrip(11, 37, 392.9, 399);
  addApronStrip(11, 17.6, 383.1, 392.9);
  addApronStrip(30.4, 37, 383.1, 392.9);
  disposables.push(snowApronMat);

  // 2. Expanded Village Cobblestone Plaza & Dense Street Network
  const cobbleMat = new THREE.MeshStandardMaterial({
    map: textures.cobbleAlbedo,
    roughness: 0.88,
    metalness: 0.05,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const baseStreetY = getTerrainHeight(0, 305) + 0.04;

  const plazaGeo = new THREE.CircleGeometry(31, 36);
  plazaGeo.rotateX(-Math.PI / 2);
  const plazaMesh = new THREE.Mesh(plazaGeo, cobbleMat);
  plazaMesh.position.set(0, baseStreetY + 0.01, 305);
  plazaMesh.receiveShadow = true;
  scene.add(plazaMesh);

  const addStreetStrip = (x: number, z: number, w: number, d: number) => {
    const g = new THREE.PlaneGeometry(w, d);
    g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, cobbleMat);
    m.position.set(x, baseStreetY, z);
    m.receiveShadow = true;
    scene.add(m);
    disposables.push(g);
  };

  addStreetStrip(0, 304, 16, 224); // Avenue Centrale (North -> South Chairlift!)
  addStreetStrip(0, 418, 16, 18); // Avenue Centrale extension flush to Télésiège Sud
  addStreetStrip(0, 305, 224, 14); // Rue du Marché & du Lac
  addStreetStrip(0, 245, 215, 11); // Rue Haute
  addStreetStrip(0, 365, 215, 11); // Rue Basse
  addStreetStrip(42, 217, 92, 13); // Promenade Est
  addStreetStrip(80, 210, 14, 24); // Raccordement Promenade Est -> Télécabine du Glacier
  addStreetStrip(-72, 228, 12, 34); // Allée du Cinéma Le Flocon d'Or
  disposables.push(plazaGeo, cobbleMat);

  // 3. Frozen Lake Surface (East of Village)
  const lakeGeo = new THREE.CircleGeometry(35, 32);
  lakeGeo.rotateX(-Math.PI / 2);
  const lakeMat = new THREE.MeshPhysicalMaterial({
    color: 0x9bd2f5,
    roughness: 0.08,
    metalness: 0.15,
    clearcoat: isSoftwareGl ? 0 : 1.0,
    clearcoatRoughness: 0.05,
  });
  const lakeMesh = new THREE.Mesh(lakeGeo, lakeMat);
  lakeMesh.position.set(118, 10.02, 325);
  lakeMesh.scale.set(1, 1, 0.78);
  lakeMesh.receiveShadow = true;
  scene.add(lakeMesh);
  disposables.push(lakeGeo, lakeMat);

  // 4. Monumental Village Christmas Tree on Place de Noël + Braziers + Fountain
  const grandTree = createGiantChristmasTree(sharedMats);
  grandTree.position.set(0, getTerrainHeight(0, 305), 305);
  scene.add(grandTree);
  obstacleCircles.push({ x: 0, z: 305, radius: 4.95, height: 15 });

  const treeGlow = new THREE.PointLight(0xffcf70, 28, 52, 1.5);
  treeGlow.position.set(0, 16.5, 305);
  scene.add(treeGlow);
  villagePointLights.push(treeGlow);

  // Cozy Outdoor Braziers & Solid Timber Benches giving Place de Noël a living heart
  for (const [bx, bz] of [
    [-13.5, 312],
    [13.5, 312],
  ] as const) {
    const brazier = createVillageBrazierLounge(sharedMats);
    brazier.group.position.set(bx, getTerrainHeight(bx, bz), bz);
    scene.add(brazier.group);
    fireMeshes.push(brazier.fireMesh);
    fireLights.push(brazier.light);
    obstacleCircles.push({ x: bx, z: bz, radius: 1.35, height: 1.4 });
    // Solid colliders for both flanking timber benches
    obstacleBoxes.push(
      { x: bx - 2.55, z: bz, halfW: 0.34, halfD: 1.08, height: 0.7 },
      { x: bx + 2.55, z: bz, halfW: 0.34, halfD: 1.08, height: 0.7 }
    );
  }

  const fountain = createVillageFountain(sharedMats);
  fountain.position.set(0, getTerrainHeight(0, 245), 245);
  scene.add(fountain);
  obstacleCircles.push({ x: 0, z: 245, radius: 4.05, height: 4 });

  // 5. Four Iconic Main Buildings (including 4-Story Grand Hôtel de Val-Blanche!)
  const walkableConfigs: Array<{
    id: string;
    name: string;
    x: number;
    z: number;
    rotY: number;
    width: number;
    depth: number;
    floors: 1 | 2 | 3 | 4;
    style: ChaletStyle;
    interiorTheme: InteriorTheme;
    shutterColor: number;
  }> = [
    {
      id: 'chalet-noel',
      name: 'Chalet du Père Noël',
      x: -34,
      z: 274,
      rotY: 0,
      width: 13.5,
      depth: 11.5,
      floors: 2,
      style: 'timber',
      interiorTheme: 'santa',
      shutterColor: 0xb91c1c,
    },
    {
      id: 'boulangerie',
      name: 'Boulangerie & Chocolat Chaud',
      x: 34,
      z: 266,
      rotY: 0,
      width: 13.5,
      depth: 11.5,
      floors: 2,
      style: 'savoyard',
      interiorTheme: 'bakery',
      shutterColor: 0x166534,
    },
    {
      id: 'grand-hotel',
      name: 'Grand Hôtel de Val-Blanche',
      x: 36,
      z: 344,
      rotY: Math.PI,
      width: 17.0,
      depth: 13.0,
      floors: 4,
      style: 'hotel',
      interiorTheme: 'hotel',
      shutterColor: 0x991b1b,
    },
    {
      id: 'atelier-ski',
      name: 'Atelier & Location de Ski',
      x: -34,
      z: 352,
      rotY: Math.PI,
      width: 13.5,
      depth: 11.5,
      floors: 2,
      style: 'timber',
      interiorTheme: 'skishop',
      shutterColor: 0x1e3a8a,
    },
  ];

  for (const wc of walkableConfigs) {
    const gy = getTerrainHeight(wc.x, wc.z);
    const bp = CHALET_BLUEPRINTS[wc.id];
    const res = createWalkableChalet(
      wc.id,
      wc.name,
      wc.x,
      gy,
      wc.z,
      wc.rotY,
      {
        width: wc.width,
        depth: wc.depth,
        floors: wc.floors,
        style: wc.style,
        interiorTheme: bp?.recommendedTheme ?? wc.interiorTheme,
        shutterColor: bp
          ? parseInt(bp.defaultCustomization.shutterColor.slice(1), 16)
          : wc.shutterColor,
        craftLabel: bp?.craftLabel,
        initialCustomization: bp?.defaultCustomization,
        hasBalcony: true,
        hasFireLight: true,
        startDoorOpen: true,
        textures,
      },
      sharedMats
    );
    scene.add(res.group);
    chalets.set(wc.id, res.chaletHandle);
    chaletOrder.push(wc.id);
    for (const wall of res.orientedWalls) {
      orientedObstacleBoxes.push(wall);
    }
    interactiveProps.push(...res.interactiveProps);
    const wCos = Math.cos(wc.rotY);
    const wSin = Math.sin(wc.rotY);
    for (const lp of res.localPlatforms) {
      WALKABLE_PLATFORMS.push({
        x: wc.x,
        z: wc.z,
        baseY: gy,
        cos: wCos,
        sin: wSin,
        ...lp,
      });
    }
    const hx = wc.x + res.hearthLocalPos.x * wCos + res.hearthLocalPos.z * wSin;
    const hz = wc.z - res.hearthLocalPos.x * wSin + res.hearthLocalPos.z * wCos;
    hearthPositions.push(new THREE.Vector3(hx, gy + res.hearthLocalPos.y, hz));
    chaletPositions.push(new THREE.Vector3(wc.x, gy, wc.z));
    INTERIOR_ZONES.push(res.interiorZone);
    fireMeshes.push(res.fireMesh);
    if (res.fireLight) fireLights.push(res.fireLight);
    const roofPeak = (wc.floors === 1 ? 4.4 : 4.0 + (wc.floors - 1) * 3.1) + wc.width * 0.34 + 2.3;
    smokeSources.push(new THREE.Vector3(wc.x, gy + roofPeak, wc.z));
  }

  // 6. Populated Christmas Market Stalls around Place de Noël + Outdoor Hot-Cocoa Bistro Tables
  const stallPlacements: Array<{ x: number; z: number; ry: number; color: number }> = [
    { x: 22, z: 292, ry: -Math.PI / 2, color: 0xb91c1c },
    { x: 22, z: 318, ry: -Math.PI / 2, color: 0x166534 },
    { x: -22, z: 292, ry: Math.PI / 2, color: 0x166534 },
    { x: -22, z: 318, ry: Math.PI / 2, color: 0xb91c1c },
    { x: 0, z: 326, ry: Math.PI, color: 0xb91c1c },
  ];
  for (const st of stallPlacements) {
    const stall = createChristmasMarketStall(st.color, sharedMats);
    const sy = getTerrainHeight(st.x, st.z);
    stall.position.set(st.x, sy, st.z);
    stall.rotation.y = st.ry;
    scene.add(stall);
    orientedObstacleBoxes.push({
      x: st.x,
      z: st.z,
      cos: Math.cos(st.ry),
      sin: Math.sin(st.ry),
      halfW: 2.45,
      halfD: 1.75,
      minY: sy - 0.5,
      maxY: sy + 3.5,
    });
  }

  const bistroCoords: Array<[number, number, number]> = [
    [-16, 297, 0.35],
    [15, 301, -0.4],
    [25, 274, 0.1],
    [18, 376, -0.25],
    [78, 314, 0.7],
    [-20, 252, -0.15],
  ];
  for (const [tx, tz, ry] of bistroCoords) {
    const bistro = createOutdoorBistroTable(sharedMats);
    bistro.position.set(tx, getTerrainHeight(tx, tz), tz);
    bistro.rotation.y = ry;
    scene.add(bistro);
    obstacleCircles.push({ x: tx, z: tz, radius: 1.5, height: 1.3 });
  }

  // 7. Grand Walkable Chapelle Saint-Bernard
  const chapelY = getTerrainHeight(-56, 336);
  const chapel = createAlpineChapel(-56, chapelY, 336, Math.PI * 0.18, sharedMats, textures);
  scene.add(chapel.group);
  for (const wall of chapel.orientedWalls) {
    orientedObstacleBoxes.push(wall);
  }
  WALKABLE_PLATFORMS.push({
    x: -56,
    z: 336,
    baseY: chapelY,
    cos: Math.cos(Math.PI * 0.18),
    sin: Math.sin(Math.PI * 0.18),
    deckMinX: -6.2,
    deckMaxX: 6.2,
    deckMinZ: -8.5,
    deckMaxZ: 8.5,
    deckHeight: 0.17,
    rampMinX: 0,
    rampMaxX: 0,
    rampStartZ: 0,
    rampEndZ: 0,
    isInteriorFloor: true,
  });
  INTERIOR_ZONES.push(chapel.interiorZone);

  // 8. Dense Cozy Village of 32 Walkable 1–3 Story Alpine Homes & Auberges (all upper floors accessible!)
  const chaletPlacements: Array<{
    id: string;
    name: string;
    x: number;
    z: number;
    ry: number;
    w: number;
    d: number;
    floors: 1 | 2 | 3;
    style: ChaletStyle;
    shutterColor: number;
  }> = [
    // North & Rue Haute (cozy alpine street row)
    { id: 'chalet-edelweiss', name: 'Chalet des Edelweiss', x: -22, z: 230, ry: 0.06, w: 12, d: 9.5, floors: 2, style: 'savoyard', shutterColor: 0x166534 },
    { id: 'chalet-lumiere', name: 'Chalet Lumière', x: -37, z: 231, ry: 0.04, w: 10.5, d: 9.0, floors: 2, style: 'timber', shutterColor: 0xb91c1c },
    { id: 'chalet-neige', name: 'Auberge des Neiges', x: -52, z: 232, ry: 0.1, w: 11.5, d: 9.5, floors: 1, style: 'stone', shutterColor: 0x1e3a8a },
    { id: 'chalet-myrtilles', name: 'Maison des Myrtilles', x: -70, z: 233, ry: 0.16, w: 11.0, d: 9.0, floors: 3, style: 'savoyard', shutterColor: 0x166534 },
    { id: 'chalet-sapin', name: "Chalet du Sapin d'Or", x: 24, z: 230, ry: -0.06, w: 12, d: 9.5, floors: 3, style: 'timber', shutterColor: 0x991b1b },
    { id: 'chalet-cerf', name: 'Refuge du Cerf', x: 38, z: 231, ry: -0.04, w: 10.5, d: 9.0, floors: 2, style: 'stone', shutterColor: 0x166534 },
    { id: 'chalet-etoile', name: "Chalet de l'Étoile", x: 52, z: 232, ry: -0.1, w: 11.5, d: 9.5, floors: 2, style: 'savoyard', shutterColor: 0x92400e },
    { id: 'chalet-flocons', name: 'Maison des Flocons', x: -104, z: 246, ry: 0.85, w: 11.5, d: 9.5, floors: 2, style: 'timber', shutterColor: 0xb91c1c },
    { id: 'chalet-marmottes', name: 'Chalet des Marmottes', x: 106, z: 246, ry: -0.85, w: 12, d: 9.5, floors: 3, style: 'savoyard', shutterColor: 0x166534 },
    // West Quarter & Rue du Marché
    { id: 'chalet-gentiane', name: 'Chalet Gentiane', x: -50, z: 274, ry: 0.05, w: 10.8, d: 9.5, floors: 2, style: 'stone', shutterColor: 0x991b1b },
    { id: 'chalet-melezes', name: 'Chalet des Mélèzes', x: -66, z: 274, ry: 0.14, w: 12.5, d: 10, floors: 3, style: 'savoyard', shutterColor: 0x166534 },
    { id: 'chalet-bucheron', name: 'Maison du Bûcheron', x: -98, z: 278, ry: Math.PI / 2, w: 12, d: 9.5, floors: 2, style: 'stone', shutterColor: 0x92400e },
    { id: 'chalet-cloches', name: 'Atelier des Lutins', x: -98, z: 326, ry: Math.PI / 2, w: 12, d: 10, floors: 1, style: 'timber', shutterColor: 0xb91c1c },
    { id: 'chalet-hiver', name: "Chalet du Solstice d'Hiver", x: -78, z: 348, ry: Math.PI, w: 12.5, d: 10, floors: 2, style: 'savoyard', shutterColor: 0x1e3a8a },
    { id: 'chalet-alpage', name: "Maison de l'Alpage", x: -124, z: 294, ry: Math.PI / 2, w: 11.5, d: 9.5, floors: 2, style: 'timber', shutterColor: 0x166534 },
    { id: 'chalet-cristal', name: 'Villa Cristal', x: -124, z: 336, ry: Math.PI / 2, w: 12, d: 9.5, floors: 3, style: 'stone', shutterColor: 0x991b1b },
    // East Promenade & Lakeside
    { id: 'chalet-flamme', name: 'Chalet de la Flamme', x: 49, z: 271, ry: -0.08, w: 10.5, d: 9.5, floors: 3, style: 'timber', shutterColor: 0x991b1b },
    { id: 'chalet-lac', name: 'Chalet du Lac Gelé', x: 64, z: 274, ry: -0.15, w: 12, d: 10, floors: 2, style: 'stone', shutterColor: 0x1e3a8a },
    { id: 'chalet-noisetier', name: 'Chalet du Noisetier', x: 79, z: 274, ry: -0.22, w: 10.5, d: 9.2, floors: 2, style: 'savoyard', shutterColor: 0x166534 },
    { id: 'chalet-glacier', name: 'Chalet Panorama Glacier', x: 94, z: 274, ry: -0.45, w: 12, d: 9.5, floors: 3, style: 'savoyard', shutterColor: 0xb91c1c },
    { id: 'chalet-patineur', name: 'Pavillon des Patineurs', x: 72, z: 338, ry: -Math.PI / 2, w: 11.5, d: 9.5, floors: 1, style: 'timber', shutterColor: 0x166534 },
    { id: 'chalet-bise', name: 'Chalet de la Bise', x: 122, z: 274, ry: -0.2, w: 12, d: 9.5, floors: 2, style: 'timber', shutterColor: 0x92400e },
    // South Quarter & Rue Basse
    { id: 'chalet-bouquetin', name: 'Chalet du Bouquetin', x: -64, z: 386, ry: Math.PI - 0.1, w: 13, d: 10, floors: 3, style: 'stone', shutterColor: 0x991b1b },
    { id: 'chalet-aurore', name: 'Chalet des Aurores', x: -44, z: 387, ry: Math.PI, w: 11.0, d: 9.5, floors: 3, style: 'timber', shutterColor: 0x1e3a8a },
    { id: 'chalet-pain-epice', name: "Maison du Pain d'Épices", x: -24, z: 388, ry: Math.PI, w: 12.5, d: 10, floors: 2, style: 'savoyard', shutterColor: 0xb91c1c },
    { id: 'chalet-vin-chaud', name: 'Taverne de Val-Blanche', x: 24, z: 388, ry: Math.PI, w: 13, d: 10, floors: 3, style: 'timber', shutterColor: 0x166534 },
    { id: 'chalet-feerie', name: 'Maison de la Féerie', x: 44, z: 387, ry: Math.PI, w: 11.0, d: 9.5, floors: 2, style: 'stone', shutterColor: 0x991b1b },
    { id: 'chalet-chamois', name: 'Chalet des Chamois', x: 64, z: 386, ry: Math.PI + 0.1, w: 12, d: 10, floors: 2, style: 'savoyard', shutterColor: 0x1e3a8a },
    { id: 'chalet-givre', name: 'Chalet du Givre', x: -81, z: 385, ry: Math.PI - 0.2, w: 10.5, d: 9.2, floors: 2, style: 'savoyard', shutterColor: 0x166534 },
    { id: 'chalet-clochette', name: 'Chalet Clochette', x: 81, z: 385, ry: Math.PI + 0.2, w: 10.5, d: 9.2, floors: 2, style: 'timber', shutterColor: 0xb91c1c },
    { id: 'chalet-rennes', name: 'Écurie des Rennes', x: 98, z: 384, ry: Math.PI + 0.35, w: 11.5, d: 9.5, floors: 1, style: 'stone', shutterColor: 0x92400e },
    { id: 'chalet-mont-blanc', name: 'Résidence Mont-Blanc', x: -98, z: 384, ry: Math.PI - 0.35, w: 12, d: 9.5, floors: 2, style: 'timber', shutterColor: 0x166534 },
  ];

  for (let i = 0; i < chaletPlacements.length; i++) {
    const c = chaletPlacements[i];
    const groundY = getTerrainHeight(c.x, c.z);
    const bp = CHALET_BLUEPRINTS[c.id];
    const interiorTheme: InteriorTheme = bp?.recommendedTheme ?? 'cozy';
    const res = createWalkableChalet(
      c.id,
      c.name,
      c.x,
      groundY,
      c.z,
      c.ry,
      {
        width: c.w,
        depth: c.d,
        floors: c.floors,
        style: c.style,
        interiorTheme,
        shutterColor: bp
          ? parseInt(bp.defaultCustomization.shutterColor.slice(1), 16)
          : c.shutterColor,
        craftLabel: bp?.craftLabel,
        initialCustomization: bp?.defaultCustomization,
        hasBalcony: c.floors > 1,
        hasFireLight: false,
        startDoorOpen: c.id === 'chalet-vin-chaud',
        textures,
      },
      sharedMats
    );
    scene.add(res.group);
    chalets.set(c.id, res.chaletHandle);
    chaletOrder.push(c.id);
    for (const wall of res.orientedWalls) {
      orientedObstacleBoxes.push(wall);
    }
    interactiveProps.push(...res.interactiveProps);
    const cCos = Math.cos(c.ry);
    const cSin = Math.sin(c.ry);
    for (const lp of res.localPlatforms) {
      WALKABLE_PLATFORMS.push({
        x: c.x,
        z: c.z,
        baseY: groundY,
        cos: cCos,
        sin: cSin,
        ...lp,
      });
    }
    const hx = c.x + res.hearthLocalPos.x * cCos + res.hearthLocalPos.z * cSin;
    const hz = c.z - res.hearthLocalPos.x * cSin + res.hearthLocalPos.z * cCos;
    hearthPositions.push(new THREE.Vector3(hx, groundY + res.hearthLocalPos.y, hz));
    chaletPositions.push(new THREE.Vector3(c.x, groundY, c.z));
    INTERIOR_ZONES.push(res.interiorZone);
    fireMeshes.push(res.fireMesh);

    if (i % 2 === 0) {
      const wallH = c.floors === 1 ? 4.4 : 4.0 + (c.floors - 1) * 3.1;
      const roofH = c.w * (c.floors >= 3 ? 0.3 : 0.36);
      smokeSources.push(new THREE.Vector3(c.x, groundY + wallH + roofH + 2.3, c.z));
    }
  }

  // 9. Snowmen & Festive String Lights across Avenue Centrale
  const snowmenCoords: Array<[number, number, number]> = [
    [-12, 290, 0.4],
    [13, 286, -0.5],
    [-14, 240, 0.2],
    [76, 318, -1.2],
    [-12, 344, 0.6],
  ];
  for (const [sx, sz, ry] of snowmenCoords) {
    const sm = createSnowman(sharedMats);
    sm.position.set(sx, getTerrainHeight(sx, sz), sz);
    sm.rotation.y = ry;
    scene.add(sm);
    obstacleCircles.push({ x: sx, z: sz, radius: 0.75, height: 2.6 });
  }

  // Overhead Christmas Festoon Light Garlands & Pennants anchored to Timber/Steel Arch Posts
  const bulbGeo = new THREE.SphereGeometry(0.16, 6, 6);
  const pennantGeo = new THREE.ConeGeometry(0.22, 0.42, 3);
  pennantGeo.rotateX(Math.PI);
  const postCapGeo = new THREE.SphereGeometry(0.2, 8, 8);
  const wireMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
  disposables.push(bulbGeo, pennantGeo, postCapGeo, wireMat);

  for (const gz of [215, 255, 285, 328, 355]) {
    const postX = 9.4;
    const leftGroundY = getTerrainHeight(-postX, gz);
    const rightGroundY = getTerrainHeight(postX, gz);
    const anchorY = Math.max(leftGroundY, rightGroundY) + 5.75;

    for (const [px, gy] of [
      [-postX, leftGroundY],
      [postX, rightGroundY],
    ] as const) {
      const postH = anchorY - gy + 0.75;
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.17, postH, 8),
        sharedMats.darkTimberMat
      );
      post.position.set(px, gy + postH / 2 - 0.35, gz);
      post.castShadow = true;
      const cap = new THREE.Mesh(postCapGeo, sharedMats.goldMat);
      cap.position.set(px, anchorY + 0.42, gz);
      scene.add(post, cap);
      obstacleCircles.push({ x: px, z: gz, radius: 0.36, height: postH });
    }

    const wirePts: THREE.Vector3[] = [];
    for (let s = 0; s <= 12; s++) {
      const u = s / 12;
      const wx = THREE.MathUtils.lerp(-postX, postX, u);
      const sag = Math.sin(u * Math.PI) * -0.95;
      wirePts.push(new THREE.Vector3(wx, anchorY + sag, gz));
    }
    const wireGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wirePts), 16, 0.035, 5, false);
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    scene.add(wireMesh);
    disposables.push(wireGeo);

    for (let b = -6; b <= 6; b++) {
      const u = (b + 6) / 12;
      const bx = THREE.MathUtils.lerp(-postX + 0.6, postX - 0.6, u);
      const sag = Math.sin(u * Math.PI) * -0.95;
      const mat =
        Math.abs(b) % 3 === 0
          ? sharedMats.lampGlowMat
          : Math.abs(b) % 3 === 1
          ? sharedMats.festiveRedMat
          : sharedMats.goldMat;
      const bulb = new THREE.Mesh(bulbGeo, mat);
      bulb.position.set(bx, anchorY + sag - 0.14, gz);
      scene.add(bulb);

      if (b > -6 && b < 6 && Math.abs(b) % 2 === 1) {
        const flagMat = Math.abs(b) % 4 === 1 ? sharedMats.festiveRedMat : sharedMats.festiveGreenMat;
        const flag = new THREE.Mesh(pennantGeo, flagMat);
        flag.position.set(bx + 0.72, anchorY + sag - 0.22, gz);
        scene.add(flag);
      }
    }
  }

  // Village Streetlamps + Warm PointLights
  const lampCoords: Array<[number, number, number]> = [
    [-11, 212, 0],
    [11, 232, Math.PI],
    [-11, 260, 0],
    [11, 282, Math.PI],
    [-11, 336, 0],
    [11, 358, Math.PI],
    [-46, 305, -Math.PI / 2],
    [48, 305, Math.PI / 2],
    [82, 305, Math.PI / 2],
  ];
  for (let i = 0; i < lampCoords.length; i++) {
    const [lx, lz, ry] = lampCoords[i];
    const lamp = createVillageLamp(sharedMats);
    const ly = getTerrainHeight(lx, lz);
    lamp.position.set(lx, ly, lz);
    lamp.rotation.y = ry;
    scene.add(lamp);
    obstacleCircles.push({ x: lx, z: lz, radius: 0.45, height: 4.5 });

    if (i % 2 === 0) {
      const pLight = new THREE.PointLight(0xffb454, 18, 42, 1.6);
      pLight.position.set(lx, ly + 4.3, lz);
      scene.add(pLight);
      villagePointLights.push(pLight);
    }
  }

  // 10. Dual Opposite Alpine Lifts:
  // Lift A = East-North Panoramic Gondola Cabin (East Village Promenade -> Glacier Summit)
  // Lift B = Opposite West Resort 4-Seater Chairlift (West Village Promenade -> Crête des Mélèzes)
  const cableMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.35 });
  disposables.push(cableMat);
  const pTmp = new THREE.Vector3();

  const registerStation = (
    station: LiftStationResult,
    sx: number,
    sy: number,
    sz: number,
    rotY: number
  ) => {
    station.group.position.set(sx, sy, sz);
    station.group.rotation.y = rotY;
    scene.add(station.group);
    bullwheels.push(station.bullwheel);

    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);

    WALKABLE_PLATFORMS.push({
      x: sx,
      z: sz,
      baseY: sy,
      cos,
      sin,
      ...station.walkableSpec,
    });

    for (const c of station.localColliders) {
      const wx = sx + c.lx * cos + c.lz * sin;
      const wz = sz - c.lx * sin + c.lz * cos;
      orientedObstacleBoxes.push({
        x: wx,
        z: wz,
        cos,
        sin,
        halfW: c.halfW,
        halfD: c.halfD,
        minY: sy + c.minY,
        maxY: sy + c.maxY,
      });
    }
  };

  const buildLiftLine = (
    liftId: LiftId,
    bottom: { x: number; z: number },
    top: { x: number; z: number },
    halfSpan: number,
    vehicleCount: number
  ) => {
    const yawAngle = Math.atan2(top.x - bottom.x, top.z - bottom.z);
    const stationRot = yawAngle + Math.PI;

    const bStation =
      liftId === 'gondola'
        ? createGondolaStation(false, sharedMats, textures)
        : liftId === 'telepherique'
          ? createTelepheriqueStation(false, sharedMats, textures)
          : createImposingLiftStation(false, sharedMats, textures);
    registerStation(bStation, bottom.x, getTerrainHeight(bottom.x, bottom.z), bottom.z, stationRot);

    const tStation =
      liftId === 'gondola'
        ? createGondolaStation(true, sharedMats, textures)
        : liftId === 'telepherique'
          ? createTelepheriqueStation(true, sharedMats, textures)
          : createImposingLiftStation(true, sharedMats, textures);
    registerStation(tStation, top.x, getTerrainHeight(top.x, top.z), top.z, stationRot);

    // Build towers using exact precomputed LIFT_ANCHORS cable heights & ±halfSpan roller batteries!
    const towerData = getLiftTowerData(liftId);
    for (const td of towerData) {
      const tower = createImposingLiftTower(td.towerHeight, halfSpan, sharedMats);
      tower.position.set(td.x, td.groundY, td.z);
      tower.rotation.y = yawAngle;
      scene.add(tower);
      obstacleCircles.push({ x: td.x, z: td.z, radius: 1.85, height: td.towerHeight + 1 });
    }

    if (liftId === 'telepherique') {
      // Va-et-vient aerial tramway: 2 parallel lanes (±halfSpan), each with Câble Porteur & Câble Tracteur
      const rx = Math.cos(yawAngle);
      const rz = -Math.sin(yawAngle);
      const steps = 110;
      for (const side of [-1, 1] as const) {
        for (const yOff of [0, 0.28]) {
          const pts: THREE.Vector3[] = [];
          for (let i = 0; i <= steps; i++) {
            const pt = new THREE.Vector3();
            getLiftPoint('telepherique', i / steps, pt);
            pts.push(new THREE.Vector3(pt.x + rx * side * halfSpan, pt.y + yOff, pt.z + rz * side * halfSpan));
          }
          const spanGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false), 110, 0.085, 6, false);
          scene.add(new THREE.Mesh(spanGeo, cableMat));
          disposables.push(spanGeo);
        }
      }
    } else {
      // High-density closed-circuit cable aligned straight between every pylon roller battery
      const circuitPts: THREE.Vector3[] = [];
      const cableSteps = 220;
      for (let i = 0; i < cableSteps; i++) {
        const pt = new THREE.Vector3();
        getLiftCircuitPose(liftId, i / cableSteps, pt);
        circuitPts.push(pt);
      }
      const circuitCableGeo = new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(circuitPts, true),
        240,
        0.085,
        6,
        true
      );
      scene.add(new THREE.Mesh(circuitCableGeo, cableMat));
      disposables.push(circuitCableGeo);
    }

    for (let i = 0; i < vehicleCount; i++) {
      const vehicle =
        liftId === 'gondola'
          ? createGondolaCabin(sharedMats)
          : liftId === 'telepherique'
            ? createTelepheriqueCabin(sharedMats)
            : createImposingLiftChair(sharedMats);
      const loopT = i / vehicleCount;
      const pose = getLiftCircuitPose(liftId, loopT, pTmp);
      vehicle.position.copy(pTmp);
      vehicle.rotation.y = pose.yaw;
      scene.add(vehicle);
      animatedChairs.push({
        liftId,
        group: vehicle,
        t: loopT,
        goingUp: pose.goingUp,
        prevPos: pTmp.clone(),
        vel: new THREE.Vector3(),
      });
    }
  };

  buildLiftLine('gondola', GONDOLA_BOTTOM, GONDOLA_TOP, GONDOLA_HALF_SPAN, 14);
  buildLiftLine('chairlift', CHAIRLIFT_BOTTOM, CHAIRLIFT_TOP, CHAIRLIFT_HALF_SPAN, 16);
  buildLiftLine('telepherique', TELEPHERIQUE_BOTTOM, TELEPHERIQUE_TOP, TELEPHERIQUE_HALF_SPAN, 2);

  // 10b. Walkable Cinéma Le Flocon d'Or, Summit Camp (2 890m) & Reindeer Paddock
  const cinemaY = getTerrainHeight(CINEMA_POS.x, CINEMA_POS.z);
  const cinema = createWalkableCinema(CINEMA_POS.x, cinemaY, CINEMA_POS.z, sharedMats, textures);
  scene.add(cinema.group);
  for (const wall of cinema.orientedWalls) orientedObstacleBoxes.push(wall);
  interactiveProps.push(...cinema.interactiveProps);
  for (const lp of cinema.localPlatforms) {
    WALKABLE_PLATFORMS.push({
      x: CINEMA_POS.x,
      z: CINEMA_POS.z,
      baseY: cinemaY,
      cos: 1,
      sin: 0,
      ...lp,
    });
  }
  INTERIOR_ZONES.push(cinema.interiorZone);
  chaletPositions.push(new THREE.Vector3(CINEMA_POS.x, cinemaY, CINEMA_POS.z));
  disposables.push(cinema);

  const campY = getTerrainHeight(SUMMIT_CAMP_POS.x, SUMMIT_CAMP_POS.z);
  const summitCamp = createSummitCamp(SUMMIT_CAMP_POS.x, campY, SUMMIT_CAMP_POS.z, sharedMats);
  scene.add(summitCamp.group);
  for (const wall of summitCamp.orientedWalls) orientedObstacleBoxes.push(wall);
  for (const lp of summitCamp.localPlatforms) {
    WALKABLE_PLATFORMS.push({
      x: SUMMIT_CAMP_POS.x,
      z: SUMMIT_CAMP_POS.z,
      baseY: campY,
      cos: 1,
      sin: 0,
      ...lp,
    });
  }
  fireMeshes.push(summitCamp.flameGroup);
  fireLights.push(summitCamp.campLight);
  smokeSources.push(new THREE.Vector3(SUMMIT_CAMP_POS.x, campY + 1.2, SUMMIT_CAMP_POS.z + 1.2));
  disposables.push(summitCamp);

  const paddockY = getTerrainHeight(116, 382);
  const reindeerPaddock = createReindeerPaddock(116, paddockY, 382, sharedMats, textures);
  scene.add(reindeerPaddock.group);
  for (const wall of reindeerPaddock.orientedWalls) orientedObstacleBoxes.push(wall);

  // 11. Spawn Lively Village, Interior, Photographer, Cinema & Summit NPCs
  for (let i = 0; i < NPCS.length; i++) {
    const def = NPCS[i];
    const activity = def.activity ?? 'walk';
    const rig = createNpcRig(def.coatColor, def.hatColor, def.scarfColor, activity, Boolean(def.hasCamera));
    const ny = activity === 'skate' ? 10.02 : getTerrainHeight(def.x, def.z);
    rig.root.position.set(def.x, ny + (def.baseYOffset ?? 0), def.z);
    rig.root.rotation.y = def.yaw;
    scene.add(rig.root);

    animatedNpcs.push({
      def,
      rig,
      baseX: def.x,
      baseZ: def.z,
      x: def.x,
      z: def.z,
      yaw: def.yaw,
      phaseOffset: i * 1.37,
    });
  }

  // 12. Slalom Start/Finish Arches & Gates (with solid arch post colliders!)
  const startArch = createSlalomArch(0x059669, sharedMats);
  startArch.position.set(SLALOM_START.x, getTerrainHeight(SLALOM_START.x, SLALOM_START.z), SLALOM_START.z);
  scene.add(startArch);
  obstacleCircles.push(
    { x: SLALOM_START.x - 7.5, z: SLALOM_START.z, radius: 0.48, height: 7.0 },
    { x: SLALOM_START.x + 7.5, z: SLALOM_START.z, radius: 0.48, height: 7.0 }
  );

  const finishArch = createSlalomArch(0xdc2626, sharedMats);
  finishArch.position.set(SLALOM_FINISH.x, getTerrainHeight(SLALOM_FINISH.x, SLALOM_FINISH.z), SLALOM_FINISH.z);
  scene.add(finishArch);
  obstacleCircles.push(
    { x: SLALOM_FINISH.x - 7.5, z: SLALOM_FINISH.z, radius: 0.48, height: 7.0 },
    { x: SLALOM_FINISH.x + 7.5, z: SLALOM_FINISH.z, radius: 0.48, height: 7.0 }
  );

  for (const g of SLALOM_GATES) {
    const gate = createSlalomGate(g.color);
    gate.position.set(g.x, getTerrainHeight(g.x, g.z), g.z);
    scene.add(gate);
    gateMeshes.push(gate);
  }

  // 12b. Secondary Slope Sledding Course ("Piste de Luge · Les Mélèzes" + South Ridge marker)
  const sledStartArch = createSlalomArch(0xea580c, sharedMats);
  sledStartArch.position.set(SLED_START.x, getTerrainHeight(SLED_START.x, SLED_START.z), SLED_START.z);
  scene.add(sledStartArch);
  obstacleCircles.push(
    { x: SLED_START.x - 7.5, z: SLED_START.z, radius: 0.48, height: 7.0 },
    { x: SLED_START.x + 7.5, z: SLED_START.z, radius: 0.48, height: 7.0 }
  );

  const sledFinishArch = createSlalomArch(0xf59e0b, sharedMats);
  sledFinishArch.position.set(SLED_FINISH.x, getTerrainHeight(SLED_FINISH.x, SLED_FINISH.z), SLED_FINISH.z);
  scene.add(sledFinishArch);
  obstacleCircles.push(
    { x: SLED_FINISH.x - 7.5, z: SLED_FINISH.z, radius: 0.48, height: 7.0 },
    { x: SLED_FINISH.x + 7.5, z: SLED_FINISH.z, radius: 0.48, height: 7.0 }
  );

  for (const sg of SLED_GATES) {
    const beacon = createSledGateBeacon(sg.color, sharedMats);
    beacon.position.set(sg.x, getTerrainHeight(sg.x, sg.z), sg.z);
    scene.add(beacon);
    obstacleCircles.push(
      { x: sg.x - 6.8, z: sg.z, radius: 0.35, height: 3.0 },
      { x: sg.x + 6.8, z: sg.z, radius: 0.35, height: 3.0 }
    );
  }

  const southSledArch = createSlalomArch(0x0284c7, sharedMats);
  const southArchX = getSouthPisteX(722);
  southSledArch.position.set(southArchX, getTerrainHeight(southArchX, 722), 722);
  scene.add(southSledArch);
  obstacleCircles.push(
    { x: southArchX - 7.5, z: 722, radius: 0.48, height: 7.0 },
    { x: southArchX + 7.5, z: 722, radius: 0.48, height: 7.0 }
  );

  // 12c. Second Luge Track — Compact Olympic Banked Ice Chute ("Piste Olympique de Luge")
  const olympicLugeTrack = createOlympicLugeTrack(sharedMats, textures);
  scene.add(olympicLugeTrack.group);
  disposables.push(olympicLugeTrack);

  // 13. Collectible Golden Alpine Badges
  for (const b of COLLECTIBLES) {
    const mesh = createCollectibleBadge(sharedMats);
    mesh.position.set(b.x, getTerrainHeight(b.x, b.z) + b.heightOffset, b.z);
    scene.add(mesh);
    badgeMeshes.set(b.id, mesh);
  }

  // 14. Instanced Pine Forest (multi-tier snow-dusted Alpine spruces across expanded valley)
  const treeCoords: Array<{ x: number; z: number; s: number; rot: number }> = [];
  for (let i = 0; i < 2200 && treeCoords.length < 780; i++) {
    const rx = ((Math.sin(i * 12.9898 + 4.14) * 43758.5453) % 1 + 1) % 1;
    const rz = ((Math.sin(i * 78.233 + 1.73) * 29341.123) % 1 + 1) % 1;
    const x = (rx - 0.5) * 1440;
    const z = (rz - 0.5) * 1720 + 40;

    if (z > -440 && z < 200) {
      if (Math.abs(x - getRedPisteX(z)) < 27) continue;
      if (Math.abs(x - getBluePisteX(z)) < 28) continue;
      if (Math.abs(x - getPowderBowlX(z)) < 36) continue;
    }
    if (z <= -420 && z >= -775) {
      if (Math.abs(x - getUpperGlacierPisteX(z)) < 28) continue;
    }
    if (z > 432 && z < 765) {
      if (Math.abs(x - getSouthPisteX(z)) < 26) continue;
    }
    // Clear Olympic Luge corridor
    if (z > OLYMPIC_LUGE_START.z - 16 && z < OLYMPIC_LUGE_FINISH.z + 16 && x > -238 && x < -154) {
      const lt = (z - OLYMPIC_LUGE_START.z) / (OLYMPIC_LUGE_FINISH.z - OLYMPIC_LUGE_START.z);
      if (Math.abs(x - getOlympicLugeSample(lt).x) < 12) continue;
    }

    const tGondola = THREE.MathUtils.clamp((z - GONDOLA_BOTTOM.z) / (GONDOLA_TOP.z - GONDOLA_BOTTOM.z), 0, 1);
    const gondolaX = THREE.MathUtils.lerp(GONDOLA_BOTTOM.x, GONDOLA_TOP.x, tGondola);
    if (Math.abs(x - gondolaX) < 19 && z > GONDOLA_TOP.z - 28 && z < GONDOLA_BOTTOM.z + 28) continue;

    const tTele = THREE.MathUtils.clamp((z - TELEPHERIQUE_BOTTOM.z) / (TELEPHERIQUE_TOP.z - TELEPHERIQUE_BOTTOM.z), 0, 1);
    const teleX = THREE.MathUtils.lerp(TELEPHERIQUE_BOTTOM.x, TELEPHERIQUE_TOP.x, tTele);
    if (Math.abs(x - teleX) < 22 && z > TELEPHERIQUE_TOP.z - 34 && z < TELEPHERIQUE_BOTTOM.z + 30) continue;

    const tChair = THREE.MathUtils.clamp((z - CHAIRLIFT_BOTTOM.z) / (CHAIRLIFT_TOP.z - CHAIRLIFT_BOTTOM.z), 0, 1);
    const chairX = THREE.MathUtils.lerp(CHAIRLIFT_BOTTOM.x, CHAIRLIFT_TOP.x, tChair);
    if (Math.abs(x - chairX) < 19 && z > CHAIRLIFT_BOTTOM.z - 28 && z < CHAIRLIFT_TOP.z + 28) continue;

    // Clear expanded village, Cinema, Reindeer paddock, frozen lake & Summit Camp
    if (Math.hypot((x - VILLAGE_CENTER.x) / 182, (z - VILLAGE_CENTER.z) / 142) < 1) continue;
    if (Math.hypot(x - CINEMA_POS.x, z - CINEMA_POS.z) < 20) continue;
    if (Math.hypot(x - 116, z - 382) < 14) continue;
    if (Math.hypot((x - 118) / 44, (z - 325) / 36) < 1) continue;
    if (Math.hypot(x - SUMMIT_CAMP_POS.x, z - SUMMIT_CAMP_POS.z) < 36) continue;
    if (Math.hypot(x - TELEPHERIQUE_TOP.x, z - TELEPHERIQUE_TOP.z) < 36) continue;

    const y = getTerrainHeight(x, z);
    if (y > 142) continue;

    const scale = 0.85 + ((i * 17) % 30) / 100;
    treeCoords.push({ x, z, s: scale, rot: (i * 1.618) % (Math.PI * 2) });
  }

  const treeCount = treeCoords.length;
  const trunkGeo = new THREE.CylinderGeometry(0.28, 0.45, 3.2, 6);
  trunkGeo.translate(0, 1.4, 0);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3121, roughness: 0.92 });

  const tier1Geo = new THREE.ConeGeometry(2.7, 4.6, 7);
  tier1Geo.translate(0, 4.4, 0);
  const tier2Geo = new THREE.ConeGeometry(2.15, 4.0, 7);
  tier2Geo.translate(0, 6.7, 0);
  const tier3Geo = new THREE.ConeGeometry(1.45, 3.3, 7);
  tier3Geo.translate(0, 8.9, 0);

  const foliageMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.85,
    metalness: 0.02,
  });
  const snowCapGeo = new THREE.ConeGeometry(1.48, 1.9, 7);
  snowCapGeo.translate(0, 9.75, 0);
  const snowCapMat = new THREE.MeshStandardMaterial({
    color: 0xf4f8ff,
    roughness: 0.8,
  });

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const tier1Inst = new THREE.InstancedMesh(tier1Geo, foliageMat, treeCount);
  const tier2Inst = new THREE.InstancedMesh(tier2Geo, foliageMat, treeCount);
  const tier3Inst = new THREE.InstancedMesh(tier3Geo, foliageMat, treeCount);
  const capInst = new THREE.InstancedMesh(snowCapGeo, snowCapMat, treeCount);

  trunkInst.castShadow = true;
  tier1Inst.castShadow = true;
  tier2Inst.castShadow = true;
  tier3Inst.castShadow = true;
  tier1Inst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const pineTint = new THREE.Color();

  for (let i = 0; i < treeCount; i++) {
    const tc = treeCoords[i];
    const y = getTerrainHeight(tc.x, tc.z);
    dummy.position.set(tc.x, y - 0.15, tc.z);
    dummy.rotation.set(0, tc.rot, 0);
    dummy.scale.setScalar(tc.s);
    dummy.updateMatrix();

    trunkInst.setMatrixAt(i, dummy.matrix);
    tier1Inst.setMatrixAt(i, dummy.matrix);
    tier2Inst.setMatrixAt(i, dummy.matrix);
    tier3Inst.setMatrixAt(i, dummy.matrix);
    capInst.setMatrixAt(i, dummy.matrix);

    pineTint.setHSL(0.39 + (i % 7) * 0.012, 0.38, 0.16 + (i % 5) * 0.025);
    tier1Inst.setColorAt(i, pineTint);
    tier2Inst.setColorAt(i, pineTint);
    tier3Inst.setColorAt(i, pineTint);

    if (Math.abs(tc.x) < 620 && tc.z > -840 && tc.z < 840) {
      obstacleCircles.push({ x: tc.x, z: tc.z, radius: 1.05 * tc.s, height: 10 * tc.s });
    }
  }

  for (const inst of [trunkInst, tier1Inst, tier2Inst, tier3Inst, capInst]) {
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere();
    scene.add(inst);
  }
  disposables.push(trunkGeo, trunkMat, tier1Geo, tier2Geo, tier3Geo, foliageMat, snowCapGeo, snowCapMat);

  // 15. Instanced Alpine Granite Boulders
  const rockCoords: Array<{ x: number; z: number; sx: number; sy: number; sz: number; rot: number }> = [];
  for (let i = 0; i < 640 && rockCoords.length < 150; i++) {
    const rx = ((Math.sin(i * 45.123 + 9.2) * 31572.123) % 1 + 1) % 1;
    const rz = ((Math.sin(i * 91.771 + 3.4) * 51823.771) % 1 + 1) % 1;
    const x = (rx - 0.5) * 1360;
    const z = (rz - 0.5) * 1700 + 40;

    if (z > -440 && z < 200) {
      if (Math.abs(x - getRedPisteX(z)) < 25) continue;
      if (Math.abs(x - getBluePisteX(z)) < 25) continue;
      if (Math.abs(x - getPowderBowlX(z)) < 30) continue;
    }
    if (z <= -420 && z >= -775) {
      if (Math.abs(x - getUpperGlacierPisteX(z)) < 28) continue;
    }
    if (z > 432 && z < 765) {
      if (Math.abs(x - getSouthPisteX(z)) < 25) continue;
      if (Math.abs(x) < 19) continue;
    }
    if (z > OLYMPIC_LUGE_START.z - 16 && z < OLYMPIC_LUGE_FINISH.z + 16 && x > -238 && x < -154) {
      const lt = (z - OLYMPIC_LUGE_START.z) / (OLYMPIC_LUGE_FINISH.z - OLYMPIC_LUGE_START.z);
      if (Math.abs(x - getOlympicLugeSample(lt).x) < 12) continue;
    }
    if (Math.hypot((x - VILLAGE_CENTER.x) / 184, (z - VILLAGE_CENTER.z) / 144) < 1) continue;
    if (Math.hypot(x - CINEMA_POS.x, z - CINEMA_POS.z) < 20) continue;
    if (Math.hypot(x - 116, z - 382) < 14) continue;
    if (Math.hypot(x - SUMMIT_CAMP_POS.x, z - SUMMIT_CAMP_POS.z) < 36) continue;
    if (Math.hypot(x - TELEPHERIQUE_TOP.x, z - TELEPHERIQUE_TOP.z) < 36) continue;
    if (Math.hypot(x - TELEPHERIQUE_BOTTOM.x, z - TELEPHERIQUE_BOTTOM.z) < 28) continue;

    const s = 1.1 + (i % 8) * 0.35;
    rockCoords.push({
      x,
      z,
      sx: s * (0.9 + (i % 3) * 0.2),
      sy: s * 0.72,
      sz: s * (0.85 + ((i + 1) % 3) * 0.2),
      rot: i * 0.7,
    });
  }

  const rockGeo = new THREE.DodecahedronGeometry(1.6, 1);
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.92,
    metalness: 0.05,
    flatShading: true,
  });
  const rockInst = new THREE.InstancedMesh(rockGeo, rockMat, rockCoords.length);
  rockInst.castShadow = true;
  rockInst.receiveShadow = true;

  for (let i = 0; i < rockCoords.length; i++) {
    const rc = rockCoords[i];
    const y = getTerrainHeight(rc.x, rc.z);
    dummy.position.set(rc.x, y - 0.3, rc.z);
    dummy.rotation.set(rc.rot * 0.4, rc.rot, rc.rot * 0.2);
    dummy.scale.set(rc.sx, rc.sy, rc.sz);
    dummy.updateMatrix();
    rockInst.setMatrixAt(i, dummy.matrix);
    const lum = 0.35 + (i % 5) * 0.05;
    pineTint.setRGB(lum, lum + 0.02, lum + 0.05);
    rockInst.setColorAt(i, pineTint);

    if (Math.abs(rc.x) < 620 && rc.z > -840 && rc.z < 840) {
      obstacleCircles.push({
        x: rc.x,
        z: rc.z,
        radius: Math.max(rc.sx, rc.sz) * 1.35,
        height: rc.sy * 2,
      });
    }
  }
  rockInst.instanceMatrix.needsUpdate = true;
  if (rockInst.instanceColor) rockInst.instanceColor.needsUpdate = true;
  rockInst.computeBoundingSphere();
  scene.add(rockInst);
  disposables.push(rockGeo, rockMat);

  // 16. Dynamic Seasonal Events at Place de Noël (Night Fireworks & Weekend Pop-Up Market)
  const seasonalEvents = new SeasonalEventsManager(scene, sharedMats, textures, isSoftwareGl);
  for (const col of seasonalEvents.getColliders()) {
    orientedObstacleBoxes.push(col);
  }
  for (const evNpc of seasonalEvents.getEventNpcs()) {
    animatedNpcs.push(evNpc);
  }

  return {
    obstacleBoxes,
    obstacleCircles,
    orientedObstacleBoxes,
    interactiveProps,
    chalets,
    chaletOrder,
    hearthPositions,
    chaletPositions,
    animatedChairs,
    bullwheels,
    fireMeshes,
    fireLights,
    animatedNpcs,
    badgeMeshes,
    gateMeshes,
    villagePointLights,
    sharedMats,
    smokeSources,
    seasonalEvents,
    updateCinemaScreen: cinema.updateScreen,
    getCinemaFilmTitle: cinema.getCurrentFilmTitle,
    updateReindeerPaddock: reindeerPaddock.updateReindeer,
    dispose: () => {
      seasonalEvents.dispose();
      sharedMats.dispose();
      for (const d of disposables) d.dispose();
    },
  };
}
