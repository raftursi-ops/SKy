import * as THREE from 'three';
import {
  createRealisticFlameGroup,
  createReindeerMesh,
  LocalWalkablePlatform,
  SharedMaterials,
} from './models';
import { getOlympicLugeSample, getTerrainHeight } from './terrain';
import { ProceduralTextures } from './textures';
import { InteractivePropHandle, InteriorZone, OrientedObstacleBox } from './types';

export interface WalkableCinemaResult {
  group: THREE.Group;
  orientedWalls: OrientedObstacleBox[];
  localPlatforms: LocalWalkablePlatform[];
  interiorZone: InteriorZone;
  interactiveProps: InteractivePropHandle[];
  updateScreen: (dt: number, isActive: boolean) => void;
  getCurrentFilmTitle: () => string;
  dispose: () => void;
}

const FILM_TITLES = [
  'Le Train du Pôle Nord',
  'La Nuit des Étoiles',
  'Le Bal des Bonshommes de Neige',
] as const;

export function createWalkableCinema(
  cx: number,
  groundY: number,
  cz: number,
  mats: SharedMaterials,
  textures: ProceduralTextures
): WalkableCinemaResult {
  const group = new THREE.Group();
  group.position.set(cx, groundY, cz);

  const width = 14.0;
  const depth = 17.0;
  const wallH = 5.4;
  const wallThick = 0.45;
  const doorW = 3.2;
  const doorH = 2.95;

  const orientedWalls: OrientedObstacleBox[] = [];
  const interactiveProps: InteractivePropHandle[] = [];
  const localPlatforms: LocalWalkablePlatform[] = [];
  const localDisposables: Array<{ dispose: () => void }> = [];

  const toOriented = (
    lx: number,
    lz: number,
    hw: number,
    hd: number,
    minRelY = -0.5,
    maxRelY = wallH,
    disabled = false
  ): OrientedObstacleBox => ({
    x: cx + lx,
    z: cz + lz,
    cos: 1,
    sin: 0,
    halfW: hw,
    halfD: hd,
    minY: groundY + minRelY,
    maxY: groundY + maxRelY,
    disabled,
  });

  const velvetMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.78 });
  const darkCarpetMat = new THREE.MeshStandardMaterial({ color: 0x281018, roughness: 0.92 });
  const darkPlasterMat = new THREE.MeshStandardMaterial({ color: 0x261d2b, roughness: 0.86 });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.28,
    metalness: 0.82,
  });
  const popcornMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.7 });
  localDisposables.push(velvetMat, darkCarpetMat, darkPlasterMat, brassMat, popcornMat);

  // Foundation plinth & cinema floor
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.6, 1.35, depth + 0.6),
    mats.stoneMat
  );
  plinth.position.y = -0.66;
  plinth.receiveShadow = true;
  group.add(plinth);

  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.2, 0.34, depth + 0.2),
    darkCarpetMat
  );
  floor.position.y = 0.02;
  floor.receiveShadow = true;
  group.add(floor);

  const doorstep = new THREE.Mesh(new THREE.BoxGeometry(doorW + 1.2, 0.2, 1.3), mats.stoneMat);
  doorstep.position.set(0, 0.04, depth / 2 + 0.55);
  group.add(doorstep);

  localPlatforms.push({
    deckMinX: -width / 2 + 0.35,
    deckMaxX: width / 2 - 0.35,
    deckMinZ: -depth / 2 + 0.35,
    deckMaxZ: depth / 2 - 0.35,
    deckHeight: 0.19,
    rampMinX: 0,
    rampMaxX: 0,
    rampStartZ: 0,
    rampEndZ: 0,
    isInteriorFloor: true,
  });

  // Perimeter Walls (front faces +Z towards Rue Haute)
  const addBox = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
    return m;
  };

  addBox(width, wallH, wallThick, 0, wallH / 2, -depth / 2 + wallThick / 2, mats.plasterCreamMat);
  addBox(wallThick, wallH, depth - wallThick * 2, -width / 2 + wallThick / 2, wallH / 2, 0, mats.timberMat);
  addBox(wallThick, wallH, depth - wallThick * 2, width / 2 - wallThick / 2, wallH / 2, 0, mats.timberMat);
  const segW = (width - doorW) / 2;
  addBox(segW, wallH, wallThick, -width / 2 + segW / 2, wallH / 2, depth / 2 - wallThick / 2, mats.plasterCreamMat);
  addBox(segW, wallH, wallThick, width / 2 - segW / 2, wallH / 2, depth / 2 - wallThick / 2, mats.plasterCreamMat);
  addBox(doorW, wallH - doorH, wallThick, 0, doorH + (wallH - doorH) / 2, depth / 2 - wallThick / 2, mats.plasterCreamMat);

  // Dark acoustic interior lining
  addBox(width - 1.0, wallH - 0.5, 0.08, 0, wallH / 2, -depth / 2 + wallThick + 0.04, darkPlasterMat);
  addBox(0.08, wallH - 0.5, depth - 1.0, -width / 2 + wallThick + 0.04, wallH / 2, 0, darkPlasterMat);
  addBox(0.08, wallH - 0.5, depth - 1.0, width / 2 - wallThick - 0.04, wallH / 2, 0, darkPlasterMat);

  orientedWalls.push(
    toOriented(0, -depth / 2 + wallThick / 2, width / 2, wallThick * 0.85),
    toOriented(-width / 2 + wallThick / 2, 0, wallThick * 0.85, depth / 2),
    toOriented(width / 2 - wallThick / 2, 0, wallThick * 0.85, depth / 2),
    toOriented(-width / 2 + segW / 2, depth / 2 - wallThick / 2, segW / 2, wallThick * 0.85),
    toOriented(width / 2 - segW / 2, depth / 2 - wallThick / 2, segW / 2, wallThick * 0.85)
  );

  // Door frame & interactive front door
  for (const sx of [-doorW / 2 + 0.08, doorW / 2 - 0.08]) {
    addBox(0.18, doorH, wallThick + 0.12, sx, doorH / 2, depth / 2 - wallThick / 2, mats.darkTimberMat);
  }
  addBox(doorW + 0.4, 0.22, wallThick + 0.12, 0, doorH + 0.06, depth / 2 - wallThick / 2, mats.darkTimberMat);

  const doorPivot = new THREE.Group();
  doorPivot.position.set(-doorW / 2 + 0.16, 0.17, depth / 2 - wallThick * 0.62);
  const doorLeaf = new THREE.Mesh(
    new THREE.BoxGeometry(doorW - 0.32, doorH - 0.19, 0.12),
    velvetMat
  );
  doorLeaf.position.set((doorW - 0.32) / 2, (doorH - 0.19) / 2, 0);
  const doorKnob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), brassMat);
  doorKnob.position.set(doorW - 0.48, 1.05, 0.08);
  doorPivot.add(doorLeaf, doorKnob);
  group.add(doorPivot);

  const doorCollider = toOriented(0, depth / 2 - wallThick / 2, doorW * 0.48, wallThick * 0.72, -0.2, doorH + 0.2, false);
  orientedWalls.push(doorCollider);
  const doorProp: InteractivePropHandle = {
    id: 'cinema-front-door',
    label: 'Porte du Cinéma Le Flocon d’Or',
    kind: 'door',
    worldX: cx,
    worldY: groundY + 1.2,
    worldZ: cz + depth / 2 - wallThick / 2,
    isOpen: false,
    toggle: () => {
      doorProp.isOpen = !doorProp.isOpen;
      doorCollider.disabled = doorProp.isOpen;
      return doorProp.isOpen;
    },
    updateAnim: (dt: number) => {
      doorPivot.rotation.y = THREE.MathUtils.damp(doorPivot.rotation.y, doorProp.isOpen ? 1.42 : 0, 10, dt);
    },
  };
  interactiveProps.push(doorProp);

  // Illuminated Exterior Marquee Canopy + Cinema Sign
  const marquee = addBox(6.8, 0.9, 2.2, 0, doorH + 0.75, depth / 2 + 0.95, velvetMat);
  marquee.castShadow = false;
  const signMat = new THREE.MeshStandardMaterial({
    map: textures.cinemaSign,
    emissiveMap: textures.cinemaSign,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.65,
    roughness: 0.35,
  });
  localDisposables.push(signMat);
  const signPlane = new THREE.Mesh(new THREE.PlaneGeometry(6.3, 1.32), signMat);
  signPlane.position.set(0, doorH + 1.82, depth / 2 + 0.32);
  const signBack = addBox(6.5, 1.48, 0.16, 0, doorH + 1.82, depth / 2 + 0.22, mats.darkTimberMat);
  signBack.castShadow = false;
  group.add(signPlane);

  for (let b = -5; b <= 5; b++) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), mats.lampGlowMat);
    bulb.position.set(b * 0.58, doorH + 0.32, depth / 2 + 2.04);
    group.add(bulb);
  }

  // Steep Snow-Capped Roof
  const overhang = 1.2;
  const roofH = 3.8;
  const halfW = width / 2 + overhang;
  const rShape = new THREE.Shape();
  rShape.moveTo(-halfW, 0);
  rShape.lineTo(0, roofH);
  rShape.lineTo(halfW, 0);
  rShape.lineTo(halfW - 0.3, -0.26);
  rShape.lineTo(0, roofH - 0.36);
  rShape.lineTo(-halfW + 0.3, -0.26);
  rShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(rShape, { depth: depth + overhang * 2, bevelEnabled: false });
  roofGeo.translate(0, 0, -(depth / 2 + overhang));
  const roofMesh = new THREE.Mesh(roofGeo, mats.roofSlateMat);
  roofMesh.position.y = wallH;
  roofMesh.castShadow = true;
  const snowCapMesh = new THREE.Mesh(roofGeo, mats.snowRoofMat);
  snowCapMesh.position.y = wallH + 0.28;
  snowCapMesh.scale.set(1.01, 1.0, 1.005);
  const ceiling = addBox(width - 0.4, 0.24, depth - 0.4, 0, wallH - 0.1, 0, darkPlasterMat);
  ceiling.castShadow = false;
  group.add(roofMesh, snowCapMesh);

  // Popcorn Concession Counter (near entrance right)
  const popX = 4.1;
  const popZ = 4.8;
  addBox(2.8, 0.96, 1.05, popX, 0.66, popZ, mats.darkTimberMat);
  addBox(3.0, 0.12, 1.2, popX, 1.18, popZ, mats.interiorWoodMat);
  const popMachine = addBox(0.75, 0.95, 0.65, popX + 0.65, 1.72, popZ, mats.festiveRedMat);
  popMachine.castShadow = false;
  const popGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.62, 0.68),
    new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.45, roughness: 0.1 })
  );
  popGlass.position.set(popX + 0.65, 1.74, popZ);
  const popPile = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), popcornMat);
  popPile.scale.set(1.1, 0.65, 1.0);
  popPile.position.set(popX + 0.65, 1.56, popZ);
  for (let c = -1; c <= 1; c++) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.24, 8), mats.festiveRedMat);
    cup.position.set(popX - 0.5 + c * 0.35, 1.36, popZ + 0.12);
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), popcornMat);
    puff.position.set(popX - 0.5 + c * 0.35, 1.5, popZ + 0.12);
    group.add(cup, puff);
  }
  group.add(popGlass, popPile);
  orientedWalls.push(toOriented(popX, popZ, 1.52, 0.62, -0.2, 2.4));

  // Sloped Velvet Theater Seating (3 rows x 2 wings leaving wide central aisle!)
  for (let row = 0; row < 3; row++) {
    const rowZ = -1.6 + row * 1.9;
    const stepY = 0.22 + row * 0.24;
    for (const side of [-1, 1] as const) {
      const bankX = side * 3.55;
      addBox(4.3, stepY, 1.65, bankX, 0.18 + stepY / 2, rowZ, darkCarpetMat);
      for (let seat = -1; seat <= 1; seat++) {
        const sx = bankX + seat * 1.25;
        const baseY = 0.18 + stepY;
        const cushion = addBox(0.95, 0.22, 0.78, sx, baseY + 0.32, rowZ - 0.06, velvetMat);
        cushion.castShadow = false;
        const back = addBox(0.95, 0.72, 0.18, sx, baseY + 0.68, rowZ + 0.32, velvetMat);
        back.castShadow = false;
        const arm = addBox(0.12, 0.35, 0.72, sx + 0.48, baseY + 0.48, rowZ, mats.darkTimberMat);
        arm.castShadow = false;
      }
      orientedWalls.push(toOriented(bankX, rowZ, 2.18, 0.85, -0.2, 1.8));
    }
  }

  // Dynamic Animated 512x288 Canvas Movie Screen on Back Wall (-Z)
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 512;
  screenCanvas.height = 288;
  const sCtx = screenCanvas.getContext('2d')!;
  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  screenTex.minFilter = THREE.LinearFilter;
  screenTex.magFilter = THREE.LinearFilter;
  localDisposables.push(screenTex);

  const screenMat = new THREE.MeshBasicMaterial({ map: screenTex });
  localDisposables.push(screenMat);

  addBox(9.8, 4.35, 0.22, 0, 2.85, -depth / 2 + 0.65, mats.darkTimberMat);
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 3.85), screenMat);
  screenMesh.position.set(0, 2.85, -depth / 2 + 0.78);
  group.add(screenMesh);

  // Side velvet stage curtains flanking the screen
  for (const sx of [-5.1, 5.1]) {
    addBox(0.75, 4.5, 0.55, sx, 2.8, -depth / 2 + 0.85, velvetMat);
  }

  // Projector Unit + Volumetric Cone Beam + Warm Screen Glow Light
  const projBox = addBox(0.72, 0.42, 0.92, 0, 4.45, 5.8, mats.steelMat);
  projBox.castShadow = false;
  const projLens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.25, 10), brassMat);
  projLens.rotation.x = Math.PI / 2;
  projLens.position.set(0, 4.42, 5.25);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfef3c7,
    transparent: true,
    opacity: 0.085,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  localDisposables.push(beamMat);
  const beamLen = 12.2;
  const beamCone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 3.2, beamLen, 16, 1, true),
    beamMat
  );
  beamCone.rotation.x = -Math.PI / 2;
  beamCone.rotation.z = Math.PI;
  beamCone.position.set(0, 3.65, -0.8);
  group.add(projLens, beamCone);

  const cinemaLight = new THREE.PointLight(0xffb870, 8.5, 18, 1.5);
  cinemaLight.position.set(0, 4.3, 1.2);
  group.add(cinemaLight);

  let filmIndex = 0;
  let elapsed = 0;
  let frameAccum = 0;

  const drawFilmFrame = (t: number) => {
    const w = 512;
    const h = 288;
    if (filmIndex === 0) {
      // Film 1: Le Train du Pôle Nord
      const sky = sCtx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#091534');
      sky.addColorStop(0.68, '#1e3a8a');
      sky.addColorStop(1, '#312e81');
      sCtx.fillStyle = sky;
      sCtx.fillRect(0, 0, w, h);

      // Stars & crescent moon
      sCtx.fillStyle = '#fef9c3';
      for (let i = 0; i < 28; i++) {
        const sx = (i * 97 + t * 4) % w;
        const sy = 16 + ((i * 53) % 130);
        const tw = 1.5 + Math.sin(t * 3 + i) * 0.9;
        sCtx.fillRect(sx, sy, tw, tw);
      }
      sCtx.beginPath();
      sCtx.arc(430, 56, 22, 0, Math.PI * 2);
      sCtx.fill();

      // Snow mountains
      sCtx.fillStyle = '#cbd5e1';
      sCtx.beginPath();
      sCtx.moveTo(0, 210);
      sCtx.lineTo(110, 128);
      sCtx.lineTo(220, 195);
      sCtx.lineTo(350, 112);
      sCtx.lineTo(512, 200);
      sCtx.lineTo(512, 288);
      sCtx.lineTo(0, 288);
      sCtx.closePath();
      sCtx.fill();

      // Snowy ground & railway track
      sCtx.fillStyle = '#f8fafc';
      sCtx.fillRect(0, 205, w, 83);
      sCtx.fillStyle = '#334155';
      sCtx.fillRect(0, 224, w, 6);

      // Animated Polar Steam Train
      const tx = ((t * 68) % (w + 260)) - 220;
      sCtx.fillStyle = '#b91c1c';
      sCtx.fillRect(tx, 184, 78, 36);
      sCtx.fillRect(tx + 88, 178, 92, 42);
      sCtx.fillStyle = '#0f172a';
      sCtx.fillRect(tx + 148, 154, 16, 28);
      sCtx.fillStyle = '#fde047';
      for (let win = 0; win < 3; win++) {
        sCtx.fillRect(tx + 10 + win * 22, 194, 14, 12);
      }
      sCtx.fillStyle = '#fef08a';
      sCtx.beginPath();
      sCtx.moveTo(tx + 180, 198);
      sCtx.lineTo(tx + 260, 178);
      sCtx.lineTo(tx + 260, 218);
      sCtx.closePath();
      sCtx.fill();
      // Puffing steam circles
      sCtx.fillStyle = 'rgba(255,255,255,0.75)';
      for (let p = 0; p < 4; p++) {
        const px = tx + 154 - p * 22 - Math.sin(t * 5 + p) * 6;
        const py = 142 - p * 14;
        sCtx.beginPath();
        sCtx.arc(px, py, 8 + p * 4, 0, Math.PI * 2);
        sCtx.fill();
      }
    } else if (filmIndex === 1) {
      // Film 2: La Nuit des Étoiles (Aurores boréales & chalet éclairé)
      sCtx.fillStyle = '#04091a';
      sCtx.fillRect(0, 0, w, h);
      for (let ribbon = 0; ribbon < 3; ribbon++) {
        sCtx.strokeStyle =
          ribbon === 0
            ? 'rgba(52, 211, 153, 0.55)'
            : ribbon === 1
            ? 'rgba(56, 189, 248, 0.45)'
            : 'rgba(167, 139, 250, 0.4)';
        sCtx.lineWidth = 24;
        sCtx.beginPath();
        for (let x = 0; x <= w; x += 24) {
          const y = 78 + ribbon * 22 + Math.sin(x * 0.015 + t * 1.6 + ribbon) * 26;
          if (x === 0) sCtx.moveTo(x, y);
          else sCtx.lineTo(x, y);
        }
        sCtx.stroke();
      }
      // Snow hill + glowing cottage
      sCtx.fillStyle = '#e2e8f0';
      sCtx.beginPath();
      sCtx.ellipse(256, 285, 310, 88, 0, Math.PI, Math.PI * 2);
      sCtx.fill();
      sCtx.fillStyle = '#78350f';
      sCtx.fillRect(216, 186, 80, 52);
      sCtx.fillStyle = '#b91c1c';
      sCtx.beginPath();
      sCtx.moveTo(206, 188);
      sCtx.lineTo(256, 146);
      sCtx.lineTo(306, 188);
      sCtx.closePath();
      sCtx.fill();
      sCtx.fillStyle = '#fef08a';
      sCtx.fillRect(230, 200, 18, 18);
      sCtx.fillRect(264, 200, 18, 18);
      // Shooting star
      const sx = ((t * 140) % (w + 120)) - 60;
      const sy = 36 + ((sx * 0.25) % 80);
      sCtx.strokeStyle = '#ffffff';
      sCtx.lineWidth = 3;
      sCtx.beginPath();
      sCtx.moveTo(sx, sy);
      sCtx.lineTo(sx - 38, sy - 12);
      sCtx.stroke();
    } else {
      // Film 3: Le Bal des Bonshommes de Neige
      const bg = sCtx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#1e1b4b');
      bg.addColorStop(1, '#312e81');
      sCtx.fillStyle = bg;
      sCtx.fillRect(0, 0, w, h);
      sCtx.fillStyle = '#f1f5f9';
      sCtx.fillRect(0, 212, w, 76);

      // Dancing snowmen
      for (let i = 0; i < 3; i++) {
        const bx = 136 + i * 120;
        const bounce = Math.abs(Math.sin(t * 4.2 + i * 1.1)) * 18;
        const by = 204 - bounce;
        sCtx.fillStyle = '#ffffff';
        sCtx.beginPath();
        sCtx.arc(bx, by, 24, 0, Math.PI * 2);
        sCtx.arc(bx, by - 32, 17, 0, Math.PI * 2);
        sCtx.arc(bx, by - 56, 12, 0, Math.PI * 2);
        sCtx.fill();
        sCtx.fillStyle = i === 1 ? '#dc2626' : '#16a34a';
        sCtx.fillRect(bx - 13, by - 42, 26, 6);
        sCtx.fillStyle = '#0f172a';
        sCtx.fillRect(bx - 12, by - 78, 24, 14);
      }
      // Falling confetti snowflakes
      sCtx.fillStyle = '#ffffff';
      for (let f = 0; f < 26; f++) {
        const fx = (f * 73 + Math.sin(t * 2 + f) * 14) % w;
        const fy = (f * 31 + t * 55) % h;
        sCtx.beginPath();
        sCtx.arc(fx, fy, 3, 0, Math.PI * 2);
        sCtx.fill();
      }
    }

    // Subtle film banner & title bar
    sCtx.fillStyle = 'rgba(10, 15, 28, 0.72)';
    sCtx.fillRect(0, h - 34, w, 34);
    sCtx.fillStyle = '#fde68a';
    sCtx.font = '700 15px sans-serif';
    sCtx.textAlign = 'left';
    sCtx.fillText(`★ ${FILM_TITLES[filmIndex]}`, 18, h - 12);
    sCtx.fillStyle = '#cbd5e1';
    sCtx.font = '600 12px sans-serif';
    sCtx.textAlign = 'right';
    sCtx.fillText('[E] Film suivant', w - 18, h - 12);
    screenTex.needsUpdate = true;
  };

  drawFilmFrame(0);

  const screenSwitchProp: InteractivePropHandle = {
    id: 'cinema-film-switch',
    label: `Changer de film (${FILM_TITLES[0]})`,
    kind: 'film',
    worldX: cx,
    worldY: groundY + 1.2,
    worldZ: cz - 1.5,
    isOpen: false,
    toggle: () => {
      filmIndex = (filmIndex + 1) % FILM_TITLES.length;
      screenSwitchProp.label = `Changer de film (${FILM_TITLES[filmIndex]})`;
      drawFilmFrame(elapsed);
      return true;
    },
  };
  interactiveProps.push(screenSwitchProp);

  return {
    group,
    orientedWalls,
    localPlatforms,
    interiorZone: {
      id: 'cinema-flocon',
      name: 'Cinéma Le Flocon d’Or',
      x: cx,
      z: cz,
      cos: 1,
      sin: 0,
      halfW: width / 2 - 0.35,
      halfD: depth / 2 - 0.35,
    },
    interactiveProps,
    updateScreen: (dt: number, isActive: boolean) => {
      if (!isActive) return;
      elapsed += dt;
      frameAccum += dt;
      if (frameAccum >= 0.05) {
        frameAccum = 0;
        drawFilmFrame(elapsed);
      }
    },
    getCurrentFilmTitle: () => FILM_TITLES[filmIndex],
    dispose: () => {
      for (const item of localDisposables) item.dispose();
    },
  };
}

export interface SummitCampResult {
  group: THREE.Group;
  orientedWalls: OrientedObstacleBox[];
  localPlatforms: LocalWalkablePlatform[];
  flameGroup: THREE.Group;
  campLight: THREE.PointLight;
  dispose: () => void;
}

export function createSummitCamp(
  cx: number,
  groundY: number,
  cz: number,
  mats: SharedMaterials
): SummitCampResult {
  const group = new THREE.Group();
  group.position.set(cx, groundY, cz);
  const orientedWalls: OrientedObstacleBox[] = [];
  const localPlatforms: LocalWalkablePlatform[] = [];
  const disposables: Array<{ dispose: () => void }> = [];

  const tentOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    emissive: new THREE.Color(0x9a3412),
    emissiveIntensity: 0.45,
    roughness: 0.65,
  });
  const tentYellowMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: new THREE.Color(0xb45309),
    emissiveIntensity: 0.42,
    roughness: 0.65,
  });
  const tentTrimMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
  disposables.push(tentOrangeMat, tentYellowMat, tentTrimMat);

  // Wooden Overlook Deck Platform
  const deck = new THREE.Mesh(new THREE.BoxGeometry(16, 0.45, 12), mats.timberMat);
  deck.position.set(0, 0.14, 0);
  deck.receiveShadow = true;
  group.add(deck);
  localPlatforms.push({
    deckMinX: -7.8,
    deckMaxX: 7.8,
    deckMinZ: -5.8,
    deckMaxZ: 5.8,
    deckHeight: 0.36,
    rampMinX: 0,
    rampMaxX: 0,
    rampStartZ: 0,
    rampEndZ: 0,
  });

  // Two glowing expedition dome tents
  const tentSpecs = [
    { x: -4.2, z: -2.2, ry: 0.55, mat: tentOrangeMat },
    { x: 4.1, z: -2.4, ry: -0.62, mat: tentYellowMat },
  ];
  for (const t of tentSpecs) {
    const tGroup = new THREE.Group();
    tGroup.position.set(t.x, 0.36, t.z);
    tGroup.rotation.y = t.ry;

    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(2.15, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
      t.mat
    );
    dome.scale.set(1.05, 0.82, 1.25);
    dome.castShadow = true;
    const flap = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.15, 0.25), tentTrimMat);
    flap.position.set(0, 0.58, 2.35);
    const pole1 = new THREE.Mesh(new THREE.TorusGeometry(2.16, 0.045, 6, 20, Math.PI), tentTrimMat);
    pole1.rotation.y = 0.35;
    const pole2 = new THREE.Mesh(new THREE.TorusGeometry(2.16, 0.045, 6, 20, Math.PI), tentTrimMat);
    pole2.rotation.y = -0.35;
    tGroup.add(dome, flap, pole1, pole2);
    group.add(tGroup);

    orientedWalls.push({
      x: cx + t.x,
      z: cz + t.z,
      cos: 1,
      sin: 0,
      halfW: 2.1,
      halfD: 2.3,
      minY: groundY - 0.3,
      maxY: groundY + 2.4,
    });
  }

  // Campfire ring + logs + realistic flame + PointLight
  const fireStoneRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.2, 7, 14), mats.stoneMat);
  fireStoneRing.rotation.x = Math.PI / 2;
  fireStoneRing.position.set(0, 0.45, 1.2);
  group.add(fireStoneRing);

  for (let l = 0; l < 4; l++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 1.15, 7), mats.charredLogMat);
    log.rotation.z = Math.PI / 2;
    log.rotation.y = (l / 4) * Math.PI;
    log.position.set(0, 0.5, 1.2);
    group.add(log);
  }
  const flameGroup = createRealisticFlameGroup(mats, 1.05);
  flameGroup.position.set(0, 0.56, 1.2);
  group.add(flameGroup);

  const campLight = new THREE.PointLight(0xff9b3d, 16, 28, 1.4);
  campLight.position.set(0, 2.2, 1.2);
  group.add(campLight);

  // Wooden benches around campfire
  for (const [bx, bz, ry] of [
    [-2.4, 1.6, 0.3],
    [2.4, 1.6, -0.3],
  ] as const) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.48, 0.52), mats.darkTimberMat);
    bench.position.set(bx, 0.58, bz);
    bench.rotation.y = ry;
    group.add(bench);
  }

  // Summit Altitude Signpost ("2 890 m · Aiguille Blanche")
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 512;
  signCanvas.height = 192;
  const ctx = signCanvas.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 172);
  ctx.fillStyle = '#fde68a';
  ctx.font = '800 36px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('AIGUILLE BLANCHE', 256, 72);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 42px sans-serif';
  ctx.fillText('2 890 m', 256, 134);
  const signTex = new THREE.CanvasTexture(signCanvas);
  signTex.colorSpace = THREE.SRGBColorSpace;
  const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45 });
  disposables.push(signTex, signMat);

  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 2.6, 8), mats.darkTimberMat);
  signPost.position.set(-6.4, 1.65, 4.4);
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.05, 0.14), mats.darkTimberMat);
  signBoard.position.set(-6.4, 2.55, 4.4);
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.9), signMat);
  signFace.position.set(-6.4, 2.55, 4.48);
  group.add(signPost, signBoard, signFace);

  return {
    group,
    orientedWalls,
    localPlatforms,
    flameGroup,
    campLight,
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}

export interface ReindeerPaddockResult {
  group: THREE.Group;
  orientedWalls: OrientedObstacleBox[];
  updateReindeer: (elapsed: number) => void;
}

export function createReindeerPaddock(
  cx: number,
  groundY: number,
  cz: number,
  mats: SharedMaterials,
  textures: ProceduralTextures
): ReindeerPaddockResult {
  const group = new THREE.Group();
  group.position.set(cx, groundY, cz);
  const orientedWalls: OrientedObstacleBox[] = [];

  const w = 12.0;
  const d = 9.0;

  // Timber split-rail perimeter fencing (with open entrance gate facing west toward stable)
  const addFenceSide = (fx: number, fz: number, len: number, rotY: number) => {
    const fGroup = new THREE.Group();
    fGroup.position.set(fx, 0, fz);
    fGroup.rotation.y = rotY;
    const postCount = Math.max(2, Math.round(len / 2.2) + 1);
    for (let i = 0; i < postCount; i++) {
      const px = THREE.MathUtils.lerp(-len / 2, len / 2, i / (postCount - 1));
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.25, 7), mats.darkTimberMat);
      post.position.set(px, 0.62, 0);
      post.castShadow = true;
      fGroup.add(post);
    }
    for (const ry of [0.46, 0.92]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.1, 0.08), mats.interiorWoodMat);
      rail.position.set(0, ry, 0);
      fGroup.add(rail);
    }
    group.add(fGroup);
  };

  addFenceSide(0, -d / 2, w, 0);
  addFenceSide(0, d / 2, w, 0);
  addFenceSide(w / 2, 0, d, Math.PI / 2);
  addFenceSide(-w / 2, -2.7, 3.6, Math.PI / 2);
  addFenceSide(-w / 2, 2.7, 3.6, Math.PI / 2);

  orientedWalls.push(
    { x: cx, z: cz - d / 2, cos: 1, sin: 0, halfW: w / 2, halfD: 0.25, minY: groundY - 0.3, maxY: groundY + 1.5 },
    { x: cx, z: cz + d / 2, cos: 1, sin: 0, halfW: w / 2, halfD: 0.25, minY: groundY - 0.3, maxY: groundY + 1.5 },
    { x: cx + w / 2, z: cz, cos: 1, sin: 0, halfW: 0.25, halfD: d / 2, minY: groundY - 0.3, maxY: groundY + 1.5 }
  );

  // Hay Rack & Water Trough inside paddock
  const hayManger = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.72, 0.95), mats.darkTimberMat);
  hayManger.position.set(2.4, 0.36, -2.2);
  const hayPile = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.42, 0.72), mats.plasterOchreMat);
  hayPile.position.set(2.4, 0.8, -2.2);
  const trough = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.45, 0.7), mats.interiorWoodMat);
  trough.position.set(2.4, 0.22, 2.1);
  const iceWater = new THREE.Mesh(
    new THREE.BoxGeometry(1.56, 0.08, 0.5),
    new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.15, metalness: 0.2 })
  );
  iceWater.position.set(2.4, 0.43, 2.1);
  group.add(hayManger, hayPile, trough, iceWater);

  // Reindeer stable sign next to gate
  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.2, 7), mats.darkTimberMat);
  signPost.position.set(-w / 2 - 0.3, 1.1, -1.3);
  const signPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 0.62),
    new THREE.MeshStandardMaterial({ map: textures.reindeerSign, roughness: 0.5 })
  );
  signPlate.position.set(-w / 2 - 0.35, 1.9, -1.3);
  signPlate.rotation.y = -Math.PI / 2;
  group.add(signPost, signPlate);

  // 4 Sculpted Live Animated Reindeer in the paddock
  const deerSpecs = [
    { x: -1.8, z: -1.4, yaw: 0.6, seed: 0 },
    { x: 0.8, z: -1.6, yaw: -1.1, seed: 1 },
    { x: -1.2, z: 1.7, yaw: 2.2, seed: 2 },
    { x: 2.2, z: 0.2, yaw: -2.4, seed: 3 },
  ];
  const reindeerList: Array<{ mesh: THREE.Group; baseYaw: number; baseY: number; phase: number }> = [];
  for (const ds of deerSpecs) {
    const deer = createReindeerMesh(mats, ds.seed);
    deer.position.set(ds.x, 0, ds.z);
    deer.rotation.y = ds.yaw;
    group.add(deer);
    reindeerList.push({ mesh: deer, baseYaw: ds.yaw, baseY: 0, phase: ds.seed * 1.4 });
  }

  return {
    group,
    orientedWalls,
    updateReindeer: (elapsed: number) => {
      for (const r of reindeerList) {
        r.mesh.rotation.y = r.baseYaw + Math.sin(elapsed * 0.75 + r.phase) * 0.16;
        r.mesh.position.y = Math.abs(Math.sin(elapsed * 2.1 + r.phase)) * 0.03;
      }
    },
  };
}

export interface OlympicLugeTrackResult {
  group: THREE.Group;
  dispose: () => void;
}

export function createOlympicLugeTrack(
  mats: SharedMaterials,
  textures: ProceduralTextures
): OlympicLugeTrackResult {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const iceChuteMat = new THREE.MeshStandardMaterial({
    color: 0xeef6ff,
    roughness: 0.14,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });
  const concreteRimMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.72 });
  const railMetalMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.35,
    metalness: 0.75,
  });
  const canopyMetalMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.45,
    metalness: 0.65,
    side: THREE.DoubleSide,
  });
  const lugeBannerMat = new THREE.MeshStandardMaterial({
    map: textures.lugeBanner,
    roughness: 0.45,
    side: THREE.DoubleSide,
  });
  disposables.push(iceChuteMat, concreteRimMat, railMetalMat, canopyMetalMat, lugeBannerMat);

  // Continuous U-profile White Ice Chute BufferGeometry along getOlympicLugeSample(t)
  const segments = 96;
  const profileOffsets: Array<[number, number]> = [
    [-2.85, 1.85],
    [-2.35, 1.35],
    [-1.75, 0.38],
    [-0.95, 0.02],
    [0.0, 0.0],
    [0.95, 0.02],
    [1.75, 0.38],
    [2.35, 1.35],
    [2.85, 1.85],
  ];
  const profCount = profileOffsets.length;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const samples = Array.from({ length: segments + 1 }, (_, i) => getOlympicLugeSample(i / segments));

  for (let i = 0; i <= segments; i++) {
    const s = samples[i];
    const rightX = -s.tangentZ;
    const rightZ = s.tangentX;
    const bank = s.bankAngle;
    const cosB = Math.cos(bank);
    const sinB = Math.sin(bank);

    for (let j = 0; j < profCount; j++) {
      const [px, py] = profileOffsets[j];
      // Bank tilts the U-profile cleanly toward the curve center
      const rx = px * cosB - py * sinB;
      const ry = px * sinB + py * cosB;
      const wx = s.x + rightX * rx;
      const wy = s.baseY + Math.max(-0.15, ry);
      const wz = s.z + rightZ * rx;
      positions.push(wx, wy, wz);
      uvs.push(j / (profCount - 1), i / 4);
    }
  }

  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < profCount - 1; j++) {
      const a = i * profCount + j;
      const b = (i + 1) * profCount + j;
      const c = (i + 1) * profCount + (j + 1);
      const d = i * profCount + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const chuteGeo = new THREE.BufferGeometry();
  chuteGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  chuteGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  chuteGeo.setIndex(indices);
  chuteGeo.computeVertexNormals();
  disposables.push(chuteGeo);

  const chuteMesh = new THREE.Mesh(chuteGeo, iceChuteMat);
  chuteMesh.receiveShadow = true;
  group.add(chuteMesh);

  // Concrete under-pillars + Tubular Grey Outer Safety Rails + Curved Lighting Canopies & Green Banners (Photo 5!)
  const pillarGeo = new THREE.CylinderGeometry(0.32, 0.42, 3.2, 8);
  const railPostGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.95, 6);
  const canopyArcGeo = new THREE.CylinderGeometry(
    2.9,
    2.9,
    3.6,
    12,
    1,
    true,
    -Math.PI * 0.15,
    Math.PI * 0.72
  );
  const canopyLightGeo = new THREE.BoxGeometry(0.18, 0.1, 3.2);
  const bannerGeo = new THREE.PlaneGeometry(1.15, 2.55);
  const bannerPoleGeo = new THREE.CylinderGeometry(0.045, 0.045, 3.4, 6);
  disposables.push(pillarGeo, railPostGeo, canopyArcGeo, canopyLightGeo, bannerGeo, bannerPoleGeo);

  for (let i = 0; i < segments; i += 4) {
    const s = samples[i];
    const rightX = -s.tangentZ;
    const rightZ = s.tangentX;
    const yaw = Math.atan2(s.tangentX, s.tangentZ);

    // Support plinth every 8 segments
    if (i % 8 === 0) {
      const terrY = getTerrainHeight(s.x, s.z);
      if (s.baseY - terrY > 0.35) {
        const pil = new THREE.Mesh(pillarGeo, concreteRimMat);
        pil.position.set(s.x, (s.baseY + terrY) * 0.5 - 0.6, s.z);
        group.add(pil);
      }
    }

    // Tubular safety rails along outer banked rim (Photo 5 bottom foreground!)
    for (const side of [-1, 1] as const) {
      const post = new THREE.Mesh(railPostGeo, railMetalMat);
      post.position.set(s.x + rightX * side * 2.9, s.baseY + 2.25, s.z + rightZ * side * 2.9);
      group.add(post);
    }

    // Overhead Curved Canopy + Light Strip + Green/Gold "VAL-BLANCHE · LUGE" Vertical Banners on banked turns
    if (Math.abs(s.bankAngle) > 0.16 && i % 8 === 0) {
      const canopyGroup = new THREE.Group();
      canopyGroup.position.set(s.x, s.baseY + 2.05, s.z);
      canopyGroup.rotation.y = yaw;
      const arc = new THREE.Mesh(canopyArcGeo, canopyMetalMat);
      arc.rotation.x = Math.PI / 2;
      arc.rotation.z = s.bankAngle < 0 ? Math.PI * 0.28 : -Math.PI * 0.85;
      const lightStrip = new THREE.Mesh(canopyLightGeo, mats.lampGlowMat);
      lightStrip.position.set(s.bankAngle < 0 ? 1.75 : -1.75, 2.35, 0);
      canopyGroup.add(arc, lightStrip);
      group.add(canopyGroup);

      // Vertical Green & Gold Banners flanking the banked canopy (Photo 5 right!)
      const bSide = s.bankAngle < 0 ? 1 : -1;
      const bPole = new THREE.Mesh(bannerPoleGeo, railMetalMat);
      bPole.position.set(s.x + rightX * bSide * 3.35, s.baseY + 3.2, s.z + rightZ * bSide * 3.35);
      const bFlag = new THREE.Mesh(bannerGeo, lugeBannerMat);
      bFlag.position.set(s.x + rightX * bSide * 3.35, s.baseY + 3.7, s.z + rightZ * bSide * 3.35);
      bFlag.rotation.y = yaw;
      group.add(bPole, bFlag);
    }
  }

  // Start & Finish Gantries
  for (const [endIdx, isStart] of [
    [0, true],
    [segments, false],
  ] as const) {
    const s = samples[endIdx];
    const yaw = Math.atan2(s.tangentX, s.tangentZ);
    const gantry = new THREE.Group();
    gantry.position.set(s.x, s.baseY, s.z);
    gantry.rotation.y = yaw;
    const mat = isStart ? mats.festiveGreenMat : mats.festiveRedMat;
    for (const sx of [-3.1, 3.1]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 4.2, 8), railMetalMat);
      p.position.set(sx, 2.1, 0);
      gantry.add(p);
    }
    const header = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.9, 0.35), mat);
    header.position.set(0, 4.15, 0);
    gantry.add(header);
    group.add(gantry);
  }

  return {
    group,
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}
