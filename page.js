(() => {
  "use strict";
  /*
   * Une seule page.js pour l'accueil et pour les pages de classe.
   * - Accueil (index.html, <body> sans data-niveau) : une carte par classe.
   * - Page de classe (6e/, 4e/, 3e/ : <body data-niveau="6e">) : les fiches
   *   de applications.js dont le niveau correspond, en deux parties :
   *   « Mes chapitres » (fiches numérotées) puis les encadrés de ressources.
   * Les adresses de applications.js (apps/…, devoirs-communs-4e/…) partent de
   * la racine du site, quelle que soit la page qui les affiche.
   * Une application masquée (visibilite.json, lu par masque.js) n'apparaît que
   * sur un appareil connecté à l'espace professeur, avec la mention « Masquée ».
   * Les chapitres choisis par le professeur pour un élève (compte.js) s'affichent en tête de page,
   * masqués ou non, une fois l'élève connecté. S'il a droit à tout, rien n'est masqué pour lui.
   */
  const CLASSES = [
    { niveau: "6e", nom: "sixième" },
    { niveau: "4e", nom: "quatrième" },
    { niveau: "3e", nom: "troisième" }
  ];
  const SCRIPT_URL = document.currentScript ? document.currentScript.src : document.baseURI;
  const ROOT = new URL(".", SCRIPT_URL); // dossier de page.js = racine du site
  const pageLevel = document.body.dataset.niveau || "";

  // Ancien lien partagé « ?niveau=3e » : on va directement à la page de la classe.
  if (!pageLevel) {
    const requested = new URLSearchParams(location.search).get("niveau");
    if (CLASSES.some((c) => c.niveau === requested)) {
      location.replace(new URL(requested + "/", ROOT).href);
      return;
    }
  }

  function resolveUrl(value) {
    if (typeof value !== "string" || !value.trim()) return null;
    try {
      const url = new URL(value, ROOT);
      return ["https:", "http:", "file:"].includes(url.protocol) ? url.href : null;
    } catch { return null; }
  }

  const source = Array.isArray(window.APPLICATIONS_ELEVES) ? window.APPLICATIONS_ELEVES : [];
  const toutes = source.flatMap((item) => {
    if (!item || typeof item.titre !== "string" || !item.titre.trim()) return [];
    // niveau : "3e" ou une liste ["4e", "3e"] pour afficher la fiche sur plusieurs pages.
    const niveaux = (Array.isArray(item.niveau) ? item.niveau : [item.niveau])
      .filter((n) => CLASSES.some((c) => c.niveau === n));
    if (!niveaux.length) return [];
    const liens = Array.isArray(item.liens)
      ? item.liens.map((l) => ({ texte: l && l.texte, href: resolveUrl(l && l.url) })).filter((l) => l.texte && l.href)
      : [];
    const href = resolveUrl(item.url);
    if (!href && !liens.length) return [];
    const parties = Array.isArray(item.parties) ? item.parties.filter((p) => typeof p === "string") : [];
    return [{ ...item, niveaux, href, liens, parties }];
  });
  let items = toutes; // sans les fiches masquées, une fois visibilite.json lu

  const PROF = Boolean(window.MASQUE && window.MASQUE.prof);
  const choisis = () => (window.COMPTE ? window.COMPTE.choisis() : []); // ["thales-3e", …] ou ["*"]
  // Fiche avec un champ apres (["equerre-permis", …]) : elle n'apparaît que si ces permis sont obtenus.
  const permisOk = (cle) => { try { return JSON.parse(localStorage.getItem(cle))?.ok === true; } catch { return false; } };
  const debloquee = (item) => PROF || !Array.isArray(item.apres) || item.apres.every(permisOk);
  const signature = () => String(choisis()) + "|" + toutes.map((item) => (debloquee(item) ? 1 : 0)).join("");
  function appliquerVisibilite(etat) {
    const tout = choisis().includes("*");
    items = toutes.map((item) => {
      const v = etat[item.url];
      if (v === false) return tout && !PROF ? item : { ...item, masquee: true };
      return typeof v === "string" ? { ...item, ajout: v } : item;
    }).filter((item) => PROF || !item.masquee);
  }

  function element(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = String(content);
    return node;
  }
  // « 3e » s'écrit partout 3 suivi d'un e en exposant.
  function levelNode(level, prefix = "", suffix = "") {
    const frag = document.createDocumentFragment();
    const match = /^(\d+)(e)$/.exec(level);
    if (!match) { frag.append(prefix + level + suffix); return frag; }
    frag.append(prefix + match[1], element("sup", "", match[2]));
    if (suffix) frag.append(suffix);
    return frag;
  }
  // Dans un texte, « 4e » devient 4 suivi d'un e en exposant.
  function withSup(text) {
    const frag = document.createDocumentFragment();
    String(text).split(/(\d+e)\b/).forEach((part, i) => {
      if (i % 2) frag.append(part.slice(0, -1), element("sup", "", "e")); else if (part) frag.append(part);
    });
    return frag;
  }
  const plural = (n, word) => `${n} ${word}${n > 1 ? "s" : ""}`;

  function showUpdateDate() {
    const out = document.querySelector("#updated");
    const value = typeof window.MISE_A_JOUR === "string" ? window.MISE_A_JOUR : "";
    const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(value + "T12:00:00") : null;
    if (!out || !date || Number.isNaN(date.getTime())) return;
    const time = element("time", "", date.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }));
    time.dateTime = value;
    out.append("Mise à jour le ", time, ".");
  }

  /* ---------- Accueil : une carte par classe ---------- */
  function renderHome() {
    const doors = document.querySelector("#classes");
    for (const c of CLASSES) {
      const inLevel = items.filter((item) => !item.masquee && debloquee(item) && item.niveaux.includes(c.niveau));
      const apps = inLevel.filter((item) => item.href).length;
      const docs = inLevel.length - apps;
      const parts = [];
      if (apps) parts.push(plural(apps, "application"));
      if (docs) parts.push(plural(docs, "document"));

      const a = element("a", "card class-card");
      a.href = new URL(c.niveau + "/", ROOT).href;
      a.dataset.niveau = c.niveau;
      const band = element("div", "band");
      const big = element("p", "class-level");
      big.append(levelNode(c.niveau));
      const h2 = element("h2", "", `Classe de ${c.nom}`);
      band.append(big, h2);
      const count = element("p", "class-count", parts.length ? parts.join(" et ") : "Les applications arrivent bientôt.");
      const go = element("span", "button");
      go.append(levelNode(c.niveau, "Ouvrir la page des "));
      a.append(band, count, go);
      doors.append(a);
    }
  }

  /* ---------- Page de classe ---------- */
  // Deuxième partie de la page : son titre par classe, et ses encadrés (champ section des fiches).
  const SECONDE_PARTIE = { "6e": "S’entraîner", "4e": "Préparer le devoir commun", "3e": "Préparer le brevet" };
  const ENCADRES = [
    { section: "automatismes", titre: "Automatismes" },
    { section: "permis", titre: "Mes permis" },
    { section: "revisions", titre: "Épreuves communes" },
    { section: "brevets", titre: "Sujets de brevet", note: "Chaque nouveau sujet s’ajoute à cette liste." },
    { section: "devoirs", titre: "Devoirs communs" },
    { section: "", titre: "Autres ressources" }
  ];
  const JOURS_NOUVEAU = 15;

  function isNew(item) {
    if (typeof item.ajout !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(item.ajout)) return false;
    const days = (Date.now() - new Date(item.ajout + "T00:00:00").getTime()) / 86400000;
    return days >= 0 && days < JOURS_NOUVEAU;
  }
  const badgeNew = () => element("span", "badge-new", "Nouveau");

  function chapterTile(item, current, aVenir) {
    const a = element("a", "chap" + (current ? " current" : aVenir ? " a-venir" : "") + (item.masquee ? " masquee" : ""));
    a.href = item.href;
    const num = element("span", "chap-num");
    num.setAttribute("aria-hidden", "true");
    num.textContent = String(item.numero ?? "★");
    const text = element("span", "chap-text");
    const theme = element("span", "chap-theme", current ? `Chapitre en cours${item.theme ? " · " + item.theme : ""}` : (item.theme || ""));
    const title = element("span", "chap-title");
    if (item.numero !== undefined) title.append(element("span", "sr-only", `Chapitre ${item.numero} : `));
    title.append(withSup(item.titre));
    if (isNew(item)) title.append(" ", badgeNew());
    if (item.masquee) title.append(" ", element("span", "badge-masquee", "Masquée"));
    text.append(theme, title);
    const arrow = element("span", "chap-arrow", "›");
    arrow.setAttribute("aria-hidden", "true");
    a.append(num, text, arrow);
    return a;
  }

  function row(item, encadre) {
    const li = element("li", "bloc-row");
    const label = item.titreCourt || item.titre;
    // Une seule fiche dont le titre est celui de l'encadré : on n'écrit pas deux fois le titre.
    if (label !== encadre.titre || isNew(item) || item.masquee) {
      const name = element("p", "bloc-name");
      if (label !== encadre.titre) name.append(withSup(label));
      if (isNew(item)) name.append(label !== encadre.titre ? " " : "", badgeNew());
      if (item.masquee) name.append(name.hasChildNodes() ? " " : "", element("span", "badge-masquee", "Masquée"));
      li.append(name);
    }
    if (item.resume) li.append(element("p", "bloc-resume", item.resume));
    const actions = element("p", "bloc-actions");
    if (item.href) {
      const open = element("a", "button small", "Ouvrir");
      open.href = item.href;
      open.setAttribute("aria-label", `Ouvrir : ${item.titre}`);
      actions.append(open);
    }
    for (const lien of item.liens) {
      const a = element("a", "button small ghost", lien.texte);
      a.href = lien.href;
      a.setAttribute("aria-label", `${lien.texte} : ${item.titre}`);
      actions.append(a);
    }
    li.append(actions);
    return li;
  }

  function sectionTitle(text, id) {
    const section = element("section", "level-section");
    section.id = id;
    const h2 = element("h2", "level-title");
    h2.append(element("span", "", text));
    section.append(h2);
    return section;
  }

  function renderLevel() {
    const pourToi = toutes.filter((item) => item.href && debloquee(item) && choisis().includes(window.MASQUE.cleApp(item.url)));
    const own = items.filter((item) => debloquee(item) && item.niveaux.includes(pageLevel));
    const sections = document.querySelector("#sections");
    const empty = document.querySelector("#empty-state");
    const sectionOf = (item) => (item.sectionParNiveau && item.sectionParNiveau[pageLevel]) || item.section || "";
    // Réglage de l'espace professeur, sinon CHAPITRE_EN_COURS de applications.js.
    const enCours = { ...window.CHAPITRE_EN_COURS, ...(window.MASQUE && window.MASQUE.enCours) }[pageLevel];

    const chapters = own.filter((item) => Number.isFinite(item.numero) && item.href).sort((x, y) => x.numero - y.numero);
    const others = own.filter((item) => !chapters.includes(item));
    const known = ENCADRES.map((e) => e.section);
    const blocs = ENCADRES
      .map((e) => ({ ...e, list: others.filter((item) => (known.includes(sectionOf(item)) ? sectionOf(item) : "") === e.section) }))
      .filter((e) => e.list.length);

    const blocks = [];
    if (PROF) {
      const note = element("p", "mode-prof", "Mode prof : tu vois aussi les applications masquées aux élèves. ");
      const lien = element("a", "", "Ouvrir ou masquer");
      lien.href = new URL("prof/", ROOT).href;
      note.append(lien);
      blocks.push(note);
    }
    if (pourToi.length) {
      const section = sectionTitle("Pour toi", "pour-toi");
      section.append(element("p", "level-intro", pourToi.length > 1 ? "Ton professeur a choisi ces chapitres pour toi." : "Ton professeur a choisi ce chapitre pour toi."));
      const grid = element("div", "chap-grid");
      grid.append(...pourToi.map((item) => chapterTile(item)));
      section.append(grid);
      blocks.push(section);
    }
    // Deux boutons en tête de page quand il y a deux parties.
    if (chapters.length && blocs.length) {
      const nav = element("nav", "jump-nav");
      nav.setAttribute("aria-label", "Parties de la page");
      const toChapters = element("a", "jump", "Mes chapitres");
      toChapters.href = "#chapitres";
      toChapters.append(element("span", "jump-count", `· ${chapters.length}`));
      const toOthers = element("a", "jump ghost", SECONDE_PARTIE[pageLevel] || "Autres ressources");
      toOthers.href = "#ressources";
      const fresh = others.filter(isNew).length;
      if (fresh) toOthers.append(element("span", "jump-new", fresh > 1 ? `${fresh} nouveautés` : "1 nouveauté"));
      nav.append(toChapters, toOthers);
      blocks.push(nav);
    }
    if (chapters.length) {
      const section = sectionTitle("Mes chapitres", "chapitres");
      section.append(element("p", "level-intro", "Dans l’ordre du cours. Chaque chapitre contient le cours, les exercices et un D.S. blanc."));
      const grid = element("div", "chap-grid");
      grid.append(...chapters.map((item) => chapterTile(item, item.numero === enCours, Number.isFinite(enCours) && item.numero > enCours)));
      section.append(grid);
      blocks.push(section);
    }
    if (blocs.length) {
      const section = sectionTitle(SECONDE_PARTIE[pageLevel] || "Autres ressources", "ressources");
      const grid = element("div", "bloc-grid");
      for (const e of blocs) {
        const box = element("div", "bloc");
        box.append(element("h3", "", e.titre));
        const list = element("ul", "bloc-list");
        list.append(...e.list.map((item) => row(item, e)));
        box.append(list);
        if (e.note) box.append(element("p", "bloc-note", e.note));
        grid.append(box);
      }
      section.append(grid);
      blocks.push(section);
    }
    sections.replaceChildren(...blocks);
    empty.hidden = own.length + pourToi.length > 0;
  }

  (async () => {
    // Si visibilite.json ne répond pas, toutes les fiches s'affichent : une application
    // masquée reste fermée, car elle vérifie elle-même si elle est ouverte.
    let etat = null, vus = "";
    try { etat = await window.MASQUE.charger(); } catch { /* voir ci-dessus */ }
    const dessiner = () => { vus = signature(); if (etat) appliquerVisibilite(etat); if (pageLevel) renderLevel(); else renderHome(); };
    dessiner();
    addEventListener("pageshow", (e) => { if (e.persisted && signature() !== vus) dessiner(); }); // retour depuis un permis tout juste obtenu
    showUpdateDate();
    // L'élève se connecte, se déconnecte, ou sa fiche vient d'être relue.
    if (document.readyState === "loading" || !window.COMPTE) await new Promise((ok) => { if (document.readyState === "complete") ok(); else addEventListener("load", ok, { once: true }); });
    if (!pageLevel || !window.COMPTE) return;
    const suivre = () => { if (signature() !== vus) dessiner(); };
    window.COMPTE.suivre(suivre); suivre();
  })();
})();
