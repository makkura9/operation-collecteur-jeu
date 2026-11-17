// Dossier 2 — Scanner d'adresses : lire un nom de domaine. Le domaine se lit juste avant le
// premier « / », ce sont les deux derniers blocs. Six manches pour muscler l'œil avant le tri.

import { h, ico, T, esc, melanger } from "../noyau/outils.js";
import { etincelles, son } from "../noyau/fx.js";

const MANCHES = [
  { url: "https://horizons-jeunesse.ch/espace-client", bon: "horizons-jeunesse.ch",
    choix: ["horizons-jeunesse.ch", "espace-client", "horizons", "ch"],
    fb: "Le vrai site de l’agence. Le domaine, ce sont les deux derniers blocs avant le « / »." },
  { url: "https://horizons-jeunesse.ch.verification-client.co/dossier", bon: "verification-client.co",
    choix: ["verification-client.co", "horizons-jeunesse.ch", "horizons-jeunesse", "dossier"],
    fb: "Piège ! Ça commence par « horizons-jeunesse.ch », mais le vrai domaine est juste avant le « / » : verification-client.co." },
  { url: "expediteur : facturation@horizons-jeunesse.co", bon: "horizons-jeunesse.co",
    choix: ["horizons-jeunesse.co", "horizons-jeunesse.ch", "facturation", "co"],
    fb: "Dans une adresse e-mail, le domaine suit le « @ » : ici .co, pas .ch. Un seul caractère, et c’est un autre site." },
  { url: "https://ebanking.banque-montrive.ch/connexion", bon: "banque-montrive.ch",
    choix: ["banque-montrive.ch", "ebanking.banque-montrive.ch", "ebanking", "connexion"],
    fb: "« ebanking » n’est qu’un sous-domaine : le vrai domaine reste banque-montrive.ch. Celui-ci est légitime." },
  { url: "https://banque-montrive-securite.ch/identite", bon: "banque-montrive-securite.ch",
    choix: ["banque-montrive-securite.ch", "banque-montrive.ch", "banque-montrive", "securite"],
    fb: "Un mot ajouté après un tiret, et c’est un autre domaine : banque-montrive-securite.ch n’est pas banque-montrive.ch." },
  { url: "https://montrivemail-assistance.ch/espace", bon: "montrivemail-assistance.ch",
    choix: ["montrivemail-assistance.ch", "montrivemail.ch", "montrivemail", "assistance"],
    fb: "La vraie messagerie, c’est montrivemail.ch. Ici, un tiret et un mot de plus : un domaine différent, même en .ch." },
];

export function scanner(etape, ctx) {
  let i = 0;
  const el = h(`<div class="scan">
    <div class="scan-compteur"></div>
    <div class="scan-carte"></div>
    <p class="mini-fb" aria-live="polite"></p>
    <div class="scan-suite"></div>
  </div>`);
  const compteur = el.querySelector(".scan-compteur");
  const carte = el.querySelector(".scan-carte");
  const fb = el.querySelector(".mini-fb");
  const suite = el.querySelector(".scan-suite");

  function manche() {
    const m = MANCHES[i];
    fb.className = "mini-fb"; fb.textContent = "";
    suite.innerHTML = "";
    compteur.innerHTML = `${ico("loupe")} Adresse ${i + 1} / ${MANCHES.length} — <b>quel est le vrai domaine ?</b>`;
    carte.innerHTML = `<p class="scan-url mono">${esc(m.url)}</p>`;
    const chips = h(`<div class="scan-chips"></div>`);
    let rate = false;
    melanger(m.choix).forEach((c) => {
      const b = h(`<button class="scan-chip mono" type="button">${esc(c)}</button>`);
      b.addEventListener("click", () => {
        if (b.disabled) return;
        if (c === m.bon) {
          b.classList.add("ok"); etincelles(b, 8); son("ok");
          chips.querySelectorAll("button").forEach((x) => { x.disabled = true; });
          ctx.marque(etape.notion, !rate);
          fb.className = "mini-fb ok"; fb.innerHTML = `${ico("check")}<span>${T(m.fb)}</span>`;
          const btn = h(`<button class="btn couleur" type="button">${i < MANCHES.length - 1 ? "Adresse suivante" : "Terminer"} ${ico("next")}</button>`);
          btn.addEventListener("click", () => { i++; if (i < MANCHES.length) manche(); else fini(); });
          suite.appendChild(btn);
          setTimeout(() => btn.focus({ preventScroll: true }), 40);
        } else {
          rate = true; b.disabled = true; b.classList.add("ko"); son("ko");
          fb.className = "mini-fb ko"; fb.innerHTML = `${ico("x")}<span>Pas celui-ci. Repérez le dernier bloc juste avant le « / » (ou après le « @ »).</span>`;
        }
      });
      chips.appendChild(b);
    });
    carte.appendChild(chips);
  }

  function fini() {
    son("gagne");
    ctx.termine(null, "Vous lisez un domaine d’un coup d’œil. Gardez cet œil pour le tri des messages&nbsp;: les pièges jouent tous là-dessus.");
  }

  manche();
  return el;
}
