// =====================================================================
// NOUVELLE CAMPAGNE — les 6 missions de histoire.md (écureuil Vif-Argent, vipère Mamie Venin)
//   M1 Les Premières Ronces · M2 Le Siège du Lac · M3 La Mère-Ronce · M4 La Pierre-Levée · M5 Le Marais de l'Exil · M6 Le Cœur des Ronces
// Chaque mission : un objet MISSION_N (textes, étapes) + une fonction preparerMissionN (carte, bâtiments, ennemis).
// Les statistiques (PV, dégâts, tailles) des boss sont dans data.js → CONFIG.boss.
// =====================================================================

// --- Outils communs : buissons de ronces ---
const nbRonces = () => etat.noeuds.filter(n => n.ronce).length;
function ronceLibre(x, y) {
  if (x < BX0 + 70 || y < BY0 + 70 || x > BX1 - 70 || y > BY1 - 70) return false;
  if (OBSTACLES.some(o => Math.hypot(o.x - x, o.y - y) < o.r + 48)) return false;
  if (etat.noeuds.some(n => Math.hypot(n.x - x, n.y - y) < (n.ronce ? 70 : 90))) return false;
  if (etat.batiments.some(b => Math.hypot(b.x - x, b.y - y) < tailleBat(b) + 70)) return false;
  return !etat.unites.some(u => Math.hypot(u.x - x, u.y - y) < 40);
}
function poserRonce(x, y) { // essaie le point demandé, puis des points voisins ; renvoie vrai si posé
  for (const [dx, dy] of [[0, 0], [40, 0], [-40, 0], [0, 40], [0, -40], [60, 60], [-60, -60], [60, -60], [-60, 60]])
    if (ronceLibre(x + dx, y + dy)) { etat.noeuds.push(creerRonce(x + dx, y + dy)); return true; }
  return false;
}
function poserRoncesAlea(n, cx, cy, rmin, rmax) { // n buissons autour de (cx, cy), à distance entre rmin et rmax
  let poses = 0;
  for (let essai = 0; essai < 60 && poses < n; essai++) {
    const a = Math.random() * Math.PI * 2, r = rmin + Math.random() * (rmax - rmin);
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    if (ronceLibre(x, y)) { etat.noeuds.push(creerRonce(x, y)); poses++; }
  }
  if (poses) construireGrille();
  return poses;
}
const dire = (qui, texte) => parler(qui, texte); // paroles en mission : cartouche avec le médaillon de celui qui parle (dialogues.js)
function departLac(boisCastors = 6) { // base du Lac et castors qui coupent
  for (let i = 0; i < boisCastors; i++) { const u = creerUnite('bleu', 'ouvrier', 320 + i * 40, 1480); etat.unites.push(u); envoyerRecolter(u, noeudLePlusProche(u.x, u.y)); }
}

// =====================================================================
// MISSION 1 — Les Premières Ronces (tutoriel)
// =====================================================================
const MISSION_1 = {
  numero: 1, carte: 'clairiere', preparer: () => preparerMission1(),
  titre: 'Les Premières Ronces', genre: 'Apprentissage', // genre : le type de mission, affiché au briefing et dans la liste des chapitres
  get briefing() { return nomHeros() + ", cette nuit, des ronces noires ont poussé au nord-est. Des animaux aux yeux rouges y ont bâti un avant-poste et ne répondent plus à personne. Pique-Fesses te confie quelques castors et une poignée de guerriers. Apprends à les mener, puis rase cet avant-poste."; }, // nom choisi par le joueur
  victoire: "L’avant-poste est tombé. Les ronces autour se fanent un peu, mais elles continuent de pousser plus loin. Pique-Fesses les regarde longtemps, sans rien dire, comme s’il les avait déjà vues…",
  defaite: 'Ton bastion est tombé. Les ronces gardent la forêt… pour cette fois.',
  // Flèches du tutoriel (dessinées par ui.js, seulement dans cette mission) : cibles dans le monde + boutons du panneau à faire briller
  guide: () => {
    const e = etat.mission.etape, mes = etat.unites.filter(u => u.camp === 'bleu' && u.type !== 'ouvrier'), bat = (c, t) => etat.batiments.find(b => b.camp === c && b.type === t);
    if (e === 0) return { message: 'Bouge la souris au bord de l’écran, ou touche ZQSD / flèches' };
    if (e === 1) return { cibles: mes.slice(0, 2).map(u => ({ x: u.x, y: u.y - 30, txt: 'Clique ici' })) };
    if (e === 2) return { cibles: [{ x: 900, y: 1640, txt: 'Clic droit ici', sol: true }] };
    if (e === 3) { const q = bat('bleu', 'qg'); return { cibles: q ? [{ x: q.x, y: q.y - 60, txt: '1) Clique le bastion' }] : [], boutons: ['[data-prod="ouvrier"]'] }; }
    if (e === 4) { const c = etat.unites.find(u => u.camp === 'bleu' && u.type === 'ouvrier'); return placement ? { cibles: [{ x: 600, y: 1410, txt: 'Clique ici pour le poser', sol: true }] } : { cibles: c ? [{ x: c.x, y: c.y - 30, txt: '1) Sélectionne un castor' }] : [], boutons: ['[data-construire="habitat"]'] }; }
    if (e === 5) { const r = etat.noeuds.filter(n => n.ronce); return { cibles: r.slice(0, 1).map(n => ({ x: n.x, y: n.y - 30, txt: 'Clic droit avec des castors' })) }; }
    if (e === 6) { const q = bat('bleu', 'caserne'); return { cibles: q ? [{ x: q.x, y: q.y - 70, txt: '1) Clique le Camp' }] : [], boutons: ['[data-prod="soldat"]'] }; }
    if (e === 7) { const q = bat('rouge', 'caserne'); return { cibles: q ? [{ x: q.x, y: q.y - 70, txt: 'Attaque ici !' }] : [] }; }
    return null;
  },
  etapes: [
    { texte: 'Déplace la vue', aide: 'Flèches, ZQSD (ou WASD), ou la souris au bord de l’écran. La molette zoome.',
      debut: () => { etat.mission.cam0 = { x: etat.cam.x, y: etat.cam.y, z: etat.cam.z }; },
      fini: () => { const c = etat.mission.cam0; return !c || Math.hypot(etat.cam.x - c.x, etat.cam.y - c.y) > 200 || Math.abs(etat.cam.z - c.z) > .15; } },
    { get texte() { return rpgActif() ? `Sélectionne ${nomHeros()}, ton écureuil` : `Sélectionne ton lynx et ${nomHeros()}`; },
      get aide() { return rpgActif() ? 'Clic gauche dessus (ou glisse pour l’encadrer). Touche H pour revenir au bastion si tu es perdu.' : 'Clic gauche maintenu et glisse pour les encadrer tous les deux. Touche H pour revenir au bastion si tu es perdu.'; },
      fini: () => etat.unites.filter(u => u.sel && u.camp === 'bleu' && u.type !== 'ouvrier').length >= (rpgActif() ? 1 : 2) },
    { texte: 'Déplace ta troupe', aide: 'Clic droit sur le sol pour les envoyer.',
      fini: () => etat.unites.some(u => u.camp === 'bleu' && u.type !== 'ouvrier' && Math.hypot(u.x - 590, u.y - 1520) > 150) },
    { texte: 'Entraîne un castor', aide: 'Clique sur le bastion, puis touche C (ou son bouton en bas).',
      progres: () => `${Math.min(4, nbDe('bleu', 'ouvrier'))} / 4`, fini: () => nbDe('bleu', 'ouvrier') >= 4 },
    { texte: 'Construis un terrier', aide: 'Il faut construire un bâtiment « Terrier » (il loge 10 animaux de plus). Sélectionne un castor, clique sur le bouton « Terrier » en bas (ou touche T), puis clique sur un endroit libre de la carte. Plusieurs castors construisent plus vite : clic droit sur le chantier.',
      fini: () => etat.batiments.some(b => b.camp === 'bleu' && b.type === 'habitat' && !b.enChantier) },
    { texte: 'Coupe 2 buissons de ronces', progres: () => `${Math.min(2, Math.max(0, etat.mission.ronces0 - nbRonces()))} / 2`,
      aide: 'Les ronces bloquent le passage. Sélectionne des castors, puis clic droit sur un buisson de ronces (près du bastion) : ils le coupent comme du bois.',
      fini: () => etat.mission.ronces0 - nbRonces() >= 2 },
    { texte: 'Entraîne 3 lynx au Camp', aide: 'Clique sur le Camp, puis touche L (une fois par lynx). Astuce : Ctrl + 1 range ta sélection dans le groupe 1, la touche 1 la rappelle.',
      progres: () => { const n = rpgActif() ? 3 : 4; return `${Math.min(n, nbDe('bleu', 'soldat'))} / ${n}`; }, fini: () => nbDe('bleu', 'soldat') >= (rpgActif() ? 3 : 4) },
    { texte: "Rase l'avant-poste des Ronces", aide: 'Ctrl + A sélectionne toute ton armée. Clic droit sur la minimap (en bas à droite) pour l’y envoyer, puis clic droit sur les ennemis : les animaux d’abord, le camp ensuite.',
      fini: () => !etat.batiments.some(b => b.camp === 'rouge') }
  ]
};
function preparerMission1() {
  etat.mission = { numero: 1, etape: 0, demarre: false, ronces0: 0 };
  etat.cristaux = { bleu: 175, rouge: 0 }; // bois de départ (−50 % le 20/12/2026)
  etat.batiments.push(creerBatiment('bleu', 'qg', 490, 1580), creerBatiment('bleu', 'caserne', 680, 1640));
  etat.batiments.push(creerBatiment('rouge', 'caserne', 2820, 330)); // l'avant-poste ensorcelé : sans tour ni économie
  construireGrille();
  for (const [x, y] of [[760, 1430], [815, 1490], [770, 1550]]) poserRonce(x, y); // trois buissons de ronces à couper près du bastion
  etat.mission.ronces0 = nbRonces(); construireGrille();
  departLac(3);
  etat.unites.push(creerUnite('bleu', 'soldat', 590, 1520));
  for (const [t, x, y] of [['soldat', 2720, 560], ['soldat', 2780, 540]]) etat.unites.push(creerUnite('rouge', t, x, y));
}

// =====================================================================
// MISSION 2 — Le Siège du Lac (Miel-de-Guerre, libéré : l'ours est débloqué)
// =====================================================================
const VAGUES_2 = [
  { t: 90,  cote: 'nord', unites: { soldat: 3 } },
  { t: 150, cote: 'est',  unites: { soldat: 3, tireur: 2 } },
  { t: 210, cote: 'nord', unites: { soldat: 4, tireur: 3 } },
  { t: 270, cote: 'est',  unites: { soldat: 3, tank: 2 } },
  { t: 335, cote: 'nord', unites: { soldat: 2.5, tireur: 2, tank: 2 } }, // 23/12 : 7 animaux en jeu (3 lynx, 2 porcs-épics, 2 ours) ; 2,5 car le jeu arrondit après les multiplicateurs
  { t: 400, cote: 'est',  unites: { soldat: 2.5, tireur: 3, tank: 2 } }, // 23/12 : 9 animaux en jeu (3 lynx, 4 porcs-épics, 2 ours)
  { t: 470, cote: 'nord', unites: { soldat: 3, tireur: 3, tank: 1 }, chef: true }
];
// 21/12/2026 : chaque vague arrive 25 % plus vite que la précédente (l'écart entre deux vagues est multiplié par ACCELERATION_2 à chaque fois, au minimum 12 s)
const ACCELERATION_2 = 0.75;
// 21/12/2026 : +10 s d'écart avant les vagues 6 et 7 (ECART_PLUS_2, une valeur par vague)
const ECART_PLUS_2 = [0, 0, 0, 0, 0, 10, 10];
{ let t = VAGUES_2[0].t, ecart = 60; VAGUES_2.forEach((v, i) => { if (i > 0) { t += ecart + (ECART_PLUS_2[i] || 0); ecart = Math.max(12, ecart * ACCELERATION_2); } v.t = Math.round(t); }); }
const RONCES_2 = { intervalle: 55, nb: 3, max: 16, rmin: 330, rmax: 760 }; // les ronces avancent vers le bastion
const prochaineVague2 = () => VAGUES_2[etat.mission.vague];
const nbTours = () => etat.batiments.filter(b => b.camp === 'bleu' && b.type === 'tour' && !b.enChantier).length;
const MISSION_2 = {
  numero: 2, carte: 'lac', preparer: () => preparerMission2(),
  titre: 'Le Siège du Lac', genre: 'Siège', // genre : le type de mission, affiché au briefing et dans la liste des chapitres
  briefing: "Miel-de-Guerre, le plus fort des ours de la forêt, a été piqué par les ronces. Ses yeux sont rouges, et il marche sur le Lac avec une armée d’ensorcelés. Fortifie le bastion, résiste aux vagues, puis abats-le quand il viendra en personne. Ne le tue pas : fais-le tomber. Entre deux vagues, les ronces avancent : coupe-les avec tes castors. Attention : en pleine bataille, des castors du bosquet de l’est peuvent appeler à l’aide. Les sauver coûte des troupes au bastion : à toi de choisir.",
  victoire: "Miel-de-Guerre s’effondre… puis rouvre les yeux, redevenus bruns. « Une voix… elle sifflait dans ma tête. » Il jure de combattre avec toi. Les ours peuvent désormais rejoindre ton clan.",
  defaite: 'Le bastion du Lac a cédé sous le siège.',
  // 21/12/2026 : les castors de l'est appellent à l'aide en pleine bataille : protéger le bastion ou aller les sauver ?
  cible: () => { const m = etat.mission; return m.evt === 1 ? [{ x: CASTORS_2.x, y: CASTORS_2.y, nom: 'Castors en danger' }] : null; },
  maj: dt => {
    const m = etat.mission; m.temps += dt;
    majCastors2(m);
    const v = prochaineVague2();
    if (v && m.temps >= tVague(v.t)) { lancerVague2(v); m.vague++; }
    if (m.temps >= m.prochaineRonce && nbRonces() < RONCES_2.max) { // les ronces avancent
      const qg = etat.batiments.find(b => b.camp === 'bleu' && b.type === 'qg');
      if (qg && poserRoncesAlea(Math.min(RONCES_2.nb, RONCES_2.max - nbRonces()), qg.x, qg.y, RONCES_2.rmin, RONCES_2.rmax)) signaler('Les ronces avancent vers le Lac : envoie des castors les couper (clic droit sur un buisson).');
      m.prochaineRonce += RONCES_2.intervalle;
    }
  },
  etapes: [
    { texte: 'Bâtis 2 tours de guet avant la première vague', progres: () => `${nbTours()} / 2`,
      aide: () => `Première vague dans ${Math.max(0, Math.ceil(tVague(VAGUES_2[0].t) - etat.mission.temps))} s (${compoVague2(VAGUES_2[0])}). Place les tours dans les passages entre les rochers, au nord et à l'est du bastion (castor, touche G).`,
      fini: () => nbTours() >= 2 || etat.mission.temps >= tVague(VAGUES_2[0].t) },
    { texte: 'Bâtis une Forge', aide: 'Sélectionne un castor, puis « Bâtir » → Forge (touche F). Ses améliorations rendront ta troupe bien plus solide. Les ours seront bientôt disponibles à l’Antre.',
      fini: () => etat.batiments.some(b => b.camp === 'bleu' && b.type === 'forge' && !b.enChantier) || etat.mission.vague >= 3 },
    { texte: "Tiens jusqu'à l'arrivée de Miel-de-Guerre",
      progres: () => `vague ${etat.mission.vague} / ${VAGUES_2.length}`,
      aide: () => { const v = prochaineVague2(); return v ? `Prochaine vague (${etat.mission.vague + 1} / ${VAGUES_2.length}) dans ${Math.max(0, Math.ceil(tVague(v.t) - etat.mission.temps))} s, par ${v.cote === 'nord' ? 'le nord' : "l'est"} : ${compoVague2(v)}${v.chef ? ' en personne !' : ''}. Répare tes bâtiments et coupe les ronces entre deux vagues.` : ''; },
      fini: () => etat.mission.chef != null },
    { texte: 'Fais tomber Miel-de-Guerre (il sera libéré)',
      progres: () => pvBoss(etat.mission.chef),
      aide: 'Concentre toute ton armée sur lui (clic droit dessus). Les porcs-épics le touchent de loin. À 0 PV, il ne meurt pas : le sortilège se brise.',
      fini: () => !bossVivant(etat.mission.chef) }
  ]
};
function preparerMission2() {
  etat.mission = { numero: 2, etape: 0, demarre: false, temps: 0, vague: 0, chef: null, prochaineRonce: 45, evt: 0 };
  etat.cristaux = { bleu: 200, rouge: 0 }; // bois de départ (−50 % le 20/12/2026)
  etat.batiments.push(creerBatiment('bleu', 'qg', 490, 1580), creerBatiment('bleu', 'caserne', 680, 1640), creerBatiment('bleu', 'habitat', 780, 1460));
  construireGrille();
  departLac(6);
  for (const [t, x, y] of [['soldat', 720, 1360], ['soldat', 760, 1360], ['tireur', 740, 1320]]) etat.unites.push(creerUnite('bleu', t, x, y));
}
const CASTORS_2 = { x: 2350, y: 1180, t: 175 }; // le bosquet de l'est où des castors se font attaquer
function majCastors2(m) {
  if (m.evt === 0 && m.temps >= CASTORS_2.t) { // l'appel à l'aide
    m.evt = 1; m.castors = []; m.agresseurs = lancerGroupe({ soldat: 2, tireur: 1 }, CASTORS_2.x + 170, CASTORS_2.y, true);
    for (let i = 0; i < 4; i++) { const c = creerUnite('bleu', 'ouvrier', CASTORS_2.x - 40 + i * 28, CASTORS_2.y + (i % 2) * 24); c.attente = true; etat.unites.push(c); m.castors.push(c.id); } // attente : pas comptés comme inactifs tant qu'ils sont en danger
    son('cor'); signaler('Des castors du bosquet de l’est sont attaqués ! Envoie des troupes les sauver (cercle doré) — ou garde-les pour défendre le bastion.', true);
  } else if (m.evt === 1) {
    const vivants = m.castors.filter(id => etat.unites.some(u => u.id === id && u.pv > 0)).length, agr = m.agresseurs.filter(id => etat.unites.some(u => u.id === id && u.pv > 0)).length;
    if (vivants === 0) { m.evt = 2; signaler('Les castors de l’est sont perdus…', true); }
    else if (agr === 0) { m.evt = 2; etat.cristaux.bleu += 150 * vivants; signaler(`${vivants} castor(s) sauvé(s) ! Ils rapportent ${150 * vivants} bois et rejoignent le Lac.`, true); for (const id of m.castors) { const c = etat.unites.find(u => u.id === id); if (c) { c.attente = false; envoyerRecolter(c, noeudLePlusProche(c.x, c.y)); } } }
  }
}
// « 7 animaux (3 lynx, 4 porcs-épics) » : effectifs réels d'un groupe des Ronces s'il arrivait maintenant (un lynx de moins, comme dans lancerGroupe)
function compoGroupe(unites, retrait = {}) { // retrait : { soldat: 1, tireur: 2 } = animaux en moins, en plus du lynx retiré partout
  const parts = Object.entries(unites).map(([t, n]) => [t, renforts(n) - (t === 'soldat' && campagneRenforcee('rouge') ? 1 : 0) - (retrait[t] || 0)]).filter(([, n]) => n > 0), total = parts.reduce((s, [, n]) => s + n, 0);
  return `${total} ${total > 1 ? 'animaux' : 'animal'} (${parts.map(([t, n]) => `${n} ${(n > 1 ? CONFIG.unites[t].pluriel : CONFIG.unites[t].nom).toLowerCase()}`).join(', ')})`;
}
// Composition d'une vague (mission 2) : « 9 animaux (5 lynx, 2 porcs-épics, 2 ours) », avec les vrais nombres de la partie
function compoVague2(v) {
  const m = etat.mission, t0 = m.temps; m.temps = Math.max(t0, tVague(v.t)); // les effectifs dépendent du moment où la vague arrive
  const parts = Object.entries(v.unites).map(([t, n]) => [t, renforts(n) - (t === 'soldat' ? 1 : 0)]).filter(([, n]) => n > 0); m.temps = t0;
  const total = parts.reduce((s, [, n]) => s + n, 0);
  const nom = (t, n) => { const T = CONFIG.unites[t]; return `${n} ${(n > 1 ? T.pluriel : T.nom).toLowerCase()}`; };
  return `${total} animaux (${parts.map(([t, n]) => nom(t, n)).join(', ')})${v.chef ? ' + Miel-de-Guerre' : ''}`;
}
function lancerVague2(v) {
  const liste = Object.entries(v.unites).flatMap(([t, n]) => Array(renforts(n)).fill(t));
  { const i = liste.indexOf('soldat'); if (i >= 0) liste.splice(i, 1); } // 23/12/2026 : un soldat de moins dans chaque vague des Ronces (mission 2 et +)
  if (v.chef) liste.unshift('chef');
  liste.forEach((t, i) => {
    const col = i % 5, rang = Math.floor(i / 5);
    const x = v.cote === 'nord' ? 1600 + (col - 2) * 45 : BX1 - 60 - rang * 45;
    const y = v.cote === 'nord' ? BY0 + 60 + rang * 45 : 1150 + (col - 2) * 45;
    const u = t === 'chef' ? creerBoss('rouge', 'grondebois', x, y) : creerUnite('rouge', t, x, y);
    u.vague = true;
    if (t === 'chef') etat.mission.chef = u.id;
    etat.unites.push(u);
  });
  son('cor');
  const compo = compoVague2(v); signaler(v.chef ? `Miel-de-Guerre, l’ours ensorcelé, entre dans la bataille ! (${compo})` : `Vague ${etat.mission.vague + 1} / ${VAGUES_2.length} par ${v.cote === 'nord' ? 'le nord' : "l'est"} : ${compo} !`, true);
}

// =====================================================================
// MISSION 3 — La Mère-Ronce (3 racines, puis le roncier vivant)
// =====================================================================
const RACINES_3 = [{ x: 2620, y: 300 }, { x: 2860, y: 640 }, { x: 2620, y: 620 }]; // rapprochées du centre après le recadrage (21/12/2026)
const MERE_3 = { x: 2780, y: 370 };
const MUR_3 = { x: 2190, ys: [430, 482, 534, 586, 638] }; // mur de ronces dans la trouée ouest (la trouée sud reste libre)
// Troupes de renfort (missions 3, 5, 6) : la troupe n°n de la liste G ; une fois la liste épuisée, chaque troupe a
// CONFIG.campagne.croissanceTroupes animal(aux) de plus que la précédente (lynx, porc-épic, glouton dès la mission 5, ours…)
function troupe(G, n) {
  const C = CONFIG.campagne, g = { ...G[Math.min(n, G.length - 1)] };
  const cycle = numMission() >= C.gloutonsEnnemis ? ['soldat', 'tireur', 'ratel', 'tank'] : ['soldat', 'tireur', 'soldat', 'tank'];
  const plus = Math.round(Math.max(0, n - (G.length - 1)) * (C.croissanceTroupes || 0) / (C.effectifs || 1)); // les groupes sont réduits par « effectifs » : on compense
  for (let i = 0; i < plus; i++) { const t = cycle[i % cycle.length]; g[t] = (g[t] || 0) + 1; }
  return g;
}
const VAGUES_3 = { premiere: 100, intervalle: 85, groupes: [{ soldat: 2, tireur: 1 }, { soldat: 3, tireur: 1 }, { soldat: 3, tireur: 2 }, { soldat: 3, tireur: 2, tank: 1 }, { soldat: 4, tireur: 3, tank: 1 }] };
const racinesVivantes = () => etat.mission.racines.filter(id => trouver(id)).length;
// 21/12/2026 : MISSION 3 = INFILTRATION. Pas de castors, pas de bois, pas de construction : seulement la troupe du Lac.
// Trois postes de sentinelles sur la route ; un poste qui voit la troupe (à moins de `vue`) donne l'alerte et appelle des renforts.
// v2 : les sentinelles PATROUILLENT entre deux points ; leur zone de vue est dessinée en rouge ; quand elles voient la troupe,
// une jauge de soupçon monte : si tu les abats toutes avant qu'elle soit pleine, le poste tombe EN SILENCE (pas d'alerte).
const POSTES_3 = [
  { x: 1900, y: 1380, x2: 1900, y2: 1100, groupe: { soldat: 2 } },
  { x: 2350, y: 1330, x2: 2600, y2: 1250, groupe: { soldat: 1, tireur: 2 } },
  { x: 2840, y: 1270, x2: 2900, y2: 1180, groupe: { soldat: 2, tireur: 1 } }
];
const SOUPCON_3 = 3; // secondes vu avant l'alerte (deux fois plus vite si une sentinelle est blessée)
const BRECHE_3 = { x: 2840, y: 1060 }; // la brèche sud de la muraille : l'entrée de la clairière
const VUE_3 = 200;                      // distance à laquelle une sentinelle repère la troupe
const MISSION_3 = {
  numero: 3, carte: 'ronces', preparer: () => preparerMission3(),
  titre: 'La Mère-Ronce', genre: 'Infiltration', // genre : le type de mission, affiché au briefing et dans la liste des chapitres
  briefing: "Les ronces viennent toutes de la clairière au nord-est, derrière une muraille de rochers. Là pousse la Mère-Ronce, qui ensorcelle tout ce qui l’approche. Le Lac n’a plus ni castors ni bois à y risquer : seulement une poignée de combattants. Faufile-toi entre les sentinelles, passe la brèche du sud, détruis ses trois racines puis brûle-la. Chaque sentinelle qui te voit appelle des renforts : reste à l’écart, ou frappe vite.",
  get victoire() { return "La Mère-Ronce brûle et les ronces reculent. Dans les cendres, tu trouves une mue de serpent, noire comme la nuit. Pique-Fesses pâlit : « Mamie Venin… elle est revenue. »" + (etat.mission && etat.mission.alarmes === 0 ? " Et personne ne t’a vu entrer : les anciens parleront longtemps de cette nuit sans bruit." : ""); },
  defaite: 'Ta troupe est tombée dans les ronces. Le Lac n’a plus personne à envoyer… pour cette fois.',
  sansBastion: true, // 21/12/2026 : en M3 la défaite = troupe tombée, pas le bastion (logic.js)
  perdu: () => !etat.unites.some(u => u.camp === 'bleu' && u.type !== 'ouvrier'),
  dessinerSol: () => { // zones de vue des sentinelles + jauge de soupçon
    for (const p of etat.mission.postes) {
      if (p.eveille) continue;
      const k = Math.min(1, (p.soupcon || 0) / SOUPCON_3);
      for (const id of p.ids) {
        const g = trouver(id); if (!g) continue;
        ctx.beginPath(); ctx.ellipse(g.x, g.y + 6, VUE_3, VUE_3 * .5, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200,40,30,${.07 + .2 * k})`; ctx.fill();
        ctx.strokeStyle = `rgba(255,${Math.round(120 - 100 * k)},60,${.45 + .5 * k})`; ctx.lineWidth = 2 + 2 * k; ctx.setLineDash(k ? [] : [10, 8]); ctx.stroke(); ctx.setLineDash([]);
        if (k > 0) { // « ! » et jauge au-dessus de la sentinelle
          const y = g.y - 46; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(g.x - 20, y, 40, 6); ctx.fillStyle = k > .66 ? '#ff3b2f' : '#ffc23a'; ctx.fillRect(g.x - 20, y, 40 * k, 6);
          ctx.font = '900 22px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#000'; ctx.strokeText(k > .66 ? '!' : '?', g.x, y - 6); ctx.fillStyle = k > .66 ? '#ff3b2f' : '#ffd24a'; ctx.fillText(k > .66 ? '!' : '?', g.x, y - 6);
        }
      }
    }
  },
  cible: () => {
    const m = etat.mission;
    if (m.etape === 0) return [{ ...BRECHE_3, nom: 'La brèche' }];
    if (m.etape === 1) return m.racines.map(trouver).filter(Boolean);
    if (m.etape === 2) { const r = trouver(m.mere); return r ? [r] : null; }
    return null;
  },
  maj: dt => {
    const m = etat.mission; m.temps += dt;
    for (const p of m.postes) { // les sentinelles patrouillent et repèrent la troupe
      if (p.eveille) continue;
      const gardes = p.ids.map(trouver).filter(Boolean);
      if (!gardes.length) { p.eveille = true; m.silences++; signaler(p.soupcon > 0 ? 'Poste abattu juste à temps : aucune alerte !' : 'Poste neutralisé en silence !', true); continue; }
      const voit = gardes.some(g => etat.unites.some(u => u.camp === 'bleu' && u.type !== 'ouvrier' && Math.hypot(u.x - g.x, u.y - g.y) < VUE_3));
      const blesse = gardes.some(g => g.pv < g.pvMax);
      p.soupcon = voit || blesse ? (p.soupcon || 0) + dt * (blesse ? 2 : 1) : Math.max(0, (p.soupcon || 0) - dt * .5);
      if (!voit && !blesse) { // patrouille : aller-retour entre les deux points
        const but = p.aller ? { x: p.x2, y: p.y2 } : { x: p.x, y: p.y };
        if (gardes.every(g => Math.hypot(g.x - but.x, g.y - but.y) < 60)) p.aller = !p.aller;
        else gardes.forEach((g, i) => { if (!g.chemin.length) allerA(g, but.x + (i - 1) * 34, but.y); });
      } else gardes.forEach(g => { g.chemin = []; }); // elles s'arrêtent, intriguées
      if (p.soupcon < SOUPCON_3) continue;
      p.eveille = true; m.alarmes++;
      for (const g of gardes) { g.passif = false; g.vague = true; }
      const G = VAGUES_3.groupes[Math.min(m.alarmes - 1, VAGUES_3.groupes.length - 1)];
      lancerGroupe(G, MERE_3.x - 40, MERE_3.y + 150, true, { tireur: 1 }); // 23/12/2026 : un tireur de moins par vague
      son('cor'); signaler(m.alarmes === 1 ? 'Alerte ! Les sentinelles t’ont vu : des renforts partent de la clairière.' : 'Un autre poste a donné l’alerte !', true);
    }
    const mere = trouver(m.mere);
    if (!mere) return;
    mere.bouclier = racinesVivantes() > 0;                       // invulnérable tant qu'une racine tient
    if (mere.bouclier && mere.pv < mere.pvMax) mere.pv = mere.pvMax;
    if (m.prochaine === Infinity && (m.alarmes > 0 || racinesVivantes() < 3)) m.prochaine = m.temps + 30; // la Mère-Ronce ne réagit qu'une fois l'alerte donnée
    if (m.temps >= m.prochaine) {                                 // la Mère-Ronce fait naître des ensorcelés
      const G = VAGUES_3.groupes;
      lancerGroupe(troupe(G, m.vague), MERE_3.x - 40, MERE_3.y + 150, true, { tireur: 1 }); // 23/12/2026 : un tireur de moins par vague
      m.vague++; m.prochaine += tVague(VAGUES_3.intervalle * 1.3);
      son('cor'); signaler('La Mère-Ronce fait naître des ensorcelés !');
    }
  },
  etapes: [
    { texte: 'Atteins la brèche sud sans te faire repérer', progres: () => `alertes : ${etat.mission.alarmes}`,
      aide: () => `Pas de castors ni de bois : seulement ta troupe. Les cercles rouges sont la vue des sentinelles qui patrouillent : évite-les, ou fonce dessus et abats-les toutes avant que leur jauge « ! » soit pleine (${SOUPCON_3} s) : le poste tombe alors en silence.`,
      fini: () => etat.unites.some(u => u.camp === 'bleu' && u.type !== 'ouvrier' && Math.hypot(u.x - BRECHE_3.x, u.y - BRECHE_3.y) < 220) },
    { texte: 'Détruis les 3 racines de la Mère-Ronce', progres: () => `${3 - racinesVivantes()} / 3`,
      aide: () => etat.mission.prochaine === Infinity ? 'Personne ne sait que tu es là. La garde est près du camp : attire-la loin des racines, ou frappe une racine à distance avec les porcs-épics.' : `Prochaine naissance d’ensorcelés dans ${Math.max(0, Math.ceil(etat.mission.prochaine - etat.mission.temps))} s. Les ours encaissent, les porcs-épics tirent sur les racines.`,
      fini: () => racinesVivantes() === 0 },
    { texte: 'Brûle la Mère-Ronce', progres: () => pvBoss(etat.mission.mere),
      aide: 'Sans ses racines, elle n’est plus protégée. Concentre tous tes coups sur elle (clic droit dessus).',
      fini: () => !bossVivant(etat.mission.mere) }
  ]
};
function preparerMission3() {
  etat.mission = { numero: 3, etape: 0, demarre: false, temps: 0, vague: 0, prochaine: Infinity, alarmes: 0, silences: 0, mere: null, racines: [], postes: [] };
  etat.cristaux = { bleu: 0, rouge: 0 }; // aucun bois : on ne construit pas dans cette mission
  etat.batiments.push(creerBatiment('bleu', 'qg', 490, 1580)); // le bastion reste là-bas (le héros y revient s'il tombe)
  etat.batiments.push(creerBatiment('bleu', 'tour', 520, 1413), creerBatiment('bleu', 'tour', 588, 1441), creerBatiment('bleu', 'tour', 637, 1495), creerBatiment('bleu', 'tour', 659, 1565)); // 4 tours de guet côté nord-est du bastion (23/12/2026)
  construireGrille();
  for (const y of MUR_3.ys) poserRonce(MUR_3.x, y);
  construireGrille();
  [['soldat', 760, 1440], ['soldat', 800, 1440], ['soldat', 840, 1440], ['tireur', 760, 1500], ['tireur', 800, 1500], ['tireur', 840, 1500], ['tank', 900, 1480], ['tank', 940, 1480]] /* 21/12 : 1 lynx et 1 porc-épic en moins */
    .forEach(([t, x, y]) => { const u = creerUnite('bleu', t, x, y); u.commando = true; etat.unites.push(u); });
  const mere = creerBoss('rouge', 'mereRonce', MERE_3.x, MERE_3.y); etat.unites.push(mere); etat.mission.mere = mere.id;
  for (const p of RACINES_3) { const r = creerBoss('rouge', 'racine', p.x, p.y); etat.unites.push(r); etat.mission.racines.push(r.id); }
  for (const p of RACINES_3) lancerGroupe({ soldat: 1, tireur: 1 }, p.x - 70, p.y + 70, false); // la garde : 2 ensorcelés par racine (avant : 10 groupés devant les racines), à battre un groupe à la fois
  for (const P of POSTES_3) { // sentinelles immobiles et muettes tant qu'elles n'ont rien vu
    const ids = lancerGroupe(P.groupe, P.x, P.y, false);
    ids.forEach(id => { const g = etat.unites.find(v => v.id === id); if (g) g.passif = true; });
    etat.mission.postes.push({ x: P.x, y: P.y, x2: P.x2, y2: P.y2, ids, eveille: false, soupcon: 0, aller: true });
  }
}

// =====================================================================
// MISSION 4 — La Pierre-Levée (escorte de Pique-Fesses ; le Glouton Boulimique, libéré : le glouton est débloqué)
// =====================================================================
const POINTS_4 = { gue: { x: 1450, y: 1150, nom: 'le Gué des Saules' }, pierre: { x: 2300, y: 820, nom: 'la Pierre-Levée' } };
// 23/12/2026 : les 3 vagues arrivent à heure fixe (t = secondes de mission), plus selon la marche de Pique-Fesses
const EMBUSCADES_4 = [ // de la plus petite à la plus grosse
  { t: 60,  depuisX: 1750, depuisY: 1700, unites: { soldat: 3, tireur: 1, tank: 1 } },
  { t: 140, depuisX: 1900, depuisY: 380,  unites: { soldat: 4, tireur: 3 } },
  { t: 220, depuisX: 1250, depuisY: 600,  unites: { soldat: 4, tireur: 3, tank: 1 } }
];
// Pique-Fesses raconte l'exil en marchant (une ligne à chaque étape du chemin)
const RECIT_4 = [
  { x: 520,  y: 1500, rayon: 260, texte: 'Il y a vingt hivers, notre ancien chef est mort. Toute la forêt a pleuré.' },
  { x: 1050, y: 1350, rayon: 380, texte: 'Ce soir-là, la vipère Mamie Venin était près de lui. On a dit qu’elle l’avait empoisonné.' },
  { x: 1450, y: 1150, rayon: 300, texte: 'C’est moi qui l’ai accusée devant les clans. C’est moi qui l’ai chassée vers le marais.' },
  { x: 1900, y: 1000, rayon: 320, texte: 'Elle a juré de se venger. Je n’ai jamais voulu croire que les ronces venaient d’elle…' },
  { x: 2300, y: 820,  rayon: 420, texte: 'La Pierre-Levée. Ici se tenaient les conseils des clans. Prépare-toi : quelqu’un la garde.' }
];
// Effectifs de la vague n° i au moment où elle arrivera (ils dépendent du temps), et annonce de la prochaine vague
const compoVague4 = i => { const m = etat.mission, t0 = m.temps; m.temps = Math.max(t0, m.prochaine || 0); const c = compoGroupe(EMBUSCADES_4[i].unites); m.temps = t0; return c; };
const prochaineEmbuscade4 = () => { const m = etat.mission, i = m.embuscades.length; return i >= EMBUSCADES_4.length ? 'Plus de vague à venir.' : `Vague ${i + 1} / ${EMBUSCADES_4.length} dans ${mmss(m.prochaine - m.temps)} : ${compoVague4(i)}.`; };
const herosVivant = () => trouver(etat.mission.heros);
const distHeros = p => { const h = herosVivant(); return h ? Math.hypot(h.x - p.x, h.y - p.y) : Infinity; };
const MISSION_4 = {
  numero: 4, carte: 'coeur', preparer: () => preparerMission4(),
  titre: 'L’Escorte de Pique-Fesses', genre: 'Escorte', // genre : le type de mission, affiché au briefing et dans la liste des chapitres
  briefing: "Pique-Fesses connaît le chemin du repaire de Mamie Venin, par le Gué des Saules et la Pierre-Levée. En route, il raconte : il y a vingt hivers, la vipère a empoisonné leur chef, et c’est lui qui l’a chassée. Escorte-le : les ensorcelés attaqueront en trois vagues. S’il tombe, tout est perdu.",
  victoire: "Le Glouton Boulimique, qui gardait la Pierre-Levée, se réveille du sortilège. Il n’a peur de rien et veut se venger de la vipère. Les gloutons peuvent désormais rejoindre ton clan. Au-delà de la pierre commence le Marais de l’Exil…",
  defaite: 'Pique-Fesses est tombé. La campagne s’arrête ici… pour cette fois.',
  perdu: () => !herosVivant(),
  cible: () => { const e = etat.mission.etape; return e === 0 ? POINTS_4.gue : e === 1 ? POINTS_4.pierre : null; },
  maj: dt => {
    const m = etat.mission; m.temps += dt;
    if (m.convoi) { for (const u of etat.unites) if (m.convoi.includes(u.id)) { u.passif = false; u.kVit = 1; u.nom = 'Copeau'; envoyerRecolter(u, noeudProchain(u)); } delete m.convoi; } // ancienne sauvegarde : les blessés du convoi (supprimé le 23/12/2026) deviennent des castors normaux
    const E = EMBUSCADES_4[m.embuscades.length];
    if (E && m.prochaine == null) m.prochaine = Math.max(E.t, m.temps + 30); // ancienne sauvegarde : pas de vagues en rafale
    if (E && m.temps >= m.prochaine) { // une vague arrive
      const compo = compoGroupe(E.unites);
      m.embuscades.push(m.embuscades.length); lancerGroupe(E.unites, E.depuisX, E.depuisY);
      const suite = EMBUSCADES_4[m.embuscades.length]; m.prochaine = suite ? Math.max(suite.t, m.temps + 30) : null;
      son('cor'); signaler(`Vague ${m.embuscades.length} / ${EMBUSCADES_4.length} : ${compo} ! Protège Pique-Fesses !`);
    }
    RECIT_4.forEach((R, i) => { if (!m.recit.includes(i) && distHeros(R) < R.rayon) { m.recit.push(i); dire('Pique-Fesses', R.texte); } });
  },
  etapes: [
    { texte: 'Mène Pique-Fesses jusqu’au Gué des Saules', progres: () => `à ${Math.round(distHeros(POINTS_4.gue) / 10)} pas`,
      aide: () => `${prochaineEmbuscade4()} Sélectionne Pique-Fesses (le vieux hérisson, son nom est au-dessus de sa tête) et ta troupe, puis clic droit vers le cercle doré. Garde-le entouré.`,
      fini: () => distHeros(POINTS_4.gue) < 140 },
    { texte: 'Mène Pique-Fesses jusqu’à la Pierre-Levée', progres: () => `à ${Math.round(distHeros(POINTS_4.pierre) / 10)} pas`,
      aide: () => `${prochaineEmbuscade4()} Le cercle doré marque la Pierre-Levée. Préserve ta troupe : envoie des renforts depuis le camp si besoin.`,
      fini: () => distHeros(POINTS_4.pierre) < 200 },
    { texte: 'Fais tomber le Glouton Boulimique (il sera libéré)', progres: () => pvBoss(etat.mission.boss),
      aide: 'Il fonce sur toi avec sa garde. Les ours encaissent ; à 0 PV, il ne meurt pas : le sortilège se brise. Protège toujours Pique-Fesses.',
      debut: () => { for (const u of etat.unites) if (u.camp === 'rouge') u.vague = true; { const n = etat.unites.filter(u => u.camp === 'rouge' && !u.chef && u.pv > 0).length; signaler(`Le Glouton Boulimique${n ? ` et sa garde (${n} ${n > 1 ? 'animaux' : 'animal'}) passent` : ' passe'} à l’attaque !`); }; son('cor'); },
      fini: () => !bossVivant(etat.mission.boss) }
  ]
};
function preparerMission4() {
  etat.mission = { numero: 4, etape: 0, demarre: false, temps: 0, embuscades: [], prochaine: EMBUSCADES_4[0].t, recit: [], heros: null, boss: null };
  etat.cristaux = { bleu: 200, rouge: 0 }; // bois de départ (−50 % le 20/12/2026)
  etat.batiments.push(creerBatiment('bleu', 'qg', 490, 1580), creerBatiment('bleu', 'caserne', 680, 1640));
  construireGrille();
  departLac(7); // 5 + 2 castors (23/12/2026, à la place du convoi de blessés)
  for (const [t, x, y] of [['soldat', 680, 1380], ['soldat', 720, 1380], ['tireur', 680, 1330], ['tireur', 730, 1330], ['tank', 840, 1330]]) etat.unites.push(creerUnite('bleu', t, x, y));
  const h = creerBoss('bleu', 'piqueCendre', 600, 1410); /* devant le bastion, face nord-est */ etat.unites.push(h); etat.mission.heros = h.id;
  lancerGroupe({ soldat: 3, tireur: 2, tank: 1 }, 2420, 880, false);
  const b = creerBoss('rouge', 'machefer', 2400, 790); etat.unites.push(b); etat.mission.boss = b.id;
}

// =====================================================================
// MISSION 5 — Le Marais de l'Exil (tanière et baies ; Prince Pustule, gardien fidèle)
// =====================================================================
const TANIERE_5 = { x: 2100, y: 790, nom: 'la tanière de Mamie Venin' };
// Zones d'eau qui ralentissent : rares au départ, de plus en plus près du boss (jamais partout)
const ZONES_5 = [
  { x: 1150, y: 1330, r: 85 }, { x: 1550, y: 1130, r: 95 },
  { x: 1750, y: 830, r: 105 }, { x: 2000, y: 1060, r: 110 }, { x: 2250, y: 960, r: 110 },
  { x: 2380, y: 690, r: 120 }, { x: 2400, y: 470, r: 125 }, { x: 2630, y: 580, r: 135 },
  { x: 2700, y: 310, r: 125 }, { x: 2900, y: 520, r: 140 }
];
const VAGUES_5 = { premiere: 90, intervalle: 110, groupes: [{ soldat: 4, tireur: 2, ratel: 1 }, /* 1re troupe renforcée, avec un glouton ; le 20/12/2026 (était 3 lynx, 1 porc-épic) */ { soldat: 3, tireur: 2 }, { soldat: 4, tireur: 2, tank: 1, ratel: 1 }, { soldat: 4, tireur: 3, tank: 1, ratel: 1 }] }; // ratel = glouton ensorcelé
// 21/12/2026 : MISSION 5 = COURSE CONTRE LA MONTRE. Les baies noires, preuve de l'innocence de Mamie Venin, pourrissent à l'aube.
const LIMITE_5 = 780; // secondes pour trouver la tanière puis abattre Prince Pustule
const reste5 = () => Math.max(0, Math.ceil(LIMITE_5 + (etat.mission.bonus || 0) - etat.mission.temps));
const chrono5 = () => { const s = reste5(); return `⏳ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const MISSION_5 = {
  numero: 5, carte: 'marais', preparer: () => preparerMission5(),
  lentes: ZONES_5,
  titre: 'Le Marais de l’Exil', genre: 'Course contre la montre', // genre : le type de mission, affiché au briefing et dans la liste des chapitres
  briefing: "Le repaire de Mamie Venin est au-delà du marais où elle a vécu seule pendant son exil. Plus on avance, plus l’eau est profonde et ralentit tes animaux. Son gardien, Prince Pustule, un crapaud géant au venin mortel, ne te laissera pas passer. Un hibou peut t’aider à repérer l’ancienne tanière. Mais les baies noires qui prouvent la vérité pourrissent à l’aube : tu as treize minutes. Trouver la tanière te donnera une minute de plus.",
  victoire: "Prince Pustule, à bout de forces, croasse : « Elle n’a jamais tué personne. Votre chef a mangé des baies noires. J’étais là. » Pique-Fesses baisse la tête. Pendant vingt hivers, il s’est trompé.",
  defaite: 'Les Ronces ont envahi le Lac. La campagne s’arrête ici… pour cette fois.',
  perdu: () => reste5() <= 0,
  cible: () => etat.mission.etape === 0 ? TANIERE_5 : null,
  dessinerSol: () => {
    dessinerZonesLentes(ZONES_5);
    const p = TANIERE_5; if (!estExplore(p.x, p.y)) return;
    ovale(ctx, p.x, p.y + 6, 46, 20, '#1b140d'); ovale(ctx, p.x, p.y + 2, 38, 15, '#0b0806'); ovale(ctx, p.x - 6, p.y - 2, 22, 8, '#050403'); // l'entrée de la tanière
    for (const [dx, dy] of [[-34, 14], [-26, 20], [-40, 22], [30, 18], [24, 24]]) rond(ctx, p.x + dx, p.y + dy, 2.2, '#2a1c2e'); // baies noires séchées
    if (etat.cam.z > .45) etiquette('TANIÈRE', p.x, p.y + 44);
  },
  maj: dt => {
    const m = etat.mission; m.temps += dt;
    for (const s of [120, 60, 30]) if (reste5() <= s && !(m['av' + s])) { m['av' + s] = true; signaler(`Plus que ${s} secondes avant l’aube !`, true); son('cor'); }
    if (m.temps >= m.prochaine && trouver(m.boss)) { // les Ronces sortent par le nord-est
      lancerGroupe(troupe(VAGUES_5.groupes, m.vague), 2650, 380);
      m.vague++; m.prochaine += tVague(VAGUES_5.intervalle); son('cor'); signaler('Une troupe des Ronces sort du marais !');
    }
  },
  etapes: [
    { texte: 'Trouve l’ancienne tanière de Mamie Venin',
      progres: () => { const p = plusProcheUnite(TANIERE_5.x, TANIERE_5.y, 'bleu'); return chrono5() + (p ? ` · à ${Math.round(Math.hypot(p.x - TANIERE_5.x, p.y - TANIERE_5.y) / 10)} pas` : ''); },
      aide: 'Entraîne un hibou au Camp (touche U) : il vole au-dessus de l’eau et voit très loin. Le cercle doré marque la tanière. Les flaques sombres ralentissent tes animaux : contourne-les.',
      fini: () => !!plusProcheUnite(TANIERE_5.x, TANIERE_5.y, 'bleu', 130) },
    { texte: 'Fais tomber Prince Pustule, le gardien du marais', progres: () => `${chrono5()} · ${pvBoss(etat.mission.boss)}`,
      aide: 'Il crache du venin qui laisse des flaques toxiques : ne reste pas dedans. Il est au nord-est, de plus en plus loin dans l’eau. Les lynx le contournent, les porcs-épics le tirent de loin.',
      debut: () => { etat.mission.bonus = 60; signaler('Tanière trouvée : +1 minute !', true); dire('Pique-Fesses', 'Des baies noires séchées… Notre chef est mort d’avoir mangé de ces baies. Elle n’avait peut-être rien fait.'); },
      fini: () => !bossVivant(etat.mission.boss) }
  ]
};
function preparerMission5() {
  etat.mission = { numero: 5, etape: 0, demarre: false, temps: 0, vague: 0, prochaine: tVague(VAGUES_5.premiere), boss: null };
  etat.cristaux = { bleu: 225, rouge: 0 }; // bois de départ (−50 % le 20/12/2026)
  etat.batiments.push(creerBatiment('bleu', 'qg', 490, 1580), creerBatiment('bleu', 'caserne', 680, 1640), creerBatiment('bleu', 'habitat', 780, 1460), creerBatiment('bleu', 'forge', 620, 1440));
  construireGrille();
  departLac(6);
  for (const [t, x, y] of [['soldat', 760, 1320], ['soldat', 800, 1320], ['tireur', 760, 1280], ['tireur', 810, 1280], ['tank', 920, 1280]]) etat.unites.push(creerUnite('bleu', t, x, y));
  lancerGroupe({ soldat: 3, tireur: 2, ratel: 1 }, 2740, 480, false); // garde de Prince Pustule (avec un glouton ensorcelé)
  const b = creerBoss('rouge', 'gueuleDeVase', 2800, 400); etat.unites.push(b); etat.mission.boss = b.id;
  etat.unites.push(creerBoss('bleu', 'piqueCendre', 600, 1410)); // Pique-Fesses vous a mené jusqu'au marais : il combat avec toi
}

// =====================================================================
// MISSION 6 — Le Cœur des Ronces (3 cœurs, puis Mamie Venin ; Miel-de-Guerre et le Glouton Boulimique combattent avec toi)
// =====================================================================
const COEURS_6 = [{ x: 1380, y: 340 }, { x: 2020, y: 340 }, { x: 1700, y: 600 }]; // un peu plus loin du bord après le recadrage (21/12/2026)
const REPAIRE_6 = { x: 1700, y: 340 };
const CF_6 = { premiere: 110, intervalle: 95, premiereTroupe: { soldat: 4, tireur: 3, tank: 1, ratel: 2 } /* 1re sortie renforcée, 2 gloutons (20/12/2026) */, groupe: { soldat: 3, tireur: 2, tank: 1, ratel: 1 }, sortie: { x: 1700, y: 420 }, retraits: { 1: { tireur: 2 }, 2: { soldat: 1 }, 3: { soldat: 3 }, 4: { soldat: 1, tireur: 1 }, 5: { soldat: 2, tireur: 1 }, 6: { soldat: 3, tireur: 1 } } /* animaux en moins par vague, en plus du lynx retiré partout */, retraitApres: { soldat: 1 } /* vagues 7 et suivantes */, ecartPlus: { 4: 15, 5: 15, 6: 15 } /* secondes d'attente en plus avant ces vagues */, apresVague: 7, apresTroupe: { soldat: 4, tireur: 4, tank: 2, ratel: 3 } /* à partir de la vague 7 : 3 soldats, et le reste comme à la vague 6 (sans croissance) */ };
// Vague n° v de la mission 6 : sa composition prévue, et son texte « 9 animaux (…) » au moment où elle arrivera
const groupeVague6 = v => v === 1 ? CF_6.premiereTroupe : v >= CF_6.apresVague ? CF_6.apresTroupe : troupe([CF_6.groupe], v - 1); // à partir de la vague 7 : composition fixe (pas de croissance)
const retraitVague6 = v => CF_6.retraits[v] || CF_6.retraitApres;
const compoVague6 = () => { const m = etat.mission, v = (m.sorties || 0) + 1, t0 = m.temps; m.temps = Math.max(t0, m.prochaine); const c = compoGroupe(groupeVague6(v), retraitVague6(v)); m.temps = t0; return c; };
const annonceVague6 = () => { const m = etat.mission; return bossVivant(m.boss) ? `Vague ${(m.sorties || 0) + 1} dans ${mmss(m.prochaine - m.temps)} : ${compoVague6()}.` : ''; };
const coeursVivants = () => etat.mission.coeurs.filter(id => trouver(id)).length;
// 23/12/2026 : Mamie Venin ne se téléporte plus. À la moitié de sa vie, elle appelle 5 ensorcelés et s'enfuit vers le cœur vivant le plus proche,
// où elle regagne FUITE_6.soin de sa vie par seconde. Cœur détruit : elle file vers le suivant. Plus de cœur : plus de soin. Guérie : elle revient se battre.
const FUITE_6 = { renaissance: .3 /* part de sa vie quand elle renaît */, seuil: .5, soin: .02, vitesse: 2, distance: 75, portee: 130, defense: 330 /* elle ne s'éloigne pas plus du cœur qu'elle défend */, appel: ['soldat', 'soldat', 'tireur', 'tireur', 'tank'] };
function allerSeSoigner(e, c) { e.fuite = c.id; e.auCoeur = false; e.coeurPv = c.pv; e.defend = 0; if (e.kVitAvant == null) e.kVitAvant = e.kVit || 1; e.kVit = Math.max(FUITE_6.vitesse, e.kVitAvant); e.chemin = []; e.ordres = []; }
// Tuée alors qu'il reste au moins 2 cœurs : elle n'est pas libérée, elle renaît au 2e cœur le plus proche et s'y soigne.
// S'il n'en reste qu'un : elle reste à terre (u.cadavre : 1 PV, immobile, impossible à viser) jusqu'à la destruction de ce cœur, puis elle est libérée. Renvoie true si elle n'est pas libérée (logic.js)
function renaitreMamie(e) {
  const m = etat.mission; if (e.chef !== 'ecailleNoire' || !m || m.numero !== 6) return false;
  const l = m.coeurs.map(trouver).filter(c => c && c.pv > 0).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y)), c = l[1] || l[0]; // l[0] : seulement pour savoir s'il en reste un
  if (!c) return false;
  if (l.length === 1) {
    e.pv = 1; e.poison = 0; e.poursuite = null; e.chemin = []; e.ordres = []; e.fuite = null; e.deplacement = false; e.vague = false;
    if (!e.cadavre) {
      e.cadavre = true; e.fixe = true; e.passif = true; e.traverse = true; e.frappe = 0; // on peut marcher dessus
      for (const u of etat.unites) if (u.poursuite === e.id) { u.poursuite = null; u.chemin = []; }
      if (typeof inspecte !== 'undefined' && inspecte === e.id) inspecte = null;
      signaler('Mamie Venin est à terre ! Détruis le dernier cœur de ronces pour briser la malédiction.', true); son('rugit', e.x, e.y);
    }
    return true;
  }
  const pouf = () => effets.push({ type: 'pouf', x: e.x, y: e.y, r: 40, couleur: '#2a2230', t: .8, max: .8 });
  pouf(); for (const u of etat.unites) if (u.poursuite === e.id) { u.poursuite = null; u.chemin = []; }
  e.x = c.x; e.y = c.y + FUITE_6.distance; e.pv = Math.round(e.pvMax * FUITE_6.renaissance); e.poison = 0; e.poursuite = null; e.traverse = false; pouf();
  allerSeSoigner(e, c); e.auCoeur = true;
  signaler(`Mamie Venin renaît auprès d’un autre cœur de ronces ! Il reste ${l.length} cœurs.`, true); son('rugit', e.x, e.y);
  return true;
}
function majFuiteMamie(m, e, dt) {
  if (e.camp !== 'rouge') { if (e.fuite || e.traverse) { e.fuite = null; e.traverse = false; e.deplacement = false; e.kVit = 1; } return; } // vaincue et libérée : c'est fini
  if (e.cadavre) { // à terre : elle attend la destruction du dernier cœur
    if (coeursVivants()) e.pv = 1;
    else { e.cadavre = e.fixe = e.passif = e.traverse = false; e.kVit = e.kVitAvant ?? e.kVit; e.kVitAvant = null; e.pv = 0; } // logic.js la libère aussitôt
    return;
  }
  if (e.pv <= 0) return;
  const coeur = () => m.coeurs.map(trouver).filter(Boolean).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0];
  const partir = c => allerSeSoigner(e, c);
  const finir = () => { e.fuite = null; e.traverse = false; e.deplacement = false; e.chemin = []; if (e.kVitAvant != null) e.kVit = e.kVitAvant; e.kVitAvant = null; };
  if (!e.fuite) {
    if (e.pv >= e.pvMax * FUITE_6.seuil || !e.phase2) return; // phase2 : le cri de la mi-vie (missions.js) passe d'abord
    const c = coeur(); if (!c && m.appel) return;
    m.appel = true;
    FUITE_6.appel.forEach((t, i) => { const u = creerUnite('rouge', t, clamp(e.x + (i - 2) * 42, BX0 + 30, BX1 - 30), clamp(e.y + 60, BY0 + 30, BY1 - 30)); u.vague = true; etat.unites.push(u); }); // toujours 5, sans renforts
    signaler(`Mamie Venin appelle ${FUITE_6.appel.length} ensorcelés${c ? ' et s’enfuit se soigner vers un cœur de ronces' : ''} !`, true);
    if (c) partir(c);
    return;
  }
  let c = trouver(e.fuite);
  if (!c) { // son cœur vient d'être détruit
    c = coeur();
    if (!c) { finir(); e.vague = true; signaler('Plus aucun cœur de ronces : Mamie Venin ne peut plus se soigner !', true); return; }
    partir(c); signaler('Mamie Venin file vers un autre cœur de ronces !', true);
  }
  if (c.pv < e.coeurPv) { if (e.auCoeur && !(e.defend > 0)) signaler('Mamie Venin défend son cœur de ronces !', true); e.defend = 3; } // on attaque le cœur où elle se soigne
  else if (e.defend > 0) e.defend -= dt;
  e.coeurPv = c.pv;
  const d = Math.hypot(c.x - e.x, c.y - e.y), loin = d > FUITE_6.portee;
  if (!loin) e.auCoeur = true;
  // Défense : elle se jette sur ceux qui frappent le cœur (d'abord ceux qui le visent), sans s'en éloigner ; elle ne se soigne que tout près de lui
  const menace = v => v && v.camp === 'bleu' && v.pv > 0 && Math.hypot(v.x - c.x, v.y - c.y) < FUITE_6.defense;
  let cible = null;
  if (e.auCoeur && e.defend > 0) { cible = trouver(e.poursuite); if (!menace(cible) || estBat(cible)) cible = plusProcheUnite(e.x, e.y, 'bleu', 700, v => menace(v) && v.poursuite === c.id) || plusProcheUnite(e.x, e.y, 'bleu', 700, menace); }
  if (cible) { if (e.poursuite !== cible.id) e.chemin = []; e.poursuite = cible.id; e.deplacement = false; e.traverse = false; if (loin) return; }
  else { if (e.poursuite != null) e.chemin = []; e.poursuite = null; e.arret = 0; }
  if (!cible) e.traverse = loin; // en fuite, elle passe entre les pattes des animaux
  if (loin) { e.deplacement = true; if (!e.chemin.length) allerA(e, c.x + (e.x - c.x) / d * FUITE_6.distance, c.y + (e.y - c.y) / d * FUITE_6.distance); return; }
  if (!cible && !e.chemin.length) e.deplacement = false; // arrivée : elle mord ceux qui s'approchent
  e.pv = Math.min(e.pvMax, e.pv + e.pvMax * FUITE_6.soin * dt);
  if ((e.tSoin = (e.tSoin || 0) - dt) <= 0) { e.tSoin = 1; effets.push({ type: 'texte', texte: '+' + Math.round(e.pvMax * FUITE_6.soin), x: e.x, y: e.y - 40, t: 1, max: 1 }); }
  if (e.pv >= e.pvMax) { finir(); const p = plusProcheUnite(e.x, e.y, 'bleu', 700); if (p) e.poursuite = p.id; signaler('Mamie Venin est guérie et revient se battre !', true); }
}
const MISSION_6 = {
  numero: 6, carte: 'citadelle', preparer: () => preparerMission6(),
  titre: 'Le Cœur des Ronces', genre: 'Assaut final', // genre : le type de mission, affiché au briefing et dans la liste des chapitres
  briefing: "Au cœur des ronces se cache Mamie Venin. Trois cœurs de ronces la protègent et la soignent. Miel-de-Guerre et le Glouton Boulimique marchent avec toi, et Pique-Fesses aussi : il veut lui demander pardon. Tu sais maintenant qu’elle a été chassée à tort, mais tant que sa colère vit, la malédiction dévorera la forêt. Brise les cœurs de ronces, puis affronte-la.",
  get victoire() { return "Mamie Venin s’effondre au milieu des ronces. " + nomHeros() + " s’approche, seul. Derrière lui, Pique-Fesses s’avance et baisse la tête : « Je t’ai accusée à tort. Pardonne-moi. » La vipère le regarde longtemps. Puis elle siffle doucement, et partout dans la forêt, les ronces noires se fanent. Les animaux ensorcelés se réveillent, perdus mais libres. Cette nuit-là, pour la première fois depuis vingt hivers, Mamie Venin dort près du Lac. Fin de la campagne, bravo, chef !"; }, // nom choisi par le joueur
  defaite: 'Les ronces ont gagné. La campagne s’arrête ici… pour cette fois.',
  // 21/12/2026 : le dernier choix de la campagne
  choixFin: () => proposerChoix('Mamie Venin est à ta merci', 'Elle est à terre. Pique-Fesses attend ta décision. Ce choix change la fin de l’histoire.', [
    { id: 'pardon', icone: '🕊️', nom: 'Lui pardonner', texte: 'Pique-Fesses reconnaît son erreur. Les ronces se fanent et Mamie Venin revient près du Lac.', couleur: '#7ee0a1', rarete: 'pardon' },
    { id: 'fermete', icone: '🛡️', nom: 'L’exiler pour toujours', texte: 'Elle est bannie au-delà des marais. La forêt guérit, mais le Lac reste sur ses gardes.', couleur: '#ff8a3d', rarete: 'fermeté' }
  ], id => { etat.mission.fin6 = id; etat.mission.choixFait = 'ok'; }),
  cible: () => { const m = etat.mission; if (m.etape === 0) return m.coeurs.map(trouver).filter(Boolean); const b = trouver(m.boss); return b ? [b] : null; },
  maj: dt => {
    const m = etat.mission; m.temps += dt;
    const e = trouver(m.boss);
    if (e) {
      majFuiteMamie(m, e, dt);
    }
    if (m.temps >= m.prochaine && e) { // sorties des ensorcelés
      const vague = (m.sorties || 0) + 1; // numéro de cette vague
      const compo = groupeVague6(vague), texte = compoVague6();
      lancerGroupe(compo, CF_6.sortie.x, CF_6.sortie.y, true, retraitVague6(vague)); m.sorties = (m.sorties || 0) + 1;
      m.prochaine += tVague(CF_6.intervalle) + (CF_6.ecartPlus[vague + 1] || 0); son('cor'); signaler(`Vague ${vague} : ${texte} sortent des ronces !`);
    }
  },
  etapes: [
    { texte: 'Brise les 3 cœurs de ronces', progres: () => `${3 - coeursVivants()} / 3`,
      aide: () => `${annonceVague6()} À la moitié de sa vie, Mamie Venin s’enfuit se soigner auprès d’un cœur : sans cœur, plus de soin. Tuée, elle renaît tant qu’il reste 2 cœurs ; au dernier, elle reste à terre jusqu’à ce que tu le détruises. Miel-de-Guerre, le Glouton Boulimique et Pique-Fesses se battent avec toi : sélectionne-les comme tes autres animaux.`,
      fini: () => coeursVivants() === 0 },
    { texte: 'Affronte Mamie Venin (elle sera libérée)', progres: () => pvBoss(etat.mission.boss),
      aide: () => `${annonceVague6()} Sa morsure empoisonne. Sans cœur de ronces, elle ne peut plus se soigner : concentre les coups sur elle. À la moitié de sa vie, elle appelle 5 ensorcelés. À 0 PV, elle ne meurt pas : elle lève la malédiction.`,
      debut: () => { const e = trouver(etat.mission.boss); if (e) e.vague = true; dire('Mamie Venin', 'Vous m’avez tout pris. Venez donc !'); },
      fini: () => !bossVivant(etat.mission.boss) }
  ]
};
function preparerMission6() {
  etat.mission = { numero: 6, etape: 0, demarre: false, temps: 0, prochaine: tVague(CF_6.premiere), coeurs: [], boss: null };
  etat.cristaux = { bleu: 400, rouge: 0 }; // bois de départ (−50 % le 20/12/2026)
  etat.batiments.push(creerBatiment('bleu', 'qg', 490, 1580), creerBatiment('bleu', 'caserne', 680, 1640), creerBatiment('bleu', 'usine', 880, 1580),
    creerBatiment('bleu', 'habitat', 780, 1440), creerBatiment('bleu', 'habitat', 490, 1685), creerBatiment('bleu', 'forge', 620, 1440));
  construireGrille();
  departLac(6);
  for (const [t, x, y] of [['soldat', 760, 1300], ['soldat', 800, 1300], ['tireur', 760, 1260], ['tireur', 810, 1260], ['tireur', 860, 1260]]) etat.unites.push(creerUnite('bleu', t, x, y));
  for (const [cle, x, y] of [['grondebois', 940, 1300], ['machefer', 1000, 1260]]) { const a = creerBoss('bleu', cle, x, y); a.libere = true; etat.unites.push(a); } // les boss libérés se battent avec toi
  etat.unites.push(creerBoss('bleu', 'piqueCendre', 880, 1340)); // Pique-Fesses vient aussi : il veut demander pardon à Mamie Venin
  for (const p of COEURS_6) { const c = creerBoss('rouge', 'coeurRonce', p.x, p.y); etat.unites.push(c); etat.mission.coeurs.push(c.id); }
  lancerGroupe({ soldat: 4, tireur: 3, tank: 2, ratel: 1 }, 1700, 400, false);
  const b = creerBoss('rouge', 'ecailleNoire', REPAIRE_6.x, REPAIRE_6.y); etat.unites.push(b); etat.mission.boss = b.id;
}
