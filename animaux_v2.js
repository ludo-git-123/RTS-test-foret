// ---------------------------------------------------------------------
// Animaux réalistes, version 2 (canevas « Réaliste 2 », style G) : pattes articulées et vrai cycle de marche
// ---------------------------------------------------------------------
// Animaux réalistes, version 2 : anatomie d'après photos, pattes articulées (hanche, genou, jarret),
// muscles marqués par la lumière, pelage en couches avec mèches qui dépassent, vrais motifs, cycle de marche.
// Canvas 2D, profil tourné vers la droite, sol à y = 0, centre en x = 0.
//   ANIMAUX4.dessiner(c, nom, variante, camp, phase)  phase : null = immobile, sinon angle 0..2π du pas
//   ANIMAUX4.sprite(nom, variante, camp, phase, echelle) : image prête à l'emploi, dessinée 3 fois plus grand puis réduite
// Variantes du clan : 'naturel' (collier + anneau au sol), 'peintures' (argile), 'harnais' (cuir et tissu)
// Ratel (héros du clan du Lac) : bas sur pattes, corps noir, cape gris-blanc hérissée, gueule ouverte, cicatrices, énormes griffes.
// Profil tourné vers la droite, sol à y = 0. phase : null = immobile, sinon angle 0..2π du pas.
const RATEL = (function () {
  let yeuxRougesR = false; // ensorcelés : œil rouge
  let TEAM = { bleu: ['#4f7fc4', '#2c4f86'], rouge: ['#c8483c', '#7a2219'] };
  let graine = 1; const h = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
  function lisse(pts) {
    const p = new Path2D(), n = pts.length; p.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
    }
    p.closePath(); return p;
  }
  function poils(c, forme, box, coul, n, ang, l, w = .8) {
    c.save(); c.clip(forme); c.strokeStyle = coul; c.lineWidth = w; c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i < n; i++) { const x = box[0] + h() * (box[2] - box[0]), y = box[1] + h() * (box[3] - box[1]), a = ang + (h() - .5) * .5, ll = l * (.6 + h() * .6);
      c.moveTo(x, y); c.lineTo(x + Math.cos(a) * ll, y + Math.sin(a) * ll); }
    c.stroke(); c.restore();
  }
  // patte massive : épaule large, avant-bras épais, pied posé, griffes recourbées (très longues à l'avant)
  function patte(c, hx, hy, piedX, phase, avant, devant) {
    const sw = phase == null ? 0 : Math.sin(phase), lev = phase == null ? 0 : Math.max(0, Math.cos(phase)) * 6;
    const fx = piedX + sw * 10, fy = -lev, l = avant ? 13 : 11;
    const g = c.createLinearGradient(hx - l, hy, hx + l, fy); g.addColorStop(0, devant ? '#3a322c' : '#1d1915'); g.addColorStop(1, devant ? '#120f0d' : '#0a0807');
    c.fillStyle = g;
    c.fill(lisse([[hx - l, hy - 4], [hx + l, hy - 4], [hx + l * .7, hy + 10], [fx + 8, fy - 8], [fx + 11, fy - 1], [fx + 3, fy], [fx - 9, fy - 1], [fx - 8, fy - 9], [hx - l * .8, hy + 10]]));
    if (devant) { c.strokeStyle = 'rgba(120,110,100,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(hx - 4, hy + 2); c.quadraticCurveTo(hx + 2, hy + 12, fx + 2, fy - 10); c.stroke(); } // muscle
    const lg = avant ? 10 : 4.5;
    c.lineCap = 'round';
    for (let k = 0; k < 4; k++) {
      const x = fx + 3 + k * 2.4;
      c.strokeStyle = '#2a2420'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, fy - 2); c.quadraticCurveTo(x + lg * .75, fy - 2.5, x + lg, fy + .6); c.stroke();
      c.strokeStyle = '#e8dcc2'; c.lineWidth = 1.4; c.stroke();
    }
  }
  function ratel(c, camp = 'bleu', phase = null) { // ratel réaliste : long, bas, trapu, cape gris argent, pattes courtes et griffues
    graine = 77;
    const bob = phase == null ? 0 : Math.abs(Math.sin(phase)) * -1.2;
    c.save(); c.translate(0, bob);
    const tq = (CONFIG.apparence.troisQuarts || { fond: [0, 0] }).fond; c.save(); c.translate(tq[0] * .7, tq[1] * .7); // pattes du fond plus haut (vue de trois quarts)
    patte(c, -46, -30, -50, phase == null ? null : phase + Math.PI, false, false);
    patte(c, 40, -30, 46, phase == null ? null : phase, true, false);
    c.restore();
    // corps : long et bas, épaules un peu plus hautes que les hanches
    const corps = lisse([[-88, -34], [-80, -50], [-50, -58], [-10, -60], [30, -61], [56, -56], [70, -44], [66, -26], [40, -17], [-10, -15], [-60, -17], [-84, -24]]);
    let g = c.createLinearGradient(-20, -62, 10, -14); g.addColorStop(0, '#2a2522'); g.addColorStop(1, '#070605');
    c.fillStyle = g; c.fill(corps);
    poils(c, corps, [-90, -62, 72, -14], 'rgba(90,82,74,.45)', 170, Math.PI * .92, 5);
    // queue courte, touffue, un peu relevée
    const queue = lisse([[-84, -44], [-100, -50], [-108, -46], [-102, -38], [-86, -32]]);
    c.fillStyle = '#141110'; c.fill(queue);
    poils(c, queue, [-110, -52, -82, -30], 'rgba(200,196,188,.45)', 18, Math.PI, 4);
    // tête : petite, large et plate, museau qui s'affine ; gueule close, un croc qui dépasse
    const tete = lisse([[56, -54], [72, -56], [88, -50], [100, -42], [106, -36], [103, -31], [92, -28], [76, -27], [62, -32]]);
    g = c.createLinearGradient(0, -57, 0, -27); g.addColorStop(0, '#26211d'); g.addColorStop(1, '#0a0807');
    c.fillStyle = g; c.fill(tete);
    poils(c, tete, [56, -57, 106, -27], 'rgba(90,82,74,.35)', 40, 0, 3);
    c.strokeStyle = '#2a1512'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(84, -30.5); c.quadraticCurveTo(95, -31, 103, -33); c.stroke(); // ligne de la gueule
    c.fillStyle = '#efe7d4'; c.beginPath(); c.moveTo(96, -31.6); c.lineTo(97.2, -28); c.lineTo(98.4, -31.8); c.fill(); // croc
    c.fillStyle = '#050303'; c.beginPath(); c.ellipse(105, -35, 2.4, 2, 0, 0, 7); c.fill(); // truffe
    // cape gris argent : du haut de la tête à la queue, bord fondu dans le noir des flancs
    const cape = lisse([[100, -41], [90, -50], [72, -57], [40, -63], [0, -62], [-40, -60], [-72, -54], [-96, -48], [-90, -42], [-70, -44], [-40, -45], [-4, -46], [30, -46], [56, -44], [76, -40], [90, -38]]);
    g = c.createLinearGradient(0, -64, 0, -40); g.addColorStop(0, '#e9e6de'); g.addColorStop(.5, '#bdb9b0'); g.addColorStop(.85, '#77736c'); g.addColorStop(1, 'rgba(60,57,53,.4)');
    c.fillStyle = g; c.fill(cape);
    poils(c, cape, [-98, -64, 102, -38], 'rgba(250,248,242,.6)', 190, Math.PI * .97, 5, .6);
    poils(c, cape, [-98, -50, 102, -38], 'rgba(30,28,26,.45)', 120, Math.PI * .5, 4, .6); // le noir remonte dans le gris : bord naturel
    c.strokeStyle = 'rgba(245,242,235,.55)'; c.lineWidth = .8; c.lineCap = 'round'; c.beginPath(); // poils hérissés sur la nuque et le dos
    for (let x = -70; x < 70; x += 4) { const y = -60.5 - Math.sin((x + 80) / 160 * Math.PI) * 2.5, l = 1.5 + h() * 2.5; c.moveTo(x, y); c.lineTo(x - 1.5 + h(), y - l); }
    c.stroke();
    // vieille cicatrice sur l'épaule
    c.strokeStyle = 'rgba(80,58,52,.8)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(22, -60); c.lineTo(32, -49); c.moveTo(27, -60.5); c.lineTo(36, -51); c.stroke();
    // oreille minuscule, œil petit et sombre (reflet discret)
    c.fillStyle = '#1a1614'; c.beginPath(); c.ellipse(68, -52, 3.2, 2, -.4, 0, 7); c.fill();
    const lueur = c.createRadialGradient(86.5, -43.8, 0, 86.5, -43.8, 11); lueur.addColorStop(0, 'rgba(255,40,20,.85)'); lueur.addColorStop(1, 'rgba(255,30,10,0)');
    c.fillStyle = lueur; c.beginPath(); c.arc(86.5, -43.8, 11, 0, 7); c.fill();                      // lueur rouge
    c.fillStyle = '#040303'; c.beginPath(); c.ellipse(86, -43.5, 3.8, 2.6, -.1, 0, 7); c.fill();
    c.fillStyle = '#e0201a'; c.beginPath(); c.ellipse(86.4, -43.7, 2.9, 2, -.1, 0, 7); c.fill();      // œil rouge
    c.fillStyle = '#ff9a80'; c.beginPath(); c.arc(87, -44.2, .6, 0, 7); c.fill();
    c.strokeStyle = '#040303'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(82, -46.5); c.lineTo(90, -45.5); c.stroke(); // sourcil froncé
    // collier tressé aux couleurs du clan, avec un croc
    c.lineCap = 'round'; c.strokeStyle = '#24160c'; c.lineWidth = 3.6; c.beginPath(); c.moveTo(60, -49); c.quadraticCurveTo(57, -38, 63, -29); c.stroke();
    c.strokeStyle = TEAM[camp][0]; c.lineWidth = 2.4; c.stroke();
    c.fillStyle = '#ece2c8'; c.beginPath(); c.moveTo(59, -37); c.lineTo(60.6, -31.5); c.lineTo(62, -37); c.fill();
    patte(c, -40, -27, -42, phase, false, true);
    patte(c, 46, -27, 54, phase == null ? null : phase + Math.PI, true, true);
    c.restore();
  }
  function glouton(c, camp = 'bleu', phase = null) { // glouton : trapu et bossu, brun très foncé, large bande claire sur les flancs, masque clair, queue touffue
    graine = 91;
    const bob = phase == null ? 0 : Math.abs(Math.sin(phase)) * -1.4;
    c.save(); c.translate(0, bob);
    const tq = (CONFIG.apparence.troisQuarts || { fond: [0, 0] }).fond; c.save(); c.translate(tq[0] * .7, tq[1] * .7);
    patte(c, -46, -32, -50, phase == null ? null : phase + Math.PI, false, false);
    patte(c, 40, -32, 46, phase == null ? null : phase, true, false);
    c.restore();
    // queue touffue, tombante
    const queue = lisse([[-80, -46], [-100, -44], [-114, -34], [-110, -24], [-96, -28], [-82, -34]]);
    c.fillStyle = '#2a1a10'; c.fill(queue); poils(c, queue, [-116, -50, -78, -20], 'rgba(120,84,50,.55)', 30, Math.PI * 1.1, 5);
    // corps : dos voûté, croupe basse
    const corps = lisse([[-86, -36], [-80, -56], [-54, -68], [-16, -72], [22, -70], [52, -62], [68, -48], [64, -28], [38, -18], [-12, -16], [-62, -18], [-84, -26]]);
    let g = c.createLinearGradient(0, -74, 0, -14); g.addColorStop(0, '#4a3020'); g.addColorStop(.6, '#24160d'); g.addColorStop(1, '#0d0805');
    c.fillStyle = g; c.fill(corps);
    poils(c, corps, [-88, -74, 70, -14], 'rgba(110,76,48,.5)', 200, Math.PI * .92, 6);
    // la bande claire du glouton : de l'épaule à la croupe, le long du flanc
    const bande = lisse([[44, -56], [20, -60], [-20, -60], [-58, -54], [-80, -42], [-74, -36], [-52, -44], [-18, -48], [18, -48], [40, -46]]);
    g = c.createLinearGradient(0, -62, 0, -36); g.addColorStop(0, '#d9b27a'); g.addColorStop(1, '#9a7346');
    c.fillStyle = g; c.fill(bande);
    poils(c, bande, [-82, -62, 46, -34], 'rgba(250,225,180,.55)', 90, Math.PI * .95, 5, .7);
    poils(c, bande, [-82, -50, 46, -34], 'rgba(40,24,14,.5)', 60, Math.PI * .5, 4, .7); // bord fondu
    // dos sombre par-dessus le haut de la bande
    c.strokeStyle = 'rgba(30,18,10,.9)'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-74, -58); c.quadraticCurveTo(-20, -76, 44, -66); c.stroke();
    // tête large, museau court
    const tete = lisse([[52, -62], [70, -66], [88, -60], [100, -50], [104, -40], [96, -33], [80, -30], [62, -34], [52, -46]]);
    g = c.createLinearGradient(0, -68, 0, -30); g.addColorStop(0, '#3a2618'); g.addColorStop(1, '#120a06');
    c.fillStyle = g; c.fill(tete);
    poils(c, tete, [52, -68, 104, -30], 'rgba(110,76,48,.45)', 40, 0, 3);
    // masque clair au-dessus des yeux
    const masque = lisse([[60, -56], [74, -62], [90, -57], [88, -52], [74, -55], [62, -50]]);
    c.fillStyle = 'rgba(196,160,110,.85)'; c.fill(masque);
    // oreilles rondes bordées de clair
    c.fillStyle = '#1e130b'; c.beginPath(); c.ellipse(64, -63, 5, 4, -.4, 0, 7); c.fill();
    c.strokeStyle = '#c4a070'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(64, -63, 5, 4, -.4, Math.PI * .9, Math.PI * 2.1); c.stroke();
    // œil sombre avec reflet ambré, gueule entrouverte et crocs
    c.fillStyle = '#050302'; c.beginPath(); c.ellipse(86, -47, 3.6, 2.8, -.1, 0, 7); c.fill();
    c.fillStyle = yeuxRougesR ? '#ff2414' : '#d89a3a'; c.beginPath(); c.ellipse(86.6, -47.4, 2, 1.5, -.1, 0, 7); c.fill();
    c.fillStyle = '#fff1d0'; c.beginPath(); c.arc(87.2, -48, .6, 0, 7); c.fill();
    c.fillStyle = '#3a0f0a'; c.beginPath(); c.moveTo(84, -34); c.quadraticCurveTo(94, -36, 103, -38); c.quadraticCurveTo(96, -31, 84, -32); c.fill();
    c.fillStyle = '#efe7d4'; for (const x of [92, 99]) { c.beginPath(); c.moveTo(x, -36.6); c.lineTo(x + 1.2, -33); c.lineTo(x + 2.4, -36.8); c.fill(); }
    c.fillStyle = '#050303'; c.beginPath(); c.ellipse(103.5, -41, 2.6, 2.1, 0, 0, 7); c.fill(); // truffe
    // collier tressé aux couleurs du clan
    c.lineCap = 'round'; c.strokeStyle = '#24160c'; c.lineWidth = 3.6; c.beginPath(); c.moveTo(56, -56); c.quadraticCurveTo(53, -44, 58, -32); c.stroke();
    c.strokeStyle = TEAM[camp][0]; c.lineWidth = 2.4; c.stroke();
    patte(c, -40, -29, -42, phase, false, true);
    patte(c, 46, -29, 54, phase == null ? null : phase + Math.PI, true, true);
    c.restore();
  }
  return { ratel, glouton, couleursClans: o => Object.assign(TEAM, o), yeux: o => { yeuxRougesR = !!o; } };
})();
// L'écureuil héros : roux, grande queue en panache, oreilles à pinceaux, écharpe aux couleurs du clan et petite dague
const ECUREUIL = (function () {
  let TEAM = { bleu: ['#4f7fc4', '#2c4f86'], rouge: ['#c8483c', '#7a2219'] };
  let graine = 1; const h = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
  function lisse(pts) {
    const p = new Path2D(), n = pts.length; p.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
    }
    p.closePath(); return p;
  }
  function poils(c, forme, box, coul, n, ang, l, w = .8) {
    c.save(); c.clip(forme); c.strokeStyle = coul; c.lineWidth = w; c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i < n; i++) { const x = box[0] + h() * (box[2] - box[0]), y = box[1] + h() * (box[3] - box[1]), a = ang + (h() - .5) * .6, ll = l * (.6 + h() * .6);
      c.moveTo(x, y); c.lineTo(x + Math.cos(a) * ll, y + Math.sin(a) * ll); }
    c.stroke(); c.restore();
  }
  const ROUX = '#b9612e', ROUX_F = '#6e3215', ROUX_C = '#e59a5a', CREME = '#f1dcb8';
  function patteArriere(c, x, phase, devant) { // cuisse ronde et long pied (il bondit)
    const sw = phase == null ? 0 : Math.sin(phase), lev = phase == null ? 0 : Math.max(0, -Math.cos(phase)) * 5;
    c.fillStyle = devant ? ROUX : ROUX_F;
    c.fill(lisse([[x - 13, -30], [x + 4, -34], [x + 12, -22], [x + 6, -10], [x - 10, -10]]));
    const fx = x + sw * 9;
    c.fillStyle = devant ? '#8c4520' : '#4e230e';
    c.fill(lisse([[x - 8, -14], [x + 2, -12], [fx + 12, -2 - lev], [fx + 10, 1 - lev], [fx - 8, 0 - lev], [x - 12, -6]]));
  }
  function patteAvant(c, x, phase, devant) {
    const sw = phase == null ? 0 : Math.sin(phase), lev = phase == null ? 0 : Math.max(0, Math.cos(phase)) * 4, fx = x + sw * 7;
    c.strokeStyle = devant ? '#9a4c22' : '#552610'; c.lineWidth = 5.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, -24); c.quadraticCurveTo(x + 4, -12, fx + 3, -2 - lev); c.stroke();
    c.fillStyle = devant ? '#5a2a12' : '#3a1a0a'; c.beginPath(); c.ellipse(fx + 5, -1.5 - lev, 4, 2.2, 0, 0, 7); c.fill();
  }
  function ecureuil(c, camp = 'bleu', phase = null) {
    graine = 41;
    const bob = phase == null ? 0 : -Math.abs(Math.sin(phase)) * 4, sway = phase == null ? 0 : Math.sin(phase) * 3;
    c.save(); c.translate(0, bob);
    const tq = (CONFIG.apparence.troisQuarts || { fond: [0, 0] }).fond;
    c.save(); c.translate(tq[0] * .5, tq[1] * .5);
    patteArriere(c, -14, phase == null ? null : phase + Math.PI, false);
    patteAvant(c, 20, phase == null ? null : phase + Math.PI, false);
    c.restore();
    // queue en panache : monte derrière le dos et s'enroule vers l'avant
    const queue = lisse([[-26, -26], [-44, -34], [-58, -56], [-60, -82], [-48 + sway, -104], [-26 + sway, -112], [-6 + sway, -106], [2 + sway, -94], [-8 + sway, -90], [-22 + sway, -94], [-34, -84], [-36, -64], [-24, -44], [-14, -34]]);
    let g = c.createLinearGradient(-60, -110, -10, -30); g.addColorStop(0, ROUX_C); g.addColorStop(.45, ROUX); g.addColorStop(1, ROUX_F);
    c.fillStyle = g; c.fill(queue);
    poils(c, queue, [-64, -116, 6, -26], 'rgba(255,214,160,.55)', 160, -Math.PI * .6, 9, .9);
    poils(c, queue, [-64, -116, 6, -26], 'rgba(70,28,10,.45)', 90, -Math.PI * .4, 7, .8);
    // corps ramassé, un peu dressé
    const corps = lisse([[-30, -28], [-26, -44], [-10, -54], [8, -54], [22, -44], [26, -28], [16, -16], [-10, -12], [-28, -16]]);
    g = c.createLinearGradient(-10, -56, 10, -12); g.addColorStop(0, ROUX_C); g.addColorStop(.5, ROUX); g.addColorStop(1, ROUX_F);
    c.fillStyle = g; c.fill(corps);
    poils(c, corps, [-32, -56, 28, -12], 'rgba(255,210,150,.4)', 80, Math.PI * .95, 5, .7);
    c.fillStyle = CREME; c.fill(lisse([[8, -46], [20, -40], [23, -28], [15, -18], [5, -22], [4, -36]])); // ventre clair
    // écharpe aux couleurs du clan, un pan qui flotte derrière
    c.lineCap = 'round'; c.strokeStyle = TEAM[camp][1]; c.lineWidth = 6; c.beginPath(); c.moveTo(10, -52); c.quadraticCurveTo(18, -44, 24, -46); c.stroke();
    c.strokeStyle = TEAM[camp][0]; c.lineWidth = 4.2; c.stroke();
    c.fillStyle = TEAM[camp][0]; c.fill(lisse([[8, -50], [-4, -46 + sway * .5], [-14, -40 + sway], [-10, -36 + sway], [2, -42], [10, -46]]));
    // tête ronde, museau court, grand œil
    const tete = lisse([[12, -58], [20, -68], [34, -70], [46, -64], [54, -56], [52, -50], [42, -46], [28, -46], [16, -50]]);
    g = c.createLinearGradient(0, -72, 0, -46); g.addColorStop(0, ROUX_C); g.addColorStop(1, ROUX);
    c.fillStyle = g; c.fill(tete);
    poils(c, tete, [12, -72, 54, -46], 'rgba(255,214,160,.35)', 30, 0, 3, .6);
    c.fillStyle = CREME; c.fill(lisse([[36, -52], [46, -54], [53, -52], [48, -47], [38, -47]])); // joue et menton
    // oreille à pinceau
    c.fillStyle = ROUX_F; c.beginPath(); c.moveTo(22, -66); c.lineTo(24, -82); c.lineTo(31, -68); c.closePath(); c.fill();
    c.strokeStyle = '#4a200c'; c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i < 6; i++) { c.moveTo(24, -80); c.lineTo(21 + i * 1.3, -90 + h() * 3); } c.stroke();
    c.fillStyle = '#f0b48a'; c.beginPath(); c.moveTo(24.5, -69); c.lineTo(25.3, -77); c.lineTo(28.5, -69); c.closePath(); c.fill();
    // œil : grand, noir et brillant, petit trait sombre au-dessus (air décidé)
    c.fillStyle = '#120a06'; c.beginPath(); c.ellipse(39, -60, 3.6, 3.9, 0, 0, 7); c.fill();
    c.fillStyle = '#fff6e8'; c.beginPath(); c.arc(40.2, -61.4, 1.2, 0, 7); c.fill();
    c.strokeStyle = 'rgba(40,16,6,.9)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(34.5, -65.5); c.lineTo(43.5, -64.2); c.stroke();
    c.fillStyle = '#2a120a'; c.beginPath(); c.ellipse(54, -55.5, 2.2, 1.8, 0, 0, 7); c.fill(); // truffe
    c.strokeStyle = 'rgba(30,14,6,.5)'; c.lineWidth = .6; c.beginPath(); c.moveTo(52, -53); c.lineTo(62, -55); c.moveTo(52, -52); c.lineTo(61, -50); c.stroke(); // moustaches
    // petite dague tenue devant lui
    c.strokeStyle = '#3a2414'; c.lineWidth = 3; c.beginPath(); c.moveTo(27, -27); c.lineTo(32, -31); c.stroke();
    c.strokeStyle = '#c9a45c'; c.lineWidth = 2; c.beginPath(); c.moveTo(29, -33); c.lineTo(33, -27); c.stroke();
    const lame = c.createLinearGradient(31, -31, 47, -43); lame.addColorStop(0, '#d8dde2'); lame.addColorStop(1, '#8e969e');
    c.fillStyle = lame; c.beginPath(); c.moveTo(31, -29.5); c.lineTo(48, -44); c.lineTo(33, -32.5); c.closePath(); c.fill();
    patteArriere(c, -12, phase, true);
    patteAvant(c, 24, phase, true);
    c.restore();
  }
  return { ecureuil, couleursClans: o => Object.assign(TEAM, o) };
})();

const ANIMAUX4 = (function () {
  const TEAM = { bleu: ['#4f7fc4', '#2c4f86'], rouge: ['#c8483c', '#7a2219'] };
  let TQ = { fond: [-4, -8], dos: 7, lumiereDos: .2 }; // vue de trois quarts : pattes du fond plus haut, dos visible
  const troisQuarts = o => { TQ = o || { fond: [0, 0], dos: 0, lumiereDos: 0 }; };
  let graine = 1; const h = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
  const semer = s => { graine = s; for (let i = 0; i < 3; i++) h(); };
  const E = (x, y, rx, ry, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); return p; };
  const Pa = d => new Path2D(d);
  const dec = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);

  // Courbe lisse fermée passant par les points (Catmull-Rom)
  function lisse(pts) {
    const p = new Path2D(), n = pts.length; p.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
    }
    p.closePath(); return p;
  }
  // Points le long du contour (pour les mèches), avec la normale vers l'extérieur
  function bord(pts, pas = 3) {
    const n = pts.length, out = [];
    let aire = 0; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; aire += a[0] * b[1] - b[0] * a[1]; }
    const sens = aire > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      const L = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), k = Math.max(1, Math.round(L / pas));
      for (let j = 0; j < k; j++) {
        const t = j / k, t2 = t * t, t3 = t2 * t;
        const f = (a, b, c, d) => .5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        const x = f(p0[0], p1[0], p2[0], p3[0]), y = f(p0[1], p1[1], p2[1], p3[1]);
        const dx = p2[0] - p1[0], dy = p2[1] - p1[1], l = Math.hypot(dx, dy) || 1;
        out.push([x, y, sens * dy / l, -sens * dx / l]);
      }
    }
    return out;
  }
  const boite = pts => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of pts) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; };
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  const assombrir = (hex, t) => { const n = parseInt(hex.slice(1), 16), f = v => Math.round(v * (1 - t)); return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(v => v.toString(16).padStart(2, '0')).join(''); };

  // ------------------------------------------------------------------ PELAGE
  // o.flux(x, y, t) : direction des poils · o.muscles : [[x, y, rx, ry, force]] (force < 0 = creux d'ombre)
  // o.ventre, o.dos : couleurs · o.taches(c) · o.meches : longueur des mèches du contour (0 = aucune) · o.long, o.n
  function pelage(c, pts, base, o = {}) {
    if (o.tq && TQ.dos) { // corps vu un peu d'en haut : le dos s'élargit vers le haut
      const ys = pts.map(q => q[1]), cy = ys.reduce((s, v) => s + v, 0) / ys.length, haut = Math.min(...ys);
      pts = pts.map(([x, y]) => [x, y < cy ? y - TQ.dos * (cy - y) / (cy - haut || 1) : y]);
    }
    const p = lisse(pts), [x0, y0, x1, y1] = boite(pts), W = x1 - x0 || 1, H = y1 - y0 || 1;
    const flux = o.flux || (() => Math.PI - .2);
    // mèches qui dépassent du contour, sous la forme (on ne voit que leurs pointes)
    if (o.meches) {
      c.lineCap = 'round';
      for (const [x, y, nx, ny] of bord(pts, 2.2)) {
        if (ny > (o.mechesBas ?? .35)) continue;                 // surtout sur le dessus et les côtés
        const l = o.meches * (.5 + h()), a = Math.atan2(ny, nx) * .55 + flux(x, y, 0) * .45 + (h() - .5) * .5;
        c.strokeStyle = h() < .5 ? assombrir(base, .25) : base; c.lineWidth = .9 + h() * .5;
        c.beginPath(); c.moveTo(x - nx * 2, y - ny * 2); c.quadraticCurveTo(x + Math.cos(a) * l * .5, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
      }
    }
    c.fillStyle = assombrir(base, .18); c.fill(p);                // sous-poil
    c.save(); c.clip(p);
    c.fillStyle = base; c.fill(p);
    if (o.dos) { const g = c.createLinearGradient(0, y0, 0, y0 + H * .5); g.addColorStop(0, o.dos); g.addColorStop(1, rgba('#000000', 0)); c.fillStyle = g; c.fillRect(x0, y0, W, H); }
    if (o.ventre) { const g = c.createLinearGradient(0, y0 + H * .45, 0, y1); g.addColorStop(0, rgba('#000000', 0)); g.addColorStop(.7, o.ventre); g.addColorStop(1, o.ventre); c.fillStyle = g; c.fillRect(x0, y0, W, H); }
    // volume général : lumière du soleil en haut à gauche
    const g = c.createLinearGradient(x0, y0, x0 + W * .25, y1);
    g.addColorStop(0, 'rgba(255,244,220,.2)'); g.addColorStop(.45, 'rgba(255,244,220,0)'); g.addColorStop(.85, 'rgba(12,6,0,.22)'); g.addColorStop(1, 'rgba(12,6,0,.5)');
    c.fillStyle = g; c.fillRect(x0, y0, W, H);
    if (o.tq && TQ.lumiereDos) { // dessus du dos éclairé par le soleil, ligne de l'échine un peu plus sombre
      const d = c.createLinearGradient(0, y0, 0, y0 + H * .45);
      d.addColorStop(0, `rgba(255,242,214,${TQ.lumiereDos * .6})`); d.addColorStop(.35, `rgba(255,242,214,${TQ.lumiereDos})`); d.addColorStop(1, 'rgba(255,242,214,0)');
      c.fillStyle = d; c.fillRect(x0, y0, W, H);
    }
    // muscles : bosses éclairées et creux d'ombre
    for (const [mx, my, rx, ry, f] of o.muscles || []) {
      const r = c.createRadialGradient(mx - rx * .25, my - ry * .3, 0, mx, my, Math.max(rx, ry));
      r.addColorStop(0, f > 0 ? `rgba(255,240,210,${f})` : `rgba(10,5,0,${-f})`); r.addColorStop(1, 'rgba(0,0,0,0)');
      c.save(); c.translate(mx, my); c.scale(1, ry / rx); c.translate(-mx, -my); c.fillStyle = r; c.fillRect(mx - rx * 1.3, my - rx * 1.3, rx * 2.6, rx * 2.6); c.restore();
    }
    if (o.taches) o.taches(c);
    // poils : couche courte et dense, puis longs poils clairs et sombres
    c.lineCap = 'round';
    const n = o.n || Math.round(W * H / 9), L = o.long || 5;
    for (let i = 0; i < n; i++) {
      const x = x0 + h() * W, y = y0 + h() * H, t = (y - y0) / H, a = flux(x, y, t) + (h() - .5) * .45;
      const longue = h() < .35, l = (longue ? L * 1.6 : L * .7) * (.6 + h() * .8);
      c.strokeStyle = h() < .55 ? `rgba(18,9,3,${.12 + t * .22})` : `rgba(255,238,208,${(longue ? .24 : .14) * (1 - t * .8)})`;
      c.lineWidth = longue ? .75 : .6;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * .5 + .6, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
    }
    // occlusion le long du bas du contour
    c.translate(0, -2.5); c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,.18)'; c.stroke(p);
    c.restore();
    return p;
  }

  // ------------------------------------------------------------------ PATTES ARTICULÉES
  // Chaîne hanche → genou → jarret (ou poignet) → pied, calculée par cinématique inverse à partir de la position du pied.
  // L : { a, b (longueurs), m : [dx, dy] du pied au jarret, w : [hanche, genou, jarret, pied], pli : +1 genou vers l'avant, -1 coude vers l'arrière }
  function chaine(H, piedX, L, phase, pas) {
    let fx = piedX, fy = 0;
    if (phase != null) { fx += Math.sin(phase) * pas.foulee; const c = Math.cos(phase); if (c > 0) fy = -c * pas.lever; }
    const lev = fy < 0 ? -fy / pas.lever : 0;
    const J = [fx + L.m[0] * (1 - lev * .2) - lev * L.pli * 3, fy + L.m[1]];
    let dx = J[0] - H[0], dy = J[1] - H[1], d = Math.hypot(dx, dy);
    const dMax = (L.a + L.b) * .995; if (d > dMax) { J[0] = H[0] + dx / d * dMax; J[1] = H[1] + dy / d * dMax; dx = J[0] - H[0]; dy = J[1] - H[1]; d = dMax; }
    const base = Math.atan2(dy, dx), off = Math.acos(Math.max(-1, Math.min(1, (L.a * L.a + d * d - L.b * L.b) / (2 * L.a * d))));
    const ang = base - L.pli * off, K = [H[0] + Math.cos(ang) * L.a, H[1] + Math.sin(ang) * L.a];
    // le pied pointe vers l'avant ; en l'air, il se replie un peu
    const F = [fx + (L.orteil || 4) * (1 - lev * .6), fy - lev * 1.5];
    return [H, K, J, [fx, fy], F];
  }
  function contourPatte(ch, w) {
    const [H, K, J, P, F] = ch, pts = [H, K, J, P], gauche = [], droite = [];
    for (let i = 0; i < 4; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(3, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      const nx = -dy / l, ny = dx / l, ww = w[i] / 2;
      gauche.push([pts[i][0] + nx * ww, pts[i][1] + ny * ww]); droite.unshift([pts[i][0] - nx * ww, pts[i][1] - ny * ww]);
    }
    // pied : bout arrondi vers l'avant, posé au sol
    const ww = w[3] / 2;
    return [...gauche.slice(0, 3), [P[0] - ww * .9, P[1] - ww * .4], [P[0] - ww * .7, P[1] + .2], [F[0] + ww * .2, F[1] + .2], [F[0] + ww * .9, F[1] - ww * .7], [F[0], F[1] - ww * 1.4], ...droite.slice(1)];
  }
  function patte(c, H, piedX, L, phase, pas, base, o = {}) {
    const ch = chaine(H, piedX, L, phase, pas), pts = contourPatte(ch, L.w);
    pelage(c, pts, base, { flux: () => Math.PI / 2 + .25, long: o.long || 3.5, n: o.n, taches: o.taches, meches: o.meches || 0, mechesBas: -.2,
      muscles: [[H[0], H[1] + L.a * .3, L.w[0] * .7, L.a * .55, o.lumiere ?? .16], [ch[2][0] + 2, ch[2][1], L.w[2], L.b * .3, -.18]] });
    // griffes ou doigts
    const [, , , P, F] = ch;
    c.strokeStyle = o.griffes || 'rgba(25,14,6,.55)'; c.lineWidth = o.griffes ? .9 : .8; c.lineCap = 'round';
    for (let k = 0; k < 3; k++) { const x = P[0] + (F[0] - P[0]) * (.35 + k * .25), y = P[1] - .3; c.beginPath(); c.moveTo(x, y - L.w[3] * .5); c.lineTo(x + (o.griffes ? 1.8 : .5), y + (o.griffes ? .6 : 0)); c.stroke(); }
    return ch;
  }
  // Fondu entre le haut d'une patte proche et le corps (pas de couture visible)
  function fondu(c, x, y, rx, ry, col) {
    const r = c.createRadialGradient(x, y, 0, x, y, rx);
    r.addColorStop(0, rgba(col, .85)); r.addColorStop(.55, rgba(col, .5)); r.addColorStop(1, rgba(col, 0));
    c.save(); c.translate(x, y); c.scale(1, ry / rx); c.translate(-x, -y); c.fillStyle = r; c.beginPath(); c.arc(x, y, rx, 0, 7); c.fill(); c.restore();
  }

  // ------------------------------------------------------------------ DÉTAILS
  let yeuxRouges = false; // ensorcelés : iris rouge vif
  function oeil(c, x, y, r, iris, fente = false) {
    if (yeuxRouges) { iris = '#ff2414'; r *= 1.2; } // ensorcelé : iris rouge, sans halo (retiré le 20/12/2026)
    c.fillStyle = '#0e0703'; c.fill(E(x, y, r * 1.3, r * 1.0, -.12));                 // paupière sombre
    const g = c.createRadialGradient(x - r * .2, y - r * .2, 0, x, y, r * .9); g.addColorStop(0, iris); g.addColorStop(1, assombrir(iris, .45));
    c.fillStyle = g; c.fill(E(x + r * .08, y, r * .88, r * .78));
    c.fillStyle = '#050302'; c.fill(fente ? E(x + r * .12, y, r * .2, r * .7) : E(x + r * .12, y, r * .42, r * .5));
    c.fillStyle = 'rgba(255,255,248,.9)'; c.beginPath(); c.arc(x - r * .28, y - r * .3, r * .2, 0, 7); c.fill();
    c.strokeStyle = 'rgba(255,240,215,.25)'; c.lineWidth = .7; c.beginPath(); c.ellipse(x, y + r * .9, r * 1.1, r * .4, 0, .2, Math.PI - .2); c.stroke(); // paupière basse claire
  }
  const ombreSol = (c, rx, dx = 0) => { const g = c.createRadialGradient(dx, 0, 0, dx, 0, rx); g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(.7, 'rgba(0,0,0,.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.scale(1, .16); c.fillStyle = g; c.beginPath(); c.arc(dx, 0, rx, 0, 7); c.fill(); c.restore(); };
  function anneau(c, V, camp, rx) { if (V !== 'naturel') return; c.save(); c.scale(1, .22); c.strokeStyle = TEAM[camp][0]; c.globalAlpha = .7; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, rx, 0, 7); c.stroke(); c.restore(); }
  function trait(c, pts, col, l) { c.strokeStyle = col; c.lineWidth = l; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); }
  function collier(c, pts, camp) {
    c.lineCap = 'round'; c.lineJoin = 'round';
    trait(c, pts, '#24160c', 4.4); trait(c, pts, TEAM[camp][0], 3);
    c.setLineDash([2, 2.5]); trait(c, pts, 'rgba(255,255,255,.35)', 1.3); c.setLineDash([]);
    const [x, y] = pts[pts.length - 1]; c.fillStyle = '#e6dcc4'; c.beginPath(); c.moveTo(x - 2, y); c.lineTo(x, y + 6); c.lineTo(x + 2, y); c.fill(); // croc pendu
  }
  function peinture(c, clip, traits, camp) {
    c.save(); c.clip(clip); c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [pts, l] of traits) {
      c.globalAlpha = .8; trait(c, pts, TEAM[camp][0], l);
      c.globalAlpha = .35; c.setLineDash([1.5, 2.5]); trait(c, pts, TEAM[camp][1], l * .5); c.setLineDash([]); // argile craquelée
    }
    c.restore();
  }
  function sangle(c, pts, l = 5) { c.lineCap = 'butt'; c.lineJoin = 'round'; trait(c, pts, '#1e120a', l + 1.6); trait(c, pts, '#6b4426', l); trait(c, pts, 'rgba(255,220,170,.22)', 1); }
  function boucle(c, x, y) { c.lineWidth = 3; c.strokeStyle = '#1a1612'; c.strokeRect(x - 3, y - 3, 6, 6); c.lineWidth = 1.5; c.strokeStyle = '#a7a39a'; c.strokeRect(x - 3, y - 3, 6, 6); }
  function tissu(c, p, camp) {
    c.fillStyle = TEAM[camp][0]; c.fill(p);
    c.save(); c.clip(p); c.fillStyle = 'rgba(0,0,0,.15)'; for (let i = -200; i < 200; i += 4) c.fillRect(i, -200, 1.4, 400);
    const g = c.createLinearGradient(0, -130, 0, 0); g.addColorStop(0, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(0,0,0,.32)'); c.fillStyle = g; c.fillRect(-200, -200, 400, 400); c.restore();
    c.strokeStyle = '#1c0f08'; c.lineWidth = .9; c.stroke(p);
  }
  function moustaches(c, x, y, l, n = 4) { c.strokeStyle = 'rgba(245,240,228,.6)'; c.lineWidth = .45; c.beginPath(); for (let i = 0; i < n; i++) { const d = i - (n - 1) / 2; c.moveTo(x, y + d * .6); c.quadraticCurveTo(x + l * .5, y + d * 1.4 - 1, x + l, y + d * 2.6); } c.stroke(); }

  // ====================================================================== LYNX
  const LYNX = { pas: { foulee: 9, lever: 6 },
    arr: { a: 24, b: 27, m: [-6, -21], w: [21, 12, 8, 7], pli: 1, orteil: 7 },
    av:  { a: 27, b: 29, m: [0, -9],   w: [17, 11, 8, 7.5], pli: -1, orteil: 7 } };
  function lynx(c, V, camp, phase) {
    const P = LYNX, base = '#b39b78', fonce = '#8a7456', bob = phase == null ? 0 : -Math.abs(Math.cos(phase)) * 1.4 + .7;
    semer(101); // ombre et anneau : dessinés par le jeu
    // rosettes : taches sombres en petits groupes, plus nettes sur les pattes et les flancs
    const rosettes = (n, zone) => cc => { semer(7 + n); cc.fillStyle = 'rgba(62,40,20,.5)'; for (let i = 0; i < n; i++) { const x = zone[0] + h() * zone[2], y = zone[1] + h() * zone[3]; for (let k = 0; k < 3; k++) { cc.beginPath(); cc.ellipse(x + (h() - .5) * 3, y + (h() - .5) * 2.4, .9 + h() * 1.2, .7 + h() * .9, h() * 3, 0, 7); cc.fill(); } } };
    // pattes du fond (plus sombres)
    c.save(); c.translate(TQ.fond[0], TQ.fond[1]); semer(11); patte(c, [-38, -64 + bob], -30, P.arr, phase == null ? null : phase + Math.PI, P.pas, fonce, { lumiere: .06 }); c.restore();
    c.save(); c.translate(TQ.fond[0], TQ.fond[1]); semer(12); patte(c, [34, -62 + bob], 40, P.av, phase == null ? null : phase + Math.PI * 1.5, P.pas, fonce, { lumiere: .06 }); c.restore();
    c.save(); c.translate(0, bob);
    // queue courte à bout noir
    semer(13); const queue = pelage(c, [[-52, -76], [-62, -79], [-71, -74], [-75, -66], [-71, -62], [-62, -66], [-54, -68]], base, { meches: 2.5, long: 3 });
    c.save(); c.clip(queue); c.fillStyle = '#15100b'; c.fill(E(-73, -67, 6, 8)); c.restore();
    // corps : arrière-train un peu plus haut que les épaules
    semer(14);
    const corpsPts = [[-52, -78], [-34, -84], [-8, -80], [16, -81], [34, -79], [44, -72], [48, -60], [42, -50], [26, -46], [6, -48], [-14, -46], [-34, -48], [-50, -54], [-58, -66]];
    const corps = pelage(c, corpsPts, base, { tq: true, dos: 'rgba(96,76,52,.55)', ventre: 'rgba(236,226,204,.6)', meches: 3, long: 5,
      flux: (x, y, t) => Math.PI - .15 + t * .5, muscles: [[30, -68, 14, 12, .14], [-40, -68, 16, 13, .12], [16, -60, 6, 10, -.15]],
      taches: rosettes(26, [-48, -76, 88, 26]) });
    if (V === 'peintures') peinture(c, corps, [[[[-26, -80], [-24, -64], [-18, -52]], 3.6], [[[-16, -80], [-14, -64], [-8, -52]], 3.6]], camp);
    if (V === 'harnais') { sangle(c, [[22, -82], [24, -64], [26, -47]]); sangle(c, [[-12, -80], [-11, -62], [-10, -46]]); tissu(c, lisse([[-10, -82], [4, -83], [22, -84], [24, -64], [16, -58], [8, -64], [0, -58], [-10, -64]]), camp); boucle(c, 24, -64); boucle(c, -11, -62); }
    c.restore();
    // pattes proches, fondues dans le corps
    semer(15); patte(c, [-40, -66 + bob], -42, P.arr, phase, P.pas, base, { taches: rosettes(10, [-56, -66, 26, 64]), meches: 1.5 });
    fondu(c, -40, -66 + bob, 13, 10, base);
    semer(16); patte(c, [30, -63 + bob], 32, P.av, phase == null ? null : phase + Math.PI / 2, P.pas, base, { taches: rosettes(6, [20, -60, 22, 56]), meches: 1.5 });
    fondu(c, 31, -63 + bob, 11, 9, base);
    c.save(); c.translate(0, bob * 1.2);
    // oreille du fond
    c.fillStyle = '#4a3826'; c.fill(lisse([[64, -100], [68, -112], [71, -119], [74, -110], [76, -99]])); trait(c, [[71, -119], [71.5, -126]], '#120a05', .9);
    // cou et tête
    semer(17); pelage(c, [[28, -76], [40, -88], [54, -94], [62, -82], [58, -68], [46, -58], [34, -62]], base, { flux: () => 2.3, long: 4, ventre: 'rgba(236,226,204,.5)', meches: 2 });
    semer(18);
    const tete = pelage(c, [[50, -96], [56, -104], [66, -105], [76, -100], [82, -94], [88, -90], [89, -85], [84, -81], [76, -79], [68, -76], [58, -74], [50, -80]], base,
      { flux: (x) => Math.PI + .1 - (x - 50) * .004, long: 2.5, dos: 'rgba(96,76,52,.4)', meches: 1.5, muscles: [[66, -94, 9, 7, .16]] });
    // collerette (favoris) rayée de noir
    semer(19); pelage(c, [[52, -84], [53, -72], [57, -66], [61, -70], [64, -63], [68, -69], [72, -65], [74, -73], [70, -79], [60, -80]], '#cdbfa2', { flux: () => Math.PI / 2 + .3, long: 3, meches: 3, mechesBas: 1 });
    c.strokeStyle = 'rgba(22,12,5,.75)'; c.lineWidth = 1.1; c.lineCap = 'round'; c.beginPath(); c.moveTo(57, -80); c.quadraticCurveTo(55, -73, 58, -67); c.moveTo(64, -80); c.quadraticCurveTo(62, -74, 64, -68); c.stroke();
    // oreille proche à pinceau noir
    semer(20); pelage(c, [[52, -96], [55, -108], [58, -119], [62, -110], [67, -98]], fonce, { long: 2, n: 40 });
    c.fillStyle = 'rgba(232,222,202,.55)'; c.fill(lisse([[56, -99], [57.5, -107], [59, -112], [61, -106], [63, -99]]));
    c.strokeStyle = '#100804'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(58, -119); c.quadraticCurveTo(57, -125, 59, -130); c.stroke();
    // museau, nez, lèvres
    c.fillStyle = 'rgba(240,233,216,.92)'; c.fill(E(80, -78, 7, 4.5, .2)); c.fill(E(78, -88, 6, 2.5, -.2));
    c.fillStyle = '#6b3a2c'; c.fill(Pa('M84,-84 L89,-83 Q88,-80 86,-79 Z'));
    c.strokeStyle = '#1a0e08'; c.lineWidth = 1; c.beginPath(); c.moveTo(86, -79); c.quadraticCurveTo(84, -75, 77, -75); c.stroke();
    c.strokeStyle = 'rgba(30,18,8,.6)'; c.lineWidth = .9; c.beginPath(); c.moveTo(72, -87); c.quadraticCurveTo(66, -83, 60, -85); c.moveTo(69, -95); c.lineTo(68, -101); c.stroke(); // lignes du visage
    moustaches(c, 81, -78, 20);
    oeil(c, 73, -90, 2.6, '#d2a23a', true);
    if (V === 'naturel') collier(c, [[40, -86], [45, -74], [52, -66]], camp);
    if (V === 'peintures') peinture(c, tete, [[[[60, -97], [68, -91], [77, -93]], 2.4], [[[64, -82], [70, -77]], 2]], camp);
    c.restore();
  }

  // ====================================================================== OURS
  const OURS = { pas: { foulee: 10, lever: 6 },
    arr: { a: 24, b: 23, m: [-4, -13], w: [32, 23, 17, 15], pli: 1, orteil: 10 },
    av:  { a: 25, b: 26, m: [2, -10],  w: [28, 21, 17, 16], pli: -1, orteil: 10 } };
  // Ours brun trapu (grizzly) : grosse bosse d'épaule, pattes courtes et épaisses, fourrure hirsute aux pointes claires, tête large et ronde
  function ours(c, V, camp, phase) {
    const P = OURS, base = '#5c3f28', fonce = '#3e2a1a', bob = phase == null ? 0 : -Math.abs(Math.cos(phase)) * 1.8 + .9;
    const pointes = (x0, y0, w, hh, n, a0 = Math.PI - .35) => c2 => { c2.lineCap = 'round'; for (let i = 0; i < n; i++) { // pointes de poils claires (aspect grisonnant)
      const x = x0 + h() * w, y = y0 + h() * hh, a = a0 + (h() - .5) * .7, l = 3 + h() * 4;
      c2.strokeStyle = `rgba(214,184,140,${.18 + h() * .22})`; c2.lineWidth = .7; c2.beginPath(); c2.moveTo(x, y); c2.quadraticCurveTo(x + Math.cos(a) * l * .5, y + Math.sin(a) * l * .5 - .6, x + Math.cos(a) * l, y + Math.sin(a) * l); c2.stroke(); } };
    const opt = { long: 6, lumiere: .05, griffes: '#d9ccb2' };
    c.save(); c.translate(TQ.fond[0], TQ.fond[1]); semer(21); patte(c, [-44, -62 + bob], -40, P.arr, phase == null ? null : phase + Math.PI, P.pas, fonce, opt); c.restore();
    c.save(); c.translate(TQ.fond[0], TQ.fond[1]); semer(22); patte(c, [40, -66 + bob], 50, P.av, phase == null ? null : phase + Math.PI * 1.5, P.pas, fonce, opt); c.restore();
    c.save(); c.translate(0, bob);
    semer(23);
    const pc = [[-78, -60], [-74, -82], [-60, -94], [-36, -96], [-12, -98], [6, -108], [24, -118], [40, -114], [53, -98], [59, -76], [51, -55], [32, -44], [6, -42], [-24, -42], [-54, -45], [-71, -50]];
    const corps = pelage(c, pc, base,
      { tq: true, dos: 'rgba(150,108,68,.55)', ventre: 'rgba(30,18,10,.75)', meches: 5, mechesBas: 1.1, long: 9, n: 900, // mèches tout autour, ventre hirsute compris
        flux: (x, y, t) => (x > 8 ? Math.PI - .55 : Math.PI - .12) + t * .8,
        muscles: [[24, -104, 22, 15, .3], [-54, -78, 22, 17, .15], [6, -76, 10, 18, -.2], [-20, -60, 30, 10, -.12]],
        taches: pointes(-60, -112, 110, 34, 260) });
    if (V === 'peintures') peinture(c, corps, [[[[12, -108], [2, -80], [10, -54]], 5], [[[-10, -100], [-18, -74], [-12, -50]], 5], [[[-46, -94], [-60, -72]], 3]], camp);
    if (V === 'harnais') { sangle(c, [[24, -110], [18, -82], [22, -46]], 7); sangle(c, [[-40, -96], [-36, -72], [-38, -44]], 6); boucle(c, 20, -82); boucle(c, -37, -72); }
    c.restore();
    semer(24); patte(c, [-56, -64 + bob], -56, P.arr, phase, P.pas, base, { long: 7, meches: 3, lumiere: .07, griffes: '#e6dccb' }); fondu(c, -56, -64 + bob, 22, 15, base);
    semer(25); patte(c, [34, -68 + bob], 38, P.av, phase == null ? null : phase + Math.PI / 2, P.pas, base, { long: 7, meches: 3, lumiere: .07, griffes: '#e6dccb' }); fondu(c, 35, -68 + bob, 20, 15, base);
    c.save(); c.translate(0, bob * 1.3);
    // tête large et ronde, front bombé, oreilles rondes, museau plus court
    semer(26); pelage(c, [[50, -108], [52, -117], [59, -119], [63, -112], [60, -106]], fonce, { long: 2, meches: 2 });   // oreille du fond
    semer(27);
    const pt = [[44, -96], [48, -108], [60, -114], [74, -111], [84, -103], [93, -96], [101, -91], [104, -84], [100, -77], [90, -73], [76, -70], [62, -70], [50, -76]];
    const tete = pelage(c, pt, base, { flux: x => Math.PI + .05, long: 4.5, dos: 'rgba(150,108,68,.5)', meches: 3.2, mechesBas: .6, muscles: [[66, -98, 14, 11, .22], [58, -80, 12, 8, -.14]],
      taches: pointes(46, -112, 40, 20, 60) });
    c.save(); c.clip(tete);
    const g = c.createRadialGradient(94, -84, 0, 94, -84, 13); g.addColorStop(0, 'rgba(184,146,104,.9)'); g.addColorStop(1, 'rgba(184,146,104,0)'); c.fillStyle = g; c.fill(E(93, -84, 13, 9, .1)); // museau clair qui se fond
    c.fillStyle = 'rgba(20,10,4,.28)'; c.fill(E(76, -89, 8, 4, -.2));                       // creux sous l'œil
    c.restore();
    semer(28); pelage(c, [[60, -112], [62, -121], [70, -123], [74, -115], [70, -109]], base, { long: 2, meches: 2.5 });  // oreille de devant
    c.fillStyle = '#2a1a10'; c.fill(E(67, -116, 2.8, 3));
    c.fillStyle = '#100805'; c.fill(lisse([[96, -89], [102, -90], [105.5, -86], [103, -82], [97, -82.5]]));             // truffe
    c.fillStyle = 'rgba(255,255,255,.32)'; c.fill(E(100.5, -88, 2, .9));
    c.strokeStyle = '#140c07'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(101, -80); c.quadraticCurveTo(93, -74.5, 83, -76); c.stroke(); // bouche
    oeil(c, 75, -96, 2.3, '#4a2e14');
    c.strokeStyle = 'rgba(20,10,4,.55)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(70, -100.5); c.quadraticCurveTo(75.5, -102.5, 80, -99); c.stroke(); // arcade
    if (V === 'naturel') collier(c, [[50, -102], [53, -88], [57, -74]], camp);
    c.restore();
  }

  // ====================================================================== CASTOR
  const CASTOR = { pas: { foulee: 5, lever: 3.5 },
    arr: { a: 11, b: 11, m: [-5, -6], w: [14, 9, 7, 6], pli: 1, orteil: 9 },
    av:  { a: 12, b: 12, m: [0, -4],  w: [7, 5.5, 4.5, 4.5], pli: -1, orteil: 4 } };
  function castor(c, V, camp, phase) {
    const P = CASTOR, base = '#5e3c23', fonce = '#3c2514', bob = phase == null ? 0 : -Math.abs(Math.cos(phase)) * 1.2 + .6;
    semer(301); // ombre et anneau : dessinés par le jeu
    // queue plate écailleuse, qui ondule un peu en marchant
    const ond = phase == null ? 0 : Math.sin(phase * 2) * 1.2;
    const qPts = [[-38, -10], [-52, -18 + ond], [-72, -16 + ond * 1.5], [-84, -9 + ond * 2], [-82, -2 + ond * 2], [-68, 1 + ond * 1.2], [-50, 0], [-38, -4]];
    const queue = lisse(qPts);
    c.fillStyle = '#2d2622'; c.fill(queue);
    c.save(); c.clip(queue);
    semer(31); for (let y = -22; y < 6; y += 3.2) for (let x = -88 + (Math.round(y) % 2 ? 1.6 : 0); x < -34; x += 3.2) { c.fillStyle = `rgba(${120 + h() * 40},${108 + h() * 30},${96 + h() * 30},.35)`; c.beginPath(); c.ellipse(x, y + ond * 1.3, 1.3, 1.1, 0, 0, 7); c.fill(); }
    const gq = c.createLinearGradient(0, -20, 0, 4); gq.addColorStop(0, 'rgba(255,255,255,.2)'); gq.addColorStop(1, 'rgba(0,0,0,.45)'); c.fillStyle = gq; c.fillRect(-90, -26, 60, 34); c.restore();
    c.save(); c.translate(TQ.fond[0], TQ.fond[1]); semer(32); patte(c, [20, -24 + bob], 28, P.av, phase == null ? null : phase + Math.PI * 1.5, P.pas, fonce, { long: 2, lumiere: .04 }); c.restore();
    c.save(); c.translate(0, bob);
    // corps voûté, pelage dense et luisant
    semer(33);
    const corps = pelage(c, [[-44, -14], [-46, -34], [-34, -52], [-14, -60], [6, -60], [22, -54], [32, -44], [36, -30], [32, -16], [20, -8], [0, -5], [-28, -5]], base,
      { dos: 'rgba(150,104,62,.5)', ventre: 'rgba(122,86,56,.6)', meches: 2.5, long: 5, flux: (x, y, t) => Math.PI - .5 + t * .9,
        muscles: [[-12, -48, 22, 12, .22], [-30, -24, 14, 12, .1]] });
    c.save(); c.clip(corps); c.strokeStyle = 'rgba(255,240,210,.22)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-34, -46); c.quadraticCurveTo(-14, -60, 8, -57); c.stroke(); c.restore(); // reflet du poil mouillé
    if (V === 'peintures') peinture(c, corps, [[[[-24, -56], [-21, -40], [-18, -26]], 4], [[[-12, -59], [-9, -42], [-6, -28]], 4]], camp);
    if (V === 'harnais') { sangle(c, [[20, -54], [14, -30], [16, -6]], 5); tissu(c, lisse([[-30, -50], [-18, -58], [-2, -61], [8, -59], [7, -38], [-3, -34], [-13, -40], [-23, -34]]), camp); boucle(c, 14, -30); }
    c.restore();
    // patte arrière palmée
    semer(34); const ch = patte(c, [-18, -22 + bob], -16, P.arr, phase, P.pas, base, { long: 2.5 }); fondu(c, -18, -22 + bob, 12, 10, base);
    const [, , , Pp, Fp] = ch; c.fillStyle = 'rgba(30,20,14,.9)'; c.fill(lisse([[Pp[0] - 3, Pp[1] - 1], [Fp[0] + 2, Fp[1] - 3.5], [Fp[0] + 5, Fp[1] + .3], [Pp[0] - 2, Pp[1] + .5]]));
    c.save(); c.translate(0, bob * 1.2);
    // tête
    semer(35);
    const tete = pelage(c, [[20, -50], [26, -62], [40, -66], [52, -62], [60, -54], [64, -48], [62, -42], [54, -38], [42, -37], [30, -38], [22, -42]], base,
      { flux: () => Math.PI + .2, long: 3, dos: 'rgba(150,104,62,.4)', meches: 1.2, muscles: [[40, -56, 10, 7, .16]] });
    c.fillStyle = '#3a2414'; c.fill(E(30, -62, 4.2, 3.8)); c.fillStyle = 'rgba(0,0,0,.4)'; c.fill(E(30.5, -61.5, 2, 1.8));   // oreille
    c.fillStyle = 'rgba(40,24,14,.55)'; c.fill(E(55, -48, 9, 6.5, .2));
    c.fillStyle = '#100906'; c.fill(lisse([[59, -53], [63, -53], [64.5, -50], [61, -48.5]]));
    c.fillStyle = '#c86e18'; c.beginPath(); c.roundRect(52, -43.5, 6, 8.5, 1.3); c.fill();            // incisives orange
    c.fillStyle = 'rgba(255,220,160,.5)'; c.fillRect(52.6, -43, 1.2, 7);
    c.strokeStyle = '#4a2408'; c.lineWidth = .8; c.beginPath(); c.moveTo(55, -43.5); c.lineTo(55, -35); c.stroke();
    moustaches(c, 59, -48, 14, 3);
    oeil(c, 44, -56, 2, '#2a1508');
    c.restore();
    // pattes avant et ce qu'elles tiennent
    c.save(); c.translate(0, bob);
    if (V === 'naturel') {
      c.lineCap = 'round'; trait(c, [[14, -20], [58, -30]], '#2a1a0e', 6); trait(c, [[14, -20], [58, -30]], '#8a6a44', 4.4);
      c.fillStyle = '#e2cfa6'; c.fill(E(58, -30, 2.2, 2.4, -.3)); c.strokeStyle = 'rgba(80,50,25,.6)'; c.lineWidth = .6; c.stroke(E(58, -30, 1.2, 1.4, -.3));
      trait(c, [[40, -25], [46, -36]], '#4c6b2e', 1.2); c.fillStyle = '#5f8238'; c.fill(E(47, -38, 4, 2, -.8));
    } else {
      c.lineCap = 'round'; trait(c, [[18, -10], [46, -62]], '#1e120a', 5.4); trait(c, [[18, -10], [46, -62]], '#8a6440', 3.6);
      const lame = Pa('M40,-58 C46,-68 54,-72 60,-70 C62,-62 58,-54 50,-50 Z');
      c.fillStyle = '#8b9096'; c.fill(lame); c.save(); c.clip(lame); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(54, -74, 8, 30); c.restore(); c.strokeStyle = '#2a2c30'; c.lineWidth = 1; c.stroke(lame);
    }
    c.restore();
    semer(36); patte(c, [16, -26 + bob], 22, P.av, phase == null ? null : phase + Math.PI / 2, P.pas, base, { long: 2 }); fondu(c, 16, -26 + bob, 7, 6, base);
    if (V === 'naturel') collier(c, [[20, -60 + bob], [22, -47 + bob], [26, -38 + bob]], camp);
    if (V === 'peintures') peinture(c, tete, [[[[30, -62], [38, -55], [46, -60]], 2.4]], camp);
  }

  // ====================================================================== PORC-ÉPIC
  const PORC = { pas: { foulee: 4.5, lever: 3 },
    arr: { a: 8, b: 9, m: [-3, -4], w: [11, 7.5, 5.5, 5.5], pli: 1, orteil: 6 },
    av:  { a: 8, b: 9, m: [0, -3],  w: [8, 6, 5, 5], pli: -1, orteil: 5 } };
  function porcepic(c, V, camp, phase) {
    const P = PORC, base = '#3a2e25', bob = phase == null ? 0 : -Math.abs(Math.cos(phase)) * .9 + .45;
    semer(401); // ombre et anneau : dessinés par le jeu
    c.save(); c.translate(TQ.fond[0], TQ.fond[1]); semer(41); patte(c, [-16, -12 + bob], -14, P.arr, phase == null ? null : phase + Math.PI, P.pas, '#241b14', { long: 2, griffes: '#7d7262' }); c.restore();
    c.save(); c.translate(TQ.fond[0], TQ.fond[1]); semer(42); patte(c, [24, -12 + bob], 32, P.av, phase == null ? null : phase + Math.PI * 1.5, P.pas, '#241b14', { long: 2, griffes: '#7d7262' }); c.restore();
    c.save(); c.translate(0, bob);
    semer(43);
    const corpsPts = [[-48, -8], [-50, -26], [-36, -44], [-12, -50], [10, -46], [26, -36], [34, -24], [32, -12], [22, -6], [-30, -5]];
    pelage(c, corpsPts, base, { flux: () => Math.PI - .1, long: 6, ventre: 'rgba(24,18,12,.8)', meches: 3 });
    // piquants : de l'arrière vers l'avant, base sombre, bande claire, pointe noire ; ils se lèvent un peu à chaque pas
    const dessus = x => -26 - 23 * Math.sqrt(Math.max(0, 1 - ((x + 6) / 44) ** 2));
    const herisse = phase == null ? 0 : Math.sin(phase * 2) * .03;
    semer(44); const q = []; for (let i = 0; i < 340; i++) q.push([h(), h(), h(), h()]); q.sort((a, b) => a[0] - b[0]);
    c.lineCap = 'round';
    q.forEach(([t, r1, r2, r3], i) => {
      const bx = -46 + t * 70; if (bx > 26) return;
      const by = dessus(bx) + r1 * 24, l = 14 + r2 * 22 * (1.15 - Math.abs(t - .45)), a = Math.PI + .2 + herisse + (r3 - .5) * .3 - (1 - t) * .18 - (1 - r1) * .08;
      const ex = bx + Math.cos(a) * l, ey = by + Math.sin(a) * l, mx = bx + (ex - bx) * .5, my = by + (ey - by) * .5, tx = bx + (ex - bx) * .9, ty = by + (ey - by) * .9;
      const clan = V === 'peintures' && i % 6 === 0;
      trait(c, [[bx, by], [mx, my]], 'rgba(26,18,12,.85)', 1.35);
      trait(c, [[mx, my], [tx, ty]], clan ? TEAM[camp][0] : `rgba(234,224,200,${.72 + r1 * .28})`, .95);
      trait(c, [[tx, ty], [ex, ey]], 'rgba(20,14,10,.9)', .7);
    });
    c.strokeStyle = 'rgba(205,195,175,.3)'; c.lineWidth = .45; semer(45); // longs poils de garde
    for (let i = 0; i < 50; i++) { const bx = -40 + h() * 62, by = dessus(bx) + 2, l = 22 + h() * 16; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx - l * .5, by - 5, bx - l, by - 1 + h() * 4); c.stroke(); }
    if (V === 'harnais') { sangle(c, [[14, -40], [12, -20], [14, -4]], 4); tissu(c, lisse([[4, -46], [12, -46], [18, -41], [16, -24], [8, -20], [2, -26]]), camp); boucle(c, 12, -20); }
    c.restore();
    semer(46); patte(c, [-20, -14 + bob], -22, P.arr, phase, P.pas, '#2e241c', { long: 2, griffes: '#8a7e6c' });
    c.save(); c.translate(0, bob * 1.2);
    semer(47);
    const tete = pelage(c, [[20, -28], [26, -38], [38, -40], [48, -32], [56, -24], [58, -18], [52, -14], [40, -12], [28, -14], [21, -20]], '#2e241c',
      { flux: () => Math.PI + .1, long: 2.5, meches: 1.5, muscles: [[38, -30, 8, 6, .14]] });
    c.fillStyle = '#4a3a2e'; c.fill(E(28, -36, 3.5, 3));
    c.fillStyle = '#0c0805'; c.fill(lisse([[51, -21], [56, -21.5], [58.5, -18], [55, -16]]));
    moustaches(c, 52, -18, 13, 3);
    oeil(c, 40, -28, 1.8, '#3a2210');
    if (V === 'naturel') collier(c, [[22, -36], [24, -24], [28, -15]], camp);
    if (V === 'peintures') peinture(c, tete, [[[[30, -38], [36, -31], [44, -34]], 2.2]], camp);
    c.restore();
    semer(48); patte(c, [22, -14 + bob], 26, P.av, phase == null ? null : phase + Math.PI / 2, P.pas, '#2e241c', { long: 2, griffes: '#8a7e6c' });
  }


  // ====================================================================== LOUP (mode créatif)
  const LOUP = { pas: { foulee: 10, lever: 7 },
    arr: { a: 27, b: 30, m: [-6, -22], w: [27, 14, 8.5, 7], pli: 1, orteil: 7 },
    av:  { a: 29, b: 31, m: [0, -10],  w: [21, 12, 8.5, 7.5], pli: -1, orteil: 7 } };
  function loup(c, V, camp, phase) {
    const P = LOUP, base = '#8e9195', fonce = '#5d6064', clair = '#d9d4c8', bob = phase == null ? 0 : -Math.abs(Math.cos(phase)) * 1.5 + .7;
    semer(301);
    // pattes du fond (plus sombres)
    c.save(); c.translate(TQ.fond[0], TQ.fond[1]); semer(311); patte(c, [-38, -64 + bob], -30, P.arr, phase == null ? null : phase + Math.PI, P.pas, fonce, { lumiere: .06 }); c.restore();
    c.save(); c.translate(TQ.fond[0], TQ.fond[1]); semer(312); patte(c, [34, -62 + bob], 40, P.av, phase == null ? null : phase + Math.PI * 1.5, P.pas, fonce, { lumiere: .06 }); c.restore();
    c.save(); c.translate(0, bob);
    // queue en panache, bout sombre
    semer(313); const queue = pelage(c, [[-52, -80], [-66, -86], [-84, -83], [-98, -72], [-104, -58], [-97, -52], [-86, -60], [-72, -66], [-56, -68]], base, { meches: 3, long: 5, flux: () => Math.PI + .5 });
    c.save(); c.clip(queue); c.fillStyle = '#25272b'; c.fill(E(-99, -55, 9, 10)); c.fillStyle = 'rgba(220,214,200,.28)'; c.fill(E(-80, -64, 12, 4, -.4)); c.restore();
    // corps : dos gris, selle sombre, ventre clair
    semer(314);
    const corpsPts = [[-54, -80], [-34, -90], [-8, -87], [16, -89], [36, -88], [47, -78], [52, -62], [47, -46], [28, -41], [6, -44], [-14, -43], [-36, -45], [-54, -52], [-62, -66]];
    pelage(c, corpsPts, base, { tq: true, dos: 'rgba(52,54,58,.65)', ventre: 'rgba(232,228,216,.7)', meches: 3.5, long: 6,
      flux: (x, y, t) => Math.PI - .15 + t * .5, muscles: [[34, -70, 17, 15, .22], [-42, -68, 20, 16, .2], [16, -58, 7, 12, -.2], [-10, -78, 14, 6, .14], [46, -56, 8, 12, .16], [-22, -56, 9, 9, -.16]] });
    c.restore();
    // pattes proches, fondues dans le corps
    semer(315); patte(c, [-40, -66 + bob], -42, P.arr, phase, P.pas, base, { meches: 1.5 });
    fondu(c, -40, -66 + bob, 17, 13, base);
    semer(316); patte(c, [30, -63 + bob], 32, P.av, phase == null ? null : phase + Math.PI / 2, P.pas, base, { meches: 1.5 });
    fondu(c, 31, -63 + bob, 14, 11, base);
    c.save(); c.translate(0, bob * 1.2);
    // oreille du fond
    c.fillStyle = '#4c4f53'; c.fill(lisse([[60, -104], [62, -118], [67, -127], [72, -112], [73, -102]]));
    // cou à crinière puis tête allongée
    semer(317); pelage(c, [[22, -82], [36, -98], [56, -103], [66, -88], [62, -66], [46, -54], [30, -60]], base, { flux: () => 2.3, long: 5, ventre: 'rgba(226,222,212,.5)', meches: 4, dos: 'rgba(52,54,58,.4)' });
    semer(318);
    const tete = pelage(c, [[48, -100], [56, -108], [68, -108], [80, -102], [92, -96], [104, -91], [107, -86], [102, -82], [92, -81], [82, -78], [70, -75], [58, -73], [49, -79]], base,
      { flux: x => Math.PI + .1 - (x - 48) * .004, long: 3, dos: 'rgba(52,54,58,.5)', meches: 2, muscles: [[66, -95, 10, 8, .15]] });
    // joue et museau clairs, masque sombre sur le museau
    semer(319); pelage(c, [[56, -82], [66, -86], [80, -85], [96, -86], [103, -85], [101, -81], [90, -80], [80, -77], [68, -74], [58, -74]], clair, { flux: () => Math.PI + .1, long: 2.5, meches: 1 });
    c.save(); c.clip(tete); c.fillStyle = 'rgba(40,42,46,.45)'; c.fill(lisse([[84, -101], [96, -97], [106, -91], [100, -90], [88, -92]])); c.restore();
    // oreille proche dressée
    semer(320); pelage(c, [[50, -100], [52, -114], [57, -127], [63, -113], [67, -100]], fonce, { long: 2, n: 40 });
    c.fillStyle = 'rgba(214,190,176,.5)'; c.fill(lisse([[54, -102], [55.5, -112], [58, -120], [60.5, -111], [62, -102]]));
    // nez, gueule
    c.fillStyle = '#0e0b0a'; c.fill(E(105.5, -87, 3.4, 2.6, .25));
    c.strokeStyle = '#17100c'; c.lineWidth = 1; c.beginPath(); c.moveTo(103, -84.5); c.quadraticCurveTo(99, -80.5, 90, -80); c.stroke();
    c.strokeStyle = 'rgba(30,26,22,.55)'; c.lineWidth = .9; c.beginPath(); c.moveTo(78, -97); c.quadraticCurveTo(70, -93, 62, -95); c.moveTo(72, -103); c.lineTo(70, -108); c.stroke(); // lignes du visage
    moustaches(c, 99, -83, 14, 3);
    oeil(c, 79, -94, 2.5, '#d9a032');
    if (V === 'naturel') collier(c, [[38, -90], [43, -77], [51, -66]], camp);
    c.restore();
  }

  const ANIMAUX = { lynx, ours, castor, porcepic, loup };
  // Boîte de chaque animal (unités du dessin), pour les images prêtes à l'emploi
  const BOITES = { lynx: [-82, -134, 106, 20], ours: [-110, -126, 116, 24], castor: [-90, -76, 78, 16], porcepic: [-104, -78, 70, 16], loup: [-112, -138, 112, 20] };
  function dessiner(c, nom, V = 'naturel', camp = 'bleu', phase = null) { c.save(); ANIMAUX[nom](c, V, camp, phase); c.restore(); }
  // Image dessinée 3 fois plus grand puis réduite : poils plus fins, aucun coût pendant la partie
  function sprite(nom, V, camp, phase, echelle = 1, sur = 3) {
    const [x0, y0, x1, y1] = BOITES[nom], w = Math.ceil((x1 - x0) * echelle), hh = Math.ceil((y1 - y0) * echelle);
    const grand = document.createElement('canvas'); grand.width = w * sur; grand.height = hh * sur;
    const g = grand.getContext('2d'); g.scale(echelle * sur, echelle * sur); g.translate(-x0, -y0); dessiner(g, nom, V, camp, phase);
    const img = document.createElement('canvas'); img.width = w; img.height = hh;
    const k = img.getContext('2d'); k.imageSmoothingEnabled = true; k.imageSmoothingQuality = 'high'; k.drawImage(grand, 0, 0, w, hh);
    return { image: img, ox: -x0 * echelle, oy: -y0 * echelle }; // ox, oy : position du point (0, 0) de l'animal dans l'image
  }
  const couleursClans = o => Object.assign(TEAM, o);
  return { dessiner, BOITES, couleursClans, troisQuarts, yeux: o => { yeuxRouges = !!o; } };
})();
