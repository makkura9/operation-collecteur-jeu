// Dossier 6 — Failles et parades : relier chaque faille de Robin à la parade qui l'aurait évitée.
// Une liste déroulante par faille. Portée de la première version.

import { h, ico, T, esc, melanger } from "../noyau/outils.js";
import { D } from "../noyau/donnees.js";
import { son } from "../noyau/fx.js";
import { compteARebours } from "./synthese-commun.js";

export function parades(etape, ctx) {
  const p = D.synthese.parades;
  if (!ctx.data.parades) ctx.data.parades = { choix: {} };
  const etat = ctx.data.parades;
  const selecteurs = {};
  const ordre = melanger(p.paires);

  const el = h(`<div class="syn parades-app">
    <div class="syn-rebours"></div>
    <p class="syn-intro">${T(p.intro)}</p>
    <p class="syn-consigne">${T(p.consigne)}</p>
    <ol class="liste-failles"></ol>
    <div class="syn-actions"><button class="btn couleur" type="button" id="par-verifier">Vérifier mes parades</button></div>
    <div class="bilan-syn" id="par-bilan" tabindex="-1"></div>
  </div>`);
  el.querySelector(".syn-rebours").appendChild(compteARebours());
  const liste = el.querySelector(".liste-failles"), bilan = el.querySelector("#par-bilan");

  p.paires.forEach((paire, i) => {
    const sel = h(`<select class="champ" id="parade-${paire.id}"><option value="">— Choisissez une parade —</option></select>`);
    for (const q of ordre) sel.appendChild(h(`<option value="${q.id}">${T(q.parade)}</option>`));
    if (etat.choix[paire.id]) sel.value = etat.choix[paire.id];
    sel.addEventListener("change", () => { etat.choix[paire.id] = sel.value; carte.classList.remove("juste", "faux"); carte.querySelector(".retour").textContent = ""; ctx.sauverData(); });
    selecteurs[paire.id] = sel;
    const carte = h(`<li class="faille" data-id="${paire.id}">
      <p class="titre-faille"><span class="faille-num">Faille ${i + 1}</span>${T(paire.faille)}</p>
      <label class="libelle" for="parade-${paire.id}">Parade qui l’aurait évitée :</label>
      <p class="retour" aria-live="polite"></p></li>`);
    carte.insertBefore(sel, carte.querySelector(".retour"));
    liste.appendChild(carte);
  });

  function verifier(depuisBouton) {
    const choisies = Object.values(etat.choix).filter(Boolean);
    const doublons = choisies.length !== new Set(choisies).size;
    let justes = 0, vides = 0;
    for (const paire of p.paires) {
      const carte = liste.querySelector(`.faille[data-id="${paire.id}"]`);
      const retour = carte.querySelector(".retour");
      const choix = selecteurs[paire.id].value;
      retour.textContent = ""; carte.classList.remove("juste", "faux");
      if (!choix) { vides++; continue; }
      if (choix === paire.id) {
        justes++; carte.classList.add("juste");
        retour.innerHTML = `<strong>${ico("check")} Bonne parade. </strong>${T(paire.explication)} <span class="faille-pastille">Dossier ${paire.dossier}</span>`;
      } else { carte.classList.add("faux"); retour.innerHTML = `<strong>${ico("x")} Cette parade ne corrige pas cette faille.</strong> Cherchez-en une autre.`; }
    }
    etat.reussie = justes === p.paires.length;
    ctx.sauverData();
    if (etat.reussie) {
      if (depuisBouton) son("gagne");
      bilan.className = "bilan-syn reussi";
      bilan.innerHTML = `<p><strong>${ico("check")} ${T(p.reussite)}</strong></p><div class="notion"><p><strong>À retenir : </strong>${T(p.notion)}</p></div>`;
      const b = h(`<button class="btn primary big" type="button">${ico("check")} Continuer ${ico("next")}</button>`);
      b.addEventListener("click", () => { ctx.marque(etape.notion, true); ctx.termine(true, "Chaque faille avait sa parade. La sécurité est une chaîne."); });
      bilan.appendChild(b);
    } else {
      if (depuisBouton) son("ko");
      bilan.className = "bilan-syn partiel";
      bilan.innerHTML = `<p>${justes} parade${justes > 1 ? "s" : ""} juste${justes > 1 ? "s" : ""} sur ${p.paires.length}.</p>`;
      if (vides) bilan.innerHTML += `<p>Il reste ${vides} faille${vides > 1 ? "s" : ""} sans parade.</p>`;
      if (doublons) bilan.innerHTML += "<p>Une même parade est choisie pour plusieurs failles : chacune sert une seule fois.</p>";
    }
    if (depuisBouton) bilan.focus();
  }

  el.querySelector("#par-verifier").addEventListener("click", () => verifier(true));
  if (Object.keys(etat.choix).length) verifier(false);
  return el;
}
