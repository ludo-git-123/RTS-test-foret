// =====================================================================
// 10. BOUCLE DE JEU
// =====================================================================
let avant = performance.now(), chronoBrouillard = 0;
function boucle(maintenant) {
  const dt = Math.min(0.05, (maintenant - avant) / 1000); // évite les sauts si l'onglet était caché
  avant = maintenant;
  if (!enPause) {
    majCamera(dt);
    if (estInvite()) { coopMajInvite(dt); majAmbiance(dt); } // coop : l'invité ne calcule pas la partie, il la reçoit
    else if (etat.creatif) majFauconCreatif(dt);
    else if (!pauseJeu && !etat.creatif) { // vitesse ×1,5, ×2 ou ×3 : plusieurs petits pas par image pour rester précis
      const n = Math.ceil(vitesse); // ×1 : 1 pas ; ×1,5 et ×2 : 2 petits pas ; ×3 : 3 petits pas
      for (let i = 0; i < n; i++) mettreAJour(dt * vitesse / n);
      majAmbiance(dt * vitesse);
    }
  }
  coopMajHote(dt);
  majMusique(dt);
  if ((chronoBrouillard -= dt) <= 0) { majBrouillard(); chronoBrouillard = 0.1; }
  try { majInterface(dt); dessiner(); } catch (e) { console.error(e); } // une erreur de dessin ne doit jamais figer tout le jeu
  requestAnimationFrame(boucle);
}

function demarrer(donnees) {
  redimensionner();
  // Reprend la partie en cours si la page est mise à jour, sinon nouvelle partie
  // Une partie en cours est reprise directement ; sinon on affiche le menu (la carte reste en fond)
  if (donnees && donnees.version === 7 && Array.isArray(donnees.batiments) && donnees.lancee) {
    etat = donnees; chargerCarte(etat.carte || 'clairiere'); construireGrille(); indexer(); limiterCamera();
    document.getElementById('menu').classList.remove('on'); enPause = false;
    if (etat.fin) { enPause = true; afficherFin(); }
  } else { nouvellePartie(); enPause = true; ecranMenu('accueil'); } // menu principal, sans partie derrière
  majBrouillard();
  appliquerCouleurClan(); majClanHUD(); majOptionsMenu(); initDecor();
  $('ico-bois').src = icone('bois');
  addEventListener('resize', redimensionner);
  requestAnimationFrame(boucle);
}

window.claude?.hot?.snapshot?.(() => etat);
setTimeout(prechaufferSprites, 300); // images des animaux préparées pendant le menu
window.claude?.hot?.ready ? window.claude.hot.ready(demarrer) : demarrer(window.claude?.hot?.data ?? {});
