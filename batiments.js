// --- Les bâtiments (centrés en 0,0 ; h = demi-taille) ---
function etendard(c, camp, x, y, haut) {
  trait(c, x, y, x, y - haut, '#3a2a1e', 2.2);
  const w = haut * .42, t = y - haut + 2;
  poly(c, [[x, t], [x + w, t], [x + w, t + haut * .6], [x + w / 2, t + haut * .48], [x, t + haut * .6]], equipe(camp));
  rond(c, x + w / 2, t + haut * .25, w * .2, 'rgba(230,220,198,.75)');
  trait(c, x, t, x + w, t, '#2a1f16', 1.5);
}
function torche(c, x, y) {
  trait(c, x, y, x, y - 8, '#3a2a1e', 2);
  c.globalAlpha *= .35; rond(c, x, y - 10, 7, '#e0802a'); c.globalAlpha /= .35;
  rond(c, x, y - 10, 2.6, '#f0a040'); rond(c, x, y - 10.5, 1.3, '#ffe0a0');
}
function rondins(c, x0, x1, haut, bas, pas) { // palissade de pieux taillés
  for (let x = x0, i = 0; x < x1 - 1; x += pas, i++) {
    c.fillStyle = i % 2 ? '#4f3a29' : '#5a4330'; c.fillRect(x, haut, pas - .8, bas - haut);
    poly(c, [[x, haut], [x + (pas - .8) / 2, haut - pas * .9], [x + pas - .8, haut]], i % 2 ? '#4f3a29' : '#5a4330');
  }
}
// ===================== BÂTIMENTS DÉTAILLÉS (image faite une fois par type et par clan, puis seulement recopiée) =====================
const BATIMENTS = (function () {
  let graine = 1; const r = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
  const semer = s => { graine = s; for (let i = 0; i < 4; i++) r(); };
  const hex = (h, a = 1) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  const teinte = (h, f) => { const n = parseInt(h.slice(1), 16), k = v => Math.max(0, Math.min(255, Math.round(v * f))); return `rgb(${k(n >> 16)},${k((n >> 8) & 255)},${k(n & 255)})`; };
  const chemin = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
  const ligne = (c, x1, y1, x2, y2, col, l) => { c.strokeStyle = col; c.lineWidth = l; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  const ell = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fill(); };
  // lumière du soleil (haut à gauche) sur une zone déjà tracée : clair à gauche, sombre à droite et en bas
  function volume(c, x, y, w, hh, fort = 1) {
    const g = c.createLinearGradient(x, y, x + w, y + hh * .6);
    g.addColorStop(0, `rgba(255,236,200,${.16 * fort})`); g.addColorStop(.45, 'rgba(255,236,200,0)'); g.addColorStop(1, `rgba(10,5,0,${.35 * fort})`);
    c.fillStyle = g; c.fill();
  }
  // mur de planches verticales : teinte de chaque planche, veines, joints sombres, clous
  function planches(c, x, y, w, hh, base, larg = 5) {
    c.save(); c.beginPath(); c.rect(x, y, w, hh); c.clip();
    for (let px = x; px < x + w; px += larg) {
      c.fillStyle = teinte(base, .82 + r() * .32); c.fillRect(px, y, larg, hh);
      for (let k = 0; k < 2; k++) { const vx = px + 1 + r() * (larg - 2); ligne(c, vx, y + r() * hh * .3, vx + (r() - .5), y + hh * (.6 + r() * .4), 'rgba(20,10,4,.25)', .4); }
      ligne(c, px, y, px, y + hh, 'rgba(15,8,3,.7)', .8);
      if (r() < .5) { ell(c, px + larg / 2, y + hh * .18, .5, .5, '#2a2520'); ell(c, px + larg / 2, y + hh * .82, .5, .5, '#2a2520'); }
    }
    c.restore(); c.beginPath(); c.rect(x, y, w, hh); volume(c, x, y, w, hh);
  }
  // mur de pierres : rangées de pierres irrégulières, mortier sombre, arête éclairée
  function pierres(c, x, y, w, hh, base, taille = 6) {
    c.save(); c.beginPath(); c.rect(x, y, w, hh); c.clip();
    c.fillStyle = '#26221d'; c.fillRect(x, y, w, hh);
    for (let py = y, rang = 0; py < y + hh; py += taille * .8, rang++) {
      for (let px = x - (rang % 2) * taille * .6; px < x + w; px += taille * (1 + r() * .5)) {
        const pw = taille * (.9 + r() * .5), ph = taille * .7, f = .75 + r() * .4;
        c.fillStyle = teinte(base, f); c.beginPath(); c.roundRect ? c.roundRect(px + .5, py + .5, pw - 1, ph - 1, 1.6) : c.rect(px + .5, py + .5, pw - 1, ph - 1); c.fill();
        ligne(c, px + 1.2, py + 1, px + pw - 1.5, py + 1, 'rgba(255,245,225,.22)', .7);
        if (r() < .25) ell(c, px + pw * .3, py + ph * .3, pw * .25, ph * .2, 'rgba(90,120,60,.45)'); // mousse
      }
    }
    c.restore(); c.beginPath(); c.rect(x, y, w, hh); volume(c, x, y, w, hh);
  }
  // toit de chaume : brins serrés qui descendent, bord épais, crête éclairée
  function chaume(c, pts, base, bas) {
    chemin(c, pts); c.fillStyle = base; c.fill();
    c.save(); chemin(c, pts); c.clip();
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    c.lineCap = 'round';
    for (let i = 0; i < (x1 - x0) * (y1 - y0) / 3; i++) {
      const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), l = 3 + r() * 4;
      ligne(c, x, y, x + (x - (x0 + x1) / 2) * .03, y + l, r() < .5 ? 'rgba(30,20,8,.35)' : 'rgba(240,215,150,.28)', .7);
    }
    for (let y = y0 + 6; y < y1; y += 6) ligne(c, x0, y + r() * 2, x1, y + r() * 2, 'rgba(20,12,4,.18)', 1.2); // rangs de bottes
    const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(255,236,190,.22)'); g.addColorStop(.5, 'rgba(255,236,190,0)'); g.addColorStop(1, 'rgba(10,5,0,.35)');
    c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    c.restore();
    if (bas) { c.lineCap = 'round'; for (let x = bas[0]; x < bas[1]; x += 1.6) ligne(c, x, bas[2] - 1, x + (r() - .5), bas[2] + 1.5 + r() * 2.5, r() < .5 ? teinte(base, .6) : teinte(base, 1.1), .9); } // franges du bord
  }
  // toit de bardeaux : petites planchettes en rangs décalés
  function bardeaux(c, pts, base, taille = 5) {
    chemin(c, pts); c.fillStyle = teinte(base, .6); c.fill();
    c.save(); chemin(c, pts); c.clip();
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    for (let y = y0, rang = 0; y < y1; y += taille * .7, rang++)
      for (let x = x0 - (rang % 2) * taille / 2; x < x1; x += taille) {
        c.fillStyle = teinte(base, .8 + r() * .35); c.beginPath(); c.moveTo(x + .4, y); c.lineTo(x + taille - .4, y); c.lineTo(x + taille - .4, y + taille * .8); c.quadraticCurveTo(x + taille / 2, y + taille * 1.05, x + .4, y + taille * .8); c.closePath(); c.fill();
        ligne(c, x + .6, y + taille * .82, x + taille - .6, y + taille * .82, 'rgba(10,5,0,.4)', .6);
      }
    const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(255,236,200,.2)'); g.addColorStop(.5, 'rgba(255,236,200,0)'); g.addColorStop(1, 'rgba(10,5,0,.38)');
    c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.restore();
  }
  // pieu (rondin taillé en pointe) : cylindre éclairé à gauche, écorce, pointe claire
  function pieu(c, x, bas, haut, rayon, base = '#6b4a2e') {
    const g = c.createLinearGradient(x - rayon, 0, x + rayon, 0);
    g.addColorStop(0, teinte(base, 1.25)); g.addColorStop(.35, base); g.addColorStop(1, teinte(base, .45));
    c.fillStyle = g; c.beginPath(); c.moveTo(x - rayon, bas); c.lineTo(x - rayon, haut + rayon * 1.6); c.lineTo(x, haut); c.lineTo(x + rayon, haut + rayon * 1.6); c.lineTo(x + rayon, bas); c.closePath(); c.fill();
    c.fillStyle = 'rgba(225,195,140,.55)'; c.beginPath(); c.moveTo(x - rayon * .55, haut + rayon * .9); c.lineTo(x, haut); c.lineTo(x + rayon * .3, haut + rayon * .6); c.closePath(); c.fill(); // bois frais de la taille
    for (let k = 0; k < 3; k++) { const y = haut + rayon * 2 + r() * (bas - haut - rayon * 2); ligne(c, x - rayon * .8, y, x + rayon * .5, y + 1, 'rgba(20,10,4,.35)', .6); }
  }
  // bannière du clan : hampe, tissu avec plis et bas déchiré, griffe brodée
  function banniere(c, camp, x, y, haut, coul, fonce) {
    ligne(c, x, y, x, y - haut, '#2c2016', 2.4); ligne(c, x - .6, y, x - .6, y - haut, 'rgba(255,230,190,.25)', .6);
    ell(c, x, y - haut - 1.5, 1.8, 1.8, '#b89a5a');
    const w = haut * .42, t = y - haut + 3, b = t + haut * .62;
    c.beginPath(); c.moveTo(x, t); c.lineTo(x + w, t); c.lineTo(x + w, b); c.lineTo(x + w * .78, b - 3); c.lineTo(x + w * .6, b + 1); c.lineTo(x + w * .4, b - 4); c.lineTo(x + w * .2, b); c.lineTo(x, b - 2); c.closePath();
    c.fillStyle = coul; c.fill();
    const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, 'rgba(0,0,0,.3)'); g.addColorStop(.3, 'rgba(255,255,255,.12)'); g.addColorStop(.6, 'rgba(0,0,0,.2)'); g.addColorStop(1, 'rgba(255,255,255,.08)');
    c.fillStyle = g; c.fill();
    ligne(c, x - 1, t, x + w + 1, t, '#2c2016', 1.8);
    c.strokeStyle = 'rgba(235,225,200,.8)'; c.lineWidth = 1.1; c.lineCap = 'round'; // trois griffures
    for (let k = 0; k < 3; k++) { const kx = x + w * (.3 + k * .18); c.beginPath(); c.moveTo(kx, t + haut * .12); c.quadraticCurveTo(kx - 1.5, t + haut * .28, kx - 3, t + haut * .42); c.stroke(); }
  }
  function bouclier(c, x, y, rr, coul) {
    ell(c, x + .8, y + 1, rr, rr, 'rgba(0,0,0,.35)');
    ell(c, x, y, rr, rr, '#5a3e26');
    c.save(); c.beginPath(); c.arc(x, y, rr * .9, 0, Math.PI * 2); c.clip();
    c.fillStyle = coul; c.beginPath(); c.moveTo(x, y); c.arc(x, y, rr, -Math.PI / 2, 0); c.closePath(); c.fill(); c.beginPath(); c.moveTo(x, y); c.arc(x, y, rr, Math.PI / 2, Math.PI); c.closePath(); c.fill();
    for (let k = -2; k <= 2; k++) ligne(c, x + k * rr * .4, y - rr, x + k * rr * .4, y + rr, 'rgba(0,0,0,.25)', .5);
    c.restore();
    c.strokeStyle = '#8a8478'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, rr * .95, 0, Math.PI * 2); c.stroke();
    ell(c, x, y, rr * .28, rr * .28, '#9a958a'); ell(c, x - rr * .08, y - rr * .08, rr * .1, rr * .1, '#e0dccf');
  }
  function fenetre(c, x, y, w, hh) { // fenêtre éclairée de l'intérieur, croisillon de bois
    c.fillStyle = '#1a120b'; c.fillRect(x - 1, y - 1, w + 2, hh + 2);
    const g = c.createLinearGradient(x, y, x, y + hh); g.addColorStop(0, '#f0b860'); g.addColorStop(1, '#b8682a'); c.fillStyle = g; c.fillRect(x, y, w, hh);
    ligne(c, x + w / 2, y, x + w / 2, y + hh, '#2a1c10', 1); ligne(c, x, y + hh / 2, x + w, y + hh / 2, '#2a1c10', 1);
  }
  function porte(c, x, y, w, hh, ouverte = false) { // porte en planches avec ferrures, haut arrondi
    c.beginPath(); c.moveTo(x, y + hh); c.lineTo(x, y + w / 2); c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y + hh); c.closePath();
    c.fillStyle = '#0f0a06'; c.fill();
    if (ouverte) { c.save(); c.clip(); const g = c.createRadialGradient(x + w / 2, y + hh, 0, x + w / 2, y + hh, hh); g.addColorStop(0, 'rgba(240,160,70,.55)'); g.addColorStop(1, 'rgba(240,160,70,0)'); c.fillStyle = g; c.fillRect(x, y, w, hh); c.restore(); return; }
    c.save(); c.clip(); planches(c, x, y, w, hh, '#5a3c24', w / 4); c.restore();
    for (const fy of [y + hh * .3, y + hh * .75]) { ligne(c, x + .5, fy, x + w - .5, fy, '#2a2622', 1.6); ell(c, x + w * .2, fy, .7, .7, '#9a948a'); ell(c, x + w * .8, fy, .7, .7, '#9a948a'); }
    ell(c, x + w * .75, y + hh * .55, 1, 1, '#b8a070');
  }
  function sol(c, h, large = 1) { // ombre de contact, terre battue, touffes d'herbe au pied
    const g = c.createRadialGradient(0, h * .72, h * .2, 0, h * .72, h * 1.15 * large);
    g.addColorStop(0, 'rgba(70,55,35,.55)'); g.addColorStop(.7, 'rgba(70,55,35,.25)'); g.addColorStop(1, 'rgba(70,55,35,0)');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, h * .72, h * 1.15 * large, h * .38, 0, 0, Math.PI * 2); c.fill();
    ell(c, h * .08, h * .72, h * .95 * large, h * .22, 'rgba(0,0,0,.28)');
  }
  function touffes(c, h, n = 9, large = 1) {
    c.lineCap = 'round';
    for (let i = 0; i < n; i++) { const x = (r() - .5) * h * 1.9 * large, y = h * (.66 + r() * .12); for (let k = -1; k <= 1; k++) ligne(c, x + k * 1.2, y, x + k * 2.2 + (r() - .5), y - 3 - r() * 3, r() < .5 ? '#4a5a2c' : '#6a7a3c', .9); }
  }
  function ronces(c, h, coul) { // clan des Ronces : tiges épineuses qui grimpent
    c.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      let x = (k % 2 ? 1 : -1) * h * (.5 + r() * .45), y = h * .7; c.strokeStyle = '#2a1a12'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x, y); // sur les côtés : portes et fenêtres restent visibles
      const pts = []; for (let i = 0; i < 5; i++) { x += (r() - .5) * h * .2; y -= h * (.08 + r() * .08); pts.push([x, y]); c.lineTo(x, y); }
      c.stroke();
      for (const [px, py] of pts) { ligne(c, px, py, px + (r() < .5 ? -2.5 : 2.5), py - 1.5, '#1a100a', .9); if (r() < .4) ell(c, px + 1.5, py + 1, 1.3, 1.3, coul); }
    }
  }

  // ------------------------------------------------------------------ BÂTIMENTS
  function bastion(c, h, coul, fonce) {
    sol(c, h, 1.3);
    // grand socle de pierre : la muraille du bastion, plus large que haute
    pierres(c, -h * 1.0, -h * .02, h * 2.0, h * .4, '#77726a', 8);
    // deux tours de pierre sur les côtés, toit pointu de bardeaux
    for (const s of [-1, 1]) {
      const x = s * h * .72;
      pierres(c, x - h * .2, -h * .78, h * .4, h * 1.0, '#7d786f', 6);
      ligne(c, x - h * .2, -h * .45, x + h * .2, -h * .45, '#2a1c10', 1.6);
      fenetre(c, x - h * .05, -h * .66, h * .1, h * .15);
      bardeaux(c, [[x - h * .28, -h * .78], [x - h * .02, -h * 1.3], [x + h * .02, -h * 1.3], [x + h * .28, -h * .78]], '#4a3828', 5);
      ligne(c, x - h * .28, -h * .78, x + h * .28, -h * .78, '#1c1410', 2);
      ligne(c, x, -h * 1.3, x, -h * 1.5, '#2a1c10', 1.5);
    }
    // grand donjon central de bois sur socle de pierre, deux étages, toit haut
    pierres(c, -h * .46, -h * .08, h * .92, h * .34, '#77726a', 6);
    planches(c, -h * .44, -h * .62, h * .88, h * .56, '#6a4a30', 5.5);
    ligne(c, -h * .46, -h * .36, h * .46, -h * .36, '#2a1c10', 2.4); // poutre d'étage
    planches(c, -h * .36, -h * 1.0, h * .72, h * .4, '#5f4128', 5.5); // étage supérieur, un peu en retrait
    fenetre(c, -h * .08, -h * .93, h * .16, h * .18);
    fenetre(c, -h * .32, -h * .52, h * .12, h * .14); fenetre(c, h * .2, -h * .52, h * .12, h * .14);
    bardeaux(c, [[-h * .5, -h * .98], [-h * .16, -h * 1.5], [h * .16, -h * 1.5], [h * .5, -h * .98]], '#4a3828', 5.5);
    ligne(c, -h * .5, -h * .98, h * .5, -h * .98, '#1c1410', 2.4);
    ligne(c, -h * .16, -h * 1.5, h * .16, -h * 1.5, '#1c1410', 2.8);
    for (const s of [-1, 1]) { ligne(c, s * h * .16, -h * 1.5, s * h * .3, -h * 1.7, '#5a3c24', 3); ligne(c, s * h * .3, -h * 1.7, s * h * .25, -h * 1.77, '#d8c8a0', 1.8); } // bois de cerf sculptés
    banniere(c, 'x', 0, -h * 1.5, h * .3, coul, fonce); // grand étendard au sommet
    // palissade de pieux devant, avec la grande porte
    for (let x = -h * 1.08, i = 0; x <= h * 1.09; x += h * .13, i++) if (Math.abs(x) > h * .24) pieu(c, x, h * .78, h * (.1 - r() * .1) + Math.abs(x) * .04, h * .07);
    ligne(c, -h * 1.1, h * .36, -h * .24, h * .36, '#3a2818', 2.4); ligne(c, h * .24, h * .36, h * 1.1, h * .36, '#3a2818', 2.4);
    pierres(c, -h * .34, -h * .02, h * .1, h * .8, '#6a655e', 4.5); pierres(c, h * .24, -h * .02, h * .1, h * .8, '#6a655e', 4.5);
    porte(c, -h * .24, h * .04, h * .48, h * .74);
    ligne(c, -h * .36, -h * .04, h * .36, -h * .04, '#2a1c10', 3.4);
    banniere(c, 'x', h * .95, h * .1, h * .9, coul, fonce);
    banniere(c, 'x', -h * .97, h * .05, h * .8, coul, fonce);
  }
  function terrier(c, h, coul, fonce) {
    sol(c, h);
    // butte d'herbe et de terre
    c.beginPath(); c.ellipse(0, h * .66, h * .98, h * .95, 0, Math.PI, 0); c.closePath();
    let g = c.createRadialGradient(-h * .35, -h * .1, h * .1, 0, h * .3, h * 1.1); g.addColorStop(0, '#6f7f42'); g.addColorStop(.6, '#4f5e30'); g.addColorStop(1, '#2f3a1e');
    c.fillStyle = g; c.fill();
    c.save(); c.clip(); c.lineCap = 'round';
    for (let i = 0; i < 260; i++) { const x = (r() - .5) * h * 2, y = -h * .3 + r() * h; ligne(c, x, y, x + (r() - .5) * 1.5, y - 2 - r() * 2.5, r() < .5 ? 'rgba(25,35,12,.4)' : 'rgba(190,200,120,.28)', .7); }
    for (let i = 0; i < 6; i++) { const x = (r() - .5) * h * 1.4, y = h * (.1 + r() * .45); ell(c, x, y, h * .06, h * .04, '#6a5a48'); ell(c, x - .6, y - .6, h * .03, h * .018, 'rgba(255,240,220,.25)'); } // cailloux
    c.restore();
    // racines qui sortent de la butte
    for (const s of [-1, 1]) { c.strokeStyle = '#3e2c1c'; c.lineWidth = 2; c.beginPath(); c.moveTo(s * h * .5, h * .2); c.quadraticCurveTo(s * h * .75, h * .4, s * h * .85, h * .66); c.stroke(); }
    // entrée ronde encadrée de pierres
    for (let a = Math.PI; a <= Math.PI * 2.001; a += Math.PI / 7) { const x = Math.cos(a) * h * .4, y = h * .45 + Math.sin(a) * h * .4; ell(c, x, y, h * .09, h * .07, teinte('#807a70', .8 + r() * .3), a); ell(c, x - 1, y - 1, h * .04, h * .025, 'rgba(255,245,225,.25)'); }
    c.beginPath(); c.ellipse(0, h * .45, h * .32, h * .32, 0, Math.PI, 0); c.lineTo(h * .32, h * .7); c.lineTo(-h * .32, h * .7); c.closePath(); c.fillStyle = '#120c07'; c.fill();
    c.save(); c.clip(); g = c.createRadialGradient(0, h * .6, 0, 0, h * .6, h * .4); g.addColorStop(0, 'rgba(240,160,70,.5)'); g.addColorStop(1, 'rgba(240,160,70,0)'); c.fillStyle = g; c.fillRect(-h * .4, 0, h * .8, h * .8); c.restore();
    // petite porte ronde entrouverte
    c.save(); c.translate(h * .18, h * .45); c.scale(.45, 1); c.beginPath(); c.ellipse(0, 0, h * .32, h * .32, 0, Math.PI, 0); c.lineTo(h * .32, h * .25); c.lineTo(-h * .32, h * .25); c.closePath(); c.clip(); planches(c, -h * .32, -h * .32, h * .64, h * .57, '#6a4a2c', 3.5); c.restore();
    // cheminée de terre cuite et petit tas de bûches
    c.fillStyle = '#7a5a42'; c.fillRect(h * .35, -h * .55, h * .14, h * .3); c.fillStyle = '#5a4030'; c.fillRect(h * .33, -h * .58, h * .18, h * .06);
    for (let k = 0; k < 3; k++) { const x = -h * .7 + k * h * .12, y = h * .62 - (k === 1 ? h * .08 : 0); ell(c, x, y, h * .07, h * .06, '#6a4a2c'); ell(c, x, y, h * .045, h * .04, '#c8a46a'); }
    for (let k = 0; k < 3; k++) { const x = h * (.45 + k * .1), y = h * (.62 - k * .02); ligne(c, x, y, x, y - 4, '#e8dcc4', 1.2); ell(c, x, y - 4.5, 2.2, 1.4, k ? '#b8442e' : '#c8a46a'); } // champignons
    touffes(c, h, 8);
    banniere(c, 'x', -h * .55, h * .05, h * .85, coul, fonce);
  }
  function camp(c, h, coul, fonce) {
    sol(c, h, 1.05);
    pierres(c, -h * .86, h * .38, h * 1.72, h * .34, '#77726a', 5.5);
    planches(c, -h * .84, -h * .25, h * 1.68, h * .64, '#6a4a30', 6);
    for (const x of [-h * .84, -h * .3, h * .3, h * .8]) { c.fillStyle = '#3a2818'; c.fillRect(x, -h * .25, h * .05, h * .64); } // poteaux
    // grand toit de chaume
    chaume(c, [[-h * 1.02, -h * .18], [-h * .72, -h * .88], [h * .72, -h * .88], [h * 1.02, -h * .18]], '#8a7448', [-h * 1.02, h * 1.02, -h * .18]);
    ligne(c, -h * .74, -h * .88, h * .74, -h * .88, '#4a3a22', 3);
    for (const s of [-1, 1]) { ligne(c, s * h * .72, -h * .88, s * h * .92, -h * 1.1, '#5a3c24', 2.6); ligne(c, s * h * .72, -h * .88, s * h * .52, -h * 1.1, '#5a3c24', 2.6); ell(c, s * h * .92, -h * 1.1, 1.6, 1.6, '#d8c8a0'); ell(c, s * h * .52, -h * 1.1, 1.6, 1.6, '#d8c8a0'); } // pignons croisés sculptés
    porte(c, -h * .13, h * .02, h * .26, h * .7, true);
    ligne(c, -h * .16, h * .02, h * .16, h * .02, '#2a1c10', 2.5);
    bouclier(c, -h * .55, h * .08, h * .13, coul); bouclier(c, h * .55, h * .08, h * .13, coul);
    fenetre(c, -h * .5, -h * .2, h * .12, h * .1); fenetre(c, h * .38, -h * .2, h * .12, h * .1);
    // râtelier de lances
    for (let k = 0; k < 3; k++) { const x = h * (.88 + k * .07); ligne(c, x, h * .7, x - h * .05, -h * .05, '#5a4028', 1.3); c.fillStyle = '#b0aa9e'; chemin(c, [[x - h * .05, -h * .05], [x - h * .07, -h * .15], [x - h * .03, -h * .06]]); c.fill(); }
    ligne(c, h * .84, h * .35, h * 1.06, h * .35, '#3a2818', 2);
    touffes(c, h, 10, 1.05);
    banniere(c, 'x', -h * 1.0, h * .62, h * .95, coul, fonce);
  }
  function tour(c, h, coul, fonce) {
    sol(c, h, .8);
    // pieds en rondins et croisillons
    for (const s of [-1, 1]) { pieu(c, s * h * .36, h * .72, -h * .6, h * .07, '#5e4028'); }
    pieu(c, -h * .08, h * .6, -h * .6, h * .055, '#4a3220'); pieu(c, h * .12, h * .6, -h * .6, h * .055, '#4a3220');
    for (const [y1, y2] of [[h * .6, -h * .05], [-h * .05, h * .6]]) ligne(c, -h * .34, y1, h * .34, y2, '#3e2a18', 2);
    ligne(c, -h * .38, h * .27, h * .38, h * .27, '#3e2a18', 2);
    // échelle
    for (const x of [-h * .2, -h * .06]) ligne(c, x, h * .72, x + h * .04, -h * .45, '#7a5a38', 1.2);
    for (let y = h * .65; y > -h * .4; y -= h * .12) ligne(c, -h * .2, y, -h * .04, y, '#7a5a38', 1);
    // plate-forme et garde-corps
    planches(c, -h * .62, -h * .66, h * 1.24, h * .2, '#6a4a30', 4);
    c.fillStyle = coul; c.fillRect(-h * .62, -h * .52, h * 1.24, h * .06);
    for (let x = -h * .58; x <= h * .58; x += h * .16) ligne(c, x, -h * .66, x, -h * .95, '#4a3220', 1.6);
    ligne(c, -h * .62, -h * .92, h * .62, -h * .92, '#4a3220', 2);
    // guetteur (lanterne) et toit
    ell(c, 0, -h * .8, h * .1, h * .1, 'rgba(240,170,70,.35)'); ell(c, 0, -h * .8, h * .045, h * .055, '#f4c060');
    bardeaux(c, [[-h * .78, -h * .98], [0, -h * 1.5], [h * .78, -h * .98]], '#4a3828', 4.5);
    ligne(c, -h * .78, -h * .98, h * .78, -h * .98, '#1c1410', 1.6);
    banniere(c, 'x', h * .05, -h * 1.46, h * .45, coul, fonce);
  }
  function antre(c, h, coul, fonce) {
    sol(c, h, 1.05);
    // gros rochers moussus
    const roc = (x, y, rx, ry, f) => {
      const g = c.createRadialGradient(x - rx * .35, y - ry * .4, rx * .1, x, y, Math.max(rx, ry));
      g.addColorStop(0, teinte('#8a857c', f * 1.15)); g.addColorStop(.6, teinte('#6a665e', f)); g.addColorStop(1, teinte('#3a3732', f));
      c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
      c.save(); c.clip(); for (let i = 0; i < 5; i++) ell(c, x - rx * .3 + r() * rx * .6, y - ry * (.55 + r() * .3), rx * (.2 + r() * .2), ry * .14, 'rgba(96,124,58,.55)'); c.restore(); // mousse sur le dessus
      ligne(c, x - rx * .2, y - ry * .1, x + rx * .05, y + ry * .3, 'rgba(20,16,12,.4)', 1);
    };
    roc(0, -h * .2, h * .72, h * .62, 1); roc(-h * .55, h * .15, h * .5, h * .48, .9); roc(h * .55, h * .18, h * .48, h * .46, .85); roc(-h * .2, -h * .55, h * .3, h * .22, 1.05);
    // gueule de la caverne, yeux qui luisent
    c.beginPath(); c.moveTo(-h * .4, h * .7); c.lineTo(-h * .4, h * .2); c.quadraticCurveTo(0, -h * .32, h * .4, h * .2); c.lineTo(h * .4, h * .7); c.closePath();
    let g = c.createLinearGradient(0, -h * .1, 0, h * .7); g.addColorStop(0, '#050403'); g.addColorStop(1, '#1a120c'); c.fillStyle = g; c.fill();
    ell(c, -h * .09, h * .3, h * .05, h * .03, 'rgba(230,140,40,.35)'); ell(c, h * .09, h * .3, h * .05, h * .03, 'rgba(230,140,40,.35)');
    ell(c, -h * .09, h * .3, h * .02, h * .018, '#f0a040'); ell(c, h * .09, h * .3, h * .02, h * .018, '#f0a040');
    // griffures sur la pierre, os
    for (let k = 0; k < 3; k++) ligne(c, h * (.5 + k * .06), -h * .05, h * (.42 + k * .06), h * .2, 'rgba(230,220,200,.45)', 1.1);
    for (const [x, y, a] of [[-h * .55, h * .66, .3], [h * .3, h * .68, -.4]]) { c.save(); c.translate(x, y); c.rotate(a); ligne(c, -h * .1, 0, h * .1, 0, '#e4dccb', 2); for (const s of [-1, 1]) { ell(c, s * h * .1, -1, 1.6, 1.6, '#e4dccb'); ell(c, s * h * .1, 1, 1.6, 1.6, '#e4dccb'); } c.restore(); }
    // totem
    pieu(c, h * .88, h * .72, -h * .55, h * .07, '#5e4028');
    for (const y of [-h * .3, 0]) { ell(c, h * .88, y, h * .09, h * .07, '#4a3220'); ell(c, h * .86, y - 1, 1.2, 1.2, '#f0c060'); ell(c, h * .91, y - 1, 1.2, 1.2, '#f0c060'); }
    touffes(c, h, 8, 1.05);
    banniere(c, 'x', -h * .95, h * .62, h * .9, coul, fonce);
  }
  function forge(c, h, coul, fonce) {
    sol(c, h, 1.05);
    pierres(c, -h * .8, -h * .22, h * 1.6, h * .94, '#7a756c', 6);
    // toit de bardeaux et cheminée de pierre
    bardeaux(c, [[-h * .95, -h * .16], [-h * .6, -h * .74], [h * .6, -h * .74], [h * .95, -h * .16]], '#4a3a2c', 5);
    ligne(c, -h * .6, -h * .74, h * .6, -h * .74, '#1c1410', 2.5);
    pierres(c, h * .32, -h * 1.12, h * .3, h * .55, '#6e6a62', 4.5);
    c.fillStyle = '#2e2a26'; c.fillRect(h * .29, -h * 1.17, h * .36, h * .07);
    ell(c, h * .47, -h * 1.15, h * .1, h * .03, 'rgba(240,120,40,.6)');
    // foyer ouvert qui rougeoie
    c.fillStyle = '#100b08'; c.beginPath(); c.moveTo(-h * .62, h * .7); c.lineTo(-h * .62, h * .18); c.quadraticCurveTo(-h * .37, -h * .02, -h * .12, h * .18); c.lineTo(-h * .12, h * .7); c.closePath(); c.fill();
    c.save(); c.clip(); let g = c.createRadialGradient(-h * .37, h * .6, 0, -h * .37, h * .6, h * .45); g.addColorStop(0, 'rgba(255,170,60,.9)'); g.addColorStop(.4, 'rgba(220,80,30,.5)'); g.addColorStop(1, 'rgba(120,30,10,0)'); c.fillStyle = g; c.fillRect(-h * .7, 0, h * .7, h * .8); c.restore();
    for (let k = 0; k < 6; k++) ell(c, -h * .5 + r() * h * .26, h * (.6 + r() * .08), h * .03, h * .02, r() < .5 ? '#ffd080' : '#f08030');
    // enclume sur billot, tonneau, épées
    c.fillStyle = '#5a3c24'; c.fillRect(h * .2, h * .5, h * .2, h * .2);
    c.fillStyle = '#3a3a3e'; chemin(c, [[h * .08, h * .38], [h * .5, h * .38], [h * .62, h * .42], [h * .5, h * .47], [h * .38, h * .47], [h * .36, h * .52], [h * .24, h * .52], [h * .22, h * .47], [h * .12, h * .46]]); c.fill();
    ligne(c, h * .1, h * .39, h * .5, h * .39, '#b8b4aa', 1.1);
    const gb = c.createLinearGradient(h * .58, 0, h * .82, 0); gb.addColorStop(0, '#7a5434'); gb.addColorStop(1, '#3a2414'); c.fillStyle = gb; c.fillRect(h * .6, h * .32, h * .22, h * .38);
    for (const y of [h * .38, h * .62]) ligne(c, h * .6, y, h * .82, y, '#2a2622', 1.6);
    for (let k = 0; k < 2; k++) { const x = -h * .02 + k * h * .08; ligne(c, x, h * .68, x, h * .1, '#c8c4ba', 1.4); ligne(c, x - 2.5, h * .2, x + 2.5, h * .2, '#5a4028', 1.6); }
    c.fillStyle = coul; c.fillRect(-h * .8, -h * .22, h * 1.6, h * .07);
    touffes(c, h, 7, 1.05);
    banniere(c, 'x', -h * .9, h * .6, h * .85, coul, fonce);
  }
  const DESSINS = { qg: bastion, habitat: terrier, caserne: camp, tour, usine: antre, forge };
  // Points de feu animés par le jeu (torches, foyer, lanterne), en fractions de h
  const FEUX = { qg: [[-.38, .25], [.38, .25]], habitat: [[0, .62, 'foyer']], caserne: [[-.2, .1], [.2, .1]], tour: [[0, -.8, 'lanterne']], usine: [[-.5, .55], [.5, .58]], forge: [[-.37, .6, 'foyer']] };
  function dessiner(c, type, camp, h, coul, fonce) {
    semer(({ qg: 3, habitat: 5, caserne: 7, tour: 11, usine: 13, forge: 17 })[type] || 1);
    c.save(); c.lineJoin = 'round'; DESSINS[type](c, h, coul, fonce);
    if (camp === 'rouge') ronces(c, h, coul);
    c.restore();
  }
  return { dessiner, FEUX };
})();

const IMAGES_BAT = {};
function dessinerBatimentForme(c, type, camp, h) {
  if (!CONFIG.apparence.batimentsDetailles) return dessinerBatimentAncien(c, type, camp, h);
  const cle = `${type}|${camp}|${equipe(camp)}|${h}`;
  let im = IMAGES_BAT[cle];
  if (!im) { // dessiné une seule fois, en haute résolution
    const res = 2.5, x0 = -h * 1.45, y0 = -h * 1.95, w = h * 2.9, hh = h * 2.9, t = document.createElement('canvas');
    t.width = Math.ceil(w * res); t.height = Math.ceil(hh * res);
    const g = t.getContext('2d'); g.scale(res, res); g.translate(-x0, -y0);
    BATIMENTS.dessiner(g, type, camp, h, equipe(camp), equipeFonce(camp));
    im = IMAGES_BAT[cle] = { t, x0, y0, w, hh };
  }
  c.drawImage(im.t, im.x0, im.y0, im.w, im.hh);
}
function feuxBatiment(b, h) { // torches, foyers et lanternes qui vacillent (quelques ronds seulement)
  if (!CONFIG.apparence.batimentsDetailles) return;
  for (const [fx, fy, sorte] of BATIMENTS.FEUX[b.type] || []) {
    const x = fx * h, y = fy * h, v = 1 + Math.sin(etat.temps * 13 + b.id + fx * 7) * .12 + Math.sin(etat.temps * 23 + fy) * .08;
    if (sorte === 'foyer') { ctx.globalAlpha = .22 * v; rond(ctx, x, y, h * .3 * v, '#f08a30'); ctx.globalAlpha = 1; continue; }
    if (sorte === 'lanterne') { ctx.globalAlpha = .25 * v; rond(ctx, x, y, h * .22 * v, '#f0b050'); ctx.globalAlpha = 1; continue; }
    trait(ctx, x, y + 9, x, y + 1, '#3a2a1e', 2);
    ctx.globalAlpha = .3 * v; rond(ctx, x, y - 1, 7 * v, '#e0802a'); ctx.globalAlpha = 1;
    ovale(ctx, x, y - 1.5 * v, 2.4, 3.6 * v, '#f0a040'); ovale(ctx, x, y - 1, 1.2, 1.8 * v, '#ffe0a0');
  }
}
function dessinerBatimentAncien(c, type, camp, h) {
  ovale(c, 2, h * .72, h * 1.02, h * .3, 'rgba(0,0,0,.35)');
  if (type === 'qg') { // Bastion
    c.fillStyle = '#4a3a2c'; c.fillRect(-h * .45, -h * .78, h * .9, h * .8);
    poly(c, [[-h * .58, -h * .74], [0, -h * 1.1], [h * .58, -h * .74]], '#2a231d');
    trait(c, -h * .58, -h * .74, h * .58, -h * .74, '#1c1814', 2);
    c.fillStyle = '#d89a48'; c.fillRect(-h * .1, -h * .55, h * .2, h * .14);
    rondins(c, -h, h, -h * .05, h * .72, h * .18);
    trait(c, -h, h * .2, h, h * .2, '#3a2a1e', 2.5);
    c.fillStyle = '#1c140e'; c.fillRect(-h * .2, h * .22, h * .4, h * .5);
    trait(c, -h * .2, h * .4, h * .2, h * .4, '#5a4a3a', 1.5);
    torche(c, -h * .32, h * .3); torche(c, h * .32, h * .3);
    etendard(c, camp, h * .55, -h * .3, h * .95);
  } else if (type === 'habitat') { // Terrier
    c.beginPath(); c.ellipse(0, h * .6, h * .98, h * .95, 0, Math.PI, 0); c.closePath(); c.fillStyle = '#4f4232'; c.fill();
    c.beginPath(); c.ellipse(-h * .1, h * .1, h * .7, h * .45, 0, Math.PI, 0); c.closePath(); c.fillStyle = '#46512f'; c.fill();
    c.fillStyle = '#3a2a1e'; c.fillRect(-h * .42, h * .05, h * .84, h * .12); c.fillRect(-h * .42, h * .05, h * .12, h * .6); c.fillRect(h * .3, h * .05, h * .12, h * .6);
    c.fillStyle = '#0f0b08'; c.fillRect(-h * .3, h * .17, h * .6, h * .48);
    etendard(c, camp, h * .6, h * .1, h * .8);
  } else if (type === 'caserne') { // Camp (longue maison)
    c.fillStyle = '#4f3a29'; c.fillRect(-h * .85, -h * .2, h * 1.7, h * .9);
    for (let x = -h * .85; x < h * .85; x += h * .17) trait(c, x, -h * .2, x, h * .7, '#3e2d20', 1.2);
    poly(c, [[-h, -h * .15], [-h * .72, -h * .8], [h * .72, -h * .8], [h, -h * .15]], '#2f2822');
    trait(c, -h * .72, -h * .8, h * .72, -h * .8, '#1c1814', 2.5);
    for (const s of [-1, 1]) { trait(c, s * h * .72, -h * .8, s * h * .9, -h, '#4f3a29', 2.5); trait(c, s * h * .72, -h * .8, s * h * .54, -h, '#4f3a29', 2.5); }
    for (const x of [-h * .5, h * .5]) { rond(c, x, h * .2, h * .15, equipe(camp)); c.strokeStyle = '#2a1f16'; c.lineWidth = 1.5; c.stroke(); rond(c, x, h * .2, h * .05, ACIER_CLAIR); }
    c.fillStyle = '#140f0b'; c.fillRect(-h * .14, h * .25, h * .28, h * .45);
  } else if (type === 'tour') { // Tour de guet
    trait(c, -h * .4, h * .72, -h * .26, -h * .55, '#4f3a29', 4); trait(c, h * .4, h * .72, h * .26, -h * .55, '#4f3a29', 4);
    trait(c, -h * .36, h * .45, h * .3, -h * .25, '#3e2d20', 2); trait(c, h * .36, h * .45, -h * .3, -h * .25, '#3e2d20', 2);
    c.fillStyle = '#5a4330'; c.fillRect(-h * .55, -h * .62, h * 1.1, h * .18);
    trait(c, -h * .48, -h * .62, -h * .48, -h * 1.05, '#3e2d20', 2); trait(c, h * .48, -h * .62, h * .48, -h * 1.05, '#3e2d20', 2);
    ovale(c, 0, -h * .8, h * .2, h * .22, '#3d342a');
    rond(c, -h * .08, -h * .86, h * .055, '#e0b040'); rond(c, h * .08, -h * .86, h * .055, '#e0b040');
    poly(c, [[-h * .7, -h * 1.02], [0, -h * 1.45], [h * .7, -h * 1.02]], '#2a231d');
    c.fillStyle = equipe(camp); c.fillRect(-h * .55, -h * .46, h * 1.1, h * .1);
  } else if (type === 'usine') { // Antre
    ovale(c, 0, h * .62, h * .95, h * .2, '#3a3733');
    rond(c, -h * .45, h * .15, h * .5, '#4d4a45'); rond(c, h * .45, h * .15, h * .5, '#45423d'); rond(c, 0, -h * .2, h * .65, '#58554f');
    rond(c, -h * .2, -h * .45, h * .22, '#6a665f'); rond(c, -h * .62, -.02 * h, h * .13, '#5f5b55');
    trait(c, h * .1, -h * .6, h * .25, -h * .3, '#3a3733', 1.5); trait(c, -h * .5, h * .1, -h * .35, h * .3, '#3a3733', 1.5);
    c.beginPath(); c.moveTo(-h * .38, h * .62); c.lineTo(-h * .38, h * .25); c.arc(0, h * .25, h * .38, Math.PI, 0); c.lineTo(h * .38, h * .62); c.closePath();
    c.fillStyle = '#0b0807'; c.fill();
    rond(c, -h * .1, h * .36, h * .035, '#c07a2a'); rond(c, h * .1, h * .36, h * .035, '#c07a2a');
    torche(c, -h * .55, h * .62); torche(c, h * .55, h * .62);
    etendard(c, camp, h * .25, -h * .7, h * .55);
  } else if (type === 'forge') { // Forge : atelier de pierre, cheminée, enclume et braises
    c.fillStyle = '#4d4a45'; c.fillRect(-h * .8, -h * .25, h * 1.6, h * .95);            // murs de pierre
    for (const [x, y] of [[-.6, -.05], [-.1, .1], [.4, -.1], [-.4, .35], [.25, .4], [.6, .25]]) trait(c, x * h, y * h, x * h + h * .22, y * h, '#3a3733', 1.2);
    poly(c, [[-h * .95, -h * .2], [-h * .55, -h * .72], [h * .55, -h * .72], [h * .95, -h * .2]], '#2f2822'); // toit
    trait(c, -h * .55, -h * .72, h * .55, -h * .72, '#1c1814', 2.5);
    c.fillStyle = '#58554f'; c.fillRect(h * .35, -h * 1.05, h * .26, h * .55);         // cheminée
    c.fillStyle = '#3a3733'; c.fillRect(h * .32, -h * 1.1, h * .32, h * .08);
    c.globalAlpha *= .25; rond(c, h * .48, -h * 1.22, h * .14, '#9a948a'); rond(c, h * .58, -h * 1.42, h * .1, '#9a948a'); c.globalAlpha /= .25; // fumée légère
    c.fillStyle = '#120d0a'; c.fillRect(-h * .62, h * .1, h * .5, h * .6);                // foyer ouvert
    rond(c, -h * .37, h * .55, h * .14, '#c0602a'); rond(c, -h * .37, h * .57, h * .07, '#f0a040'); // braises
    c.fillStyle = ACIER_FONCE; c.fillRect(h * .12, h * .38, h * .42, h * .1);           // enclume
    poly(c, [[h * .54, h * .38], [h * .68, h * .4], [h * .54, h * .46]], ACIER_FONCE);
    c.fillRect(h * .25, h * .48, h * .16, h * .2); c.fillRect(h * .17, h * .66, h * .32, h * .06);
    trait(c, h * .14, h * .39, h * .5, h * .39, ACIER_CLAIR, 1);
    c.fillStyle = equipe(camp); c.fillRect(-h * .8, -h * .25, h * 1.6, h * .08);        // bandeau aux couleurs du clan
    etendard(c, camp, -h * .75, -h * .2, h * .75);
  }
}

// --- Décor ---
const MOTIFS = {};
function motifHerbe() { // brins d'herbe fins sur fond transparent (le sol peint dessous donne la couleur)
  if (MOTIFS.herbe) return MOTIFS.herbe;
  const t = document.createElement('canvas'); t.width = t.height = 384;
  const g = t.getContext('2d'); g.lineCap = 'round';
  let graine = 11; const hasard = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1100; i++) {
    const x = hasard() * 384, y = hasard() * 384, l = 2.5 + hasard() * 4, b = (hasard() - .5) * 2.5, r = hasard();
    g.strokeStyle = r < .45 ? 'rgba(18,30,10,.28)' : r < .8 ? 'rgba(60,80,30,.22)' : 'rgba(200,205,140,.2)'; g.lineWidth = .9;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + b, y - l); g.stroke();
  }
  for (let i = 0; i < 40; i++) { const x = hasard() * 384, y = hasard() * 384; g.fillStyle = hasard() < .5 ? 'rgba(80,70,55,.35)' : 'rgba(140,130,110,.3)'; g.beginPath(); g.ellipse(x, y, 1 + hasard(), .7, 0, 0, Math.PI * 2); g.fill(); }
  return (MOTIFS.herbe = t);
}
let motif = null;

let ROCHES = []; // image de chaque rocher, faite une fois par carte
function dessinerObstacle(o, i) {
  let im = ROCHES[i];
  if (!im) {
    const res = 1.5, x0 = o.x - o.r * 1.4, y0 = o.y - o.r * 1.6, w = o.r * 3, h = o.r * 3.1;
    const t = document.createElement('canvas'); t.width = Math.ceil(w * res); t.height = Math.ceil(h * res);
    const g = t.getContext('2d'); g.scale(res, res); g.translate(-x0, -y0); g.lineJoin = 'round';
    dessinerObstacleSur(g, o, i);
    im = ROCHES[i] = { t, x0, y0, w, h };
  }
  ctx.drawImage(im.t, im.x0, im.y0, im.w, im.h);
  if (estEtang(i)) eauAnimee(o, i); // seuls les reflets bougent
}
function eauAnimee(o, i) {
  for (let k = 0; k < 5; k++) { // reflets qui glissent doucement
    const ph = etat.temps * .25 + k * 1.7 + i, x = o.x + Math.cos(ph) * o.r * .45, y = o.y + Math.sin(ph * 1.3) * o.r * .3, a = .1 + .1 * Math.sin(etat.temps * 1.5 + k * 2);
    trait(ctx, x - o.r * .12, y, x + o.r * .12, y, `rgba(225,240,245,${a})`, 1.5);
  }
}
function dessinerObstacleSur(ctx, o, i) {
  const f = FORMES[i];
  const trace = (k = 1, dx = 0, dy = 0) => { ctx.beginPath(); f.forEach((p, j) => { const x = o.x + (p.x - o.x) * k + dx, y = o.y + (p.y - o.y) * k + dy; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); };
  if (estEtang(i)) { // étang : berge humide, eau plus profonde au centre, reflet du ciel, ombre de la berge, écume
    const A = ambiance(), rr = o.r, eau = hexRgb(A.eau);
    if (A.sable) { trace(1.24); ctx.fillStyle = 'rgba(176,154,110,.6)'; ctx.fill(); }
    trace(1.12); ctx.fillStyle = 'rgba(52,44,30,.55)'; ctx.fill();        // terre mouillée
    trace(1.05); ctx.fillStyle = A.sable ? '#8a7650' : A.rive; ctx.fill(); // berge
    trace(); let gr = ctx.createRadialGradient(o.x, o.y + rr * .1, rr * .1, o.x, o.y, rr);
    gr.addColorStop(0, `rgb(${eau[0] * .62 | 0},${eau[1] * .7 | 0},${eau[2] * .78 | 0})`); gr.addColorStop(.75, A.eau); gr.addColorStop(1, `rgb(${Math.min(255, eau[0] * 1.35) | 0},${Math.min(255, eau[1] * 1.3) | 0},${Math.min(255, eau[2] * 1.15) | 0})`);
    ctx.fillStyle = gr; ctx.fill();
    ctx.save(); trace(); ctx.clip();
    gr = ctx.createLinearGradient(0, o.y - rr, 0, o.y + rr); gr.addColorStop(0, 'rgba(200,225,240,.22)'); gr.addColorStop(.5, 'rgba(200,225,240,0)'); // reflet du ciel
    ctx.fillStyle = gr; ctx.fillRect(o.x - rr * 1.2, o.y - rr * 1.2, rr * 2.4, rr * 2.4);
    trace(1, rr * .04, rr * .12); ctx.strokeStyle = 'rgba(0,10,15,.32)'; ctx.lineWidth = rr * .24; ctx.stroke(); // ombre de la berge
    ovale(ctx, o.x - rr * .25, o.y - rr * .3, rr * .32, rr * .05, 'rgba(235,245,250,.22)', -.15);
    ctx.restore();
    trace(.985); ctx.strokeStyle = 'rgba(230,240,240,.16)'; ctx.lineWidth = 2.5; ctx.stroke(); trace(.97); ctx.strokeStyle = 'rgba(230,240,240,.1)'; ctx.lineWidth = 1.5; ctx.stroke(); // écume douce
    for (const a of [.4, .9, 2.4, 3.9, 4.6, 5.5]) { // touffes de joncs sur la berge
      const x = o.x + Math.cos(a) * rr * .98, y = o.y + Math.sin(a) * rr * .98;
      for (let k = -1; k <= 1; k++) trait(ctx, x + k * 3, y, x + k * 4.5, y - 13 - Math.abs(k) * -3, k ? '#4e5a30' : '#66723c', 1.4);
    }
  } else { // rocher arrondi : ombre douce, flanc sombre, dessus bombé éclairé en haut à gauche, mousse, lichen, cailloux
    const R = ambiance().roche, haut = o.r * .3, rr = o.r;
    const lisse = (k, dx, dy) => { // contour arrondi passant par les points de la forme
      ctx.beginPath(); const P = f.map(p => [o.x + (p.x - o.x) * k + dx, o.y + (p.y - o.y) * k + dy]);
      ctx.moveTo((P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2);
      for (let j = 1; j <= P.length; j++) { const a = P[j % P.length], b = P[(j + 1) % P.length]; ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
      ctx.closePath();
    };
    let gr = ctx.createRadialGradient(o.x + rr * .35, o.y + rr * .45, rr * .2, o.x + rr * .35, o.y + rr * .45, rr * 1.3); // ombre douce
    gr.addColorStop(0, 'rgba(0,0,0,.38)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(o.x + rr * .35, o.y + rr * .45, rr * 1.3, rr * .55, 0, 0, Math.PI * 2); ctx.fill();
    lisse(1.02, 0, 0); gr = ctx.createLinearGradient(o.x - rr, 0, o.x + rr, 0); gr.addColorStop(0, '#5d5952'); gr.addColorStop(1, '#2e2b27'); ctx.fillStyle = gr; ctx.fill(); // flanc
    lisse(.94, -rr * .03, -haut); // dessus bombé
    gr = ctx.createRadialGradient(o.x - rr * .35, o.y - haut - rr * .4, rr * .1, o.x, o.y - haut, rr * 1.05);
    gr.addColorStop(0, R[1]); gr.addColorStop(.55, R[0]); gr.addColorStop(1, '#45423c'); ctx.fillStyle = gr; ctx.fill();
    ctx.save(); ctx.clip();
    let g = 17 + i * 31; const h = () => (g = (g * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 5; k++) { // mousse sur le dessus, côté ombre
      const a = -2.2 + h() * 1.6, d = rr * (.35 + h() * .5), x = o.x + Math.cos(a) * d * .9 + rr * .2, y = o.y - haut + Math.sin(a) * d * .5 + rr * .15;
      const m = ctx.createRadialGradient(x, y, 0, x, y, rr * (.18 + h() * .18)); const sui = ambiance().cendres; m.addColorStop(0, sui ? 'rgba(18,14,12,.22)' : 'rgba(84,112,52,.75)'); m.addColorStop(1, sui ? 'rgba(18,14,12,0)' : 'rgba(84,112,52,0)'); // forêt brûlée : suie au lieu de mousse
      ctx.fillStyle = m; ctx.beginPath(); ctx.arc(x, y, rr * .4, 0, Math.PI * 2); ctx.fill();
    }
    for (let k = 0; k < 14; k++) { const x = o.x + (h() - .5) * rr * 1.5, y = o.y - haut + (h() - .5) * rr; rond(ctx, x, y, 1 + h() * 2.2, ambiance().cendres ? (h() < .5 ? 'rgba(170,165,155,.3)' : 'rgba(30,26,22,.35)') : h() < .5 ? 'rgba(200,190,140,.35)' : 'rgba(150,160,110,.3)'); } // lichen (cendre sur la forêt brûlée)
    ctx.strokeStyle = 'rgba(40,36,32,.55)'; ctx.lineWidth = 1.6; ctx.beginPath(); // fissures
    ctx.moveTo(o.x - rr * .1, o.y - haut - rr * .35); ctx.quadraticCurveTo(o.x + rr * .05, o.y - haut, o.x + rr * .1, o.y - haut + rr * .3); ctx.lineTo(o.x + rr * .38, o.y - haut + rr * .36); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,250,235,.22)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(o.x - rr * .08, o.y - haut - rr * .36); ctx.quadraticCurveTo(o.x + rr * .07, o.y - haut, o.x + rr * .12, o.y - haut + rr * .28); ctx.stroke();
    ctx.restore();
    lisse(.94, -rr * .03, -haut); ctx.strokeStyle = 'rgba(30,28,24,.6)'; ctx.lineWidth = 1.5; ctx.stroke();
    for (let k = 0; k < 6; k++) { // cailloux au pied
      const a = h() * Math.PI * 2, x = o.x + Math.cos(a) * rr * (1.02 + h() * .15), y = o.y + Math.sin(a) * rr * .55 + rr * .3, r2 = 2 + h() * 3.5;
      ovale(ctx, x + 1, y + 1, r2, r2 * .6, 'rgba(0,0,0,.3)'); ovale(ctx, x, y, r2, r2 * .65, R[0]); ovale(ctx, x - r2 * .3, y - r2 * .25, r2 * .45, r2 * .3, R[1]);
    }
  }
}
// Bosquet : des pins qui tombent un à un, remplacés par des souches
const PINS = [[-.6, .2], [.55, .25], [0, -.35], [-.25, .55], [.35, -.65]];
// Arbres des bosquets : images faites une fois (pins et feuillus), la cime ondule au vent par une légère inclinaison
const ARBRES = {};
function imageArbre(sorte, v) {
  const cle = sorte + v; if (ARBRES[cle]) return ARBRES[cle];
  const W = 100, H2 = 110, R = 1.3, t = document.createElement('canvas'); t.width = W * R; t.height = H2 * R;
  const c = t.getContext('2d'); c.scale(R, R); c.translate(W / 2, H2 - 12);
  const om = c.createRadialGradient(10, 3, 0, 10, 3, 22); om.addColorStop(0, 'rgba(0,0,0,.35)'); om.addColorStop(1, 'rgba(0,0,0,0)'); // ombre au sol, dans l'image
  c.fillStyle = om; c.beginPath(); c.ellipse(10, 3, 22, 8, 0, 0, Math.PI * 2); c.fill();
  let g = 5 + v * 97 + (sorte === 'pin' ? 0 : 500); const h = () => (g = (g * 16807) % 2147483647) / 2147483647;
  const o = (x, y, rx, ry, coul) => { c.fillStyle = coul; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
  c.fillStyle = '#3b2a1c'; c.fillRect(-2.6, -16, 5.2, 17); c.fillStyle = '#5a4430'; c.fillRect(-2.6, -16, 2, 17); // tronc
  if (sorte === 'pin') {
    const n = 5, haut = 62 + v * 6;
    for (let k = 0; k < n; k++) {
      const yb = -10 - k * (haut - 14) / n, l = 17 - k * 2.9 + h() * 2, yh = yb - (haut - 6) / n * 1.9;
      const pts = []; for (let a = 0; a <= 8; a++) { const t2 = a / 8, x = -l + 2 * l * t2, y = yb + Math.sin(t2 * Math.PI) * 1.5 + (a % 2 ? 2.5 : 0); pts.push([x, y]); }
      const tier = (coul, dx) => { c.fillStyle = coul; c.beginPath(); c.moveTo(dx, yh); pts.forEach(([x, y]) => c.lineTo(x + dx, y)); c.closePath(); c.fill(); };
      tier('#1d2e18', 1.5); tier(['#24381d', '#2a4221', '#304a25', '#365229', '#3d5a2d'][k], 0);
      c.fillStyle = 'rgba(170,190,110,.2)'; c.beginPath(); c.moveTo(0, yh); c.lineTo(-l, yb); c.lineTo(-l * .3, yb - 1); c.closePath(); c.fill(); // côté soleil
    }
  } else {
    const base = ['#2c4220', '#33491f', '#3a4a1c'][v % 3];
    const touffes = Array.from({ length: 9 }, () => [(h() - .5) * 30, -30 - h() * 26, 9 + h() * 7]);
    touffes.forEach(([x, y, r]) => o(x + 2, y + 2, r, r * .9, '#1a2812'));                    // ombre du feuillage
    touffes.forEach(([x, y, r]) => o(x, y, r, r * .9, base));
    touffes.forEach(([x, y, r]) => o(x - r * .3, y - r * .3, r * .6, r * .55, 'rgba(120,150,70,.45)')); // lumière en haut à gauche
    for (let k = 0; k < 40; k++) { const x = (h() - .5) * 36, y = -28 - h() * 32; o(x, y, 1.4, 1.1, h() < .5 ? 'rgba(160,185,95,.5)' : 'rgba(20,35,15,.4)'); } // feuilles
  }
  return (ARBRES[cle] = t);
}
function sapin(x, y, s, sorte = 'pin', v = 0) {
  const k = s / 15;
  const vent = Math.sin(etat.temps * 1.3 + x * .05 + y * .03) * .035;
  ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, vent, 1, 0, 0); // la cime penche, le pied reste en place
  ctx.drawImage(imageArbre(sorte, v), -50 * k, -98 * k, 100 * k, 110 * k);
  ctx.restore();
}
function dessinerNoeud(n) {
  if (n.ronce) return dessinerRonce(n);
  const r = 30, debout = Math.max(1, Math.ceil(PINS.length * n.quantite / n.max));
  PINS.forEach(([x, y], i) => {
    const px = n.x + x * r, py = n.y + y * r;
    if (i < debout) return;
    ovale(ctx, px, py, 5, 3, '#6b5236'); ovale(ctx, px, py - .5, 3.5, 2, '#a38a5c');
  });
  const graine = Math.round(n.x * 7 + n.y * 13);
  PINS.map((q, i) => [q, i]).filter(([, i]) => i < debout).sort((a, b) => a[0][1] - b[0][1])
    .forEach(([[x, y], i]) => { const v = (graine + i * 5) % 3, feuillu = (graine + i) % 3 === 0;
      if (n.feu > 0) { ctx.drawImage(imageDeco('arbreBrule', v), n.x + x * r - 48, n.y + y * r - 72, 96, 96); return; } // en feu : troncs calcinés, plus de feuilles
      sapin(n.x + x * r, n.y + y * r, feuillu ? 17 : 18, feuillu ? 'feuillu' : 'pin', v); });
  if (n.feu > 0) { // forêt brûlée : le bosquet brûle encore (flammes qui dansent, lueur, temps restant)
    const t = etat.temps, k = Math.min(1, n.feu / 20); // les flammes baissent dans les 20 dernières secondes
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(n.x, n.y - 30, 0, n.x, n.y - 30, 75); g.addColorStop(0, `rgba(255,120,30,${.35 * k})`); g.addColorStop(1, 'rgba(255,90,20,0)'); ctx.fillStyle = g; ctx.fillRect(n.x - 75, n.y - 105, 150, 150);
    ctx.globalCompositeOperation = 'source-over';
    PINS.forEach(([x, y], i) => { if (i >= debout) return;
      const px = n.x + x * r, py = n.y + y * r - 14, f = .7 + .3 * Math.sin(t * 9 + i * 2.1), hh = (18 + 8 * Math.sin(t * 6 + i)) * k * f;
      for (const [coul, l, dy] of [['#c8361a', 1, 0], ['#f28a22', .7, 3], ['#ffd86a', .38, 6]]) { ctx.fillStyle = coul; ctx.beginPath(); ctx.moveTo(px - 7 * l, py + dy); ctx.quadraticCurveTo(px - 6 * l, py - hh * l * .5 + dy, px + Math.sin(t * 7 + i) * 3, py - hh * l + dy); ctx.quadraticCurveTo(px + 6 * l, py - hh * l * .5 + dy, px + 7 * l, py + dy); ctx.closePath(); ctx.fill(); }
    });
    if (estVisible(n.x, n.y)) { const s = Math.ceil(n.feu), txt = 'En feu ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); ctx.font = '600 12px "Alegreya Sans", sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(20,10,4,.8)'; ctx.strokeText(txt, n.x, n.y + 30); ctx.fillStyle = '#ffb060'; ctx.fillText(txt, n.x, n.y + 30); }
  }
}
