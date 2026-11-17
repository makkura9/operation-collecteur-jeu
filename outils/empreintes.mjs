// Outil hors-ligne : calcule les « empreintes de contrôle » des réponses que les élèves doivent
// trouver eux-mêmes (fiche cible, clés, lieux…), pour ne jamais écrire ces réponses dans le site.
//   node outils/empreintes.mjs
// Copiez les empreintes affichées dans le fichier de données concerné.
// La règle doit rester identique à empreinteControle() de js/noyau/codes.js.

import { sha256 } from "../js/noyau/sha256.js";

const PREFIXE = "oc2:";
function norm(t) {
  return String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim().replace(/\s+/g, " ");
}
export function empreinte(t) { return sha256(PREFIXE + norm(t)); }

// Groupes de réponses acceptées (une empreinte par variante).
const GROUPES = {
  "fiche.nom": ["Robin Dupont", "Robin"],
  "fiche.ecole": ["2M7", "Classe 2M7", "Gymnase de Montrive", "2M7 Gymnase de Montrive", "2M7 - Gymnase de Montrive"],
  "fiche.role": ["trésorier", "tresorier", "trésorier du voyage", "trésorier de la classe", "trésorier de la cagnotte"],
  "fiche.animal": ["Pixel"],
  "fiche.adoption": ["2019"],
  "fiche.pseudo": ["RobinPxl", "Robin Pxl"],
  "fiche.email": ["robin.dupont@montrivemail.ch"],
  "fiche.voyage": ["Barcelone"],
  "fiche.agence": ["Horizons Jeunesse", "Horizons-Jeunesse", "Horizons"],
  "fiche.naissance": ["14.10.2009", "14/10/2009", "14-10-2009", "14102009", "14 octobre 2009"],
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const sortie = {};
  for (const [cle, variantes] of Object.entries(GROUPES)) {
    sortie[cle] = [...new Set(variantes.map(empreinte))];
  }
  console.log(JSON.stringify(sortie, null, 2));
}
