// CONTENU PÉDAGOGIQUE propre à cette version « jeu » du site.
//
// Les fichiers du dossier data/ (profils, messages, journaux, fuite, messages chiffrés, carte du
// réseau, synthèse) sont repris de la première version. Ce fichier ajoute ce qui structure
// l'enquête côté jeu : pour chaque dossier, ses étapes (une suite de mini-jeux), les notions du
// mémo et le débriefing d'Iris. Les étapes pointent vers les données par des identifiants.
//
// Une réponse que l'élève doit trouver seul (date déduite, clé, lieu…) n'est jamais écrite ici :
// seule son empreinte de contrôle l'est (voir js/noyau/codes.js et outils/empreintes.mjs).

export const SITE = {
  titre: "Opération Collecteur",
  organisme: "Cellule ARGOS",
  classe: "Classe 2M7",
  ecole: "Gymnase de Montrive",
};

/** Rangs d'analyste selon le nombre d'étoiles (sur 18 : 3 par dossier). */
export const RANGS = [
  { min: 0, t: "Analyste stagiaire" },
  { min: 6, t: "Analyste de terrain" },
  { min: 11, t: "Analyste confirmé·e" },
  { min: 16, t: "Analyste d’élite ARGOS" },
];

/** Le mémo : une entrée par notion clé. Rassemblé sur la synthèse imprimable et le certificat. */
export const NOTIONS = {
  osint: {
    t: "Traces publiques (OSINT)",
    d: "Tout ce qui est <b>public</b> peut être rassemblé et recoupé par un inconnu : photos, légendes, lieux, dates, centres d’intérêt. On appelle cela l’<b>OSINT</b> (renseignement en sources ouvertes).",
  },
  empreinteNum: {
    t: "Empreinte numérique",
    d: "L’ensemble des informations qu’une personne <b>laisse</b> sur elle en ligne. On la maîtrise en réglant ses comptes sur <b>privé</b> et en réfléchissant avant de publier.",
  },
  metadonnees: {
    t: "Métadonnées d’une photo",
    d: "Une photo contient souvent, dans son fichier, la <b>date</b>, l’<b>appareil</b> et parfois le <b>lieu</b> (GPS) de la prise de vue. On peut les retirer avant de partager.",
  },
  phishing: {
    t: "Hameçonnage (phishing)",
    d: "Un faux message qui imite un organisme de confiance pour vous faire <b>saisir vos identifiants</b> sur une fausse page. Il joue souvent sur l’<b>urgence</b> ou la <b>peur</b>.",
  },
  domaine: {
    t: "Lire un nom de domaine",
    d: "Le domaine se lit <b>juste avant le premier «&nbsp;/&nbsp;»</b> : ce sont les deux derniers blocs du nom d’hôte. <b>horizons-jeunesse.ch</b> et <b>horizons-jeunesse.co</b> sont deux sites différents.",
  },
  arnaque: {
    t: "Arnaque",
    d: "Une demande d’<b>argent</b> ou une promesse de <b>gain</b> (cartes cadeau, remboursement, concours, « job facile »), sans forcément de fausse page de connexion.",
  },
  survol: {
    t: "Vérifier un lien",
    d: "Avant de cliquer, on <b>survole</b> le lien (ou on reste appuyé) pour voir sa <b>vraie adresse</b>. Mieux encore&nbsp;: aller sur le site en tapant soi-même son adresse.",
  },
  hachage: {
    t: "Hachage (empreinte)",
    d: "Une <b>empreinte</b> (SHA-256) se calcule dans un seul sens&nbsp;: on ne la «&nbsp;déchiffre&nbsp;» pas. Mais si un mot de passe est prévisible, on retrouve l’empreinte en <b>essayant des candidats</b>.",
  },
  fuite: {
    t: "Fuite de données",
    d: "Quand un site est piraté, les comptes <b>fuient</b>. Un mot de passe <b>réutilisé</b> partout ouvre alors toutes les portes&nbsp;: un mot de passe <b>différent</b> par site limite les dégâts.",
  },
  motDePasse: {
    t: "Mot de passe solide",
    d: "Mieux vaut une <b>phrase de passe</b> de plusieurs mots tirés au hasard, <b>longue</b> et unique, qu’un mot court «&nbsp;compliqué&nbsp;». Un <b>gestionnaire</b> les retient à votre place.",
  },
  double: {
    t: "Double authentification",
    d: "Une <b>deuxième preuve</b> en plus du mot de passe (un code sur le téléphone). Même volé, le mot de passe seul ne suffit alors plus.",
  },
  encodage: {
    t: "Encodage ≠ chiffrement ≠ hachage",
    d: "<b>Encoder</b> (Base64), c’est changer d’écriture sans secret&nbsp;: tout le monde peut décoder. <b>Chiffrer</b> demande une <b>clé</b>. <b>Hacher</b> est à sens unique.",
  },
  cesar: {
    t: "Chiffre de César",
    d: "Chaque lettre est <b>décalée</b> d’un même nombre de rangs. Il n’y a que 25 décalages&nbsp;: on les essaie tous (<b>force brute</b>).",
  },
  vigenere: {
    t: "Chiffre de Vigenère",
    d: "Un <b>mot-clé</b> répété décale les lettres différemment&nbsp;: il résiste mieux que César. Sans la clé, il faut l’analyse des fréquences… ou la chance.",
  },
  interception: {
    t: "Interception (au milieu)",
    d: "Sur un réseau, tout passe par le point d’accès. Un intermédiaire bien placé peut <b>voir</b>, voire <b>modifier</b>, ce qui circule en clair.",
  },
  fauxWifi: {
    t: "Faux point d’accès",
    d: "Un Wi-Fi piège qui <b>copie le nom</b> d’un réseau connu. Avec la connexion automatique, le téléphone s’y relie seul. Parade&nbsp;: données mobiles, oublier les réseaux publics.",
  },
  https: {
    t: "HTTP, HTTPS et le cadenas",
    d: "En <b>HTTPS</b>, le contenu est <b>chiffré</b> et toute modification en route est détectée&nbsp;; en <b>HTTP</b>, tout est lisible et modifiable. Le <b>cadenas protège le trajet, pas la destination</b>&nbsp;: vérifiez le domaine.",
  },
  chaine: {
    t: "La chaîne de sécurité",
    d: "Une attaque est une <b>chaîne</b>&nbsp;: chaque faille prépare la suivante. C’est le <b>maillon le plus faible</b> qui compte&nbsp;; casser un seul maillon l’aurait arrêtée.",
  },
  mule: {
    t: "Mule financière",
    d: "Prêter son compte pour faire <b>transiter</b> de l’argent d’origine criminelle, contre une commission, peut constituer du <b>blanchiment</b> (art. 305bis CP). «&nbsp;Je ne savais pas&nbsp;» ne suffit pas toujours.",
  },
  reflexe: {
    t: "Réagir vite",
    d: "Victime&nbsp;? <b>Prévenez votre banque</b> au plus tôt, changez vos mots de passe, portez plainte, signalez à l’OFCS et parlez-en à un adulte de confiance.",
  },
};

/* ========================================================================
   LES SIX DOSSIERS ET LEURS ÉTAPES
   ------------------------------------------------------------------------
   Chaque dossier = un briefing (audio de Keller) + une suite d'ÉTAPES.
   Une étape a un `type` :
     app     une pièce d'enquête interactive (Partello, messagerie, outils…)
     qcm     une seule bonne réponse
     pick    trouver toutes les bonnes réponses
     sort    classer des cartes dans 2 ou 3 colonnes
     match   relier des paires
     order   remettre des étapes dans l'ordre
     sortie  le code de sortie (clôt le dossier, sauf dossier 6)
   `notion` (clé de NOTIONS) : la notion ajoutée au mémo, signalée « à revoir »
   en cas d'erreur. `pepite` : une phrase d'Iris glissée après une étape réussie.
   ======================================================================== */

export const DOSSIERS = [
  /* ============================ DOSSIER 1 ============================ */
  {
    n: 1, id: "osint", couleur: "#6C9BFF", teinte: "#E3ECFF", icone: "oeil",
    titre: "Ce que Robin montre au monde",
    lieu: "Profils publics", mot: "OSINT",
    accroche: "Que peut apprendre un inconnu sur Robin, rien qu’en regardant ce qu’il publie ?",
    bandeau: "seances/entete-1.jpg",
    audio: "briefing-1.mp3",
    memo: ["osint", "empreinteNum", "metadonnees"],
    iris: "Première mission : pensez comme l’escroc. Ouvrez Partello et rassemblez tout ce qu’un inconnu pourrait apprendre sur Robin.",
    etapes: [
      {
        id: "partello", type: "app", app: "partello", notion: "osint",
        titre: "Enquête sur Partello",
        consigne: "Explorez les profils de <em>Robin</em>, de <em>Léa</em> et de la <em>classe</em>, puis complétez votre fiche cible (10 champs).",
        pepite: "Dix champs remplis uniquement avec des infos publiques : c’est exactement la fiche que le Collecteur a dressée.",
      },
      {
        id: "osint-def", type: "qcm", titre: "Le mot juste", notion: "osint",
        q: "Vous venez de rassembler des infos <em>publiques</em> et de les recouper. Comment appelle-t-on cette méthode ?",
        options: [
          { t: "L’OSINT : le renseignement en sources ouvertes", ok: true },
          { t: "Le piratage du compte de Robin", ok: false, fb: "Rien n’a été piraté : tout était public, visible par n’importe qui." },
          { t: "Le phishing", ok: false, fb: "Le phishing, c’est le faux message piégé : ce sera le dossier 2." },
          { t: "Le chiffrement", ok: false, fb: "Le chiffrement protège un message : ce sera le dossier 4." },
        ],
        fb: "OSINT : rassembler des informations librement accessibles. Aucune effraction, et c’est redoutable.",
      },
      {
        id: "utile-escroc", type: "pick", titre: "Ce qui intéresse un escroc", notion: "osint",
        q: "Dans ce que Robin publie, qu’est-ce qui <em>intéresse un escroc</em> ? Trouvez les 4.",
        options: [
          { t: "Il est le trésorier du voyage de classe", ok: true, fb: "La story « Trésorier officiel » désigne la bonne cible : c’est lui qui gère l’argent." },
          { t: "Le nom de son chat, Pixel, et l’année de son adoption", ok: true, fb: "Un détail anodin… mais souvent recyclé en mot de passe (vous le verrez au dossier 3)." },
          { t: "Son ancien pseudo de jeu, RobinPxl", ok: true, fb: "Un pseudo relie un compte de jeu à Robin : utile si ce jeu a un jour fuité." },
          { t: "Le nom de l’agence du voyage, Horizons Jeunesse", ok: true, fb: "Savoir à qui Robin doit payer permet d’imiter l’agence de façon crédible." },
          { t: "Sa couleur préférée", ok: false, fb: "Jolie information, mais sans valeur pour une attaque." },
          { t: "Son plat préféré à la cafétéria", ok: false, fb: "Anecdotique : cela n’ouvre aucune porte." },
        ],
        fb: "Rôle, animal, pseudo, fournisseur : des détails publics et anodins qui, mis bout à bout, dessinent une cible.",
      },
      {
        id: "metadonnees", type: "qcm", titre: "Ce que cache une photo", notion: "metadonnees",
        q: "Dans les « infos de la photo » du balcon de Robin, vous avez vu une <em>position GPS</em>. D’où vient-elle ?",
        options: [
          { t: "L’appareil l’a enregistrée dans le fichier de la photo, au moment de la prise", ok: true },
          { t: "Robin l’a tapée à la main en publiant", ok: false, fb: "Non : il ne s’en est probablement même pas rendu compte." },
          { t: "Partello la devine à partir du décor", ok: false, fb: "Non : elle est inscrite dans le fichier par l’appareil (métadonnées)." },
          { t: "C’est une invention de la Cellule ARGOS", ok: false, fb: "Non : ces données existent vraiment dans les fichiers photo." },
        ],
        fb: "Les métadonnées (date, appareil, lieu) voyagent avec la photo. On peut les retirer avant de partager.",
      },
      {
        id: "sortie", type: "sortie",
        consigne: "Le code de sortie est le <em>nom de l’agence de voyage</em>.",
      },
    ],
  },

  /* ============================ DOSSIER 2 ============================ */
  {
    n: 2, id: "phishing", couleur: "#2ED3A6", teinte: "#D9F8EE", icone: "hook",
    titre: "La boîte de Robin",
    lieu: "Messagerie", mot: "Phishing",
    accroche: "Vingt-cinq messages, des vrais et des pièges : lequel a coûté cher à Robin ?",
    bandeau: "seances/entete-2.jpg",
    audio: "briefing-2.mp3",
    memo: ["phishing", "domaine", "arnaque", "survol"],
    iris: "On passe à l’attaque. Triez les 25 messages de Robin : légitime, phishing ou arnaque ? Survolez les liens pour voir leur vraie adresse.",
    etapes: [
      {
        id: "domaine-ecole", type: "app", app: "scanner", notion: "domaine",
        titre: "Lire un nom de domaine",
        consigne: "Avant de plonger dans la boîte, entraînez-vous : dans chaque adresse, trouvez le <em>vrai domaine</em>.",
        pepite: "Le domaine se lit juste avant le premier « / ». Gardez l’œil : les pièges jouent tous là-dessus.",
      },
      {
        id: "tri", type: "app", app: "messagerie", notion: "phishing",
        titre: "Le tri des 25 messages",
        consigne: "Ouvrez chaque message, <em>survolez les liens</em>, puis rangez-le : légitime, phishing ou arnaque, avec l’indice qui justifie votre choix.",
        pepite: "Un message peut sembler suspect et être vrai (le mail « URGENT » de M. Favre)… et l’inverse est encore plus dangereux.",
      },
      {
        id: "faux-vrai", type: "qcm", titre: "Suspect, mais vrai", notion: "phishing",
        q: "Le mail de M. Favre intitulé « URGENT : autorisation parentale » a l’air alarmant. Pourtant il est <em>légitime</em>. Pourquoi ?",
        options: [
          { t: "Son adresse est bien celle du gymnase, sans lien ni demande sensible", ok: true },
          { t: "Parce qu’un vrai message ne dit jamais « URGENT »", ok: false, fb: "Faux : un vrai message peut être pressant. C’est l’adresse et la demande qui comptent." },
          { t: "Parce qu’il n’a pas de fautes d’orthographe", ok: false, fb: "Les pièges aussi peuvent être bien écrits : ce n’est pas un critère fiable." },
          { t: "Parce qu’il est arrivé le matin", ok: false, fb: "L’heure ne prouve rien." },
        ],
        fb: "On ne juge pas un message à son ton, mais à l’adresse de l’expéditeur, au lien réel et à ce qu’il demande.",
      },
      {
        id: "clic", type: "app", app: "historique", notion: "survol",
        titre: "Le clic fatal",
        consigne: "Dans l’historique de navigation de Robin, retrouvez le clic du <em>17 février à 21 h 06</em> : vers quel site mène-t-il ?",
        pepite: "Une seule ligne de l’historique sort du lot : son domaine n’est pas le bon.",
      },
      {
        id: "sortie", type: "sortie",
        consigne: "Le code de sortie est le <em>nom de domaine frauduleux</em> sur lequel Robin a cliqué (l’adresse du site, sans « https:// »).",
      },
    ],
  },

  /* ============================ DOSSIER 3 ============================ */
  {
    n: 3, id: "motsdepasse", couleur: "#FFA940", teinte: "#FFEBD1", icone: "key",
    titre: "Le maillon le plus faible",
    lieu: "Mots de passe", mot: "Fuite",
    accroche: "Robin a tapé un faux mot de passe. Alors comment le Collecteur est-il entré ?",
    bandeau: "seances/entete-3.jpg",
    audio: "briefing-3.mp3",
    memo: ["hachage", "fuite", "motDePasse", "double"],
    iris: "Mystère : Robin a donné un faux mot de passe au piège. Pourtant, quelqu’un est entré dans sa messagerie la nuit suivante. Remontons la piste.",
    etapes: [
      {
        id: "kit", type: "app", app: "kit", notion: "phishing",
        titre: "Le journal du kit de phishing",
        consigne: "La police a saisi le serveur du Collecteur. Lisez ce que Robin a <em>réellement</em> tapé sur la fausse page.",
        pepite: "« azerty123 » : un faux mot de passe tapé par méfiance. Robin disait vrai. Alors, par où est passé le Collecteur ?",
      },
      {
        id: "hachage", type: "app", app: "empreintes", notion: "hachage",
        titre: "La machine à empreintes",
        consigne: "Avant d’ouvrir la fuite, comprenez ce qu’est une <em>empreinte</em>. Tapez un mot, observez son empreinte, et répondez à Iris.",
        pepite: "Changez une seule lettre : l’empreinte change du tout au tout. Et impossible de revenir en arrière : c’est à sens unique.",
      },
      {
        id: "craquage", type: "app", app: "craquage", notion: "fuite",
        titre: "La fuite ArenaZone",
        consigne: "Le forum de jeu de Robin a fuité en 2023. Lancez l’attaque par <em>dictionnaire</em> : combien de comptes tombent ? Puis fabriquez un dictionnaire sur mesure pour viser Robin.",
        pepite: "Le mot de passe du jeu de Robin et celui de sa messagerie étaient les mêmes. Une seule fuite, et toutes les portes s’ouvrent.",
      },
      {
        id: "banc", type: "app", app: "banc", notion: "motDePasse",
        titre: "Le banc d’essai",
        consigne: "Comparez le temps qu’il faudrait pour deviner différents mots de passe. Trouvez le plus solide.",
        pepite: "Cinq mots tirés au hasard battent n’importe quel « M0t2P4ss£ » court. La longueur gagne.",
      },
      {
        id: "journal", type: "app", app: "journal", notion: "double",
        titre: "Le journal de connexion",
        consigne: "Observez les connexions au compte de Robin. Que s’est-il passé dans la nuit du 17 au 18 février ?",
        pepite: "Une connexion en pleine nuit, depuis un appareil inconnu. Le mot de passe a suffi : il manquait une seconde preuve.",
      },
      {
        id: "double-q", type: "qcm", titre: "La seconde preuve", notion: "double",
        q: "Le Collecteur avait le mot de passe. Qu’est-ce qui l’aurait <em>encore</em> arrêté ?",
        options: [
          { t: "La double authentification : un code en plus, sur le téléphone de Robin", ok: true },
          { t: "Un antivirus à jour", ok: false, fb: "Utile ailleurs, mais ici rien n’est installé sur l’appareil : l’attaque se joue sur le compte." },
          { t: "Effacer son historique chaque soir", ok: false, fb: "Cela n’empêche personne de se connecter avec le bon mot de passe." },
          { t: "Un mot de passe deux fois plus long, mais réutilisé partout", ok: false, fb: "Plus long ne sert à rien s’il a déjà fuité ailleurs." },
        ],
        fb: "Avec la double authentification, le mot de passe seul ne suffit plus : il faut la deuxième preuve, que le Collecteur n’avait pas.",
      },
      {
        id: "sortie", type: "sortie",
        consigne: "Le code de sortie est le <em>mot de passe de Robin</em>, celui qu’a révélé votre dictionnaire personnalisé.",
      },
    ],
  },

  /* ============================ DOSSIER 4 ============================ */
  {
    n: 4, id: "chiffrement", couleur: "#B197FF", teinte: "#ECE5FF", icone: "key",
    titre: "Les brouillons du Collecteur",
    lieu: "Messages cachés", mot: "Chiffrement",
    accroche: "Des messages que Robin n’a jamais écrits dorment dans ses brouillons.",
    bandeau: "seances/entete-4.jpg",
    audio: "briefing-4.mp3",
    memo: ["encodage", "cesar", "vigenere"],
    iris: "Le Collecteur se sert des brouillons de Robin comme d’une boîte aux lettres secrète. Trois messages à déchiffrer. Au travail.",
    etapes: [
      {
        id: "brouillons", type: "app", app: "brouillons", notion: "encodage",
        titre: "Le dossier Brouillons",
        consigne: "Ouvrez les brouillons du Collecteur. Rien n’est envoyé : tout dort là, brouillé. À vous de lire.",
        pepite: "Trois messages, trois techniques de plus en plus solides. On commence par la plus simple.",
      },
      {
        id: "base64", type: "app", app: "base64", notion: "encodage",
        titre: "Décodeur Base64",
        consigne: "Le premier message est <em>encodé</em> en Base64. Décodez-le : aucune clé n’est nécessaire.",
        pepite: "Base64 n’est pas un chiffrement : c’est juste une autre écriture. N’importe qui peut la lire.",
      },
      {
        id: "encodage-q", type: "qcm", titre: "Encoder n’est pas chiffrer", notion: "encodage",
        q: "Base64, c’est donc…",
        options: [
          { t: "Un encodage : on change d’écriture, sans secret ni clé", ok: true },
          { t: "Un chiffrement très solide : sans la clé, illisible", ok: false, fb: "Non : aucun secret, aucune clé. C’est pourquoi vous l’avez lu en un clic." },
          { t: "Un hachage à sens unique", ok: false, fb: "Non : un hachage ne se « re-décode » pas. Le Base64, si." },
          { t: "Un virus caché dans le texte", ok: false, fb: "Non : c’est juste une façon d’écrire des données." },
        ],
        fb: "Encoder ≠ chiffrer ≠ hacher. Le Collecteur l’a compris : ses messages suivants sont, eux, vraiment chiffrés.",
      },
      {
        id: "cesar", type: "app", app: "cesar", notion: "cesar",
        titre: "La roue de César",
        consigne: "Le deuxième message est en 12 fragments, chiffrés par <em>décalage</em>. Déchiffrez le vôtre (avec votre numéro), puis la classe remet les fragments dans l’ordre.",
        pepite: "25 décalages possibles, pas un de plus : on les essaie tous jusqu’à lire du français. C’est la force brute.",
      },
      {
        id: "vigenere", type: "app", app: "vigenere", notion: "vigenere",
        titre: "Le chiffre de Vigenère",
        consigne: "Le troisième message résiste : il faut une <em>clé</em>. Le message précédent vous l’a donnée. Déchiffrez.",
        pepite: "Avec la bonne clé, tout se révèle : le lieu, l’heure et la date de l’attaque. Voilà votre code de sortie.",
      },
      {
        id: "sortie", type: "sortie",
        consigne: "Le code de sortie est le <em>lieu</em> où le Collecteur doit frapper (révélé par le message de Vigenère).",
      },
    ],
  },

  /* ============================ DOSSIER 5 ============================ */
  {
    n: 5, id: "reseau", couleur: "#FF85B0", teinte: "#FFE3ED", icone: "wifi",
    titre: "Reconstitution à la gare",
    lieu: "Réseau", mot: "Interception",
    accroche: "Qui a pu se glisser entre le téléphone de Robin et le site de l’agence ?",
    bandeau: "seances/entete-5.jpg",
    audio: "briefing-5.mp3",
    memo: ["fauxWifi", "interception", "https"],
    iris: "La police a retrouvé l’ordinateur du Collecteur près de la gare. Rejouons la scène, niveau par niveau. Ce jeu est plus confortable sur grand écran.",
    etapes: [
      {
        id: "reseau", type: "app", app: "reseau", notion: "interception",
        titre: "La carte du réseau",
        consigne: "Cinq niveaux pour comprendre l’attaque : qui parle à qui, le faux Wi-Fi, l’espion au milieu, la facture modifiée, puis les parades.",
        pepite: "Une facture en HTTP, et l’IBAN change en route sans que personne le voie. En HTTPS, c’était impossible.",
      },
      {
        id: "https-q", type: "qcm", titre: "Ce que voit l’espion", notion: "https",
        q: "Sur un faux Wi-Fi, Robin ouvre un site en <em>HTTPS</em>. Que voit l’espion au milieu ?",
        options: [
          { t: "Le nom du site, mais ni la page ni son contenu", ok: true },
          { t: "Tout, y compris le mot de passe et le contenu des pages", ok: false, fb: "Ça, c’est en HTTP. En HTTPS, le contenu est scellé." },
          { t: "Rien du tout, pas même le nom du site", ok: false, fb: "Le nom du site reste en général visible, même en HTTPS." },
          { t: "Seulement les images", ok: false, fb: "Non : en HTTPS, toute la page est chiffrée." },
        ],
        fb: "HTTPS chiffre la page et détecte toute modification. En HTTP, tout est lisible et modifiable.",
      },
      {
        id: "sortie", type: "sortie",
        consigne: "Le code de sortie est formé des <em>quatre derniers chiffres de l’IBAN</em> du compte qui a reçu l’argent (vu au niveau 4).",
      },
    ],
  },

  /* ============================ DOSSIER 6 ============================ */
  {
    n: 6, id: "synthese", couleur: "#FFD23F", teinte: "#FFF4CC", icone: "shield",
    titre: "Sauver le voyage",
    lieu: "Rapport final", mot: "Réflexes",
    accroche: "Le compte à rebours est lancé : votre rapport doit convaincre les banques d’agir.",
    bandeau: "seances/entete-6.jpg",
    audio: "briefing-6.mp3",
    memo: ["chaine", "mule", "https", "reflexe"],
    iris: "Dernière ligne droite. Reconstituez toute l’affaire, reliez chaque faille à sa parade, puis validez votre dossier au quiz final.",
    cloture: "quiz",   // ce dossier se clôt par le quiz, pas par un code de sortie
    etapes: [
      {
        id: "frise", type: "app", app: "frise", notion: "chaine",
        titre: "La chronologie de l’attaque",
        consigne: "Remettez les dix événements dans l’ordre, du plus ancien au plus récent. Votre rapport doit tenir la route.",
        pepite: "Une attaque est une chaîne. Il aurait suffi d’en casser un seul maillon pour tout arrêter.",
      },
      {
        id: "parades", type: "app", app: "parades", notion: "chaine",
        titre: "Failles et parades",
        consigne: "Pour chacune des six failles de Robin, choisissez la parade qui l’aurait évitée. Chaque parade sert une fois.",
        pepite: "Chaque faille avait sa parade. C’est le maillon le plus faible qui compte.",
      },
      {
        id: "denouement", type: "app", app: "denouement", notion: "mule",
        titre: "Le dénouement",
        consigne: "Découvrez comment l’affaire se termine, et comment Kenzo a été recruté. Repérez les signaux d’alerte du « job facile ».",
        pepite: "Kenzo n’était pas un criminel : juste quelqu’un qui n’a pas posé les bonnes questions.",
      },
      {
        id: "reflexes", type: "app", app: "reflexes", notion: "reflexe",
        titre: "Vos cinq réflexes",
        consigne: "Choisissez les cinq réflexes de sécurité que vous emportez de cette enquête. Ils figureront sur votre certificat.",
        pepite: "La vigilance est l’affaire de chacun. Voici la vôtre, par écrit.",
      },
      {
        id: "quiz", type: "app", app: "quiz", notion: null,
        titre: "Le quiz final",
        consigne: "Dix questions pour valider votre dossier. Chaque réponse est expliquée.",
        pepite: "Dossier validé. Votre certificat d’analyste vous attend.",
      },
    ],
  },
];

/** Accès rapide à un dossier par son numéro. */
export function dossierN(n) {
  return DOSSIERS.find((d) => d.n === n);
}
