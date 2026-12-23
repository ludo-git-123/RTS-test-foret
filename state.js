// =====================================================================
// 2. ÉTAT DU JEU
// =====================================================================
let etat = null;          // tout ce qui est sauvegardable (JSON)
let tirs = [], effets = [], marqueur = null, selectionRect = null;
let placement = null;     // { type } quand le joueur place un bâtiment
let inspecte = null;      // id d'un ennemi cliqué (pour voir ses stats)
const index = new Map();  // id -> unité ou bâtiment (reconstruit à chaque image)

// Missions 2 à 6 : les Ronces sont un peu plus coriaces (CONFIG.campagne)
const campagneRenforcee = camp => camp === 'rouge' && etat && etat.mode && etat.mode.type === 'campagne' && (etat.mode.mission || 1) > 1;
const plusDur = () => { const D = CONFIG.campagne.plusDur; return etat && etat.mode && etat.mode.type === 'campagne' && D.missions.includes(etat.mode.mission || 1) ? D : null; };
function creerUnite(camp, type, x, y) {
  const u = creerUniteBase(camp, type, x, y);
  const kf = bonusPvForge(camp, type); if (kf !== 1) u.pv = u.pvMax = Math.round(u.pv * kf); // Forge : fourrures épaisses
  const ka = augK('pv', camp); if (ka !== 1 && type !== 'ouvrier' && type !== 'heros') u.pv = u.pvMax = Math.round(u.pv * ka); // augmentation « Peaux de pierre »
  if (campagneRenforcee(camp)) u.pv = u.pvMax = Math.round(u.pv * CONFIG.campagne.pvEnnemis);
  if (camp === 'rouge' && plusDur()) u.pv = u.pvMax = Math.round(u.pv * plusDur().pv);
  if (camp === 'rouge' && enCoop()) u.pv = u.pvMax = Math.round(u.pv * coopK().pvEnnemis); // coop : ennemis plus coriaces
  return u;
}
const renforts = n => { if (n <= 0) return 0; const e = n * (etat.mode.type === 'campagne' ? CONFIG.campagne.effectifs : 1) * (enCoop() ? coopK().renforts : 1); return Math.max(1, Math.round(campagneRenforcee('rouge') ? e * CONFIG.campagne.renfortsEnnemis * (plusDur() ? plusDur().renforts : 1) * (etat.mission && etat.mission.temps < CONFIG.campagne.debutDur.jusqua && !(CONFIG.campagne.debutDur.sauf || []).includes(etat.mission.numero) ? CONFIG.campagne.debutDur.renforts : 1) : e)); };
function creerUniteBase(camp, type, x, y) {
  return {
    id: etat.prochainId++, camp, type, x, y, pv: CONFIG.unites[type].pv,
    chemin: [],        // points de passage à suivre
    poursuite: null,   // id de l'ennemi (unité ou bâtiment) à attaquer
    tache: null,       // récolte pour les ouvriers
    charge: 0,         // cristaux transportés
    vague: false,      // unité rouge envoyée à l'attaque
    repath: 0, recharge: 0, coince: 0, sel: false,
    dir: 1, anim: Math.random() * 10,  // orientation (1 = vers la droite) et phase d'animation
    ordres: [],                         // file d'attente d'ordres (Maj + clic droit)
    nom: nomAleatoire(type), victimes: 0, flash: 0, hop: 0, // nom, ennemis abattus, effets visuels
    teinte: (Math.random() - .5) * .14                      // chaque animal a un pelage un peu différent
  };
}
function creerBatiment(camp, type, x, y) {
  return {
    id: etat.prochainId++, camp, type, x, y, pv: CONFIG.batiments[type].pv,
    file: [], progres: 0, ralliement: null, sel: false, recharge: 0,
    recherche: null,                     // Forge : { cle, progres } pendant une amélioration
    enChantier: false, construction: 0,  // secondes de construction déjà faites
    flash: 0
  };
}
// Le ratel héros : il arrive à côté du bastion (au début, et quand il revient après être tombé)
function appelerHeros(debut) {
  const qg = etat.batiments.find(b => b.camp === 'bleu' && b.type === 'qg' && !b.enChantier);
  if (!qg) return false;
  if (etat.unites.some(u => u.camp === 'bleu' && u.type === 'heros')) return true;
  const u = creerUnite('bleu', 'heros', qg.x + 80, qg.y - 90);
  u.nom = nomHeros(); u.rageRecharge = 0;
  if (rpgActif()) appliquerStatsHeros(u);
  etat.unites.push(u); etat.herosRetour = 0;
  if (!debut) { // il jaillit du bastion d'un grand bond
    u.saut = u.sautMax = CONFIG.heros.arrivee.saut; u.sautDe = { x: qg.x, y: qg.y - 20 }; u.dir = 1;
    son('rugit', qg.x, qg.y);
  }
  return true;
}
function atterrirHeros(u) { // le ratel retombe : onde de choc, poussière, rugissement
  const A = CONFIG.heros.arrivee;
  u.cri = .5; secouer(A.secousse); son('coup', u.x, u.y); son('effondre', u.x, u.y);
  effets.push({ type: 'onde', x: u.x, y: u.y, r: A.onde, t: .7, max: .7 },
              { type: 'pouf', x: u.x, y: u.y + 6, r: 40, couleur: '#8a6a45', t: .8, max: .8 },
              { type: 'echo', x: u.x, y: u.y, r: 60, t: .9, max: .9 }, { type: 'echo', x: u.x, y: u.y, r: 100, t: 1.2, max: 1.2 });
  for (const e of etat.unites) { // les ennemis proches sont repoussés
    if (e.camp === u.camp || e.saut > 0) continue;
    const dx = e.x - u.x, dy = e.y - u.y, d = Math.hypot(dx, dy);
    if (d > 0 && d < A.onde) { const k = A.repousse * (1 - d / A.onde) / d; e.x += dx * k; e.y += dy * k; e.flash = .12; }
  }
  signaler(`${u.nom} est de retour !`, true);
}
function rageHeros(cible) { // touche R ou bouton : le ratel sélectionné entre en rage
  const u = cible || etat.unites.find(v => v.sel && v.type === 'heros'); if (!u) return false;
  if (estInvite()) { if (u.rageRecharge > 0) signaler(`Rage prête dans ${Math.ceil(u.rageRecharge)} s`); else coopOrdre({ c: 'rage', u: u.id }); return true; }
  const R = CONFIG.heros.rage;
  if (u.rageRecharge > 0) { signaler(`Rage prête dans ${Math.ceil(u.rageRecharge)} s`); return true; }
  u.rage = R.duree; u.rageRecharge = Math.max(5, R.recharge * augK('rageRecharge')); u.cri = .5; secouer(3);
  son('cor'); signaler(`${u.nom} entre en rage !`, true);
  effets.push({ type: 'echo', x: u.x, y: u.y, r: 34, t: .6, max: .6 });
  signature = '';
  return true;
}
function creerNoeud(x, y, quantite) { return { id: etat.prochainId++, x, y, quantite, max: quantite }; }
function creerRonce(x, y) { const n = creerNoeud(x, y, CONFIG.ronces.quantite); n.ronce = true; return n; } // buisson de ronces : se coupe comme du bois

// Réglages du bot pour la partie en cours (difficulté choisie au menu)
const IA = () => {
  const P = { ...CONFIG.ia, ...(CONFIG.difficultes[etat && etat.mode && etat.mode.difficulte] || {}) };
  if (enCoop()) { const C = coopK(); P.bonusRecolte *= C.recolteBot; P.croissanceVague *= C.vagues; P.tailleVagueMax = Math.round((P.tailleVagueMax || 13) * C.vagues); P.ouvriersCible = Math.round((P.ouvriersCible || 8) * 1.3); }
  return P;
};
const numMission = () => etat && etat.mode && etat.mode.type === 'campagne' ? (etat.mode.mission || 1) : 0;
const tVague = t => numMission() > 1 ? t * CONFIG.campagne.rythmeVagues * (plusDur() ? plusDur().vagues : 1) : t;      // heure d'une vague prévue

// Multijoueur : chaque case du salon (joueur ou bot) reçoit un emplacement de départ : un bastion, un camp, 4 castors et 3 lynx.
// Un joueur porte le numéro j (1 = l'hôte) ; un bot le numéro f, avec son propre ordi (ia) et son propre bois. Les humains d'une même équipe se partagent le bois.
// Le plan d'une partie multijoueur : une case par joueur ou bot, dans l'ordre des équipes (la case 0 est l'hôte)
function planMulti(mode) {
  const M = CONFIG.multi, F = M.formats[mode.multi.format] || M.formats['1v1'], cases = mode.multi.cases || [], plan = [], nbBot = {};
  let k = 0, nj = 0;
  F.equipes.forEach((sites, ti) => sites.forEach(cle => {
    const camp = M.camps[ti], c = cases[k++] || { humain: false }, humain = c.humain !== false, slot = { camp, site: cle, humain, j: 0, f: 0 };
    if (humain) slot.j = ++nj; else slot.f = nbBot[camp] = (nbBot[camp] || 0) + 1;
    plan.push(slot);
  }));
  return plan;
}
// 1v1v1 : les trois départs ont le même bois, aux mêmes distances du bastion : 7 bosquets proches (PROCHES_1V1V1) et 6 autres entre 450 et 700.
// On retire ce qui est en trop et on ajoute ce qui manque, toujours aux mêmes places ; la carte des autres modes ne change pas
const PROCHES_1V1V1 = [120, 130, 140, 225, 255, 285, 315], LOIN_1V1V1 = 6, RAPPROCHE_CW = 36 /* au centre-ouest, les castors font un petit détour pour rentrer : bosquets un peu plus près pour récolter autant (mesuré) */; // distances depuis le MUR du bastion (il est carré : le trajet des castors est ainsi le même dans toutes les directions)
function garnirBois(sites) {
  const M = CONFIG.multi, C = CARTES[etat.carte], relief = (C.reliefs || []).concat(C.passerelles || []), dist = (n, s) => Math.hypot(n.x - s[0], n.y - s[1]);
  const seul = (n, s) => sites.every(t => t === s || dist(n, t) >= 700); // à portée de ce départ seulement
  const libre = (x, y) => x > BX0 + 60 && x < BX1 - 60 && y > BY0 + 60 && y < BY1 - 60 && !OBSTACLES.some(o => Math.hypot(o.x - x, o.y - y) < o.r + 50) && !relief.some(z => Math.hypot(z.x - x, z.y - y) < z.r + 45)
    && !etat.noeuds.some(n => Math.hypot(n.x - x, n.y - y) < 90) && !etat.batiments.some(b => Math.hypot(b.x - x, b.y - y) < tailleBat(b) + 85);
  const roche = (n, s) => OBSTACLES.some(o => { for (let k = .15; k < 1; k += .1) if (Math.hypot(s[0] + (n.x - s[0]) * k - o.x, s[1] + (n.y - s[1]) * k - o.y) < o.r + 24) return true; return false; }); // un rocher ou une mare coupe le chemin
  etat.noeuds = etat.noeuds.filter(n => sites.every(s => dist(n, s) >= 450));
  for (const s of sites) {
    const fuite = Math.atan2(...[1, 0].map(k => sites.reduce((a, t) => a + s[k] - t[k], 0))), abri = (Math.floor(fuite / (Math.PI / 2)) + .5) * Math.PI / 2; // du côté opposé aux deux adversaires, toujours en diagonale (même trajet pour tous)
    const poser = (r, strict, mur) => { for (let k = 0; k < 48; k++) {
      const a = abri + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 24, d = r + (mur ? CONFIG.batiments.qg.taille / 2 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) : 0), n = { x: Math.round(s[0] + Math.cos(a) * d), y: Math.round(s[1] + Math.sin(a) * d) };
      if (libre(n.x, n.y) && (!strict || (seul(n, s) && !roche(n, s)))) { etat.noeuds.push(creerNoeud(n.x, n.y, CONFIG.boisParBosquet)); return true; }
    } return false; };
    for (const r0 of PROCHES_1V1V1) { const r = r0 - (s === M.sites.CW ? RAPPROCHE_CW : 0); poser(r, true, true) || poser(r, false, true); }
    const loin = () => etat.noeuds.filter(n => { const d = dist(n, s); return d >= 450 && d < 700; });
    for (const n of loin().filter(n => seul(n, s)).sort((a, b) => dist(b, s) - dist(a, s)).slice(0, Math.max(0, loin().length - LOIN_1V1V1))) etat.noeuds = etat.noeuds.filter(v => v !== n);
    for (const r of [480, 530, 580, 630, 680, 500, 550, 600, 650]) if (loin().length < LOIN_1V1V1) poser(r, true);
  }
}
function demarrerMulti(mode, P) {
  const M = CONFIG.multi, F = M.formats[mode.multi.format] || M.formats['1v1'];
  etat.camps = F.equipes.map((_, i) => M.camps[i]);
  etat.joueurs = planMulti(mode); etat.bots = [];
  etat.cristaux = { bleu: 0, rouge: 0, vert: 0 };
  let ib = 0;
  etat.joueurs.forEach(slot => {
    const camp = slot.camp;
    if (slot.humain) etat.cristaux[camp] += CONFIG.boisEscarmouche;
    else {
      etat.bots.push({ camp, f: slot.f, ia: { chrono: P.premiereVague + (etat.camps.length > 2 ? 0 : ib * M.decalageBots), taille: P.tailleVague, numero: 1, reflexion: .2 + ib * .08 }, bois: P.boisDepart || CONFIG.cristauxDepart });
      ib++;
    }
  });
  const propre = (slot, e) => { if (slot.humain) e.j = slot.j; else e.f = slot.f; return e; };
  const pt = (slot, dx, dy) => { const [x, y, sx, sy] = M.sites[slot.site]; return { x: x + dx * sx, y: y + dy * sy }; };
  for (const s of etat.joueurs) {
    const q = pt(s, 0, 0), c = pt(s, 190, 60);
    etat.batiments.push(propre(s, creerBatiment(s.camp, 'qg', q.x, q.y)), propre(s, creerBatiment(s.camp, 'caserne', c.x, c.y)));
  }
  if (mode.multi.format === '1v1v1') garnirBois(etat.joueurs.map(s => M.sites[s.site]));
  construireGrille();
  for (const s of etat.joueurs) {
    for (let i = 0; i < 4; i++) { const p = pt(s, -80 + i * 45, -100), u = propre(s, creerUnite(s.camp, 'ouvrier', p.x, p.y)); etat.unites.push(u); envoyerRecolter(u, noeudLePlusProche(u.x, u.y)); }
    for (let i = 0; i < 3; i++) { const p = pt(s, 150 + i * 40, -60); etat.unites.push(propre(s, creerUnite(s.camp, 'soldat', p.x, p.y))); }
  }
  etat.ia = (etat.bots[0] && etat.bots[0].ia) || { chrono: 99999, taille: 99, numero: 1, reflexion: 0 };
  const monCamp = (typeof COOP !== 'undefined' && COOP.campMoi) || 'bleu';
  etat.alliesN = etat.joueurs.filter(s => s.camp === monCamp).length; // nombre de joueurs et bots dans MON équipe (pour distinguer les alliés)
}
function nouvellePartie(mode = { type: 'escarmouche', difficulte: 'moyen' }) {
  const P = { ...CONFIG.ia, ...(mode.type === 'campagne' ? {} : CONFIG.difficultes[mode.difficulte] || {}) };
  etat = {
    version: 7, mode, lancee: false, prochainId: 1, fin: null, temps: 0,
    unites: [], batiments: [], noeuds: [],
    cristaux: { bleu: mode.type === 'campagne' ? CONFIG.cristauxDepart : CONFIG.boisEscarmouche, rouge: P.boisDepart || CONFIG.cristauxDepart, vert: 0 },
    groupes: {},   // groupes de contrôle : { 1: { unites: [ids], bat: id } }
    ameliorations: { bleu: [], rouge: [], vert: [] }, // améliorations de la Forge déjà acquises
    ia: { chrono: P.premiereVague, taille: P.tailleVague, numero: 1, reflexion: 0 },
    stats: { bois: { bleu: 0, rouge: 0, vert: 0 }, produits: { bleu: 0, rouge: 0, vert: 0 }, pertes: { bleu: 0, rouge: 0, vert: 0 } },
    mission: null,
    explore: new Array(FW * FH).fill(0),
    cam: { x: 0, y: 0, z: zoomParDefaut() }
  };
  // Chaque mission a sa carte ; l'escarmouche se joue dans la clairière
  etat.carte = mode.type === 'campagne' ? MISSIONS[(mode.mission || 1) - 1].carte : (CARTES[mode.carte] && CARTES[mode.carte].escarmouche ? mode.carte : 'clairiere'); // escarmouche : la carte choisie
  chargerCarte(etat.carte);
  for (const [x, y, q] of CARTES[etat.carte].gisements) etat.noeuds.push(creerNoeud(x, y, q));
  { const F = CARTES[etat.carte].enFeu; if (F) for (const n of etat.noeuds) if (Math.hypot(n.x - F.x, n.y - F.y) < F.r) n.feu = F.duree; } // forêt brûlée : bosquets du centre encore en feu

  if (mode.type === 'campagne') {
    MISSIONS[(mode.mission || 1) - 1].preparer();
  }
  else if (mode.multi) demarrerMulti(mode, P);
  else {
    const pos = { bleu: (x, y) => ({ x, y }), rouge: miroir };
    for (const camp of ['bleu', 'rouge']) {
      const q = pos[camp](490, 1580), c = pos[camp](680, 1640);
      etat.batiments.push(creerBatiment(camp, 'qg', q.x, q.y), creerBatiment(camp, 'caserne', c.x, c.y));
    }
    construireGrille();
    for (const camp of ['bleu', 'rouge']) {
      for (let i = 0; i < 4; i++) {
        const p = pos[camp](340 + i * 45, 1480);
        const u = creerUnite(camp, 'ouvrier', p.x, p.y);
        etat.unites.push(u);
        envoyerRecolter(u, noeudLePlusProche(u.x, u.y));
      }
      for (let i = 0; i < 3; i++) { // 3 lynx de chaque côté (pas de héros en escarmouche)
        const p = pos[camp](570 + i * 40, 1500);
        etat.unites.push(creerUnite(camp, 'soldat', p.x, p.y));
      }
    }
  }
  if (rpgActif()) { // campagne RPG : pas d'armée au départ (rendue en bois), le ratel arrive seul
    const armee = etat.unites.filter(u => u.camp === 'bleu' && u.type !== 'ouvrier' && u.type !== 'heros' && !u.chef && !u.commando); // commando : troupe donnée par la mission (infiltration), gardée
    etat.cristaux.bleu += Math.round(armee.reduce((a, u) => a + CONFIG.unites[u.type].cout, 0) * CONFIG.campagne.rpg.compensation);
    etat.unites = etat.unites.filter(u => !armee.includes(u));
  }
  const boisRond = () => { if (mode.type === 'campagne') etat.cristaux.bleu = Math.ceil(etat.cristaux.bleu / 100) * 100; }; // campagne : bois de départ arrondi à la centaine supérieure
  boisRond();
  if (mode.coop) { // coop : le joueur 2 reçoit une copie des animaux de départ ; Brisecroc et les bâtiments sont partagés
    const C = CONFIG.coop;
    for (const u of etat.unites.filter(v => v.camp === 'bleu')) {
      u.j = 1;
      const v = creerUnite('bleu', u.type, u.x + 28, u.y + 46); v.j = 2; etat.unites.push(v);
      if (v.type === 'ouvrier') envoyerRecolter(v, noeudLePlusProche(v.x, v.y));
    }
    etat.cristaux.bleu = Math.round(etat.cristaux.bleu * (mode.type === 'escarmouche' ? C.escarmouche.boisDepart : C.boisDepart)); // coop escarmouche : 200 bois chacun (réserve commune)
    boisRond();
    etat.ia.taille = Math.round(etat.ia.taille * coopK().vagues);
  }
  if (mode.type === 'escarmouche' && mode.coop && CONFIG.coop.escarmouche.ordis >= 2) { // deuxième clan des Ronces, en bas à droite, avec son propre ordi et son bois (coop, et cartes à deux ennemis même en solo)
    for (const e of [...etat.unites, ...etat.batiments]) if (e.camp === 'rouge') e.f = 1;
    etat.batiments.push(Object.assign(creerBatiment('rouge', 'qg', 2730, 1640), { f: 2 }), Object.assign(creerBatiment('rouge', 'caserne', 2540, 1700), { f: 2 }));
    if (!CARTES[etat.carte].deuxOrdis) for (const [x, y, q] of [[2960, 1400, 1200], [2840, 1420, 1200]]) etat.noeuds.push(creerNoeud(x, y, q)); // (les cartes à deux ennemis ont déjà ces bosquets)
    construireGrille();
    for (let i = 0; i < 4; i++) { const u = creerUnite('rouge', 'ouvrier', 2680 + i * 45, 1530); u.f = 2; etat.unites.push(u); envoyerRecolter(u, noeudLePlusProche(u.x, u.y)); }
    for (let i = 0; i < 3; i++) { const u = creerUnite('rouge', 'soldat', 2500 + i * 40, 1580); u.f = 2; etat.unites.push(u); }
    etat.ia2 = { ...etat.ia, chrono: etat.ia.chrono + CONFIG.coop.escarmouche.decalage2, reflexion: .25 };
    etat.bois2 = etat.cristaux.rouge;
  }
  if (mode.type === 'campagne') appelerHeros(true); // l'écureuil héros : seulement en campagne
  tirs = []; effets = []; marqueur = null; selectionRect = null; placement = null; inspecte = null;
  indexer();
  centrerSurQG();
  document.getElementById('fin').classList.remove('on');
  initDecor(); vitesse = 1; basculerPause(false); $('val-vitesse').textContent = '×1';
}
