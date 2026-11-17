// Fonctions des outils « mots de passe » (dossier 3). Tout est calculé dans le navigateur.
// Porté de la première version ; le hachage utilise notre SHA-256 synchrone (js/noyau/sha256.js).

import { sha256 } from "../noyau/sha256.js";

/** Trois formes d'un mot : minuscules, Majuscule initiale, MAJUSCULES. */
function formes(mot) {
  const bas = mot.toLowerCase();
  if (!bas) return [];
  const cap = bas.charAt(0).toUpperCase() + bas.slice(1);
  return [...new Set([bas, cap, bas.toUpperCase()])];
}

/**
 * « Dates et années » saisies → suffixes à coller derrière un mot.
 *   « 31.12.1999 » → 3112, 31121999, 311299, 1999, 99 ; « 31.12 » → 3112 ; « 1999 » → 1999, 99.
 * Renvoie { suffixes, ignorees }.
 */
export function suffixesDeDates(dates) {
  const suffixes = new Set();
  const ignorees = [];
  for (const brut of dates) {
    const d = brut.trim();
    if (!d) continue;
    let m;
    if ((m = /^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4}|\d{2})$/.exec(d))) {
      const jjmm = m[1].padStart(2, "0") + m[2].padStart(2, "0");
      suffixes.add(jjmm); suffixes.add(jjmm + m[3]); suffixes.add(m[3]);
      if (m[3].length === 4) { suffixes.add(jjmm + m[3].slice(2)); suffixes.add(m[3].slice(2)); }
    } else if ((m = /^(\d{1,2})[.\/-](\d{1,2})$/.exec(d))) {
      suffixes.add(m[1].padStart(2, "0") + m[2].padStart(2, "0"));
    } else if (/^\d{4}$/.test(d)) {
      suffixes.add(d); suffixes.add(d.slice(2));
    } else ignorees.push(d);
  }
  return { suffixes: [...suffixes], ignorees };
}

/** Dictionnaire personnalisé : chaque forme d'un mot, seule puis suivie de chaque suffixe de date. */
export function genererVariantes(mots, { dates = [], maximum = 60000 } = {}) {
  const sortie = new Set();
  const { suffixes } = suffixesDeDates(dates);
  for (const brut of mots) {
    const mot = brut.trim();
    if (!mot) continue;
    for (const forme of formes(mot)) {
      sortie.add(forme);
      for (const s of suffixes) sortie.add(forme + s);
      if (sortie.size > maximum) return [...sortie].slice(0, maximum);
    }
  }
  return [...sortie];
}

/**
 * Essaie chaque candidat contre des comptes {pseudo, email, empreinte}.
 * `surProgression(faits, total)` est appelé régulièrement (pour animer l'affichage).
 * Renvoie { essais, trouves: [{pseudo, email, motDePasse}] }.
 */
export async function craquer(candidats, comptes, surProgression) {
  const parEmpreinte = new Map();
  for (const c of comptes) {
    if (!parEmpreinte.has(c.empreinte)) parEmpreinte.set(c.empreinte, []);
    parEmpreinte.get(c.empreinte).push(c);
  }
  const trouves = [], deja = new Set();
  let essais = 0;
  for (const cand of candidats) {
    const emp = sha256(cand);
    essais++;
    if (parEmpreinte.has(emp)) {
      for (const c of parEmpreinte.get(emp)) {
        if (!deja.has(c.pseudo)) { deja.add(c.pseudo); trouves.push({ pseudo: c.pseudo, email: c.email, motDePasse: cand }); }
      }
    }
    if (surProgression && essais % 150 === 0) { surProgression(essais, candidats.length); await new Promise((r) => setTimeout(r, 0)); }
  }
  if (surProgression) surProgression(essais, candidats.length);
  return { essais, trouves };
}
