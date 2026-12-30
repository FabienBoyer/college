/*
 * Espace professeur : ouvrir ou masquer les applications listées dans visibilite.json.
 * La connexion (mail et mot de passe) et l'enregistrement passent par Firebase. Le mot de passe se
 * choisit avec un lien reçu par mail. Ce sont les règles de la base qui réservent l'écriture au
 * compte du professeur : cette page ne fait qu'envoyer la demande.
 */
(() => {
  "use strict";
  const { CLE_PROF, ROOT, SERVICE, charger, cleApp } = window.MASQUE;
  const CLE_SESSION = "college-prof-session";
  const COMPTE = "https://identitytoolkit.googleapis.com/v1/accounts:";
  const SESSION = "https://securetoken.googleapis.com/v1/token";
  const $ = (id) => document.getElementById(id);
  const fiches = new Map(window.APPLICATIONS_ELEVES.filter((f) => f.url).map((f) => [f.url, f]));

  let laissezPasser = "";        // valable une heure, renouvelé avec la session
  let finValidite = 0;
  let enLigne = {};              // état publié
  const choix = new Map();       // changements pas encore enregistrés : url → true (ouverte) ou false
  const cours = new Map();       // chapitres en cours pas encore enregistrés : "6e" → 6

  function dire(texte, genre = "") { $("message").textContent = texte; $("message").className = genre; }

  class Refus extends Error {}
  async function demander(url, options) {
    const reponse = await fetch(url, { cache: "no-store", ...options });
    const corps = await reponse.json().catch(() => ({}));
    if (reponse.ok) return corps;
    const code = corps.error && corps.error.message ? corps.error.message : String(corps.error || reponse.status);
    throw new Refus(reponse.status === 401 ? "PERMISSION_DENIED" : code.split(" ")[0]);
  }
  const compte = (action, corps) => demander(`${COMPTE}${action}?key=${SERVICE.cle}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Firebase-Locale": "fr" },
    body: JSON.stringify(corps)
  });
  const SESSION_FINIE = /^(TOKEN_EXPIRED|INVALID_REFRESH_TOKEN|USER_NOT_FOUND|USER_DISABLED|MISSING_REFRESH_TOKEN)$/;
  function expliquer(e) {
    if (!(e instanceof Refus)) return "Le service ne répond pas. Vérifie la connexion à Internet, puis réessaie.";
    const code = e.message;
    if (/^(INVALID_LOGIN_CREDENTIALS|INVALID_PASSWORD|EMAIL_NOT_FOUND|INVALID_EMAIL)$/.test(code)) return "L’adresse ou le mot de passe est faux.";
    if (/^(WEAK_PASSWORD|PASSWORD_DOES_NOT_MEET_REQUIREMENTS)$/.test(code)) return "Ce mot de passe est trop simple. Choisis-en un plus long.";
    if (code === "TOO_MANY_ATTEMPTS_TRY_LATER") return "Trop d’essais. Attends quelques minutes, puis réessaie.";
    if (code === "PERMISSION_DENIED") return "Ce compte n’a pas le droit d’ouvrir ou de masquer les applications.";
    if (SESSION_FINIE.test(code)) return "La session est terminée. Reconnecte-toi.";
    return `Le service a répondu par une erreur (${code}). Réessaie plus tard.`;
  }

  /* ---------- Connexion ---------- */
  function ranger(session, garder) {
    localStorage.removeItem(CLE_SESSION); sessionStorage.removeItem(CLE_SESSION);
    (garder ? localStorage : sessionStorage).setItem(CLE_SESSION, session);
    localStorage.setItem(CLE_PROF, "1"); // les applications masquées s'ouvrent sur cet appareil
  }
  function oublier() {
    laissezPasser = ""; finValidite = 0;
    localStorage.removeItem(CLE_SESSION); sessionStorage.removeItem(CLE_SESSION); localStorage.removeItem(CLE_PROF); localStorage.removeItem("college-prof-livre");
    choix.clear(); cours.clear();
    document.querySelector("main").append($("message"));
    $("nouveau-passe").reset(); $("changer-passe").open = false;
    $("tableau").hidden = true; $("connexion").hidden = false; $("passe").value = "";
  }
  function noter(jeton, duree) { laissezPasser = jeton; finValidite = Date.now() + (Number(duree) - 60) * 1000; }
  async function passer() {
    if (Date.now() < finValidite) return laissezPasser;
    const garder = localStorage.getItem(CLE_SESSION) !== null;
    const session = localStorage.getItem(CLE_SESSION) || sessionStorage.getItem(CLE_SESSION) || "";
    const r = await demander(`${SESSION}?key=${SERVICE.cle}`, {
      method: "POST", body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: session })
    });
    noter(r.id_token, r.expires_in);
    ranger(r.refresh_token, garder);
    return laissezPasser;
  }
  $("connexion").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    dire("Connexion…");
    try {
      const r = await compte("signInWithPassword", { email: $("mail").value.trim(), password: $("passe").value, returnSecureToken: true });
      noter(r.idToken, r.expiresIn);
      enLigne = await charger();
      ranger(r.refreshToken, $("rester").checked);
      $("passe").value = "";
      afficher();
      window.COMPTES.afficher();
      dire("Connecté. Sur cet appareil, tu vois aussi les applications masquées.", "ok");
    } catch (e) { dire(expliquer(e), "erreur"); }
  });
  $("recevoir").addEventListener("click", async () => {
    if (!$("mail").reportValidity()) return;
    dire("Envoi…");
    try {
      await compte("sendOobCode", { requestType: "PASSWORD_RESET", email: $("mail").value.trim() });
      dire("Si cette adresse est celle du professeur, un mail vient de partir. Ouvre le lien, choisis ton mot de passe, puis reviens te connecter ici. Regarde aussi dans les indésirables.", "ok");
    } catch (e) {
      dire(e.message === "EMAIL_NOT_FOUND" ? "Cette adresse n’a pas de compte professeur." : expliquer(e), "erreur");
    }
  });
  $("nouveau-passe").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if ($("nouveau").value !== $("confirme").value) { dire("Les deux nouveaux mots de passe sont différents.", "erreur"); return; }
    dire("Changement…");
    $("tableau").inert = true;
    try {
      const garder = localStorage.getItem(CLE_SESSION) !== null;
      const { users } = await compte("lookup", { idToken: await passer() });
      // Le mot de passe actuel est vérifié avant tout changement.
      const actuel = await compte("signInWithPassword", { email: users[0].email, password: $("actuel").value, returnSecureToken: true });
      const r = await compte("update", { idToken: actuel.idToken, password: $("nouveau").value, returnSecureToken: true });
      noter(r.idToken, r.expiresIn);
      ranger(r.refreshToken, garder);
      $("nouveau-passe").reset();
      $("changer-passe").open = false;
      dire("Le mot de passe est changé. Tes autres appareils devront se reconnecter.", "ok");
    } catch (e) {
      if (e instanceof Refus && SESSION_FINIE.test(e.message)) oublier();
      dire(/^(INVALID_LOGIN_CREDENTIALS|INVALID_PASSWORD)$/.test(e.message) ? "Le mot de passe actuel est faux." : expliquer(e), "erreur");
    }
    $("tableau").inert = false;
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
  function compter() {
    const n = choix.size + cours.size;
    $("enregistrer").disabled = !n;
    $("enregistrer").textContent = n > 1 ? `Enregistrer ${n} changements` : "Enregistrer";
  }
  const coursActuel = (niveau) => window.MASQUE.enCours[niveau] ?? (window.CHAPITRE_EN_COURS || {})[niveau];
  function reglageCours(niveau, urls) {
    const p = el("p", "en-cours");
    const label = el("label", "", "Chapitre en cours");
    const liste = el("select");
    label.htmlFor = liste.id = "cours-" + niveau;
    const actuel = coursActuel(niveau);
    if (actuel === undefined) liste.append(new Option("Aucun", ""));
    for (const u of urls) {
      const f = fiches.get(u);
      if (f.numero !== undefined) liste.append(new Option(`${f.numero}. ${f.titre}${ouverte(u) ? "" : " (masqué)"}`, f.numero));
    }
    liste.value = String(cours.get(niveau) ?? actuel ?? "");
    liste.addEventListener("change", () => {
      const n = Number(liste.value);
      if (!n || n === actuel) cours.delete(niveau); else cours.set(niveau, n);
      p.classList.toggle("modifie", cours.has(niveau));
      const url = urls.find((u) => fiches.get(u).numero === n);
      dire(url && !ouverte(url) ? `Ce chapitre est masqué : ouvre-le aussi, sinon les élèves de ${niveau} ne le verront pas.` : "");
      compter();
    });
    p.append(label, liste);
    return p;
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
      compter();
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
      const ici = urls.filter((u) => fiches.get(u).niveau === niveau).sort((a, b) => (fiches.get(a).numero ?? 99) - (fiches.get(b).numero ?? 99));
      if (!ici.length) return [];
      const s = el("section", "classe");
      s.dataset.niveau = niveau;
      const h = el("h2", "", "Classe de " + niveau[0]);
      h.append(el("sup", "", "e"));
      const ul = el("ul");
      ul.append(...ici.map(ligne));
      s.append(h, reglageCours(niveau, ici), ul);
      return [s];
    }));
    compter();
  }

  /* ---------- Enregistrement ---------- */
  function aujourdhui() {
    const d = new Date();
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
  }
  async function ecrire() {
    const envoi = {};
    for (const [url, oui] of choix) envoi[cleApp(url)] = oui && (window.MASQUE.depart[url] === true || aujourdhui()); // une ancienne application rouverte n'est pas « nouvelle »
    for (const [niveau, n] of cours) envoi["en-cours-" + niveau] = "chapitre" + String(n).padStart(2, "0");
    await demander(`${SERVICE.base}/visibilite.json?auth=${await passer()}`, { method: "PATCH", body: JSON.stringify(envoi) });
    for (const url of choix.keys()) enLigne[url] = envoi[cleApp(url)];
    for (const [niveau, n] of cours) window.MASQUE.enCours[niveau] = n;
  }
  $("enregistrer").addEventListener("click", async () => {
    $("tableau").inert = true;
    dire("Enregistrement…");
    try {
      await ecrire();
      choix.clear(); cours.clear();
      afficher();
      dire("C’est enregistré. Les élèves voient le changement en rechargeant la page.", "ok");
    } catch (e) {
      if (e instanceof Refus && SESSION_FINIE.test(e.message)) oublier();
      dire(expliquer(e), "erreur");
    }
    $("tableau").inert = false;
  });

  /* ---------- Comptes de l'album (comptes.js) ---------- */
  window.PROF = {
    el, demander, passer, dire, expliquer,
    // applications qu'on peut ouvrir à un élève en particulier (l'album de cartes n'est pas un chapitre)
    chapitres: () => Object.keys(enLigne).filter((u) => fiches.has(u) && u !== "apps/album-maths.html").map((u) => {
      const f = fiches.get(u);
      return { cle: cleApp(u), nom: (f.numero === undefined ? "" : f.numero + ". ") + f.titre, rang: f.numero ?? 99, niveau: [].concat(f.niveau)[0], masque: enLigne[u] === false };
    }).sort((a, b) => a.rang - b.rang),
    uid: async () => (await compte("lookup", { idToken: await passer() })).users[0].localId,
    fini: (e) => { if (!(e instanceof Refus && SESSION_FINIE.test(e.message))) return false; oublier(); dire(expliquer(e), "erreur"); return true; }
  };

  /* ---------- Démarrage ---------- */
  (async () => {
    if (!window.COMPTES) await new Promise((ok) => document.addEventListener("DOMContentLoaded", ok, { once: true })); // comptes.js vient après
    localStorage.removeItem("college-prof-jeton"); sessionStorage.removeItem("college-prof-jeton"); // ancienne connexion
    if (!SERVICE.cle || !SERVICE.base) { dire("La connexion n’est pas encore configurée.", "erreur"); return; }
    if (!localStorage.getItem(CLE_SESSION) && !sessionStorage.getItem(CLE_SESSION)) { oublier(); return; }
    dire("Connexion…");
    try { await passer(); enLigne = await charger(); afficher(); dire(""); window.COMPTES.afficher(); } catch (e) {
      if (e instanceof Refus) oublier(); else $("connexion").hidden = false;
      dire(expliquer(e), "erreur");
    }
  })();
})();
