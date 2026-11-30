import { EquipmentCategory, EquipmentModelDef, EquippedGear } from './types';

export const SKI_MODELS: EquipmentModelDef[] = [
  {
    id: 'ski-elan-classique',
    category: 'ski',
    name: 'Élan Classique',
    tagline: 'Polyvalents · Équilibre parfait piste & village',
    speedMult: 1.0,
    handlingMult: 1.0,
    primaryColor: '#dc382c',
    secondaryColor: '#f8fafc',
    accentColor: '#fbbf24',
    profileStyle: 'classic',
  },
  {
    id: 'ski-chamois-slalom',
    category: 'ski',
    name: 'Chamois Slalom Pro',
    tagline: 'Carving nerveux · Prise de carre chirurgicale',
    speedMult: 1.03,
    handlingMult: 1.08,
    primaryColor: '#0284c7',
    secondaryColor: '#0f172a',
    accentColor: '#38bdf8',
    profileStyle: 'race',
  },
  {
    id: 'ski-glacier-freeride',
    category: 'ski',
    name: 'Glacier Freeride',
    tagline: 'Spatules larges · Portance & vitesse max',
    speedMult: 1.07,
    handlingMult: 0.99,
    primaryColor: '#059669',
    secondaryColor: '#ecfdf5',
    accentColor: '#34d399',
    profileStyle: 'freeride',
  },
  {
    id: 'ski-etoile-alpine',
    category: 'ski',
    name: 'Étoile Alpine Or',
    tagline: 'Édition prestige · Glisse soyeuse haute vitesse',
    speedMult: 1.05,
    handlingMult: 1.05,
    primaryColor: '#1e293b',
    secondaryColor: '#d97706',
    accentColor: '#fde68a',
    profileStyle: 'alpine',
  },
];

export const SNOWBOARD_MODELS: EquipmentModelDef[] = [
  {
    id: 'board-poudreuse-twin',
    category: 'snowboard',
    name: 'Poudreuse Twin',
    tagline: 'True-Twin joueur · Sauts & réceptions faciles',
    speedMult: 1.0,
    handlingMult: 1.0,
    primaryColor: '#0f172a',
    secondaryColor: '#f8fafc',
    accentColor: '#f59e0b',
    profileStyle: 'classic',
  },
  {
    id: 'board-combe-freeride',
    category: 'snowboard',
    name: 'Combe Freeride Pro',
    tagline: 'Nose directionnel · Vitesse pure en hors-piste',
    speedMult: 1.08,
    handlingMult: 0.99,
    primaryColor: '#14532d',
    secondaryColor: '#d97706',
    accentColor: '#fef3c7',
    profileStyle: 'freeride',
  },
  {
    id: 'board-aurore-carve',
    category: 'snowboard',
    name: 'Aurore Carve',
    tagline: 'Rayon court · Relance rapide entre les sapins',
    speedMult: 1.03,
    handlingMult: 1.07,
    primaryColor: '#312e81',
    secondaryColor: '#22d3ee',
    accentColor: '#a855f7',
    profileStyle: 'race',
  },
  {
    id: 'board-noel-freestyle',
    category: 'snowboard',
    name: 'Noël Freestyle',
    tagline: 'Pop dynamique · Finitions carmin & dorures',
    speedMult: 1.04,
    handlingMult: 1.05,
    primaryColor: '#991b1b',
    secondaryColor: '#fef3c7',
    accentColor: '#fbbf24',
    profileStyle: 'alpine',
  },
];

export const SKATE_MODELS: EquipmentModelDef[] = [
  {
    id: 'skate-lame-classique',
    category: 'skates',
    name: 'Lame Classique',
    tagline: 'Cuir traditionnel · Glisse stable sur le lac',
    speedMult: 1.0,
    handlingMult: 1.0,
    primaryColor: '#f8fafc',
    secondaryColor: '#94a3b8',
    accentColor: '#cbd5e1',
    profileStyle: 'classic',
  },
  {
    id: 'skate-gala-cristalline',
    category: 'skates',
    name: 'Gala Cristalline',
    tagline: 'Patinage artistique · Pivots & pirouettes fluides',
    speedMult: 1.02,
    handlingMult: 1.09,
    primaryColor: '#fdf2f8',
    secondaryColor: '#f472b6',
    accentColor: '#e2e8f0',
    profileStyle: 'alpine',
  },
  {
    id: 'skate-vitesse-acier',
    category: 'skates',
    name: 'Vitesse Acier',
    tagline: 'Lame longue · Pointe de vitesse sur l’anneau',
    speedMult: 1.08,
    handlingMult: 0.99,
    primaryColor: '#0f172a',
    secondaryColor: '#38bdf8',
    accentColor: '#e0f2fe',
    profileStyle: 'race',
  },
  {
    id: 'skate-hockey-valblanche',
    category: 'skates',
    name: 'Hockey Val-Blanche',
    tagline: 'Coque renforcée · Freinage sec & relances courtes',
    speedMult: 1.05,
    handlingMult: 1.06,
    primaryColor: '#1e293b',
    secondaryColor: '#dc2626',
    accentColor: '#f8fafc',
    profileStyle: 'freeride',
  },
];

export const DEFAULT_EQUIPPED_GEAR: EquippedGear = {
  skiId: SKI_MODELS[0].id,
  snowboardId: SNOWBOARD_MODELS[0].id,
  skateId: SKATE_MODELS[0].id,
};

export function getEquipmentList(category: EquipmentCategory): EquipmentModelDef[] {
  if (category === 'ski') return SKI_MODELS;
  if (category === 'snowboard') return SNOWBOARD_MODELS;
  return SKATE_MODELS;
}

export function getEquipmentModel(
  category: EquipmentCategory,
  id: string | undefined
): EquipmentModelDef {
  const list = getEquipmentList(category);
  return list.find((item) => item.id === id) ?? list[0];
}
