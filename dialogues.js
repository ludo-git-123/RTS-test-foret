// =====================================================================
// DIALOGUES DE FIN DE MISSION (campagne) : après une victoire, les personnages parlent
// (portrait + nom + texte), « Suivant » pour continuer, puis l'écran de fin habituel (mission suivante…).
// Les textes sont dans DIALOGUES_FIN, mission par mission : on peut les modifier ici sans toucher au reste.
// {heros} = nom de l'écureuil (renommable).
// =====================================================================
const PERSOS = { // qui parle : nom affiché et dessin du portrait (vrais dessins du jeu, yeux normaux)
  heros:      { nom: () => nomHeros(), type: 'heros', k: 4.2, y: 30 },
  pique:      { nom: 'Pique-Fesses', skin: 'herisson', k: 4.6, y: 26 },
  grondebois: { nom: 'Miel-de-Guerre', skin: 'grondebois', type: 'tank', k: 3.3, y: 36 },
  machefer:   { nom: 'Le Glouton Boulimique', skin: 'machefer', type: 'ratel', k: 3.3, y: 26 },
  gueule:     { nom: 'Prince Pustule', skin: 'crapaud', k: 4.4, y: 28 },
  ecaille:    { nom: 'Mamie Venin', skin: 'vipere', k: 4.4, y: 34 },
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

let dialogue = null, dlgBlocage = 0; // dlgBlocage : juste après le dialogue, Entrée/Espace ne déclenchent pas « Rejouer » par erreur
function lancerDialogue(lignes, fin) {
  let v = document.getElementById('dialogue');
  if (!v) {
    v = document.createElement('div'); v.id = 'dialogue';
    v.innerHTML = `<div class="dlg-boite"><canvas id="dlg-portrait" width="260" height="200"></canvas>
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
  document.getElementById('dlg-nom').textContent = nom;
  document.getElementById('dlg-portrait').style.display = P.skin || P.type ? 'block' : 'none';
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
  if (P.skin || P.type) {
    const c = cv.getContext('2d'), sauve = etat.temps; etat.temps = ms / 1000;
    c.clearRect(0, 0, cv.width, cv.height);
    { const W = cv.width, Hh = cv.height, g = c.createLinearGradient(0, 0, 0, Hh); // fond du portrait : forêt au crépuscule, halo clair derrière le personnage
      g.addColorStop(0, '#5b7f8c'); g.addColorStop(.55, '#6f8f5a'); g.addColorStop(1, '#3d5230'); c.fillStyle = g; c.fillRect(0, 0, W, Hh);
      const h = c.createRadialGradient(W * .46, Hh * .48, 8, W * .46, Hh * .48, W * .42); h.addColorStop(0, 'rgba(255,238,190,.75)'); h.addColorStop(1, 'rgba(255,238,190,0)'); c.fillStyle = h; c.fillRect(0, 0, W, Hh);
      c.fillStyle = 'rgba(28,45,28,.55)'; for (const [x, w, t] of [[18, 26, .42], [70, 20, .55], [190, 30, .38], [236, 22, .5]]) { c.fillRect(x, Hh * t, w * .35, Hh); c.beginPath(); c.arc(x + w * .17, Hh * t, w * .9, 0, 6.3); c.fill(); }
      c.fillStyle = 'rgba(40,58,30,.9)'; c.fillRect(0, Hh * .86, W, Hh * .14); }
    c.save(); c.translate(cv.width * .46, cv.height * .5 + P.y); c.scale(P.k, P.k);
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 9, 16, 3, 0, 0, 7); c.fill();
    if (P.skin) dessinerCreature(c, { skin: P.skin, type: P.type, camp: 'bleu', anim: 0 }, false);
    else dessinerAnimal(c, P.type, 'bleu', 0, false, false, 0);
    c.restore(); etat.temps = sauve;
  }
  requestAnimationFrame(animerDialogue);
}
