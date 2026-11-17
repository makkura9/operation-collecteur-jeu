// Dossier 5 — Reconstitution à la gare : jeu en 5 niveaux (+ bonus), joué dans une seule étape.
// Conçu pour grand écran. Porté de la première version ; l'orchestration vit dans ce fichier,
// les niveaux 3 à 5 et le bonus dans reseau-niveaux34.js et reseau-niveau5.js.

import { h, ico, creer, melanger, typo, reduit } from "../noyau/outils.js";
import { D } from "../noyau/donnees.js";
import { son } from "../noyau/fx.js";
import { construireCarte } from "./reseau-carte.js";
import { niveau3, niveau4 } from "./reseau-niveaux34.js";
import { niveau5, bonus } from "./reseau-niveau5.js";

const NB_NIVEAUX = 5;
const ORDRE = ["n1", "n2", "n3", "n4", "n5", "bonus"];

export function reseau(etape, ctxEtape) {
  const donnees = D.reseau;
  const noeudsParId = {};
  for (const n of donnees.noeuds) noeudsParId[n.id] = n;

  let carte = null, nettoyage = null, indexCourant = 0;
  let marquesFaites = false;   // pour ne noter qu'une fois (si on rejoue)

  const el = h(`<div class="jeu-reseau large-ok">
    <p class="jeu-avert">${ico("info")} Ce jeu est plus confortable sur un ordinateur (grand écran, souris ou touches de direction).</p>
    <div class="jeu-barre"><strong id="jr-libelle">Niveau 1 / ${NB_NIVEAUX}</strong>
      <span class="jr-jauge"><span id="jr-jauge-i"></span></span></div>
    <div class="jeu-grille">
      <div class="carte-zone"><svg id="jr-svg" aria-label="Carte du réseau"></svg><p class="sr" id="jr-annonce" aria-live="polite"></p></div>
      <section class="panneau-zone" id="jr-panneau" aria-live="polite"></section>
    </div>
  </div>`);

  const svg = () => el.querySelector("#jr-svg");
  const panneau = () => el.querySelector("#jr-panneau");
  const annoncer = (t) => { const z = el.querySelector("#jr-annonce"); if (z) z.textContent = t; };
  const serveurs = () => donnees.noeuds.filter((n) => n.type === "serveur");

  function ramenerCarte() {
    const zone = el.querySelector(".carte-zone");
    const r = zone.getBoundingClientRect();
    if (r.top < 60 || r.bottom > window.innerHeight) zone.scrollIntoView({ behavior: reduit ? "auto" : "smooth", block: "start" });
  }

  function majBarre() {
    const estBonus = ORDRE[indexCourant] === "bonus";
    el.querySelector("#jr-libelle").textContent = estBonus ? "Bonus" : `Niveau ${indexCourant + 1} / ${NB_NIVEAUX}`;
    el.querySelector("#jr-jauge-i").style.width = `${Math.min(100, indexCourant / NB_NIVEAUX * 100)}%`;
  }

  function enteteNiveau(numero, titre) {
    return creer("header", { class: "niveau-entete" }, [
      creer("p", { class: "kicker", texte: `Niveau ${numero} sur ${NB_NIVEAUX}` }),
      creer("h2", { texte: titre }),
    ]);
  }
  function enteteBonus(titre) {
    return creer("header", { class: "niveau-entete" }, [
      creer("p", { class: "kicker", texte: "Bonus (facultatif)" }),
      creer("h2", { texte: titre }),
    ]);
  }
  function boiteNotion(texte, termine) {
    const dernier = indexCourant === ORDRE.length - 1;
    return creer("div", { class: "notion", role: "status" }, [
      creer("p", {}, [creer("strong", { texte: "À retenir : " }), typo(texte)]),
      creer("button", { type: "button", class: "btn couleur", texte: dernier ? "Terminer la reconstitution" : "Niveau suivant →", onclick: termine }),
    ]);
  }

  /* -------- Niveau 1 : Qui parle à qui ? -------- */
  function niveau1(termine) {
    const n = donnees.niveaux.n1;
    carte = construireCarte(svg(), donnees, { attaque: false });
    carte.definirDescription("Réseau de la gare : le téléphone de Robin passe par le point d'accès, puis par Internet, pour joindre les serveurs.");
    const c = panneau(); c.textContent = "";
    c.append(enteteNiveau(1, n.titre), creer("p", { texte: typo(n.consigne) }), creer("p", { class: "aide-jeu", texte: typo(n.aide) }));

    const reponses = {};
    const liste = creer("ol", { class: "paquets" });
    n.paquets.forEach((paquet, i) => {
      const cible = noeudsParId[paquet.vers];
      const selDest = creer("select", { class: "champ", "aria-label": `Destination du paquet ${i + 1}` }, [
        creer("option", { value: "", texte: "— destination —" }),
        ...serveurs().map((s) => creer("option", { value: s.id, texte: s.label })),
      ]);
      const nom = `lis-${paquet.id}`;
      const radios = creer("span", { class: "oui-non" }, [
        creer("label", {}, [creer("input", { type: "radio", name: nom, value: "oui" }), " lisible"]),
        creer("label", {}, [creer("input", { type: "radio", name: nom, value: "non" }), " scellé"]),
      ]);
      const voir = creer("button", { type: "button", class: "btn small ghost", texte: "Voir sur la carte" });
      voir.addEventListener("click", () => { carte.mettreEnEvidence(paquet.chemin); carte.animerPaquet(paquet.chemin); ramenerCarte(); annoncer(`Paquet ${i + 1} vers ${cible.label}.`); });
      reponses[paquet.id] = { selDest, nom, paquet };
      liste.append(creer("li", { class: "paquet" }, [
        creer("span", { class: "paquet-num", texte: `Paquet ${i + 1}` }), voir,
        creer("span", { class: "paquet-champs" }, [selDest, radios]),
        creer("span", { class: "paquet-resultat", "aria-live": "polite" }),
      ]));
    });
    c.append(liste);
    const zone = creer("div", { class: "zone-jeu", tabindex: "-1", "aria-live": "polite" });
    const corriger = creer("button", { type: "button", class: "btn couleur", texte: "Corriger" });
    corriger.addEventListener("click", () => {
      const incompletes = n.paquets.filter((p) => { const r = reponses[p.id]; return !r.selDest.value || !el.querySelector(`input[name="${r.nom}"]:checked`); }).length;
      if (incompletes) { zone.textContent = ""; zone.append(creer("p", { class: "mauvais", texte: `Il reste ${incompletes} paquet(s) à compléter.` })); zone.focus(); return; }
      let bons = 0; const total = n.paquets.length * 2;
      n.paquets.forEach((paquet, i) => {
        const r = reponses[paquet.id], cible = noeudsParId[paquet.vers];
        const destOk = r.selDest.value === paquet.vers;
        const choix = el.querySelector(`input[name="${r.nom}"]:checked`);
        const lisAttendu = cible.protocole === "http" ? "oui" : "non";
        const lisOk = choix && choix.value === lisAttendu;
        if (destOk) bons++; if (lisOk) bons++;
        const cell = liste.children[i].querySelector(".paquet-resultat");
        const proto = cible.protocole === "http" ? "HTTP" : "HTTPS", etat = lisAttendu === "oui" ? "lisible" : "scellé";
        cell.textContent = `${destOk ? "✓" : "✗"} ${cible.label} · ${lisOk ? "✓" : "✗"} ${etat} (${proto})`;
        cell.className = "paquet-resultat " + (destOk && lisOk ? "bon" : "mauvais");
      });
      zone.textContent = "";
      zone.append(creer("p", { class: "score-jeu", texte: `Score : ${bons} sur ${total}.` }));
      if (bons === total) { son("ok"); jeu.marque(true); zone.append(boiteNotion(n.notion, termine)); }
      else { son("ko"); zone.append(creer("p", { texte: "Revoyez les lignes en rouge (« Voir sur la carte »), puis corrigez : HTTPS = scellé, HTTP = lisible." })); }
      zone.focus();
    });
    c.append(creer("div", { class: "barre-boutons" }, [corriger]), zone);
  }

  /* -------- Niveau 2 : Le jumeau maléfique -------- */
  function niveau2(termine) {
    const n = donnees.niveaux.n2;
    carte = construireCarte(svg(), donnees, { attaque: false });
    carte.definirDescription("Deux réseaux portent le même nom : il faut repérer le faux point d'accès.");
    const c = panneau(); c.textContent = "";
    c.append(enteteNiveau(2, n.titre), creer("p", { texte: typo(n.consigne) }));
    const cartes = creer("div", { class: "fiches-reseau" });
    const reseaux = melanger(n.reseaux).map((r, i) => ({ ...r, lettre: "AB"[i] }));
    for (const reseau of reseaux) {
      const champs = creer("dl", { class: "fiche-champs" });
      for (const [cle, libelle] of n.champs) {
        let valeur = reseau[cle];
        if (cle === "signal") valeur = "▮".repeat(reseau.signal) + "▯".repeat(4 - reseau.signal);
        champs.append(creer("dt", { texte: libelle }), creer("dd", { texte: typo(String(valeur)) }));
      }
      cartes.append(creer("label", { class: "fiche-reseau" }, [
        creer("span", { class: "fiche-tete" }, [creer("input", { type: "radio", name: "faux", value: reseau.id }), creer("strong", { texte: `Réseau ${reseau.lettre}` })]),
        champs,
      ]));
    }
    c.append(cartes);
    const zone = creer("div", { class: "zone-jeu", tabindex: "-1", "aria-live": "polite" });
    const valider = creer("button", { type: "button", class: "btn couleur", texte: "Désigner le faux réseau" });
    valider.addEventListener("click", () => {
      const choix = el.querySelector('input[name="faux"]:checked');
      zone.textContent = "";
      if (!choix) { zone.append(creer("p", { class: "mauvais", texte: "Choisissez d'abord un réseau." })); zone.focus(); return; }
      const reseau = reseaux.find((r) => r.id === choix.value);
      if (!reseau.faux) { son("ko"); zone.append(creer("p", { class: "mauvais", texte: "Ce n'est pas le bon. Comparez les deux fiches, ligne par ligne." })); zone.focus(); return; }
      son("ok"); jeu.marque(true);
      zone.append(creer("p", { class: "bon", texte: `Exact : le réseau ${reseau.lettre} est le piège.` }), creer("p", { texte: typo(n.explication) }));
      if (n.realite) zone.append(creer("p", { class: "bascule", texte: typo(n.realite) }));
      carte = construireCarte(svg(), donnees, { attaque: true });
      carte.definirDescription("Le téléphone de Robin s'est connecté au faux point d'accès.");
      carte.mettreEnEvidence(["phone", "ap_faux", "collecteur", "internet"]);
      carte.animerPaquet(["phone", "ap_faux", "collecteur", "internet", "banque"], { duree: 3 });
      zone.append(creer("p", { class: "bascule", texte: typo(n.bascule) }), boiteNotion(n.notion, termine));
      zone.focus();
    });
    c.append(creer("div", { class: "barre-boutons" }, [valider]), zone);
  }

  /* -------- Contexte partagé pour les niveaux 3 à 5 et le bonus -------- */
  const jeu = {
    get donnees() { return donnees; },
    get noeudsParId() { return noeudsParId; },
    creer, melanger, typographie: typo, construireCarte, enteteNiveau, enteteBonus, boiteNotion,
    svg, panneau, annoncer, ramenerCarte, animationsReduites: reduit,
    memoire: ctxEtape.data, sauver: () => ctxEtape.sauverData(),
    marque: () => { /* remplacé ci-dessous */ },
    setNettoyage: (fn) => { nettoyage = fn; },
    finJeu: () => { if (nettoyage) { nettoyage(); nettoyage = null; } finir(); },
  };
  let marques = { e: 0, t: 0 };
  jeu.marque = (ok) => { if (!marquesFaites) { marques.t++; if (ok) marques.e++; } };

  const constructeurs = {
    n1: niveau1, n2: niveau2,
    n3: (t) => niveau3(jeu, t), n4: (t) => niveau4(jeu, t),
    n5: (t) => niveau5(jeu, t), bonus: (t) => bonus(jeu, t),
  };

  function lancer(index) {
    if (nettoyage) { nettoyage(); nettoyage = null; }
    indexCourant = index;
    ctxEtape.data.niveau = index;
    ctxEtape.sauverData();
    majBarre();
    constructeurs[ORDRE[index]](function suivant() {
      if (index + 1 < ORDRE.length) lancer(index + 1); else finir();
      el.querySelector(".carte-zone").scrollIntoView({ behavior: reduit ? "auto" : "smooth", block: "start" });
    });
  }

  function finir() {
    ctxEtape.data.niveau = "fin"; ctxEtape.sauverData();
    el.querySelector("#jr-libelle").textContent = "Reconstitution terminée";
    el.querySelector("#jr-jauge-i").style.width = "100%";
    carte = construireCarte(svg(), donnees, { attaque: true });
    carte.definirDescription("Vue du réseau avec le faux point d'accès et l'ordinateur du Collecteur intercalés.");
    const c = panneau(); c.textContent = "";
    c.append(
      creer("h2", { texte: "Reconstitution terminée" }),
      creer("p", { texte: "Bravo, analyste. Vous avez rejoué toute l'attaque : le faux réseau, l'ordinateur au milieu, la facture modifiée en route… et les parades qui l'auraient arrêtée." }),
    );
    const b = creer("button", { type: "button", class: "btn primary big", texte: "Continuer →" });
    b.addEventListener("click", () => {
      if (!marquesFaites) { marquesFaites = true; for (let i = 0; i < marques.t; i++) ctxEtape.marque(etape.notion, i < marques.e); }
      ctxEtape.termine(true, "Au niveau 4, l'IBAN de la facture modifiée est devenu celui de la mule. Ses 4 derniers chiffres sont votre code de sortie.");
    });
    c.append(b);
  }

  // Reprise : on reprend au niveau atteint, s'il y en a un.
  const sauve = ctxEtape.data.niveau;
  if (sauve === "fin") { requestAnimationFrame(finir); }
  else if (Number.isInteger(sauve) && sauve > 0 && sauve < ORDRE.length) {
    requestAnimationFrame(() => ecranReprise(sauve));
  } else requestAnimationFrame(() => lancer(0));

  function ecranReprise(index) {
    indexCourant = index; majBarre();
    carte = construireCarte(svg(), donnees, { attaque: false });
    carte.definirDescription("Carte du réseau de la gare.");
    const c = panneau(); c.textContent = "";
    const nom = ORDRE[index] === "bonus" ? "le bonus" : `le niveau ${index + 1}`;
    c.append(
      creer("h2", { texte: "Bon retour, analyste" }),
      creer("p", { texte: `Vous en étiez à ${nom}.` }),
      creer("div", { class: "barre-boutons" }, [
        creer("button", { type: "button", class: "btn couleur", texte: "Reprendre", onclick: () => lancer(index) }),
        creer("button", { type: "button", class: "btn ghost small", texte: "Recommencer", onclick: () => lancer(0) }),
      ]),
    );
  }

  return el;
}
reseau.large = true;
