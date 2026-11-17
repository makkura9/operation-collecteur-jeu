// Registre des pièces d'enquête (les étapes de type « app »).
// Chaque pièce est une fabrique (etape, ctx) => élément. Une pièce « .large » demande un grand écran.

import { partello } from "./partello.js";
import { scanner } from "./scanner.js";
import { messagerie } from "./messagerie.js";
import { historique } from "./historique.js";
import { kit, journal } from "./journaux.js";
import { empreintes } from "./empreintes.js";
import { craquage } from "./craquage.js";
import { banc } from "./banc.js";
import { brouillons } from "./brouillons.js";
import { base64, cesar, vigenere } from "./crypto-outils.js";
import { reseau } from "./reseau.js";
import { frise } from "./frise.js";
import { parades } from "./parades.js";
import { denouement } from "./denouement.js";
import { reflexes } from "./reflexes.js";
import { quiz } from "./quiz.js";

export const apps = {
  partello, scanner, messagerie, historique,
  kit, journal, empreintes, craquage, banc,
  brouillons, base64, cesar, vigenere,
  reseau, frise, parades, denouement, reflexes, quiz,
};
