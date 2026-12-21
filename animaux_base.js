// =====================================================================
// OUTILS DE DESSIN COMMUNS — couleurs d'équipe et petites fonctions de dessin (tout est en formes vectorielles, aucune image externe)
// =====================================================================
const PELAGE = { ouvrier: '#5c4030', soldat: '#8b7656', tireur: '#3b3530', tank: '#4a3626', ratel: '#1b1714', heros: '#b9612e' }; // couleur du nuage quand un animal tombe
const equipe = camp => camp === 'bleu' ? CONFIG.couleurs.bleu : camp === 'vert' ? CONFIG.couleurs.vert : CONFIG.couleurs.rouge;
const equipeFonce = camp => camp === 'bleu' ? CONFIG.couleurs.bleuFonce : camp === 'vert' ? CONFIG.couleurs.vertFonce : CONFIG.couleurs.rougeFonce;
const ACIER_CLAIR = '#b4b9be', ACIER_FONCE = '#4a4e53';

// Petits outils de dessin (c = contexte : l'écran ou une icône)
function rond(c, x, y, r, coul) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = coul; c.fill(); }
function ovale(c, x, y, rx, ry, coul, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fillStyle = coul; c.fill(); }
function poly(c, pts, coul) { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = coul; c.fill(); }
function trait(c, x1, y1, x2, y2, coul, l) { c.strokeStyle = coul; c.lineWidth = l; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
function buche(c, x, y, s, rot = 0) { // le bois récolté
  c.save(); c.translate(x, y); c.rotate(rot);
  c.fillStyle = '#6e4e30'; c.fillRect(-s, -s * .38, s * 2, s * .76);
  c.strokeStyle = '#4a3320'; c.lineWidth = Math.max(.6, s * .08);
  c.beginPath(); c.moveTo(-s * .7, -s * .1); c.lineTo(s * .4, -s * .1); c.moveTo(-s * .4, s * .15); c.lineTo(s * .6, s * .15); c.stroke();
  ovale(c, s, 0, s * .2, s * .38, '#c9a45c'); ovale(c, s, 0, s * .1, s * .2, '#9a7a40');
  c.restore();
}
