// Opération Collecteur — point d'entrée : chargement des données, routeur, écran courant.

import { chargerDonnees } from "./noyau/donnees.js";
import { Etat } from "./noyau/etat.js";
import { fond, son, activerSonsInterface } from "./noyau/fx.js";
import { dossierN } from "./contenu.js";
import { ecranAccueil } from "./ecrans/accueil.js";
import { ecranQG } from "./ecrans/qg.js";
import { ecranDossier } from "./ecrans/dossier.js";
import { ecranBilan } from "./ecrans/bilan.js";

const app = document.getElementById("app");
let nettoyages = [];        // à exécuter en quittant un écran
let premierEcran = true;    // pas de son au tout premier affichage

/** Affiche un écran : nettoie le précédent, vide #app, pose le nouveau, remonte en haut. */
export function montrerEcran(el, nom) {
  nettoyages.forEach((f) => { try { f(); } catch (e) { /* ignoré */ } });
  nettoyages = [];
  app.innerHTML = "";
  app.appendChild(el);
  if (!premierEcran) son("page");
  premierEcran = false;
  document.body.setAttribute("data-screen", nom);
  document.body.classList.toggle("large", nom === "etape-large" || el.classList.contains("large-ok"));
  window.scrollTo(0, 0);
  // Le focus va au premier titre pour les lecteurs d'écran (sans défilement visible).
  const titre = el.querySelector("h1, h2");
  if (titre) { titre.setAttribute("tabindex", "-1"); titre.focus({ preventScroll: true }); }
}

/** Les écrans enregistrent ici de quoi se nettoyer (minuteurs, écouteurs, audio…). */
export function auNettoyage(fn) {
  nettoyages.push(fn);
}

/* ---------- Navigation ---------- */
export function allerA(hash) {
  if (location.hash === hash) router();
  else location.hash = hash;
}

function router() {
  const chemin = location.hash.replace(/^#\/?/, "");
  if (chemin === "qg") return ecranQG();
  if (chemin === "bilan") return ecranBilan();
  const m = chemin.match(/^d\/([a-z0-9]+)(?:\/([a-z0-9-]+))?$/);
  if (m) {
    const d = dossierN(numeroDeId(m[1]));
    if (d) return ecranDossier(d, m[2] || null);
  }
  return ecranAccueil();
}

function numeroDeId(id) {
  const d = dossierN(Number(id));
  if (d) return d.n;
  const parId = ["osint", "phishing", "motsdepasse", "chiffrement", "reseau", "synthese"].indexOf(id);
  return parId >= 0 ? parId + 1 : Number(id);
}

async function demarrer() {
  try {
    await chargerDonnees();
  } catch (erreur) {
    app.innerHTML = '<div class="demarrage erreur"><p>Impossible de charger le dossier. Ouvrez le site par son adresse web (pas en double-cliquant sur le fichier), puis rechargez la page.</p></div>';
    console.error(erreur);
    return;
  }
  const { D } = await import("./noyau/donnees.js");
  Etat.configurer(D.config);
  fond(document.getElementById("bg"));
  activerSonsInterface();
  window.addEventListener("hashchange", router);
  router();
}

demarrer();
