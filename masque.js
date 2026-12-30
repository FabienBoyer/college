/*
 * APPLICATIONS MASQUÉES
 *
 * visibilite.json (racine du site) donne la liste des applications masquables et leur état de départ :
 *   "apps/relatifs.html": true            → ouverte
 *   "apps/thales-3e.html": false          → masquée
 *   "apps/thales-3e.html": "2027-01-18"   → ouverte aux élèves depuis cette date
 * Une application absente de cette liste est toujours visible.
 *
 * Les ouvertures faites dans la page prof/ (Espace professeur) sont enregistrées dans une base
 * Firebase et passent avant visibilite.json. Si Firebase ne répond pas, visibilite.json suffit.
 *
 * Ce script est chargé :
 * - par les pages de classe et l'accueil, avant page.js ;
 * - par chaque application de la liste, dans son <head>, avec l'attribut data-app :
 *   si elle est masquée, l'élève lit « Ce chapitre n'est pas encore ouvert ».
 *   Avec data-app="ouverte", l'application s'affiche tout de suite, sans attendre la réponse,
 *   et elle reste ouverte si la liste ne peut pas être lue.
 *
 * Un élève connecté peut avoir ses propres chapitres, choisis dans la page prof/ (champ ch de sa fiche, voir apps/compte.js) :
 * une application masquée s'ouvre alors pour lui seul.
 *
 * Le dépôt est public : c'est un masquage, pas une protection.
 */
(() => {
  "use strict";
  const script = document.currentScript;
  const ROOT = new URL(".", script.src); // dossier de masque.js = racine du site
  const CLE_PROF = "college-prof-mode";

  // Projet Firebase. Ces deux valeurs sont publiques par nature : seules les règles de la base
  // protègent l'écriture. Ne jamais mettre ici d'adresse mail ni de mot de passe.
  const SERVICE = {
    cle: "AIzaSyDqgKIbaWtX-KXTAzxa9FSY80cuc-Azloc",  // clé API Web
    base: "https://college-prof-default-rtdb.europe-west1.firebasedatabase.app"  // adresse de la Realtime Database, sans / à la fin
  };
  const NIVEAUX = ["6e", "4e", "3e"];
  const cleApp = (url) => url.replace(/^apps\//, "").replace(/\.html$/, ""); // "apps/thales-3e.html" → "thales-3e"
  let prof = false;
  try { prof = localStorage.getItem(CLE_PROF) === "1"; } catch { /* stockage bloqué */ }

  async function lireJson(url, delai) {
    const stop = new AbortController();
    const minuteur = setTimeout(() => stop.abort(), delai);
    try {
      const reponse = await fetch(url, { cache: "no-store", signal: stop.signal });
      if (!reponse.ok) throw new Error(url + " : " + reponse.status);
      return await reponse.json();
    } finally { clearTimeout(minuteur); }
  }
  async function charger() {
    // L'heure dans l'adresse évite de relire une ancienne version gardée en mémoire.
    const depart = lireJson(new URL("visibilite.json?t=" + Date.now(), ROOT), 6000);
    const choix = SERVICE.base ? lireJson(SERVICE.base + "/visibilite.json", 3500).catch(() => null) : null;
    const etat = { ...(await depart).applications };
    window.MASQUE.depart = { ...etat };
    const ouvertures = (await choix) || {};
    for (const url of Object.keys(etat)) {
      const v = ouvertures[cleApp(url)];
      if (v !== undefined) etat[url] = v;
    }
    // Chapitre en cours de chaque classe : "en-cours-6e": "chapitre06". Sinon, applications.js décide.
    // (Les règles de la base acceptent un booléen ou un texte de 10 caractères.)
    window.MASQUE.comptes = Object.fromEntries(NIVEAUX.map((n) => [n, ouvertures["comptes-" + n] === true])); // connexion demandée aux élèves
    window.MASQUE.enCours = {};
    for (const niveau of NIVEAUX) {
      const m = /^chapitre(\d\d)$/.exec(ouvertures["en-cours-" + niveau]);
      if (m) window.MASQUE.enCours[niveau] = Number(m[1]);
    }
    return etat;
  }
  window.MASQUE = { charger, cleApp, enCours: {}, comptes: {}, SERVICE, prof, CLE_PROF, ROOT };

  if (!("app" in script.dataset) || location.protocol === "file:") return;

  /* ---------- Dans une application ---------- */
  // compte de l'élève : « Mon travail » enregistré en ligne (l'album charge compte.js lui-même)
  let compteLu = Promise.resolve();
  if (!/album-maths/.test(location.pathname)) {
    const compte = document.createElement("script");
    compte.src = new URL("apps/compte.js?v=20261230-2", ROOT).href;
    compteLu = new Promise((ok) => { compte.onload = compte.onerror = ok; });
    document.head.append(compte);
    window.MASQUE.compteLu = compteLu; // sert aux pages réservées aux élèves inscrits
  }
  const html = document.documentElement;
  const style = document.createElement("style");
  style.textContent = `
    html.masque-attente body, html.masque-fermee body > *:not(#masque):not(#compte-6e){display:none!important}
    #masque{max-width:620px;margin:12vh auto 0;padding:0 16px;text-align:center}
    #masque h1{margin:0 0 .6em;font-size:1.6rem;line-height:1.3}
    #masque p{margin:0 0 1.2em}
    #masque a,#masque button{display:inline-flex;align-items:center;min-height:44px;margin:0 6px 10px;padding:.4em 1.1em;font:inherit;font-weight:700;
      color:#fff;background:#1d3a8a;border:2px solid #1d3a8a;border-radius:10px;text-decoration:none;cursor:pointer}
    #masque-prof{padding:8px 16px;background:#fff4d6;border-bottom:1px solid #e3c878;color:#1b2333;text-align:center;font-size:.95rem}
    #masque-prof a{color:#1d3a8a}
    @media print{#masque-prof{display:none}}`;
  document.head.append(style);
  const ouverteParDefaut = script.dataset.app === "ouverte";
  if (!ouverteParDefaut) html.classList.add("masque-attente");

  const page = new Promise((ok) => {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ok, { once: true }); else ok();
  });
  const noeud = (balise, texte) => { const n = document.createElement(balise); n.textContent = texte; return n; };

  function fermer(titre, texte, reessayer, connexion) {
    const boite = document.createElement("div");
    boite.id = "masque";
    boite.append(noeud("h1", titre), noeud("p", texte));
    if (reessayer) {
      const b = noeud("button", "Réessayer");
      b.type = "button";
      b.addEventListener("click", () => location.reload());
      boite.append(b);
    }
    if (connexion) {
      const b = noeud("button", "J’ai un compte : me connecter");
      b.type = "button";
      b.addEventListener("click", () => window.COMPTE.fenetre());
      boite.append(b);
    }
    const retour = document.querySelector("a.retour, a.back-home");
    const lien = noeud("a", "← Toutes les applications");
    lien.href = retour ? retour.href : ROOT.href;
    boite.append(lien);
    document.body.prepend(boite);
    html.classList.add("masque-fermee");
  }
  function bandeauProf() {
    const b = document.createElement("div");
    b.id = "masque-prof";
    const lien = noeud("a", "Ouvrir ou masquer");
    lien.href = new URL("prof/", ROOT).href;
    b.append("Mode prof : cette application est masquée aux élèves. ", lien);
    document.body.prepend(b);
  }

  // le professeur a-t-il ouvert cette application à l'élève connecté ?
  function choisie(cle) {
    const l = window.COMPTE?.choisis?.() ?? [];
    return l.includes("*") || l.includes(cleApp(cle));
  }
  const nonOuvert = () => fermer("Ce chapitre n’est pas encore ouvert", "Ton professeur l’ouvrira quand la classe y arrivera.", false, window.COMPTE && !window.COMPTE.qui());

  window.MASQUE.decide = (async () => {
    let etat, erreur = false;
    try { etat = await charger(); } catch { erreur = true; }
    await page;
    const cle = decodeURIComponent(location.pathname.slice(ROOT.pathname.length));
    if (erreur) {
      if (!prof && !ouverteParDefaut) fermer("La page n’a pas pu s’ouvrir", "Vérifie ta connexion à Internet, puis réessaie.", true);
    } else if (etat[cle] === false) {
      if (prof) bandeauProf();
      else {
        await compteLu;
        const lu = window.COMPTE ? window.COMPTE.pret : Promise.resolve(); // fiche en ligne relue
        if (choisie(cle)) lu.then(() => { if (!choisie(cle)) nonOuvert(); });
        else { await lu; if (!choisie(cle)) nonOuvert(); }
      }
    }
    html.classList.remove("masque-attente");
  })();
})();
