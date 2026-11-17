// Dossier 2 — Historique de navigation : retrouver le clic fatal du 17 février à 21 h 06.
// Le binôme clique la ligne : seule celle qui mène à un domaine frauduleux est la bonne.

import { h, ico, T, esc } from "../noyau/outils.js";
import { D } from "../noyau/donnees.js";
import { decouperAdresse } from "./faux-navigateur.js";
import { bulle } from "../noyau/ui.js";
import { etincelles, son } from "../noyau/fx.js";

const fJour = new Intl.DateTimeFormat("fr-CH", { weekday: "short", day: "numeric", month: "short" });
const fHeure = new Intl.DateTimeFormat("fr-CH", { hour: "2-digit", minute: "2-digit" });

// Le clic fatal : la seule ligne qui mène à un domaine imité (horizons-jeunesse.co).
const CIBLE = "2027-02-17T21:06";

export function historique(etape, ctx) {
  const données = D.historique;
  let rate = false, fait = false;

  const el = h(`<div class="histo">
    <div class="histo-bulle"></div>
    <p class="histo-periode mono">${esc(données.periode)}</p>
    <div class="histo-cadre"><table class="histo-table">
      <thead><tr><th>Date et heure</th><th>Page visitée</th><th>Adresse</th></tr></thead>
      <tbody></tbody></table></div>
  </div>`);
  el.querySelector(".histo-bulle").appendChild(bulle(
    "Robin a cliqué sur un lien le <b>17 février à 21 h 06</b>. Trouvez cette ligne, puis cliquez-la : vers quel domaine mène-t-elle&nbsp;?", "compacte"));
  const tbody = el.querySelector("tbody");

  for (const e of données.entrees) {
    const d = new Date(e.date);
    const part = decouperAdresse(e.url);
    const tr = h(`<tr class="histo-ligne" tabindex="0" role="button" aria-label="${esc(fJour.format(d))} ${esc(fHeure.format(d))}, ${esc(e.titre)}">
      <td class="histo-dh"><span class="histo-jour">${esc(fJour.format(d))}</span><b>${esc(fHeure.format(d)).replace(":", " h ")}</b></td>
      <td>${T(e.titre)}</td>
      <td class="histo-url mono"><span class="histo-proto">${part.protocole}://</span><span class="histo-sous">${esc(part.sousDomaine)}</span><span class="histo-dom">${esc(part.domaine)}</span><span class="histo-chemin">${esc(part.chemin)}</span></td>
    </tr>`);
    const estCible = e.date === CIBLE;
    const choisir = () => {
      if (fait) return;
      if (estCible) {
        fait = true;
        tr.classList.add("trouve");
        etincelles(tr, 12); son("ok");
        tbody.querySelectorAll(".histo-ligne").forEach((l) => { if (l !== tr) l.classList.add("estompe"); });
        el.querySelector(".histo-bulle").replaceChildren(bulle(
          `Le voilà&nbsp;! À 21 h 06, Robin est allé sur <b>${esc(part.domaine)}</b> — une imitation de l’agence (le vrai site est en <b>.ch</b>). C’est là qu’il a saisi ses identifiants.`, "compacte"));
        ctx.marque(etape.notion, !rate);
        const btn = h(`<button class="btn primary big" type="button">${ico("check")} C’est le clic fatal ${ico("next")}</button>`);
        btn.addEventListener("click", () => ctx.termine(true,
          "Le domaine frauduleux de cette ligne est justement le code de sortie du dossier."));
        el.appendChild(btn);
        btn.scrollIntoView({ block: "center", behavior: "smooth" });
      } else {
        rate = true; son("ko");
        tr.classList.add("faux");
        setTimeout(() => tr.classList.remove("faux"), 600);
        import("../noyau/ui.js").then(({ toast }) => toast(
          `${ico("x")}<span>Pas cette ligne. Cherchez l’heure exacte (21 h 06) et un domaine qui n’est pas le bon.</span>`, "ko"));
      }
    };
    tr.addEventListener("click", choisir);
    tr.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); choisir(); } });
    tbody.appendChild(tr);
  }
  return el;
}
