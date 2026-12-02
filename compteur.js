/*
 * Compteur de visites anonyme (GoatCounter) : il compte les pages ouvertes,
 * sans cookie et sans identifier les élèves.
 * Les chiffres se lisent sur https://CODE.goatcounter.com (connexion avec le compte du professeur).
 * Pour couper le compteur : mettre CODE = "".
 */
(() => {
  "use strict";
  const CODE = "jerevisemesmaths";
  if (!CODE || location.protocol === "file:" || !/github\.io$/.test(location.hostname)) return;
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://gc.zgo.at/count.js";
  script.dataset.goatcounter = `https://${CODE}.goatcounter.com/count`;
  document.head.append(script);
})();
