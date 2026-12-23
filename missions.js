// =====================================================================
// MISSIONS — outils communs (boss, groupes d'ennemis, trésors), progression sauvegardée, héros RPG, boucle de mission
// (les 6 missions elles-mêmes sont dans campagne.js)
// =====================================================================
const nbDe = (camp, type) => etat.unites.filter(u => u.camp === camp && u.type === type).length;
// --- Outils communs aux missions 3 et 4 : boss et groupes d'ennemis ---
const bossDe = u => u && u.chef ? CONFIG.boss[u.chef === true ? 'grondebois' : u.chef] : null;
const echelleBase = u => u.type === 'tank' ? .9 : 1; // 23/12/2026 : ours ordinaires dessinés 10 % plus petits (pas les boss ; forces et collisions inchangées)
const echelleBoss = u => bossDe(u).echelle * (u.camp === 'bleu' ? CONFIG.campagne.bossAllies.taille : 1); // boss alliés : −30 % de taille
function creerBoss(camp, cle, x, y) {
  const B = CONFIG.boss[cle], u = creerUnite(camp, B.type, x, y);
  u.chef = cle; u.pv = u.pvMax = Math.round(B.pv * (campagneRenforcee(camp) ? CONFIG.campagne.pvBoss * (plusDur() ? plusDur().pv : 1) : 1) * (camp === 'bleu' ? CONFIG.campagne.bossAllies.pv * augK('boss', camp) : 1)); if (camp === 'bleu' && augK('boss') !== 1) u.kDeg = (u.kDeg || 1) * augK('boss'); u.nom = B.nom; // boss alliés : moins de PV (CONFIG.campagne.bossAllies)
  for (const k of ['skin', 'fixe', 'passif', 'libre', 'poison', 'flaque']) if (B[k]) u[k] = B[k]; // drapeaux des nouveaux boss
  return u;
}
// Fait apparaître un groupe en rangs de 5 autour de (x, y). unites : { soldat: 3, tireur: 2 }
function lancerGroupe(unites, x, y, vague = true, retirer = null) { // retirer : { soldat: 2 } = animaux de ce type à enlever du groupe (après renforts)
  const liste = Object.entries(unites).flatMap(([t, n]) => Array(renforts(n)).fill(t)), ids = [];
  const enlever = { ...(retirer || {}) }; if (campagneRenforcee('rouge')) enlever.soldat = (enlever.soldat || 0) + 1; // 23/12/2026 : un soldat de moins dans chaque groupe des Ronces, missions 2 et +
  if (enlever) for (const [t, k] of Object.entries(enlever)) for (let j = 0; j < k; j++) { const i = liste.indexOf(t); if (i >= 0) liste.splice(i, 1); }
  liste.forEach((t, i) => {
    const col = i % 5, rang = Math.floor(i / 5);
    const u = creerUnite('rouge', t, clamp(x + (col - 2) * 42, BX0 + 30, BX1 - 30), clamp(y + rang * 42, BY0 + 30, BY1 - 30));
    u.vague = vague; etat.unites.push(u); ids.push(u.id);
  });
  return ids;
}
const bossVivant = id => { const u = trouver(id); return u && u.chef && !u.libere ? u : null; }; // un boss libéré n'est plus « vivant » (il est passé du côté du Lac)
// Un boss « libre » qui tombe à 0 PV n'est pas tué : il se réveille et rejoint le clan du Lac
function libererBoss(u) {
  u.pv = Math.max(1, Math.round(pvMax(u) * .4)); u.camp = 'bleu'; u.libere = true; u.vague = false; u.poursuite = null; u.chemin = []; u.objectif = null; u.poison = 0; u.recharge = 1;
  if (enCoop()) u.j = 1;
  effets.push({ type: 'echo', x: u.x, y: u.y, r: 90, t: 1.2, max: 1.2 });
  // Il rejoint tout de suite le clan : il marche vers le gros de la troupe (ou vers le bastion s'il n'y a plus personne)
  const amis = etat.unites.filter(v => v !== u && v.camp === 'bleu' && v.type !== 'ouvrier' && !v.fixe && v.pv > 0), qg = etat.batiments.find(b => b.camp === 'bleu' && b.type === 'qg' && b.pv > 0);
  const cx = amis.length ? amis.reduce((t, v) => t + v.x, 0) / amis.length : qg ? qg.x + 90 : null, cy = amis.length ? amis.reduce((t, v) => t + v.y, 0) / amis.length : qg ? qg.y + 60 : null;
  if (cx !== null) allerA(u, cx + (Math.random() - .5) * 90, cy + (Math.random() - .5) * 90);
  son('pret'); secouer(5);
  signaler(`${bossDe(u).nom} est libéré du sortilège !`, true);
}
// --- Phases de boss : à moins de 50 % de PV, un boss ennemi change de comportement (une seule fois) ---
const PHASES_BOSS = {
  grondebois:   { cri: 'Miel-de-Guerre rugit : ses yeux deviennent rouge sang !', dit: ['Miel-de-Guerre', 'GRAAAH !'], kVit: 1.3, kDeg: 1.3, renfort: { soldat: 3, tireur: 2 } },
  machefer:     { cri: 'Le Glouton Boulimique entre en furie !', dit: ['Le Glouton Boulimique', 'Je n’ai peur de rien !'], kVit: 1.35, kDeg: 1.25, renfort: { soldat: 2, ratel: 1 } },
  gueuleDeVase: { cri: 'Prince Pustule gonfle et crache du venin partout !', dit: ['Prince Pustule', 'Croââ ! Elle n’a rien fait… elle n’a rien fait !'], kDeg: 1.2, renfort: { soldat: 2, tireur: 2 }, flaques: 6 },
  ecailleNoire: { cri: 'Mamie Venin hurle : les ronces répondent à son appel !', dit: ['Mamie Venin', 'Assez ! Ronces, à moi !'], kVit: 1.25, kDeg: 1.25, flaques: 5 /* ses 5 ensorcelés et sa fuite : majFuiteMamie, campagne.js */ }
};
function phaseBoss(u) {
  const P = PHASES_BOSS[u.chef]; if (!P) return;
  u.phase2 = true;
  if (P.kVit) u.kVit = (u.kVit || 1) * P.kVit;
  if (P.kDeg) u.kDeg = (u.kDeg || 1) * P.kDeg;
  if (P.renfort) lancerGroupe(P.renfort, u.x, u.y + 90);
  for (let i = 0; i < (P.flaques || 0); i++) { const a = i / P.flaques * Math.PI * 2; (etat.flaques || (etat.flaques = [])).push({ x: u.x + Math.cos(a) * 130, y: u.y + Math.sin(a) * 100, r: 48, t: 8, max: 8, camp: u.camp }); }
  effets.push({ type: 'onde', x: u.x, y: u.y, r: 160, t: .8, max: .8 }, { type: 'echo', x: u.x, y: u.y, r: 120, t: 1.2, max: 1.2 });
  son('rugit', u.x, u.y); secouer(6); signaler(P.cri, true);
  if (P.dit) dire(P.dit[0], P.dit[1]);
}
// --- Trésors ---
function placerTresors() {
  const T = CONFIG.tresors, liste = [...Array(T.coffres).fill('coffre'), ...Array(T.ruches).fill('ruche'), ...Array(T.runes).fill('rune')];
  let g = 777 + (etat.mode.mission || 0) * 131 + Math.floor(Math.random() * 1000); const h = () => (g = (g * 16807) % 2147483647) / 2147483647;
  const qg = etat.batiments.find(b => b.camp === 'bleu' && b.type === 'qg') || { x: 490, y: 1580 };
  etat.tresors = [];
  for (const type of liste) for (let essai = 0; essai < 300; essai++) {
    const x = BX0 + 80 + h() * (BX1 - BX0 - 160), y = BY0 + 80 + h() * (BY1 - BY0 - 160);
    if (Math.hypot(x - qg.x, y - qg.y) < T.distanceBastion) continue;
    if (OBSTACLES.some(o => Math.hypot(o.x - x, o.y - y) < o.r + 40) || RELIEFS.some(z => Math.hypot(z.x - x, z.y - y) < z.r + 30) || (CARTES[etat.carte].chaudes || []).some(z => Math.hypot(z.x - x, z.y - y) < z.r + 40) || etat.noeuds.some(n => Math.hypot(n.x - x, n.y - y) < 80)) continue;
    if (etat.batiments.some(b => Math.hypot(b.x - x, b.y - y) < 220) || etat.tresors.some(t => Math.hypot(t.x - x, t.y - y) < 380)) continue;
    etat.tresors.push({ type, x, y, pris: false }); break;
  }
}
function majTresors(dt) {
  if (etat.rune > 0) etat.rune -= dt;
  for (const t of etat.tresors || []) {
    if (t.pris) continue;
    const u = etat.unites.find(v => v.camp === 'bleu' && Math.abs(v.x - t.x) < 34 && Math.abs(v.y - t.y) < 34);
    if (!u) continue;
    t.pris = true; const T = CONFIG.tresors; son('pret');
    effets.push({ type: 'echo', x: t.x, y: t.y, r: 50, t: .9, max: .9 });
    if (t.type === 'coffre') { etat.cristaux.bleu += T.coffre.bois; effets.push({ type: 'texte', texte: '+' + T.coffre.bois, x: t.x, y: t.y - 20, t: 1.5, max: 1.5 }); signaler(`Un coffre ! +${T.coffre.bois} bois`, true); }
    else if (t.type === 'ruche') {
      let n = 0; for (const v of etat.unites) if (v.camp === 'bleu' && Math.hypot(v.x - t.x, v.y - t.y) < T.ruche.rayon && v.pv < pvMax(v)) { v.pv = Math.min(pvMax(v), v.pv + pvMax(v) * T.ruche.soin); n++; }
      effets.push({ type: 'echo', x: t.x, y: t.y, r: T.ruche.rayon, t: 1.2, max: 1.2 });
      signaler(n ? `Une ruche ! Le miel soigne ${n} animal${n > 1 ? 'aux' : ''}` : 'Une ruche ! (aucun animal blessé à soigner)', true);
    } else { etat.rune = T.rune.duree; signaler(`Pierre runique ! Tes animaux frappent ${Math.round((T.rune.degats - 1) * 100)} % plus fort pendant ${T.rune.duree} s`, true); }
  }
}
const TRESOR_IMG = {};
function imageTresor(type) { // dessinée une seule fois
  if (TRESOR_IMG[type]) return TRESOR_IMG[type];
  const t = document.createElement('canvas'); t.width = t.height = 128; const c = t.getContext('2d'); c.scale(2, 2); c.translate(32, 44); c.lineJoin = 'round';
  const o = (x, y, rx, ry, coul) => { c.fillStyle = coul; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
  o(3, 2, 15, 4.5, 'rgba(0,0,0,.3)');
  if (type === 'coffre') {
    c.fillStyle = '#5a3a20'; c.fillRect(-13, -12, 26, 14); c.fillStyle = '#6e4826'; c.beginPath(); c.moveTo(-13, -12); c.quadraticCurveTo(0, -22, 13, -12); c.closePath(); c.fill();
    c.fillStyle = '#c9a45c'; c.fillRect(-13, -6, 26, 2.2); c.fillRect(-8, -18, 2.5, 20); c.fillRect(5.5, -18, 2.5, 20); c.fillRect(-2, -9, 4, 5);
    c.strokeStyle = '#2a1a10'; c.lineWidth = 1; c.strokeRect(-13, -12, 26, 14);
    o(-3, -14, 1.2, 1.2, '#fff3c0'); o(9, -9, .9, .9, '#fff3c0');
  } else if (type === 'ruche') {
    c.fillStyle = '#4a3624'; c.fillRect(-9, -5, 18, 7); o(0, -5, 9, 2.5, '#8a6e46');
    for (let k = 0; k < 4; k++) { const w = 10 - k * 1.8; o(0, -9 - k * 4.2, w, 3, k % 2 ? '#c8962e' : '#d8a83a'); }
    o(0, -9, 2, 1.6, '#2a1a0a');
    for (const [x, y] of [[-12, -22], [10, -26], [14, -16]]) { o(x, y, 1.6, 1.1, '#e0b030'); o(x, y - 1.3, 1.2, .7, 'rgba(255,255,255,.6)'); }
  } else {
    c.fillStyle = '#5f5d58'; c.beginPath(); c.moveTo(-8, 0); c.lineTo(-7, -24); c.quadraticCurveTo(0, -32, 6, -24); c.lineTo(8, 0); c.closePath(); c.fill();
    c.fillStyle = '#7a7872'; c.beginPath(); c.moveTo(-7, 0); c.lineTo(-6, -23); c.quadraticCurveTo(-2, -29, 0, -26); c.lineTo(-1, 0); c.closePath(); c.fill();
    c.strokeStyle = '#8fd8ff'; c.lineWidth = 1.4; c.lineCap = 'round'; c.beginPath(); // runes qui luisent
    c.moveTo(-2, -22); c.lineTo(-2, -14); c.lineTo(2, -18); c.moveTo(-3, -10); c.lineTo(2, -6); c.moveTo(2, -10); c.lineTo(-3, -6); c.stroke();
  }
  return (TRESOR_IMG[type] = t);
}
const ECLAT = (() => { const t = document.createElement('canvas'); t.width = t.height = 64; const g = t.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,225,130,.9)'); r.addColorStop(.4, 'rgba(255,200,90,.35)'); r.addColorStop(1, 'rgba(255,190,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return t; })();
const NOMS_TRESORS = { coffre: 'COFFRE', ruche: 'RUCHE', rune: 'PIERRE RUNIQUE' };
function dessinerTresors(dansVue) { // grands, avec une lueur dorée, un rayon de lumière et des étincelles
  const E = CONFIG.tresors.affichage;
  for (const t of etat.tresors || []) {
    if (t.pris || !estExplore(t.x, t.y) || !dansVue(t.x, t.y, 90)) continue;
    const p = .5 + .5 * Math.sin(etat.temps * 2.5 + t.x), k = E.taille;
    ctx.globalAlpha = .55 + .35 * p; ctx.drawImage(ECLAT, t.x - 45 * k, t.y - 30 * k, 90 * k, 60 * k); // halo au sol
    const rayon = ctx.createLinearGradient(0, t.y - 110 * k, 0, t.y); // rayon de lumière vers le ciel
    rayon.addColorStop(0, 'rgba(255,215,120,0)'); rayon.addColorStop(1, `rgba(255,215,120,${.22 + .15 * p})`);
    ctx.globalAlpha = 1; ctx.fillStyle = rayon; ctx.fillRect(t.x - 9 * k, t.y - 110 * k, 18 * k, 110 * k);
    ctx.beginPath(); ctx.ellipse(t.x, t.y + 3, (22 + p * 6) * k, (8 + p * 2) * k, 0, 0, Math.PI * 2); ctx.strokeStyle = `rgba(255,214,110,${.5 + .4 * p})`; ctx.lineWidth = 2.5; ctx.stroke();
    const saut = Math.abs(Math.sin(etat.temps * 2 + t.y)) * 3; // il sautille un peu
    ctx.drawImage(imageTresor(t.type), t.x - 32 * k, t.y - 44 * k - saut, 64 * k, 64 * k);
    for (let n = 0; n < 4; n++) { // étincelles qui montent
      const q = (etat.temps * .6 + n / 4 + t.x * .01) % 1;
      ctx.globalAlpha = 1 - q; rond(ctx, t.x + Math.sin(n * 2.1 + etat.temps) * 14 * k, t.y - 10 - q * 50 * k, 1.8, '#ffe9a0');
    }
    ctx.globalAlpha = 1;
    if (etat.cam.z > .5) etiquette(NOMS_TRESORS[t.type], t.x, t.y + 26 * k);
  }
}
const pvBoss = id => { const c = bossVivant(id); return c ? `${Math.ceil(c.pv)} PV` : '0 PV'; };

// --- Déroulement commun des missions ---
const MISSIONS = [MISSION_1, MISSION_2, MISSION_3, MISSION_4, MISSION_5, MISSION_6];
const mission = () => etat.mission && MISSIONS[etat.mission.numero - 1];
// --- Augmentations de mission (CONFIG.augments) ---
const augK = (cle, camp = 'bleu') => { const A = etat && etat.augment && CONFIG.augments[etat.augment]; return A && camp === 'bleu' && A[cle] ? A[cle] : 1; }; // coefficient de l'augmentation choisie (1 si aucune)
function augmentsProposes() { // 3 augmentations au hasard parmi celles qui servent dans cette mission
  const ok = cle => { const r = CONFIG.augments[cle].requiert; return !r || (r === 'heros' && etat.unites.some(u => u.camp === 'bleu' && u.type === 'heros')); };
  const cles = Object.keys(CONFIG.augments).filter(ok);
  for (let i = cles.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cles[i], cles[j]] = [cles[j], cles[i]]; }
  return cles.slice(0, 3);
}
const vitMod = u => (u.chargeT > 0 ? 1.8 : 1) * (u.vipereT > 0 ? 1.5 : 1) * (u.ralenti > 0 ? .55 : 1) * augK('vitesse', u.camp); // vitesse : charge, vipère, ralentissement (miel, abeilles)
const dmgMod = (u, cible) => (u.camp === 'bleu' && cible.marque > 0 ? 1.15 : 1) * (u.vipereT > 0 ? 1.5 : 1) * augK('degats', u.camp); // dégâts : marque du corbeau, vipère
function appliquerAugment(cle) {
  const A = CONFIG.augments[cle]; if (!A) return;
  etat.augment = cle; etat.pouvoirCd = 0; etat.coups = []; etat.miel = []; etat.noisettes = []; etat.mielCd = 0;
  etat.espritT = 20; etat.secondeOk = true;
  signaler(`Augmentation : ${A.nom}`, true);
}
function augmentCoup(u, cible) { // appelé à chaque coup d'un animal bleu
  const k = etat.augment, estU = !estBat(cible);
  if (k === 'abeilles' && u.type === 'tireur' && estU) { cible.ralenti = 2.5; effets.push({ type: 'echo', x: cible.x, y: cible.y - 8, r: 22, t: .5, max: .5 }); }
  else if (k === 'corbeau' && estU) cible.marque = 5;
  else if (k === 'miel' && estU && etat.mielCd <= 0 && etat.miel.length < 14) { etat.miel.push({ x: cible.x, y: cible.y, r: 58, t: 8 }); etat.mielCd = 1.4; }
  else if (k === 'vipere' && u.vipereT > 0 && estU) cible.poison = CONFIG.poison.duree;
}
function augmentMort(us) { // avant le nettoyage des morts : noisettes, seconde chance
  const k = etat.augment; if (!k) return;
  if (k === 'garde') for (const u of us) if (u.pv <= 0 && u.camp === 'rouge' && etat.noisettes.length < 40) etat.noisettes.push({ x: u.x, y: u.y, t: 40 });
  if (k === 'seconde' && etat.secondeOk) {
    const h = us.find(u => u.camp === 'bleu' && u.type === 'heros' && u.pv <= 0), qg = etat.batiments.find(b => b.camp === 'bleu' && b.type === 'qg' && b.pv <= 0), c = h || qg;
    if (c) { etat.secondeOk = false; c.pv = Math.round((h ? pvMax(c) : (c.pvMax || CONFIG.batiments.qg.pv)) * .5); effets.push({ type: 'onde', x: c.x, y: c.y, r: 220, t: .9, max: .9 }, { type: 'echo', x: c.x, y: c.y, r: 160, t: 1.2, max: 1.2 }); secouer(5); signaler('Seconde chance ! Il se relève à 50 % de PV', true); son('cor'); }
  }
}
function lancerPouvoir() { // bouton de l'augmentation (ui.js)
  const A = etat.augment && CONFIG.augments[etat.augment]; if (!A || !A.pouvoir || etat.fin || !etat.mission) return;
  if (ciblage) { ciblage = null; signaler('Annulé'); return; }
  if (etat.pouvoirCd > 0) { signaler(`${A.nom} prêt dans ${Math.ceil(etat.pouvoirCd)} s`); return; }
  const mes = etat.unites.filter(u => u.camp === 'bleu' && u.type !== 'ouvrier');
  const fin = () => { etat.pouvoirCd = A.cd; };
  if (A.vise) { signaler('Touche la carte pour viser…', true); ciblage = m => { if (etat.augment === 'orage') { etat.coups.push({ type: 'foudre', x: m.x, y: m.y, t: .45 }); effets.push({ type: 'foudre', x: m.x, y: m.y, t: .9, max: .9 }); } else { etat.coups.push({ type: 'crue', x: m.x, y: m.y, r: 0 }); effets.push({ type: 'crue', x: m.x, y: m.y, r: 400, t: 1.3, max: 1.3 }); secouer(5); } son('cor', m.x, m.y); fin(); }; return; }
  if (etat.augment === 'charge') { for (const u of mes) u.chargeT = 5; signaler('Charge sauvage !', true); son('cor'); secouer(3); fin(); }
  else if (etat.augment === 'cor') { for (const u of mes) u.corT = 8; signaler('Cor de guerre !', true); son('cor'); secouer(4); fin(); }
  else if (etat.augment === 'vipere') { const h = etat.unites.find(u => u.camp === 'bleu' && u.type === 'heros'); if (!h) { signaler('Ton héros n’est pas là'); return; } h.vipereT = 15; effets.push({ type: 'onde', x: h.x, y: h.y, r: 160, t: .8, max: .8 }); signaler('Le héros devient une vipère !', true); son('rugit', h.x, h.y); fin(); }
}
function majAugment(dt) { // chaque image de campagne
  const k = etat.augment; if (!k) return;
  etat.pouvoirCd = Math.max(0, (etat.pouvoirCd || 0) - dt); etat.mielCd = Math.max(0, etat.mielCd - dt);
  for (const u of etat.unites) { // minuteurs individuels
    if (u.ralenti > 0) u.ralenti -= dt; if (u.marque > 0) u.marque -= dt; if (u.chargeT > 0) u.chargeT -= dt; if (u.corT > 0) u.corT -= dt; if (u.vipereT > 0) u.vipereT -= dt;
    if (u.esprit > 0 && (u.esprit -= dt) <= 0) { u.pv = 0; u.esprit = 0; u.dissipe = true; effets.push({ type: 'echo', x: u.x, y: u.y, r: 160, t: 1.2, max: 1.2 }, { type: 'echo', x: u.x, y: u.y - 20, r: 90, t: .9, max: .9 }); signaler('Le Grand Esprit retourne dans la brume…'); }
  }
  if (k === 'miel') { for (const f of etat.miel) { f.t -= dt; for (const u of etat.unites) if (u.camp === 'rouge' && Math.abs(u.x - f.x) < f.r && Math.abs(u.y - f.y) < f.r && Math.hypot(u.x - f.x, u.y - f.y) < f.r) u.ralenti = Math.max(u.ralenti || 0, .3); } etat.miel = etat.miel.filter(f => f.t > 0); }
  if (k === 'garde') { for (const n of etat.noisettes) { n.t -= dt; const u = etat.unites.find(v => v.camp === 'bleu' && Math.abs(v.x - n.x) < 30 && Math.abs(v.y - n.y) < 30); if (u) { n.t = 0; etat.cristaux.bleu += 12; u.pv = Math.min(pvMax(u), u.pv + pvMax(u) * .15); effets.push({ type: 'texte', texte: '+12', x: n.x, y: n.y - 10, t: 1, max: 1 }); son('toc', n.x, n.y); } } etat.noisettes = etat.noisettes.filter(n => n.t > 0); }
  if (k === 'esprit' && (etat.espritT -= dt) <= 0) {
    etat.espritT = 180; const hs = etat.unites.find(u => u.camp === 'bleu' && u.type === 'heros' && u.pv > 0 && !(u.saut > 0)), qg = etat.batiments.find(b => b.camp === 'bleu' && b.type === 'qg'); // à côté de l'écureuil, sinon au bastion
    const ou = hs ? { x: hs.x + 60 * (hs.dir || 1), y: hs.y + 10 } : qg ? { x: qg.x + 140, y: qg.y + 60 } : null;
    if (ou) { const e = creerUnite('bleu', 'tank', clamp(ou.x, BX0 + 30, BX1 - 30), clamp(ou.y, BY0 + 30, BY1 - 30)); e.esprit = 20; e.pv = e.pvMax = 3200; e.kDeg = 2.6; e.kVit = 1.5; e.nom = 'Grand Esprit'; etat.unites.push(e); effets.push({ type: 'onde', x: e.x, y: e.y, r: 200, t: .9, max: .9 }); secouer(5); signaler('Le Grand Esprit surgit !', true); son('rugit', e.x, e.y); }
  }
  for (const c of etat.coups) { // éclairs et vagues en cours
    if (c.type === 'foudre') { if ((c.t -= dt) <= 0) { for (const u of etat.unites) if (u.camp === 'rouge' && Math.hypot(u.x - c.x, u.y - c.y) < 150) u.pv -= 550; for (const b of etat.batiments) if (b.camp === 'rouge' && Math.hypot(b.x - c.x, b.y - c.y) < 170) b.pv -= 300; secouer(6); c.fait = true; } }
    else { c.r += 620 * dt; for (const u of etat.unites) { if (u.camp !== 'rouge' || u.crue === c || u.fixe || u.chef) continue; const d = Math.hypot(u.x - c.x, u.y - c.y); if (Math.abs(d - c.r) < 60) { u.crue = c; u.x = clamp(u.x + (u.x - c.x) / (d || 1) * 130, 10, L - 10); u.y = clamp(u.y + (u.y - c.y) / (d || 1) * 130, 10, H - 10); u.pv -= 60; u.ralenti = 2; u.chemin = []; } } if (c.r > 380) c.fait = true; }
  }
  etat.coups = etat.coups.filter(c => !c.fait);
}
// Progression de la campagne : gardée dans ce navigateur ET sur ton compte Claude (pour la retrouver sur tous tes appareils)
function missionsLocales() { try { return JSON.parse(localStorage.getItem('clans-foret-missions') || '[]').filter(n => Number.isInteger(n)); } catch (e) { return []; } }
let missionsCompte = [];   // missions gagnées enregistrées sur le compte (lues au démarrage)
let progressionDoc = null; // document du compte, quand il est disponible
let progressionLue = false; // vrai une fois la sauvegarde du compte lue (ou absente)
function missionsTerminees() { return [...new Set([...missionsLocales(), ...missionsCompte])].sort((a, b) => a - b); }
function sauverProgression() {
  const l = missionsTerminees();
  try { localStorage.setItem('clans-foret-missions', JSON.stringify(l)); } catch (e) {}
  if (progressionDoc) progressionDoc.set({ missions: l, heros: herosRPG, maj: Date.now() }).then(() => { missionsCompte = l; }).catch(() => {});
}
// Le ratel de la campagne (mode RPG) : son nom et ses statistiques améliorées, gardés comme la progression
function lireHerosLocal() { try { const h = JSON.parse(localStorage.getItem('clans-foret-heros') || 'null'); if (h && typeof h === 'object') return { nom: String(h.nom || '').slice(0, 20), stats: h.stats && typeof h.stats === 'object' ? h.stats : {}, maj: +h.maj || 0 }; } catch (e) {} return { nom: '', stats: {}, maj: 0 }; }
let herosRPG = lireHerosLocal();
const nomHeros = () => (herosRPG.nom || '').trim() || CONFIG.heros.nom;
const niveauStat = k => Math.max(0, Math.min(CONFIG.campagne.rpg.niveauMax, Math.floor(+herosRPG.stats[k] || 0)));
const pointsHerosTotal = () => missionsTerminees().length * CONFIG.campagne.rpg.pointsParMission;
const pointsHerosLibres = () => pointsHerosTotal() - Object.keys(CONFIG.campagne.rpg.stats).reduce((a, k) => a + niveauStat(k), 0);
const rpgActif = () => etat && etat.mode && etat.mode.type === 'campagne' && CONFIG.campagne.rpg.actif;
function sauverHeros() {
  herosRPG.maj = Date.now();
  try { localStorage.setItem('clans-foret-heros', JSON.stringify(herosRPG)); } catch (e) {}
  sauverProgression();
}
const plafondHeros = n => CONFIG.campagne.rpg.plafond ? (n - 1) * CONFIG.campagne.rpg.pointsParMission : Infinity;
function niveauxHeros(n) { // niveaux utilisés dans la mission n : au-delà du plafond, on retire d'abord aux statistiques les plus hautes
  const L = {}; for (const k of Object.keys(CONFIG.campagne.rpg.stats)) L[k] = niveauStat(k);
  let trop = Object.values(L).reduce((a, b) => a + b, 0) - plafondHeros(n);
  while (trop > 0) { const k = Object.keys(L).reduce((a, b) => L[b] > L[a] ? b : a); L[k]--; trop--; }
  return L;
}
function appliquerStatsHeros(u) { // le ratel reçoit ses améliorations (campagne seulement)
  const S = CONFIG.campagne.rpg.stats, T = CONFIG.unites.heros, L = niveauxHeros(etat.mission ? etat.mission.numero : 99), niveauStat = k => L[k];
  u.pv = u.pvMax = Math.round(T.pv * (1 + niveauStat('vie') * S.vie.par));
  u.kDeg = (1 + niveauStat('force') * S.force.par) * augK('degatsHeros');
  u.kCad = 1 / (1 + niveauStat('vivacite') * S.vivacite.par);
  u.bonusPortee = niveauStat('portee') * S.portee.par;
  u.rageBonus = niveauStat('rage');
}
function marquerTerminee(n) { if (!missionsTerminees().includes(n)) { try { localStorage.setItem('clans-foret-missions', JSON.stringify([...missionsLocales(), n])); } catch (e) {} } sauverProgression(); }
(async () => { // lit la progression du compte, puis réunit les deux (rien n'est jamais effacé)
  try {
    if (!window.claude || !window.claude.use) return;
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    const doc = db.doc('data/users/' + id + '/progression');
    const snap = await doc.get();
    if (snap.metadata && snap.metadata.fromCache && !snap.exists) return; // pas de réponse sûre : on n'écrit rien
    const d = snap.exists ? snap.data() : null;
    missionsCompte = d && Array.isArray(d.missions) ? d.missions.filter(n => Number.isInteger(n)) : [];
    if (d && d.heros && typeof d.heros === 'object' && (+d.heros.maj || 0) > herosRPG.maj) { // le ratel du compte est plus récent
      herosRPG = { nom: String(d.heros.nom || '').slice(0, 20), stats: d.heros.stats && typeof d.heros.stats === 'object' ? d.heros.stats : {}, maj: +d.heros.maj || 0 };
      try { localStorage.setItem('clans-foret-heros', JSON.stringify(herosRPG)); } catch (e) {}
    }
    progressionDoc = doc;
    const tout = missionsTerminees();
    if (tout.length !== missionsCompte.length) sauverProgression(); // ce navigateur avait des victoires que le compte n'avait pas
    else try { localStorage.setItem('clans-foret-missions', JSON.stringify(tout)); } catch (e) {}
    if (typeof majListeMissions === 'function') majListeMissions();
    if (typeof majPanneauHeros === 'function') majPanneauHeros();
  } catch (e) { /* hors ligne ou non connecté : on garde la sauvegarde du navigateur */ }
  finally { progressionLue = true; if (typeof majPanneauHeros === 'function') setTimeout(majPanneauHeros, 0); }
})();
function majMission(dt) {
  const m = etat.mission, M = mission(); if (!m || !M) return;
  majAugment(dt);
  if (M.maj) M.maj(dt);
  const E = M.etapes[m.etape]; if (!E) return;
  if (!m.demarre) { m.demarre = true; if (E.debut) E.debut(); }
  if (E.fini()) {
    m.etape++; m.demarre = false;
    if (M.etapes[m.etape]) signaler(`Objectif accompli : ${E.texte}`, true);
  }
}


// Petits outils
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const estBat = e => e.file !== undefined;
const tailleBat = b => CONFIG.batiments[b.type].taille / 2;
function indexer() { index.clear(); for (const u of etat.unites) index.set(u.id, u); for (const b of etat.batiments) index.set(b.id, b); }
function trouver(id) { if (id == null) return null; const e = index.get(id); return e && e.pv > 0 ? e : null; }
const trouverNoeud = id => etat.noeuds.find(n => n.id === id) || null;
const pvMax = u => u.pvMax || CONFIG.unites[u.type].pv; // le chef de guerre a ses propres PV
// --- Améliorations de la Forge ---
const ameliore = (camp, cle) => !!(etat.ameliorations && etat.ameliorations[camp] && etat.ameliorations[camp].includes(cle));
const dansFamille = (A, type) => !!(A.famille && (CONFIG.familles[A.famille] || []).includes(type));
const sommeForge = (camp, type, champ) => { let s = 0; if (!etat || !etat.ameliorations) return 0; for (const [cle, A] of Object.entries(CONFIG.ameliorations)) if (A[champ] && dansFamille(A, type) && ameliore(camp, cle)) s += A[champ]; return s; };
function bonusDegats(camp, type) { // dégâts en plus gagnés à la Forge (en points, d'après le % de la famille)
  const T = CONFIG.unites[type]; return T ? Math.round(T.degats * sommeForge(camp, type, 'degats')) : 0;
}
const bonusPvForge = (camp, type) => 1 + sommeForge(camp, type, 'pv');
const bonusPorteeForge = (camp, type) => sommeForge(camp, type, 'portee');
const amelioDispo = (camp, cle) => { const A = CONFIG.ameliorations[cle]; return A && !ameliore(camp, cle) && (!A.requiert || ameliore(camp, A.requiert)); };
const forgeTours = camp => { let d = 0, p = 0; if (etat && etat.ameliorations) for (const [cle, A] of Object.entries(CONFIG.ameliorations)) if (ameliore(camp, cle)) { d += A.tours || 0; p += A.porteeTours || 0; } return { d, p }; };
function capaciteRecolte(camp) {
  let s = CONFIG.recolte.capacite;
  s += sommeForge(camp, 'ouvrier', 'bonusCapacite');
  return s;
}
const population = camp => etat.unites.reduce((s, u) => s + (u.camp === camp), 0);
// Multijoueur : chaque joueur (j) ou bot (f) a sa propre population et son propre plafond
const proprio = e => e.f ? 'f' + e.f : e.j ? 'j' + e.j : '';
const limitePop = () => etat.mode.multi ? CONFIG.multi.populationLimite : CONFIG.populationLimite;
const populationDe = (camp, cle) => etat.unites.reduce((s, u) => s + (u.camp === camp && proprio(u) === cle), 0);
const popMaxDe = (camp, cle) => Math.min(CONFIG.multi.populationLimite, etat.batiments.reduce((s, b) => s + (b.camp === camp && proprio(b) === cle && !b.enChantier ? CONFIG.batiments[b.type].population || 0 : 0, 0)));
const botDe = e => etat && etat.bots && e.f ? etat.bots.find(b => b.camp === e.camp && b.f === e.f) : null; // le bot (multijoueur) qui commande cet animal ou ce bâtiment
const popMax = camp => { const k = camp === 'bleu' && enCoop() ? CONFIG.coop.population : 1; // coop : deux joueurs, plus de place
  return Math.round(Math.min(limitePop() * k, k * etat.batiments.reduce((s, b) => s + (b.camp === camp && !b.enChantier ? CONFIG.batiments[b.type].population || 0 : 0), 0))); };

// Distance d'une unité à une cible (au bord pour un bâtiment)
function distanceA(u, e) {
  if (!estBat(e)) return Math.hypot(e.x - u.x, e.y - u.y);
  const h = tailleBat(e);
  return Math.hypot(Math.max(Math.abs(u.x - e.x) - h, 0), Math.max(Math.abs(u.y - e.y) - h, 0));
}
function pointVers(u, e) {
  if (!estBat(e)) return { x: e.x, y: e.y };
  const h = tailleBat(e);
  return { x: clamp(u.x, e.x - h, e.x + h), y: clamp(u.y, e.y - h, e.y + h) };
}
// camp : 'bleu' = les animaux bleus ; '!bleu' = tous les camps sauf bleu (les ennemis de bleu)
const campOk = (c, camp) => camp.charCodeAt(0) === 33 ? c !== camp.slice(1) && c !== 'cache' : c === camp;
function plusProcheUnite(x, y, camp, max = Infinity, filtre = null) {
  const sauf = camp.charCodeAt(0) === 33, c = sauf ? camp.slice(1) : camp; // « !bleu » : tous sauf bleu (et sauf les cachés), comme campOk
  let meilleure = null, dMin = max;
  for (const v of etat.unites) {
    const dx = v.x - x, dy = v.y - y;
    if (dx > dMin || dx < -dMin || dy > dMin || dy < -dMin) continue; // trop loin : inutile de calculer la distance
    if ((sauf ? v.camp === c || v.camp === 'cache' : v.camp !== c) || v.pv <= 0 || v.cadavre || (filtre && !filtre(v))) continue;
    const d = Math.hypot(dx, dy);
    if (d <= dMin) { dMin = d; meilleure = v; }
  }
  return meilleure;
}
function plusProcheBatiment(x, y, camp, max = Infinity, reel = null) { // reel : (bots, 1v1v1) ne regarder que les bâtiments de ce camp d'origine
  let meilleur = null, dMin = max;
  for (const b of etat.batiments) {
    const h = tailleBat(b), dx = Math.max(Math.abs(x - b.x) - h, 0), dy = Math.max(Math.abs(y - b.y) - h, 0);
    if (dx > dMin || dy > dMin || !campOk(b.camp, camp) || b.pv <= 0 || (reel && b.cr !== reel)) continue;
    const d = Math.hypot(dx, dy);
    if (d <= dMin) { dMin = d; meilleur = b; }
  }
  return meilleur;
}
function noeudLePlusProche(x, y, max = Infinity) {
  let meilleur = null, dMin = max;
  for (const n of etat.noeuds) { if (n.ronce || n.feu > 0) continue; const d = Math.hypot(n.x - x, n.y - y); if (d <= dMin) { dMin = d; meilleur = n; } }
  return meilleur;
}

