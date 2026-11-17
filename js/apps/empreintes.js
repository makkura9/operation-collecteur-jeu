// Dossier 3 — La machine à empreintes : comprendre le hachage (SHA-256) avant d'ouvrir la fuite.
// On tape un mot, on voit son empreinte ; une lettre de plus, et tout change. Et c'est à sens unique.

import { h, ico, T, esc, melanger } from "../noyau/outils.js";
import { sha256 } from "../noyau/sha256.js";
import { bulle } from "../noyau/ui.js";
import { son } from "../noyau/fx.js";

/** Affiche une empreinte en colorant chaque quartet (pour « voir » les différences). */
function empreinteHtml(hex, ref) {
  let out = "";
  for (let i = 0; i < hex.length; i++) {
    const diff = ref && hex[i] !== ref[i] ? " diff" : "";
    out += `<span class="emp-c${diff}">${hex[i]}</span>`;
  }
  return out;
}

export function empreintes(etape, ctx) {
  const el = h(`<div class="emp">
    <div class="emp-bulle"></div>
    <div class="emp-machine">
      <label class="libelle" for="emp-in">Tapez un mot de passe</label>
      <input id="emp-in" class="champ mono" type="text" autocomplete="off" spellcheck="false" placeholder="azerty123" value="azerty123">
      <div class="emp-fleche">${ico("down")}<span>empreinte SHA-256</span></div>
      <output class="emp-sortie mono" id="emp-out"></output>
    </div>
    <div class="emp-compare">
      <button class="btn small ghost" type="button" id="emp-lettre">${ico("plus")} Changer une seule lettre</button>
      <p class="emp-compare-note note" hidden></p>
    </div>
    <div class="emp-q"></div>
  </div>`);
  el.querySelector(".emp-bulle").appendChild(bulle(
    "Une <b>empreinte</b> résume un texte en 64 signes. Changez une lettre, et observez : elle change du tout au tout.", "compacte"));

  const input = el.querySelector("#emp-in"), sortie = el.querySelector("#emp-out");
  let refHex = null;
  function maj(compare) {
    const hex = sha256(input.value);
    sortie.innerHTML = empreinteHtml(hex, compare ? refHex : null);
    return hex;
  }
  input.addEventListener("input", () => { refHex = null; el.querySelector(".emp-compare-note").hidden = true; maj(false); });
  maj(false);

  el.querySelector("#emp-lettre").addEventListener("click", () => {
    refHex = sha256(input.value);
    // Ajoute un caractère pour montrer l'avalanche.
    input.value = input.value + "!";
    maj(true);
    son("clic");
    const note = el.querySelector(".emp-compare-note");
    note.hidden = false;
    note.innerHTML = "Presque tous les signes ont changé (en couleur). Pourtant, on n’a ajouté qu’un «&nbsp;!&nbsp;». Impossible de deviner le mot d’origine à partir de l’empreinte.";
  });

  // Question : à sens unique ?
  const q = el.querySelector(".emp-q");
  q.appendChild(h(`<h2 class="q q2">Le forum ne gardait que l’empreinte du mot de passe. Comment le Collecteur l’a-t-il retrouvé&nbsp;?</h2>`));
  const options = [
    { t: "En calculant l’empreinte de mots de passe probables jusqu’à retrouver la même", ok: true },
    { t: "En « déchiffrant » l’empreinte avec une clé secrète", ok: false, fb: "Non : une empreinte ne se déchiffre pas, le hachage est à sens unique." },
    { t: "SHA-256 est cassé : un calcul inverse redonne le mot de passe", ok: false, fb: "Non : on ne revient pas en arrière. On devine, puis on compare les empreintes." },
    { t: "Le forum gardait aussi les mots de passe en clair", ok: false, fb: "Non, seulement les empreintes. Mais un mot de passe prévisible se retrouve quand même." },
  ];
  const box = h(`<div class="opts"></div>`);
  let fait = false;
  melanger(options).forEach((o) => {
    const b = h(`<button class="opt" type="button"><span class="opt-t">${T(o.t)}</span><span class="opt-m" aria-hidden="true"></span></button>`);
    b.addEventListener("click", () => {
      if (fait) return; fait = true;
      [...box.children].forEach((c, i) => { c.disabled = true; });
      box.querySelectorAll(".opt").forEach((c) => { const t = c.querySelector(".opt-t").textContent; const win = options.find((x) => x.t === t); if (win && win.ok) { c.classList.add("is-ok"); c.querySelector(".opt-m").innerHTML = ico("check"); } });
      if (!o.ok) { b.classList.add("is-ko"); b.querySelector(".opt-m").innerHTML = ico("x"); son("ko"); } else son("ok");
      ctx.marque(etape.notion, o.ok);
      ctx.termine(o.ok, (o.fb ? T(o.fb) + " " : "") + "Une empreinte ne se déchiffre pas, mais un mot de passe prévisible se retrouve en comparant des candidats. C’est l’attaque de la fuite ArenaZone.");
    });
    box.appendChild(b);
  });
  q.appendChild(box);
  return el;
}
