// =====================================================================
// 11. AMBIANCE — sons, musique, effets, décor vivant, jour/nuit, confort
// =====================================================================

// --- Préférences (gardées dans ce navigateur) ---
const PREFS = (() => {
  const defaut = { musique: true, sons: true, volMusique: 50, volSons: 90, nomClan: 'Clan du Lac', couleur: 'acier' };
  try {
    const p = { ...defaut, ...JSON.parse(localStorage.getItem('clans-foret-prefs') || '{}') };
    return p;
  } catch (e) { return defaut; }
})();
function sauverPrefs() { try { localStorage.setItem('clans-foret-prefs', JSON.stringify(PREFS)); } catch (e) {} }
const COULEURS_CLAN = {
  acier:   { nom: 'Acier',   clair: '#4f7fc4', fonce: '#243b63' },
  mousse:  { nom: 'Mousse',  clair: '#5e9a4a', fonce: '#2c4a22' },
  ocre:    { nom: 'Ocre',    clair: '#c99a3c', fonce: '#6a4e1a' },
  pourpre: { nom: 'Pourpre', clair: '#8a5cc4', fonce: '#43295f' },
  givre:   { nom: 'Givre',   clair: '#4ab0b8', fonce: '#1f5257' },
  os:      { nom: 'Os',      clair: '#d8cfb8', fonce: '#6b6352' }
};
function appliquerCouleurClan() {
  const c = COULEURS_CLAN[PREFS.couleur] || COULEURS_CLAN.acier;
  CONFIG.couleurs.bleu = c.clair; CONFIG.couleurs.bleuFonce = c.fonce;
  document.documentElement.style.setProperty('--bleu', c.clair);
  for (const k in ICONES) delete ICONES[k]; // les icônes seront redessinées aux nouvelles couleurs
  signature = ''; signatureGroupes = '';
}

// --- Noms des animaux et titres de vétéran ---
const NOMS = {
  ouvrier: ['Bruno', 'Gaspard', 'Mirabelle', 'Tonin', 'Brindille', 'Rufus', 'Pétronille', 'Copeau', 'Hector', 'Ondine', 'Barnabé', 'Aubier'],
  soldat:  ['Ombre', 'Griffe-Grise', 'Sauge', 'Vif', 'Céleste', 'Tison', 'Lune', 'Fauve', 'Isar', 'Brume', 'Silex', 'Nyx'],
  tireur:  ['Épine', 'Hérisse', 'Pique', 'Ronceline', 'Chardon', 'Aiguille', 'Bogue', 'Houx', 'Picot', 'Cardère', 'Ajonc', 'Sorbe'],
  tank:    ['Ursule', 'Basalte', 'Moraine', 'Torrent', 'Hiver', 'Balthazar', 'Granite', 'Ébène', 'Colosse', 'Mâchefer', 'Tonnerre', 'Vieux-Chêne']
};
const nomAleatoire = type => { const l = NOMS[type] || ['?']; return l[Math.floor(Math.random() * l.length)]; };
const rangVeteran = u => { const v = u.victimes || 0; return v >= 10 ? 3 : v >= 6 ? 2 : v >= 3 ? 1 : 0; };
const titreVeteran = u => ['', 'Aguerri', 'Vétéran', 'Légende'][rangVeteran(u)];

// --- Sons générés dans le navigateur (aucun fichier audio) ---
let audio = null;
function initAudio() {
  if (audio) { if (audio.ctx.state === 'suspended') audio.ctx.resume(); return; }
  try {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = new AC(), maitre = c.createGain(), sfx = c.createGain(), mus = c.createGain();
    maitre.gain.value = .8; maitre.connect(c.destination);
    sfx.gain.value = PREFS.sons ? PREFS.volSons / 100 : 0; sfx.connect(maitre);
    mus.gain.value = PREFS.musique ? PREFS.volMusique / 100 : 0; mus.connect(maitre);
    const bruit = c.createBuffer(1, c.sampleRate, c.sampleRate), d = bruit.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    audio = { ctx: c, sfx, mus, bruit, dernier: {}, prochaineNote: 0, accord: 0, prochainAccord: 0, pad: null, combat: 0 };
    demarrerPad();
  } catch (e) { audio = null; }
}
addEventListener('pointerdown', initAudio); addEventListener('keydown', initAudio); // le son ne peut démarrer qu'après un geste
function majVolumes() {
  if (!audio) return;
  const t = audio.ctx.currentTime;
  audio.sfx.gain.setTargetAtTime(PREFS.sons ? PREFS.volSons / 100 : 0, t, .05);
  audio.mus.gain.setTargetAtTime(PREFS.musique ? PREFS.volMusique / 100 : 0, t, .3);
}
function enveloppe(g, t, attaque, vol, duree) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attaque); g.gain.exponentialRampToValueAtTime(.0001, t + attaque + duree); }
function ton(type, f1, f2, duree, vol, sortie, decalage = 0) {
  const c = audio.ctx, t = c.currentTime + decalage, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f1, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + duree);
  enveloppe(g, t, .005, vol, duree); o.connect(g); g.connect(sortie); o.start(t); o.stop(t + duree + .05);
}
function souffle(type, f1, f2, duree, vol, sortie, decalage = 0, q = 1) {
  const c = audio.ctx, t = c.currentTime + decalage, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = audio.bruit; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f1, t); if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + duree);
  enveloppe(g, t, .004, vol, duree); s.connect(f); f.connect(g); g.connect(sortie); s.start(t, Math.random() * .5); s.stop(t + duree + .05);
}
const DELAIS = { hache: CONFIG.sons.delaiHache,
 griffe: .07, morsure: .1, piquant: .07, gland: .08, plume: .12, coup: .12, toc: .12, effondre: .4, cor: 3, pret: .25, ordre: .08, alerte: 2, oiseau: .6, plouf: .8, pouf: .1 };
function son(nom, x, y) {
  if (!audio || !PREFS.sons || enPause) return;
  const maintenant = audio.ctx.currentTime;
  if (maintenant - (audio.dernier[nom] ?? -9) < (DELAIS[nom] || .05)) return;
  let v = 1, pan = 0;
  if (x != null) { // plus faible quand c'est loin du centre de l'écran, et à gauche ou à droite selon sa place
    const c = etat.cam, cx = c.x + innerWidth / 2 / c.z, cy = c.y + innerHeight / 2 / c.z;
    const d = Math.hypot(x - cx, y - cy), portee = Math.max(innerWidth, innerHeight) / c.z * 1.2;
    if (d > portee) return;
    v = clamp(1 - d / portee, .15, 1); pan = clamp((x - cx) / (innerWidth / 2 / c.z), -1, 1) * .6;
  }
  audio.dernier[nom] = maintenant;
  let S = audio.sfx;
  if (pan && audio.ctx.createStereoPanner) { const P = audio.ctx.createStereoPanner(); P.pan.value = pan; P.connect(S); S = P; }
  const h = (a = .12) => 1 - a + Math.random() * a * 2; // petite variation : jamais deux fois exactement le même son
  if (nom === 'hache') { const k = CONFIG.sons.volumeCastors, r = h(); souffle('bandpass', 1100 * r, 600, .05, .4 * v * k, S, 0, 6); ton('triangle', 240 * r, 150, .09, .22 * v * k, S); souffle('highpass', 3500, 0, .03, .1 * v * k, S, .005); } // coup sec dans le bois
  else if (nom === 'griffe') { const r = h(); souffle('bandpass', 4200 * r, 1200, .11, .2 * v, S, 0, 1.5); souffle('lowpass', 600, 150, .08, .28 * v, S, .07); souffle('highpass', 6000, 0, .04, .08 * v, S, .08); } // fouet de l'air, choc sourd, poils arrachés
  else if (nom === 'morsure') { const r = h(); ton('sine', 900 * r, 260, .035, .18 * v, S); souffle('bandpass', 1500 * r, 800, .07, .26 * v, S, .01, 4); } // claquement de mâchoires
  else if (nom === 'piquant') { const r = h(); souffle('bandpass', 3600 * r, 1300, .14, .14 * v, S, 0, 5); ton('sine', 1400 * r, 700, .05, .04 * v, S); } // sifflement des piquants
  else if (nom === 'gland') { const r = h(); souffle('bandpass', 2400 * r, 900, .16, .1 * v, S, 0, 3); } // gland qui fend l'air
  else if (nom === 'plume') souffle('bandpass', 4200, 1500, .18, .12 * v, S, 0, 5);
  else if (nom === 'coup') { const r = h(); souffle('bandpass', 900 * r, 300, .12, .12 * v, S, 0, 2); ton('sine', 110 * r, 42, .32, .5 * v, S, .04); souffle('lowpass', 450, 100, .3, .32 * v, S, .04); if (Math.random() < .4) ton('sawtooth', 85 * r, 62, .35, .05 * v, S); } // élan, choc lourd, terre, grognement
  else if (nom === 'toc') { const k = CONFIG.sons.volumeCastors; ton('sine', 540, 480, .07, .22 * v * k, S); ton('sine', 1080, 900, .04, .08 * v * k, S); }
  else if (nom === 'effondre') { souffle('lowpass', 900, 80, .9, .55 * v, S); ton('sine', 60, 30, .8, .5 * v, S); }
  else if (nom === 'rugit') { ton('sawtooth', 150, 70, .55, .16 * v, S); ton('sawtooth', 225, 95, .45, .08 * v, S, .03); souffle('lowpass', 700, 150, .5, .25 * v, S); }
  else if (nom === 'pouf') { souffle('lowpass', 700, 150, .22, .2 * v, S); ton('sine', 620 * h(), 330, .22, .035 * v, S, .02); } // chute et petite plainte
  else if (nom === 'pret') { ton('triangle', 660, 0, .12, .16, S); ton('triangle', 990, 0, .18, .14, S, .1); }
  else if (nom === 'ordre') ton('sine', 880, 760, .04, .07, S);
  // Confirmations d'action (clic droit) : courtes, douces, jamais fortes
  else if (nom === 'o-epee') { ton('sine', 1320, 1760, .12, .05, S); souffle('highpass', 5200, 0, .08, .025, S, .01); }          // petit « shing » de lame
  else if (nom === 'o-hache') { ton('sine', 440, 400, .07, .09, S); ton('sine', 660, 600, .06, .04, S, .015); }                 // « tok » de bois
  else if (nom === 'o-serpe') { souffle('bandpass', 3200, 0, .1, .04, S, 0, 3); ton('sine', 990, 1320, .09, .035, S, .02); }    // petit coup de serpe
  else if (nom === 'o-marteau') { ton('triangle', 1046, 0, .06, .06, S); ton('triangle', 1318, 0, .08, .045, S, .11); }          // « tink-tink »
  else if (nom === 'o-drapeau') { souffle('bandpass', 1800, 0, .12, .035, S, 0, 2); ton('sine', 784, 988, .1, .045, S, .04); } // drapeau planté
  else if (nom === 'alerte') { ton('triangle', 330, 0, .2, .2, S); ton('triangle', 247, 0, .3, .2, S, .22); }
  else if (nom === 'oiseau') { ton('sine', 2600, 3900, .07, .06 * v, S); ton('sine', 2800, 4200, .07, .05 * v, S, .1); }
  else if (nom === 'plouf') { souffle('lowpass', 1200, 200, .25, .18 * v, S); ton('sine', 320, 110, .2, .12 * v, S); }
  else if (nom === 'cor') { // cor de guerre des Ronces
    const c = audio.ctx, t = c.currentTime;
    for (const [f, vol] of [[147, .22], [220, .1], [294, .05]]) {
      const o = c.createOscillator(), fl = c.createBiquadFilter(), g = c.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .97, t); o.frequency.linearRampToValueAtTime(f, t + .25);
      fl.type = 'lowpass'; fl.frequency.value = 900;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .2); g.gain.setValueAtTime(vol, t + 1.1); g.gain.exponentialRampToValueAtTime(.0001, t + 1.8);
      o.connect(fl); fl.connect(g); g.connect(S); o.start(t); o.stop(t + 1.9);
    }
  }
}
// Voix des personnages (dialogues et paroles) : un petit bruit doux propre à chaque animal, joué même pendant la pause
function voix(cle) {
  if (!audio || !PREFS.sons) return; const S = audio.sfx, h = (a = .1) => 1 - a + Math.random() * a * 2;
  if (cle === 'heros') { for (let i = 0; i < 3; i++) ton('sine', 1500 * h(), 2300 * h(), .06, .07, S, i * .09); }                         // écureuil : trois petits cris aigus
  else if (cle === 'pique') { for (let i = 0; i < 3; i++) souffle('bandpass', 2600 * h(), 1800, .07, .09, S, i * .11, 6); ton('sine', 320, 260, .12, .05, S, .34); } // hérisson : reniflements, puis petit grognement
  else if (cle === 'grondebois') { ton('sawtooth', 105 * h(), 78, .55, .07, S); souffle('lowpass', 420, 160, .5, .14, S, .02); }          // ours : grognement grave et doux
  else if (cle === 'machefer') { for (let i = 0; i < 2; i++) { ton('square', 190 * h(), 120, .09, .035, S, i * .16); souffle('bandpass', 700 * h(), 400, .08, .12, S, i * .16 + .02, 3); } } // glouton : « miam miam » qui mâchonne
  else if (cle === 'gueule') { for (let i = 0; i < 4; i++) ton('square', 118 * h(.05), 96, .07, .04, S, i * .075); souffle('lowpass', 300, 150, .3, .08, S); } // crapaud : coassement roulé
  else if (cle === 'ecaille') { souffle('highpass', 5200, 3800, .65, .09, S, 0, 1.2); souffle('bandpass', 7000, 0, .25, .03, S, .4, 8); } // vipère : long sifflement
}
function sonAttaque(sorte, x, y) { if (estVisible(x, y)) son(sorte, x, y); }

// --- Musique d'ambiance : nappe douce avec écho, mélodie de harpe en petites phrases, flûte de temps en temps, tambour doux pendant les combats ---
// Suite d'accords lente (la mineur, fa, do, sol), notes choisies dans l'accord en cours : jamais de fausse note
const ACCORDS = [[220, 261.6, 329.6], [174.6, 220, 261.6], [261.6, 329.6, 392], [196, 246.9, 293.7], [220, 261.6, 329.6], [146.8, 220, 293.7], [174.6, 220, 261.6], [164.8, 207.7, 246.9]];
const GAMME = [220, 246.9, 261.6, 293.7, 329.6, 392, 440, 493.9, 523.3, 587.3, 659.3];
function demarrerPad() {
  const c = audio.ctx, M = CONFIG.musique;
  // écho de salle (réverbération) fabriqué avec du bruit qui s'éteint
  const rev = c.createConvolver(), n = Math.floor(c.sampleRate * 3), ir = c.createBuffer(2, n, c.sampleRate);
  for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); }
  rev.buffer = ir; const retour = c.createGain(); retour.gain.value = M.echo; rev.connect(retour); retour.connect(audio.mus);
  const sec = c.createGain(), hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = M.coupeGraves; sec.connect(hp); hp.connect(audio.mus); hp.connect(rev); audio.sortie = sec; // graves coupés
  audio.pad = []; // plus de son continu : chaque accord monte doucement puis s'éteint (voir accordDoux)
  audio.phrase = 0; audio.temps = 0; audio.combatVol = 0;
}
function accordDoux(A, t, duree, vol) { // accord tenu qui monte en 2 s et s'éteint lentement : aucun bourdon permanent
  const c = audio.ctx;
  for (const fr of A) for (const cents of [-5, 5]) {
    const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = fr; o.detune.value = cents;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 2); g.gain.setValueAtTime(vol, t + duree * .55); g.gain.exponentialRampToValueAtTime(.0001, t + duree);
    o.connect(g); g.connect(audio.sortie); o.start(t); o.stop(t + duree + .1);
  }
}
function harpe(fr, t, vol) { // corde pincée : attaque nette, extinction douce, un peu de brillance au début
  const c = audio.ctx, o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
  o.type = 'triangle'; o.frequency.value = fr; o2.type = 'sine'; o2.frequency.value = fr * 2; f.type = 'lowpass';
  f.frequency.setValueAtTime(fr * 6, t); f.frequency.exponentialRampToValueAtTime(fr * 1.5, t + 1.2);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + 2.4);
  const g2 = c.createGain(); g2.gain.value = .25; o2.connect(g2); g2.connect(f);
  o.connect(f); f.connect(g); g.connect(audio.sortie); o.start(t); o2.start(t); o.stop(t + 2.5); o2.stop(t + 2.5);
}
function flute(fr, t, duree, vol) { // longue note avec vibrato et souffle progressif
  const c = audio.ctx, o = c.createOscillator(), g = c.createGain(), v = c.createOscillator(), vg = c.createGain();
  o.type = 'sine'; o.frequency.value = fr; v.frequency.value = 5; vg.gain.value = fr * .006; v.connect(vg); vg.connect(o.frequency);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .5); g.gain.setValueAtTime(vol, t + duree - .6); g.gain.exponentialRampToValueAtTime(.0001, t + duree);
  o.connect(g); g.connect(audio.sortie); o.start(t); v.start(t); o.stop(t + duree + .1); v.stop(t + duree + .1);
}
function tambour(t, vol) { // tambour sur cadre, sourd
  const c = audio.ctx, o = c.createOscillator(), g = c.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(90, t + .2);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .45);
  o.connect(g); g.connect(audio.sortie); o.start(t); o.stop(t + .5);
}
function majMusique(dt) {
  if (!audio || !PREFS.musique || !audio.sortie) return;
  const c = audio.ctx, t = c.currentTime, M = CONFIG.musique, temps = 60 / M.tempo;
  audio.combat = Math.max(0, audio.combat - dt);
  if (t >= audio.prochainAccord) { // accord suivant toutes les 4 mesures, en glissant doucement
    audio.accord = (audio.accord + 1) % ACCORDS.length; const A = ACCORDS[audio.accord];
    accordDoux(A, t, temps * 7.5, M.nappe);
    audio.prochainAccord = t + temps * 8;
  }
  if (audio.prochaineNote < t) audio.prochaineNote = t + .05;
  while (audio.prochaineNote < t + .2) {
    const n = audio.prochaineNote, combat = audio.combat > 0, A = ACCORDS[audio.accord], b = audio.temps % 8;
    // mélodie en phrases : 8 temps joués, puis 8 temps de silence (la nappe continue)
    if ((audio.phrase % 2 === 0 || combat) && Math.random() < (b === 0 ? 1 : combat ? M.densiteCombat : M.densite)) { // en combat : la harpe joue sans pause
      const proche = GAMME.filter(g => A.some(a => Math.abs(Math.log2(g / a) % 1) < .01 || Math.abs(Math.log2(g / a) % 1) > .99));
      audio.note = audio.note == null ? 3 : Math.max(0, Math.min(proche.length - 1, audio.note + [-1, -1, 0, 1, 1, 2, -2][Math.floor(Math.random() * 7)]));
      harpe(proche[audio.note] || A[0] * 2, n, M.harpe);
      if (Math.random() < .25) harpe((proche[audio.note] || A[0] * 2) / 2, n + temps / 2, M.harpe * .6); // petite note d'écho
    }
    if (b === 0 && audio.phrase % 4 === 1 && Math.random() < .6) flute(A[Math.floor(Math.random() * 3)] * 2, n, temps * 6, M.flute);
    if (combat && M.tambour) { if (b % 2 === 0) tambour(n, M.tambour * (b === 0 ? 1 : .6)); if (b === 7) tambour(n + temps / 2, M.tambour * .5); }
    audio.temps++; if (audio.temps % 8 === 0) audio.phrase++;
    audio.prochaineNote += temps;
  }
}

// --- Retours visuels ---
let particules = [], secousse = 0;
// Au moment où le coup porte : touffes de poils (ou échardes sur un bâtiment) qui volent, poussière pour l'ours
function impactCoup(t) {
  if (t.sorte === 'gland' && estVisible(t.x2, t.y2)) { for (let i = 0; i < 4; i++) particules.push({ x: t.x2, y: t.y2 - 4, vx: (Math.random() - .5) * 90, vy: -50 - Math.random() * 50, t: .45, max: .45, coul: i % 2 ? '#5e4524' : '#9a6328', taille: 1.6 }); son('toc', t.x2, t.y2); return; }
  if (t.sorte === 'piquant' || t.sorte === 'plume' || !estVisible(t.x2, t.y2)) return;
  const couleurs = { bat: ['#8a6a42', '#c8a46a'], ouvrier: ['#6b4a2e', '#8f6a45'], soldat: ['#b39b78', '#d8c8a8'], tireur: ['#2a221c', '#e0d6c2'], tank: ['#5e4330', '#7d5c40'], heros: ['#1d1a18', '#cfcfcf'], hibou: ['#8a6b4a', '#e8dcc4'], faucon: ['#5d6b7b', '#ece2cc'] }[t.cible] || ['#8a7a60', '#c8b898'];
  const n = CONFIG.apparence.attaque.poils * (t.sorte === 'coup' ? 1.6 : 1);
  for (let i = 0; i < n; i++) particules.push({ x: t.x2 + (Math.random() - .5) * 8, y: t.y2 - 4 + (Math.random() - .5) * 8, vx: t.dir * (30 + Math.random() * 70) + (Math.random() - .5) * 40, vy: -40 - Math.random() * 60, t: .45 + Math.random() * .2, max: .65, coul: couleurs[i % 2], taille: 1.4 + Math.random() * 1.4 });
  if (t.sorte === 'coup') { secouer(2.5); for (let i = 0; i < 6; i++) particules.push({ x: t.x2 + (Math.random() - .5) * 24, y: t.y2 + 6, vx: (Math.random() - .5) * 90, vy: -20 - Math.random() * 30, t: .5, max: .5, coul: '#9a8566', taille: 2 + Math.random() * 2 }); }
}
function touche(cible, auteur, avantPv) { // appelé à chaque coup porté
  cible.flash = .12;
  // Riposte : un combattant frappé sans cible (et sans ordre de déplacement) se retourne contre son agresseur
  if (!estBat(cible) && auteur && !estBat(auteur) && cible.pv > 0 && cible.type !== 'ouvrier' && !cible.deplacement && !(cible.repli > 0) && !trouver(cible.poursuite)) { cible.poursuite = auteur.id; if (cible.camp === 'rouge' && !cible.vague && !cible.ancre) cible.ancre = { x: cible.x, y: cible.y }; }
  if (!estBat(cible) && auteur && !estBat(auteur) && cible.camp === 'rouge' && cible.pv > 0) appelerALAide(cible, auteur); // la meute vient aider : on ne peut plus attirer un ennemi seul de loin
  if (avantPv > 0 && cible.pv <= 0 && !estBat(cible) && auteur && !estBat(auteur)) auteur.victimes = (auteur.victimes || 0) + 1;
  if (audio && estVisible(cible.x, cible.y)) audio.combat = 6;
  if (cible.camp === 'bleu') alerter(cible.x, cible.y);
}
const secouer = f => { secousse = Math.max(secousse, f); };
function batimentTermine(b) { // nuage de poussière et écho doré quand un chantier s'achève
  if (!estVisible(b.x, b.y)) return;
  effets.push({ type: 'pouf', x: b.x, y: b.y + tailleBat(b) * .5, r: tailleBat(b) * 1.4, couleur: '#8a6a45', t: 1, max: 1 },
              { type: 'echo', x: b.x, y: b.y + tailleBat(b) * .4, r: tailleBat(b) * 1.6, t: .9, max: .9 });
  if (b.camp === 'bleu') son('pret');
}
function effetsCoupe(u, n, dt, chantier = false) { // éclats de bois et coup de hache quand un castor coupe ou bâtit
  u.coupe = (u.coupe || 0) - dt;
  if (u.coupe > 0) return;
  u.coupe = chantier ? .6 + Math.random() * .2 : .45 + Math.random() * .15;
  if (Math.abs(n.x - u.x) > 1) u.dir = Math.sign(n.x - u.x);
  u.hop = .2;
  if (!estVisible(u.x, u.y)) return;
  son('hache', u.x, u.y);
  for (let i = 0; i < 4; i++) particules.push({ x: (u.x + n.x) / 2, y: (u.y + n.y) / 2 - 6, vx: (Math.random() - .5) * 80, vy: -50 - Math.random() * 50, t: .7, max: .7, coul: Math.random() < .5 ? '#d9b46a' : '#8a6a42', taille: 2 + Math.random() * 1.6 });
}

// --- Alertes : ton clan est attaqué hors de l'écran ---
let alertes = [], derniereAlerte = null, chronoAlerte = -99;
function alerter(x, y) {
  derniereAlerte = { x, y };
  const c = etat.cam;
  if (x > c.x && x < c.x + innerWidth / c.z && y > c.y && y < c.y + innerHeight / c.z) return; // déjà visible à l'écran
  if (alertes.some(a => a.t > 0 && Math.hypot(a.x - x, a.y - y) < 500)) return;
  alertes.push({ x, y, t: 8 });
  const maintenant = performance.now() / 1000;
  if (maintenant - chronoAlerte > 10) { chronoAlerte = maintenant; signaler('Ton clan est attaqué ! (Espace pour y aller)'); son('alerte'); }
}
function allerAlerte() { if (derniereAlerte) centrerCamera(derniereAlerte.x, derniereAlerte.y); }

// --- Décor vivant : oiseaux, poissons, feuilles ---
let oiseaux = [], feuilles = [], plongeons = [], traces = [], ronds = [], FOYERS = [];
// Brume (image floue faite une fois) et lueur des lucioles
const BRUME = (() => { const t = document.createElement('canvas'); t.width = t.height = 128; const g = t.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(220,225,215,.9)'); r.addColorStop(1, 'rgba(220,225,215,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return t; })();
const FUMEE = (() => { const t = document.createElement('canvas'); t.width = t.height = 64; const g = t.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(90,86,80,.9)'); r.addColorStop(1, 'rgba(90,86,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return t; })();
const LUEUR = (() => { const t = document.createElement('canvas'); t.width = t.height = 32; const g = t.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  r.addColorStop(0, 'rgba(240,255,150,1)'); r.addColorStop(.25, 'rgba(200,240,90,.6)'); r.addColorStop(1, 'rgba(160,220,60,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return t; })();
function initDecor() {
  oiseaux = []; plongeons = []; particules = []; alertes = []; derniereAlerte = null; traces = []; ronds = [];
  for (const n of etat.noeuds) if (!(n.feu > 0)) for (let k = 0; k < 2; k++) { // pas d'oiseau dans un bosquet en feu
    const x = n.x + (Math.random() - .5) * 50, y = n.y - 30 - Math.random() * 15;
    oiseaux.push({ x, y, vx: 0, vy: 0, vol: false, t: 0, battement: Math.random() * 6 });
  }
  if (ambiance().cendres) for (const d of DECORS.filter(d => d.nom === 'arbreBrule').slice(0, 24)) oiseaux.push({ x: d.x + 8, y: d.y - 30, vx: 0, vy: 0, vol: false, t: 0, battement: Math.random() * 6 }); // corbeaux perchés sur les troncs calcinés
  feuilles = Array.from({ length: 14 }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, v: 12 + Math.random() * 18, a: Math.random() * 6, rot: Math.random() * 6, coul: Math.random() < .5 ? '#8a6a3a' : '#6a7a3a' }));
  if (ambiance().cendres) feuilles = Array.from({ length: 34 }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, v: 6 + Math.random() * 10, a: Math.random() * 6, rot: Math.random() * 6, coul: Math.random() < .6 ? '#a8a39a' : '#d8d4cc', cendre: true })); // forêt brûlée : flocons de cendre
  FOYERS = ambiance().cendres ? DECORS.filter(d => d.nom === 'braises') : []; // foyers qui fument encore
}
function majAmbiance(dt) { // tourne seulement quand la partie avance
  for (const u of etat.unites) {
    if (u.dirVu == null) u.dirVu = u.dir; // demi-tour : petite boucle animée (voir dessinerUnite)
    if (u.dir !== u.dirVu) {
      u.virage = u.virage > 0 ? CONFIG.mouvement.demiTour - u.virage : CONFIG.mouvement.demiTour; u.ancienDir = u.dirVu; u.dirVu = u.dir;
      const T = CONFIG.unites[u.type], r = T.rayon;
      if (!T.vole && estVisible(u.x, u.y)) for (let i = 0; i < CONFIG.mouvement.poussiere; i++) // poussière soulevée par les pattes
        particules.push({ x: u.x + (Math.random() - .5) * r, y: u.y + r * .8, vx: -u.dir * (20 + Math.random() * 40), vy: -15 - Math.random() * 25, t: .35, max: .35, coul: Math.random() < .5 ? '#9a8566' : '#7d6b50', taille: 1.5 + Math.random() * 1.5 });
    }
    if (FOYERS.length && u.chemin.length && !CONFIG.unites[u.type].vole && Math.random() < dt * 4 && estVisible(u.x, u.y)) particules.push({ x: u.x + (Math.random() - .5) * 8, y: u.y + CONFIG.unites[u.type].rayon * .8, vx: -u.dir * (8 + Math.random() * 20), vy: -10 - Math.random() * 14, t: .5, max: .5, coul: Math.random() < .5 ? '#a8a39a' : '#6b665e', taille: 1.6 }); // cendre soulevée sous les pas
    if (u.virage > 0) u.virage -= dt;
    if (u.flash > 0) u.flash -= dt; if (u.hop > 0) u.hop -= dt; if (u.geste > 0) u.geste -= dt; if (u.frappe > 0) u.frappe -= dt; if (u.recul > 0) u.recul -= dt; if (u.cri > 0) u.cri -= dt;
    // Au repos : de temps en temps un petit geste, et parfois l'animal se retourne
    if (u.chemin.length || trouver(u.poursuite) || (u.tache && u.tache.etat === 'recolte')) continue;
    u.repos = (u.repos ?? Math.random() * 6) - dt;
    if (u.repos <= 0) { u.repos = 4 + Math.random() * 6; u.geste = 1; if (Math.random() < .3) u.dir = -u.dir; }
  }
  for (const b of etat.batiments) if (b.flash > 0) b.flash -= dt;
  particules.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; p.t -= dt; });
  particules = particules.filter(p => p.t > 0);
  alertes.forEach(a => a.t -= dt); alertes = alertes.filter(a => a.t > 0);
  for (const o of oiseaux) {
    o.battement += dt * 14;
    if (!o.vol) {
      if (etat.unites.some(u => Math.abs(u.x - o.x) < 80 && Math.abs(u.y - o.y) < 80)) {
        const a = -Math.PI / 2 + (Math.random() - .5) * 1.6;
        o.vol = true; o.vx = Math.cos(a) * 160; o.vy = Math.sin(a) * 160; o.t = 0;
        if (estVisible(o.x, o.y)) son('oiseau', o.x, o.y);
      }
    } else {
      o.t += dt; o.x += o.vx * dt; o.y += o.vy * dt;
      if (o.t > 25) { // revient se poser sur un bosquet
        const sains = etat.noeuds.filter(v => !(v.feu > 0) && !v.ronce), n = sains[Math.floor(Math.random() * sains.length)];
        if (n) { o.x = n.x + (Math.random() - .5) * 50; o.y = n.y - 30 - Math.random() * 15; }
        o.vol = false;
      }
    }
  }
  OBSTACLES.forEach((o, i) => { // un poisson saute de temps en temps
    if (!estEtang(i) || !estVisible(o.x, o.y) || Math.random() > dt * .07) return;
    const a = Math.random() * 6, d = Math.random() * o.r * .5;
    plongeons.push({ x: o.x + Math.cos(a) * d, y: o.y + Math.sin(a) * d * .7, t: 1, dir: Math.random() < .5 ? -1 : 1 });
    son('plouf', o.x, o.y);
  });
  plongeons.forEach(p => p.t -= dt); plongeons = plongeons.filter(p => p.t > 0);
  // Traces de pas et herbe écrasée (seulement là où on voit), ronds sur l'eau près des animaux
  for (const u of etat.unites) {
    if ((u.pas = (u.pas || 0) - dt) > 0 || CONFIG.unites[u.type].vole || !estVisible(u.x, u.y)) continue;
    const bouge = u.chemin.length > 0, combat = !bouge && trouver(u.poursuite) && u.frappe > 0;
    if (bouge) { traces.push({ x: u.x + (Math.random() - .5) * 6, y: u.y + CONFIG.unites[u.type].rayon * .7, t: 8, max: 8, r: u.type === 'tank' || u.type === 'ratel' ? 1.4 : 1 }); u.pas = .5; }
    else if (combat) { traces.push({ x: u.x, y: u.y + 6, t: 30, max: 30, r: 0, ecrase: true }); u.pas = 2; }
    if (bouge && OBSTACLES.some((o, i) => estEtang(i) && Math.hypot(o.x - u.x, o.y - u.y) < o.r + 22) && Math.random() < .5) ronds.push({ x: u.x, y: u.y + 8, t: 1.2 });
  }
  if (traces.length > 250) traces.splice(0, traces.length - 250);
  traces.forEach(p => p.t -= dt); traces = traces.filter(p => p.t > 0);
  OBSTACLES.forEach((o, i) => { if (estEtang(i) && estVisible(o.x, o.y) && Math.random() < dt * .35) { const a = Math.random() * 6, d = Math.random() * o.r * .7; ronds.push({ x: o.x + Math.cos(a) * d, y: o.y + Math.sin(a) * d * .7, t: 1.6 }); } });
  ronds.forEach(p => p.t -= dt); ronds = ronds.filter(p => p.t > 0);
  feuilles.forEach(f => { f.y += f.v * dt; f.a += dt; f.x += Math.sin(f.a) * 18 * dt; f.rot += dt; if (f.y > innerHeight + 10) { f.y = -10; f.x = Math.random() * innerWidth; } });
}
const BANCS = Array.from({ length: 26 }, (_, k) => { const cote = k % 4, f = ((k * 0.618) % 1); // bancs de brume le long des bords de la carte
  return cote === 0 ? [BX0 + f * (BX1 - BX0), BY0] : cote === 1 ? [BX0 + f * (BX1 - BX0), BY1] : cote === 2 ? [BX0, BY0 + f * (BY1 - BY0)] : [BX1, BY0 + f * (BY1 - BY0)]; });
function dessinerBrume() {
  const c = etat.cam, x0 = c.x - 300, y0 = c.y - 300, x1 = c.x + innerWidth / c.z + 300, y1 = c.y + innerHeight / c.z + 300;
  const cendres = ambiance().cendres; ctx.globalAlpha = cendres ? .34 : .16; // forêt brûlée : murs de fumée sombre au bord de la carte
  BANCS.forEach(([bx, by], k) => {
    const x = bx + Math.sin(etat.temps * .05 + k) * 60, y = by + Math.cos(etat.temps * .04 + k * 2) * 40;
    if (x < x0 || x > x1 || y < y0 || y > y1) return;
    ctx.drawImage(cendres ? FUMEE : BRUME, x - 260, y - 150, 520, cendres ? 360 : 300);
  });
  ctx.globalAlpha = 1;
}
function dessinerDecor() { // dans le monde, avant le brouillard
  dessinerBrume();
  if (FOYERS.length) { // forêt brûlée : fumée qui monte des braises et étincelles qui s'envolent (calculé selon le temps, rien à mettre à jour)
    const c = etat.cam, x0 = c.x - 80, y0 = c.y - 40, x1 = c.x + innerWidth / c.z + 80, y1 = c.y + innerHeight / c.z + 200, t = etat.temps;
    FOYERS.forEach((f, i) => {
      if (f.x < x0 || f.x > x1 || f.y < y0 || f.y > y1) return;
      for (let k = 0; k < 3; k++) { // volutes de fumée
        const p = (t * .12 + k / 3 + i * .37) % 1, x = f.x + Math.sin(t * .5 + k * 2 + i) * 10 + p * 26, y = f.y - 8 - p * 120, s = 22 + p * 70;
        ctx.globalAlpha = .2 * Math.sin(p * Math.PI); ctx.drawImage(FUMEE, x - s / 2, y - s / 2, s, s);
      }
      ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 4; k++) { // étincelles
        const p = (t * .35 + k / 4 + i * .61) % 1, x = f.x + Math.sin(t * 2 + k * 3 + i) * 8 + Math.sin(p * 9 + k) * 6, y = f.y - 4 - p * 70;
        ctx.globalAlpha = (1 - p) * .9; ctx.fillStyle = k % 2 ? '#ff8a2a' : '#ffc860'; ctx.fillRect(x, y, 1.8, 1.8);
      }
      ctx.globalCompositeOperation = 'source-over';
    });
    ctx.globalAlpha = 1;
    const C = CARTES[etat.carte];
    ctx.globalCompositeOperation = 'lighter';
    for (const z of C.chaudes || []) { // cendres brûlantes : lueur qui respire
      const p = .5 + .5 * Math.sin(t * 2.2 + z.y), g = ctx.createRadialGradient(z.x, z.y, 0, z.x, z.y, z.r * 1.2);
      g.addColorStop(0, `rgba(255,90,20,${.18 + .14 * p})`); g.addColorStop(1, 'rgba(255,90,20,0)'); ctx.fillStyle = g; ctx.fillRect(z.x - z.r * 1.2, z.y - z.r * 1.2, z.r * 2.4, z.r * 2.4);
    }
    ctx.globalCompositeOperation = 'source-over';
    for (const n of etat.noeuds) if (n.feu > 0 && n.x > x0 && n.x < x1 && n.y > y0 && n.y < y1) for (let k = 0; k < 4; k++) { // fumée épaisse des bosquets en feu
      const p = (t * .15 + k / 4 + n.x * .001) % 1, s = 40 + p * 110; ctx.globalAlpha = .32 * Math.sin(p * Math.PI) * Math.min(1, n.feu / 20);
      ctx.drawImage(FUMEE, n.x + Math.sin(t * .4 + k) * 15 + p * 40 - s / 2, n.y - 50 - p * 170 - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
  }
  for (const p of particules) { ctx.globalAlpha = p.t / p.max; ctx.fillStyle = p.coul; ctx.fillRect(p.x, p.y, p.taille * 1.6, p.taille); }
  ctx.globalAlpha = 1;
  for (const p of plongeons) {
    const k = 1 - p.t;
    ctx.beginPath(); ctx.ellipse(p.x - 15 * p.dir, p.y, 4 + k * 10, (4 + k * 10) * .4, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(200,220,230,${p.t * .6})`; ctx.lineWidth = 1; ctx.stroke();
    if (k < .7) {
      const q = k / .7, fx = p.x + (q - .5) * 30 * p.dir, fy = p.y - Math.sin(q * Math.PI) * 16;
      ovale(ctx, fx, fy, 4, 1.8, '#b8c4c8', Math.cos(q * Math.PI) * -.8 * p.dir);
    }
  }
  for (const o of oiseaux) {
    if (!estVisible(o.x, o.y)) continue;
    const kc = FOYERS.length ? 1.7 : 1, nc = FOYERS.length ? '#0e0d0c' : '#2a2620'; // forêt brûlée : de gros corbeaux noirs
    ctx.strokeStyle = FOYERS.length ? '#0e0d0c' : '#1c1a16'; ctx.lineWidth = 1.4 * kc;
    if (o.vol) { const b = Math.sin(o.battement) * 3 * kc; ctx.beginPath(); ctx.moveTo(o.x - 5 * kc, o.y - b); ctx.lineTo(o.x, o.y); ctx.lineTo(o.x + 5 * kc, o.y - b); ctx.stroke(); }
    else { ovale(ctx, o.x, o.y, 2.6 * kc, 1.8 * kc, nc); rond(ctx, o.x + 2 * kc, o.y - 1.5 * kc, 1.2 * kc, nc); if (FOYERS.length) { ctx.fillStyle = '#4a4036'; ctx.beginPath(); ctx.moveTo(o.x + 3.5 * kc, o.y - 1.8 * kc); ctx.lineTo(o.x + 5.5 * kc, o.y - 1.2 * kc); ctx.lineTo(o.x + 3.4 * kc, o.y - .9 * kc); ctx.fill(); } }
  }
}

// --- Cycle jour/nuit (purement visuel) ---
const nuit = () => Math.max(0, -Math.cos((etat.temps % 300) / 300 * Math.PI * 2)) ** 1.2; // 0 le jour, 1 au cœur de la nuit
function dessinerNuitEtFeuilles() { // en coordonnées écran
  const n = nuit(), c = etat.cam, cendres = ambiance().cendres;
  if (cendres) { ctx.fillStyle = `rgba(255,110,40,${.07 + .03 * Math.sin(etat.temps * .3)})`; ctx.fillRect(0, 0, innerWidth, innerHeight); } // forêt brûlée : lumière orangée de fin d'incendie
  if (n > .02) {
    ctx.fillStyle = cendres ? `rgba(40,8,6,${n * .45})` : `rgba(8,14,38,${n * .4})`; // nuit plus rouge sur la forêt brûlée ctx.fillRect(0, 0, innerWidth, innerHeight);
    ctx.globalCompositeOperation = 'lighter';
    for (const b of etat.batiments) {
      if (b.camp !== 'bleu' && !estVisible(b.x, b.y)) continue;
      const sx = (b.x - c.x) * c.z, sy = (b.y - c.y) * c.z, r = tailleBat(b) * 2.2 * c.z;
      if (sx < -r || sy < -r || sx > innerWidth + r || sy > innerHeight + r) continue;
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);
      g.addColorStop(0, `rgba(255,150,60,${n * .28})`); g.addColorStop(1, 'rgba(255,150,60,0)');
      ctx.fillStyle = g; ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
    }
    for (const f of FOYERS) { // forêt brûlée : les braises rougeoient la nuit
      const sx = (f.x - c.x) * c.z, sy = (f.y - c.y) * c.z, r = 40 * c.z; if (sx < -r || sy < -r || sx > innerWidth + r || sy > innerHeight + r || !estExplore(f.x, f.y)) continue;
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r); g.addColorStop(0, `rgba(255,110,30,${n * .45})`); g.addColorStop(1, 'rgba(255,110,30,0)'); ctx.fillStyle = g; ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
    }
    if (n > .2) for (const nd of etat.noeuds) { // lucioles autour des bosquets
      if (!estVisible(nd.x, nd.y)) continue;
      for (let k = 0; k < 4; k++) {
        const t = etat.temps, x = nd.x + Math.sin(t * .6 + k * 2.3 + nd.x) * 55, y = nd.y - 15 + Math.cos(t * .8 + k * 1.7) * 35;
        const sx = (x - c.x) * c.z, sy = (y - c.y) * c.z; if (sx < -10 || sy < -10 || sx > innerWidth + 10 || sy > innerHeight + 10) continue;
        ctx.globalAlpha = (n - .2) * 1.25 * (.5 + .5 * Math.sin(t * 3 + k * 1.9 + nd.y)); ctx.drawImage(LUEUR, sx - 8, sy - 8, 16, 16);
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  for (const f of feuilles) {
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.globalAlpha = .55;
    ovale(ctx, 0, 0, 4, 2, f.coul); ctx.restore();
  }
  ctx.globalAlpha = 1;
}

// --- Vitesse de jeu et pause ---
let vitesse = 1, pauseJeu = false;
const VITESSES = [1, 1.5, 2, 3]; // ×3 ajouté le 21/12/2026 (partout, campagne comprise)
function changerVitesse() { if (estInvite()) { signaler("C'est l'hôte qui règle la vitesse"); return; } vitesse = VITESSES[(VITESSES.indexOf(vitesse) + 1) % VITESSES.length]; $('val-vitesse').textContent = '×' + fmt(vitesse); }
function basculerPause(force) {
  if (estInvite() && force == null) { signaler("C'est l'hôte qui met la partie en pause"); return; }
  pauseJeu = force ?? !pauseJeu;
  $('bandeau-pause').classList.toggle('on', pauseJeu); $('btn-rejouer-pause').hidden = COOP.actif; // à plusieurs, on ne relance pas la partie des autres
  $('btn-pause').setAttribute('aria-pressed', pauseJeu);
  $('btn-pause').firstChild.textContent = pauseJeu ? 'Reprendre ' : 'Pause ';
}
$('btn-pause').addEventListener('click', () => basculerPause());
$('btn-vitesse').addEventListener('click', changerVitesse);
$('btn-son').addEventListener('click', () => {
  const actif = PREFS.sons || PREFS.musique;
  PREFS.sons = PREFS.musique = !actif; sauverPrefs(); majVolumes(); majOptionsMenu();
});

// --- Infobulles sur les boutons d'entraînement et de construction ---
const infobulle = $('infobulle');
function texteInfo(cle, batiment) {
  if (batiment) {
    const B = CONFIG.batiments[cle];
    return `<b>${B.nom}</b><span>${B.role}</span><span>PV ${B.pv} · Vision ${B.vision}${B.degats ? ` · Dégâts ${B.degats} · Portée ${B.portee}` : ''}${B.population ? ` · +${B.population} population` : ''}</span><span>${prix(B.cout)} · ${B.temps} s de construction</span>`;
  }
  const U = CONFIG.unites[cle];
  return `<b>${U.nom}</b><span>${U.role}</span><span>PV ${U.pv} · Dégâts ${U.degats} · DPS ${fmt((U.degats / U.cadence).toFixed(1))}</span><span>Portée ${U.portee} · Vitesse ${U.vitesse} · Vision ${U.vision}</span><span>${prix(U.cout)} · ${U.temps} s d'entraînement</span>`;
}
function montrerInfo(e) {
  const b = e.target.closest && e.target.closest('[data-prod],[data-construire]');
  if (!b) { infobulle.classList.remove('on'); return; }
  infobulle.innerHTML = texteInfo(b.dataset.prod || b.dataset.construire, !!b.dataset.construire);
  const r = b.getBoundingClientRect();
  infobulle.style.left = clamp(r.left, 8, innerWidth - 268) + 'px';
  infobulle.style.bottom = (innerHeight - r.top + 8) + 'px';
  infobulle.classList.add('on');
}
panneau.addEventListener('pointerover', montrerInfo);
panneau.addEventListener('focusin', montrerInfo);
panneau.addEventListener('pointerleave', () => infobulle.classList.remove('on'));
panneau.addEventListener('focusout', () => infobulle.classList.remove('on'));

// --- Options du menu : nom et couleur du clan, musique, sons ---
function majClanHUD() { $('nom-clan').textContent = PREFS.nomClan || 'Clan du Lac'; }
function majOptionsMenu() {
  document.querySelectorAll('[data-opt]').forEach(b => b.setAttribute('aria-pressed', !!PREFS[b.dataset.opt]));
  document.querySelectorAll('[data-couleur]').forEach(b => b.setAttribute('aria-pressed', b.dataset.couleur === PREFS.couleur));
  for (const [id, cle] of [['vol-musique', 'volMusique'], ['vol-sons', 'volSons']]) { const el = $(id); if (el) { el.value = PREFS[cle]; $(id + '-val').textContent = PREFS[cle] + ' %'; } }
  $('btn-son').setAttribute('aria-pressed', PREFS.sons || PREFS.musique);
  $('btn-son').textContent = PREFS.sons || PREFS.musique ? 'Son' : 'Son coupé';
}
$('couleurs-clan').innerHTML = Object.entries(COULEURS_CLAN).map(([k, c]) =>
  `<button type="button" data-couleur="${k}" aria-pressed="false" title="${c.nom}" aria-label="Couleur ${c.nom}" style="background:${c.clair}"></button>`).join('');
$('couleurs-clan').addEventListener('click', e => { const b = e.target.closest('[data-couleur]'); if (!b) return; PREFS.couleur = b.dataset.couleur; sauverPrefs(); appliquerCouleurClan(); majOptionsMenu(); });
document.querySelectorAll('[data-opt]').forEach(b => b.addEventListener('click', () => { PREFS[b.dataset.opt] = !PREFS[b.dataset.opt]; sauverPrefs(); initAudio(); majVolumes(); majOptionsMenu(); }));
for (const [id, cle] of [['vol-musique', 'volMusique'], ['vol-sons', 'volSons']]) $(id).addEventListener('input', e => { PREFS[cle] = +e.target.value; $(id + '-val').textContent = PREFS[cle] + ' %'; sauverPrefs(); initAudio(); majVolumes(); });
$('nom-clan-input').value = PREFS.nomClan;
$('nom-clan-input').addEventListener('input', e => { PREFS.nomClan = e.target.value.trim().slice(0, 24) || 'Clan du Lac'; sauverPrefs(); majClanHUD(); });
