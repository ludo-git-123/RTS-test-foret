// =====================================================================
// 3. CARTE, OBSTACLES ET PATHFINDING (A*)
// =====================================================================
const GC = 40, GW = Math.ceil(L / GC), GH = Math.ceil(H / GC), MARGE = 14;
const bloque = new Uint8Array(GW * GH);

// Grille des cases bloquées : rochers, gisements, bâtiments
function construireGrille() {
  for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
    const cx = gx * GC + GC / 2, cy = gy * GC + GC / 2;
    let b = OBSTACLES.some(o => Math.hypot(cx - o.x, cy - o.y) < o.r + MARGE) || MURETS.some(o => Math.hypot(cx - o.x, cy - o.y) < o.r + MARGE);
    if (!b) b = etat.noeuds.some(n => Math.hypot(cx - n.x, cy - n.y) < CONFIG.noeudRayon + 6);
    if (!b) b = etat.batiments.some(t => { const h = tailleBat(t) + MARGE; return Math.abs(cx - t.x) < h && Math.abs(cy - t.y) < h; });
    if (!b) b = cx < BX0 + 8 || cx > BX1 - 8 || cy < BY0 + 8 || cy > BY1 - 8; // hors de la zone jouable : jamais de chemin par là
    bloque[gx + gy * GW] = b ? 1 : 0;
  }
}
const cellule = (x, y) => clamp(Math.floor(x / GC), 0, GW - 1) + clamp(Math.floor(y / GC), 0, GH - 1) * GW;

// Case libre la plus proche (parcours en largeur)
function libreProche(i) {
  if (!bloque[i]) return i;
  const vu = new Uint8Array(GW * GH), file = [i]; vu[i] = 1;
  for (let k = 0; k < file.length; k++) {
    const c = file[k], x = c % GW, y = (c / GW) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue;
      const n = nx + ny * GW;
      if (vu[n]) continue;
      if (!bloque[n]) return n;
      vu[n] = 1; file.push(n);
    }
  }
  return i;
}

// Ligne droite praticable ? (on tolère le départ et l'arrivée dans la marge)
function ligneLibre(x1, y1, x2, y2) {
  const d = Math.hypot(x2 - x1, y2 - y1), n = Math.ceil(d / 12);
  for (let i = 1; i < n; i++) {
    const x = x1 + (x2 - x1) * i / n, y = y1 + (y2 - y1) * i / n;
    if (bloque[cellule(x, y)] && Math.hypot(x - x1, y - y1) > GC && Math.hypot(x - x2, y - y2) > GC) return false;
  }
  return true;
}

const gScore = new Float32Array(GW * GH), parent = new Int32Array(GW * GH);
const vuA = new Uint32Array(GW * GH), fermeA = new Uint32Array(GW * GH);
let passe = 0;
const VOISINS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];

function aEtoile(sx, sy, tx, ty) {
  const s = libreProche(cellule(sx, sy)), cibleOrig = cellule(tx, ty), t = libreProche(cibleOrig);
  const fin = bloque[cibleOrig] ? { x: (t % GW) * GC + GC / 2, y: ((t / GW) | 0) * GC + GC / 2 } : { x: tx, y: ty };
  if (s === t) return [fin];
  passe++;
  const tX = t % GW, tY = (t / GW) | 0;
  const h = i => { const dx = Math.abs(i % GW - tX), dy = Math.abs(((i / GW) | 0) - tY); return dx + dy + (Math.SQRT2 - 2) * Math.min(dx, dy); };
  // Tas binaire (file de priorité) sur f = g + h
  const tasI = [], tasF = [];
  const pousser = (i, f) => {
    let k = tasI.length; tasI.push(i); tasF.push(f);
    while (k > 0) { const p = (k - 1) >> 1; if (tasF[p] <= f) break; tasI[k] = tasI[p]; tasF[k] = tasF[p]; k = p; }
    tasI[k] = i; tasF[k] = f;
  };
  const retirer = () => {
    const top = tasI[0], li = tasI.pop(), lf = tasF.pop();
    if (tasI.length) {
      let k = 0;
      for (;;) {
        let c = 2 * k + 1; if (c >= tasI.length) break;
        if (c + 1 < tasI.length && tasF[c + 1] < tasF[c]) c++;
        if (tasF[c] >= lf) break;
        tasI[k] = tasI[c]; tasF[k] = tasF[c]; k = c;
      }
      tasI[k] = li; tasF[k] = lf;
    }
    return top;
  };
  vuA[s] = passe; gScore[s] = 0; parent[s] = -1; pousser(s, h(s));
  let trouve = false, iter = 0;
  while (tasI.length && iter++ < 8000) {
    const c = retirer();
    if (fermeA[c] === passe) continue;
    fermeA[c] = passe;
    if (c === t) { trouve = true; break; }
    const x = c % GW, y = (c / GW) | 0;
    for (const [dx, dy, cout] of VOISINS) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue;
      const n = nx + ny * GW;
      if (bloque[n] || fermeA[n] === passe) continue;
      if (dx && dy && (bloque[x + dx + y * GW] || bloque[x + (y + dy) * GW])) continue; // pas de coupe de coin
      const g = gScore[c] + cout;
      if (vuA[n] !== passe || g < gScore[n]) { vuA[n] = passe; gScore[n] = g; parent[n] = c; pousser(n, g + h(n)); }
    }
  }
  if (!trouve) return null;
  const pts = [];
  for (let c = t; c !== -1 && c !== s; c = parent[c]) pts.push({ x: (c % GW) * GC + GC / 2, y: ((c / GW) | 0) * GC + GC / 2 });
  pts.reverse(); pts[pts.length - 1] = fin;
  // Lissage : on saute les points intermédiaires quand la ligne droite est libre
  const lisse = []; let ox = sx, oy = sy, k = 0;
  while (k < pts.length) {
    let j = Math.min(pts.length - 1, k + 30);
    while (j > k && !ligneLibre(ox, oy, pts[j].x, pts[j].y)) j--;
    lisse.push(pts[j]); ox = pts[j].x; oy = pts[j].y; k = j + 1;
  }
  return lisse;
}

function allerA(u, x, y) {
  x = clamp(x, BX0 + 10, BX1 - 10); y = clamp(y, BY0 + 10, BY1 - 10);
  if (CONFIG.unites[u.type].vole || u.vipereT > 0 || u.esprit > 0) { u.chemin = [{ x, y }]; u.coince = 0; return; } // il vole : tout droit
  u.chemin = ligneLibre(u.x, u.y, x, y) ? [{ x, y }] : (aEtoile(u.x, u.y, x, y) || [{ x, y }]);
  u.coince = 0;
}

// =====================================================================
// 4. BROUILLARD DE GUERRE
// =====================================================================
const FC = CONFIG.brouillard.cellule, FW = Math.ceil(L / FC), FH = Math.ceil(H / FC);
const visible = new Uint8Array(FW * FH);
const fogCanvas = document.createElement('canvas'); fogCanvas.width = FW; fogCanvas.height = FH;
const fogCtx = fogCanvas.getContext('2d');
const fogImg = fogCtx.createImageData(FW, FH);
for (let i = 0; i < FW * FH; i++) { const [r, g, b] = CONFIG.couleurs.brouillard; fogImg.data[i * 4] = r; fogImg.data[i * 4 + 1] = g; fogImg.data[i * 4 + 2] = b; }
const celluleF = (x, y) => clamp(Math.floor(x / FC), 0, FW - 1) + clamp(Math.floor(y / FC), 0, FH - 1) * FW;
const estVisible = (x, y) => visible[celluleF(x, y)] === 1;
const estExplore = (x, y) => etat.explore[celluleF(x, y)] === 1;

function majBrouillard() {
  visible.fill(0);
  const marquer = (x, y, r) => {
    const x0 = Math.max(0, Math.floor((x - r) / FC)), x1 = Math.min(FW - 1, Math.floor((x + r) / FC));
    const y0 = Math.max(0, Math.floor((y - r) / FC)), y1 = Math.min(FH - 1, Math.floor((y + r) / FC));
    for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
      if (Math.hypot((gx + .5) * FC - x, (gy + .5) * FC - y) <= r) { const i = gx + gy * FW; visible[i] = 1; etat.explore[i] = 1; }
    }
  };
  for (const u of etat.unites) if (u.camp === 'bleu') { const T = CONFIG.unites[u.type], R = RELIEFS.length && !T.vole ? reliefEn(u.x, u.y) : null; marquer(u.x, u.y, R ? T.vision * R.vision : T.vision); } // le relief agrandit la vue
  for (const b of etat.batiments) if (b.camp === 'bleu') marquer(b.x, b.y, CONFIG.batiments[b.type].vision);
  if (etat.creatif && !etat.creatifBrouillard) { visible.fill(1); etat.explore.fill(1); } // mode créatif : pas de brouillard (sauf si Ludo l'a activé avec le bouton)
  for (let i = 0; i < FW * FH; i++) fogImg.data[i * 4 + 3] = visible[i] ? 0 : etat.explore[i] ? CONFIG.brouillard.opaciteExplore : CONFIG.brouillard.opaciteInconnu;
  fogCtx.putImageData(fogImg, 0, 0);
}

// =====================================================================
// 5. ÉCRAN, CAMÉRA ET MINIMAP
// =====================================================================
const canvas = document.getElementById('jeu');
const ctx = canvas.getContext('2d');
let dpr = 1;

const zoomParDefaut = () => clamp(Math.min(innerWidth / 1100, innerHeight / 700), 0.6, 1.3);
function redimensionner() {
  dpr = window.devicePixelRatio || 1;
  canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
  document.getElementById('raccourcis').style.bottom = (rectMinimap().h + 30) + 'px'; // juste au-dessus de la minimap
  if (etat) limiterCamera();
}
const versMonde = (sx, sy) => ({ x: etat.cam.x + sx / etat.cam.z, y: etat.cam.y + sy / etat.cam.z });
function limiterCamera() {
  const c = etat.cam, vw = innerWidth / c.z, vh = innerHeight / c.z, m = 0; // la caméra ne dépasse pas le bord : on ne voit pas la bande hors carte
  c.x = vw >= BX1 - BX0 ? (BX0 + BX1 - vw) / 2 : clamp(c.x, BX0 - m, BX1 - vw + m);
  c.y = vh >= BY1 - BY0 ? (BY0 + BY1 - vh) / 2 : clamp(c.y, BY0 - m, BY1 - vh + m);
}
function centrerCamera(x, y) { etat.cam.x = x - innerWidth / 2 / etat.cam.z; etat.cam.y = y - innerHeight / 2 / etat.cam.z; limiterCamera(); }
function centrerSurQG() { const qg = etat.batiments.find(b => b.camp === 'bleu' && b.type === 'qg' && (!etat.mode.multi || b.j === COOP.moi)) || etat.batiments.find(b => b.camp === 'bleu' && b.type === 'qg') || etat.batiments.find(b => b.camp === 'bleu'); if (qg) centrerCamera(qg.x + 250, qg.y - 200); }

function rectMinimap() { const w = Math.min(240, innerWidth * 0.36), h = w * (BY1 - BY0) / (BX1 - BX0); return { x: innerWidth - w - 12, y: innerHeight - h - 12, w, h }; } // la minimap montre la zone jouable
const dansRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
const minimapVersMonde = (x, y, r) => ({ x: BX0 + (x - r.x) / r.w * (BX1 - BX0), y: BY0 + (y - r.y) / r.h * (BY1 - BY0) });

// Fond de la minimap (sol et rochers), dessiné une seule fois
const terrain = document.createElement('canvas'); terrain.width = 320; terrain.height = 200;
function dessinerTerrain() { // refait à chaque changement de carte
  const t = terrain.getContext('2d'), k = 320 / L;
  const A = ambiance();
  t.fillStyle = A.herbe; t.fillRect(0, 0, 320, 200);
  OBSTACLES.forEach((o, i) => { t.fillStyle = estEtang(i) ? A.eau : A.roche[0]; t.beginPath(); t.arc(o.x * k, o.y * k, o.r * k * 0.95, 0, Math.PI * 2); t.fill(); });
}
