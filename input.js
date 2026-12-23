// =====================================================================
// 6. ENTRÉES (souris, clavier, tactile)
// =====================================================================
let ciblage = null; // visée d'un pouvoir d'augmentation (orage, crue)
let appui = null, glisseMinimap = false, panoramique = null;
let dernierClic = { t: 0, type: null, x: 0, y: 0 }; // pour détecter le double-clic
const souris = { x: 0, y: 0, dedans: false, type: 'mouse' };
const touches = new Set();

const flashEl = document.getElementById('flash');
let flashT = 0;
function signaler(texte, info = false) { flashEl.textContent = texte; flashEl.classList.add('on'); flashEl.classList.toggle('info', info); flashT = 1.8; }

// Animal le plus proche du clic, avec une marge confortable (le dessin dépasse un peu vers le haut)
function uniteSous(m, camp) { // l'animal sous la souris : tout son dessin compte (tête, queue, dos), pas seulement ses pattes
  let meilleure = null, dMin = Infinity; const k = CONFIG.apparence.tailleAnimaux || 1, marge = 6 / etat.cam.z;
  for (const u of etat.unites) {
    if (!campOk(u.camp, camp) || u.cadavre) continue; // à terre : ni clic ni ordre d'attaque
    const r = CONFIG.unites[u.type].rayon * k * (u.chef ? echelleBoss(u) : echelleBase(u)), cy = u.y - r * .55 - (CONFIG.unites[u.type].vole ? 26 : RELIEFS.length ? hauteurSol(u.x, u.y) : 0);
    const dx = (m.x - u.x) / (r * 1.7 + marge), dy = (m.y - cy) / (r * 1.25 + marge), d = dx * dx + dy * dy; // ovale large comme le dessin
    if (d <= 1 && d < dMin) { dMin = d; meilleure = u; }
  }
  return meilleure;
}
function batimentSous(m, camp) {
  return etat.batiments.find(b => campOk(b.camp, camp) && Math.abs(m.x - b.x) <= tailleBat(b) && Math.abs(m.y - b.y) <= tailleBat(b));
}
const noeudSous = m => etat.noeuds.find(n => Math.hypot(n.x - m.x, n.y - m.y) <= CONFIG.noeudRayon + 10);
// --- Sélection rapide ---
function selectionnerType(type, ajouter) { // tous les animaux de ce type visibles à l'écran
  const c = etat.cam, x0 = c.x, y0 = c.y, x1 = c.x + innerWidth / c.z, y1 = c.y + innerHeight / c.z;
  if (!ajouter) toutDeselectionner(); else etat.batiments.forEach(b => b.sel = false);
  etat.unites.forEach(u => { if (u.camp === 'bleu' && u.type === type && u.x >= x0 && u.x <= x1 && u.y >= y0 && u.y <= y1) u.sel = true; });
}
const estCastor = u => u.type === 'ouvrier' && !u.passif; // un castor qui peut travailler
const estInactif = u => u.camp === 'bleu' && estCastor(u) && !u.attente && !u.tache && !u.chemin.length && u.poursuite == null;
function selectionnerArmee() {
  toutDeselectionner();
  etat.unites.forEach(u => u.sel = u.camp === 'bleu' && u.type !== 'ouvrier');
  if (!etat.unites.some(u => u.sel)) signaler("Aucune unité de combat");
}
let cycleInactif = 0;
function selectionnerInactifs() { // sélectionne les castors inactifs et centre la vue sur l'un d'eux (à tour de rôle)
  const liste = etat.unites.filter(estInactif);
  if (!liste.length) { signaler("Aucun castor inactif"); return; }
  toutDeselectionner(); liste.forEach(u => u.sel = true);
  const u = liste[cycleInactif++ % liste.length]; centrerCamera(u.x, u.y);
}
// Envoie des castors bâtir un chantier ou réparer un bâtiment abîmé
function envoyerBatir(ouvriers, b) {
  for (const u of ouvriers) {
    u.tache = { etat: b.enChantier ? 'construire' : 'reparer', bat: b.id }; u.poursuite = null;
    const p = pointVers(u, b); allerA(u, p.x, p.y);
  }
}
function reprendreChantier(b) { // bouton du panneau : le castor le plus proche (inactif de préférence)
  if (!aMoi(b)) return;
  const candidats = etat.unites.filter(u => u.camp === b.camp && estCastor(u) && !(u.tache && u.tache.bat === b.id));
  if (!candidats.length) { signaler("Aucun castor disponible"); return; }
  const inactifs = candidats.filter(estInactif), liste = inactifs.length ? inactifs : candidats;
  liste.sort((a, c) => distanceA(a, b) - distanceA(c, b));
  donnerOrdre(liste[0], { type: 'batir', bat: b.id }, false);
}
// Bâtiments du Lac sélectionnés (plusieurs possibles s'ils sont du même type)
const batsSel = () => etat.batiments.filter(b => b.sel && b.camp === 'bleu' && aMoi(b));
function selectionnerBatType(type, ajouter) { // tous les bâtiments de ce type visibles à l'écran
  const c = etat.cam, x0 = c.x, y0 = c.y, x1 = c.x + innerWidth / c.z, y1 = c.y + innerHeight / c.z;
  toutDeselectionner();
  etat.batiments.forEach(b => { if (b.camp === 'bleu' && aMoi(b) && b.type === type && !b.enChantier && b.x >= x0 && b.x <= x1 && b.y >= y0 && b.y <= y1) b.sel = true; });
}
// Entraîne une unité dans le bâtiment sélectionné qui a la file la plus courte
function produireSel(type) {
  const l = batsSel().filter(b => !b.enChantier && (CONFIG.batiments[b.type].produit || []).includes(type));
  if (!l.length) return;
  l.sort((a, b) => a.file.length - b.file.length || (a.file.length ? b.progres - a.progres : 0));
  produire(l[0], type);
}
function toutDeselectionner() { etat.unites.forEach(u => u.sel = false); etat.batiments.forEach(b => b.sel = false); inspecte = null; if (placement) finirPlacement(); }

// --- Construction de bâtiments ---
// Un bâtiment peut-il être posé ici ? (dans la carte, loin des rochers, gisements et autres bâtiments)
function emplacementValide(type, x, y, camp) {
  const h = CONFIG.batiments[type].taille / 2;
  if (x - h < BX0 + 20 || y - h < BY0 + 20 || x + h > BX1 - 20 || y + h > BY1 - 20) return false;
  const distRect = (px, py) => Math.hypot(Math.max(Math.abs(px - x) - h, 0), Math.max(Math.abs(py - y) - h, 0));
  if (OBSTACLES.some(o => distRect(o.x, o.y) < o.r + 12)) return false;
  if (etat.noeuds.some(n => distRect(n.x, n.y) < CONFIG.noeudRayon + 40)) return false;
  if (etat.batiments.some(b => { const e = h + tailleBat(b) + 16; return Math.abs(b.x - x) < e && Math.abs(b.y - y) < e; })) return false;
  if (camp === 'bleu' && !estExplore(x, y)) return false;
  return true;
}
// Pose un chantier et y envoie les ouvriers
function placer(camp, type, x, y, ouvriers) {
  if (estInvite() && camp === 'bleu') { coopOrdre({ c: 'p', t: type, x: Math.round(x), y: Math.round(y), w: ouvriers.map(u => u.id) }); return null; }
  const T = CONFIG.batiments[type];
  etat.cristaux[camp] -= T.cout;
  const b = creerBatiment(camp, type, x, y);
  if (etat.mode.multi) { if (!etat.penseur) b.j = COOP.joueurCmd || COOP.moi; } // multijoueur : le bâtiment appartient au joueur qui l'a posé (un bot : voir ai.js)
  else if (enCoop() && camp === 'bleu') b.j = COOP.joueurCmd || COOP.moi; // coop : le bâtiment appartient à celui qui l'a posé
  b.enChantier = true; b.pv = Math.round(T.pv * 0.1);
  etat.batiments.push(b);
  construireGrille();
  for (const u of ouvriers) {
    u.tache = { etat: 'construire', bat: b.id }; u.poursuite = null;
    const p = pointVers(u, b); allerA(u, p.x, p.y);
  }
  return b;
}
function commencerPlacement(type) {
  if (etat.cristaux.bleu < CONFIG.batiments[type].cout) { signaler("Pas assez de bois"); return; }
  placement = { type };
  curseurActuel = ''; // le curseur marteau est mis par majCurseur
}
function finirPlacement() { placement = null; curseurActuel = ''; }
function tenterPlacement(m, garder) {
  const type = placement.type, T = CONFIG.batiments[type];
  const ouvriers = etat.unites.filter(u => u.sel && u.camp === 'bleu' && estCastor(u));
  if (!ouvriers.length) { finirPlacement(); return; }
  if (!emplacementValide(type, m.x, m.y, 'bleu')) { signaler("Impossible de construire ici"); return; }
  if (etat.cristaux.bleu < T.cout) { signaler("Pas assez de bois"); finirPlacement(); return; }
  if (garder && estInvite()) garder = false; // coop (invité) : le chantier est posé tout de suite
  if (garder) { // Maj : le chantier est mis en file d'attente des castors
    const b = placer('bleu', type, m.x, m.y, []);
    ouvriers.forEach(u => donnerOrdre(u, { type: 'batir', bat: b.id }, true));
  } else { ouvriers.forEach(u => u.ordres = []); placer('bleu', type, m.x, m.y, ouvriers); }
  marqueur = { x: m.x, y: m.y, t: 0.6, sorte: 'marteau' }; son('o-marteau');
  if (!garder) finirPlacement();
}
function annulerChantier(b) {
  if (estInvite() && b.camp === 'bleu') { coopOrdre({ c: 'ac', b: b.id }); return; }
  if (!b.enChantier) return;
  etat.cristaux[b.camp] += Math.floor(CONFIG.batiments[b.type].cout * 0.75);
  etat.batiments = etat.batiments.filter(v => v !== b);
  construireGrille();
}

// --- Ordres et file d'attente ---
// Ordres possibles : { type: 'aller', x, y } · { type: 'attaquer', id } · { type: 'recolter', noeud } · { type: 'batir', bat }
function executerOrdre(u, o) {
  u.poursuite = null; u.tache = null; u.chemin = [];
  if (o.type === 'aller') u.arret = 0; // hit and run : un ordre de déplacement coupe tout de suite l'arrêt qui suit un coup (sinon le déplacement semble « laguer »)
  u.deplacement = o.type === 'aller'; // ordre de déplacement : l'animal y va sans s'arrêter pour frapper
  if (o.type === 'aller') allerA(u, o.x, o.y);
  else if (o.type === 'attaquer') { if (trouver(o.id)) { u.poursuite = o.id; u.repath = 0; } }
  else if (o.type === 'recolter') { const n = trouverNoeud(o.noeud) || noeudLePlusProche(u.x, u.y, 600) || noeudProchain(u); if (n) envoyerRecolter(u, n); }
  else if (o.type === 'batir') {
    const b = etat.batiments.find(v => v.id === o.bat);
    if (b && (!(enCoop() || etat.mode.multi) || !b.j || b.j === (COOP.joueurCmd || COOP.moi)) && (b.enChantier || b.pv < CONFIG.batiments[b.type].pv)) envoyerBatir([u], b);
    else if (estCastor(u) && !u.ordres.length) envoyerRecolter(u, noeudProchain(u)); // chantier déjà fini : retour à la coupe
  }
}
// Occupée par un ordre du joueur ? (couper du bois en boucle ne compte pas)
const estOccupe = u => u.ordres.length > 0 || !!trouver(u.poursuite) || (u.chemin.length > 0 && !u.tache)
  || (u.tache && (u.tache.etat === 'construire' || u.tache.etat === 'reparer'));
function donnerOrdre(u, o, enFile) {
  if (u.camp === 'bleu') u.hop = .3; // petit bond : « bien reçu »
  if (estInvite() && u.camp === 'bleu') { // coop : l'ordre part chez l'hôte
    coopOrdre({ c: 'o', u: u.id, o, f: !!enFile });
    if (o.type === 'aller' && !enFile) { allerA(u, o.x, o.y); u.local = CONFIG.coop.fluidite.ordreLocal; } // l'animal part tout de suite chez l'invité, sans attendre la réponse
    return;
  }
  if (enFile && estOccupe(u)) { u.ordres.push(o); return; } // Maj : à la suite des ordres en cours
  u.ordres = [];
  executerOrdre(u, o);
}
// Point visé par un ordre (pour dessiner le trajet prévu)
function pointOrdre(o) {
  if (o.type === 'aller') return o;
  const e = o.type === 'attaquer' ? trouver(o.id) : o.type === 'recolter' ? trouverNoeud(o.noeud) : etat.batiments.find(b => b.id === o.bat);
  return e ? { x: e.x, y: e.y } : null;
}

function deplacerGroupe(liste, m, enFile = false) {
  const cols = Math.ceil(Math.sqrt(liste.length)), lignes = Math.ceil(liste.length / cols);
  const pas = Math.max(...liste.map(u => CONFIG.unites[u.type].rayon)) * 2 + 10;
  liste.forEach((u, i) => donnerOrdre(u, {
    type: 'aller', x: clamp(m.x + (i % cols - (cols - 1) / 2) * pas, BX0 + 10, BX1 - 10), y: clamp(m.y + (Math.floor(i / cols) - (lignes - 1) / 2) * pas, BY0 + 10, BY1 - 10)
  }, enFile));
  marqueur = { x: m.x, y: m.y, t: 0.6 };
}

// Clic droit : l'ordre dépend de ce qui est sélectionné et de ce qu'il y a sous le curseur
function ordreContextuel(m, enFile = false) {
  if (etat.creatif) { const f = etat.unites[0]; if (f) { etat.creatifCible = { x: m.x, y: m.y }; allerA(f, m.x, m.y); } return; } // mode créatif : le faucon vole vers le clic
  const bats = batsSel();
  if (bats.length) {
    const n = noeudSous(m);
    for (const bat of bats) { bat.ralliement = n ? { x: n.x, y: n.y, noeud: n.id } : { x: m.x, y: m.y }; if (estInvite()) coopOrdre({ c: 'ra', b: bat.id, r: bat.ralliement }); }
    marqueur = { x: m.x, y: m.y, t: 0.6 };
    son('o-drapeau');
    return;
  }
  const sel = etat.unites.filter(u => u.sel);
  if (!sel.length) return;
  const eu = uniteSous(m, '!bleu');
  const ennemi = eu && estVisible(eu.x, eu.y) ? eu : batimentSous(m, '!bleu');
  if (ennemi && (ennemi === eu || estExplore(ennemi.x, ennemi.y))) {
    sel.forEach(u => donnerOrdre(u, { type: 'attaquer', id: ennemi.id }, enFile));
    marqueur = { x: m.x, y: m.y, t: 0.6, attaque: true, sorte: 'epee' }; son('o-epee');
    return;
  }
  const n = noeudSous(m), ouvriers = sel.filter(estCastor), autres = sel.filter(u => !estCastor(u));
  const propreB = batimentSous(m, 'bleu'), propre = propreB && aMoi(propreB) ? propreB : null; // coop : le bâtiment de l'ami n'est pas à nous
  if (propre && ouvriers.length && (propre.enChantier || propre.pv < CONFIG.batiments[propre.type].pv)) {
    ouvriers.forEach(u => donnerOrdre(u, { type: 'batir', bat: propre.id }, enFile)); // reprendre le chantier ou réparer
    if (autres.length) deplacerGroupe(autres, m, enFile);
    marqueur = { x: propre.x, y: propre.y, t: 0.6, sorte: 'marteau' }; son('o-marteau');
    return;
  }
  if (n && ouvriers.length) {
    ouvriers.forEach(u => donnerOrdre(u, { type: 'recolter', noeud: n.id }, enFile));
    if (autres.length) deplacerGroupe(autres, m, enFile);
    marqueur = { x: n.x, y: n.y, t: 0.6, sorte: n.ronce ? 'serpe' : 'hache' }; son(n.ronce ? 'o-serpe' : 'o-hache');
    return;
  }
  son('ordre');
  deplacerGroupe(sel, m, enFile);
}

canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => {
  if (etat.fin || enPause) return;
  souris.type = e.pointerType;
  const mm = rectMinimap();
  if (dansRect(e.clientX, e.clientY, mm)) {
    const w = minimapVersMonde(e.clientX, e.clientY, mm);
    if (e.button === 2) ordreContextuel(w, e.shiftKey);
    else if (e.button === 0) { glisseMinimap = true; canvas.setPointerCapture(e.pointerId); centrerCamera(w.x, w.y); }
    return;
  }
  const m = versMonde(e.clientX, e.clientY);
  if (ciblage && e.button === 0) { const c = ciblage; ciblage = null; c(m); return; }
  if (placement) {
    if (e.button === 2) finirPlacement();
    else if (e.button === 0) tenterPlacement(m, e.shiftKey);
    return;
  }
  if (e.button === 1) { e.preventDefault(); panoramique = { x: e.clientX, y: e.clientY, cx: etat.cam.x, cy: etat.cam.y }; canvas.setPointerCapture(e.pointerId); return; }
  if (e.button === 2) { ordreContextuel(m, e.shiftKey); return; }
  if (e.button !== 0) return;
  canvas.setPointerCapture(e.pointerId);
  appui = { x: e.clientX, y: e.clientY, mx: m.x, my: m.y, type: e.pointerType, maj: e.shiftKey, ctrl: e.ctrlKey || e.metaKey };
});
canvas.addEventListener('pointermove', e => {
  souris.x = e.clientX; souris.y = e.clientY; souris.dedans = true; souris.type = e.pointerType;
  if (glisseMinimap) { const w = minimapVersMonde(e.clientX, e.clientY, rectMinimap()); centrerCamera(w.x, w.y); return; }
  if (panoramique) {
    etat.cam.x = panoramique.cx - (e.clientX - panoramique.x) / etat.cam.z;
    etat.cam.y = panoramique.cy - (e.clientY - panoramique.y) / etat.cam.z;
    limiterCamera(); return;
  }
  if (appui && Math.hypot(e.clientX - appui.x, e.clientY - appui.y) > 6) {
    const m = versMonde(e.clientX, e.clientY);
    selectionRect = { x1: appui.mx, y1: appui.my, x2: m.x, y2: m.y };
  }
});
canvas.addEventListener('pointerleave', () => { souris.dedans = false; });
canvas.addEventListener('pointerup', e => {
  glisseMinimap = false; panoramique = null;
  if (!appui) return;
  const m = versMonde(e.clientX, e.clientY);
  if (selectionRect) {
    const x1 = Math.min(selectionRect.x1, selectionRect.x2), x2 = Math.max(selectionRect.x1, selectionRect.x2);
    const y1 = Math.min(selectionRect.y1, selectionRect.y2), y2 = Math.max(selectionRect.y1, selectionRect.y2);
    if (!appui.maj) toutDeselectionner();
    etat.batiments.forEach(b => b.sel = false);
    const dedans = etat.unites.filter(u => u.camp === 'bleu' && u.x >= x1 && u.x <= x2 && u.y >= y1 && u.y <= y2);
    const armee = dedans.filter(u => u.type !== 'ouvrier');
    (armee.length ? armee : dedans).forEach(u => u.sel = true); // l'armée d'abord, les castors seulement s'ils sont seuls
  } else {
    const u = uniteSous(m, 'bleu'), b = !u && batimentSous(m, 'bleu');
    const selection = etat.unites.some(v => v.sel) || etat.batiments.some(v => v.sel);
    const eu = !u && !b && uniteSous(m, '!bleu'), eb = !u && !b && !eu && batimentSous(m, '!bleu');
    const ennemi = eu && estVisible(eu.x, eu.y) ? eu : eb && estExplore(eb.x, eb.y) ? eb : null;
    if (u) {
      const maintenant = performance.now();
      const double = dernierClic.type === u.type && maintenant - dernierClic.t < 350 && Math.hypot(e.clientX - dernierClic.x, e.clientY - dernierClic.y) < 24;
      dernierClic = { t: maintenant, type: u.type, x: e.clientX, y: e.clientY };
      etat.batiments.forEach(v => v.sel = false); inspecte = null;
      if (double || appui.ctrl) selectionnerType(u.type, appui.maj); // double-clic ou Ctrl+clic : tout le type
      else if (appui.maj) u.sel = !u.sel; else { toutDeselectionner(); u.sel = true; }
    } else if (b && !aMoi(b)) { signaler("Bâtiment de votre allié"); // coop : on ne touche pas aux bâtiments de l'ami
    } else if (b) {
      const maintenant = performance.now();
      const double = dernierClic.type === 'bat-' + b.type && maintenant - dernierClic.t < 350 && Math.hypot(e.clientX - dernierClic.x, e.clientY - dernierClic.y) < 24;
      dernierClic = { t: maintenant, type: 'bat-' + b.type, x: e.clientX, y: e.clientY };
      const dejaMemeType = batsSel().length && batsSel().every(v => v.type === b.type) && !etat.unites.some(v => v.sel);
      if (double || appui.ctrl) selectionnerBatType(b.type);            // double-clic ou Ctrl+clic : tous ceux de ce type à l'écran
      else if (appui.maj && dejaMemeType) b.sel = !b.sel;               // Maj+clic : ajouter ou retirer un bâtiment du même type
      else { toutDeselectionner(); b.sel = true; }
    }
    else if (appui.type !== 'mouse' && selection) ordreContextuel(m, appui.maj); // tactile : toucher = donner l'ordre
    else if (ennemi) { toutDeselectionner(); inspecte = ennemi.id; } // voir les stats de l'ennemi
    else if (!appui.maj) toutDeselectionner();
  }
  appui = null; selectionRect = null;
});
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  const avant = versMonde(e.clientX, e.clientY);
  etat.cam.z = clamp(etat.cam.z * Math.exp(-e.deltaY * 0.0015), CONFIG.vue.zoomMin, CONFIG.vue.zoomMax);
  etat.cam.x = avant.x - e.clientX / etat.cam.z; etat.cam.y = avant.y - e.clientY / etat.cam.z;
  limiterCamera();
}, { passive: false });

addEventListener('keydown', e => {
  const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
  if (enPause) { if (k === 'escape' && $('menu').classList.contains('on')) retourMenu(); return; }
  touches.add(k);
  // Chiffres : on lit la touche physique, pour que ça marche aussi en AZERTY sans Maj
  const chiffre = /^Digit[1-9]$/.test(e.code) ? +e.code.slice(5) : /^Numpad[1-9]$/.test(e.code) ? +e.code.slice(6) : 0;
  if (chiffre) {
    e.preventDefault();
    if (mod || e.altKey) definirGroupe(chiffre, false);
    else if (e.shiftKey) definirGroupe(chiffre, true);
    else rappelerGroupe(chiffre);
    return;
  }
  if (mod && k === 'a') { e.preventDefault(); selectionnerArmee(); }
  else if (k === 'escape') { if (placement) finirPlacement(); else toutDeselectionner(); }
  else if (mod || e.altKey) return;
  else if (k === CONFIG.heros.rage.touche && rageHeros()) {}
  else if (k === 'i') selectionnerInactifs();
  else if (k === 'h') centrerSurQG();
  else if (k === 'm' || (k === 'escape' && etat.creatif)) ouvrirMenu();
  else if (k === 'p' && !batsSel().some(b => !b.enChantier && (CONFIG.batiments[b.type].produit || []).some(t => CONFIG.unites[t].touche === 'p'))) basculerPause(); // P = pause, sauf Camp sélectionné (porc-épic)
  else if (k === ' ') { e.preventDefault(); allerAlerte(); }
  else if (k.length === 1) raccourciLettre(k);
  if (k.startsWith('arrow')) e.preventDefault();
});
// Lettres : entraîner depuis le bâtiment sélectionné, ou bâtir avec les castors sélectionnés
function raccourciLettre(k) {
  const bats = batsSel().filter(b => !b.enChantier), bat = bats[0];
  if (bat) {
    const type = (CONFIG.batiments[bat.type].produit || []).find(t => CONFIG.unites[t].touche === k);
    if (type) produireSel(type);
    if (CONFIG.batiments[bat.type].recherche) {
      const cle = Object.keys(CONFIG.ameliorations).find(c => CONFIG.ameliorations[c].touche === k && amelioDispo('bleu', c));
      if (cle) lancerRecherche(bats.find(b => !b.recherche) || bat, cle);
    }
    return;
  }
  if (etat.unites.some(u => u.sel && u.camp === 'bleu' && estCastor(u))) {
    const type = CONFIG.constructibles.find(t => CONFIG.batiments[t].touche === k);
    if (type) commencerPlacement(type);
  }
}

// --- Groupes de contrôle ---
function definirGroupe(n, ajouter) {
  const bats = batsSel().map(b => b.id);
  const ids = etat.unites.filter(u => u.sel && u.camp === 'bleu').map(u => u.id);
  if (!ids.length && !bats.length) { signaler("Sélectionne d'abord des animaux ou des bâtiments"); return; }
  const g = ajouter && etat.groupes[n] ? etat.groupes[n] : { unites: [], bats: [] };
  if (!g.bats) g.bats = g.bat != null ? [g.bat] : [];
  delete g.bat;
  g.unites = [...new Set([...g.unites, ...ids])];
  if (bats.length) { // un groupe ne garde que des bâtiments d'un même type
    const type = etat.batiments.find(b => b.id === bats[0]).type;
    g.bats = [...new Set([...g.bats.filter(id => { const b = trouver(id); return b && b.type === type; }), ...bats])];
  }
  etat.groupes[n] = g;
  signaler(ajouter ? `Ajouté au groupe ${n}` : `Groupe ${n} enregistré`, true);
}
function membresGroupe(n) {
  const g = etat.groupes[n]; if (!g) return null;
  g.unites = g.unites.filter(id => trouver(id));            // on oublie les animaux tombés
  if (!g.bats) { g.bats = g.bat != null ? [g.bat] : []; delete g.bat; } // anciennes sauvegardes
  g.bats = g.bats.filter(id => trouver(id));
  if (!g.unites.length && !g.bats.length) { delete etat.groupes[n]; return null; }
  const bats = g.bats.map(trouver);
  return { unites: g.unites.map(trouver), bats, bat: bats[0] || null };
}
let dernierRappel = { n: 0, t: 0 };
function rappelerGroupe(n) {
  const m = membresGroupe(n); if (!m) return;
  toutDeselectionner();
  if (m.unites.length) m.unites.forEach(u => u.sel = true); else m.bats.forEach(b => b.sel = true);
  const maintenant = performance.now();
  if (dernierRappel.n === n && maintenant - dernierRappel.t < 400) { // double appui : centrer la vue
    const l = m.unites.length ? m.unites : m.bats;
    centrerCamera(l.reduce((s, e) => s + e.x, 0) / l.length, l.reduce((s, e) => s + e.y, 0) / l.length);
  }
  dernierRappel = { n, t: maintenant };
}
addEventListener('keyup', e => touches.delete(e.key.toLowerCase()));
addEventListener('blur', () => touches.clear());

function majCamera(dt) {
  let dx = 0, dy = 0;
  if (touches.has('arrowleft') || touches.has('q') || touches.has('a')) dx--;
  if (touches.has('arrowright') || touches.has('d')) dx++;
  if (touches.has('arrowup') || touches.has('z') || touches.has('w')) dy--;
  if (touches.has('arrowdown') || touches.has('s')) dy++;
  const b = CONFIG.vue.bordDefilement;
  if (souris.dedans && souris.type === 'mouse' && !panoramique && !glisseMinimap) {
    if (souris.x < b) dx--; else if (souris.x > innerWidth - b) dx++;
    if (souris.y < b) dy--; else if (souris.y > innerHeight - b) dy++;
  }
  if (!dx && !dy) return;
  const v = CONFIG.vue.vitesseDefilement / etat.cam.z * dt;
  etat.cam.x += clamp(dx, -1, 1) * v; etat.cam.y += clamp(dy, -1, 1) * v;
  limiterCamera();
}

// =====================================================================
// CURSEURS D'ACTION — la souris montre ce que fera le clic droit (épée, hache, serpe, marteau)
// Les mêmes petits dessins servent pour le curseur (SVG) et pour l'icône qui s'envole au clic (canvas).
// =====================================================================
const OUTILS = { // [chemin SVG 24×24, remplissage, trait, épaisseur]
  epee:    [['M4 4 L16 16', null, '#e8e4da', 3.2], ['M13 19 L19 13', null, '#b8912e', 2.6], ['M17 17 L21 21', null, '#6b4426', 3]],
  hache:   [['M20 21 L8 9', null, '#7a5230', 2.6], ['M8 2 C14 3 16 8 13 12 L6 5 Z', '#c9c6be', null, 0]],
  serpe:   [['M19 22 L14 16', null, '#7a5230', 2.6], ['M14 16 C5 15 3 6 10 2 C8 7 10 12 16 13.5 Z', '#c9c6be', null, 0]],
  marteau: [['M19 21 L10 12', null, '#7a5230', 2.8], ['M4 9 L10 3 L15 8 L9 14 Z', '#a9a59c', null, 0]]
};
const COULEUR_ACTION = { epee: '200,72,60', hache: '216,184,100', serpe: '120,170,90', marteau: '216,184,100' };
function curseurDe(nom) {
  const traits = OUTILS[nom].map(([d, f, s, l]) => `<path d="${d}" fill="${f || 'none'}" stroke="#140e08" stroke-width="${(l || 1) + 2}" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="${d}" fill="${f || 'none'}" stroke="${s || 'none'}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24">${traits}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 4 4, crosshair`;
}
const CURSEURS = Object.fromEntries(Object.keys(OUTILS).map(k => [k, curseurDe(k)]));
const CHEMINS = Object.fromEntries(Object.entries(OUTILS).map(([k, v]) => [k, v.map(([d, f, s, l]) => [new Path2D(d), f, s, l])]));
function dessinerIcone(c, nom, x, y, taille, alpha) { // icône centrée en (x, y), dans le monde
  c.save(); c.globalAlpha = alpha; c.translate(x - taille / 2, y - taille / 2); c.scale(taille / 24, taille / 24);
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [p, f, s, l] of CHEMINS[nom]) {
    c.strokeStyle = '#140e08'; c.lineWidth = (l || 1) + 2; c.stroke(p); if (f) { c.fillStyle = f; c.fill(p); }
    if (s) { c.strokeStyle = s; c.lineWidth = l; c.stroke(p); }
  }
  c.restore();
}
// Ce que ferait un clic droit ici (même logique que ordreContextuel), pour le curseur et le survol
function actionSous(m) {
  if (placement) return { sorte: 'marteau' };
  if (batsSel().length) return null;
  const sel = etat.unites.filter(u => u.sel && u.camp === 'bleu');
  if (!sel.length) return null;
  const eu = uniteSous(m, '!bleu');
  const ennemi = eu && estVisible(eu.x, eu.y) ? eu : batimentSous(m, '!bleu');
  if (ennemi && (ennemi === eu || estExplore(ennemi.x, ennemi.y)) && sel.some(u => u.type !== 'ouvrier' || CONFIG.unites.ouvrier.degats))
    return { sorte: 'epee', x: ennemi.x, y: ennemi.y, r: estBat(ennemi) ? tailleBat(ennemi) : CONFIG.unites[ennemi.type].rayon * (ennemi.chef ? echelleBoss(ennemi) : 1) };
  if (!sel.some(estCastor)) return null;
  const propre = batimentSous(m, 'bleu');
  if (propre && (propre.enChantier || propre.pv < CONFIG.batiments[propre.type].pv)) return { sorte: 'marteau', x: propre.x, y: propre.y, r: tailleBat(propre) };
  const n = noeudSous(m);
  if (n) return { sorte: n.ronce ? 'serpe' : 'hache', x: n.x, y: n.y, r: CONFIG.noeudRayon };
  return null;
}
let curseurActuel = '', chronoCurseur = 0, survolAction = null;
function majCurseur(dt) {
  if ((chronoCurseur -= dt) > 0) return;
  chronoCurseur = 0.08;
  const a = souris.dedans && souris.type === 'mouse' && etat && etat.lancee ? actionSous(versMonde(souris.x, souris.y)) : null;
  survolAction = a && a.x != null ? a : null;
  let c = a ? CURSEURS[a.sorte] : 'crosshair';
  if (!a && souris.dedans && souris.type === 'mouse' && etat && etat.lancee) { const m = versMonde(souris.x, souris.y); if (uniteSous(m, 'bleu') || batimentSous(m, 'bleu')) c = 'pointer'; } // petite main : on peut le sélectionner
  if (c !== curseurActuel) { canvas.style.cursor = c; curseurActuel = c; }
}
