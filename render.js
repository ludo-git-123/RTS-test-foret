// --- Icônes pour l'interface (générées une fois) ---
const ICONES = {};
// Dessins des améliorations de la Forge : médaillon de bois cerclé d'or, l'objet au centre ; niveau 2 = deux pastilles d'or et un halo
function dessinerIconeAmelio(g, cle) {
  const A = CONFIG.ameliorations[cle], n2 = !!(A && A.requiert);
  g.save(); g.translate(48, 48);
  const fond = g.createRadialGradient(-10, -14, 4, 0, 0, 44); fond.addColorStop(0, '#4a3a28'); fond.addColorStop(1, '#1c150e');
  g.beginPath(); g.arc(0, 0, 42, 0, 7); g.fillStyle = fond; g.fill();
  g.lineWidth = 4; g.strokeStyle = n2 ? '#e8c463' : '#a8863f'; g.stroke();
  if (n2) { const h = g.createRadialGradient(0, 0, 10, 0, 0, 40); h.addColorStop(0, 'rgba(255,190,80,.28)'); h.addColorStop(1, 'rgba(255,190,80,0)'); g.fillStyle = h; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill(); }
  const acier = (x1, y1, x2, y2) => { const l = g.createLinearGradient(x1, y1, x2, y2); l.addColorStop(0, '#f1f3f5'); l.addColorStop(.5, '#a9b1b9'); l.addColorStop(1, '#5d656d'); return l; };
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (cle.startsWith('griffes')) { // trois griffes d'acier recourbées
    for (let i = -1; i <= 1; i++) {
      g.save(); g.translate(i * 14, 4); g.rotate(i * .18);
      g.beginPath(); g.moveTo(-6, 20); g.quadraticCurveTo(-8, -6, 8, -26); g.quadraticCurveTo(0, -4, 6, 20); g.closePath();
      g.fillStyle = acier(-8, -26, 8, 20); g.fill(); g.strokeStyle = '#2a2420'; g.lineWidth = 1.6; g.stroke();
      g.restore();
    }
    if (n2) { g.strokeStyle = 'rgba(200,40,30,.85)'; g.lineWidth = 3; g.beginPath(); for (let i = -1; i <= 1; i++) { g.moveTo(i * 14 + 2, -18); g.lineTo(i * 14 + 6, -6); } g.stroke(); } // trace de sang
  } else if (cle === 'fourrures') { // peau épaisse posée sur un bouclier rond
    g.beginPath(); g.arc(0, 2, 26, 0, 7); g.fillStyle = '#6b4a2e'; g.fill(); g.strokeStyle = '#2a1a0e'; g.lineWidth = 2; g.stroke();
    g.strokeStyle = '#c9a45c'; g.lineWidth = 3; g.beginPath(); g.arc(0, 2, 20, 0, 7); g.stroke();
    for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2, r = 8 + (k % 3) * 5; g.strokeStyle = k % 2 ? '#a3784d' : '#4a2f19'; g.lineWidth = 2; g.beginPath(); g.moveTo(Math.cos(a) * r, 2 + Math.sin(a) * r); g.lineTo(Math.cos(a + .25) * (r + 7), 2 + Math.sin(a + .25) * (r + 7)); g.stroke(); }
  } else if (cle.startsWith('piquants')) { // faisceau de piquants en éventail
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * .2; g.save(); g.translate(0, 22); g.rotate(a + Math.PI / 2);
      g.strokeStyle = '#2a2420'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -36); g.stroke();
      g.strokeStyle = '#e4dccb'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(0, -22); g.lineTo(0, -36); g.stroke();
      if (n2) { g.fillStyle = acier(-3, -46, 3, -36); g.beginPath(); g.moveTo(-3, -36); g.lineTo(0, -47); g.lineTo(3, -36); g.closePath(); g.fill(); }
      g.restore();
    }
    g.fillStyle = '#7a5a36'; g.beginPath(); g.ellipse(0, 22, 10, 5, 0, 0, 7); g.fill(); g.strokeStyle = '#c9a45c'; g.lineWidth = 2; g.stroke(); // lien de cuir
  } else if (cle === 'cuirasses') { // plastron d'acier riveté
    g.beginPath(); g.moveTo(-24, -20); g.quadraticCurveTo(0, -30, 24, -20); g.lineTo(20, 10); g.quadraticCurveTo(0, 30, -20, 10); g.closePath();
    g.fillStyle = acier(-24, -28, 20, 24); g.fill(); g.strokeStyle = '#2a2420'; g.lineWidth = 2; g.stroke();
    g.strokeStyle = 'rgba(40,40,45,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -25); g.lineTo(0, 22); g.stroke();
    g.fillStyle = '#c9a45c'; for (const [x, y] of [[-18, -16], [18, -16], [-15, 6], [15, 6], [0, -22]]) { g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill(); }
  } else if (cle === 'haches') { // hache de castor, lame brillante
    g.save(); g.rotate(-.5);
    g.strokeStyle = '#6b4626'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 30); g.lineTo(0, -26); g.stroke();
    g.beginPath(); g.moveTo(2, -26); g.quadraticCurveTo(26, -30, 24, -8); g.quadraticCurveTo(14, -12, 2, -8); g.closePath();
    g.fillStyle = acier(2, -30, 24, -8); g.fill(); g.strokeStyle = '#2a2420'; g.lineWidth = 1.6; g.stroke();
    g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(22, -24); g.quadraticCurveTo(25, -16, 22, -10); g.stroke();
    g.restore();
    g.fillStyle = '#c9a45c'; g.beginPath(); g.ellipse(-16, 20, 9, 4, -.4, 0, 7); g.fill(); // copeau
  } else if (cle === 'murailles') { // tour de pierre crénelée
    g.fillStyle = '#8d877d'; g.fillRect(-18, -20, 36, 46);
    for (let x = -18; x < 18; x += 12) g.fillRect(x, -30, 8, 12);
    g.strokeStyle = 'rgba(40,36,30,.7)'; g.lineWidth = 1.5;
    for (let y = -14; y < 26; y += 9) { g.beginPath(); g.moveTo(-18, y); g.lineTo(18, y); g.stroke(); for (let x = -18 + (y % 2 ? 6 : 0); x < 18; x += 12) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 9); g.stroke(); } }
    g.fillStyle = '#1c150e'; g.beginPath(); g.moveTo(-6, 26); g.lineTo(-6, 12); g.arc(0, 12, 6, Math.PI, 0); g.lineTo(6, 26); g.fill();
    g.fillStyle = '#4f7fc4'; g.beginPath(); g.moveTo(2, -30); g.lineTo(2, -44); g.lineTo(16, -40); g.lineTo(2, -36); g.fill(); g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(2, -30); g.lineTo(2, -46); g.stroke();
  }
  if (n2) { g.fillStyle = '#e8c463'; g.strokeStyle = '#3a2a10'; g.lineWidth = 1.5; for (const x of [-7, 7]) { g.beginPath(); g.arc(x, 34, 4.2, 0, 7); g.fill(); g.stroke(); } } // niveau II
  g.restore();
}
function icone(cle) {
  if (cle in ICONES) return ICONES[cle];
  let url = '';
  try {
    const c = document.createElement('canvas'); c.width = c.height = 96;
    const g = c.getContext('2d');
    const rouge = cle.startsWith('r-'), type = rouge ? cle.slice(2) : cle, camp = rouge ? 'rouge' : 'bleu';
    if (cle.startsWith('am-')) dessinerIconeAmelio(g, cle.slice(3));
    else if (cle === 'bois') { g.translate(48, 50); buche(g, -4, 10, 28, -.25); buche(g, 4, -12, 26, -.25); }
    else if (cle.startsWith('sk-')) { const [, skin, reste] = cle.match(/^sk-([a-z]+)-(.*)$/), r2 = reste.startsWith('r-'); g.translate(46, 62); g.scale(1.8, 1.8); dessinerCreature(g, { skin, type: r2 ? reste.slice(2) : reste, camp: r2 ? 'rouge' : 'bleu', anim: 0, pv: 1, pvMax: 1, x: 0, y: 0 }, false); }
    else if (CONFIG.unites[type]) { g.translate(46, 62); g.scale(1.8, 1.8); dessinerAnimal(g, type, camp, 0, false, false); }
    else { g.translate(48, 56); dessinerBatimentForme(g, type, camp, 36); }
    url = c.toDataURL();
  } catch (e) { url = ''; }
  return (ICONES[cle] = url);
}

function barreVie(x, y, w, ratio) {
  ctx.fillStyle = 'rgba(0,0,0,.85)'; ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, 6);
  ctx.fillStyle = ratio > .5 ? '#7a9a4a' : ratio > .25 ? '#c9a03c' : '#b23a30';
  ctx.fillRect(x - w / 2, y, w * Math.max(0, ratio), 4);
}
function etiquette(texte, x, y) {
  ctx.font = '700 13px "Cinzel", serif';
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(10,8,5,.85)'; ctx.strokeText(texte, x, y);
  ctx.fillStyle = '#d9cdb2'; ctx.fillText(texte, x, y);
}

const estAllie = u => u.camp === 'bleu' && (u.f ? true : COOP.actif && COOP.partenaire && u.j && u.j !== COOP.moi); // animal de l'ami (coop) ou d'un bot allié
function dessinerUnite(u) {
  const T = CONFIG.unites[u.type], r = T.rayon * (u.chef ? echelleBoss(u) : u.esprit ? 1.9 : u.vipereT > 0 ? 1.6 : 1), s = r / 11, bouge = u.chemin.length > 0;
  const actif = u.sel || u.id === inspecte;
  if (u.esprit > 0) { // GRAND ESPRIT : halo bleu pâle et volutes de brume qui montent (dessin simple, aucune image)
    const t = etat.temps, ap = Math.min(1, u.esprit / 1.5, (20 - u.esprit) / 1);
    const g = ctx.createRadialGradient(u.x, u.y - r * .3, r * .3, u.x, u.y - r * .3, r * 2.6);
    g.addColorStop(0, `rgba(170,225,255,${.35 * ap})`); g.addColorStop(1, 'rgba(120,180,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(u.x, u.y - r * .3, r * 2.6, r * 2.1, 0, 0, Math.PI * 2); ctx.fill();
    for (let k = 0; k < 9; k++) { const p = (t * .55 + k / 9) % 1, ang = k * 2.4; rond(ctx, u.x + Math.cos(ang) * r * (.9 + p * .5) + Math.sin(t * 2 + k) * 4, u.y + r * .6 - p * r * 3, r * (.22 + .25 * (1 - p)), `rgba(200,235,255,${.35 * (1 - p) * ap})`); }
    ctx.beginPath(); ctx.ellipse(u.x, u.y + r * .85, r * (1.4 + .1 * Math.sin(t * 3)), r * .5, 0, 0, Math.PI * 2); ctx.strokeStyle = `rgba(190,230,255,${.6 * ap})`; ctx.lineWidth = 2; ctx.stroke();
  } else ovale(ctx, u.x + 3, u.y + r * .85, r * 1.35, r * .44, 'rgba(0,0,0,.16)'); // ombre douce
  if (u.vipereT > 0) { const k = .5 + .5 * Math.sin(etat.temps * 6); ctx.beginPath(); ctx.ellipse(u.x, u.y + r * .85, r * (1.9 + .2 * k), r * .7, 0, 0, Math.PI * 2); ctx.fillStyle = `rgba(126,224,90,${.18 + .12 * k})`; ctx.fill(); ctx.strokeStyle = 'rgba(160,255,120,.8)'; ctx.lineWidth = 2; ctx.stroke(); } // aura de la vipère spectrale
  if (u.camp === 'bleu' && etat.augment && u.type !== 'ouvrier') { const A = CONFIG.augments[etat.augment]; ctx.beginPath(); ctx.ellipse(u.x, u.y + r * .85, r * (1.5 + .12 * Math.sin(etat.temps * 4)), r * .55, 0, 0, Math.PI * 2); ctx.strokeStyle = A.couleur; ctx.globalAlpha = .75; ctx.lineWidth = 2.5; ctx.stroke(); ctx.globalAlpha = 1; } // halo de l'augmentation
  ovale(ctx, u.x + 1.5, u.y + r * .85, r * .95, r * .28, 'rgba(0,0,0,.3)');
  ctx.beginPath(); ctx.ellipse(u.x, u.y + r * .85, r * 1.25, r * .45, 0, 0, Math.PI * 2);
  const AL = estAllie(u) ? CONFIG.coop.allie : null; // coop : animaux de l'ami en jaune
  if (AL && AL.fond) { ctx.globalAlpha = AL.fond; ctx.fillStyle = AL.couleur; ctx.fill(); ctx.globalAlpha = 1; }
  ctx.strokeStyle = u.sel ? '#e6dcc6' : u.id === inspecte ? '#e08a80' : AL ? AL.couleur : equipe(u.camp);
  ctx.lineWidth = AL ? AL.epaisseur : actif ? 2.2 : 1.6; ctx.stroke();
  if (etat.rune > 0 && u.camp === 'bleu' && u.type !== 'ouvrier') { // pierre runique : anneau bleu clair
    ctx.beginPath(); ctx.ellipse(u.x, u.y + r * .85, r * 1.45, r * .52, 0, 0, Math.PI * 2); ctx.strokeStyle = `rgba(143,216,255,${.35 + .2 * Math.sin(etat.temps * 5)})`; ctx.lineWidth = 1.5; ctx.stroke();
  }
  if (u.rage > 0) { // rage du ratel : anneau rouge qui pulse
    ctx.beginPath(); ctx.ellipse(u.x, u.y + r * .85, r * (1.6 + Math.sin(etat.temps * 14) * .15), r * .6, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(230,70,40,.8)'; ctx.lineWidth = 2.4; ctx.stroke();
  }
  const saut = (CONFIG.unites[u.type].vole ? -26 - Math.sin(etat.temps * 2 + u.id) * 2.5 : bouge ? -Math.abs(Math.sin(u.anim)) * 1.7 * s : 0) - (u.hop > 0 ? Math.sin(Math.min(1, u.hop / .3) * Math.PI) * 5.5 * s : 0);
  const souffle = bouge ? 1 : 1 + Math.sin(etat.temps * 2.2 + u.id) * .015; // respiration au repos
  const A = CONFIG.apparence.attaque, rq = u.recul > 0 && u.recul <= .15 ? Math.sin(u.recul / .15 * Math.PI) : 0, rx = rq ? u.reculDir * rq * A.recul : 0;
  let bx = 0, by = 0, tour = 0;
  if (u.saut > 0) { // grand bond depuis le bastion (son ombre l'attend déjà au sol)
    const p = 1 - u.saut / u.sautMax;
    bx = (u.sautDe.x - u.x) * (1 - p); by = (u.sautDe.y - u.y) * (1 - p) - Math.sin(p * Math.PI) * CONFIG.heros.arrivee.hauteur; tour = (p - .5) * .9;
  }
  if (u.esprit > 0) by -= 10 + Math.sin(etat.temps * 2.4 + u.id) * 5; // le Grand Esprit flotte
  ctx.save(); ctx.translate(u.x + rx + bx, u.y + saut + by); if (tour) ctx.rotate(tour);
  if (rq && !T.vole) ctx.rotate(u.reculDir * rq * A.bascule); // touché : il bascule en arrière
  let fx = u.dir;
  if (u.virage > 0 && u.ancienDir) { // demi-tour : boucle vers l'avant de l'écran, petit bond, il se retourne au sommet (corps un peu de face)
    const M = CONFIG.mouvement, f = 1 - u.virage / M.demiTour, b = Math.sin(f * Math.PI), k = bouge ? 1 : .35;
    if (f < .5) fx = u.ancienDir;
    ctx.translate(u.ancienDir * b * r * M.boucle * k, b * r * M.plongee * k - b * r * M.saut);
    ctx.rotate(u.ancienDir * b * .12);
    fx *= 1 - b * .3;
  }
  ctx.scale(fx * s, s * souffle);
  if (u.frappe > 0) { // animation d'attaque : l'image en cache est seulement déplacée / tournée (aucun coût)
    // trois temps : il prend son élan (recule, se ramasse), frappe d'un coup sec, puis revient
    const f = 1 - u.frappe / A.duree, sorte = T.attaque, I = A.impact, lisse = x => x * x * (3 - 2 * x);
    const v = (f < I * .8 ? -.35 * lisse(f / (I * .8)) : f < I ? -.35 + 1.35 * (1 - (1 - (f - I * .8) / (I * .2)) ** 2) : 1 - lisse((f - I) / (1 - I))) * A.force;
    const elan = Math.max(0, -v) / .35;
    if (sorte === 'gland') { ctx.translate(-2 * Math.sin(f * Math.PI), -2.5 * Math.sin(f * Math.PI)); ctx.rotate(-.12 * Math.sin(f * Math.PI)); } // se dresse et lance
    else if (u.type === 'heros' || u.type === 'ratel') { ctx.translate(9 * v, -3 * Math.max(0, v)); ctx.rotate(.14 * v + .1 * Math.sin(f * Math.PI * 4) * Math.max(0, v)); } // ratel : bond et coups de tête
    else if (sorte === 'griffe') { ctx.translate(8 * v, -3 * Math.max(0, v) + 1.5 * elan); ctx.rotate(.13 * v); ctx.scale(1, 1 - .06 * elan); } // se ramasse puis bondit, museau vers la proie
    else if (sorte === 'coup') { // l'ours se cabre haut, puis abat ses pattes de tout son poids
      const cabre = f < I ? lisse(f / I) : 1 - lisse(Math.min(1, (f - I) / .2));
      ctx.translate(4 * Math.max(0, v), 0); ctx.rotate(-.42 * cabre * A.force + .08 * Math.max(0, v));
    }
    else if (sorte === 'morsure') { ctx.translate(4 * v, 0); ctx.rotate(.1 * v); }                         // petit coup de dents
    else if (sorte === 'piquant') { const p = Math.sin(f * Math.PI) * A.force; ctx.translate(-2.5 * p, 0); ctx.scale(1 + .05 * p, 1 + .07 * p); }    // recule et se hérisse
  }
  if (u.type === 'heros' || u.type === 'ratel') { // petites animations (héros et ratels) (l'image en cache est seulement bougée : aucun coût)
    if (u.cri > 0) { const f = 1 - u.cri / .5; ctx.rotate(-.32 * Math.sin(f * Math.PI)); ctx.translate(0, -3 * Math.sin(f * Math.PI)); } // se dresse en rugissant (début de la rage)
    if (u.rage > 0) ctx.translate(Math.sin(etat.temps * 61) * .7, Math.cos(etat.temps * 53) * .5);                                         // tremble de rage
    else if (!bouge && u.geste > 0) ctx.rotate(Math.sin((1 - u.geste) * Math.PI * 6) * .06 * u.geste);                                  // au repos : s'ébroue
  }
  if (u.esprit > 0) { // corps de fantôme : bleu pâle, translucide, qui scintille, puis une passe lumineuse
    const ap = Math.min(1, u.esprit / 1.5, (20 - u.esprit) / 1), fl = .5 + .12 * Math.sin(etat.temps * 9 + u.id) + .06 * Math.sin(etat.temps * 23);
    // 21/12/2026 : teinte bleue SANS ctx.filter (non géré par Safari) : l'animal est dessiné dans un petit canvas, coloré en bleu pâle (source-atop), puis posé translucide
    const mt = ctx.getTransform(), sc = Math.min(3, Math.hypot(mt.a, mt.b) || 1), S = 260, W = Math.ceil(S * sc);
    if (!window.ESPRIT_CV) window.ESPRIT_CV = document.createElement('canvas');
    const cv = window.ESPRIT_CV; if (cv.width !== W) cv.width = cv.height = W;
    const c2 = cv.getContext('2d'); c2.setTransform(1, 0, 0, 1, 0, 0); c2.clearRect(0, 0, W, W);
    c2.save(); c2.translate(W / 2, W / 2); c2.scale(sc, sc);
    dessinerAnimal(c2, u.type, u.camp, u.anim, bouge, false, u.geste || 0);
    c2.restore(); c2.globalCompositeOperation = 'source-atop'; c2.fillStyle = 'rgba(165,212,255,.8)'; c2.fillRect(0, 0, W, W); c2.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.scale(1 / sc, 1 / sc);
    ctx.globalAlpha = fl * ap; ctx.drawImage(cv, -W / 2, -W / 2);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .22 * ap; ctx.drawImage(cv, -W / 2, -W / 2);
    ctx.restore(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }
  else if (u.vipereT > 0) dessinerCreature(ctx, { ...u, skin: 'vipere' }, bouge); // Esprit de la vipère : le héros devient un serpent
  else if (u.skin) dessinerCreature(ctx, u, bouge); else dessinerAnimal(ctx, u.type, u.camp, u.anim, bouge, u.charge > 0, u.geste || 0);
  if (u.flash > 0 && u.flash <= .12 && !u.esprit) { // touché : l'animal s'éclaire un instant (sa propre image redessinée en mode « lumière »)
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = u.flash / .12 * .55;
    if (u.vipereT > 0) dessinerCreature(ctx, { ...u, skin: 'vipere' }, bouge);
    else if (u.skin) dessinerCreature(ctx, u, bouge); else dessinerAnimal(ctx, u.type, u.camp, u.anim, bouge, false);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }
  ctx.restore();
  if (AL && AL.marque) { const my = u.y - r * 1.9 - (u.pv < pvMax(u) || actif ? 16 : 6) + saut; ctx.fillStyle = AL.couleur; ctx.strokeStyle = 'rgba(20,14,6,.85)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(u.x, my - 4.5); ctx.lineTo(u.x + 3.5, my); ctx.lineTo(u.x, my + 4.5); ctx.lineTo(u.x - 3.5, my); ctx.closePath(); ctx.fill(); ctx.stroke(); } // petit losange : animal de ton ami
  if (u.pv < pvMax(u) || actif || u.chef || u.type === 'heros') barreVie(u.x, u.y - r * 1.9 - 8, r * 2.6, u.pv / pvMax(u));
  if (u.chef) etiquette(bossDe(u).nom.toUpperCase(), u.x, u.y - r * 1.9 - 14);
  else if (u.type === 'ouvrier' && u.passif && u.camp === 'bleu') { // blessé du convoi : petite croix de soin, pour ne pas le confondre avec un castor au repos
    const cy = u.y - r * 1.9 - 18; rond(ctx, u.x, cy, 7.5, 'rgba(14,20,12,.85)'); rond(ctx, u.x, cy, 6.3, '#f1ead8');
    ctx.fillStyle = '#4c9a55'; ctx.fillRect(u.x - 1.4, cy - 4.2, 2.8, 8.4); ctx.fillRect(u.x - 4.2, cy - 1.4, 8.4, 2.8);
  }
  else if (u.type === 'heros') etiquette(u.nom.toUpperCase(), u.x, u.y - r * 1.9 - 14);
  for (let i = 0; i < rangVeteran(u); i++) { // galons de vétéran
    const gx = u.x - r * 1.3 - 4, gy = u.y - r * 1.9 - 6 + i * 4;
    ctx.strokeStyle = '#d8b864'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(gx - 3, gy - 2); ctx.lineTo(gx, gy + 1); ctx.lineTo(gx + 3, gy - 2); ctx.stroke();
  }
}

let chantiersActifs = new Set(); // chantiers où un castor travaille (les autres affichent « en pause »)
// Mousse au pied des murs, fissures et suie quand il est abîmé, fumée du bastion (rien n'est gardé en mémoire)
function usure(b, h) {
  const T = CONFIG.batiments[b.type], v = b.pv / T.pv, s = b.id * 37;
  for (let k = 0; k < 3; k++) { const x = (((s + k * 53) % 100) / 100 - .5) * h * 1.6; ovale(ctx, x, h * .66, h * .16, h * .06, 'rgba(78,104,52,.55)'); }
  if (v < .6) { // fissures et suie
    ctx.strokeStyle = 'rgba(20,14,10,.75)'; ctx.lineWidth = 1.3; ctx.beginPath();
    ctx.moveTo(-h * .3, -h * .2); ctx.lineTo(-h * .18, h * .02); ctx.lineTo(-h * .26, h * .2);
    ctx.moveTo(h * .35, -h * .05); ctx.lineTo(h * .22, h * .18); ctx.stroke();
    ovale(ctx, h * .1, -h * .1, h * .3, h * .18, 'rgba(15,10,8,.25)');
  }
  const feu = v < .3, chem = b.type === 'qg' ? [-h * .3, -h * .85] : feu ? [0, -h * .3] : null;
  if (chem && !b.enChantier) fumee(chem[0], chem[1], h * .1, feu);
  if (feu) { const f = 1 + Math.sin(etat.temps * 18 + b.id) * .2; ovale(ctx, h * .05, -h * .2, h * .07 * f, h * .12 * f, 'rgba(240,140,50,.8)'); ovale(ctx, h * .05, -h * .17, h * .035, h * .06, 'rgba(255,220,120,.9)'); }
}
function fumee(x, y, r, sombre) { // quatre bouffées qui montent et partent avec le vent
  for (let k = 0; k < 4; k++) {
    const p = (etat.temps * .22 + k / 4) % 1;
    ctx.globalAlpha = (sombre ? .45 : .28) * (1 - p) * Math.min(1, p * 5);
    rond(ctx, x + p * 26 + Math.sin(p * 5 + k) * 3, y - p * 55, r * (1 + p * 2.2), sombre ? '#2a2622' : '#a9a398');
  }
  ctx.globalAlpha = 1;
}
function dessinerBatiment(b, z) {
  const T = CONFIG.batiments[b.type], h = T.taille / 2;
  if (b.sel || b.id === inspecte) {
    ctx.strokeStyle = b.sel ? '#e6dcc6' : '#e08a80'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 5]);
    ctx.strokeRect(b.x - h - 6, b.y - h - 6, T.taille + 12, T.taille + 12); ctx.setLineDash([]);
    if (T.portee) { ctx.beginPath(); ctx.arc(b.x, b.y, T.portee, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(230,220,198,.25)'; ctx.lineWidth = 1.5; ctx.stroke(); }
  }
  ovale(ctx, b.x + h * .35, b.y + h * .6, h * 1.2, h * .45, 'rgba(0,0,0,.2)'); // ombre portée (soleil en haut à gauche)
  ctx.beginPath(); ctx.ellipse(b.x, b.y + h * .72, h * 1.12, h * .36, 0, 0, Math.PI * 2);
  const proprio = b.camp === 'bleu' && b.f ? CONFIG.coop.allie : etat.alliesN > 1 && b.camp === 'bleu' && b.j ? (b.j === COOP.moi ? CONFIG.coop.moi : CONFIG.coop.allie) : COOP.actif && COOP.partenaire && b.camp === 'bleu' && b.j ? (b.j === COOP.moi ? CONFIG.coop.moi : CONFIG.coop.allie) : null; // coop : à qui est ce bâtiment ? (QG et départ : à personne, partagés)
  if (proprio) { ctx.globalAlpha = .2; ctx.fillStyle = proprio.couleur; ctx.fill(); ctx.globalAlpha = 1; }
  ctx.strokeStyle = proprio ? proprio.couleur : equipe(b.camp); ctx.lineWidth = proprio ? 3 : 2; ctx.globalAlpha = proprio ? .95 : .6; ctx.stroke(); ctx.globalAlpha = 1;
  ctx.save(); ctx.translate(b.x, b.y);
  if (b.enChantier) {
    // Chantier : le bâtiment sort de terre peu à peu (la partie bâtie est découpée de bas en haut)
    const r = clamp(b.construction / T.temps, 0, 1), bas = h * .85, haut = -h * 1.5, front = bas - (bas - haut) * (.08 + .92 * r);
    ctx.globalAlpha = 0.26; dessinerBatimentForme(ctx, b.type, b.camp, h); // silhouette du plan
    ctx.globalAlpha = 0.95;
    ctx.save(); ctx.beginPath(); ctx.rect(-h * 1.3, front, h * 2.6, bas - front + h); ctx.clip();
    dessinerBatimentForme(ctx, b.type, b.camp, h);
    ctx.restore();
    trait(ctx, -h * .95, front, h * .95, front, 'rgba(216,184,100,.85)', 2.5); // planche du front de taille
  } else { dessinerBatimentForme(ctx, b.type, b.camp, h); feuxBatiment(b, h); usure(b, h); }
  if (b.flash > 0) { ctx.globalAlpha = b.flash / .12 * .4; ctx.fillStyle = '#fff2e0'; ctx.fillRect(-h, -h, h * 2, h * 2); }
  ctx.globalAlpha = 1;
  if (b.enChantier) { // échafaudage
    ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-h, h * .7); ctx.lineTo(-h, -h * .8); ctx.moveTo(h, h * .7); ctx.lineTo(h, -h * .8);
    ctx.moveTo(-h, -h * .1); ctx.lineTo(h, -h * .1); ctx.moveTo(-h, h * .7); ctx.lineTo(h, -h * .1); ctx.stroke();
  }
  ctx.restore();
  const barre = (ratio, coul) => { ctx.fillStyle = 'rgba(0,0,0,.85)'; ctx.fillRect(b.x - h, b.y + h + 8, T.taille, 5); ctx.fillStyle = coul; ctx.fillRect(b.x - h, b.y + h + 8, T.taille * Math.min(1, ratio), 5); };
  if (b.enChantier) barre(b.construction / T.temps, '#c9a03c');
  else if (b.file.length && (b.camp === 'bleu' || estVisible(b.x, b.y))) barre(b.progres / CONFIG.unites[b.file[0]].temps, CONFIG.couleurs.bois);
  else if (b.recherche && b.camp === 'bleu') barre(b.recherche.progres / CONFIG.ameliorations[b.recherche.cle].temps, CONFIG.couleurs.bois);
  if (b.pv < T.pv || b.sel) barreVie(b.x, b.y - h * 1.3 - 12, Math.max(T.taille, 50), b.pv / T.pv);
  if (b.enChantier && b.camp === 'bleu' && !chantiersActifs.has(b.id)) { // chantier à l'arrêt
    const y = b.y - h * 1.3 - 30;
    rond(ctx, b.x, y, 11, 'rgba(10,8,5,.85)'); ctx.strokeStyle = CONFIG.couleurs.bois; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = CONFIG.couleurs.bois; ctx.fillRect(b.x - 5, y - 5, 3.5, 10); ctx.fillRect(b.x + 1.5, y - 5, 3.5, 10);
  }
  if (proprio) { // fanion de la couleur du propriétaire
    const px = b.x + h * .8, py = b.y - h * 1.35;
    trait(ctx, px, py, px, py - 26, '#3a2a1a', 2.2);
    ctx.beginPath(); ctx.moveTo(px, py - 26); ctx.lineTo(px + 17, py - 20); ctx.lineTo(px, py - 13); ctx.closePath();
    ctx.fillStyle = proprio.couleur; ctx.fill(); ctx.strokeStyle = 'rgba(20,14,8,.8)'; ctx.lineWidth = 1.2; ctx.stroke();
  }
  if (z > 0.55) etiquette(T.nom.toUpperCase() + (proprio ? (b.j === COOP.moi ? ' · À VOUS' : ' · ALLIÉ') : ''), b.x, b.y + h + 30);
}

function dessiner() {
  filtrerSelectionCoop();
  const K = CONFIG.couleurs, cam = etat.cam, z = cam.z;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#0c0d09'; ctx.fillRect(0, 0, innerWidth, innerHeight);
  const ox = (Math.random() - .5) * secousse * 2, oy = (Math.random() - .5) * secousse * 2; // secousse d'écran
  secousse *= .9; if (secousse < .2) secousse = 0;
  ctx.setTransform(dpr * z, 0, 0, dpr * z, (-cam.x * z + ox) * dpr, (-cam.y * z + oy) * dpr);
  const vx0 = cam.x, vy0 = cam.y, vx1 = cam.x + innerWidth / z, vy1 = cam.y + innerHeight / z;
  const dansVue = (x, y, m) => x > vx0 - m && x < vx1 + m && y > vy0 - m && y < vy1 + m;
  ctx.textAlign = 'center'; ctx.lineJoin = 'round';

  // Lande
  dessinerAmbiance(dansVue); // taches de couleur, sentiers, petits décors propres à la carte
  for (const p of traces) { // empreintes et herbe écrasée, qui s'effacent peu à peu
    if (!dansVue(p.x, p.y, 20)) continue;
    const a = Math.min(1, p.t / p.max * 2);
    if (p.ecrase) ovale(ctx, p.x, p.y, 16, 6, `rgba(60,50,30,${.22 * a})`);
    else { ovale(ctx, p.x - 2.5 * p.r, p.y, 1.6 * p.r, 1 * p.r, `rgba(30,24,16,${.35 * a})`); ovale(ctx, p.x + 2.5 * p.r, p.y - 2, 1.6 * p.r, 1 * p.r, `rgba(30,24,16,${.35 * a})`); }
  }
  dessinerTresors(dansVue);
  ctx.fillStyle = '#10140b'; ctx.fillRect(-400, -400, L + 800, BY0 + 400); ctx.fillRect(-400, BY1, L + 800, H - BY1 + 400); ctx.fillRect(-400, BY0, BX0 + 400, BY1 - BY0); ctx.fillRect(BX1, BY0, L - BX1 + 400, BY1 - BY0); // hors de la zone jouable
  ctx.strokeStyle = '#1a1f12'; ctx.lineWidth = 10; ctx.strokeRect(BX0 - 5, BY0 - 5, BX1 - BX0 + 10, BY1 - BY0 + 10);

  // Étangs, rochers, souches des bosquets
  OBSTACLES.forEach((o, i) => { if (dansVue(o.x, o.y, o.r + 20)) dessinerObstacle(o, i); });
  dessinerNenuphars(dansVue);
  for (const p of ronds) { if (!dansVue(p.x, p.y, 30)) continue; const k = 1 - p.t / 1.6; ctx.beginPath(); ctx.ellipse(p.x, p.y, 3 + k * 16, (3 + k * 16) * .4, 0, 0, Math.PI * 2); ctx.strokeStyle = `rgba(210,230,235,${.35 * (1 - k)})`; ctx.lineWidth = 1; ctx.stroke(); }

  // Point de ralliement du bâtiment sélectionné
  for (const b of etat.batiments) {
    if (!b.sel || !b.ralliement) continue;
    const r = b.ralliement;
    ctx.setLineDash([6, 8]); ctx.strokeStyle = 'rgba(230,220,198,.6)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(r.x, r.y); ctx.stroke(); ctx.setLineDash([]);
    etendard(ctx, 'bleu', r.x, r.y, 30);
  }

  // File d'ordres des unités sélectionnées : trajet prévu en pointillés
  for (const u of etat.unites) {
    if (!u.sel || !u.ordres.length) continue;
    let dep = { x: u.x, y: u.y };
    const cour = u.chemin.length ? u.chemin[u.chemin.length - 1] : trouver(u.poursuite) || (u.tache && u.tache.bat && etat.batiments.find(b => b.id === u.tache.bat));
    const pts = [cour, ...u.ordres.map(pointOrdre)].filter(Boolean);
    ctx.setLineDash([5, 6]); ctx.strokeStyle = 'rgba(230,220,198,.55)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(dep.x, dep.y); pts.forEach(p => ctx.lineTo(p.x, p.y)); ctx.stroke(); ctx.setLineDash([]);
    u.ordres.forEach(o => {
      const p = pointOrdre(o); if (!p) return;
      rond(ctx, p.x, p.y, 4.5, o.type === 'attaquer' ? CONFIG.couleurs.rouge : o.type === 'aller' ? '#e6dcc6' : CONFIG.couleurs.bois);
      ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 1; ctx.stroke();
    });
  }
  // Lignes vers les cibles des unités sélectionnées, et portée si une seule
  const sel = etat.unites.filter(u => u.sel);
  for (const u of sel) {
    const c = trouver(u.poursuite); if (!c) continue;
    const p = pointVers(u, c);
    ctx.setLineDash([4, 6]); ctx.strokeStyle = 'rgba(200,72,60,.7)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(u.x, u.y); ctx.lineTo(p.x, p.y); ctx.stroke(); ctx.setLineDash([]);
  }
  if (sel.length === 1) {
    const u = sel[0];
    ctx.beginPath(); ctx.arc(u.x, u.y, porteeDe(u), 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(230,220,198,.2)'; ctx.lineWidth = 1.5; ctx.stroke();
  }
  if (marqueur) {
    const a = marqueur.t / 0.6, rr = 8 + (1 - a) * 18;
    ctx.beginPath(); ctx.ellipse(marqueur.x, marqueur.y, rr, rr * .5, 0, 0, Math.PI * 2);
    ctx.strokeStyle = marqueur.sorte ? `rgba(${COULEUR_ACTION[marqueur.sorte]},${a})` : `rgba(230,220,198,${a})`; ctx.lineWidth = 2; ctx.stroke();
    if (marqueur.sorte) dessinerIcone(ctx, marqueur.sorte, marqueur.x, marqueur.y - 20 - (1 - a) * 16, 26, Math.min(1, a * 2)); // l'outil s'envole et s'efface
  }
  if (survolAction) { // cible sous la souris : anneau pointillé de la couleur de l'action
    const s = survolAction, rr = s.r * 1.35 + 4;
    ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.ellipse(s.x, s.y + s.r * .55, rr, rr * .45, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${COULEUR_ACTION[s.sorte]},.85)`; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
  }

  if (mission() && mission().dessinerSol) mission().dessinerSol(); // zones d'eau lente…
  dessinerFlaques();
  chantiersActifs = new Set(etat.unites.filter(u => u.tache && u.tache.etat === 'construire').map(u => u.tache.bat));
  // Bosquets, bâtiments et animaux, triés de haut en bas (ceux de devant passent devant)
  const scene = [];
  for (const n of etat.noeuds) if (dansVue(n.x, n.y, 60)) scene.push([n.y + 10, n, 'n']);
  for (const b of etat.batiments) if (dansVue(b.x, b.y, 140)) scene.push([b.y + tailleBat(b) * .7, b, 'b']);
  for (const u of etat.unites) {
    if (u.camp !== 'bleu' && !estVisible(u.x, u.y)) continue;
    if (dansVue(u.x, u.y, 40)) scene.push([u.y + CONFIG.unites[u.type].rayon * .8, u, 'u']);
  }
  scene.sort((a, b) => a[0] - b[0]);
  for (const [, e, k] of scene) { if (k === 'n') dessinerNoeud(e); else if (k === 'b') dessinerBatiment(e, z); else { const hc = RELIEFS.length && !CONFIG.unites[e.type].vole ? hauteurSol(e.x, e.y) : 0; if (hc) { ctx.save(); ctx.translate(0, -hc); } dessinerUnite(e); if (hc) ctx.restore(); } } // sur une colline, l'animal est dessiné plus haut (il monte dessus)

  // Attaques : piquants, traits, griffes, charges
  for (const t of tirs) {
    if (t.t > t.max || (!estVisible(t.x1, t.y1) && !estVisible(t.x2, t.y2))) continue; // corps à corps : rien avant que le coup porte
    const p = 1 - t.t / t.max, a = 1 - p;
    if (t.sorte === 'gland') { // gland lancé en cloche, qui tourne sur lui-même
      const sx = t.x1 + (t.x2 - t.x1) * p, sy = t.y1 + (t.y2 - t.y1) * p, arc = Math.min(70, Math.hypot(t.x2 - t.x1, t.y2 - t.y1) * .32), y = sy - 10 * (1 - p) - Math.sin(p * Math.PI) * arc;
      ovale(ctx, sx + 2, sy + 6, 4, 1.4, 'rgba(0,0,0,.25)');
      ctx.save(); ctx.translate(sx, y); ctx.rotate(p * 14 * (t.dir || 1)); ctx.scale(1.4, 1.4);
      ovale(ctx, 0, 1.2, 3.1, 3.9, '#9a6328'); ovale(ctx, -.8, .4, 1.1, 1.8, 'rgba(255,220,160,.45)');
      ctx.beginPath(); ctx.ellipse(0, -2, 3.6, 2.1, 0, Math.PI, 0); ctx.fillStyle = '#5e4524'; ctx.fill(); trait(ctx, 0, -4, .8, -5.6, '#4a361c', 1.1);
      ctx.restore();
    } else if (t.sorte === 'piquant' || t.sorte === 'plume') {
      const arc = Math.min(55, Math.hypot(t.x2 - t.x1, t.y2 - t.y1) * .22), sx = t.x1 + (t.x2 - t.x1) * p, sy = t.y1 + (t.y2 - t.y1) * p;
      const x = sx, y = sy - Math.sin(p * Math.PI) * arc;
      ovale(ctx, sx + 2, sy + 6, 5, 1.6, 'rgba(0,0,0,.25)'); // ombre au sol
      const pente = Math.cos(p * Math.PI) * arc * Math.PI; // le piquant suit sa courbe
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(t.y2 - t.y1 - pente, t.x2 - t.x1));
      if (t.sorte === 'piquant') { trait(ctx, -9, 0, 3, 0, '#2a2420', 1.8); trait(ctx, 3, 0, 8, 0, '#d9d0bf', 1.4); }
      else { trait(ctx, -9, 0, 8, 0, '#5a4330', 1.6); poly(ctx, [[8, 0], [5, -2], [5, 2]], ACIER_CLAIR); poly(ctx, [[-9, 0], [-6, -2.5], [-5, 0], [-6, 2.5]], '#b8ad98'); }
      ctx.restore();
    } else if (t.sorte === 'coup') {
      const rr = 8 + p * 30;
      ctx.beginPath(); ctx.ellipse(t.x2, t.y2 + 4, rr, rr * .45, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(170,148,112,${a})`; ctx.lineWidth = 3.5; ctx.stroke();
      for (let k = 0; k < 5; k++) { const ang = k * 1.256 + .4; rond(ctx, t.x2 + Math.cos(ang) * rr * .7, t.y2 + 4 + Math.sin(ang) * rr * .3, 2.4 * a + .5, `rgba(120,100,75,${a})`); }
    } else if (t.sorte === 'griffe') { // coup de griffes : trois arcs qui se dessinent très vite puis s'effacent
      const tr = Math.min(1, p * 3.5), d = t.dir || 1;
      ctx.save(); ctx.translate(t.x2, t.y2 - 6); ctx.scale(d, 1); ctx.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        const o = (k - 1) * 4.5, a0 = -2.3, a1 = a0 + 1.9 * tr;
        ctx.beginPath(); ctx.arc(-6 + o, 4 + o * .3, 13, a0, a1); ctx.strokeStyle = `rgba(250,244,230,${a * .95})`; ctx.lineWidth = 2.6 * a + .4; ctx.stroke();
        ctx.beginPath(); ctx.arc(-6 + o, 4 + o * .3, 13, a0 + .3, a1 - .2); ctx.strokeStyle = `rgba(160,40,28,${a * .8})`; ctx.lineWidth = 1; ctx.stroke();
      }
      ctx.restore();
    } else { // morsure : deux mâchoires qui se referment
      const f = Math.min(1, p * 4), d = t.dir || 1;
      ctx.save(); ctx.translate(t.x2, t.y2 - 5); ctx.scale(d, 1); ctx.strokeStyle = `rgba(245,238,222,${a})`; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, -7 + 4 * f, 6, .3, Math.PI - .3); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 7 - 4 * f, 6, Math.PI + .3, -.3); ctx.stroke();
      ctx.restore();
    }
  }
  dessinerAugments();
  // Poussière quand un animal ou un bâtiment tombe, et bois rapporté
  for (const f of effets) {
    if (!estVisible(f.x, f.y)) continue;
    const p = 1 - f.t / f.max;
    if (f.type === 'texte') {
      ctx.globalAlpha = 1 - p; ctx.font = '700 15px "Alegreya Sans", sans-serif';
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(10,8,5,.85)'; ctx.strokeText(f.texte, f.x, f.y - p * 22);
      ctx.fillStyle = CONFIG.couleurs.bois; ctx.fillText(f.texte, f.x, f.y - p * 22);
      ctx.globalAlpha = 1;
    } else if (f.type === 'onde') { // onde de choc du ratel : anneau épais et éclats de terre
      const rr = f.r * (.15 + .85 * Math.sqrt(p)), a = 1 - p;
      ctx.beginPath(); ctx.ellipse(f.x, f.y + 6, rr, rr * .45, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(150,118,80,${a * .9})`; ctx.lineWidth = 7 * a + 1; ctx.stroke();
      ctx.strokeStyle = `rgba(230,200,120,${a * .8})`; ctx.lineWidth = 2; ctx.stroke();
      for (let k = 0; k < 10; k++) {
        const ang = k * .628 + .2, d = rr * .8, h = Math.sin(p * Math.PI) * (10 + (k % 3) * 6);
        rond(ctx, f.x + Math.cos(ang) * d, f.y + 6 + Math.sin(ang) * d * .45 - h, 2.6 * a + .6, k % 2 ? `rgba(90,70,48,${a})` : `rgba(60,48,34,${a})`);
      }
    } else if (f.type === 'foudre') { // éclair du ciel puis anneau bleu
      const a = 1 - p; ctx.globalAlpha = a; ctx.strokeStyle = '#e8f6ff'; ctx.lineWidth = 5 * a + 1; ctx.shadowColor = '#7fc8ff'; ctx.shadowBlur = 18; ctx.beginPath(); ctx.moveTo(f.x + 20, f.y - 520);
      for (let k = 1; k <= 6; k++) ctx.lineTo(f.x + ((k * 53 + 7) % 40) - 20 + (k === 6 ? 20 - 20 : 0), f.y - 520 + k * 86); ctx.lineTo(f.x, f.y); ctx.stroke(); ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.ellipse(f.x, f.y + 4, 40 + p * 130, (40 + p * 130) * .45, 0, 0, Math.PI * 2); ctx.strokeStyle = `rgba(127,200,255,${a})`; ctx.lineWidth = 4; ctx.stroke(); ctx.globalAlpha = 1;
    } else if (f.type === 'crue') { // CRUE DU LAC : grosse vague qui déferle (front d'écume, gerbes, voile d'eau qui s'étale puis se retire)
      const av = Math.min(1, p / .55), rr = f.r * (1 - (1 - av) * (1 - av)), a = 1 - p, fond = Math.max(0, 1 - p * 1.1);
      ctx.save();
      ctx.globalAlpha = .28 * fond; ctx.beginPath(); ctx.ellipse(f.x, f.y + 6, rr, rr * .5, 0, 0, Math.PI * 2); ctx.fillStyle = '#2f8fd8'; ctx.fill(); // le voile d'eau
      ctx.globalAlpha = .18 * fond; ctx.beginPath(); ctx.ellipse(f.x, f.y + 6, rr * .6, rr * .3, 0, 0, Math.PI * 2); ctx.fillStyle = '#bfe8ff'; ctx.fill();
      for (let k = 0; k < 4; k++) { // quatre crêtes décalées
        const rk = rr * (1 - k * .12); if (rk < 4) continue; ctx.globalAlpha = a * (1 - k * .2);
        ctx.beginPath(); ctx.ellipse(f.x, f.y + 6, rk, rk * .5, 0, 0, Math.PI * 2);
        ctx.strokeStyle = k === 0 ? '#e8f8ff' : k === 1 ? '#7fcfff' : '#3fa9f5'; ctx.lineWidth = (k === 0 ? 9 : 6 - k) * a + 1; ctx.stroke();
      }
      ctx.globalAlpha = a; // écume et gerbes d'eau sur le front
      for (let k = 0; k < 28; k++) {
        const ang = k / 28 * Math.PI * 2 + k * .31, jit = Math.sin(k * 12.9 + p * 8) * 10, d = rr + jit, h = Math.sin(Math.min(1, p * 1.6) * Math.PI) * (14 + (k % 5) * 9) * (av < 1 ? 1 : .6);
        const px = f.x + Math.cos(ang) * d, py = f.y + 6 + Math.sin(ang) * d * .5;
        rond(ctx, px, py - h, 3.4 * a + .8, k % 3 ? '#f4fbff' : '#a6dcff'); rond(ctx, px, py, 2.2, 'rgba(230,248,255,.7)');
        if (k % 4 === 0) { ctx.strokeStyle = 'rgba(200,238,255,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py - h); ctx.stroke(); }
      }
      if (p < .5) { const g = 1 - p * 2; ctx.globalAlpha = g; for (let k = 0; k < 10; k++) { const ang = k * .63, hh = (40 + (k % 4) * 22) * Math.sin(Math.min(1, p * 4) * Math.PI * .5) * g; rond(ctx, f.x + Math.cos(ang) * 22, f.y - hh + Math.sin(ang) * 10, 5 * g + 1.5, '#dff3ff'); } } // gerbe au point d'impact
      ctx.restore(); ctx.globalAlpha = 1;
    } else if (f.type === 'echo') {
      ctx.beginPath(); ctx.ellipse(f.x, f.y + 6, f.r * (.4 + p), f.r * (.4 + p) * .45, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(216,184,100,${1 - p})`; ctx.lineWidth = 2; ctx.stroke();
    } else {
      ctx.globalAlpha = (1 - p) * .7;
      for (let k = 0; k < 7; k++) {
        const ang = k / 7 * Math.PI * 2 + .3, d = f.r * .8 * p;
        rond(ctx, f.x + Math.cos(ang) * d, f.y + Math.sin(ang) * d * .5, f.r * (.25 + .3 * p), k % 2 ? '#6a6052' : '#4e463b');
      }
      ctx.globalAlpha = 1;
    }
  }

  if (mission() && mission().dessiner) mission().dessiner(); // éléments propres à la mission (feux de guet…)
  dessinerDecor();
  // Brouillard de guerre (bords adoucis)
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(fogCanvas, 0, 0, FW * FC, FH * FC);
  // Destinations de la mission (cercles dorés qui respirent), visibles même dans le brouillard
  for (const cibleM of [].concat((mission() && mission().cible && mission().cible()) || [])) {
    if (!dansVue(cibleM.x, cibleM.y, 160)) continue;
    const k = (etat.temps * .6) % 1;
    ctx.beginPath(); ctx.ellipse(cibleM.x, cibleM.y, 120, 54, 0, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(216,184,100,.7)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cibleM.x, cibleM.y, 120 * (.4 + k * .6), 54 * (.4 + k * .6), 0, 0, Math.PI * 2); ctx.strokeStyle = `rgba(216,184,100,${.5 * (1 - k)})`; ctx.lineWidth = 2; ctx.stroke();
    if (z > 0.45) etiquette(cibleM.nom.toUpperCase(), cibleM.x, cibleM.y - 66);
  }

  // Aperçu du bâtiment à placer (vert : possible, rouge : impossible)
  if (placement && souris.dedans && souris.type === 'mouse') {
    const T = CONFIG.batiments[placement.type], m = versMonde(souris.x, souris.y), h = T.taille / 2;
    const ok = emplacementValide(placement.type, m.x, m.y, 'bleu');
    ctx.fillStyle = ok ? 'rgba(122,154,74,.25)' : 'rgba(178,58,48,.3)'; ctx.fillRect(m.x - h, m.y - h, T.taille, T.taille);
    ctx.strokeStyle = ok ? '#9ac25a' : '#d0483c'; ctx.lineWidth = 2; ctx.strokeRect(m.x - h, m.y - h, T.taille, T.taille);
    ctx.save(); ctx.translate(m.x, m.y); ctx.globalAlpha = .6; dessinerBatimentForme(ctx, placement.type, 'bleu', h); ctx.restore(); ctx.globalAlpha = 1;
    if (T.portee) { ctx.beginPath(); ctx.arc(m.x, m.y, T.portee, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(230,220,198,.3)'; ctx.lineWidth = 1.5; ctx.stroke(); }
  }

  // Rectangle de sélection
  if (selectionRect) {
    const { x1, y1, x2, y2 } = selectionRect;
    ctx.fillStyle = 'rgba(230,220,198,.08)'; ctx.strokeStyle = 'rgba(230,220,198,.85)'; ctx.lineWidth = 1.2 / z;
    ctx.fillRect(x1, y1, x2 - x1, y2 - y1); ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
  }

  // Nuit, feuilles qui tombent, puis vignette sombre sur les bords de l'écran
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  dessinerNuitEtFeuilles();
  const v = ctx.createRadialGradient(innerWidth / 2, innerHeight / 2, Math.min(innerWidth, innerHeight) * .35, innerWidth / 2, innerHeight / 2, Math.hypot(innerWidth, innerHeight) * .6);
  const sol = ctx.createLinearGradient(0, 0, innerWidth, innerHeight), jour = 1 - nuit(); // soleil en haut à gauche
  sol.addColorStop(0, `rgba(255,214,140,${.09 * jour})`); sol.addColorStop(.5, 'rgba(0,0,0,0)'); sol.addColorStop(1, `rgba(10,20,40,${.1 * jour})`);
  ctx.fillStyle = sol; ctx.fillRect(0, 0, innerWidth, innerHeight);
  const loin = ctx.createLinearGradient(0, 0, 0, innerHeight * .45); // profondeur : un voile bleuté au loin (haut de l'écran)
  loin.addColorStop(0, `rgba(175,190,205,${.08 * jour})`); loin.addColorStop(1, 'rgba(170,185,200,0)');
  ctx.fillStyle = loin; ctx.fillRect(0, 0, innerWidth, innerHeight * .45);
  if (v) { v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.22)'); ctx.fillStyle = v; ctx.fillRect(0, 0, innerWidth, innerHeight); }

  dessinerMinimap();
}

function dessinerMinimap() {
  const r = rectMinimap(), K = CONFIG.couleurs, kx = r.w / (BX1 - BX0), ky = r.h / (BY1 - BY0);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8);
  ctx.strokeStyle = '#4b3e2c'; ctx.lineWidth = 1; ctx.strokeRect(r.x - 3.5, r.y - 3.5, r.w + 7, r.h + 7);
  ctx.drawImage(terrain, BX0 / L * 320, BY0 / H * 200, (BX1 - BX0) / L * 320, (BY1 - BY0) / H * 200, r.x, r.y, r.w, r.h);
  ctx.fillStyle = '#26391f';
  for (const n of etat.noeuds) ctx.fillRect(r.x + (n.x - BX0) * kx - 2, r.y + (n.y - BY0) * ky - 2, 4, 4);
  for (const b of etat.batiments) {
    if (b.camp !== 'bleu' && !estExplore(b.x, b.y)) continue;
    const s = Math.max(5, tailleBat(b) * 2 * kx);
    ctx.fillStyle = equipe(b.camp); ctx.fillRect(r.x + (b.x - BX0) * kx - s / 2, r.y + (b.y - BY0) * ky - s / 2, s, s);
  }
  for (const u of etat.unites) {
    if (u.camp !== 'bleu' && !estVisible(u.x, u.y)) continue;
    ctx.fillStyle = estAllie(u) ? CONFIG.coop.allie.couleur : u.camp === 'bleu' ? '#a9c4ec' : u.camp === 'vert' ? '#9ad98b' : '#e08a80';
    ctx.fillRect(r.x + (u.x - BX0) * kx - 1.5, r.y + (u.y - BY0) * ky - 1.5, 3, 3);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(fogCanvas, BX0 / FC, BY0 / FC, (BX1 - BX0) / FC, (BY1 - BY0) / FC, r.x, r.y, r.w, r.h);
  const c = etat.cam;
  ctx.strokeStyle = '#e6dcc6'; ctx.lineWidth = 1;
  ctx.strokeRect(r.x + (c.x - BX0) * kx, r.y + (c.y - BY0) * ky, innerWidth / c.z * kx, innerHeight / c.z * ky);
  for (const t of etat.tresors || []) if (!t.pris && estExplore(t.x, t.y)) { const p = 3 + Math.sin(etat.temps * 4) * 1.2; ctx.fillStyle = '#ffd86a'; ctx.beginPath(); ctx.moveTo(r.x + (t.x - BX0) * kx, r.y + (t.y - BY0) * ky - p - 1.5); ctx.lineTo(r.x + (t.x - BX0) * kx + p, r.y + (t.y - BY0) * ky); ctx.lineTo(r.x + (t.x - BX0) * kx, r.y + (t.y - BY0) * ky + p + 1.5); ctx.lineTo(r.x + (t.x - BX0) * kx - p, r.y + (t.y - BY0) * ky); ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.stroke(); } // trésors repérés : losange doré qui pulse
  for (const cibleM of [].concat((mission() && mission().cible && mission().cible()) || [])) { ctx.beginPath(); ctx.arc(r.x + (cibleM.x - BX0) * kx, r.y + (cibleM.y - BY0) * ky, 4, 0, Math.PI * 2); ctx.strokeStyle = '#d8b864'; ctx.lineWidth = 2; ctx.stroke(); }
  for (const a of alertes) { // alertes clignotantes : ton clan est attaqué ici

    const k = (8 - a.t) % 1;
    ctx.beginPath(); ctx.arc(r.x + (a.x - BX0) * kx, r.y + (a.y - BY0) * ky, 3 + k * 10, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(200,72,60,${1 - k})`; ctx.lineWidth = 2; ctx.stroke();
  }
}

// Éléments d'augmentation posés sur le sol : miel, noisettes ; marques sur les ennemis
function dessinerAugments() {
  if (!etat.augment) return;
  if (etat.miel) for (const f of etat.miel) { if (!estVisible(f.x, f.y)) continue; ctx.globalAlpha = Math.min(.65, f.t * .3); ovale(ctx, f.x, f.y, f.r, f.r * .5, '#e39a1c'); ctx.globalAlpha = .5; ovale(ctx, f.x - f.r * .2, f.y - 4, f.r * .45, f.r * .18, '#ffd36a'); ctx.globalAlpha = 1; }
  if (etat.noisettes) for (const n of etat.noisettes) { if (!estVisible(n.x, n.y)) continue; const h = Math.sin(etat.temps * 4 + n.x) * 2; ovale(ctx, n.x, n.y + 6, 7, 3, 'rgba(0,0,0,.25)'); rond(ctx, n.x, n.y - 2 + h, 6, '#b98550'); rond(ctx, n.x - 2, n.y - 4 + h, 2, '#e3b98a'); }
  for (const u of etat.unites) {
    if (u.camp !== 'rouge' || !estVisible(u.x, u.y)) continue;
    const r = CONFIG.unites[u.type].rayon * (u.chef ? echelleBoss(u) : 1);
    if (u.marque > 0) { ctx.fillStyle = '#c03a2b'; ctx.beginPath(); ctx.moveTo(u.x - 6, u.y - r - 22); ctx.lineTo(u.x + 6, u.y - r - 22); ctx.lineTo(u.x, u.y - r - 12); ctx.fill(); }
    if (u.ralenti > 0) for (let k = 0; k < 3; k++) { const a = etat.temps * 6 + k * 2.1; rond(ctx, u.x + Math.cos(a) * r, u.y - r * .4 + Math.sin(a) * r * .5, 2.2, '#f2c230'); }
  }
}
