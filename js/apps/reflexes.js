// Dossier 6 — Vos cinq réflexes : le binôme choisit les 5 réflexes de sécurité qu'il emporte.
// Ils apparaissent sur le certificat. (Il n'y a pas de « mauvaise » réponse : ce sont des engagements.)

import { h, ico, T } from "../noyau/outils.js";
import { Etat } from "../noyau/etat.js";
import { etincelles, son } from "../noyau/fx.js";
import { compteARebours } from "./synthese-commun.js";

export const REFLEXES = [
  { id: "prive", t: "Garder mes comptes en privé et réfléchir avant de publier" },
  { id: "lien", t: "Vérifier le vrai domaine d’un lien avant de cliquer" },
  { id: "mdp", t: "Un mot de passe long et différent pour chaque site" },
  { id: "2fa", t: "Activer la double authentification" },
  { id: "urgence", t: "Me méfier de l’urgence et de la peur dans un message" },
  { id: "wifi", t: "Sur un Wi-Fi public, préférer mes données mobiles ou un VPN" },
  { id: "iban", t: "Vérifier une demande d’argent ou un IBAN par un autre canal" },
  { id: "mule", t: "Ne jamais prêter mon compte pour faire « transiter » de l’argent" },
  { id: "reagir", t: "En cas de problème, prévenir vite ma banque et un adulte de confiance" },
];

const BESOIN = 5;

export function reflexes(etape, ctx) {
  const d = Etat.etape(6, "reflexes").data;
  if (!Array.isArray(d.choix)) d.choix = [];
  const choix = new Set(d.choix);

  const el = h(`<div class="syn refl-app">
    <div class="syn-rebours"></div>
    <p class="syn-intro">Vous avez démasqué toute l’attaque. Choisissez les <b>${BESOIN} réflexes</b> que vous emportez de cette enquête : ils figureront sur votre certificat.</p>
    <p class="refl-compteur" role="status"><b>0</b> / ${BESOIN} choisis</p>
    <div class="refl-liste"></div>
    <div class="refl-fin"></div>
  </div>`);
  el.querySelector(".syn-rebours").appendChild(compteARebours());
  const liste = el.querySelector(".refl-liste"), compteur = el.querySelector(".refl-compteur b"), fin = el.querySelector(".refl-fin");

  function maj() {
    compteur.textContent = choix.size;
    liste.querySelectorAll(".refl").forEach((b) => { const pris = choix.has(b.dataset.id); b.classList.toggle("choisi", pris); b.setAttribute("aria-pressed", String(pris)); b.disabled = !pris && choix.size >= BESOIN; });
    d.choix = [...choix]; Etat.sauver();
    fin.innerHTML = "";
    if (choix.size === BESOIN) {
      const b = h(`<button class="btn primary big" type="button">${ico("check")} Graver mes réflexes ${ico("next")}</button>`);
      b.addEventListener("click", () => { son("gagne"); ctx.termine(true, "Ces cinq réflexes vous suivront. La vigilance est l’affaire de chacun."); });
      fin.appendChild(b);
    }
  }

  for (const r of REFLEXES) {
    const b = h(`<button class="refl" type="button" data-id="${r.id}" aria-pressed="false"><span class="refl-check">${ico("check")}</span><span>${T(r.t)}</span></button>`);
    b.addEventListener("click", () => {
      if (choix.has(r.id)) choix.delete(r.id);
      else if (choix.size < BESOIN) { choix.add(r.id); etincelles(b, 5); son("clic"); }
      maj();
    });
    liste.appendChild(b);
  }
  maj();
  return el;
}
