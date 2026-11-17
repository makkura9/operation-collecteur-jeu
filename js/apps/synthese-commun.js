// Dossier 6 — petits éléments partagés par les pièces de synthèse.

import { h, ico, T } from "../noyau/outils.js";
import { D } from "../noyau/donnees.js";
import { Etat } from "../noyau/etat.js";
import { bulle } from "../noyau/ui.js";

/** La frise est-elle reconstituée ? (Elle débloque le dénouement.) */
export function friseReussie() {
  return Boolean(Etat.etape(6, "frise").data.reussie) || Etat.estMaitre();
}

/** Bandeau narratif : compte à rebours tant que la frise n'est pas faite, puis « affaire résolue ». */
export function compteARebours() {
  const c = D.synthese.compte_a_rebours;
  if (friseReussie()) {
    return h(`<div class="rebours resolu" role="note"><span class="rebours-ico">${ico("check")}</span>
      <p><b>Affaire résolue.</b> ${T(c.resolu)}</p></div>`);
  }
  return h(`<div class="rebours" role="note"><span class="rebours-ico">${ico("clock")}</span>
    <p><b>${T(c.titre)} —</b> ${T(c.texte)} ${T(c.detail)}</p></div>`);
}
