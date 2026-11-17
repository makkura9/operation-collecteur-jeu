// Vérification des codes d'entrée et de sortie, et des « empreintes de contrôle » des jeux.
//
// Les codes en clair n'existent PAS sur ce site : data/codes.json ne contient que des empreintes
// SHA-256. Pour tester un code, on calcule l'empreinte de ce qui a été saisi et on la compare.
//
// Normalisation, mode « souple » (la plupart des codes) :
//   minuscules, accents retirés, espaces de début et de fin retirés, suites d'espaces réduites à un
//   seul espace. Les tirets et les points sont conservés.
// Mode « strict » (code de sortie du dossier 3) : seuls les espaces de début et de fin sont retirés.
//
// Cette règle doit rester identique à celle du programme qui fabrique les empreintes : le fichier
// data/codes.json est le même que dans la première version du site.

import { sha256 } from "./sha256.js";
import { D } from "./donnees.js";

export function normaliser(texte, mode = "souple") {
  if (mode === "strict") return String(texte).trim();
  return String(texte)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .replace(/\s+/g, " ");
}

/** La saisie correspond-elle à l'une des empreintes de la liste ? */
function correspond(saisie, empreintes, prefixe) {
  const dejaCalcule = {};
  for (const element of empreintes || []) {
    const mode = element.mode || "souple";
    if (!(mode in dejaCalcule)) dejaCalcule[mode] = sha256(prefixe + normaliser(saisie, mode));
    if (dejaCalcule[mode] === element.empreinte) return true;
  }
  return false;
}

/** Renvoie "maitre", "seance" ou null selon le code d'entrée saisi pour le dossier `numero`. */
export function verifierEntree(numero, saisie) {
  const codes = D.codes;
  if (correspond(saisie, codes.maitre, codes.prefixe)) return "maitre";
  const seance = codes.seances[String(numero)];
  if (seance && correspond(saisie, seance.entree, codes.prefixe)) return "seance";
  return null;
}

/** Renvoie "maitre", "seance" ou null selon le code de sortie saisi pour le dossier `numero`. */
export function verifierSortie(numero, saisie) {
  const codes = D.codes;
  if (correspond(saisie, codes.maitre, codes.prefixe)) return "maitre";
  const seance = codes.seances[String(numero)];
  if (seance && correspond(saisie, seance.sortie, codes.prefixe)) return "seance";
  return null;
}

/** La saisie est-elle le code maître de l'enseignant ? */
export function estCodeMaitre(saisie) {
  return correspond(saisie, D.codes.maitre, D.codes.prefixe);
}

/** Le code de sortie de ce dossier est-il sensible à la casse ? (pour adapter le message d'aide) */
export function sortieSensibleCasse(numero) {
  const seance = D.codes.seances[String(numero)];
  return Boolean(seance && seance.sortie.some((e) => e.mode === "strict"));
}

/* ---------- Empreintes de contrôle des jeux ----------
   Certaines étapes vérifient une réponse que le binôme doit trouver seul (une date déduite, un
   message déchiffré, une clé…). Pour que la réponse ne soit pas lisible dans le code du site,
   js/contenu.js n'en garde que l'empreinte. Elles se recalculent avec outils/empreintes.mjs. */

const PREFIXE_CONTROLE = "oc2:";

/** Empreinte de contrôle d'une réponse (toujours comparée en mode souple). */
export function empreinteControle(texte) {
  return sha256(PREFIXE_CONTROLE + normaliser(texte));
}

/** La saisie correspond-elle à l'une des empreintes de contrôle attendues ? */
export function controle(saisie, attendues) {
  const e = empreinteControle(saisie);
  return [].concat(attendues).includes(e);
}
