/* Films doublés des applications.
   Une ligne par film : partie, niveaux (« * » : tous), nom des fichiers dans videos/ (.mp4 et .jpg), titre, durée.
   Le film s'affiche dans « Je regarde un exemple », juste avant l'exemple.
   Partie « ds » : film de correction d'un exercice de D.S. blanc (niveau : sujet et numéro), affiché avec la correction. Rien n'est téléchargé avant que l'élève le lance.
   Si ce fichier ou un film manque, l'application marche normalement. */
(() => {
  const FILMS = {
    'fonctions-1': [
      ['m3', '*', '3e-303-image-antecedents-sur-une-courbe', 'Lire une image et des antécédents', '1 min 05']
    ],
    'triangles-semblables': [
      ['m1', '*', '3e-304-cotes-homologues', 'Repérer les côtés homologues', '1 min 04']
    ],
    'calcul-litteral-1': [
      ['3', 'v', '3e-305-double-distributivite-rectangle', 'La double distributivité avec un rectangle', '1 min 13'],
      ['4', 'v,o', '3e-305-factoriser-facteur-commun', 'Factoriser avec un facteur commun', '1 min 13'],
      ['4', 'r', '3e-305-factoriser-parenthese-commune', 'Factoriser avec une parenthèse commune', '1 min 21'],
      ['ds', 'A1', '3e-305-ds-a1-reduire', 'Correction du sujet A, exercice 1 : réduire', '1 min 15'],
      ['ds', 'A2', '3e-305-ds-a2-lettre', 'Correction du sujet A, exercice 2 : le sens de la lettre', '2 min 22'],
      ['ds', 'A3', '3e-305-ds-a3-developper', 'Correction du sujet A, exercice 3 : développer', '2 min 16'],
      ['ds', 'A4', '3e-305-ds-a4-factoriser', 'Correction du sujet A, exercice 4 : factoriser', '2 min 08'],
      ['ds', 'A5', '3e-305-ds-a5-programme', 'Correction du sujet A, exercice 5 : un programme de calcul', '2 min 29'],
      ['ds', 'A6', '3e-305-ds-a6-prouver', 'Correction du sujet A, exercice 6 : prouver', '1 min 41'],
      ['ds', 'B1', '3e-305-ds-b1-reduire', 'Correction du sujet B, exercice 1 : réduire', '1 min 35'],
      ['ds', 'B2', '3e-305-ds-b2-lettre', 'Correction du sujet B, exercice 2 : le sens de la lettre', '2 min 06'],
      ['ds', 'B3', '3e-305-ds-b3-developper', 'Correction du sujet B, exercice 3 : développer', '2 min 08'],
      ['ds', 'B4', '3e-305-ds-b4-factoriser', 'Correction du sujet B, exercice 4 : factoriser', '2 min 13'],
      ['ds', 'B5', '3e-305-ds-b5-rectangle', 'Correction du sujet B, exercice 5 : un rectangle', '2 min 20'],
      ['ds', 'B6', '3e-305-ds-b6-programmes', 'Correction du sujet B, exercice 6 : deux programmes de calcul', '2 min 21']
    ],
    'thales-3e': [
      ['rep', '1', '3e-306-thales-papillon-cotes-correspondants', 'Thalès : repérer les côtés dans un papillon', '1 min 11'],
      ['eq', '2,3', '3e-306-equation-x-au-denominateur', 'Équations avec x au dénominateur', '1 min 05'],
      ['par', '1', '3e-306-droites-paralleles-ou-pas', 'Ces droites sont-elles parallèles ?', '1 min 14']
    ],
    'puissances-3e': [
      ['neg', '1', '3e-307-comprendre-exposant-negatif', 'Comprendre l’exposant négatif', '1 min 10']
    ],
    'fonctions-lineaires': [
      ['graph', '3', '3e-308-tracer-fonction-lineaire', 'Tracer une fonction linéaire', '51 s']
    ],
    'calcul-litteral-2': [
      ['fac', '1', '3e-310-difference-de-deux-carres', 'Factoriser une différence de deux carrés', '1 min 13']
    ],
    'trigonometrie': [
      ['def', '3', '3e-311-cosinus-sinus-ou-tangente', 'Cosinus, sinus ou tangente ?', '1 min 21'],
      ['ang', '1', '3e-311-calculer-un-angle-calculatrice', 'Calculer un angle avec la calculatrice', '1 min 21']
    ],
    'equations-2': [
      ['res', '1', '3e-312-equation-produit-nul', 'Résoudre une équation produit nul', '1 min 12'],
      ['car', '2', '3e-312-equation-x-au-carre-deux-solutions', 'L’équation x² = 49 a deux solutions', '1 min 13']
    ],
    'fonctions-affines': [
      ['det', '2', '3e-313-formule-fonction-affine-deux-images', 'Trouver la formule d’une fonction affine', '1 min 15'],
      ['graph', '2', '3e-313-lire-a-et-b-sur-une-droite', 'Lire a et b sur une droite', '1 min 28']
    ],
    'relatifs': [
      ['sub', '*', '4e-401-soustraire-un-relatif-jetons', 'Soustraire, c’est ajouter l’opposé', '1 min 06']
    ],
    'arithmetique-4e': [
      ['u', '1', '4e-403-diviseurs-methode-du-u', 'Trouver tous les diviseurs avec le U', '56 s']
    ],
    'pythagore': [
      ['side', '1', '4e-404-pythagore-cote-de-l-angle-droit', 'Pythagore : calculer un côté de l’angle droit', '1 min 07']
    ],
    'proportionnalite': [
      ['q4', '1,2,3', '4e-405-quatrieme-proportionnelle-trois-methodes', 'Une quatrième proportionnelle, trois méthodes', '1 min 20']
    ],
    'fractions-1': [
      ['add', '3', '4e-406-additionner-fractions-denominateurs-differents', 'Additionner deux fractions de dénominateurs différents', '1 min 11']
    ],
    'pythagore-2': [
      ['preuve', '3', '4e-407-triangle-rectangle-ou-non', 'Ce triangle est-il rectangle ?', '1 min 33']
    ],
    'calcul-litteral-4e': [
      ['dev', '1', '4e-408-developper-aire-rectangle', 'Développer avec l’aire d’un rectangle', '1 min 06'],
      ['red', '2', '4e-408-pourquoi-3x-plus-2-pas-5x', 'Pourquoi 3x + 2 n’est pas égal à 5x', '1 min 13'],
      ['prg', '4', '4e-408-prouver-programme-de-calcul', 'Prouver avec un programme de calcul', '1 min 47']
    ],
    'pourcentages': [
      ['var', '1', '4e-409-baisser-de-20-pour-cent', 'Baisser de 20 %, c’est multiplier par 0,8', '1 min 27']
    ],
    'fractions-2': [
      ['div', '1', '4e-410-diviser-par-une-fraction', 'Diviser par une fraction', '1 min 20']
    ],
    'thales-4e': [
      ['rep', '2', '4e-411-thales-ecrire-les-rapports', 'Thalès : écrire les trois rapports', '1 min 13'],
      ['mor', '1', '4e-411-thales-piege-du-morceau', 'Thalès : le piège du morceau de côté', '1 min 05']
    ],
    'equations-4e': [
      ['deu', '1', '4e-412-equation-x-dans-les-deux-membres', 'Équation avec x dans les deux membres', '1 min 10'],
      ['met', '2', '4e-412-mettre-un-probleme-en-equation', 'Mettre un problème en équation', '1 min 01']
    ],
    'mediane': [
      ['eff', '2', '4e-413-mediane-avec-des-effectifs', 'Trouver une médiane avec des effectifs', '1 min 23']
    ],
    'puissances-4e': [
      ['sci', '2,3', '4e-414-ecriture-scientifique', 'L’écriture scientifique d’un nombre', '1 min 19']
    ],
    'vitesse-debit': [
      ['unites', '2', '4e-415-kmh-vers-ms', 'Passer des km/h aux m/s', '1 min 13']
    ],
    'nombres-entiers-decimaux': [
      ['chiffres', '1', '6e-601-chiffre-ou-nombre-de-dizaines', 'Chiffre des dizaines ou nombre de dizaines ?', '1 min 08']
    ],
    'elements-geometrie': [
      ['mediatrice', '3', '6e-602-mediatrice-au-compas', 'Tracer une médiatrice au compas', '59 s']
    ],
    'comparer-decimaux': [
      ['comparer', '1', '6e-603-comparer-deux-decimaux', 'Pourquoi 4,13 est plus petit que 4,8', '1 min']
    ],
    'additions-soustractions-multiplications': [
      ['poser', '2', '6e-605-soustraction-avec-retenues', 'Poser une soustraction avec des retenues', '57 s'],
      ['mult', '3', '6e-605-placer-la-virgule-dans-un-produit', 'Placer la virgule dans un produit', '1 min 06']
    ],
    'symetrie-axiale': [
      ['qua', '2', '6e-606-symetrique-axe-diagonale', 'Symétrique quand l’axe est en diagonale', '59 s']
    ],
    'divisions-partages': [
      ['pose', '1', '6e-607-poser-division-euclidienne', 'Poser une division euclidienne', '1 min 07'],
      ['dec', '2', '6e-607-division-decimale', 'Continuer une division après la virgule', '56 s']
    ],
    'triangles-6e': [
      ['lon', '1', '6e-608-trois-longueurs-un-triangle', 'Trois longueurs donnent-elles un triangle ?', '1 min 20']
    ],
    'fractions-quotient': [
      ['quot', '1', '6e-609-fraction-quotient-partage', 'Partager 3 gâteaux entre 4 enfants', '52 s'],
      ['axe', '2', '6e-609-placer-fraction-demi-droite', 'Placer une fraction sur une demi-droite graduée', '55 s']
    ],
    'comparer-fractions': [
      ['ega', '1', '6e-610-fractions-egales-bande', 'Des fractions égales avec une bande', '1 min 01']
    ],
    'perimetres-6e': [
      ['cer', '1', '6e-611-d-ou-vient-pi', 'D’où vient le nombre π ?', '1 min 06']
    ],
    'fractions-calculs': [
      ['diff', '4', '6e-612-additionner-fractions-barres', 'Additionner deux fractions avec des barres', '1 min 13'],
      ['tout', '1,2', '6e-612-retrouver-le-tout', 'Retrouver le tout à partir d’une fraction', '48 s']
    ],
    'proportionnalite-6e': [
      ['unite', '1', '6e-613-passer-par-l-unite', 'Passer par l’unité', '55 s']
    ],
    'cubes-volumes': [
      ['vue', '2', '6e-614-trois-vues-d-un-assemblage', 'Dessiner les trois vues d’un assemblage', '1 min 03'],
      ['pat', '1', '6e-614-patron-du-cube-ou-pas', 'Ce patron donne-t-il un cube ?', '51 s']
    ]
  };
  const app = decodeURIComponent(location.pathname.split('/').pop()).replace(/\.html$/, '');
  const liste = FILMS[app] || [], prets = {};
  const trouver = (partie, niveau) => liste.find(f => f[0] === String(partie) && (f[1] === '*' || f[1].split(',').includes(String(niveau))));

  const style = document.createElement('style');
  style.textContent = `
.film{max-width:820px;margin:0 0 1.4rem}
.film video{display:block;box-sizing:border-box;width:100%;height:auto;aspect-ratio:16/9;background:#142e4f;border:2px solid var(--encre,var(--ink,#1d3a8a));border-radius:6px}
.film figcaption{margin-top:.4rem;font-size:.95rem;line-height:1.45}
.film .credit{color:var(--gris,var(--muted,#5b6478))}
.film .conseil,.film .absent{display:none}
.film.indisponible video,.film.indisponible .present{display:none}
.film.indisponible .absent{display:block}
@media (max-width:600px){.film .conseil{display:inline}}
@media print{.film{display:none!important}}`;
  document.head.append(style);

  /* Chaque film est créé une seule fois : l'élève retrouve sa place s'il change d'exemple ou de page. */
  function creer([, , nom, titre, duree]) {
    if (prets[nom]) return prets[nom];
    const fig = document.createElement('figure');
    fig.className = 'film';
    fig.innerHTML = `<video controls playsinline preload="none" poster="videos/${nom}.jpg" src="videos/${nom}.mp4"></video>
      <figcaption><b class="absent">Le film n’est pas disponible. Regarde l’exemple ci-dessous.</b><span class="present"><b></b> (${duree}, avec sous-titres). <span class="credit">Voix de M. Boyer.</span> <span class="conseil">Sur un téléphone, mets le film en plein écran et tourne l’appareil pour lire les textes.</span></span></figcaption>`;
    fig.querySelector('.present b').textContent = 'Film : ' + titre;
    const video = fig.querySelector('video');
    video.setAttribute('aria-label', 'Film : ' + titre);
    video.addEventListener('error', () => fig.classList.add('indisponible'));
    return prets[nom] = fig;
  }

  window.FILMS = {
    /* Met le film de la partie et du niveau juste avant l'élément « repere », et signale les niveaux qui ont un film. */
    placer(repere, partie, niveau) {
      if (!repere || !repere.parentNode) return;
      const barres = [...repere.parentNode.querySelectorAll('.levels, .choix-mode, .feu')].filter(b => b.compareDocumentPosition(repere) & 4);
      const barre = barres.pop();
      if (barre && !barre.dataset.films) [...barre.querySelectorAll('button')].forEach((b, i) => { if (trouver(partie, b.dataset.lv || i + 1)) (b.querySelector('small') || b).append(' · film'); });
      if (barre) barre.dataset.films = 'oui';
      const f = trouver(partie, niveau);
      if (f && repere.previousElementSibling !== prets[f[2]]) repere.before(creer(f));
    },
    pause() { document.querySelectorAll('.film video').forEach(v => v.pause()); }
  };
  /* Un film sorti de la page ne continue pas à parler. */
  new MutationObserver(() => { for (const f of Object.values(prets)) if (!f.isConnected || !f.offsetParent) f.querySelector('video').pause(); })
    .observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'style'] });
})();
