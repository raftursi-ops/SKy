import * as THREE from 'three';

export interface ProceduralTextures {
  snowAlbedo: THREE.CanvasTexture;
  cobbleAlbedo: THREE.CanvasTexture;
  timberAlbedo: THREE.CanvasTexture;
  stoneAlbedo: THREE.CanvasTexture;
  plasterWall: THREE.CanvasTexture;
  windowGlow: THREE.CanvasTexture;
  stainedGlass: THREE.CanvasTexture;
  clockFace: THREE.CanvasTexture;
  particleSoft: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  gondolaSign: THREE.CanvasTexture;
  pisteMap: THREE.CanvasTexture;
  loadingCarpetRed: THREE.CanvasTexture;
  hotelSign: THREE.CanvasTexture;
  bakerySign: THREE.CanvasTexture;
  skishopSign: THREE.CanvasTexture;
  tavernSign: THREE.CanvasTexture;
  goggleStrapGraffiti: THREE.CanvasTexture;
  telepheriqueSign: THREE.CanvasTexture;
  cinemaSign: THREE.CanvasTexture;
  lugeBanner: THREE.CanvasTexture;
  reindeerSign: THREE.CanvasTexture;
  createChaletPlaqueTexture: (title: string, subtitle: string) => THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextures {
  // 1. Crisp sparkling snow surface
  const [snowCanvas, sCtx] = makeCanvas(256, 256);
  sCtx.fillStyle = '#f2f7fc';
  sCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233) * 19341.231) % 1;
    const px = Math.abs(x) * 256;
    const py = Math.abs(y) * 256;
    const bright = i % 5 === 0;
    sCtx.fillStyle = bright ? 'rgba(255,255,255,0.85)' : 'rgba(208,224,242,0.36)';
    sCtx.fillRect(px, py, bright ? 2 : 3, bright ? 2 : 1.5);
  }
  sCtx.strokeStyle = 'rgba(220, 234, 248, 0.25)';
  sCtx.lineWidth = 2;
  for (let y = 16; y < 256; y += 32) {
    sCtx.beginPath();
    sCtx.moveTo(0, y);
    sCtx.bezierCurveTo(85, y - 6, 170, y + 6, 256, y);
    sCtx.stroke();
  }
  const snowAlbedo = configureTexture(snowCanvas, maxAnisotropy, 36, 36, true);

  // 2. Village cobblestone + dusted snow
  const [cobbleCanvas, cCtx] = makeCanvas(256, 256);
  cCtx.fillStyle = '#717a86';
  cCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const offset = (row % 2) * 16;
      const x = (col * 32 + offset) % 256;
      const y = row * 32;
      const shade = 108 + ((row * 7 + col * 13) % 34);
      cCtx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 10})`;
      cCtx.beginPath();
      cCtx.roundRect(x + 2, y + 2, 27, 27, 6);
      cCtx.fill();
    }
  }
  cCtx.fillStyle = 'rgba(235, 244, 255, 0.22)';
  for (let i = 0; i < 450; i++) {
    const px = (i * 73) % 256;
    const py = (i * 139) % 256;
    cCtx.fillRect(px, py, 3, 2);
  }
  const cobbleAlbedo = configureTexture(cobbleCanvas, maxAnisotropy, 6, 6, true);

  // 3. Alpine dark larch timber planks
  const [timberCanvas, tCtx] = makeCanvas(256, 256);
  tCtx.fillStyle = '#6f482b';
  tCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    const tone = (y / 32) % 2 === 0 ? '#784e30' : '#654026';
    tCtx.fillStyle = tone;
    tCtx.fillRect(0, y, 256, 30);
    tCtx.fillStyle = '#3c2414';
    tCtx.fillRect(0, y + 30, 256, 2);
    tCtx.fillStyle = 'rgba(42, 24, 12, 0.22)';
    for (let g = 0; g < 6; g++) {
      tCtx.fillRect((g * 47 + y) % 256, y + 6 + (g % 3) * 6, 48, 2);
    }
  }
  const timberAlbedo = configureTexture(timberCanvas, maxAnisotropy, 2, 2, true);

  // 4. Alpine stone masonry
  const [stoneCanvas, stCtx] = makeCanvas(256, 256);
  stCtx.fillStyle = '#5c646d';
  stCtx.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 4; c++) {
      const ox = (r % 2) * 32;
      const x = (c * 64 + ox) % 256;
      const y = r * 42;
      const lum = 104 + ((r * 19 + c * 29) % 36);
      stCtx.fillStyle = `rgb(${lum}, ${lum - 2}, ${lum - 6})`;
      stCtx.beginPath();
      stCtx.roundRect(x + 2, y + 2, 58, 36, 4);
      stCtx.fill();
    }
  }
  const stoneAlbedo = configureTexture(stoneCanvas, maxAnisotropy, 2, 1, true);

  // 5. Savoyard Lime Plaster Facade with Subtle Stone Trowel Texture
  const [plasterCanvas, plCtx] = makeCanvas(256, 256);
  plCtx.fillStyle = '#efe7da';
  plCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const px = ((i * 89) % 256);
    const py = ((i * 151) % 256);
    plCtx.fillStyle = i % 2 === 0 ? 'rgba(214, 200, 180, 0.28)' : 'rgba(255, 252, 246, 0.35)';
    plCtx.fillRect(px, py, 5, 3);
  }
  const plasterWall = configureTexture(plasterCanvas, maxAnisotropy, 2, 2, true);

  // 6. Warm glowing Alpine chalet window pane
  const [winCanvas, wCtx] = makeCanvas(128, 128);
  const wGrad = wCtx.createRadialGradient(64, 64, 10, 64, 64, 72);
  wGrad.addColorStop(0, '#fff2c2');
  wGrad.addColorStop(0.65, '#f6b85a');
  wGrad.addColorStop(1, '#c8762a');
  wCtx.fillStyle = wGrad;
  wCtx.fillRect(0, 0, 128, 128);
  wCtx.strokeStyle = '#4a2c18';
  wCtx.lineWidth = 10;
  wCtx.strokeRect(4, 4, 120, 120);
  wCtx.lineWidth = 6;
  wCtx.beginPath();
  wCtx.moveTo(64, 0);
  wCtx.lineTo(64, 128);
  wCtx.moveTo(0, 64);
  wCtx.lineTo(128, 64);
  wCtx.stroke();
  const windowGlow = configureTexture(winCanvas, maxAnisotropy, 1, 1, true);

  // 7. Jewel-Toned Cathedral Stained Glass (Rose & Lancet Windows for Chapelle Saint-Bernard)
  const [sgCanvas, stgCtx] = makeCanvas(256, 256);
  const sgGrad = stgCtx.createRadialGradient(128, 128, 12, 128, 128, 130);
  sgGrad.addColorStop(0, '#fde68a');
  sgGrad.addColorStop(0.42, '#f59e0b');
  sgGrad.addColorStop(0.7, '#2563eb');
  sgGrad.addColorStop(1, '#991b1b');
  stgCtx.fillStyle = sgGrad;
  stgCtx.fillRect(0, 0, 256, 256);
  const glassColors = ['#dc2626', '#2563eb', '#eab308', '#059669', '#7c3aed'];
  for (let ring = 0; ring < 12; ring++) {
    const a0 = (ring / 12) * Math.PI * 2;
    const a1 = ((ring + 1) / 12) * Math.PI * 2;
    stgCtx.fillStyle = glassColors[ring % glassColors.length];
    stgCtx.beginPath();
    stgCtx.moveTo(128, 128);
    stgCtx.arc(128, 128, 120, a0, a1);
    stgCtx.closePath();
    stgCtx.fill();
  }
  stgCtx.fillStyle = '#fef08a';
  stgCtx.beginPath();
  stgCtx.arc(128, 128, 34, 0, Math.PI * 2);
  stgCtx.fill();
  stgCtx.strokeStyle = '#1e293b';
  stgCtx.lineWidth = 6;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    stgCtx.beginPath();
    stgCtx.moveTo(128, 128);
    stgCtx.lineTo(128 + Math.cos(a) * 128, 128 + Math.sin(a) * 128);
    stgCtx.stroke();
  }
  stgCtx.beginPath();
  stgCtx.arc(128, 128, 72, 0, Math.PI * 2);
  stgCtx.stroke();
  stgCtx.beginPath();
  stgCtx.arc(128, 128, 118, 0, Math.PI * 2);
  stgCtx.stroke();
  const stainedGlass = configureTexture(sgCanvas, maxAnisotropy, 1, 1, true);

  // 8. Village Chapel Clock Face
  const [clockCanvas, clCtx] = makeCanvas(128, 128);
  clCtx.fillStyle = '#f8f3e8';
  clCtx.beginPath();
  clCtx.arc(64, 64, 60, 0, Math.PI * 2);
  clCtx.fill();
  clCtx.strokeStyle = '#2e2a25';
  clCtx.lineWidth = 6;
  clCtx.stroke();
  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * Math.PI * 2;
    clCtx.beginPath();
    clCtx.moveTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44);
    clCtx.lineTo(64 + Math.cos(a) * 53, 64 + Math.sin(a) * 53);
    clCtx.lineWidth = h % 3 === 0 ? 4 : 2;
    clCtx.stroke();
  }
  clCtx.lineCap = 'round';
  clCtx.lineWidth = 4;
  clCtx.beginPath();
  clCtx.moveTo(64, 64);
  clCtx.lineTo(64, 30);
  clCtx.moveTo(64, 64);
  clCtx.lineTo(90, 68);
  clCtx.stroke();
  const clockFace = configureTexture(clockCanvas, maxAnisotropy, 1, 1, true);

  // 9. Soft radial particle sprite
  const [pCanvas, pCtx] = makeCanvas(64, 64);
  const pGrad = pCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
  pGrad.addColorStop(0, 'rgba(255,255,255,1)');
  pGrad.addColorStop(0.45, 'rgba(240,248,255,0.75)');
  pGrad.addColorStop(1, 'rgba(255,255,255,0)');
  pCtx.fillStyle = pGrad;
  pCtx.fillRect(0, 0, 64, 64);
  const particleSoft = configureTexture(pCanvas, maxAnisotropy, 1, 1, true);
  particleSoft.wrapS = THREE.ClampToEdgeWrapping;
  particleSoft.wrapT = THREE.ClampToEdgeWrapping;

  // 10. Soft contact shadow blob
  const [shCanvas, shCtx] = makeCanvas(64, 64);
  const shGrad = shCtx.createRadialGradient(32, 32, 4, 32, 32, 30);
  shGrad.addColorStop(0, 'rgba(12, 26, 48, 0.55)');
  shGrad.addColorStop(0.6, 'rgba(12, 26, 48, 0.18)');
  shGrad.addColorStop(1, 'rgba(12, 26, 48, 0)');
  shCtx.fillStyle = shGrad;
  shCtx.fillRect(0, 0, 64, 64);
  const contactShadow = configureTexture(shCanvas, maxAnisotropy, 1, 1, true);
  contactShadow.wrapS = THREE.ClampToEdgeWrapping;
  contactShadow.wrapT = THREE.ClampToEdgeWrapping;

  // 11. Crisp Flat Gondola Station Signage ("VAL-BLANCHE Express")
  const [signCanvas, sgCtx] = makeCanvas(512, 128);
  sgCtx.fillStyle = '#1b2432';
  sgCtx.fillRect(0, 0, 512, 128);
  sgCtx.fillStyle = '#94a3b8';
  sgCtx.fillRect(0, 0, 512, 6);
  sgCtx.fillRect(0, 122, 512, 6);
  sgCtx.strokeStyle = '#38bdf8';
  sgCtx.lineWidth = 5;
  sgCtx.beginPath();
  sgCtx.arc(325, 58, 28, -0.8, 0.8);
  sgCtx.stroke();
  sgCtx.fillStyle = '#ffffff';
  sgCtx.font = '700 36px sans-serif';
  sgCtx.textAlign = 'left';
  sgCtx.textBaseline = 'middle';
  sgCtx.fillText('Val-Blanche', 34, 52);
  sgCtx.font = '700 30px sans-serif';
  sgCtx.fillStyle = '#f8fafc';
  sgCtx.fillText('Express', 368, 54);
  sgCtx.font = '600 18px sans-serif';
  sgCtx.fillStyle = '#cbd5e1';
  sgCtx.fillText('Village 1516 m  •  Glacier 2480 m', 36, 94);
  const gondolaSign = configureTexture(signCanvas, maxAnisotropy, 1, 1, true);
  gondolaSign.wrapS = THREE.ClampToEdgeWrapping;
  gondolaSign.wrapT = THREE.ClampToEdgeWrapping;

  // 12. Resort Trail Map Board ("Plan des Pistes")
  const [mapCanvas, mCtx] = makeCanvas(256, 256);
  const mapGrad = mCtx.createLinearGradient(0, 0, 0, 256);
  mapGrad.addColorStop(0, '#1e3a5f');
  mapGrad.addColorStop(0.42, '#cbd5e1');
  mapGrad.addColorStop(1, '#f1f5f9');
  mCtx.fillStyle = mapGrad;
  mCtx.fillRect(0, 0, 256, 256);
  mCtx.fillStyle = '#e2e8f0';
  mCtx.beginPath();
  mCtx.moveTo(0, 140);
  mCtx.lineTo(52, 68);
  mCtx.lineTo(116, 112);
  mCtx.lineTo(176, 54);
  mCtx.lineTo(256, 128);
  mCtx.lineTo(256, 256);
  mCtx.lineTo(0, 256);
  mCtx.closePath();
  mCtx.fill();
  mCtx.lineWidth = 4;
  mCtx.strokeStyle = '#2563eb';
  mCtx.beginPath();
  mCtx.moveTo(64, 82);
  mCtx.quadraticCurveTo(42, 148, 86, 210);
  mCtx.stroke();
  mCtx.strokeStyle = '#dc2626';
  mCtx.beginPath();
  mCtx.moveTo(172, 70);
  mCtx.quadraticCurveTo(156, 145, 132, 214);
  mCtx.stroke();
  mCtx.strokeStyle = '#0f172a';
  mCtx.setLineDash([6, 4]);
  mCtx.lineWidth = 3;
  mCtx.beginPath();
  mCtx.moveTo(78, 215);
  mCtx.lineTo(66, 95);
  mCtx.moveTo(192, 220);
  mCtx.lineTo(190, 74);
  mCtx.stroke();
  mCtx.setLineDash([]);
  mCtx.fillStyle = '#0f172a';
  mCtx.fillRect(0, 0, 256, 36);
  mCtx.fillStyle = '#fbbf24';
  mCtx.font = '700 17px sans-serif';
  mCtx.textAlign = 'center';
  mCtx.fillText('PLAN DES PISTES · VAL-BLANCHE', 128, 23);
  const pisteMap = configureTexture(mapCanvas, maxAnisotropy, 1, 1, true);
  pisteMap.wrapS = THREE.ClampToEdgeWrapping;
  pisteMap.wrapT = THREE.ClampToEdgeWrapping;

  // 13. Red & White Interlocking Chairlift Boarding Conveyor Carpet (matching user reference image 2!)
  const [carpetCanvas, cpCtx] = makeCanvas(256, 512);
  cpCtx.fillStyle = '#e5e7eb';
  cpCtx.fillRect(0, 0, 256, 512);
  // Subtle modular plastic grid lines
  cpCtx.strokeStyle = '#cbd5e1';
  cpCtx.lineWidth = 2;
  for (let y = 0; y < 512; y += 16) {
    cpCtx.beginPath();
    cpCtx.moveTo(0, y);
    cpCtx.lineTo(256, y);
    cpCtx.stroke();
  }
  for (let x = 0; x < 256; x += 16) {
    cpCtx.beginPath();
    cpCtx.moveTo(x, 0);
    cpCtx.lineTo(x, 512);
    cpCtx.stroke();
  }
  // 4 bold interlocking red-orange skier guide lanes + edge rubber trim
  cpCtx.fillStyle = '#1f2937';
  cpCtx.fillRect(0, 0, 12, 512);
  cpCtx.fillRect(244, 0, 12, 512);
  const redStrips = [24, 84, 152, 212];
  for (const sx of redStrips) {
    cpCtx.fillStyle = '#dc2626';
    cpCtx.fillRect(sx, 0, 18, 512);
    // Interlocking zipper teeth along each red guide strip
    for (let y = 0; y < 512; y += 24) {
      cpCtx.fillRect(sx - 6, y + 2, 6, 10);
      cpCtx.fillRect(sx + 18, y + 12, 6, 10);
    }
  }
  const loadingCarpetRed = configureTexture(carpetCanvas, maxAnisotropy, 1, 2, true);

  const makeShopSign = (
    bgHex: string,
    borderHex: string,
    title: string,
    subtitle: string,
    titleColor = '#fef3c7'
  ): THREE.CanvasTexture => {
    const [canvas, ctx] = makeCanvas(512, 128);
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 112);
    ctx.fillStyle = titleColor;
    ctx.font = '700 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 256, 48);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 18px sans-serif';
    ctx.fillText(subtitle, 256, 88);
    const tex = configureTexture(canvas, maxAnisotropy, 1, 1, true);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  };

  const hotelSign = makeShopSign(
    '#5c1414',
    '#f59e0b',
    'GRAND HÔTEL · VAL-BLANCHE',
    '★★★★   CHAMBRES & SUITES   ·   ACCUEIL 24H',
    '#fde68a'
  );
  const bakerySign = makeShopSign(
    '#4a2c18',
    '#f59e0b',
    'BOULANGERIE · LE FOURNIL',
    'Pain chaud, brioches & chocolat aux épices',
    '#fef3c7'
  );
  const skishopSign = makeShopSign(
    '#172554',
    '#38bdf8',
    'ATELIER ALPIN · SKIS & LUGE',
    'Fartage, location de matériel & patins',
    '#e0f2fe'
  );
  const tavernSign = makeShopSign(
    '#143326',
    '#d97706',
    'TAVERNE DE VAL-BLANCHE',
    'Vin chaud aux agrumes & spécialités savoyardes',
    '#fef08a'
  );

  // 14. Black & White Street-Graffiti Ski Goggle Strap Texture (matching Skiing_glass[Side_face_right].png)
  const [gsCanvas, gsCtx] = makeCanvas(512, 128);
  gsCtx.fillStyle = '#0a0b0e';
  gsCtx.fillRect(0, 0, 512, 128);
  // Top and bottom stitched elastic edge bands
  gsCtx.fillStyle = '#1b1d24';
  gsCtx.fillRect(0, 0, 512, 8);
  gsCtx.fillRect(0, 120, 512, 8);
  // Jagged geometric white graffiti shapes across the strap
  gsCtx.fillStyle = '#f8fafc';
  const motifs = [28, 120, 212, 304, 396, 468];
  for (let m = 0; m < motifs.length; m++) {
    const mx = motifs[m];
    gsCtx.save();
    gsCtx.translate(mx, 64);
    gsCtx.rotate((m % 2 === 0 ? 1 : -1) * 0.14);
    gsCtx.beginPath();
    gsCtx.moveTo(-34, -28);
    gsCtx.lineTo(-10, -40);
    gsCtx.lineTo(14, -14);
    gsCtx.lineTo(36, -34);
    gsCtx.lineTo(26, 20);
    gsCtx.lineTo(4, 38);
    gsCtx.lineTo(-22, 18);
    gsCtx.lineTo(-38, 34);
    gsCtx.closePath();
    gsCtx.fill();
    // Black negative-space stencil cutouts inside graffiti blocks
    gsCtx.fillStyle = '#090a0d';
    gsCtx.beginPath();
    gsCtx.moveTo(-14, -14);
    gsCtx.lineTo(8, -2);
    gsCtx.lineTo(-4, 16);
    gsCtx.closePath();
    gsCtx.fill();
    gsCtx.fillRect(10, 4, 12, 14);
    gsCtx.fillStyle = '#f8fafc';
    gsCtx.restore();
  }
  const goggleStrapGraffiti = configureTexture(gsCanvas, maxAnisotropy, 2, 1, true);

  // 15. Téléphérique Aiguille Blanche Station Sign
  const telepheriqueSign = makeShopSign(
    '#0f172a',
    '#dc2626',
    'AIGUILLE BLANCHE · 2 890 m',
    'TÉLÉPHÉRIQUE PANORAMIQUE   •   SOMMET & CAMPEMENT',
    '#ffffff'
  );

  // 16. Cinéma Le Flocon d'Or Marquee Sign
  const cinemaSign = makeShopSign(
    '#450a0a',
    '#f59e0b',
    'CINÉMA · LE FLOCON D’OR',
    'PROJECTIONS DE NOËL & CONTES D’HIVER   •   ENTRÉE LIBRE',
    '#fde68a'
  );

  // 17. Olympic Luge Green & Gold Track Banners (matching Photo 5)
  const [lbCanvas, lbCtx] = makeCanvas(256, 512);
  const lbGrad = lbCtx.createLinearGradient(0, 0, 0, 512);
  lbGrad.addColorStop(0, '#15803d');
  lbGrad.addColorStop(0.5, '#16a34a');
  lbGrad.addColorStop(1, '#14532d');
  lbCtx.fillStyle = lbGrad;
  lbCtx.fillRect(0, 0, 256, 512);
  lbCtx.strokeStyle = '#fde047';
  lbCtx.lineWidth = 10;
  lbCtx.strokeRect(10, 10, 236, 492);
  // Stylized snowflake/crest at top
  lbCtx.strokeStyle = '#ffffff';
  lbCtx.lineWidth = 5;
  for (let a = 0; a < 6; a++) {
    const ang = (a / 6) * Math.PI * 2;
    lbCtx.beginPath();
    lbCtx.moveTo(128, 92);
    lbCtx.lineTo(128 + Math.cos(ang) * 42, 92 + Math.sin(ang) * 42);
    lbCtx.stroke();
  }
  lbCtx.save();
  lbCtx.translate(128, 310);
  lbCtx.rotate(-Math.PI / 2);
  lbCtx.fillStyle = '#ffffff';
  lbCtx.font = '800 32px sans-serif';
  lbCtx.textAlign = 'center';
  lbCtx.textBaseline = 'middle';
  lbCtx.fillText('VAL-BLANCHE · LUGE', 0, 0);
  lbCtx.restore();
  const lugeBanner = configureTexture(lbCanvas, maxAnisotropy, 1, 1, true);
  lugeBanner.wrapS = THREE.ClampToEdgeWrapping;
  lugeBanner.wrapT = THREE.ClampToEdgeWrapping;

  // 18. Écurie des Rennes Sign
  const reindeerSign = makeShopSign(
    '#3b2314',
    '#d97706',
    'ÉCURIE DES RENNES',
    'STALLES, FOIN DORÉ & ENCLOS DES RENNES DU TRAÎNEAU',
    '#fef3c7'
  );

  const plaqueTextures: THREE.CanvasTexture[] = [];
  const createChaletPlaqueTexture = (
    title: string,
    subtitle: string
  ): THREE.CanvasTexture => {
    const tex = makeShopSign('#2a1d14', '#d97706', title, subtitle, '#fef3c7');
    plaqueTextures.push(tex);
    return tex;
  };

  return {
    snowAlbedo,
    cobbleAlbedo,
    timberAlbedo,
    stoneAlbedo,
    plasterWall,
    windowGlow,
    stainedGlass,
    clockFace,
    particleSoft,
    contactShadow,
    gondolaSign,
    pisteMap,
    loadingCarpetRed,
    hotelSign,
    bakerySign,
    skishopSign,
    tavernSign,
    goggleStrapGraffiti,
    telepheriqueSign,
    cinemaSign,
    lugeBanner,
    reindeerSign,
    createChaletPlaqueTexture,
    dispose: () => {
      snowAlbedo.dispose();
      cobbleAlbedo.dispose();
      timberAlbedo.dispose();
      stoneAlbedo.dispose();
      plasterWall.dispose();
      windowGlow.dispose();
      stainedGlass.dispose();
      clockFace.dispose();
      particleSoft.dispose();
      contactShadow.dispose();
      gondolaSign.dispose();
      pisteMap.dispose();
      loadingCarpetRed.dispose();
      hotelSign.dispose();
      bakerySign.dispose();
      skishopSign.dispose();
      tavernSign.dispose();
      goggleStrapGraffiti.dispose();
      telepheriqueSign.dispose();
      cinemaSign.dispose();
      lugeBanner.dispose();
      reindeerSign.dispose();
      for (const tex of plaqueTextures) {
        tex.dispose();
      }
      plaqueTextures.length = 0;
    },
  };
}
