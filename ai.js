// --- IA du camp rouge : économie, défense, vagues d'attaque ---
function choisirUniteIA(b) {
  const malin = IA().malin;
  if (b.type === 'usine') return malin && Math.random() < 0.4 ? 'ratel' : 'tank';
  if (!malin) return Math.random() < 0.6 ? 'soldat' : 'tireur';
  // Dur : s'adapte à l'adversaire. Beaucoup de porcs-épics en face → des lynx rapides ; sinon plus de tireurs derrière les lignes.
  const bleus = etat.unites.filter(u => u.camp === 'bleu' && u.type !== 'ouvrier');
  const tireurs = bleus.filter(u => u.type === 'tireur').length;
  const partTireurs = bleus.length ? tireurs / bleus.length : 0;
  return Math.random() < (partTireurs > 0.35 ? 0.7 : 0.45) ? 'soldat' : 'tireur';
}
// Cherche un emplacement libre autour de la base (vers le centre de la carte pour une tour)
function trouverEmplacement(type, centre) {
  const versCentre = Math.atan2(H / 2 - centre.y, L / 2 - centre.x);
  const depart = type === 'tour' ? versCentre : versCentre + Math.PI * 0.75;
  for (let r = 170; r <= 560; r += 45) for (let k = 0; k < 16; k++) {
    const a = depart + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 8;
    const x = centre.x + Math.cos(a) * r, y = centre.y + Math.sin(a) * r;
    if (emplacementValide(type, x, y, 'rouge')) return { x, y };
  }
  return null;
}
// Ce que l'IA veut construire maintenant (un chantier à la fois)
function constructionIA(rouges, centre) {
  const ia = etat.ia, mes = etat.batiments.filter(b => b.camp === 'rouge');
  const chantier = mes.find(b => b.enChantier);
  const ouvriers = rouges.filter(u => u.type === 'ouvrier');
  if (chantier) {
    if (!ouvriers.some(u => u.tache && u.tache.bat === chantier.id)) {
      const o = plusProcheUnite(chantier.x, chantier.y, 'rouge', Infinity, v => v.type === 'ouvrier');
      if (o) { o.tache = { etat: 'construire', bat: chantier.id }; o.chemin = []; }
    }
    return null;
  }
  const nb = t => mes.filter(b => b.type === t).length;
  let veut = null, spot = null;
  const P = IA(), nbBases = nb('qg');
  if (population('rouge') + 3 >= popMax('rouge') && popMax('rouge') < limitePop()) veut = 'habitat';
  else if (P.expansions && nbBases < 1 + P.expansions && bonMomentBastion(P, mes, rouges, ouvriers) && (spot = emplacementExpansion(centre))) veut = 'qg'; // nouveau bastion près d'un autre bosquet
  else if (ia.numero >= 2 && !nb('usine')) veut = 'usine';
  else if (etat.temps >= P.forgeTemps && !nb('forge') && etat.cristaux.rouge >= (P.forgeBois || 0)) veut = 'forge'; // forgeBois (dur) : seulement s'il a du bois en réserve, sans arrêter d'entraîner pour économiser
  else if (etat.temps > 120 && nb('tour') < 1) veut = 'tour';
  else if (etat.cristaux.rouge > 350 && nb('caserne') < 2) veut = 'caserne';
  else if (P.malin && etat.cristaux.rouge > 450 && ia.numero >= 3 && nb('caserne') < 3) veut = 'caserne';
  else if (ia.numero >= 3 && nb('tour') < 3) veut = 'tour';
  if (!veut || !ouvriers.length) return null;
  if (etat.cristaux.rouge < CONFIG.batiments[veut].cout) return veut; // l'IA économise
  spot = spot || trouverEmplacement(veut, centre);
  if (!spot) return null;
  const o = plusProcheUnite(spot.x, spot.y, 'rouge', Infinity, v => v.type === 'ouvrier');
  placer('rouge', veut, spot.x, spot.y, [o]);
  if (veut === 'qg') ia.tBastion = etat.temps;
  return null;
}
// Le bot juge s'il est temps de bâtir un nouveau bastion (moyen et dur, tous les formats) — 23/12/2026
//   jamais si des ennemis menacent ses bâtiments, ni juste après le précédent
//   manque de bois autour de ses bastions : il s'étend dès qu'il a de quoi se défendre
//   sinon, seulement s'il est en forme : assez de castors, une armée assez grande, et pas de déroute en cours
function bonMomentBastion(P, mes, rouges, ouvriers) {
  const ia = etat.ia, bastions = mes.filter(b => b.type === 'qg'), armee = rouges.filter(u => u.type !== 'ouvrier' && !u.fixe);
  if (etat.temps < P.expansionTemps * .6 || etat.temps - (ia.tBastion ?? -1e9) < P.expansionIntervalle) return false;
  if (mes.some(b => plusProcheUnite(b.x, b.y, 'bleu', P.rayonDefense, u => u.type !== 'ouvrier' && u.type !== 'hibou'))) return false;
  const bois = etat.noeuds.reduce((s, n) => s + (!n.ronce && bastions.some(b => Math.hypot(b.x - n.x, b.y - n.y) < 700) ? n.quantite : 0), 0);
  if (bois < P.expansionBois * Math.max(1, bastions.length)) return ouvriers.length >= 4 && armee.length >= P.expansionArmee / 2;
  return etat.temps >= P.expansionTemps && ouvriers.length >= P.ouvriersCible - 2 && armee.length >= P.expansionArmee;
}
// Nouveau bastion : près du bosquet libre le plus proche, loin des bastions existants et du clan du Lac
function emplacementExpansion(centre) {
  const loin = (n, d, f) => !etat.batiments.some(b => f(b) && Math.hypot(b.x - n.x, b.y - n.y) < d);
  const noeuds = etat.noeuds.filter(n => n.quantite > 400 && loin(n, 520, b => b.type === 'qg') && loin(n, 650, b => b.camp === 'bleu'))
    .sort((a, b) => distanceA(centre, a) - distanceA(centre, b));
  for (const n of noeuds.slice(0, 3)) {
    const a0 = Math.atan2(centre.y - n.y, centre.x - n.x);
    for (let r = 150; r <= 270; r += 40) for (let k = 0; k < 12; k++) {
      const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 6, x = n.x + Math.cos(a) * r, y = n.y + Math.sin(a) * r;
      if (emplacementValide('qg', x, y, 'rouge')) return { x, y };
    }
  }
  return null;
}
// Le bot achète les améliorations de sa forge, dans l'ordre de CONFIG.ia.ordreForge.
// Renvoie true quand il économise du bois pour la prochaine (il n'entraîne rien en attendant).
function rechercheIA() {
  const forge = etat.batiments.find(b => b.camp === 'rouge' && b.type === 'forge' && !b.enChantier && !b.recherche);
  if (!forge) return false;
  const cle = IA().ordreForge.find(c => amelioDispo('rouge', c) && !enRecherche('rouge', c));
  if (!cle) return false;
  if (etat.cristaux.rouge >= CONFIG.ameliorations[cle].cout) { lancerRecherche(forge, cle); return false; }
  return true;
}
const autour = b => etat.unites.filter(u => u.camp === 'rouge' && u.type === 'ouvrier' && Math.hypot(u.x - b.x, u.y - b.y) < 500).length;
// Coop : deux ordis dans le même camp rouge. Chacun réfléchit à son tour, en ne voyant que ses propres animaux, bâtiments et bois.
// Multijoueur : chaque bot (de n'importe quelle équipe) réfléchit à son tour, en ne voyant que ses propres animaux et bâtiments.
// Pendant sa réflexion, on re-étiquette les camps : lui = « rouge », ses ennemis (toutes les autres équipes) = « bleu », ses alliés = « cache » (invisibles).
function penserLesBots(dt) {
  for (const bot of etat.bots) {
    const ia = bot.ia;
    ia.chrono -= dt;
    if ((ia.reflexion -= dt) > 0) continue;
    const avant = new Map();
    // chacun contre tous (1v1v1) : le bot alterne ses vagues entre ses adversaires au lieu de toujours viser le plus proche (sinon l'un des trois se fait attaquer par les deux autres)
    const ennemis = etat.camps.filter(c => c !== bot.camp && etat.batiments.some(b => b.camp === c && b.type === 'qg' && b.pv > 0));
    bot.cibleReel = ennemis.length > 1 ? ennemis[(ia.numero + etat.bots.indexOf(bot)) % ennemis.length] : null;
    for (const e of etat.unites) { avant.set(e, e.camp); e.cr = e.camp; e.camp = e.camp === bot.camp ? (e.f === bot.f ? 'rouge' : 'cache') : 'bleu'; }
    for (const e of etat.batiments) { avant.set(e, e.camp); e.cr = e.camp; e.camp = e.camp === bot.camp ? (e.f === bot.f ? 'rouge' : 'cache') : 'bleu'; }
    const ia0 = etat.ia, bois0 = etat.cristaux.rouge, am0 = etat.ameliorations.rouge;
    etat.ia = ia; etat.cristaux.rouge = bot.bois; etat.ameliorations.rouge = etat.ameliorations[bot.camp]; etat.penseur = bot;
    try { penserIA(0); }
    finally {
      for (const e of etat.unites) { if (avant.has(e)) e.camp = avant.get(e); else { e.camp = bot.camp; e.f = bot.f; } } // (un animal créé pendant la réflexion : à ce bot)
      for (const e of etat.batiments) { if (avant.has(e)) e.camp = avant.get(e); else { e.camp = bot.camp; e.f = bot.f; } }
      bot.bois = etat.cristaux.rouge; etat.cristaux.rouge = bois0; etat.ameliorations.rouge = am0; etat.ia = ia0; etat.penseur = null;
    }
  }
}
function penserLesIA(dt) {
  if (etat.bots) return penserLesBots(dt);
  if (!etat.ia2) return penserIA(dt);
  for (const f of [1, 2]) {
    const caches = [];
    for (const e of etat.unites) if (e.camp === 'rouge' && (e.f || 1) !== f) { e.camp = 'cache'; caches.push(e); }
    for (const e of etat.batiments) if (e.camp === 'rouge' && (e.f || 1) !== f) { e.camp = 'cache'; caches.push(e); }
    const ia1 = etat.ia, bois1 = etat.cristaux.rouge;
    if (f === 2) { etat.ia = etat.ia2; etat.cristaux.rouge = etat.bois2; }
    try { penserIA(dt); }
    finally {
      for (const e of etat.unites) if (e.camp === 'rouge' && e.f == null) e.f = f;
      for (const e of etat.batiments) if (e.camp === 'rouge' && e.f == null) e.f = f;
      if (f === 2) { etat.ia2 = etat.ia; etat.bois2 = etat.cristaux.rouge; etat.ia = ia1; etat.cristaux.rouge = bois1; }
      for (const e of caches) e.camp = 'rouge';
    }
  }
}
function penserIA(dt) {
  const ia = etat.ia;
  ia.chrono -= dt;
  if ((ia.reflexion -= dt) > 0) return;
  const P = IA(), campagne = etat.mode.type === 'campagne', eco = !campagne;
  ia.reflexion = P.reflexion;

  const rouges = etat.unites.filter(u => u.camp === 'rouge');
  const qg = etat.batiments.find(b => b.camp === 'rouge' && b.type === 'qg' && !b.enChantier);
  const casernes = etat.batiments.filter(b => b.camp === 'rouge' && b.type === 'caserne');
  const centre = qg || etat.batiments.find(b => b.camp === 'rouge');
  const armee = rouges.filter(u => u.type !== 'ouvrier' && !u.fixe);

  if (centre) {
  // Économie : des ouvriers d'abord, puis les bâtiments, puis l'armée (en campagne : seulement là où le bot a un vrai bastion)
  if (eco) {
    const bastions = etat.batiments.filter(b => b.camp === 'rouge' && b.type === 'qg' && !b.enChantier);
    const nbOuvriers = rouges.filter(u => u.type === 'ouvrier').length + bastions.reduce((s, b) => s + b.file.length, 0);
    const cible = P.ouvriersCible + Math.max(0, bastions.length - 1) * (P.ouvriersParBase || 0);
    if (nbOuvriers < cible) { // le bastion qui a le moins de castors autour en entraîne un
      const moins = bastions.filter(b => !b.file.length).sort((a, b) => autour(a) - autour(b))[0];
      if (moins) produire(moins, 'ouvrier');
    }
    const economise = constructionIA(rouges, centre) || rechercheIA();
    for (const c of etat.batiments) {
      if (c.camp !== 'rouge' || c.type === 'qg' || c.enChantier || !CONFIG.batiments[c.type].produit) continue;
      if (!c.ralliement) c.ralliement = { x: centre.x - 220, y: centre.y + 220 };
      if (c.file.length < 2 && !economise) produire(c, choisirUniteIA(c));
    }
    for (const u of rouges) if (u.type === 'ouvrier' && !u.tache && !u.chemin.length && !u.poursuite) envoyerRecolter(u, noeudLePlusProche(u.x, u.y));
  }

  // Défense de la base
  // (autour de TOUS ses bâtiments : bastions secondaires compris, sinon l'armée ne bougeait pas quand on les attaquait)
  const mesBats = etat.batiments.filter(b => b.camp === 'rouge');
  let intrus = null;
  for (const b of mesBats) { intrus = plusProcheUnite(b.x, b.y, 'bleu', P.rayonDefense); if (intrus) break; }
  const presDeLaBase = c => mesBats.some(b => distanceA(b, c) < P.rayonDefense * 1.3);
  const rally = (casernes[0] && casernes[0].ralliement) || { x: centre.x - 160, y: centre.y + 160 };
  for (const u of armee) {
    if (u.vague) continue;
    const c = trouver(u.poursuite);
    if (intrus) { if (!c) u.poursuite = (plusProcheUnite(u.x, u.y, 'bleu', P.rayonDefense * 1.5) || intrus).id; }
    else if (u.poursuite != null && (!c || !presDeLaBase(c))) {
      u.poursuite = null; allerA(u, rally.x + (Math.random() - .5) * 80, rally.y + (Math.random() - .5) * 80);
    }
  }

  // Lancement d'une vague quand l'armée est assez grande
  const dispo = armee.filter(u => !u.vague);
  const enVague = armee.filter(u => u.vague);
  const taille = Math.min(ia.taille + ((P.bonusVagues || [])[ia.numero - 1] || 0), P.tailleVagueMax || 99); // bonusVagues : animaux en plus aux premières vagues
  if (P.malin && enVague.length) {
    // Dur : si l'attaque a perdu plus de 60 % de ses troupes, les survivantes rentrent (elles rejoindront la prochaine vague)
    const retraite = ia.lancee && etat.temps - ia.tLancee > 20 && enVague.length < ia.lancee * 0.4;
    // Dur : si des ennemis menacent la base et que peu d'unités y sont restées, la vague revient défendre
    const nbIntrus = intrus ? etat.unites.filter(e => e.camp === 'bleu' && e.type !== 'ouvrier' && distanceA(e, intrus) < 320).length : 0;
    const rappel = intrus && nbIntrus > dispo.length + 1 && etat.temps - ia.tLancee > 10;
    if (retraite || rappel) {
      for (const u of enVague) { u.vague = false; u.poursuite = null; u.chemin = []; allerA(u, rally.x + (Math.random() - .5) * 120, rally.y + (Math.random() - .5) * 120); }
      ia.lancee = 0;
    }
  }
  if (!campagne && ia.chrono <= 0 && dispo.length >= taille) {
    dispo.slice(0, taille).forEach(u => u.vague = true); // le reste garde la base
    if (!etat.penseur || etat.penseur.camp !== 'bleu') { son('cor'); signaler(etat.penseur ? 'Un clan ennemi lance une attaque !' : 'Le clan des Ronces lance une attaque !'); }
    ia.numero++; ia.taille += P.croissanceVague; ia.chrono = P.intervalleVague; ia.lancee = taille; ia.tLancee = etat.temps;
  }
  } // fin des décisions liées à la base
  // Unités en vague : attaquer les unités croisées, sinon le bâtiment bleu le plus proche
  // Dur : la vague avance groupée (les plus rapides attendent les autres) pour arriver ensemble
  const groupe = P.malin ? armee.filter(u => u.vague) : [];
  const gx = groupe.length ? groupe.reduce((s, u) => s + u.x, 0) / groupe.length : 0, gy = groupe.length ? groupe.reduce((s, u) => s + u.y, 0) / groupe.length : 0;
  for (const u of armee) {
    if (!u.vague) continue;
    const c = trouver(u.poursuite);
    const proche = plusProcheUnite(u.x, u.y, 'bleu', CONFIG.unites[u.type].vision);
    if (P.malin && !proche && groupe.length > 2 && Math.hypot(u.x - gx, u.y - gy) > 230) {
      const cib = c || plusProcheBatiment(u.x, u.y, 'bleu');
      if (cib && distanceA(u, cib) < Math.hypot(gx - cib.x, gy - cib.y)) { u.poursuite = null; u.chemin = []; continue; } // trop en avant : il attend
    }
    if (proche && (!c || estBat(c))) u.poursuite = proche.id;
    else if (!c && u.objectif && Math.hypot(u.objectif.x - u.x, u.objectif.y - u.y) > 90) { if (!u.chemin.length) allerA(u, u.objectif.x, u.objectif.y); } // marche vers son objectif (un feu de guet…)
    else if (!c) { const b = (etat.penseur && etat.penseur.cibleReel && plusProcheBatiment(u.x, u.y, 'bleu', Infinity, etat.penseur.cibleReel)) || plusProcheBatiment(u.x, u.y, 'bleu'); u.poursuite = b ? b.id : null; u.repath = 0; }
  }
}
