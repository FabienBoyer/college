/*
 * Comptes de l'album de cartes : un identifiant et un code à 4 chiffres par élève.
 * La liste des comptes n'est lisible que par le professeur (acces/ dans la base). Elle ne contient aucun nom :
 * le professeur écrit les prénoms sur sa liste imprimée. Voir aussi apps/compte.js.
 */
window.COMPTES = (() => {
  "use strict";
  const { el, demander, passer, dire, expliquer, uid, fini } = window.PROF, BASE = window.MASQUE.SERVICE.base, SITE = "fabienboyer.github.io/college/6e";
  const ANIMAUX = "renard loup tigre lion panda koala lynx zebre girafe gazelle castor herisson lapin lievre ecureuil faucon aigle hibou chouette pinson mesange colibri cygne heron pelican toucan panthere puma jaguar guepard dauphin orque narval phoque loutre morse requin homard crabe pieuvre tortue lezard gecko iguane cameleon papillon libellule abeille fourmi cigale grillon bison cerf chamois bouquetin poney cheval alpaga lama chameau kangourou wombat fennec suricate belette hermine martre pingouin manchot perruche corbeau cigogne".split(" ");
  let classes = {};
  const boite = el("section", "card comptes");
  boite.id = "comptes";

  const hasard = n => { const t = new Uint32Array(1), max = 2 ** 32 - 2 ** 32 % n; do crypto.getRandomValues(t); while (t[0] >= max); return t[0] % n; };
  const nouveauCode = () => { for (;;) { const c = String(1000 + hasard(9000)); if (!/^(\d)\1{3}$/.test(c)) return c; } };
  function nouvelId(pris) { for (;;) { const n = 10 + hasard(90), i = ANIMAUX[hasard(ANIMAUX.length)] + n; if (n !== 69 && n !== 88 && !pris.has(i)) { pris.add(i); return i; } } }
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

  async function creer(nom, n) {
    const pris = tousIds(), id = "c" + Date.now(), e = {}, envoi = {};
    for (let i = 0; i < n; i++) { const x = nouvelId(pris); e[x] = nouveauCode(); envoi["albums/" + await cle(x, e[x])] = vierge(); }
    envoi["acces/" + id] = { n: nom, d: jour(), e };
    await changer(envoi); classes[id] = envoi["acces/" + id];
  }
  async function ajouter(id) {
    const x = nouvelId(tousIds()), code = nouveauCode();
    await changer({ [`acces/${id}/e/${x}`]: code, ["albums/" + await cle(x, code)]: vierge() });
    classes[id].e = { ...classes[id].e, [x]: code };
    return x;
  }
  async function recoder(id, x) {
    const vieux = await cle(x, classes[id].e[x]), code = nouveauCode(), R = await lire("albums/" + vieux);
    await changer({ [`acces/${id}/e/${x}`]: code, ["albums/" + vieux]: null, ["albums/" + await cle(x, code)]: R ? { ...R, v: 1 } : vierge() });
    classes[id].e[x] = code;
  }
  async function remettre(id, x) {
    const k = "albums/" + await cle(x, classes[id].e[x]), R = await lire(k);
    if (!R || !R.ha) throw stop(`Il n’y a pas encore de copie pour ${x}.`);
    await changer({ [k]: { v: R.v + 1, j: R.j, a: R.ha, e: R.he, ha: R.a, he: R.e } });
  }
  async function supprimer(id, x) {
    const envoi = {};
    for (const [i, code] of Object.entries(classes[id].e || {})) if (!x || i === x) envoi["albums/" + await cle(i, code)] = null;
    envoi[x ? `acces/${id}/e/${x}` : "acces/" + id] = null;
    await changer(envoi);
    if (x) delete classes[id].e[x]; else delete classes[id];
  }

  /* ---------- Cadeaux : un sachet ou une carte ----------
     Le cadeau attend dans la fiche de l'élève (e.k) ; son album le reçoit à la connexion suivante. Les mots sont dans l'ordre de MOTS (album-maths.html). */
  const MOTS = ["Pas de message", "Bravo pour tes efforts !", "Merci pour ton aide !", "Beau progrès !", "Bonnes vacances !"];
  let cartes = null, offre = null;
  async function offrir(id, eleves, t, m) {
    for (let essai = 0; ; essai++) {
      const envoi = {};
      await Promise.all(eleves.map(async x => {
        const k = "albums/" + await cle(x, classes[id].e[x]), R = await lire(k);
        if (!R) return;
        let e = {}; try { e = JSON.parse(R.e) || {}; } catch { /* aucun exercice encore */ }
        if ((e.k || []).length >= 20) throw stop(`${x} a déjà 20 cadeaux qui l’attendent.`);
        e.k = [...(e.k || []), { i: Date.now().toString(36) + hasard(1e6).toString(36), t, m }];
        envoi[k] = { ...R, v: R.v + 1, e: JSON.stringify(e) };
      }));
      try { return await changer(envoi); } catch (x) { if (essai > 2 || x.message !== "PERMISSION_DENIED") throw x; } // un élève vient d'enregistrer : on relit
    }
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

  /* ---------- Impression ---------- */
  function imprimer(id, etiquettes) {
    const f = window.open("", "_blank");
    if (!f) { dire("Le navigateur a bloqué la page à imprimer. Autorise les fenêtres pour ce site, puis recommence.", "erreur"); return; }
    const c = classes[id], d = f.document, l = Object.entries(c.e || {}).sort(([a], [b]) => a.localeCompare(b));
    d.documentElement.lang = "fr"; d.title = (etiquettes ? "Étiquettes " : "Liste ") + c.n;
    const s = d.createElement("style");
    s.textContent = `@page{size:A4;margin:11mm}*{box-sizing:border-box}body{margin:0;font:12pt/1.35 Arial,Helvetica,sans-serif;color:#000}
      .g{display:grid;grid-template-columns:repeat(3,1fr)}.t{border:1px dashed #777;padding:2mm;height:30mm;font-size:11pt;break-inside:avoid;text-align:center}
      .t p{margin:0 0 .5mm;line-height:1.2}.t b{font:700 14pt/1.15 "Courier New",monospace}.t small{font-size:9pt}
      h1{font-size:16pt;margin:0 0 4mm}table{border-collapse:collapse;width:99%}td,th{border:1px solid #000;padding:1.7mm 3mm;text-align:left;font-size:12pt}tr{break-inside:avoid}td:nth-child(2),td:nth-child(3){font:700 13pt "Courier New",monospace}th:last-child{width:45%}`;
    d.head.append(s);
    const n = (balise, texte, parent) => { const x = d.createElement(balise); if (texte) x.textContent = texte; if (parent) parent.append(x); return x; };
    if (etiquettes) {
      const g = n("div", "", d.body); g.className = "g";
      for (const [i, code] of l) { const t = n("div", "", g); t.className = "t"; n("p", "Mon album de maths", t); const a = n("p", "Identifiant : ", t); n("b", i, a); const b = n("p", "Code : ", t); n("b", code, b); n("small", SITE, n("p", "", t)); n("small", "Je garde mon code pour moi.", n("p", "", t)); }
    } else {
      n("h1", `Album de maths : comptes de la classe ${c.n}`, d.body); n("p", "Cette liste reste chez le professeur. Écrivez le prénom de l’élève en face de l’étiquette que vous lui donnez.", d.body);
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
    boite.replaceChildren(el("h2", "", "Album de cartes"), liens, el("h3", "", "Comptes des élèves"), el("p", "", texte));
  }
  function dessiner() {
    const ouvertes = new Set([...boite.querySelectorAll("details[open]")].map(d => d.dataset.id));
    titre("Chaque élève de 6e reçoit un identifiant et un code à 4 chiffres. Aucun nom n’est enregistré en ligne : écris les prénoms sur ta liste imprimée.");
    const f = el("form", "creer"), a = el("label", "", "Nom de la classe"), b = el("label", "", "Nombre d’élèves"), i = el("input"), j = el("input"), ok = el("button", "button", "Créer les comptes");
    i.required = j.required = true; i.maxLength = 12; i.placeholder = "6eB"; a.append(i);
    j.type = "number"; j.min = 1; j.max = 40; j.value = 27; b.append(j);
    f.append(a, b, ok);
    f.addEventListener("submit", ev => { ev.preventDefault(); const nom = i.value.trim(), n = Number(j.value); if (nom) agir("Création des comptes…", () => creer(nom, n), `Les comptes de la classe ${nom} sont créés. Imprime les étiquettes et ta liste.`); });
    boite.append(f);
    for (const [id, c] of Object.entries(classes).sort(([, x], [, y]) => x.n.localeCompare(y.n, "fr"))) {
      const d = el("details"), l = Object.entries(c.e || {}).sort(([x], [y]) => x.localeCompare(y)), t = el("table");
      d.dataset.id = id; d.open = ouvertes.has(id);
      d.append(el("summary", "", `${c.n} : ${nb(l.length)}`));
      const barre = el("div", "actions");
      barre.append(bouton("Imprimer les étiquettes", () => imprimer(id, true), "button"), bouton("Imprimer ma liste", () => imprimer(id, false), "button"),
        bouton("Offrir à la classe", () => fenetreCadeau(id, Object.keys(classes[id].e || {}), `toute la classe ${c.n}`)),
        bouton("Ajouter un élève", () => agir("Ajout…", () => ajouter(id), "Le compte est ajouté.")),
        bouton("Supprimer la classe", () => { if (confirm(`Supprimer les ${l.length} comptes de la classe ${c.n} et leurs albums ? Les albums seront perdus pour toujours.`)) agir("Suppression…", () => supprimer(id), "La classe et ses albums sont supprimés."); }));
      for (const [x, code] of l) {
        const r = el("tr"), td = el("td", "faire");
        td.append(bouton("Offrir", () => fenetreCadeau(id, [x], x), "lien"), bouton("Nouveau code", () => { if (confirm(`Donner un nouveau code à ${x} ? Son album est gardé, mais l’ancien code ne marchera plus.`)) agir("Changement…", () => recoder(id, x), `Le nouveau code de ${x} est prêt.`); }, "lien"),
          bouton("Remettre la copie", () => { if (confirm(`Remettre l’album de ${x} comme avant son dernier jour d’activité ?`)) agir("Remise en place…", () => remettre(id, x), `L’album de ${x} est remis à son état précédent.`); }, "lien"),
          bouton("Supprimer", () => { if (confirm(`Supprimer le compte ${x} et son album ? L’album sera perdu pour toujours.`)) agir("Suppression…", () => supprimer(id, x), `Le compte ${x} est supprimé.`); }, "lien"));
        r.append(el("td", "code", x), el("td", "code", code), td); t.append(r);
      }
      d.append(barre, t); boite.append(d);
    }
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
    try { classes = await lire("acces") || {}; dessiner(); if (verifie) dire("Les comptes sont prêts. Tu peux créer une classe.", "ok"); } catch (e) {
      if (fini(e)) return;
      if (e.message === "PERMISSION_DENIED" || /permission denied/i.test(e.message)) { await installer(); if (verifie) dire("Firebase refuse encore. Vérifie que tu as cliqué sur « Publier », puis attends une minute.", "erreur"); } else titre(expliquer(e));
    }
  }
  return { afficher, regles };
})();
