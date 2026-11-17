// Calculs de score et d'étoiles, isolés pour éviter les imports circulaires entre écrans.

import { Etat } from "../noyau/etat.js";
import { etoilesPour } from "../noyau/outils.js";
import { DOSSIERS, NOTIONS } from "../contenu.js";

/** Étoiles (1 à 3) d'un dossier, d'après les réponses « du premier coup » de ses étapes. */
export function etoilesDossier(dossier) {
  let e = 0, t = 0;
  for (const et of dossier.etapes) {
    const f = Etat.etape(dossier.n, et.id);
    if (f.fait) { e += f.e || 0; t += f.t || 0; }
  }
  return t === 0 ? 3 : etoilesPour(e, t);
}

/** Détail chiffré d'un dossier : { e, t, pct, etoiles, faites, total }. */
export function bilanDossier(dossier) {
  let e = 0, t = 0, faites = 0;
  for (const et of dossier.etapes) {
    const f = Etat.etape(dossier.n, et.id);
    if (f.fait) { faites++; e += f.e || 0; t += f.t || 0; }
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
