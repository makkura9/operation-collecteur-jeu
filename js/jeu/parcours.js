// Parcours : une route sinueuse de « stations » avec Iris qui se déplace de l'une à l'autre.
// Repris de la carte de « Requête Express ». Sert à deux échelles :
//   - au QG, les 6 dossiers ;
//   - dans un dossier, ses étapes.
// `position` mémorise où était Iris, pour l'animer jusqu'à la station courante au retour.

import { h, ico, T, reduit, etoilesHtml } from "../noyau/outils.js";
import { son } from "../noyau/fx.js";

/**
 * @param {Array} stations  descripteurs { kicker, titre, sous, icone, couleur, etat, stars,
 *                          scoreTexte, href, cta, verrou }
 * @param {Object} options  { position: {get,set}, aria }
 * @returns {{ el, relayout, detruire }}
 */
export function construireParcours(stations, { position = null, aria = "Parcours", surBloque = null } = {}) {
  const courant = stations.findIndex((s) => s.etat === "courant" || s.etat === "ouvert" || s.etat === "verrouille");
  const idxCourant = courant < 0 ? stations.length : courant;

  const li = stations.map((s, i) => {
    const classe = ["station", "e-" + s.etat, i === idxCourant ? "is-next" : ""].join(" ").trim();
    const badge = s.etat === "clos" ? `<span class="st-check">${ico("check")}</span>` : "";
    let bas;
    if (s.etat === "clos" && s.stars != null) {
      bas = etoilesHtml(s.stars) + (s.scoreTexte ? `<span class="st-sc">${T(s.scoreTexte)}</span>` : "");
    } else if (s.etat === "verrouille") {
      bas = `<span class="st-go verrou">${ico("padlock")} ${T(s.cta || "Code requis")}</span>`;
    } else {
      bas = `<span class="st-go">${T(s.cta || (i === idxCourant ? "Commencer" : "À faire"))}</span>`;
    }
    const node = `<span class="st-node">${ico(s.icone)}${badge}</span>`;
    const info = `<span class="st-info"><span class="st-k">${T(s.kicker)}</span>` +
      `<span class="st-t">${T(s.titre)}</span>` +
      (s.sous ? `<span class="st-s">${T(s.sous)}</span>` : "") + bas + "</span>";
    // Station bloquée (étape pas encore débloquée) : un bouton qui explique, pas un lien.
    const corps = s.bloque
      ? `<button class="st-btn" type="button" data-bloque aria-disabled="true">${node}${info}</button>`
      : `<a class="st-btn" href="${s.href}">${node}${info}</a>`;
    return `<li class="${classe}" data-css="--c:${s.couleur || "#FFD23F"}">${corps}</li>`;
  }).join("");

  const el = h(`<div class="route" role="navigation" aria-label="${T(aria)}">
    <svg class="route-svg" aria-hidden="true"><path class="r-bg"/><path class="r-done"/></svg>
    <ol class="stations">${li}</ol>
    <div class="parcours-marker" aria-hidden="true">${ico("iris")}</div></div>`);

  el.querySelectorAll("[data-bloque]").forEach((b) => b.addEventListener("click", () => { if (surBloque) surBloque(); }));

  const svg = el.querySelector(".route-svg");
  const bg = el.querySelector(".r-bg"), done = el.querySelector(".r-done"), marqueur = el.querySelector(".parcours-marker");
  let longueurs = [], raf = 0, ro = null;

  function placer(longueur) {
    const p = bg.getPointAtLength(longueur);
    marqueur.style.transform = `translate(${p.x - 22}px,${p.y - 86}px)`;
  }

  function layout(animer) {
    const r = el.getBoundingClientRect();
    const noeuds = Array.prototype.map.call(el.querySelectorAll(".st-node"), (n) => {
      const rr = n.getBoundingClientRect();
      return [rr.left - r.left + rr.width / 2, rr.top - r.top + rr.height / 2];
    });
    if (noeuds.length < 1) return;
    svg.setAttribute("viewBox", `0 0 ${r.width} ${r.height}`);
    let d = `M${noeuds[0][0]} ${noeuds[0][1]}`;
    longueurs = [0];
    for (let i = 1; i < noeuds.length; i++) {
      const a = noeuds[i - 1], b = noeuds[i], k = (b[1] - a[1]) * 0.95;
      d += `C${a[0]} ${a[1] + k} ${b[0]} ${b[1] - k} ${b[0]} ${b[1]}`;
      bg.setAttribute("d", d);
      longueurs.push(bg.getTotalLength());
    }
    done.setAttribute("d", d);
    const total = longueurs[longueurs.length - 1] || 0;
    const cible = Math.min(idxCourant, noeuds.length - 1);
    const lCible = longueurs[cible] || 0;
    done.style.strokeDasharray = total;
    const pos = position ? position.get() : null;
    const depart = animer && pos != null && pos !== idxCourant && !reduit ? Math.min(pos, noeuds.length - 1) : cible;
    cancelAnimationFrame(raf);
    placer(longueurs[depart] || 0);
    done.style.strokeDashoffset = total - (longueurs[depart] || 0);
    if (depart !== cible) {
      const t0 = performance.now(), duree = 1200, l0 = longueurs[depart], l1 = lCible;
      raf = requestAnimationFrame(function etape(now) {
        const t = Math.min((now - t0 - 320) / duree, 1);
        if (t > 0) {
          const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          const l = l0 + (l1 - l0) * e;
          placer(l);
          done.style.strokeDashoffset = total - l;
        }
        if (t < 1) raf = requestAnimationFrame(etape);
        else son("blip");
      });
    }
    if (position) position.set(idxCourant);
  }

  // Premier calcul après insertion dans la page (les tailles doivent être connues).
  requestAnimationFrame(() => {
    layout(true);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (el.isConnected) layout(false); });
    if (window.ResizeObserver) { ro = new ResizeObserver(() => layout(false)); ro.observe(el); }
  });

  return {
    el,
    relayout: () => layout(false),
    detruire: () => { cancelAnimationFrame(raf); if (ro) ro.disconnect(); },
    stationCourante: () => el.querySelectorAll(".station")[idxCourant] || null,
  };
}
