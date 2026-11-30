import { CharacterSkinPreset, SkinConfig } from './types';

export const SKIN_PRESETS: CharacterSkinPreset[] = [
  {
    id: 'alpine-pro',
    name: 'Alpin Pro',
    tag: 'Classique Station',
    config: {
      jacketColor: '#dc382c',
      accentColor: '#f8fafc',
      pantsColor: '#1e2e44',
      helmetColor: '#f8fafc',
      goggleColor: '#f59e0b',
      boardColor: '#dc382c',
      headgear: 'helmet',
    },
  },
  {
    id: 'santa-freeride',
    name: 'Père Noël Freeride',
    tag: 'Édition Noël',
    config: {
      jacketColor: '#b91c1c',
      accentColor: '#fef3c7',
      pantsColor: '#991b1b',
      helmetColor: '#dc2626',
      goggleColor: '#fbbf24',
      boardColor: '#166534',
      headgear: 'santa',
    },
  },
  {
    id: 'glacier-neon',
    name: 'Glacier Néon',
    tag: 'Park & Pipe',
    config: {
      jacketColor: '#0284c7',
      accentColor: '#22d3ee',
      pantsColor: '#0f172a',
      helmetColor: '#1e293b',
      goggleColor: '#a855f7',
      boardColor: '#0ea5e9',
      headgear: 'helmet',
    },
  },
  {
    id: 'gold-carbon',
    name: 'Or & Carbone',
    tag: 'Élite Alpin',
    config: {
      jacketColor: '#1e232d',
      accentColor: '#d4af37',
      pantsColor: '#141820',
      helmetColor: '#252b37',
      goggleColor: '#e5b84b',
      boardColor: '#c89e3c',
      headgear: 'helmet',
    },
  },
  {
    id: 'nordic-yeti',
    name: 'Trappeur des Cimes',
    tag: 'Backcountry',
    config: {
      jacketColor: '#14532d',
      accentColor: '#fde68a',
      pantsColor: '#78350f',
      helmetColor: '#991b1b',
      goggleColor: '#38bdf8',
      boardColor: '#d97706',
      headgear: 'beanie',
    },
  },
  {
    id: 'aurora-night',
    name: 'Aurore Boréale',
    tag: 'Nocturne',
    config: {
      jacketColor: '#4c1d95',
      accentColor: '#34d399',
      pantsColor: '#0f172a',
      helmetColor: '#e2e8f0',
      goggleColor: '#10b981',
      boardColor: '#8b5cf6',
      headgear: 'beanie',
    },
  },
];

export const DEFAULT_SKIN_CONFIG: SkinConfig = { ...SKIN_PRESETS[0].config };
