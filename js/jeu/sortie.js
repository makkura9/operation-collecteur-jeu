// Formulaire du code de sortie d'un dossier (dernière étape, sauf dossier 6).
// Le code valide l'enquête : il se trouve en explorant les pièces, jamais écrit sur le site.
// Il n'est accepté qu'une fois toutes les pièces du dossier terminées (progression pas à pas).

import { h, ico, typoHtml } from "../noyau/outils.js";
import { verifierSortie, sortieSensibleCasse } from "../noyau/codes.js";
import { Etat } from "../noyau/etat.js";
import { son } from "../noyau/fx.js";
import { piecesTerminees, indexPremiereNonFaite } from "./score.js";

export function formulaireSortie(dossier, { surSucces }) {
  const etape = dossier.etapes.find((e) => e.type === "sortie");
  const sensible = sortieSensibleCasse(dossier.n);
  const dejaClos = Etat.estClos(dossier.n);
  // La consigne vient de js/contenu.js (texte écrit par nous, avec un peu de mise en valeur <em>).
  const consigne = etape && etape.consigne ? typoHtml(etape.consigne) : "Saisissez le code de sortie pour clore le dossier.";

  const el = h(`<div class="sortie-etape">
    <div class="sortie-cachet">${ico("stamp")}</div>
    <h1>Code de sortie</h1>
    <p class="sortie-consigne"></p>
  </div>`);
  el.querySelector(".sortie-consigne").innerHTML = consigne;

  if (dejaClos) {
    el.appendChild(h(`<p class="message-succes">${ico("check")} Dossier déjà clos : code de sortie validé.</p>`));
    el.appendChild(h(`<a class="btn primary big" href="#/d/${dossier.id}">Revoir le dossier ${ico("next")}</a>`));
    return el;
  }

  // Garde-fou : pas de code de sortie tant qu'une pièce du dossier reste à faire.
  if (!piecesTerminees(dossier)) {
    const suivante = dossier.etapes[indexPremiereNonFaite(dossier)];
    el.appendChild(h(`<div class="sortie-verrou">${ico("padlock")}<p>Terminez d’abord toutes les pièces du dossier : le code de sortie se mérite&nbsp;!</p></div>`));
    if (suivante) el.appendChild(h(`<a class="btn couleur big" href="#/d/${dossier.id}/${suivante.id}">Reprendre : ${suivante.titre || "étape suivante"} ${ico("next")}</a>`));
    return el;
  }

  const form = h(`<form class="sortie-form" novalidate>
    <label class="libelle" for="code-sortie">Code de sortie du dossier ${dossier.n}</label>
    ${sensible ? '<p class="note">Attention : pour ce code, les majuscules et les minuscules comptent.</p>' : ""}
    <div class="sortie-ligne">
      <input id="code-sortie" class="champ mono" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Votre réponse">
      <button class="btn couleur" type="submit">Valider ${ico("next")}</button>
    </div>
    <p class="message-code" role="status" aria-live="polite"></p>
  </form>`);
  const champ = form.querySelector("input"), message = form.querySelector(".message-code");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    message.className = "message-code";
    const saisie = champ.value;
    if (!saisie.trim()) { message.textContent = "Saisissez d’abord un code."; message.classList.add("erreur"); champ.focus(); return; }
    if (!piecesTerminees(dossier)) { message.textContent = "Terminez d’abord toutes les pièces du dossier."; message.classList.add("erreur"); return; }
    const r = verifierSortie(dossier.n, saisie);
    if (r) {
      son("tampon");
      Etat.clore(dossier.n);
      message.textContent = "Bravo, analyste : code validé.";
      message.classList.add("succes");
      champ.disabled = true;
      form.querySelector("button").disabled = true;
      if (surSucces) surSucces();
    } else {
      son("ko");
      message.textContent = "Ce n’est pas encore le bon code. Relisez vos notes d’enquête et vérifiez votre saisie.";
      message.classList.add("erreur");
      champ.select();
    }
  });
  el.appendChild(form);
  el.appendChild(h(`<p class="note sortie-aide">Besoin d’y retourner ? <a href="#/d/${dossier.id}">Revenir aux pièces du dossier</a>.</p>`));
  return el;
}
