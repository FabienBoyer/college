/*
 * Comptes des élèves (6e, 4e et 3e) : un identifiant et un code à 4 chiffres par élève.
 * Le professeur y lit « Mon travail » de chaque élève ; en 6e, il peut aussi offrir des cartes.
 * La liste des comptes n'est lisible que par le professeur (acces/ dans la base). Elle ne contient aucun nom :
 * le professeur écrit les prénoms sur sa liste imprimée. Voir aussi apps/compte.js.
 */
window.COMPTES = (() => {
  "use strict";
  const { el, demander, passer, dire, expliquer, uid, fini } = window.PROF, BASE = window.MASQUE.SERVICE.base, SITE = "fabienboyer.github.io/college/";
  const niveauDe = nom => (/^[643]/.exec(nom.trim()) || [""])[0] && nom.trim()[0] + "e";
  const ANIMAUX = "renard loup tigre lion panda koala lynx zebre girafe gazelle castor herisson lapin lievre ecureuil faucon aigle hibou chouette pinson mesange colibri cygne heron pelican toucan panthere puma jaguar guepard dauphin orque narval phoque loutre morse requin homard crabe pieuvre tortue lezard gecko iguane cameleon papillon libellule abeille fourmi cigale grillon bison cerf chamois bouquetin poney cheval alpaga lama chameau kangourou wombat fennec suricate belette hermine martre pingouin manchot perruche corbeau cigogne".split(" ");
  let classes = {}, livre = ""; // livre : clé des automatismes de 3e, gardée dans acces/cles
  const boite = el("section", "card comptes");
  boite.id = "comptes";

  const hasard = n => { const t = new Uint32Array(1), max = 2 ** 32 - 2 ** 32 % n; do crypto.getRandomValues(t); while (t[0] >= max); return t[0] % n; };
  const nouveauCode = () => { for (;;) { const c = String(1000 + hasard(9000)); if (!/^(\d)\1{3}$/.test(c)) return c; } };
  function nouvelId(pris) { for (;;) { const n = 10 + hasard(90), i = ANIMAUX[hasard(ANIMAUX.length)] + n; if (n !== 69 && n !== 88 && !pris.has(i)) { pris.add(i); return i; } } }
  // identifiant et code choisis par le professeur : rend l'identifiant tel que l'élève peut le taper (sans majuscule, accent ni espace)
  const FACILES = /^(\d)\1{3}$|^(0123|1234|2345|3456|4567|5678|6789|9876|8765|7654|6543|5432|4321|3210)$/;
  function choisi(id, code, pris, ancien) {
    const x = window.COMPTE.simple(id);
    if (!/^[a-z][a-z0-9]{2,15}$/.test(x)) throw stop(`L’identifiant « ${id} » ne convient pas. Il faut de 3 à 16 lettres ou chiffres, en commençant par une lettre.`);
    if (pris.has(x)) throw stop(`L’identifiant ${x} est déjà pris.`);
    if (!/^\d{4}$/.test(code)) throw stop(`Le code de ${x} doit avoir exactement 4 chiffres.`);
    if (code !== ancien && FACILES.test(code)) throw stop(`Le code ${code} est trop facile à deviner. Choisis-en un autre pour ${x}.`);
    return [x, code];
  }
  // une ligne par élève : « identifiant code », ou l'identifiant seul (code tiré au hasard)
  function lireListe(texte) {
    const pris = tousIds(), l = [];
    for (const ligne of texte.split("\n").map(t => t.trim()).filter(Boolean)) {
      const m = ligne.split(/[\s;,]+/).filter(Boolean);
      if (m.length > 2) throw stop(`La ligne « ${ligne} » ne convient pas. Écris l’identifiant sans espace, puis le code.`);
      const c = choisi(m[0] || ligne, m[1] || nouveauCode(), pris); pris.add(c[0]); l.push(c);
    }
    if (l.length > 40) throw stop("Une classe peut avoir 40 comptes au maximum.");
    return l;
  }
  // compte d'un élève qui n'est dans aucune classe : tous ces comptes sont rangés ensemble
  const HORS = "hors", NOM_HORS = "Hors classe";
  const nomme = id => id === HORS ? "du groupe « Hors classe »" : `de la classe ${classes[id].n}`;
  const tousIds = () => new Set(Object.values(classes).flatMap(c => Object.keys(c.e || {})));
  const cle = (id, code) => window.COMPTE.cle(id, code);
  const jour = () => window.COMPTE.jour();
  const lire = async chemin => demander(`${BASE}/${chemin}.json?auth=${await passer()}`);
  const changer = async envoi => demander(`${BASE}/.json?auth=${await passer()}`, { method: "PATCH", body: JSON.stringify(envoi) });
  const vierge = () => ({ v: 1, j: jour(), a: "", e: "", ha: "", he: "" });
  const nb = n => `${n} élève${n > 1 ? "s" : ""}`;

  async function agir(texte, f, ok) {
    boite.inert = true; dire(texte);
    try { await f(); dessiner(); dire(ok, "ok"); } catch (e) { if (fini(e)) return; dire(e.dit || expliquer(e), "erreur"); } finally { boite.inert = false; }
  }
  const stop = dit => Object.assign(new Error(dit), { dit });
  function bouton(texte, f, classe = "button ghost") { const b = el("button", classe, texte); b.type = "button"; b.addEventListener("click", f); return b; }

  async function creer(nom, n, choisis = []) {
    const pris = tousIds(), id = "c" + Date.now(), e = {}, envoi = {};
    for (const [x, code] of choisis) { e[x] = code; pris.add(x); }
    if (!choisis.length) for (let i = 0; i < n; i++) e[nouvelId(pris)] = nouveauCode();
    for (const x of Object.keys(e)) { envoi["albums/" + await cle(x, e[x])] = { ...vierge(), e: avecLivre({}, nom) }; }
    envoi["acces/" + id] = { n: nom, d: jour(), e };
    await changer(envoi); classes[id] = envoi["acces/" + id];
  }
  async function ajouter(id, x, code, tout) {
    const envoi = { [`acces/${id}/e/${x}`]: code, ["albums/" + await cle(x, code)]: { ...vierge(), e: avecLivre(tout ? { ch: ["*"] } : {}, classes[id] ? classes[id].n : NOM_HORS) } }, neuf = !classes[id] && { n: NOM_HORS, d: jour() };
    if (neuf) { envoi[`acces/${id}/n`] = neuf.n; envoi[`acces/${id}/d`] = neuf.d; }
    if (tout) envoi[`acces/${id}/ch/${x}`] = ["*"];
    await changer(envoi);
    const c = classes[id] ||= neuf;
    c.e = { ...c.e, [x]: code }; if (tout) c.ch = { ...c.ch, [x]: ["*"] };
  }
  // change l'identifiant, le code ou les deux : la fiche de l'élève est déplacée à sa nouvelle adresse, dans le même envoi
  async function modifier(id, x, y, code) {
    if (x === y && classes[id].e[x] === code) return;
    const vieux = await cle(x, classes[id].e[x]), R = await lire("albums/" + vieux), envoi = { ["albums/" + vieux]: null, ["albums/" + await cle(y, code)]: R ? { ...R, v: 1 } : vierge() };
    if (x !== y) envoi[`acces/${id}/e/${x}`] = null;
    envoi[`acces/${id}/e/${y}`] = code;
    const l = choixDe(id, x);
    if (x !== y && l.length) { envoi[`acces/${id}/ch/${x}`] = null; envoi[`acces/${id}/ch/${y}`] = l; }
    await changer(envoi);
    delete classes[id].e[x]; classes[id].e[y] = code;
    if (l.length) { delete classes[id].ch[x]; classes[id].ch[y] = l; }
  }
  // fenêtre commune : ajouter un élève (x vide) ou modifier son compte ; tout est prérempli, le hasard reste possible
  let fiche = null;
  function fenetreCompte(id, x) {
    if (!fiche) {
      fiche = el("dialog", "cadeau acces");
      fiche.innerHTML = `<h2></h2><p class="info"></p><form method="dialog"><label class="mot-c">Identifiant<span><input name="id" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="24" required><button type="button" class="button ghost">Au hasard</button></span></label>
        <label class="mot-c">Code à 4 chiffres<span><input name="code" inputmode="numeric" autocomplete="off" maxlength="4" required><button type="button" class="button ghost">Au hasard</button></span></label>
        <label class="tout"><input type="checkbox"> Lui ouvrir tous les chapitres de 6e, 4e et 3e</label>
        <p>Évite le nom ou le prénom complet dans l’identifiant, et l’année de naissance dans le code.</p><p class="ko" role="alert" hidden></p><div class="actions"><button class="button" value="ok">Enregistrer</button><button class="button ghost" value="non" formnovalidate>Annuler</button></div></form>`;
      document.body.append(fiche);
    }
    const f = fiche.querySelector("form"), ko = fiche.querySelector(".ko"), [i, c, tout] = fiche.querySelectorAll("input"), [hi, hc] = fiche.querySelectorAll("span button");
    const pris = tousIds(); pris.delete(x);
    hi.onclick = () => { i.value = nouvelId(new Set(pris)); }; hc.onclick = () => { c.value = nouveauCode(); };
    fiche.querySelector("h2").textContent = x ? `Modifier le compte ${x}` : id === HORS ? "Ajouter un compte hors classe" : `Ajouter un élève en ${classes[id].n}`;
    tout.parentElement.hidden = !!x; tout.checked = id === HORS;
    fiche.querySelector(".info").textContent = x ? "Son travail est gardé. L’élève devra se reconnecter : l’ancien identifiant et l’ancien code ne marcheront plus." : "Garde ces valeurs tirées au hasard, ou écris les tiennes.";
    ko.hidden = true; i.value = x || nouvelId(new Set(pris)); c.value = x ? classes[id].e[x] : nouveauCode();
    f.onsubmit = ev => {
      if (ev.submitter && ev.submitter.value === "non") return;
      let y, code;
      try { [y, code] = choisi(i.value.trim(), c.value.trim(), pris, x && classes[id].e[x]); } catch (e) { ev.preventDefault(); ko.textContent = e.dit; ko.hidden = false; return; }
      agir("Enregistrement…", () => x ? modifier(id, x, y, code) : ajouter(id, y, code, tout.checked), `Le compte ${y} est prêt, avec le code ${code}.${!x && tout.checked ? " Tous les chapitres lui sont ouverts." : ""}`);
    };
    fiche.showModal(); i.select();
  }
  async function remettre(id, x) {
    const k = "albums/" + await cle(x, classes[id].e[x]), R = await lire(k);
    if (!R || !R.ha) throw stop(`Il n’y a pas encore de copie pour ${x}.`);
    await changer({ [k]: { v: R.v + 1, j: R.j, a: R.ha, e: avecLivre(objetChoix(window.COMPTE.objet(R.he), choixDe(id, x)), classes[id].n), ha: R.a, he: R.e } }); // les chapitres choisis restent ceux d'aujourd'hui
  }
  async function supprimer(id, x) {
    const envoi = {};
    for (const [i, code] of Object.entries(classes[id].e || {})) if (!x || i === x) envoi["albums/" + await cle(i, code)] = null;
    envoi[x ? `acces/${id}/e/${x}` : "acces/" + id] = null;
    if (x) envoi[`acces/${id}/ch/${x}`] = null;
    await changer(envoi);
    if (x) { delete classes[id].e[x]; if (classes[id].ch) delete classes[id].ch[x]; } else delete classes[id];
  }

  // réécrit les exercices de plusieurs élèves (f reçoit l'objet e et l'identifiant, et rend le nouveau texte)
  async function retoucher(id, eleves, f, plus = {}) {
    for (let essai = 0; ; essai++) {
      const envoi = { ...plus };
      await Promise.all(eleves.map(async x => {
        const k = "albums/" + await cle(x, classes[id].e[x]), R = await lire(k);
        if (R) envoi[k] = { ...R, v: R.v + 1, e: f(window.COMPTE.objet(R.e), x) };
      }));
      try { return await changer(envoi); } catch (x) { if (essai > 2 || x.message !== "PERMISSION_DENIED") throw x; } // un élève vient d'enregistrer : on relit
    }
  }

  /* ---------- Chapitres ouverts à certains élèves ----------
     La liste est dans la fiche de l'élève (e.ch), que son appareil lit, et en copie dans acces/<classe>/ch pour l'afficher ici.
     ["*"] ouvre tout, y compris les chapitres ajoutés plus tard. */
  const TOUT = "*", choixDe = (id, x) => (classes[id].ch || {})[x] || [];
  const texteE = e => Object.keys(e).length ? JSON.stringify(e) : "";
  const objetChoix = (e, l) => { if (l.length) e.ch = l; else delete e.ch; return e; };
  const avecChoix = (e, l) => texteE(objetChoix(e, l));
  const memes = (a, b) => [...a].sort().join() === [...b].sort().join();
  /* ---------- Automatismes de 3e, réservés aux élèves inscrits ----------
     Les exercices viennent d'un livre publié. Ils sont chiffrés dans apps/automatismes.bin ; la clé n'est jamais dans le dépôt.
     Le professeur la colle ici une fois : elle est rangée dans acces/cles, puis dans la fiche (champ cl) des élèves de 3e et hors classe. */
  const aLivre = nom => niveauDe(nom) === "3e" || nom === NOM_HORS;
  const avecLivre = (e, nom) => { if (livre && aLivre(nom)) e.cl = livre; else delete e.cl; return texteE(e); };
  async function cleJuste(k) {
    const r = await fetch(new URL("apps/automatismes.bin", window.MASQUE.ROOT), { cache: "no-store" });
    if (!r.ok) throw stop("Le fichier des exercices ne répond pas. Réessaie dans un instant.");
    try {
      const b = new Uint8Array(await r.arrayBuffer()), brut = Uint8Array.from(atob(k.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
      const c = await crypto.subtle.importKey("raw", brut, "AES-CBC", false, ["decrypt"]);
      const clair = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-CBC", iv: b.slice(0, 16) }, c, b.slice(16)));
      return clair[0] === 31 && clair[1] === 139; // début d'un fichier gzip
    } catch { return false; }
  }
  async function donnerLivre(k) {
    if (!await cleJuste(k)) throw stop("Cette clé n’ouvre pas les exercices. Copie-la en entier, sans espace.");
    await changer({ "acces/cles/automatismes": k });
    livre = k; gardeLivre();
    for (const [id, c] of Object.entries(classes)) if (aLivre(c.n)) await retoucher(id, Object.keys(c.e || {}), e => avecLivre(e, c.n));
  }
  const gardeLivre = () => { try { if (livre) localStorage.setItem("college-prof-livre", livre); else localStorage.removeItem("college-prof-livre"); } catch { /* stockage bloqué */ } };
  function blocLivre() {
    const d = el("div"), l = Object.values(classes).filter(c => aLivre(c.n)), n = l.reduce((s, c) => s + Object.keys(c.e || {}).length, 0);
    d.append(el("h2", "deux", "Automatismes de 3e"));
    if (livre) {
      d.append(el("p", "", n ? `L’accès est donné à ${nb(n)} de 3e ou hors classe. Les nouveaux comptes de 3e l’auront aussi.` : "La clé est enregistrée. Quand tu créeras ta classe de 3e, tes élèves auront l’accès."));
      return d;
    }
    const f = el("form", "creer"), a = el("label", "", "Clé des exercices"), i = el("input"), ok = el("button", "button", "Enregistrer la clé");
    i.required = true; i.autocomplete = "off"; i.spellcheck = false; a.append(i); f.append(a, ok);
    f.addEventListener("submit", ev => { ev.preventDefault(); const k = i.value.trim(); agir("Vérification de la clé…", () => donnerLivre(k), "La clé est enregistrée. Tes élèves de 3e inscrits peuvent ouvrir les automatismes."); });
    d.append(el("p", "", "Les exercices de ton livre s’ouvrent avec le compte de l’élève. Colle ici la clé, une seule fois."), f);
    return d;
  }

  async function affecter(id, choix) { // { identifiant: [chapitres] }
    const eleves = Object.keys(choix).filter(x => !memes(choix[x], choixDe(id, x)));
    if (!eleves.length) return;
    await retoucher(id, eleves, (e, x) => avecChoix(e, choix[x]), Object.fromEntries(eleves.map(x => [`acces/${id}/ch/${x}`, choix[x].length ? choix[x] : null])));
    classes[id].ch = { ...classes[id].ch };
    for (const x of eleves) if (choix[x].length) classes[id].ch[x] = choix[x]; else delete classes[id].ch[x];
  }
  const resumeChoix = l => l.includes(TOUT) ? " (tous)" : l.length ? ` (${l.length})` : "";
  const caseA = (texte, coche, f) => { const l = el("label", "coche"), c = el("input"); c.type = "checkbox"; c.checked = coche; c.addEventListener("change", () => f(c.checked)); l.append(c, el("span", "", texte)); return l; };
  const nomChapitre = c => c.nom + (c.masque ? " (masqué)" : "");
  let fenetreC = null;
  function montreC(titreC, enregistrer, ...contenu) {
    if (!fenetreC) { fenetreC = el("dialog", "cadeau chapitres"); document.body.append(fenetreC); }
    const b = el("div", "actions");
    b.append(bouton("Enregistrer", () => { fenetreC.close(); enregistrer(); }, "button"), bouton("Annuler", () => fenetreC.close()));
    fenetreC.replaceChildren(el("h2", "", titreC), ...contenu, b);
    fenetreC.showModal(); fenetreC.scrollTop = 0;
  }
  const APRES = "Chaque élève voit ses chapitres en ouvrant la page de sa classe, une fois connecté à son compte.";
  // un élève, plusieurs chapitres
  function chapitresEleve(id, x) {
    const l = new Set(choixDe(id, x)), zone = el("div"), siens = niveauDe(classes[id].n);
    let tout = l.delete(TOUT);
    for (const n of [siens, "6e", "4e", "3e"].filter((n, i, t) => n && t.indexOf(n) === i)) {
      const d = el("details"), ici = window.PROF.chapitres().filter(c => c.niveau === n);
      d.open = n === siens || ici.some(c => l.has(c.cle));
      d.append(el("summary", "", `Chapitres de ${n}`), ...ici.map(c => caseA(nomChapitre(c), l.has(c.cle), oui => { if (oui) l.add(c.cle); else l.delete(c.cle); })));
      zone.append(d);
    }
    zone.hidden = tout;
    montreC(`Chapitres ouverts à ${x}`, () => agir("Enregistrement…", () => affecter(id, { [x]: tout ? [TOUT] : [...l] }), `Les chapitres de ${x} sont enregistrés.`),
      el("p", "", `Les chapitres cochés s’ouvrent pour cet élève seulement, même s’ils sont masqués aux autres. ${APRES}`),
      caseA("Tous les chapitres de 6e, 4e et 3e, même ceux qui seront ajoutés plus tard", tout, oui => { tout = oui; zone.hidden = oui; }), zone);
  }
  // un chapitre, plusieurs élèves d'une classe
  function chapitreClasse(id) {
    const eleves = Object.keys(classes[id].e || {}).sort(), l = Object.fromEntries(eleves.map(x => [x, new Set(choixDe(id, x))]));
    const choix = el("select"), lab = el("label", "mot-c", "Chapitre"), zone = el("div", "grille"), siens = niveauDe(classes[id].n), tous = window.PROF.chapitres();
    for (const n of [siens, "6e", "4e", "3e"].filter((n, i, t) => n && t.indexOf(n) === i)) {
      const g = el("optgroup"); g.label = `Chapitres de ${n}`; g.append(...tous.filter(c => c.niveau === n).map(c => new Option(nomChapitre(c), c.cle))); choix.append(g);
    }
    const premier = tous.find(c => c.niveau === siens && c.masque); if (premier) choix.value = premier.cle;
    const peindre = () => zone.replaceChildren(...eleves.map(x => {
      const tout = l[x].has(TOUT), k = caseA(x + (tout ? " (tous les chapitres)" : ""), tout || l[x].has(choix.value), oui => { if (oui) l[x].add(choix.value); else l[x].delete(choix.value); });
      k.firstChild.disabled = tout; return k;
    }));
    choix.addEventListener("change", peindre); lab.append(choix); peindre();
    montreC(`Ouvrir un chapitre à des élèves : ${classes[id].n}`, () => agir("Enregistrement…", () => affecter(id, Object.fromEntries(eleves.map(x => [x, [...l[x]]]))), "Les chapitres choisis sont enregistrés."),
      el("p", "", `Choisis un chapitre, puis coche les élèves. Tu peux changer de chapitre et continuer avant d’enregistrer. ${APRES}`), lab, zone);
  }

  /* ---------- Cadeaux : un sachet ou une carte ----------
     Le cadeau attend dans la fiche de l'élève (e.k) ; son album le reçoit à la connexion suivante. Les mots sont dans l'ordre de MOTS (album-maths.html). */
  const MOTS = ["Pas de message", "Bravo pour tes efforts !", "Merci pour ton aide !", "Beau progrès !", "Bonnes vacances !"];
  let cartes = null, offre = null;
  async function offrir(id, eleves, t, m) {
    return retoucher(id, eleves, (e, x) => {
      if ((e.k || []).length >= 20) throw stop(`${x} a déjà 20 cadeaux qui l’attendent.`);
      e.k = [...(e.k || []), { i: Date.now().toString(36) + hasard(1e6).toString(36), t, m }];
      return JSON.stringify(e);
    });
  }
  async function fenetreCadeau(id, eleves, qui) {
    if (!cartes) try { cartes = await (await fetch(new URL("prof/cartes-album.json", window.MASQUE.ROOT))).json(); } catch { dire("La liste des cartes ne répond pas. Réessaie.", "erreur"); return; }
    if (!offre) {
      offre = el("dialog", "cadeau");
      offre.innerHTML = `<h2></h2><form method="dialog"><label><input type="radio" name="quoi" value="s" checked> Un sachet de cinq cartes</label><label><input type="radio" name="quoi" value="c"> Une carte précise</label>
        <label class="carte" hidden>Nom de la carte<input list="cartes-album" autocomplete="off" placeholder="Écris le début du nom"></label><datalist id="cartes-album"></datalist>
        <label class="mot-c">Message<select></select></label><p class="ko" role="alert" hidden></p><div class="actions"><button class="button" value="ok">Offrir</button><button class="button ghost" value="non" formnovalidate>Annuler</button></div></form>`;
      offre.querySelector("datalist").append(...cartes.map(([, n]) => new Option("", n)));
      offre.querySelector("select").append(...MOTS.map((m, i) => new Option(m, i)));
      offre.addEventListener("change", () => { offre.querySelector(".carte").hidden = offre.querySelector("[name=quoi]:checked").value === "s"; });
      document.body.append(offre);
    }
    const f = offre.querySelector("form"), ko = offre.querySelector(".ko"), nom = offre.querySelector("input[list]");
    offre.querySelector("h2").textContent = `Offrir à ${qui}`; f.reset(); ko.hidden = true; offre.querySelector(".carte").hidden = true;
    f.onsubmit = ev => {
      if (ev.submitter && ev.submitter.value === "non") return;
      let t = "s", quoi = "Le sachet est offert";
      if (offre.querySelector("[name=quoi]:checked").value === "c") {
        const c = cartes.find(([, n]) => n.toLowerCase() === nom.value.trim().toLowerCase());
        if (!c) { ev.preventDefault(); ko.textContent = "Choisis une carte de la liste. Les légendaires et la carte unique ne s’offrent pas."; ko.hidden = false; return; }
        t = c[0]; quoi = `La carte ${c[1]} est offerte`;
      }
      agir("Envoi du cadeau…", () => offrir(id, eleves, t, Number(offre.querySelector("select").value)), `${quoi} à ${qui}. ${eleves.length > 1 ? "Chaque élève la" : "L’élève la"} recevra à sa prochaine connexion.`.replace(t === "s" ? / la recevra/ : /$^/, " le recevra"));
    };
    offre.showModal();
  }

  /* ---------- Connexion demandée à l'arrivée ---------- */
  function interrupteurs() {
    const f = el("fieldset", "demande"), etat = window.MASQUE.comptes;
    f.append(el("legend", "", "Demander la connexion en arrivant sur le site"));
    for (const n of ["6e", "4e", "3e"]) {
      const l = el("label", "", ""), c = el("input");
      c.type = "checkbox"; c.checked = !!etat[n]; l.append(c, ` Classes de ${n}`); f.append(l);
      c.addEventListener("change", () => agir("Enregistrement…", async () => { const oui = c.checked; try { await changer({ ["visibilite/comptes-" + n]: oui }); etat[n] = oui; } finally { c.checked = !!etat[n]; } }, `La connexion ${c.checked ? "est maintenant demandée" : "n’est plus demandée"} aux élèves de ${n}.`));
    }
    f.append(el("p", "", "L’élève peut toujours continuer sans compte. En 6e, la connexion est aussi demandée dès que l’album est visible."));
    return f;
  }

  /* ---------- Travail des élèves ----------
     travaux.json donne le nom des applications et de leurs parties (fabriqué par travaux.py). */
  let noms = null, fenetreT = null;
  const nombre = x => String(x).replace(".", ","), num = v => Number(v) || 0;
  async function charge() { if (!noms) noms = await (await fetch(new URL("prof/travaux.json", window.MASQUE.ROOT))).json(); }
  async function travailDe(id, x) {
    const R = await lire("albums/" + await cle(x, classes[id].e[x])), t = window.COMPTE.objet(R && R.e).t || {};
    return { jour: R && R.v > 1 ? R.j : "", t: Object.fromEntries(Object.entries(t).map(([k, v]) => [k, window.COMPTE.desserre(k, v)])) };
  }
  // une application → { lignes: [partie, fait, sans erreur], fait, juste, ds: [textes], colonnes }
  function resume(k, x) {
    const N = noms[k], r = { lignes: [], fait: 0, juste: 0, ds: [], colonnes: ["Exercices faits seul", "Sans erreur"] };
    const ajoute = (nom, f, j) => { if (f) r.lignes.push([nom, f, j]); r.fait += num(f); r.juste += num(j); };
    if (k === "tables-6e-suivi") {
      r.colonnes = ["Cases vertes sur 100", "Record au défi"];
      for (const [op, nom] of N.parties) {
        const f = (x.f || {})[op] || {}, j = (x.j || {})[op] || {}, vertes = Object.keys(f).filter(c => /[vl]$/.test(f[c]) && j[c] && j[c][1] > j[c][0]).length;
        const record = Math.max(0, ...Object.entries(x.rec || {}).filter(([c]) => c.startsWith(op + "|")).map(([, v]) => num(v)));
        if (vertes || record || Object.keys(f).length) r.lignes.push([nom, vertes, record || "—"]);
      }
      r.fait = num(x.n); r.juste = null; r.note = `Environ ${num(x.n)} réponses données en tout.`;
    } else if (k === "automatismes-suivi") {
      const l = Object.values(x.ex || {}); ajoute("Tous les tests", l.length, l.filter(v => v === 1 || v === 2).length);
      r.colonnes = ["Questions faites", "Réussies"];
    } else if (k === "calcul-litteral-1-v1") {
      for (const [p, nom] of N.parties) { const l = Object.values((x.stats || {})[p] || {}); ajoute(nom, l.reduce((s, v) => s + num(v[0]), 0), l.reduce((s, v) => s + num(v[1]), 0)); }
      const s = {}; for (const h of x.series || []) s[h.s] = Math.max(s[h.s] || 0, num(h.score));
      if (Object.keys(s).length) r.note = "Meilleurs scores aux séries : " + Object.entries(s).sort().map(([a, b]) => `${a} : ${b} / 8`).join(" ; ") + ".";
    } else for (const [p, nom] of N.parties) { const [f, j] = (x.m || {})[p] || [0, 0]; ajoute(nom, f, j); }
    for (const [sujet, d] of Object.entries(x.ds || {}).sort()) r.ds.push(`${sujet === "R" ? "tiré au hasard" : "sujet " + sujet} : ${typeof d === "object" ? `${nombre(d.n)} / ${nombre(d.max)}` : `${nombre(d)} / 20`}`);
    return r;
  }
  const connus = t => Object.keys(noms).filter(k => t[k]);
  const nomApp = k => (noms[k].numero ? noms[k].numero + ". " : "") + noms[k].titre;
  const date = j => /^\d{4}-/.test(j) ? j.split("-").reverse().join("/") : "jamais";
  function tableau(tete, lignes) {
    const t = el("table"), h = el("tr"); h.append(...tete.map(x => el("th", "", x))); t.append(h);
    for (const l of lignes) { const r = el("tr"); r.append(...l.map(x => { const d = el("td"); d.append(x instanceof Node ? x : String(x)); return d; })); t.append(r); }
    const d = el("div", "defile"); d.append(t); return d;
  }
  function montreT(titreT, ...contenu) {
    if (!fenetreT) { fenetreT = el("dialog", "cadeau travail"); document.body.append(fenetreT); }
    const b = el("div", "actions"); b.append(bouton("Imprimer", () => print(), "button ghost"), bouton("Fermer", () => fenetreT.close(), "button"));
    fenetreT.replaceChildren(el("h2", "", titreT), ...contenu, b);
    if (!fenetreT.open) fenetreT.showModal(); fenetreT.scrollTop = 0; dire("");
  }
  async function tente(f) { boite.inert = true; dire("Chargement…"); try { await charge(); await f(); } catch (e) { if (!fini(e)) dire(e.dit || expliquer(e), "erreur"); } finally { boite.inert = false; } }
  const travailEleve = (id, x) => tente(async () => {
    const { jour: j, t } = await travailDe(id, x), blocs = [el("p", "", `Classe ${classes[id].n}. Dernière activité : ${date(j)}.`)];
    for (const k of connus(t)) {
      const r = resume(k, t[k]);
      if (!r.lignes.length && !r.ds.length) continue;
      blocs.push(el("h3", "", nomApp(k)));
      if (r.lignes.length) blocs.push(tableau(["Partie", ...r.colonnes], r.lignes));
      if (r.ds.length) blocs.push(el("p", "", `Dernière note provisoire au D.S. blanc : ${r.ds.join(" ; ")}.`));
      if (r.note) blocs.push(el("p", "", r.note));
    }
    if (blocs.length === 1) blocs.push(el("p", "", "Cet élève n’a pas encore fait d’exercice seul."));
    montreT(`Travail de ${x}`, ...blocs);
  });
  const travailClasse = id => tente(async () => {
    const l = await Promise.all(Object.keys(classes[id].e || {}).sort().map(async x => [x, await travailDe(id, x)]));
    const vues = Object.keys(noms).filter(k => l.some(([, d]) => d.t[k])), choix = el("select"), zone = el("div"), lab = el("label", "mot-c", "Chapitre");
    choix.append(new Option("Tous les chapitres", ""), ...vues.map(k => new Option(nomApp(k), k))); lab.append(choix);
    const eleve = x => bouton(x, () => travailEleve(id, x), "lien");
    const peindre = () => {
      const k = choix.value;
      zone.replaceChildren(k ? tableau(["Élève", ...(k === "tables-6e-suivi" ? ["Cases vertes sur 300"] : resume(k, {}).colonnes), "D.S. blanc"], l.map(([x, d]) => {
        const r = resume(k, d.t[k] || {});
        return [eleve(x), ...(k === "tables-6e-suivi" ? [r.lignes.reduce((s, m) => s + m[1], 0) || "—"] : [r.fait || "—", r.fait ? r.juste : "—"]), r.ds.join(" ; ") || "—"];
      })) : tableau(["Élève", "Exercices faits seul", "Sans erreur", "Chapitres travaillés", "Dernière activité"], l.map(([x, d]) => {
        const rs = connus(d.t).filter(k => k !== "tables-6e-suivi").map(k => resume(k, d.t[k])).filter(r => r.fait), f = rs.reduce((s, r) => s + r.fait, 0);
        return [eleve(x), f || "—", f ? rs.reduce((s, r) => s + r.juste, 0) : "—", rs.length || "—", date(d.jour)];
      })));
    };
    choix.addEventListener("change", peindre); peindre();
    montreT(`Travail de la classe ${classes[id].n}`, lab, zone);
  });

  /* ---------- Impression ---------- */
  function imprimer(id, etiquettes) {
    const f = window.open("", "_blank");
    if (!f) { dire("Le navigateur a bloqué la page à imprimer. Autorise les fenêtres pour ce site, puis recommence.", "erreur"); return; }
    const c = classes[id], d = f.document, l = Object.entries(c.e || {}).sort(([a], [b]) => a.localeCompare(b));
    d.documentElement.lang = "fr"; d.title = (etiquettes ? "Étiquettes " : "Liste ") + c.n;
    const s = d.createElement("style");
    s.textContent = `@page{size:A4;margin:11mm}*{box-sizing:border-box}body{margin:0;font:12pt/1.35 Arial,Helvetica,sans-serif;color:#000}
      .g{display:grid;grid-template-columns:repeat(3,1fr)}.t{border:1px dashed #777;padding:2mm;height:30mm;font-size:11pt;break-inside:avoid;text-align:center}
      .t p{margin:0 0 .5mm;line-height:1.2}.t b{font:700 14pt/1.15 "Courier New",monospace}.t b.long{font-size:10pt}.t small{font-size:9pt}
      h1{font-size:16pt;margin:0 0 4mm}table{border-collapse:collapse;width:99%}td,th{border:1px solid #000;padding:1.7mm 3mm;text-align:left;font-size:12pt}tr{break-inside:avoid}td:nth-child(2),td:nth-child(3){font:700 13pt "Courier New",monospace}th:last-child{width:45%}`;
    d.head.append(s);
    const n = (balise, texte, parent) => { const x = d.createElement(balise); if (texte) x.textContent = texte; if (parent) parent.append(x); return x; };
    if (etiquettes) {
      const g = n("div", "", d.body); g.className = "g";
      for (const [i, code] of l) { const t = n("div", "", g); t.className = "t"; n("p", niveauDe(c.n) === "6e" ? "Mes maths et mon album" : "Je révise mes maths", t); const a = n("p", "Identifiant : ", t); n("b", i, a).className = i.length > 11 ? "long" : ""; const b = n("p", "Code : ", t); n("b", code, b); n("small", SITE + (niveauDe(c.n) || ""), n("p", "", t)); n("small", "Je garde mon code pour moi.", n("p", "", t)); }
    } else {
      n("h1", `Comptes de la classe ${c.n}`, d.body); n("p", "Cette liste reste chez le professeur. Écrivez le prénom de l’élève en face de l’étiquette que vous lui donnez.", d.body);
      const t = n("table", "", d.body), h = n("tr", "", t); for (const x of ["N°", "Identifiant", "Code", "Prénom et nom"]) n("th", x, h);
      l.forEach(([i, code], k) => { const r = n("tr", "", t); n("td", String(k + 1), r); n("td", i, r); n("td", code, r); n("td", "", r); });
    }
    f.focus(); setTimeout(() => f.print(), 250);
  }

  /* ---------- Affichage ---------- */
  function titre(texte) {
    const liens = el("div", "actions");
    for (const [t, u] of [["Essayer l’album", "apps/album-maths.html#prof"], ["Choisir les cartes et voir les vidéos", "album/professeur.html"]]) {
      const a = el("a", "button ghost", t); a.href = new URL(u, window.MASQUE.ROOT).href; a.target = "_blank"; a.rel = "noopener"; liens.append(a);
    }
    boite.replaceChildren(el("h2", "", "Album de cartes (6e)"), liens, el("h2", "deux", "Comptes des élèves"), el("p", "", texte));
  }
  function dessiner() {
    const ouvertes = new Set([...boite.querySelectorAll("details[open]")].map(d => d.dataset.id));
    titre("Chaque élève reçoit un identifiant et un code à 4 chiffres. Son travail est enregistré en ligne et tu peux le lire ici, sans code à recopier. Tu peux les choisir ou les laisser au hasard. N’enregistre aucun nom ici : écris les prénoms sur ta liste imprimée.");
    boite.append(interrupteurs());
    const bloc = blocLivre();
    const f = el("form", "creer"), a = el("label", "", "Nom de la classe"), b = el("label", "", "Nombre d’élèves"), i = el("input"), j = el("input"), ok = el("button", "button", "Créer les comptes");
    i.required = j.required = true; i.maxLength = 12; i.placeholder = "6eB"; a.append(i);
    j.type = "number"; j.min = 1; j.max = 40; j.value = 27; b.append(j);
    const choix = el("details", "choix"), zone = el("textarea"), lab = el("label", "", "Un élève par ligne : l’identifiant, un espace, puis le code. Sans code, il est tiré au hasard.");
    zone.rows = 6; zone.placeholder = "comete12 4728\npixel7 9053\nnova31"; zone.spellcheck = false; lab.append(zone);
    choix.append(el("summary", "", "Choisir moi-même les identifiants et les codes"), lab, el("p", "", "Évite les noms et les prénoms complets. Quand cette liste est remplie, elle remplace le nombre d’élèves."));
    f.append(a, b, ok, choix);
    f.addEventListener("submit", ev => { ev.preventDefault(); const nom = i.value.trim(), n = Number(j.value); if (!niveauDe(nom)) { dire("Le nom de la classe doit commencer par 6, 4 ou 3, par exemple « 6eB ».", "erreur"); return; } let l; try { l = lireListe(zone.value); } catch (e) { dire(e.dit, "erreur"); return; } agir("Création des comptes…", () => creer(nom, n, l), `Les comptes de la classe ${nom} sont créés. Imprime les étiquettes et ta liste.`); });
    const seul = el("p", "hors"); seul.append(bouton("Ajouter un compte hors classe", () => fenetreCompte(HORS)), " Pour un élève qui n’est dans aucune de tes classes.");
    boite.append(f, seul);
    for (const [id, c] of Object.entries(classes).sort(([, x], [, y]) => x.n.localeCompare(y.n, "fr"))) {
      const d = el("details"), l = Object.entries(c.e || {}).sort(([x], [y]) => x.localeCompare(y)), t = el("table");
      d.dataset.id = id; d.open = ouvertes.has(id);
      d.append(el("summary", "", `${c.n} : ${nb(l.length)}`));
      const barre = el("div", "actions");
      const cartes6 = niveauDe(c.n) === "6e" || id === HORS;
      barre.append(bouton("Travail de la classe", () => travailClasse(id), "button"), bouton("Imprimer les étiquettes", () => imprimer(id, true)), bouton("Imprimer ma liste", () => imprimer(id, false)),
        bouton("Ouvrir un chapitre à des élèves", () => chapitreClasse(id)),
        ...(cartes6 && id !== HORS ? [bouton("Offrir à la classe", () => fenetreCadeau(id, Object.keys(classes[id].e || {}), `toute la classe ${c.n}`))] : []),
        bouton("Ajouter un élève", () => fenetreCompte(id)),
        bouton(id === HORS ? "Supprimer le groupe" : "Supprimer la classe", () => { if (confirm(`Supprimer les ${l.length} comptes ${nomme(id)} et tout leur travail ? Ils seront perdus pour toujours.`)) agir("Suppression…", () => supprimer(id), "Les comptes et le travail de ces élèves sont supprimés."); }));
      for (const [x, code] of l) {
        const r = el("tr"), td = el("td", "faire");
        td.append(bouton("Voir son travail", () => travailEleve(id, x), "lien"), bouton("Chapitres" + resumeChoix(choixDe(id, x)), () => chapitresEleve(id, x), "lien"), ...(cartes6 ? [bouton("Offrir", () => fenetreCadeau(id, [x], x), "lien")] : []), bouton("Modifier", () => fenetreCompte(id, x), "lien"),
          bouton("Remettre la copie", () => { if (confirm(`Remettre l’album et le travail de ${x} comme avant son dernier jour d’activité ?`)) agir("Remise en place…", () => remettre(id, x), `Le compte ${x} est remis à son état précédent.`); }, "lien"),
          bouton("Supprimer", () => { if (confirm(`Supprimer le compte ${x} et tout son travail ? Ils seront perdus pour toujours.`)) agir("Suppression…", () => supprimer(id, x), `Le compte ${x} est supprimé.`); }, "lien"));
        r.append(el("td", "code", x), el("td", "code", code), td); t.append(r);
      }
      d.append(barre, t); boite.append(d);
    }
    boite.append(bloc);
  }
  // règles de la base, prêtes à coller : elles contiennent déjà l'identifiant du compte professeur
  function regles(u) {
    const p = `auth != null && auth.uid === '${u}'`, texte = m => `newData.isString() && newData.val().length <= ${m}`;
    return JSON.stringify({ rules: {
      visibilite: { ".read": true, ".write": p, $app: { ".validate": "newData.isBoolean() || (newData.isString() && newData.val().length === 10)" } },
      acces: { ".read": p, ".write": p },
      albums: { ".read": p, $cle: {
        ".read": true, ".write": `(${p}) || (data.exists() && newData.exists())`, ".validate": "$cle.length === 64 && newData.hasChildren(['v', 'j', 'a', 'e'])",
        v: { ".validate": "newData.isNumber() && (!data.exists() || newData.val() === data.val() + 1)" },
        j: { ".validate": texte(10) }, a: { ".validate": texte(20000) }, e: { ".validate": texte(20000) }, ha: { ".validate": texte(20000) }, he: { ".validate": texte(20000) },
        $autre: { ".validate": false }
      } }
    } }, null, 2);
  }
  async function installer() {
    titre("Il reste une étape à faire une seule fois : autoriser ces comptes dans Firebase.");
    const t = el("textarea"), o = el("ol"), lien = el("a", "", "la console Firebase");
    t.readOnly = true; t.rows = 9; t.value = regles(await uid()); t.setAttribute("aria-label", "Règles à copier");
    lien.href = "https://console.firebase.google.com/project/college-prof/database/college-prof-default-rtdb/rules"; lien.target = "_blank"; lien.rel = "noopener";
    const un = el("li", "", "Copie les règles avec le bouton."), deux = el("li", "", "Ouvre "), trois = el("li", "", "Remplace tout le texte par les règles copiées, puis clique sur « Publier »."), quatre = el("li", "", "Reviens ici et clique sur « C’est fait ».");
    deux.append(lien, ", à l’onglet « Règles » de Realtime Database."); o.append(un, deux, trois, quatre);
    const b = el("div", "actions");
    b.append(bouton("Copier les règles", async () => { try { await navigator.clipboard.writeText(t.value); dire("Les règles sont copiées.", "ok"); } catch { t.select(); dire("Le texte est sélectionné : copie-le avec Ctrl + C."); } }, "button"), bouton("C’est fait", () => { dire("Vérification…"); afficher(true); }));
    boite.append(o, b, t);
  }
  async function afficher(verifie) {
    if (!boite.isConnected) document.getElementById("listes").after(boite);
    titre("Chargement…");
    try { classes = await lire("acces") || {}; livre = (classes.cles || {}).automatismes || ""; delete classes.cles; gardeLivre(); dessiner(); if (verifie) dire("Les comptes sont prêts. Tu peux créer une classe.", "ok"); } catch (e) {
      if (fini(e)) return;
      if (e.message === "PERMISSION_DENIED" || /permission denied/i.test(e.message)) { await installer(); if (verifie) dire("Firebase refuse encore. Vérifie que tu as cliqué sur « Publier », puis attends une minute.", "erreur"); } else titre(expliquer(e));
    }
  }
  return { afficher, regles };
})();
