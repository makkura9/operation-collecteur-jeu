// Moteur d'une étape : la barre de retour du haut, la consigne d'Iris, le mini-jeu ou la pièce
// d'enquête, puis la barre de bilan du bas (comme dans « Requête Express »).
// Le score « du premier coup » et les notions à revoir sont mémorisés par dossier.

import { h, ico, T, auHasard, montrer, reduit } from "../noyau/outils.js";
import { Etat } from "../noyau/etat.js";
import { confettis, son } from "../noyau/fx.js";
import { toast } from "../noyau/ui.js";
import { montrerEcran, auNettoyage as auNettoyageEcran, allerA } from "../main.js";
import { activites } from "./activites.js";
import { apps } from "../apps/index.js";
import { formulaireSortie } from "./sortie.js";
import { boutonSon } from "../ecrans/commun.js";
import { etoilesDossier } from "./score.js";
import { etoilesHtml } from "../noyau/outils.js";

/** Nombre total de « réponses à donner » d'une étape de type mini-jeu (pour le compteur). */
function nbReponses(etape) {
  const s = etape;
  if (s.type === "pick") return s.options.filter((o) => o.ok).length;
  if (s.type === "sort") return s.cards.length;
  if (s.type === "match") return s.pairs.length;
  if (s.type === "order") return s.steps.length;
  if (s.type === "qcm") return 1;
  return 0;
}

export function ouvrirEtape(dossier, etape) {
  const idx = dossier.etapes.indexOf(etape);
  const suivante = dossier.etapes[idx + 1] || null;
  const fiche = Etat.etape(dossier.n, etape.id);
  let gagnes = 0, total = 0;
  const rates = new Set();

  const estApp = etape.type === "app";
  const estSortie = etape.type === "sortie";

  const el = h(`<section class="etape" data-css="--c:${dossier.couleur};--ct:${dossier.teinte}">
    <header class="e-top">
      <a class="icon-btn" href="#/d/${dossier.id}" aria-label="Revenir au dossier">${ico("back")}</a>
      <span class="e-fil"><span class="e-fil-k">Dossier ${dossier.n}</span><span class="e-fil-t">${T(etape.titre || "Étape")}</span></span>
      <div class="e-score" aria-label="Bonnes réponses du premier coup" hidden>${ico("check")}<b>0</b></div>
      <span class="e-son"></span>
    </header>
    <div class="e-body"></div>
    <div class="m-bar" hidden></div></section>`);
  const corps = el.querySelector(".e-body");
  const bar = el.querySelector(".m-bar");
  const scoreChip = el.querySelector(".e-score"), scoreB = scoreChip.querySelector("b");
  el.querySelector(".e-son").replaceWith(boutonSon());

  const ctx = {
    dossier, etape, data: fiche.data,
    marque(notion, ok) {
      total++;
      if (ok) {
        gagnes++;
        scoreChip.hidden = false;
        scoreB.textContent = gagnes;
        scoreChip.classList.remove("bump"); void scoreChip.offsetWidth; scoreChip.classList.add("bump");
      } else if (notion) {
        rates.add(notion);
      }
    },
    indice(html) {
      fiche.indices = (fiche.indices || 0) + 1;
      Etat.sauver();
      toast(`${ico("hint")}<span><b>Iris :</b> ${T(html)}</span>`);
    },
    termine(ok, html) { afficherBar(ok, html); },
    sauverData() { Etat.sauver(); },
    auNettoyage: auNettoyageEcran,
  };

  function consigne() {
    if (estSortie || estApp) return; // ces types gèrent leur propre en-tête
    if (etape.consigne) corps.appendChild(h(`<h1 class="q">${T(etape.consigne)}</h1>`));
    else if (etape.q) corps.appendChild(h(`<h1 class="q">${etape.q}</h1>`));
    const n = nbReponses(etape);
    if (n > 1) corps.appendChild(h(`<p class="count-haut">${n} réponses à donner</p>`));
  }

  function lancer() {
    corps.innerHTML = "";
    if (estSortie) {
      corps.appendChild(formulaireSortie(dossier, {
        surSucces: () => { fiche.fait = true; Etat.sauver(); cloreDossier(); },
      }));
      return;
    }
    // Question (jeux) affichée au-dessus de l'activité.
    if (etape.q && !etape.consigne) corps.appendChild(h(`<h1 class="q">${etape.q}</h1>`));
    else consigne();
    const fabrique = estApp ? apps[etape.app] : activites[etape.type];
    if (!fabrique) {
      corps.appendChild(h(`<p class="note">Activité « ${T(etape.app || etape.type)} » introuvable.</p>`));
      return;
    }
    const noeud = fabrique(etape, ctx);
    if (noeud) corps.appendChild(noeud);
  }

  function afficherBar(ok, html) {
    // Enregistre le résultat de l'étape (sauf sortie, gérée à part).
    fiche.fait = true;
    fiche.e = gagnes; fiche.t = total;
    fiche.rates = [...rates];
    Etat.sauver();

    let genre, titre;
    if (ok === true) { genre = "ok"; titre = auHasard(["Exact !", "Bien joué !", "Bien vu !", "Parfait !"]); }
    else if (ok === false) { genre = "ko"; titre = "Pas tout à fait…"; }
    else {
      genre = total === 0 ? "ok" : gagnes === total ? "ok" : gagnes >= total / 2 ? "mid" : "ko";
      titre = total === 0 ? "Pièce étudiée" : gagnes === total ? "Sans faute !" : `${gagnes} / ${total} du premier coup`;
    }
    // Petit jingle de bilan, juste après le son de la dernière réponse.
    setTimeout(() => son(genre === "ok" ? "succes" : genre === "mid" ? "mid" : "rate"), 260);

    const pepite = etape.pepite ? `<p class="bar-pepite"><span class="bar-iris">${ico("iris")}</span>${T(etape.pepite)}</p>` : "";
    const btnSuivant = suivante
      ? `<a class="btn big" href="#/d/${dossier.id}/${suivante.id}">Étape suivante ${ico("next")}</a>`
      : `<a class="btn big" href="#/d/${dossier.id}">Retour au dossier ${ico("next")}</a>`;

    bar.className = "m-bar " + genre;
    bar.innerHTML = `<div class="bar-in">
      <p class="bar-t">${ico(genre === "ko" ? "x" : "check")}<span>${T(titre)}</span></p>
      ${html ? `<p class="bar-x">${html}</p>` : ""}
      ${pepite}
      ${btnSuivant}
      <a class="link-btn sombre bar-carte" href="#/d/${dossier.id}">${ico("map")} Carnet du dossier</a>
    </div>`;
    bar.hidden = false;
    const btn = bar.querySelector(".btn");
    setTimeout(() => { btn.focus({ preventScroll: true }); montrer(bar, "end"); }, 60);
  }

  function cloreDossier() {
    bar.hidden = true;
    corps.innerHTML = "";
    const stars = etoilesDossier(dossier);
    corps.appendChild(h(`<div class="outro">
      <div class="stamp pop"><span class="stamp-k">Dossier ${dossier.n}</span>${etoilesHtmlLocal(stars)}<span class="stamp-t">Clos</span></div>
      <p class="outro-t">${T(dossier.titre)}</p>
      <p class="outro-x">Dossier clos, analyste. Votre tampon est validé.</p>
      <div class="outro-actions">
        <a class="btn primary big" href="#/d/${dossier.id}">Voir le mémo du dossier ${ico("next")}</a>
        <a class="btn ghost" href="#/qg">${ico("map")} Retour au QG</a>
      </div></div>`));
    // Le tampon a déjà claqué à la validation du code : on enchaîne sur la fanfare.
    setTimeout(() => son("gagne"), 420);
    if (!reduit) setTimeout(() => confettis(90), 350);
    window.scrollTo(0, 0);
  }

  montrerEcran(el, estApp && apps[etape.app] && apps[etape.app].large ? "etape-large" : "etape");
  lancer();
}

function etoilesHtmlLocal(n) { return etoilesHtml(n); }
