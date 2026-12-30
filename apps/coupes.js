/*
 * COUPES : paliers des deux coupes de la salle des trophées, lus dans « Mes tables : calcul mental » (clé tables-6e-suivi).
 * Il faut atteindre le niveau dans les trois opérations : addition, soustraction et multiplication.
 *   calcul mental : cases vertes, donc ceintures jaune, verte, marron, noire. Le meilleur niveau est gardé (cc), même si la ceinture redescend.
 *   automatismes : record au défi d'une minute sur toutes les tables (« add|tout », « sub|tout », « mul|tout »).
 * Rend 0 (aucune coupe), 1 bronze, 2 argent, 3 or, 4 platine.
 */
window.COUPES = (() => {
  "use strict";
  const OPS = ["add", "sub", "mul"], CEINTURES = [15, 50, 85, 100], NOMS = ["jaune", "verte", "marron", "noire"], POINTS = [10, 15, 20, 25];
  const lire = () => { try { const x = JSON.parse(localStorage.getItem("tables-6e-suivi")); return x && typeof x === "object" ? x : {}; } catch { return {}; } };
  // une case est verte quand la dernière réponse est juste et que le calcul a été réussi vite deux jours différents
  const vertes = (x, op) => Object.entries(x.j?.[op] || {}).filter(([k, d]) => d && d[1] > d[0] && /[vl]$/.test(x.f?.[op]?.[k] || "")).length;
  const palier = (n, seuils) => seuils.filter(s => n >= s).length;
  function etat() {
    const x = lire(), points = OPS.map(op => Number(x.rec?.[op + "|tout"]) || 0);
    return { calcul: palier(Math.max(Number(x.cc) || 0, Math.min(...OPS.map(op => vertes(x, op)))), CEINTURES), auto: palier(Math.min(...points), POINTS), points };
  }
  const but = (m, p) => m === "calcul" ? `la ceinture ${NOMS[p]} en addition, en soustraction et en multiplication` : `${POINTS[p]} points au défi d’une minute sur toutes les tables d’addition, de soustraction et de multiplication`;
  return { etat, but };
})();
