// QG : la carte des six dossiers, avec Iris qui progresse de l'un à l'autre.

import { h, ico, T, pluriel } from "../noyau/outils.js";
import { Etat } from "../noyau/etat.js";
import { DOSSIERS, SITE } from "../contenu.js";
import { montrerEcran, auNettoyage } from "../main.js";
import { construireParcours } from "../jeu/parcours.js";
import { etoilesDossier, totalEtoiles, maxEtoiles } from "../jeu/score.js";
import { boutonSon, barreHaut } from "./commun.js";

export function ecranQG() {
  const total = totalEtoiles(), clos = Etat.nombreClos(), tout = clos === DOSSIERS.length;

  const stations = DOSSIERS.map((d) => {
    const estClos = Etat.estClos(d.n);
    const ouvert = Etat.estOuvert(d.n);
    const etat = estClos ? "clos" : ouvert ? "ouvert" : "verrouille";
    return {
      kicker: `Dossier ${d.n} · ${d.lieu}`,
      titre: d.titre,
      sous: d.accroche,
      icone: d.icone,
      couleur: d.couleur,
      etat,
      stars: estClos ? etoilesDossier(d) : null,
      scoreTexte: null,
      href: `#/d/${d.id}`,
      cta: estClos ? "Revoir" : ouvert ? "Reprendre" : "Saisir le code",
    };
  });
  // Station d'arrivée : le bilan.
  stations.push({
    kicker: "Arrivée",
    titre: "Bilan & certificat",
    sous: "Votre synthèse à imprimer et votre certificat d’analyste.",
    icone: "medal",
    couleur: "#FFD23F",
    etat: tout ? "courant" : "verrouille",
    stars: null,
    href: "#/bilan",
    cta: tout ? "Ouvrir" : "À débloquer",
  });

  const el = h(`<section class="hub">
    <div class="hub-head"></div>
    <h1 class="hub-title"></h1>
    <p class="hub-sub"></p>
  </section>`);

  const tete = h(`<div class="top">
    <a class="brand" href="#/" aria-label="Accueil"><span class="brand-badge">${ico("iris")}</span>
      <span class="brand-txt"><span>Cellule</span><span>ARGOS</span></span></a>
    <div class="top-actions">
      <span class="top-stars" aria-label="${total} étoiles sur ${maxEtoiles()}">${ico("star", "star")}<b>${total}</b> / ${maxEtoiles()}</span>
    </div></div>`);
  tete.querySelector(".top-actions").appendChild(boutonSon());
  el.querySelector(".hub-head").replaceWith(tete);

  el.querySelector(".hub-title").textContent = Etat.equipe
    ? `${Etat.equipe}, voici vos dossiers`
    : "Les six dossiers";
  el.querySelector(".hub-sub").innerHTML = tout
    ? "Toute l’enquête est bouclée. Rejouez un dossier pour décrocher les étoiles manquantes, ou ouvrez votre bilan."
    : `Votre enseignant vous remet un code au début de chaque dossier. ${clos ? pluriel(clos, "dossier clos", "dossiers clos") + " pour l’instant." : "Commencez par le dossier 1."}`;

  const parcours = construireParcours(stations, { position: positionQGRef(), aria: "Les six dossiers de l’enquête" });
  el.appendChild(parcours.el);

  el.appendChild(h(`<div class="hub-foot">
    <button class="link-btn danger" type="button" data-act="reset">Nouveau binôme : effacer la progression</button>
  </div>`));
  el.querySelector('[data-act="reset"]').addEventListener("click", reinitialiser);

  auNettoyage(parcours.detruire);
  montrerEcran(el, "hub");

  // Amène la station courante au centre (comme dans Requête Express).
  const cible = parcours.stationCourante();
  if (cible) setTimeout(() => cible.scrollIntoView({ block: "center", behavior: "smooth" }), 150);

  if (!Etat.stockageDisponible()) {
    import("../noyau/ui.js").then(({ toast }) => toast(
      `${ico("warn")}<span>Ce navigateur ne mémorise pas la progression : le code d’entrée sera redemandé et les tampons ne seront pas conservés.</span>`));
  }
}

let positionQG = null;
function positionQGRef() {
  return { get: () => positionQG, set: (v) => { positionQG = v; } };
}

function reinitialiser() {
  import("../noyau/ui.js").then(({ modale }) => {
    const d = modale(`<h2>Tout effacer ?</h2><p>Les dossiers clos, les étoiles et les scores seront supprimés de cet ordinateur.</p>
      <div class="row"><button class="btn" type="button" data-close>Annuler</button><button class="btn danger" type="button" data-yes>Effacer</button></div>`);
    d.querySelector("[data-yes]").addEventListener("click", () => {
      Etat.reinitialiser();
      positionQG = null;
      d.close();
      location.hash = "#/";
    });
  });
}
