import {
  ChaletCustomization,
  ChaletLightingMood,
  ChaletResidentRef,
  ChaletThemeKey,
} from './types';

export interface ChaletBlueprintMeta {
  id: string;
  name: string;
  craftLabel: string;
  floors: 1 | 2 | 3 | 4;
  recommendedTheme: ChaletThemeKey;
  defaultCustomization: ChaletCustomization;
  residentNpcs: ChaletResidentRef[];
}

export const CHALET_THEME_META: Record<
  ChaletThemeKey,
  {
    label: string;
    desc: string;
    defaultInterior: string;
    defaultShutter: string;
    defaultFabric: string;
    defaultMood: ChaletLightingMood;
  }
> = {
  santa: {
    label: 'Atelier du Père Noël',
    desc: 'Établi à jouets, sapin décoré, paquets & canapé rouge',
    defaultInterior: '#f5efe4',
    defaultShutter: '#b91c1c',
    defaultFabric: '#b91c1c',
    defaultMood: 'festive',
  },
  bakery: {
    label: 'Cuisine & Fournil',
    desc: 'Four à pain en fonte, marmites en cuivre & îlot pâtissier',
    defaultInterior: '#fef3c7',
    defaultShutter: '#166534',
    defaultFabric: '#d97706',
    defaultMood: 'warm',
  },
  hotel: {
    label: 'Réception & Suites',
    desc: 'Comptoir d’accueil, sonnette dorée & chambres à l’étage',
    defaultInterior: '#f5efe4',
    defaultShutter: '#991b1b',
    defaultFabric: '#991b1b',
    defaultMood: 'warm',
  },
  skishop: {
    label: 'Atelier Ski & Fartage',
    desc: 'Établi à farts, râtelier à skis & snowboards exposés',
    defaultInterior: '#e2e8f0',
    defaultShutter: '#1e3a8a',
    defaultFabric: '#0284c7',
    defaultMood: 'warm',
  },
  tavern: {
    label: 'Taverne Savoyarde',
    desc: 'Comptoir en chêne, tonneaux de cidre & tables conviviales',
    defaultInterior: '#e6c89d',
    defaultShutter: '#166534',
    defaultFabric: '#14532d',
    defaultMood: 'candle',
  },
  library: {
    label: 'Bibliothèque & Étude',
    desc: 'Rayonnages de manuscrits, bureau d’écriture & lampe chaude',
    defaultInterior: '#ebd9c0',
    defaultShutter: '#991b1b',
    defaultFabric: '#1e3a8a',
    defaultMood: 'candle',
  },
  woodcraft: {
    label: 'Atelier Menuiserie & Bois',
    desc: 'Établi de menuisier, bûches empilées & luge sculptée à la main',
    defaultInterior: '#e7d5be',
    defaultShutter: '#92400e',
    defaultFabric: '#b45309',
    defaultMood: 'warm',
  },
  skater: {
    label: 'Pavillon des Patineurs',
    desc: 'Banc de laçage, patins exposés & comptoir chocolat chaud',
    defaultInterior: '#e0f2fe',
    defaultShutter: '#0f766e',
    defaultFabric: '#0284c7',
    defaultMood: 'aurora',
  },
  observatory: {
    label: 'Observatoire des Aurores',
    desc: 'Télescope en laiton, carte du ciel & globe céleste',
    defaultInterior: '#dbeafe',
    defaultShutter: '#1e3a8a',
    defaultFabric: '#4338ca',
    defaultMood: 'aurora',
  },
  stable: {
    label: 'Écurie & Sellerie',
    desc: 'Bottes de foin dorées, râtelier à clochettes & abreuvoir',
    defaultInterior: '#e6d3b3',
    defaultShutter: '#92400e',
    defaultFabric: '#166534',
    defaultMood: 'candle',
  },
  florist: {
    label: 'Atelier Floral d’Hiver',
    desc: 'Établi botanique, couronnes de houx, poinsettias & lanternes',
    defaultInterior: '#ecfdf5',
    defaultShutter: '#166534',
    defaultFabric: '#be185d',
    defaultMood: 'festive',
  },
  cozy: {
    label: 'Salon Savoyard Douillet',
    desc: 'Grande table en mélèze, tasses fumantes & armoire sculptée',
    defaultInterior: '#f5efe4',
    defaultShutter: '#166534',
    defaultFabric: '#b91c1c',
    defaultMood: 'warm',
  },
  cinema: {
    label: 'Cinéma Alpin & Salle Obscure',
    desc: 'Écran géant animé, fauteuils en velours & comptoir pop-corn',
    defaultInterior: '#1f1622',
    defaultShutter: '#991b1b',
    defaultFabric: '#b91c1c',
    defaultMood: 'candle',
  },
};

export const CHALET_WALL_COLORS = [
  '#f5efe4',
  '#fef3c7',
  '#e6c89d',
  '#d3dfd6',
  '#e0f2fe',
  '#f3e8ff',
];

export const CHALET_SHUTTER_COLORS = [
  '#166534',
  '#991b1b',
  '#1e3a8a',
  '#92400e',
  '#0f766e',
  '#4c1d95',
];

export const CHALET_FABRIC_COLORS = [
  '#b91c1c',
  '#166534',
  '#0284c7',
  '#d97706',
  '#4338ca',
  '#be185d',
];

export const CHALET_LIGHTING_MOODS: Array<{
  key: ChaletLightingMood;
  label: string;
  desc: string;
  lightHex: number;
}> = [
  { key: 'warm', label: 'Foyer doré', desc: 'Chaleur ambrée', lightHex: 0xffb35c },
  { key: 'festive', label: 'Noël féerique', desc: 'Éclat chaleureux', lightHex: 0xff9f43 },
  { key: 'aurora', label: 'Lueur boréale', desc: 'Reflets bleutés', lightHex: 0x7dd3fc },
  { key: 'candle', label: 'Bougie douce', desc: 'Ambiance tamisée', lightHex: 0xf59e0b },
];

interface ChaletRawSeed {
  id: string;
  name: string;
  craftLabel: string;
  floors: 1 | 2 | 3 | 4;
  theme: ChaletThemeKey;
  shutterHex: string;
  residentNpcs: ChaletResidentRef[];
}

const RAW_CHALET_SEEDS: ChaletRawSeed[] = [
  {
    id: 'chalet-noel',
    name: 'Chalet du Père Noël',
    craftLabel: 'Atelier du Père Noël & Cadeaux',
    floors: 2,
    theme: 'santa',
    shutterHex: '#b91c1c',
    residentNpcs: [
      { id: 'maire-nicolas', name: 'Père Nicolas', role: 'Hôte du Chalet de Noël' },
      { id: 'santa-elfe', name: 'Lutin Barnabé', role: 'Assistant du Père Noël' },
    ],
  },
  {
    id: 'boulangerie',
    name: 'Boulangerie & Chocolat Chaud',
    craftLabel: 'Cuisine & Fournil de Claire',
    floors: 2,
    theme: 'bakery',
    shutterHex: '#166534',
    residentNpcs: [
      { id: 'claire-boulangere', name: 'Claire', role: 'Boulangère · Dans sa cuisine' },
      { id: 'karim-deneigeur', name: 'Karim', role: 'Déneigeur en pause' },
      { id: 'nina-snowboard', name: 'Nina', role: 'Snowboardeuse habituée' },
    ],
  },
  {
    id: 'grand-hotel',
    name: 'Grand Hôtel de Val-Blanche',
    craftLabel: 'Grand Hôtel ★★★★ · Chambres & Suites',
    floors: 4,
    theme: 'hotel',
    shutterHex: '#991b1b',
    residentNpcs: [
      { id: 'thomas-refuge', name: 'Thomas', role: 'Réceptionniste' },
      { id: 'hotel-clairette', name: 'Hélène', role: 'Suite 1er étage' },
      { id: 'hotel-romain', name: 'Romain', role: 'Suite 2e étage' },
      { id: 'hotel-valerie', name: 'Valérie', role: 'Gouvernante 3e étage' },
    ],
  },
  {
    id: 'atelier-ski',
    name: 'Atelier & Location de Ski',
    craftLabel: 'Fartage & Équipements · Paul',
    floors: 2,
    theme: 'skishop',
    shutterHex: '#1e3a8a',
    residentNpcs: [
      { id: 'paul-skishop', name: 'Paul', role: 'Skiman · Préparateur' },
      { id: 'board-axel', name: 'Axel', role: 'Snowboarder à l’atelier' },
    ],
  },
  {
    id: 'chalet-edelweiss',
    name: 'Chalet des Edelweiss',
    craftLabel: 'Herbier & Fleurs des Cimes',
    floors: 2,
    theme: 'florist',
    shutterHex: '#166534',
    residentNpcs: [
      { id: 'chalet-edelweiss-res', name: 'Fleur', role: 'Botaniste Alpine' },
    ],
  },
  {
    id: 'chalet-lumiere',
    name: 'Chalet Lumière',
    craftLabel: 'Salon des Lanternes',
    floors: 2,
    theme: 'cozy',
    shutterHex: '#b91c1c',
    residentNpcs: [],
  },
  {
    id: 'chalet-neige',
    name: 'Auberge des Neiges',
    craftLabel: 'Table d’Hôtes Savoyarde',
    floors: 1,
    theme: 'tavern',
    shutterHex: '#1e3a8a',
    residentNpcs: [],
  },
  {
    id: 'chalet-myrtilles',
    name: 'Maison des Myrtilles',
    craftLabel: 'Pâtisserie aux Myrtilles',
    floors: 3,
    theme: 'bakery',
    shutterHex: '#166534',
    residentNpcs: [
      { id: 'chalet-myrtilles-res', name: 'Garance', role: 'Pâtissière des Alpages' },
    ],
  },
  {
    id: 'chalet-sapin',
    name: "Chalet du Sapin d'Or",
    craftLabel: 'Atelier des Décorations',
    floors: 3,
    theme: 'santa',
    shutterHex: '#991b1b',
    residentNpcs: [],
  },
  {
    id: 'chalet-cerf',
    name: 'Refuge du Cerf',
    craftLabel: 'Taverne & Refuge de Montagne',
    floors: 2,
    theme: 'tavern',
    shutterHex: '#166534',
    residentNpcs: [],
  },
  {
    id: 'chalet-etoile',
    name: "Chalet de l'Étoile",
    craftLabel: 'Coupole & Cartes Célestes',
    floors: 2,
    theme: 'observatory',
    shutterHex: '#92400e',
    residentNpcs: [],
  },
  {
    id: 'chalet-flocons',
    name: 'Maison des Flocons',
    craftLabel: 'Refuge Familial',
    floors: 2,
    theme: 'cozy',
    shutterHex: '#b91c1c',
    residentNpcs: [],
  },
  {
    id: 'chalet-marmottes',
    name: 'Chalet des Marmottes',
    craftLabel: 'Bibliothèque Naturaliste',
    floors: 3,
    theme: 'library',
    shutterHex: '#166534',
    residentNpcs: [],
  },
  {
    id: 'chalet-gentiane',
    name: 'Chalet Gentiane',
    craftLabel: 'Fleurs & Couronnes d’Hiver',
    floors: 2,
    theme: 'florist',
    shutterHex: '#991b1b',
    residentNpcs: [],
  },
  {
    id: 'chalet-melezes',
    name: 'Chalet des Mélèzes',
    craftLabel: 'Menuiserie du Marché · Baptiste',
    floors: 3,
    theme: 'woodcraft',
    shutterHex: '#166534',
    residentNpcs: [
      { id: 'ruelle-ouest-1', name: 'Baptiste', role: 'Menuisier · Rue du Marché' },
    ],
  },
  {
    id: 'chalet-bucheron',
    name: 'Maison du Bûcheron',
    craftLabel: 'Atelier de Gaspard · Bois & Haches',
    floors: 2,
    theme: 'woodcraft',
    shutterHex: '#92400e',
    residentNpcs: [
      { id: 'ruelle-ouest-3', name: 'Gaspard', role: 'Bûcheron · Dans son atelier' },
    ],
  },
  {
    id: 'chalet-cloches',
    name: 'Atelier des Lutins',
    craftLabel: 'Fabrique des Jouets & Cloches',
    floors: 1,
    theme: 'santa',
    shutterHex: '#b91c1c',
    residentNpcs: [
      { id: 'chalet-cloches-res', name: 'Lutin Pippin', role: 'Artisan des Cloches' },
    ],
  },
  {
    id: 'chalet-hiver',
    name: "Chalet du Solstice d'Hiver",
    craftLabel: 'Archives & Contes d’Hiver',
    floors: 2,
    theme: 'library',
    shutterHex: '#1e3a8a',
    residentNpcs: [],
  },
  {
    id: 'chalet-alpage',
    name: "Maison de l'Alpage",
    craftLabel: 'Cuisine Fermière',
    floors: 2,
    theme: 'bakery',
    shutterHex: '#166534',
    residentNpcs: [],
  },
  {
    id: 'chalet-cristal',
    name: 'Villa Cristal',
    craftLabel: 'Bibliothèque de Margaux',
    floors: 3,
    theme: 'library',
    shutterHex: '#991b1b',
    residentNpcs: [
      { id: 'ruelle-ouest-2', name: 'Margaux', role: 'Bibliothécaire · Villa Cristal' },
    ],
  },
  {
    id: 'chalet-flamme',
    name: 'Chalet de la Flamme',
    craftLabel: 'Foyer & Veillées d’Hiver',
    floors: 3,
    theme: 'cozy',
    shutterHex: '#991b1b',
    residentNpcs: [],
  },
  {
    id: 'chalet-lac',
    name: 'Chalet du Lac Gelé',
    craftLabel: 'Club Nautique & Glace',
    floors: 2,
    theme: 'skater',
    shutterHex: '#1e3a8a',
    residentNpcs: [],
  },
  {
    id: 'chalet-noisetier',
    name: 'Chalet du Noisetier',
    craftLabel: 'Pralines & Pâtisseries',
    floors: 2,
    theme: 'bakery',
    shutterHex: '#166534',
    residentNpcs: [],
  },
  {
    id: 'chalet-glacier',
    name: 'Chalet Panorama Glacier',
    craftLabel: 'Observatoire du Glacier',
    floors: 3,
    theme: 'observatory',
    shutterHex: '#b91c1c',
    residentNpcs: [],
  },
  {
    id: 'chalet-patineur',
    name: 'Pavillon des Patineurs',
    craftLabel: 'Location & Gala sur Glace · Louna',
    floors: 1,
    theme: 'skater',
    shutterHex: '#166534',
    residentNpcs: [
      { id: 'chalet-patineur-res', name: 'Louna', role: 'Responsable de la Patinoire' },
    ],
  },
  {
    id: 'chalet-bise',
    name: 'Chalet de la Bise',
    craftLabel: 'Atelier des Farts & Luges',
    floors: 2,
    theme: 'skishop',
    shutterHex: '#92400e',
    residentNpcs: [],
  },
  {
    id: 'chalet-bouquetin',
    name: 'Chalet du Bouquetin',
    craftLabel: 'Atelier du Sculpteur',
    floors: 3,
    theme: 'woodcraft',
    shutterHex: '#991b1b',
    residentNpcs: [],
  },
  {
    id: 'chalet-aurore',
    name: 'Chalet des Aurores',
    craftLabel: 'Observatoire de Bastien',
    floors: 3,
    theme: 'observatory',
    shutterHex: '#1e3a8a',
    residentNpcs: [
      { id: 'ruelle-nord-2', name: 'Bastien', role: 'Photographe des Aurores' },
    ],
  },
  {
    id: 'chalet-pain-epice',
    name: "Maison du Pain d'Épices",
    craftLabel: 'Fournil de Mélissa',
    floors: 2,
    theme: 'bakery',
    shutterHex: '#b91c1c',
    residentNpcs: [
      { id: 'chalet-pain-epice-res', name: 'Mélissa', role: 'Maître Pain-d’Épicière' },
    ],
  },
  {
    id: 'chalet-vin-chaud',
    name: 'Taverne de Val-Blanche',
    craftLabel: 'Taverne & Fondue · Gérard',
    floors: 3,
    theme: 'tavern',
    shutterHex: '#166534',
    residentNpcs: [
      { id: 'tavern-gerard', name: 'Gérard', role: 'Aubergiste · Taverne' },
    ],
  },
  {
    id: 'chalet-feerie',
    name: 'Maison de la Féerie',
    craftLabel: 'Atelier Floral & Bougies · Iris',
    floors: 2,
    theme: 'florist',
    shutterHex: '#991b1b',
    residentNpcs: [
      { id: 'chalet-feerie-res', name: 'Iris', role: 'Fleuriste & Créatrice' },
    ],
  },
  {
    id: 'chalet-chamois',
    name: 'Chalet des Chamois',
    craftLabel: 'Repaire des Freeriders',
    floors: 2,
    theme: 'skishop',
    shutterHex: '#1e3a8a',
    residentNpcs: [],
  },
  {
    id: 'chalet-givre',
    name: 'Chalet du Givre',
    craftLabel: 'Salon d’Hiver',
    floors: 2,
    theme: 'cozy',
    shutterHex: '#166534',
    residentNpcs: [],
  },
  {
    id: 'chalet-clochette',
    name: 'Chalet Clochette',
    craftLabel: 'Maison des Contes',
    floors: 2,
    theme: 'library',
    shutterHex: '#b91c1c',
    residentNpcs: [],
  },
  {
    id: 'chalet-rennes',
    name: 'Écurie des Rennes',
    craftLabel: 'Écurie de Sébastien',
    floors: 1,
    theme: 'stable',
    shutterHex: '#92400e',
    residentNpcs: [
      { id: 'ruelle-sud-3', name: 'Sébastien', role: 'Palefrenier des Rennes' },
    ],
  },
  {
    id: 'chalet-mont-blanc',
    name: 'Résidence Mont-Blanc',
    craftLabel: 'Grand Salon Panoramique',
    floors: 2,
    theme: 'cozy',
    shutterHex: '#166534',
    residentNpcs: [],
  },
  {
    id: 'cinema-flocon',
    name: 'Cinéma Le Flocon d’Or',
    craftLabel: 'Salle de Cinéma & Projections de Noël',
    floors: 1,
    theme: 'cinema',
    shutterHex: '#991b1b',
    residentNpcs: [
      { id: 'cinema-hote', name: 'Juliette', role: 'Projectionniste · Cinéma' },
    ],
  },
];

export const CHALET_BLUEPRINTS: Record<string, ChaletBlueprintMeta> = Object.fromEntries(
  RAW_CHALET_SEEDS.map((seed) => {
    const tMeta = CHALET_THEME_META[seed.theme];
    const meta: ChaletBlueprintMeta = {
      id: seed.id,
      name: seed.name,
      craftLabel: seed.craftLabel,
      floors: seed.floors,
      recommendedTheme: seed.theme,
      defaultCustomization: {
        theme: seed.theme,
        interiorColor: tMeta.defaultInterior,
        shutterColor: seed.shutterHex || tMeta.defaultShutter,
        fabricColor: tMeta.defaultFabric,
        lightingMood: tMeta.defaultMood,
      },
      residentNpcs: seed.residentNpcs,
    };
    return [seed.id, meta];
  })
);

export function getChaletBlueprint(id: string): ChaletBlueprintMeta | null {
  return CHALET_BLUEPRINTS[id] ?? null;
}

export function getDefaultChaletCustomization(id: string): ChaletCustomization {
  const bp = CHALET_BLUEPRINTS[id];
  if (bp) return { ...bp.defaultCustomization };
  const tMeta = CHALET_THEME_META.cozy;
  return {
    theme: 'cozy',
    interiorColor: tMeta.defaultInterior,
    shutterColor: tMeta.defaultShutter,
    fabricColor: tMeta.defaultFabric,
    lightingMood: tMeta.defaultMood,
  };
}
