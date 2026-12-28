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
  // envoie une version ; rend la fiche en ligne à jour, ou null si le compte n'existe plus
  async function envoie(k, v, a, e) {
    for (let essai = 0; ; essai++) {
      const R = await appel(k);
      if (!R) return null;
      if (R.v !== v && avance(R.a, R.e) >= avance(a, e)) return R;
      const veille = R.j !== jour(), F = { v: R.v + 1, j: jour(), a, e, ha: (veille ? R.a : R.ha) || "", he: (veille ? R.e : R.he) || "" };
      try { await appel(k, F); return F; } catch (x) { if (x.message !== "refus" || essai) throw x; } // un autre appareil vient d'écrire : on relit
    }
  }
  function efface() { range(A); range(E); range(C); }
  function adopte(c, R) {
    const change = R.a !== lisTexte(A) || R.e !== lisTexte(E);
    if (change) { range(A, R.a); range(E, R.e); }
    note({ ...c, v: R.v, sale: false, u: Date.now() });
    if (change) previens();
  }
  const enFile = f => (file = file.then(f, f));
  const synchro = () => enFile(async () => {
    const c = compte();
    if (!c) return true;
    try {
      const a = lisTexte(A), e = lisTexte(E), R = c.sale ? await envoie(c.k, c.v, a, e) : await appel(c.k), d = compte();
      if (!d || d.k !== c.k) return true; // le compte a changé pendant l'envoi
      if (!R) { efface(); previens(); return true; }
      if (lisTexte(A) !== a || lisTexte(E) !== e) { note({ ...d, v: R.v, sale: true }); clearTimeout(minuteur); minuteur = setTimeout(synchro, 500); } // l'élève a continué à jouer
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
    if (!note({ id, k, v: p ? p.v : R.v, sale: !!p, garder: !!garder, u: Date.now() })) throw new Error("Ce navigateur n’enregistre rien. Essaie avec un autre navigateur.");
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
    if (d && d.sale) { const p = lisJson(ATTENTE) || {}; p[d.k] = { v: d.v, a: lisTexte(A), e: lisTexte(E) }; range(ATTENTE, JSON.stringify(p)); }
    efface(); previens();
    return !(d && d.sale);
  }
  const attentes = () => enFile(async () => {
    const p = lisJson(ATTENTE);
    for (const [k, x] of Object.entries(p || {})) {
      if ((compte() || {}).k === k) continue;
      try { await envoie(k, x.v, x.a, x.e); } catch { continue; }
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
  return {
    A, E, C, pret, cle, simple, connecter, quitter, pousser, jour,
    qui: () => { const c = compte(); return c && !perime() ? c.id : ""; },
    envoye: () => { const c = compte(); return !c || !c.sale; },
    suivre: f => suivis.add(f)
  };
})();
