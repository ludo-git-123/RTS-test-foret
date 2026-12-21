// =====================================================================
// CRÉATURES DE LA CAMPAGNE — répartiteur de dessin des boss (les dessins réalistes sont dans boss_realiste.js),
// buissons de ronces à couper et flaques toxiques. Tout est dessiné en formes vectorielles, sans image.
// dessinerCreature(c, u, bouge) : dessine au centre de l'animal, de profil tourné vers la droite, sol à y ≈ +9
// =====================================================================
function dessinerCreature(c, u, bouge) {
  if (typeof BOSS2 !== 'undefined' && BOSS2.dessiner(c, u, bouge)) return; // boss réalistes (boss_realiste.js)
  dessinerAnimal(c, u.type, u.camp, u.anim, bouge, false, u.geste || 0); // créature sans dessin propre : l'animal de base
}
// Buisson de ronces (se coupe avec les castors, comme un bosquet)
function dessinerRonce(n) {
  const g = (n.id * 7919) % 97, t = etat.temps, c = ctx, R = CONFIG.ronces;
  const b = n.etouffe != null && trouver(n.etouffe);
  if (b) { // tiges qui rampent jusqu'au bâtiment qu'elles étouffent
    for (let k = 0; k < 3; k++) {
      const a = Math.atan2(b.y - n.y, b.x - n.x) + (k - 1) * .35, l = Math.hypot(b.x - n.x, b.y - n.y) - tailleBat(b) * .4, ex = n.x + Math.cos(a) * l, ey = n.y + Math.sin(a) * l, sw = Math.sin(t * 1.5 + k) * 6;
      c.strokeStyle = '#3a2c1c'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(n.x, n.y); c.quadraticCurveTo((n.x + ex) / 2 + sw, (n.y + ey) / 2 - 10, ex, ey); c.stroke();
      for (let s = .3; s < 1; s += .22) { const px = n.x + (ex - n.x) * s + sw * (1 - Math.abs(.5 - s) * 2) * .5, py = n.y + (ey - n.y) * s - 10 * (1 - Math.abs(.5 - s) * 2) * .5; poly(c, [[px - 1.2, py], [px + 2, py - 3.5], [px + 1.2, py + 1]], '#7a3026'); }
    }
  }
  const k = Math.min(1, (n.age ?? R.pousse) / R.pousse), fouet = n.fouet > 0 ? Math.sin(n.fouet * 30) * 3 : 0; // elle sort de terre, et fouette quand un animal du Lac la frôle
  if (k < 1) { ovale(c, n.x, n.y + 2, 26 * k + 4, 9 * k + 3, 'rgba(60,44,28,.6)'); for (let i = 0; i < 5; i++) { const a = i * 1.26 + g; rond(c, n.x + Math.cos(a) * 20 * k, n.y + Math.sin(a) * 8 * k, 1.6, '#5a4630'); } } // terre retournée
  c.save(); c.translate(n.x, n.y + 9); c.scale(.25 + .75 * k, .25 + .75 * k); c.rotate(fouet * .03); c.translate(-n.x, -n.y - 9);
  ovale(c, n.x + 2, n.y + 9, 26, 8, 'rgba(0,0,0,.28)');
  ovale(c, n.x, n.y, 23, 17, '#241d15');
  for (let i = 0; i < 13; i++) {
    const a = Math.PI * 2 * (i / 13) + g * .3, r0 = 6 + (i % 3) * 2, r1 = 22 + ((i + g) % 4) * 2.5, sw = Math.sin(t * 1.2 + i) * 1.2;
    const sx = n.x + Math.cos(a) * r0, sy = n.y + Math.sin(a) * r0 * .7, ex = n.x + Math.cos(a) * r1 + sw, ey = n.y + Math.sin(a) * r1 * .75 - 3;
    c.strokeStyle = i % 2 ? '#34281a' : '#463622'; c.lineWidth = 2.6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo((sx + ex) / 2 + Math.sin(a) * 5, (sy + ey) / 2 - 4, ex, ey); c.stroke();
    poly(c, [[ex - 1.3, ey + .8], [ex + Math.cos(a) * 4.5, ey + Math.sin(a) * 4.5 - 1], [ex + 1.3, ey + 1.6]], '#7a3026');
    if (i % 2) poly(c, [[sx + (ex - sx) * .5 - 1, sy + (ey - sy) * .5], [sx + (ex - sx) * .5 + Math.cos(a + 1.6) * 4, sy + (ey - sy) * .5 + Math.sin(a + 1.6) * 4], [sx + (ex - sx) * .5 + 1, sy + (ey - sy) * .5 + 1]], '#6a2a22');
  }
  rond(c, n.x - 5, n.y - 3, 1.5, '#7c2a30'); rond(c, n.x + 7, n.y + 1, 1.3, '#7c2a30'); // quelques baies sombres
  c.restore();
}
// Flaques de venin laissées par Gueule-de-Vase
function dessinerFlaques() {
  for (const f of etat.flaques || []) {
    if (!estVisible(f.x, f.y)) continue;
    const k = Math.min(1, f.t / 1.5, (f.max - f.t) / .3 + .2);
    ctx.globalAlpha = .45 * k; ovale(ctx, f.x, f.y + 4, f.r, f.r * .55, '#6f9a2e');
    ctx.globalAlpha = .35 * k; ovale(ctx, f.x, f.y + 4, f.r * .6, f.r * .33, '#3f5a16');
    ctx.globalAlpha = 1;
  }
}
// Zone d'eau lente (marais) : flaque sombre avec reflets, dessinée sous les animaux
function dessinerZonesLentes(zones) {
  const t = etat.temps;
  for (const z of zones) {
    if (!estExplore(z.x, z.y)) continue;
    ctx.globalAlpha = .38; ovale(ctx, z.x, z.y, z.r, z.r * .62, '#1f3d3a');
    ctx.globalAlpha = .22; ovale(ctx, z.x, z.y, z.r * .8, z.r * .48, '#3d6b62');
    ctx.globalAlpha = .3; ctx.strokeStyle = '#9fc9bd'; ctx.lineWidth = 1.2;
    for (let k = 0; k < 3; k++) { const p = (t * .25 + k / 3) % 1; ctx.beginPath(); ctx.ellipse(z.x, z.y, z.r * (.3 + p * .6), z.r * (.3 + p * .6) * .62, 0, 0, Math.PI * 2); ctx.globalAlpha = .3 * (1 - p); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
}
