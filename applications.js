/*
 * LISTE DES APPLICATIONS ET DOCUMENTS DU SITE
 *
 * L'accueil affiche une carte par classe (6e, 4e, 3e). Chaque fiche ci-dessous
 * apparaît sur la page de sa classe (6e/, 4e/ ou 3e/) selon son champ niveau.
 *
 * Ajouter une application :
 * 1. Déposer son fichier HTML dans apps/.
 * 2. Ajouter une fiche dans le tableau ci-dessous (fiches séparées par des virgules).
 * 3. Mettre à jour la date MISE_A_JOUR, puis publier.
 *
 * Fiche d'application :
 * {
 *   numero: 5,                          // numéro de chapitre, affiché en grand
 *   titre: "Fractions",
 *   niveau: "3e",                       // 6e, 4e ou 3e : la page où la fiche apparaît
 *   theme: "Nombres et calculs",
 *   description: "Une ou deux phrases complètes.",
 *   parties: ["Cours", "1. Comparer", "2. Calculer", "3. D.S. blanc"],  // onglets de l'app
 *   url: "apps/fractions.html"
 * }
 *
 * Sur la page d'une classe :
 * - les fiches avec un numero vont dans « Mes chapitres », dans l'ordre des numéros ;
 * - les autres vont dans la deuxième partie de la page (« Préparer le brevet » en 3e),
 *   rangées dans un encadré selon leur champ section :
 *     section: "automatismes"   → encadré « Automatismes »
 *     section: "permis"         → encadré « Mes permis »
 *     section: "revisions"      → encadré « Épreuves communes »
 *     section: "brevets"        → encadré « Sujets de brevet »
 *     section: "devoirs"        → encadré « Devoirs communs »
 *   Une section propre à une classe : sectionParNiveau: { "3e": "revisions" }
 *
 * Dans ces encadrés, chaque fiche tient sur une ligne :
 *   titreCourt: "Révisions n° 1"          // titre affiché sur la ligne (sinon titre)
 *   resume: "Une phrase courte."          // facultatif, sous le titre
 *   liens: [{ texte: "Sujet (PDF)", url: "…" }]   // boutons à côté de « Ouvrir »
 *
 * Badge « Nouveau » : ajout: "2026-12-02" (date de mise en ligne). Le badge
 * s'affiche pendant 15 jours après cette date.
 *
 * Fiche masquée aux élèves : ajouter son adresse dans visibilite.json, avec la valeur false.
 * L'ouverture se fait ensuite depuis la page prof/ ; le badge « Nouveau » part de la date d'ouverture.
 *
 * Fiche qui apparaît seulement quand des permis sont obtenus : apres: ["equerre-permis", "compas-permis"]
 * (clés de localStorage). Le professeur connecté la voit toujours.
 *
 * Pour afficher une fiche sur plusieurs pages de classe, donner une liste :
 *   niveau: ["4e", "3e"]
 * et, si besoin, une description propre à une classe :
 *   descriptionParNiveau: { "3e": "Une ou deux phrases pour les 3e." }
 *
 * Les adresses partent de la racine du site (apps/…, devoirs-communs-4e/…),
 * même si la fiche s'affiche sur une page de classe.
 * Une adresse complète https://… fonctionne aussi.
 */
window.MISE_A_JOUR = "2026-12-30";

/*
 * Chapitre en cours sur chaque page de classe : il est encadré et signalé
 * « Chapitre en cours ». Mettre le numero du chapitre, ou supprimer la ligne.
 */
window.CHAPITRE_EN_COURS = { "6e": 5, "4e": 5, "3e": 5 };

window.APPLICATIONS_ELEVES = [
  {
    numero: 1,
    titre: "Nombres entiers et décimaux",
    niveau: "6e",
    theme: "Nombres et calculs",
    description: "Lire et écrire les grands nombres et les nombres décimaux, trouver le chiffre des et le nombre de, supprimer les zéros inutiles, passer d’une fraction décimale à l’écriture décimale et décomposer un nombre. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Lire et écrire", "2. Chiffres", "3. Zéros et virgule", "4. Fractions", "5. Décomposer", "6. D.S. blanc"],
    url: "apps/nombres-entiers-decimaux.html"
  },
  {
    numero: 2,
    titre: "Éléments de géométrie",
    niveau: "6e",
    theme: "Espace et géométrie",
    description: "Lire et utiliser les notations [AB], (AB), [AB) et ∈, mesurer un segment et utiliser son milieu, reconnaître rayon, diamètre et corde, puis la médiatrice et le cercle circonscrit à un triangle. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Points et droites", "2. Longueur et milieu", "3. Cercle", "4. Médiatrice", "5. Cercle circonscrit", "6. D.S. blanc", "Permis équerre", "Permis compas"],
    url: "apps/elements-geometrie.html"
  },
  {
    numero: 3,
    titre: "Comparer des nombres décimaux",
    niveau: "6e",
    theme: "Nombres et calculs",
    description: "Comparer deux nombres décimaux avec <, > ou ≤, les ranger dans l’ordre croissant ou décroissant, les encadrer, les arrondir et lire une demi-droite graduée. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Comparer", "2. Ranger", "3. Encadrer", "4. Arrondir", "5. Demi-droite graduée", "6. D.S. blanc"],
    url: "apps/comparer-decimaux.html"
  },
  {
    numero: 4,
    titre: "Angles et rapporteur",
    ajout: "2026-12-01",
    niveau: "6e",
    theme: "Espace et géométrie",
    description: "Nommer un angle, trouver sa nature, le mesurer avec le rapporteur, reconnaître des angles particuliers, calculer une mesure (avec « en déduire ») et utiliser la bissectrice, son équidistance et le cercle inscrit, avec les gestes du rapporteur en animation. Le chapitre se termine par deux D.S. blancs et un permis rapporteur.",
    parties: ["Cours", "1. Nommer", "2. Nature", "3. Rapporteur", "4. Angles particuliers", "5. Calculer", "6. Bissectrice", "7. D.S. blanc", "Permis rapporteur"],
    url: "apps/angles-rapporteur.html"
  },
  {
    numero: 5,
    titre: "Additions, soustractions et multiplications",
    ajout: "2026-12-14",
    niveau: "6e",
    theme: "Nombres et calculs",
    description: "Le vocabulaire des opérations, le calcul astucieux, les additions à trou, poser une addition ou une soustraction, les ordres de grandeur, multiplier par 10 ou par 0,1, la multiplication posée, le calcul en ligne (décomposer et distribuer), les durées et des problèmes. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Vocabulaire", "2. Calcul astucieux", "3. Additions à trou", "4. Poser", "5. Ordres de grandeur", "6. × 10 ; × 0,1", "7. Multiplication posée", "8. Calculer en ligne", "9. Durées", "10. Problèmes", "11. D.S. blanc"],
    url: "apps/additions-soustractions-multiplications.html"
  },
  {
    numero: 6,
    titre: "Symétrie axiale",
    niveau: "6e",
    theme: "Espace et géométrie",
    description: "Reconnaître deux figures symétriques, construire un symétrique sur quadrillage, au compas ou à l’équerre, utiliser les propriétés et trouver les axes de symétrie d’une figure. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Reconnaître", "2. Le symétrique d’un point", "3. Quadrillage", "4. Compas et équerre", "5. Propriétés", "6. Axes d’une figure", "7. D.S. blanc"],
    url: "apps/symetrie-axiale.html"
  },
  {
    numero: 7,
    titre: "Divisions et partages",
    niveau: "6e",
    theme: "Nombres et calculs",
    description: "Choisir la bonne division, poser une division euclidienne ou décimale, diviser par 10, 100 ou 1 000, trouver un nombre caché et résoudre des problèmes de partage. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Partager", "2. Division euclidienne", "3. Poser", "4. ÷ 10 ; × 0,1", "5. Division décimale", "6. Nombres cachés", "7. Problèmes", "8. D.S. blanc"],
    url: "apps/divisions-partages.html"
  },
  {
    numero: 8,
    titre: "Triangles",
    niveau: "6e",
    theme: "Espace et géométrie",
    description: "Reconnaître les triangles particuliers, calculer un angle avec la somme des angles d’un triangle, savoir si trois longueurs donnent un triangle et résoudre des problèmes. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Triangles particuliers", "2. Somme des angles", "3. Angles particuliers", "4. Trois longueurs", "5. Problèmes", "6. D.S. blanc"],
    url: "apps/triangles-6e.html"
  },
  {
    numero: 9,
    titre: "Fractions (1) : le quotient",
    niveau: "6e",
    theme: "Nombres et calculs",
    description: "Lire une fraction, comprendre qu’elle est un quotient, compléter un produit à trou comme 3 × ? = 5, donner une écriture décimale, utiliser une demi-droite graduée et résoudre des problèmes de partage. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Lire une fraction", "2. Le quotient", "3. Produits à trou", "4. Écriture décimale", "5. Demi-droite graduée", "6. Problèmes", "7. D.S. blanc"],
    url: "apps/fractions-quotient.html"
  },
  {
    numero: 10,
    titre: "Fractions (2) : comparer et ranger",
    niveau: "6e",
    theme: "Nombres et calculs",
    description: "Comparer une fraction à 1, l’encadrer entre deux entiers, comparer deux fractions, utiliser des fractions égales, ranger des nombres et résoudre des problèmes avec un schéma en barres. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Comparer à 1", "2. Encadrer", "3. Comparer", "4. Fractions égales", "5. Ranger", "6. Problèmes", "7. D.S. blanc"],
    url: "apps/comparer-fractions.html"
  },
  {
    numero: 11,
    titre: "Périmètres",
    niveau: "6e",
    theme: "Grandeurs et mesures",
    description: "Convertir des longueurs, calculer le périmètre d’un polygone, d’un carré ou d’un rectangle, retrouver un côté, calculer la longueur d’un cercle et le périmètre d’une figure composée, et résoudre des problèmes. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Unités", "2. Faire le tour", "3. Carré et rectangle", "4. Trouver un côté", "5. Cercle", "6. Figures composées", "7. Problèmes", "8. D.S. blanc"],
    url: "apps/perimetres-6e.html"
  },
  {
    numero: 12,
    titre: "Fractions (3) : calculer",
    niveau: "6e",
    theme: "Nombres et calculs",
    description: "Additionner et soustraire des fractions, multiplier une fraction par un nombre entier, prendre une fraction d’une quantité et retrouver le tout avec des schémas en barres. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Même dénominateur", "2. Dénominateurs différents", "3. Multiplier", "4. Fraction d’une quantité", "5. Retrouver le tout", "6. Problèmes", "7. D.S. blanc"],
    url: "apps/fractions-calculs.html"
  },
  {
    numero: 13,
    titre: "Proportionnalité et échelles",
    niveau: "6e",
    theme: "Nombres et calculs",
    description: "Reconnaître la proportionnalité, calculer en multipliant, en ajoutant ou en passant par l’unité, utiliser l’échelle d’un plan et trouver la règle d’un motif. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Reconnaître", "2. Multiplier, ajouter", "3. Passer par l’unité", "4. Échelles", "5. Motifs", "6. D.S. blanc"],
    url: "apps/proportionnalite-6e.html"
  },
  {
    numero: 14,
    titre: "Cubes, vues et volumes",
    niveau: "6e",
    theme: "Espace et géométrie",
    description: "Reconnaître un solide, compter les cubes d’un assemblage, dessiner ses vues, reconnaître un patron et déterminer un volume en cm³ en comptant des cubes. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Solides", "2. Compter des cubes", "3. Vues", "4. Patrons", "5. Volumes", "6. D.S. blanc"],
    url: "apps/cubes-volumes.html"
  },
  {
    numero: 15,
    titre: "Pourcentages",
    niveau: "6e",
    theme: "Nombres et calculs",
    description: "Comprendre un pourcentage, calculer de tête avec 50 %, 25 %, 10 % et 5 %, appliquer un pourcentage à une quantité, calculer un pourcentage et trouver un prix soldé. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Comprendre", "2. Repères", "3. Appliquer", "4. Calculer un pourcentage", "5. Problèmes", "6. D.S. blanc"],
    url: "apps/pourcentages-6e.html"
  },
  {
    numero: 16,
    titre: "Aires et conversions",
    niveau: "6e",
    theme: "Grandeurs et mesures",
    description: "Mesurer une aire avec un quadrillage, convertir des m², des dm² et des cm², calculer l’aire d’un rectangle, d’un carré, d’un triangle rectangle ou d’une figure composée, et distinguer l’aire du périmètre. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Compter des carreaux", "2. Unités", "3. Rectangle, carré, triangle", "4. Trouver un côté", "5. Aire ou périmètre", "6. Figures composées", "7. Problèmes", "8. D.S. blanc"],
    url: "apps/aires-6e.html"
  },
  {
    numero: 17,
    titre: "Représentation de données",
    niveau: "6e",
    theme: "Organisation et gestion de données",
    description: "Préparer une enquête, lire et filtrer un tableau, lire et construire un diagramme en barres, un diagramme circulaire et une courbe, repérer un graphique trompeur. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Enquête", "2. Tableaux", "3. Barres", "4. Circulaire", "5. Courbes", "6. Choisir et critiquer", "7. D.S. blanc"],
    url: "apps/representation-donnees.html"
  },
  {
    numero: 18,
    titre: "Probabilités",
    niveau: "6e",
    theme: "Organisation et gestion de données",
    description: "Trouver les issues d’une expérience de hasard, calculer une probabilité, comparer des probabilités, utiliser un arbre ou un tableau et répéter une expérience. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Le hasard", "2. Calculer", "3. Comparer", "4. Deux étapes", "5. Répéter", "6. D.S. blanc"],
    url: "apps/probabilites-6e.html"
  },
  {
    titre: "Mes tables : calcul mental",
    ajout: "2026-12-16",
    niveau: "6e",
    section: "automatismes",
    resume: "Les tables d’addition, de soustraction et de multiplication, par cœur et sans les doigts : défi d’une minute et ceintures.",
    theme: "Calcul mental",
    description: "Les tables d’addition, de soustraction et de multiplication jusqu’à 10, à savoir par cœur. Pour chaque table : je l’apprends, je la récite en cachant les résultats, je m’entraîne avec de l’aide, puis le défi d’une minute. Ma grille devient verte case par case quand la réponse vient vite deux jours différents, on gagne des ceintures de la blanche à la noire, et 102 coloriages magiques en pixel art entretiennent les tables.",
    parties: ["1. Additions", "2. Soustractions", "3. Multiplications", "4. Ma grille", "5. Pixel arts"],
    url: "apps/tables-calcul-mental.html"
  },
  {
    titre: "Permis équerre",
    ajout: "2026-12-30",
    niveau: "6e",
    section: "permis",
    resume: "Vérifier un angle droit, tracer une perpendiculaire et une parallèle, puis passer l’épreuve.",
    theme: "Espace et géométrie",
    description: "S’entraîner avec une équerre et une règle que l’on déplace à l’écran : vérifier un angle droit, tracer des perpendiculaires et des parallèles, relever des défis. L’épreuve compte 10 vérifications et 10 tracés, et donne un permis à imprimer.",
    parties: ["1. Vérifier", "2. Tracer une perpendiculaire", "3. Tracer une parallèle", "4. Défis", "Passer le permis"],
    url: "apps/permis-equerre.html"
  },
  {
    titre: "Permis compas",
    ajout: "2026-12-30",
    niveau: "6e",
    section: "permis",
    resume: "Régler le compas, reporter une longueur, tracer des cercles et des triangles, puis passer l’épreuve.",
    theme: "Espace et géométrie",
    description: "S’entraîner avec un compas et une règle que l’on déplace à l’écran : régler l’ouverture, tracer des cercles, comparer et reporter des longueurs, construire des triangles, relever des défis. L’épreuve compte 10 manipulations et 10 constructions, et donne un permis à imprimer.",
    parties: ["1. Régler le compas", "2. Tracer des cercles", "3. Comparer et reporter", "4. Construire un triangle", "5. Défis", "Passer le permis"],
    url: "apps/permis-compas.html"
  },
  {
    titre: "Permis rapporteur",
    niveau: "6e",
    section: "permis",
    resume: "Mesurer et tracer des angles avec un rapporteur, puis passer l’épreuve.",
    theme: "Espace et géométrie",
    description: "S’entraîner avec un rapporteur que l’on déplace et que l’on fait tourner à l’écran : mesurer des angles, en tracer, vérifier les mesures de la fiche faite en classe. L’épreuve compte 10 angles à mesurer et 10 angles à tracer, et donne un permis à imprimer.",
    parties: ["S’entraîner à mesurer", "S’entraîner à tracer", "Les angles de la fiche", "Passer le permis"],
    url: "apps/permis-rapporteur.html"
  },
  {
    titre: "Permis géométrie (bonus)",
    apres: ["equerre-permis", "compas-permis", "angles-rapporteur-permis"],
    ajout: "2026-12-30",
    niveau: "6e",
    section: "permis",
    resume: "Cinq constructions à réussir pour devenir Maître géomètre.",
    theme: "Espace et géométrie",
    description: "Cinq constructions où l’élève choisit lui-même ses instruments : un programme de construction, une figure à reproduire, une figure codée, deux distances et un cercle circonscrit. Ce permis bonus apparaît quand les permis équerre, compas et rapporteur sont obtenus. Il donne le diplôme de Maître géomètre.",
    parties: ["S’entraîner", "Passer le permis", "Mon diplôme"],
    url: "apps/permis-geometrie.html"
  },
  {
    titre: "Mon album de maths",
    niveau: "6e",
    resume: "Un album de cartes à compléter : des mathématiciens, des mathématiciennes, des figures et des notions.",
    theme: "Culture mathématique",
    description: "Un album de cartes à compléter en travaillant. Chaque carte présente un mathématicien, une mathématicienne, une figure ou une notion, avec une question au dos.",
    url: "apps/album-maths.html"
  },
  {
    titre: "Automatismes",
    niveau: "3e",
    section: "automatismes",
    resume: "Les questions flash de la partie 1 du brevet, notion par notion, et un test chaque semaine.",
    theme: "Automatismes du brevet",
    description: "Les exercices du livre d’automatismes, notion par notion, sur trois niveaux : Je m’échauffe, J’approfondis et Défi Brevet, puis 30 tests de la semaine. La plupart des réponses sont vérifiées automatiquement, et chaque exercice se termine par la correction du livre.",
    parties: ["1. Nombres et calculs", "2. Géométrie", "3. Données et probabilités", "4. Fonctions et Scratch", "5. Tests de la semaine"],
    url: "apps/automatismes.html"
  },
  {
    numero: 1,
    titre: "Arithmétique",
    niveau: "3e",
    theme: "Nombres et calculs",
    description: "Multiples, diviseurs, nombres premiers, PGCD, PPCM et fractions irréductibles, puis des problèmes de partage et de rendez-vous. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Diviseurs", "2. Premiers", "3. PGCD", "4. Problèmes", "5. D.S. blanc"],
    url: "apps/arithmetique.html"
  },
  {
    numero: 2,
    titre: "Équations",
    niveau: "3e",
    theme: "Calcul littéral",
    description: "Tester une solution, transformer et résoudre une équation, puis mettre un problème en équation. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Tester", "2. Règles", "3. Résoudre", "4. Problèmes", "5. D.S. blanc"],
    url: "apps/equations.html"
  },
  {
    numero: 3,
    titre: "Fonctions (1)",
    niveau: "3e",
    theme: "Fonctions",
    description: "Quatre représentations d’une fonction, images et antécédents, lecture graphique, calculs et programmes de calcul. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Quatre représentations", "2. Vocabulaire", "3. Lecture graphique", "4. Calculs", "5. D.S. blanc"],
    url: "apps/fonctions-1.html"
  },
  {
    numero: 4,
    titre: "Triangles semblables",
    niveau: "3e",
    theme: "Géométrie",
    description: "Reconnaître les éléments homologues, démontrer que deux triangles sont semblables et calculer des longueurs. Le chapitre se termine par deux D.S. blancs et un sujet tiré au hasard.",
    parties: ["Cours", "1. Homologues", "2. Par les angles", "3. Par les longueurs", "4. Type brevet", "5. D.S. blanc"],
    url: "apps/triangles-semblables.html"
  },
  {
    numero: 5,
    titre: "Calcul littéral (1)",
    niveau: "3e",
    theme: "Calcul littéral",
    description: "Le sens de la lettre, réduire, développer avec la simple et la double distributivité, factoriser avec un facteur commun et prouver. Le chapitre se termine par deux D.S. blancs.",
    parties: ["0. Le sens de la lettre", "1. Réduire", "2. Simple distributivité", "3. Double distributivité", "4. Factoriser", "5. Prouver", "Bilan", "D.S. blanc"],
    url: "apps/calcul-litteral-1.html"
  },
  {
    numero: 6,
    titre: "Thalès : du triangle au papillon",
    niveau: "3e",
    theme: "Géométrie",
    description: "Écrire les trois rapports, calculer une longueur, résoudre une équation, prouver que des droites sont parallèles ou non, agrandir ou réduire une figure, et résoudre des problèmes. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Repérer", "2. Calculer", "3. Équations", "4. Avec un morceau", "5. Parallèles ?", "6. Agrandir, réduire", "7. Problèmes", "8. D.S. blanc"],
    url: "apps/thales-3e.html"
  },
  {
    numero: 7,
    titre: "Puissances et calcul numérique",
    niveau: "3e",
    theme: "Nombres et calculs",
    description: "Calculer une puissance, utiliser un exposant négatif, multiplier et diviser des puissances, calculer en notation scientifique et résoudre des problèmes. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Puissances", "2. Exposant négatif", "3. Produits et quotients", "4. Notation scientifique", "5. Calcul numérique", "6. Problèmes", "7. D.S. blanc"],
    url: "apps/puissances-3e.html"
  },
  {
    numero: 8,
    titre: "Fonctions (2) : fonctions linéaires",
    niveau: "3e",
    theme: "Fonctions",
    description: "Reconnaître une fonction linéaire, calculer une image et un antécédent, trouver le coefficient, tracer une droite, utiliser un coefficient multiplicateur. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Reconnaître", "2. Image et antécédent", "3. Trouver le coefficient", "4. Graphique", "5. Pourcentages", "6. Problèmes", "7. D.S. blanc"],
    url: "apps/fonctions-lineaires.html"
  },
  {
    numero: 9,
    titre: "Statistiques",
    niveau: "3e",
    theme: "Organisation et gestion de données",
    description: "Calculer une étendue, une moyenne et une médiane, utiliser un tableur, lire et construire un histogramme, puis comparer deux séries. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Étendue", "2. Moyenne et médiane", "3. Histogramme", "4. Comparer", "5. D.S. blanc"],
    url: "apps/statistiques.html"
  },
  {
    numero: 10,
    titre: "Calcul littéral (2) : différence de deux carrés",
    niveau: "3e",
    theme: "Nombres et calculs",
    description: "Reconnaître des carrés, développer (a + b)(a − b), factoriser a² − b², choisir une méthode, calculer astucieusement et résoudre des problèmes. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Carrés", "2. Développer", "3. Factoriser", "4. Choisir", "5. Calculer", "6. Problèmes", "7. D.S. blanc"],
    url: "apps/calcul-litteral-2.html"
  },
  {
    numero: 11,
    titre: "Trigonométrie : longueurs et angles",
    niveau: "3e",
    theme: "Géométrie",
    description: "Repérer les côtés d’un triangle rectangle, écrire le cosinus, le sinus et la tangente, résoudre les équations, calculer une longueur ou un angle, et résoudre des problèmes. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Repérer", "2. Cos, sin, tan", "3. Équations", "4. Une longueur", "5. Un angle", "6. Problèmes", "7. D.S. blanc"],
    url: "apps/trigonometrie.html"
  },
  {
    numero: 12,
    titre: "Équations (2) : produit nul et carrés",
    niveau: "3e",
    theme: "Nombres et calculs",
    description: "Résoudre une équation produit nul, factoriser pour résoudre, résoudre l’équation x² = a, choisir une méthode et résoudre des problèmes. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Produit nul", "2. Résoudre", "3. Factoriser", "4. Équation x² = a", "5. Quelle méthode ?", "6. Problèmes", "7. D.S. blanc"],
    url: "apps/equations-2.html"
  },
  {
    numero: 13,
    titre: "Fonctions (3) : fonctions affines",
    niveau: "3e",
    theme: "Fonctions",
    description: "Reconnaître une fonction affine, calculer une image et un antécédent, lire et tracer une droite, déterminer la formule, comparer deux tarifs. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Reconnaître", "2. Image et antécédent", "3. Graphique", "4. Trouver la formule", "5. Comparer", "6. Problèmes", "7. D.S. blanc"],
    url: "apps/fonctions-affines.html"
  },
  {
    numero: 14,
    titre: "Probabilités",
    niveau: "3e",
    theme: "Organisation et gestion de données",
    description: "Calculer une probabilité, utiliser l’événement contraire, étudier deux épreuves avec un tableau à double entrée, comparer fréquence et probabilité. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Calculer", "2. Événement contraire", "3. Deux épreuves", "4. Fréquences", "5. Problèmes", "6. D.S. blanc"],
    url: "apps/probabilites-3e.html"
  },
  {
    numero: 15,
    titre: "Sphères et boules",
    niveau: "3e",
    theme: "Géométrie",
    description: "Distinguer une sphère et une boule, calculer le rayon d’une section, calculer le volume d’une boule, lire une latitude et une longitude. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Sphère et boule", "2. Section par un plan", "3. Volume", "4. Latitude et longitude", "5. D.S. blanc"],
    url: "apps/spheres.html"
  },
  {
    numero: 16,
    titre: "Volumes",
    niveau: "3e",
    theme: "Géométrie",
    description: "Calculer le volume d’un solide, convertir en litres, étudier un solide composé, agrandir ou réduire un solide, résoudre des problèmes de brevet. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Volumes", "2. Unités", "3. Solides composés", "4. Agrandir, réduire", "5. Problèmes", "6. D.S. blanc"],
    url: "apps/volumes.html"
  },
  {
    numero: 17,
    titre: "Grandeurs composées",
    niveau: "3e",
    theme: "Grandeurs et mesures",
    description: "Lire et convertir des unités, calculer avec une vitesse, une masse volumique, un débit, une densité de population ou une énergie, résoudre des problèmes. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Unités", "2. Vitesse", "3. Masse volumique", "4. Débit, densité…", "5. Énergie", "6. Changer d’unité", "7. Problèmes", "8. D.S. blanc"],
    url: "apps/grandeurs-composees.html"
  },
  {
    numero: 1,
    titre: "Nombres relatifs",
    niveau: "4e",
    theme: "Nombres et calculs",
    description: "Additionner, soustraire et simplifier l’écriture, calculer une somme algébrique, multiplier et diviser avec la règle des signes, puis respecter les priorités opératoires. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Additionner", "2. Soustraire", "3. Sommes algébriques", "4. Multiplier et diviser", "5. Priorités", "6. D.S. blanc"],
    url: "apps/relatifs.html"
  },
  {
    numero: 2,
    titre: "Pyramides et cônes",
    niveau: "4e",
    theme: "Géométrie",
    description: "Le vocabulaire de la pyramide et du cône, les patrons, les formules d’aire et de volume, le volume d’une pyramide et d’un cône, puis les conversions d’unités de volume et de contenance. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Vocabulaire", "2. Patrons", "3. Formules", "4. Volume d’une pyramide", "5. Volume d’un cône", "6. Conversions", "7. D.S. blanc"],
    url: "apps/pyramides-cones.html"
  },
  {
    numero: 3,
    titre: "Arithmétique",
    niveau: "4e",
    theme: "Nombres et calculs",
    description: "Le vocabulaire des multiples et des diviseurs, les critères de divisibilité, la méthode du U pour les diviseurs communs, les tableaux de multiples, les problèmes de partage et de rendez-vous, les nombres premiers et la décomposition en facteurs premiers. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Vocabulaire", "2. Critères", "3. Méthode du U", "4. Multiples communs", "5. Problèmes", "6. Nombres premiers", "7. Décomposition", "8. D.S. blanc"],
    url: "apps/arithmetique-4e.html"
  },
  {
    numero: 4,
    titre: "Pythagore et racine carrée",
    niveau: "4e",
    theme: "Géométrie",
    description: "Les carrés et les racines carrées, l’hypoténuse, puis le théorème de Pythagore pour calculer une longueur dans un triangle rectangle, avec la rédaction du cahier, et des problèmes à plusieurs triangles. Un des D.S. blancs a la même forme que le D.S. de la classe.",
    parties: ["Cours", "1. Carrés et racines", "2. Hypoténuse", "3. Calculer l’hypoténuse", "4. Calculer un côté", "5. Problèmes", "6. D.S. blanc"],
    url: "apps/pythagore.html"
  },
  {
    numero: 5,
    titre: "Proportionnalité",
    ajout: "2026-12-17",
    niveau: "4e",
    theme: "Nombres et calculs",
    description: "Reconnaître la proportionnalité dans un tableau et sur un graphique, calculer une quatrième proportionnelle avec la règle de 3, le coefficient ou la linéarité, puis les échelles. Deux D.S. blancs pour l’évaluation de mi-séquence et deux pour la fin du chapitre.",
    parties: ["Cours", "1. Tableaux", "2. Graphiques", "3. Quatrième proportionnelle", "4. Échelles", "5. D.S. blanc"],
    url: "apps/proportionnalite.html"
  },
  {
    numero: 6,
    titre: "Fractions (1)",
    ajout: "2026-12-17",
    niveau: "4e",
    theme: "Nombres et calculs",
    description: "Le quotient et le signe d’une fraction, les fractions égales et la simplification, puis comparer, ranger et encadrer. Additionner et soustraire des fractions, avec des nombres relatifs, et résoudre des problèmes. Deux D.S. blancs sans calculatrice.",
    parties: ["Cours", "1. Quotients et signes", "2. Égalités et simplification", "3. Comparer et encadrer", "4. Additionner", "5. Soustraire", "6. Problèmes", "7. D.S. blanc"],
    url: "apps/fractions-1.html"
  },
  {
    numero: 7,
    titre: "Pythagore (2)",
    ajout: "2026-12-17",
    niveau: "4e",
    theme: "Géométrie",
    description: "Démontrer qu’un triangle est rectangle ou non quand on connaît ses trois longueurs : repérer le plus grand côté, comparer les carrés, puis conclure avec la réciproque ou la contraposée du théorème de Pythagore. Des problèmes à deux triangles et deux D.S. blancs.",
    parties: ["Cours", "1. Repérer", "2. Comparer", "3. Démontrer", "4. Problèmes", "5. D.S. blanc"],
    url: "apps/pythagore-2.html"
  },
  {
    numero: 8,
    titre: "Calcul littéral",
    niveau: "4e",
    theme: "Nombres et calculs",
    description: "Calculer la valeur d’une expression, écrire une expression, réduire, développer, factoriser et prouver avec un programme de calcul. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Calculer", "2. Écrire", "3. Réduire", "4. Développer", "5. Factoriser", "6. Prouver", "7. D.S. blanc"],
    url: "apps/calcul-litteral-4e.html"
  },
  {
    numero: 9,
    titre: "Pourcentages",
    niveau: "4e",
    theme: "Nombres et calculs",
    description: "Comprendre un pourcentage, calculer un pourcentage d’une quantité, retrouver un pourcentage ou un total, augmenter ou réduire un prix. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Comprendre", "2. Appliquer", "3. Retrouver", "4. Augmenter, réduire", "5. Problèmes", "6. D.S. blanc"],
    url: "apps/pourcentages.html"
  },
  {
    numero: 10,
    titre: "Fractions (2)",
    niveau: "4e",
    theme: "Nombres et calculs",
    description: "Multiplier et diviser des fractions, prendre une fraction d’une quantité, trouver un inverse, respecter les priorités et résoudre des problèmes. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Multiplier", "2. Prendre une fraction", "3. Inverse", "4. Diviser", "5. Priorités", "6. Problèmes", "7. D.S. blanc"],
    url: "apps/fractions-2.html"
  },
  {
    numero: 11,
    titre: "Théorème de Thalès",
    niveau: "4e",
    theme: "Géométrie",
    description: "Écrire l’égalité des rapports, calculer une longueur, prouver que des droites sont parallèles ou non, et résoudre des problèmes. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Repérer", "2. Calculer", "3. Avec un morceau", "4. Comparer", "5. Parallèles ?", "6. Problèmes", "7. D.S. blanc"],
    url: "apps/thales-4e.html"
  },
  {
    numero: 12,
    titre: "Équations",
    niveau: "4e",
    theme: "Nombres et calculs",
    description: "Tester une solution, résoudre une équation, avec x dans un membre ou dans les deux, et résoudre des problèmes. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Tester", "2. Règles", "3. Résoudre", "4. Deux membres", "5. Mettre en équation", "6. Problèmes", "7. D.S. blanc"],
    url: "apps/equations-4e.html"
  },
  {
    numero: 13,
    titre: "Médiane",
    niveau: "4e",
    theme: "Organisation et gestion de données",
    description: "Lire une série de données, calculer une moyenne, trouver une médiane et expliquer ce qu’elle veut dire. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Lire une série", "2. Moyenne", "3. Médiane", "4. Avec des effectifs", "5. Interpréter", "6. D.S. blanc"],
    url: "apps/mediane.html"
  },
  {
    numero: 14,
    titre: "Puissances",
    niveau: "4e",
    theme: "Nombres et calculs",
    description: "Calculer une puissance, utiliser les puissances de 10, donner une notation scientifique, comparer des nombres très grands ou très petits et résoudre des problèmes. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Puissances", "2. Puissances de 10", "3. Décaler la virgule", "4. Notation scientifique", "5. Comparer", "6. Unités et problèmes", "7. D.S. blanc"],
    url: "apps/puissances-4e.html"
  },
  {
    numero: 15,
    titre: "Vitesse et débit",
    niveau: "4e",
    theme: "Nombres et calculs",
    description: "Calculer avec des durées, calculer une vitesse moyenne, une distance ou une durée, utiliser un débit, changer d’unité et résoudre des problèmes. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Durées", "2. Vitesse", "3. Distance et durée", "4. Débit", "5. Changer d’unité", "6. Problèmes", "7. D.S. blanc"],
    url: "apps/vitesse-debit.html"
  },
  {
    numero: 16,
    titre: "Probabilités",
    niveau: "4e",
    theme: "Organisation et gestion de données",
    description: "Trouver les issues d’une expérience aléatoire, calculer une probabilité, l’écrire sous plusieurs formes, comparer deux probabilités, utiliser l’événement contraire et résoudre des problèmes. Le chapitre se termine par deux D.S. blancs.",
    parties: ["Cours", "1. Vocabulaire", "2. Calculer", "3. Écrire et comparer", "4. Événement contraire", "5. Problèmes", "6. D.S. blanc"],
    url: "apps/probabilites-4e.html"
  },
  {
    titre: "Révisions des épreuves communes n° 1",
    titreCourt: "Révisions n° 1",
    ajout: "2026-12-01",
    niveau: "3e",
    section: "revisions",
    theme: "Révisions",
    description: "Trois séances de révision, avec la correction et l’explication de chaque question. La première porte sur les automatismes et les statistiques, la deuxième sur l’arithmétique, les fonctions et Scratch, et la troisième sur un problème de géométrie avec Pythagore, une aire et une échelle.",
    parties: ["Séance 1", "Séance 2", "Séance 3"],
    url: "apps/revisions-epreuves-communes-1.html",
    liens: [
      { texte: "Fiche à imprimer (PDF)", url: "revisions-3e/revisions-epreuves-communes-1.pdf" }
    ]
  },
  {
    titre: "Sujets de brevet",
    titreCourt: "Tous les sujets de 2026 et les sujets de référence 2027",
    resume: "Douze sujets, à choisir dans un menu, avec la correction étape par étape.",
    ajout: "2026-12-23",
    niveau: "3e",
    section: "brevets",
    theme: "Brevet",
    description: "Les dix sujets du brevet 2026 et les deux sujets de référence pour 2027, dans une seule page. Choisis ton sujet, cherche sur ta feuille, puis vérifie tes réponses. La correction s’ouvre étape par étape et se range dans une copie de brevet que tu peux imprimer.",
    parties: ["Partie 1 · Automatismes", "Exercices", "Ma copie"],
    url: "apps/brevets-2026.html"
  },
  {
    titre: "Devoir commun de mathématiques 2025-2026",
    titreCourt: "Devoir commun de 4e · 2025-2026",
    niveau: ["4e", "3e"],
    theme: "Devoir commun de 4e",
    section: "devoirs",
    sectionParNiveau: { "3e": "revisions" },
    description: "Le sujet compte 3 pages et 8 exercices. Il dure 1 h 30 et il est noté sur 50 points.",
    descriptionParNiveau: {
      "3e": "Ce devoir commun a été donné en 4e. Il te permet de revoir les notions de 4e avant les épreuves communes. Le sujet compte 3 pages et 8 exercices, il dure 1 h 30 et il est noté sur 50 points."
    },
    liens: [
      { texte: "Sujet (PDF)", url: "devoirs-communs-4e/devoir-commun-4e-2025-2026.pdf" },
      { texte: "Corrigé (PDF)", url: "devoirs-communs-4e/corrige-devoir-commun-4e-2025-2026.pdf" }
    ]
  },
  {
    titre: "Devoir commun de mathématiques 2024-2025",
    titreCourt: "Devoir commun de 4e · 2024-2025",
    niveau: ["4e", "3e"],
    theme: "Devoir commun de 4e",
    section: "devoirs",
    sectionParNiveau: { "3e": "revisions" },
    description: "Le sujet compte 6 pages et 5 exercices. Il dure 1 h 30 et il est noté sur 50 points.",
    descriptionParNiveau: {
      "3e": "Ce devoir commun a été donné en 4e. Il te permet de revoir les notions de 4e avant les épreuves communes. Le sujet compte 6 pages et 5 exercices, il dure 1 h 30 et il est noté sur 50 points."
    },
    liens: [
      { texte: "Sujet (PDF)", url: "devoirs-communs-4e/devoir-commun-4e-2024-2025.pdf" },
      { texte: "Corrigé (PDF)", url: "devoirs-communs-4e/corrige-devoir-commun-4e-2024-2025.pdf" }
    ]
  }
];
