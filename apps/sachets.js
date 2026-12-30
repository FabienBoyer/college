/*
 * SACHETS : le lien entre les exercices de 6e et l'album de cartes (album-maths.html).
 *
 * Règles : un exercice compte quand il est réussi dans « Je m'entraîne seul », au premier ou au deuxième essai.
 * Un même niveau d'une partie compte une fois par jour. Cinq exercices donnent un sachet de cinq cartes.
 * Le premier exercice réussi de la semaine (du lundi au dimanche) donne en plus le sachet de la semaine, qui ne s'accumule pas.
 * Le compteur est commun à tous les chapitres de 6e et ne revient pas à zéro le soir.
 * Un chapitre dont tous les niveaux ont été réussis donne sa statuette (salle-trophees.html) et sa carte légendaire, une seule fois.
 *
 * Dans une application :
 *   SACHETS.chapitre(nom, [[partie, nombre de niveaux], …])   une fois, au départ
 *   SACHETS.compteur(element, resume)                          pour afficher le compteur
 *   SACHETS.exercice(partie, niveau, reussi)                   à la fin d'un exercice fait seul ;
 *     l'encadré est alors placé juste avant la correction, pour que l'élève le voie
 *
 * L'élève se connecte à son compte dans l'album (compte.js) : ses exercices sont alors enregistrés en ligne. Les sachets gagnés attendent dans la mémoire CLE : l'album les ramasse quand il s'ouvre.
 * Le compteur ne s'affiche que si l'album est ouvert aux élèves, ou si le professeur est connecté.
 */
window.SACHETS = (() => {
  "use strict";
  const CLE = "album-maths-6e-exos", POUR_UN_SACHET = 5, ALBUM = "apps/album-maths.html";
  // L'ordre des chapitres ne doit pas changer : la sauvegarde de l'album les désigne par leur rang.
  const LEGENDAIRES = {
    "nombres-entiers-decimaux": "m-zero", "elements-geometrie": "m-euclide", "comparer-decimaux": "m-harriot",
    "angles-rapporteur": "mme-hypatie", "additions-soustractions-multiplications": "m-gauss", "symetrie-axiale": "mme-noether",
    "divisions-partages": "m-eratosthene", "triangles-6e": "mme-triangle-equilateral", "fractions-quotient": "mme-fraction",
    "comparer-fractions": "m-fibonacci", "perimetres-6e": "m-pi", "fractions-calculs": "m-brahmagupta",
    "proportionnalite-6e": "mm-proportionnalite", "cubes-volumes": "m-cube", "pourcentages-6e": "mme-pourcentage",
    "aires-6e": "m-heron", "representation-donnees": "mme-nightingale", "probabilites-6e": "m-pascal"
  };
  const UNIQUE = "m-euler"; // quand les 18 chapitres sont terminés
  let nom = "", niveaux = [], actif = false;
  // compte de l'élève : chargé ici pour ne pas avoir à l'ajouter dans chaque application
  const brancher = () => { if (window.COMPTE) { COMPTE.suivre(() => rafraichir()); rafraichir(); } };
  if (window.COMPTE) queueMicrotask(brancher);
  else if (document.currentScript) {
    const s = document.createElement("script"); s.src = new URL("compte.js", document.currentScript.src).href;
    s.onload = brancher; document.head.append(s);
  }
  const sansCompte = () => !!window.COMPTE && !COMPTE.qui() && !(window.MASQUE && MASQUE.prof);
  const boites = new Set();

  const jour = () => { const d = new Date(), z = n => String(n).padStart(2, "0"); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
  const lundi = () => { const d = new Date(), z = n => String(n).padStart(2, "0"); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
  const entier = (x, max) => Number.isInteger(x) && x > 0 ? Math.min(x, max) : 0;
  const textes = l => Array.isArray(l) ? [...new Set(l.filter(x => typeof x === "string"))] : [];
  /* n : compteur ; j et f : exercices déjà comptés ce jour-là ; r : niveaux réussis par chapitre ;
     w : lundi de la semaine du dernier sachet de la semaine ; d : chapitres déjà récompensés ; dt : date de fin de ces chapitres ({chapitre: "2026-12-30"}, montrée dans la salle des trophées) ; g et l : sachets et légendaires que l'album n'a pas encore ramassés. */
  function lire() {
    let e = {};
    try { e = JSON.parse(localStorage.getItem(CLE)) || {}; } catch { /* mémoire absente ou abîmée */ }
    const r = {};
    if (e.r && typeof e.r === "object") for (const c of Object.keys(LEGENDAIRES)) { const l = textes(e.r[c]); if (l.length) r[c] = l; }
    const j = jour(), d = textes(e.d).filter(c => LEGENDAIRES[c]), dt = {};
    if (e.dt && typeof e.dt === "object") for (const c of d) if (/^\d{4}-\d\d-\d\d$/.test(e.dt[c])) dt[c] = e.dt[c];
    return { n: entier(e.n, POUR_UN_SACHET - 1), j, f: e.j === j ? textes(e.f) : [], r, d, dt, w: /^\d{4}-\d\d-\d\d$/.test(e.w) ? e.w : "", g: entier(e.g, 999), l: textes(e.l), k: Array.isArray(e.k) ? e.k : [], kr: textes(e.kr) };
  }
  function ecrire(e) { try { localStorage.setItem(CLE, JSON.stringify(e)); return true; } catch { return false; } }
  const reussis = e => { const l = e.r[nom] || []; return niveaux.filter(k => l.includes(k)).length; };

  const style = document.createElement("style");
  style.textContent = `.sachets{border:1px solid #c79a45;border-left-width:5px;border-radius:6px;background:#fff8e3;color:#3d2a10;padding:.55em .9em;margin:0 0 1em}
    .sachets[hidden]{display:none}.sachets p{margin:.2em 0}.sachets .barre{display:flex;gap:4px;width:min(100%,420px);height:18px;box-sizing:border-box;margin:.3em 0 .5em;padding:3px;border:2px solid #a87a2a;border-radius:10px;background:#fff}
    .sachets .barre i{flex:1;border-radius:3px;background:#efe3c6}.sachets .barre i.on{background:#c98a1b}.sachets .barre i:first-child{border-radius:6px 3px 3px 6px}.sachets .barre i:last-child{border-radius:3px 6px 6px 3px}
    .sachets .barre.fine{height:14px;padding:2px;gap:0;overflow:hidden}.sachets .barre.fine i{border-radius:6px;background:#3f86c4;flex:none}
    .sachets a,.sachets button{border:0;font:inherit;cursor:pointer;display:inline-flex;align-items:center;min-height:44px;margin:.3em 0 .1em;padding:.3em 1em;border-radius:8px;background:#6b4312;color:#fff;font-weight:700;text-decoration:none}
    .sachets a.simple,.sachets button.simple{font-weight:400;display:inline;min-height:0;margin:0;padding:0;background:none;color:#1d3a8a;text-decoration:underline}
    .sachets a:focus-visible,.sachets button:focus-visible{outline:3px solid #1d3a8a;outline-offset:2px}
    @media print{.sachets{display:none!important}}`;
  document.head.append(style);

  const lien = t => `<p><a href="album-maths.html" target="album-maths">${t}</a></p>`;
  const salle = (t, ids) => `<p><a href="salle-trophees.html${ids ? "#" + ids : ""}" target="album-maths">${t}</a></p>`;
  function dessiner(b, message = b.message || "") {
    b.message = message; // gardé si l'album ramasse le sachet pendant ce temps dans un autre onglet
    b.el.hidden = !actif;
    if (!actif) return;
    if (sansCompte()) {
      b.el.innerHTML = `<p><b>Connecte-toi pour gagner des cartes.</b> Ton identifiant et ton code sont sur ton étiquette. Sans compte, tes exercices ne donnent pas de sachet.</p><p><button type="button" data-compte="oui">Me connecter</button></p>`;
      return;
    }
    const e = lire(), n = reussis(e), total = niveaux.length, attend = e.g;
    b.el.innerHTML = `<p><b>Mon prochain sachet :</b> ${e.n} exercice${e.n > 1 ? "s" : ""} sur ${POUR_UN_SACHET}</p><div class="barre" aria-hidden="true">${Array.from({ length: POUR_UN_SACHET }, (_, i) => `<i${i < e.n ? ' class="on"' : ""}></i>`).join("")}</div>`
      + `<p><b>Sachet de la semaine :</b> ${e.w === lundi() ? "tu l’as gagné. Le prochain sera disponible lundi." : "réussis un exercice pour le gagner."}</p>`
      + (b.resume ? `<p>Réussis cinq exercices dans « Je m’entraîne seul » pour gagner cinq cartes. Un même niveau compte une fois par jour.</p><p><b>Statuette et carte légendaire du chapitre :</b> ${e.d.includes(nom) ? "tu les as gagnées, bravo !" : `${n} niveau${n > 1 ? "x" : ""} réussi${n > 1 ? "s" : ""} sur ${total}.`}</p>${e.d.includes(nom) ? "" : `<div class="barre fine" aria-hidden="true"><i style="width:${100 * n / (total || 1)}%"></i></div>`}` : "")
      + (b.resume && window.COMPTE && COMPTE.qui() ? `<p>Compte : <b>${COMPTE.qui()}</b>. <button type="button" class="simple" data-compte="non">Ce n’est pas toi ?</button></p>` : "")
      + (e.k.length ? `<p><b>Ton professeur t’a fait un cadeau.</b></p>${attend || message ? "" : lien("Ouvrir mon album")}` : "")
      + (message || (attend ? lien(`Ouvrir mon album (${attend} sachet${attend > 1 ? "s" : ""} à ouvrir)`) : b.resume && !e.k.length ? lien("Voir mon album") : ""));
  }
  function rafraichir(message) { for (const b of boites) if (b.el.isConnected) dessiner(b, message); else boites.delete(b); }

  function chapitre(n, parties) {
    nom = n; niveaux = parties.flatMap(([id, k]) => Array.from({ length: k }, (_, i) => `${id}-${i + 1}`));
    const M = window.MASQUE;
    if (!LEGENDAIRES[n]) return;
    const allume = () => { actif = true; rafraichir(); };
    if (!M || M.prof || location.protocol === "file:") return allume();
    M.charger().then(etat => { const v = etat[ALBUM]; if (v === true || typeof v === "string" && v <= jour()) allume(); }).catch(() => { /* sans réponse, l'application marche sans les sachets */ });
  }
  function compteur(parent, resume = false) {
    const el = document.createElement("div"), b = { el, resume };
    el.className = "sachets"; el.setAttribute("aria-live", "polite"); el.hidden = true;
    el.addEventListener("click", ev => { const c = ev.target.closest("[data-compte]"); if (c) (c.dataset.compte === "oui" ? COMPTE.fenetre : COMPTE.changer)(); });
    parent.append(el); boites.add(b); dessiner(b);
    return el;
  }
  function exercice(partie, niveau, reussi) {
    if (!actif || sansCompte()) return;
    if (!reussi) return rafraichir("<p>Cet exercice ne compte pas, mais tu ne perds rien. Tu peux recommencer tout de suite avec d’autres nombres.</p>");
    const e = lire(), k = `${partie}-${niveau}`, dit = [], statuettes = [];
    const nouveau = !e.f.includes(`${nom}/${k}`);
    if (!(e.r[nom] ||= []).includes(k)) e.r[nom].push(k);
    if (nouveau) { e.f.push(`${nom}/${k}`); if (++e.n === POUR_UN_SACHET) { e.n = 0; e.g++; dit.push("<p><b>Tu as gagné un sachet de cinq cartes !</b></p>"); } }
    if (e.w !== lundi()) { e.w = lundi(); e.g++; dit.unshift("<p><b>Tu as gagné ton sachet de la semaine !</b></p>"); }
    if (reussis(e) === niveaux.length && !e.d.includes(nom)) {
      e.d.push(nom); e.dt[nom] = jour(); e.l.push(LEGENDAIRES[nom]); statuettes.push(LEGENDAIRES[nom]);
      dit.push("<p><b>Tu as réussi tous les niveaux du chapitre : tu gagnes une statuette et une carte légendaire !</b></p>");
      if (e.d.length === Object.keys(LEGENDAIRES).length) { e.l.push(UNIQUE); statuettes.push(UNIQUE); dit.push("<p><b>Tu as terminé tous les chapitres de 6e : tu gagnes aussi la statuette et la carte de M. Euler !</b></p>"); }
    }
    if (!ecrire(e)) return rafraichir("<p>Ce navigateur n’enregistre rien : tes sachets ne peuvent pas être gardés.</p>");
    window.COMPTE?.pousser();
    const attend = e.g;
    rafraichir(dit.length ? dit.join("") + (statuettes.length ? salle(statuettes.length > 1 ? "Découvrir mes statuettes" : "Découvrir ma statuette", statuettes.join(",")) : "") + (attend ? lien(`Ouvrir mon album (${attend} sachet${attend > 1 ? "s" : ""})`) : "")
      : nouveau ? `<p>Bravo, cet exercice compte ! Encore ${POUR_UN_SACHET - e.n} pour gagner un sachet.</p>`
      : "<p>Bravo ! Ce niveau a déjà compté aujourd’hui. Essaie un autre niveau, il comptera pour ton sachet.</p>");
  }
  addEventListener("storage", ev => { if (ev.key === CLE) rafraichir(); });
  return { chapitre, compteur, exercice };
})();
