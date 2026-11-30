import * as THREE from 'three';
import { AlpineAudioEngine } from './audio';
import { createNpcRig, NpcRig, SharedMaterials } from './models';
import { getTerrainHeight, VILLAGE_CENTER } from './terrain';
import { ProceduralTextures } from './textures';
import {
  AtmospherePreset,
  GamePhase,
  NpcDef,
  OrientedObstacleBox,
  SeasonalEventMode,
  SeasonalEventSnapshot,
} from './types';

export interface SeasonalNpcEntry {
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

interface PopUpBoothDef {
  id: string;
  title: string;
  subtitle: string;
  x: number;
  z: number;
  ry: number;
  stripeColorA: string;
  stripeColorB: string;
  theme: 'raclette' | 'toys' | 'chestnuts' | 'knitwear';
  vendor: {
    id: string;
    name: string;
    role: string;
    coatColor: number;
    hatColor: number;
    scarfColor: number;
    lines: string[];
    topics: Array<{ label: string; reply: string }>;
  };
}

interface PopUpBoothInstance {
  def: PopUpBoothDef;
  group: THREE.Group;
  collider: OrientedObstacleBox;
  vendorNpc: SeasonalNpcEntry;
  vendorFrontX: number;
  vendorFrontZ: number;
  browseSpotX: number;
  browseSpotZ: number;
  browseYaw: number;
  lanternBulbs: THREE.Mesh[];
  steamMesh?: THREE.Mesh;
}

interface ShopperAgent {
  npc: SeasonalNpcEntry;
  state: 'walking' | 'browsing';
  boothIndex: number;
  stateTimer: number;
  stridePhase: number;
  browseDuration: number;
  dirStep: 1 | -1;
}

interface FireworkRocket {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  fuseTime: number;
  style: 'chrysanthemum' | 'willow' | 'ring' | 'crown';
  colorA: THREE.Color;
  colorB: THREE.Color;
  trailTimer: number;
}

interface FireworkParticle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  maxAge: number;
  gravity: number;
  drag: number;
  r: number;
  g: number;
  b: number;
}

interface BurstLightSlot {
  light: THREE.PointLight;
  age: number;
  maxAge: number;
  peakIntensity: number;
}

export interface SeasonalEventsUpdateContext {
  dt: number;
  elapsed: number;
  phase: GamePhase;
  dayTimeProgress: number;
  atmosphere: AtmospherePreset;
  playerX: number;
  playerY: number;
  playerZ: number;
  insideBuilding: string | null;
  audio: AlpineAudioEngine;
}

const POPUP_BOOTHS: PopUpBoothDef[] = [
  {
    id: 'popup-raclette',
    title: 'Raclette & Fondue',
    subtitle: 'Fromages d’alpage fondants',
    x: -16.5,
    z: 282,
    ry: Math.atan2(16.5, 23),
    stripeColorA: '#b91c1c',
    stripeColorB: '#fef3c7',
    theme: 'raclette',
    vendor: {
      id: 'popup-vendor-lucie',
      name: 'Lucie',
      role: 'Stand Pop-Up · Raclette Express',
      coatColor: 0x991b1b,
      hatColor: 0xfef3c7,
      scarfColor: 0x166534,
      lines: [
        'Le marché éphémère du week-end bat son plein sur la Place de Noël ! Une demi-meule de raclette fumante, ça te tente ?',
        'Le soir, dès que nos stands plient bagage, le grand feu d’artifice illumine tout le Grand Sapin juste au-dessus !',
      ],
      topics: [
        {
          label: 'Raclette alpine',
          reply: 'Fromage d’estive affiné 6 mois en cave, servi sur pain de campagne grillé et pommes de terre chaudes.',
        },
        {
          label: 'Programme du soir',
          reply: 'Reste sur la Place de Noël au crépuscule pour assister au spectacle pyrotechnique au-dessus du sapin !',
        },
      ],
    },
  },
  {
    id: 'popup-toys',
    title: 'Jouets des Alpes',
    subtitle: 'Trains & petits chamois en bois',
    x: 17.5,
    z: 281,
    ry: Math.atan2(-17.5, 24),
    stripeColorA: '#166534',
    stripeColorB: '#fef9c3',
    theme: 'toys',
    vendor: {
      id: 'popup-vendor-bastien',
      name: 'Bastien',
      role: 'Stand Pop-Up · Jouets en Bois',
      coatColor: 0x166534,
      hatColor: 0xdc2626,
      scarfColor: 0xfef3c7,
      lines: [
        'Bienvenue à notre échoppe du week-end ! Tous nos petits trains en hêtre et luges miniatures sont sculptés à la main.',
        'Les promeneurs passent d’un stand à l’autre toute la journée avant le bouquet final de ce soir !',
      ],
      topics: [
        {
          label: 'Artisanat',
          reply: 'Chaque jouet est huilé à la cire d’abeille des montagnes pour briller sous les guirlandes.',
        },
        {
          label: 'Cadeaux',
          reply: 'Victor au grand chalet permanent partage aussi ses sculptures de mélèze juste à côté.',
        },
      ],
    },
  },
  {
    id: 'popup-chestnuts',
    title: 'Marrons & Gaufres',
    subtitle: 'Grillés au feu de bois',
    x: 16.5,
    z: 329,
    ry: Math.atan2(-16.5, -24),
    stripeColorA: '#9a3412',
    stripeColorB: '#fef3c7',
    theme: 'chestnuts',
    vendor: {
      id: 'popup-vendor-chloe',
      name: 'Chloé',
      role: 'Stand Pop-Up · Marrons & Gaufres',
      coatColor: 0xb45309,
      hatColor: 0x1e293b,
      scarfColor: 0xfde047,
      lines: [
        'Approche te réchauffer les mains près du poêle à marrons ! Gaufres croustillantes à la vanille et cannelle toutes chaudes.',
        'C’est le meilleur poste d’observation sur la place pour admirer les badauds du marché éphémère !',
      ],
      topics: [
        {
          label: 'Gaufres chaudes',
          reply: 'Pâte levée au beurre de ferme et sucre perlé caramélisé à la minute.',
        },
        {
          label: 'Feu d’artifice',
          reply: 'À la tombée de la nuit, les fusées décollent juste derrière nous vers le ciel étoilé !',
        },
      ],
    },
  },
  {
    id: 'popup-knitwear',
    title: 'Laines & Bonnets',
    subtitle: 'Tricots doux de Val-Blanche',
    x: -16.5,
    z: 329,
    ry: Math.atan2(16.5, -24),
    stripeColorA: '#1d4ed8',
    stripeColorB: '#f8fafc',
    theme: 'knitwear',
    vendor: {
      id: 'popup-vendor-margot',
      name: 'Margot',
      role: 'Stand Pop-Up · Laines & Bonnets',
      coatColor: 0x1e40af,
      hatColor: 0xfef3c7,
      scarfColor: 0xef4444,
      lines: [
        'Écharpes en laine mérinos, bonnets à pompon et moufles brodées pour affronter le vent du glacier !',
        'Tu peux aussi personnaliser ton propre bonnet et tes tenues dans le menu Vestiaire.',
      ],
      topics: [
        {
          label: 'Laine d’altitude',
          reply: 'Nos troupeaux pâturent en été juste au-dessus du Lac Gelé !',
        },
        {
          label: 'Atelier du village',
          reply: 'N’hésite pas à personnaliser les couleurs des chalets de la place avec la touche G.',
        },
      ],
    },
  },
];

const SHOPPER_SPECS = [
  {
    id: 'popup-shopper-elodie',
    name: 'Élodie',
    role: 'Visiteuse du Marché Pop-Up',
    coatColor: 0xbe185d,
    hatColor: 0xfef3c7,
    scarfColor: 0x38bdf8,
    startBooth: 0,
    dirStep: 1 as const,
    lines: [
      'J’adore quand les stands éphémères du week-end s’installent autour du Grand Sapin ! On dirait une carte postale vivante.',
      'Entre les gaufres de Chloé et la raclette de Lucie, impossible de choisir !',
    ],
    topics: [
      {
        label: 'Marché du Week-End',
        reply: 'Quatre échoppes temporaires animent la Place de Noël toute la journée avec des spécialités différentes.',
      },
    ],
  },
  {
    id: 'popup-shopper-mathis',
    name: 'Mathis',
    role: 'Promeneur · Place de Noël',
    coatColor: 0x0f766e,
    hatColor: 0x1e293b,
    scarfColor: 0xf59e0b,
    startBooth: 1,
    dirStep: 1 as const,
    lines: [
      'Je fais le tour complet des stands pour choisir un petit train en bois et un bonnet bien chaud avant ce soir !',
      'Ne manque surtout pas le feu d’artifice nocturne au-dessus de la place dès le crépuscule.',
    ],
    topics: [
      {
        label: 'Spectacle de nuit',
        reply: 'Des gerbes dorées et émeraude illuminent toutes les façades des chalets à la nuit tombée.',
      },
    ],
  },
  {
    id: 'popup-shopper-claire',
    name: 'Clara',
    role: 'Gourmande · Place de Noël',
    coatColor: 0x6d28d9,
    hatColor: 0xfde047,
    scarfColor: 0xf8fafc,
    startBooth: 2,
    dirStep: -1 as const,
    lines: [
      'L’odeur des marrons grillés mélangée à la musique d’hiver sur la place… c’est magique !',
      'J’attends la tombée du jour pour regarder les fusées éclater au-dessus du Grand Sapin.',
    ],
    topics: [
      {
        label: 'Ambiance festive',
        reply: 'Les guirlandes et les braseros gardent toute la place bien chaleureuse.',
      },
    ],
  },
  {
    id: 'popup-shopper-theo',
    name: 'Théo',
    role: 'Photographe · Place de Noël',
    coatColor: 0x334155,
    hatColor: 0xdc2626,
    scarfColor: 0xfef3c7,
    startBooth: 3,
    dirStep: -1 as const,
    lines: [
      'Je repère les meilleurs angles entre les auvents rayés du marché et le clocher de la chapelle pour ce soir !',
      'Quand le feu d’artifice démarre, la neige reflète toutes les couleurs des fusées.',
    ],
    topics: [
      {
        label: 'Astuce photo',
        reply: 'Passe en vue panoramique ou première personne (P) près des braseros pour profiter du spectacle.',
      },
    ],
  },
];

const FIREWORK_PALETTE = [
  new THREE.Color(0xffcf56), // Warm Gold
  new THREE.Color(0xff4d6d), // Crimson Rose
  new THREE.Color(0x34d399), // Alpine Emerald
  new THREE.Color(0x38bdf8), // Glacier Cyan
  new THREE.Color(0xc084fc), // Aurora Violet
  new THREE.Color(0xfb923c), // Amber Tangerine
  new THREE.Color(0xf8fafc), // Silver Spark
];

const MORTAR_PADS: Array<[number, number]> = [
  [-8.5, 319],
  [8.5, 319],
  [0, 333],
];

export class SeasonalEventsManager {
  private scene: THREE.Scene;
  private isSoftwareGl: boolean;
  private disposables: Array<{ dispose: () => void }> = [];

  private mode: SeasonalEventMode = 'auto';
  private marketActive = true;
  private fireworksActive = false;
  private marketScale = 1;
  private hadMarketAnnouncement = false;

  private rootGroup = new THREE.Group();
  private marketGroup = new THREE.Group();
  private fireworksGroup = new THREE.Group();
  private booths: PopUpBoothInstance[] = [];
  private shoppers: ShopperAgent[] = [];
  private allEventNpcs: SeasonalNpcEntry[] = [];
  private colliders: OrientedObstacleBox[] = [];

  // Firework particle system (zero GC per frame)
  private fwPoints: THREE.Points;
  private fwGeo: THREE.BufferGeometry;
  private fwMat: THREE.PointsMaterial;
  private fwPositions: Float32Array;
  private fwColors: Float32Array;
  private fwCount: number;
  private fwParticles: FireworkParticle[] = [];
  private fwCursor = 0;

  private rockets: FireworkRocket[] = [];
  private launchCooldown = 0.8;
  private salvoRemaining = 0;
  private salvoSpacing = 0;
  private burstLights: BurstLightSlot[] = [];
  private mortarMeshes: THREE.Group[] = [];

  private tmpColor = new THREE.Color();

  constructor(
    scene: THREE.Scene,
    sharedMats: SharedMaterials,
    textures: ProceduralTextures,
    isSoftwareGl: boolean
  ) {
    this.scene = scene;
    this.isSoftwareGl = isSoftwareGl;

    this.rootGroup.add(this.marketGroup);
    this.rootGroup.add(this.fireworksGroup);
    this.scene.add(this.rootGroup);

    this.buildPopUpMarket(sharedMats);
    this.buildMortarPads(sharedMats);

    this.fwCount = isSoftwareGl ? 680 : 1280;
    this.fwPositions = new Float32Array(this.fwCount * 3);
    this.fwColors = new Float32Array(this.fwCount * 3);
    for (let i = 0; i < this.fwCount; i++) {
      this.fwPositions[i * 3 + 1] = -999;
      this.fwParticles.push({
        active: false,
        x: 0,
        y: -999,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        age: 0,
        maxAge: 1,
        gravity: 9.8,
        drag: 1.6,
        r: 1,
        g: 1,
        b: 1,
      });
    }

    this.fwGeo = new THREE.BufferGeometry();
    this.fwGeo.setAttribute('position', new THREE.BufferAttribute(this.fwPositions, 3));
    this.fwGeo.setAttribute('color', new THREE.BufferAttribute(this.fwColors, 3));
    this.fwMat = new THREE.PointsMaterial({
      size: isSoftwareGl ? 0.92 : 0.78,
      map: textures.particleSoft,
      vertexColors: true,
      transparent: true,
      opacity: 0.96,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.fwPoints = new THREE.Points(this.fwGeo, this.fwMat);
    this.fwPoints.frustumCulled = false;
    this.fireworksGroup.add(this.fwPoints);
    this.disposables.push(this.fwGeo, this.fwMat);

    for (let i = 0; i < 6; i++) {
      this.rockets.push({
        active: false,
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        age: 0,
        fuseTime: 1.2,
        style: 'chrysanthemum',
        colorA: new THREE.Color(0xffcf56),
        colorB: new THREE.Color(0xff4d6d),
        trailTimer: 0,
      });
    }

    for (let i = 0; i < 2; i++) {
      const light = new THREE.PointLight(0xffcf56, 0, 74, 1.35);
      light.position.set(0, 35, 305);
      this.fireworksGroup.add(light);
      this.burstLights.push({
        light,
        age: 1,
        maxAge: 1,
        peakIntensity: 0,
      });
    }

    this.syncVisibilityImmediate();
  }

  public getColliders(): OrientedObstacleBox[] {
    return this.colliders;
  }

  public getEventNpcs(): SeasonalNpcEntry[] {
    return this.allEventNpcs;
  }

  public getMode(): SeasonalEventMode {
    return this.mode;
  }

  public setMode(next: SeasonalEventMode): void {
    this.mode = next;
    if (next === 'night_fireworks' || next === 'both') {
      this.triggerSalvo(3);
    }
  }

  public triggerSalvo(count = 5): void {
    this.salvoRemaining = Math.max(this.salvoRemaining, count);
    this.salvoSpacing = 0.04;
  }

  public getSnapshot(playerX: number, playerZ: number): SeasonalEventSnapshot {
    const distanceToSquareM = Math.round(
      Math.hypot(playerX - VILLAGE_CENTER.x, playerZ - VILLAGE_CENTER.z)
    );

    let activeLabel = 'Aucun événement actif';
    let activeSubtitle = 'Place de Noël calme';

    if (this.marketActive && this.fireworksActive) {
      activeLabel = 'Marché Pop-Up & Feu d’Artifice';
      activeSubtitle = 'Échoppes animées & spectacle pyrotechnique sur la place';
    } else if (this.fireworksActive) {
      activeLabel = 'Feu d’Artifice Nocturne';
      activeSubtitle = 'Bouquets lumineux au-dessus de la Place de Noël';
    } else if (this.marketActive) {
      activeLabel = 'Marché Pop-Up du Week-End';
      activeSubtitle = 'Échoppes gourmandes et villageois animés sur la place';
    } else if (this.mode === 'auto') {
      activeSubtitle = 'Prochain événement au lever du jour ou à la nuit';
    }

    return {
      mode: this.mode,
      marketActive: this.marketActive,
      fireworksActive: this.fireworksActive,
      activeLabel,
      activeSubtitle,
      distanceToSquareM,
    };
  }

  private createStripedCanopyTexture(colorA: string, colorB: string): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    const stripes = 8;
    const sw = 256 / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
      ctx.fillRect(i * sw, 0, sw + 1, 256);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, 224, 256, 32);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    this.disposables.push(tex);
    return tex;
  }

  private createChalkboardTexture(title: string, subtitle: string, accent: string): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 96;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#1b2432';
    ctx.fillRect(0, 0, 256, 96);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, 246, 86);
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 128, 42);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '15px sans-serif';
    ctx.fillText(subtitle, 128, 70);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    this.disposables.push(tex);
    return tex;
  }

  private buildPopUpMarket(mats: SharedMaterials): void {
    const poleGeo = new THREE.CylinderGeometry(0.065, 0.075, 2.75, 8);
    const deckGeo = new THREE.BoxGeometry(3.8, 0.14, 2.5);
    const counterGeo = new THREE.BoxGeometry(3.55, 0.96, 0.72);
    const canopyGeo = new THREE.BoxGeometry(4.1, 0.14, 2.95);
    const valanceGeo = new THREE.BoxGeometry(4.1, 0.24, 0.08);
    const signGeo = new THREE.PlaneGeometry(2.3, 0.85);
    const bulbGeo = new THREE.SphereGeometry(0.075, 6, 6);
    const flagGeo = new THREE.ConeGeometry(0.14, 0.28, 3);
    flagGeo.rotateX(Math.PI);

    this.disposables.push(
      poleGeo,
      deckGeo,
      counterGeo,
      canopyGeo,
      valanceGeo,
      signGeo,
      bulbGeo,
      flagGeo
    );

    for (let i = 0; i < POPUP_BOOTHS.length; i++) {
      const def = POPUP_BOOTHS[i];
      const gy = getTerrainHeight(def.x, def.z);
      const group = new THREE.Group();
      group.position.set(def.x, gy, def.z);
      group.rotation.y = def.ry;

      const deck = new THREE.Mesh(deckGeo, mats.darkTimberMat);
      deck.position.y = 0.07;
      deck.receiveShadow = true;
      group.add(deck);

      const counter = new THREE.Mesh(counterGeo, mats.interiorWoodMat);
      counter.position.set(0, 0.62, 0.78);
      counter.castShadow = true;
      counter.receiveShadow = true;
      group.add(counter);

      // 4 slender painted corner posts
      const postColor = new THREE.MeshStandardMaterial({
        color: def.stripeColorA,
        roughness: 0.7,
      });
      this.disposables.push(postColor);
      for (const [px, pz] of [
        [-1.78, -1.08],
        [1.78, -1.08],
        [-1.78, 1.08],
        [1.78, 1.08],
      ] as const) {
        const pole = new THREE.Mesh(poleGeo, postColor);
        pole.position.set(px, 1.48, pz);
        pole.castShadow = true;
        group.add(pole);
      }

      // Striped fabric pop-up awning
      const stripeTex = this.createStripedCanopyTexture(def.stripeColorA, def.stripeColorB);
      const canopyMat = new THREE.MeshStandardMaterial({
        map: stripeTex,
        roughness: 0.76,
      });
      this.disposables.push(canopyMat);
      const canopy = new THREE.Mesh(canopyGeo, canopyMat);
      canopy.position.set(0, 2.88, 0);
      canopy.rotation.x = 0.11;
      canopy.castShadow = true;
      group.add(canopy);

      const frontValance = new THREE.Mesh(valanceGeo, canopyMat);
      frontValance.position.set(0, 2.62, 1.42);
      group.add(frontValance);

      // Chalkboard sign banner on front edge
      const signTex = this.createChalkboardTexture(def.title, def.subtitle, def.stripeColorA);
      const signMat = new THREE.MeshBasicMaterial({ map: signTex });
      this.disposables.push(signMat);
      const signMesh = new THREE.Mesh(signGeo, signMat);
      signMesh.position.set(0, 2.26, 1.46);
      group.add(signMesh);

      // Bunting & warm bulbs along the awning front
      const lanternBulbs: THREE.Mesh[] = [];
      for (let b = -3; b <= 3; b++) {
        const bx = b * 0.54;
        const bulbMat = b % 2 === 0 ? mats.lampGlowMat : mats.goldMat;
        const bulb = new THREE.Mesh(bulbGeo, bulbMat);
        bulb.position.set(bx, 2.46, 1.44);
        group.add(bulb);
        lanternBulbs.push(bulb);

        if (b > -3 && b < 3) {
          const flag = new THREE.Mesh(
            flagGeo,
            Math.abs(b) % 2 === 1 ? postColor : mats.goldMat
          );
          flag.position.set(bx + 0.27, 2.45, 1.44);
          group.add(flag);
        }
      }

      // Theme-specific merchandise on the counter!
      const cY = 1.1;
      let steamMesh: THREE.Mesh | undefined;
      if (def.theme === 'raclette') {
        const caquelon = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.22, 0.26, 12),
          mats.copperMat
        );
        caquelon.position.set(-0.95, cY + 0.13, 0.78);
        const cheeseMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.45 });
        this.disposables.push(caquelon.geometry, cheeseMat);
        const cheese = new THREE.Mesh(
          new THREE.CylinderGeometry(0.26, 0.28, 0.16, 12, 1, false, 0, Math.PI),
          cheeseMat
        );
        cheese.position.set(0.15, cY + 0.08, 0.78);
        const baguette = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.07, 0.42, 4, 8),
          mats.plasterOchreMat
        );
        baguette.rotation.z = Math.PI / 2;
        baguette.position.set(0.95, cY + 0.07, 0.8);
        const steamGeo = new THREE.SphereGeometry(0.2, 8, 8);
        const steamMat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.26,
          depthWrite: false,
        });
        steamMesh = new THREE.Mesh(steamGeo, steamMat);
        steamMesh.position.set(-0.95, cY + 0.45, 0.78);
        this.disposables.push(cheese.geometry, baguette.geometry, steamGeo, steamMat);
        group.add(caquelon, cheese, baguette, steamMesh);
      } else if (def.theme === 'toys') {
        const trainBody = new THREE.Mesh(
          new THREE.BoxGeometry(0.46, 0.22, 0.22),
          mats.festiveRedMat
        );
        trainBody.position.set(-0.85, cY + 0.11, 0.78);
        const trainCab = new THREE.Mesh(
          new THREE.BoxGeometry(0.2, 0.34, 0.22),
          mats.festiveGreenMat
        );
        trainCab.position.set(-0.98, cY + 0.17, 0.78);
        const gift1 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.3, 0.36), mats.goldMat);
        gift1.position.set(0.1, cY + 0.15, 0.78);
        const toySled = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 0.26), mats.timberMat);
        toySled.position.set(0.95, cY + 0.06, 0.78);
        this.disposables.push(trainBody.geometry, trainCab.geometry, gift1.geometry, toySled.geometry);
        group.add(trainBody, trainCab, gift1, toySled);
      } else if (def.theme === 'chestnuts') {
        const pan = new THREE.Mesh(
          new THREE.CylinderGeometry(0.34, 0.3, 0.18, 12),
          mats.steelMat
        );
        pan.position.set(-0.9, cY + 0.09, 0.78);
        const tray = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.06, 0.48), mats.interiorWoodMat);
        tray.position.set(0.2, cY + 0.03, 0.78);
        const waffleA = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.22), mats.plasterOchreMat);
        waffleA.position.set(0.05, cY + 0.09, 0.78);
        const waffleB = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.22), mats.plasterOchreMat);
        waffleB.position.set(0.38, cY + 0.09, 0.78);
        const steamGeo = new THREE.SphereGeometry(0.2, 8, 8);
        const steamMat = new THREE.MeshBasicMaterial({
          color: 0xfff7ed,
          transparent: true,
          opacity: 0.24,
          depthWrite: false,
        });
        steamMesh = new THREE.Mesh(steamGeo, steamMat);
        steamMesh.position.set(-0.9, cY + 0.36, 0.78);
        this.disposables.push(pan.geometry, tray.geometry, waffleA.geometry, waffleB.geometry, steamGeo, steamMat);
        group.add(pan, tray, waffleA, waffleB, steamMesh);
      } else {
        const basket = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.24, 0.28, 10),
          mats.plasterOchreMat
        );
        basket.position.set(-0.88, cY + 0.14, 0.78);
        const scarfStackA = new THREE.Mesh(
          new THREE.BoxGeometry(0.45, 0.12, 0.34),
          mats.festiveRedMat
        );
        scarfStackA.position.set(0.05, cY + 0.06, 0.78);
        const scarfStackB = new THREE.Mesh(
          new THREE.BoxGeometry(0.42, 0.12, 0.32),
          mats.festiveGreenMat
        );
        scarfStackB.position.set(0.05, cY + 0.18, 0.78);
        const hatDisplay = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 10, 8),
          mats.goldMat
        );
        hatDisplay.position.set(0.92, cY + 0.16, 0.78);
        this.disposables.push(
          basket.geometry,
          scarfStackA.geometry,
          scarfStackB.geometry,
          hatDisplay.geometry
        );
        group.add(basket, scarfStackA, scarfStackB, hatDisplay);
      }

      this.marketGroup.add(group);

      const cos = Math.cos(def.ry);
      const sin = Math.sin(def.ry);
      const collider: OrientedObstacleBox = {
        x: def.x,
        z: def.z,
        cos,
        sin,
        halfW: 2.05,
        halfD: 1.45,
        minY: gy - 0.5,
        maxY: gy + 3.2,
        disabled: false,
      };
      this.colliders.push(collider);

      // Compute vendor standing position behind counter (local z = -0.35)
      const vx = def.x + (-0.35) * sin;
      const vz = def.z + (-0.35) * cos;
      // Compute shopper browsing spot in front of counter (local z = +1.95)
      const bx = def.x + 1.95 * sin;
      const bz = def.z + 1.95 * cos;

      const vendorDef: NpcDef = {
        id: def.vendor.id,
        name: def.vendor.name,
        role: def.vendor.role,
        x: vx,
        z: vz,
        yaw: def.ry,
        coatColor: def.vendor.coatColor,
        hatColor: def.vendor.hatColor,
        scarfColor: def.vendor.scarfColor,
        patrolRadius: 0,
        activity: def.theme === 'raclette' || def.theme === 'chestnuts' ? 'cook' : 'stand',
        baseYOffset: 0.14,
        lines: def.vendor.lines,
        topics: def.vendor.topics,
      };
      const vendorRig = createNpcRig(
        vendorDef.coatColor,
        vendorDef.hatColor,
        vendorDef.scarfColor,
        vendorDef.activity
      );
      vendorRig.root.position.set(vx, gy + 0.14, vz);
      vendorRig.root.rotation.y = def.ry;
      this.marketGroup.add(vendorRig.root);

      const vendorNpc: SeasonalNpcEntry = {
        def: vendorDef,
        rig: vendorRig,
        baseX: vx,
        baseZ: vz,
        x: vx,
        z: vz,
        yaw: def.ry,
        phaseOffset: i * 1.9,
        isEventManaged: true,
      };
      this.allEventNpcs.push(vendorNpc);

      this.booths.push({
        def,
        group,
        collider,
        vendorNpc,
        vendorFrontX: vx,
        vendorFrontZ: vz,
        browseSpotX: bx,
        browseSpotZ: bz,
        browseYaw: def.ry + Math.PI,
        lanternBulbs,
        steamMesh,
      });
    }

    // Spawn 4 animated strolling & browsing shoppers moving between the pop-up booths!
    for (let s = 0; s < SHOPPER_SPECS.length; s++) {
      const sp = SHOPPER_SPECS[s];
      const booth = this.booths[sp.startBooth];
      // Slight lateral offset at counter so two shoppers never stack
      const sideOffset = (s % 2 === 0 ? -0.55 : 0.55);
      const sx = booth.browseSpotX + Math.cos(booth.def.ry) * sideOffset;
      const sz = booth.browseSpotZ - Math.sin(booth.def.ry) * sideOffset;
      const sy = getTerrainHeight(sx, sz);

      const npcDef: NpcDef = {
        id: sp.id,
        name: sp.name,
        role: sp.role,
        x: sx,
        z: sz,
        yaw: booth.browseYaw,
        coatColor: sp.coatColor,
        hatColor: sp.hatColor,
        scarfColor: sp.scarfColor,
        patrolRadius: 0,
        activity: 'walk',
        lines: sp.lines,
        topics: sp.topics,
      };
      const rig = createNpcRig(sp.coatColor, sp.hatColor, sp.scarfColor, 'walk');
      rig.root.position.set(sx, sy, sz);
      rig.root.rotation.y = booth.browseYaw;
      this.marketGroup.add(rig.root);

      const entry: SeasonalNpcEntry = {
        def: npcDef,
        rig,
        baseX: sx,
        baseZ: sz,
        x: sx,
        z: sz,
        yaw: booth.browseYaw,
        phaseOffset: s * 2.13 + 0.5,
        isEventManaged: true,
      };
      this.allEventNpcs.push(entry);

      this.shoppers.push({
        npc: entry,
        state: s % 2 === 0 ? 'browsing' : 'walking',
        boothIndex: sp.startBooth,
        stateTimer: 1.5 + s * 1.1,
        stridePhase: s * 1.4,
        browseDuration: 4.5 + s * 0.6,
        dirStep: sp.dirStep,
      });
    }
  }

  private buildMortarPads(mats: SharedMaterials): void {
    const rackGeo = new THREE.BoxGeometry(1.1, 0.25, 0.55);
    const tubeGeo = new THREE.CylinderGeometry(0.08, 0.09, 0.62, 8);
    this.disposables.push(rackGeo, tubeGeo);

    for (const [mx, mz] of MORTAR_PADS) {
      const pad = new THREE.Group();
      const my = getTerrainHeight(mx, mz);
      pad.position.set(mx, my, mz);
      const rack = new THREE.Mesh(rackGeo, mats.darkTimberMat);
      rack.position.y = 0.12;
      pad.add(rack);
      for (const tx of [-0.32, 0, 0.32]) {
        const tube = new THREE.Mesh(tubeGeo, mats.steelMat);
        tube.position.set(tx, 0.36, 0);
        tube.rotation.x = tx * 0.15;
        pad.add(tube);
      }
      this.fireworksGroup.add(pad);
      this.mortarMeshes.push(pad);
    }
  }

  private syncVisibilityImmediate(): void {
    this.marketGroup.visible = this.marketActive;
    for (const b of this.booths) {
      b.collider.disabled = !this.marketActive;
    }
    for (const npc of this.allEventNpcs) {
      npc.rig.root.visible = this.marketActive;
    }
    for (const pad of this.mortarMeshes) {
      pad.visible = this.fireworksActive;
    }
  }

  private spawnFireworkParticle(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    maxAge: number,
    gravity: number,
    drag: number,
    color: THREE.Color
  ): void {
    const slot = this.fwParticles[this.fwCursor];
    this.fwCursor = (this.fwCursor + 1) % this.fwCount;
    slot.active = true;
    slot.x = x;
    slot.y = y;
    slot.z = z;
    slot.vx = vx;
    slot.vy = vy;
    slot.vz = vz;
    slot.age = 0;
    slot.maxAge = maxAge;
    slot.gravity = gravity;
    slot.drag = drag;
    slot.r = color.r;
    slot.g = color.g;
    slot.b = color.b;
  }

  private launchOneRocket(distToSquare: number, isInside: boolean, playSound: boolean): void {
    for (let i = 0; i < this.rockets.length; i++) {
      const r = this.rockets[i];
      if (r.active) continue;

      const pad = MORTAR_PADS[Math.floor(Math.random() * MORTAR_PADS.length)];
      const gy = getTerrainHeight(pad[0], pad[1]);
      const styles: Array<FireworkRocket['style']> = [
        'chrysanthemum',
        'willow',
        'ring',
        'crown',
      ];
      const style = styles[Math.floor(Math.random() * styles.length)];
      const idxA = Math.floor(Math.random() * FIREWORK_PALETTE.length);
      const idxB = (idxA + 1 + Math.floor(Math.random() * (FIREWORK_PALETTE.length - 1))) % FIREWORK_PALETTE.length;

      r.active = true;
      r.x = pad[0] + (Math.random() - 0.5) * 0.5;
      r.y = gy + 0.7;
      r.z = pad[1] + (Math.random() - 0.5) * 0.5;
      // Aim smoothly up over Place de Noël center (0, 305)
      const targetX = (Math.random() - 0.5) * 22;
      const targetZ = 305 + (Math.random() - 0.5) * 20;
      const fuse = 1.15 + Math.random() * 0.4;
      r.vx = (targetX - r.x) / fuse;
      r.vz = (targetZ - r.z) / fuse;
      r.vy = 26 + Math.random() * 10;
      r.age = 0;
      r.fuseTime = fuse;
      r.style = style;
      r.colorA.copy(FIREWORK_PALETTE[idxA]);
      r.colorB.copy(FIREWORK_PALETTE[idxB]);
      r.trailTimer = 0;

      if (playSound) {
        return; // caller handles audio or we invoke directly:
      }
      return;
    }
    void distToSquare;
    void isInside;
  }

  private detonateRocket(
    r: FireworkRocket,
    distToSquare: number,
    isInside: boolean,
    playSound: boolean
  ): void {
    const countBase = this.isSoftwareGl ? 62 : 115;

    if (r.style === 'ring') {
      const tiltX = (Math.random() - 0.5) * 0.65;
      const tiltZ = (Math.random() - 0.5) * 0.65;
      const cosX = Math.cos(tiltX);
      const sinX = Math.sin(tiltX);
      const cosZ = Math.cos(tiltZ);
      const sinZ = Math.sin(tiltZ);
      const speed = 15 + Math.random() * 4;
      const n = Math.round(countBase * 0.85);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const rx = Math.cos(a) * speed;
        const rz = Math.sin(a) * speed;
        const ry1 = -rz * sinX;
        const rz1 = rz * cosX;
        const vx = rx * cosZ - ry1 * sinZ;
        const vy = rx * sinZ + ry1 * cosZ;
        this.spawnFireworkParticle(
          r.x,
          r.y,
          r.z,
          vx,
          vy,
          rz1,
          1.4 + Math.random() * 0.45,
          6.8,
          1.45,
          i % 2 === 0 ? r.colorA : r.colorB
        );
      }
    } else if (r.style === 'willow') {
      for (let i = 0; i < countBase; i++) {
        const u = Math.random() * 2 - 1;
        const theta = Math.random() * Math.PI * 2;
        const s = Math.sqrt(Math.max(0, 1 - u * u));
        const speed = 9 + Math.random() * 7;
        this.tmpColor.copy(FIREWORK_PALETTE[0]).lerp(r.colorA, 0.35);
        this.spawnFireworkParticle(
          r.x,
          r.y,
          r.z,
          s * Math.cos(theta) * speed,
          u * speed + 2.5,
          s * Math.sin(theta) * speed,
          2.0 + Math.random() * 0.75,
          5.6,
          1.25,
          this.tmpColor
        );
      }
    } else {
      const twoTone = r.style === 'crown';
      for (let i = 0; i < countBase; i++) {
        const u = Math.random() * 2 - 1;
        const theta = Math.random() * Math.PI * 2;
        const s = Math.sqrt(Math.max(0, 1 - u * u));
        const innerShell = twoTone && i % 3 === 0;
        const speed = innerShell ? 7.5 + Math.random() * 2.5 : 13.5 + Math.random() * 6.5;
        this.spawnFireworkParticle(
          r.x,
          r.y,
          r.z,
          s * Math.cos(theta) * speed,
          u * speed,
          s * Math.sin(theta) * speed,
          1.25 + Math.random() * 0.65,
          8.2,
          1.55,
          innerShell ? r.colorB : r.colorA
        );
      }
    }

    // Trigger dynamic burst PointLight illuminating Place de Noël
    let chosenSlot = this.burstLights[0];
    for (let i = 1; i < this.burstLights.length; i++) {
      if (this.burstLights[i].age / this.burstLights[i].maxAge > chosenSlot.age / chosenSlot.maxAge) {
        chosenSlot = this.burstLights[i];
      }
    }
    chosenSlot.light.position.set(r.x, r.y, r.z);
    chosenSlot.light.color.copy(r.colorA);
    chosenSlot.age = 0;
    chosenSlot.maxAge = 0.95;
    chosenSlot.peakIntensity = this.isSoftwareGl ? 42 : 70;
    chosenSlot.light.intensity = chosenSlot.peakIntensity;

    if (playSound) {
      // Dynamic burst boom + crackle audio
      void distToSquare;
      void isInside;
    }
  }

  public update(ctx: SeasonalEventsUpdateContext): void {
    const { dt, elapsed, phase, dayTimeProgress, atmosphere, playerX, playerZ, insideBuilding, audio } =
      ctx;

    const isNightWindow =
      atmosphere === 'dusk' || (dayTimeProgress >= 0.64 && dayTimeProgress < 0.96);

    let nextMarket = false;
    let nextFireworks = false;
    if (this.mode === 'auto') {
      nextMarket = !isNightWindow;
      nextFireworks = isNightWindow;
    } else if (this.mode === 'weekend_market') {
      nextMarket = true;
      nextFireworks = false;
    } else if (this.mode === 'night_fireworks') {
      nextMarket = false;
      nextFireworks = true;
    } else if (this.mode === 'both') {
      nextMarket = true;
      nextFireworks = true;
    }

    const distToSquare = Math.hypot(playerX - VILLAGE_CENTER.x, playerZ - VILLAGE_CENTER.z);
    const isInside = insideBuilding !== null;

    if (nextMarket && !this.marketActive && phase === 'playing' && this.hadMarketAnnouncement) {
      if (distToSquare < 140) {
        audio.playMarketBell();
      }
    }
    if (nextMarket) this.hadMarketAnnouncement = true;

    this.marketActive = nextMarket;
    this.fireworksActive = nextFireworks;

    // 1. Animate Weekend Market Pop-Up (smooth pop-in/out + vendor/shopper interaction)
    const targetMarketScale = this.marketActive ? 1 : 0.001;
    this.marketScale = THREE.MathUtils.damp(this.marketScale, targetMarketScale, 6.5, dt);
    const marketShown = this.marketScale > 0.03;
    this.marketGroup.visible = marketShown;

    for (let i = 0; i < this.booths.length; i++) {
      const b = this.booths[i];
      b.group.scale.set(1, this.marketScale, 1);
      // Enable booth collider only when market is up and player isn't standing directly inside it
      const distPlayerToBooth = Math.hypot(playerX - b.def.x, playerZ - b.def.z);
      b.collider.disabled = !this.marketActive || (this.marketScale < 0.5 && distPlayerToBooth < 2.8);

      if (b.steamMesh) {
        b.steamMesh.visible = marketShown;
        const pulse = (elapsed * 1.4 + i) % 1;
        b.steamMesh.position.y = 1.42 + pulse * 0.45;
        b.steamMesh.scale.setScalar(0.8 + pulse * 0.6);
        (b.steamMesh.material as THREE.MeshBasicMaterial).opacity = (1 - pulse) * 0.25;
      }
    }

    if (marketShown) {
      this.updatePopUpNpcs(dt, elapsed, phase, playerX, playerZ);
    } else {
      for (const npc of this.allEventNpcs) {
        npc.rig.root.visible = false;
      }
    }

    // 2. Animate Localized Night Fireworks above Place de Noël
    for (const pad of this.mortarMeshes) {
      pad.visible = this.fireworksActive;
    }

    if (this.fireworksActive || this.salvoRemaining > 0) {
      if (this.salvoRemaining > 0) {
        this.salvoSpacing -= dt;
        if (this.salvoSpacing <= 0) {
          this.salvoRemaining--;
          this.salvoSpacing = 0.24;
          const prevActive = this.rockets.filter((r) => r.active).length;
          this.launchOneRocket(distToSquare, isInside, true);
          if (phase === 'playing' && this.rockets.filter((r) => r.active).length > prevActive) {
            audio.playFireworkLaunch(distToSquare, isInside);
          }
        }
      } else if (this.fireworksActive) {
        this.launchCooldown -= dt;
        if (this.launchCooldown <= 0) {
          this.launchCooldown = 1.25 + Math.random() * 1.15;
          const prevActive = this.rockets.filter((r) => r.active).length;
          this.launchOneRocket(distToSquare, isInside, true);
          if (phase === 'playing' && this.rockets.filter((r) => r.active).length > prevActive) {
            audio.playFireworkLaunch(distToSquare, isInside);
          }
        }
      }
    }

    // Update active ascending rockets
    for (let i = 0; i < this.rockets.length; i++) {
      const r = this.rockets[i];
      if (!r.active) continue;
      r.age += dt;
      r.vy -= 5.8 * dt;
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.z += r.vz * dt;

      r.trailTimer -= dt;
      if (r.trailTimer <= 0) {
        r.trailTimer = 0.025;
        this.spawnFireworkParticle(
          r.x + (Math.random() - 0.5) * 0.15,
          r.y,
          r.z + (Math.random() - 0.5) * 0.15,
          (Math.random() - 0.5) * 1.2,
          -1.8 + Math.random() * 0.8,
          (Math.random() - 0.5) * 1.2,
          0.35 + Math.random() * 0.18,
          4.5,
          2.0,
          FIREWORK_PALETTE[0]
        );
      }

      if (r.age >= r.fuseTime) {
        r.active = false;
        this.detonateRocket(r, distToSquare, isInside, false);
        if (phase === 'playing') {
          audio.playFireworkBurst(distToSquare, isInside, r.style === 'willow');
        }
      }
    }

    // Update firework burst PointLights
    for (let i = 0; i < this.burstLights.length; i++) {
      const bl = this.burstLights[i];
      if (bl.age < bl.maxAge) {
        bl.age += dt;
        const u = THREE.MathUtils.clamp(bl.age / bl.maxAge, 0, 1);
        const fade = (1 - u) * (1 - u);
        bl.light.intensity = bl.peakIntensity * fade;
      } else {
        bl.light.intensity = 0;
      }
    }

    // Update firework GPU particle buffer (zero heap allocations)
    let anyParticles = false;
    for (let i = 0; i < this.fwCount; i++) {
      const p = this.fwParticles[i];
      if (!p.active) continue;
      anyParticles = true;
      p.age += dt;
      if (p.age >= p.maxAge) {
        p.active = false;
        this.fwPositions[i * 3 + 1] = -999;
        this.fwColors[i * 3] = 0;
        this.fwColors[i * 3 + 1] = 0;
        this.fwColors[i * 3 + 2] = 0;
        continue;
      }
      const dragFactor = Math.max(0, 1 - p.drag * dt);
      p.vx *= dragFactor;
      p.vz *= dragFactor;
      p.vy = p.vy * dragFactor - p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;

      const life = 1 - p.age / p.maxAge;
      const flicker = p.age > p.maxAge * 0.55 ? 0.65 + Math.sin(i * 17 + elapsed * 32) * 0.35 : 1.0;
      const brightness = Math.max(0, life * flicker);

      this.fwPositions[i * 3] = p.x;
      this.fwPositions[i * 3 + 1] = p.y;
      this.fwPositions[i * 3 + 2] = p.z;
      this.fwColors[i * 3] = p.r * brightness;
      this.fwColors[i * 3 + 1] = p.g * brightness;
      this.fwColors[i * 3 + 2] = p.b * brightness;
    }

    if (anyParticles) {
      this.fwGeo.attributes.position.needsUpdate = true;
      this.fwGeo.attributes.color.needsUpdate = true;
    }
  }

  private updatePopUpNpcs(
    dt: number,
    elapsed: number,
    phase: GamePhase,
    playerX: number,
    playerZ: number
  ): void {
    // Track which booth currently has a browsing shopper so the vendor engages with them!
    const boothHasCustomer = [false, false, false, false];

    for (let i = 0; i < this.shoppers.length; i++) {
      const agent = this.shoppers[i];
      const npc = agent.npc;
      npc.rig.root.visible = this.marketActive;
      if (!this.marketActive) continue;

      const targetBooth = this.booths[agent.boothIndex];
      const lateral = i % 2 === 0 ? -0.52 : 0.52;
      const destX = targetBooth.browseSpotX + Math.cos(targetBooth.def.ry) * lateral;
      const destZ = targetBooth.browseSpotZ - Math.sin(targetBooth.def.ry) * lateral;

      const distToPlayer = Math.hypot(playerX - npc.x, playerZ - npc.z);

      if (agent.state === 'walking') {
        const dx = destX - npc.x;
        const dz = destZ - npc.z;
        const dist = Math.hypot(dx, dz);

        if (dist < 0.45) {
          agent.state = 'browsing';
          agent.stateTimer = agent.browseDuration;
          npc.rig.leftLeg.rotation.x = 0;
          npc.rig.rightLeg.rotation.x = 0;
        } else {
          const speed = 2.05;
          const step = Math.min(dist, speed * dt);
          npc.x += (dx / dist) * step;
          npc.z += (dz / dist) * step;
          npc.yaw = Math.atan2(dx, dz);
          const gy = getTerrainHeight(npc.x, npc.z);
          npc.rig.root.position.set(npc.x, gy, npc.z);
          npc.rig.root.rotation.y = npc.yaw;

          agent.stridePhase += dt * 5.6;
          const swing = Math.sin(agent.stridePhase) * 0.42;
          npc.rig.leftLeg.rotation.x = swing;
          npc.rig.rightLeg.rotation.x = -swing;
          npc.rig.leftArm.rotation.x = -swing * 0.7;
          npc.rig.rightArm.rotation.x = swing * 0.7;
          npc.rig.head.rotation.y = Math.sin(elapsed * 1.3 + npc.phaseOffset) * 0.14;
          npc.rig.cocoaMug.visible = i === 2;
        }
      } else {
        // Browsing & interacting right in front of booth counter
        boothHasCustomer[agent.boothIndex] = true;
        agent.stateTimer -= dt;
        const faceYaw =
          distToPlayer < 4.5 && phase === 'playing'
            ? Math.atan2(playerX - npc.x, playerZ - npc.z)
            : Math.atan2(targetBooth.vendorFrontX - npc.x, targetBooth.vendorFrontZ - npc.z);
        let diff = faceYaw - npc.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        npc.yaw += diff * Math.min(1, dt * 6);

        const gy = getTerrainHeight(npc.x, npc.z);
        npc.rig.root.position.set(npc.x, gy, npc.z);
        npc.rig.root.rotation.y = npc.yaw;
        npc.rig.leftLeg.rotation.x = 0;
        npc.rig.rightLeg.rotation.x = 0;

        // Expressive browsing gestures (pointing toward counter treats, nodding, holding cup)
        npc.rig.head.rotation.y = Math.sin(elapsed * 2.1 + npc.phaseOffset) * 0.22;
        npc.rig.head.rotation.x = Math.sin(elapsed * 3.4 + npc.phaseOffset) * 0.08;
        npc.rig.rightArm.rotation.x = -0.58 + Math.sin(elapsed * 3.2 + npc.phaseOffset) * 0.16;
        npc.rig.leftArm.rotation.x = -0.25 + Math.cos(elapsed * 2.5 + npc.phaseOffset) * 0.1;
        npc.rig.cocoaMug.visible = true;

        if (agent.stateTimer <= 0) {
          agent.state = 'walking';
          agent.boothIndex = (agent.boothIndex + agent.dirStep + this.booths.length) % this.booths.length;
        }
      }
    }

    // Animate booth vendors behind counters (cooking/stirring + waving/welcoming customers)
    for (let i = 0; i < this.booths.length; i++) {
      const b = this.booths[i];
      const v = b.vendorNpc;
      v.rig.root.visible = this.marketActive;
      if (!this.marketActive) continue;

      const distToPlayer = Math.hypot(playerX - v.x, playerZ - v.z);
      const engaged = boothHasCustomer[i] || (distToPlayer < 5.5 && phase === 'playing');
      if (distToPlayer < 5.5 && phase === 'playing') {
        v.rig.root.rotation.y = Math.atan2(playerX - v.x, playerZ - v.z);
      } else {
        v.rig.root.rotation.y = b.def.ry;
      }

      if (b.def.theme === 'raclette' || b.def.theme === 'chestnuts') {
        v.rig.leftArm.rotation.x = -0.56 + Math.sin(elapsed * 4.4 + v.phaseOffset) * 0.16;
        v.rig.rightArm.rotation.x = engaged
          ? -1.15 + Math.sin(elapsed * 6.0 + v.phaseOffset) * 0.25
          : -0.62 + Math.cos(elapsed * 4.4 + v.phaseOffset) * 0.16;
      } else {
        v.rig.leftArm.rotation.x = engaged ? -0.35 : 0;
        v.rig.rightArm.rotation.x = engaged
          ? -1.25 + Math.sin(elapsed * 6.4 + v.phaseOffset) * 0.28
          : -0.25 + Math.sin(elapsed * 2.2 + v.phaseOffset) * 0.1;
      }
      v.rig.head.rotation.y = Math.sin(elapsed * 1.8 + v.phaseOffset) * 0.2;
      v.rig.cocoaMug.visible = false;
    }
  }

  public dispose(): void {
    this.scene.remove(this.rootGroup);
    for (const d of this.disposables) {
      d.dispose();
    }
    this.disposables.length = 0;
  }
}
