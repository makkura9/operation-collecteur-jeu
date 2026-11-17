// Écran d'accueil : logo, nom de code du binôme, entrée au QG.

import { h, ico, T, esc } from "../noyau/outils.js";
import { Etat } from "../noyau/etat.js";
import { SITE, DOSSIERS } from "../contenu.js";
import { modale, qrSvg, adresseSite, bulle } from "../noyau/ui.js";
import { son } from "../noyau/fx.js";
import { montrerEcran, allerA } from "../main.js";
import { boutonSon } from "./commun.js";

export function ecranAccueil() {
  const clos = Etat.nombreClos();
  const commence = clos > 0 || Etat.dossier(1).ouvert || Etat.equipe;

  const el = h(`<section class="home">
    <header class="home-top">
      <p class="kicker">${T(SITE.organisme)} · ${T(SITE.classe)}</p>
      <span class="home-top-son"></span>
    </header>
    <h1 class="logo"><span class="l1">Opération</span><span class="l2">Collecteur</span></h1>
    <p class="tagline">Six dossiers pour démasquer un escroc… et apprendre à vous protéger.</p>
    <div class="home-iris"></div>
    <form class="label-card start" novalidate>
      <div class="lc-row"><span>Équipe d’analystes</span><span>6 dossiers · Cellule ARGOS</span></div>
      <label class="libelle" for="equipe">Votre nom de code (binôme)</label>
      <input id="equipe" class="champ" name="equipe" type="text" maxlength="30" autocomplete="off"
        placeholder="Ex. Duo Faucon" value="${esc(Etat.equipe)}">
      <button class="btn primary big" type="submit">${commence ? "Reprendre l’enquête" : "Entrer au QG"} ${ico("next")}</button>
      ${clos ? `<p class="lc-prog">${ico("stamp", "star")} ${clos} dossier${clos > 1 ? "s" : ""} clos sur ${DOSSIERS.length}</p>` : ""}
      <div class="barcode" aria-hidden="true"></div>
    </form>
    <div class="home-foot">
      <button class="link-btn" type="button" data-act="qr">${ico("qr")} Afficher le QR code du site</button>
      <p class="note">Votre progression reste enregistrée sur cet ordinateur, nulle part ailleurs.</p>
    </div>
  </section>`);

  el.querySelector(".home-top-son").appendChild(boutonSon());
  el.querySelector(".home-iris").appendChild(bulle(
    "Bonjour, analystes. Je suis <b>Iris</b>, la sonde de la Cellule. Je vous accompagne dossier après dossier. Prêts&nbsp;?"));

  el.querySelector("form").addEventListener("submit", (e) => {
    e.preventDefault();
    Etat.equipe = el.querySelector("#equipe").value;
    son("ouvre");
    allerA("#/qg");
  });
  el.querySelector('[data-act="qr"]').addEventListener("click", () => {
    const url = adresseSite();
    modale(`<h2>Scannez pour jouer</h2>${qrSvg(url, "big")}<p class="mono-url">${esc(url.replace(/^https?:\/\//, ""))}</p>
      <button class="btn" type="button" data-close>Fermer</button>`);
  });

  montrerEcran(el, "home");
}
