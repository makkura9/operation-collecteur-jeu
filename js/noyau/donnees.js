// Chargement des fichiers de données (dossier data/).
// Ce sont les fichiers de la première version du site, repris tels quels : profils Partello,
// messages, journaux, fuite, messages chiffrés, carte du réseau, synthèse et empreintes des codes.
// Les nouveautés de cette version (étapes, notions, débriefings) sont dans js/contenu.js.

const FICHIERS = [
  "config", "codes", "seances", "partello", "agence", "mails", "pages-fausses", "historique",
  "kit-phishing", "fuite-arenazone", "mots-de-passe-courants", "journal-connexion",
  "chiffrement", "reseau", "synthese", "kenzo",
];

/** Toutes les données, une fois chargées : D.seances, D.partello, D.mails… (tirets → camelCase). */
export const D = {};

const nomCourt = (fichier) => fichier.replace(/-([a-z])/g, (_, lettre) => lettre.toUpperCase());

/** Dossier racine du site (le site peut être servi depuis un sous-dossier, comme sur GitHub Pages). */
export const RACINE = new URL("../../", import.meta.url).href;

/** Adresse d'une image du dossier assets/img/. */
export const image = (fichier) => `${RACINE}assets/img/${fichier}`;

/** Adresse d'un enregistrement du dossier assets/audio/. */
export const audio = (fichier) => `${RACINE}assets/audio/${fichier}`;

async function chargerJson(fichier) {
  const reponse = await fetch(`${RACINE}data/${fichier}.json`, { cache: "no-cache" });
  if (!reponse.ok) throw new Error("Fichier introuvable : data/" + fichier + ".json");
  return reponse.json();
}

/** Charge tous les fichiers en parallèle. `surProgression(faits, total)` anime l'écran d'attente. */
export async function chargerDonnees(surProgression) {
  let faits = 0;
  await Promise.all(FICHIERS.map(async (fichier) => {
    D[nomCourt(fichier)] = await chargerJson(fichier);
    faits++;
    if (surProgression) surProgression(faits, FICHIERS.length);
  }));
  return D;
}
