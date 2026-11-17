// Dossier 4 — Le dossier Brouillons : les 3 messages chiffrés du Collecteur et les réponses de
// Kenzo. On ne fait que les montrer (bruts) ; le déchiffrement se fait avec les outils suivants.

import { h, ico, T, esc } from "../noyau/outils.js";
import { D } from "../noyau/donnees.js";
import { bulle } from "../noyau/ui.js";

export function brouillons(etape, ctx) {
  const d = D.chiffrement;
  const el = h(`<div class="br">
    <div class="br-bulle"></div>
    <div class="br-liste"></div>
    <div class="br-fin"></div>
  </div>`);
  el.querySelector(".br-bulle").appendChild(bulle(
    "Le Collecteur se sert des brouillons de Robin comme d’une boîte aux lettres secrète : lui et sa mule écrivent sans jamais envoyer. Rien ne circule, mais tout est là.", "compacte"));

  const liste = el.querySelector(".br-liste");
  const carte = (etiquette, date, auteur, contenu, classe, note) => h(`<article class="br-msg ${classe || ""}">
    <div class="br-tete"><span class="br-etiq">${esc(etiquette)}</span><span class="doux">${esc(date)}</span></div>
    <p class="br-auteur">${esc(auteur)}</p>
    <pre class="br-contenu">${esc(contenu)}</pre>
    ${note ? `<p class="br-note">${ico("hint")} ${T(note)}</p>` : ""}</article>`);

  liste.append(
    carte("Message chiffré 1", "19 février 2027", "Dossier Brouillons — non envoyé", d.base64.chiffre, "chiffre",
      "Ce texte n’a pas l’air d’être du français… mais il se lit peut-être avec le décodeur Base64."),
    carte("Réponse de Kenzo", "19 février 2027", "Dossier Brouillons — non envoyé",
      "Oui compte ok. C’est quand le virement ? Les 500 c’est sûr ?", "clair", null),
    carte("Message chiffré 2 (12 fragments)", "20 février 2027", "Dossier Brouillons — non envoyé",
      d.cesar.fragments.filter((f) => !f.copie_de).map((f) => `[${f.numero}] ${f.chiffre}`).join("\n"), "chiffre",
      "Découpé en 12 fragments chiffrés par décalage (César). Chaque analyste traite SON numéro, puis la classe remet les fragments dans l’ordre. Les numéros ne donnent pas l’ordre du message."),
    carte("Message chiffré 3", "27 février 2027", "Dossier Brouillons — non envoyé", d.vigenere.chiffre, "chiffre",
      "Chiffré avec Vigenère. " + d.vigenere.indice + " Utilisez le déchiffreur de Vigenère."),
    carte("Réponse de Kenzo", "27 février 2027", "Dossier Brouillons — non envoyé",
      "Ok j’attends le 19 pour transférer comme tu dis.", "clair", null),
  );

  const b = h(`<button class="btn primary big" type="button">${ico("next")} Aux outils de déchiffrement</button>`);
  b.addEventListener("click", () => ctx.termine(true, "Trois messages, trois techniques de plus en plus solides. Commencez par le plus simple : le Base64."));
  el.querySelector(".br-fin").appendChild(b);
  return el;
}
