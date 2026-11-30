import * as THREE from 'three';
import {
  CollectibleDef,
  InteriorZone,
  LandmarkDef,
  LiftId,
  NpcDef,
  QuestDef,
  SlalomGateDef,
  WalkablePlatform,
  ZoneInfo,
} from './types';

export const WORLD_PLAYABLE_RADIUS = 1080;
export const WORLD_PLAYABLE_CENTER_Z = 40;
export const TERRAIN_SIZE = 2600;
export const TERRAIN_SEGMENTS = 280;

export const VILLAGE_CENTER = { x: 0, z: 305 };
export const SUMMIT_SPAWN = { x: 54, z: -416, yaw: 0 };
export const VILLAGE_SPAWN = { x: 0, z: 274, yaw: 0 };

// Lift 1: Grand Panoramic Gondola Cabin (North Village -> Glacier Summit)
export const GONDOLA_BOTTOM = { x: 80, z: 196 };
export const GONDOLA_TOP = { x: 74, z: -408 };
export const GONDOLA_HALF_SPAN = 3.6;

// Lift 2: Authentic Resort 4-Seater Chairlift on the OPPOSITE (South) side of the valley!
export const CHAIRLIFT_BOTTOM = { x: 0, z: 424 };
export const CHAIRLIFT_TOP = { x: 0, z: 745 };
export const CHAIRLIFT_HALF_SPAN = 3.0;

// Lift 3: Grand Téléphérique Aiguille Blanche (Belvédère du Glacier -> Sommet 2 890 m & Campement)
export const TELEPHERIQUE_BOTTOM = { x: 52, z: -424 };
export const TELEPHERIQUE_TOP = { x: -65, z: -765 };
export const TELEPHERIQUE_HALF_SPAN = 4.6;

export const GONDOLA_TOWER_FRACTIONS = [0.11, 0.24, 0.39, 0.54, 0.69, 0.81, 0.90];
export const CHAIRLIFT_TOWER_FRACTIONS = [0.14, 0.32, 0.50, 0.68, 0.85];
export const TELEPHERIQUE_TOWER_FRACTIONS = [0.48];

// Compatibility alias
export const LIFT_BOTTOM = GONDOLA_BOTTOM;
export const LIFT_TOP = GONDOLA_TOP;

export const SLALOM_START = { x: 38, z: -315 };
export const SLALOM_FINISH = { x: 26, z: 145 };

export const SLED_START = { x: -125, z: -345 };
export const SLED_FINISH = { x: -105, z: 155 };

export const OLYMPIC_LUGE_START = { x: -196, z: -185 };
export const OLYMPIC_LUGE_FINISH = { x: -175, z: 162 };

export const CINEMA_POS = { x: -72, z: 206 };
export const SUMMIT_CAMP_POS = { x: -84, z: -772 };
export const PHOTOGRAPHER_POS = { x: 10.5, z: 291 };

export const INTERIOR_ZONES: InteriorZone[] = [];
export const WALKABLE_PLATFORMS: WalkablePlatform[] = [];

export const LANDMARKS: LandmarkDef[] = [
  {
    id: 'christmas-square',
    name: 'Place de Noël de Val-Blanche',
    description: 'Grand sapin illuminé, braseros & marché de Noël',
    x: 0,
    z: 305,
    radius: 36,
  },
  {
    id: 'alpine-chapel',
    name: 'Chapelle Saint-Bernard',
    description: 'Clocher savoyard & vitraux illuminés',
    x: -56,
    z: 336,
    radius: 30,
  },
  {
    id: 'frozen-lake',
    name: 'Lac Gelé de Val-Blanche',
    description: 'Patinoire naturelle illuminée',
    x: 118,
    z: 325,
    radius: 38,
  },
  {
    id: 'glacier-summit',
    name: 'Belvédère du Glacier',
    description: 'Sommet panoramique à 2 480 m',
    x: 74,
    z: -408,
    radius: 42,
  },
  {
    id: 'west-ridge',
    name: 'Crête des Mélèzes (Versant Sud)',
    description: 'Arrivée du télésiège sud & piste ensoleillée',
    x: 0,
    z: 745,
    radius: 42,
  },
  {
    id: 'sommet-aiguille-blanche',
    name: 'Aiguille Blanche & Campement',
    description: 'Plus haut sommet à 2 890 m · Téléphérique & bivouac',
    x: -65,
    z: -765,
    radius: 48,
  },
  {
    id: 'cinema-val-blanche',
    name: 'Cinéma Le Flocon d’Or',
    description: 'Salle obscure alpine & projections de Noël',
    x: -72,
    z: 206,
    radius: 22,
  },
  {
    id: 'piste-luge-olympique',
    name: 'Piste Olympique de Luge',
    description: 'Couloir de glace relevé à virages serrés',
    x: -202,
    z: -15,
    radius: 36,
  },
];

export const QUESTS: QuestDef[] = [
  {
    id: 'q-village-heart',
    title: 'Le Cœur de Val-Blanche',
    description: 'Rejoindre la Place de Noël devant le Grand Sapin et les chalets du marché.',
    locationLabel: 'Place de Noël',
    targetX: 0,
    targetZ: 305,
  },
  {
    id: 'q-visit-chalet',
    title: 'Chaleur au coin du feu',
    description: 'Entrer dans le Grand Hôtel, la Chapelle ou un chalet illuminé.',
    locationLabel: 'Grand Hôtel / Chalets',
    targetX: -34,
    targetZ: 274,
  },
  {
    id: 'q-frozen-lake',
    title: 'Glisse sur le Lac Gelé',
    description: 'Enfiler les patins (touche V) et patiner sur la glace du Lac Gelé.',
    locationLabel: 'Lac Gelé (Est)',
    targetX: 118,
    targetZ: 325,
  },
  {
    id: 'q-gondola-summit',
    title: 'Ascension en Télécabine (Nord)',
    description: 'Monter à bord de la Télécabine du Glacier au nord (touche E) jusqu’au sommet.',
    locationLabel: 'Télécabine · Nord',
    targetX: 80,
    targetZ: 196,
  },
  {
    id: 'q-west-chairlift',
    title: 'Versant Sud · Télésiège',
    description: 'Traverser l’avenue au sud pour prendre le Télésiège vers la Crête des Mélèzes.',
    locationLabel: 'Télésiège · Sud',
    targetX: 0,
    targetZ: 424,
  },
  {
    id: 'q-chapel-visit',
    title: 'Visiter la Chapelle Saint-Bernard',
    description: 'Découvrir les vitraux et l’autel illuminé de la chapelle du village.',
    locationLabel: 'Chapelle Saint-Bernard',
    targetX: -56,
    targetZ: 336,
  },
  {
    id: 'q-sled-run',
    title: 'Descente en Luge',
    description: 'Enfourcher la luge (touche V) et dévaler la Piste Bleue ou la Piste Olympique de glace.',
    locationLabel: 'Piste Olympique · Luge',
    targetX: OLYMPIC_LUGE_START.x,
    targetZ: OLYMPIC_LUGE_START.z,
  },
  {
    id: 'q-telepherique-camp',
    title: 'Sommet & Campement (2 890 m)',
    description: 'Prendre le Téléphérique depuis le Glacier (touche E) jusqu’au campement de l’Aiguille Blanche.',
    locationLabel: 'Téléphérique · Glacier',
    targetX: TELEPHERIQUE_BOTTOM.x,
    targetZ: TELEPHERIQUE_BOTTOM.z,
  },
  {
    id: 'q-cinema-flocon',
    title: 'Séance au Flocon d’Or',
    description: 'Entrer au cinéma du village et découvrir les films de Noël projetés sur grand écran.',
    locationLabel: 'Cinéma · Rue Haute',
    targetX: CINEMA_POS.x,
    targetZ: CINEMA_POS.z,
  },
];

export const NPCS: NpcDef[] = [
  {
    id: 'maire-nicolas',
    name: 'Père Nicolas',
    role: 'Hôte du Chalet de Noël',
    x: -31.8,
    z: 271.2,
    yaw: -0.35,
    coatColor: 0xb91c1c,
    hatColor: 0xdc2626,
    scarfColor: 0xfef3c7,
    patrolRadius: 0,
    baseYOffset: 0.19,
    lines: [
      'Oh, entre vite te réchauffer ! Ici, le feu de mélèze crépite depuis l’aube et l’odeur de cannelle embaume tout le chalet. Chaque année en décembre, Val-Blanche se transforme en un véritable refuge de fête au cœur de la haute vallée.',
      'Il y a cinquante ans, nos grands-parents n’avaient qu’une petite scierie et trois granges en pierre. Aujourd’hui, le village s’étend jusqu’aux rives du Lac Gelé, avec notre Grand Hôtel à quatre étages et les nouvelles ruelles fleuries de guirlandes.',
      'Quand le crépuscule tombe sur la Place de Noël, les braseros s’allument autour du Grand Sapin. Les habitants se retrouvent là-bas pour écouter les cloches de la Chapelle Saint-Bernard avant le réveillon.',
      'Tu peux désormais ouvrir les portes des chalets et les armoires avec E, monter sur les balcons et même te reposer dans un lit pour faire passer la nuit jusqu’au matin !',
    ],
    topics: [
      {
        label: 'Histoire du sapin',
        reply: 'Ce sapin géant sur la place a été choisi dans la forêt des Mélèzes sans jamais être abattu : nous le décorons sur place chaque hiver avec plus de cent boules dorées et rubans rouges !',
      },
      {
        label: 'Conseil d’exploration',
        reply: 'Ouvre ta Carte (N) pour voir les deux versants opposés : la télécabine monte plein nord vers le Glacier à 2 480 m, tandis que le télésiège part à l’opposé, plein sud vers la Crête des Mélèzes !',
      },
    ],
  },
  {
    id: 'marie-chocolat',
    name: 'Marie',
    role: 'Marchande de Noël',
    x: 19,
    z: 294,
    yaw: -1.4,
    coatColor: 0x065f46,
    hatColor: 0xb91c1c,
    scarfColor: 0xfbbf24,
    patrolRadius: 0,
    lines: [
      'Approche, ça sent bon la cardamome et l’orange confite ! Je fais mijoter mon chaudron de vin chaud aux épices et de chocolat noir savoyard depuis cinq heures du matin pour réchauffer les skieurs gelés.',
      'Mon étal n’est pas le seul sur la place : regarde les chalets du marché tout autour du grand sapin, on y trouve des pains d’épices glacés, des tartes aux myrtilles et des cadeaux emballés à la main.',
      'Les soirées autour des braseros sont mes préférées : les patineurs reviennent du Lac Gelé les joues toutes rouges, pendant que les guirlandes reflètent la lumière dorée sur la neige fraîche.',
      'Tu devrais vraiment aller voir l’autre côté du lac et faire quelques figures en patins (touche V puis R sur la glace) : tout le village s’arrête parfois pour admirer les arabesques !',
    ],
    topics: [
      {
        label: 'Recette secrète',
        reply: 'Le secret du vrai chocolat de Val-Blanche ? Du lait entier d’alpage, deux carrés de chocolat noir à 75 %, une pointe de muscade et un nuage de crème fouettée à la vanille !',
      },
      {
        label: 'Ambiance du marché',
        reply: 'Chaque soir de décembre, les enfants déposent leurs lettres dans les boîtes du Chalet du Père Noël avant d’aller compter les bougies de la chapelle.',
      },
    ],
  },
  {
    id: 'leo-moniteur',
    name: 'Léo',
    role: 'Chef de Gare · Télécabine',
    x: 88,
    z: 214,
    yaw: 0.2,
    coatColor: 0x1d4ed8,
    hatColor: 0xf59e0b,
    scarfColor: 0xf8fafc,
    patrolRadius: 3.0,
    lines: [
      'Salut l’ami ! Ici c’est la gare aval de la Télécabine du Glacier. Nos cabines octogonales relient le village à 1 516 m jusqu’au belvédère de haute montagne à 2 480 m en toute tranquillité.',
      'Règle de sécurité de la maison : reste bien sur le côté du quai quand une cabine arrive ! Si tu te mets en plein milieu du passage, sa masse métallique va te bousculer et t’emporter avec elle !',
      'Une fois arrivé là-haut, tu n’es pas obligé de descendre à skis : tu peux admirer la vue panoramique sur les deux vallées et reprendre une cabine dans l’autre sens avec E pour redescendre au chaud.',
      'Pour les amateurs de freestyle, la piste rouge et la Combe des Chamois cachent d’énormes tremplins naturels : saute avec Espace et maintiens W/S ou Shift/R pour lancer des backflips et des grabs !',
    ],
    topics: [
      {
        label: 'Figures en ski',
        reply: 'En l’air après un tremplin, garde Espace appuyé au décollage, puis maintiens W pour un Frontflip, S pour un Backflip, A/D pour tourner à 360° ou 720°, et Shift ou R pour un Mute Grab !',
      },
      {
        label: 'La ligne du Glacier',
        reply: 'Nos sept pylônes en acier ancrés dans la roche portent un câble tendu au millimètre. En cabine, bouge la souris pour admirer le village qui rétrécit sous tes pieds.',
      },
    ],
  },
  {
    id: 'julien-telesiege',
    name: 'Julien',
    role: 'Perchman · Télésiège Sud',
    x: 9,
    z: 407,
    yaw: -0.45,
    coatColor: 0xdc2626,
    hatColor: 0x1e293b,
    scarfColor: 0xf8fafc,
    patrolRadius: 2.5,
    lines: [
      'Bienvenue sur le versant sud au Télésiège des Mélèzes, juste à l’opposé de la télécabine du nord ! Avance doucement sur le tapis rouge et blanc d’embarquement et appuie sur E dès qu’un siège approche.',
      'Attention aux jambes ! Les sièges à quatre places passent juste au-dessus du tapis roulant : si tu traînes devant le banc sans monter, il te pousse et t’entraîne sur la rampe !',
      'J’adore ce télésiège ouvert face au soleil : tu peux regarder droit vers le bas pour admirer tout le village illuminé qui s’éloigne derrière toi pendant l’ascension.',
      'Depuis la Crête des Mélèzes tout en haut, tu peux plonger sur la Piste Sud pour revenir à toute vitesse vers le village, ou reprendre le télésiège en descente avec E.',
    ],
    topics: [
      {
        label: 'Pourquoi au sud ?',
        reply: 'En plaçant le télésiège plein sud à la sortie du village et la télécabine plein nord vers le Glacier, tu peux skier sur les deux versants opposés de la vallée !',
      },
      {
        label: 'Le tapis rouge',
        reply: 'Ce tapis modulaire rouge et blanc régule l’alignement des skieurs et snowboarders juste avant le passage du siège : un classique indémodable des stations françaises !',
      },
    ],
  },
  {
    id: 'claire-boulangere',
    name: 'Claire',
    role: 'Boulangère · Dans sa Cuisine',
    x: 30.6,
    z: 264.7,
    yaw: 0.25,
    coatColor: 0x92400e,
    hatColor: 0xf8fafc,
    scarfColor: 0xdc2626,
    patrolRadius: 0,
    activity: 'cook',
    baseYOffset: 0.19,
    lines: [
      'Bonjour ! Bienvenue dans mon fournil : tu arrives pile au moment où je sors les brioches feuilletées aux pralines roses, le pain de seigle et mes sablés étoilés du four !',
      'Regarde juste dehors devant ma vitrine : Karim le déneigeur s’arrête toujours après sa tournée matinale pour prendre deux croissants chauds, et Nina vient d’enlever son snowboard pour déguster une tartelette.',
      'Dans ma cuisine, le vieux fourneau en fonte mijote un chocolat épais toute la journée pendant que je pétris la pâte sur l’îlot central.',
      'Tu peux ouvrir le vaisselier avec E ou monter à l’étage de la boulangerie pour voir le balcon donnant sur la rue !',
    ],
    topics: [
      {
        label: 'Spécialité de Noël',
        reply: 'Ma bûche glacée aux marrons d’Ardèche et éclats de nougat blanc : je la prépare uniquement entre le 15 décembre et l’Épiphanie !',
      },
      {
        label: 'Les habitués du fournil',
        reply: 'Karim déblaie toute la promenade avant l’ouverture des pistes et les snowboarders passent reprendre des forces entre deux descentes sur la Piste Rouge.',
      },
    ],
  },
  {
    id: 'karim-deneigeur',
    name: 'Karim',
    role: 'Déneigeur · En pause chez Claire',
    x: 32.6,
    z: 274.2,
    yaw: 2.85,
    coatColor: 0xea580c,
    hatColor: 0x0f172a,
    scarfColor: 0xfbbf24,
    patrolRadius: 0,
    activity: 'snowclear',
    lines: [
      'Salut ! Je viens juste de dégager la Rue Haute devant la Boulangerie de Claire. Impossible de résister à l’odeur de ses pains au chocolat à la sortie du four !',
      'Avec les chutes de neige que tu peux régler dans le menu Réglage, ma pelle ne chôme pas autour des seuils du village.',
      'Passe dire bonjour à Claire à l’intérieur près du fourneau : son four réchauffe toute la ruelle !',
    ],
    topics: [
      {
        label: 'Le déneigement',
        reply: 'On commence à cinq heures devant le Grand Hôtel et la Place de Noël pour que les skieurs puissent marcher au sec sur les pavés.',
      },
    ],
  },
  {
    id: 'nina-snowboard',
    name: 'Nina',
    role: 'Snowboardeuse · Chez Claire',
    x: 36.2,
    z: 274.0,
    yaw: -2.85,
    coatColor: 0x7c3aed,
    hatColor: 0xf472b6,
    scarfColor: 0xf8fafc,
    patrolRadius: 0,
    activity: 'snowboard',
    lines: [
      'Hé ! J’ai posé ma planche devant la Boulangerie de Claire après une session de folie sur la Combe des Chamois !',
      'Sur le grand tremplin freeride, j’ai réussi à plaquer un Rodeo 540° avec Method Grab avant de redescendre directement prendre un pain d’épices tout chaud.',
      'Si tu croises mes amis sur les pistes rouge et bleue, tu verras qu’on est toute une bande à rider le domaine aujourd’hui !',
    ],
    topics: [
      {
        label: 'Astuce Snowboard',
        reply: 'En snowboard (touche V), maintiens Shift ou R en plein saut pour sortir un Method Grab, et combine A/D pour tourner en l’air !',
      },
    ],
  },
  {
    id: 'thomas-refuge',
    name: 'Thomas',
    role: 'Réceptionniste · Grand Hôtel',
    x: 38.6,
    z: 345.0,
    yaw: Math.PI,
    coatColor: 0x334155,
    hatColor: 0x0f766e,
    scarfColor: 0xf59e0b,
    patrolRadius: 0,
    baseYOffset: 0.19,
    lines: [
      'Bienvenue à la réception du Grand Hôtel · Val-Blanche ! Avec ses quatre niveaux, ses suites doubles à chaque étage et ses balcons panoramiques, c’est le joyau de la station.',
      'Vous pouvez monter par le grand escalier jusqu’aux trois étages supérieurs, ouvrir les portes des chambres avec E et même dormir dans n’importe quel lit pour vous réveiller au petit matin !',
      'Au crépuscule, les aurores boréales dansent juste au-dessus de nos toits enneigés et nos clients sortent sur les balcons pour les admirer.',
      'N’hésitez pas à fouiller les armoires des chambres et du hall avec E, ou à venir vous réchauffer devant la cheminée du salon.',
    ],
    topics: [
      {
        label: 'Chambres & Lits',
        reply: 'Chaque étage du Grand Hôtel abrite deux suites privées équipées de lits douillets (touche E pour dormir), tables de nuit et armoires.',
      },
      {
        label: 'Architecture locale',
        reply: 'Ici on limite les maisons à trois étages pour préserver la vue sur les cimes — seul le Grand Hôtel a eu l’autorisation historique de monter à quatre niveaux.',
      },
    ],
  },
  {
    id: 'paul-skishop',
    name: 'Paul',
    role: 'Skiman · Atelier Alpin',
    x: -32.0,
    z: 353.2,
    yaw: Math.PI,
    coatColor: 0xea580c,
    hatColor: 0x1e293b,
    scarfColor: 0x38bdf8,
    patrolRadius: 0,
    baseYOffset: 0.19,
    lines: [
      'Bienvenue à l’Atelier ! Je farte les semelles à chaud toute la journée pour que ta glisse soit à la fois progressive, précise et ultra fluide.',
      'Tu as cinq façons d’explorer Val-Blanche avec la touche V : à pied pour entrer dans les chalets, en skis alpins, en snowboard de profil, en patins sur la glace, ou en luge alpine sur les pistes secondaires !',
      'Pour les figures, j’ai réglé tes fixations au poil : appuie sur R au sol pour lancer un Butter en ski/snowboard, un Drift en luge ou une Arabesque sur la glace, et combine W/S/A/D + Shift en l’air !',
      'Petit conseil de technicien : ne force pas l’accélération au départ, laisse la pente t’emporter naturellement et dose tes carres — en luge, tu peux même enchaîner des virages ultra serrés !',
    ],
    topics: [
      {
        label: 'Figures Snowboard & Luge',
        reply: 'En snowboard, maintiens Shift ou R en plein saut pour un Method Grab, ajoute S pour un Backflip et tourne avec A ou D ! En luge sur la Piste Bleue ou la Piste Sud, baisse-toi avec W pour sentir l’effet de vitesse !',
      },
      {
        label: 'Lames de patins',
        reply: 'J’ai affûté tes patins au rayon creux ce matin : sur le Lac Gelé, tu files à près de 65 km/h tout en gardant un appui chirurgical sur les carres !',
      },
    ],
  },
  {
    id: 'clara-patineuse',
    name: 'Clara',
    role: 'Patineuse du Lac',
    x: 102,
    z: 326,
    yaw: 1.1,
    coatColor: 0xbe185d,
    hatColor: 0xfef3c7,
    scarfColor: 0xf472b6,
    patrolRadius: 11,
    activity: 'skate',
    lines: [
      'La glace du lac a atteint trente centimètres d’épaisseur cette semaine : elle est pure comme un miroir bleu sous le soleil d’hiver !',
      'Enfile tes patins avec V et viens glisser avec nous ! Regarde comme nos lames crissent sur la glace pendant qu’on trace de grands cercles.',
      'Tu veux essayer des figures artistiques ? Appuie sur R tout en glissant pour exécuter une Arabesque Planée ou une Pirouette sur glace, ou saute avec Espace + A/D pour un Double Axel !',
      'Le soir quand le crépuscule devient violet, les lampadaires du rivage et les fenêtres des chalets se reflètent sur toute la surface gelée, c’est magique.',
    ],
    topics: [
      {
        label: 'Réussir un Triple Axel',
        reply: 'Prends de l’élan en maintenant Maj + W sur la glace, appuie sur Espace et maintiens aussitôt A ou D pendant toute la durée du vol pour tourner trois fois sur toi-même !',
      },
      {
        label: 'Insigne du lac',
        reply: 'Un insigne doré flotte tout juste au centre de la patinoire naturelle : impossible de le manquer quand on décrit de grands cercles sur la glace.',
      },
    ],
  },
  {
    id: 'luc-villageois',
    name: 'Luc',
    role: 'Habitant de Val-Blanche',
    x: -12,
    z: 298,
    yaw: 0.7,
    coatColor: 0x475569,
    hatColor: 0x166534,
    scarfColor: 0xef4444,
    patrolRadius: 8,
    lines: [
      'Bonsoir voyageur ! Quel bonheur de voir la Place de Noël aussi vivante cette année, avec ces grands braseros qui crépitent de chaque côté du sapin.',
      'Je fais ma promenade du soir entre les stands du marché et les bancs en bois. Les gens s’arrêtent ici pour discuter bien après la fermeture des pistes.',
      'Si tu te perds dans les nouvelles ruelles à l’ouest vers la Villa Cristal ou au sud près de la Taverne, jette un œil à la carte avec N pour retrouver ton chemin.',
      'Mon fils passe ses journées au Slalom sur la piste rouge : son record est sous les trente secondes, sauras-tu faire mieux ?',
    ],
    topics: [
      {
        label: 'La vie au village',
        reply: 'L’hiver ici est long mais jamais triste : entre les guirlandes sur l’avenue, les cheminées qui fument et les deux remontées, il y a toujours de la musique dans l’air.',
      },
      {
        label: 'Le Slalom',
        reply: 'Le portique vert du Slalom se trouve en haut de la piste rouge : passe entre les piquets rouges et bleus sans en manquer un seul pour signer un chrono officiel !',
      },
    ],
  },
  {
    id: 'sophie-promeneuse',
    name: 'Sophie',
    role: 'Visiteuse',
    x: 16,
    z: 325,
    yaw: -2.2,
    coatColor: 0x7c2d12,
    hatColor: 0xfbbf24,
    scarfColor: 0xf8fafc,
    patrolRadius: 7,
    lines: [
      'C’est mon premier Noël à Val-Blanche et je suis émerveillée ! On a l’impression de marcher à l’intérieur d’une boule à neige géante.',
      'J’ai passé l’après-midi à visiter les maisons les unes après les autres : chaque chalet a son propre style intérieur — bibliothèque, taverne, fournil ou suites d’hôtel !',
      'As-tu remarqué comme les façades changent d’une rue à l’autre ? Pierre grise, bois sculpté, enduit clair, volets verts ou rouge carmin… chaque maison a son caractère.',
      'Tout à l’heure j’ai pris le télésiège au sud en vue à la première personne : voir mes skis suspendus face au village illuminé m’a donné des frissons !',
    ],
    topics: [
      {
        label: 'Endroit préféré',
        reply: 'Sans hésiter, la Chapelle Saint-Bernard juste à l’ouest de la place ! Ses nouveaux vitraux brillent comme des pierres précieuses et le silence y est reposant.',
      },
      {
        label: 'Photo souvenir',
        reply: 'Appuie sur H pour masquer les commandes et sur P ou sur les vues caméra si tu veux admirer le village en plein écran.',
      },
    ],
  },
  {
    id: 'marc-chapelle',
    name: 'Marc',
    role: 'Sonneur de Cloches',
    x: -44,
    z: 325,
    yaw: 1.5,
    coatColor: 0x1e293b,
    hatColor: 0x475569,
    scarfColor: 0xf59e0b,
    patrolRadius: 2.5,
    lines: [
      'Que la paix des sommets t’accompagne ! Je veille sur la Chapelle Saint-Bernard depuis plus de trente hivers, bien avant l’agrandissement du village.',
      'Nous venons d’achever sa grande restauration pour les fêtes : contreforts en granit, rosace sculptée en façade, abside voûtée et vitraux colorés qui s’illuminent de l’intérieur.',
      'Lève les yeux vers le clocher à bulbe de cuivre patiné : notre grosse cloche de bronze sonne chaque réveillon pour guider les montagnards dans la nuit d’hiver.',
      'Entre donc t’asseoir un instant sur les bancs de chêne devant l’autel doré et les grands chandeliers : même la tempête dehors semble s’apaiser sous les voûtes.',
    ],
    topics: [
      {
        label: 'Les vitraux & l’autel',
        reply: 'Les artisans de la vallée ont travaillé trois mois sur les lancettes bleues et ambre : quand la lumière du soir traverse le chœur, tout le bois intérieur s’illumine d’or.',
      },
      {
        label: 'Légende de Saint-Bernard',
        reply: 'On raconte qu’au XVIIIe siècle, la cloche de cette chapelle a permis à trois voyageurs perdus dans le brouillard du glacier de retrouver le chemin de la place.',
      },
    ],
  },
  {
    id: 'camille-sommet',
    name: 'Camille',
    role: 'Garde du Glacier',
    x: 62,
    z: -414,
    yaw: 0.3,
    coatColor: 0x0f766e,
    hatColor: 0xdc2626,
    scarfColor: 0xfef08a,
    patrolRadius: 3,
    lines: [
      'Bienvenue au Belvédère du Glacier, à 2 480 mètres d’altitude ! Écoute le vent d’altitude qui siffle sur les crêtes enneigées tout en dominant la vallée de Val-Blanche.',
      'La neige d’altitude est plus sèche et poudreuse qu’en bas : prends un instant pour sentir la prise de carre avant de plonger dans le mur de la piste rouge ou la Combe des Chamois.',
      'Si tu préfères profiter du paysage sans chausser les skis, tu peux maintenant entrer dans la gare juste à côté et reprendre la télécabine en sens inverse pour redescendre au village !',
      'Les meilleurs freestylers lancent des combos incroyables dès la sortie de la crête : un Backflip + 360° bien plaqué sur la poudreuse fraîche, c’est le sommet de la glisse !',
    ],
    topics: [
      {
        label: 'Choisir sa descente',
        reply: 'À gauche toute, la Piste Bleue serpente en douceur pour les skieurs et les lugeurs. Au centre, la Piste Rouge et son Slalom filent droit. À droite, le Grand Tremplin Freeride attend les plus audacieux !',
      },
      {
        label: 'Météo d’altitude',
        reply: 'Le cycle jour/nuit avance doucement tout seul, ou tu peux le figer dans l’onglet Réglage -> Météo & Aurores !',
      },
    ],
  },

  // --- Patineurs sur le Lac Gelé (6 nouveaux PNJ actifs en patins) ---
  {
    id: 'patineur-elena',
    name: 'Éléna',
    role: 'Patineuse Artistique',
    x: 118,
    z: 318,
    yaw: 0.5,
    coatColor: 0x7e22ce,
    hatColor: 0xfef3c7,
    scarfColor: 0xf9a8d4,
    patrolRadius: 15,
    activity: 'skate',
    lines: [
      'Nous répétons notre gala de Noël sur la glace naturelle ! Tu as vu comme nos lames tracent des courbes parfaites autour de l’étoile centrale ?',
      'Appuie sur V pour passer en patins et viens faire une pirouette à côté de nous !',
    ],
    topics: [{ label: 'Gala de Noël', reply: 'Ce soir sous les aurores boréales, toute la rive du lac sera éclairée aux lanternes pour le spectacle sur glace.' }],
  },
  {
    id: 'patineur-theo',
    name: 'Théo',
    role: 'Patineur de Vitesse',
    x: 128,
    z: 332,
    yaw: -1.2,
    coatColor: 0x0284c7,
    hatColor: 0x1e293b,
    scarfColor: 0x38bdf8,
    patrolRadius: 18,
    activity: 'skate',
    lines: [
      'À fond sur le grand anneau extérieur ! Avec des lames bien affûtées, on fend l’air glacé sans aucun effort.',
      'Essaie de décrocher le trophée Lame d’Argent en dépassant 50 km/h sur le lac !',
    ],
    topics: [{ label: 'Prise de vitesse', reply: 'Pousse avec W + Maj tout en gardant de longues courbes fluides sur le lac.' }],
  },
  {
    id: 'patineur-ines',
    name: 'Inès',
    role: 'Patineuse du Lac',
    x: 109,
    z: 334,
    yaw: 2.1,
    coatColor: 0xbe123c,
    hatColor: 0xf8fafc,
    scarfColor: 0xfde047,
    patrolRadius: 12,
    activity: 'skate',
    lines: [
      'Quel plaisir de glisser ici en fin d’après-midi quand le soleil dore la neige du Grand Hôtel juste en face !',
    ],
    topics: [{ label: 'Patins', reply: 'Passe devant le Pavillon des Patineurs au bord de la glace si tu veux te reposer.' }],
  },
  {
    id: 'patineur-mathis',
    name: 'Mathis',
    role: 'Joueur de Hockey',
    x: 126,
    z: 317,
    yaw: -2.4,
    coatColor: 0x15803d,
    hatColor: 0xdc2626,
    scarfColor: 0xf8fafc,
    patrolRadius: 14,
    activity: 'skate',
    lines: [
      'On organise un tournoi amical sur la glace après la fermeture des pistes ! La surface est si lisse qu’on dirait du cristal.',
    ],
    topics: [{ label: 'Freinage hockey', reply: 'Appuie sur S sur la glace pour déclencher un freinage latéral avec gerbe de glace !' }],
  },
  {
    id: 'patineur-zoe',
    name: 'Zoé',
    role: 'Apprentie Patineuse',
    x: 114,
    z: 314,
    yaw: 0.9,
    coatColor: 0x0f766e,
    hatColor: 0xf59e0b,
    scarfColor: 0xfef3c7,
    patrolRadius: 9,
    activity: 'skate',
    lines: [
      'C’est ma deuxième journée sur patins et je commence enfin à maîtriser l’Arabesque sans tomber !',
    ],
    topics: [{ label: 'Équilibre', reply: 'Sur le lac, les virages larges sont beaucoup plus faciles à tenir que les à-coups.' }],
  },

  // --- Skieurs en Action sur les Pistes (7 PNJ avec skis + bâtons) ---
  {
    id: 'skieur-maxime',
    name: 'Maxime',
    role: 'Skieur · Piste Rouge',
    x: getRedPisteX(-260),
    z: -260,
    yaw: 0,
    coatColor: 0x1d4ed8,
    hatColor: 0xf8fafc,
    scarfColor: 0xf59e0b,
    patrolRadius: 0,
    activity: 'ski',
    routeSlopeZ: [-355, 165],
    lines: ['La Piste Rouge du Chamois est parfaitement damée ce matin, enchaîne les virages !'],
    topics: [{ label: 'Slalom', reply: 'Le départ du Slalom chronométré est juste sous l’arche verte à Z = -315 !' }],
  },
  {
    id: 'skieuse-aurelie',
    name: 'Aurélie',
    role: 'Skieuse · Piste Rouge',
    x: getRedPisteX(-90),
    z: -90,
    yaw: 0,
    coatColor: 0xdc2626,
    hatColor: 0x1e293b,
    scarfColor: 0xfef3c7,
    patrolRadius: 0,
    activity: 'ski',
    routeSlopeZ: [-345, 175],
    lines: ['Attention au grand saut central sur la piste rouge, il envoie haut dans les airs !'],
    topics: [{ label: 'Sauts', reply: 'Laisse glisser tes skis droit sur le tremplin et appuie sur Espace au sommet.' }],
  },
  {
    id: 'skieur-antoine',
    name: 'Antoine',
    role: 'Skieur · Piste Bleue',
    x: getBluePisteX(-210),
    z: -210,
    yaw: 0,
    coatColor: 0x059669,
    hatColor: 0xfbbf24,
    scarfColor: 0xf8fafc,
    patrolRadius: 0,
    activity: 'ski',
    routeSlopeZ: [-350, 165],
    lines: ['La Piste Bleue est super agréable pour carver tranquille entre les sapins enneigés !'],
    topics: [{ label: 'Piste Bleue', reply: 'Elle partage le versant avec la piste de luge : garde un œil sur les lugeurs !' }],
  },
  {
    id: 'skieuse-manon',
    name: 'Manon',
    role: 'Skieuse · Piste Bleue',
    x: getBluePisteX(10),
    z: 10,
    yaw: 0,
    coatColor: 0x0284c7,
    hatColor: 0xdc2626,
    scarfColor: 0xf8fafc,
    patrolRadius: 0,
    activity: 'ski',
    routeSlopeZ: [-335, 175],
    lines: ['Quel décor ! En bas de cette piste, on aperçoit directement la Place de Noël et les toits du village.'],
    topics: [{ label: 'Fin de piste', reply: 'En bas, tu arrives tout droit vers la promenade de la télécabine.' }],
  },
  {
    id: 'skieur-hugo',
    name: 'Hugo',
    role: 'Skieur · Piste Sud',
    x: getSouthPisteX(640),
    z: 640,
    yaw: Math.PI,
    coatColor: 0xea580c,
    hatColor: 0xf8fafc,
    scarfColor: 0x38bdf8,
    patrolRadius: 0,
    activity: 'ski',
    routeSlopeZ: [735, 445],
    lines: ['Descendre face au village illuminé depuis le Télésiège Sud, c’est la plus belle vue de Val-Blanche !'],
    topics: [{ label: 'Versant Sud', reply: 'Le soleil tape plus longtemps ici en fin d’après-midi.' }],
  },
  {
    id: 'skieuse-chloe',
    name: 'Chloé',
    role: 'Skieuse · Piste Sud',
    x: getSouthPisteX(520),
    z: 520,
    yaw: Math.PI,
    coatColor: 0xbe185d,
    hatColor: 0x0f172a,
    scarfColor: 0xfde047,
    patrolRadius: 0,
    activity: 'ski',
    routeSlopeZ: [730, 445],
    lines: ['Plein schuss vers l’Avenue Centrale ! On se retrouve à la taverne en bas !'],
    topics: [{ label: 'Taverne', reply: 'La Taverne de Val-Blanche est juste au bout de la rue en rentrant au village.' }],
  },
  {
    id: 'skieur-benjamin',
    name: 'Benjamin',
    role: 'Moniteur ESF · Village',
    x: 68,
    z: 205,
    yaw: -0.7,
    coatColor: 0xb91c1c,
    hatColor: 0x1e293b,
    scarfColor: 0xf8fafc,
    patrolRadius: 4,
    activity: 'ski',
    lines: ['Prêt pour le sommet ? Prends la Télécabine juste à droite et viens tenter le slalom géant !'],
    topics: [{ label: 'Moniteur', reply: 'Pense à bien plier les genoux en l’air pour amortir les réceptions.' }],
  },

  // --- Snowboarders en Action sur les Pistes & Hors-Piste (6 PNJ) ---
  {
    id: 'board-lucas',
    name: 'Lucas',
    role: 'Snowboarder · Combe Freeride',
    x: getPowderBowlX(-180),
    z: -180,
    yaw: 0,
    coatColor: 0x0f766e,
    hatColor: 0xf59e0b,
    scarfColor: 0x1e293b,
    patrolRadius: 0,
    activity: 'snowboard',
    routeSlopeZ: [-320, 150],
    lines: ['La poudreuse de la Combe des Chamois est profonde aujourd’hui, un régal en snowboard !'],
    topics: [{ label: 'Freeride', reply: 'Les deux gros kickers de droite sont parfaits pour lancer un Method Grab !' }],
  },
  {
    id: 'board-sarah',
    name: 'Sarah',
    role: 'Snowboardeuse · Combe Freeride',
    x: getPowderBowlX(-10),
    z: -10,
    yaw: 0,
    coatColor: 0x9333ea,
    hatColor: 0xf8fafc,
    scarfColor: 0xf472b6,
    patrolRadius: 0,
    activity: 'snowboard',
    routeSlopeZ: [-310, 155],
    lines: ['Grosse session kickers avec toute l’équipe avant de descendre chez Claire à la boulangerie !'],
    topics: [{ label: 'Chez Claire', reply: 'Claire garde toujours des brioches chaudes pour les snowboarders de retour des pistes !' }],
  },
  {
    id: 'board-enzo',
    name: 'Enzo',
    role: 'Snowboarder · Piste Rouge',
    x: getRedPisteX(-150),
    z: -150,
    yaw: 0,
    coatColor: 0x1e293b,
    hatColor: 0xef4444,
    scarfColor: 0x38bdf8,
    patrolRadius: 0,
    activity: 'snowboard',
    routeSlopeZ: [-350, 160],
    lines: ['Carving appuyé sur la carre backside dans le mur du Chamois !'],
    topics: [{ label: 'Carving', reply: 'En snowboard, dose tes appuis avec A et D et freine en travers avec S.' }],
  },
  {
    id: 'board-lea',
    name: 'Léa',
    role: 'Snowboardeuse · Piste Bleue',
    x: getBluePisteX(-110),
    z: -110,
    yaw: 0,
    coatColor: 0xe11d48,
    hatColor: 0xfef3c7,
    scarfColor: 0x0f172a,
    patrolRadius: 0,
    activity: 'snowboard',
    routeSlopeZ: [-335, 165],
    lines: ['On descend jusqu’au village avant d’aller patiner au crépuscule !'],
    topics: [{ label: 'Tail Press', reply: 'Appuie sur R sur la neige pour balancer un Tail Press 360° en snowboard.' }],
  },
  {
    id: 'board-yanis',
    name: 'Yanis',
    role: 'Snowboarder · Piste Sud',
    x: getSouthPisteX(590),
    z: 590,
    yaw: Math.PI,
    coatColor: 0x047857,
    hatColor: 0xfbbf24,
    scarfColor: 0xf8fafc,
    patrolRadius: 0,
    activity: 'snowboard',
    routeSlopeZ: [728, 450],
    lines: ['Le versant sud en snowboard, c’est de la pure glisse panoramique face aux chalets !'],
    topics: [{ label: 'Télésiège', reply: 'Reviens au bas du télésiège avec E dès que tu veux remonter en crête.' }],
  },
  {
    id: 'board-axel',
    name: 'Axel',
    role: 'Snowboarder · Atelier de Ski',
    x: -30.5,
    z: 344.2,
    yaw: 2.9,
    coatColor: 0x3b82f6,
    hatColor: 0x1e293b,
    scarfColor: 0xfbbf24,
    patrolRadius: 3.0,
    activity: 'snowboard',
    lines: ['Je viens de faire farter ma board chez Paul à l’Atelier, prête à fendre la poudreuse !'],
    topics: [{ label: 'Fartage', reply: 'Une semelle bien fartée garde sa vitesse même sur les plats du village.' }],
  },

  // --- Déneigeurs, Grand Hôtel, Chapelle, Marché & Quartiers du Village (26 PNJ distribués!) ---
  {
    id: 'deneigeur-bruno',
    name: 'Bruno',
    role: 'Équipe Déneigement',
    x: -8,
    z: 256,
    yaw: 0.4,
    coatColor: 0xd97706,
    hatColor: 0x1e293b,
    scarfColor: 0xf8fafc,
    patrolRadius: 6,
    activity: 'snowclear',
    lines: ['On garde la fontaine et l’allée centrale dégagées malgré la poudreuse qui tombe sans arrêt !'],
    topics: [{ label: 'Fontaine', reply: 'L’eau reste gelée en stalactites bleutées autour du bassin tout l’hiver.' }],
  },
  {
    id: 'deneigeur-cedric',
    name: 'Cédric',
    role: 'Équipe Déneigement',
    x: 11,
    z: 372,
    yaw: -1.1,
    coatColor: 0xea580c,
    hatColor: 0x0f172a,
    scarfColor: 0xfef3c7,
    patrolRadius: 5,
    activity: 'snowclear',
    lines: ['Rue Basse toute propre devant la Taverne et le Grand Hôtel ! Passe boire un chocolat quand il fait nuit.'],
    topics: [{ label: 'Rue Basse', reply: 'Continue tout droit au sud et tu tombes pile sur le télésiège des Mélèzes.' }],
  },
  {
    id: 'hotel-clairette',
    name: 'Hélène',
    role: 'Cliente · Suite 1er Étage Hôtel',
    x: 33.4,
    z: 342.8,
    yaw: 2.6,
    coatColor: 0x9f1239,
    hatColor: 0xfef3c7,
    scarfColor: 0xf8fafc,
    patrolRadius: 0,
    baseYOffset: 3.85,
    lines: ['Bienvenue au premier étage du Grand Hôtel ! Chaque chambre a sa porte ouvrable, son lit douillet et sa vue sur les sapins illuminés.'],
    topics: [{ label: 'Dormir à l’hôtel', reply: 'Approche-toi d’un lit dans une chambre et appuie sur E pour te reposer jusqu’au matin !' }],
  },
  {
    id: 'hotel-romain',
    name: 'Romain',
    role: 'Voyageur · Suite 2e Étage Hôtel',
    x: 36.0,
    z: 340.2,
    yaw: -0.2,
    coatColor: 0x1e3a8a,
    hatColor: 0xf59e0b,
    scarfColor: 0xf8fafc,
    patrolRadius: 0,
    baseYOffset: 6.95,
    lines: ['Depuis le balcon du deuxième étage, on admire toute la Place de Noël et les guirlandes du village !'],
    topics: [{ label: 'Balcon', reply: 'Ouvre la porte-fenêtre du couloir avec E pour sortir sur le balcon en bois.' }],
  },
  {
    id: 'hotel-valerie',
    name: 'Valérie',
    role: 'Gouvernante · 3e Étage Hôtel',
    x: 34.5,
    z: 343.5,
    yaw: 2.4,
    coatColor: 0x065f46,
    hatColor: 0xf8fafc,
    scarfColor: 0xfbbf24,
    patrolRadius: 0,
    baseYOffset: 10.05,
    lines: ['Tout en haut du Grand Hôtel au 3e étage ! Les suites panoramiques ont les draps tout frais pour passer la nuit.'],
    topics: [{ label: 'Panorama', reply: 'Depuis ce dernier étage, on voit même les lumières du glacier briller au nord.' }],
  },
  {
    id: 'tavern-gerard',
    name: 'Gérard',
    role: 'Aubergiste · Taverne de Val-Blanche',
    x: 26.2,
    z: 389.1,
    yaw: Math.PI,
    coatColor: 0x78350f,
    hatColor: 0x166534,
    scarfColor: 0xdc2626,
    patrolRadius: 0,
    activity: 'cook',
    baseYOffset: 0.19,
    lines: ['Entre à la Taverne ! Soupe à l’oignon gratinée, fondue savoyarde et chocolat aux épices devant le grand feu !'],
    topics: [{ label: 'Chaleur', reply: 'Ici les tonneaux de cidre chaud ne désemplissent jamais après 16 heures.' }],
  },
  {
    id: 'santa-elfe',
    name: 'Lutin Barnabé',
    role: 'Assistant · Chalet du Père Noël',
    x: -37.4,
    z: 272.4,
    yaw: 0.45,
    coatColor: 0x15803d,
    hatColor: 0xdc2626,
    scarfColor: 0xfde047,
    patrolRadius: 0,
    baseYOffset: 0.19,
    lines: ['Chut ! Je range les derniers paquets cadeaux sous le sapin du chalet avant le grand départ !'],
    topics: [{ label: 'Atelier', reply: 'Monte à l’étage du chalet si tu veux voir les lits douillets et le balcon !' }],
  },
  {
    id: 'marche-amelie',
    name: 'Amélie',
    role: 'Stand Pains d’Épices',
    x: -18.5,
    z: 292.5,
    yaw: 1.5,
    coatColor: 0x9d174d,
    hatColor: 0xfef3c7,
    scarfColor: 0x166534,
    patrolRadius: 0,
    lines: ['Pains d’épices maison au miel de sapin et oranges confites ! Toujours tout frais pour les promeneurs de la place.'],
    topics: [{ label: 'Marché de Noël', reply: 'Cinq chalets entourent le Grand Sapin avec cadeaux, boissons chaudes et douceurs.' }],
  },
  {
    id: 'marche-pauline',
    name: 'Pauline',
    role: 'Stand Tartes aux Myrtilles',
    x: 18.8,
    z: 318.2,
    yaw: -1.5,
    coatColor: 0x4c1d95,
    hatColor: 0xfbbf24,
    scarfColor: 0xf8fafc,
    patrolRadius: 0,
    lines: ['Des tartes aux myrtilles sauvages cueillies l’été dernier sur la Crête des Mélèzes !'],
    topics: [{ label: 'Braseros', reply: 'Installe-toi sur les bancs près des braseros pour profiter de la place animée.' }],
  },
  {
    id: 'marche-victor',
    name: 'Victor',
    role: 'Artisan Sculpteur sur Bois',
    x: -18.5,
    z: 318.0,
    yaw: 1.5,
    coatColor: 0x7c2d12,
    hatColor: 0x334155,
    scarfColor: 0xf59e0b,
    patrolRadius: 0,
    lines: ['Je sculpte des petits chamois et des luges en mélèze massif juste devant le Grand Sapin !'],
    topics: [{ label: 'Luge en bois', reply: 'Les luges à patins d’acier du village sont taillées dans du frêne cintré à la vapeur.' }],
  },
  {
    id: 'marche-celine',
    name: 'Céline',
    role: 'Fleuriste d’Hiver',
    x: 0.4,
    z: 322.2,
    yaw: 3.1,
    coatColor: 0x115e59,
    hatColor: 0xdc2626,
    scarfColor: 0xfef3c7,
    patrolRadius: 0,
    lines: ['Couronnes de houx, branches de sapin argenté et bougies parfumées pour décorer tous les chalets !'],
    topics: [{ label: 'Décorations', reply: 'Même les maisons du bout de la rue ont accroché nos couronnes sur leurs portes.' }],
  },
  {
    id: 'chapelle-jeanne',
    name: 'Jeanne',
    role: 'Chorale de Noël · Chapelle',
    x: -55.2,
    z: 334.5,
    yaw: 0.2,
    coatColor: 0x312e81,
    hatColor: 0xfef3c7,
    scarfColor: 0xfbbf24,
    patrolRadius: 0,
    baseYOffset: 0.17,
    lines: ['Bienvenue dans la Chapelle Saint-Bernard ! L’acoustique sous cette voûte en bois est extraordinaire quand nous chantons.'],
    topics: [{ label: 'Vitraux', reply: 'Regarde la grande rosace colorée qui s’illumine au-dessus de l’autel.' }],
  },
  {
    id: 'chapelle-henri',
    name: 'Henri',
    role: 'Fidèle · Chapelle',
    x: -54.7,
    z: 338.9,
    yaw: -2.6,
    coatColor: 0x334155,
    hatColor: 0x1e293b,
    scarfColor: 0xdc2626,
    patrolRadius: 0,
    baseYOffset: 0.17,
    lines: ['Un moment de calme merveilleux loin de l’agitation des pistes de slalom !'],
    topics: [{ label: 'Réveillon', reply: 'Tout le village se rassemble ici le 24 au soir après le dîner.' }],
  },
  {
    id: 'ruelle-ouest-1',
    name: 'Baptiste',
    role: 'Menuisier · Rue du Marché',
    x: -66,
    z: 282,
    yaw: 0.3,
    coatColor: 0x92400e,
    hatColor: 0x166534,
    scarfColor: 0xf8fafc,
    patrolRadius: 5,
    lines: ['Toutes les portes et armoires des chalets ont été posées sur des gonds en fer forgé : appuie sur E pour les ouvrir !'],
    topics: [{ label: 'Menuiserie', reply: 'Chaque maison a son propre mobilier, certaines ont une bibliothèque, d’autres un salon savoyard.' }],
  },
  {
    id: 'ruelle-ouest-2',
    name: 'Margaux',
    role: 'Bibliothécaire · Villa Cristal',
    x: -122.15,
    z: 334.75,
    yaw: Math.PI / 2,
    coatColor: 0x581c87,
    hatColor: 0xf59e0b,
    scarfColor: 0xfef3c7,
    patrolRadius: 0,
    baseYOffset: 0.19,
    lines: ['Bienvenue dans ma bibliothèque à la Villa Cristal ! Chaque rayonnage regorge de récits savoyards et les chambres à l’étage sont paisibles.'],
    topics: [{ label: 'Villa Cristal', reply: 'Appuie sur G pour adapter les couleurs, boiseries ou éclairages de ce chalet !' }],
  },
  {
    id: 'ruelle-ouest-3',
    name: 'Gaspard',
    role: 'Bûcheron · Maison du Bûcheron',
    x: -96.15,
    z: 276.75,
    yaw: Math.PI / 2,
    coatColor: 0x7f1d1d,
    hatColor: 0x0f172a,
    scarfColor: 0xfbbf24,
    patrolRadius: 0,
    baseYOffset: 0.19,
    lines: ['Entre donc te réchauffer dans mon atelier ! Je taille le mélèze sur mon établi et je rentre le bois pour toutes les cheminées.'],
    topics: [{ label: 'Cheminées', reply: 'Écoute comme les bûches crépitent doucement près de mon foyer.' }],
  },
  {
    id: 'ruelle-nord-1',
    name: 'Élodie',
    role: 'Habitante · Rue Haute',
    x: -36,
    z: 244,
    yaw: 0.8,
    coatColor: 0x0369a1,
    hatColor: 0xdc2626,
    scarfColor: 0xf8fafc,
    patrolRadius: 6,
    lines: ['J’adore me promener le long de la Rue Haute avec les façades de toutes les couleurs sous la neige !'],
    topics: [{ label: 'Fontaine', reply: 'La grande fontaine gelée est juste au milieu de la rue.' }],
  },
  {
    id: 'ruelle-nord-2',
    name: 'Bastien',
    role: 'Astrophotographe · Chalet des Aurores',
    x: -45.25,
    z: 385.15,
    yaw: Math.PI,
    coatColor: 0x1e293b,
    hatColor: 0x059669,
    scarfColor: 0xf59e0b,
    patrolRadius: 0,
    baseYOffset: 0.19,
    lines: ['Depuis mon observatoire au Chalet des Aurores, je surveille le ciel pour photographier les aurores boréales au-dessus de Val-Blanche !'],
    topics: [{ label: 'Aurores', reply: 'J’ai installé mon télescope et mes cartes célestes juste là : profite de la vue !' }],
  },
  {
    id: 'ruelle-est-1',
    name: 'Solène',
    role: 'Promeneuse · Rive du Lac',
    x: 84,
    z: 292,
    yaw: -1.1,
    coatColor: 0xbe185d,
    hatColor: 0xf8fafc,
    scarfColor: 0x38bdf8,
    patrolRadius: 6,
    lines: ['D’ici on entend à la fois le glissement des patineurs sur la glace et les cabines de la télécabine qui partent vers le glacier !'],
    topics: [{ label: 'Lac Gelé', reply: 'Descends sur la patinoire avec V en patins, les figures y sont super fluides.' }],
  },
  {
    id: 'ruelle-est-2',
    name: 'Olivier',
    role: 'Guide de Haute Montagne',
    x: 112,
    z: 282,
    yaw: -2.4,
    coatColor: 0x14532d,
    hatColor: 0xf59e0b,
    scarfColor: 0xfef3c7,
    patrolRadius: 5,
    lines: ['J’ai repéré plusieurs insignes dorés brillant près des tremplins d’altitude et jusque dans le village !'],
    topics: [{ label: 'Trophées', reply: 'Consulte l’onglet Succès dans Réglage pour suivre tes quinze trophées alpins.' }],
  },
  {
    id: 'ruelle-sud-1',
    name: 'Gabriel',
    role: 'Père de Famille · Rue Basse',
    x: -44,
    z: 372,
    yaw: 0.2,
    coatColor: 0x475569,
    hatColor: 0x991b1b,
    scarfColor: 0xfbbf24,
    patrolRadius: 7,
    lines: ['Les enfants réclament une grande descente en luge demain matin dès l’ouverture du télésiège !'],
    topics: [{ label: 'Luge', reply: 'Tu peux activer la luge n’importe où avec V et filer sur la Piste Bleue ou la Piste Sud.' }],
  },
  {
    id: 'ruelle-sud-2',
    name: 'Noémie',
    role: 'Étudiante en Vacances',
    x: 56,
    z: 372,
    yaw: -0.6,
    coatColor: 0x7c3aed,
    hatColor: 0xf8fafc,
    scarfColor: 0xf472b6,
    patrolRadius: 6,
    lines: ['Le village est tellement plus vivant avec tout ce monde dans les rues et sur les pistes !'],
    topics: [{ label: 'Multijoueur', reply: 'Tu peux même retrouver tes amis en direct via l’onglet Compte & Multi dans Réglage !' }],
  },
  {
    id: 'ruelle-sud-3',
    name: 'Sébastien',
    role: 'Palefrenier · Écurie des Rennes',
    x: 96.2,
    z: 382.69,
    yaw: Math.PI + 0.35,
    coatColor: 0x78350f,
    hatColor: 0xb91c1c,
    scarfColor: 0x166534,
    patrolRadius: 0,
    baseYOffset: 0.19,
    lines: ['Bienvenue dans l’Écurie des Rennes ! J’ai préparé le foin doré et astiqué les clochettes du traîneau avant la nuit de Noël.'],
    topics: [{ label: 'Rennes', reply: 'L’odeur de foin et de sapin embaume tout ce chalet !' }],
  },
  {
    id: 'chalet-edelweiss-res',
    name: 'Fleur',
    role: 'Fleuriste · Chalet des Edelweiss',
    x: -20.64,
    z: 231.77,
    yaw: 0.06,
    coatColor: 0x0f766e,
    hatColor: 0xfef3c7,
    scarfColor: 0xf43f5e,
    patrolRadius: 0,
    baseYOffset: 0.19,
    lines: ['Bienvenue dans mon atelier floral ! Je compose des bouquets d’edelweiss et des couronnes de sapin parfumées pour tout le village.'],
    topics: [{ label: 'Personnalisation', reply: 'Tu peux changer la teinte des murs ou les tissus de mon chalet avec la touche G.' }],
  },
  {
    id: 'chalet-myrtilles-res',
    name: 'Garance',
    role: 'Confiturière · Maison des Myrtilles',
    x: -68.47,
    z: 234.63,
    yaw: 0.16,
    coatColor: 0x6d28d9,
    hatColor: 0xfbbf24,
    scarfColor: 0xf8fafc,
    patrolRadius: 0,
    baseYOffset: 0.19,
    activity: 'cook',
    lines: ['Regarde mes chaudrons en cuivre : je fais mijoter des confitures de myrtilles sauvages et des tartes chaudes dans ma cuisine !'],
    topics: [{ label: 'Cuisine', reply: 'Tu peux ouvrir le vaisselier avec E ou monter te reposer à l’étage.' }],
  },
  {
    id: 'chalet-cloches-res',
    name: 'Lutin Pippin',
    role: 'Jouetier · Atelier des Lutins',
    x: -96.15,
    z: 324.75,
    yaw: Math.PI / 2,
    coatColor: 0x15803d,
    hatColor: 0xdc2626,
    scarfColor: 0xfbbf24,
    patrolRadius: 0,
    baseYOffset: 0.19,
    lines: ['Ici dans l’Atelier des Lutins, on peint les petits trains en bois et on emballe les derniers paquets cadeaux !'],
    topics: [{ label: 'Cadeaux', reply: 'Si tu veux changer l’ambiance lumineuse de l’atelier, appuie sur G !' }],
  },
  {
    id: 'chalet-patineur-res',
    name: 'Louna',
    role: 'Patineuse · Pavillon des Patineurs',
    x: 70.15,
    z: 339.25,
    yaw: -Math.PI / 2,
    coatColor: 0x0284c7,
    hatColor: 0xf8fafc,
    scarfColor: 0xf472b6,
    patrolRadius: 0,
    baseYOffset: 0.19,
    lines: ['Mon pavillon donne droit sur le Lac Gelé ! Viens lacer tes patins sur le banc et admirer mes trophées devant le miroir.'],
    topics: [{ label: 'Patins', reply: 'Tu peux choisir de nouveaux modèles de patins dans l’onglet Équipement !' }],
  },
  {
    id: 'chalet-pain-epice-res',
    name: 'Mélissa',
    role: 'Pâtissière · Maison du Pain d’Épices',
    x: -25.25,
    z: 386.15,
    yaw: Math.PI,
    coatColor: 0xb45309,
    hatColor: 0xfef3c7,
    scarfColor: 0xdc2626,
    patrolRadius: 0,
    baseYOffset: 0.19,
    activity: 'cook',
    lines: ['Ça sent la cannelle et le miel partout dans la cuisine ! Mes fournées de pain d’épices sortent tout juste du four en fonte.'],
    topics: [{ label: 'Recette', reply: 'Miel de montagne, girofle et un grand sourire pour les skieurs affamés !' }],
  },
  {
    id: 'chalet-feerie-res',
    name: 'Iris',
    role: 'Conteuse · Maison de la Féerie',
    x: 42.75,
    z: 385.15,
    yaw: Math.PI,
    coatColor: 0x312e81,
    hatColor: 0xfbbf24,
    scarfColor: 0x38bdf8,
    patrolRadius: 0,
    baseYOffset: 0.19,
    lines: ['Prends un livre sur mes étagères ! Le soir, les enfants du quartier sud viennent écouter les légendes de Val-Blanche au coin du feu.'],
    topics: [{ label: 'Légendes', reply: 'Chaque chalet reflète désormais la personnalité de celui qui y vit !' }],
  },
  {
    id: 'place-enfant-1',
    name: 'Léo-Paul',
    role: 'Jeune Villageois',
    x: -6,
    z: 318,
    yaw: 2.8,
    coatColor: 0x0284c7,
    hatColor: 0xfbbf24,
    scarfColor: 0xdc2626,
    patrolRadius: 5.5,
    lines: ['Regarde la hauteur de ce sapin géant avec toutes ses boules dorées ! Il ne tourne plus du tout, il brille droit vers les étoiles !'],
    topics: [{ label: 'Cadeaux', reply: 'Il y a plein de paquets tout autour des braseros et sous le sapin.' }],
  },
  {
    id: 'sommet-sud-garde',
    name: 'Maëlle',
    role: 'Pisteur · Crête des Mélèzes',
    x: -10,
    z: 736,
    yaw: 3.1,
    coatColor: 0xdc2626,
    hatColor: 0xf8fafc,
    scarfColor: 0xfbbf24,
    patrolRadius: 3.5,
    lines: ['Bienvenue en haut du Télésiège Sud à la Crête des Mélèzes ! De là, plonge sur la Piste Sud en luge ou à skis, ou reprends le télésiège en descente avec E.'],
    topics: [{ label: 'Descente Sud', reply: 'L’arche bleue juste devant marque le début du couloir vers l’Avenue Centrale.' }],
  },
  {
    id: 'sommet-freestyler',
    name: 'Sacha',
    role: 'Freestyler · Sommet Glacier',
    x: 42,
    z: -398,
    yaw: -0.2,
    coatColor: 0x0f172a,
    hatColor: 0x22d3ee,
    scarfColor: 0xf472b6,
    patrolRadius: 3,
    activity: 'snowboard',
    lines: ['Prêt à dropper depuis 2 480 m ? Prends le corridor droit pour la Combe des Chamois et les plus gros airs de la station, ou monte encore plus haut par le Téléphérique !'],
    topics: [{ label: 'Combo', reply: 'Enchaîne un Backflip + 360° + Method Grab en un seul saut !' }],
  },
  {
    id: 'photographe-arthur',
    name: 'Arthur',
    role: 'Photographe du Village · Place de Noël',
    x: PHOTOGRAPHER_POS.x,
    z: PHOTOGRAPHER_POS.z,
    yaw: -2.35,
    coatColor: 0x292524,
    hatColor: 0x991b1b,
    scarfColor: 0xf59e0b,
    patrolRadius: 0,
    hasCamera: true,
    lines: [
      'Souriez pour les archives de Val-Blanche ! Place-toi devant le Grand Sapin ou la place illuminée et appuie sur K pour prendre la pose pendant que je déclenche mon flash !',
      'Tu peux consulter tous les clichés pris lors de ta session juste après en cliquant sur l’album photo ou en discutant avec moi.',
    ],
    topics: [
      {
        label: 'Prendre la pose (K)',
        reply: 'Approche-toi dans un rayon de 14 mètres, choisis une pose (Paix, Skieur Pro, Salut ou Victoire) et appuie sur K pour figer ton souvenir !',
      },
      {
        label: 'Meilleur cadrage',
        reply: 'La lumière du crépuscule avec le Grand Sapin illuminé et les feux d’artifice derrière toi donne des clichés superbes !',
      },
    ],
  },
  {
    id: 'guide-sommet',
    name: 'Tanguy',
    role: 'Guide · Campement Aiguille Blanche',
    x: -74,
    z: -768,
    yaw: 0.7,
    coatColor: 0xb91c1c,
    hatColor: 0x0f172a,
    scarfColor: 0xfde047,
    patrolRadius: 2.2,
    lines: [
      'Bienvenue au sommet absolu de Val-Blanche, à 2 890 mètres au campement de l’Aiguille Blanche !',
      'Le feu de camp crépite devant nos tentes d’expédition pour réchauffer les alpinistes arrivés par le grand téléphérique rouge et bleu.',
      'Tu peux plonger à skis, en snowboard ou en Fat Bike le long de la crête blanche vers le Glacier, ou reprendre la cabine panoramique avec E !',
    ],
    topics: [
      {
        label: 'Le Téléphérique',
        reply: 'Ces grandes cabines sur double câble porteur et câble tracteur montent tout droit jusqu’à la plus haute cime du massif.',
      },
    ],
  },
  {
    id: 'cinema-hote',
    name: 'Juliette',
    role: 'Projectionniste · Cinéma Le Flocon d’Or',
    x: -67.5,
    z: 211.0,
    yaw: -0.4,
    coatColor: 0x7f1d1d,
    hatColor: 0xfef3c7,
    scarfColor: 0xf59e0b,
    patrolRadius: 0,
    baseYOffset: 0.19,
    lines: [
      'Bienvenue au Cinéma Le Flocon d’Or ! Prends du pop-corn au comptoir et installe-toi dans les fauteuils en velours devant le grand écran.',
      'Approche-toi du projecteur ou de l’allée centrale et appuie sur E pour changer de court-métrage de Noël !',
    ],
    topics: [
      {
        label: 'Au programme',
        reply: 'Nous projetons trois films hivernaux : Le Train du Pôle Nord, La Nuit des Étoiles et Le Bal des Bonshommes de Neige !',
      },
    ],
  },
];

function hash2(ix: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);

  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);

  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm(x: number, z: number, octaves = 4): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * (smoothNoise(x * freq, z * freq) * 2 - 1);
    freq *= 2.05;
    amp *= 0.48;
  }
  return value;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function getBluePisteX(z: number): number {
  return -138 + Math.sin((z + 380) * 0.0085) * 34 + (z + 400) * 0.06;
}

export function getRedPisteX(z: number): number {
  return 26 + Math.sin((z + 350) * 0.011) * 24 - (z + 350) * 0.02;
}

export function getPowderBowlX(z: number): number {
  return 185 + Math.cos((z + 320) * 0.009) * 34;
}

export function getSouthPisteX(z: number): number {
  return 44 + Math.sin((z - 445) * 0.014) * 26;
}

export function getUpperGlacierPisteX(z: number): number {
  const t = THREE.MathUtils.clamp((z - -765) / (-424 - -765), 0, 1);
  return THREE.MathUtils.lerp(-42, 46, t) + Math.sin(t * Math.PI * 1.6) * 18;
}

export interface OlympicLugeSample {
  x: number;
  z: number;
  tangentX: number;
  tangentZ: number;
  baseY: number;
  bankAngle: number;
}

export function getOlympicLugeCenter(t: number): { x: number; z: number } {
  const tc = THREE.MathUtils.clamp(t, 0, 1);
  const x =
    -196 -
    Math.sin(tc * Math.PI * 2.2) * 26 +
    Math.sin(tc * Math.PI * 4.4) * 6.5;
  const z = THREE.MathUtils.lerp(-185, 162, tc);
  return { x, z };
}

export function getOlympicLugeSample(t: number): OlympicLugeSample {
  const tc = THREE.MathUtils.clamp(t, 0, 1);
  const eps = 0.004;
  const p0 = getOlympicLugeCenter(Math.max(0, tc - eps));
  const p1 = getOlympicLugeCenter(tc);
  const p2 = getOlympicLugeCenter(Math.min(1, tc + eps));
  const dx = p2.x - p0.x;
  const dz = p2.z - p0.z;
  const len = Math.max(0.001, Math.hypot(dx, dz));
  // Smooth downhill chute surface slightly raised above terrain
  const rawY =
    getTerrainHeight(p1.x, p1.z) * 0.35 +
    THREE.MathUtils.lerp(110.5, 12.6, Math.pow(tc, 0.92)) * 0.65 +
    0.75;
  // Curvature proxy for wall bank angle
  const ddx = p2.x - 2 * p1.x + p0.x;
  const bankAngle = THREE.MathUtils.clamp(-ddx * 1600, -0.62, 0.62);
  return {
    x: p1.x,
    z: p1.z,
    tangentX: dx / len,
    tangentZ: dz / len,
    baseY: rawY,
    bankAngle,
  };
}

export interface RampDef {
  x: number;
  z: number;
  width: number;
  length: number;
  height: number;
}

export const SNOW_RAMPS: RampDef[] = [
  { x: 24, z: -170, width: 16, length: 18, height: 3.1 },
  { x: -120, z: -60, width: 15, length: 17, height: 2.6 },
  { x: 188, z: -120, width: 20, length: 22, height: 4.2 },
  { x: 175, z: 35, width: 18, length: 20, height: 3.6 },
  { x: 18, z: 65, width: 15, length: 16, height: 2.8 },
];

export function getTerrainHeight(x: number, z: number): number {
  const tSlope = smoothstep(-490, 200, z);
  const tSouthSlope = smoothstep(428, 780, z);
  const tUpperSummit = smoothstep(-424, -770, z);
  let h = 164 * (1 - tSlope) + 114 * tSouthSlope + 63 * tUpperSummit + 10.5;

  const absX = Math.abs(x);
  const flankRise = Math.pow(Math.max(0, (absX - 255) / 420), 1.85) * 118;
  // Push North & South back-walls well past Aiguille Blanche (-765) and Crête des Mélèzes (+745)
  const backWallRise = Math.pow(Math.max(0, (-z - 840) / 260), 1.7) * 155;
  const farSouthHills = Math.pow(Math.max(0, (z - 860) / 250), 1.7) * 125;

  const radialDist = Math.hypot(x, z - 40);
  const outerRing = smoothstep(980, 1240, radialDist);
  const craggyPeaks =
    outerRing * (75 + Math.abs(fbm(x * 0.005, z * 0.005, 4)) * 135);

  const mountainNoise =
    fbm(x * 0.0046, z * 0.0046, 4) * (16 * (1 - tSlope * 0.55) + 4) +
    fbm(x * 0.015 + 11.3, z * 0.015 - 7.1, 3) * 3.2;

  h += flankRise + backWallRise + farSouthHills + craggyPeaks + mountainNoise;

  if (z > -435 && z < 195) {
    const dRed = Math.abs(x - getRedPisteX(z));
    const redBlend = 1 - smoothstep(14, 34, dRed);
    const dBlue = Math.abs(x - getBluePisteX(z));
    const blueBlend = 1 - smoothstep(16, 36, dBlue);
    const pisteBlend = Math.max(redBlend, blueBlend);

    const smoothBase = 164 * (1 - tSlope) + 10.5 + flankRise * 0.45;
    h = THREE.MathUtils.lerp(h, smoothBase, pisteBlend * 0.72);
  }

  // Smooth upper ridge descent from Sommet Aiguille Blanche (-765) down to Glacier (-424)
  if (z <= -420 && z >= -775) {
    const dUpper = Math.abs(x - getUpperGlacierPisteX(z));
    const upperBlend = 1 - smoothstep(16, 38, dUpper);
    const smoothUpperBase = 164 * (1 - tSlope) + 63 * tUpperSummit + 10.5;
    h = THREE.MathUtils.lerp(h, smoothUpperBase, upperBlend * 0.8);
  }

  if (z > 432 && z < 755) {
    const dSouth = Math.abs(x - getSouthPisteX(z));
    const southBlend = 1 - smoothstep(15, 34, dSouth);
    const smoothSouthBase = 114 * tSouthSlope + 10.5 + flankRise * 0.35;
    h = THREE.MathUtils.lerp(h, smoothSouthBase, southBlend * 0.78);
  }

  for (let i = 0; i < SNOW_RAMPS.length; i++) {
    const r = SNOW_RAMPS[i];
    const dx = Math.abs(x - r.x);
    const dz = z - r.z;
    if (dx < r.width && Math.abs(dz) < r.length) {
      const lateral = 1 - smoothstep(r.width * 0.35, r.width, dx);
      if (dz < 0) {
        const up = smoothstep(-r.length, 0, dz);
        h += up * lateral * r.height;
      } else {
        const down = 1 - smoothstep(0, r.length * 0.32, dz);
        h += down * lateral * r.height;
      }
    }
  }

  const vx = (x - VILLAGE_CENTER.x) / 188;
  const vz = (z - VILLAGE_CENTER.z) / 146;
  const vDist = Math.hypot(vx, vz);
  const villageFlat = 1 - smoothstep(0.7, 1.15, vDist);
  const villageBaseHeight = 10.6;
  h = THREE.MathUtils.lerp(h, villageBaseHeight, villageFlat);

  // Flat terrace for Cinéma Le Flocon d'Or
  const cinDist = Math.hypot((x - CINEMA_POS.x) / 18, (z - CINEMA_POS.z) / 18);
  if (cinDist < 1.3) {
    h = THREE.MathUtils.lerp(h, 10.6, 1 - smoothstep(0.65, 1.3, cinDist));
  }

  // Generous flat terraces around all Lift Stations
  const gBotDist = Math.hypot((x - GONDOLA_BOTTOM.x) / 30, (z - GONDOLA_BOTTOM.z) / 30);
  if (gBotDist < 1.3) {
    h = THREE.MathUtils.lerp(h, 10.85, 1 - smoothstep(0.6, 1.3, gBotDist));
  }

  const gTopDist = Math.hypot((x - GONDOLA_TOP.x) / 38, (z - GONDOLA_TOP.z) / 38);
  if (gTopDist < 1.3) {
    h = THREE.MathUtils.lerp(h, 168.5, 1 - smoothstep(0.58, 1.3, gTopDist));
  }

  const tBotDist = Math.hypot((x - TELEPHERIQUE_BOTTOM.x) / 26, (z - TELEPHERIQUE_BOTTOM.z) / 26);
  if (tBotDist < 1.3) {
    h = THREE.MathUtils.lerp(h, 168.5, 1 - smoothstep(0.58, 1.3, tBotDist));
  }

  const tTopDist = Math.hypot((x - TELEPHERIQUE_TOP.x) / 42, (z - TELEPHERIQUE_TOP.z) / 38);
  if (tTopDist < 1.35) {
    h = THREE.MathUtils.lerp(h, 232.0, 1 - smoothstep(0.6, 1.35, tTopDist));
  }

  const cBotDist = Math.hypot((x - CHAIRLIFT_BOTTOM.x) / 28, (z - CHAIRLIFT_BOTTOM.z) / 28);
  if (cBotDist < 1.3) {
    h = THREE.MathUtils.lerp(h, 10.85, 1 - smoothstep(0.6, 1.3, cBotDist));
  }

  const cTopDist = Math.hypot((x - CHAIRLIFT_TOP.x) / 32, (z - CHAIRLIFT_TOP.z) / 32);
  if (cTopDist < 1.3) {
    h = THREE.MathUtils.lerp(h, 121.0, 1 - smoothstep(0.58, 1.3, cTopDist));
  }

  const lakeDist = Math.hypot((x - 118) / 38, (z - 325) / 30);
  if (lakeDist < 1.35) {
    const lakeCup = 1 - smoothstep(0.75, 1.3, lakeDist);
    h = THREE.MathUtils.lerp(h, 9.85, lakeCup);
  }

  return h;
}

export function getTerrainNormal(x: number, z: number, target: THREE.Vector3): THREE.Vector3 {
  const eps = 0.85;
  const hL = getTerrainHeight(x - eps, z);
  const hR = getTerrainHeight(x + eps, z);
  const hD = getTerrainHeight(x, z - eps);
  const hU = getTerrainHeight(x, z + eps);
  target.set(hL - hR, 2 * eps, hD - hU).normalize();
  return target;
}

export function getWalkableGroundHeight(
  x: number,
  z: number,
  currentY?: number
): number {
  const terrainY = getTerrainHeight(x, z);
  let y = terrainY;
  let hasBasementMatch = false;

  for (let i = 0; i < WALKABLE_PLATFORMS.length; i++) {
    const p = WALKABLE_PLATFORMS[i];
    const dx = x - p.x;
    const dz = z - p.z;
    const lx = dx * p.cos - dz * p.sin;
    const lz = dx * p.sin + dz * p.cos;

    if (p.isBasementFloor) {
      if (lx >= p.deckMinX && lx <= p.deckMaxX && lz >= p.deckMinZ && lz <= p.deckMaxZ) {
        const surfaceY = p.baseY + p.deckHeight;
        if (currentY !== undefined && currentY < p.baseY + 0.14) {
          y = hasBasementMatch ? Math.max(y, surfaceY) : surfaceY;
          hasBasementMatch = true;
        }
      }
      if (lx >= p.rampMinX && lx <= p.rampMaxX) {
        const minZ = Math.min(p.rampStartZ, p.rampEndZ);
        const maxZ = Math.max(p.rampStartZ, p.rampEndZ);
        if (lz >= minZ && lz <= maxZ && Math.abs(p.rampStartZ - p.rampEndZ) > 0.01) {
          const t = THREE.MathUtils.clamp(
            (lz - p.rampEndZ) / (p.rampStartZ - p.rampEndZ),
            0,
            1
          );
          const startH = p.rampStartHeight ?? -3.1;
          const rampY = p.baseY + THREE.MathUtils.lerp(startH, p.deckHeight, t);
          if (currentY === undefined || currentY <= p.baseY + 0.85) {
            y = hasBasementMatch ? Math.max(y, rampY) : rampY;
            hasBasementMatch = true;
          }
        }
      }
      continue;
    }

    if (lx >= p.deckMinX && lx <= p.deckMaxX && lz >= p.deckMinZ && lz <= p.deckMaxZ) {
      const surfaceY = p.baseY + p.deckHeight;
      const reachable = currentY === undefined || currentY >= surfaceY - 1.35;
      if (reachable && surfaceY > y) y = surfaceY;
    }

    if (lx >= p.rampMinX && lx <= p.rampMaxX) {
      const minZ = Math.min(p.rampStartZ, p.rampEndZ);
      const maxZ = Math.max(p.rampStartZ, p.rampEndZ);
      if (lz >= minZ && lz <= maxZ && Math.abs(p.rampStartZ - p.rampEndZ) > 0.01) {
        const t = THREE.MathUtils.clamp(
          (lz - p.rampEndZ) / (p.rampStartZ - p.rampEndZ),
          0,
          1
        );
        const startH = p.rampStartHeight ?? -0.12;
        const rampY = p.baseY + THREE.MathUtils.lerp(startH, p.deckHeight, t);
        const reachable = currentY === undefined || currentY >= rampY - 1.25;
        if (reachable && rampY > y) y = rampY;
      }
    }
  }
  return y;
}

export function getWalkableGroundNormal(
  x: number,
  z: number,
  target: THREE.Vector3,
  currentY?: number
): THREE.Vector3 {
  let bestY = getTerrainHeight(x, z);
  let matched = false;
  for (let i = 0; i < WALKABLE_PLATFORMS.length; i++) {
    const p = WALKABLE_PLATFORMS[i];
    const dx = x - p.x;
    const dz = z - p.z;
    const lx = dx * p.cos - dz * p.sin;
    const lz = dx * p.sin + dz * p.cos;

    if (p.isBasementFloor) {
      if (lx >= p.deckMinX && lx <= p.deckMaxX && lz >= p.deckMinZ && lz <= p.deckMaxZ) {
        if (currentY !== undefined && currentY < p.baseY + 0.14) {
          target.set(0, 1, 0);
          return target;
        }
      }
      if (lx >= p.rampMinX && lx <= p.rampMaxX) {
        const minZ = Math.min(p.rampStartZ, p.rampEndZ);
        const maxZ = Math.max(p.rampStartZ, p.rampEndZ);
        if (lz >= minZ && lz <= maxZ && Math.abs(p.rampStartZ - p.rampEndZ) > 0.01) {
          if (currentY === undefined || currentY <= p.baseY + 0.85) {
            const startH = p.rampStartHeight ?? -3.1;
            const slopeLen = Math.abs(p.rampStartZ - p.rampEndZ);
            const sign = p.rampEndZ > p.rampStartZ ? 1 : -1;
            const nLocalZ = sign * ((p.deckHeight - startH) / Math.max(1, slopeLen));
            target.set(nLocalZ * p.sin, 1, nLocalZ * p.cos).normalize();
            return target;
          }
        }
      }
      continue;
    }

    if (lx >= p.deckMinX && lx <= p.deckMaxX && lz >= p.deckMinZ && lz <= p.deckMaxZ) {
      const surfaceY = p.baseY + p.deckHeight;
      const reachable = currentY === undefined || currentY >= surfaceY - 1.35;
      if (reachable && surfaceY >= bestY) {
        bestY = surfaceY;
        target.set(0, 1, 0);
        matched = true;
      }
    }
    if (lx >= p.rampMinX && lx <= p.rampMaxX) {
      const minZ = Math.min(p.rampStartZ, p.rampEndZ);
      const maxZ = Math.max(p.rampStartZ, p.rampEndZ);
      if (lz >= minZ && lz <= maxZ && Math.abs(p.rampStartZ - p.rampEndZ) > 0.01) {
        const t = THREE.MathUtils.clamp(
          (lz - p.rampEndZ) / (p.rampStartZ - p.rampEndZ),
          0,
          1
        );
        const startH = p.rampStartHeight ?? -0.12;
        const rampY = p.baseY + THREE.MathUtils.lerp(startH, p.deckHeight, t);
        const reachable = currentY === undefined || currentY >= rampY - 1.25;
        if (reachable && rampY >= bestY) {
          bestY = rampY;
          const slopeLen = Math.abs(p.rampStartZ - p.rampEndZ);
          const sign = p.rampEndZ > p.rampStartZ ? 1 : -1;
          const nLocalZ = sign * ((p.deckHeight - startH) / Math.max(1, slopeLen));
          target.set(nLocalZ * p.sin, 1, nLocalZ * p.cos).normalize();
          matched = true;
        }
      }
    }
  }
  if (matched) return target;
  return getTerrainNormal(x, z, target);
}

export function getZoneInfo(x: number, z: number): ZoneInfo {
  const lakeDist = Math.hypot((x - 118) / 35, (z - 325) / 27);
  if (lakeDist < 0.94) {
    return {
      id: 'frozen-lake',
      name: 'Lac Gelé de Val-Blanche',
      subtitle: 'Patinoire naturelle · Idéal en patins (V)',
      isVillage: true,
      isPiste: false,
      surface: 'ice',
    };
  }

  const vx = (x - VILLAGE_CENTER.x) / 184;
  const vz = (z - VILLAGE_CENTER.z) / 150;
  if (Math.hypot(vx, vz) < 1.0) {
    const onStreet =
      (Math.abs(x) < 12 && z > 195 && z < 432) ||
      (Math.abs(z - 305) < 10 && Math.abs(x) < 135) ||
      (Math.abs(z - 245) < 8 && Math.abs(x) < 115) ||
      (Math.abs(z - 365) < 8 && Math.abs(x) < 115) ||
      (Math.abs(x - 79) < 8 && z >= 192 && z <= 252) ||
      (Math.abs(x - -72) < 8 && z >= 204 && z <= 252) ||
      Math.hypot(x, z - 305) < 32;
    return {
      id: 'village',
      name: 'Village de Val-Blanche',
      subtitle: onStreet ? 'Place de Noël & marché illuminé' : 'Quartier des chalets',
      isVillage: true,
      isPiste: false,
      surface: onStreet ? 'cobble' : 'piste',
    };
  }

  if (z < -680) {
    return {
      id: 'high-summit',
      name: 'Sommet de l’Aiguille Blanche',
      subtitle: 'Campement d’altitude · 2 890 m',
      isVillage: false,
      isPiste: false,
      surface: 'powder',
    };
  }

  if (z < -365) {
    return {
      id: 'summit',
      name: 'Sommet du Glacier',
      subtitle: 'Haute montagne · Belvédère 2 480 m',
      isVillage: false,
      isPiste: false,
      surface: 'powder',
    };
  }

  if (z > -420 && z < 195) {
    if (Math.abs(x - getRedPisteX(z)) < 22) {
      return {
        id: 'red-piste',
        name: 'Piste Rouge · Le Chamois',
        subtitle: 'Descente rapide & slalom',
        isVillage: false,
        isPiste: true,
        surface: 'piste',
      };
    }
    if (Math.abs(x - getBluePisteX(z)) < 24) {
      return {
        id: 'blue-piste',
        name: 'Piste Bleue · Descente de Luge',
        subtitle: 'Piste secondaire · Virages serrés & luge (V)',
        isVillage: false,
        isPiste: true,
        surface: 'piste',
      };
    }
    if (Math.abs(x - getPowderBowlX(z)) < 36) {
      return {
        id: 'powder-bowl',
        name: 'Combe des Chamois',
        subtitle: 'Hors-piste & tremplins naturels',
        isVillage: false,
        isPiste: false,
        surface: 'powder',
      };
    }
  }

  if (z > 432 && z < 765) {
    if (Math.abs(x - getSouthPisteX(z)) < 24) {
      return {
        id: 'south-piste',
        name: 'Piste Sud · Soleil d’Hiver',
        subtitle: 'Piste secondaire · Ski & luge face au village (V)',
        isVillage: false,
        isPiste: true,
        surface: 'piste',
      };
    }
    return {
      id: 'south-ridge',
      name: 'Crête des Mélèzes · Versant Sud',
      subtitle: 'Télésiège sud & neige poudreuse',
      isVillage: false,
      isPiste: false,
      surface: 'powder',
    };
  }

  if (z >= 765) {
    return {
      id: 'south-summit',
      name: 'Crête des Mélèzes',
      subtitle: 'Panorama sud sur Val-Blanche',
      isVillage: false,
      isPiste: false,
      surface: 'powder',
    };
  }

  return {
    id: 'backcountry',
    name: 'Forêt & Versant Sauvage',
    subtitle: 'Neige poudreuse vierge',
    isVillage: false,
    isPiste: false,
    surface: 'powder',
  };
}

export const SLALOM_GATES: SlalomGateDef[] = (() => {
  const gates: SlalomGateDef[] = [];
  const startZ = -285;
  const endZ = 125;
  const count = 12;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const z = THREE.MathUtils.lerp(startZ, endZ, t);
    const center = getRedPisteX(z);
    const offset = (i % 2 === 0 ? -1 : 1) * 7.5;
    gates.push({
      index: i,
      x: center + offset,
      z,
      color: i % 2 === 0 ? 'red' : 'blue',
      width: 11,
    });
  }
  return gates;
})();

export const SLED_GATES: SlalomGateDef[] = (() => {
  const gates: SlalomGateDef[] = [];
  const startZ = -310;
  const endZ = 125;
  const count = 10;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const z = THREE.MathUtils.lerp(startZ, endZ, t);
    const center = getBluePisteX(z);
    const offset = (i % 2 === 0 ? -1 : 1) * 5.2;
    gates.push({
      index: i,
      x: center + offset,
      z,
      color: i % 2 === 0 ? 'red' : 'blue',
      width: 15,
    });
  }
  return gates;
})();

export const COLLECTIBLES: CollectibleDef[] = [
  { id: 1, x: 56, z: -395, heightOffset: 1.4, label: 'Crête du Glacier' },
  { id: 2, x: getRedPisteX(-230), z: -230, heightOffset: 1.4, label: 'Entrée du Slalom' },
  { id: 3, x: 24, z: -168, heightOffset: 4.5, label: 'Saut du Chamois' },
  { id: 4, x: getRedPisteX(-30), z: -30, heightOffset: 1.4, label: 'Mur Central' },
  { id: 5, x: 18, z: 66, heightOffset: 4.0, label: 'Tremplin du Bourg' },
  { id: 6, x: 18, z: 730, heightOffset: 1.5, label: 'Crête des Mélèzes (Sud)' },
  { id: 7, x: -120, z: -58, heightOffset: 3.8, label: 'Envol des Sapins' },
  { id: 8, x: getBluePisteX(85), z: 85, heightOffset: 1.4, label: 'Virage des Mélèzes' },
  { id: 9, x: 188, z: -118, heightOffset: 5.5, label: 'Grand Tremplin Freeride' },
  { id: 10, x: 175, z: 37, heightOffset: 4.8, label: 'Corniche Poudreuse' },
  { id: 11, x: -34, z: 268, heightOffset: 1.3, label: 'Cheminée du Chalet de Noël' },
  { id: 12, x: 0, z: 291, heightOffset: 1.4, label: 'Étoile de la Place de Noël' },
  { id: 13, x: 34, z: 260, heightOffset: 1.3, label: 'Fournil de la Boulangerie' },
  { id: 14, x: 118, z: 325, heightOffset: 1.4, label: 'Centre du Lac Gelé' },
  { id: 15, x: -34, z: 358, heightOffset: 1.3, label: 'Atelier de Ski' },
];

export interface LiftTowerAnchor {
  t: number;
  x: number;
  z: number;
  groundY: number;
  cableY: number;
  isTower: boolean;
}

function buildLiftAnchors(liftId: LiftId): LiftTowerAnchor[] {
  const bottom =
    liftId === 'gondola'
      ? GONDOLA_BOTTOM
      : liftId === 'telepherique'
        ? TELEPHERIQUE_BOTTOM
        : CHAIRLIFT_BOTTOM;
  const top =
    liftId === 'gondola'
      ? GONDOLA_TOP
      : liftId === 'telepherique'
        ? TELEPHERIQUE_TOP
        : CHAIRLIFT_TOP;
  const fracs =
    liftId === 'gondola'
      ? GONDOLA_TOWER_FRACTIONS
      : liftId === 'telepherique'
        ? TELEPHERIQUE_TOWER_FRACTIONS
        : CHAIRLIFT_TOWER_FRACTIONS;
  const baseTowerH =
    liftId === 'gondola' ? 12.6 : liftId === 'telepherique' ? 28.0 : 9.8;
  const stationSheaveOffset =
    liftId === 'gondola' ? 5.25 : liftId === 'telepherique' ? 7.6 : 4.75;
  const minClearance =
    liftId === 'gondola' ? 8.2 : liftId === 'telepherique' ? 12.5 : 6.4;

  const points: LiftTowerAnchor[] = [];
  const allFracs = [0, ...fracs, 1];

  for (let i = 0; i < allFracs.length; i++) {
    const t = allFracs[i];
    const x = THREE.MathUtils.lerp(bottom.x, top.x, t);
    const z = THREE.MathUtils.lerp(bottom.z, top.z, t);
    const groundY = getTerrainHeight(x, z);
    const isTower = i > 0 && i < allFracs.length - 1;
    const cableY = groundY + (isTower ? baseTowerH : stationSheaveOffset);
    points.push({ t, x, z, groundY, cableY, isTower });
  }

  // Ensure smooth convex/monotonic profile & guaranteed span clearance above ground
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 1; i < points.length - 1; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const next = points[i + 1];
      const interpY = THREE.MathUtils.lerp(
        prev.cableY,
        next.cableY,
        (curr.t - prev.t) / (next.t - prev.t)
      );
      if (curr.cableY < interpY - 0.6) {
        curr.cableY = interpY - 0.4;
      }
      // Also guarantee cable clears intermediate terrain along adjacent spans
      for (const neighbor of [prev, next]) {
        for (let s = 1; s <= 4; s++) {
          const u = s / 5;
          const sx = THREE.MathUtils.lerp(curr.x, neighbor.x, u);
          const sz = THREE.MathUtils.lerp(curr.z, neighbor.z, u);
          const sy = THREE.MathUtils.lerp(curr.cableY, neighbor.cableY, u);
          const sg = getTerrainHeight(sx, sz);
          if (sy < sg + minClearance) {
            curr.cableY += (sg + minClearance - sy) * 0.85;
          }
        }
      }
    }
  }

  return points;
}

const LIFT_ANCHORS: Record<LiftId, LiftTowerAnchor[]> = {
  gondola: buildLiftAnchors('gondola'),
  chairlift: buildLiftAnchors('chairlift'),
  telepherique: buildLiftAnchors('telepherique'),
};

export function getLiftTowerData(
  liftId: LiftId
): Array<{ x: number; z: number; groundY: number; cableY: number; towerHeight: number }> {
  return LIFT_ANCHORS[liftId]
    .filter((a) => a.isTower)
    .map((a) => ({
      x: a.x,
      z: a.z,
      groundY: a.groundY,
      cableY: a.cableY,
      towerHeight: a.cableY - a.groundY,
    }));
}

// Exact straight pylon-to-pylon spans with subtle catenary sag between towers (zero sag ON towers!)
export function getLiftPoint(liftId: LiftId, t: number, out: THREE.Vector3): THREE.Vector3 {
  const anchors = LIFT_ANCHORS[liftId];
  const tc = THREE.MathUtils.clamp(t, 0, 1);

  let a = anchors[0];
  let b = anchors[anchors.length - 1];
  for (let i = 0; i < anchors.length - 1; i++) {
    if (tc >= anchors[i].t && tc <= anchors[i + 1].t) {
      a = anchors[i];
      b = anchors[i + 1];
      break;
    }
  }

  const spanT = b.t - a.t;
  const u = spanT > 0.0001 ? (tc - a.t) / spanT : 0;
  const x = THREE.MathUtils.lerp(a.x, b.x, u);
  const z = THREE.MathUtils.lerp(a.z, b.z, u);
  const straightY = THREE.MathUtils.lerp(a.cableY, b.cableY, u);
  const spanLen = Math.hypot(b.x - a.x, b.z - a.z);
  const sag = spanLen > 24 ? -0.38 * Math.sin(u * Math.PI) : 0;

  out.set(x, straightY + sag, z);
  return out;
}

const _circuitBase = new THREE.Vector3();

// Continuous closed-circuit pose [0..1): up cable -> top bullwheel turn -> down cable -> bottom bullwheel turn
export function getLiftCircuitPose(
  liftId: LiftId,
  loopT: number,
  outPos: THREE.Vector3
): { yaw: number; goingUp: boolean; lineT: number } {
  const wrapped = ((loopT % 1) + 1) % 1;
  const bottom =
    liftId === 'gondola'
      ? GONDOLA_BOTTOM
      : liftId === 'telepherique'
        ? TELEPHERIQUE_BOTTOM
        : CHAIRLIFT_BOTTOM;
  const top =
    liftId === 'gondola'
      ? GONDOLA_TOP
      : liftId === 'telepherique'
        ? TELEPHERIQUE_TOP
        : CHAIRLIFT_TOP;
  const lineYaw = Math.atan2(top.x - bottom.x, top.z - bottom.z);
  const ux = Math.sin(lineYaw);
  const uz = Math.cos(lineYaw);
  const rx = Math.cos(lineYaw);
  const rz = -Math.sin(lineYaw);
  const halfSpan =
    liftId === 'gondola'
      ? GONDOLA_HALF_SPAN
      : liftId === 'telepherique'
        ? TELEPHERIQUE_HALF_SPAN
        : CHAIRLIFT_HALF_SPAN;

  // Va-et-vient aerial tramway motion for telepherique: 2 opposing cabins shuttle up/down straight along dual-lane cables
  if (liftId === 'telepherique') {
    if (wrapped < 0.5) {
      const u = wrapped / 0.5;
      // Smooth ease-in-out dwell near stations
      const s = u < 0.06 ? 0 : u > 0.94 ? 1 : (u - 0.06) / 0.88;
      getLiftPoint(liftId, s, _circuitBase);
      outPos.set(_circuitBase.x + rx * halfSpan, _circuitBase.y, _circuitBase.z + rz * halfSpan);
      return { yaw: lineYaw, goingUp: true, lineT: s };
    } else {
      const u = (wrapped - 0.5) / 0.5;
      const s = u < 0.06 ? 1 : u > 0.94 ? 0 : 1 - (u - 0.06) / 0.88;
      getLiftPoint(liftId, s, _circuitBase);
      outPos.set(_circuitBase.x - rx * halfSpan, _circuitBase.y, _circuitBase.z - rz * halfSpan);
      return { yaw: lineYaw, goingUp: false, lineT: s };
    }
  }

  if (wrapped < 0.46) {
    const t = wrapped / 0.46;
    getLiftPoint(liftId, t, _circuitBase);
    outPos.set(_circuitBase.x + rx * halfSpan, _circuitBase.y, _circuitBase.z + rz * halfSpan);
    return { yaw: lineYaw, goingUp: true, lineT: t };
  }
  if (wrapped < 0.5) {
    const u = (wrapped - 0.46) / 0.04;
    const angle = -u * Math.PI;
    getLiftPoint(liftId, 1, _circuitBase);
    outPos.set(
      _circuitBase.x + Math.cos(angle) * halfSpan * rx - Math.sin(angle) * halfSpan * ux,
      _circuitBase.y,
      _circuitBase.z + Math.cos(angle) * halfSpan * rz - Math.sin(angle) * halfSpan * uz
    );
    return { yaw: lineYaw + angle, goingUp: false, lineT: 1 };
  }
  if (wrapped < 0.96) {
    const t = 1 - (wrapped - 0.5) / 0.46;
    getLiftPoint(liftId, t, _circuitBase);
    outPos.set(_circuitBase.x - rx * halfSpan, _circuitBase.y, _circuitBase.z - rz * halfSpan);
    return { yaw: lineYaw + Math.PI, goingUp: false, lineT: t };
  }
  const u = (wrapped - 0.96) / 0.04;
  const angle = (1 - u) * Math.PI;
  getLiftPoint(liftId, 0, _circuitBase);
  outPos.set(
    _circuitBase.x + Math.cos(angle) * halfSpan * rx - Math.sin(angle) * halfSpan * ux,
    _circuitBase.y,
    _circuitBase.z + Math.cos(angle) * halfSpan * rz - Math.sin(angle) * halfSpan * uz
  );
  return { yaw: lineYaw + angle, goingUp: false, lineT: 0 };
}
