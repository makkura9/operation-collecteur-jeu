// Calculs de score et d'étoiles, isolés pour éviter les imports circulaires entre écrans.

import { Etat } from "../noyau/etat.js";
import { etoilesPour } from "../noyau/outils.js";
import { DOSSIERS, NOTIONS } from "../contenu.js";

/** Étoiles (1 à 3) d'un dossier, d'après les réponses « du premier coup » de ses étapes. */
export function etoilesDossier(dossier) {
  let e = 0, t = 0;
  for (const et of dossier.etapes) {
    const f = Etat.etape(dossier.n, et.id);
    if (f.fait) { e += Number(f.e) || 0; t += Number(f.t) || 0; }   // Number() : une valeur stockée falsifiée ne peut pas devenir du texte
  }
  return t === 0 ? 3 : etoilesPour(e, t);
}

/** Détail chiffré d'un dossier : { e, t, pct, etoiles, faites, total }. */
export function bilanDossier(dossier) {
  let e = 0, t = 0, faites = 0;
  for (const et of dossier.etapes) {
    const f = Etat.etape(dossier.n, et.id);
    if (f.fait) { faites++; e += Number(f.e) || 0; t += Number(f.t) || 0; }
  }
  return { e, t, pct: t ? Math.round((e / t) * 100) : 0, etoiles: Etat.estClos(dossier.n) ? etoilesDossier(dossier) : 0, faites, total: dossier.etapes.length };
}

/** Total des étoiles gagnées sur les dossiers clos. */
export function totalEtoiles() {
  return DOSSIERS.reduce((s, d) => s + (Etat.estClos(d.n) ? etoilesDossier(d) : 0), 0);
}

export function maxEtoiles() {
  return DOSSIERS.length * 3;
}

/** Notions marquées « à revoir » (ratées au moins une fois), sans doublon, dans l'ordre du cours. */
export function notionsARevoir() {
  const vues = new Set(), sortie = [];
  for (const d of DOSSIERS) {
    for (const et of d.etapes) {
      for (const k of Etat.etape(d.n, et.id).rates || []) {
        if (k && NOTIONS[k] && !vues.has(k)) { vues.add(k); sortie.push(k); }
      }
    }
  }
  return sortie;
}

/* ---------- Progression pas à pas dans un dossier ----------
   Une étape ne s'ouvre que si toutes les précédentes sont terminées. Le code de sortie (et le
   quiz du dossier 6) n'est donc accessible qu'une fois tout le dossier mené. Seul le code maître
   de l'enseignant lève cette règle (projection en classe, poste qui ne mémorise rien). */

/** Une étape est-elle terminée ? (Le code de sortie compte comme fait dès que le dossier est clos.) */
export function etapeFaite(dossier, etape) {
  if (etape.type === "sortie") return Etat.estClos(dossier.n);
  return Boolean(Etat.etape(dossier.n, etape.id).fait);
}

/** Indice de la première étape non terminée (= longueur du parcours si tout est fait). */
export function indexPremiereNonFaite(dossier) {
  const i = dossier.etapes.findIndex((e) => !etapeFaite(dossier, e));
  return i < 0 ? dossier.etapes.length : i;
}

/** L'étape d'indice `index` peut-elle être ouverte ? (déjà faite, ou la prochaine à faire) */
export function etapeAccessible(dossier, index) {
  return Etat.estMaitre() || index <= indexPremiereNonFaite(dossier);
}

/** Toutes les étapes avant le code de sortie sont-elles terminées ? */
export function piecesTerminees(dossier) {
  return Etat.estMaitre() || dossier.etapes.every((e) => e.type === "sortie" || etapeFaite(dossier, e));
}
