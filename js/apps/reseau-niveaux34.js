// Dossier 5 — niveaux 3 et 4 du jeu réseau. Pilotés par reseau.js (le « jeu » fournit les aides).
// Portés de la première version.

import { son } from "../noyau/fx.js";

/* ---------------- Niveau 3 : Au milieu (prévoir, puis voir) ---------------- */
export function niveau3(jeu, termine) {
  const { donnees, noeudsParId, creer, typographie, construireCarte, svg, panneau, enteteNiveau, boiteNotion, setNettoyage, animationsReduites, marque } = jeu;
  const n = donnees.niveaux.n3;
  const SEUIL_TRI = 0.75, FAUSSES_ALERTES_MAX = 1;
  // Temps de lecture : × 1,5 dès la première partie, puis + 50 % à chaque nouvelle tentative
  // (le nombre de tentatives est mémorisé, il survit à un rechargement de la page).
  const memoire = jeu.memoire || {};
  const facteurTemps = () => 1.5 * Math.pow(1.5, Math.max(0, (memoire.n3tentatives || 1) - 1));

  const carte = construireCarte(svg(), donnees, { attaque: true });
  carte.definirDescription("Tout le trafic du téléphone de Robin passe par l'ordinateur du Collecteur.");
  carte.mettreEnEvidence(["phone", "ap_faux", "collecteur", "internet"]);
  carte.marquer("collecteur", "alerte");

  const c = panneau(); c.textContent = "";
  c.append(enteteNiveau(3, n.titre), creer("p", { texte: typographie(n.consigne) }), creer("p", { class: "aide-jeu", texte: typographie(n.aide) }));

  const sansChrono = creer("input", { type: "checkbox", id: "sans-chrono" });
  if (animationsReduites) sansChrono.checked = true;
  c.append(creer("p", { class: "option-jeu" }, [creer("label", { for: "sans-chrono" }, [sansChrono, " Mode sans chronomètre (prendre son temps)"])]));

  const bande = creer("div", { class: "bande-tri", "aria-live": "polite" });
  const zone = creer("div", { class: "zone-jeu", tabindex: "-1", "aria-live": "polite" });
  const commencer = creer("button", { type: "button", class: "btn couleur", texte: "Commencer la reconstitution" });
  c.append(creer("div", { class: "barre-boutons" }, [commencer]), bande, zone);

  let minuteur = null, animFrame = null;
  const arreter = () => { if (minuteur) clearTimeout(minuteur); if (animFrame) cancelAnimationFrame(animFrame); minuteur = null; animFrame = null; };
  setNettoyage(arreter);

  const total = n.paquets.length;
  let index = 0, bonsTri = 0, factureAttrapee = false, faussesAlertes = 0;
  const avecChrono = () => !animationsReduites && !sansChrono.checked;
  const serveurDe = (p) => noeudsParId[p.vers];

  function lancerChrono(duree, aLaFin) {
    const barre = creer("span", { class: "barre-temps" }, [creer("span")]);
    const debut = performance.now();
    const vider = (t) => { const reste = Math.max(0, 1 - (t - debut) / duree); barre.firstChild.style.width = `${reste * 100}%`; if (reste > 0) animFrame = requestAnimationFrame(vider); };
    animFrame = requestAnimationFrame(vider);
    minuteur = setTimeout(aLaFin, duree);
    return barre;
  }
  function lancerPartie() {
    memoire.n3tentatives = (memoire.n3tentatives || 0) + 1;
    if (jeu.sauver) jeu.sauver();
    index = 0; bonsTri = 0; factureAttrapee = false; faussesAlertes = 0;
    commencer.disabled = true; sansChrono.disabled = true; zone.textContent = "";
    if (memoire.n3tentatives > 1 && avecChrono()) {
      zone.append(creer("p", { class: "aide-jeu", texte: `Tentative ${memoire.n3tentatives} : vous avez ${Math.round((facteurTemps() / 1.5 - 1) * 100)} % de temps en plus pour lire.` }));
    }
    prevision();
  }

  function prevision() {
    arreter(); bande.textContent = "";
    if (index >= total) { finPartie(); return; }
    const serveur = serveurDe(n.paquets[index]);
    const adresse = `${serveur.protocole}://${serveur.domaine || serveur.label}`;
    const boutons = creer("div", { class: "barre-boutons tri-boutons" }, [
      creer("button", { type: "button", class: "btn couleur", texte: "Scellé", onclick: () => reveler("scelle") }),
      creer("button", { type: "button", class: "btn couleur", texte: "Lisible", onclick: () => reveler("lisible") }),
    ]);
    bande.append(
      creer("p", { class: "compteur-tri", texte: `Enveloppe ${index + 1} sur ${total} — que pouvait lire le Collecteur ?` }),
      creer("div", { class: "env-tri fermee" }, [
        creer("span", { class: "env-tri-icone", "aria-hidden": "true", texte: "✉" }),
        creer("span", { class: "env-tri-site" }, [creer("strong", { texte: adresse })]),
        creer("span", { class: "env-tri-contenu doux", texte: "Enveloppe pas encore examinée." }),
      ]), boutons);
    if (avecChrono()) { const duree = Math.max(n.vitesse.minimum, n.vitesse.depart - index * n.vitesse.acceleration) * 1000 * facteurTemps(); bande.append(lancerChrono(duree, () => reveler(null))); }
    boutons.querySelector("button").focus({ preventScroll: true });
  }

  function reveler(choix) {
    arreter();
    const paquet = n.paquets[index], serveur = serveurDe(paquet);
    const lisible = serveur.protocole === "http", estFacture = Boolean(paquet.facture);
    const juste = choix === (lisible ? "lisible" : "scelle");
    son(juste ? "ok" : "ko");
    if (juste) bonsTri++;
    const regle = lisible ? "http (sans S) : contenu lisible" : "https : contenu scellé";
    const verdict = choix === null ? `Trop tard. C'était ${regle}.` : (juste ? `Bien vu. ${regle[0].toUpperCase() + regle.slice(1)}.` : `Raté. C'était ${regle}.`);
    const suivante = () => { index++; prevision(); };
    const actions = creer("div", { class: "barre-boutons tri-boutons" });
    if (lisible) actions.append(creer("button", { type: "button", class: "btn ghost small", texte: "C'est la facture !", onclick: () => { if (estFacture) factureAttrapee = true; else faussesAlertes++; suivante(); } }));
    actions.append(creer("button", { type: "button", class: "btn couleur", texte: index === total - 1 ? "Voir le résultat →" : "Enveloppe suivante →", onclick: suivante }));
    bande.textContent = "";
    bande.append(
      creer("p", { class: "compteur-tri", texte: `Enveloppe ${index + 1} sur ${total} — ce que le Collecteur a vu` }),
      creer("div", { class: "env-tri " + (lisible ? "ouverte" : "scellee") }, [
        creer("span", { class: "env-tri-icone", "aria-hidden": "true", texte: lisible ? "✉" : "🔒" }),
        creer("span", { class: "env-tri-site" }, [creer("strong", { texte: `${serveur.protocole}://${serveur.domaine || serveur.label}` })]),
        lisible ? creer("span", { class: "env-tri-contenu", texte: typographie(paquet.contenu || "") }) : creer("span", { class: "env-tri-contenu doux", texte: "(contenu chiffré, illisible)" }),
        creer("span", { class: "verdict " + (juste ? "bon" : "mauvais"), texte: (juste ? "✓ " : "✗ ") + verdict }),
      ]), actions);
    if (avecChrono()) bande.append(lancerChrono((lisible ? n.revelation.lisible : n.revelation.scelle) * 1000 * facteurTemps(), suivante));
    actions.lastChild.focus({ preventScroll: true });
  }

  function finPartie() {
    arreter(); bande.textContent = ""; zone.textContent = "";
    zone.append(creer("p", { class: "score-jeu", texte: `Prévisions justes : ${bonsTri} sur ${total}.` }));
    zone.append(creer("p", { texte: factureAttrapee ? "Vous avez repéré la facture de l'agence : c'est elle qui sera modifiée au niveau suivant." : "Vous avez laissé passer la facture. Elle circulait en HTTP (lisible) : c'est la pièce clé." }));
    if (faussesAlertes) zone.append(creer("p", { texte: `Enveloppes signalées à tort : ${faussesAlertes}.` }));
    const reussi = factureAttrapee && faussesAlertes <= FAUSSES_ALERTES_MAX && bonsTri >= Math.ceil(total * SEUIL_TRI);
    if (reussi) { if (marque) marque(true); zone.append(boiteNotion(n.notion, termine)); }
    else {
      zone.append(creer("button", { type: "button", class: "btn couleur", texte: "Rejouer la reconstitution", onclick: () => { commencer.disabled = false; sansChrono.disabled = false; lancerPartie(); } }));
      if (!factureAttrapee) zone.append(creer("p", { class: "aide-jeu", texte: "Pour continuer, repérez la facture : lisez le contenu des enveloppes lisibles." }));
      else if (faussesAlertes > FAUSSES_ALERTES_MAX) zone.append(creer("p", { class: "aide-jeu", texte: "Ne signalez que la vraie facture : lisez le contenu avant de cliquer." }));
      else zone.append(creer("p", { class: "aide-jeu", texte: "Il faut prévoir juste pour au moins 3 enveloppes sur 4." }));
    }
    zone.focus();
  }
  commencer.addEventListener("click", lancerPartie);
}

/* ---------------- Niveau 4 : L'enveloppe modifiée ---------------- */
export function niveau4(jeu, termine) {
  const { donnees, creer, typographie, construireCarte, svg, panneau, enteteNiveau, boiteNotion, setNettoyage, marque } = jeu;
  const n = donnees.niveaux.n4;
  setNettoyage(null);

  const carte = construireCarte(svg(), donnees, { attaque: true });
  carte.definirDescription("La facture est passée par l'ordinateur du Collecteur avant d'arriver au téléphone de Robin.");
  carte.mettreEnEvidence(["portail", "internet", "collecteur", "ap_faux", "phone"]);
  carte.marquer("collecteur", "alerte");

  const c = panneau(); c.textContent = "";
  c.append(enteteNiveau(4, n.titre), creer("p", { texte: typographie(n.consigne) }));

  const trouvees = new Set();
  const nbDifferences = n.recue.filter((l) => l.difference).length;
  const colEnvoyee = creer("div", { class: "facture facture-envoyee" }, [creer("h3", { texte: "Facture envoyée par l'agence" }), ...n.envoyee.map((l) => creer("p", { class: "ligne-facture", texte: typographie(l.texte) }))]);
  const colRecue = creer("div", { class: "facture facture-recue" }, [creer("h3", { texte: "Facture reçue par Robin" })]);
  for (const ligne of n.recue) {
    const diff = Boolean(ligne.difference);
    const b = creer("button", { type: "button", class: "ligne-facture ligne-cliquable", texte: typographie(ligne.texte) });
    b.addEventListener("click", () => {
      if (!diff) { son("clic"); b.classList.add("non-diff"); annonce("Cette ligne est identique à l'originale."); return; }
      if (trouvees.has(ligne.id)) return;
      trouvees.add(ligne.id); b.classList.add("diff-trouvee"); son("ok");
      b.append(creer("span", { class: "diff-note", texte: " — " + typographie(ligne.difference) }));
      annonce(`Différence trouvée : ${trouvees.size} sur ${nbDifferences}.`);
      if (trouvees.size === nbDifferences) reussite();
    });
    colRecue.append(b);
  }
  c.append(creer("div", { class: "comparaison-factures" }, [colEnvoyee, colRecue]));
  const info = creer("p", { class: "aide-jeu", role: "status", texte: `Différences trouvées : 0 sur ${nbDifferences}.` });
  const zone = creer("div", { class: "zone-jeu", tabindex: "-1", "aria-live": "polite" });
  c.append(info, zone);
  function annonce(t) { info.textContent = t; }

  function reussite() {
    if (marque) marque(true);
    zone.textContent = "";
    zone.append(creer("p", { class: "bon", texte: "Vous avez repéré les deux modifications." }), creer("p", { texte: typographie(n.explication) }));
    const messageHttps = creer("p", { class: "message-https", hidden: true });
    const boutonHttps = creer("button", { type: "button", class: "btn ghost small", texte: n.https.bouton });
    boutonHttps.addEventListener("click", () => {
      messageHttps.hidden = false; messageHttps.textContent = "";
      messageHttps.append(creer("strong", { texte: "🔒 " }), typographie(n.https.message), creer("span", { class: "doux", texte: " " + typographie(n.https.nuance) }));
      carte.animerPaquet(["portail", "internet", "collecteur", "ap_faux", "phone"]);
      boutonHttps.disabled = true;
    });
    zone.append(boutonHttps, messageHttps, boiteNotion(n.notion, termine));
    zone.focus();
  }
}
