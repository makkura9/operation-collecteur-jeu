// Écran d'un dossier : verrou d'entrée, briefing de Keller, parcours des étapes, mémo si clos.
// Si l'URL désigne une étape précise (#/d/id/etapeId), on lance directement cette étape.

import { h, ico, T, dateLongue } from "../noyau/outils.js";
import { Etat } from "../noyau/etat.js";
import { SITE, NOTIONS } from "../contenu.js";
import { montrerEcran, auNettoyage, allerA } from "../main.js";
import { construireParcours } from "../jeu/parcours.js";
import { ecranVerrou } from "../jeu/verrou.js";
import { ouvrirEtape } from "../jeu/etape.js";
import { etoilesDossier, bilanDossier, etapeFaite, indexPremiereNonFaite, etapeAccessible } from "../jeu/score.js";
import { lecteurAudio, cliche, toast } from "../noyau/ui.js";
import { son } from "../noyau/fx.js";
import { boutonSon } from "./commun.js";

const positions = {};   // position d'Iris dans chaque dossier (pour animer le parcours)

export function ecranDossier(dossier, etapeId) {
  // Verrou : tant que le dossier n'est pas ouvert sur cet ordinateur.
  if (!Etat.estOuvert(dossier.n)) {
    montrerEcran(ecranVerrou(dossier, { surOuverture: () => allerA(`#/d/${dossier.id}`) }), "verrou");
    return;
  }

  // Étape précise demandée dans l'URL : seulement si les étapes précédentes sont terminées.
  if (etapeId) {
    const index = dossier.etapes.findIndex((e) => e.id === etapeId);
    if (index >= 0) {
      if (etapeAccessible(dossier, index)) { ouvrirEtape(dossier, dossier.etapes[index]); return; }
      // Étape encore verrouillée : retour au carnet, sans laisser l'adresse interdite dans l'historique.
      history.replaceState(null, "", `#/d/${dossier.id}`);
      carnetDossier(dossier);
      prevenirVerrou(dossier);
      return;
    }
  }

  carnetDossier(dossier);
}

/** Message d'Iris quand on tente d'ouvrir une étape pas encore débloquée. */
function prevenirVerrou(dossier) {
  const suivante = dossier.etapes[indexPremiereNonFaite(dossier)];
  son("ko");
  toast(`${ico("padlock")}<span>Étape verrouillée : terminez d’abord « ${T(suivante ? suivante.titre || "l’étape en cours" : "l’étape en cours")} ».</span>`);
}

function carnetDossier(dossier) {
  const clos = Etat.estClos(dossier.n);
  const briefLu = Etat.dossier(dossier.n).brief;

  // Parcours pas à pas : les étapes faites restent ouvertes (« Revoir »), la suivante est
  // « courante », toutes les autres sont verrouillées tant que la précédente n'est pas finie.
  const prochaine = indexPremiereNonFaite(dossier);
  const maitre = Etat.estMaitre();
  const liste = dossier.etapes.map((et, i) => {
    const f = Etat.etape(dossier.n, et.id);
    const estSortie = et.type === "sortie";
    const faite = etapeFaite(dossier, et);
    const bloque = !faite && i > prochaine && !maitre;
    const etat = faite ? "clos" : i === prochaine ? "courant" : bloque ? "verrouille" : "ouvert";
    return {
      kicker: `Étape ${i + 1} · ${etiquetteType(et)}`,
      titre: et.titre || (estSortie ? "Code de sortie" : "Question"),
      sous: null,
      icone: iconeEtape(et),
      couleur: dossier.couleur,
      etat,
      bloque,
      stars: null,
      scoreTexte: faite && f.t ? `${f.e} / ${f.t}` : null,
      href: `#/d/${dossier.id}/${et.id}`,
      cta: faite ? "Revoir" : bloque ? "Verrouillée" : estSortie ? "Saisir le code" : "Ouvrir",
    };
  });

  const el = h(`<section class="dossier" data-css="--c:${dossier.couleur};--ct:${dossier.teinte}">
    <div class="d-head"></div>
    <div class="d-bandeau"></div>
    <div class="d-titre">
      <p class="kicker">Dossier ${dossier.n} · ${T(dossier.lieu)}</p>
      <h1>${T(dossier.titre)}</h1>
      <p class="d-accroche">${T(dossier.accroche)}</p>
    </div>
    <div class="d-briefing"></div>
    <h2 class="d-section-titre">Les pièces du dossier</h2>
    <div class="d-parcours"></div>
    <div class="d-apres"></div>
  </section>`);

  // Barre du haut
  const tete = h(`<div class="top">
    <a class="icon-btn" href="#/qg" aria-label="Retour au QG">${ico("back")}</a>
    <div class="top-actions"></div></div>`);
  tete.querySelector(".top-actions").appendChild(boutonSon());
  el.querySelector(".d-head").replaceWith(tete);

  // Bandeau illustré (si l'image existe)
  if (dossier.bandeau) {
    const b = cliche(dossier.bandeau, "", "d-bandeau-img");
    el.querySelector(".d-bandeau").replaceWith(b);
  } else {
    el.querySelector(".d-bandeau").remove();
  }

  // Briefing (audio de Keller + bulle d'Iris), repliable une fois lu
  el.querySelector(".d-briefing").appendChild(briefing(dossier));

  // Parcours des étapes
  const parcours = construireParcours(liste, { position: positionRef(dossier.n), aria: `Étapes du dossier ${dossier.n}`, surBloque: () => prevenirVerrou(dossier) });
  el.querySelector(".d-parcours").appendChild(parcours.el);
  auNettoyage(parcours.detruire);

  // Après : mémo si clos, sinon rappel du code de sortie
  el.querySelector(".d-apres").appendChild(apresDossier(dossier, clos));

  montrerEcran(el, "dossier");
}

function etiquetteType(et) {
  return { app: "Pièce", qcm: "Question", pick: "Repérage", sort: "Tri", match: "Associations", order: "Chronologie", sortie: "Clôture" }[et.type] || "Étape";
}
function iconeEtape(et) {
  if (et.type === "sortie") return "stamp";
  if (et.type === "app") return et.icone || "folder";
  return { qcm: "chat", pick: "loupe", sort: "list", match: "chain", order: "list" }[et.type] || "doc";
}

/* ---------- Briefing ---------- */
function briefing(dossier) {
  const d = Etat.dossier(dossier.n);
  const bloc = h(`<section class="brief carte sombre" aria-label="Briefing de la Commandante Keller">
    <div class="brief-tete">
      <span class="brief-ava">${ico("headset")}</span>
      <div><p class="kicker">Briefing</p><h3>Commandante Keller</h3></div>
    </div>
    <div class="brief-corps"></div>
  </section>`);
  const corps = bloc.querySelector(".brief-corps");

  const { el: lecteurEl, arreter } = lecteurAudio(dossier.audio, { etiquette: "Écouter le briefing" });
  corps.appendChild(lecteurEl);
  auNettoyage(arreter);

  // Texte du briefing (depuis data/seances.json), replié par défaut si déjà lu.
  import("../noyau/donnees.js").then(({ D }) => {
    const seance = D.seances.seances.find((s) => s.numero === dossier.n);
    if (!seance) return;
    const det = h(`<details class="brief-texte"${d.brief ? "" : " open"}>
      <summary>${ico("text")} Lire le texte du briefing</summary>
      <div class="brief-paras">${seance.briefing.map((p) => `<p>${T(p)}</p>`).join("")}</div>
    </details>`);
    det.addEventListener("toggle", () => { if (det.open) { d.brief = true; Etat.sauver(); } });
    corps.appendChild(det);
  });

  corps.appendChild(h(`<div class="brief-iris"><span class="bubble-iris">${ico("iris")}</span><p>${T(dossier.iris)}</p></div>`));
  return bloc;
}

/* ---------- Après le parcours ---------- */
function apresDossier(dossier, clos) {
  if (clos) {
    const stars = etoilesDossier(dossier);
    const b = bilanDossier(dossier);
    const memo = dossier.memo.map((k) => NOTIONS[k]
      ? `<div><dt>${NOTIONS[k].t}</dt><dd>${NOTIONS[k].d}</dd></div>` : "").join("");
    const suivant = dossier.n < 6 ? `<a class="btn primary big" href="#/d/${idDe(dossier.n + 1)}">Dossier suivant ${ico("next")}</a>`
      : `<a class="btn primary big" href="#/bilan">Mon bilan & mon certificat ${ico("next")}</a>`;
    return h(`<div class="d-clos">
      <div class="d-tampon"><div class="stamp"><span class="stamp-k">Dossier ${dossier.n}</span>${starsPlain(stars)}<span class="stamp-t">Clos</span></div></div>
      <p class="d-clos-score">${b.e} / ${b.t} du premier coup${b.t ? ` · ${b.pct} %` : ""}</p>
      <section class="memo-card"><h2>${ico("bulb")} À retenir</h2><dl>${memo}</dl></section>
      <div class="d-clos-actions">${suivant}<a class="btn ghost" href="#/qg">${ico("map")} Retour au QG</a></div>
    </div>`);
  }
  return h(`<div class="d-rappel bubble compacte"><span class="bubble-iris">${ico("iris")}</span>
    <div>Terminez les pièces, puis saisissez le <b>code de sortie</b> pour clore le dossier et décrocher votre tampon.</div></div>`);
}

function starsPlain(n) {
  let out = '<span class="stars">';
  for (let i = 0; i < 3; i++) out += ico("star", "star" + (i < n ? "" : " off"));
  return out + "</span>";
}

function idDe(n) {
  return ["osint", "phishing", "motsdepasse", "chiffrement", "reseau", "synthese"][n - 1];
}

function positionRef(n) {
  return { get: () => positions[n] ?? null, set: (v) => { positions[n] = v; } };
}
