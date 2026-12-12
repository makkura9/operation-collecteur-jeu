// Écran de verrou : le code d'entrée d'un dossier, remis par l'enseignant.
// Le code maître ouvre tous les dossiers (pour l'onglet courant).

import { h, ico, T } from "../noyau/outils.js";
import { verifierEntree } from "../noyau/codes.js";
import { Etat } from "../noyau/etat.js";
import { son } from "../noyau/fx.js";

export function ecranVerrou(dossier, { surOuverture }) {
  const el = h(`<section class="verrou-ecran">
    <div class="top">
      <a class="icon-btn" href="#/qg" aria-label="Retour au QG">${ico("back")}</a>
      <div class="top-actions"></div>
    </div>
    <div class="verrou-boite" data-css="--c:${dossier.couleur}">
      <div class="verrou-cadenas">${ico("padlock")}</div>
      <p class="kicker">Dossier ${dossier.n} · ${T(dossier.lieu)}</p>
      <h1>Dossier verrouillé</h1>
      <p class="verrou-sous">Ce dossier s’ouvre avec le <b>code d’entrée</b> que votre enseignant vous donne au début du cours.</p>
      <form class="verrou-form" novalidate>
        <div class="sortie-ligne">
          <input id="code-entree" class="champ mono" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Code d’entrée" aria-label="Code d’entrée du dossier ${dossier.n}">
          <button class="btn couleur" type="submit">Ouvrir ${ico("unlock")}</button>
        </div>
        <p class="message-code" role="status" aria-live="polite"></p>
      </form>
    </div>
  </section>`);

  const champ = el.querySelector("input"), message = el.querySelector(".message-code");
  el.querySelector("form").addEventListener("submit", (e) => {
    e.preventDefault();
    message.className = "message-code";
    const saisie = champ.value;
    if (!saisie.trim()) { message.textContent = "Saisissez d’abord le code."; message.classList.add("erreur"); champ.focus(); return; }
    const r = verifierEntree(dossier.n, saisie);
    if (r === "maitre") { Etat.ouvrirTout(); son("ouvre"); surOuverture(); return; }
    if (r === "seance") { Etat.ouvrir(dossier.n); son("ouvre"); surOuverture(); return; }
    son("ko");
    message.textContent = "Ce code n’est pas le bon. Vérifiez votre saisie (majuscules, accents et espaces autour du code n’ont pas d’importance).";
    message.classList.add("erreur");
    champ.select();
  });

  return el;
}
