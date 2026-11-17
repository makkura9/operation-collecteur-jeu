// Faux navigateur : un cadre qui imite une fenêtre de navigateur.
// Le site est servi en HTTPS ; les pages « HTTP » et les domaines frauduleux sont SIMULÉS ici,
// avec une barre d'adresse fictive. Aucune adresse n'est ouverte pour de vrai, aucun formulaire
// ne part nulle part. Repris de la première version.

import { h, ico, esc } from "../noyau/outils.js";

/** Découpe une adresse : protocole, sous-domaines, domaine (2 derniers blocs), chemin. */
export function decouperAdresse(url) {
  const m = /^(https?):\/\/([^/?#]+)(.*)$/i.exec(url);
  if (!m) return { protocole: "", sousDomaine: "", domaine: url, chemin: "" };
  const mots = m[2].split(".");
  const domaine = mots.slice(-2).join(".");
  const sousDomaine = mots.length > 2 ? mots.slice(0, -2).join(".") + "." : "";
  return { protocole: m[1].toLowerCase(), sousDomaine, domaine, chemin: m[3] || "" };
}

export function creerFauxNavigateur({ url, titre = "", contenu = null, securise, domaineEnEvidence = true } = {}) {
  const onglet = h(`<span class="fn-onglet"></span>`);
  const securite = h(`<span class="fn-securite"></span>`);
  const adresse = h(`<span class="fn-url" role="textbox" aria-readonly="true" aria-label="Adresse de la page (simulée)"></span>`);
  const pageEl = h(`<div class="fn-page"></div>`);
  const etat = h(`<div class="fn-etat" aria-live="polite"></div>`);

  const element = h(`<div class="faux-nav" aria-label="Fenêtre de navigateur simulée">
    <div class="fn-barre"><span class="fn-pastilles" aria-hidden="true"><span></span><span></span><span></span></span></div>
    <div class="fn-adresse"></div>
  </div>`);
  element.querySelector(".fn-barre").appendChild(onglet);
  element.querySelector(".fn-adresse").append(securite, adresse);
  element.append(pageEl, etat);

  function montrerEtat(e) {
    const cible = e.target.closest && e.target.closest("[data-lien-reel]");
    if (cible) { etat.textContent = cible.dataset.lienReel; etat.classList.add("visible"); }
  }
  const cacherEtat = () => { etat.classList.remove("visible"); etat.textContent = ""; };
  pageEl.addEventListener("mouseover", montrerEtat);
  pageEl.addEventListener("focusin", montrerEtat);
  pageEl.addEventListener("mouseout", cacherEtat);
  pageEl.addEventListener("focusout", cacherEtat);

  function afficherAdresse(url, forceSecu) {
    const p = decouperAdresse(url);
    const proto = forceSecu || p.protocole || "https";
    securite.className = "fn-securite " + (proto === "http" ? "non-securise" : "securise");
    securite.innerHTML = proto === "http"
      ? ico("warn") + "<span>Non sécurisé</span>"
      : ico("padlock") + '<span class="sr">Connexion HTTPS</span>';
    adresse.innerHTML =
      `<span class="fn-proto">${p.protocole ? p.protocole + "://" : ""}</span>` +
      `<span class="fn-sous">${esc(p.sousDomaine)}</span>` +
      `<span class="${domaineEnEvidence ? "fn-domaine" : "fn-sous"}">${esc(p.domaine)}</span>` +
      `<span class="fn-chemin">${esc(p.chemin)}</span>`;
  }

  function naviguer(url, { titre = "", contenu = null, securise: forceSecu } = {}) {
    onglet.textContent = titre;
    afficherAdresse(url, forceSecu);
    cacherEtat();
    pageEl.innerHTML = "";
    if (contenu) pageEl.append(contenu);
    pageEl.scrollTop = 0;
  }

  naviguer(url || "https://", { titre, contenu, securise });
  return { element, page: pageEl, naviguer };
}
