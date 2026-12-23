// =====================================================================
// 7. LOGIQUE DU JEU
// =====================================================================

// --- Production ---
// Déblocages de la campagne : ours à partir de la mission 3, glouton à partir de la mission 5 (texte si verrouillé, sinon null)
function uniteVerrouillee(type) {
  if (!etat || !etat.mode || etat.mode.type !== 'campagne' || !etat.mission) return null;
  const d = CONFIG.campagne.deblocages[type];
  return d && etat.mission.numero < d ? CONFIG.campagne.deblocageTexte[type] : null;
}
function produire(b, type) {
  if (b.camp === 'bleu' && uniteVerrouillee(type)) { signaler(uniteVerrouillee(type)); return false; }
  if (estInvite() && b.camp === 'bleu') { coopOrdre({ c: 'pr', b: b.id, t: type }); return true; } // coop : l'hôte s'en charge
  const T = CONFIG.unites[type], bleu = b.camp === 'bleu';
  if (b.enChantier || !(CONFIG.batiments[b.type].produit || []).includes(type)) return false;
  if (b.file.length >= CONFIG.fileMax) { if (bleu) signaler("File d'entraînement pleine"); return false; }
  if (etat.cristaux[b.camp] < T.cout) { if (bleu) signaler("Pas assez de bois"); return false; }
  etat.cristaux[b.camp] -= T.cout;
  b.file.push(type);
  if (etat.mode.multi ? (!b.f && !etat.penseur) : (enCoop() && bleu)) (b.fileJ || (b.fileJ = [])).push(b.j || COOP.joueurCmd || COOP.moi); // à qui ira l'animal
  return true;
}
const sorteMelee = T => T.attaque === 'coup';
const aDistance = T => T.attaque === 'piquant' || T.attaque === 'gland'; // tir (pas de corps à corps)
const porteeDe = u => {
  const T = CONFIG.unites[u.type], base = T.portee + (u.bonusPortee || 0) + bonusPorteeForge(u.camp, u.type);
  if (!RELIEFS.length || T.vole || T.portee < CONFIG.reliefs.porteeMini) return base; // relief : seulement les unités à distance
  const R = reliefEn(u.x, u.y); return R ? base * R.portee : base;
}; // l'écureuil peut gagner de la portée
function annuler(b, i) {
  if (estInvite() && b.camp === 'bleu') { coopOrdre({ c: 'an', b: b.id, i }); return; }
  if (b.fileJ) b.fileJ.splice(i, 1);
  const type = b.file[i]; if (!type) return;
  b.file.splice(i, 1);
  etat.cristaux[b.camp] += CONFIG.unites[type].cout;
  if (i === 0) b.progres = 0;
}
// --- Forge : améliorations ---
const enRecherche = (camp, cle) => etat.batiments.some(b => b.camp === camp && b.recherche && b.recherche.cle === cle);
function lancerRecherche(b, cle) {
  if (estInvite() && b.camp === 'bleu') { coopOrdre({ c: 'rc', b: b.id, cle }); return true; }
  const A = CONFIG.ameliorations[cle], bleu = b.camp === 'bleu';
  if (!A || b.enChantier || !CONFIG.batiments[b.type].recherche || b.recherche) return false;
  if (!amelioDispo(b.camp, cle) || enRecherche(b.camp, cle)) return false;
  if (etat.cristaux[b.camp] < A.cout) { if (bleu) signaler('Pas assez de bois'); return false; }
  etat.cristaux[b.camp] -= A.cout;
  b.recherche = { cle, progres: 0 };
  return true;
}
function annulerRecherche(b) {
  if (estInvite() && b.camp === 'bleu') { coopOrdre({ c: 'ar', b: b.id }); return; }
  if (!b.recherche) return;
  etat.cristaux[b.camp] += CONFIG.ameliorations[b.recherche.cle].cout;
  b.recherche = null;
}
function majRecherche(b, dt) {
  if (!b.recherche || b.enChantier) return;
  const A = CONFIG.ameliorations[b.recherche.cle];
  if (!A) { b.recherche = null; return; } // ancienne sauvegarde : amélioration supprimée du jeu
  if ((b.recherche.progres += dt) < A.temps) return;
  if (!etat.ameliorations) etat.ameliorations = { bleu: [], rouge: [] };
  etat.ameliorations[b.camp].push(b.recherche.cle);
  if (A.pv && A.famille) for (const u of etat.unites) if (u.camp === b.camp && dansFamille(A, u.type)) { const av = pvMax(u), k = (bonusPvForge(b.camp, u.type)) / (bonusPvForge(b.camp, u.type) - A.pv); u.pvMax = Math.round(av * k); u.pv = Math.round(u.pv * k); } // les animaux déjà là en profitent aussi
  b.recherche = null;
  if (b.camp === 'bleu') { signaler(`Amélioration acquise : ${A.nom}`, true); son('pret'); }
  else signaler(`Le clan des Ronces a forgé : ${A.nom}`);
}
let alertePop = 0;
function majProduction(b, dt) {
  if (!b.file.length || b.enChantier) return;
  const type = b.file[0], T = CONFIG.unites[type];
  if (b.progres < T.temps) { b.progres += dt; return; }
  const pleine = etat.mode.multi ? populationDe(b.camp, proprio(b)) >= popMaxDe(b.camp, proprio(b)) : population(b.camp) >= popMax(b.camp);
  if (pleine) {
    if (b.camp === 'bleu' && (!etat.mode.multi || b.j === COOP.moi) && alertePop <= 0) { signaler("Population maximale : construis un terrier"); alertePop = 5; }
    return;
  }
  b.file.shift(); b.progres = 0;
  const qui = b.fileJ ? b.fileJ.shift() : undefined;
  const r = b.ralliement, h = tailleBat(b) + T.rayon + 16;
  const vers = r || { x: L / 2, y: H / 2 };
  const a = Math.atan2(vers.y - b.y, vers.x - b.x) + (Math.random() - .5) * 0.6;
  const u = creerUnite(b.camp, type, b.x + Math.cos(a) * h, b.y + Math.sin(a) * h);
  if (qui) u.j = qui;
  if (b.f) u.f = b.f; // coop : l'animal appartient au même ordi que son bâtiment
  etat.stats.produits[b.camp]++;
  effets.push({ type: 'echo', x: u.x, y: u.y, r: 28, t: .7, max: .7 }); // écho d'arrivée
  if (b.camp === 'bleu') son('pret');
  etat.unites.push(u);
  if (type === 'ouvrier') envoyerRecolter(u, (r && r.noeud && trouverNoeud(r.noeud)) || noeudProchain(u));
  else if (r) allerA(u, r.x + (Math.random() - .5) * 60, r.y + (Math.random() - .5) * 60);
}

// --- Récolte (ouvriers) ---
// Prochain bosquet d'un castor sans travail : tout près d'abord ; pour le Lac, plus loin s'il n'y a plus rien (avant, il s'arrêtait) — 23/12/2026
function noeudProchain(u) {
  const n = noeudLePlusProche(u.x, u.y, 900); if (n || u.camp !== 'bleu' || etat.mode.multi) return n;
  const loin = noeudLePlusProche(u.x, u.y, 1800);
  if (loin && !etat.boisLoin) { etat.boisLoin = true; signaler('Plus de bois près du bastion : les castors partent couper plus loin. Protège-les !', true); }
  return loin;
}
function envoyerRecolter(u, n) {
  if (!n) { u.tache = null; return; }
  u.tache = { etat: 'aller', noeud: n.id, t: 0 }; u.poursuite = null;
  allerA(u, n.x, n.y);
}
const depotProche = u => {
  let meilleur = null, dMin = Infinity;
  for (const b of etat.batiments) if (b.camp === u.camp && b.type === 'qg' && !b.enChantier) { const d = distanceA(u, b); if (d < dMin) { dMin = d; meilleur = b; } }
  return meilleur;
};
function majOuvrier(u, dt) {
  const t = u.tache; if (!t) return;
  if (t.etat === 'construire' || t.etat === 'reparer') {
    const c = etat.batiments.find(b => b.id === t.bat), T = c && CONFIG.batiments[c.type];
    const fini = !c || (c.enChantier ? false : t.etat === 'construire' || c.pv >= T.pv);
    if (fini) { // travail fini : ordre suivant s'il y en a, sinon retour à la coupe
      if (u.ordres.length) u.tache = null; else envoyerRecolter(u, noeudProchain(u));
      return;
    }
    if (c.enChantier) t.etat = 'construire';
    if (distanceA(u, c) <= 24) {
      u.chemin = [];
      effetsCoupe(u, pointVers(u, c), dt, true);            // coups de marteau et copeaux
      if (t.etat === 'construire') {
        c.construction += dt;                                // plusieurs castors = plus rapide
        c.pv = Math.min(T.pv, c.pv + T.pv * 0.9 * dt / T.temps);
        if (c.construction >= T.temps) { c.enChantier = false; batimentTermine(c); }
      } else c.pv = Math.min(T.pv, c.pv + T.pv * 0.4 * dt / T.temps); // réparation (gratuite, plus lente)
    } else if (!u.chemin.length) { const p = pointVers(u, c); allerA(u, p.x, p.y); }
    return;
  }
  if (t.etat === 'aller') {
    let n = trouverNoeud(t.noeud); if (n && n.feu > 0) n = null; // bosquet encore en feu : on va couper ailleurs
    if (!n) { n = noeudProchain(u); if (!n) { u.tache = null; return; } t.noeud = n.id; allerA(u, n.x, n.y); }
    const d = Math.hypot(n.x - u.x, n.y - u.y);
    if (d <= CONFIG.noeudRayon + 32 || (!u.chemin.length && d < 90)) { u.chemin = []; t.etat = 'recolte'; t.t = CONFIG.recolte.duree / (1 + sommeForge(u.camp, 'ouvrier', 'coupe')); }
    else if (!u.chemin.length) allerA(u, n.x, n.y);
  } else if (t.etat === 'recolte') {
    const n = trouverNoeud(t.noeud);
    if (!n || n.feu > 0) { t.etat = 'aller'; return; }
    effetsCoupe(u, n, dt);
    if ((t.t -= dt) <= 0) {
      const q = Math.min(capaciteRecolte(u.camp), n.quantite);
      n.quantite -= q; u.charge = q;
      if (n.quantite <= 0) { etat.noeuds = etat.noeuds.filter(v => v !== n); construireGrille(); }
      t.etat = 'retour';
      const dep = depotProche(u); if (dep) allerA(u, dep.x, dep.y);
    }
  } else if (t.etat === 'retour') {
    const dep = depotProche(u);
    if (!dep) { u.tache = null; return; }
    const d = distanceA(u, dep);
    if (d <= 30 || (!u.chemin.length && d < 80)) {
      const bot = botDe(u); // multijoueur : chaque bot a son propre bois
      const gain = Math.round(u.charge * (bot || (!etat.mode.multi && u.camp === 'rouge') ? IA().bonusRecolte : 1) * augK('recolte', u.camp));
      if (bot) bot.bois += gain; else if (u.camp === 'rouge' && u.f === 2 && etat.ia2) etat.bois2 += gain; else etat.cristaux[u.camp] += gain; etat.stats.bois[u.camp] += gain; // coop : chaque ordi a son bois
      if (u.camp === 'bleu') { effets.push({ type: 'texte', texte: '+' + gain, x: u.x, y: u.y - 16, t: 1, max: 1 }); son('toc', u.x, u.y); }
      u.charge = 0; t.etat = 'aller';
      const n = trouverNoeud(t.noeud) || noeudProchain(u);
      if (n) { t.noeud = n.id; allerA(u, n.x, n.y); } else u.tache = null;
    } else if (!u.chemin.length) allerA(u, dep.x, dep.y);
  }
}
