import { AchievementDef } from './types';

export const ACHIEVEMENTS: AchievementDef[] = [
  // Ski & Freestyle
  {
    id: 'ski-first-trick',
    title: 'Envol Alpin',
    description: 'Réussir une première figure aérienne ou au sol en ski ou en snowboard.',
    category: 'ski',
    reward: 'Trophée Bronze Freestyle',
  },
  {
    id: 'ski-speed-75',
    title: 'Foudre du Glacier',
    description: 'Dépasser les 75 km/h en skis ou snowboard sur les pistes.',
    category: 'ski',
    reward: 'Trophée Argent Vitesse',
  },
  {
    id: 'ski-slalom-finish',
    title: 'Slalomeur de Val-Blanche',
    description: 'Terminer un chrono officiel du slalom sur la Piste Rouge.',
    category: 'ski',
    reward: 'Trophée Slalom',
  },
  {
    id: 'ski-slalom-gold',
    title: 'Chrono d’Or du Chamois',
    description: 'Boucler le slalom officiel en moins de 38 secondes.',
    category: 'ski',
    reward: 'Coupe d’Or Alpin',
  },

  // Luge
  {
    id: 'luge-first-glide',
    title: 'Virages Serrés',
    description: 'Prendre de la vitesse en luge (> 45 km/h) ou réussir un Drift 360°.',
    category: 'luge',
    reward: 'Médaille Lugeur',
  },
  {
    id: 'luge-speed-75',
    title: 'Bolide des Mélèzes',
    description: 'Atteindre 75 km/h en luge sur les pistes secondaires.',
    category: 'luge',
    reward: 'Trophée Turbo Luge',
  },
  {
    id: 'luge-course-finish',
    title: 'Maître de la Piste Bleue',
    description: 'Franchir l’arche d’arrivée du parcours chronométré de luge.',
    category: 'luge',
    reward: 'Coupe de Luge Alpine',
  },

  // Patinage
  {
    id: 'skate-lake-trick',
    title: 'Étoile du Lac Gelé',
    description: 'Exécuter une Arabesque, une Pirouette ou un Axel sur la glace du lac.',
    category: 'patins',
    reward: 'Médaille Artistique',
  },
  {
    id: 'skate-ice-sprint',
    title: 'Lame d’Argent',
    description: 'Filer à plus de 50 km/h en patins sur le Lac Gelé de Val-Blanche.',
    category: 'patins',
    reward: 'Trophée Patineur Express',
  },

  // Exploration & Vie du village
  {
    id: 'explore-badges-5',
    title: 'Chasseur d’Insignes',
    description: 'Collecter 5 insignes dorés disséminés dans le domaine et les chalets.',
    category: 'exploration',
    reward: 'Étoile de Bronze',
  },
  {
    id: 'explore-badges-all',
    title: 'Légende de Val-Blanche',
    description: 'Collecter les 15 insignes dorés du domaine.',
    category: 'exploration',
    reward: 'Grande Étoile d’Or',
  },
  {
    id: 'explore-all-landmarks',
    title: 'Grand Explorateur',
    description: 'Découvrir les 5 grands lieux emblématiques du domaine.',
    category: 'exploration',
    reward: 'Boussole Alpine',
  },
  {
    id: 'village-doors-armoires',
    title: 'Curieux des Chalets',
    description: 'Ouvrir au moins 3 portes ou armoires dans les maisons et l’hôtel.',
    category: 'exploration',
    reward: 'Clé du Village',
  },
  {
    id: 'village-sleep-bed',
    title: 'Nuit Douillette à l’Hôtel',
    description: 'Dormir dans un lit d’une chambre du Grand Hôtel ou d’un chalet.',
    category: 'exploration',
    reward: 'Bonnet de Nuit d’Or',
  },
  {
    id: 'village-cocoa-friend',
    title: 'Chocolat sous les Aurores',
    description: 'Partager un chocolat chaud avec un habitant au crépuscule.',
    category: 'exploration',
    reward: 'Tasse Dorée de Noël',
  },
];
