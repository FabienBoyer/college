/*
 * COMPTE : le travail d'un élève (et l'album de cartes en 6e), enregistré en ligne avec un identifiant et un code à 4 chiffres.
 *
 * Les comptes sont créés par le professeur (page prof/). Aucun nom n'est envoyé : la base garde les cartes, les points,
 * les niveaux réussis et « Mon travail » de chaque application. La fiche est rangée sous une adresse calculée avec
 * l'identifiant et le code ; sans eux, on ne peut ni la lire ni la modifier.
 *
 * Fiche en ligne : v (numéro de version), j (jour), a (album), e (exercices), ha et he (copie de la veille).
 * Dans e : t (Mon travail, une entrée par application), k et kr (cadeaux du professeur), ch (chapitres ouverts à cet élève
 * par le professeur : ["thales-3e", …], ou ["*"] pour tous), le reste vient de sachets.js. Seule la page prof/ écrit ch :
 * l'appareil de l'élève en garde une copie dans son compte (C) et renvoie toujours la version en ligne.
 * cl suit le même chemin : c'est la clé qui ouvre les automatismes de 3e (apps/automatismes.bin), donnée par la page prof/.
 *
 * Les applications n'ont rien à faire : elles écrivent leur suivi dans localStorage comme avant (clé « …-suivi »).
 * Ce fichier voit ces écritures et les envoie. masque.js le charge dans chaque application.
 * Dans « Mon travail », la phrase .compte-ici devient « Ton travail est enregistré dans ton compte » et .compte-efface est caché.
 *
 * La connexion est demandée à l'arrivée si elle est activée pour la classe (page prof/), ou si l'album est ouvert en 6e.
 * L'appareil garde toujours une copie : une coupure d'Internet ne fait rien perdre.
 * Sur un ordinateur partagé, le compte est fermé après une heure sans activité.
 */
window.COMPTE = window.COMPTE || (() => {
  "use strict";
  const M = window.MASQUE;
  if (!M || !M.SERVICE || !M.SERVICE.base || location.protocol === "file:") return undefined;
  const A = "album-maths-6e", E = "album-maths-6e-exos", C = "album-maths-6e-compte", ATTENTE = "album-maths-6e-attente", HEURE = 36e5;
  const suivis = new Set();
  let file = Promise.resolve(), minuteur = 0;

  const lisTexte = c => { try { return localStorage.getItem(c) || ""; } catch { return ""; } };
  const lisJson = c => { try { return JSON.parse(localStorage.getItem(c)); } catch { return null; } };
  let interne = false; // vrai pendant nos propres écritures
  const range = (c, t) => { interne = true; try { if (t) localStorage.setItem(c, t); else localStorage.removeItem(c); return true; } catch { return false; } finally { interne = false; } };
  const compte = () => { const c = lisJson(C); return c && typeof c.k === "string" && typeof c.id === "string" ? c : null; };
  const note = c => range(C, JSON.stringify(c));
  const jour = () => { const d = new Date(), z = n => String(n).padStart(2, "0"); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
  const simple = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const previens = () => { for (const f of suivis) f(); };
  const objet = t => { try { const x = JSON.parse(t); return x && typeof x === "object" ? x : {}; } catch { return {}; } };
  const liste = x => Array.isArray(x) ? x : [];
  const ouvre = e => ({ ch: liste(objet(e).ch), cl: String(objet(e).cl || "") }); // ce que le professeur a ouvert à cet élève

  /* ---------- Où sommes-nous ? ---------- */
  const appli = document.querySelector("script[data-app]") ? decodeURIComponent(location.pathname.split("/").pop()) : "";
  const dansAppli = !!appli && appli !== "album-maths.html";
  const retour = () => document.querySelector("a.back-home, a.retour");
  const niveau = () => document.body.dataset.niveau || ((/\/([643]e)\/$/.exec(retour() ? retour().href : "") || [])[1] || "");
  let album = false; // en 6e : l'album de cartes est ouvert aux élèves
  // une application lit son suivi à l'ouverture : quand il change en ligne, il faut la rouvrir
  function rouvre() {
    try { if (Date.now() - Number(sessionStorage.getItem("college-rouvre") || 0) < 4000) return; sessionStorage.setItem("college-rouvre", Date.now()); } catch { return; }
    location.reload();
  }

  /* ---------- Mon travail : le suivi de toutes les applications ---------- */
  const TABLES = "tables-6e-suivi", APPAREIL = "college-travail-appareil";
  const TRAVAIL = /^(?!album-maths)[a-z0-9-]+-suivi$|^calcul-litteral-1-v1$|^(angles-rapporteur|equerre|compas|geometrie)-permis$/, BROUILLON = /^[a-z0-9-]+-ds-[A-Za-z0-9]+$|^(equerre|compas)-permis-session-v1$|^geometrie-permis-brouillon-v1$|^college-brevets2026-/;
  const cles = motif => { try { return Object.keys(localStorage).filter(k => motif.test(k)); } catch { return []; } };
  // les tables ont 300 calculs : on les écrit serrées
  function serre(k, x) {
    if (k !== TABLES) return x;
    const y = { ...x }, tasse = (o, f) => Object.fromEntries(Object.entries(o || {}).map(([op, l]) => [op, typeof l === "string" ? l : Object.entries(l).map(([c, v]) => c + ":" + f(v)).join(" ")]));
    y.f = tasse(x.f, v => v); y.j = tasse(x.j, v => v[0].toString(36) + "." + v[1].toString(36));
    return y;
  }
  function desserre(k, x) {
    if (k !== TABLES || !x) return x;
    const y = { ...x }, etale = (o, f) => Object.fromEntries(Object.entries(o || {}).map(([op, l]) => [op, typeof l !== "string" ? l : Object.fromEntries(l.split(" ").filter(Boolean).map(m => { const [c, v] = m.split(":"); return [c, f(v)]; }))]));
    y.f = etale(x.f, v => v); y.j = etale(x.j, v => v.split(".").map(n => parseInt(n, 36)));
    return y;
  }
  const releve = () => Object.fromEntries(cles(TRAVAIL).sort().map(k => [k, lisJson(k)]).filter(([, x]) => x && typeof x === "object" && !Array.isArray(x)).map(([k, x]) => [k, serre(k, x)]));
  // quantité de travail d'une application : entre deux versions, on garde la plus avancée
  function quantite(x) {
    const n = v => Number(v) || 0, somme = o => Object.values(o || {}).reduce((s, v) => s + n(liste(v)[0]), 0);
    return somme(x.m) + Object.keys(x.ds || {}).length / 10 + Object.values(x.stats || {}).reduce((s, l) => s + somme(l), 0) + liste(x.series).length + Object.keys(x.ex || {}).length + n(x.n) + (x.ok ? 1 : 0);
  }
  function fusionne(t, u) {
    const x = { ...t };
    for (const [k, y] of Object.entries(u || {})) if (TRAVAIL.test(k) && y && typeof y === "object" && (!x[k] || quantite(y) > quantite(x[k]))) x[k] = y;
    return x;
  }
  const avec = (e, t) => { const x = objet(e); delete x.t; if (Object.keys(t || {}).length) x.t = Object.fromEntries(Object.entries(t).sort(([a], [b]) => a < b ? -1 : 1)); return Object.keys(x).length ? JSON.stringify(x) : ""; };
  const lisE = () => avec(lisTexte(E), releve());
  // écrit les exercices et le travail reçus ; rend true si le travail de cet appareil a changé
  function rangeE(texte) {
    const x = objet(texte), t = x.t || {}, avant = releve(); let change = false;
    range(E, avec(texte, null));
    for (const k of new Set([...Object.keys(avant), ...Object.keys(t).filter(k => TRAVAIL.test(k))])) if (JSON.stringify(avant[k]) !== JSON.stringify(t[k])) { change = true; range(k, t[k] ? JSON.stringify(desserre(k, t[k])) : ""); }
    return change;
  }
  // le travail fait sans compte est mis de côté pendant la connexion, et revient ensuite
  function metDeCote() { const t = releve(); if (Object.keys(t).length) range(APPAREIL, JSON.stringify(t)); }
  function rendAppareil() { const t = lisJson(APPAREIL); range(APPAREIL); for (const [k, x] of Object.entries(t || {})) if (TRAVAIL.test(k)) range(k, JSON.stringify(desserre(k, x))); }

  async function cle(id, code) {
    const o = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`album6e|${simple(id)}|${simple(code)}`));
    return [...new Uint8Array(o)].map(x => x.toString(16).padStart(2, "0")).join("");
  }
  async function appel(k, corps) {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 9000);
    try {
      const r = await fetch(`${M.SERVICE.base}/albums/${k}.json`, { cache: "no-store", signal: stop.signal, ...(corps ? { method: "PUT", body: JSON.stringify(corps) } : {}) });
      if (r.status === 401 || r.status === 403) throw new Error("refus");
      if (!r.ok) throw new Error("panne");
      return await r.json();
    } finally { clearTimeout(t); }
  }
  // sert seulement à choisir entre deux versions différentes du même album : on garde la plus avancée
  function avance(a, e) {
    const j = t => { try { return JSON.parse(t) || {}; } catch { return {}; } }, x = j(a), y = j(e), n = v => Number(v) || 0;
    return Object.values(x.o || {}).reduce((s, q) => s + n(q), 0) + 5 * (n(x.s) + n(y.g)) + n(x.pt) + n(y.n) + Object.values(y.r || {}).reduce((s, l) => s + l.length, 0);
  }
  // empreinte d'une fiche sans les cadeaux du professeur : dit si un autre appareil a vraiment changé l'album
  function empreinte(a, e) {
    const x = objet(e); delete x.k; delete x.ch; delete x.cl;
    let h = 5381; for (const c of (a || "") + JSON.stringify(x)) h = (Math.imul(h, 33) ^ c.charCodeAt(0)) >>> 0;
    return h.toString(36);
  }
  // ajoute aux exercices de l'élève les cadeaux en ligne qu'il n'a pas encore reçus (k : à recevoir, kr : déjà reçus)
  function cadeaux(e, enLigne) {
    const x = objet(e), deja = new Set([...liste(x.k).map(d => d.i), ...liste(x.kr)]), n = liste(objet(enLigne).k).filter(d => d && !deja.has(d.i));
    if (!n.length) return e;
    x.k = [...liste(x.k), ...n]; return JSON.stringify(x);
  }
  // les chapitres ouverts par le professeur viennent toujours de la fiche en ligne
  function chapitres(e, enLigne) {
    const x = objet(e), l = liste(objet(enLigne).ch);
    if (l.length) x.ch = l; else delete x.ch;
    const cl = objet(enLigne).cl; if (cl) x.cl = cl; else delete x.cl;
    return JSON.stringify(x);
  }
  // envoie une version ; rend la fiche en ligne à jour, ou null si le compte n'existe plus
  async function envoie(k, v, a, e, b) {
    for (let essai = 0; ; essai++) {
      const R = await appel(k);
      if (!R) return null;
      const autre = R.v !== v && empreinte(R.a, R.e) !== b && avance(R.a, R.e) >= avance(a, e); // un autre appareil a fait avancer l'album
      const t = fusionne(objet(e).t, objet(R.e).t), x = avec(chapitres(cadeaux(autre ? R.e : e, R.e), R.e), t), y = autre ? R.a : a;
      if (y === R.a && x === R.e) return R;
      const veille = R.j !== jour(), F = { v: R.v + 1, j: jour(), a: y, e: x, ha: (veille ? R.a : R.ha) || "", he: (veille ? R.e : R.he) || "" };
      try { await appel(k, F); return F; } catch (z) { if (z.message !== "refus" || essai) throw z; } // un autre appareil vient d'écrire : on relit
    }
  }
  function efface() { range(A); range(E); range(C); for (const k of [...cles(TRAVAIL), ...cles(BROUILLON)]) range(k); rendAppareil(); }
  function adopte(c, R) {
    const autre = R.a !== lisTexte(A) || avec(R.e, null) !== avec(lisTexte(E), null);
    range(A, R.a);
    const travail = rangeE(R.e);
    note({ ...c, v: R.v, b: empreinte(R.a, R.e), ...ouvre(R.e), sale: false, u: Date.now() });
    if (autre || travail) previens();
    if (travail && dansAppli && performance.now() < 8000) rouvre();
  }
  const enFile = f => (file = file.then(f, f));
  const synchro = () => enFile(async () => {
    const c = compte();
    if (!c) return true;
    try {
      const a = lisTexte(A), e = lisE(), R = c.sale ? await envoie(c.k, c.v, a, e, c.b) : await appel(c.k), d = compte();
      if (!d || d.k !== c.k) return true; // le compte a changé pendant l'envoi
      if (!R) { efface(); previens(); if (dansAppli) rouvre(); return true; }
      if (lisTexte(A) !== a || lisE() !== e) { note({ ...d, v: R.v, b: empreinte(R.a, R.e), ...ouvre(R.e), sale: true }); clearTimeout(minuteur); minuteur = setTimeout(synchro, 500); } // l'élève a continué à jouer
      else adopte(d, R);
      previens();
      return true;
    } catch { previens(); return false; }
  });
  function pousser() {
    const c = compte();
    if (!c) return;
    note({ ...c, sale: true, u: Date.now() });
    clearTimeout(minuteur); minuteur = setTimeout(synchro, 1200);
  }
  async function connecter(id, code, garder) {
    id = simple(id); code = simple(code);
    if (!id || !/^\d{4}$/.test(code)) throw new Error("Écris ton identifiant, puis ton code à 4 chiffres.");
    let k, R;
    try { k = await cle(id, code); R = await appel(k); } catch (e) {
      throw new Error(e.message === "refus" ? "Les comptes ne sont pas encore ouverts. Préviens ton professeur." : "Internet ne répond pas. Réessaie dans un instant.");
    }
    if (!R) throw new Error("L’identifiant ou le code est faux. Regarde bien ton étiquette.");
    if (compte()) await quitter();
    const p = (lisJson(ATTENTE) || {})[k];
    const ici = releve(), en = p ? p.e : R.e, seul = garder ? Object.keys(ici).filter(x => !(objet(en).t || {})[x]) : []; // sur son propre appareil, l'élève garde ce qu'il a fait sans compte
    if (!garder) metDeCote();
    range(A, p ? p.a : R.a); rangeE(seul.length ? avec(en, { ...objet(en).t, ...Object.fromEntries(seul.map(x => [x, ici[x]])) }) : en);
    if (!note({ id, k, v: p ? p.v : R.v, b: p ? p.b : empreinte(R.a, R.e), ...ouvre(R.e), sale: !!p || seul.length > 0, garder: !!garder, u: Date.now() })) throw new Error("Ce navigateur n’enregistre rien. Essaie avec un autre navigateur.");
    if (p || seul.length) await synchro();
    previens();
  }
  // ferme le compte ; rend false si l'envoi doit attendre le retour d'Internet
  async function quitter() {
    clearTimeout(minuteur);
    const c = compte();
    if (!c) return true;
    if (c.sale) await synchro();
    const d = compte();
    if (d && d.sale) { const p = lisJson(ATTENTE) || {}; p[d.k] = { v: d.v, b: d.b, a: lisTexte(A), e: lisE() }; range(ATTENTE, JSON.stringify(p)); }
    efface(); previens();
    return !(d && d.sale);
  }
  const attentes = () => enFile(async () => {
    const p = lisJson(ATTENTE);
    for (const [k, x] of Object.entries(p || {})) {
      if ((compte() || {}).k === k) continue;
      try { await envoie(k, x.v, x.a, x.e, x.b); } catch { continue; }
      const q = lisJson(ATTENTE) || {}; delete q[k]; range(ATTENTE, Object.keys(q).length ? JSON.stringify(q) : "");
    }
  });
  const perime = () => { const c = compte(); return !!c && !c.garder && Date.now() - (c.u || 0) > HEURE; };
  async function veille() {
    if (perime()) { await quitter(); if (dansAppli) { rouvre(); return; } } else if (compte()) await synchro();
    await attentes();
  }
  addEventListener("storage", ev => { if (ev.key === C) previens(); });
  addEventListener("online", veille);
  addEventListener("visibilitychange", () => { const c = compte(); if (document.hidden && c && c.sale) { clearTimeout(minuteur); synchro(); } });
  // une application vient d'enregistrer « Mon travail » : on l'envoie
  const ecrit = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, x) { ecrit.call(this, k, x); if (!interne && this === localStorage && TRAVAIL.test(k)) pousser(); };
  addEventListener("focus", () => { if (perime()) veille(); });
  const pret = veille();

  /* ---------- Fenêtre de connexion : pages de classe et applications (l'album a la sienne) ---------- */
  const SANS = "album-maths-6e-sans"; // l'élève a choisi de travailler sans compte, jusqu'à la fermeture de l'onglet
  const sansChoisi = () => { try { return sessionStorage.getItem(SANS) === "1"; } catch { return false; } };
  const choisitSans = oui => { try { if (oui) sessionStorage.setItem(SANS, "1"); else sessionStorage.removeItem(SANS); } catch { /* sans mémoire, la fenêtre reviendra */ } };
  let dlg;
  function fenetre(info = "") {
    if (!dlg) {
      const s = document.createElement("style");
      s.textContent = `#compte-6e{width:min(440px,92vw);max-height:92vh;overflow:auto;box-sizing:border-box;padding:22px 24px;border:2px solid #1d3a8a;border-radius:14px;background:#fffefa;color:#1b2333;font:17px/1.5 "Atkinson Hyperlegible","Segoe UI",system-ui,sans-serif}
        #compte-6e::backdrop{background:#fbf8f1f2}
        #compte-6e h2{margin:0 0 .3em;color:#1d3a8a;font:700 1.4rem/1.3 inherit;font-size:1.4rem;border:0}#compte-6e p{margin:0 0 12px}#compte-6e label{display:block;margin:0 0 4px;font-weight:700}
        #compte-6e input[type=text]{display:block;width:100%;box-sizing:border-box;min-height:48px;margin:0 0 12px;padding:.4em .7em;border:2px solid #c9d3ee;border-radius:10px;background:#fff;color:inherit;font:700 1.2rem/1.2 inherit;font-size:1.2rem}
        #compte-6e .ck{display:flex;align-items:center;gap:10px;min-height:44px;font-weight:400}#compte-6e .ck input{width:22px;height:22px;flex:none;margin:0}
        #compte-6e button{display:block;width:100%;min-height:48px;margin:8px 0 0;padding:.4em 1em;border:2px solid #1d3a8a;border-radius:10px;background:#1d3a8a;color:#fff;font:inherit;font-weight:700;cursor:pointer}
        #compte-6e button.sans{background:none;color:#1d3a8a;border-color:#c9d3ee;font-weight:400}#compte-6e button:disabled{opacity:.6}
        #compte-6e .ko,#compte-6e .ok{padding:8px 12px;border-radius:8px;background:#fbe3de;color:#7a1f14}#compte-6e .ok{background:#e1f1e6;color:#1d4a1a}#compte-6e [hidden]{display:none}
        #compte-6e :focus-visible{outline:3px solid #2c4fb5;outline-offset:2px}`;
      document.head.append(s);
      dlg = document.createElement("dialog"); dlg.id = "compte-6e"; dlg.setAttribute("aria-labelledby", "compte-titre");
      dlg.innerHTML = `<h2 id="compte-titre">Connecte-toi</h2><p class="ok" role="status" hidden></p><p>Ton identifiant et ton code sont sur ton étiquette. ${album ? "Tes exercices sont enregistrés et te font gagner des cartes." : "Tes exercices sont enregistrés dans ton compte."} Ton professeur peut voir ton travail.</p><p class="ko" role="alert" hidden></p>
        <form><label for="compte-id">Identifiant</label><input type="text" id="compte-id" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="24" placeholder="renard47" required>
        <label for="compte-code">Code à 4 chiffres</label><input type="text" id="compte-code" inputmode="numeric" autocomplete="off" maxlength="4" pattern="[0-9]{4}" title="Écris les 4 chiffres de ton code." required>
        <label class="ck"><input type="checkbox"> Cet appareil est à moi : je reste connecté.</label><button>Me connecter</button></form>
        <button type="button" class="sans">${album ? "Continuer sans compte, donc sans gagner de cartes" : "Continuer sans compte"}</button>`;
      dlg.addEventListener("cancel", ev => ev.preventDefault()); // l'élève choisit : se connecter ou continuer sans compte
      dlg.querySelector(".sans").addEventListener("click", () => { choisitSans(true); dlg.close(); previens(); });
      dlg.querySelector("form").addEventListener("submit", async ev => {
        ev.preventDefault();
        const [id, code, garder] = dlg.querySelectorAll("input"), b = dlg.querySelector("form button"), ko = dlg.querySelector(".ko");
        b.disabled = true; b.textContent = "Connexion…"; ko.hidden = true;
        try { await connecter(id.value, code.value, garder.checked); choisitSans(false); dlg.close(); if (dansAppli) rouvre(); } catch (e) { ko.textContent = e.message; ko.hidden = false; code.value = ""; code.focus(); }
        b.disabled = false; b.textContent = "Me connecter";
      });
      document.body.append(dlg);
    }
    const ok = dlg.querySelector(".ok"); ok.textContent = info; ok.hidden = !info; dlg.querySelector(".ko").hidden = true;
    dlg.querySelector("form").reset();
    if (!dlg.open) dlg.showModal();
    dlg.querySelector("#compte-id").focus();
  }
  const INFO = "college-compte-info";
  async function changer() {
    const ok = await quitter(), info = ok ? "Le travail précédent est enregistré et fermé." : "Internet ne répond pas. Le travail précédent sera envoyé plus tard, depuis cet ordinateur.";
    choisitSans(false);
    if (dansAppli) { try { sessionStorage.setItem(INFO, info); sessionStorage.removeItem("college-rouvre"); } catch { /* la phrase ne s'affichera pas */ } return rouvre(); }
    fenetre(info);
  }

  /* ---------- Pages ---------- */
  const lien = (t, f, c = "button") => { const b = document.createElement("button"); b.type = "button"; b.className = c; b.textContent = t; b.addEventListener("click", f); return b; };
  // bandeau des pages de classe ; si la connexion n'est pas demandée (libre), une simple ligne pour ceux qui ont un compte
  function bandeau(parent, cartes, libre) {
    const p = document.createElement("div"); p.className = "compte-bandeau"; parent.prepend(p);
    const peindre = () => {
      const c = compte(), t = document.createElement("p"), a = document.createElement("a");
      a.className = "button"; a.href = new URL("apps/album-maths.html", M.ROOT).href; a.textContent = "Ouvrir mon album";
      t.textContent = c ? `Bonjour, ${c.id} !${cartes && liste(objet(lisTexte(E)).k).length ? " Ton professeur t’a fait un cadeau : ouvre ton album." : ""}`
        : libre ? "Tu as un compte ? Connecte-toi pour retrouver ton travail." : cartes ? "Tu n’es pas connecté : tes exercices ne donnent pas de cartes." : "Tu n’es pas connecté : ton travail reste sur cet appareil.";
      p.replaceChildren(t, ...(c ? [...(cartes ? [a] : []), lien("Me déconnecter", changer, "button clair")] : [lien("Me connecter", () => fenetre())]));
    };
    suivis.add(peindre); peindre();
  }
  // dans une application : « Mon travail » dit où le travail est enregistré
  function ditCompte() {
    const c = compte();
    if (!c) return;
    for (const t of document.querySelectorAll(".compte-ici")) {
      const dit = document.createElement("p");
      dit.className = "compte-dit"; dit.append(`Ton travail est enregistré dans ton compte (${c.id}). Ton professeur peut le voir. `, lien("Ce n’est pas toi ?", changer, "compte-lien"));
      t.replaceWith(dit);
    }
    for (const x of document.querySelectorAll(".compte-efface")) x.hidden = true;
  }
  function surveilleTravail() {
    const s = document.createElement("style");
    s.textContent = ".compte-dit{margin:.6em 0}.compte-lien{padding:0;border:0;background:none;color:#1d3a8a;font:inherit;text-decoration:underline;cursor:pointer;min-height:0;box-shadow:none}.suivi [hidden],details[hidden]{display:none!important}@media print{.compte-dit{display:none}}";
    document.head.append(s);
    let prevu = false;
    const passe = () => { prevu = false; ditCompte(); };
    new MutationObserver(() => { if (!prevu) { prevu = true; requestAnimationFrame(passe); } }).observe(document.body, { childList: true, subtree: true });
    ditCompte();
  }
  // à l'arrivée : la connexion est-elle demandée à cette classe ?
  async function arrivee() {
    if (document.readyState === "loading") await new Promise(ok => document.addEventListener("DOMContentLoaded", ok, { once: true }));
    if (dansAppli) surveilleTravail();
    if (!dansAppli && !document.body.dataset.niveau) return; // accueil, album, espace professeur
    const n = niveau();
    let etat = {};
    try { etat = await M.charger(); } catch { return; } // sans réponse, le site marche sans les comptes
    const v = etat["apps/album-maths.html"];
    album = n === "6e" && (v === true || typeof v === "string" && v <= jour());
    const demande = album || !!(M.comptes || {})[n];
    if (!dansAppli && (!M.prof || demande || n === "6e" || compte())) bandeau(document.querySelector("#applications"), album || M.prof && n === "6e", !demande && !M.prof);
    await pret;
    if (dansAppli) await M.decide; // masque.js a choisi d'ouvrir ou de fermer l'application
    let info = ""; try { info = sessionStorage.getItem(INFO) || ""; sessionStorage.removeItem(INFO); } catch { /* sans mémoire */ }
    if (demande && !compte() && !M.prof && !sansChoisi() && !document.documentElement.classList.contains("masque-fermee")) fenetre(info);
  }
  arrivee();
  return {
    A, E, C, pret, fenetre, changer, desserre, liste, objet, cle, simple, connecter, quitter, pousser, jour,
    qui: () => { const c = compte(); return c && !perime() ? c.id : ""; },
    choisis: () => { const c = compte(); return c && !perime() ? liste(c.ch) : []; }, // chapitres ouverts à cet élève par le professeur
    livre: () => { const c = compte(); return c && !perime() ? c.cl || "" : ""; }, // clé des automatismes de 3e
    envoye: () => { const c = compte(); return !c || !c.sale; },
    suivre: f => suivis.add(f)
  };
})();
