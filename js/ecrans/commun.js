// Petits éléments partagés par les écrans : bouton son, bandeau supérieur du QG/bilan.

import { h, ico, T } from "../noyau/outils.js";
import { Etat } from "../noyau/etat.js";
import { son } from "../noyau/fx.js";

/** Bouton haut-parleur : active/coupe les petits sons de l'interface. */
export function boutonSon() {
  const b = h(`<button class="icon-btn btn-son" type="button" data-son="0"></button>`);
  const maj = () => {
    const actif = Etat.son;
    b.innerHTML = ico(actif ? "sound" : "mute");
    b.setAttribute("aria-label", actif ? "Couper les sons" : "Activer les sons");
    b.setAttribute("aria-pressed", String(actif));
    b.classList.toggle("actif", actif);
  };
  b.addEventListener("click", () => { Etat.son = !Etat.son; maj(); if (Etat.son) son("clic"); });
  maj();
  return b;
}

/** Barre du haut avec la marque ARGOS et des actions à droite. */
export function barreHaut({ retour = null, actions = [] } = {}) {
  const el = h(`<header class="top">
    <a class="brand" href="#/" aria-label="Accueil"><span class="brand-badge">${ico("iris")}</span>
      <span class="brand-txt"><span>Cellule</span><span>ARGOS</span></span></a>
    <div class="top-actions"></div></header>`);
  const zone = el.querySelector(".top-actions");
  if (retour) {
    const a = h(`<a class="icon-btn" href="${retour.href}" aria-label="${T(retour.label || "Retour")}">${ico(retour.icone || "back")}</a>`);
    el.insertBefore(a, el.firstChild);
    el.querySelector(".brand").remove();
  }
  for (const action of actions) zone.appendChild(action);
  return el;
}
