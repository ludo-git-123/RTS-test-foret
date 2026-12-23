// =====================================================================
// MENU, BRIEFING ET PAUSE
// =====================================================================
let enPause = true, difficulteChoisie = 'moyen', carteChoisie = 'clairiere';
function majChoixDifficulte() {
  document.querySelectorAll('[data-diff]').forEach(b => b.setAttribute('aria-pressed', b.dataset.diff === difficulteChoisie));
  for (const id of ['desc-diff', 'coop-desc-diff']) { const e = document.getElementById(id); if (e) e.textContent = CONFIG.difficultes[difficulteChoisie].desc; }
}
const MINIATURES = {};
function miniatureCarte(cle, format = '1v1') { // petite image de la carte (sol, étangs, rochers, bosquets et bases), dessinée une fois
  const cache = cle + '|' + format;
  if (MINIATURES[cache]) return MINIATURES[cache];
  const C = CARTES[cle], A = AMBIANCES[cle] || AMBIANCES.clairiere, k = 0.05, c = document.createElement('canvas'); c.width = Math.round(L * k); c.height = Math.round(H * k);
  const g = c.getContext('2d'); g.fillStyle = A.herbe; g.fillRect(0, 0, c.width, c.height);
  for (const t of (A.taches.couleurs.length ? [A.taches.couleurs[0]] : [])) { g.fillStyle = t; for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(((i * 977) % L) * k, ((i * 631) % H) * k, 18, 9, i, 0, 7); g.fill(); } }
  for (const o of C.obstacles) { g.beginPath(); g.arc(o.x * k, o.y * k, Math.max(2, o.r * k), 0, 7); g.fillStyle = o.etang ? A.eau : A.roche[0]; g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.stroke(); }
  g.fillStyle = '#e8c35a'; for (const [x, y] of C.gisements) g.fillRect(x * k - 1.5, y * k - 1.5, 3, 3);
  const base = (x, y, col) => { g.fillStyle = col; g.fillRect(x * k - 5, y * k - 5, 10, 10); g.strokeStyle = '#fff'; g.lineWidth = 1; g.strokeRect(x * k - 5, y * k - 5, 10, 10); };
  const M = CONFIG.multi, F = M.formats[format] || M.formats['1v1'], col = { bleu: '#4f7fc4', rouge: '#c0463c', vert: '#4d9a4e' };
  F.equipes.forEach((sites, ti) => sites.forEach(site => base(M.sites[site][0], M.sites[site][1], col[M.camps[ti]]))); // une base par joueur ou bot, à la couleur de son équipe
  return (MINIATURES[cache] = c.toDataURL());
}
function majChoixCarte() { // choix de la carte d'escarmouche (solo et multijoueur : les bases dessinées suivent le format choisi)
  for (const id of ['choix-carte', 'coop-choix-carte', 'creatif-choix-carte']) { const c = document.getElementById(id), fmt = id === 'coop-choix-carte' && typeof MULTI !== 'undefined' ? MULTI.format : '1v1'; if (c) c.innerHTML = Object.entries(CARTES).filter(([, C]) => C.escarmouche).map(([k, C]) => `<button type="button" data-carte="${k}" aria-pressed="${k === carteChoisie}"><img src="${miniatureCarte(k, fmt)}" alt=""><span>${C.nom}</span></button>`).join(''); }
  for (const id of ['desc-carte', 'coop-desc-carte', 'creatif-desc-carte']) { const e = document.getElementById(id); if (e) e.textContent = CARTES[carteChoisie].resume || ''; }
}
document.addEventListener('click', e => { const b = e.target.closest('[data-carte]'); if (b && CARTES[b.dataset.carte]) { carteChoisie = b.dataset.carte; majChoixCarte(); } });
// Fond du menu principal : petite forêt au crépuscule (dessinée une seule fois, puis gardée en image)
function fondForet() {
  const W = 1600, H = 900, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  let graine = 7; const h = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
  let ciel = g.createLinearGradient(0, 0, 0, H); ciel.addColorStop(0, '#0c1414'); ciel.addColorStop(.45, '#22302a'); ciel.addColorStop(.7, '#6a5a3a'); ciel.addColorStop(1, '#1a160e');
  g.fillStyle = ciel; g.fillRect(0, 0, W, H);
  const lune = g.createRadialGradient(1180, 210, 10, 1180, 210, 260); lune.addColorStop(0, 'rgba(255,236,190,.55)'); lune.addColorStop(.15, 'rgba(255,220,160,.18)'); lune.addColorStop(1, 'rgba(255,220,160,0)');
  g.fillStyle = lune; g.fillRect(0, 0, W, H); g.fillStyle = '#f3e6c4'; g.beginPath(); g.arc(1180, 210, 38, 0, 7); g.fill();
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,245,220,${.2 + h() * .5})`; g.fillRect(h() * W, h() * H * .35, 1.5, 1.5); } // étoiles
  const sapin = (x, base, haut, coul) => { const l = haut * .36; g.fillStyle = coul; g.beginPath(); g.moveTo(x, base - haut);
    for (let k = 1; k <= 5; k++) { const y = base - haut + haut * k / 5, w = l * k / 5 + 4; g.lineTo(x + w, y); g.lineTo(x + w * .45, y - haut * .05); }
    for (let k = 5; k >= 1; k--) { const y = base - haut + haut * k / 5, w = l * k / 5 + 4; g.lineTo(x - w * .45, y - haut * .05); g.lineTo(x - w, y); }
    g.closePath(); g.fill(); g.fillRect(x - 3, base - 4, 6, 10); };
  const rangee = (base, hMin, hMax, coul, pas, brume) => {
    for (let x = -40; x < W + 40; x += pas * (.6 + h() * .8)) sapin(x, base + h() * 30, hMin + h() * (hMax - hMin), coul);
    g.fillStyle = coul; g.fillRect(0, base + 20, W, H - base);
    if (brume) { const b = g.createLinearGradient(0, base - 60, 0, base + 40); b.addColorStop(0, 'rgba(160,170,150,0)'); b.addColorStop(1, `rgba(160,170,150,${brume})`); g.fillStyle = b; g.fillRect(0, base - 60, W, 100); }
  };
  rangee(560, 120, 220, '#2b3a33', 40, .18);
  rangee(660, 180, 320, '#1a261d', 55, .14);
  rangee(800, 280, 480, '#0b110b', 80, 0);
  for (let i = 0; i < 24; i++) { const x = h() * W, y = 560 + h() * 300, r = 1 + h() * 1.2; const l = g.createRadialGradient(x, y, 0, x, y, r * 6); l.addColorStop(0, 'rgba(230,240,140,.9)'); l.addColorStop(1, 'rgba(230,240,140,0)'); g.fillStyle = l; g.beginPath(); g.arc(x, y, r * 6, 0, 7); g.fill(); } // lucioles
  const v = g.createRadialGradient(W / 2, H * .45, H * .3, W / 2, H * .45, H); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  return c.toDataURL('image/jpeg', .85);
}
try { document.documentElement.style.setProperty('--fond-menu', `url(${fondForet()})`); } catch (e) {}
const partieEnCours = () => !!(etat && etat.lancee && !etat.fin);
function ecranMenu(nom) { // menu principal (4 tuiles), menu de la partie (pause), ou un seul écran avec un bouton Retour
  if (nom === 'accueil' && partieEnCours()) nom = 'pause'; // en pleine partie, « Retour » ramène au menu de la partie
  document.body.classList.toggle('accueil', !partieEnCours());
  document.getElementById('menu-accueil').hidden = nom !== 'accueil';
  document.getElementById('menu-pause').hidden = nom !== 'pause'; document.getElementById('btn-rejouer-menu').hidden = COOP.actif;
  const rp = document.getElementById('retour-parametres'); if (rp) rp.dataset.aller = COOP.salon && !COOP.actif ? 'coop-menu' : 'accueil'; // paramètres ouverts depuis le menu coop : retour au menu coop
  for (const e of document.querySelectorAll('#menu [data-ecran]')) e.hidden = e.dataset.ecran !== nom;
  const boite = document.querySelector('#menu .boite'); if (boite) boite.scrollTop = 0;
}
document.getElementById('menu').addEventListener('click', ev => { const b = ev.target.closest('[data-aller]'); if (b) ecranMenu(b.dataset.aller); });
function ouvrirMenu() {
  ecranMenu('accueil');
  enPause = true; touches.clear(); majListeMissions(); majPanneauHeros();
  document.getElementById('fin').classList.remove('on');
  document.getElementById('briefing').classList.remove('on');
  document.getElementById('menu').classList.add('on');
}
function fermerMenu() { document.getElementById('menu').classList.remove('on'); enPause = false; }
function bandeauCreatif(on) { document.body.classList.toggle('creatif', !!on); // en mode créatif : pas de panneau de partie ni de barre d'actions (ils chevauchaient le bouton Retour)
  for (const id of ['bandeau-creatif', 'btn-creatif-retour', 'btn-creatif-brouillard', 'btn-creatif-animal']) document.getElementById(id).classList.toggle('on', !!on); }
// Mode créatif : bouton pour activer ou non le brouillard de guerre (réglage gardé dans les préférences)
function majBoutonBrouillard() { const b = document.getElementById('btn-creatif-brouillard'); b.textContent = 'Brouillard de guerre : ' + (etat.creatifBrouillard ? 'oui' : 'non'); b.setAttribute('aria-pressed', !!etat.creatifBrouillard); }
document.getElementById('btn-creatif-brouillard').addEventListener('click', () => {
  etat.creatifBrouillard = !etat.creatifBrouillard; PREFS.creatifBrouillard = etat.creatifBrouillard; sauverPrefs();
  if (etat.creatifBrouillard) etat.explore.fill(0); // on repart d'une carte inconnue, comme au début d'une vraie partie
  majBrouillard(); majBoutonBrouillard();
});
// Mode créatif : toutes les unités sont retirées, il reste un seul animal (faucon ou loup, au choix) que Ludo dirige au clic droit
function creatifAnimal(type, x, y) {
  const f = creerUnite('bleu', type, x, y); f.dir = 1; etat.unites = [f]; etat.creatifType = type; etat.creatifCible = null;
  const b = document.getElementById('btn-creatif-animal'); if (b) b.textContent = 'Animal : ' + CONFIG.unites[type].nom.toLowerCase();
  return f;
}
function creatifFaucons() {
  const q = etat.batiments.find(b => b.camp === 'bleu' && b.type === 'qg'); if (!q) return;
  const f = creatifAnimal('faucon', q.x, q.y - 120); centrerCamera(f.x, f.y);
}
document.getElementById('btn-creatif-animal').addEventListener('click', () => { const f = etat.unites[0]; if (f) creatifAnimal(f.type === 'faucon' ? 'loup' : 'faucon', f.x, f.y); });
// Fait avancer l'animal vers le point cliqué (la partie étant figée, c'est la seule chose qui bouge) ; le loup suit les chemins et ralentit sur les collines
function majFauconCreatif(dt) {
  etat.temps += dt; // les ailes battent
  const f = etat.unites[0]; if (!f) return; const c = etat.creatifCible;
  if (!c || !f.chemin.length) { f.chemin = []; return; }
  const p = f.chemin[0], dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy), pas = CONFIG.unites[f.type].vitesse * dt * facteurZone(f);
  if (Math.abs(dx) > 1) f.dir = Math.sign(dx);
  const T = CONFIG.unites[f.type];
  if (d <= pas) { f.x = p.x; f.y = p.y; f.chemin.shift(); if (!f.chemin.length) etat.creatifCible = null; }
  else { f.x += dx / d * pas; f.y += dy / d * pas; f.anim += pas * Math.PI * 2 / (T.rayon * (CONFIG.mouvement.foulee[f.type] || CONFIG.mouvement.foulee.defaut)); }
  if (!T.vole) { // le loup ne traverse ni lacs, ni rochers, ni bosquets, ni bords de plateau (même repoussement qu'en vraie partie)
    for (const o of OBSTACLES) pousserCercle(f, o.x, o.y, o.r + T.rayon);
    for (const o of MURETS) pousserCercle(f, o.x, o.y, o.r + T.rayon);
    for (const n of etat.noeuds) pousserCercle(f, n.x, n.y, CONFIG.noeudRayon + T.rayon);
    for (const b of etat.batiments) { const h = tailleBat(b) + T.rayon; if (Math.abs(f.x - b.x) < h && Math.abs(f.y - b.y) < h) { const ex = h - Math.abs(f.x - b.x), ey = h - Math.abs(f.y - b.y); if (ex < ey) f.x += Math.sign(f.x - b.x || 1) * ex; else f.y += Math.sign(f.y - b.y || 1) * ey; } }
  }
}
function quitterCreatif() { quitterPartie(); ecranMenu('creatif'); } // retour du survol vers l'écran du mode créatif
document.getElementById('btn-creatif-retour').addEventListener('click', quitterCreatif);
document.getElementById('coop-quitter').addEventListener('click', quitterPartie);
function retourMenu() { // Échap dans un menu : un cran en arrière (écran précédent, ou reprendre la partie depuis le menu de la partie)
  const sec = document.querySelector('#menu section[data-ecran]:not([hidden])'), r = sec && sec.querySelector('.retour');
  if (r) r.click(); else if (partieEnCours() && !document.getElementById('menu-pause').hidden) fermerMenu();
}
function quitterPartie() {
  paroles = []; { const p = document.getElementById('parole'); if (p) p.classList.remove('on'); const bb = document.getElementById('barre-boss'); if (bb) bb.classList.remove('on'); } // on coupe les paroles et la barre du boss
  bandeauCreatif(false); // retour au menu principal : la partie en cours est abandonnée
  if (COOP.actif || COOP.salle || COOP.salon) { const sl = COOP.salle; COOP.attente = false; COOP.salon = false; COOP.invites = []; COOP.persp = null; COOP.inv = null; COOP.campMoi = 'bleu'; COOP.moi = 1; COOP.actif = false; COOP.partenaire = false; COOP.role = null; COOP.salle = null; if (sl) sl.leave().catch(() => {}); }
  if (etat) { etat.lancee = false; etat.fin = null; }
  document.getElementById('fin').classList.remove('on'); document.getElementById('briefing').classList.remove('on'); document.getElementById('augments').classList.remove('on');
  ouvrirMenu();
}
function lancer(mode) {
  document.body.classList.remove('accueil');
  nouvellePartie(mode); placerTresors(); etat.lancee = true;
  if (mode.creatif) { etat.creatif = true; etat.creatifBrouillard = !!PREFS.creatifBrouillard; if (etat.creatifBrouillard) etat.explore.fill(0); majBoutonBrouillard(); for (const u of etat.unites) { u.saut = 0; u.sautDe = null; } creatifFaucons(); } // mode créatif : tout est figé, le héros est déjà posé
  bandeauCreatif(mode.creatif);
  majBrouillard(); prechaufferSprites();
  document.getElementById('menu').classList.remove('on');
  if (mode.creatif) { enPause = false; basculerPause(false); return; } // pas de briefing : on survole
  if (mode.type === 'campagne') { // briefing avant la mission
    const M = mission();
    document.getElementById('brief-chap').textContent = `Chapitre ${M.numero}` + (M.genre ? ` · ${M.genre}` : '');
    document.getElementById('brief-titre').textContent = M.titre;
    document.getElementById('brief-texte').textContent = M.briefing;
    let fiche = `Carte : ${CARTES[M.carte].nom}.`;
    if (CONFIG.campagne.rpg.actif) { // campagne RPG : rappel du héros et de son plafond d'améliorations
      const dep = Object.keys(CONFIG.campagne.rpg.stats).reduce((x, k) => x + niveauStat(k), 0), pl = plafondHeros(M.numero);
      fiche += ` Tu pars avec ${nomHeros()} ton écureuil et tes castors : à toi de bâtir ton armée.` + (dep > pl ? ` Dans cette mission, ${nomHeros()} utilise ${pl} de ses ${dep} points d'amélioration (ses meilleures statistiques sont un peu réduites).` : '');
    }
    document.getElementById('brief-fiche').textContent = fiche;
    { const cv = document.getElementById('brief-portrait'), qui = MEDAILLON_MISSION[M.numero]; // médaillon du personnage de la mission
      cv.style.display = qui ? '' : 'none'; if (qui) medaillon(cv.getContext('2d'), qui, cv.width, 0); }
    document.getElementById('brief-objectifs').innerHTML = M.etapes.map(e => `<li>${e.texte}</li>`).join('');
    document.getElementById('briefing').classList.add('on');
    enPause = true;
  } else enPause = false;
}
document.querySelectorAll('[data-diff]').forEach(b => b.addEventListener('click', () => { difficulteChoisie = b.dataset.diff; majChoixDifficulte(); }));
document.getElementById('btn-escarmouche').addEventListener('click', () => lancer({ type: 'escarmouche', difficulte: difficulteChoisie, carte: carteChoisie }));
document.getElementById('btn-creatif-escarmouche').addEventListener('click', () => lancer({ type: 'escarmouche', difficulte: difficulteChoisie, carte: carteChoisie, creatif: true }));
document.getElementById('creatif-missions').addEventListener('click', e => { const b = e.target.closest('[data-creatif-mission]'); if (b) lancer({ type: 'campagne', mission: +b.dataset.creatifMission, creatif: true }); });
document.getElementById('missions').addEventListener('click', e => { const b = e.target.closest('[data-mission]'); if (b && !b.disabled && +b.dataset.mission <= Math.max(0, ...missionsTerminees()) + 1) lancer({ type: 'campagne', mission: +b.dataset.mission }); });
document.getElementById('btn-suivante').addEventListener('click', () => lancer({ type: 'campagne', mission: etat.mission.numero + 1 }));
const MEDAILLON_MISSION = { 1: 'pique', 2: 'grondebois', 3: 'pique', 4: 'machefer', 5: 'gueule', 6: 'ecaille' }; // personnage mis en avant pour chaque chapitre
function majListeMissions() { // boutons de la campagne, avec les missions déjà gagnées
  const faites = missionsTerminees();
  const prochaine = Math.max(0, ...faites) + 1; // missions dans l'ordre : on ne peut jouer que les missions déjà gagnées et la suivante
  const html = attr => MISSIONS.map(M => { const ferme = M.numero > prochaine; return `<button type="button" class="${faites.includes(M.numero) ? 'secondaire' : 'principal'}" ${attr}="${M.numero}" ${ferme ? 'disabled' : ''}>${ferme ? '🔒 ' : ''}Mission ${M.numero} · ${M.titre}${faites.includes(M.numero) ? ' ✓' : ''}</button>`; }).join('');
  document.getElementById('missions').innerHTML = MISSIONS.map(M => { const ferme = M.numero > prochaine, fait = faites.includes(M.numero); // cartes de chapitre : médaillon, titre, état
    return `<button type="button" class="chapitre${ferme ? ' ferme' : fait ? ' fait' : ' nouveau'}" data-mission="${M.numero}" ${ferme ? 'disabled' : ''}><canvas width="112" height="112" data-med="${MEDAILLON_MISSION[M.numero]}" aria-hidden="true"></canvas><span><small>Chapitre ${M.numero}${M.genre ? ' · ' + M.genre : ''}</small><b>${M.titre}</b></span><em>${ferme ? 'Verrouillé' : fait ? 'Terminé ✓' : 'À jouer'}</em></button>`; }).join('');
  const dessine = () => document.querySelectorAll('#missions canvas[data-med]').forEach(cv => medaillon(cv.getContext('2d'), cv.dataset.med, cv.width, 0));
  if (typeof medaillon === 'function' && typeof dessinerCreature === 'function') dessine(); else setTimeout(() => { if (typeof medaillon === 'function') dessine(); }, 300); // au tout premier affichage, les dessins ne sont pas encore chargés
  document.getElementById('creatif-missions').innerHTML = MISSIONS.map(M => `<button type="button" class="principal" data-creatif-mission="${M.numero}">Mission ${M.numero} · ${M.titre}</button>`).join(''); // survol : toutes les missions, sans verrou
  const cm = document.getElementById('coop-missions'); if (cm) cm.innerHTML = html('data-coop-mission');
}
function panneauHeros(avecNom, titre) { // le ratel et ses améliorations (écran Campagne et fin de mission)
  const R = CONFIG.campagne.rpg, libres = pointsHerosLibres(), esc = t => t.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  return `<h3>${esc(titre || nomHeros() + ', ton écureuil')}<span class="points">${libres} point${libres > 1 ? 's' : ''}</span></h3>`
    + (avecNom ? `<label>Nom <input class="nom-heros" maxlength="20" autocomplete="off" placeholder="${esc(CONFIG.heros.nom)}" value="${esc(herosRPG.nom || '')}"></label>` : '')
    + Object.entries(R.stats).map(([k, S]) => { const n = niveauStat(k); return `<div class="stat" title="${esc(S.texte)} par niveau"><b>${S.nom}</b><span class="val">${valeurStat(k, n)}</span><span class="pips" aria-label="niveau ${n} sur ${R.niveauMax}">${'◆'.repeat(n)}${'◇'.repeat(R.niveauMax - n)}</span><button type="button" data-moins="${k}" aria-label="Retirer un point de ${S.nom}" ${n > 0 ? '' : 'disabled'}>−</button><button type="button" data-stat="${k}" aria-label="Améliorer ${S.nom}" ${libres > 0 && n < R.niveauMax ? '' : 'disabled'}>+</button></div>`; }).join('')
    + `<div class="bas"><span${R.plafond ? ` title="Mission N : ${R.pointsParMission > 1 ? R.pointsParMission + ' × ' : ''}(N − 1) points utilisés au maximum"` : ''}>${R.pointsParMission} point${R.pointsParMission > 1 ? 's' : ''} par mission gagnée</span><button type="button" data-reset-heros>Réinitialiser</button></div>`;
}
function valeurStat(k, n) { // valeur actuelle, puis le bonus des points : « 696 PV +20 % » (le gain par point est dans l'infobulle)
  const S = CONFIG.campagne.rpg.stats[k], T = CONFIG.unites.heros, bonus = n ? ` <em>+${k === 'portee' ? n * S.par : Math.round(n * S.par * 100) + ' %'}</em>` : '';
  if (k === 'vie') return `${Math.round(T.pv * (1 + n * S.par))} PV${bonus}`;
  if (k === 'force') return `${String(+(T.degats * (1 + n * S.par)).toFixed(1)).replace('.', ',')} dégâts${bonus}`;
  if (k === 'regen') { const t = v => String(+(v * 100).toFixed(1)).replace('.', ','); return `${t(CONFIG.heros.regen + n * S.par)} % PV/s${n ? ` <em>+${t(n * S.par)} %</em>` : ''}`; }
  return `${T.portee + n * S.par} de portée${bonus}`;
}
function ajusterHeros() { // plus de points dépensés que gagnés (ex. réglage changé) : on retire aux stats les plus hautes
  if (!progressionLue) return; // attendre la sauvegarde du compte avant de toucher à quoi que ce soit
  let trop = -pointsHerosLibres(); if (trop <= 0) return;
  const K = Object.keys(CONFIG.campagne.rpg.stats);
  while (trop-- > 0) { const k = K.reduce((a, b) => niveauStat(b) > niveauStat(a) ? b : a); herosRPG.stats[k] = niveauStat(k) - 1; }
  sauverHeros();
}
function majPanneauHeros() {
  ajusterHeros();
  const p = document.getElementById('heros-rpg'); if (p) { p.hidden = !CONFIG.campagne.rpg.actif; if (!p.contains(document.activeElement) || !document.activeElement.classList.contains('nom-heros')) p.innerHTML = panneauHeros(true); }
  const f = document.getElementById('fin-heros'); if (f && !f.hidden) f.innerHTML = panneauHeros(false, `${nomHeros()} progresse !`);
}
for (const id of ['heros-rpg', 'fin-heros']) {
  const el = document.getElementById(id);
  el.addEventListener('click', ev => {
    const b = ev.target.closest('[data-stat]');
    if (b && pointsHerosLibres() > 0 && niveauStat(b.dataset.stat) < CONFIG.campagne.rpg.niveauMax) { herosRPG.stats[b.dataset.stat] = niveauStat(b.dataset.stat) + 1; sauverHeros(); majPanneauHeros(); }
    const m = ev.target.closest('[data-moins]');
    if (m && niveauStat(m.dataset.moins) > 0) { herosRPG.stats[m.dataset.moins] = niveauStat(m.dataset.moins) - 1; sauverHeros(); majPanneauHeros(); }
    if (ev.target.closest('[data-reset-heros]')) { herosRPG.stats = {}; sauverHeros(); majPanneauHeros(); }
  });
  el.addEventListener('input', ev => { if (ev.target.classList.contains('nom-heros')) { herosRPG.nom = ev.target.value.slice(0, 20); sauverHeros(); } });
}
majPanneauHeros();
document.getElementById('btn-reprendre').addEventListener('click', fermerMenu);
document.getElementById('btn-commencer').addEventListener('click', () => { document.getElementById('briefing').classList.remove('on'); proposerAugments(); });
// Au début de chaque mission de campagne : 3 augmentations au hasard, on en choisit une (CONFIG.augments, missions.js)
function proposerAugments(relance) {
  if (!etat.mission || estInvite() || etat.augment) { enPause = false; return; }
  if (!relance) etat.relanceFaite = false;
  const cles = augmentsProposes(); if (!cles.length) { enPause = false; return; }
  document.getElementById('augments-relance').hidden = !!etat.relanceFaite;
  document.getElementById('augments-liste').innerHTML = cles.map(k => { const A = CONFIG.augments[k]; return `<button type="button" class="augment r-${A.rarete.replace('é', 'e')}" data-augment="${k}" style="--c:${A.couleur};--i:${cles.indexOf(k)}"><em>${A.rarete}</em><i>${A.icone}</i><b>${A.nom}</b><span>${A.texte}</span></button>`; }).join('');
  document.getElementById('augments').classList.add('on'); enPause = true;
}
document.getElementById('augments-relance').addEventListener('click', () => { etat.relanceFaite = true; proposerAugments(true); });
// Bouton du pouvoir de l'augmentation (orage, charge, crue, cor, vipère)
const btnPouvoir = document.getElementById('pouvoir-aug');
btnPouvoir.addEventListener('click', e => { e.stopPropagation(); lancerPouvoir(); });
btnPouvoir.addEventListener('pointerdown', e => e.stopPropagation());
setInterval(() => {
  const A = etat && etat.mission && !etat.fin && etat.augment && CONFIG.augments[etat.augment];
  if (!A || !A.pouvoir) { btnPouvoir.hidden = true; return; }
  btnPouvoir.hidden = false; const cd = Math.ceil(etat.pouvoirCd || 0);
  btnPouvoir.className = (cd > 0 ? 'attend' : 'pret') + (ciblage ? ' vise' : '');
  btnPouvoir.style.setProperty('--c', A.couleur);
  btnPouvoir.innerHTML = `<i>${A.icone}</i><b>${ciblage ? 'Touche la carte' : cd > 0 ? cd + ' s' : A.nom}</b>`;
}, 200);
// Choix d'histoire (mission 2/4/6) : mêmes cartes que les augmentations ; cb(id) quand le joueur a choisi
let choixCb = null;
function proposerChoix(titre, texte, options, cb) {
  choixCb = cb; enPause = true;
  document.getElementById('augments-titre').textContent = titre; document.getElementById('augments-texte').textContent = texte; document.getElementById('augments-relance').hidden = true;
  document.getElementById('augments-liste').innerHTML = options.map((o, i) => `<button type="button" class="augment r-commune" data-choix="${o.id}" style="--c:${o.couleur};--i:${i}"><em>${o.rarete}</em><i>${o.icone}</i><b>${o.nom}</b><span>${o.texte}</span></button>`).join('');
  document.getElementById('augments').classList.add('on');
}
document.getElementById('augments-liste').addEventListener('click', e => {
  const c = e.target.closest('[data-choix]');
  if (c && choixCb) { const cb = choixCb; choixCb = null; c.classList.add('choisie'); document.getElementById('augments-liste').classList.add('fini'); setTimeout(() => { document.getElementById('augments').classList.remove('on'); document.getElementById('augments-liste').classList.remove('fini'); document.getElementById('augments-titre').textContent = 'Choisis une augmentation'; document.getElementById('augments-texte').textContent = 'Elle dure jusqu’à la fin de cette mission.'; enPause = false; cb(c.dataset.choix); }, 650); return; }
  const b = e.target.closest('[data-augment]'); if (!b) return;
  const A = CONFIG.augments[b.dataset.augment];
  b.classList.add('choisie'); document.getElementById('augments-liste').classList.add('fini');
  setTimeout(() => { document.getElementById('augments').classList.remove('on'); document.getElementById('augments-liste').classList.remove('fini'); enPause = false; appliquerAugment(b.dataset.augment); flashAugment(A); }, 650);
});
document.getElementById('rejouer').addEventListener('click', () => lancer(etat.mode));
// Rejouer pendant la pause (bandeau de pause et menu de la partie) : deux clics, pour ne pas perdre la partie par erreur
for (const b of ['btn-rejouer-pause', 'btn-rejouer-menu'].map(id => document.getElementById(id))) {
  let minuterie = 0; const calme = () => { clearTimeout(minuterie); b.classList.remove('sur'); b.textContent = 'Rejouer'; };
  b.addEventListener('click', () => {
    if (!b.classList.contains('sur')) { b.classList.add('sur'); b.textContent = 'Tout recommencer ?'; minuterie = setTimeout(calme, 3000); return; }
    calme(); b.blur(); paroles = [];
    for (const id of ['parole', 'barre-boss', 'augments', 'dialogue']) { const e = document.getElementById(id); if (e) e.classList.remove('on'); }
    lancer(etat.mode);
  });
}
// Détails de la mission : repliés ou non, au choix du joueur (gardé dans les préférences) ; sans choix, ouverts seulement au tutoriel
document.querySelector('#details-mission summary').addEventListener('click', ev => { ev.preventDefault(); PREFS.detailsMission = !document.getElementById('details-mission').open; sauverPrefs(); majDetails(); });
function majDetails() {
  const d = document.getElementById('details-mission'), M = mission(), o = M ? PREFS.detailsMission ?? M.numero === 1 : true;
  d.classList.toggle('fixe', !M); if (d.open !== o) d.open = o;
}
document.getElementById('btn-fin-menu').addEventListener('click', quitterPartie);
document.getElementById('btn-quitter').addEventListener('click', quitterPartie);
majChoixDifficulte(); majChoixCarte(); majListeMissions();

// =====================================================================
// 8. INTERFACE (HUD et panneau de sélection)
// =====================================================================
const $ = id => document.getElementById(id);
const panneau = $('panneau');
let signature = '';
const pluriel = (n, type) => `${n} ${n > 1 ? CONFIG.unites[type].pluriel : CONFIG.unites[type].nom.toLowerCase()}`;
const img = (cle, cls = '') => `<img src="${icone(cle)}" alt=""${cls ? ` class="${cls}"` : ''}>`;
const prix = n => `${img('bois', 'ico')}${n}`;
const fmt = v => String(v).replace('.', ',');
const carte = (label, valeur) => `<div><dt>${label}</dt><dd>${valeur}</dd></div>`;
function barreVieHTML(pv, max) {
  const r = Math.max(0, pv / max);
  return `<div class="vie"><i style="width:${r * 100}%;background:${r > .5 ? '#5ee08a' : r > .25 ? '#ffc24d' : '#ff4d5e'}"></i></div>`;
}

// --- Fiches de statistiques ---
// Minuteur : 125 → « 2:05 » (temps écoulé arrondi en dessous, compte à rebours au-dessus)
const mmss = (s, ecoule) => { s = Math.max(0, ecoule ? Math.floor(s) : Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function avantVague() { // secondes avant la prochaine vague de la mission, ou null
  const m = etat.mission; if (!m) return null;
  if (m.numero === 2) { const v = prochaineVague2(); return v ? tVague(v.t) - m.temps : null; }
  if (typeof m.prochaine !== 'number' || !isFinite(m.prochaine)) return null;
  return (m.numero === 5 || m.numero === 6) && !bossVivant(m.boss) ? null : m.prochaine - m.temps;
}
const numeroVague = () => { const m = etat.mission; return m && m.numero === 2 ? `${m.vague + 1} / ${VAGUES_2.length}` : m && m.numero === 6 ? `${(m.sorties || 0) + 1}` : m && m.numero === 4 ? `${m.embuscades.length + 1} / ${EMBUSCADES_4.length}` : ''; };
function etatUnite(u) {
  const t = u.tache;
  if (t) return { aller: 'Part couper du bois', recolte: 'Abat un arbre', retour: `Rapporte ${u.charge} bois`, construire: 'Bâtit', reparer: 'Répare' }[t.etat];
  if (u.ordres && u.ordres.length && !t) return `${trouver(u.poursuite) ? 'Attaque' : u.chemin.length ? 'En mouvement' : 'Au repos'} · ${u.ordres.length} ordre${u.ordres.length > 1 ? 's' : ''} en file`;
  if (trouver(u.poursuite)) return 'Attaque';
  if (u.chemin.length) return 'En mouvement';
  return 'Au repos';
}
function statsTypeUnite(T, bonus = 0) { // bonus : dégâts gagnés à la Forge
  const d = T.degats + bonus;
  return carte('Dégâts', bonus ? `${d} <small style="color:var(--or)">(+${bonus})</small>` : d) + carte('Cadence', fmt(T.cadence) + ' s')
    + carte('Portée', T.portee) + carte('Vitesse', T.vitesse) + carte('Vision', T.vision) + (T.cout ? carte('Coût', prix(T.cout)) : '');
}
function statsHeros(u) { // l'écureuil : ses vraies valeurs dans cette mission (points, augmentation, Forge, Rage), avec le bonus en or
  const T = CONFIG.unites.heros, f1 = v => fmt(+v.toFixed(1)), plus = v => v > .04 ? ` <small style="color:var(--or)">(+${f1(v)})</small>` : '';
  const d = (T.degats + bonusDegats(u.camp, u.type)) * (u.kDeg || 1), cad = T.cadence * (u.rage > 0 ? CONFIG.heros.rage.cadence : 1), po = T.portee + (u.bonusPortee || 0);
  return carte('Dégâts', f1(d) + plus(d - T.degats)) + carte('Cadence', fmt(cad) + ' s') + carte('Portée', po + plus(po - T.portee))
    + carte('Regen', f1((u.regen ?? CONFIG.heros.regen) * 100) + ' %/s') + carte('Vitesse', T.vitesse) + carte('Vision', T.vision);
}
function ficheUnite(u, ennemi) {
  const T = CONFIG.unites[u.type], titre = titreVeteran(u);
  const ligne = [u.chef ? bossDe(u).desc : u.type === 'heros' ? T.role : '', titre ? `<b style="color:var(--or)">${titre}</b>` : ''].filter(Boolean).join(' · '); // description : boss et écureuil seulement
  const nom = u.chef ? `${bossDe(u).nom}, ${bossDe(u).titre}` : `${u.nom ? u.nom + ' · ' : ''}${T.nom}`;
  return `<div class="titre${ennemi ? ' ennemi' : ''}"><div>${img((u.skin ? 'sk-' + u.skin + '-' : '') + (ennemi ? 'r-' : '') + u.type)}${ennemi ? 'Ennemi · ' : ''}${nom}</div><span>${etatUnite(u)}</span></div>
    ${ligne ? `<div class="astuce">${ligne}</div>` : ''}${barreVieHTML(u.pv, pvMax(u))}
    <dl class="stats">${carte('PV', `${Math.ceil(u.pv)}/${pvMax(u)}`)}${carte('Abattus', u.victimes || 0)}${u.type === 'heros' ? statsHeros(u) : statsTypeUnite(T, bonusDegats(u.camp, u.type))}</dl>`;
}
function ficheBatiment(b, ennemi) {
  const T = CONFIG.batiments[b.type];
  let s = carte('PV', `${Math.ceil(b.pv)} / ${T.pv}`) + carte('Vision', T.vision);
  if (T.degats) s += carte('Dégâts', T.degats) + carte('Cadence', fmt(T.cadence) + ' s') + carte('Portée', T.portee);
  if (T.population) s += carte('Population', '+' + T.population);
  s += carte('Coût', prix(T.cout));
  const sous = b.enChantier ? `En construction · ${Math.floor(b.construction / T.temps * 100)} %` : T.role;
  return `<div class="titre${ennemi ? ' ennemi' : ''}"><div>${img((ennemi ? 'r-' : '') + b.type)}${ennemi ? 'Ennemi · ' : ''}${T.nom}</div><span>${sous}</span></div>
    ${barreVieHTML(b.pv, T.pv)}<dl class="stats">${s}</dl>`;
}
function boutonsConstruction() {
  return `<div class="sous">Bâtir</div><div class="prod">${CONFIG.constructibles.map((t, i) => {
    const B = CONFIG.batiments[t];
    return `<button type="button" data-construire="${t}" class="${B.cout > etat.cristaux.bleu ? 'cher' : ''}">${img(t)}<span>${B.nom}</span><small>${prix(B.cout)}</small><kbd>${B.touche.toUpperCase()}</kbd></button>`;
  }).join('')}</div>`;
}

// Panneau de la Forge : une amélioration à la fois, chacune une seule fois
function boutonsForge(bat) {
  const R = bat.recherche;
  const visibles = Object.entries(CONFIG.ameliorations).filter(([cle, A]) => (!A.requiert || ameliore('bleu', A.requiert)) && !(ameliore('bleu', cle) && Object.values(CONFIG.ameliorations).some(B => B.requiert === cle))); // niveau 2 visible quand le niveau 1 est acquis
  return `<div class="sous">Améliorer</div><div class="prod">${visibles.map(([cle, A]) => {
    const acquis = ameliore('bleu', cle), ailleurs = !R && enRecherche('bleu', cle);
    const etatTxt = acquis ? '✓ Acquis' : R && R.cle === cle ? 'En cours…' : ailleurs ? 'Dans une autre forge' : prix(A.cout);
    const off = acquis || !!R || ailleurs;
    return `<button type="button" data-amelio="${cle}" title="${A.desc}" class="${!off && A.cout > etat.cristaux.bleu ? 'cher' : ''}"${off ? ' disabled style="opacity:.55"' : ''}>${img('am-' + cle)}<span>${A.nom}</span><small>${etatTxt}</small>${off ? '' : `<kbd>${A.touche.toUpperCase()}</kbd>`}</button>`;
  }).join('')}</div>
  ${R ? `<div class="file"><button type="button" data-annule-amelio="1" title="Annuler (remboursé)" aria-label="Annuler ${CONFIG.ameliorations[R.cle].nom}">${img('am-' + R.cle)}<i id="barre"></i></button></div>
  <div class="astuce">${CONFIG.ameliorations[R.cle].desc}</div>`
  : `<div class="astuce">Passe la souris sur une amélioration pour voir son effet. Elle sert à tout le clan, pour toujours.</div>`}`;
}

// Barre de vie du boss en haut de l'écran, quand un boss ennemi est visible (campagne)
function majBarreBoss() {
  let el = document.getElementById('barre-boss');
  const b = etat.lancee && etat.mode.type === 'campagne' && !etat.creatif ? etat.unites.find(u => u.chef && u.camp === 'rouge' && !u.fixe && u.pv > 0 && estVisible(u.x, u.y)) || etat.unites.find(u => u.chef && u.camp === 'rouge' && u.pv > 0 && estVisible(u.x, u.y)) : null;
  if (!b) { if (el) el.classList.remove('on'); return; }
  if (!el) { el = document.createElement('div'); el.id = 'barre-boss'; el.innerHTML = '<b></b><div class="jauge"><i></i></div>'; document.body.appendChild(el); }
  el.classList.add('on'); el.querySelector('b').textContent = bossDe(b).nom; el.querySelector('i').style.width = Math.max(0, Math.min(100, b.pv / pvMax(b) * 100)) + '%';
}
function majInterface(dt) {
  majBarreBoss();
  majCurseur(dt);
  $('cristaux').textContent = etat.cristaux.bleu;
  if (etat.mode.multi) { const k = 'j' + COOP.moi; $('pop').textContent = populationDe('bleu', k); $('popmax').textContent = popMaxDe('bleu', k); }
  else { $('pop').textContent = population('bleu'); $('popmax').textContent = popMax('bleu'); }
  $('nb-armee').textContent = etat.unites.filter(u => u.camp === 'bleu' && u.type !== 'ouvrier').length;
  $('nb-inactifs').textContent = etat.unites.filter(estInactif).length;
  const groupes = Object.keys(etat.groupes).map(Number).sort().map(n => [n, membresGroupe(n)]).filter(([, m]) => m);
  const sigG = groupes.map(([n, m]) => `${n}:${m.unites.length}:${m.bats.length}`).join();
  if (sigG !== signatureGroupes) {
    signatureGroupes = sigG;
    $('groupes').innerHTML = groupes.map(([n, m]) => `<button type="button" data-groupe="${n}" title="Groupe ${n} (touche ${n}, deux fois pour centrer)">${n} <b>${m.unites.length || (m.bats.length > 1 ? m.bats.length + ' ' : '') + CONFIG.batiments[m.bat.type].nom}</b></button>`).join('');
  }
  const ia = etat.ia, enVague = etat.unites.some(u => u.camp === 'rouge' && u.vague);
  const E = etat.mission && mission() && mission().etapes[etat.mission.etape];
  { // minuteur en haut à droite : temps de jeu, et prochaine vague quand son heure est connue
    const s = avantVague(), n = numeroVague(), v = s == null ? '' : `${n ? 'Vague ' + n : 'Prochaine vague'} dans ${mmss(s)}${etat.mission.numero === 6 ? ' · ' + compoVague6().split(' (')[0] : ''}`, el = $('min-vague');
    $('min-temps').textContent = mmss(etat.temps, true); if (el.textContent !== v) { el.textContent = v; el.hidden = !v; }
    $('minuteur').classList.toggle('proche', s != null && s <= 10);
  }
  majDetails();
  { const M = mission(), t = M ? `Mission ${M.numero} · ${M.titre}` : '', nm = $('nom-mission'); if (nm.textContent !== t) { nm.textContent = t; nm.hidden = !t; } } // nom de la mission, en petit en haut à gauche
  $('ia').classList.toggle('objectif', !!E);
  if (E) { // campagne : objectif en cours
    $('ia').textContent = `Objectif ${etat.mission.etape + 1}/${mission().etapes.length} : ${E.texte}${E.progres ? ' (' + E.progres() + ')' : ''}${etat.augment ? ' · ' + CONFIG.augments[etat.augment].icone + ' ' + CONFIG.augments[etat.augment].nom : ''}`;
    $('aide-objectif').textContent = (typeof E.aide === 'function' ? E.aide() : E.aide) || '';
  } else {
    $('aide-objectif').textContent = etat.mode.type === 'escarmouche' && !etat.mode.multi ? `Bot : ${CONFIG.difficultes[etat.mode.difficulte].nom}` : '';
    $('ia').textContent = etat.mode.multi ? `${(CONFIG.multi.formats[etat.mode.multi.format] || {}).nom || 'Multijoueur'}${etat.bots && etat.bots.length ? ' · Bots : ' + CONFIG.difficultes[etat.mode.difficulte].nom : ''}`
      : enVague ? "Le clan des Ronces attaque !"
      : ia.chrono > 0 ? `Le clan des Ronces attaquera dans ${Math.ceil(ia.chrono)} s`
      : `Le clan des Ronces prépare une attaque`;
  }
  if (flashT > 0 && (flashT -= dt) <= 0) flashEl.classList.remove('on');

  // Panneau : reconstruit seulement quand son contenu change
  const bat = etat.batiments.find(b => b.sel), bats = batsSel();
  const sel = etat.unites.filter(u => u.sel);
  const ins = !bat && !sel.length ? trouver(inspecte) : null;
  const insVisible = ins && (estBat(ins) ? estExplore(ins.x, ins.y) : estVisible(ins.x, ins.y));
  if (!bat && !sel.length && !insVisible) inspecte = null;
  let sig, html = '';
  if (bats.length > 1) { // plusieurs bâtiments du même type
    const T = CONFIG.batiments[bats[0].type], pv = bats.reduce((s, b) => s + b.pv, 0);
    sig = `B${bats.map(b => b.id + ':' + b.file.join('.') + ':' + (b.recherche ? b.recherche.cle : '')).join()}|${Math.ceil(pv)}|${etat.cristaux.bleu}`;
    if (sig !== signature) {
      html = `<div class="titre"><div>${bats.length} × ${T.nom}</div><span>PV ${Math.ceil(pv)} / ${T.pv * bats.length}</span></div>${barreVieHTML(pv, T.pv * bats.length)}`;
      if (T.produit) html += `<div class="sous">Entraîner (réparti entre eux)</div>
        <div class="prod">${T.produit.map(t => { const U = CONFIG.unites[t];
          const V = uniteVerrouillee(t); return `<button type="button" data-prod="${t}" class="${U.cout > etat.cristaux.bleu ? 'cher' : ''}${V ? ' verrou' : ''}"${V ? ` title="${V}"` : ''}>${img(t)}<span>${U.nom}</span><small>${V || prix(U.cout)}</small><kbd>${U.touche.toUpperCase()}</kbd></button>`; }).join('')}</div>
        <div class="file">${bats.flatMap(b => b.file.map((t, i) => `<button type="button" data-annule="${i}" data-bat="${b.id}" title="Annuler (remboursé)" aria-label="Annuler ${CONFIG.unites[t].nom}">${img(t)}</button>`)).join('') || '<span class="vide">Aucun entraînement en cours</span>'}</div>
        <div class="astuce">Clic droit sur la carte : point de ralliement pour tous · Ctrl + chiffre : en faire un groupe</div>`;
      else if (T.recherche) html += boutonsForge(bats.find(b => !b.recherche) || bats[0]);
    }
  } else if (bat) {
    const T = CONFIG.batiments[bat.type];
    const batisseurs = etat.unites.filter(u => u.camp === 'bleu' && u.tache && u.tache.bat === bat.id).length;
    sig = `b${bat.id}|${batisseurs}|${bat.file.join()}|${Math.ceil(bat.pv)}|${etat.cristaux.bleu}|${bat.enChantier ? Math.floor(bat.construction / T.temps * 100) : 'ok'}`
      + (T.recherche ? `|${bat.recherche ? bat.recherche.cle : ''}|${(etat.ameliorations && etat.ameliorations.bleu || []).join()}` : '');
    if (sig !== signature) {
      html = ficheBatiment(bat, false);
      if (bat.camp === 'bleu' && (bat.enChantier || bat.pv < T.pv)) {
        html += `<div class="astuce">${batisseurs ? `${pluriel(batisseurs, 'ouvrier')} au travail` : bat.enChantier ? 'Chantier à l’arrêt : clic droit dessus avec des castors, ou :' : 'Bâtiment abîmé : des castors peuvent le réparer'}</div>
          <button type="button" class="action" data-reprendre="1">${bat.enChantier ? 'Envoyer un castor bâtir' : 'Envoyer un castor réparer'}</button>`;
      }
      if (bat.enChantier) html += `<button type="button" class="annuler" data-chantier="1">Annuler le chantier (remboursé à 75 %)</button>`;
      else if (T.produit) html += `<div class="sous">Entraîner</div>
        <div class="prod">${T.produit.map((t, i) => { const U = CONFIG.unites[t];
          const V = uniteVerrouillee(t); return `<button type="button" data-prod="${t}" class="${U.cout > etat.cristaux.bleu ? 'cher' : ''}${V ? ' verrou' : ''}"${V ? ` title="${V}"` : ''}>${img(t)}<span>${U.nom}</span><small>${V || prix(U.cout)}</small><kbd>${U.touche.toUpperCase()}</kbd></button>`; }).join('')}</div>
        <div class="file">${bat.file.map((t, i) => `<button type="button" data-annule="${i}" title="Annuler (remboursé)" aria-label="Annuler ${CONFIG.unites[t].nom}">${img(t)}${i === 0 ? '<i id="barre"></i>' : ''}</button>`).join('') || '<span class="vide">Aucun entraînement en cours</span>'}</div>
        <div class="astuce">Clic droit sur la carte : point de ralliement${bat.type === 'qg' ? ' (sur un bosquet pour les castors)' : ''}</div>`;
      else if (T.recherche && bat.camp === 'bleu') html += boutonsForge(bat);
    }
  } else if (sel.length) {
    const compte = {};
    sel.forEach(u => compte[u.type] = (compte[u.type] || 0) + 1);
    const types = Object.keys(compte);
    const hs = sel.find(u => u.type === 'heros');
    sig = (hs ? `h${hs.rage > 0 ? 'R' + Math.ceil(hs.rage) : ''}${Math.ceil(hs.rageRecharge || 0)}` : '') + 'u' + (sel.length === 1 ? `${sel[0].id}|${Math.ceil(sel[0].pv)}|${etatUnite(sel[0])}|${sel[0].victimes}` : `${Object.entries(compte).join(';')}|${sel.reduce((s, u) => s + Math.ceil(u.pv), 0)}`)
      + (compte.ouvrier ? `|${etat.cristaux.bleu}|${placement ? placement.type : ''}` : '');
    if (sig !== signature) {
      if (sel.length === 1) html = ficheUnite(sel[0], false);
      else if (types.length === 1) {
        const T = CONFIG.unites[types[0]], pv = sel.reduce((s, u) => s + u.pv, 0);
        html = `<div class="titre"><div>${img(types[0])}${pluriel(sel.length, types[0])}</div><span>PV ${Math.ceil(pv)} / ${T.pv * sel.length}</span></div>
          ${barreVieHTML(pv, T.pv * sel.length)}<dl class="stats">${statsTypeUnite(T, bonusDegats('bleu', types[0]))}</dl>`;
      } else html = `<div class="titre">${sel.length} animaux</div><ul class="lignes">${types.map(t => {
          const g = sel.filter(u => u.type === t);
          return `<li><button type="button" data-filtre="${t}" title="Ne garder que les ${CONFIG.unites[t].pluriel}"><span>${img(t)}${pluriel(g.length, t)}</span><span>PV ${Math.ceil(g.reduce((s, u) => s + u.pv, 0))} / ${CONFIG.unites[t].pv * g.length}</span></button></li>`;
        }).join('')}</ul><div class="astuce">Clique sur un type pour ne garder que lui</div>`;
      if (sel.some(estCastor)) {
        const nom = placement && CONFIG.batiments[placement.type].nom;
        html += boutonsConstruction() + `<div class="astuce">${!placement ? 'Clic droit sur un bosquet : couper du bois'
          : souris.type === 'mouse' ? `Clique pour placer : ${nom} · Maj pour en placer plusieurs · clic droit ou Échap pour annuler`
          : `Touche la carte pour placer : ${nom}`}</div>`;
      } else html += `<div class="astuce">Clic droit sur un ennemi : attaquer</div>`;
      if (hs) { const R = CONFIG.heros.rage, pret = !(hs.rageRecharge > 0);
        html += `<div class="prod"><button type="button" data-rage="1" class="${pret ? '' : 'cher'}">${img('heros')}<span>${hs.rage > 0 ? 'En rage !' : 'Rage'}</span><small>${hs.rage > 0 ? `encore ${Math.ceil(hs.rage)} s` : pret ? `${R.duree} s` : `prête dans ${Math.ceil(hs.rageRecharge)} s`}</small><kbd>${R.touche.toUpperCase()}</kbd></button></div>
          <div class="astuce">Rage : frappe 2× plus vite, subit 2× moins</div>`; }
    }
  } else if (insVisible) {
    sig = `i${ins.id}|${Math.ceil(ins.pv)}|${estBat(ins) ? Math.floor(ins.construction) : etatUnite(ins)}`;
    if (sig !== signature) html = estBat(ins) ? ficheBatiment(ins, true) : ficheUnite(ins, true);
  } else {
    sig = 'vide';
    if (sig !== signature) html = `<div class="astuce">Clique sur un animal ou un bâtiment pour voir ses statistiques. Sélectionne des castors pour bâtir.</div>`;
  }
  if (sig !== signature) { panneau.innerHTML = html; signature = sig; }
  const barre = $('barre');
  if (barre && bat && bat.file.length) barre.style.width = Math.min(100, bat.progres / CONFIG.unites[bat.file[0]].temps * 100) + '%';
  else if (barre && bat && bat.recherche) barre.style.width = Math.min(100, bat.recherche.progres / CONFIG.ameliorations[bat.recherche.cle].temps * 100) + '%';
}
function actionPanneau(e) {
  const f = e.target.closest('[data-filtre]');
  if (f) { etat.unites.forEach(u => { if (u.sel && u.type !== f.dataset.filtre) u.sel = false; }); signature = ''; return; }
  if (e.target.closest('[data-rage]')) { rageHeros(); return; }
  const c = e.target.closest('[data-construire]');
  if (c) { commencerPlacement(c.dataset.construire); signature = ''; return; }
  const bats = batsSel(), bat = bats.find(b => !b.recherche && CONFIG.batiments[b.type].recherche) || bats[0];
  if (!bat) return;
  const p = e.target.closest('[data-prod]'), a = e.target.closest('[data-annule]'), ch = e.target.closest('[data-chantier]');
  if (p) produireSel(p.dataset.prod);
  if (a) { const cible = a.dataset.bat ? bats.find(b => b.id === +a.dataset.bat) : bat; if (cible) annuler(cible, +a.dataset.annule); }
  if (ch) annulerChantier(bat);
  const am = e.target.closest('[data-amelio]');
  if (am && !am.disabled) lancerRecherche(bat, am.dataset.amelio);
  if (e.target.closest('[data-annule-amelio]')) annulerRecherche(bat);
  if (e.target.closest('[data-reprendre]')) reprendreChantier(bat);
  signature = '';
}
// Le panneau est redessiné dès que le bois change : un « click » (appui + relâché) pouvait tomber entre deux versions
// et être perdu. On agit donc dès l'appui ; le clavier (Entrée/Espace) passe toujours par « click ».
panneau.addEventListener('pointerdown', e => { if (e.button === 0) actionPanneau(e); });
panneau.addEventListener('click', e => { if (e.detail === 0) actionPanneau(e); });
$('btn-armee').addEventListener('click', selectionnerArmee);
$('btn-menu').addEventListener('click', ouvrirMenu);
$('btn-inactifs').addEventListener('click', selectionnerInactifs);
$('groupes').addEventListener('pointerdown', e => { const g = e.button === 0 && e.target.closest('[data-groupe]'); if (g) rappelerGroupe(+g.dataset.groupe); });
let signatureGroupes = '';

function flashAugment(A) { // éclair de couleur + grande icône qui s'envole (CSS seulement, aucun coût en jeu)
  const d = document.createElement('div'); d.className = 'flash-augment'; d.style.setProperty('--c', A.couleur);
  d.innerHTML = `<i>${A.icone}</i><b>${A.nom}</b>`; document.body.appendChild(d); setTimeout(() => d.remove(), 1800);
}

// --- Flèches du tutoriel (mission 1 seulement) : mission().guide() donne des cibles dans le monde et des boutons à faire briller ---
(function () {
  const zone = document.getElementById('guide'), cv = document.getElementById('jeu') || document.querySelector('canvas');
  let flèches = [], msg = null, brillants = [];
  function frame() {
    requestAnimationFrame(frame);
    const M = etat && etat.mission && !etat.fin && !enPause && etat.mission.numero === 1 && mission() && mission().guide;
    const g = M ? mission().guide() : null;
    for (const b of brillants) b.classList.remove('guide-bouton'); brillants = [];
    if (!g) { zone.innerHTML = ''; flèches = []; msg = null; return; }
    for (const s of g.boutons || []) for (const b of document.querySelectorAll(s)) { b.classList.add('guide-bouton'); brillants.push(b); }
    const r = cv.getBoundingClientRect(), z = etat.cam.z, cibles = g.cibles || [];
    while (flèches.length < cibles.length) { const d = document.createElement('div'); d.className = 'guide-fleche'; d.innerHTML = '<i>⬇</i><b></b>'; zone.appendChild(d); flèches.push(d); }
    while (flèches.length > cibles.length) zone.removeChild(flèches.pop());
    cibles.forEach((c, i) => {
      const d = flèches[i], sx = r.left + (c.x - etat.cam.x) * z, sy = r.top + (c.y - etat.cam.y) * z, m = 46;
      const dedans = sx > m && sx < r.right - m && sy > m && sy < r.bottom - m;
      const x = Math.max(m, Math.min(r.right - m, sx)), y = Math.max(m + 40, Math.min(r.bottom - 110, sy));
      d.style.left = x + 'px'; d.style.top = y + 'px'; d.classList.toggle('bord', !dedans); d.classList.toggle('sol', !!c.sol);
      d.firstChild.style.transform = dedans ? '' : `rotate(${Math.atan2(sy - y, sx - x) - Math.PI / 2}rad)`;
      d.lastChild.textContent = dedans ? c.txt : c.txt + ' (hors écran)';
    });
    if (g.message !== msg) { msg = g.message; let m = document.getElementById('guide-msg'); if (!m) { m = document.createElement('div'); m.id = 'guide-msg'; zone.appendChild(m); } m.textContent = msg || ''; m.hidden = !msg; }
  }
  frame();
})();
