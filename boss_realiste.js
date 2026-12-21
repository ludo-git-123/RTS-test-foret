// =====================================================================
// BOSS « RÉALISTES » (même style que les animaux « Réaliste 2 ») :
// vipère Mamie Venin, crapaud Prince Pustule, hérisson Pique-Fesses, Mère-Ronce, racine, cœur de ronces,
// ours Miel-de-Guerre et Glouton Boulimique (vrai dessin de l'animal + détails de boss ; ronces au cou tant qu'ils sont ensorcelés).
// Chaque boss est dessiné UNE fois par image d'animation dans une image en cache (comme les animaux), puis
// simplement affiché : on peut mettre beaucoup de détails sans faire baisser les FPS.
// Seuls quelques petits effets sont dessinés en direct (langue, lueurs, gorge) : très peu coûteux.
// Les anciens dessins simples restent dans creatures.js (style « classique » et vipère style 1 pour comparer).
// Coordonnées : comme creatures.js (animal de profil tourné vers la droite, sol à y ≈ +9).
// =====================================================================
const BOSS2 = (function () {
  const CB = { x: -40, y: -46, w: 84, h: 62, res: 4 };                     // zone couverte (unités) et pixels par unité
  const NB = { vipere: 8, crapaud: 1, herisson: 8, roncier: 3, racine: 0, coeur: 0, grondebois: 12, machefer: 12 }; // images d'animation (en plus de l'image au repos) ; ours et glouton : comme les animaux (CONFIG.apparence.imagesPas)
  const cache = {}, prets = {};
  let graine = 1; const h = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
  const semer = s => { graine = s; h(); h(); h(); };                         // même graine à chaque image : la texture ne « grésille » pas
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

  // ---------------------------------------------------------------- OUTILS
  function lisse(pts) { // courbe lisse fermée passant par les points
    const p = new Path2D(), n = pts.length; p.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
    }
    p.closePath(); return p;
  }
  const boite = pts => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of pts) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; };
  function volume(c, p, [x0, y0, x1, y1], f = 1) { // lumière du soleil en haut à gauche, ombre en bas
    c.save(); c.clip(p);
    const g = c.createLinearGradient(x0, y0, x0 + (x1 - x0) * .3, y1);
    g.addColorStop(0, `rgba(255,244,220,${.24 * f})`); g.addColorStop(.45, 'rgba(255,244,220,0)'); g.addColorStop(.8, `rgba(10,6,2,${.28 * f})`); g.addColorStop(1, `rgba(10,6,2,${.55 * f})`);
    c.fillStyle = g; c.fillRect(x0 - 3, y0 - 3, x1 - x0 + 6, y1 - y0 + 6);
    c.restore();
  }
  function forme(c, pts, coul, contour = '#120e0a', ep = .9) { // silhouette lisse remplie + volume ; rend le chemin
    const p = lisse(pts);
    c.strokeStyle = contour; c.lineWidth = ep; c.lineJoin = 'round'; c.stroke(p);
    c.fillStyle = coul; c.fill(p); volume(c, p, boite(pts)); return p;
  }
  function oeil(c, x, y, r, iris, pupille) { // pupille : 'v' fente verticale, 'h' horizontale, 'r' ronde
    c.fillStyle = '#0c0806'; c.beginPath(); c.arc(x, y, r * 1.25, 0, 7); c.fill();
    const g = c.createRadialGradient(x - r * .2, y - r * .2, 0, x, y, r);
    g.addColorStop(0, iris[0]); g.addColorStop(1, iris[1]); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.fillStyle = '#060404'; c.beginPath();
    if (pupille === 'v') c.ellipse(x + r * .08, y, r * .26, r * .86, 0, 0, 7);
    else if (pupille === 'h') c.ellipse(x, y + r * .05, r * .78, r * .34, 0, 0, 7);
    else c.arc(x, y, r * .55, 0, 7);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(x - r * .38, y - r * .4, r * .22, 0, 7); c.fill();
  }
  const IRIS_ROUGE = ['#ff6a4a', '#9a120c'];
  function membre(c, pts, larg, coul, contour = '#120e0a') { // patte/tige : trait épais qui s'affine, contour sombre
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [col, k] of [[contour, 1], [coul, .72]]) {
      for (let i = 0; i < pts.length - 1; i++) {
        const w = larg[0] + (larg[1] - larg[0]) * (i / Math.max(1, pts.length - 2));
        c.strokeStyle = col; c.lineWidth = w * k + (k === 1 ? .7 : 0); c.beginPath(); c.moveTo(...pts[i]); c.lineTo(...pts[i + 1]); c.stroke();
      }
    }
  }
  function courbe(x0, y0, cx, cy, x1, y1, n) { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]); } return o; }

  // ---------------------------------------------------------------- VIPÈRE (Mamie Venin)
  function vipere(c, ph, yr) {
    semer(11);
    const t = ph * Math.PI * 2, N = 34, P = [], T = [];
    for (let i = 0; i < N; i++) {
      const p = Math.max(0, (i - 19) / (N - 20));                                        // 0 = corps au sol, 1 = tête
      const r = i < 12 ? 1 + i * .4 : (i < 22 ? 5.6 : 5.6 - (i - 22) * .21);
      P.push([-26 + i * 1.16 + 5 * p, 6 + Math.sin(i * .48 - t) * (2.6 - 1.6 * p) - 16 * Math.pow(p, 1.5), r]);
    }
    for (let i = 0; i < N; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; T.push([dx / l, dy / l]); }
    const pt = (i, k) => [P[i][0] + T[i][1] * P[i][2] * k, P[i][1] - T[i][0] * P[i][2] * k]; // k > 0 : vers le dos
    c.lineCap = 'round';
    const passe = (k, ep, coul) => { c.strokeStyle = coul; for (let i = 0; i < N - 1; i++) { c.lineWidth = (P[i][2] + P[i + 1][2]) * ep; c.beginPath(); c.moveTo(...pt(i, k)); c.lineTo(...pt(i + 1, k)); c.stroke(); } };
    passe(0, 1.08, '#0f0d12');                     // contour
    c.strokeStyle = '#8e8474'; for (let i = 18; i < N - 1; i++) { c.lineWidth = (P[i][2] + P[i + 1][2]) * .55; c.beginPath(); c.moveTo(...pt(i, -.45)); c.lineTo(...pt(i + 1, -.45)); c.stroke(); } // ventre clair, visible sur le cou dressé
    passe(.12, .84, '#3c3843');                    // écailles du dos
    passe(.3, .52, '#4d4855');                     // flanc éclairé
    passe(.5, .16, 'rgba(225,218,235,.28)');       // reflet brillant le long du dos
    // zigzag sombre bordé de pourpre (dessin typique des vipères)
    const Z = []; for (let i = 1; i < N - 6; i++) Z.push(pt(i, .36 + (i % 2 ? .26 : -.26)));
    for (const [coul, k] of [['#6e1f3a', .62], ['#0d0a0f', .42]]) { c.strokeStyle = coul; c.lineJoin = 'miter'; for (let i = 0; i < Z.length - 1; i++) { c.lineWidth = P[i + 1][2] * k; c.beginPath(); c.moveTo(...Z[i]); c.lineTo(...Z[i + 1]); c.stroke(); } }
    c.lineJoin = 'round';
    for (let i = 2; i < N - 5; i += 3) { const [x, y] = pt(i, -.15); c.fillStyle = '#16121a'; c.beginPath(); c.arc(x, y, P[i][2] * .17, 0, 7); c.fill(); } // petites taches sur le flanc
    // écailles : petits chevrons en rangées
    c.lineWidth = .22;
    for (let i = 1; i < N - 1; i++) for (let k = -.7; k <= .8; k += .38) {
      const [x, y] = pt(i, k), [tx, ty] = T[i], s = .55;
      c.strokeStyle = k < -.4 ? 'rgba(40,30,20,.35)' : 'rgba(0,0,0,.32)';
      c.beginPath(); c.moveTo(x - tx * s + ty * s * .8, y - ty * s - tx * s * .8); c.lineTo(x, y); c.lineTo(x - tx * s - ty * s * .8, y - ty * s + tx * s * .8); c.stroke();
    }
    // tête large et triangulaire (glandes à venin), vue de profil
    const [hx, hy] = P[N - 1], ha = Math.atan2(T[N - 1][1], T[N - 1][0]) * .5 + .12;
    c.save(); c.translate(hx, hy); c.rotate(ha);
    const tete = [[-4.4, -3.2], [0, -4.4], [4.6, -4.6], [8.6, -3.4], [11.3, -1.5], [11.9, .3], [10.6, 1.7], [6.6, 2.8], [2, 3.9], [-2, 4.7], [-4.8, 3.6]];
    const p = forme(c, tete, '#3c3843', '#0f0d12', 1.1);
    c.save(); c.clip(p);
    c.fillStyle = '#9a8f80'; c.beginPath(); c.moveTo(12.5, .7); c.quadraticCurveTo(4, 2.2, -5, 2.4); c.lineTo(-5, 6); c.lineTo(12.5, 6); c.fill();   // lèvre et menton clairs
    c.fillStyle = 'rgba(16,12,18,.85)'; c.beginPath(); c.moveTo(4.4, -2.5); c.lineTo(-4, -.6); c.lineTo(-4.6, 1.9); c.lineTo(5.4, -.6); c.fill(); // bande sombre derrière l'œil
    c.fillStyle = 'rgba(225,218,235,.2)'; c.beginPath(); c.ellipse(3.6, -3.4, 5.2, 1.1, .03, 0, 7); c.fill();                                       // reflet du crâne
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .3;                                                                                           // plaques du crâne
    for (const [a, b, d, e] of [[1, -4.2, 2.4, -2.6], [4, -4.4, 4.6, -3], [7.4, -3.5, 7.4, -2.2], [-1.6, -3.8, -.4, -2.2]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }
    for (let x = -2.5; x < 11; x += 1.3) { c.beginPath(); c.moveTo(x, 1.9 - x * .07); c.lineTo(x + .2, 2.9 - x * .09); c.stroke(); }                 // écailles de la lèvre
    c.restore();
    c.strokeStyle = '#0f0d12'; c.lineWidth = .55; c.beginPath(); c.moveTo(11.6, .5); c.quadraticCurveTo(4, 2.1, -3.6, 2.7); c.stroke();          // bouche fermée
    for (const [x0, xs] of [[3.2, 4.3], [5, 6]]) { c.fillStyle = '#2e2a34'; c.beginPath(); c.moveTo(x0, -3.9); c.lineTo(xs, -6.6); c.lineTo(x0 + 2, -4.1); c.fill(); } // écailles-cornes au-dessus de l'œil
    oeil(c, 5.6, -1.7, 1.45, yr ? IRIS_ROUGE : ['#f0b43a', '#9a5a10'], 'v');
    c.strokeStyle = '#0f0d12'; c.lineWidth = .9; c.beginPath(); c.moveTo(3.6, -3.3); c.quadraticCurveTo(5.8, -3.9, 7.6, -2.9); c.stroke();        // arcade au-dessus de l'œil
    c.fillStyle = '#0a0808'; c.beginPath(); c.arc(10.5, -.9, .38, 0, 7); c.fill(); c.beginPath(); c.ellipse(8.7, -.2, .45, .3, 0, 0, 7); c.fill(); // narine et fossette
    c.restore();
    return { hx, hy, ha };
  }

  // ---------------------------------------------------------------- CRAPAUD (Prince Pustule)
  function crapaud(c, ph, yr) {
    semer(23);
    const saut = ph > 0;                                                                // image 1 : pattes arrière tendues (en l'air)
    const peau = '#6b6236', fonce = '#46401f', clair = '#a89f68';
    const cuisse = (dx, dy, coul) => saut
      ? membre(c, [[-9 + dx, 3 + dy], [-16 + dx, 6 + dy], [-22 + dx, 8 + dy], [-26 + dx, 7.5 + dy]], [4.8, 1.6], coul)
      : (membre(c, [[-9 + dx, 2 + dy], [-12 + dx, 6 + dy], [-5 + dx, 8 + dy], [-1 + dx, 9 + dy]], [5.2, 1.8], coul));
    cuisse(2.5, -1.2, '#4f4824');                                                        // patte arrière du fond
    membre(c, [[13, 2], [15.5, 6], [16.5, 8.6]], [2.6, 1.6], '#4f4824');                // patte avant du fond
    const corps = [[-15, 5.5], [-16, -.5], [-13, -6.2], [-7, -9.6], [0, -10.2], [6, -9.6], [10.5, -10.2], [14.5, -9], [18.5, -5.6], [21, -1.8], [20.6, 1.6], [17, 3.8], [12, 6.4], [5, 8.6], [-4, 9], [-11, 8.4]];
    const p = forme(c, corps, peau, '#16120a', 1);
    c.save(); c.clip(p);
    const g = c.createLinearGradient(0, 2, 0, 9.5); g.addColorStop(0, rgba(clair, 0)); g.addColorStop(.6, rgba(clair, .85)); g.addColorStop(1, '#c2b888'); c.fillStyle = g; c.fillRect(-17, -11, 39, 21); // ventre clair
    c.fillStyle = rgba(fonce, .6);                                                       // marbrures sombres
    for (let i = 0; i < 16; i++) { const x = -14 + h() * 30, y = -9 + h() * 10; c.beginPath(); c.ellipse(x, y, 1.4 + h() * 2.6, .9 + h() * 1.6, h() * 3, 0, 7); c.fill(); }
    for (let i = 0; i < 60; i++) {                                                       // verrues : ombre, bosse, reflet
      const x = -15 + h() * 32, y = -10 + h() * 13, r = .45 + h() * 1.05;
      c.fillStyle = 'rgba(14,10,2,.35)'; c.beginPath(); c.arc(x + .25, y + .35, r, 0, 7); c.fill();
      c.fillStyle = h() < .5 ? '#7d7444' : '#857b47'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      c.fillStyle = 'rgba(214,206,150,.45)'; c.beginPath(); c.arc(x - r * .3, y - r * .35, r * .38, 0, 7); c.fill();
    }
    c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(-17, -11, 39, 21);                       // peau un peu humide/sombre
    volume(c, p, boite(corps), .8);
    c.restore();
    // glande derrière l'œil (parotoïde)
    const gl = [[3.5, -7.2], [7, -8.6], [10.4, -7.6], [10, -5.8], [6.4, -5], [3.8, -5.6]];
    forme(c, gl, '#7c7240', '#2a2410', .6);
    c.fillStyle = 'rgba(20,14,4,.55)'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(4.5 + h() * 5, -7.4 + h() * 1.8, .28, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(30,24,8,.6)'; c.lineWidth = .5; c.beginPath(); c.arc(9.4, -3.6, 1.5, 0, 7); c.stroke();                            // tympan
    // bouche et narine
    c.strokeStyle = '#1c160a'; c.lineWidth = .8; c.beginPath(); c.moveTo(20.8, -.6); c.quadraticCurveTo(15, 1.6, 9, 1.2); c.stroke();
    c.strokeStyle = 'rgba(214,206,150,.4)'; c.lineWidth = .5; c.beginPath(); c.moveTo(20.3, -1.3); c.quadraticCurveTo(15, .8, 9.5, .4); c.stroke();
    c.fillStyle = '#16120a'; c.beginPath(); c.arc(19.3, -3.6, .38, 0, 7); c.fill();
    // yeux globuleux (celui du fond dépasse à peine)
    forme(c, [[14.2, -8.6], [15.8, -10.8], [17.8, -10.2], [18, -8.2]], '#5f5730', '#16120a', .6);
    oeil(c, 16.3, -9.3, 1.2, yr ? IRIS_ROUGE : ['#e8c050', '#8a5a14'], 'h');
    forme(c, [[9, -9], [10.6, -12.6], [13.8, -13], [15.4, -10.6], [14.6, -8.2], [11, -7.6]], '#746a3a', '#16120a', .7);
    oeil(c, 12.4, -10.4, 1.9, yr ? IRIS_ROUGE : ['#f2cc5a', '#8a5a14'], 'h');
    c.strokeStyle = 'rgba(20,14,4,.5)'; c.lineWidth = .25; for (let a = 0; a < 6; a++) { const b = a * 1.05; c.beginPath(); c.moveTo(12.4 + Math.cos(b) * .9, -10.4 + Math.sin(b) * .9); c.lineTo(12.4 + Math.cos(b) * 1.8, -10.4 + Math.sin(b) * 1.8); c.stroke(); } // veines dorées de l'iris
    // pattes du devant
    cuisse(0, 0, peau);
    c.strokeStyle = 'rgba(30,24,8,.55)'; c.lineWidth = .9; for (const k of [0, 1]) { c.beginPath(); c.moveTo(-11 + k * 2.5, saut ? 3.5 + k : 1.5 + k * 2); c.lineTo(-9.5 + k * 2.5, saut ? 6 + k : 3.5 + k * 2); c.stroke(); } // rayures de la cuisse
    membre(c, [[10.5, 2.5], [12, 6], [12.6, 8.8]], [3, 1.8], peau);
    c.fillStyle = '#5f5730'; for (const dx of [-1.2, .6, 2.2]) { c.beginPath(); c.ellipse(12.8 + dx, 9.1, .9, .5, 0, 0, 7); c.fill(); }    // doigts
    if (!saut) { c.fillStyle = '#5f5730'; for (const dx of [-1.5, .5, 2.6]) { c.beginPath(); c.ellipse(-.4 + dx, 9.3, 1.2, .55, 0, 0, 7); c.fill(); } }
    return {};
  }

  // ---------------------------------------------------------------- HÉRISSON (Pique-Fesses)
  function herisson(c, ph, yr, camp) {
    semer(37);
    const t = ph * Math.PI * 2, marche = ph > 0, pas = k => marche ? Math.sin(t + k) * 2.2 : 0, levee = k => marche ? Math.max(0, Math.cos(t + k)) * .9 : 0;
    const patte = (x, k, coul) => { membre(c, [[x, 4.5], [x + pas(k) * .5, 7 - levee(k)], [x + pas(k), 8.6 - levee(k)]], [2.8, 2], coul, '#120c08'); c.fillStyle = coul; c.beginPath(); c.ellipse(x + pas(k) + .8, 9 - levee(k), 1.5, .6, 0, 0, 7); c.fill(); };
    patte(-9, Math.PI, '#2a1f17'); patte(7, 0, '#2a1f17');                               // pattes du fond
    c.save(); c.translate(0, marche ? -Math.abs(Math.sin(t)) * .5 : 0);
    // museau et tête (sous les piquants)
    const tete = [[7, -6], [11.5, -5.4], [15.5, -2.8], [19.5, .4], [21.8, 2.4], [21.2, 4], [17, 4.8], [12, 6.2], [7.5, 6]];
    const pt = forme(c, tete, '#a5805a', '#140e08', .9);
    c.save(); c.clip(pt);
    c.fillStyle = 'rgba(60,36,20,.55)'; c.beginPath(); c.ellipse(14.6, -.2, 3.6, 2.4, -.3, 0, 7); c.fill();   // masque sombre autour de l'œil
    c.lineCap = 'round';
    for (let i = 0; i < 90; i++) { const x = 7 + h() * 14, y = -5 + h() * 11, l = .8 + h() * 1.2; c.strokeStyle = h() < .5 ? 'rgba(40,22,10,.35)' : 'rgba(240,216,180,.3)'; c.lineWidth = .3; c.beginPath(); c.moveTo(x, y); c.lineTo(x - l, y + l * .25); c.stroke(); } // poils du visage
    c.fillStyle = 'rgba(232,206,166,.55)'; c.beginPath(); c.ellipse(15, 4.6, 6, 1.8, -.1, 0, 7); c.fill(); // joue et menton clairs
    c.restore();
    c.fillStyle = '#7a5838'; c.beginPath(); c.ellipse(11.4, -4.4, 1.7, 1.9, -.3, 0, 7); c.fill(); c.fillStyle = '#4a3020'; c.beginPath(); c.ellipse(11.5, -4.2, .9, 1.1, -.3, 0, 7); c.fill(); // oreille
    oeil(c, 15, -.6, 1.05, yr ? IRIS_ROUGE : ['#2a1a12', '#050302'], 'r');
    const tr = c.createRadialGradient(21.2, 2.6, 0, 21.6, 3, 1.4); tr.addColorStop(0, '#5a4a44'); tr.addColorStop(1, '#0a0606'); c.fillStyle = tr; c.beginPath(); c.ellipse(21.6, 3, 1.35, 1.15, 0, 0, 7); c.fill(); // truffe
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(21.2, 2.5, .3, 0, 7); c.fill();
    c.strokeStyle = 'rgba(30,18,10,.7)'; c.lineWidth = .3; for (const a of [-.25, 0, .25]) { c.beginPath(); c.moveTo(20.2, 3.4); c.lineTo(23.5, 3.4 + a * 5); c.stroke(); } // moustaches
    // corps couvert de piquants
    const dos = [[-17, 5], [-18.4, -1], [-15.5, -8], [-8.5, -12.6], [0, -13.4], [6.5, -11.6], [10.5, -6.6], [11.5, -1], [10.5, 4.5], [5, 6.8], [-6, 7.4], [-14, 6.8]];
    const pd = forme(c, dos, '#3a2e24', '#120c08', .8);
    const frange = []; for (let i = 0; i < 46; i++) { const x = -16 + h() * 26; frange.push([x, 5.2 + h() * 1.8]); }       // poils clairs du ventre qui dépassent
    c.lineWidth = .4; for (const [x, y] of frange) { c.strokeStyle = h() < .5 ? '#c4a27a' : '#8a6a4c'; c.beginPath(); c.moveTo(x, y); c.lineTo(x - .5, y + 1.6 + h()); c.stroke(); }
    const [x0, y0, x1, y1] = boite(dos), piq = [];
    while (piq.length < 420) { const x = x0 + h() * (x1 - x0), y = y0 + h() * (y1 - y0); if (c.isPointInPath(pd, x * CB.res - CB.x * CB.res, y * CB.res - CB.y * CB.res)) piq.push([x, y]); }
    piq.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    c.lineCap = 'round';
    for (const [x, y] of piq) {                                                         // chaque piquant : base sombre, bande crème, pointe sombre
      const a = Math.atan2(y - 7, x - 3) - .62 + (h() - .5) * .35, l = 4.2 + h() * 2.8, ca = Math.cos(a), sa = Math.sin(a);
      const P = k => [x + ca * l * k, y + sa * l * k];
      c.strokeStyle = '#1e1610'; c.lineWidth = .7; c.beginPath(); c.moveTo(x, y); c.lineTo(...P(1)); c.stroke();
      c.strokeStyle = h() < .6 ? '#b8a68c' : '#8f7f68'; c.lineWidth = .45; c.beginPath(); c.moveTo(...P(.42)); c.lineTo(...P(.78)); c.stroke();
    }
    volume(c, pd, [x0, y0 - 5, x1 + 3, y1], .9);
    // collier fin aux couleurs du clan (comme les autres animaux), entre la tête et les piquants
    c.strokeStyle = '#140e08'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(10.6, -3.6); c.quadraticCurveTo(12.4, 1, 11.2, 6); c.stroke();
    c.strokeStyle = equipe(camp); c.lineWidth = 1.1; c.stroke();
    c.restore();
    patte(-6, 0, '#33261c'); patte(9.5, Math.PI, '#33261c');                            // pattes de devant
    return {};
  }

  // ---------------------------------------------------------------- RONCES : tiges, épines, feuilles, mûres
  function tige(c, pts, l0, l1, coul = '#4a2a22') {
    membre(c, pts, [l0, l1], coul, '#120a08');
    c.strokeStyle = 'rgba(190,120,100,.35)'; c.lineWidth = .35; c.beginPath(); c.moveTo(pts[0][0] - .4, pts[0][1] - .4); for (const [x, y] of pts.slice(1, -1)) c.lineTo(x - .4, y - .4); c.stroke(); // reflet
    for (let i = 1; i < pts.length - 1; i++) {                                         // épines recourbées, pointe claire
      if (h() < .3) continue;
      const [x, y] = pts[i], [x2, y2] = pts[i + 1], a = Math.atan2(y2 - y, x2 - x) + (i % 2 ? -1.3 : 1.3), s = 1.1 + h() * .8, w = l0 + (l1 - l0) * i / pts.length;
      const bx = x + Math.cos(a) * w * .35, by = y + Math.sin(a) * w * .35;
      c.fillStyle = '#5a2a20'; c.beginPath(); c.moveTo(bx - Math.sin(a) * .7, by + Math.cos(a) * .7); c.lineTo(bx + Math.cos(a) * s, by + Math.sin(a) * s); c.lineTo(bx + Math.sin(a) * .7, by - Math.cos(a) * .7); c.fill();
    }
  }
  function feuille(c, x, y, a, s) {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
    const p = new Path2D(); p.moveTo(0, 0); for (let i = 0; i <= 8; i++) { const t = i / 8, w = Math.sin(t * Math.PI) * 1.7 + (i % 2 ? .3 : 0); p.lineTo(t * 5, -w); } for (let i = 8; i >= 0; i--) { const t = i / 8, w = Math.sin(t * Math.PI) * 1.7 + (i % 2 ? .3 : 0); p.lineTo(t * 5, w); } p.closePath();
    c.fillStyle = '#0e100a'; c.lineWidth = .5; c.strokeStyle = '#0e100a'; c.stroke(p);
    const g = c.createLinearGradient(0, -2, 0, 2); g.addColorStop(0, '#46503a'); g.addColorStop(1, '#262c1e'); c.fillStyle = g; c.fill(p);
    c.strokeStyle = 'rgba(160,170,130,.45)'; c.lineWidth = .25; c.beginPath(); c.moveTo(0, 0); c.lineTo(4.6, 0); for (const k of [1.4, 2.6, 3.6]) { c.moveTo(k, 0); c.lineTo(k + .8, -1.1); c.moveTo(k, 0); c.lineTo(k + .8, 1.1); } c.stroke();
    c.restore();
  }
  function mures(c, x, y) {
    for (let i = 0; i < 7; i++) { const a = i * .9, px = x + Math.cos(a) * .9 * (i ? 1 : 0), py = y + Math.sin(a) * .9 * (i ? 1 : 0);
      c.fillStyle = '#12070e'; c.beginPath(); c.arc(px, py, .75, 0, 7); c.fill(); c.fillStyle = 'rgba(200,150,190,.55)'; c.beginPath(); c.arc(px - .25, py - .25, .22, 0, 7); c.fill(); }
  }
  function souche(c, pts, coul) { // masse de bois : écorce et fissures
    const p = forme(c, pts, coul, '#0c0806', 1);
    c.save(); c.clip(p); c.lineCap = 'round';
    const [x0, y0, x1, y1] = boite(pts);
    for (let i = 0; i < 40; i++) { const x = x0 + h() * (x1 - x0), y = y0 + h() * (y1 - y0), l = 2 + h() * 4; c.strokeStyle = h() < .6 ? 'rgba(0,0,0,.4)' : 'rgba(210,170,130,.18)'; c.lineWidth = .35 + h() * .3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (h() - .5) * 2, y + l * .5, x + (h() - .5) * 1.5, y + l); c.stroke(); }
    c.restore(); return p;
  }

  // ---------------------------------------------------------------- MÈRE-RONCE
  function roncier(c, ph) {
    semer(53);
    const t = ph * Math.PI * 2;
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 6, 22, 5, 0, 0, 7); c.fill();
    const tiges = [];
    for (let i = 0; i < 17; i++) {                                                      // longues tiges qui partent de la souche
      const a = Math.PI * (1.02 + i / 16 * .96), sw = Math.sin(t + i * 1.3) * 1.4, R = 19 + (i % 3) * 3.5;
      const ox = Math.cos(a) * 7, oy = 2 + Math.sin(a) * 4, ex = Math.cos(a) * R + sw, ey = Math.sin(a) * (R * .9) + 1;
      tiges.push({ i, pts: courbe(ox, oy, ox * 1.4 + Math.cos(a) * 12 + sw * .5, oy - 12 - (i % 3) * 3, ex, ey + 3, 12), fond: i % 2 === 0 });
    }
    for (const g of tiges) if (g.fond) tige(c, g.pts, 2, .5, '#3a2019');            // tiges du fond, plus sombres
    souche(c, [[-15, 7], [-16, 1], [-12, -7], [-5, -11.5], [3, -11.8], [10, -8], [15, -1], [15.5, 6], [6, 8.6], [-6, 8.8]], '#2e2219');
    c.fillStyle = '#0a0604'; c.beginPath(); c.ellipse(0, -3, 7.2, 4.8, 0, 0, 7); c.fill(); // creux sombre (les yeux s'y allument en direct)
    const g = c.createRadialGradient(0, -2, 0, 0, -3, 7); g.addColorStop(0, 'rgba(120,20,16,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(0, -3, 7.2, 4.8, 0, 0, 7); c.fill();
    for (const [a, b, d, e] of [[-6, -6, -2, -4.6], [6, -6, 2, -4.6]]) { c.strokeStyle = '#1a0e0a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); } // arcades
    for (const g2 of tiges) if (!g2.fond) {
      tige(c, g2.pts, 2.4, .6);
      const [fx, fy] = g2.pts[7], [nx, ny] = g2.pts[8]; if (g2.i % 3 !== 1) feuille(c, fx, fy, Math.atan2(ny - fy, nx - fx) + (g2.i % 2 ? .8 : -.8), .9);
      if (g2.i % 4 === 1) mures(c, ...g2.pts[10]);
    }
    for (const [x, y, a] of [[-12, 4, -2.6], [11, 3, -.4], [-4, 7, -1.9]]) feuille(c, x, y, a, 1.1);
    return {};
  }

  // ---------------------------------------------------------------- RACINE
  function racine(c) {
    semer(71);
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 8, 18, 3.5, 0, 0, 7); c.fill();
    for (const [x, d] of [[-15, -1], [15, 1]]) for (let k = 0; k < 3; k++) membre(c, [[x, 8], [x + d * (2 + k * 2), 9 + k * .4], [x + d * (4 + k * 3), 9.6]], [1.6, .4], '#3a2a1c'); // radicelles dans le sol
    const arc = courbe(-15, 9, -14, -18, 0, -13, 10).concat(courbe(0, -13, 14, -16, 15, 9, 10).slice(1));
    const larg = arc.map((_, i) => 7.5 - Math.sin(i / (arc.length - 1) * Math.PI) * 3.2);
    c.lineCap = 'round';
    for (const [coul, k] of [['#0c0806', 1.12], ['#3e2c1e', .92], ['#56402c', .5]]) for (let i = 0; i < arc.length - 1; i++) { c.strokeStyle = coul; c.lineWidth = larg[i] * k; c.beginPath(); c.moveTo(arc[i][0], arc[i][1] - (k < .6 ? 1.2 : 0)); c.lineTo(arc[i + 1][0], arc[i + 1][1] - (k < .6 ? 1.2 : 0)); c.stroke(); }
    for (let i = 1; i < arc.length - 1; i++) { const [x, y] = arc[i]; for (let k = 0; k < 2; k++) { c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = .4; c.beginPath(); c.moveTo(x - 1.5 + h() * 3, y - 2 + h() * 3); c.lineTo(x - 1.5 + h() * 3, y - 1 + h() * 3); c.stroke(); } } // fissures de l'écorce
    for (const i of [3, 6, 15, 18]) { const [x, y] = arc[i]; feuille(c, x, y - 1, -1.6 + (i > 10 ? .9 : -.9), .7); }
    tige(c, courbe(-9, -6, -14, -12, -18, -9, 5), 1.6, .5); tige(c, courbe(9, -6, 13, -13, 18, -10, 5), 1.6, .5); // petites ronces qui en sortent
    const nd = c.createRadialGradient(0, -13, 0, 0, -13, 4.4); nd.addColorStop(0, '#3a0c0c'); nd.addColorStop(1, '#140806'); c.fillStyle = nd; c.beginPath(); c.arc(0, -13, 4.2, 0, 7); c.fill(); // nœud (la lueur rouge s'allume en direct)
    for (let k = 0; k < 9; k++) { const [x, y] = arc[2 + Math.floor(h() * (arc.length - 4))]; c.fillStyle = h() < .5 ? 'rgba(52,74,36,.85)' : 'rgba(70,96,44,.8)'; c.beginPath(); c.arc(x + (h() - .5) * 3, y - 2 - h() * 1.5, .5 + h() * .6, 0, 7); c.fill(); } // mousse sur l'écorce
    return {};
  }

  // ---------------------------------------------------------------- CŒUR DE RONCES
  function coeur(c) {
    semer(89);
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 6, 15, 4, 0, 0, 7); c.fill();
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1.05 + i / 8 * .9); tige(c, courbe(Math.cos(a) * 5, 5, Math.cos(a) * 11, Math.sin(a) * 6, Math.cos(a) * 17, Math.sin(a) * 14 + 2, 6), 2.2, .7, '#3a2019'); } // couronne d'épines
    const P = [[0, -9], [4, -13], [9, -12.5], [11.5, -7.5], [10, -1.5], [5, 3.5], [0, 6], [-5, 3.5], [-10, -1.5], [-11.5, -7.5], [-9, -12.5], [-4, -13]];
    const p = lisse(P);
    c.strokeStyle = '#1a0406'; c.lineWidth = 1.2; c.stroke(p);
    const g = c.createRadialGradient(-3.5, -8, 0, 0, -4, 13); g.addColorStop(0, '#c23a3a'); g.addColorStop(.45, '#7a1820'); g.addColorStop(1, '#2a0508'); c.fillStyle = g; c.fill(p);
    c.save(); c.clip(p); c.lineCap = 'round';
    const veine = (x, y, a, l, w) => { if (l < 1.2) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; c.strokeStyle = 'rgba(30,2,6,.7)'; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + x2) / 2 + (h() - .5) * 2, (y + y2) / 2, x2, y2); c.stroke(); veine(x2, y2, a - .5, l * .62, w * .7); veine(x2, y2, a + .45, l * .58, w * .7); };
    veine(1, -12, 1.9, 6, 1); veine(-6, -11, 1.3, 5, .8);                              // veines qui se ramifient
    c.fillStyle = 'rgba(255,200,190,.35)'; c.beginPath(); c.ellipse(-5, -9.5, 2.8, 1.6, -.6, 0, 7); c.fill(); c.fillStyle = 'rgba(255,240,235,.6)'; c.beginPath(); c.ellipse(-5.6, -10, .9, .5, -.6, 0, 7); c.fill(); // reflet humide
    c.restore();
    tige(c, courbe(-12, -4, -2, -15, 12, -6, 8), 1.8, 1.1, '#3a2019'); tige(c, courbe(-11, 1, 0, 6, 11, -2, 7), 1.6, 1, '#3a2019'); // ronces enroulées par-dessus
    return {};
  }

  // ---------------------------------------------------------------- GRONDEBOIS (ours) et MÂCHEFER (glouton)
  // On part du vrai dessin de l'animal (image en cache, avec la marche) et on ajoute ce qui en fait un boss :
  // fourrure plus sombre et grisonnante, cicatrices, oreille déchirée ; tant qu'il est ensorcelé, des ronces lui serrent le cou.
  const ANIMAL = {
    grondebois: { type: 'tank', teinte: .24, gris: [[-22, -21, 30, 9, 150], [19, -15, 8, 7, 40]], balafres: [[15.5, -18.5, 19.8, -9], [2, -16.5, 5.6, -8.5], [4.4, -17.2, 8, -9.2], [6.8, -17.6, 10.2, -10]],
                  ronces: [[[9.5, -19], [13, -12], [15.5, -4]], [[15, -19], [11.5, -12], [10.5, -4.5]], [[4, -21.5], [-2, -17], [-8, -19]]], oreille: [21.9, -22.9] },
    machefer:   { type: 'ratel', teinte: .14, gris: [[18, -9, 12, 6, 50], [-10, -12, 26, 4, 70]], balafres: [[22.8, -8.6, 26.4, -.4], [8, -9.5, 10.6, -2.5]],
                  ronces: [[[13.5, -10], [16.5, -4], [17.5, 2.5]], [[18, -10], [15, -3.5], [14, 2.5]], [[2, -12.5], [-4, -9.5], [-10, -12]]], oreille: [22.6, -9.4] }
  };
  function bossAnimal(g, skin, img, yr, camp) {
    const A = ANIMAL[skin], B = SPR, k = CONFIG.apparence.tailleAnimaux || 1;
    const L = document.createElement('canvas'); L.width = CB.w * CB.res; L.height = CB.h * CB.res;
    const l = L.getContext('2d'); l.scale(CB.res, CB.res); l.translate(-CB.x, -CB.y);
    l.drawImage(spriteAnimal(A.type, camp, img), B.x * k, B.y * k, B.w * k, B.h * k);
    l.globalCompositeOperation = 'source-atop';                                      // tout ce qui suit reste SUR l'animal
    l.fillStyle = `rgba(18,10,4,${A.teinte})`; l.fillRect(CB.x, CB.y, CB.w, CB.h);   // pelage plus sombre
    l.lineCap = 'round';
    for (const [x0, y0, w, hh, n] of A.gris) for (let i = 0; i < n; i++) {            // poils grisonnants (vieux guerrier)
      const x = x0 + h() * w, y = y0 + h() * hh, a = Math.PI - .25 + (h() - .5) * .6, L2 = 1.2 + h() * 1.8;
      l.strokeStyle = `rgba(214,206,190,${.25 + h() * .25})`; l.lineWidth = .35; l.beginPath(); l.moveTo(x, y); l.lineTo(x + Math.cos(a) * L2, y + Math.sin(a) * L2); l.stroke();
    }
    for (const [a, b, d, e] of A.balafres) {                                          // cicatrices : creux sombre et peau rosée
      l.strokeStyle = 'rgba(30,10,6,.65)'; l.lineWidth = 1; l.beginPath(); l.moveTo(a, b); l.quadraticCurveTo((a + d) / 2 + .8, (b + e) / 2, d, e); l.stroke();
      l.strokeStyle = 'rgba(214,150,138,.85)'; l.lineWidth = .45; l.beginPath(); l.moveTo(a, b); l.quadraticCurveTo((a + d) / 2 + .8, (b + e) / 2, d, e); l.stroke();
    }
    l.globalCompositeOperation = 'destination-out';                                   // oreille déchirée (petite entaille)
    const [ox, oy] = A.oreille; l.beginPath(); l.moveTo(ox - .9, oy - 1.4); l.lineTo(ox + .2, oy + .7); l.lineTo(ox + 1.1, oy - 1.4); l.fill();
    l.globalCompositeOperation = 'source-over';
    g.drawImage(L, CB.x, CB.y, CB.w, CB.h);
    if (yr) for (const [p0, p1, p2] of A.ronces) tige(g, courbe(...p0, ...p1, ...p2, 7), 1.5, .8, '#3a1d16'); // ronces du sortilège (disparaissent à la libération)
    return {};
  }

  const DESSINS = { vipere, crapaud, herisson, roncier, racine, coeur, grondebois: 1, machefer: 1 };
  // Image en cache d'une créature (image 0 = au repos, 1..n = animation)
  function sprite(skin, camp, img, yr) {
    const cle = `${skin}|${camp}|${img}${yr ? '|yr' : ''}`;
    if (cache[cle]) return cache[cle];
    const t = document.createElement('canvas'); t.width = CB.w * CB.res; t.height = CB.h * CB.res;
    const g = t.getContext('2d'); g.scale(CB.res, CB.res); g.translate(-CB.x, -CB.y);
    semer(97);
    const n = NB[skin], meta = ANIMAL[skin] ? bossAnimal(g, skin, img, yr, camp) : DESSINS[skin](g, img ? img / (n + 1) : 0, yr, camp) || {};
    const im = typeof contourAnimal === 'function' ? contourAnimal(t) : t;
    return (cache[cle] = { im, meta });
  }
  function prechauffer(skin, camp, yr) { // prépare les autres images quand le navigateur ne fait rien
    const k = `${skin}|${camp}|${yr}`; if (prets[k]) return; prets[k] = 1;
    const file = []; for (let i = 1; i <= NB[skin]; i++) file.push(i);
    const suite = d => { while (file.length && (!d || d.timeRemaining() > 8)) sprite(skin, camp, file.shift(), yr); if (file.length) (window.requestIdleCallback || setTimeout)(suite, window.requestIdleCallback ? { timeout: 800 } : 30); };
    (window.requestIdleCallback || setTimeout)(suite, window.requestIdleCallback ? { timeout: 800 } : 30);
  }

  // Dessine la créature u (rend false si ce skin n'a pas de version réaliste)
  function dessiner(c, u, bouge) {
    if (!DESSINS[u.skin]) return false;
    const T = etat.temps, n = NB[u.skin], yr = typeof ensorcele === 'function' && ensorcele(u.camp);
    let img = 0;
    if (u.skin === 'roncier') img = Math.floor((T * .45) % 1 * (n + 1));
    else if (u.skin === 'crapaud') img = bouge && Math.abs(Math.sin(u.anim)) > .45 ? 1 : 0;
    else if (bouge && n) img = 1 + Math.floor((((u.anim || 0) / (Math.PI * 2)) % 1 + 1) % 1 * n) % n;
    if (ANIMAL[u.skin]) img = Math.min(img, CONFIG.apparence.imagesPas);
    const s = sprite(u.skin, u.camp, img, yr); prechauffer(u.skin, u.camp, yr);
    c.save();
    if (u.skin === 'crapaud' && bouge) c.translate(0, -Math.abs(Math.sin(u.anim)) * 2.2);            // il avance par bonds
    if (u.skin === 'coeur') { const k = 1 + Math.sin(T * 4) * .03; c.translate(0, -3); c.scale(k, k); c.translate(0, 3); } // il bat
    if (u.skin === 'coeur' || u.skin === 'racine') { const y = u.skin === 'coeur' ? -4 : -13, r = u.skin === 'coeur' ? 15 : 5.5; const g = c.createRadialGradient(0, y, 0, 0, y, r * 1.5), a = .3 + .15 * Math.sin(T * (u.skin === 'coeur' ? 4 : 3)); g.addColorStop(0, `rgba(230,60,40,${a})`); g.addColorStop(1, 'rgba(230,60,40,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, y, r * 1.5, 0, 7); c.fill(); }
    c.drawImage(s.im, CB.x, CB.y, CB.w, CB.h);
    // petits effets en direct (presque gratuits)
    if (u.skin === 'vipere' && Math.sin(T * 2.3) > -.3) {                             // langue fourchue qui sort
      const { hx, hy, ha } = s.meta, l = (Math.sin(T * 7) + 1) * .5;
      c.save(); c.translate(hx, hy); c.rotate(ha); c.strokeStyle = '#b52a30'; c.lineWidth = .6; c.lineCap = 'round';
      const e = 14.5 + l * 2.5; c.beginPath(); c.moveTo(11.6, .5); c.lineTo(e, .6); c.lineTo(e + 1.8, -.8); c.moveTo(e, .6); c.lineTo(e + 1.8, 1.9); c.stroke(); c.restore();
    }
    if (u.skin === 'crapaud' && !bouge) { c.globalAlpha = .5; ovale(c, 15.5, 3.4, 3.2, .8 + (Math.sin(T * 3) + 1) * .45, '#cfc496'); c.globalAlpha = 1; } // gorge qui gonfle
    if (u.skin === 'roncier') for (const x of [-3.4, 3.4]) { rond(c, x, -3.4, 1.5, '#d8221a'); rond(c, x - .4, -3.8, .4, '#ffb08a'); } // yeux rouges (sans halo)
    if (u.skin === 'racine') rond(c, 0, -13, 1.8, '#ff7a5a');
    c.restore();
    return true;
  }
  return { dessiner, sprite };
})();
