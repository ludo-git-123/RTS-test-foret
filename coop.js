// =====================================================================
// MULTIJOUEUR : jusqu'à 3 joueurs (1 hôte + 2 amis) et des bots, en équipes ou chacun pour soi, en direct
// L'hôte fait tourner la partie ; chaque invité reçoit l'état plusieurs fois par seconde et envoie ses ordres.
// Chaque joueur voit la partie « de son point de vue » : son équipe est toujours bleue (voir lc / coopPerspective).
// =====================================================================
const COOP = { actif: false, role: null, moi: 1, campMoi: 'bleu', persp: null, inv: null, salle: null, code: '', partenaire: false, mode: null, salon: false, invites: [], idMoi: '', dernierMsg: 0, centre: false,
  seq: 0, chronoU: 0, chronoB: 0, chronoN: 0, recus: {}, file: [], envoiPrevu: false, joueurCmd: null, chronoSalut: 0 };
const enCoop = () => !!(etat && etat.mode && etat.mode.coop);
const coopK = () => CONFIG.coop[etat.mode.type === 'campagne' ? 'missions' : 'escarmouche'];
const estInvite = () => COOP.actif && COOP.role === 'invite';
const aMoi = e => !e.f && (!COOP.actif || !COOP.partenaire || !e.j || e.j === COOP.moi); // ses propres animaux (ou ceux partagés, comme Brisecroc) ; jamais ceux d'un bot allié
const TYPES_U = Object.keys(CONFIG.unites).filter(t => t !== 'faucon' && t !== 'loup'), // faucon et loup : mode créatif seulement, pas dans le multijoueur (ils sont en fin de liste : les autres indices ne bougent pas)
   TYPES_B = Object.keys(CONFIG.batiments), CAMPS = ['bleu', 'rouge', 'vert'];
const lc = camp => (COOP.persp && COOP.persp[camp]) || camp; // un camp réel, tel que JE le vois (mon équipe = « bleu »)
const permuter = o => { if (!COOP.persp || !o || typeof o !== 'object') return o; const r = {}; for (const c in o) r[lc(c)] = o[c]; return r; };
function coopPerspective(campMoi, camps) { // mon équipe devient « bleu », les autres prennent « rouge » puis « vert »
  const noms = ['rouge', 'vert'], p = { [campMoi]: 'bleu' }; camps.filter(c => c !== campMoi).forEach((c, i) => { p[c] = noms[i]; });
  COOP.persp = p; COOP.inv = Object.fromEntries(Object.entries(p).map(([a, b]) => [b, a]));
}
function coopEtat(txt) { for (const id of ['coop-etat', 'multi-etat']) { const e = document.getElementById(id); if (e) e.textContent = txt; } }
const idAleatoire = () => Array.from({ length: 8 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 31)]).join('');

async function coopRejoindreSalle(code) {
  if (!window.claude || !window.claude.use) { coopEtat("Le mode multijoueur en ligne marche seulement sur la page du jeu en ligne."); return null; }
  coopEtat('Connexion…');
  const room = await window.claude.use('room');
  if (!room) { coopEtat("Impossible de se connecter. Tes amis doivent être invités sur la page du jeu (avec le droit de participer)."); return null; }
  if (COOP.salle) { try { await COOP.salle.leave(); } catch (e) {} }
  try { COOP.salle = await room.join('clans-' + code); } catch (e) { coopEtat("Impossible d'ouvrir le salon (" + (e && e.code || 'erreur') + ")."); return null; }
  COOP.code = code;
  COOP.salle.on('coop', coopRecevoir, e => coopEtat('Connexion perdue (' + e.code + ').'));
  return COOP.salle;
}
function coopEnvoyer(data) { if (COOP.salle) COOP.salle.emit('coop', data).catch(() => {}); }
function coopPartenaireParti() { // coop de campagne : l'ami est parti, on continue seul
  if (!COOP.partenaire) return;
  COOP.partenaire = false;
  if (COOP.role === 'hote') signaler('Ton ami a quitté la partie : tu commandes maintenant tous les animaux du Lac.', true);
  else { signaler("L'hôte a quitté la partie.", true); COOP.actif = false; setTimeout(ouvrirMenu, 2500); }
}
// Multijoueur : un joueur qui part est remplacé par un bot (ses animaux et bâtiments passent au bot)
function coopAbandon(j) {
  const slot = etat.joueurs && etat.joueurs.find(s => s.j === j && s.humain);
  if (!slot || !etat.bots) return;
  slot.humain = false; slot.f = 1 + Math.max(0, ...etat.joueurs.filter(s => s.camp === slot.camp).map(s => s.f || 0));
  for (const e of [...etat.unites, ...etat.batiments]) if (e.camp === slot.camp && e.j === j) { e.f = slot.f; delete e.j; delete e.fileJ; }
  const P = IA();
  etat.bots.push({ camp: slot.camp, f: slot.f, ia: { chrono: 20, taille: P.tailleVague, numero: 1, reflexion: .3 }, bois: Math.min(etat.cristaux[slot.camp], 300) });
  signaler('Un joueur a quitté la partie : un bot prend sa place.', true);
}

// --- Salon (hôte) : créer le salon en ligne (le code à donner aux amis), accueillir les amis ---
async function coopOuvrirSalle() {
  if (COOP.salle) return COOP.salle;
  const LETTRES = 'ACDEFGHJKMNPRTUWXY34679'; // code facile à lire : ni 0/O, ni 1/I/L, ni 5/S, ni 2/Z, ni 8/B, ni V/U confondables
  const code = Array.from({ length: 5 }, () => LETTRES[Math.floor(Math.random() * LETTRES.length)]).join('').toLowerCase();
  if (!await coopRejoindreSalle(code)) return null;
  COOP.role = 'hote'; COOP.moi = 1; COOP.actif = false; COOP.partenaire = false; COOP.invites = [];
  document.getElementById('coop-code-affiche').textContent = code.toUpperCase();
  coopEtat('Donne ce code à tes amis : ils le tapent dans « Rejoindre ».');
  return COOP.salle;
}
function coopNouveauSalon() { // « Créer un salon » : on peut jouer tout de suite avec des bots, ou inviter des amis
  COOP.salon = true; COOP.role = 'hote'; COOP.moi = 1; COOP.invites = []; COOP.attente = true; MULTI.vu = 0; MULTI.cases = MULTI.cases.map((_, i) => i === 0);
  document.getElementById('coop-code-affiche').textContent = '';
  majListeMissions(); majChoixCarte(); majChoixDifficulte(); multiRendu(); multiMajAmis();
  ecranMenu('coop-menu');
}
function multiMajAmis() {
  const n = COOP.invites.length, e = document.getElementById('multi-amis');
  if (e) e.textContent = COOP.salle ? (n ? `Amis connectés : ${n}` : 'Aucun ami connecté pour l’instant') : 'Pas d’amis invités : tu joueras avec des bots.';
  const b = document.getElementById('btn-multi-inviter'); if (b) b.hidden = !!COOP.salle;
  if (n !== MULTI.vu) { MULTI.vu = n; multiAmisDefaut(); } // un ami arrive ou part : les cases s'ajustent toutes seules
  multiRendu();
}
function coopAccueil(id) { // un ami est arrivé dans le salon (ou il le signale encore)
  let inv = COOP.invites.find(i => i.id === id);
  if (!inv) { if (COOP.invites.length >= 2) { coopEnvoyer({ k: 'plein', id }); return; } inv = { id, j: 0, vu: 0 }; COOP.invites.push(inv); multiMajAmis(); }
  inv.vu = Date.now();
  coopEnvoyer({ k: 'attente', pl: COOP.invites.map(i => i.id) });
}
// --- Rejoindre le salon d'un ami ---
async function coopRejoindre() {
  const code = (document.getElementById('coop-code').value || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  if (code.length < 3) { coopEtat('Tape le code donné par ton ami.'); return; }
  if (!await coopRejoindreSalle(code)) return;
  COOP.role = 'invite'; COOP.moi = 2; COOP.actif = false; COOP.idMoi = COOP.idMoi || idAleatoire();
  coopEtat("Recherche du salon de ton ami…"); COOP.chronoSalut = 0.01; coopEnvoyer({ k: 'salut', id: COOP.idMoi });
}
// Coop de campagne (un seul ami) : l'hôte a choisi la mission
function coopLancer(mode) {
  if (!COOP.invites.length) { coopEtat("Il faut un ami connecté pour la campagne à deux : donne-lui le code du salon."); return; }
  const inv = COOP.invites[0]; inv.j = 2;
  COOP.mode = mode; COOP.attente = false;
  coopEnvoyer({ k: 'debut', mode, pl: [inv.id] }); coopDemarrer(mode, 'hote', 1, true);
}
// Escarmouche multijoueur : l'hôte a réglé le format et les cases
function coopLancerMulti() {
  const F = CONFIG.multi.formats[MULTI.format], n = F.equipes.reduce((s, e) => s + e.length, 0);
  const cases = Array.from({ length: n }, (_, i) => ({ humain: i === 0 ? true : !!MULTI.cases[i] }));
  const amis = cases.filter(c => c.humain).length - 1;
  if (amis > COOP.invites.length) { multiEtat(`Il manque ${amis - COOP.invites.length} ami(s) : donne-leur le code du salon (bouton « Inviter des amis »).`); return; }
  const invites = COOP.invites.slice(0, amis); invites.forEach((inv, i) => { inv.j = i + 2; });
  const mode = { type: 'escarmouche', difficulte: difficulteChoisie, carte: carteChoisie, multi: { format: MULTI.format, cases } };
  COOP.mode = mode; COOP.attente = false;
  if (amis > 0) coopEnvoyer({ k: 'debut', mode, pl: invites.map(i => i.id) });
  coopDemarrer(mode, 'hote', 1, amis > 0);
}
function multiEtat(txt) { const e = document.getElementById('multi-etat'); if (e) e.textContent = txt; }
function coopDemarrer(mode, role, j, reseau = true) {
  COOP.actif = reseau; COOP.partenaire = reseau; COOP.role = role; COOP.moi = j || (role === 'hote' ? 1 : 2);
  COOP.persp = null; COOP.inv = null; COOP.campMoi = 'bleu'; COOP.centre = false; COOP.dernierMsg = Date.now();
  if (mode.multi) {
    const plan = planMulti(mode), moi = plan.find(s => s.j === COOP.moi);
    COOP.campMoi = moi ? moi.camp : 'bleu';
    if (COOP.campMoi !== 'bleu' || plan.some(s => s.camp === 'vert')) { const camps = [...new Set(plan.map(s => s.camp))]; if (COOP.campMoi !== 'bleu') coopPerspective(COOP.campMoi, camps); }
  }
  COOP.recus = {}; COOP.chronoU = COOP.chronoB = COOP.chronoN = 0; COOP.chronoSalut = 0;
  lancer(mode.multi ? mode : { ...mode, coop: true });
  if (role === 'invite' && mode.multi) { etat.unites = []; etat.batiments = []; indexer(); } // l'invité reçoit tout de l'hôte (avec ses couleurs à lui)
  if (!reseau) return;
  signaler(role === 'hote' ? (mode.multi ? 'Tes amis ont rejoint la partie !' : 'Ton ami a rejoint la partie !') : "Partie de ton ami rejointe ! Tes animaux ont l'anneau bleu, ceux de ton équipe l'anneau jaune.", true);
}

// --- Réception ---
function coopRecevoir(msg) {
  if (msg.sameTab || !msg.data || typeof msg.data !== 'object') return;
  const d = msg.data;
  if (COOP.role === 'hote') {
    const inv = typeof d.id === 'string' ? COOP.invites.find(i => i.id === d.id) : null;
    if (inv) inv.vu = Date.now();
    if (d.k === 'salut' && typeof d.id === 'string' && !COOP.actif && COOP.salon) coopAccueil(d.id.slice(0, 12));
    else if (d.k === 'salut' && inv && COOP.actif && COOP.mode && COOP.mode.type === 'campagne' && !COOP.partenaire) { coopEnvoyer({ k: 'debut', mode: { ...etat.mode, coop: undefined }, pl: [inv.id] }); COOP.partenaire = true; } // l'ami revient en campagne
    else if (d.k === 'cmd' && COOP.actif && inv && inv.j && Array.isArray(d.l)) d.l.slice(0, 200).forEach(c => coopCommande(c, inv.j));
  } else if (COOP.role === 'invite') {
    if (d.k === 'plein' && d.id === COOP.idMoi && !COOP.actif) { COOP.chronoSalut = 0; coopEtat('Le salon est complet (3 joueurs maximum).'); }
    if (d.k === 'attente' && !COOP.actif && Array.isArray(d.pl) && d.pl.includes(COOP.idMoi)) coopEtat(`Connecté ! ${d.pl.length + 1} joueurs dans le salon. L'hôte prépare la partie…`);
    if (d.k === 'debut' && !COOP.actif && d.mode && (d.mode.type === 'escarmouche' || d.mode.type === 'campagne')) {
      const i = Array.isArray(d.pl) ? d.pl.indexOf(COOP.idMoi) : 0;
      if (i < 0) { coopEtat("Tu n'es pas dans cette partie (salon complet ou déjà lancée)."); return; }
      const m = { type: d.mode.type, difficulte: CONFIG.difficultes[d.mode.difficulte] ? d.mode.difficulte : 'moyen', mission: d.mode.mission, carte: d.mode.carte };
      if (d.mode.multi && CONFIG.multi.formats[d.mode.multi.format] && Array.isArray(d.mode.multi.cases)) m.multi = { format: d.mode.multi.format, cases: d.mode.multi.cases.slice(0, 6).map(c => ({ humain: !!(c && c.humain) })) };
      coopDemarrer(m, 'invite', i + 2, true);
    }
    if (!COOP.actif || !etat) return;
    COOP.dernierMsg = Date.now();
    if (d.k === 'u') coopAppliquerUnites(d);
    else if (d.k === 'b') coopAppliquerBatiments(d);
    else if (d.k === 'g') coopAppliquerGlobal(d);
    else if (d.k === 'n') coopAppliquerNoeuds(d);
  }
}

// --- Hôte : envoi de l'état (unités 6 fois par seconde, bâtiments 2 fois, gisements 1 fois) ---
function coopPaquets(k, recs, extra = {}) { // découpe en messages de moins de 4 Kio
  const s = ++COOP.seq, paquets = []; let cur = [], taille = 0;
  for (const r of recs) { const l = JSON.stringify(r).length + 1; if (taille + l > 3300 && cur.length) { paquets.push(cur); cur = []; taille = 0; } cur.push(r); taille += l; }
  paquets.push(cur);
  paquets.forEach((d, p) => coopEnvoyer({ k, s, p, n: paquets.length, d, ...extra }));
}
function coopMajHote(dt) {
  if (!COOP.actif || COOP.role !== 'hote' || !COOP.partenaire || !etat) return;
  const C = CONFIG.coop;
  if ((COOP.chronoU -= dt) <= 0) {
    COOP.chronoU = 1 / C.frequence;
    coopPaquets('u', etat.unites.map(u => [u.id, TYPES_U.indexOf(u.type), CAMPS.indexOf(u.camp), Math.round(u.x), Math.round(u.y), Math.ceil(u.pv), u.pvMax || 0, u.dir,
      (u.chemin.length ? 1 : 0) | (u.charge > 0 ? 2 : 0) | (u.rage > 0 ? 4 : 0) | (u.vague ? 8 : 0) | (u.saut > 0 ? 16 : 0) | (u.libere ? 32 : 0) | (u.poison > 0 ? 64 : 0) | (u.bouclier ? 128 : 0) | (u.cadavre ? 256 : 0), u.j || (u.f ? -u.f : 0), u.cc || 0, u.ct || 0, u.chef || 0, u.rageRecharge > 0 ? Math.ceil(u.rageRecharge) : 0, u.chemin.length ? Math.round(u.chemin[0].x) : -1, u.chemin.length ? Math.round(u.chemin[0].y) : -1]));
  }
  if ((COOP.chronoB -= dt) <= 0) {
    COOP.chronoB = 1 / C.frequenceBat;
    coopPaquets('b', etat.batiments.map(b => [b.id, TYPES_B.indexOf(b.type), CAMPS.indexOf(b.camp), Math.round(b.x), Math.round(b.y), Math.ceil(b.pv), b.enChantier ? 1 : 0, Math.round(b.construction * 10) / 10,
      b.file.map(t => TYPES_U.indexOf(t)), Math.round(b.progres * 10) / 10, b.recherche ? [b.recherche.cle, Math.round(b.recherche.progres)] : 0, b.ralliement ? [Math.round(b.ralliement.x), Math.round(b.ralliement.y), b.ralliement.noeud || 0] : 0, b.cc || 0, b.ct || 0, b.j || (b.f ? -b.f : 0)]));
    coopEnvoyer({ k: 'g', cr: etat.cristaux, t: Math.round(etat.temps * 10) / 10, fin: etat.fin, fc: etat.finCamps, el: etat.elimines, mi: etat.mission, ia: etat.ia, am: etat.ameliorations, tr: etat.tresors, fq: (etat.flaques || []).map(f => [Math.round(f.x), Math.round(f.y), f.r, Math.round(f.t * 10) / 10, f.max, CAMPS.indexOf(f.camp)]), ru: etat.rune || 0, hr: etat.herosRetour || 0, st: etat.stats });
  }
  if ((COOP.chronoN -= dt) <= 0) { COOP.chronoN = 1; coopPaquets('n', etat.noeuds.map(n => n.ronce ? [n.id, Math.round(n.quantite), Math.round(n.x), Math.round(n.y)] : [n.id, Math.round(n.quantite)])); }
}

// --- Hôte : ordres reçus de l'invité (vérifiés : seulement ses animaux et le clan du Lac) ---
function coopCommande(c, j = 2) {
  if (!c || typeof c !== 'object') return;
  const multi = !!etat.mode.multi, camp = multi ? ((etat.joueurs.find(s => s.j === j) || {}).camp || 'bleu') : 'bleu', mien = e => multi ? e.j === j : (!e.j || e.j === j); // multijoueur : ses animaux et bâtiments seulement ; coop : aussi ceux partagés
  const u = typeof c.u === 'number' ? etat.unites.find(v => v.id === c.u) : null;
  const b = typeof c.b === 'number' ? etat.batiments.find(v => v.id === c.b && v.camp === camp && mien(v)) : null; // seulement ses bâtiments (ou ceux du clan)
  const sienne = u && u.camp === camp && mien(u);
  COOP.joueurCmd = j;
  try {
    if (c.c === 'o' && sienne && c.o && typeof c.o.type === 'string') {
      const o = c.o, ok = (o.type === 'aller' && isFinite(o.x) && isFinite(o.y)) || (o.type === 'attaquer' && typeof o.id === 'number') || (o.type === 'recolter' && typeof o.noeud === 'number') || (o.type === 'batir' && typeof o.bat === 'number' && etat.batiments.some(v => v.id === o.bat && (!v.j || v.j === 2)));
      if (ok) donnerOrdre(u, { type: o.type, x: clamp(+o.x || 0, BX0, BX1), y: clamp(+o.y || 0, BY0, BY1), id: o.id, noeud: o.noeud, bat: o.bat }, !!c.f);
    }
    else if (c.c === 'p' && CONFIG.batiments[c.t] && CONFIG.constructibles.includes(c.t) && isFinite(c.x) && isFinite(c.y) && Array.isArray(c.w)) {
      const ouvriers = etat.unites.filter(v => c.w.includes(v.id) && v.camp === camp && estCastor(v) && mien(v));
      if (ouvriers.length && emplacementValide(c.t, c.x, c.y, camp) && etat.cristaux[camp] >= CONFIG.batiments[c.t].cout) { ouvriers.forEach(v => v.ordres = []); placer(camp, c.t, +c.x, +c.y, ouvriers); }
    }
    else if (c.c === 'pr' && b && CONFIG.unites[c.t]) produire(b, c.t);
    else if (c.c === 'an' && b && Number.isInteger(c.i)) annuler(b, c.i);
    else if (c.c === 'rc' && b && CONFIG.ameliorations[c.cle]) lancerRecherche(b, c.cle);
    else if (c.c === 'ar' && b) annulerRecherche(b);
    else if (c.c === 'ac' && b) annulerChantier(b);
    else if (c.c === 'ra' && b && c.r && isFinite(c.r.x) && isFinite(c.r.y)) b.ralliement = { x: clamp(+c.r.x, BX0, BX1), y: clamp(+c.r.y, BY0, BY1), ...(typeof c.r.noeud === 'number' ? { noeud: c.r.noeud } : {}) };
    else if (c.c === 'rage' && u && u.type === 'heros' && u.camp === camp) rageHeros(u);
  } finally { COOP.joueurCmd = null; }
}
// --- Invité : ses ordres partent vers l'hôte (regroupés en un message par geste) ---
function coopOrdre(cmd) {
  COOP.file.push(cmd);
  if (COOP.envoiPrevu) return;
  COOP.envoiPrevu = true;
  queueMicrotask(() => {
    COOP.envoiPrevu = false;
    const l = COOP.file; COOP.file = [];
    for (let i = 0; i < l.length; i += 40) coopEnvoyer({ k: 'cmd', id: COOP.idMoi, l: l.slice(i, i + 40) });
  });
}

// --- Invité : application de l'état reçu ---
function coupVisuel(u, cible) { // le même spectacle que chez l'hôte : élan, coup, poils, son
  const T = CONFIG.unites[u.type], A = CONFIG.apparence.attaque, sorte = T.attaque, melee = !aDistance(T), delai = melee ? A.duree * A.impact : 0;
  u.frappe = A.duree;
  if (!cible) return;
  if (Math.abs(cible.x - u.x) > 1) u.dir = Math.sign(cible.x - u.x);
  if (!estBat(cible)) { cible.recul = .15 + delai; cible.reculDir = Math.sign(cible.x - u.x) || 1; cible.flash = .12 + delai; } else cible.flash = .12;
  const duree = sorte === 'piquant' ? 0.25 : sorte === 'gland' ? 0.38 : sorte === 'coup' ? 0.4 : 0.3;
  tirs.push({ sorte, x1: u.x, y1: u.y - 4, x2: cible.x, y2: cible.y, camp: u.camp, t: duree + delai, max: duree, cible: estBat(cible) ? 'bat' : cible.type, dir: u.dir });
  if (delai) setTimeout(() => sonAttaque(sorte, u.x, u.y), delai * 1000); else sonAttaque(sorte, u.x, u.y);
  if (audio && estVisible(cible.x, cible.y)) audio.combat = 6;
}
function coopAppliquerUnites(d) {
  if (!Array.isArray(d.d)) return;
  const parId = new Map(etat.unites.map(u => [u.id, u]));
  const vus = COOP.recus[d.s] || (COOP.recus[d.s] = { ids: new Set(), n: 0 });
  const coups = [];
  for (const r of d.d) {
    if (!Array.isArray(r) || r.length < 14) continue;
    const [id, ti, ci, x, y, pv, pvMax, dir, fl, j, cc, ct, chef, rr, wx = -1, wy = -1] = r, type = TYPES_U[ti], camp = lc(CAMPS[ci]);
    if (!type || !camp) continue;
    let u = parId.get(id);
    if (!u) {
      u = creerUniteBase(camp, type, x, y); u.id = id; etat.unites.push(u); parId.set(id, u);
      if (type === 'heros') u.nom = nomHeros();
      u.cc = cc;
    }
    if (chef && CONFIG.boss[chef === true ? 'grondebois' : chef]) { u.chef = chef; u.nom = bossDe(u).nom; const B = bossDe(u); for (const k of ['skin', 'fixe', 'passif']) if (B[k]) u[k] = B[k]; }
    u.libere = !!(fl & 32); u.poison = fl & 64 ? 1 : 0; u.bouclier = !!(fl & 128); u.cadavre = !!(fl & 256); // boss libéré, empoisonné, Mère-Ronce protégée
    u.tx = x; u.ty = y; u.age = 0; u.wp = wx >= 0 && (fl & 1) ? { x: wx, y: wy } : null; u.pv = pv; if (pvMax) u.pvMax = pvMax; u.j = j > 0 ? j : undefined; u.f = j < 0 ? -j : undefined;
    u.bouge = !!(fl & 1); u.charge = fl & 2 ? 1 : 0; u.rage = fl & 4 ? 1 : 0; u.vague = !!(fl & 8); u.rageRecharge = rr || 0;
    if (!u.bouge && !(u.frappe > 0)) u.dir = dir; else if (u.bouge) u.dirCible = dir;
    if (u.cc !== cc) { u.cc = cc; coups.push([u, ct]); }
    vus.ids.add(id);
  }
  for (const [u, ct] of coups) coupVisuel(u, parId.get(ct) || etat.batiments.find(b => b.id === ct));
  if (++vus.n >= d.n) { // message complet : les absents sont morts
    const morts = etat.unites.filter(u => !vus.ids.has(u.id));
    for (const u of morts) if (estVisible(u.x, u.y)) { effets.push({ type: 'pouf', x: u.x, y: u.y, r: CONFIG.unites[u.type].rayon * 1.6, couleur: PELAGE[u.type], t: 0.6, max: 0.6 }); son('pouf', u.x, u.y); }
    if (morts.length) etat.unites = etat.unites.filter(u => vus.ids.has(u.id));
    for (const s in COOP.recus) if (+s <= d.s) delete COOP.recus[s];
  }
}
function coopAppliquerBatiments(d) {
  if (!Array.isArray(d.d)) return;
  const parId = new Map(etat.batiments.map(b => [b.id, b]));
  const vus = COOP.recus['b' + d.s] || (COOP.recus['b' + d.s] = { ids: new Set(), n: 0 });
  let change = false;
  for (const r of d.d) {
    if (!Array.isArray(r) || r.length < 14) continue;
    const [id, ti, ci, x, y, pv, ch, cons, file, prog, rech, ral, cc, ct, jb] = r, type = TYPES_B[ti], camp = lc(CAMPS[ci]);
    if (!type || !camp) continue;
    let b = parId.get(id);
    if (!b) { b = creerBatiment(camp, type, x, y); b.id = id; etat.batiments.push(b); change = true; b.cc = cc; }
    const etaitChantier = b.enChantier;
    b.j = jb > 0 ? jb : undefined; b.f = jb < 0 ? -jb : undefined; // propriétaire du bâtiment (joueur ou bot)
    b.pv = pv; b.enChantier = !!ch; b.construction = cons; b.progres = prog;
    b.file = Array.isArray(file) ? file.map(i => TYPES_U[i]).filter(Boolean) : [];
    b.recherche = Array.isArray(rech) && CONFIG.ameliorations[rech[0]] ? { cle: rech[0], progres: +rech[1] || 0 } : null;
    b.ralliement = Array.isArray(ral) ? { x: ral[0], y: ral[1], ...(ral[2] ? { noeud: ral[2] } : {}) } : null;
    if (etaitChantier && !b.enChantier) batimentTermine(b);
    if (b.cc !== cc) { b.cc = cc; const cible = etat.unites.find(u => u.id === ct); if (cible && CONFIG.batiments[b.type].degats) { tirs.push({ sorte: 'plume', x1: b.x, y1: b.y - tailleBat(b) * 0.8, x2: cible.x, y2: cible.y, camp: b.camp, t: 0.3, max: 0.3 }); sonAttaque('plume', b.x, b.y); cible.flash = .12; } }
    vus.ids.add(id);
  }
  if (++vus.n >= d.n) {
    const detruits = etat.batiments.filter(b => !vus.ids.has(b.id));
    for (const b of detruits) { effets.push({ type: 'pouf', x: b.x, y: b.y, r: tailleBat(b) * 1.3, couleur: '#8a6a45', t: 1, max: 1 }); if (b.camp === 'bleu' || estVisible(b.x, b.y)) { secouer(7); son('effondre', b.x, b.y); } }
    if (detruits.length) { etat.batiments = etat.batiments.filter(b => vus.ids.has(b.id)); change = true; }
    for (const s in COOP.recus) if (s[0] === 'b' && +s.slice(1) <= d.s) delete COOP.recus[s];
  }
  if (change) construireGrille();
  if (!COOP.centre && etat.batiments.some(b => b.camp === 'bleu' && b.type === 'qg' && (!etat.mode.multi || b.j === COOP.moi))) { COOP.centre = true; centrerSurQG(); } // la caméra démarre sur MON bastion
}
function coopAppliquerNoeuds(d) {
  if (!Array.isArray(d.d) || d.n !== 1) return;
  const q = new Map(d.d.filter(Array.isArray).map(([id, v]) => [id, v]));
  const avant = etat.noeuds.length, ids = new Set(etat.noeuds.map(n => n.id));
  etat.noeuds = etat.noeuds.filter(n => q.has(n.id));
  let change = etat.noeuds.length !== avant;
  for (const r of d.d) if (Array.isArray(r) && r.length >= 4 && !ids.has(r[0]) && isFinite(r[2]) && isFinite(r[3])) { const n = creerRonce(+r[2], +r[3]); n.id = r[0]; etat.noeuds.push(n); change = true; } // ronces apparues chez l'hôte
  for (const n of etat.noeuds) n.quantite = q.get(n.id);
  if (change) construireGrille();
}
function coopAppliquerGlobal(d) {
  if (d.cr && typeof d.cr === 'object') { const cr = permuter(d.cr); etat.cristaux = { bleu: +cr.bleu || 0, rouge: +cr.rouge || 0, vert: +cr.vert || 0 }; }
  if (isFinite(d.t)) etat.temps = +d.t;
  if (d.mi && typeof d.mi === 'object') etat.mission = d.mi;
  if (d.ia && typeof d.ia === 'object') etat.ia = d.ia;
  if (d.am && typeof d.am === 'object') { const am = permuter(d.am); etat.ameliorations = { bleu: am.bleu || [], rouge: am.rouge || [], vert: am.vert || [] }; }
  if (Array.isArray(d.tr)) etat.tresors = d.tr;
  if (Array.isArray(d.fq)) etat.flaques = d.fq.filter(Array.isArray).map(([x, y, r, t, max, c]) => ({ x: +x, y: +y, r: +r, t: +t, max: +max, camp: lc(CAMPS[c]) || 'rouge' })); // flaques toxiques
  etat.rune = +d.ru || 0; etat.herosRetour = +d.hr || 0;
  if (d.st && typeof d.st === 'object') etat.stats = { bois: permuter(d.st.bois) || {}, produits: permuter(d.st.produits) || {}, pertes: permuter(d.st.pertes) || {} };
  const res = etat.mode.multi ? (d.fc && d.fc[COOP.campMoi]) : d.fin; // multijoueur : le résultat de MON équipe
  if ((res === 'victoire' || res === 'defaite') && !etat.fin) { etat.fin = res; afficherFin(); }
  else if (etat.mode.multi && !etat.fin && !etat.finMoi && Array.isArray(d.el) && d.el.includes(COOP.campMoi)) { etat.finMoi = true; afficherFin('defaite'); } // mon équipe est détruite mais la partie continue
}
// --- Invité : chaque image, les animaux glissent vers leur dernière position connue ---
function coopMajInvite(dt) {
  indexer();
  etat.temps += dt;
  const M = CONFIG.mouvement;
  const F = CONFIG.coop.fluidite, k = 1 - Math.exp(-dt * F.lissage);
  const avance = (p, cible, pas) => { const dx = cible.x - p.x, dy = cible.y - p.y, d = Math.hypot(dx, dy); if (d <= pas) { p.x = cible.x; p.y = cible.y; return true; } p.x += dx / d * pas; p.y += dy / d * pas; return false; };
  for (const u of etat.unites) {
    if (u.tx == null) continue;
    const v = CONFIG.unites[u.type].vitesse, ox = u.x, oy = u.y;
    if (u.local > 0 && u.chemin.length) { // ordre donné à l'instant : on suit le chemin calculé ici
      u.local -= dt;
      const p = { x: u.x, y: u.y }; if (avance(p, u.chemin[0], v * dt)) u.chemin.shift();
      u.x = p.x; u.y = p.y;
      if (Math.hypot(u.tx - u.x, u.ty - u.y) > F.ecartMax) u.local = 0; // trop loin de la vraie partie : on revient à l'hôte
    } else {
      u.local = 0;
      u.age = (u.age || 0) + dt;
      const p = { x: u.tx, y: u.ty }; if (u.wp) avance(p, u.wp, v * Math.min(u.age, .5)); // la dernière position reçue, avancée vers son prochain point
      const cx = p.x, cy = p.y, dx = cx - u.x, dy = cy - u.y, d = Math.hypot(dx, dy);
      if (d > 250) { u.x = cx; u.y = cy; }
      else if (d > .2) { const pas = Math.min(d, Math.max(v * dt * (u.wp ? 1 : 1.15), d * k)); u.x += dx / d * pas; u.y += dy / d * pas; }
      u.chemin = u.bouge || d > 2 ? [{ x: u.wp ? u.wp.x : cx, y: u.wp ? u.wp.y : cy }] : [];
    }
    const mx = u.x - ox, pas = Math.hypot(mx, u.y - oy);
    if (pas > .05) {
      if (Math.abs(mx) > Math.max(.3, pas * .3)) u.dir = Math.sign(mx);
      u.anim += pas * Math.PI * 2 / (CONFIG.unites[u.type].rayon * (M.foulee[u.type] || M.foulee.defaut));
    }
    if (u.recharge > 0) u.recharge -= dt;
  }
  tirs.forEach(t => { t.t -= dt; if (!t.parti && t.t <= t.max) { t.parti = true; impactCoup(t); } }); tirs = tirs.filter(t => t.t > 0);
  effets.forEach(f => f.t -= dt); effets = effets.filter(f => f.t > 0);
  if (marqueur && (marqueur.t -= dt) <= 0) marqueur = null;
}
// --- Surveillance : battement de cœur de l'invité, départ des joueurs, hôte disparu ---
setInterval(() => {
  if (COOP.role === 'invite' && COOP.salle && COOP.idMoi) {
    if (!COOP.actif && COOP.chronoSalut > 0) coopEnvoyer({ k: 'salut', id: COOP.idMoi }); // l'invité redemande le salon tant qu'il n'a pas reçu la partie
    else if (COOP.actif) { coopEnvoyer({ k: 'hb', id: COOP.idMoi }); if (Date.now() - COOP.dernierMsg > 15000) { COOP.actif = false; COOP.partenaire = false; signaler("L'hôte a quitté la partie.", true); setTimeout(ouvrirMenu, 2500); } }
  }
}, 1500);
setInterval(() => {
  if (COOP.role !== 'hote' || !COOP.salle) return;
  const now = Date.now();
  if (!COOP.actif) COOP.invites = COOP.invites.filter(i => now - i.vu < 9000); // dans le salon : un ami silencieux est parti
  else for (const inv of COOP.invites) if (inv.j && !inv.parti && now - inv.vu > 12000) {
    inv.parti = true;
    if (etat.mode.multi) coopAbandon(inv.j); else coopPartenaireParti();
    if (!COOP.invites.some(i => i.j && !i.parti)) COOP.partenaire = false;
  }
  if (!COOP.actif) multiMajAmis();
}, 3000);
function filtrerSelectionCoop() { // on ne sélectionne que ses propres animaux
  if (!(etat.mode.multi || (COOP.actif && COOP.partenaire))) return;
  for (const u of etat.unites) if (u.sel && u.camp === 'bleu' && !aMoi(u)) u.sel = false;
  for (const b of etat.batiments) if (b.sel && b.camp === 'bleu' && !aMoi(b)) b.sel = false; // et ses bâtiments seulement
}

// --- Écran du salon : format de la partie et cases (joueur ou bot) ---
const MULTI = { format: '2v2', cases: [true, false, false, false, false, false] }; // cases[i] : true = un ami, false = un bot (la case 0, c'est toi)
function multiAmisDefaut() { // les amis connectés prennent les premières places (après toi)
  const n = Math.min(2, COOP.invites.length);
  MULTI.cases = MULTI.cases.map((_, i) => i === 0 || i <= n);
}
function multiRendu() {
  const F = CONFIG.multi.formats, el = document.getElementById('multi-formats'); if (!el) return;
  el.innerHTML = Object.entries(F).map(([k, f]) => `<button type="button" data-format="${k}" aria-pressed="${k === MULTI.format}">${f.nom}</button>`).join('');
  const noms = { bleu: 'Équipe bleue', rouge: 'Équipe rouge', vert: 'Équipe verte' }, sites = { BL: 'bas gauche', TR: 'haut droite', TL: 'haut gauche', BR: 'bas droite', ML: 'milieu gauche', MR: 'milieu droite' };
  let i = 0;
  document.getElementById('multi-cases').innerHTML = F[MULTI.format].equipes.map((e, ti) => `<div class="equipe-multi eq-${CONFIG.multi.camps[ti]}"><b>${noms[CONFIG.multi.camps[ti]]}</b>${e.map(site => {
    const k = i++;
    return k === 0 ? `<div class="case-multi"><span>Toi (${sites[site]})</span></div>`
      : `<div class="case-multi"><span>Joueur ${k + 1} · ${sites[site]}</span><button type="button" data-case="${k}" aria-pressed="${!!MULTI.cases[k]}" title="Cliquer pour changer">${MULTI.cases[k] ? '👤 Ami' : '🤖 Bot'}</button></div>`;
  }).join('')}</div>`).join('');
  const nb = F[MULTI.format].equipes.reduce((s, e) => s + e.length, 0), amis = MULTI.cases.slice(1, nb).filter(Boolean).length;
  multiEtat(amis ? (amis > COOP.invites.length ? `Il manque ${amis - COOP.invites.length} ami(s) connecté(s) (bouton « Inviter des amis » dans le salon).` : `${amis} ami(s) prêt(s).`) : 'Solo : tu joues avec des bots. Clique sur un « Bot » pour y mettre un ami.');
}
document.addEventListener('click', e => {
  const f = e.target.closest('[data-format]'); if (f && CONFIG.multi.formats[f.dataset.format]) { MULTI.format = f.dataset.format; multiAmisDefaut(); majChoixCarte(); multiRendu(); return; }
  const c = e.target.closest('[data-case]'); if (c) { const k = +c.dataset.case; MULTI.cases[k] = !MULTI.cases[k]; multiRendu(); }
});
document.getElementById('btn-coop-heberger').addEventListener('click', coopNouveauSalon);
document.getElementById('btn-multi-inviter').addEventListener('click', async () => { if (await coopOuvrirSalle()) { multiMajAmis(); multiAmisDefaut(); multiRendu(); } });
document.getElementById('btn-coop-rejoindre').addEventListener('click', coopRejoindre);
document.getElementById('btn-coop-escarmouche').addEventListener('click', coopLancerMulti);
document.getElementById('coop-missions').addEventListener('click', e => { const b = e.target.closest('[data-coop-mission]'); if (b && !b.disabled && +b.dataset.coopMission <= Math.max(0, ...missionsTerminees()) + 1) coopLancer({ type: 'campagne', mission: +b.dataset.coopMission }); });

// --- Le code du salon reste affiché dans tous les menus (choix de carte, campagne…) tant qu'on est dans un salon ---
setInterval(() => {
  const e = document.getElementById('code-salon'); if (!e) return;
  const code = COOP.salle && COOP.code ? String(COOP.code).toUpperCase() : '';
  if (e.dataset.code !== code) { e.dataset.code = code; e.hidden = !code; e.innerHTML = code ? `Salon <b></b>` : ''; if (code) e.querySelector('b').textContent = code; }
}, 400);
