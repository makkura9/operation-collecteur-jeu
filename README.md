# Opération Collecteur — édition « jeu »

Site pédagogique fictif pour apprendre la sécurité informatique **par l’enquête**.
Chaque élève, en solo, mène six dossiers pour démasquer un escroc (« le Collecteur »)
et, chemin faisant, découvre les bons réflexes : traces publiques, hameçonnage, mots de
passe, chiffrement, réseaux et arnaques.

Cette version reprend tout le contenu et le scénario de la première (mêmes personnages,
mêmes données, mêmes codes), mais avec une **refonte graphique et ludique** dans l’esprit du
site « Requête Express » : une carte de progression animée, la sonde **Iris** qui guide
l’élève, des mini-jeux, un score « du premier coup », des étoiles, des tampons, et une
synthèse et un certificat à imprimer.

> Environnement pédagogique fictif — toute ressemblance avec des personnes ou des services
> réels serait fortuite. Aucune donnée n’est collectée : pas de serveur, pas de formulaire
> envoyé, pas de traceur. Seul le navigateur mémorise la progression, sur l’ordinateur utilisé.

## Les six dossiers

| Dossier | Notion | Ce que fait l’élève |
|---|---|---|
| 1 · Ce que Robin montre au monde | Traces publiques (OSINT) | Explore **Partello**, remplit une **fiche cible** (10 champs, sans indice) |
| 2 · La boîte de Robin | Hameçonnage, lire un domaine | **Scanner d’adresses**, tri des **25 messages**, clic fatal dans l’historique |
| 3 · Le maillon le plus faible | Fuite, mots de passe | Machine à **empreintes**, **craquage** de la fuite, dictionnaire sur mesure, banc d’essai |
| 4 · Les brouillons du Collecteur | Chiffrement | **Base64**, **roue de César** (puzzle de classe), **Vigenère**, analyseur de fréquences |
| 5 · Reconstitution à la gare | Interception, HTTPS | Jeu réseau en **5 niveaux + bonus** (conçu pour grand écran) |
| 6 · Sauver le voyage | La chaîne de sécurité | **Frise**, failles & parades, dénouement, 5 réflexes, **quiz** final, **certificat** |

Chaque dossier s’ouvre avec un **code d’entrée** remis par l’enseignant, et se clôt avec un
**code de sortie** que l’élève trouve en menant l’enquête.

**Progression pas à pas** : dans un dossier, une étape ne s’ouvre que lorsque la précédente est
terminée (les étapes déjà faites restent consultables). Le code de sortie — et, au dossier 6, le
quiz — n’est accepté qu’une fois toutes les pièces du dossier menées : impossible de sauter
directement à la fin. Quelques étapes « outil » demandent une vraie réussite pour avancer : la
bonne ligne de la roue de César, le message de Vigenère déchiffré, tous les signaux d’alerte
repérés au dénouement. Ces codes sont **inchangés**
par rapport à la première version (`data/codes.json` n’a pas été modifié) : les codes que vous
utilisiez déjà fonctionnent toujours. Le **code maître** ouvre tous les dossiers **et toutes les étapes** pour
l’onglet courant (projection en classe, ou poste dont le navigateur ne mémorise rien).

## En classe

- **Faire venir les élèves** : sur l’accueil, « Afficher le QR code du site » projette un grand
  QR code.
- **Nom de code** : chaque élève saisit un nom de code (il apparaît sur la synthèse) ; le
  certificat porte son prénom.
- **Son** : les sons de l’interface (clics, fenêtres, bonnes et mauvaises réponses, tampons,
  fanfares) sont **actifs par défaut**. Le bouton haut-parleur, présent en haut de chaque écran,
  les coupe ; le choix est mémorisé sur l’ordinateur. Des écouteurs sont conseillés.
- **Dossier 5, niveau 3** : le temps de lecture des enveloppes est multiplié par 1,5, puis
  augmenté de 50 % à chaque nouvelle tentative. Une case « sans chronomètre » reste disponible.
- **Progression** : enregistrée dans le navigateur de l’ordinateur (`localStorage`). Le bouton
  « Nouvel élève » (au QG) l’efface. Si le navigateur refuse de mémoriser (navigation privée),
  le site fonctionne quand même, mais le code d’entrée est redemandé et les tampons ne sont pas
  conservés.
- **Un ordinateur partagé par plusieurs élèves successifs dans la journée ?** Mettez
  `"ouverture_par_onglet": true` dans `data/config.json` : le code d’entrée est alors redemandé
  dans chaque nouvel onglet.
- **Synthèse & certificat** : imprimables depuis le bilan et la fin du dossier 6. Sur téléphone,
  la fenêtre d’impression permet d’« enregistrer au format PDF ».

> **À savoir** : l’enregistrement audio du briefing du dossier 4 dit encore « chaque binôme
> déchiffrant un fragment » (le texte affiché sous le lecteur, lui, a été corrigé). Il suffit de
> préciser à l’oral que chacun déchiffre son propre fragment.

## Mettre le site en ligne (GitHub Pages)

1. Fusionner la branche de travail dans `main`.
2. Sur GitHub : **Settings → Pages → Build and deployment**, **Source : Deploy from a branch**,
   **Branch : `main`**, dossier **`/ (root)`**, **Save**.
3. Après une à deux minutes, le site est disponible à son adresse `…github.io/<dépôt>/`.

Le lien et le QR code affichés dans le site reprennent automatiquement l’adresse à laquelle il
est consulté.

## Tester en local

Ouvrir `index.html` suffit pour la plupart des pages, mais **le calcul des empreintes (codes,
fuite) exige un contexte sécurisé** : servez le dossier par HTTP plutôt qu’en double-cliquant.

```bash
python3 -m http.server 8000
```

puis ouvrir <http://localhost:8000>.

## Modifier le contenu

- **Le scénario et les données** (profils Partello, 25 messages, journaux, fuite, messages
  chiffrés, carte du réseau, synthèse…) sont dans **`data/*.json`** — identiques à la première
  version.
- **Le déroulé du jeu** (les étapes de chaque dossier, les notions du mémo, les textes d’Iris)
  est dans **`js/contenu.js`**.
- **Les réponses que les élèves doivent trouver eux-mêmes** (fiche cible, etc.) ne sont jamais
  écrites en clair : seules leurs **empreintes de contrôle** le sont. Pour les recalculer après
  une modification : `node outils/empreintes.mjs`.

## Support de cours (à imprimer)

Le jeu reste sur le site ; le **mémo de l’analyste** est la trace écrite. Il résume les
20 notions de la séquence sur **une feuille A4 recto-verso**, aux couleurs du site (mêmes
polices, couleurs des dossiers, Iris).

| Fichier | Pour qui |
| --- | --- |
| [`cours/synthese-a-completer.pdf`](cours/synthese-a-completer.pdf) | **Élèves** : 63 mots clés à compléter au fil des dossiers |
| [`cours/synthese.pdf`](cours/synthese.pdf) | Corrigé, élèves absents, révisions avant l’évaluation |

Contenu : l’affaire et la chaîne des six maillons ; une carte par dossier (définitions, schémas,
bon réflexe) ; le tableau des failles et parades (avec une case « Je le fais ») ; ce que dit la
loi (art. 305<sup>bis</sup> et 143<sup>bis</sup> CP) ; que faire si l’on est victime ; un carnet de
notes et un bilan (étoiles du site, rang, notions signalées « à revoir »).

Le document ne donne aucun code de sortie et ne raconte pas la fin de l’enquête. Dans la version
élève, la colonne « parade » du tableau est à compléter : la feuille ne donne donc pas les
réponses de l’activité « Failles et parades » du dossier 6. On peut la distribuer dès la première
séance. Elle s’imprime aussi en noir et blanc.

**Modifier le texte** : tout est dans `cours/synthese.tex` (LuaLaTeX). Un mot écrit
`\trou{…}` est surligné dans le corrigé et remplacé par une ligne dans la version élève. Après
modification, `cours/compiler.sh` régénère les deux PDF ; vérifiez qu’ils tiennent toujours sur
deux pages. Paquets Debian/Ubuntu nécessaires : `texlive-luatex`, `texlive-latex-extra`,
`texlive-pictures`, `texlive-lang-french`. Sur Overleaf, choisissez le compilateur LuaLaTeX et
importez le dossier `cours/` (avec `polices/`).

## Organisation des fichiers

```
index.html            page unique + bibliothèque d’icônes SVG
css/base.css          variables, composants, effets
css/ecrans.css        accueil, carte du QG, dossier, bilan, verrou
css/jeux.css          moteur d’étape et mini-jeux (qcm, tri, paires…)
css/apps.css          Partello, fiche cible, messagerie, outils mots de passe/crypto
css/reseau.css        jeu réseau du dossier 5
css/enquetes.css      pièces du dossier 6 (frise, parades, quiz, certificat)
css/print.css         synthèse (A4) et certificat imprimables
js/main.js            chargement, routeur, navigation entre écrans
js/contenu.js         CONTENU : notions, dossiers et étapes
js/noyau/             outils, état local, codes (SHA-256), données, effets, UI
js/jeu/               parcours animé, moteur d’étape, mini-jeux, score, verrou, code de sortie
js/ecrans/            accueil, QG, dossier, bilan
js/apps/              les pièces d’enquête de chaque dossier
data/                 CONTENU pédagogique (JSON) — repris tel quel de la 1re version
assets/fonts|img|audio  polices, illustrations et briefings (hébergés avec le site)
vendor/qrcode.js      générateur de QR code (hors ligne)
outils/empreintes.mjs recalcule les empreintes de contrôle
cours/                support de cours LaTeX (source, PDF, polices du site en TTF)
```

Le site est en HTML, CSS et JavaScript simples : **pas d’installation, pas d’étape de
compilation, aucune ressource chargée depuis un service externe.**

## Crédits

- Polices : Bricolage Grotesque, Lexend et DM Mono, sous licence SIL Open Font License 1.1
  (textes dans `assets/fonts/` ; versions TTF statiques pour LaTeX dans `cours/polices/`,
  générées par `cours/polices/generer-polices.py`).
- QR code : [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) de Kazuhiko
  Arase, licence MIT.
- Empreintes SHA-256 : implémentation JavaScript intégrée (aucune dépendance).
