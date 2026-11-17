// Dossier 6 — Quiz final (10 questions) puis certificat. Terminer le quiz clôt le dossier 6
// (tampon au QG) quel que soit le score, et délivre le certificat d'analyste.

import { h, ico, T, esc, melanger } from "../noyau/outils.js";
import { Etat } from "../noyau/etat.js";
import { D, RACINE } from "../noyau/donnees.js";
import { SITE } from "../contenu.js";
import { confettis, son } from "../noyau/fx.js";
import { compteARebours } from "./synthese-commun.js";
import { REFLEXES } from "./reflexes.js";

const LETTRES = ["A", "B", "C", "D", "E"];

export function quiz(etape, ctx) {
  const q = D.synthese.quiz, questions = q.questions;
  const d = Etat.etape(6, "quiz").data;
  if (!Array.isArray(d.reponses)) d.reponses = [];
  if (!Number.isInteger(d.index)) d.index = 0;

  const el = h(`<div class="syn quiz-app"><div class="syn-rebours"></div><p class="syn-intro">${T(q.intro)}</p><div class="quiz-zone" id="quiz-zone"></div></div>`);
  el.querySelector(".syn-rebours").appendChild(compteARebours());
  const zone = el.querySelector("#quiz-zone");

  function afficher(focus) {
    if (d.index >= questions.length) ecranResultat(focus);
    else ecranQuestion(d.index, focus);
  }

  function ecranQuestion(index, focus) {
    const question = questions[index];
    const nom = `q-${index}`;
    const form = h(`<form class="quiz-form" novalidate>
      <div class="quiz-prog"><strong>Question ${index + 1} sur ${questions.length}</strong><span class="quiz-jauge"><span style="width:${Math.round(index / questions.length * 100)}%"></span></span></div>
      <fieldset class="quiz-q"><legend tabindex="-1">${T(question.question)}</legend><div class="quiz-choix"></div>
      <div class="quiz-retour" aria-live="polite"></div>
      <div class="quiz-actions"><button type="submit" class="btn couleur">Valider ma réponse</button></div></fieldset></form>`);
    const choixEl = form.querySelector(".quiz-choix");
    question.choix.forEach((texte, i) => {
      choixEl.appendChild(h(`<label class="quiz-opt"><input type="radio" name="${nom}" value="${i}"><span><strong>${LETTRES[i]}.</strong> ${T(texte)}</span></label>`));
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const coche = form.querySelector("input:checked");
      const retour = form.querySelector(".quiz-retour");
      if (!coche) { retour.className = "quiz-retour ko"; retour.textContent = "Choisissez d’abord une réponse."; return; }
      d.reponses[index] = Number(coche.value); Etat.sauver();
      corriger(form, question, d.reponses[index]).focus();
    });
    zone.replaceChildren(form);
    if (Number.isInteger(d.reponses[index])) corriger(form, question, d.reponses[index]);
    if (focus) form.querySelector("legend").focus();
  }

  function corriger(form, question, choix) {
    form.querySelectorAll(".quiz-opt").forEach((label, i) => {
      label.querySelector("input").disabled = true;
      if (i === question.bonne) label.classList.add("bonne");
      else if (i === choix) label.classList.add("mauvaise");
    });
    const radio = form.querySelectorAll("input")[choix]; if (radio) radio.checked = true;
    const juste = choix === question.bonne;
    if (juste) son("ok"); else son("ko");
    const retour = form.querySelector(".quiz-retour");
    retour.className = "quiz-retour " + (juste ? "ok" : "ko");
    retour.innerHTML = `<p><strong>${juste ? ico("check") + " Bonne réponse !" : ico("x") + " Réponse attendue : " + LETTRES[question.bonne] + "."}</strong></p><p>${T(question.explication)}</p>`;
    const dernier = d.index === questions.length - 1;
    const suite = h(`<button type="button" class="btn couleur">${dernier ? "Voir mon résultat" : "Question suivante"} ${ico("next")}</button>`);
    suite.addEventListener("click", () => { d.index += 1; Etat.sauver(); afficher(true); });
    form.querySelector(".quiz-actions").replaceChildren(suite);
    return suite;
  }

  function ecranResultat(focus) {
    const score = questions.reduce((t, question, i) => t + (d.reponses[i] === question.bonne ? 1 : 0), 0);
    // Enregistre le score, marque l'étape faite et clôt le dossier 6 (tampon au QG).
    const fiche = Etat.etape(6, "quiz");
    fiche.e = score; fiche.t = questions.length; fiche.fait = true;
    fiche.rates = questions.filter((question, i) => d.reponses[i] !== question.bonne).map(() => "chaine");
    Etat.clore(6); Etat.sauver();

    const message = q.messages_score.find((m) => score >= m.minimum);
    const recap = h(`<ol class="quiz-recap"></ol>`);
    questions.forEach((question, i) => {
      const juste = d.reponses[i] === question.bonne;
      recap.appendChild(h(`<li><strong class="${juste ? "ok" : "ko"}">${juste ? "✓" : "✗"}</strong> ${T(question.question)}${juste ? "" : ` <span class="doux">— réponse ${LETTRES[question.bonne]}</span>`}</li>`));
    });
    const sec = h(`<section class="carte sombre quiz-resultat">
      <h2 tabindex="-1">Résultat du quiz</h2>
      <p class="quiz-score">${score} / ${questions.length}</p>
      <p>${T(message ? message.texte : "")}</p>
      <p class="message-succes-syn">${ico("stamp")} Dossier 6 clos : votre dossier est validé.</p>
    </section>`);
    const recommencer = h(`<button type="button" class="btn ghost small">${ico("replay")} Recommencer le quiz</button>`);
    recommencer.addEventListener("click", () => { d.index = 0; d.reponses = []; Etat.sauver(); afficher(true); });
    sec.append(h(`<h3>Récapitulatif</h3>`), recap, h(`<div class="syn-actions"></div>`));
    sec.querySelector(".syn-actions").append(recommencer);
    zone.replaceChildren(sec, certificat());
    if (focus) sec.querySelector("h2").focus();
    son("gagne");
    if (!Etat.estMaitre()) setTimeout(() => confettis(140), 300);
  }

  /* ---------- Certificat ---------- */
  function certificat() {
    const c = D.synthese.certificat;
    const choixRefl = (Etat.etape(6, "reflexes").data.choix || []).map((id) => REFLEXES.find((r) => r.id === id)).filter(Boolean);
    const comps = choixRefl.length ? choixRefl.map((r) => r.t) : c.competences;

    const wrap = h(`<section class="certif-wrap">
      <div class="certif-form carte sombre">
        <h2>${ico("medal")} Votre certificat</h2>
        <p class="syn-consigne">${T(c.consigne)}</p>
        <label class="libelle" for="cert-1">Prénom de l’analyste 1</label><input id="cert-1" class="champ" type="text" maxlength="40" autocomplete="off" spellcheck="false">
        <label class="libelle" for="cert-2">Prénom de l’analyste 2 (facultatif)</label><input id="cert-2" class="champ" type="text" maxlength="40" autocomplete="off" spellcheck="false">
        <div class="syn-actions"><button type="button" class="btn primary" id="cert-print">${ico("print")} Imprimer le certificat</button></div>
        <p class="note">${ico("lock")} ${T(c.confidentialite)}</p>
        <p class="message-code" id="cert-msg" role="status"></p>
      </div>
      <div class="certif-apercu"></div>
    </section>`);

    const apercu = h(`<article class="certif">
      <img class="certif-logo" src="${RACINE}assets/img/logo-argos.svg" alt="">
      <p class="certif-sur">Certificat</p>
      <h3 class="certif-titre">${T(c.titre)}</h3>
      <p class="certif-org">${T(c.organisme)}</p>
      <p class="certif-formule">${T(c.formule)}</p>
      <p class="certif-noms" id="certif-noms"> </p>
      <p class="certif-texte" id="certif-texte">${T(c.texte_deux)}</p>
      <ul class="certif-comps">${comps.map((x) => `<li>${T(x)}</li>`).join("")}</ul>
      <div class="certif-bas">
        <p class="certif-date">Délivré le<br><strong>${new Date().toLocaleDateString("fr-CH", { day: "numeric", month: "long", year: "numeric" })}</strong></p>
        <div class="certif-tampon" aria-hidden="true"><span>Cellule<br>ARGOS<br>Dossier clos</span></div>
        <p class="certif-sign"><span class="certif-sign-nom">${esc(c.signature_nom)}</span>${esc(c.signature_titre)}</p>
      </div>
      <p class="certif-mention">${T(c.mention)}</p>
    </article>`);
    wrap.querySelector(".certif-apercu").appendChild(apercu);

    const champs = [wrap.querySelector("#cert-1"), wrap.querySelector("#cert-2")];
    const noms = () => champs.map((ch) => ch.value.trim().slice(0, 40)).filter(Boolean);
    const maj = () => {
      const liste = noms();
      apercu.querySelector("#certif-noms").textContent = liste.join(" et ") || " ";
      apercu.querySelector("#certif-texte").textContent = T(liste.length === 1 ? c.texte_un : c.texte_deux);
      wrap.querySelector("#cert-msg").textContent = "";
    };
    champs.forEach((ch) => ch.addEventListener("input", maj));
    maj();

    wrap.querySelector("#cert-print").addEventListener("click", () => {
      if (!noms().length) { const m = wrap.querySelector("#cert-msg"); m.className = "message-code erreur"; m.textContent = "Saisissez au moins un prénom."; champs[0].focus(); return; }
      imprimerCertificat(c, noms(), comps);
      window.print();
    });
    // Les prénoms disparaissent en quittant la page.
    if (ctx.auNettoyage) ctx.auNettoyage(() => { champs.forEach((ch) => { ch.value = ""; }); });
    return wrap;
  }

  afficher(false);
  return el;
}

function imprimerCertificat(c, noms, comps) {
  const date = new Date().toLocaleDateString("fr-CH", { day: "numeric", month: "long", year: "numeric" });
  document.getElementById("print-sheet").innerHTML = `
    <article class="pc">
      <img class="pc-logo" src="${RACINE}assets/img/logo-argos.svg" alt="">
      <p class="pc-sur">Certificat</p>
      <h1 class="pc-titre">${esc(c.titre)}</h1>
      <p class="pc-org">${esc(c.organisme)}</p>
      <p class="pc-formule">${esc(c.formule)}</p>
      <p class="pc-noms">${esc(noms.join(" et "))}</p>
      <p class="pc-texte">${esc(noms.length === 1 ? c.texte_un : c.texte_deux)}</p>
      <ul class="pc-comps">${comps.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      <div class="pc-bas">
        <p class="pc-date">Délivré le<br><strong>${date}</strong></p>
        <div class="pc-tampon"><span>Cellule<br>ARGOS<br>Dossier clos</span></div>
        <p class="pc-sign"><span>${esc(c.signature_nom)}</span>${esc(c.signature_titre)}</p>
      </div>
      <p class="pc-mention">${esc(c.mention)}</p>
    </article>`;
}
