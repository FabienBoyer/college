"""Fabrique travaux.json : pour chaque application, la clé de « Mon travail » et le nom de ses parties.
La page prof/ s'en sert pour afficher le travail d'un élève. À relancer si une application ou une partie est ajoutée :
    python3 prof/travaux.py      (depuis la racine du site ; il faut Playwright)"""
import json, re, subprocess, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright
R = Path(__file__).resolve().parent.parent
serveur = subprocess.Popen([sys.executable, "-m", "http.server", "8799", "-d", str(R)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
out = {}
def page(h): return lambda r: r.fulfill(body=h, content_type="text/html; charset=utf-8")
try:
    with sync_playwright() as p:
        n = p.chromium.launch(); c = n.new_context(); g = c.new_page()
        c.route(re.compile(r"^https?://(?!localhost)"), lambda r: r.abort())
        g.goto("http://localhost:8799/index.html")
        fiches = g.evaluate("APPLICATIONS_ELEVES.filter(f=>f.url).map(f=>({url:f.url,titre:f.titre,numero:f.numero,niveau:[].concat(f.niveau)[0]}))")
        c.route("**/masque.js*", lambda r: r.fulfill(body="", content_type="text/javascript"))
        for f in fiches:
            h = (R / f["url"]).read_text(encoding="utf-8")
            m = "function makeSuivi(app,prefix,modules){" if "function makeSuivi(app,prefix,modules){" in h else "function makeSuivi(app, prefix, modules) {"
            if m in h: h = h.replace(m, m + "window.__T={cle:app+'-suivi',parties:modules};", 1)
            h = h.replace("function carteSuivi() {", "window.__T={cle:PREFIXE+'suivi',parties:PARTIES.map(p=>[p.id,p.titre])};function carteSuivi() {", 1)
            c.route("**/" + f["url"], page(h))
            g.goto("http://localhost:8799/" + f["url"]); g.wait_for_timeout(150)
            t = g.evaluate("window.__T || null")
            if f["url"].endswith("calcul-litteral-1.html"): t = {"cle": "calcul-litteral-1-v1", "parties": g.evaluate("PALIERS.map(p => [String(p), (p === 'B' ? '' : 'Palier ' + p + ' : ') + INFO[p].t])")}
            if f["url"].endswith("tables-calcul-mental.html"): t = {"cle": "tables-6e-suivi", "parties": [["add", "Additions"], ["sub", "Soustractions"], ["mul", "Multiplications"]]}
            if f["url"].endswith("automatismes.html"): t = {"cle": "automatismes-suivi", "parties": []}
            if not t: print("sans suivi :", f["url"]); continue
            net = lambda x: re.sub(r"\s+", " ", re.sub(r"<[^>]+>|\$", "", str(x)).replace("&lt;", "<").replace("&gt;", ">").replace("&nbsp;", " ").replace("&amp;", "&")).strip()
            out[t["cle"]] = {"titre": f["titre"], "numero": f.get("numero"), "niveau": f["niveau"], "parties": [[k, net(x)] for k, x in t["parties"]]}
finally:
    serveur.kill()
(R / "prof" / "travaux.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(len(out), "applications")
