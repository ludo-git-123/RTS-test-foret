// Réglages de placement : fonction de dessin, échelle et décalage pour que chaque animal tienne dans le même gabarit
const GABARITS = { ouvrier: ['castor', .3, 1.8], soldat: ['lynx', .26, -3], tireur: ['porcepic', .34, 2], tank: ['ours', .24, -2.6], loup: ['loup', .26, -3] };
const SPRITES = {}, SPR = { x: -32, y: -33, w: 64, h: 50, res: 4 }; // zone couverte (unités de l'animal) et pixels par unité
// Contour sombre fin + liseré de lumière (soleil en haut à gauche) : fait une seule fois, dans l'image en cache
function contourAnimal(t) {
  const C = CONFIG.apparence.contour; if (!C) return t;
  const w = t.width, h = t.height, e = C.epaisseur;
  const sil = (coul, dx = 0, dy = 0) => { const s = document.createElement('canvas'); s.width = w; s.height = h; const g = s.getContext('2d');
    g.drawImage(t, dx, dy); g.globalCompositeOperation = 'source-in'; g.fillStyle = coul; g.fillRect(0, 0, w, h); return s; };
  const r = document.createElement('canvas'); r.width = w; r.height = h; const g = r.getContext('2d');
  const noir = sil(C.couleur);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.drawImage(noir, Math.cos(a) * e, Math.sin(a) * e); }
  g.drawImage(t, 0, 0);
  if (C.lumiere) { // bord éclairé : la silhouette moins elle-même décalée vers le bas à droite
    const l = sil('rgba(255,236,190,1)'), k = l.getContext('2d');
    k.globalCompositeOperation = 'destination-out'; k.drawImage(t, e * .9, e * .9);
    g.globalAlpha = C.lumiere; g.globalCompositeOperation = 'source-atop'; g.drawImage(l, 0, 0);
  }
  return r;
}
const ensorcele = camp => camp === 'rouge' && !!(etat && etat.mission && etat.mission.numero); // en mission, les ennemis sont des animaux ensorcelés (yeux rouges)
function spriteAnimal(type, camp, image) {
  const yr = ensorcele(camp);
  const cle = `${type}|${camp}|${equipe(camp)}|${image}${yr ? '|yr' : ''}`;
  if (SPRITES[cle]) return SPRITES[cle];
  const B = SPR;
  const t = document.createElement('canvas'); t.width = B.w * B.res; t.height = B.h * B.res;
  if (type === 'hibou') { // le hibou a son propre dessin, quel que soit le style
    const g = t.getContext('2d'), n = CONFIG.apparence.imagesPas;
    g.scale(SPR.res, SPR.res); g.translate(-SPR.x, -SPR.y - 2); g.scale(1.3, 1.3);
    dessinerHibou(g, camp, image ? (image - 1) / n * Math.PI * 2 : null);
    return (SPRITES[cle] = contourAnimal(t));
  }
  if (type === 'faucon') { // le faucon (réaliste, de profil, ailes qui battent) a son propre dessin
    const g = t.getContext('2d'), n = CONFIG.apparence.imagesPas;
    g.scale(SPR.res, SPR.res); g.translate(-SPR.x, -SPR.y - 2); g.scale(1.3, 1.3);
    dessinerFaucon(g, camp, image ? (image - 1) / n * Math.PI * 2 : null, yr);
    return (SPRITES[cle] = contourAnimal(t));
  }
  if (type === 'heros') { // l'écureuil héros a son propre dessin, quel que soit le style
    const g = t.getContext('2d'), n = CONFIG.apparence.imagesPas;
    ECUREUIL.couleursClans({ bleu: [CONFIG.couleurs.bleu, CONFIG.couleurs.bleuFonce], rouge: [CONFIG.couleurs.rouge, CONFIG.couleurs.rougeFonce], vert: [CONFIG.couleurs.vert, CONFIG.couleurs.vertFonce] }); // vert : 3e clan du 1v1v1
    g.scale(SPR.res, SPR.res); g.translate(-SPR.x - 2, -SPR.y + 13); g.scale(.3, .3);
    ECUREUIL.ecureuil(g, camp, image ? (image - 1) / n * Math.PI * 2 : null);
    return (SPRITES[cle] = contourAnimal(t));
  }
  if (type === 'ratel') { // le glouton (unité de l'Antre, clé interne « ratel ») a son propre dessin, quel que soit le style
    const g = t.getContext('2d'), n = CONFIG.apparence.imagesPas;
    RATEL.couleursClans({ bleu: [CONFIG.couleurs.bleu, CONFIG.couleurs.bleuFonce], rouge: [CONFIG.couleurs.rouge, CONFIG.couleurs.rougeFonce], vert: [CONFIG.couleurs.vert, CONFIG.couleurs.vertFonce] }); // vert : 3e clan du 1v1v1
    g.scale(SPR.res, SPR.res); g.translate(-SPR.x, -SPR.y + 11); g.scale(.23, .3); // ratel réaliste : bas et trapu (un peu plus haut que large pour bien le voir de haut)
    RATEL.yeux(yr); RATEL.glouton(g, camp, image ? (image - 1) / n * Math.PI * 2 : null); RATEL.yeux(false);
    return (SPRITES[cle] = contourAnimal(t));
  }
  const g = t.getContext('2d'), [fn, k, dx] = GABARITS[type], n = CONFIG.apparence.imagesPas;
  ANIMAUX4.couleursClans({ bleu: [CONFIG.couleurs.bleu, CONFIG.couleurs.bleuFonce], rouge: [CONFIG.couleurs.rouge, CONFIG.couleurs.rougeFonce], vert: [CONFIG.couleurs.vert, CONFIG.couleurs.vertFonce] }); // vert : 3e clan du 1v1v1
  ANIMAUX4.troisQuarts(CONFIG.apparence.troisQuarts);
  g.scale(SPR.res, SPR.res); g.translate(-SPR.x + dx, -SPR.y + 11); g.scale(k, k);
  ANIMAUX4.yeux(yr); ANIMAUX4.dessiner(g, fn, 'naturel', camp, image ? (image - 1) / n * Math.PI * 2 : null); ANIMAUX4.yeux(false); // avec la marche
  return (SPRITES[cle] = contourAnimal(t));
}
// Prépare les images des animaux quand le navigateur ne fait rien (évite un à-coup la première fois qu'un animal marche)
function prechaufferSprites() {
  if (!window.requestIdleCallback) return;
  const file = [], n = CONFIG.apparence.imagesPas;
  for (const type of ['ouvrier', 'soldat', 'tireur', 'tank', 'ratel', 'heros', 'hibou', 'faucon', 'loup']) for (const camp of ['bleu', 'rouge']) for (let i = 0; i <= n; i++) file.push([type, camp, i]);
  // au menu : une image toutes les 40 ms ; en partie : seulement quand le navigateur a du temps libre
  const suite = d => { let force = !(etat && etat.lancee) || (d && d.didTimeout) ? 1 : 0;
    while (file.length && ((d && d.timeRemaining() > 10) || force-- > 0)) spriteAnimal(...file.shift());
    if (file.length) etat && etat.lancee ? requestIdleCallback(suite, { timeout: 1000 }) : setTimeout(suite, 40); };
  suite();
}
// Dessine un animal (tourné vers la droite, taille de référence 14) : image en cache + bois porté par le castor
function dessinerAnimal(c, type, camp, anim, bouge, charge, geste = 0) {
  const n = CONFIG.apparence.imagesPas;
  const image = type === 'hibou' || type === 'faucon' ? 1 + Math.floor(((etat ? etat.temps : 0) * (bouge ? 3 : 1.6) * (type === 'faucon' ? 1.7 : 1)) % 1 * n) % n // il bat toujours des ailes (le faucon plus vite)
    : bouge ? 1 + Math.floor(((anim / (Math.PI * 2)) % 1 + 1) % 1 * n) % n : 0;
  const B = SPR, k = CONFIG.apparence.tailleAnimaux || 1;
  c.drawImage(spriteAnimal(type, camp, image), B.x * k, B.y * k, B.w * k, B.h * k);
  if (charge && type === 'ouvrier') buche(c, -3, -8, 4.5, -.15);
}
// Faucon réaliste, de profil tourné vers la droite, en vol (phase : battement d'ailes ; null = ailes à demi levées). Dessiné une fois dans l'image en cache.
function dessinerFaucon(c, camp, phase, yr) {
  const a = phase == null ? .25 : Math.sin(phase), cl = equipe(camp);
  const E = (x, y, rx, ry, coul, r = 0) => { c.fillStyle = coul; c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, Math.PI * 2); c.fill(); };
  c.lineJoin = 'round'; c.lineCap = 'round';
  // aile : racine (rx, ry), angle, longueur L ; bord d'attaque vers l'avant, 5 rémiges au bout, plumes sombres à l'extrémité
  const aile = (rx, ry, ang, L, coul, couv, bout) => {
    const dx = Math.cos(ang), dy = Math.sin(ang); let nx = -dy, ny = dx; if (nx < 0 || (nx === 0 && ny > 0)) { nx = -nx; ny = -ny; } // normale tournée vers l'avant
    const P = (u, v) => [rx + dx * L * u + nx * v, ry + dy * L * u + ny * v];
    c.beginPath(); c.moveTo(...P(0, 2.6));
    c.quadraticCurveTo(...P(.5, 4.4), ...P(1, 0));
    for (let k = 0; k < 5; k++) { const u = 1 - (k + 1) * .1; c.lineTo(...P(u + .07, -1.5 - k * .5)); c.lineTo(...P(u, -3.2 - k * .55)); } // doigts de plumes
    c.lineTo(...P(.12, -5.2)); c.lineTo(...P(0, -4)); c.closePath(); c.fillStyle = coul; c.fill();
    c.strokeStyle = 'rgba(15,18,24,.5)'; c.lineWidth = .5; c.stroke();
    c.beginPath(); c.moveTo(...P(.05, 1.8)); c.quadraticCurveTo(...P(.4, 2.8), ...P(.62, .4)); c.lineTo(...P(.55, -2.6)); c.lineTo(...P(.08, -3.4)); c.closePath(); c.fillStyle = couv; c.fill(); // couvertures plus claires
    c.beginPath(); c.moveTo(...P(.68, 1.2)); c.quadraticCurveTo(...P(.9, 1.4), ...P(1, 0)); for (let k = 4; k >= 0; k--) { const u = 1 - (k + 1) * .1; c.lineTo(...P(u + .02, -2.2 - k * .5)); } c.closePath(); c.fillStyle = bout; c.fill(); // bout noir
    c.strokeStyle = 'rgba(20,22,28,.35)'; c.lineWidth = .45; c.beginPath(); for (let k = 0; k < 4; k++) { c.moveTo(...P(.14 + k * .13, 2.2 - k * .3)); c.lineTo(...P(.18 + k * .13, -3.4 - k * .35)); } c.stroke(); // barres des plumes
  };
  const ang = Math.PI + a * 1.35;
  aile(-4, -6, ang + .3, 20, '#3f4956', '#556272', '#1c2027');                          // aile lointaine, plus sombre
  // queue en éventail, barrée, avec une bande à la couleur du clan
  for (let k = -2; k <= 2; k++) { const an = Math.PI + k * .13 + .1; c.fillStyle = k % 2 ? '#4a5563' : '#566272'; c.beginPath(); c.moveTo(-8, -1 + k * .5); c.lineTo(-8 + Math.cos(an - .07) * 15, -1 + k * .5 + Math.sin(an - .07) * 15); c.lineTo(-8 + Math.cos(an + .07) * 15, -1 + k * .5 + Math.sin(an + .07) * 15); c.closePath(); c.fill(); }
  c.strokeStyle = 'rgba(20,24,30,.4)'; c.lineWidth = .6; c.beginPath(); for (let k = 1; k <= 3; k++) { c.moveTo(-8 - k * 3, -4.2); c.lineTo(-8 - k * 3 - .6, 3.2); } c.stroke();
  c.strokeStyle = cl; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-22.2, -3.6); c.quadraticCurveTo(-23.4, -.6, -22.2, 2.6); c.stroke(); // bande du clan au bout de la queue
  // corps : dos gris-bleu, ventre crème rayé, poitrail
  E(0, -1, 12.6, 5.3, '#5d6b7b', -.08); E(1.2, 1.4, 10.8, 3.5, '#ece2cc', -.05); E(7.8, -.6, 4.6, 4.2, '#efe6d2');
  c.strokeStyle = 'rgba(110,78,48,.65)'; c.lineWidth = .7; c.beginPath(); for (let k = 0; k < 6; k++) { const x = -4 + k * 2.3; c.moveTo(x, .2 + (k % 2) * .5); c.lineTo(x + .5, 3.2); } c.stroke();
  c.fillStyle = 'rgba(110,78,48,.55)'; for (const [x, y] of [[6.2, -1.6], [8.4, -.2], [7, 1.6], [9.6, 1.4]]) { c.beginPath(); c.arc(x, y, .5, 0, 7); c.fill(); }   // mouchetures du poitrail
  // pattes jaunes repliées, anneau du clan
  c.strokeStyle = '#d9b53c'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(3, 4); c.lineTo(5.4, 6.6); c.moveTo(5.5, 3.8); c.lineTo(7.6, 6.4); c.stroke();
  c.strokeStyle = '#1b1a18'; c.lineWidth = .7; c.beginPath(); c.moveTo(5.4, 6.6); c.lineTo(6.8, 7.4); c.moveTo(7.6, 6.4); c.lineTo(8.9, 7.1); c.stroke();
  c.strokeStyle = cl; c.lineWidth = 1.1; c.beginPath(); c.moveTo(4.2, 5.2); c.lineTo(4.9, 4.7); c.stroke();
  // tête : capuchon sombre, joue claire, moustache noire, bec crochu, œil ambre
  E(12.6, -4.4, 4.2, 3.8, '#39414c'); E(13.2, -2.6, 2.7, 1.9, '#eee5d0');
  c.strokeStyle = '#111317'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(13.6, -3.9); c.quadraticCurveTo(13.7, -2, 12.4, -.3); c.stroke();
  c.fillStyle = '#e0b43a'; c.beginPath(); c.ellipse(15.7, -4.6, 1.1, .9, 0, 0, 7); c.fill();
  c.fillStyle = '#c4b886'; c.beginPath(); c.moveTo(15.9, -5.6); c.quadraticCurveTo(18.6, -5.4, 18.7, -3); c.quadraticCurveTo(17.6, -3.8, 16.6, -3.2); c.lineTo(15.4, -3.4); c.closePath(); c.fill();
  c.fillStyle = '#26272a'; c.beginPath(); c.moveTo(18.7, -3); c.quadraticCurveTo(18.7, -4.4, 18.1, -4.6); c.lineTo(17.6, -3.7); c.closePath(); c.fill();
  E(14.2, -5.5, 1.25, 1.15, yr ? '#d8221a' : '#d9a528'); E(14.4, -5.5, .55, .55, '#0c0c0e');
  c.strokeStyle = '#1d222a'; c.lineWidth = .8; c.beginPath(); c.moveTo(12.6, -6.9); c.quadraticCurveTo(14.4, -7.5, 15.6, -6.4); c.stroke(); // sourcil
  aile(-1.5, -4.5, ang, 23, '#566474', '#72818f', '#252a32');                           // aile proche, par-dessus le corps
}
// Hibou vu de face, ailes ouvertes (phase : battement), en unités du jeu
function dessinerHibou(c, camp, phase) {
  const a = phase == null ? .3 : Math.sin(phase), o = (x, y, rx, ry, coul, r = 0) => { c.fillStyle = coul; c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, Math.PI * 2); c.fill(); };
  c.lineJoin = 'round'; c.lineCap = 'round';
  for (const s of [-1, 1]) { // ailes
    const bout = [s * 17, -6 - a * 8];
    c.fillStyle = '#5e4430'; c.beginPath(); c.moveTo(s * 3, -6); c.quadraticCurveTo(s * 10, -10 - a * 6, bout[0], bout[1]);
    c.lineTo(s * 15, -2 - a * 5); c.lineTo(s * 13, -1 - a * 3.5); c.lineTo(s * 10, 0 - a * 2); c.lineTo(s * 7, 1); c.lineTo(s * 3, 1); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(210,190,150,.55)'; c.lineWidth = .7; c.beginPath();
    for (let k = 1; k <= 3; k++) { c.moveTo(s * (3 + k * 3), -5 - a * k * 1.6); c.lineTo(s * (3 + k * 3), -1 - a * k * .8); } c.stroke();
  }
  o(0, -2, 5.5, 7, '#7a5a3a'); o(0, -1, 3.8, 5.2, '#cdb48a');                       // corps et poitrail
  c.fillStyle = '#7a5a3a'; for (const [x, y] of [[-1.5, -3], [1.5, -2], [-1, 0], [1.2, 1.5], [0, -4.5]]) { c.beginPath(); c.arc(x, y, .5, 0, 7); c.fill(); }
  c.strokeStyle = equipe(camp); c.lineWidth = 1.4; c.beginPath(); c.moveTo(-3.5, -6.5); c.quadraticCurveTo(0, -5.2, 3.5, -6.5); c.stroke(); // ruban du clan
  o(0, -10, 5.2, 4.6, '#7a5a3a');                                                    // tête
  c.fillStyle = '#6a4a30'; c.beginPath(); c.moveTo(-4.5, -12); c.lineTo(-4.8, -16); c.lineTo(-2.5, -13.5); c.moveTo(4.5, -12); c.lineTo(4.8, -16); c.lineTo(2.5, -13.5); c.fill(); // aigrettes
  o(-2.2, -10, 2.4, 2.3, '#dcc8a2'); o(2.2, -10, 2.4, 2.3, '#dcc8a2');               // disque facial
  o(-2.2, -10.2, 1.4, 1.4, '#f0a020'); o(2.2, -10.2, 1.4, 1.4, '#f0a020');           // yeux orange
  o(-2.2, -10.2, .65, .65, '#120c06'); o(2.2, -10.2, .65, .65, '#120c06');
  c.fillStyle = '#3a2a1a'; c.beginPath(); c.moveTo(-.7, -8.8); c.lineTo(.7, -8.8); c.lineTo(0, -7.2); c.fill(); // bec
  c.strokeStyle = '#3a2a1a'; c.lineWidth = .8; c.beginPath(); c.moveTo(-1.5, 4.5); c.lineTo(-1.8, 6); c.moveTo(1.5, 4.5); c.lineTo(1.8, 6); c.stroke(); // serres
}
