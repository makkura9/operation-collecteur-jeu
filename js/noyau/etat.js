// Progression de l'élève, mémorisée dans le navigateur uniquement (aucune donnée n'est envoyée).
//
// Trois espaces :
//  - « oc2.etat » (localStorage) : dossiers ouverts et clos, étapes réussies, scores, nom de code ;
//  - « oc2.ouvertures » (sessionStorage) : dossiers ouverts par un code, UNIQUEMENT si le réglage
//    ouverture_par_onglet est vrai (data/config.json) : le code d'entrée est alors redemandé dans
//    chaque nouvel onglet (utile si plusieurs élèves partagent un ordinateur) ;
//  - « oc2.maitre » (sessionStorage) : le code maître de l'enseignant ne vaut que pour l'onglet
//    courant ; un poste d'élève dépanné avec ce code ne reste pas ouvert une fois l'onglet fermé.
//
// Tout est enveloppé dans try/catch : si le stockage est indisponible (navigation privée, réglages
// du navigateur), le site fonctionne quand même grâce à une copie en mémoire.

const CLE = "oc2.etat";
const CLE_OUVERTURES = "oc2.ouvertures";
const CLE_MAITRE = "oc2.maitre";
const VERSION = 1;

// Les sons sont actifs par défaut ; « sonChoisi » retient que l'élève a lui-même tranché.
const vide = () => ({ v: VERSION, equipe: "", son: true, sonChoisi: false, d: {} });

let parOnglet = false;
let etat = vide();
let ouverturesOnglet = {};
let maitreMemoire = false;

function lire(espace, cle) {
  try {
    const brut = window[espace].getItem(cle);
    return brut ? JSON.parse(brut) : null;
  } catch (erreur) {
    return null;
  }
}

function ecrire(espace, cle, valeur) {
  try {
    window[espace].setItem(cle, JSON.stringify(valeur));
  } catch (erreur) { /* stockage indisponible : la copie en mémoire suffit pour la visite */ }
}

export const Etat = {
  /** À appeler une fois au démarrage, avec le contenu de data/config.json. */
  configurer(config) {
    parOnglet = Boolean(config && config.ouverture_par_onglet);
    const sauve = lire("localStorage", CLE);
    etat = sauve && sauve.v === VERSION && sauve.d ? { ...vide(), ...sauve } : vide();
    // Ancien réglage « sons coupés par défaut » : tant que personne n'a choisi, on les active.
    if (!etat.sonChoisi) etat.son = true;
    ouverturesOnglet = lire("sessionStorage", CLE_OUVERTURES) || {};
  },

  sauver() {
    ecrire("localStorage", CLE, etat);
  },

  /** Le navigateur accepte-t-il de mémoriser la progression ? */
  stockageDisponible() {
    try {
      window.localStorage.setItem("oc2.essai", "1");
      window.localStorage.removeItem("oc2.essai");
      return true;
    } catch (erreur) {
      return false;
    }
  },

  get equipe() { return etat.equipe || ""; },
  set equipe(nom) { etat.equipe = String(nom || "").trim().slice(0, 30); this.sauver(); },

  get son() { return Boolean(etat.son); },
  set son(actif) { etat.son = Boolean(actif); etat.sonChoisi = true; this.sauver(); },

  /** Fiche de progression d'un dossier (créée à la demande). */
  dossier(n) {
    if (!etat.d[n]) etat.d[n] = { ouvert: false, clos: false, brief: false, etapes: {} };
    if (!etat.d[n].etapes) etat.d[n].etapes = {};
    return etat.d[n];
  },

  /** Fiche de progression d'une étape : { e, t, fait, passe, indices, rates, data }. */
  etape(n, id) {
    const d = this.dossier(n);
    if (!d.etapes[id]) d.etapes[id] = { e: 0, fait: false, passe: false, indices: 0, rates: [], data: {} };
    const e = d.etapes[id];
    if (!e.data) e.data = {};
    if (!Array.isArray(e.rates)) e.rates = [];
    return e;
  },

  /* ----- Code maître (enseignant) : ouvre tout, pour l'onglet courant seulement ----- */

  estMaitre() {
    try {
      if (window.sessionStorage.getItem(CLE_MAITRE) === "1") return true;
    } catch (erreur) { /* on se fie à la mémoire de la page */ }
    return maitreMemoire;
  },

  ouvrirTout() {
    maitreMemoire = true;
    try { window.sessionStorage.setItem(CLE_MAITRE, "1"); } catch (erreur) { /* ignoré */ }
  },

  /* ----- Ouverture (code d'entrée) et clôture (code de sortie) d'un dossier ----- */

  estOuvert(n) {
    if (this.estMaitre() || this.dossier(n).clos) return true;
    return parOnglet ? ouverturesOnglet[n] === true : this.dossier(n).ouvert === true;
  },

  ouvrir(n) {
    if (parOnglet) {
      ouverturesOnglet[n] = true;
      ecrire("sessionStorage", CLE_OUVERTURES, ouverturesOnglet);
    } else {
      this.dossier(n).ouvert = true;
      this.sauver();
    }
  },

  estClos(n) {
    return this.dossier(n).clos === true;
  },

  clore(n) {
    const d = this.dossier(n);
    d.clos = true;
    d.ouvert = true;
    this.sauver();
  },

  nombreClos() {
    return Object.keys(etat.d).filter((n) => etat.d[n] && etat.d[n].clos).length;
  },

  /** Bouton « Nouvel élève » : efface tout ce qui a été mémorisé sur cet ordinateur. */
  reinitialiser() {
    etat = vide();
    ouverturesOnglet = {};
    maitreMemoire = false;
    for (const espace of ["localStorage", "sessionStorage"]) {
      try {
        const s = window[espace];
        for (const cle of Object.keys(s)) if (cle.startsWith("oc2.")) s.removeItem(cle);
      } catch (erreur) { /* ignoré */ }
    }
  },
};
