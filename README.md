# Je révise mes maths — espace élèves

Site autonome pour GitHub Pages, publié à l’adresse `https://fabienboyer.github.io/college/`.
Aucun lien n’est à ajouter au menu du site compagnon.
Chaque page demande aux moteurs de recherche de ne pas l’indexer (`noindex`).
Cela ne constitue pas une protection : toute personne disposant du lien peut y accéder,
et la balise ne s’applique pas aux PDF.

## Contenu du dépôt

- `index.html` : l’accueil, avec une carte par classe (6e, 4e, 3e).
- `6e/`, `4e/`, `3e/` : une page par classe. Chaque fiche de `applications.js` apparaît sur la
  page de son niveau. Couleur d’accent : 6e vert `#2f7a45`, 4e violet `#7a3f98`, 3e rouge `#b8322a`,
  avec un bandeau pastel en tête des cartes (`style.css`, sélecteurs `[data-niveau]`).
- `style.css`, `page.js` : communs à l’accueil et aux pages de classe.
- `applications.js` : la liste des fiches, le chapitre en cours de chaque classe et la date de mise à jour.
- `visibilite.json`, `masque.js`, `prof/` : les applications masquées et l’espace professeur (voir plus bas).
- `compteur.js` : le compteur de visites anonyme (voir plus bas).
- `apps/` : une application par fichier HTML autonome :
  Arithmétique, Équations, Fonctions (1), Triangles semblables, Calcul littéral (1) (3e) ; Nombres relatifs, Pyramides et cônes, Arithmétique, Pythagore et racine carrée, Proportionnalité (4e) ; Nombres entiers et décimaux, Éléments de géométrie, Comparer des nombres décimaux, Angles et rapporteur (6e).
- `apps/permis-equerre.html`, `apps/permis-compas.html` : les permis équerre et compas (6e), ouverts aussi depuis Éléments de géométrie.
  Résultat dans `equerre-permis` et `compas-permis` (`ok`, `date`, `mes`, `tra`), comme `angles-rapporteur-permis`.
- `apps/permis-rapporteur.html` : le permis rapporteur (6e), sorti du chapitre Angles et rapporteur, qui garde un lien. Sa clé reste `angles-rapporteur-permis`.
- `apps/permis-geometrie.html` : le permis bonus (6e), qui apparaît (champ `apres` de sa fiche) et s’ouvre quand les permis équerre, compas et rapporteur sont obtenus, ou si le professeur
  est connecté. Résultat dans `geometrie-permis` (`ok`, `date`, `missions`).
- `apps/album-maths.html` : l’album de cartes des 6e, masqué au départ. Le professeur connecté peut l’essayer avec
  `apps/album-maths.html#prof` (boutons d’essai, sans toucher à l’album d’un élève).
- `apps/sachets.js` : le lien entre les exercices de 6e et l’album (barre de 0 à 5, sachet de la semaine, cartes légendaires). Les règles sont en tête
  du fichier. Le compteur s’affiche seulement si l’album est ouvert aux élèves ou si le professeur est connecté. Applications reliées :
  les 18 chapitres de 6e. Ne pas changer les identifiants ni l’ordre des chapitres : la sauvegarde de l’album les utilise.
- `apps/salle-trophees.html` : la salle des trophées des 6e, ouverte depuis le bandeau de l’album et depuis un chapitre terminé. Elle s’ouvre en même temps
  que l’album et ne fait que lire : statuettes des 18 chapitres (`d` et `dt`, la date, dans `album-maths-6e-exos`), M. Euler quand les 18 chapitres sont terminés,
  Mme Mirzakhani quand l’album est complet (`fin` dans `album-maths-6e`), permis en bronze (un), argent (deux), or (trois), puis platine avec le permis géométrie. Les deux coupes
  viennent de « Mes tables » (`apps/coupes.js`) : ceintures pour le calcul mental, défi d’une minute pour les automatismes. Le professeur connecté y a des boutons d’essai.
- `apps/salle/` : images et modèles 3D de la salle, chargés au premier clic, et three.js (`lib/`, licence MIT).
- `album-essai/` : version d’essai de l’album, à partager par son lien avec des collègues. Elle n’est citée dans aucune page
  du site et reste séparée de l’album des élèves.
- `album/` : page de présentation de l’album à partager avec des collègues, avec le lien vers `album-essai/` et le fichier
  `album-de-maths.zip` à télécharger. Elle n’est citée dans aucune page du site. `professeur.html` y sert à choisir les cartes et leur rareté. Le nom du zip ne change pas d’une version à l’autre.
- `devoirs-communs-4e/` : sujet et corrigé du devoir commun de 4e (PDF).
- `fonts/` : les polices, hébergées dans le dépôt (aucun appel à Google Fonts).

## Charte commune

Fond papier `#fbf8f1` ligné, encre bleue `#1d3a8a`, titres rouges `#b8322a` soulignés,
marge rouge `#e7a4a0` sur les cartes. Texte en Atkinson Hyperlegible, mathématiques en
STIX Two Text. Une seule navigation de retour dans les apps : « Toutes les applications », qui mène à la page
de la classe (`../3e/` pour les apps de 3e).

`fonts/polices.css` déclare les polices. Les chiffres, exposants et signes
(+ = < > × ÷ − ± °) ne sont jamais pris dans Atkinson : ils s’affichent en STIX Two Text,
même dans les consignes. Il n’y a donc plus de zéro barré. Pour cela, le texte doit
utiliser la pile :

```css
font-family: "Atkinson Hyperlegible", "STIX Two Text", "Segoe UI", system-ui, sans-serif;
```

Dans chaque app, un petit script en fin de page affiche en italique STIX les lettres
mathématiques du texte courant : `x` (seul ou après un chiffre, comme `3x` ou `x²`),
`f` seule, et `g`, `h`, `p` suivies d’une parenthèse. Les autres lettres (a, b, A(x)…)
se balisent à la main : `<i class="m">a</i>`.

## Ajouter une application

1. Déposer le fichier HTML dans `apps/`, par exemple `apps/fractions.html`.
   Dans son `<head>`, charger les polices avec `<link rel="stylesheet" href="../fonts/polices.css">`.
   Avant `</body>`, charger le compteur avec `<script src="../compteur.js" defer></script>`.
2. Ajouter sa fiche dans `applications.js` (le modèle est en tête du fichier) :
   numéro de chapitre, titre, niveau, thème, description, liste des parties, adresse.
3. Mettre à jour `MISE_A_JOUR` dans `applications.js`.
4. Changer la valeur `v=` des références de `index.html` et des pages `6e/`, `4e/`, `3e/` pour éviter les anciennes
   versions en cache.

Une fiche peut apparaître sur plusieurs pages de classe avec `niveau: ["4e", "3e"]`, et recevoir une
description propre à une classe avec `descriptionParNiveau: { "3e": "…" }`. C’est le cas des deux
devoirs communs de 4e, repris sur la page des 3e pour les révisions des épreuves communes.

Une page de classe a deux parties :

- « Mes chapitres » : les fiches qui ont un `numero`, en tuiles compactes, dans l’ordre des numéros.
  Le chapitre en cours est encadré : il se choisit dans la page `prof/`. Sans réglage, ou si Firebase ne répond pas,
  c’est celui de `CHAPITRE_EN_COURS`, en tête de `applications.js`.
- La deuxième partie (« Préparer le brevet » en 3e, « Préparer le devoir commun » en 4e) : les autres
  fiches, rangées dans des encadrés selon leur champ `section` (`automatismes`, `revisions`,
  `brevets`, `devoirs`). Chaque fiche y tient sur une ligne, avec `titreCourt` et ses boutons.
  `sectionParNiveau: { "3e": "revisions" }` change l’encadré sur une seule page de classe.

Une fiche avec `ajout: "2026-12-02"` porte un badge « Nouveau » pendant 15 jours.
Les sujets de brevet sont tous dans `apps/brevets-2026.html`, les fiches de révision en PDF dans `revisions-3e/`.

## Applications masquées et espace professeur

`visibilite.json` liste toutes les applications, ouvertes ou masquées : `true` pour une application
ouverte au départ, `false` pour une application masquée. À l’ouverture, le site enregistre la date
(le badge « Nouveau » part de cette date).
Une application absente de la liste est toujours visible.

Une application masquée n’apparaît pas sur la page de sa classe et, par son adresse directe,
elle affiche « Ce chapitre n’est pas encore ouvert ». Le dépôt étant public, c’est un masquage, pas une protection.

La page `prof/` demande un mail et un mot de passe. Le compte et les ouvertures sont dans un projet Firebase
(Authentication et Realtime Database) ; la clé et l’adresse de la base sont en tête de `masque.js`.
Les ouvertures passent avant `visibilite.json`, qui donne la liste des applications masquables et l’état
utilisé si Firebase ne répond pas. Un appareil connecté voit aussi les applications masquées.
Ne jamais écrire dans le dépôt l’adresse mail ni le mot de passe du professeur.

Règles de la base : la page `prof/` les affiche, prêtes à coller, tant qu’elles ne sont pas publiées. Elles sont écrites
dans la fonction `regles` de `prof/comptes.js` ; après une modification, il faut les coller de nouveau dans la console Firebase.

### Comptes des élèves (6e, 4e et 3e)

- `prof/comptes.js` : création des comptes par classe, étiquettes et liste à imprimer, travail d’un élève ou d’une classe, cadeaux en 6e
  (la liste `cartes-album.json` vient de l’album), choix ou changement de l’identifiant et du code, copie de la veille, suppression.
- `apps/compte.js` : connexion de l’élève (identifiant et code à 4 chiffres) et enregistrement en ligne. `masque.js` le charge dans chaque application.
- Une application n’a rien de spécial à faire : son suivi est envoyé s’il est rangé dans localStorage sous une clé qui finit par `-suivi`.
  Dans « Mon travail », une phrase dit où le travail est enregistré : sur l’appareil, ou dans le compte si l’élève est connecté
  (`compte.js` remplace alors `.compte-ici` et cache `.compte-efface`). L’ancien « code pour le professeur » a été retiré le 29/12/2026.
- Chapitres ouverts à certains élèves : dans `prof/`, « Chapitres » sur la ligne d’un élève, ou « Ouvrir un chapitre à des élèves » pour une classe.
  La liste est dans la fiche de l’élève (`ch` dans le champ `e`, `["*"]` pour tout ouvrir) et en copie dans `acces/<classe>/ch`.
  Une fois connecté, l’élève voit ces chapitres en tête de sa page, même s’ils sont masqués aux autres. Les règles de la base n’ont pas à changer.
- Automatismes de 3e : les exercices viennent d’un livre publié. `apps/automatismes.bin` en contient une version chiffrée, qui s’ouvre avec le compte
  d’un élève de 3e ou hors classe (champ `cl` de sa fiche). Le professeur colle la clé une fois dans `prof/` ; elle est rangée dans `acces/cles`.
  Ne jamais écrire la clé dans le dépôt. La page `apps/automatismes.html` reste ouverte à tous jusqu’à la distribution des codes de 3e.
- Un élève qui n’est dans aucune classe a un compte dans le groupe « Hors classe » (`acces/hors`).
- `prof/travaux.json` donne le nom des parties de chaque application à la page `prof/`. Après l’ajout d’une application ou d’une partie :
  `python3 prof/travaux.py`.
- La connexion est demandée à l’arrivée si la case de la classe est cochée dans `prof/` (`comptes-6e`, `comptes-4e`, `comptes-3e` dans
  `visibilite`), ou si l’album est ouvert en 6e. L’élève peut toujours continuer sans compte.
  Sinon, une ligne en haut des pages de classe permet à ceux qui ont un compte de se connecter.
- Dans la base, `acces/` contient les identifiants et les codes : seul le professeur peut les lire. `albums/` contient une fiche
  par élève, rangée sous une clé calculée avec l’identifiant et le code. Ne pas changer ce calcul : tout serait perdu.
- Une fiche ne peut pas dépasser 20 000 caractères par champ (règles de la base). Une année complète en prend environ 16 000.
- Ne jamais enregistrer de nom d’élève en ligne. À la fin de l’année, supprimer les classes dans `prof/`.

Pour qu’une nouvelle application puisse être masquée :

1. Dans son `<head>`, après `<title>`, ajouter `<script src="../masque.js" data-app></script>`.
   Avec `data-app="ouverte"` (applications ouvertes au départ), elle s’affiche sans attendre et reste ouverte en cas de panne.
2. Dans `visibilite.json`, ajouter son adresse avec la valeur `false`.

## Compteur de visites

`compteur.js` est chargé par l’accueil, les pages de classe et chaque application. Il envoie
une visite anonyme à GoatCounter (sans cookie, sans identifiant d’élève). Il ne fonctionne que sur
`github.io`, pas en local. Les chiffres se lisent sur `https://jerevisemesmaths.goatcounter.com`.
Une nouvelle application doit charger `<script src="../compteur.js" defer></script>` avant `</body>`.
Pour couper le compteur, mettre `CODE = ""` dans `compteur.js`.

## Liens à partager après publication

- Accueil : `https://fabienboyer.github.io/college/`
- Page d’une classe : `https://fabienboyer.github.io/college/3e/` (l’ancien lien `?niveau=3e` y mène aussi)
- Application : `https://fabienboyer.github.io/college/apps/equations.html`

## Vérifier localement

Servir le dossier avec `python -m http.server 8765`, puis ouvrir `http://localhost:8765/`.
En ouvrant `index.html` par un double-clic (adresse `file://`), Chrome et Edge bloquent
les polices locales : la page s’affiche alors avec des polices de secours.
