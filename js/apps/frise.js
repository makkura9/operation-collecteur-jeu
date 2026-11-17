// Dossier 6 — Frise chronologique : remettre les dix événements dans l'ordre.
// Glisser par la poignée, ou boutons ↑/↓. Portée de la première version.

import { h, ico, T, esc, melanger, reduit } from "../noyau/outils.js";
import { D } from "../noyau/donnees.js";
import { son } from "../noyau/fx.js";
import { compteARebours } from "./synthese-commun.js";

export function frise(etape, ctx) {
  const f = D.synthese.frise;
  const parId = {};
  for (const e of f.evenements) parId[e.id] = e;
  if (!ctx.data.frise) ctx.data.frise = { ordre: null, essais: 0 };
  const etat = ctx.data.frise;

  const el = h(`<div class="syn frise-app">
    <div class="syn-rebours"></div>
    <p class="syn-intro">${T(f.intro)}</p>
    <p class="syn-consigne">${T(f.consigne)}</p>
    <p class="sr" id="frise-annonce" aria-live="polite"></p>
    <ol class="frise" aria-label="Événements, du plus ancien au plus récent"></ol>
    <div class="syn-actions"><button class="btn couleur" type="button" id="frise-verifier">Vérifier l’ordre</button></div>
    <div class="bilan-syn" id="frise-bilan" tabindex="-1"></div>
  </div>`);
  el.querySelector(".syn-rebours").appendChild(compteARebours());
  const liste = el.querySelector(".frise"), bilan = el.querySelector("#frise-bilan");
  const annonce = (t) => { el.querySelector("#frise-annonce").textContent = t; };

  function ordreDepart() {
    const ids = f.evenements.map((e) => e.id);
    if (Array.isArray(etat.ordre) && etat.ordre.length === ids.length && ids.every((id) => etat.ordre.includes(id))) return etat.ordre;
    let o;
    do { o = melanger(ids); } while (o.filter((id, i) => id === ids[i]).length > 2);
    return o;
  }
  function sauver() { etat.ordre = [...liste.children].map((li) => li.dataset.id); ctx.sauverData(); }
  function position(li) { return [...liste.children].indexOf(li) + 1; }
  function effacerMarques() { for (const li of liste.children) { li.classList.remove("juste", "faux"); li.querySelector(".marque").textContent = ""; } }

  function deplacer(li, sens) {
    const texte = parId[li.dataset.id].texte;
    if (sens < 0) { const p = li.previousElementSibling; if (!p) { annonce(`Déjà en premier : ${texte}`); return; } liste.insertBefore(p, li.nextElementSibling); }
    else { const s = li.nextElementSibling; if (!s) { annonce(`Déjà en dernier : ${texte}`); return; } liste.insertBefore(s, li); }
    effacerMarques(); sauver(); son("clic");
    annonce(`Position ${position(li)} sur ${liste.children.length} : ${texte}`);
  }

  function activerGlisser(li, poignee) {
    poignee.addEventListener("pointerdown", (ev) => {
      if (ev.button !== 0 || liste.classList.contains("resolue")) return;
      ev.preventDefault();
      try { poignee.setPointerCapture(ev.pointerId); } catch (e) {}
      li.classList.add("en-deplacement");
      let dernierY = ev.clientY, anim = null;
      const milieu = (e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; };
      const reordonner = () => {
        let p = li.previousElementSibling;
        while (p && dernierY < milieu(p)) { liste.insertBefore(p, li.nextElementSibling); p = li.previousElementSibling; }
        let s = li.nextElementSibling;
        while (s && dernierY > milieu(s)) { liste.insertBefore(s, li); s = li.nextElementSibling; }
      };
      const defiler = () => { const m = 70; let pas = 0; if (dernierY < m) pas = -8; else if (dernierY > window.innerHeight - m) pas = 8; if (pas) { window.scrollBy(0, pas); reordonner(); } anim = requestAnimationFrame(defiler); };
      anim = requestAnimationFrame(defiler);
      const suivre = (e) => { dernierY = e.clientY; reordonner(); };
      const fin = () => {
        cancelAnimationFrame(anim);
        poignee.removeEventListener("pointermove", suivre);
        poignee.removeEventListener("pointerup", fin);
        poignee.removeEventListener("pointercancel", fin);
        li.classList.remove("en-deplacement");
        son("clic");
        effacerMarques(); sauver();
      };
      poignee.addEventListener("pointermove", suivre);
      poignee.addEventListener("pointerup", fin);
      poignee.addEventListener("pointercancel", fin);
    });
  }

  function etiquette(ev) {
    const court = ev.texte.length > 58 ? ev.texte.slice(0, 55) + "…" : ev.texte;
    const li = h(`<li data-id="${ev.id}">
      <span class="poignee" aria-hidden="true" title="Faire glisser">${ico("grip")}</span>
      <div class="frise-contenu"><p>${T(ev.texte)}</p>
        <div class="frise-meta"><span class="frise-date">${T(ev.date)}</span><span class="marque"></span></div>
        ${ev.dossier ? `<span class="frise-pastille">Dossier ${ev.dossier}</span>` : ""}</div>
      <div class="frise-boutons"><button type="button" aria-label="Monter : ${esc(court)}" title="Monter">${ico("up")}</button>
        <button type="button" aria-label="Descendre : ${esc(court)}" title="Descendre">${ico("down")}</button></div></li>`);
    const [monter, descendre] = li.querySelectorAll(".frise-boutons button");
    monter.addEventListener("click", () => deplacer(li, -1));
    descendre.addEventListener("click", () => deplacer(li, 1));
    activerGlisser(li, li.querySelector(".poignee"));
    return li;
  }

  for (const id of ordreDepart()) liste.appendChild(etiquette(parId[id]));
  if ((etat.essais || 0) >= f.essais_avant_dates) liste.classList.add("dates-visibles");

  function reussite() {
    liste.classList.add("resolue", "dates-visibles");
    for (const li of liste.children) { li.classList.add("juste"); li.querySelector(".marque").textContent = ""; }
    el.querySelector("#frise-verifier").hidden = true;
    etat.reussie = true; ctx.sauverData();
    el.querySelector(".syn-rebours").replaceChildren(compteARebours());
    bilan.className = "bilan-syn reussi";
    bilan.innerHTML = `<p><strong>${ico("check")} ${T(f.reussite)}</strong></p>
      <div class="notion"><p><strong>À retenir : </strong>${T(f.notion)}</p></div>`;
    son("gagne");
    const b = h(`<button class="btn primary big" type="button">${ico("check")} Continuer ${ico("next")}</button>`);
    b.addEventListener("click", () => { ctx.marque(etape.notion, true); ctx.termine(true, "Le dénouement du dossier est maintenant débloqué."); });
    bilan.appendChild(b);
    bilan.focus();
  }

  el.querySelector("#frise-verifier").addEventListener("click", () => {
    const solution = f.evenements.map((e) => e.id);
    const actuel = [...liste.children].map((li) => li.dataset.id).join(",");
    const dejaVu = etat.dernierVerifie === actuel;
    etat.dernierVerifie = actuel;
    let justes = 0;
    [...liste.children].forEach((li, i) => {
      const juste = li.dataset.id === solution[i];
      if (juste) justes++;
      li.classList.toggle("juste", juste); li.classList.toggle("faux", !juste);
      li.querySelector(".marque").textContent = juste ? "✓" : "✗";
    });
    if (!dejaVu) etat.essais = (etat.essais || 0) + 1;
    if (justes === solution.length) { sauver(); reussite(); return; }
    son("ko"); sauver();
    bilan.className = "bilan-syn partiel";
    bilan.innerHTML = `<p>${justes} événement${justes > 1 ? "s" : ""} sur ${solution.length} à la bonne place. Déplacez les ✗, puis vérifiez à nouveau.</p>`;
    if (dejaVu) bilan.innerHTML += "<p>Cet ordre avait déjà été vérifié : cet essai ne compte pas.</p>";
    if (etat.essais >= f.essais_avant_dates) { liste.classList.add("dates-visibles"); bilan.innerHTML += `<p>${T(f.indice_dates)}</p>`; }
    bilan.focus();
  });

  if (etat.reussie) requestAnimationFrame(reussite);
  return el;
}
