// =====================================================================
// DIALOGUES DE FIN DE MISSION (campagne) : après une victoire, les personnages parlent
// (portrait + nom + texte), « Suivant » pour continuer, puis l'écran de fin habituel (mission suivante…).
// Les textes sont dans DIALOGUES_FIN, mission par mission : on peut les modifier ici sans toucher au reste.
// {heros} = nom de l'écureuil (renommable).
// =====================================================================
const PERSOS = { // qui parle : nom affiché et dessin du portrait (vrais dessins du jeu, yeux normaux)
  // tete : [x, y, zoom] de la tête dans le dessin de l'animal, pour le portrait en médaillon (gros plan sur la tête)
  heros:      { nom: () => nomHeros(), type: 'heros', tete: [13, -9, 5.8] },
  pique:      { nom: 'Pique-Fesses', skin: 'herisson', tete: [15, -2, 5.2] },
  grondebois: { nom: 'Miel-de-Guerre', skin: 'grondebois', type: 'tank', tete: [20, -12, 4.8] },
  machefer:   { nom: 'Le Glouton Boulimique', skin: 'machefer', type: 'ratel', tete: [28, -5, 4.6] },
  gueule:     { nom: 'Prince Pustule', skin: 'crapaud', tete: [12, -12, 4.4] },
  ecaille:    { nom: 'Mamie Venin', skin: 'vipere', tete: [21, -14, 5.2] },
  recit:      { nom: '' }                                              // narration : pas de portrait
};
const DIALOGUES_FIN = {
  1: [['recit', "L’avant-poste est tombé. Les ronces autour se fanent un peu… mais plus loin, elles continuent de pousser."],
      ['heros', "Elles reculent, Pique-Fesses ! On a réussi !"],
      ['pique', "Elles reculent ici, petit. Pas ailleurs."],
      ['recit', "Le vieux hérisson regarde longtemps les ronces noires, sans rien dire, comme s’il les avait déjà vues…"]],
  2: [['recit', "Miel-de-Guerre s’effondre… puis rouvre les yeux, redevenus bruns."],
      ['grondebois', "Une voix… elle sifflait dans ma tête. Je ne voyais plus que du rouge."],
      ['heros', "Tu es libre, Miel-de-Guerre. Le Lac a besoin de toi."],
      ['grondebois', "Alors mes griffes sont à toi. Je combattrai avec ton clan."],
      ['recit', "Les ours peuvent désormais rejoindre ton clan."]],
  3: [['recit', "La Mère-Ronce brûle et les ronces reculent. Dans les cendres, tu trouves une mue de serpent, noire comme la nuit."],
      ['heros', "Pique-Fesses… qu’est-ce que c’est ?"],
      ['pique', "Mamie Venin… Elle est revenue."]],
  4: [['recit', "Le Glouton Boulimique, qui gardait la Pierre-Levée, se réveille du sortilège."],
      ['machefer', "Ses ronces m’ont serré le cou pendant des lunes. Je n’ai peur de rien : je veux me venger de cette vipère."],
      ['pique', "Au-delà de la pierre commence le Marais de l’Exil. C’est là que je l’ai chassée, il y a vingt hivers."],
      ['recit', "Les gloutons peuvent désormais rejoindre ton clan."]],
  5: [['recit', "Prince Pustule, à bout de forces, s’affaisse dans la vase."],
      ['gueule', "Elle n’a jamais tué personne. Votre chef a mangé des baies noires. J’étais là."],
      ['heros', "Les baies séchées de la tanière… Pique-Fesses, c’était donc vrai ?"],
      ['pique', "Pendant vingt hivers… je me suis trompé."]],
  '6b': [['recit', "Mamie Venin s’effondre au milieu des ronces. {heros} s’approche, seul."],
      ['ecaille', "Achève-moi, écureuil. C’est ce que ton clan fait aux serpents."],
      ['pique', "Non. Tu partiras. Loin du Lac, au-delà des marais, et tu n’y reviendras jamais."],
      ['recit', "La vipère siffle, amère, puis se glisse dans les roseaux. Derrière elle, les ronces noires se fanent, une à une."],
      ['recit', "Le Lac est sauvé, mais Pique-Fesses veille chaque nuit sur la rive du nord. Certains disent qu’on entend encore un sifflement, au loin, dans le brouillard."],
      ['recit', "Fin de la campagne. Bravo, chef !"]],
  6: [['recit', "Mamie Venin s’effondre au milieu des ronces. {heros} s’approche, seul."],
      ['ecaille', "Achève-moi, écureuil. C’est ce que ton clan fait aux serpents."],
      ['pique', "Non. Je t’ai accusée à tort. Pardonne-moi."],
      ['recit', "La vipère le regarde longtemps. Puis elle siffle doucement, et partout dans la forêt, les ronces noires se fanent."],
      ['recit', "Les animaux ensorcelés se réveillent, perdus mais libres. Cette nuit-là, pour la première fois depuis vingt hivers, Mamie Venin dort près du Lac."],
      ['recit', "Fin de la campagne. Bravo, chef !"]]
};

// Portrait en médaillon : gros plan sur la tête, fond de forêt au crépuscule, cerclage doré (sert aux dialogues, au briefing et aux paroles en mission)
function medaillon(c, cle, W, t = 0) {
  const P = PERSOS[cle]; if (!P || !P.tete) return; const [hx, hy, z] = P.tete, R = W / 2;
  const sauve = etat ? etat.temps : 0; if (etat) etat.temps = t;
  c.clearRect(0, 0, W, W); c.save(); c.beginPath(); c.arc(R, R, R - W * .03, 0, 7); c.clip();
  const g = c.createRadialGradient(W * .42, W * .36, 2, R, R, W * .62); g.addColorStop(0, '#eadcb0'); g.addColorStop(.42, '#8ea578'); g.addColorStop(1, '#2c412d'); c.fillStyle = g; c.fillRect(0, 0, W, W);
  c.fillStyle = 'rgba(28,46,28,.38)'; for (const [x, w] of [[.1, .1], [.82, .12], [.95, .08]]) { c.beginPath(); c.arc(W * x, W * .48, W * w, 0, 7); c.fill(); c.fillRect(W * x - W * w * .18, W * .48, W * w * .36, W); }
  const s = z * W / 180 * (1 + Math.sin(t * 2.2) * .012); c.translate(R - hx * s, W * .56 - hy * s); c.scale(s, s);
  if (P.skin) dessinerCreature(c, { skin: P.skin, type: P.type, camp: 'bleu', anim: 0 }, false); else dessinerAnimal(c, P.type, 'bleu', 0, false, false, 0);
  c.restore(); if (etat) etat.temps = sauve;
  const v = c.createRadialGradient(R, R, R * .55, R, R, R); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.38)'); c.fillStyle = v; c.beginPath(); c.arc(R, R, R - W * .03, 0, 7); c.fill();
  c.lineWidth = W * .035; c.strokeStyle = '#c9a45c'; c.beginPath(); c.arc(R, R, R - W * .025, 0, 7); c.stroke();
  c.lineWidth = Math.max(1, W * .008); c.strokeStyle = 'rgba(60,40,18,.9)'; c.beginPath(); c.arc(R, R, R - W * .06, 0, 7); c.stroke();
}
const persoParNom = nom => Object.keys(PERSOS).find(k => { const n = PERSOS[k].nom; return (typeof n === 'function' ? n() : n) === nom; });
// Paroles pendant la mission : petit cartouche en bas de l'écran avec le médaillon de celui qui parle
let paroles = [], paroleT = 0;
function parler(qui, texte) {
  const cle = persoParNom(qui); if (!cle) { signaler(`${qui} : « ${texte} »`, true); return; }
  paroles.push([cle, qui, texte]); if (paroles.length === 1) montrerParole();
}
function montrerParole() {
  let el = document.getElementById('parole');
  if (!el) { el = document.createElement('div'); el.id = 'parole'; el.innerHTML = '<canvas width="128" height="128"></canvas><div><b></b><p></p></div>'; document.body.appendChild(el); el.addEventListener('click', () => { paroleT = 0; }); }
  const [cle, qui, texte] = paroles[0]; el.querySelector('b').textContent = qui; el.querySelector('p').textContent = `« ${texte} »`;
  medaillon(el.querySelector('canvas').getContext('2d'), cle, 128, 0); el.classList.add('on'); voix(cle); paroleT = 3.5 + texte.length * .045;
  const tic = () => { if ((paroleT -= .1) <= 0) { el.classList.remove('on'); paroles.shift(); if (paroles.length) setTimeout(montrerParole, 350); return; } setTimeout(tic, 100); }; setTimeout(tic, 100);
}
let dialogue = null, dlgBlocage = 0; // dlgBlocage : juste après le dialogue, Entrée/Espace ne déclenchent pas « Rejouer » par erreur
function lancerDialogue(lignes, fin) {
  let v = document.getElementById('dialogue');
  if (!v) {
    v = document.createElement('div'); v.id = 'dialogue';
    v.innerHTML = `<div class="dlg-boite"><canvas id="dlg-portrait" width="320" height="320"></canvas>
      <div class="dlg-corps"><div id="dlg-nom"></div><p id="dlg-texte"></p>
      <div class="dlg-boutons"><button type="button" id="dlg-passer" class="secondaire">Passer</button><button type="button" id="dlg-suivant">Suivant ▸</button></div></div></div>`;
    document.body.appendChild(v);
    document.getElementById('dlg-suivant').addEventListener('click', e => { e.stopPropagation(); suiteDialogue(); });
    document.getElementById('dlg-passer').addEventListener('click', e => { e.stopPropagation(); finirDialogue(); });
    v.addEventListener('click', () => suiteDialogue());
    window.addEventListener('keydown', e => { // pendant le dialogue, les touches servent seulement à avancer (le jeu ne les reçoit pas)
      if (!dialogue) { if (performance.now() < dlgBlocage && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); e.stopPropagation(); } return; }
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); suiteDialogue(); }
      else if (e.key === 'Escape') finirDialogue();
      e.stopPropagation();
    }, true);
  }
  dialogue = { lignes, i: 0, fin };
  v.classList.add('on'); montrerLigne(); requestAnimationFrame(animerDialogue);
}
function montrerLigne() {
  const [qui, brut] = dialogue.lignes[dialogue.i], P = PERSOS[qui] || PERSOS.recit;
  dialogue.texte = brut.replace(/\{heros\}/g, nomHeros()); dialogue.montre = 0; dialogue.qui = qui;
  const nom = typeof P.nom === 'function' ? P.nom() : P.nom;
  document.getElementById('dlg-nom').textContent = nom; if (P.tete) voix(qui);
  document.getElementById('dlg-portrait').style.display = P.tete ? 'block' : 'none';
  document.querySelector('#dialogue .dlg-boite').classList.toggle('recit', !nom);
  document.getElementById('dlg-suivant').textContent = dialogue.i === dialogue.lignes.length - 1 ? 'Continuer ▸' : 'Suivant ▸';
}
function suiteDialogue() {
  if (!dialogue) return;
  if (dialogue.montre < dialogue.texte.length) { dialogue.montre = dialogue.texte.length; return; } // 1er clic : affiche tout le texte d'un coup
  if (++dialogue.i >= dialogue.lignes.length) return finirDialogue();
  montrerLigne();
}
function finirDialogue() {
  if (!dialogue) return;
  const fin = dialogue.fin; dialogue = null; dlgBlocage = performance.now() + 600;
  document.getElementById('dialogue').classList.remove('on');
  if (fin) fin();
}
let dlgAvant = 0;
function animerDialogue(ms) { // texte qui s'écrit + portrait qui respire (seulement pendant le dialogue : la partie est finie)
  if (!dialogue) return;
  const dt = Math.min(.05, (ms - (dlgAvant || ms)) / 1000); dlgAvant = ms;
  dialogue.montre = Math.min(dialogue.texte.length, dialogue.montre + dt * 55);
  document.getElementById('dlg-texte').textContent = dialogue.texte.slice(0, Math.floor(dialogue.montre));
  const P = PERSOS[dialogue.qui] || PERSOS.recit, cv = document.getElementById('dlg-portrait');
  if (P.tete) medaillon(cv.getContext('2d'), dialogue.qui, cv.width, ms / 1000);
  requestAnimationFrame(animerDialogue);
}
