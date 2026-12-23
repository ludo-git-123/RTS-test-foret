// --- Boucle de logique ---
function mettreAJour(dt) {
  if (etat.fin) return;
  indexer();
  etat.temps += dt;
  alertePop -= dt;
  majTresors(dt);
  penserLesIA(dt);
  if (etat.mode.type === 'campagne') majMission(dt);
  for (const b of etat.batiments) { majProduction(b, dt); majRecherche(b, dt); }

  for (const u of etat.unites) {
    const T = CONFIG.unites[u.type];
    u.repath -= dt;
    if (u.type === 'heros' && u.pv > 0 && u.pv < pvMax(u)) u.pv = Math.min(pvMax(u), u.pv + pvMax(u) * (u.regen ?? CONFIG.heros.regen) * dt); // l'écureuil se soigne tout seul
    if (u.rage > 0) u.rage -= dt; if (u.rageRecharge > 0) u.rageRecharge -= dt;
    if (u.saut > 0) { if ((u.saut -= dt) <= 0) atterrirHeros(u); continue; } // en plein bond : ni marche ni combat
    if (u.fixe) { u.chemin = []; u.poursuite = null; continue; } // roncier, racines, cœurs : ne bougent jamais
    if (u.type === 'ouvrier' && u.tache) majOuvrier(u, dt);
    // Ordre suivant de la file quand l'unité a fini le précédent
    if (u.ordres.length && !u.tache && !u.chemin.length && !trouver(u.poursuite)) executerOrdre(u, u.ordres.shift());

    // Engagement automatique des unités de combat bleues au repos (ennemis visibles)
    if ((u.camp === 'bleu' || (u.j && etat.mode.multi)) && u.type !== 'ouvrier' && !u.chemin.length && !trouver(u.poursuite)) {
      const p = plusProcheUnite(u.x, u.y, '!' + u.camp, T.vision, v => u.camp !== 'bleu' || estVisible(v.x, v.y));
      if (p) u.poursuite = p.id;
    }

    // Meute (ennemis) : un poursuivant parti trop loin de son point de départ et en infériorité revient vers les siens
    if (u.repli > 0) u.repli -= dt;
    if (u.camp === 'rouge' && u.ancre && CONFIG.meute && !u.chef) {
      const M = CONFIG.meute, c = trouver(u.poursuite);
      if (!c && !u.chemin.length) u.ancre = null;                                            // revenu (ou plus de cible) : on oublie le point de départ
      else if (c && !estBat(c) && (u.tMeute = (u.tMeute || 0) - dt) <= 0) {
        u.tMeute = .3;
        if (Math.hypot(u.x - u.ancre.x, u.y - u.ancre.y) > M.laisse) {
          let amis = 0, ennemis = 0;
          for (const v of etat.unites) if (v !== u && Math.hypot(v.x - u.x, v.y - u.y) < M.rayonGroupe) v.camp === 'rouge' ? amis++ : ennemis++;
          if (ennemis > amis + 1) { u.poursuite = null; u.repli = M.repli; allerA(u, u.ancre.x, u.ancre.y); }
        }
      }
    }

    // Poursuite : s'approcher jusqu'à être à portée
    if (u.poursuite != null) {
      const c = trouver(u.poursuite);
      if (!c) { u.poursuite = null; u.chemin = []; }
      else if (distanceA(u, c) > porteeDe(u) * 0.9) {
        const p = pointVers(u, c);
        if (u.repath <= 0 || !u.chemin.length) { allerA(u, p.x, p.y); u.repath = 0.5; }
        else if (u.chemin.length === 1 && !estBat(c)) u.chemin[0] = p;
      } else u.chemin = [];
    }

    // Déplacement le long du chemin
    u.avantX = u.x; u.avantY = u.y;
    if (u.arret > 0) u.arret -= dt; // juste après une attaque : l'animal reste sur place un court instant
    else if (u.chemin.length) {
      const p = u.chemin[0], dx = p.x - u.x, dy = p.y - u.y, d = Math.hypot(dx, dy);
      const seuil = u.chemin.length > 1 ? 14 : 4;
      if (d < seuil) u.chemin.shift();
      else {
        const M = CONFIG.mouvement, pas = Math.min(d, T.vitesse * (u.kVit || 1) * vitMod(u) * dt * facteurZone(u));
        u.x += dx / d * pas; u.y += dy / d * pas;
        if (Math.abs(dx) > Math.max(1, d * .3)) u.dir = Math.sign(dx); // ne se retourne pas pour un chemin presque vertical
        u.anim += pas * Math.PI * 2 / (T.rayon * (M.foulee[u.type] || M.foulee.defaut)); // pas calés sur la distance : les pattes ne glissent pas
      }
    }
  }

  // Séparation entre unités
  const us = etat.unites;
  for (let i = 0; i < us.length; i++) {
    const a = us[i], ra = CONFIG.unites[a.type].rayon;
    if (CONFIG.unites[a.type].vole || a.esprit > 0 || a.traverse) continue; // les oiseaux passent au-dessus ; le Grand Esprit traverse les animaux
    for (let j = i + 1; j < us.length; j++) {
      const b = us[j]; if (CONFIG.unites[b.type].vole || b.esprit > 0 || b.traverse) continue;
      const mini = ra + CONFIG.unites[b.type].rayon;
      let dx = b.x - a.x, dy = b.y - a.y;
      if (Math.abs(dx) >= mini || Math.abs(dy) >= mini) continue;
      let d = Math.hypot(dx, dy);
      if (d >= mini) continue;
      if (d === 0) { dx = Math.random() - .5; dy = Math.random() - .5; d = Math.hypot(dx, dy); }
      if (a.fixe && b.fixe) continue;
      const nx = dx / d, ny = dy / d, ka = a.fixe ? 0 : b.fixe ? 2 : 1, kb = 2 - ka, r = (mini - d) / 2; // cœurs, racines, Mère-Ronce (fixe) : jamais poussés, c'est l'autre qui s'écarte
      a.x -= nx * r * ka; a.y -= ny * r * ka; b.x += nx * r * kb; b.y += ny * r * kb;
    }
  }
  // Collisions avec les rochers, gisements et bâtiments, et détection des unités coincées
  for (const u of us) {
    const T = CONFIG.unites[u.type], r = T.rayon;
    if (T.vole || u.esprit > 0 || u.vipereT > 0) continue; // ni rochers, ni eau, ni bâtiments ne l'arrêtent (oiseaux, Grand Esprit, héros-vipère)
    for (const o of OBSTACLES) pousserCercle(u, o.x, o.y, o.r + r);
    for (const o of MURETS) pousserCercle(u, o.x, o.y, o.r + r); // bord des plateaux
    for (const n of etat.noeuds) pousserCercle(u, n.x, n.y, CONFIG.noeudRayon + r);
    for (const b of etat.batiments) {
      const h = tailleBat(b) + r, dx = u.x - b.x, dy = u.y - b.y;
      if (Math.abs(dx) < h && Math.abs(dy) < h) {
        const px = h - Math.abs(dx), py = h - Math.abs(dy);
        if (px < py) u.x += Math.sign(dx || 1) * px; else u.y += Math.sign(dy || 1) * py;
      }
    }
    u.x = clamp(u.x, BX0 + r, BX1 - r); u.y = clamp(u.y, BY0 + r, BY1 - r);
    if (u.chemin.length && !(u.arret > 0)) {
      const bouge = Math.hypot(u.x - u.avantX, u.y - u.avantY);
      u.coince = bouge < T.vitesse * (u.kVit || 1) * vitMod(u) * dt * 0.25 ? u.coince + dt : 0;
      const fin = u.chemin[u.chemin.length - 1];
      if (u.coince > 0.6 && u.chemin.length === 1 && Math.hypot(fin.x - u.x, fin.y - u.y) < 90) { u.chemin = []; u.coince = 0; }
      else if (u.coince > 1.5) allerA(u, fin.x, fin.y);
    }
  }

  // Combat : la cible désignée si elle est à portée, sinon l'ennemi le plus proche
  for (const u of us) {
    const T = CONFIG.unites[u.type];
    u.recharge = Math.max(0, u.recharge - dt);
    if (u.recharge > 0 || u.pv <= 0 || u.passif) continue;
    if (u.deplacement) { if (u.chemin.length) continue; u.deplacement = false; } // en route : il obéit, il frappera une fois arrivé
    const autre = '!' + u.camp; // tous les autres camps (en multijoueur, plusieurs équipes)
    const des = trouver(u.poursuite);
    const cible = des && distanceA(u, des) <= porteeDe(u) ? des
      : plusProcheUnite(u.x, u.y, autre, porteeDe(u)) || plusProcheBatiment(u.x, u.y, autre, porteeDe(u));
    if (!cible) continue;
    const avantPv = cible.pv;
    cible.pv -= Math.max(1, (T.degats + bonusDegats(u.camp, u.type)) * (u.kDeg || 1) * dmgMod(u, cible) * (u.chef ? bossDe(u).degats * (u.camp === 'bleu' ? CONFIG.campagne.bossAllies.degats : 1) : 1) * (u.camp === 'bleu' && etat.rune > 0 ? CONFIG.tresors.rune.degats : 1)) * (cible.rage > 0 ? CONFIG.heros.rage.encaisse : 1);
    if (sorteMelee(T)) u.hop = .2; // petit bond quand l'ours frappe
    u.frappe = CONFIG.apparence.attaque.duree; // animation d'attaque (dessinerUnite)
    u.arret = CONFIG.arretAttaque;             // court arrêt après le coup
    const A = CONFIG.apparence.attaque, melee = !aDistance(T), delai = melee ? A.duree * A.impact : 0; // corps à corps : l'effet arrive quand le coup porte
    if (!estBat(cible) && !cible.fixe) { cible.recul = .15 + delai; cible.reculDir = Math.sign(cible.x - u.x) || 1; }
    touche(cible, u, avantPv);
    if (u.camp === 'bleu' && etat.augment) augmentCoup(u, cible); // effets d'augmentation (abeilles, miel, corbeau, vipère)
    if (u.chef && !estBat(cible)) { const B = bossDe(u); if (B.poison) cible.poison = CONFIG.poison.duree; if (B.flaque) (etat.flaques || (etat.flaques = [])).push({ x: cible.x, y: cible.y, r: 48, t: 6, max: 6, camp: u.camp }); }
    if (melee) cible.flash = .12 + delai;
    u.cc = (u.cc || 0) + 1; u.ct = cible.id; // coop : l'invité rejoue ce coup
    u.recharge = T.cadence * (u.kCad || 1) * (u.rage > 0 ? CONFIG.heros.rage.cadence : 1) * (u.corT > 0 ? .71 : 1);
    const p = pointVers(u, cible);
    if (Math.abs(p.x - u.x) > 1) u.dir = Math.sign(p.x - u.x);
    const sorte = T.attaque, duree = sorte === 'piquant' ? 0.25 : sorte === 'gland' ? 0.38 : sorte === 'coup' ? 0.4 : 0.3;
    tirs.push({ sorte, x1: u.x, y1: u.y - 4, x2: p.x, y2: p.y, camp: u.camp, t: duree + delai, max: duree, cible: estBat(cible) ? 'bat' : cible.type, dir: u.dir });
    if (delai) setTimeout(() => sonAttaque(sorte, u.x, u.y), delai * 1000 / Math.max(.5, vitesse)); else sonAttaque(sorte, u.x, u.y);
  }
  // Tours de défense : tirent sur l'unité ennemie la plus proche à portée
  for (const b of etat.batiments) {
    const T = CONFIG.batiments[b.type];
    if (!T.degats || b.enChantier) continue;
    b.recharge = Math.max(0, b.recharge - dt);
    if (b.recharge > 0) continue;
    const cible = plusProcheUnite(b.x, b.y, '!' + b.camp, (T.portee + forgeTours(b.camp).p) * (RELIEFS.length ? (reliefEn(b.x, b.y) || { portee: 1 }).portee : 1)); // tour sur un plateau : portée +20 %
    if (!cible) continue;
    const avantPv = cible.pv;
    cible.pv -= Math.max(1, T.degats * (1 + forgeTours(b.camp).d)) * (cible.rage > 0 ? CONFIG.heros.rage.encaisse : 1); b.recharge = T.cadence; touche(cible, b, avantPv); sonAttaque('plume', b.x, b.y); b.cc = (b.cc || 0) + 1; b.ct = cible.id;
    tirs.push({ sorte: 'plume', x1: b.x, y1: b.y - tailleBat(b) * 0.8, x2: cible.x, y2: cible.y, camp: b.camp, t: 0.3, max: 0.3 });
  }

  // Poison (morsure) et flaques toxiques
  { // Ronces (campagne) : les épines accrochent et griffent les animaux du Lac, soignent ceux des Ronces, et étouffent les bâtiments du Lac trop proches
    const R = CONFIG.ronces; let etouffe = null;
    for (const n of etat.noeuds) if (n.ronce) {
      n.age = (n.age ?? R.pousse) + dt; if (n.age < R.pousse) continue; // elle sort encore de terre
      for (const u of us) {
        if (CONFIG.unites[u.type].vole || u.esprit > 0) continue;
        const dd = Math.hypot(u.x - n.x, u.y - n.y), lim = R.rayon + CONFIG.unites[u.type].rayon + R.accroche; if (dd > lim) continue;
        if (u.camp === 'bleu') { u.ronceT = .25; u.pv -= R.griffe * dt; n.fouet = .35; if (Math.random() < dt * 2.5) effets.push({ type: 'pouf', x: u.x + (Math.random() - .5) * 12, y: u.y - 8, r: 4, couleur: '#b0302a', t: .4, max: .4 }); }
        else if (u.camp === 'rouge' && u.pv < u.pvMax) { u.pv = Math.min(u.pvMax, u.pv + R.soin * dt); if (Math.random() < dt * 1.5) effets.push({ type: 'pouf', x: u.x, y: u.y - 12, r: 4, couleur: '#7fbf4a', t: .5, max: .5 }); }
      }
      if (n.fouet > 0) n.fouet -= dt;
      n.etouffe = null;
      for (const b of etat.batiments) if (b.camp === 'bleu' && !b.enChantier && Math.hypot(b.x - n.x, b.y - n.y) < tailleBat(b) + R.rayonEtouffe) { n.etouffe = b.id; b.pv = Math.max(Math.min(b.pv, CONFIG.batiments[b.type].pv * .25), b.pv - R.etouffe * dt); etouffe = b; break; } // elles abîment mais ne détruisent jamais (pas en dessous de 25 % des PV)
    }
    for (const u of us) if (u.ronceT > 0) u.ronceT -= dt;
    if (etouffe && !(etat.alerteRonce > 0)) { etat.alerteRonce = 20; signaler('Les ronces étouffent un de tes bâtiments : envoie des castors les couper !'); if (typeof alerter === 'function') alerter(etouffe.x, etouffe.y); }
    if (etat.alerteRonce > 0) etat.alerteRonce -= dt;
  }
  { const C = CARTES[etat.carte]; // forêt brûlée : feu des bosquets qui s'éteint, cendres brûlantes qui blessent les animaux au sol
    for (const n of etat.noeuds) if (n.feu > 0) n.feu -= dt;
    if (C.chaudes) for (const z of C.chaudes) for (const u of us) if (!CONFIG.unites[u.type].vole && !u.fixe && Math.hypot(u.x - z.x, (u.y - z.y) * 1.2) < z.r) { u.pv -= CONFIG.brulee.degatsChaudes * dt; if (Math.random() < dt * 3) effets.push({ type: 'pouf', x: u.x + (Math.random() - .5) * 14, y: u.y - 6, r: 5, couleur: '#e0571a', t: .45, max: .45 }); } }
  for (const u of us) if (u.poison > 0) { u.poison -= dt; u.pv -= CONFIG.poison.dps * dt; if (Math.random() < dt * 4) effets.push({ type: 'pouf', x: u.x + (Math.random() - .5) * 14, y: u.y - 6, r: 5, couleur: '#7aa83a', t: .5, max: .5 }); }
  if (etat.flaques && etat.flaques.length) {
    for (const f of etat.flaques) { f.t -= dt; for (const u of us) if (u.camp !== f.camp && !u.chef && Math.hypot(u.x - f.x, u.y - f.y) < f.r) u.pv -= CONFIG.poison.flaque * dt; }
    etat.flaques = etat.flaques.filter(f => f.t > 0);
  }
  // Boss libérés : à 0 PV, un boss « libre » n'est pas tué, il se réveille et passe du côté du Lac
  for (const u of us) if (u.pv <= 0 && u.chef && u.camp === 'rouge' && bossDe(u).libre && !renaitreMamie(u)) libererBoss(u);
  for (const u of us) if (u.chef && u.camp === 'rouge' && !u.phase2 && !u.cadavre && u.pv > 0 && u.pv < pvMax(u) * 0.5 && PHASES_BOSS[u.chef]) phaseBoss(u); // boss à mi-vie : 2e phase
  // Destructions
  augmentMort(us); // noisettes (Garde-manger) et Seconde chance
  for (const u of us) if (u.pv <= 0) etat.stats.pertes[u.camp]++;
  if (us.some(u => u.pv <= 0 && u.type === 'heros')) { etat.herosRetour = CONFIG.heros.retour; signaler(`${nomHeros()} est tombé ! Il reviendra au bastion dans ${CONFIG.heros.retour} s`); }
  if (etat.herosRetour > 0 && (etat.herosRetour -= dt) <= 0 && !appelerHeros(false)) etat.herosRetour = 5; // pas de bastion : on réessaie
  const tombe = us.find(u => u.pv <= 0 && estVisible(u.x, u.y)); if (tombe) son('pouf', tombe.x, tombe.y);
  for (const u of us) if (u.pv <= 0 && !u.dissipe) effets.push({ type: 'pouf', x: u.x, y: u.y, r: CONFIG.unites[u.type].rayon * 1.6, couleur: PELAGE[u.type], t: 0.6, max: 0.6 });
  etat.unites = us.filter(u => u.pv > 0);
  const detruits = etat.batiments.filter(b => b.pv <= 0);
  if (detruits.length) {
    detruits.forEach(b => {
      effets.push({ type: 'pouf', x: b.x, y: b.y, r: tailleBat(b) * 1.3, couleur: '#8a6a45', t: 1, max: 1 });
      if (b.camp === 'bleu' || estVisible(b.x, b.y)) { secouer(7); son('effondre', b.x, b.y); }
    });
    etat.batiments = etat.batiments.filter(b => b.pv > 0);
    construireGrille();
  }

  // Effets temporaires
  tirs.forEach(t => { t.t -= dt; if (!t.parti && t.t <= t.max) { t.parti = true; impactCoup(t); } }); tirs = tirs.filter(t => t.t > 0);
  effets.forEach(f => f.t -= dt); effets = effets.filter(f => f.t > 0);
  if (marqueur && (marqueur.t -= dt) <= 0) marqueur = null;

  // Fin de partie. Escarmouche : un camp sans bastion a perdu. Campagne : victoire quand tous les objectifs sont remplis.
  const bleuVivant = etat.batiments.some(b => b.camp === 'bleu' && (etat.mode.type === 'campagne' || b.type === 'qg')), rougeVivant = etat.batiments.some(b => b.camp === 'rouge' && (etat.mode.type === 'campagne' || b.type === 'qg')); // escarmouche et coop : une équipe sans bastion a perdu
  if (etat.mode.type === 'campagne') {
    if ((!bleuVivant && !mission().sansBastion) || (mission().perdu && mission().perdu())) { etat.fin = 'defaite'; afficherFin(); }
    else if (etat.mission.etape >= mission().etapes.length) {
      if (mission().choixFin && etat.mission.choixFait !== 'ok') { if (!etat.mission.choixFait) { etat.mission.choixFait = 'attente'; mission().choixFin(); } } // le choix de fin : la partie attend
      else { etat.fin = 'victoire'; marquerTerminee(etat.mission.numero); afficherFin(); }
    }
  } else if (etat.mode.multi) finMulti();
  else if (!bleuVivant || !rougeVivant) { etat.fin = rougeVivant ? 'defaite' : 'victoire'; afficherFin(); }
}
// Multijoueur : une équipe (un camp) est détruite quand elle n'a plus de bastion. La partie finit quand il reste une seule équipe.
// Avec 3 camps (1v1v1), une équipe détruite sort de la partie mais les autres continuent.
function finMulti() {
  const vivants = etat.camps.filter(c => etat.batiments.some(b => b.camp === c && b.type === 'qg'));
  etat.vivants = vivants;
  if (vivants.length <= 1) {
    etat.finCamps = {}; for (const c of etat.camps) etat.finCamps[c] = vivants.includes(c) ? 'victoire' : 'defaite';
    etat.fin = etat.finCamps.bleu; afficherFin(); return;
  }
  const el = etat.elimines || (etat.elimines = []);
  for (const c of etat.camps) if (!vivants.includes(c) && !el.includes(c)) { el.push(c); if (c === 'bleu') afficherFin('defaite'); }
}
// Vitesse dans une zone lente (marais de la mission 5) : les animaux au sol seulement
function facteurZone(u) {
  const vole = CONFIG.unites[u.type].vole, R = RELIEFS.length && !vole ? reliefEn(u.x, u.y) : null; let fr = R ? R.vitesse : 1; // relief : la colline ralentit
  if (u.ronceT > 0 && !vole) fr *= CONFIG.ronces.ralenti; // accroché par les épines
  if (!vole) { const CF = CARTES[etat.carte].coupeFeu; if (CF) for (const [[x1, y1], [x2, y2]] of CF) { // coupe-feu : plus rapide sur la terre nue
    const dx = x2 - x1, dy = y2 - y1, t = clamp(((u.x - x1) * dx + (u.y - y1) * dy) / (dx * dx + dy * dy), 0, 1);
    if (Math.hypot(u.x - x1 - dx * t, u.y - y1 - dy * t) < CONFIG.brulee.largeurCoupeFeu) { fr *= CONFIG.brulee.vitesseCoupeFeu; break; } } }
  const M = etat.mission && mission(); if (!M || !M.lentes || vole) return fr;
  for (const z of M.lentes) if (Math.hypot(u.x - z.x, u.y - z.y) < z.r) return CONFIG.lent * fr;
  return fr;
}
function pousserCercle(u, x, y, mini) {
  const dx = u.x - x, dy = u.y - y;
  if (Math.abs(dx) >= mini || Math.abs(dy) >= mini) return;
  const d = Math.hypot(dx, dy);
  if (d >= mini) return;
  if (d === 0) { u.x += mini; return; }
  u.x = x + dx / d * mini; u.y = y + dy / d * mini;
}

function afficherFin(res) { // res : résultat de CE joueur quand la partie continue pour les autres (1v1v1)
  const v = (res || etat.fin) === 'victoire', campagne = etat.mode.type === 'campagne';
  const dlg = campagne && v && etat.mission && typeof DIALOGUES_FIN !== 'undefined' && DIALOGUES_FIN[etat.mission.numero === 6 && etat.mission.fin6 === 'fermete' ? '6b' : etat.mission.numero];
  if (dlg && !etat.dialogueFinVu) { etat.dialogueFinVu = true; lancerDialogue(dlg, afficherFin); return; } // d'abord les personnages parlent (dialogues.js), puis cet écran
  const msg = document.getElementById('msg');
  msg.textContent = campagne ? (v ? 'Mission accomplie' : 'Mission échouée') : (v ? 'Victoire' : 'Défaite');
  msg.style.color = v ? CONFIG.couleurs.bois : CONFIG.couleurs.rouge;
  document.getElementById('fin-ico').src = icone(v ? 'qg' : 'r-qg');
  const M = mission(), suivante = campagne && v && MISSIONS[etat.mission.numero];
  document.getElementById('btn-suivante').hidden = !suivante;
  document.getElementById('sousmsg').textContent = campagne
    ? (v ? (dlg ? '' : M.victoire) : M.defaite)
    : etat.mode.multi ? (v ? (etat.alliesN > 1 ? 'Ton équipe a gagné !' : 'Tous tes ennemis sont tombés.') : (etat.alliesN > 1 ? 'Ton équipe est détruite.' : 'Ton bastion est tombé.'))
    : (v ? `Le clan des Ronces (${CONFIG.difficultes[etat.mode.difficulte].nom.toLowerCase()}) est en déroute.` : 'Ton bastion est tombé.');
  const st = etat.stats, t = Math.floor(etat.temps);
  document.getElementById('stats-fin').innerHTML = [
    ['Durée', `${Math.floor(t / 60)} min ${String(t % 60).padStart(2, '0')}`], ['Bois coupé', st.bois.bleu],
    ['Animaux entraînés', st.produits.bleu], ['Pertes', st.pertes.bleu], ['Ennemis abattus', Object.entries(st.pertes).reduce((s, [c, n]) => s + (c === 'bleu' ? 0 : n), 0)]
  ].map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join('');
  const fh = document.getElementById('fin-heros'); fh.hidden = !(campagne && v && CONFIG.campagne.rpg.actif && pointsHerosLibres() > 0); majPanneauHeros();
  document.getElementById('fin').classList.add('on');
  document.getElementById('rejouer').focus();
}

// Meute : quand un ennemi est touché, ses voisins libres viennent l'aider (on ne peut plus en attirer un seul de loin pour le tuer en 1 contre 10)
function appelerALAide(cible, auteur) {
  const M = CONFIG.meute; if (!M) return;
  for (const v of etat.unites) {
    if (v === cible || v.camp !== cible.camp || v.type === 'ouvrier' || v.fixe || v.passif || v.repli > 0 || v.deplacement || v.pv <= 0) continue;
    if (trouver(v.poursuite) || Math.hypot(v.x - cible.x, v.y - cible.y) > M.rayonAide) continue;
    v.poursuite = auteur.id; if (!v.vague && !v.ancre) v.ancre = { x: v.x, y: v.y };
  }
}
