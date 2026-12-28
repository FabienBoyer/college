/*
 * COMPTE : l'album d'un élève de 6e, enregistré en ligne avec un identifiant et un code à 4 chiffres.
 *
 * Les comptes sont créés par le professeur (page prof/). Aucun nom n'est envoyé : la base garde seulement
 * les cartes, les points et les niveaux réussis. L'album est rangé sous une adresse calculée avec
 * l'identifiant et le code ; sans eux, on ne peut ni le lire ni le modifier.
 *
 * Fiche en ligne : v (numéro de version), j (jour), a (album), e (exercices), ha et he (copie de la veille).
 * L'appareil garde toujours une copie : une coupure d'Internet ne fait rien perdre.
 * Sur un ordinateur partagé, le compte est fermé après une heure sans activité.
 */
window.COMPTE = (() => {
  "use strict";
  const M = window.MASQUE;
  if (!M || !M.SERVICE || !M.SERVICE.base || location.protocol === "file:") return undefined;
  const A = "album-maths-6e", E = "album-maths-6e-exos", C = "album-maths-6e-compte", ATTENTE = "album-maths-6e-attente", HEURE = 36e5;
  const suivis = new Set();
  let file = Promise.resolve(), minuteur = 0;

  const lisTexte = c => { try { return localStorage.getItem(c) || ""; } catch { return ""; } };
  const lisJson = c => { try { return JSON.parse(localStorage.getItem(c)); } catch { return null; } };
  const range = (c, t) => { try { if (t) localStorage.setItem(c, t); else localStorage.removeItem(c); return true; } catch { return false; } };
  const compte = () => { const c = lisJson(C); return c && typeof c.k === "string" && typeof c.id === "string" ? c : null; };
  const note = c => range(C, JSON.stringify(c));
  const jour = () => { const d = new Date(), z = n => String(n).padStart(2, "0"); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
  const simple = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const previens = () => { for (const f of suivis) f(); };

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
  const objet = t => { try { const x = JSON.parse(t); return x && typeof x === "object" ? x : {}; } catch { return {}; } };
  const liste = x => Array.isArray(x) ? x : [];
  // empreinte d'une fiche sans les cadeaux du professeur : dit si un autre appareil a vraiment changé l'album
  function empreinte(a, e) {
    const x = objet(e); delete x.k;
    let h = 5381; for (const c of (a || "") + JSON.stringify(x)) h = (Math.imul(h, 33) ^ c.charCodeAt(0)) >>> 0;
    return h.toString(36);
  }
  // ajoute aux exercices de l'élève les cadeaux en ligne qu'il n'a pas encore reçus (k : à recevoir, kr : déjà reçus)
  function cadeaux(e, enLigne) {
    const x = objet(e), deja = new Set([...liste(x.k).map(d => d.i), ...liste(x.kr)]), n = liste(objet(enLigne).k).filter(d => d && !deja.has(d.i));
    if (!n.length) return e;
    x.k = [...liste(x.k), ...n]; return JSON.stringify(x);
  }
  // envoie une version ; rend la fiche en ligne à jour, ou null si le compte n'existe plus
  async function envoie(k, v, a, e, b) {
    for (let essai = 0; ; essai++) {
      const R = await appel(k);
      if (!R) return null;
      if (R.v !== v && empreinte(R.a, R.e) !== b && avance(R.a, R.e) >= avance(a, e)) return R;
      e = cadeaux(e, R.e);
      const veille = R.j !== jour(), F = { v: R.v + 1, j: jour(), a, e, ha: (veille ? R.a : R.ha) || "", he: (veille ? R.e : R.he) || "" };
      try { await appel(k, F); return F; } catch (x) { if (x.message !== "refus" || essai) throw x; } // un autre appareil vient d'écrire : on relit
    }
  }
  function efface() { range(A); range(E); range(C); }
  function adopte(c, R) {
    const change = R.a !== lisTexte(A) || R.e !== lisTexte(E);
    if (change) { range(A, R.a); range(E, R.e); }
    note({ ...c, v: R.v, b: empreinte(R.a, R.e), sale: false, u: Date.now() });
    if (change) previens();
  }
  const enFile = f => (file = file.then(f, f));
  const synchro = () => enFile(async () => {
    const c = compte();
    if (!c) return true;
    try {
      const a = lisTexte(A), e = lisTexte(E), R = c.sale ? await envoie(c.k, c.v, a, e, c.b) : await appel(c.k), d = compte();
      if (!d || d.k !== c.k) return true; // le compte a changé pendant l'envoi
      if (!R) { efface(); previens(); return true; }
      if (lisTexte(A) !== a || lisTexte(E) !== e) { note({ ...d, v: R.v, b: empreinte(R.a, R.e), sale: true }); clearTimeout(minuteur); minuteur = setTimeout(synchro, 500); } // l'élève a continué à jouer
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
    range(A, p ? p.a : R.a); range(E, p ? p.e : R.e);
    if (!note({ id, k, v: p ? p.v : R.v, b: p ? p.b : empreinte(R.a, R.e), sale: !!p, garder: !!garder, u: Date.now() })) throw new Error("Ce navigateur n’enregistre rien. Essaie avec un autre navigateur.");
    if (p) await synchro();
    previens();
  }
  // ferme le compte ; rend false si l'envoi doit attendre le retour d'Internet
  async function quitter() {
    clearTimeout(minuteur);
    const c = compte();
    if (!c) return true;
    if (c.sale) await synchro();
    const d = compte();
    if (d && d.sale) { const p = lisJson(ATTENTE) || {}; p[d.k] = { v: d.v, b: d.b, a: lisTexte(A), e: lisTexte(E) }; range(ATTENTE, JSON.stringify(p)); }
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
    if (perime()) await quitter(); else if (compte()) await synchro();
    await attentes();
  }
  addEventListener("storage", ev => { if (ev.key === C) previens(); });
  addEventListener("online", veille);
  addEventListener("focus", () => { if (perime()) veille(); });
  const pret = veille();

  /* ---------- Fenêtre de connexion : page des 6e et chapitres (l'album a la sienne) ---------- */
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
      dlg.innerHTML = `<h2 id="compte-titre">Connecte-toi</h2><p class="ok" role="status" hidden></p><p>Ton identifiant et ton code sont sur ton étiquette. Tes exercices te feront gagner des cartes pour ton album.</p><p class="ko" role="alert" hidden></p>
        <form><label for="compte-id">Identifiant</label><input type="text" id="compte-id" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="24" placeholder="renard47" required>
        <label for="compte-code">Code à 4 chiffres</label><input type="text" id="compte-code" inputmode="numeric" autocomplete="off" maxlength="4" pattern="[0-9]{4}" title="Écris les 4 chiffres de ton code." required>
        <label class="ck"><input type="checkbox"> Cet appareil est à moi : je reste connecté.</label><button>Me connecter</button></form>
        <button type="button" class="sans">Continuer sans compte, donc sans gagner de cartes</button>`;
      dlg.addEventListener("cancel", ev => ev.preventDefault()); // l'élève choisit : se connecter ou continuer sans compte
      dlg.querySelector(".sans").addEventListener("click", () => { choisitSans(true); dlg.close(); previens(); });
      dlg.querySelector("form").addEventListener("submit", async ev => {
        ev.preventDefault();
        const [id, code, garder] = dlg.querySelectorAll("input"), b = dlg.querySelector("form button"), ko = dlg.querySelector(".ko");
        b.disabled = true; b.textContent = "Connexion…"; ko.hidden = true;
        try { await connecter(id.value, code.value, garder.checked); choisitSans(false); dlg.close(); } catch (e) { ko.textContent = e.message; ko.hidden = false; code.value = ""; code.focus(); }
        b.disabled = false; b.textContent = "Me connecter";
      });
      document.body.append(dlg);
    }
    const ok = dlg.querySelector(".ok"); ok.textContent = info; ok.hidden = !info; dlg.querySelector(".ko").hidden = true;
    dlg.querySelector("form").reset();
    if (!dlg.open) dlg.showModal();
    dlg.querySelector("#compte-id").focus();
  }
  async function changer() {
    const ok = await quitter();
    choisitSans(false);
    fenetre(ok ? "L’album précédent est enregistré et fermé." : "Internet ne répond pas. L’album précédent sera envoyé plus tard, depuis cet ordinateur.");
  }
  // à l'arrivée sur une page : demande la connexion, sauf au professeur et à l'élève qui a choisi de s'en passer
  async function entree() {
    await pret;
    if (!compte() && !M.prof && !sansChoisi()) fenetre();
  }
  // bandeau de la page des 6e
  function bandeau(parent) {
    const p = document.createElement("div"); p.className = "compte-bandeau"; parent.prepend(p);
    const bouton = (t, f, c = "button") => { const b = document.createElement("button"); b.type = "button"; b.className = c; b.textContent = t; b.addEventListener("click", f); return b; };
    const peindre = () => {
      const c = compte(), t = document.createElement("p"), a = document.createElement("a");
      a.className = "button"; a.href = new URL("apps/album-maths.html", M.ROOT).href; a.textContent = "Ouvrir mon album";
      t.textContent = c ? `Bonjour, ${c.id} !${liste(objet(lisTexte(E)).k).length ? " Ton professeur t’a fait un cadeau : ouvre ton album." : ""}` : "Tu n’es pas connecté : tes exercices ne donnent pas de cartes.";
      p.replaceChildren(t, ...(c ? [a, bouton("Me déconnecter", changer, "button clair")] : [bouton("Me connecter", () => fenetre())]));
    };
    suivis.add(peindre); peindre();
  }
  return {
    A, E, C, pret, fenetre, changer, entree, bandeau, cle, simple, connecter, quitter, pousser, jour,
    qui: () => { const c = compte(); return c && !perime() ? c.id : ""; },
    envoye: () => { const c = compte(); return !c || !c.sale; },
    suivre: f => suivis.add(f)
  };
})();
