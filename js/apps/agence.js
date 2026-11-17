// Site de l'agence Horizons Jeunesse, affiché dans le faux navigateur. Contenu : data/agence.json.
// Sert au vrai site et, détourné, à la fausse page de connexion des mails de phishing.
// Porté de la première version.

import { h, ico, T, esc } from "../noyau/outils.js";
import { D, image } from "../noyau/donnees.js";

function photo(fichier, alt, emoji) {
  const cadre = h(`<div class="ag-photo"></div>`);
  const img = document.createElement("img");
  img.src = image(fichier); img.alt = alt || ""; img.loading = "lazy";
  img.addEventListener("error", () => {
    cadre.classList.add("manquante");
    cadre.setAttribute("role", "img"); cadre.setAttribute("aria-label", alt || "");
    cadre.innerHTML = `<span aria-hidden="true">${emoji || "🖼️"}</span>`;
  });
  cadre.appendChild(img);
  return cadre;
}

/**
 * Construit une page du site de l'agence.
 * options.adresse(idPage) : adresse affichée au survol d'un lien.
 * options.aller(idPage)   : clic sur un lien interne.
 * options.connexion(form, message) : branche le formulaire de connexion (sinon message neutre).
 */
export function construirePage(agence, idPage, options) {
  const page = agence.pages[idPage];
  const lien = (texte, vers, classe) => {
    const a = h(`<a href="#" class="${classe || ""}" data-lien-reel="${esc(options.adresse(vers))}">${T(texte)}</a>`);
    a.addEventListener("click", (e) => { e.preventDefault(); options.aller(vers); });
    return a;
  };

  const corps = h(`<div class="ag-corps"></div>`);
  for (const bloc of page.blocs) {
    if (bloc.type === "hero") {
      const sec = h(`<section class="ag-hero"></section>`);
      sec.appendChild(photo(bloc.image, bloc.alt, bloc.emoji));
      const txt = h(`<div class="ag-hero-txt"><h1>${T(bloc.titre)}</h1><p>${T(bloc.texte)}</p></div>`);
      if (bloc.bouton) txt.appendChild(lien(bloc.bouton.texte, bloc.bouton.vers, "ag-bouton"));
      sec.appendChild(txt);
      corps.appendChild(sec);
    } else if (bloc.type === "cartes") {
      const grille = h(`<div class="ag-cartes"></div>`);
      for (const c of bloc.elements) {
        const art = h(`<article class="ag-carte"></article>`);
        art.appendChild(photo(c.image, c.alt, c.emoji));
        const t = h(`<div class="ag-carte-txt"><h3>${T(c.titre)}</h3><p>${T(c.texte)}</p></div>`);
        if (c.vers) t.appendChild(lien("Voir le détail", c.vers));
        art.appendChild(t);
        grille.appendChild(art);
      }
      const sec = h(`<section></section>`);
      if (bloc.titre) sec.appendChild(h(`<h2>${T(bloc.titre)}</h2>`));
      sec.appendChild(grille);
      corps.appendChild(sec);
    } else if (bloc.type === "texte") {
      const sec = h(`<section></section>`);
      sec.appendChild(h(`<${idPage === "accueil" ? "h2" : "h1"}>${T(bloc.titre)}</${idPage === "accueil" ? "h2" : "h1"}>`));
      for (const p of bloc.paragraphes) sec.appendChild(h(`<p>${T(p)}</p>`));
      corps.appendChild(sec);
    } else if (bloc.type === "liste") {
      const sec = h(`<section></section>`);
      if (bloc.titre) sec.appendChild(h(`<h2>${T(bloc.titre)}</h2>`));
      sec.appendChild(h(`<ul class="ag-liste">${bloc.elements.map((e) => `<li>${T(e)}</li>`).join("")}</ul>`));
      corps.appendChild(sec);
    } else if (bloc.type === "contact") {
      const sec = h(`<section><h1>${T(bloc.titre)}</h1></section>`);
      const dl = h(`<dl class="ag-contact"></dl>`);
      for (const [nom, val] of bloc.lignes) dl.append(h(`<dt>${T(nom)}</dt>`), h(`<dd>${T(val)}</dd>`));
      sec.appendChild(dl);
      if (bloc.note) sec.appendChild(h(`<p class="ag-note">${T(bloc.note)}</p>`));
      corps.appendChild(sec);
    } else if (bloc.type === "connexion") {
      const sec = h(`<section><h1>${T(bloc.titre)}</h1><p>${T(bloc.texte)}</p></section>`);
      const message = h(`<p class="ag-message" role="status" hidden></p>`);
      const form = h(`<form class="ag-form" novalidate autocomplete="off">
        <label>Adresse e-mail<input type="email" name="courriel" autocomplete="off" placeholder="prenom.nom@exemple.ch"></label>
        <label>Mot de passe<input type="password" name="secret" autocomplete="off"></label>
        <button type="submit" class="ag-bouton">Se connecter</button></form>`);
      form.appendChild(message);
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (options.connexion) options.connexion(form, message);
        else { message.hidden = false; message.textContent = "Cet espace client n’est pas disponible dans cet environnement pédagogique. Rien n’a été enregistré."; }
      });
      sec.appendChild(form);
      corps.appendChild(sec);
    }
  }

  const menu = h(`<nav class="ag-menu" aria-label="Menu du site"></nav>`);
  for (const entree of agence.menu) {
    const a = lien(entree.texte, entree.id);
    if (entree.id === idPage) a.setAttribute("aria-current", "page");
    menu.appendChild(a);
  }
  const marque = h(`<a href="#" class="ag-marque" data-lien-reel="${esc(options.adresse("accueil"))}">${esc(agence.marque)}<small>${esc(agence.slogan)}</small></a>`);
  marque.addEventListener("click", (e) => { e.preventDefault(); options.aller("accueil"); });
  const entete = h(`<header class="ag-entete"></header>`);
  entete.append(marque, menu);
  const site = h(`<div class="site-agence"></div>`);
  site.append(entete, corps, h(`<footer class="ag-pied">${esc(agence.pied)}</footer>`));
  return site;
}
