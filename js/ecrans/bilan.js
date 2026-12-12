// Bilan : récapitulatif des six dossiers, notions à revoir, synthèse imprimable (A4) et certificat.

import { h, ico, T, esc, dateLongue } from "../noyau/outils.js";
import { Etat } from "../noyau/etat.js";
import { DOSSIERS, NOTIONS, SITE, RANGS } from "../contenu.js";
import { D } from "../noyau/donnees.js";
import { montrerEcran, auNettoyage } from "../main.js";
import { bilanDossier, totalEtoiles, maxEtoiles, notionsARevoir, etoilesDossier } from "../jeu/score.js";
import { qrSvg, adresseSite, cliche } from "../noyau/ui.js";
import { confettis, son } from "../noyau/fx.js";
import { boutonSon } from "./commun.js";

const rang = (etoiles) => { let r = RANGS[0]; RANGS.forEach((x) => { if (etoiles >= x.min) r = x; }); return r.t; };

export function ecranBilan() {
  const total = totalEtoiles(), clos = Etat.nombreClos(), tout = clos === DOSSIERS.length;
  const revoir = notionsARevoir();

  const lignes = DOSSIERS.map((d) => {
    const b = bilanDossier(d);
    const fini = Etat.estClos(d.n);
    return `<li data-css="--c:${d.couleur}"><a href="#/d/${d.id}">
      <span class="tk-n">${ico(d.icone)}</span>
      <span class="tk-t">${T(d.titre)}</span>
      ${fini ? starsSmall(b.etoiles) + `<span class="tk-s">${b.t ? b.e + "/" + b.t : "✓"}</span>`
        : `<span class="tk-todo">à faire</span>`}
    </a></li>`;
  }).join("");

  const el = h(`<section class="bilan">
    <div class="b-head"></div>
    <div class="ticket">
      <div class="lc-row"><span>Rapport d’enquête</span><span>${T(SITE.organisme)}</span></div>
      <label class="tk-nom"><span>Analyste</span>
        <input type="text" maxlength="30" placeholder="Votre nom de code" value="${esc(Etat.equipe)}" aria-label="Votre nom de code"></label>
      <p class="tk-rang">${clos ? T(rang(total)) : "Aucun dossier clos pour l’instant"}</p>
      <div class="tk-big">
        <div><b>${total}</b><span>étoiles sur ${maxEtoiles()}</span></div>
        <div><b>${clos}</b><span>dossiers sur ${DOSSIERS.length}</span></div>
        <div><b>${tout ? "✓" : clos ? "…" : "–"}</b><span>${tout ? "enquête bouclée" : "en cours"}</span></div>
      </div>
      <ul class="tk-list">${lignes}</ul>
      <div class="barcode" aria-hidden="true"></div>
    </div>
    ${revoir.length
      ? `<div class="revoir-card"><h2>${ico("bulb")} À revoir en priorité</h2><ul>${revoir.map((k) => `<li>${T(NOTIONS[k].t)}</li>`).join("")}</ul></div>`
      : clos ? `<div class="revoir-card bravo"><h2>${ico("check")} Rien à revoir&nbsp;!</h2><p>Tout était juste du premier coup. Chapeau, analyste.</p></div>` : ""}
    <button class="btn primary big" type="button" data-act="print">${ico("print")} Imprimer ma synthèse</button>
    <p class="note">Pas d’imprimante ? Choisissez « Enregistrer au format PDF » dans la fenêtre d’impression.</p>
    <div class="b-certif"></div>
    <details class="memo-all"><summary>Relire tout le mémo</summary>${memoComplet()}</details>
    <div class="bilan-qr carte"></div>
  </section>`);

  const tete = h(`<div class="top">
    <a class="icon-btn" href="#/qg" aria-label="Retour au QG">${ico("back")}</a>
    <div class="top-actions"><span class="top-stars">${ico("star", "star")}<b>${total}</b> / ${maxEtoiles()}</span></div></div>`);
  tete.querySelector(".top-actions").appendChild(boutonSon());
  el.querySelector(".b-head").replaceWith(tete);

  // Certificat : disponible dès que le dossier 6 est clos (quiz terminé).
  const certifZone = el.querySelector(".b-certif");
  if (Etat.estClos(6)) {
    certifZone.appendChild(h(`<a class="btn argos big" href="#/d/synthese/quiz">${ico("medal")} Voir mon certificat d’analyste ${ico("next")}</a>`));
  } else {
    certifZone.appendChild(h(`<p class="note b-certif-verrou">${ico("padlock")} Le certificat se débloque en terminant le quiz du dossier 6.</p>`));
  }

  // QR pour rejouer
  const url = adresseSite();
  el.querySelector(".bilan-qr").innerHTML = `${qrSvg(url)}<div><p>Pour rejouer plus tard</p><p class="mono-url">${esc(url.replace(/^https?:\/\//, ""))}</p></div>`;

  el.querySelector(".tk-nom input").addEventListener("input", (e) => { Etat.equipe = e.target.value; });
  el.querySelector('[data-act="print"]').addEventListener("click", () => { construireSynthese(); window.print(); });

  window.addEventListener("beforeprint", construireSynthese);
  auNettoyage(() => window.removeEventListener("beforeprint", construireSynthese));

  montrerEcran(el, "bilan");
  if (tout) { son("gagne"); setTimeout(() => confettis(130), 400); }
}

function starsSmall(n) {
  let out = '<span class="stars">';
  for (let i = 0; i < 3; i++) out += ico("star", "star" + (i < n ? "" : " off"));
  return out + "</span>";
}

function memoComplet() {
  return DOSSIERS.map((d) => `<section class="memo-g" data-css="--c:${d.couleur}">
    <h3><span>${d.n}</span>${T(d.titre)}</h3><dl>${d.memo.map((k) => NOTIONS[k]
      ? `<div><dt>${NOTIONS[k].t}</dt><dd>${NOTIONS[k].d}</dd></div>` : "").join("")}</dl></section>`).join("");
}

/* ---------- Synthèse imprimable (A4) ---------- */
function plainStars(n) { return "★★★".slice(0, n) + "☆☆☆".slice(0, 3 - n); }

function construireSynthese() {
  const total = totalEtoiles(), clos = Etat.nombreClos();
  const revoir = notionsARevoir();
  const aRevoir = new Set(revoir);
  const url = adresseSite();
  const date = new Date().toLocaleDateString("fr-CH", { day: "numeric", month: "long", year: "numeric" });

  const frise = D.synthese.frise.evenements;

  document.getElementById("print-sheet").innerHTML = `
    <article class="ps">
      <header class="ps-head">
        <div class="ps-id">
          <p class="ps-k">${esc(SITE.organisme)} · ${esc(SITE.classe)} · ${esc(SITE.ecole)}</p>
          <h1>Opération Collecteur</h1>
          <p class="ps-sub">Rapport d’enquête &amp; mémo de sécurité</p>
          <dl class="ps-meta">
            <div><dt>Analyste</dt><dd>${Etat.equipe ? esc(Etat.equipe) : '<span class="ps-blank"></span>'}</dd></div>
            <div><dt>Date</dt><dd>${date}</dd></div>
            <div><dt>Résultat</dt><dd>${clos ? `${total} étoiles sur ${maxEtoiles()} · ${clos} dossier(s) clos` : "enquête en cours"}</dd></div>
            ${clos ? `<div><dt>Grade</dt><dd>${esc(rang(total))}</dd></div>` : ""}
          </dl>
        </div>
        <div class="ps-qr">${qrSvg(url)}<p>Pour rejouer</p><p class="ps-url">${esc(url.replace(/^https?:\/\//, ""))}</p></div>
      </header>

      <section class="ps-res"><h2>Mes dossiers</h2>
        <table><thead><tr><th>N°</th><th>Dossier</th><th>Notion</th><th>Étoiles</th><th>Score</th></tr></thead><tbody>
        ${DOSSIERS.map((d) => {
          const b = bilanDossier(d), fini = Etat.estClos(d.n);
          return `<tr><td>${d.n}</td><td><b>${esc(d.titre)}</b></td><td>${esc(d.lieu)}</td>` +
            (fini ? `<td class="ps-st">${plainStars(b.etoiles)}</td><td>${b.t ? b.e + " / " + b.t : "✓"}</td>`
              : `<td colspan="2" class="ps-todo">à faire</td>`) + "</tr>";
        }).join("")}
        </tbody></table></section>

      <section class="ps-rv"><h2>À revoir en priorité</h2>
        ${revoir.length ? `<p>${revoir.map((k) => `<span>${esc(NOTIONS[k].t)}</span>`).join("")}</p>`
          : `<p class="ps-none">${clos === DOSSIERS.length ? "Rien à signaler : tout était juste du premier coup." : "Terminez les dossiers pour compléter ce bilan."}</p>`}
      </section>

      <section class="ps-chaine"><h2>La chaîne de l’attaque</h2>
        <ol class="ps-frise">${frise.map((e) => `<li><span class="ps-fdate">${esc(e.date)}</span><span class="ps-ftxt">${esc(e.texte)}</span></li>`).join("")}</ol>
        <p class="ps-chaine-note">Une attaque est une chaîne : casser un seul maillon l’aurait arrêtée.</p>
      </section>

      <section class="ps-memo"><h2>L’essentiel à retenir</h2><div class="ps-cols">
        ${DOSSIERS.map((d) => `<div class="ps-g"><h3>${d.n} · ${esc(d.titre)}</h3>${d.memo.map((k) => NOTIONS[k]
          ? `<p class="${aRevoir.has(k) ? "rv" : ""}"><b>${NOTIONS[k].t}</b> ${NOTIONS[k].d}</p>` : "").join("")}</div>`).join("")}
      </div></section>

      <footer class="ps-foot"><span>${esc(SITE.organisme)} · Opération Collecteur</span><span>${esc(url.replace(/^https?:\/\//, ""))}</span></footer>
    </article>`;
}
