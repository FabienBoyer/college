/*
 * Espace professeur : ouvrir ou masquer les applications listées dans visibilite.json.
 * L'enregistrement écrit visibilite.json dans le dépôt par l'API de GitHub, avec le jeton
 * du professeur. Le jeton n'est jamais écrit dans le dépôt : il reste sur l'appareil.
 */
(() => {
  "use strict";
  const API = "https://api.github.com/repos/FabienBoyer/college";
  const FICHIER = API + "/contents/visibilite.json";
  const CLE_JETON = "college-prof-jeton";
  const { CLE_PROF, ROOT } = window.MASQUE;
  const $ = (id) => document.getElementById(id);
  const fiches = new Map(window.APPLICATIONS_ELEVES.filter((f) => f.url).map((f) => [f.url, f]));

  let jeton = "";
  let enLigne = {};              // état publié
  const choix = new Map();       // changements pas encore enregistrés : url → true (ouverte) ou false

  function dire(texte, genre = "") { $("message").textContent = texte; $("message").className = genre; }

  class Refus extends Error { constructor(statut) { super("GitHub " + statut); this.statut = statut; } }
  async function github(url, options = {}) {
    const reponse = await fetch(url, {
      ...options, cache: "no-store",
      headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + jeton }
    });
    if (!reponse.ok) throw new Refus(reponse.status);
    return reponse.json();
  }
  function expliquer(e) {
    if (e.statut === 401) return "GitHub refuse ce jeton : il est mal copié, supprimé ou périmé.";
    if (e.statut === 403 || e.statut === 404) return "Ce jeton n’a pas le droit de modifier le dépôt college. Vérifie le dépôt choisi et l’autorisation « Contents : Read and write ».";
    if (e.statut === 409) return "Le fichier vient d’être modifié ailleurs. Réessaie.";
    if (e.statut) return `GitHub a répondu par une erreur (${e.statut}). Réessaie plus tard.`;
    return "GitHub ne répond pas. Vérifie la connexion à Internet, puis réessaie.";
  }

  const depuisBase64 = (b) => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g, "")), (c) => c.charCodeAt(0)));
  const versBase64 = (t) => btoa(String.fromCharCode(...new TextEncoder().encode(t)));
  async function lire() {
    const f = await github(FICHIER + "?t=" + Date.now());
    return { sha: f.sha, contenu: JSON.parse(depuisBase64(f.content)) };
  }

  /* ---------- Connexion ---------- */
  function ranger(garder) {
    localStorage.removeItem(CLE_JETON); sessionStorage.removeItem(CLE_JETON);
    (garder ? localStorage : sessionStorage).setItem(CLE_JETON, jeton);
    localStorage.setItem(CLE_PROF, "1"); // les applications masquées s'ouvrent sur cet appareil
  }
  function oublier() {
    jeton = "";
    localStorage.removeItem(CLE_JETON); sessionStorage.removeItem(CLE_JETON); localStorage.removeItem(CLE_PROF);
    choix.clear();
    document.querySelector("main").append($("message"));
    $("tableau").hidden = true; $("connexion").hidden = false; $("jeton").value = "";
  }
  async function entrer() {
    const depot = await github(API);
    if (!depot.permissions || !depot.permissions.push) throw new Refus(403);
    enLigne = (await lire()).contenu.applications;
  }
  $("connexion").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    jeton = $("jeton").value.trim();
    dire("Connexion…");
    try {
      await entrer();
      ranger($("rester").checked);
      afficher();
      dire("Connecté. Sur cet appareil, tu vois aussi les applications masquées.", "ok");
    } catch (e) { jeton = ""; dire(expliquer(e), "erreur"); }
  });
  $("deconnexion").addEventListener("click", () => {
    oublier();
    dire("Déconnecté. Cet appareil voit maintenant le site comme un élève.");
  });

  /* ---------- Liste ---------- */
  const ouverte = (url) => (choix.has(url) ? choix.get(url) : enLigne[url] !== false);
  function el(balise, classe, texte) {
    const n = document.createElement(balise);
    if (classe) n.className = classe;
    if (texte !== undefined) n.textContent = texte;
    return n;
  }
  function ligne(url) {
    const f = fiches.get(url);
    const li = el("li");
    const nom = el("span", "nom");
    const lien = el("a", "", f.titre);
    lien.href = new URL(url, ROOT).href;
    const etat = el("span", "etat");
    nom.append(lien, etat);
    const b = el("button", "inter");
    b.type = "button";
    b.setAttribute("role", "switch");
    b.setAttribute("aria-label", `${f.titre} (${f.niveau}) : visible par les élèves`);
    const peindre = () => {
      const oui = ouverte(url);
      b.setAttribute("aria-checked", String(oui));
      li.classList.toggle("modifie", choix.has(url));
      etat.textContent = (oui ? "Visible par les élèves" : "Masquée aux élèves") + (choix.has(url) ? ", à enregistrer" : "");
      $("enregistrer").disabled = !choix.size;
      $("enregistrer").textContent = choix.size > 1 ? `Enregistrer ${choix.size} changements` : "Enregistrer";
    };
    b.addEventListener("click", () => {
      const nouveau = !ouverte(url);
      if (nouveau === (enLigne[url] !== false)) choix.delete(url); else choix.set(url, nouveau);
      dire("");
      peindre();
    });
    peindre();
    li.append(el("span", "num", f.numero === undefined ? "" : f.numero), nom, b);
    return li;
  }
  function afficher() {
    $("connexion").hidden = true; $("tableau").hidden = false;
    document.querySelector(".barre").prepend($("message")); // toujours sous les yeux, même au milieu de la liste
    const urls = Object.keys(enLigne).filter((u) => fiches.has(u));
    $("listes").replaceChildren(...["6e", "4e", "3e"].flatMap((niveau) => {
      const ici = urls.filter((u) => fiches.get(u).niveau === niveau).sort((a, b) => fiches.get(a).numero - fiches.get(b).numero);
      if (!ici.length) return [];
      const s = el("section", "classe");
      s.dataset.niveau = niveau;
      const h = el("h2", "", "Classe de " + niveau[0]);
      h.append(el("sup", "", "e"));
      const ul = el("ul");
      ul.append(...ici.map(ligne));
      s.append(h, ul);
      return [s];
    }));
    $("enregistrer").disabled = !choix.size;
    if (!choix.size) $("enregistrer").textContent = "Enregistrer";
  }

  /* ---------- Enregistrement ---------- */
  function aujourdhui() {
    const d = new Date();
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
  }
  async function ecrire() {
    const { sha, contenu } = await lire(); // on repart toujours de la version du dépôt
    for (const [url, oui] of choix) contenu.applications[url] = oui ? aujourdhui() : false;
    const titres = (oui) => [...choix].filter((c) => c[1] === oui).map(([u]) => `${fiches.get(u).niveau} ${fiches.get(u).titre}`);
    const ouvrir = titres(true), masquer = titres(false);
    const message = "Visibilité — " + [ouvrir.length && "ouvrir " + ouvrir.join(", "), masquer.length && "masquer " + masquer.join(", ")].filter(Boolean).join(" ; ");
    await github(FICHIER, { method: "PUT", body: JSON.stringify({ message, sha, content: versBase64(JSON.stringify(contenu, null, 2) + "\n") }) });
    return contenu.applications;
  }
  $("enregistrer").addEventListener("click", async () => {
    $("tableau").inert = true;
    dire("Enregistrement…");
    try {
      let etat;
      try { etat = await ecrire(); } catch (e) { if (e.statut !== 409) throw e; etat = await ecrire(); }
      enLigne = etat;
      choix.clear();
      afficher();
      dire("C’est enregistré. Le changement arrive chez les élèves en quelques minutes.", "ok");
    } catch (e) { dire(expliquer(e), "erreur"); }
    $("tableau").inert = false;
  });

  /* ---------- Démarrage ---------- */
  (async () => {
    jeton = localStorage.getItem(CLE_JETON) || sessionStorage.getItem(CLE_JETON) || "";
    if (!jeton) { oublier(); return; }
    dire("Connexion…");
    try { await entrer(); afficher(); dire(""); } catch (e) {
      if (e.statut === 401) oublier();
      else $("connexion").hidden = false;
      dire(expliquer(e), "erreur");
    }
  })();
})();
