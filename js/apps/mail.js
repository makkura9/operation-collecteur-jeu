// Lecture d'un message de MontriveMail et ouverture des liens dans un faux navigateur.
// Les formulaires des fausses pages n'envoient RIEN : ils affichent un message pédagogique.
// Porté de la première version.

import { h, ico, T, esc, dateHeure } from "../noyau/outils.js";
import { D } from "../noyau/donnees.js";
import { fenetre } from "../noyau/ui.js";
import { creerFauxNavigateur, decouperAdresse } from "./faux-navigateur.js";
import { construirePage } from "./agence.js";

/* ---------- Lecture d'un message ---------- */
export function creerLecteur(mail, { auClicLien } = {}) {
  const etat = h(`<div class="mm-etat" aria-live="polite"></div>`);
  const corps = h(`<div class="mm-corps-mail"></div>`);
  for (const paragraphe of mail.corps) {
    const ligne = h(`<p></p>`);
    for (const bout of paragraphe.split(/(\[\[l\d+\]\])/)) {
      const m = /^\[\[(l\d+)\]\]$/.exec(bout);
      if (m) {
        const lien = mail.liens[m[1]];
        const a = h(`<a href="#" class="mm-lien" data-lien-reel="${esc(lien.reel)}">${T(lien.texte)}</a>`);
        a.addEventListener("click", (e) => { e.preventDefault(); if (auClicLien) auClicLien(lien, a); });
        ligne.appendChild(a);
      } else if (bout) ligne.append(document.createTextNode(T(bout)));
    }
    corps.appendChild(ligne);
  }

  const lecteur = h(`<article class="mm-lecteur">
    <h2 class="mm-objet">${T(mail.objet)}</h2>
    <dl class="mm-entete-mail">
      <dt>De</dt><dd><strong>${esc(mail.de.nom)}</strong> <span class="mm-adresse">&lt;${esc(mail.de.adresse)}&gt;</span></dd>
      <dt>À</dt><dd>${esc(mail.a)}</dd>
      <dt>Date</dt><dd>${dateHeure(mail.date)}</dd>
    </dl></article>`);
  lecteur.append(corps, etat);

  const montrer = (e) => { const c = e.target.closest && e.target.closest("[data-lien-reel]"); if (c) { etat.textContent = c.dataset.lienReel; etat.classList.add("visible"); } };
  const cacher = () => { etat.classList.remove("visible"); etat.textContent = ""; };
  lecteur.addEventListener("mouseover", montrer);
  lecteur.addEventListener("focusin", montrer);
  lecteur.addEventListener("mouseout", cacher);
  lecteur.addEventListener("focusout", cacher);
  return lecteur;
}

/* ---------- Pages ouvertes par les liens ---------- */
function messageFinal(def, adresse, fermer, neutre = false) {
  const domaine = decouperAdresse(adresse).domaine;
  const boite = h(`<div class="pf-message ${neutre ? "neutre" : ""}"></div>`);
  if (neutre) {
    boite.append(h(`<h2>Simulation</h2>`), h(`<p>${T(def)}</p>`));
  } else {
    boite.append(
      h(`<div class="pf-alerte">${ico("warn")}</div>`),
      h(`<h2>${T(def.titre)}</h2>`),
      h(`<p class="pf-gras">${T(def.texte)}</p>`),
      h(`<ul>${def.conseils.map((c) => `<li>${T(c.replace("{domaine}", domaine))}</li>`).join("")}</ul>`),
    );
  }
  const b = h(`<button class="btn" type="button">Retour à la messagerie</button>`);
  b.addEventListener("click", fermer);
  boite.appendChild(b);
  return boite;
}

function creerPageFausse(def, surEnvoi) {
  const form = h(`<form class="pf-form" novalidate autocomplete="off"></form>`);
  for (const c of def.champs) {
    form.appendChild(h(`<label class="pf-champ">${T(c.libelle)}<input type="${c.type === "password" ? "password" : "text"}" name="${esc(c.nom)}" autocomplete="off" spellcheck="false" placeholder="${esc(c.placeholder || "")}"></label>`));
  }
  form.appendChild(h(`<button type="submit" class="pf-bouton">${T(def.bouton)}</button>`));
  form.addEventListener("submit", (e) => { e.preventDefault(); surEnvoi(); });
  const site = h(`<div class="pf-site" data-css="--marque:${def.couleur}"></div>`);
  site.appendChild(h(`<header class="pf-entete">${esc(def.marque)}</header>`));
  const contenu = h(`<div class="pf-contenu"><h1>${T(def.titre)}</h1></div>`);
  if (def.texte) contenu.appendChild(h(`<p>${T(def.texte)}</p>`));
  if (def.montant) contenu.appendChild(h(`<p class="pf-montant">Montant : ${esc(def.montant)}</p>`));
  contenu.appendChild(form);
  site.appendChild(contenu);
  return site;
}

/** Ouvre la page visée par un lien, dans un faux navigateur. */
export function ouvrirPageDuLien(lien) {
  const pages = D.pagesFausses, agence = D.agence;
  const corps = h(`<div class="pf-wrap"><p class="pf-bandeau">${ico("warn")} ${T(pages.bandeau)}</p><div class="pf-nav"></div></div>`);
  const dlg = fenetre("Page web simulée", corps, { icone: "browser", classe: "pf-fenetre" });
  const fermer = () => dlg.close();

  let navigateur, securise = "https", titre = "Page simulée", contenu;
  if (lien.page === "legitime") {
    titre = pages.page_legitime.titre;
    contenu = h(`<div class="pf-site" data-css="--marque:#4a5f8a"><header class="pf-entete">${esc(decouperAdresse(lien.reel).domaine)}</header>
      <div class="pf-contenu"><h1>${T(pages.page_legitime.titre)}</h1><p>${T(pages.page_legitime.texte)}</p></div></div>`);
  } else if (lien.page === "portail-http") {
    securise = "http";
    const p = pages.portail_http;
    titre = `${p.titre} — ${p.marque}`;
    contenu = creerPageFausse(
      { marque: `${p.marque} · ${p.sous_titre}`, couleur: "#7a4a1a", titre: p.titre, texte: p.texte, bouton: "Se connecter",
        champs: [{ nom: "identifiant", libelle: "Adresse e-mail", type: "text" }, { nom: "secret", libelle: "Mot de passe", type: "password" }] },
      () => navigateur.naviguer(lien.reel, { titre, securise, contenu: messageFinal(p.message, lien.reel, fermer, true) }));
  } else if (lien.page === "connexion-agence") {
    titre = `Espace client — ${agence.marque}`;
    contenu = construirePage(agence, "espace-client", {
      adresse: () => lien.reel, aller: () => {},
      connexion: () => navigateur.naviguer(lien.reel, { titre, securise, contenu: messageFinal(pages.message_final, lien.reel, fermer) }),
    });
  } else {
    const def = pages.pages[lien.page];
    titre = `${def.titre} — ${def.marque}`;
    contenu = creerPageFausse(def, () => navigateur.naviguer(lien.reel, { titre, securise, contenu: messageFinal(pages.message_final, lien.reel, fermer) }));
  }

  navigateur = creerFauxNavigateur({ url: lien.reel, titre, contenu, securise });
  corps.querySelector(".pf-nav").appendChild(navigateur.element);
  const cible = corps.querySelector("input, button");
  if (cible) cible.focus({ preventScroll: true });
}
