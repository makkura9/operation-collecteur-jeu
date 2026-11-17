// Dossier 3 — Le banc d'essai : combien de temps pour deviner un mot de passe en essayant tout ?
// Un calculateur pour expérimenter (caractères au hasard ou mots tirés au hasard), puis une
// question : quel mot de passe résiste le mieux ? Porté et simplifié de la première version.

import { h, ico, T, esc, melanger } from "../noyau/outils.js";
import { bulle } from "../noyau/ui.js";
import { son } from "../noyau/fx.js";

const AN = 365.25 * 24 * 3600;
const AGE_UNIVERS = 13.8e9 * AN;

function dureeLisible(s) {
  if (s < 1) return "moins d’une seconde";
  const u = [[AN * 1e9, "milliard d’années", "milliards d’années", 1e9 * AN], [AN * 1e6, "million d’années", "millions d’années", 1e6 * AN],
    [AN * 1000, "millénaire", "millénaires", 1000 * AN], [AN, "an", "ans", AN], [86400, "jour", "jours", 86400],
    [3600, "heure", "heures", 3600], [60, "minute", "minutes", 60], [1, "seconde", "secondes", 1]];
  for (const [seuil, sing, plur, taille] of u) {
    if (s >= seuil) { const v = s / taille; const a = v >= 100 ? Math.round(v) : Math.round(v * 10) / 10; return `${a.toLocaleString("fr-CH")} ${a >= 2 ? plur : sing}`; }
  }
  return "moins d’une seconde";
}
function compUnivers(s) {
  const r = s / AGE_UNIVERS;
  if (r >= 1) { const x = r >= 100 ? Math.round(r) : Math.round(r * 10) / 10; return `soit environ ${x.toLocaleString("fr-CH")} fois l’âge de l’Univers`; }
  if (r >= 0.001) return `soit ${(r * 100).toFixed(1)} % de l’âge de l’Univers`;
  return null;
}

export function banc(etape, ctx) {
  const el = h(`<div class="banc">
    <div class="banc-bulle"></div>
    <section class="carte sombre banc-calc">
      <div class="banc-modes" role="radiogroup" aria-label="Type de mot de passe">
        <button class="banc-mode actif" type="button" data-mode="car">Caractères au hasard</button>
        <button class="banc-mode" type="button" data-mode="mots">Mots tirés au hasard</button>
      </div>
      <div class="banc-car">
        <p class="libelle">Quels caractères, et combien&nbsp;?</p>
        <div class="banc-cases">
          <label><input type="checkbox" id="b-min" checked> minuscules (26)</label>
          <label><input type="checkbox" id="b-maj"> MAJUSCULES (26)</label>
          <label><input type="checkbox" id="b-chi"> chiffres (10)</label>
          <label><input type="checkbox" id="b-sym"> symboles (~30)</label>
        </div>
        <label class="libelle" for="b-long">Longueur</label>
        <input id="b-long" class="champ banc-num" type="number" min="1" max="64" value="8">
      </div>
      <div class="banc-mots" hidden>
        <label class="libelle" for="b-liste">Taille de la liste de mots</label>
        <input id="b-liste" class="champ banc-num" type="number" min="1" value="7776">
        <p class="note">7776 = une liste de référence courante.</p>
        <label class="libelle" for="b-nb">Nombre de mots</label>
        <input id="b-nb" class="champ banc-num" type="number" min="1" max="20" value="4">
      </div>
      <div class="banc-vitesse">
        <p class="libelle">Vitesse d’essai (ordre de grandeur)</p>
        <label><input type="radio" name="b-v" value="1e10" checked> Carte graphique : ~10<sup>10</sup>/s</label>
        <label><input type="radio" name="b-v" value="1e5"> Hachage lent : ~10<sup>5</sup>/s</label>
      </div>
      <div class="banc-res" id="banc-res" aria-live="polite"></div>
    </section>
    <div class="banc-q"></div>
  </div>`);
  el.querySelector(".banc-bulle").appendChild(bulle(
    "Ces vitesses supposent que l’attaquant a déjà l’empreinte (après une fuite) et essaie chez lui, sans limite. Jouez avec la longueur&nbsp;!", "compacte"));

  let mode = "car";
  el.querySelectorAll(".banc-mode").forEach((b) => b.addEventListener("click", () => {
    mode = b.dataset.mode;
    el.querySelectorAll(".banc-mode").forEach((x) => x.classList.toggle("actif", x === b));
    el.querySelector(".banc-car").hidden = mode !== "car";
    el.querySelector(".banc-mots").hidden = mode !== "mots";
    calculer();
  }));

  const res = el.querySelector("#banc-res");
  function vitesse() { return parseFloat(el.querySelector('input[name="b-v"]:checked').value); }
  function calculer() {
    let combos;
    if (mode === "car") {
      let taille = 0;
      if (el.querySelector("#b-min").checked) taille += 26;
      if (el.querySelector("#b-maj").checked) taille += 26;
      if (el.querySelector("#b-chi").checked) taille += 10;
      if (el.querySelector("#b-sym").checked) taille += 30;
      const long = parseInt(el.querySelector("#b-long").value, 10) || 0;
      if (!taille || !long) { res.innerHTML = '<p class="note">Choisissez au moins un type et une longueur.</p>'; return; }
      combos = Math.pow(taille, long);
    } else {
      const taille = parseInt(el.querySelector("#b-liste").value, 10) || 0;
      const nb = parseInt(el.querySelector("#b-nb").value, 10) || 0;
      if (!taille || !nb) { res.innerHTML = '<p class="note">Indiquez la taille de liste et le nombre de mots.</p>'; return; }
      combos = Math.pow(taille, nb);
    }
    if (!Number.isFinite(combos)) { res.innerHTML = '<p class="banc-temps">Un temps gigantesque : autant dire infini à notre échelle.</p>'; return; }
    const secondes = combos / 2 / vitesse();
    const comp = compUnivers(secondes);
    res.innerHTML = `<p class="banc-combos">Combinaisons possibles : <b>${combos.toExponential(2).replace("e+", " × 10<sup>").replace(/$/, "</sup>")}</b></p>
      <p class="banc-temps">${ico("clock")} Temps moyen pour le trouver : <b>${dureeLisible(secondes)}</b></p>
      ${comp ? `<p class="note">${comp}</p>` : ""}`;
  }
  el.querySelectorAll(".banc-calc input").forEach((i) => i.addEventListener("input", calculer));
  calculer();

  // Question finale : lequel résiste le mieux ?
  const q = el.querySelector(".banc-q");
  q.appendChild(h(`<h2 class="q q2">Lequel de ces mots de passe est le plus solide&nbsp;?</h2>`));
  const options = [
    { t: "falaise-citron-tambour-orage-velours (cinq mots au hasard)", ok: true },
    { t: "M0ntr1v3! (un mot connu, des chiffres à la place de lettres)", ok: false, fb: "Les remplacements 0→o, 3→e… sont bien connus des attaquants : court et devinable." },
    { t: "Pixel2009 (un prénom d’animal et une année)", ok: false, fb: "C’est justement celui de Robin : trouvé en un instant avec un dictionnaire ciblé." },
    { t: "Azerty123 (des touches voisines et trois chiffres)", ok: false, fb: "Dans toutes les listes de mots de passe courants : tombe immédiatement." },
  ];
  const box = h(`<div class="opts"></div>`);
  let fait = false;
  melanger(options).forEach((o) => {
    const b = h(`<button class="opt" type="button"><span class="opt-t">${T(o.t)}</span><span class="opt-m" aria-hidden="true"></span></button>`);
    b.addEventListener("click", () => {
      if (fait) return; fait = true;
      box.querySelectorAll(".opt").forEach((c) => { c.disabled = true; const t = c.querySelector(".opt-t").textContent; const w = options.find((x) => x.t === t); if (w && w.ok) { c.classList.add("is-ok"); c.querySelector(".opt-m").innerHTML = ico("check"); } });
      if (!o.ok) { b.classList.add("is-ko"); b.querySelector(".opt-m").innerHTML = ico("x"); son("ko"); } else son("ok");
      ctx.marque(etape.notion, o.ok);
      ctx.termine(o.ok, (o.fb ? T(o.fb) + " " : "") + "Une phrase de passe longue, faite de mots au hasard, est facile à retenir et très difficile à deviner. La longueur gagne toujours.");
    });
    box.appendChild(b);
  });
  q.appendChild(box);
  return el;
}
