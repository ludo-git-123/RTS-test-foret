// =====================================================================
// 1. CONFIG — toutes les valeurs d'équilibrage sont ici
// =====================================================================
const CONFIG = {
  brulee: { degatsChaudes: 4, vitesseCoupeFeu: 1.25, largeurCoupeFeu: 60 }, // forêt brûlée : PV perdus par seconde sur les cendres brûlantes, bonus de vitesse et demi-largeur des coupe-feu
  carte: { largeur: 3200, hauteur: 2000, marge: { x: 224, y: 140 } }, // marge : bande rognée sur chaque bord (7 % de chaque côté : la zone jouable fait 14 % de moins en largeur et en hauteur, toujours centrée)
  vue: { zoomMin: 0.35, zoomMax: 1.5, vitesseDefilement: 900, bordDefilement: 14 },
  cristauxDepart: 250,    // bois au départ (campagne)
  boisEscarmouche: 200,   // bois de départ de chaque joueur en escarmouche et en coop escarmouche (20/12/2026)
  populationLimite: 80,   // plafond absolu de population par clan (bastions et terriers l'augmentent jusque-là)
  fileMax: 5,             // entraînements en attente par bâtiment
  noeudRayon: 20,         // taille d'un bosquet
  recolte: { capacite: 10, duree: 1.5 }, // bois transporté par voyage, secondes de coupe
  boisParBosquet: 1200,   // escarmouche : bois de CHAQUE bosquet (tous pareil)
  bosquetsEnPlus: 0.6,    // escarmouche : bosquets ajoutés (+60 % du nombre d'origine), placés au hasard hors des obstacles et des bases
  boisBosquets: 0.85,     // quantité totale de bois de chaque bosquet (× les valeurs des CARTES) : 15 % de moins le 20/12/2026 ; ne change ni la vitesse de coupe ni le bois par voyage
  // Les clés (ouvrier, soldat…) restent techniques ; ce qui s'affiche est dans « nom »
  unites: {
    //                 nom            rayon  vitesse  pv   dégâts portée cadence vision coût temps(s)
    ouvrier: { nom: 'Castor',    pluriel: 'castors',     rayon: 10, vitesse: 110, pv: 50,  degats: 4,  portee: 32,  cadence: 1.0, vision: 200, cout: 50,  temps: 6,  touche: 'c', attaque: 'morsure', role: 'Abat le bois et bâtit' },
    soldat:  { nom: 'Lynx',      pluriel: 'lynx',        rayon: 13, vitesse: 110, pv: 165, degats: 14, portee: 65,  cadence: 0.7, vision: 240, cout: 120, temps: 10, touche: 'l', attaque: 'griffe',  role: 'Rapide, frappe au corps à corps' },
    tireur:  { nom: 'Porc-épic', pluriel: 'porcs-épics', rayon: 12, vitesse: 85,  pv: 115, degats: 22, portee: 190, cadence: 1.1, vision: 280, cout: 150, temps: 12, touche: 'p', attaque: 'piquant', role: 'Décoche ses piquants à distance' },
    tank:    { nom: 'Ours',      pluriel: 'ours',        rayon: 18, vitesse: 60,  pv: 580, degats: 44, portee: 44,  cadence: 1.8, vision: 260, cout: 250, temps: 17, touche: 'o', attaque: 'coup',    role: 'Cuirassé, lent, dévastateur au corps à corps' },
    hibou:   { nom: 'Hibou',     pluriel: 'hiboux',      rayon: 10, vitesse: 150, pv: 60,  degats: 3,  portee: 30,  cadence: 1.2, vision: 480, cout: 70,  temps: 8,  touche: 'u', attaque: 'griffe',  vole: true, role: 'Éclaireur : vole au-dessus des rochers et de l’eau, voit très loin, fragile' },
    // Héros : un seul, il n'est pas entraîné (il est là au début et revient au bastion s'il tombe, voir CONFIG.heros)
    ratel:   { nom: 'Glouton',   pluriel: 'gloutons',      rayon: 14, vitesse: 105, pv: 540, degats: 26, portee: 46,  cadence: 0.7, vision: 240, cout: 340, temps: 22, touche: 'a', attaque: 'morsure', role: 'Le glouton : féroce et coriace, il ne lâche jamais prise' }, // (clé interne « ratel » : c'est le glouton)
    heros:   { nom: 'Écureuil',  pluriel: 'écureuils',   rayon: 13, vitesse: 115, pv: 580, degats: 22, portee: 170, cadence: 0.8, vision: 320, cout: 0,   temps: 0,  touche: '',  attaque: 'gland',   role: 'Héros du clan : il bombarde l’ennemi de glands, de loin' },
    faucon:  { nom: 'Faucon',    pluriel: 'faucons',     rayon: 9,  vitesse: 375, pv: 45,  degats: 3,  portee: 30,  cadence: 1.2, vision: 240, cout: 90,  temps: 10, touche: 'k', attaque: 'griffe',  vole: true, role: 'Éclaireur ultra rapide : 2,5 fois plus vite que le hibou, vole partout, voit très loin, très fragile' },
    loup:    { nom: 'Loup',      pluriel: 'loups',       rayon: 11, vitesse: 375, pv: 45,  degats: 3,  portee: 30,  cadence: 1.2, vision: 240, cout: 90,  temps: 10, touche: 'j', attaque: 'morsure', role: 'Coureur : mêmes stats que le faucon mais au sol (mode créatif seulement)' },
  },
  // Trésors cachés sur la carte : un animal du Lac qui passe dessus les ramasse
  tresors: {
    coffres: 3, ruches: 2, runes: 1,   // nombre de chaque trésor par partie
    distanceBastion: 650,              // jamais tout près de ton bastion : il faut explorer
    coffre: { bois: 200 },             // coffre : du bois
    ruche: { rayon: 220, soin: 0.6 },  // ruche : le miel soigne les animaux proches (part de leurs PV max)
    rune: { duree: 45, degats: 1.25 }, // pierre runique : tes animaux frappent plus fort pendant un moment
    affichage: { taille: 1.5 }        // taille du dessin des trésors sur la carte
  },
  // L'écureuil, héros du clan du Lac (le ratel est maintenant une unité de l'Antre)
  heros: {
    nom: 'Vif-Argent',
    espece: 'l’écureuil',
    retour: 45,            // secondes avant qu'il revienne au bastion s'il tombe
    rage: { touche: 'r', duree: 6, recharge: 35, cadence: 0.5, encaisse: 0.5 }, // Rage : frappe 2× plus vite et subit 2× moins de dégâts
    arrivee: { saut: 0.8, hauteur: 70, onde: 120, repousse: 22, secousse: 9 } // retour au bastion : il bondit du bastion et retombe en onde de choc (repousse les ennemis proches, sans dégâts)
  },
  batiments: {
    // population : places fournies · temps : secondes de construction (pour un castor)
    qg:      { nom: 'Bastion',      taille: 115, pv: 2250, vision: 340, cout: 400, temps: 60, population: 20, produit: ['ouvrier'], touche: 'b', role: 'Cœur du clan, reçoit le bois' },
    habitat: { nom: 'Terrier',      taille: 50, pv: 400,  vision: 200, cout: 100, temps: 20, population: 10, touche: 't', role: '+10 de population' },
    caserne: { nom: 'Camp',         taille: 76, pv: 900,  vision: 280, cout: 150, temps: 30, produit: ['soldat', 'tireur', 'hibou'], touche: 'c', role: 'Entraîne lynx, porcs-épics et hiboux' },
    tour:    { nom: 'Tour de guet', taille: 44, pv: 550,  vision: 320, cout: 125, temps: 25, degats: 20, portee: 230, cadence: 1.0, touche: 'g', role: 'Un grand-duc y décoche des traits' },
    usine:   { nom: 'Antre',        taille: 84, pv: 1000, vision: 280, cout: 250, temps: 40, produit: ['tank', 'ratel'], touche: 'r', role: 'Éveille les ours de guerre et les gloutons' },
    forge:   { nom: 'Forge',        taille: 64, pv: 700,  vision: 240, cout: 175, temps: 30, recherche: true, touche: 'f', role: 'Forge des améliorations pour tout le clan' }
  },
  // Améliorations de la Forge (une seule fois chacune, pour tout le clan)
  //   bonusDegats : dégâts en plus par type d'animal · armure : dégâts en moins à chaque coup reçu (combattants)
  //   bonusCapacite : bois en plus par voyage de castor · icone : animal affiché sur le bouton
  // Familles d'animaux : une amélioration de la Forge renforce toute une famille d'un coup
  familles: { griffus: ['soldat', 'tank', 'ratel', 'hibou'], piquants: ['tireur'], castors: ['ouvrier'] },
  ameliorations: {
    //  famille : animaux concernés · degats / pv : bonus en % (0.15 = +15 %) · portee : en plus · armure : dégâts en moins par coup reçu (tous les combattants)
    //  bonusCapacite / coupe : castors (bois par voyage, coupe plus rapide) · tours / porteeTours : tours de guet · requiert : amélioration à avoir avant
    griffes:   { nom: 'Griffes d’acier',     cout: 150, temps: 35, touche: 'g', famille: 'griffus',  degats: 0.15,               desc: 'Lynx, ours, gloutons et hiboux : +15 % de dégâts' },
    griffes2:  { nom: 'Griffes de guerre',   cout: 250, temps: 50, touche: 'g', famille: 'griffus',  degats: 0.15, requiert: 'griffes', desc: 'Lynx, ours, gloutons et hiboux : encore +15 % de dégâts' },
    fourrures: { nom: 'Fourrures épaisses',  cout: 175, temps: 40, touche: 'v', famille: 'griffus',  pv: 0.15,                   desc: 'Lynx, ours, gloutons et hiboux : +15 % de PV' },
    piquants:  { nom: 'Piquants trempés',    cout: 150, temps: 35, touche: 'e', famille: 'piquants', degats: 0.2, portee: 15,    desc: 'Porcs-épics : +20 % de dégâts et +15 de portée' },
    piquants2: { nom: 'Piquants de fer',     cout: 250, temps: 50, touche: 'e', famille: 'piquants', degats: 0.2, portee: 15, requiert: 'piquants', desc: 'Porcs-épics : encore +20 % de dégâts et +15 de portée' },
    cuirasses: { nom: 'Cuirasses de fer',    cout: 200, temps: 45, touche: 'f', armure: 3,                                    desc: 'Tous les combattants subissent 3 dégâts de moins par coup' },
    haches:    { nom: 'Haches affûtées',     cout: 125, temps: 30, touche: 'x', famille: 'castors',  bonusCapacite: 3, coupe: 0.2, desc: 'Castors : +3 bois par voyage et coupe 20 % plus rapide' },
    murailles: { nom: 'Murailles de pierre', cout: 200, temps: 45, touche: 'u', tours: 0.3, porteeTours: 40,                  desc: 'Tours de guet : +30 % de dégâts et +40 de portée' }
  },

  // « touche » : raccourci clavier pour entraîner (bâtiment sélectionné) ou bâtir (castors sélectionnés)
  constructibles: ['habitat', 'caserne', 'tour', 'usine', 'forge', 'qg'], // ordre des boutons
  // Sons des castors (coups de hache et dépôt du bois) : volume (1 = normal) et écart minimum entre deux coups, en secondes
  ronces: { quantite: 10, rayon: 22, accroche: 18, ralenti: .6, griffe: 2, soin: 3, etouffe: 3, rayonEtouffe: 150, pousse: 2.5 }, // buissons de ronces : les castors les coupent (comme du bois). Épines : les animaux du Lac qui les frôlent (accroche px) sont ralentis et griffés (PV/s) ; ceux des Ronces y reprennent des PV (soin/s) ; elles étouffent les bâtiments du Lac proches (PV/s, jamais sous 25 % des PV) ; pousse : secondes pour sortir de terre
  poison: { duree: 4, dps: 5, flaque: 6 },         // morsure empoisonnée : secondes, dégâts par seconde ; flaque toxique : dégâts par seconde
  meute: { rayonAide: 300, laisse: 420, rayonGroupe: 260, repli: 3 }, // ennemis : quand l'un est touché, ses voisins libres (rayonAide) viennent l'aider ; un poursuivant parti trop loin (laisse) et en infériorité autour de lui (rayonGroupe) revient vers les siens sans riposter pendant « repli » secondes (pas les boss)
  // Relief (21/12/2026, forêt fleurie) : zones rondes (`reliefs` dans la carte). vision, portee, vitesse = multiplicateurs ; les DÉGÂTS ne changent pas.
  // La portée en plus ne concerne que les unités à distance (portée de base >= porteeMini) et les tours ; les oiseaux ne sont pas concernés.
  reliefs: {
    porteeMini: 100,
    colline: { nom: 'Colline', vision: 1.4,  portee: 1,   vitesse: 0.8 },
    plateau: { nom: 'Plateau', vision: 1.3,  portee: 1.2, vitesse: 1 }
  },
  lent: 0.55,                                      // vitesse dans une zone d'eau lente (marais)
  sons: { volumeCastors: 0.35, delaiHache: 0.5 },
  // Mode coop (2 joueurs) : les Ronces sont plus nombreuses et plus coriaces, le Lac a plus de bois et de place
  // Escarmouche coop : DEUX ordis (deux bases des Ronces), chacun un peu renforcé. Missions coop : un seul ennemi, bien renforcé.
  coop: { boisDepart: 1.5, population: 1.5, frequence: 8, frequenceBat: 2,
    fluidite: { lissage: 10, ordreLocal: .7, ecartMax: 140 }, // invité : ses animaux bougent tout de suite et avancent entre deux nouvelles (prédiction)
    moi: { couleur: '#5fd0ff' }, // coop : tes propres bâtiments (anneau, sol teinté et fanion de cette couleur)
    allie: { couleur: '#ffd447', fond: .22, epaisseur: 2.6, marque: true }, // animaux de ton ami : anneau jaune, sol teinté, petit losange au-dessus
    escarmouche: { boisDepart: 2, ordis: 2, pvEnnemis: 1.1, renforts: 1, vagues: 1.15, recolteBot: 1.15, decalage2: 30 }, // decalage2 : la 1re vague du 2e ordi arrive un peu après
    missions: { pvEnnemis: 1.3, renforts: 1.5, vagues: 1.5, recolteBot: 1.35 } },
  // Multijoueur (escarmouche) : emplacements de départ (x, y, sens x, sens y : le sens oriente l'arrangement des animaux vers le centre de la carte) et formats de partie.
  // Un format = des équipes ; chaque équipe est un camp (bleu, rouge, vert) et chaque case de l'équipe est un joueur ou un bot.
  multi: {
    sites: { BL: [490, 1580, 1, 1], TR: [2710, 420, -1, -1], TL: [470, 360, 1, -1], BR: [2730, 1640, -1, 1], ML: [490, 1000, 1, 1], MR: [2710, 1000, -1, -1], TM: [1700, 360, 1, -1], BM: [1700, 1640, 1, 1], CW: [700, 1000, 1, 1] },
    formats: {
      '1v1':   { nom: '1 contre 1',            equipes: [['BL'], ['TR']] },
      '2v2':   { nom: '2 contre 2',            equipes: [['BL', 'TL'], ['TR', 'BR']] },
      '3v3':   { nom: '3 contre 3',            equipes: [['BL', 'TL', 'ML'], ['TR', 'BR', 'MR']] },
      '1v1v1': { nom: '1 contre 1 contre 1',   equipes: [['CW'], ['TM'], ['BM']] } // trois départs qui se partagent la carte en tiers égaux (surface et bois) : CW = centre-ouest, TM = haut-milieu, BM = bas-milieu
    },
    camps: ['bleu', 'rouge', 'vert'],
    populationLimite: 60,   // plafond de population PAR joueur ou bot
    decalageBots: 25        // chaque bot lance sa 1re vague un peu après le précédent (secondes)
  },
  // AUGMENTATIONS (campagne) : au début de chaque mission on en choisit une parmi 3 tirées au hasard ; elle dure jusqu'à la fin de la mission
  augments: {
    // commune / rare / épique · pouvoir: true = bouton à déclencher (recharge cd en secondes) · les autres agissent tout seuls
    abeilles: { couleur: '#f2c230', rarete: 'commune', nom: 'Essaim d’abeilles', icone: '🐝', texte: 'Les coups de tes porcs-épics lâchent des abeilles : l’ennemi touché est ralenti.' },
    miel:     { couleur: '#e39a1c', rarete: 'commune', nom: 'Miel collant', icone: '🍯', texte: 'Des flaques de miel apparaissent là où ça se bat et ralentissent les ennemis.' },
    corbeau:  { couleur: '#8a93b8', rarete: 'commune', nom: 'Plumes de corbeau', icone: '🪶', texte: 'Un corbeau marque tout ennemi touché : il subit +15 % de dégâts.' },
    garde:    { couleur: '#b98550', rarete: 'commune', nom: 'Garde-manger', icone: '🥜', texte: 'Chaque ennemi tué laisse une noisette : en la ramassant, +12 bois et un petit soin.' },
    orage:    { couleur: '#7fc8ff', rarete: 'rare', nom: 'Orage du clan', icone: '⚡', texte: 'Bouton foudre : touche la carte, un éclair frappe là et blesse fort tout autour. Recharge 45 s.', pouvoir: true, cd: 45, vise: true },
    charge:   { couleur: '#ff8a3d', rarete: 'rare', nom: 'Charge sauvage', icone: '🐗', texte: 'Bouton charge : toute ton armée court +80 % plus vite pendant 5 s. Recharge 40 s.', pouvoir: true, cd: 40 },
    crue:     { couleur: '#3fa9f5', rarete: 'rare', nom: 'Crue du lac', icone: '🌊', texte: 'Bouton crue : touche la carte, une vague part de là et repousse tous les ennemis. Recharge 50 s.', pouvoir: true, cd: 50, vise: true },
    cor:      { couleur: '#ffd166', rarete: 'rare', nom: 'Cor de guerre', icone: '🎺', texte: 'Bouton cor : toute ton armée attaque 40 % plus vite pendant 8 s. Recharge 45 s.', pouvoir: true, cd: 45 },
    esprit:   { couleur: '#b072ff', rarete: 'épique', nom: 'Le Grand Esprit', icone: '👑', texte: 'Un ours spectral géant surgit pendant 20 s, d’abord après 20 s de jeu puis toutes les 3 minutes.' },
    seconde:  { couleur: '#ffe27a', rarete: 'épique', nom: 'Seconde chance', icone: '🔁', texte: 'La première fois que ton bastion ou ton héros tombe, il revient à 50 % de PV dans une onde dorée.' },
    vipere:   { couleur: '#7ee05a', rarete: 'épique', nom: 'Esprit de la vipère', icone: '🐉', texte: 'Bouton vipère : ton héros devient 15 s un grand serpent qui traverse les murs et empoisonne. Recharge 70 s.', pouvoir: true, cd: 70, requiert: 'heros' }
  },
  musique: { tempo: 72, nappe: .018, coupeGraves: 180, harpe: .075, flute: .03, tambour: 0, densite: .55, densiteCombat: .85, echo: .45 }, // nappe : accords doux qui montent et s'éteignent (pas de bourdon) ; tambour 0 = aucun // musique d'ambiance (volumes, notes par temps, écho)
  ia: {
    ouvriersCible: 8,      // nombre d'ouvriers que l'IA cherche à avoir
    premiereVague: 150,    // secondes avant la première attaque
    intervalleVague: 70,   // secondes entre deux vagues
    tailleVague: 4,        // unités minimum pour la première vague
    tailleVagueMax: 13,    // une vague ne demande jamais plus d'unités (sinon, population pleine, le bot n'attaquait plus)
    croissanceVague: 1.5,  // unités en plus à chaque nouvelle vague
    rayonDefense: 500,     // l'IA défend tout ce qui entre dans ce rayon autour de sa base
    reflexion: 0.5,        // l'IA décide toutes les X secondes
    bonusRecolte: 1,       // multiplicateur de récolte de l'IA (difficulté)
    forgeTemps: 240,       // secondes de jeu avant que le bot bâtisse sa forge
    ordreForge: ['griffes', 'haches', 'piquants', 'fourrures', 'cuirasses', 'griffes2', 'murailles', 'piquants2'] // ordre des améliorations du bot
  },
  // Réglages du bot en escarmouche (ils remplacent ceux de « ia » ci-dessus)
  // Campagne (missions 2 à 6) : force des Ronces. 1 = comme avant ; la mission 1 (tuto) n'est pas touchée
  campagne: {
    // Déblocages : unité -> numéro de la mission à partir de laquelle elle est disponible (campagne seulement)
    deblocages: { tank: 3, ratel: 5 },
    deblocageTexte: { tank: 'Libère Miel-de-Guerre (mission 2)', ratel: 'Libère le Glouton Boulimique (mission 4)' },
    // Mode RPG : on part sans armée (bastion, castors et le ratel), on bâtit son armée pendant la mission,
    // et chaque mission gagnée donne des points pour améliorer le ratel (gardés d'une mission à l'autre)
    rpg: {
      actif: true,
      compensation: 0.3,     // l'armée de départ retirée est rendue en bois (× son prix) — 0.6 → 0.3 le 20/12/2026 (bois de départ −50 %)
      pointsParMission: 1,   // points gagnés par mission réussie (une seule fois par mission)
      niveauMax: 5,          // niveau max de chaque statistique
      plafond: true,         // mission N : le ratel utilise au plus (N − 1) × pointsParMission points (rejouer une 1re mission reste un défi)
      stats: {
        vie:      { nom: 'Vie',      texte: '+20 % de PV',                     par: 0.20 },
        force:    { nom: 'Force',    texte: '+15 % de dégâts',                 par: 0.15 },
        vivacite: { nom: 'Vivacité', texte: 'lance 12 % plus vite',            par: 0.12 },
        portee:   { nom: 'Portée',   texte: '+20 de portée',                   par: 20 },
        rage:     { nom: 'Rage',     texte: '+1,5 s de rage, recharge −5 s',   duree: 1.5, recharge: 5 }
      }
    },
    pvEnnemis: 1.12,       // PV des animaux des Ronces (×)
    pvBoss: 1.15,           // PV des boss (×)
    effectifs: 0.7,        // les animaux étant plus forts, les groupes prévus des missions en ont moins (×)
    bossAllies: { pv: 0.7, degats: 0.7, taille: 0.7 }, // boss dans ton camp (Pique-Fesses, Miel-de-Guerre et le Glouton Boulimique libérés) : PV et dégâts (×) — l'écureuil reste le héros principal (−30 % le 20/12/2026)
    croissanceTroupes: 1,  // missions 3, 5 et 6 : une fois la liste de troupes prévue épuisée, chaque troupe a ce nombre d'animaux de plus que la précédente
    gloutonsEnnemis: 5,    // à partir de cette mission, les Ronces ont aussi des gloutons ensorcelés (dans les troupes qui grossissent)
    renfortsEnnemis: 1.2,  // nombre d'animaux dans chaque vague ou groupe des Ronces (×, arrondi)
    debutDur: { jusqua: 300, renforts: 1.4, sauf: [3] } /* pas de groupes renforcés en début de mission 3 (infiltration) */, // 21/12/2026 : tant que la mission a moins de `jusqua` secondes, les groupes et vagues des Ronces ont ×renforts animaux (les premières vagues étaient trop faciles)
    rythmeVagues: 0.85,    // délai avant les vagues prévues des missions (× : plus petit = attaques plus tôt)
    plusDur: { missions: [1, 2, 3, 4, 5], pv: 1.12, renforts: 1.05, vagues: 0.95 }, // en plus, pour ces missions seulement : PV des Ronces et des boss, taille des groupes, délai des vagues (×)
    // Missions où les Ronces ont un vrai bastion : elles récoltent, bâtissent, s'agrandissent et attaquent comme en escarmouche
    bot: {
      missions: [],   // (nouvelle campagne : aucun bastion ennemi, donc pas d'économie du bot)
      attaques: [],         // missions où il lance aussi ses propres attaques (en plus des sorties prévues)
      ouvriersDepart: 4,     // castors des Ronces au début
      boisDepart: 200,
      ouvriersCible: 8,      // castors voulus avec un seul bastion…
      ouvriersParBase: 5,    // … et en plus pour chaque nouveau bastion
      bonusRecolte: 1,
      expansions: 2,         // nouveaux bastions qu'il peut bâtir près d'autres bosquets
      expansionTemps: 150,   // secondes avant le premier nouveau bastion…
      expansionIntervalle: 150, // … puis entre deux
      premiereVague: 170, intervalleVague: 75, tailleVague: 4, croissanceVague: 1.5,
      forgeTemps: 200, reflexion: 0.5,
      // Réglages propres à une mission (remplacent ceux du dessus) : la 6 a déjà trois camps qui envoient des sorties
      parMission: { 3: { ouvriersDepart: 3, ouvriersCible: 5, boisDepart: 100, bonusRecolte: 0.7, premiereVague: 220, expansionTemps: 210 }, 6: { ouvriersDepart: 3, ouvriersCible: 5, expansions: 2, expansionTemps: 210, expansionIntervalle: 180, bonusRecolte: 0.8 } }
    }
  },
  difficultes: {
    facile: { nom: 'Facile', bonusRecolte: 0.7, premiereVague: 240, intervalleVague: 100, tailleVague: 2, croissanceVague: 1, ouvriersCible: 6,  reflexion: 1.0,  boisDepart: 150, forgeTemps: 400,
              desc: 'Le clan des Ronces coupe lentement son bois et attaque tard, par petits groupes.' },
    moyen:  { nom: 'Moyen',  bonusRecolte: 1.15, premiereVague: 135, intervalleVague: 65,  tailleVague: 4, croissanceVague: 2, ouvriersCible: 9,  reflexion: 0.5,  boisDepart: 250,
              desc: 'Un adversaire équilibré, qui bâtit et attaque par vagues régulières.' },
    dur:    { nom: 'Dur',    malin: true, bonusRecolte: 1.5, premiereVague: 90, intervalleVague: 55,  tailleVague: 6, croissanceVague: 3, bonusVagues: [1, 1], castorsDepart: 1, tailleVagueMax: 15, ouvriersCible: 12, ouvriersParBase: 4, expansions: 1, expansionTemps: 270, expansionIntervalle: 200, /* 21/12 : 1re vague 20 s plus tôt (écart inchangé), +1 animal aux vagues 1 et 2, meilleure économie (récolte, castors, 2e bastion) */ reflexion: 0.35, boisDepart: 400, forgeTemps: 160,

              desc: 'Il récolte bien plus vite et frappe tôt. Il attaque en groupe, adapte son armée à la tienne, recule quand il perd et revient défendre sa base.' }
  },
  // Boss de la campagne (et le héros du Lac) : animal de base, PV, multiplicateur de dégâts, taille à l'écran
  boss: {
    // --- Nouvelle campagne (histoire.md) ---  libre : à 0 PV il n'est pas tué mais libéré, et rejoint le Lac
    //  skin : dessin simple propre à la créature · fixe : ne bouge pas · passif : n'attaque pas
    machefer:    { nom: 'Le Glouton Boulimique',    titre: 'gardien de la Pierre-Levée', type: 'ratel',  pv: 1500, degats: 1.5,  echelle: 1.35, libre: true, skin: 'machefer',
                   desc: 'Un glouton ensorcelé, féroce et rapide. Fais-le tomber : il sera libéré.' },
    piqueCendre: { nom: 'Pique-Fesses', titre: 'héros du Lac',              type: 'tank',   pv: 1500, degats: 1.2,  echelle: 1.05, skin: 'herisson',
                   desc: 'Le vieux hérisson, héros du clan du Lac. S’il tombe, la mission est perdue.' },
    ecailleNoire:{ nom: 'Mamie Venin', titre: 'la vipère exilée',         type: 'soldat', pv: 3000, degats: 2.0,  echelle: 1.6,  skin: 'vipere', poison: true, libre: true,
                   desc: 'Une vipère rapide et rancunière. Sa morsure empoisonne. Elle se soigne tant qu’un cœur de ronces tient, et disparaît parfois dans les ronces.' },
    gueuleDeVase:{ nom: 'Prince Pustule', titre: 'gardien du marais',       type: 'tireur', pv: 2200, degats: 1.8,  echelle: 1.7,  skin: 'crapaud', flaque: true,
                   desc: 'Un crapaud géant, fidèle à la vipère. Il crache un venin qui laisse des flaques toxiques.' },
    mereRonce:   { nom: 'La Mère-Ronce', titre: 'racine de la malédiction', type: 'tank',   pv: 2000, /* 3500 → 2000 (23/12/2026) */ degats: 0,    echelle: 2.3,  skin: 'roncier', fixe: true, passif: true,
                   desc: 'Un roncier géant. Tant qu’une de ses racines tient, elle ne subit aucun dégât.' },
    racine:      { nom: 'Racine',      titre: 'racine de la Mère-Ronce',   type: 'tank',   pv: 750,  degats: 0,    echelle: 1.3,  skin: 'racine', fixe: true, passif: true,
                   desc: 'Une racine maudite. Détruis-la pour affaiblir la Mère-Ronce.' },
    coeurRonce:  { nom: 'Cœur de ronces', titre: 'protège Mamie Venin',  type: 'tank',   pv: 900,  degats: 0,    echelle: 1.5,  skin: 'coeur', fixe: true, passif: true,
                   desc: 'Il soigne Mamie Venin tant qu’il bat. Brise-le.' },
    // --- Miel-de-Guerre (ancien boss, repris dans la nouvelle campagne) ---
    grondebois:  { nom: 'Miel-de-Guerre',  titre: 'chef de guerre des Ronces', type: 'tank',   pv: 1700, degats: 1.64, echelle: 1.2, libre: true, skin: 'grondebois', // échelle 1.5 → 1.2 (−20 %) le 20/12/2026
                   desc: 'Un ours colossal, ensorcelé par les ronces. Ses coups font 50 % de dégâts en plus. Fais-le tomber : il sera libéré.' }
  },
  // Déplacements naturels : départ et arrêt en douceur, demi-tour animé, pas calés sur la vitesse, petites différences entre animaux
  // Demi-tour : retournement éclair avec un petit bond et un nuage de poussière (boucle > 0 : petite boucle vers l'avant de l'écran ; visuel seulement)
  mouvement: { demiTour: .12, boucle: 0, plongee: 0, saut: .12, poussiere: 5, foulee: { defaut: 4.5, ouvrier: 3.6, tank: 4.2, heros: 3.8 } },
  arretAttaque: 0.35,    // secondes pendant lesquelles un animal reste sur place après chaque attaque (0 = jamais)
  apparence: { batimentsDetailles: true, imagesPas: 12, tailleAnimaux: 1.25, contour: { epaisseur: 1.8, couleur: 'rgba(14,10,6,.8)', lumiere: .45 },
    troisQuarts: { fond: [-6, -12], dos: 5, lumiereDos: .2 }, // animaux vus un peu d'en haut (pattes du fond plus haut, dos visible) ; null = de profil
    relief: { collines: 34, hauteur: 110, force: 2, lumiere: .32, ombre: .45 }, // fausse 3D : collines du sol (visuel seulement) // imagesPas : images de l'animation de marche
    // Animation quand un animal attaque : durée (s) et force du mouvement (1 = normal, 0 = aucun)
    // lynx : bond en avant · ours : se cabre puis frappe · castor : coup de dents · porc-épic : recule en hérissant ses piquants
    attaque: { duree: 0.35, force: 1, recul: 3.5, impact: .42, bascule: .14, poils: 6 } }, // recul : l'animal touché est poussé de quelques pixels ; impact : moment du coup dans l'animation (0 à 1) ; bascule : l'animal touché part en arrière ; poils : touffes arrachées
  brouillard: { cellule: 25, opaciteExplore: 95, opaciteInconnu: 215 }, // opacités sur 255 : zone déjà vue, zone jamais vue
  couleurs: {
    bleu: '#4f7fc4', bleuFonce: '#243b63', rouge: '#b23a30', rougeFonce: '#5c1d18',
    vert: '#4d9a4e', vertFonce: '#1f4a24', // 3e camp (1 contre 1 contre 1)
    bois: '#c9a45c', herbe: '#556239', eau: '#35596a', roche: '#7d7870', brouillard: [14, 15, 11]
  }
};

const L = CONFIG.carte.largeur, H = CONFIG.carte.hauteur;
const BX0 = CONFIG.carte.marge.x, BY0 = CONFIG.carte.marge.y, BX1 = L - BX0, BY1 = H - BY0; // zone jouable : [BX0, BX1] x [BY0, BY1] (le centre et la symétrie ne bougent pas)
const miroir = (x, y) => ({ x: L - x, y: H - y }); // la carte est symétrique

// ---------------------------------------------------------------------
// CARTES — une carte par mode de jeu
//   obstacles : rochers et étangs { x, y, r, etang } · gisements : bosquets [x, y, bois]
// ---------------------------------------------------------------------
// Symétrie centrale : on décrit une moitié de carte, l'autre moitié en est le miroir (comme la Clairière)
const symObstacles = moitie => [...moitie, ...moitie.map(o => ({ ...o, ...miroir(o.x, o.y) }))];
const symBosquets = moitie => moitie.flatMap(([x, y, q]) => { const m = miroir(x, y); return [[x, y, q], [m.x, m.y, q]]; });
const CARTES = {
  // Escarmouche : la clairière symétrique (chaque moitié est le miroir de l'autre)
  clairiere: (() => {
    // « Le Grand Gué » : une rivière de mares coupe la carte en travers (perpendiculaire à l'axe entre les deux bases) ; on la franchit par le large centre et par deux gués
    const riv = (t, r) => ({ x: Math.round(L / 2 + .475 * t), y: Math.round(H / 2 + .88 * t), r, etang: true });
    const moitie = [
      riv(340, 100), riv(480, 95), riv(880, 100), riv(1000, 95), riv(1100, 90),   // rivière (l'autre moitié est le miroir)
      { x: 900, y: 1300, r: 90 }, { x: 600, y: 1000, r: 70 }, { x: 1250, y: 1560, r: 80 }, { x: 1000, y: 430, r: 90 }, { x: 1500, y: 1300, r: 60 }
    ];
    const bosquets = [
      [170, 1480, 1200], [290, 1450, 1200], [410, 1470, 1200], // près des bases
      [500, 640, 1200], [560, 600, 1200]                       // sur les côtés
    ];
    return {
      nom: 'La Clairière du Gué', escarmouche: true, resume: 'Une rivière de mares coupe la carte : on passe par le large centre ou par deux gués. Un seul clan ennemi (deux en coop).',
      obstacles: [...moitie, ...moitie.map(o => ({ ...o, ...miroir(o.x, o.y) }))],
      gisements: [...bosquets.flatMap(([x, y, q]) => { const m = miroir(x, y); return [[x, y, q], [m.x, m.y, q]]; }), [L / 2, H / 2, 2500]]
    };
  })(),
  // Escarmouche : la forêt sombre, deux clans ennemis (en haut à droite et en bas à droite). Des rochers et des marais forment quelques passages, sans labyrinthe
  foret_sombre: {
    nom: 'La Forêt Sombre', escarmouche: true, deuxOrdis: true, resume: 'Forêt dense et symétrique : quatre massifs de rochers, un grand massif central et des marais ne laissent que des couloirs. Un clan ennemi en solo (deux en coop). En solo, les coins en haut à gauche et en bas à droite sont des sites libres à occuper.',
    obstacles: symObstacles([
      { x: 900, y: 600, r: 150 }, { x: 1060, y: 500, r: 115 }, { x: 760, y: 740, r: 120 }, { x: 1010, y: 770, r: 100 }, { x: 860, y: 450, r: 95 },   // massif nord-ouest (et son miroir au sud-est)
      { x: 2350, y: 650, r: 130 }, { x: 2190, y: 520, r: 110 }, { x: 2480, y: 820, r: 110 },                                                       // massif nord-est (et son miroir au sud-ouest)
      { x: 1700, y: 1000, r: 150 }, { x: 1830, y: 900, r: 115 }, { x: 1760, y: 1140, r: 105 },                                                      // grand massif central
      { x: 1250, y: 1720, r: 120, etang: true }, { x: 1440, y: 1840, r: 90, etang: true }, { x: 2000, y: 1750, r: 110, etang: true },                 // marais
      { x: 520, y: 1020, r: 110, etang: true }, { x: 450, y: 1170, r: 85, etang: true }, { x: 1300, y: 1250, r: 80 }, { x: 3000, y: 960, r: 80 }
    ]),
    gisements: [
      ...symBosquets([[170, 1480, 1200], [290, 1450, 1200], [410, 1470, 1200]]),                 // ta base (bas gauche) et celle du clan du nord (haut droite)
      ...symBosquets([[2960, 1400, 1200], [2840, 1420, 1200], [2720, 1410, 1200]]),              // clan du sud (bas droite) et le site libre en haut à gauche
      ...symBosquets([[560, 820, 1200], [1100, 1300, 1200], [1500, 1550, 1200]])
    ]
  },
  // Escarmouche : la forêt fleurie, deux clans ennemis. Un lac au centre à contourner, quelques rochers forment des passes
  foret_fleurie: {
    nom: 'La Forêt Fleurie', escarmouche: true, deuxOrdis: true, resume: 'Prairie fleurie symétrique, coupée par un immense lac en diagonale et parsemée de mares : on contourne par le nord ou par le sud. Relief : 3 collines (vision +40 %) et 2 plateaux (vision +30 %) ; plateaux : portée +20 %, accessibles seulement par leurs rampes ; collines : vitesse −20 %. Un clan ennemi en solo (deux en coop). En solo, les coins en haut à gauche et en bas à droite sont des sites libres à occuper.',
    obstacles: [{ x: 1600, y: 1000, r: 250, etang: true }, ...symObstacles([
      { x: 1330, y: 800, r: 170, etang: true }, { x: 1120, y: 620, r: 110, etang: true },                                                        // le grand lac (et son miroir)
      { x: 700, y: 1000, r: 75 }, { x: 800, y: 1110, r: 65 }, { x: 1450, y: 330, r: 80 }, { x: 1580, y: 250, r: 60 }, { x: 850, y: 1650, r: 70 },  // rochers en passes
      { x: 1000, y: 1500, r: 55, etang: true }, { x: 520, y: 700, r: 50, etang: true }, { x: 640, y: 1360, r: 45, etang: true }, { x: 1250, y: 1380, r: 50, etang: true }, // mares
      { x: 2900, y: 880, r: 60 }
    ])],
    gisements: [
      ...symBosquets([[170, 1480, 1200], [290, 1450, 1200], [410, 1470, 1200]]),
      ...symBosquets([[2960, 1400, 1200], [2840, 1420, 1200], [2720, 1410, 1200]]),
      ...symBosquets([[560, 900, 1200], [1100, 1200, 1200], [1450, 520, 1200], [2500, 1750, 1200]])
    ]
  },
  // Escarmouche : la forêt brûlée (21/12/2026). Un incendie a ravagé la forêt : cendres, troncs calcinés, braises qui fument encore.
  // Deux crêtes de basalte par moitié ne laissent que des passages étroits ; une colline calcinée au centre, deux plateaux et deux buttes. Les bosquets sont les derniers îlots verts.
  foret_brulee: {
    nom: 'La Forêt Brûlée', escarmouche: true, deuxOrdis: true, resume: 'Une forêt ravagée par le feu : les derniers îlots d’arbres verts sont précieux. Des crêtes de basalte ne laissent que des passages étroits ; au centre, une colline calcinée cernée de rochers. Relief : 3 collines (vision +40 %) et 2 plateaux à rampes (vision +30 %, portée +20 %). Les bosquets du centre brûlent encore pendant 3 min 30 ; les cendres brûlantes au nord et au sud du centre blessent.',
    obstacles: symObstacles([
      { x: 1110, y: 250, r: 62 }, { x: 1160, y: 380, r: 72 },                               // crête nord-ouest… (passage étroit)
      { x: 1230, y: 690, r: 78 }, { x: 1270, y: 830, r: 66 },                               // …puis la suite de la crête
      { x: 660, y: 1330, r: 70 }, { x: 820, y: 1385, r: 74 },                               // crête sud-ouest… (passage étroit)
      { x: 1085, y: 1455, r: 74 }, { x: 1200, y: 1510, r: 60 },                             // …puis la suite
      { x: 1360, y: 830, r: 85 }, { x: 1355, y: 1190, r: 80 },                              // anneau de rochers autour de la colline centrale (ouest)
      { x: 1000, y: 1720, r: 58, etang: true }                                              // mare de cendres
    ]),
    reliefs: [{ type: 'colline', x: 1600, y: 1000, r: 170 },
      { type: 'colline', x: 980, y: 1120, r: 110 }, { type: 'colline', x: 2220, y: 880, r: 110 },
      { type: 'plateau', x: 830, y: 560, r: 150 }, { type: 'plateau', x: 2370, y: 1440, r: 150 }],
    enFeu: { x: 1600, y: 1000, r: 450, duree: 210 },                       // les bosquets du centre brûlent encore au début : on ne peut les couper qu'une fois le feu éteint (3 min 30)
    chaudes: [{ x: 1600, y: 690, r: 85 }, { x: 1600, y: 1310, r: 85 }],    // cendres brûlantes aux entrées nord et sud du centre : elles blessent les animaux au sol qui y restent
    bosquetsFixes: true, // placés à la main (calcul d'équilibre : chaque départ a sa part de bois), pas d'ajout automatique
    gisements: [
      [170, 1480, 1200], [290, 1450, 1200], [410, 1470, 1200], [2960, 1400, 1200], [2840, 1420, 1200], [2720, 1410, 1200],
      [3030, 520, 1200], [2910, 550, 1200], [2790, 530, 1200], [240, 600, 1200], [360, 580, 1200], [480, 590, 1200],
      [1050, 1600, 1200], [2150, 400, 1200], [1100, 1300, 1200], [2100, 700, 1200], [1200, 550, 1200], [2000, 1450, 1200],
      [1200, 1750, 1200], [2000, 250, 1200], [1250, 250, 1200], [1950, 1750, 1200], [1350, 1350, 1200], [1850, 650, 1200],
      [1400, 650, 1200], [1800, 1350, 1200], [1500, 1200, 1200], [1700, 800, 1200], [450, 1250, 1200], [2750, 750, 1200],
      [550, 250, 1200], [2650, 1750, 1200], [600, 1700, 1200], [2600, 300, 1200], [800, 250, 1200], [2400, 1750, 1200],
      [850, 1700, 1200], [2350, 300, 1200], [500, 800, 1200], [2700, 1200, 1200], [1000, 350, 1200], [2200, 1650, 1200]
    ]
  },
  // Mission 1 : une chaîne d'étangs coupe la lande en diagonale ; trois gués mènent au nord-est
  marais: {
    nom: 'Le Marais de l’Exil',
    obstacles: [
      { x: 820, y: 380, r: 115, etang: true }, { x: 1180, y: 640, r: 105, etang: true }, { x: 1520, y: 930, r: 135, etang: true },
      { x: 1880, y: 1180, r: 115, etang: true }, { x: 2280, y: 1400, r: 125, etang: true }, { x: 2700, y: 1640, r: 110, etang: true },
      { x: 3080, y: 1880, r: 90, etang: true },
      { x: 420, y: 760, r: 85 }, { x: 760, y: 1180, r: 70 }, { x: 1000, y: 1520, r: 65 }, { x: 1320, y: 1780, r: 75, etang: true },
      { x: 1650, y: 1500, r: 80 }, { x: 1600, y: 360, r: 70 }, { x: 2150, y: 640, r: 90 }, { x: 2450, y: 950, r: 75 },
      { x: 2890, y: 1050, r: 80 }, { x: 2300, y: 260, r: 70 }, { x: 3000, y: 700, r: 55 }
    ],
    gisements: [
      [170, 1480, 1200], [290, 1450, 1200], [410, 1470, 1200],   // près du bastion
      [520, 1150, 1600], [1150, 1250, 1800], [1900, 1700, 1600], // côté du Lac
      [1300, 300, 1800], [1950, 900, 2000],                      // près des gués
      [2600, 650, 1500], [2850, 1300, 1500], [2550, 200, 1200]   // côté des Ronces
    ]
  },
  // Mission 2 : le grand lac au centre ; les Ronces arrivent par le nord ou par l'est,
  // et deux passages entre les rochers mènent au bastion
  lac: {
    nom: 'Les Rives du Grand Lac',
    obstacles: [
      { x: 1650, y: 980, r: 270, etang: true }, { x: 2050, y: 1350, r: 150, etang: true }, { x: 1300, y: 640, r: 140, etang: true },
      { x: 2250, y: 700, r: 110, etang: true },
      { x: 850, y: 1050, r: 95 }, { x: 1000, y: 1300, r: 80 }, { x: 1150, y: 1600, r: 85 },  // rochers : passage nord du bastion
      { x: 1250, y: 1880, r: 60 }, { x: 700, y: 800, r: 70 }, { x: 1000, y: 232, r: 90 },
      { x: 2600, y: 1100, r: 80 }, { x: 2700, y: 1600, r: 95 }, { x: 2300, y: 1785, r: 70, etang: true },
      { x: 2800, y: 300, r: 90 }, { x: 400, y: 450, r: 80, etang: true }, { x: 2050, y: 250, r: 65 }
    ],
    gisements: [
      [170, 1480, 1200], [290, 1450, 1200], [410, 1470, 1200],   // près du bastion
      [450, 1000, 1600], [800, 1850, 1600],                      // à l'abri derrière les rochers
      [1250, 1150, 2000], [1750, 1500, 1800],                    // sur les rives, plus exposés
      [1600, 300, 1500], [2650, 1950, 1500]
    ]
  },
  // Mission 3 : le camp des Ronces derrière une muraille de rochers, percée de deux trouées (ouest et sud)
  ronces: {
    nom: 'La Muraille des Ronces',
    obstacles: [
      { x: 2160, y: 210, r: 70 }, { x: 2180, y: 300, r: 85 }, { x: 2230, y: 820, r: 110 },   // muraille
      { x: 2420, y: 960, r: 95 }, { x: 2600, y: 1030, r: 90 }, { x: 3080, y: 1080, r: 110 },
      { x: 1000, y: 1200, r: 120, etang: true }, { x: 1500, y: 800, r: 140, etang: true }, { x: 1700, y: 1500, r: 100, etang: true },
      { x: 600, y: 400, r: 90, etang: true }, { x: 700, y: 800, r: 80 }, { x: 1250, y: 1700, r: 70 }, { x: 1900, y: 1150, r: 80 },
      { x: 1300, y: 250, r: 80 }, { x: 2300, y: 1650, r: 90 }
    ],
    gisements: [
      [170, 1480, 1200], [290, 1450, 1200], [410, 1470, 1200],
      [500, 1150, 1600], [1350, 1300, 1800], [1850, 600, 1800], [1700, 1850, 1500],
      [2500, 1400, 1500], [2900, 1450, 1500], [900, 300, 1500],
      [3100, 420, 3000]   // dans le camp des Ronces
    ]
  },
  // Mission 4 : le chemin du héros, par le Gué des Saules (entre deux étangs) et la Pierre-Levée
  coeur: {
    nom: 'Le Chemin de la Pierre-Levée',
    obstacles: [
      { x: 1350, y: 900, r: 150, etang: true }, { x: 1560, y: 1420, r: 150, etang: true },   // le gué
      { x: 2150, y: 600, r: 90 }, { x: 2450, y: 1050, r: 90 },                               // la Pierre-Levée
      { x: 700, y: 1000, r: 90, etang: true }, { x: 900, y: 1600, r: 70 }, { x: 1000, y: 500, r: 100 },
      { x: 2000, y: 1750, r: 80 }, { x: 1700, y: 250, r: 70, etang: true }, { x: 2600, y: 1600, r: 100, etang: true },
      { x: 2890, y: 1700, r: 80 }, { x: 1850, y: 1250, r: 70 }, { x: 3050, y: 900, r: 90 }, { x: 2300, y: 250, r: 80 }
    ],
    gisements: [
      [170, 1480, 1200], [290, 1450, 1200], [410, 1470, 1200],
      [600, 1250, 1600], [1100, 1400, 1600], [800, 500, 1500], [1700, 900, 1800], [2100, 1300, 1500], [2450, 1450, 1500],
      [3090, 400, 3000]   // dans le camp des Ronces
    ]
  },
  // Mission 6 : la citadelle au nord, derrière une muraille de rochers à trois passages
  citadelle: {
    nom: 'La Citadelle des Épines',
    obstacles: [
      { x: 1120, y: 480, r: 100 }, { x: 1250, y: 760, r: 95 }, { x: 1500, y: 880, r: 90 },     // muraille, côté ouest
      { x: 1900, y: 880, r: 90 }, { x: 2150, y: 760, r: 95 }, { x: 2280, y: 480, r: 100 },     // muraille, côté est
      { x: 1075, y: 215, r: 75 }, { x: 2325, y: 215, r: 75 },   // bouts de la muraille, collés au bord (recadrage du 21/12 : le passage garde sa largeur)
      { x: 700, y: 900, r: 90, etang: true }, { x: 1100, y: 1350, r: 110, etang: true }, { x: 1800, y: 1300, r: 100 },
      { x: 2500, y: 1100, r: 120, etang: true }, { x: 2880, y: 700, r: 90 }, { x: 2700, y: 1700, r: 80 }, { x: 400, y: 400, r: 90, etang: true }, { x: 1500, y: 1750, r: 70 }
    ],
    gisements: [
      [170, 1480, 1200], [290, 1450, 1200], [410, 1470, 1200],
      [600, 1250, 1600], [1000, 1700, 1600], [1450, 1150, 1800], [2150, 1400, 1600], [800, 600, 1500], [2700, 400, 1500], [2900, 1400, 1500],
      [1580, 400, 3000]   // dans la citadelle
    ]
  }
};
// Bois des bosquets : toutes les cartes × CONFIG.boisBosquets (on ignore les entrées vides)
for (const C of Object.values(CARTES)) C.gisements = C.gisements.filter(Array.isArray).map(([x, y, q]) => [x, y, Math.round(q * CONFIG.boisBosquets)]);

// Escarmouche : tous les bosquets donnent la même quantité de bois, et il y en a plus (campagne inchangée)
for (const [cle, C] of Object.entries(CARTES)) {
  if (!C.escarmouche) continue;
  C.gisements = C.gisements.map(([x, y]) => [x, y, CONFIG.boisParBosquet]);
  if (C.bosquetsFixes) continue;
  // Sites de départ du milieu (3 contre 3) : on dégage les rochers/mares gênants (par paires, la carte reste symétrique) et on ajoute 3 bosquets par site
  const zoneML = [[300, 1000, 130], [560, 1060, 90], [220, 900, 60], [330, 900, 60], [450, 940, 60], [570, 940, 60]];
  const gene = (x, y, r) => zoneML.some(([zx, zy, m]) => Math.hypot(x - zx, y - zy) < r + m || Math.hypot(x - (L - zx), y - (H - zy)) < r + m);
  C.obstacles = C.obstacles.filter(o => !gene(o.x, o.y, o.r));
  C.gisements = C.gisements.filter(([x, y]) => !gene(x, y, 60));
  for (const [x, y] of [[190, 1190], [310, 1215], [430, 1195]]) {
    const m = miroir(x, y);
    if (C.obstacles.some(o => Math.hypot(o.x - x, o.y - y) < o.r + 50)) continue;
    C.gisements.push([x, y, CONFIG.boisParBosquet], [m.x, m.y, CONFIG.boisParBosquet]);
  }
  // 1 contre 1 contre 1 : sites haut-milieu et bas-milieu (miroirs l'un de l'autre) : on dégage les rochers/mares autour, puis on met autant de bois que près du site de gauche
  {
    const zonesM = [[1700, 360, 340], [1700, 1640, 340], [700, 1000, 230], [2500, 1000, 230]], libre = (x, y, r) => !zonesM.some(([zx, zy, mg]) => Math.hypot(x - zx, y - zy) < r + mg);
    C.obstacles = C.obstacles.filter(o => libre(o.x, o.y, o.r));
    C.gisements = C.gisements.filter(([x, y]) => libre(x, y, 60));
    const proche = (x, y) => C.gisements.filter(([gx, gy]) => Math.hypot(gx - x, gy - y) < 700).length, cible = proche(700, 1000);
    for (let a = 0; a < 300 && proche(1700, 360) < Math.min(cible, 10); a++) {
      const ang = a * 2.4, r = 300 + (a % 9) * 45, x = Math.round(1700 + Math.cos(ang) * r), y = Math.round(360 + Math.sin(ang) * r), m = miroir(x, y);
      if (y < 160 || y > H - 160 || x < 160 || x > L - 160) continue;
      if (C.obstacles.some(o => Math.hypot(o.x - x, o.y - y) < o.r + 70 || Math.hypot(o.x - m.x, o.y - m.y) < o.r + 70)) continue;
      if (C.gisements.some(([gx, gy]) => Math.hypot(gx - x, gy - y) < 230 || Math.hypot(gx - m.x, gy - m.y) < 230)) continue;
      C.gisements.push([x, y, CONFIG.boisParBosquet], [Math.round(m.x), Math.round(m.y), CONFIG.boisParBosquet]);
    }
  }
  // 2 contre 2 / 3 contre 3 : le site du haut (et son miroir) doit avoir autant de bois à portée que les autres (7 bosquets mini à 700 px)
  for (const [sx, sy] of [[300, 360]]) {
    const proche = (x, y) => C.gisements.filter(([gx, gy]) => Math.hypot(gx - x, gy - y) < 700).length;
    for (let a = 0; a < 40 && proche(sx, sy) < 7; a++) {
      const ang = a * 2.4, r = 380 + (a % 4) * 60, x = Math.round(sx + Math.cos(ang) * r), y = Math.round(sy + Math.sin(ang) * r), m = miroir(x, y);
      if (x < 160 || y < 160 || x > L - 160 || y > H - 160) continue;
      if (C.obstacles.some(o => Math.hypot(o.x - x, o.y - y) < o.r + 70 || Math.hypot(o.x - m.x, o.y - m.y) < o.r + 70)) continue;
      if (C.gisements.some(([gx, gy]) => Math.hypot(gx - x, gy - y) < 230 || Math.hypot(gx - m.x, gy - m.y) < 230)) continue;
      C.gisements.push([x, y, CONFIG.boisParBosquet], [Math.round(m.x), Math.round(m.y), CONFIG.boisParBosquet]);
    }
  }
  let g = 7001 + cle.length * 131; const h = () => (g = (g * 16807) % 2147483647) / 2147483647;
  const bases = [[370, 1700], [2830, 300], [2830, 1640], [370, 360], [370, 1000], [2830, 1000], [1700, 360], [1700, 1640], [700, 1000], [2500, 1000]], sym = true; // (300, 360) : le site libre, miroir de la 2e base ennemie
  const ok = (x, y) => x > 160 && x < L - 160 && y > 160 && y < H - 160 && bases.every(([bx, by]) => Math.hypot(bx - x, by - y) > 450)
    && !C.obstacles.some(o => Math.hypot(o.x - x, o.y - y) < o.r + 70) && !C.gisements.some(([gx, gy]) => Math.hypot(gx - x, gy - y) < 230);
  const aAjouter = Math.round(C.gisements.length * CONFIG.bosquetsEnPlus);
  for (let n = 0, essais = 0; n < aAjouter && essais < 3000; essais++) {
    const x = Math.round(160 + h() * (L - 320)), y = Math.round(160 + h() * (H - 320));
    const m = miroir(x, y), mx = Math.round(m.x), my = Math.round(m.y);
    if (!ok(x, y) || Math.hypot(mx - x, my - y) < 230) continue;
    C.gisements.push([x, y, CONFIG.boisParBosquet]);
    if (!ok(mx, my)) { C.gisements.pop(); continue; }
    C.gisements.push([mx, my, CONFIG.boisParBosquet]); n += 2; // les bosquets ajoutés vont toujours par deux (symétrie centrale)
  }
}

// Relief de la forêt fleurie (21/12/2026) : 2 collines et 2 plateaux en symétrie centrale, et 1 colline de plus au sud-est (à la place d'une petite mare).
{
  const C = CARTES.foret_fleurie, paire = (type, x, y, r) => { const m = miroir(x, y); return [{ type, x, y, r }, { type, x: m.x, y: m.y, r }]; };
  C.obstacles = C.obstacles.filter(o => !(o.etang && o.r === 110 && o.x === 2080 && o.y === 1380)); // la mare du sud-est devient une colline (celle du nord-ouest est restée)
  C.reliefs = [{ type: 'colline', x: 2080, y: 1380, r: 120 }, ...paire('colline', 1200, 1200, 150), ...paire('plateau', 700, 520, 170)]; // la 3e colline (sud-est) n'a pas de jumelle : carte asymétrique voulue par Ludo
      // passerelles : le bout de chaque rampe (zone ronde) doit rester dégagé, sans bosquet ni autre obstacle
      C.passerelles = C.reliefs.filter(z => z.type === 'plateau').flatMap(z => [-1, 1].map(s => ({ x: z.x + s * (z.r + 30), y: z.y + 25, r: 105 })));
      C.gisements = C.gisements.filter(([gx, gy]) => !C.reliefs.some(z => Math.hypot(z.x - gx, z.y - gy) < z.r + 45) && !C.passerelles.some(p => Math.hypot(p.x - gx, p.y - gy) < p.r + 45)); // aucun bosquet sur les collines, plateaux et passerelles
      { const mir = ([gx, gy]) => { const m = miroir(gx, gy); return C.gisements.some(q => Math.abs(q[0] - m.x) < 3 && Math.abs(q[1] - m.y) < 3); }; C.gisements = C.gisements.filter(g => mir(g)); } // garde la symétrie : si un bosquet est retiré, son jumeau aussi
      C.obstacles = C.obstacles.filter(o => !C.passerelles.some(p => Math.hypot(p.x - o.x, p.y - o.y) < p.r + o.r + 10)); // et aucun lac ni rocher sur une passerelle
}

// Relief de la forêt brûlée : passerelles au bout des rampes, aucun bosquet ni rocher dessus, ni sur les collines (symétrie gardée)
{
  const C = CARTES.foret_brulee;
  C.passerelles = C.reliefs.filter(z => z.type === 'plateau').flatMap(z => [-1, 1].map(s => ({ x: z.x + s * (z.r + 30), y: z.y + 25, r: 105 })));
  const surRelief = (x, y, m) => C.reliefs.some(z => Math.hypot(z.x - x, z.y - y) < z.r + m) || C.passerelles.some(p => Math.hypot(p.x - x, p.y - y) < p.r + m);
  C.gisements = C.gisements.filter(([x, y]) => { const mm = miroir(x, y); return !surRelief(x, y, 45) && !surRelief(mm.x, mm.y, 45); });
  C.obstacles = C.obstacles.filter(o => !C.passerelles.some(p => Math.hypot(p.x - o.x, p.y - o.y) < p.r + o.r + 10) && !C.reliefs.some(z => Math.hypot(z.x - o.x, z.y - o.y) < z.r + o.r * .5));
}

// 1 contre 1 contre 1 : équité du bois entre les trois départs (gauche, haut-milieu, bas-milieu), une fois tous les bosquets posés
for (const C of Object.values(CARTES)) {
  if (!C.escarmouche || C.bosquetsFixes) continue;
  const proche = (x, y) => C.gisements.filter(([gx, gy]) => Math.hypot(gx - x, gy - y) < 700).length, dML = g => Math.hypot(g[0] - 300, g[1] - 1000);
  for (let a = 0; a < 600 && proche(1700, 360) < proche(700, 1000) - 1 && proche(1700, 360) < 15; a++) { // le haut-milieu (et son miroir, le bas-milieu) en reçoit un peu plus si possible
    const ang = a * 2.4, r = 330 + (a % 7) * 50, x = Math.round(1700 + Math.cos(ang) * r), y = Math.round(360 + Math.sin(ang) * r), m = miroir(x, y);
    if (y < 160 || x < 160 || x > L - 160) continue;
    if (C.obstacles.some(o => Math.hypot(o.x - x, o.y - y) < o.r + 70 || Math.hypot(o.x - m.x, o.y - m.y) < o.r + 70) || (C.reliefs || []).concat(C.passerelles || []).some(z => Math.hypot(z.x - x, z.y - y) < z.r + 45 || Math.hypot(z.x - m.x, z.y - m.y) < z.r + 45)) continue; // pas de bosquet sur le relief ni sur les passerelles
    if (C.gisements.some(([gx, gy]) => Math.hypot(gx - x, gy - y) < 230 || Math.hypot(gx - m.x, gy - m.y) < 230)) continue;
    C.gisements.push([x, y, CONFIG.boisParBosquet], [Math.round(m.x), Math.round(m.y), CONFIG.boisParBosquet]);
  }
  const dCW = g => Math.hypot(g[0] - 700, g[1] - 1000), dML2 = g => Math.hypot(g[0] - 300, g[1] - 1000);
  const autres = [[1700, 360], [1700, 1640], [300, 1000], [300, 1700], [300, 360], [2900, 300], [2900, 1640], [2900, 1000]];
  while (proche(700, 1000) > proche(1700, 360) + 2) { // le centre-ouest a trop de bois : on retire (par paires) ceux qui ne servent QUE lui
    const g = C.gisements.filter(q => dCW(q) < 700 && dCW(q) > 300 && autres.every(([x, y]) => Math.hypot(q[0] - x, q[1] - y) > 700)).sort((p, q) => dCW(q) - dCW(p))[0]; if (!g) break;
    const m = miroir(g[0], g[1]);
    C.gisements = C.gisements.filter(q => q !== g && !(Math.abs(q[0] - m.x) < 2 && Math.abs(q[1] - m.y) < 2));
  }
  for (let a = 0; a < 300 && proche(300, 1700) < 7; a++) { // le bas-gauche (et son miroir) garde au moins 7 bosquets à portée
    const ang = a * 2.4, r = 330 + (a % 7) * 50, x = Math.round(300 + Math.cos(ang) * r), y = Math.round(1700 + Math.sin(ang) * r), m = miroir(x, y);
    if (y > H - 160 || x < 160 || dML([x, y]) < 330) continue;
    if (C.obstacles.some(o => Math.hypot(o.x - x, o.y - y) < o.r + 70 || Math.hypot(o.x - m.x, o.y - m.y) < o.r + 70) || (C.reliefs || []).concat(C.passerelles || []).some(z => Math.hypot(z.x - x, z.y - y) < z.r + 45 || Math.hypot(z.x - m.x, z.y - m.y) < z.r + 45)) continue; // pas de bosquet sur le relief ni sur les passerelles
    if (C.gisements.some(([gx, gy]) => Math.hypot(gx - x, gy - y) < 230 || Math.hypot(gx - m.x, gy - m.y) < 230)) continue;
    C.gisements.push([x, y, CONFIG.boisParBosquet], [Math.round(m.x), Math.round(m.y), CONFIG.boisParBosquet]);
  }
}

// ---------------------------------------------------------------------
// AMBIANCES — l'allure de chaque carte (purement visuel : sol, chemins, petits décors)
//   herbe : couleur du sol · taches : grandes zones de couleur · eau / roche : couleurs
//   chemins : sentiers de terre [[x, y], …] · deco : nombre de chaque petit décor (dessiné une fois en image)
// ---------------------------------------------------------------------
const AMBIANCES = {
  clairiere: { herbe: '#556239', eau: '#35596a', roche: ['#7d7870', '#928d84'], rive: '#3e3829',
    taches: { couleurs: ['rgba(110,120,60,.18)', 'rgba(40,50,25,.16)'], nombre: 26 },
    chemins: [[[490, 1580], [800, 1500], [1250, 1300], [1600, 1000], [1950, 700], [2400, 500], [2710, 420]]],
    deco: { fleurs: 70, buisson: 30, pierres: 30, fougere: 25, champi: 10 } },
  foret_sombre: { herbe: '#2f3d2a', eau: '#243f4a', roche: ['#5d5a55', '#74716a'], rive: '#201d16',
    taches: { couleurs: ['rgba(15,25,12,.3)', 'rgba(60,80,45,.18)', 'rgba(40,30,20,.2)'], nombre: 36 },
    chemins: [[[490, 1580], [800, 1500], [1250, 1250], [1700, 1000], [2200, 700], [2710, 420]], [[490, 1580], [900, 1750], [1500, 1750], [2200, 1650], [2730, 1640]]],
    deco: { fougere: 90, champi: 40, souche: 26, mousse: 30, arbreMort: 12, pierres: 25 } },
  foret_fleurie: { herbe: '#6a8a45', eau: '#3d6f80', roche: ['#8a8578', '#a19b8c'], rive: '#9a8a5c', sable: true,
    taches: { couleurs: ['rgba(170,190,90,.2)', 'rgba(255,230,140,.14)', 'rgba(70,110,50,.16)'], nombre: 30 },
    chemins: [[[490, 1580], [700, 1450], [1000, 1250], [1250, 700], [1700, 350], [2300, 350], [2710, 420]], [[490, 1580], [900, 1800], [1500, 1850], [2200, 1750], [2730, 1640]]],
    deco: { fleurs: 170, fleursBlanches: 80, buisson: 34, bouleau: 16, pierres: 18, champi: 8 } },
  foret_brulee: { herbe: '#3e3a33', eau: '#2b3638', roche: ['#3d3936', '#55504a'], rive: '#1d1915', cendres: true, braisesCentre: [1600, 1000],
    taches: { couleurs: ['rgba(30,24,18,.14)', 'rgba(120,110,95,.18)', 'rgba(110,50,20,.14)', 'rgba(80,110,50,.16)'], nombre: 40 },
    chemins: [[[490, 1580], [700, 1560], [950, 1430], [1250, 1300], [1600, 1250], [1950, 1150], [2300, 900], [2600, 600], [2710, 420]], [[490, 1580], [600, 1250], [900, 900], [1190, 545], [1700, 360], [2300, 330], [2710, 420]]],
    deco: { arbreBrule: 34, tronc: 22, braises: 20, cendre: 40, souche: 20, pousse: 26, pierres: 16, herbeSeche: 20 } },
  marais: { herbe: '#4c5c38', eau: '#3a5c56', roche: ['#76746a', '#8c8a80'], rive: '#3a3524',
    taches: { couleurs: ['rgba(60,52,32,.28)', 'rgba(70,95,60,.22)', 'rgba(30,40,25,.2)'], nombre: 34 },
    chemins: [[[490, 1580], [650, 1420], [900, 1280], [950, 1000], [1000, 800], [1350, 780], [1700, 700], [2100, 900], [2500, 600], [2820, 330]]],
    deco: { roseaux: 90, nenuphar: 26, fougere: 30, souche: 12, fleursBlanches: 30, flaque: 18 } },
  lac: { herbe: '#5b6c3a', eau: '#2f6070', roche: ['#85806f', '#9c9685'], rive: '#a8936a', sable: true,
    taches: { couleurs: ['rgba(140,150,70,.18)', 'rgba(60,80,35,.18)'], nombre: 28 },
    chemins: [[[490, 1580], [700, 1500], [1000, 1150], [800, 600], [1300, 300], [2000, 400], [2600, 300]], [[490, 1580], [900, 1750], [1500, 1850], [2050, 1700], [2500, 1450], [3000, 1300]]],
    deco: { fleurs: 90, roseaux: 50, nenuphar: 22, buisson: 30, pierres: 25, bouleau: 14 } },
  ronces: { herbe: '#4c5233', eau: '#32505a', roche: ['#6f6a62', '#85807a'], rive: '#352f24',
    taches: { couleurs: ['rgba(80,40,30,.18)', 'rgba(25,30,18,.24)', 'rgba(90,80,55,.18)'], nombre: 32 },
    chemins: [[[490, 1580], [900, 1550], [1400, 1100], [1950, 1350], [2400, 1250], [2840, 1150], [2850, 800], [2880, 330]], [[490, 1580], [500, 900], [600, 600], [1000, 500], [1700, 450], [2350, 550], [2880, 330]]],
    deco: { ronce: 70, arbreMort: 14, os: 10, souche: 22, champi: 14, pierres: 25 }, rouge: [2700, 500, 700] },
  coeur: { herbe: '#45573a', eau: '#2e5660', roche: ['#7a7c72', '#90928a'], rive: '#33301f',
    taches: { couleurs: ['rgba(70,110,60,.22)', 'rgba(20,30,18,.26)'], nombre: 34 },
    chemins: [[[490, 1580], [800, 1450], [1150, 1200], [1450, 1150], [1800, 1050], [2300, 820], [2700, 600], [2710, 420]]],
    deco: { fougere: 90, champi: 34, souche: 16, mousse: 26, fleursBlanches: 20 }, cercles: [[2300, 820, 150], [700, 1400, 60], [2050, 1450, 55]] },
  citadelle: { herbe: '#48452f', eau: '#2c4448', roche: ['#5f5a55', '#77726b'], rive: '#2c2720',
    taches: { couleurs: ['rgba(30,26,22,.3)', 'rgba(90,40,28,.18)', 'rgba(110,100,85,.15)'], nombre: 36 },
    chemins: [[[490, 1580], [800, 1600], [1350, 1550], [1650, 1250], [1700, 1000], [1700, 700], [1700, 220]]],
    deco: { ronce: 60, arbreMort: 22, os: 22, braises: 18, souche: 22, pierres: 20 }, rouge: [1700, 400, 800] }
};
const ambiance = () => AMBIANCES[carteActive] || AMBIANCES.clairiere;

// Petits décors : chacun dessiné une seule fois dans une image (2× plus fin), puis seulement recopié
const DECO_IMG = {};
function imageDeco(nom, v) {
  const cle = nom + v; if (DECO_IMG[cle]) return DECO_IMG[cle];
  const W = 64, t = document.createElement('canvas'); t.width = t.height = W * 2;
  const g = t.getContext('2d'); g.scale(2, 2); g.translate(W / 2, W * .75); g.lineCap = 'round'; g.lineJoin = 'round';
  let s = 7 + v * 31; const h = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const tige = (x1, y1, x2, y2, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
  const o = (x, y, rx, ry, c, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); g.fill(); };
  if (nom === 'fleurs' || nom === 'fleursBlanches') {
    const cs = nom === 'fleurs' ? [['#e8d27a', '#d9e0e6', '#b48ad0', '#e09a7a'][v % 4]] : ['#ece8dc'];
    for (let i = 0; i < 7; i++) { const x = (h() - .5) * 22, y = (h() - .5) * 10; tige(x, y, x + (h() - .5) * 2, y - 5, '#3e4a26', 1); o(x, y - 5.5, 1.8, 1.5, cs[0]); o(x, y - 5.5, .6, .6, '#f4e9a0'); }
  } else if (nom === 'roseaux') {
    for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 3 + (h() - .5) * 2, hh = 14 + h() * 10, b = (h() - .5) * 4; tige(x, 0, x + b, -hh, '#5e6a36', 1.2); if (i % 2) o(x + b * .9, -hh + 3, 1.6, 4, '#5a3a22'); }
    for (let i = 0; i < 4; i++) { const x = (h() - .5) * 14; tige(x, 0, x + (h() - .5) * 10, -8 - h() * 6, '#6e7a3e', .9); }
  } else if (nom === 'nenuphar') {
    for (let i = 0; i < 3; i++) { const x = (h() - .5) * 20, y = (h() - .5) * 8, r = 3.5 + h() * 2.5; g.fillStyle = '#4a6e34'; g.beginPath(); g.moveTo(x, y); g.ellipse(x, y, r, r * .55, 0, .3, Math.PI * 2 - .1); g.closePath(); g.fill(); }
    if (v % 2) { o(2, -1, 2.2, 1.6, '#f0d8e0'); o(2, -1.5, .9, .7, '#f4e080'); }
  } else if (nom === 'fougere') {
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * .38, l = 11 + h() * 5;
      const x2 = Math.cos(a) * l, y2 = Math.sin(a) * l * .8; tige(0, 0, x2, y2, '#3f5a2a', 1.2);
      for (let k = 1; k < 5; k++) { const px = x2 * k / 5, py = y2 * k / 5; tige(px, py, px + Math.cos(a - 1.2) * 3, py + Math.sin(a - 1.2) * 3, '#4d6a30', .9); tige(px, py, px + Math.cos(a + 1.2) * 3, py + Math.sin(a + 1.2) * 3, '#4d6a30', .9); } }
  } else if (nom === 'champi') {
    for (let i = 0; i < 3; i++) { const x = (i - 1) * 5 + (h() - .5) * 2, hh = 3 + h() * 3, r = 2.4 + h() * 1.4;
      tige(x, 0, x, -hh, '#e6dccb', 1.4); o(x, -hh, r, r * .65, v % 2 ? '#b8402e' : '#a88456'); if (v % 2) { o(x - .8, -hh - .6, .5, .4, '#f2ead8'); o(x + 1, -hh - .3, .45, .35, '#f2ead8'); } }
  } else if (nom === 'buisson') {
    o(2, 1, 12, 4, 'rgba(0,0,0,.22)'); for (const [x, y, r, c] of [[-5, -4, 7, '#34482a'], [5, -4, 7, '#3a5030'], [0, -8, 7, '#405a32'], [-2, -10, 4, '#4c6a3a']]) o(x, y, r, r * .85, c);
  } else if (nom === 'pierres') {
    for (let i = 0; i < 4; i++) { const x = (h() - .5) * 18, y = (h() - .5) * 8, r = 1.6 + h() * 2.8; o(x + .8, y + .8, r, r * .7, 'rgba(0,0,0,.25)'); o(x, y, r, r * .7, '#7a756c'); o(x - r * .25, y - r * .25, r * .45, r * .3, '#9a958a'); }
  } else if (nom === 'souche') {
    o(3, 1, 9, 3, 'rgba(0,0,0,.25)'); g.fillStyle = '#4a3624'; g.fillRect(-6, -6, 12, 6); o(0, 0, 6, 2.4, '#4a3624'); o(0, -6, 6, 2.4, '#a08458'); o(0, -6, 3.5, 1.4, '#8a6e46');
    tige(-6, -1, -10, 1, '#4a3624', 2); tige(6, -1, 9, 1.5, '#4a3624', 2);
  } else if (nom === 'ronce') {
    o(2, 1, 14, 4, 'rgba(0,0,0,.25)');
    for (let i = 0; i < 9; i++) { const a = -Math.PI * (.1 + .8 * h()), l = 8 + h() * 10; g.strokeStyle = i % 2 ? '#3a2a26' : '#4a3028'; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo((h() - .5) * 8, 0); g.quadraticCurveTo(Math.cos(a) * l * .5 + 4, Math.sin(a) * l * .9, Math.cos(a) * l, Math.sin(a) * l * .7); g.stroke(); }
    g.fillStyle = '#2e3a22'; for (let i = 0; i < 8; i++) o((h() - .5) * 18, -2 - h() * 9, 1.8, 1.1, '#2e3a22', h() * 3);
    for (let i = 0; i < 4; i++) o((h() - .5) * 14, -3 - h() * 7, 1, 1, '#6a1f2a');
  } else if (nom === 'arbreMort') {
    o(4, 1, 12, 3.5, 'rgba(0,0,0,.28)'); tige(0, 0, 1, -22, '#3a302a', 3.2);
    for (const [y, a, l] of [[-12, -2.4, 9], [-16, -.7, 8], [-20, -2, 6], [-21, -1, 7]]) { const x2 = Math.cos(a) * l, y2 = y + Math.sin(a) * l; tige(.5, y, x2, y2, '#3a302a', 1.6); tige(x2, y2, x2 + Math.cos(a - .6) * 3, y2 + Math.sin(a - .6) * 3, '#3a302a', 1); }
  } else if (nom === 'os') {
    tige(-6, 0, 4, -2, '#d8d0bc', 1.6); o(-6, 0, 1.3, 1.3, '#d8d0bc'); o(4, -2, 1.3, 1.3, '#d8d0bc');
    if (v % 2) { o(6, -3, 3.2, 2.8, '#ddd5c2'); o(5, -3, .8, .8, '#2a2420'); o(7.4, -3, .8, .8, '#2a2420'); } else tige(-2, 2, 6, 3, '#cfc6b0', 1.3);
  } else if (nom === 'braises') {
    o(0, 0, 13, 5, 'rgba(25,20,16,.55)'); o(-2, -.5, 8, 3, 'rgba(45,35,28,.6)');
    for (let i = 0; i < 6; i++) o((h() - .5) * 16, (h() - .5) * 5, .9, .7, i % 2 ? '#d8642a' : '#f0a040');
    tige(-6, 1, 5, -1, '#2a201a', 2); tige(-3, -2, 6, 2, '#2a201a', 1.6);
  } else if (nom === 'arbreBrule') { // tronc calciné debout, cime cassée, fentes de braise
    o(5, 1, 13, 4, 'rgba(0,0,0,.32)');
    g.fillStyle = '#1b1715'; g.beginPath(); g.moveTo(-4.5, 0); g.lineTo(-3.4, -30 - v * 3); g.lineTo(-1, -34 - v * 3); g.lineTo(.5, -29 - v * 3); g.lineTo(2.6, -36 - v * 3); g.lineTo(3.8, -28 - v * 3); g.lineTo(4.5, 0); g.closePath(); g.fill();
    g.fillStyle = '#2f2925'; g.fillRect(-3.8, -28 - v * 3, 2.2, 28);                                     // côté éclairé
    tige(-2, -18, -11, -26, '#1b1715', 2.2); tige(2, -22, 10, -29, '#1b1715', 1.8); tige(-8, -24, -10, -30, '#1b1715', 1.1);
    for (let i = 0; i < 3; i++) { const y = -6 - i * 8 - h() * 4; tige(-1 + h() * 2, y, (h() - .5) * 3, y - 3 - h() * 3, i % 2 ? '#e2621f' : '#f39a3a', .8); } // fentes de braise
    o(-4, -1, 6, 2, 'rgba(150,140,128,.5)'); o(4, 0, 5, 1.6, 'rgba(150,140,128,.4)');           // cendre au pied
  } else if (nom === 'tronc') { // arbre tombé, carbonisé
    const a = (h() - .5) * .5; g.rotate(a);
    o(2, 3, 22, 4, 'rgba(0,0,0,.3)');
    g.fillStyle = '#1c1816'; g.fillRect(-20, -5, 40, 7); o(20, -1.5, 2.6, 3.6, '#3a302a'); o(20, -1.5, 1.4, 2, '#6a4a2a');
    g.fillStyle = '#332c27'; g.fillRect(-20, -5, 40, 2);
    for (let i = 0; i < 6; i++) { const x = -18 + i * 7; tige(x, -5, x + 2, 2, 'rgba(0,0,0,.45)', .8); }      // craquelures en écailles
    for (let i = 0; i < 4; i++) o(-15 + h() * 30, -2 + h() * 2, .9, .7, i % 2 ? '#e2621f' : '#f6a640');
    tige(-8, -4, -12, -11, '#1c1816', 1.6);
  } else if (nom === 'cendre') { // tas de cendre grise et blanche
    o(0, 0, 12 + v * 2, 4 + v * .6, 'rgba(105,100,92,.55)'); o(-2, -.6, 8, 2.6, 'rgba(160,154,144,.55)'); o(-3, -1, 4, 1.3, 'rgba(210,205,195,.55)');
    for (let i = 0; i < 6; i++) o((h() - .5) * 18, (h() - .5) * 5, .8, .6, 'rgba(230,226,218,.6)');
  } else if (nom === 'pousse') { // la forêt repousse : jeunes pousses vert vif
    for (let i = 0; i < 5; i++) { const x = (h() - .5) * 14, y = (h() - .5) * 4, l = 4 + h() * 4; tige(x, y, x + (h() - .5) * 2, y - l, '#4f8a2e', 1); o(x - 1.6, y - l, 1.8, 1, '#7cc243', -.5); o(x + 1.6, y - l + .5, 1.8, 1, '#69b03a', .5); }
  } else if (nom === 'bruyere') {
    for (let i = 0; i < 9; i++) { const x = (h() - .5) * 16, l = 4 + h() * 5; tige(x, 0, x + (h() - .5) * 3, -l, '#4a4030', 1); o(x, -l, 1.4, 1.4, ['#8a5a8a', '#9a6a9a', '#7a4a7a'][i % 3]); }
  } else if (nom === 'herbeSeche') {
    for (let i = 0; i < 8; i++) { const x = (h() - .5) * 10, l = 6 + h() * 8; tige(x, 0, x + (h() - .5) * 8, -l, i % 2 ? '#a89a5a' : '#8a7e48', 1); }
  } else if (nom === 'mousse') {
    for (let i = 0; i < 5; i++) o((h() - .5) * 18, (h() - .5) * 6, 4 + h() * 3, 2 + h() * 1.5, i % 2 ? 'rgba(90,130,60,.55)' : 'rgba(70,110,50,.5)');
  } else if (nom === 'flaque') {
    o(0, 0, 14, 5, '#3e3a28'); o(-1, -.5, 10, 3.4, 'rgba(70,95,95,.75)'); o(-4, -1.2, 3, .6, 'rgba(200,220,230,.25)');
  } else if (nom === 'menhir') { // pierre dressée couverte de mousse
    o(5, 1, 10, 3.2, 'rgba(0,0,0,.3)');
    g.fillStyle = '#6e6c64'; g.beginPath(); g.moveTo(-6, 0); g.lineTo(-5, -16); g.quadraticCurveTo(-1, -24 - v, 4, -17); g.lineTo(6, 0); g.closePath(); g.fill();
    g.fillStyle = '#8a8880'; g.beginPath(); g.moveTo(-5, -1); g.lineTo(-4, -16); g.quadraticCurveTo(-1, -22 - v, 1, -18); g.lineTo(0, -1); g.closePath(); g.fill();
    o(-2, -4, 3, 2, 'rgba(80,110,55,.8)'); o(3, -9, 2, 1.5, 'rgba(80,110,55,.7)');
    tige(-2, -14, 1, -9, 'rgba(40,36,32,.7)', .8); tige(1, -9, -1, -6, 'rgba(40,36,32,.7)', .8); // gravure
  } else if (nom === 'bouleau') {
    o(4, 1, 11, 3.5, 'rgba(0,0,0,.25)'); tige(0, 0, 0, -18, '#ddd8cc', 2.8); for (const y of [-4, -9, -14]) tige(-1.2, y, .6, y, '#2a2620', .9);
    for (const [x, y, r, c] of [[-5, -20, 6, '#5a7a34'], [5, -21, 6, '#62823a'], [0, -26, 6.5, '#6a8a40'], [-1, -29, 3.5, '#7a9a4c']]) o(x, y, r, r * .85, c);
  }
  return (DECO_IMG[cle] = t);
}
// Place les décors de la carte (toujours au même endroit pour une carte donnée)
let DECORS = [], TACHES = [], decorsTries = false, SOL = null;
// Relief (purement visuel) : bosses au hasard, rochers sur des buttes, étangs au fond des creux ; éclairé depuis le haut à gauche
// Sol peint (fait une fois par carte) : couleurs qui varient doucement (bruit), zones sèches, herbe plus verte au bord de l'eau,
// relief des collines éclairé depuis le haut à gauche. Purement visuel.
const hexRgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function bruit(graine) { // bruit doux (valeurs au hasard sur une grille, lissées) entre 0 et 1
  const N = 64, v = new Float32Array(N * N); let g = graine; for (let i = 0; i < v.length; i++) v[i] = (g = (g * 16807) % 2147483647) / 2147483647;
  const lis = t => t * t * (3 - 2 * t);
  return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = lis(x - xi), fy = lis(y - yi), a = (xi & 63) + (yi & 63) * N, b = ((xi + 1) & 63) + (yi & 63) * N, c = (xi & 63) + ((yi + 1) & 63) * N, d = ((xi + 1) & 63) + ((yi + 1) & 63) * N;
    return (v[a] * (1 - fx) + v[b] * fx) * (1 - fy) + (v[c] * (1 - fx) + v[d] * fx) * fy; };
}
function dessinerRelief() {
  const R = CONFIG.apparence.relief, A = ambiance(), q = .25, w = Math.ceil(L * q), hh = Math.ceil(H * q);
  let g = 31337 + carteActive.length * 7; const h = () => (g = (g * 16807) % 2147483647) / 2147483647;
  const bosses = Array.from({ length: R.collines }, () => ({ x: h() * L, y: h() * H, r: 150 + h() * 330, a: (h() - .4) * R.hauteur }));
  OBSTACLES.forEach(o => bosses.push({ x: o.x, y: o.y, r: o.r * (o.etang ? 1.9 : 2.2), a: o.etang ? -R.hauteur * .8 : R.hauteur * .6 }));
  const z = new Float32Array(w * hh);
  for (const b of bosses) { // chaque bosse ne touche que sa zone
    const x0 = Math.max(0, Math.floor((b.x - b.r * 3.2) * q)), x1 = Math.min(w - 1, Math.ceil((b.x + b.r * 3.2) * q)), y0 = Math.max(0, Math.floor((b.y - b.r * 3.2) * q)), y1 = Math.min(hh - 1, Math.ceil((b.y + b.r * 3.2) * q));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const dx = x / q - b.x, dy = y / q - b.y; z[y * w + x] += b.a * Math.exp(-(dx * dx + dy * dy) / (b.r * b.r)); }
  }
  const herbe = hexRgb(A.herbe), clair = herbe.map((v, k) => Math.min(255, v * 1.22 + [6, 10, 0][k])), sombre = herbe.map(v => v * .72);
  const sec = hexRgb(A.sec || '#8c8250').map((v, k) => v * .6 + herbe[k] * .4), humide = herbe.map((v, k) => v * .8 + [0, 8, 4][k]);
  const n1 = bruit(11 + carteActive.length), n2 = bruit(97 + carteActive.length * 3), n3 = bruit(523);
  const t = document.createElement('canvas'); t.width = w; t.height = hh;
  const c = t.getContext('2d'), im = c.createImageData(w, hh), d = im.data;
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, X = x / q, Y = y / q;
    const a = n1(X / 520, Y / 520) * .65 + n1(X / 210 + 40, Y / 210 + 40) * .35; // grandes variations
    const s2 = Math.max(0, (n2(X / 300, Y / 300) - .58) / .25);              // zones sèches
    const fin = (n3(X / 60, Y / 60) - .5) * .1;                               // petites variations
    const zz = z[i], creux = clamp(-zz / 60, 0, 1);                             // plus vert et plus sombre au fond des creux
    const xm = Math.min(w - 2, Math.max(1, x)), ym = Math.min(hh - 2, Math.max(1, y)), j0 = ym * w + xm;
    const e = clamp(((z[j0 - 1] - z[j0 + 1]) + (z[j0 - w] - z[j0 + w])) * q / 2 * R.force, -1, 1); // pente vers le soleil
    const lum = 1 + fin + (e > 0 ? e * R.lumiere : e * R.ombre);
    for (let k = 0; k < 3; k++) {
      let v = sombre[k] + (clair[k] - sombre[k]) * clamp(a * 1.4 - .2, 0, 1);
      v = v + (sec[k] - v) * Math.min(1, s2) * .7;
      v = v + (humide[k] - v) * creux * .6;
      v *= lum; if (e > 0) v += e * R.lumiere * [26, 20, 6][k]; else v -= -e * R.ombre * [6, 2, 0][k]; // lumière chaude, ombre froide
      d[i * 4 + k] = v;
    }
    d[i * 4 + 3] = 255;
  }
  c.putImageData(im, 0, 0);
  return t;
}
// Dessin des zones de relief (une seule fois, dans l'image du sol : aucun coût pendant la partie)
function dessinerReliefs(c) {
  const brule = ambiance().cendres; // forêt brûlée : collines et plateaux couleur cendre, pas d'herbe verte
  RELIEFS.forEach(z => {
    const { x, y, r } = z, ry = r * .8;
    const ell = (cx, cy, rx, rry) => { c.beginPath(); c.ellipse(cx, cy, rx, rry, 0, 0, Math.PI * 2); };
    if (z.type === 'plateau') { // plateau en 3D, comme les collines : dessus plat, falaise abrupte tout autour, deux rampes en pente douce (gauche et droite)
      let sd = Math.round(x * 3 + y * 5); const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      const hz = (px, py) => hauteurPlateau(z, px, py), st = 2, Ls = [-.55, -.62, .56], H = PLATEAU.haut, L = PLATEAU.rampe;
      const coul = brule ? { dessus: [104, 96, 86], roche: [74, 66, 58], terre: [98, 86, 74] } : { dessus: [150, 158, 98], roche: [132, 116, 90], terre: [172, 150, 108] };
      c.save(); c.translate(20, 16); c.beginPath(); c.ellipse(x, y, r * 1.02, ry * 1.02, 0, 0, 7); c.fillStyle = 'rgba(0,0,0,.24)'; c.fill(); c.restore(); // ombre portée
      for (let py = y - ry - 2; py <= y + ry + 4; py += st) for (let px = x - r - L; px <= x + r + L; px += st) {
        const h = hz(px, py); if (h <= .3) continue;
        const nx = (hz(px - st, py) - hz(px + st, py)) / (2 * st), ny = (hz(px, py - st) - hz(px, py + st)) / (2 * st) / .8, pente = Math.hypot(nx, ny), n = Math.hypot(nx, ny, 1);
        let lum = Math.max(0, (nx * Ls[0] + ny * Ls[1] + Ls[2]) / n) * .8 + .48 + (rnd() - .5) * .07; // plus de lumière ambiante que les collines : la falaise reste lisible
        const k = pente > 1.2 ? coul.roche : h < H - .5 ? coul.terre : coul.dessus; // falaise : roche ; rampe : terre tassée ; dessus : herbe rase
        if (pente > 1.2) lum *= .85 + .15 * Math.sin((py - h) * .9 + Math.sin(px * .07) * 3); // strates dans la roche
        const devant = Math.max(0, h - hz(px, py + st));
        c.globalAlpha = Math.min(1, h / 4); c.fillStyle = `rgb(${Math.round(k[0] * lum)},${Math.round(k[1] * lum)},${Math.round(k[2] * lum)})`; c.fillRect(px, py - h, st + .6, st + devant + .6);
      }
      c.globalAlpha = 1; c.lineCap = 'round';
      for (const s of [-1, 1]) { // rampes : marches tassées et pierres de bordure, posées sur la pente
        const rim = r * Math.sqrt(1 - (PLATEAU.large / ry) ** 2);
        for (let t = .12; t < .95; t += .14) { const px = x + s * (rim + L * t), h = hz(px, y);
          c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(px, y - PLATEAU.large + 4 - h); c.lineTo(px, y + PLATEAU.large - 4 - h); c.stroke();
          c.strokeStyle = 'rgba(255,240,200,.16)'; c.lineWidth = 1; c.beginPath(); c.moveTo(px - s * 2, y - PLATEAU.large + 4 - h); c.lineTo(px - s * 2, y + PLATEAU.large - 4 - h); c.stroke(); }
        for (const b of [-1, 1]) for (let t = .02; t <= 1; t += .11) { const px = x + s * (rim + L * t), py = y + b * (PLATEAU.large - 3), h = hz(px, y), rr = 3 + rnd() * 2.2;
          c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(px + 1.5, py - h + 1.5, rr * 1.2, rr * .7, 0, 0, 7); c.fill();
          c.fillStyle = brule ? '#4f4944' : '#8f897d'; c.beginPath(); c.ellipse(px, py - h, rr * 1.15, rr * .75, 0, 0, 7); c.fill(); c.fillStyle = brule ? '#6e6760' : '#bdb6a6'; c.beginPath(); c.ellipse(px - rr * .3, py - h - rr * .25, rr * .55, rr * .32, 0, 0, 7); c.fill(); }
      }
      for (let k = 0; k < r * .9; k++) { // touffes d'herbe et cailloux sur le dessus
        const a = rnd() * 6.283, dd = Math.sqrt(rnd()) * .92, px = x + Math.cos(a) * r * dd, py = y + Math.sin(a) * ry * dd, l = 3 + rnd() * 4;
        if (k % 7 === 0) { c.fillStyle = brule ? 'rgba(150,140,128,.6)' : 'rgba(205,198,180,.7)'; c.beginPath(); c.ellipse(px, py - H, 2.2, 1.4, 0, 0, 7); c.fill(); continue; }
        c.strokeStyle = brule ? (k % 3 ? 'rgba(20,16,12,.3)' : 'rgba(120,190,70,.5)') : (Math.cos(a) < 0 ? 'rgba(235,245,170,.35)' : 'rgba(30,55,20,.3)'); c.lineWidth = 1.1;
        c.beginPath(); c.moveTo(px, py - H); c.lineTo(px - 1.2, py - H - l); c.moveTo(px + 1, py - H); c.lineTo(px + 2.2, py - H - l * .8); c.stroke();
      }
    } else { // colline en 3D : hauteur calculée point par point, éclairage du soleil (haut gauche) selon la pente, vue de biais (le point monte de sa hauteur à l'écran)
      let sd = Math.round(x * 7 + y * 13); const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      const hz = (px, py) => hauteurColline(z, px, py), st = 2, Ls = [-.55, -.62, .56]; // Ls : direction vers le soleil
      c.save(); c.translate(18, 12); c.beginPath(); c.ellipse(x, y, r * .98, ry * .95, 0, 0, 7); c.fillStyle = 'rgba(0,0,0,.2)'; c.fill(); c.restore(); // ombre portée
      for (let py = y - ry; py <= y + ry; py += st) for (let px = x - r; px <= x + r; px += st) {
        const h = hz(px, py); if (h <= .3) continue;
        const nx = (hz(px - st, py) - hz(px + st, py)) / (2 * st), ny = (hz(px, py - st) - hz(px, py + st)) / (2 * st) / .8, n = Math.hypot(nx, ny, 1);
        let lum = (nx * Ls[0] + ny * Ls[1] + Ls[2]) / n; lum = Math.max(0, lum) * (brule ? 1.05 : .85) + (brule ? .1 : .2) + (rnd() - .5) * .06;          // éclairage + grain de l'herbe
        const t = h / (r * .3), R = Math.round((brule ? 84 + 46 * t : 70 + 60 * t) * lum + 14), G = Math.round((brule ? 76 + 40 * t : 118 + 70 * t) * lum + (brule ? 12 : 22)), B = Math.round((brule ? 64 + 32 * t : 52 + 30 * t) * lum + 8); // forêt brûlée : terre cendrée
        const devant = Math.max(0, h - hz(px, py + st)); // pente vers l'avant : on étire le point pour ne pas laisser de trou
        c.globalAlpha = Math.min(1, h / 5); c.fillStyle = `rgb(${R},${G},${B})`; c.fillRect(px, py - h, st + .6, st + devant + .6);
      }
      c.globalAlpha = 1; c.lineCap = 'round';
      for (let k = 0; k < r * 1.1; k++) { // touffes d'herbe posées sur la surface, éclairées selon le côté
        const a = rnd() * 6.283, dd = Math.sqrt(rnd()) * .9, px = x + Math.cos(a) * r * dd, py = y + Math.sin(a) * ry * dd, h = hz(px, py); if (h < 2) continue;
        const cote = Math.cos(a) < 0 && Math.sin(a) < .3, l = 4 + rnd() * 5;
        c.strokeStyle = brule ? (k % 3 === 0 ? 'rgba(120,190,70,.6)' : cote ? 'rgba(210,200,180,.25)' : 'rgba(15,12,10,.35)') : cote ? 'rgba(235,248,175,.35)' : 'rgba(25,48,15,.3)'; c.lineWidth = 1.1; // brûlé : chaume sec et quelques pousses vertes
        c.beginPath(); c.moveTo(px, py - h); c.lineTo(px - 1.2, py - h - l); c.moveTo(px + 1, py - h); c.lineTo(px + 2.3, py - h - l * .8); c.stroke();
      }
      for (let k = 0; k < 3; k++) { // quelques rochers sur les pentes
        const a = rnd() * 6.283, dd = .45 + rnd() * .35, px = x + Math.cos(a) * r * dd, py = y + Math.sin(a) * ry * dd, h = hz(px, py), s = 5 + rnd() * 5;
        c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(px + 3, py - h + s * .5, s * 1.1, s * .45, 0, 0, 7); c.fill();
        c.fillStyle = '#8f8c82'; c.beginPath(); c.ellipse(px, py - h, s, s * .7, 0, 0, 7); c.fill();
        c.fillStyle = 'rgba(255,250,235,.45)'; c.beginPath(); c.ellipse(px - s * .25, py - h - s * .25, s * .5, s * .3, 0, 0, 7); c.fill();
      }
    }
  });
}
function dessinerSol() { // image de toute la carte (à mi-résolution : ce sont des formes douces)
  const A = ambiance(), k = .5, t = document.createElement('canvas'); t.width = L * k; t.height = H * k;
  const c = t.getContext('2d');
  c.imageSmoothingQuality = 'high'; c.drawImage(dessinerRelief(), 0, 0, t.width, t.height); // sol peint et relief
  c.scale(k, k);
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const ch of A.chemins || []) { // sentiers de terre battue
    c.beginPath(); ch.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    c.filter = 'blur(6px)'; c.strokeStyle = 'rgba(70,56,36,.35)'; c.lineWidth = 46; c.stroke(); c.filter = 'none'; // bords fondus
    c.strokeStyle = 'rgba(132,110,76,.42)'; c.lineWidth = 26; c.stroke();
    c.strokeStyle = 'rgba(160,136,96,.25)'; c.lineWidth = 12; c.stroke();
    c.setLineDash([3, 14]); c.strokeStyle = 'rgba(60,46,30,.3)'; c.lineWidth = 3; c.stroke(); c.setLineDash([]); // ornières
  }
  const CA = CARTES[carteActive];
  if (A.cendres) { // forêt brûlée : traînées noires laissées par le feu (dans le sens du vent), puis coupe-feu et cendres brûlantes
    let s = 991; const h = () => (s = (s * 16807) % 2147483647) / 2147483647;
    c.lineCap = 'round';
    // (traînées noires retirées le 21/12 : elles faisaient de fausses ombres)
    for (const [[x1, y1], [x2, y2]] of CA.coupeFeu || []) { // coupe-feu : bande de terre nue aux bords irréguliers, qui s'efface aux deux bouts
      const w = CONFIG.brulee.largeurCoupeFeu, L2 = Math.hypot(x2 - x1, y2 - y1), n = Math.ceil(L2 / 14), ux = (x2 - x1) / L2, uy = (y2 - y1) / L2;
      for (const [coul, k, a0] of [['rgba(40,30,20,', 1.25, .35], ['rgba(118,96,66,', 1, .8], ['rgba(150,124,88,', .55, .35]]) for (let s = 0; s <= n; s++) {
        const t = s / n, bout = Math.min(1, t / .12, (1 - t) / .12), x = x1 + (x2 - x1) * t + (h() - .5) * 10, y = y1 + (y2 - y1) * t + (h() - .5) * 8;
        const rw = w * k * (.75 + h() * .35) * (.55 + .45 * bout); c.fillStyle = coul + (a0 * bout) + ')'; c.beginPath(); c.ellipse(x, y, 18 + h() * 10, rw, Math.atan2(uy, ux) + Math.PI / 2 * 0, 0, 7); c.fill();
      }
      c.setLineDash([4, 18]); c.strokeStyle = 'rgba(50,36,22,.4)'; c.lineWidth = 3; for (const k of [-.3, .3]) { c.beginPath(); c.moveTo(x1 + ux * 60, y1 + w * k); c.lineTo(x2 - ux * 60, y2 + w * k); c.stroke(); } c.setLineDash([]); // traces de roues
      for (let t = .08; t <= .92; t += .09) for (const k of [-1, 1]) { const x = x1 + (x2 - x1) * t + (h() - .5) * 24, y = y1 + (y2 - y1) * t + k * (w + 6 + h() * 14); c.fillStyle = '#2a211a'; c.beginPath(); c.ellipse(x, y, 7, 3.5, 0, 0, 7); c.fill(); c.fillStyle = '#6e5636'; c.beginPath(); c.ellipse(x, y - 2, 6, 2.6, 0, 0, 7); c.fill(); } // souches au bord
    }
    for (const z of CA.chaudes || []) {
      const g = c.createRadialGradient(z.x, z.y, 0, z.x, z.y, z.r * 1.2); g.addColorStop(0, '#3a1608'); g.addColorStop(.6, '#22120a'); g.addColorStop(1, 'rgba(30,20,14,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(z.x, z.y, z.r * 1.2, z.r * .95, 0, 0, 7); c.fill();
      c.strokeStyle = '#e0571a'; c.lineWidth = 2.2; for (let i = 0; i < 14; i++) { let x = z.x + (h() - .5) * z.r * 1.3, y = z.y + (h() - .5) * z.r; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 3; k++) { x += (h() - .5) * 30; y += (h() - .5) * 22; c.lineTo(x, y); } c.stroke(); } // fissures rougeoyantes
    }
  }
  dessinerReliefs(c);
  return t;
}
function preparerAmbiance() {
  const A = ambiance(); let s = 4242 + carteActive.length * 97; const h = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const gis = CARTES[carteActive].gisements;
  const CA = CARTES[carteActive], zones = (CA.reliefs || []).concat(CA.passerelles || [], CA.chaudes || []);
  const libre = (x, y, m) => !OBSTACLES.some(o => Math.hypot(o.x - x, o.y - y) < o.r + m) && !gis.some(([gx, gy]) => Math.hypot(gx - x, gy - y) < 55 + m) && !zones.some(z => Math.hypot(z.x - x, z.y - y) < z.r + m); // pas de décor dans un rocher, un bosquet, sur le relief ni sur les cendres brûlantes
  TACHES = Array.from({ length: A.taches.nombre }, () => ({ x: h() * L, y: h() * H, rx: 120 + h() * 260, ry: 60 + h() * 130, a: h() * 3, c: A.taches.couleurs[Math.floor(h() * A.taches.couleurs.length)] }));
  DECORS = [];
  for (const [nom, n0] of Object.entries(A.deco)) {
    const n = Math.round(n0 * (nom === 'nenuphar' ? 1 : 1.8));
    for (let i = 0, essais = 0; i < n && essais < n * 30; essais++) {
      let x, y;
      if (nom === 'pousse' && h() < .65 && gis.length) { const g = gis[Math.floor(h() * gis.length)], a = h() * 6.28, dd = 70 + h() * 90; x = g[0] + Math.cos(a) * dd; y = g[1] + Math.sin(a) * dd * .7; } // la repousse verte entoure les bosquets survivants
      if (nom === 'nenuphar') { const etangs = OBSTACLES.filter(o => o.etang); if (!etangs.length) break; const e = etangs[Math.floor(h() * etangs.length)], a = h() * 6.28, d = e.r * (.2 + h() * .5); x = e.x + Math.cos(a) * d; y = e.y + Math.sin(a) * d * .8; DECORS.push({ nom, v: i % 4, x, y }); i++; continue; }
      if (nom === 'roseaux' && h() < .7) { const etangs = OBSTACLES.filter(o => o.etang); if (etangs.length) { const e = etangs[Math.floor(h() * etangs.length)], a = h() * 6.28; x = e.x + Math.cos(a) * (e.r + 14); y = e.y + Math.sin(a) * (e.r + 10); } }
      if (x == null) { x = BX0 + 30 + h() * (BX1 - BX0 - 60); y = BY0 + 30 + h() * (BY1 - BY0 - 60); }
      if (A.rouge && (nom === 'ronce' || nom === 'os' || nom === 'braises') && h() < .5) { x = A.rouge[0] + (h() - .5) * A.rouge[2] * 2; y = A.rouge[1] + (h() - .5) * A.rouge[2]; } // plus nombreux près des Ronces
      if (!libre(x, y, nom === 'roseaux' ? 6 : nom === 'arbreBrule' || nom === 'arbreMort' || nom === 'tronc' ? 45 : 22) || x < BX0 + 20 || y < BY0 + 20 || x > BX1 - 20 || y > BY1 - 20) continue;
      DECORS.push({ nom, v: i % 4, x, y }); i++;
    }
  }
  for (const [cx, cy, r] of A.cercles || []) { // cercles de champignons (ou de pierres autour de la Pierre-Levée)
    const n = r > 100 ? 9 : 10;
    for (let k = 0; k < n; k++) { const a = k / n * 6.28; DECORS.push({ nom: r > 100 ? 'menhir' : 'champi', v: k % 4, x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * .6 }); }
  }
  DECORS.sort((a, b) => a.y - b.y);
  decorsTries = false; SOL = null; CARREAUX.clear();
}
function dessinerAmbiance(dansVue) {
  const A = ambiance();
  if (!decorsTries && etat.batiments.length) { // pas de décor sous les bâtiments de départ
    DECORS = DECORS.filter(d => !etat.batiments.some(b => Math.abs(b.x - d.x) < tailleBat(b) + 14 && Math.abs(b.y - d.y) < tailleBat(b) + 14)); decorsTries = true; CARREAUX.clear();
  }
  if (!SOL) SOL = dessinerSol();

  // La carte est découpée en carreaux : chaque carreau (taches, sentiers, décors) est peint une seule fois en image
  const C = CARREAU;
  for (let cy = 0; cy * C < H; cy++) for (let cx = 0; cx * C < L; cx++) {
    if (!dansVue(cx * C + C / 2, cy * C + C / 2, C / 2)) continue;
    const cle = cx + ',' + cy; let im = CARREAUX.get(cle);
    if (!im) { im = peindreCarreau(cx, cy); if (CARREAUX.size >= 30) CARREAUX.delete(CARREAUX.keys().next().value); } else CARREAUX.delete(cle);
    CARREAUX.set(cle, im); // le plus récent en dernier : on oublie les carreaux les plus anciens
    ctx.drawImage(im, cx * C - CARREAU_BORD, cy * C - CARREAU_BORD, C + 2 * CARREAU_BORD, C + 2 * CARREAU_BORD);
  }
}
const CARREAU = 400, CARREAU_RES = 1.25, CARREAU_BORD = 4, CARREAUX = new Map();
function peindreCarreau(cx, cy) {
  const C = CARREAU, R = CARREAU_RES, B = CARREAU_BORD, t = document.createElement('canvas'); t.width = t.height = (C + 2 * B) * R;
  const c = t.getContext('2d'), x0 = cx * C, y0 = cy * C;
  c.scale(R, R); c.translate(-x0 + B, -y0 + B); // chaque carreau déborde un peu sur ses voisins : aucun joint visible
  c.imageSmoothingQuality = 'high'; // sol peint (avec une marge prise dans l'image de toute la carte)
  c.drawImage(SOL, (x0 - B - 8) * .5, (y0 - B - 8) * .5, (C + 2 * B + 16) * .5, (C + 2 * B + 16) * .5, x0 - B - 8, y0 - B - 8, C + 2 * B + 16, C + 2 * B + 16);
  c.fillStyle = c.createPattern(motifHerbe(), 'repeat'); c.fillRect(x0 - B, y0 - B, C + 2 * B, C + 2 * B); // brins d'herbe fins (transparents)
  { // terre et herbe mélangées : plaques de terre, touffes éclairées par le soleil (en haut à gauche), cailloux
    let g = 99 + cx * 7919 + cy * 104729; const h = () => (g = (g * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 5; i++) { const x = x0 + h() * C, y = y0 + h() * C, r = 8 + h() * 16; // petites plaques de terre fondues
      const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(110,90,62,.3)'); gr.addColorStop(1, 'rgba(110,90,62,0)');
      c.fillStyle = gr; c.beginPath(); c.ellipse(x, y, r, r * .6, 0, 0, Math.PI * 2); c.fill(); }
    c.lineCap = 'round'; c.lineWidth = 1.1;
    for (let i = 0; i < 70; i++) { const x = x0 + h() * C, y = y0 + h() * C, l = 4 + h() * 4;
      c.strokeStyle = 'rgba(20,28,12,.45)'; c.beginPath(); c.moveTo(x + 1, y + .5); c.lineTo(x + 2, y - l + 1); c.moveTo(x + 3, y + .5); c.lineTo(x + 5, y - l + 2); c.stroke(); // côté ombre
      c.strokeStyle = 'rgba(170,175,110,.32)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 1, y - l); c.moveTo(x + 2, y); c.lineTo(x + 3, y - l - 1); c.stroke(); }  // côté soleil
    for (let i = 0; i < 6; i++) { const x = x0 + h() * C, y = y0 + h() * C, r = 1.2 + h() * 1.6;
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x + 1, y + 1, r, r * .7, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#7a756a'; c.beginPath(); c.ellipse(x, y, r, r * .7, 0, 0, Math.PI * 2); c.fill(); }
  }
  for (const d of DECORS) if (d.nom !== 'nenuphar' && d.x > x0 - 50 && d.x < x0 + C + 50 && d.y > y0 - 30 && d.y < y0 + C + 75) c.drawImage(imageDeco(d.nom, d.v), d.x - 48, d.y - 72, 96, 96);
  return t;
}
function dessinerNenuphars(dansVue) { // sur l'eau : après les étangs
  for (const d of DECORS) if (d.nom === 'nenuphar' && dansVue(d.x, d.y, 60)) ctx.drawImage(imageDeco(d.nom, d.v), d.x - 48, d.y - 72, 96, 96);
}

// Recadrage (21/12/2026) : zone jouable réduite de 7 % de chaque côté. Tout objet qui sort de la zone, ou qui est à cheval sur son bord, est supprimé (coupe centrée : la symétrie reste exacte).
// Les bosquets perdus sont replacés un peu plus à l'intérieur (même endroit, ramené dans la zone) tant que la carte n'a pas retrouvé au moins 92 % de son bois d'origine, et seulement si la place est libre.
for (const [cle, C] of Object.entries(CARTES)) {
  const avant = C.gisements.slice(), dedans = ([x, y]) => x >= BX0 + 30 && x <= BX1 - 30 && y >= BY0 + 30 && y <= BY1 - 30;
  C.obstacles = C.obstacles.filter(o => o.x - o.r >= BX0 && o.x + o.r <= BX1 && o.y - o.r >= BY0 && o.y + o.r <= BY1);
  C.gisements = C.gisements.filter(dedans);
  const bois = l => l.reduce((s, g) => s + (g[2] || 0), 0), cible = bois(avant) * .92;
  const sites = Object.values(CONFIG.multi && CONFIG.multi.sites || {}).map(([x, y]) => [x, y]);
  const libre = (x, y) => !C.obstacles.some(o => Math.hypot(o.x - x, o.y - y) < o.r + 60) && !C.gisements.some(([gx, gy]) => Math.hypot(gx - x, gy - y) < 110)
    && !(C.reliefs || []).concat(C.passerelles || []).some(z => Math.hypot(z.x - x, z.y - y) < z.r + 45) && !(C.escarmouche ? sites : []).some(([sx, sy]) => Math.hypot(sx - x, sy - y) < 230);
  const ramener = ([x, y, q]) => [Math.round(Math.max(BX0 + 80, Math.min(BX1 - 80, x))), Math.round(Math.max(BY0 + 80, Math.min(BY1 - 80, y))), q];
  const perdus = avant.filter(g => !dedans(g)), fait = new Set();
  for (const g of perdus) {
    if (bois(C.gisements) >= cible) break;
    if (fait.has(g)) continue; fait.add(g);
    let n = ramener(g);
    const essais = [[0, 0]]; for (let rr = 60; rr <= 360; rr += 60) for (let k = 0; k < 8; k++) essais.push([Math.cos(k * .785) * rr, Math.sin(k * .785) * rr]); // si la place est prise, on cherche autour
    const okP = (x, y) => x >= BX0 + 70 && x <= BX1 - 70 && y >= BY0 + 70 && y <= BY1 - 70 && libre(x, y) && (!C.escarmouche || (() => { const mm = miroir(x, y); return libre(mm.x, mm.y) && Math.hypot(x - mm.x, y - mm.y) > 110; })());
    const e = essais.find(([dx, dy]) => okP(n[0] + dx, n[1] + dy)); if (!e) continue; n = [Math.round(n[0] + e[0]), Math.round(n[1] + e[1]), n[2]];
    if (C.escarmouche) { // par paire symétrique
      const m = miroir(g[0], g[1]), jumeau = perdus.find(p => Math.abs(p[0] - m.x) < 3 && Math.abs(p[1] - m.y) < 3); if (jumeau) fait.add(jumeau);
      const nm = miroir(n[0], n[1]);
      if (libre(n[0], n[1]) && libre(nm.x, nm.y) && Math.hypot(n[0] - nm.x, n[1] - nm.y) > 110) C.gisements.push(n, [Math.round(nm.x), Math.round(nm.y), g[2]]);
    } else if (libre(n[0], n[1])) C.gisements.push(n);
  }
  C.boisPerdu = Math.round((1 - bois(C.gisements) / (bois(avant) || 1)) * 100); // pour les tests
}
// Décors retirés près des bastions décalés (23/12/2026) : rochers et étangs trop proches du bastion (x, y d'origine)
const DECORS_RETIRES = { lac: [[2800, 300], [400, 450], [2700, 1600]], citadelle: [[400, 400]], marais: [[2890, 1050], [2700, 1640]], coeur: [[2890, 1700]] };
for (const [cle, pts] of Object.entries(DECORS_RETIRES)) CARTES[cle].obstacles = CARTES[cle].obstacles.filter(o => !pts.some(([x, y]) => o.x === x && o.y === y));
// Bosquets collés aux bastions ou aux camps de départ (bases décalées le 23/12/2026) : poussés, par paires symétriques, à la place libre la plus proche
for (const C of Object.values(CARTES)) {
  if (!C.escarmouche) continue;
  const bats = Object.values(CONFIG.multi.sites).flatMap(([x, y, sx, sy]) => [[x, y, 58], [x + 190 * sx, y + 60 * sy, 38]]);
  const colle = (x, y, m) => bats.some(([bx, by, h]) => Math.hypot(Math.max(Math.abs(x - bx) - h, 0), Math.max(Math.abs(y - by) - h, 0)) < m);
  const relief = (C.reliefs || []).concat(C.passerelles || []);
  for (const g of C.gisements) {
    if (!colle(g[0], g[1], 45)) continue;
    const m = miroir(g[0], g[1]), j = C.gisements.find(q => q !== g && Math.abs(q[0] - m.x) < 3 && Math.abs(q[1] - m.y) < 3);
    const ok = (x, y) => x > BX0 + 50 && x < BX1 - 50 && y > BY0 + 50 && y < BY1 - 50 && !colle(x, y, 60) && !C.obstacles.some(o => Math.hypot(o.x - x, o.y - y) < o.r + 50)
      && !relief.some(z => Math.hypot(z.x - x, z.y - y) < z.r + 45) && !C.gisements.some(q => q !== g && q !== j && Math.hypot(q[0] - x, q[1] - y) < 60);
    boucle: for (let r = 20; r <= 300; r += 20) for (let k = 0; k < 16; k++) {
      const x = Math.round(g[0] + Math.cos(k * Math.PI / 8) * r), y = Math.round(g[1] + Math.sin(k * Math.PI / 8) * r), n = miroir(x, y);
      if (!ok(x, y) || (j && !ok(n.x, n.y))) continue;
      g[0] = x; g[1] = y; if (j) { j[0] = n.x; j[1] = n.y; } break boucle;
    }
  }
}
let carteActive = 'clairiere';
// Hauteur (en pixels à l'écran) d'une colline au point (x, y) : bosse douce en cosinus, bord un peu irrégulier. 0 hors des collines.
function hauteurColline(z, x, y) {
  const ry = z.r * .8, a = Math.atan2(y - z.y, x - z.x), f = .93 + .05 * Math.sin(a * 3 + z.x) + .02 * Math.sin(a * 7 + z.y);
  const d = Math.hypot((x - z.x) / z.r, (y - z.y) / ry) / f; if (d >= 1) return 0;
  return z.r * .3 * (1 + Math.cos(Math.PI * d)) / 2;
}
// Plateau : dessus plat à PLATEAU.haut pixels, falaise abrupte, deux rampes (gauche et droite) de PLATEAU.rampe de long et 2 × PLATEAU.large de large
const PLATEAU = { haut: 40, rampe: 95, large: 40 };
function hauteurPlateau(z, x, y) {
  const ry = z.r * .8, dx = x - z.x, dy = y - z.y, d = Math.hypot(dx / z.r, dy / ry), H = PLATEAU.haut;
  let h = d < 1 ? H : d < 1.035 ? H * (1 - (d - 1) / .035) : 0;
  const ady = Math.abs(dy); if (ady < PLATEAU.large) {
    const rim = z.r * Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2)), u = (Math.abs(dx) - rim) / PLATEAU.rampe;
    if (u > -.1 && u < 1) h = Math.max(h, H * (1 - Math.max(0, u)) * Math.min(1, (PLATEAU.large - ady) / 4));
  }
  return h;
}
function hauteurSol(x, y) { let h = 0; for (const z of RELIEFS) h = Math.max(h, z.type === 'colline' ? hauteurColline(z, x, y) : hauteurPlateau(z, x, y)); return h; }
let OBSTACLES = [], FORMES = [], RELIEFS = [], MURETS = []; // MURETS : petits cercles posés sur le bord des plateaux, sauf aux deux rampes
// Relief sous le point (x, y) : renvoie ses multiplicateurs (CONFIG.reliefs) ou null
function reliefEn(x, y) { for (const z of RELIEFS) if (Math.hypot(x - z.x, y - z.y) < z.r) return CONFIG.reliefs[z.type]; return null; }
const estEtang = i => !!OBSTACLES[i].etang;
function chargerCarte(cle) {
  carteActive = CARTES[cle] ? cle : 'clairiere';
  OBSTACLES = CARTES[carteActive].obstacles;
  RELIEFS = CARTES[carteActive].reliefs || [];
  MURETS = []; // un plateau n'est accessible que par ses deux rampes (aux extrémités gauche et droite) : le reste du bord est un mur
  for (const z of RELIEFS) if (z.type === 'plateau') {
    const ry = z.r * .8, n = Math.round(2 * Math.PI * z.r * .9 / 20);
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, px = z.x + Math.cos(a) * z.r, py = z.y + Math.sin(a) * ry; if (Math.abs(py - z.y) > 50) MURETS.push({ x: px, y: py, r: 12 }); }
  }
  // Forme irrégulière (déterministe) de chaque rocher, pour le dessin uniquement
  FORMES = OBSTACLES.map((o, k) => Array.from({ length: 11 }, (_, i) => {
    const a = i / 11 * Math.PI * 2, n = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
    const f = 0.82 + 0.18 * (n - Math.floor(n));
    return { x: o.x + Math.cos(a) * o.r * f, y: o.y + Math.sin(a) * o.r * f };
  }));
  motif = null; ROCHES = []; preparerAmbiance();
  dessinerTerrain();
}
