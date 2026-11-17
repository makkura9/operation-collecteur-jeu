// Dossier 1 — Partello : faux réseau social (mobile d'abord) à explorer, et la fiche cible à remplir.
// Porté de la première version ; la navigation entre profils/publications est interne à l'étape
// (elle ne touche pas à l'adresse de la page). Les images manquantes deviennent un cadre sobre.

import { h, ico, T, esc, typo } from "../noyau/outils.js";
import { D, image } from "../noyau/donnees.js";
import { controle } from "../noyau/codes.js";
import { fenetre, modale, toast } from "../noyau/ui.js";
import { etincelles, son } from "../noyau/fx.js";
import { FICHE } from "./fiche-data.js";

const fmtLong = new Intl.DateTimeFormat("fr-CH", { day: "numeric", month: "long", year: "numeric" });
const fmtCourt = new Intl.DateTimeFormat("fr-CH", { day: "numeric", month: "short" });
const fmtHeure = new Intl.DateTimeFormat("fr-CH", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
const dLong = (iso) => fmtLong.format(new Date(iso + "T12:00:00"));
const dCourt = (iso) => fmtCourt.format(new Date(iso + "T12:00:00"));

export function partello(etape, ctx) {
  const data = D.partello;
  const profilPar = (id) => data.profils.find((p) => p.id === id);

  // État de la fiche, mémorisé (survit à un rechargement).
  if (!ctx.data.fiche) ctx.data.fiche = {};
  const fiche = ctx.data.fiche;   // { id: { v, ok, rate } }

  const el = h(`<div class="pt-app">
    <div class="pt-barre-fiche"></div>
    <div class="pt-phone"><div class="pt-ecran"><div class="pt-top"><span class="pt-logo">Partello</span><span class="pt-base">Partagez vos moments</span></div>
      <div class="pt-vue" id="pt-vue" aria-live="polite"></div></div></div>
    <div class="pt-fin"></div>
  </div>`);
  const vueEl = el.querySelector(".pt-vue");
  const barreFiche = el.querySelector(".pt-barre-fiche");
  const finEl = el.querySelector(".pt-fin");

  /* ---------- Photo avec repli ---------- */
  function photo(fichier, alt, emoji, forme) {
    const cadre = h(`<div class="pt-photo ${forme || ""}"></div>`);
    const img = document.createElement("img");
    img.src = image(fichier); img.alt = alt || ""; img.loading = "lazy"; img.decoding = "async";
    img.addEventListener("error", () => {
      cadre.classList.add("manquante");
      cadre.setAttribute("role", "img"); cadre.setAttribute("aria-label", alt || "");
      cadre.innerHTML = `<span class="pt-emoji" aria-hidden="true">${emoji || "🖼️"}</span><span class="pt-leg" aria-hidden="true">${esc(alt || "")}</span>`;
    });
    cadre.appendChild(img);
    return cadre;
  }
  const avatar = (p, taille) => photo(p.avatar, `Photo de profil de ${p.nom}`, p.emoji_avatar, "rond av-" + (taille || "m"));

  /* ---------- Texte enrichi (@mentions, #hashtags) ---------- */
  function enrichi(texte) {
    const frag = document.createDocumentFragment();
    for (const bout of typo(texte).split(/(@[a-z0-9_.]+|#[\p{L}\p{N}_]+)/u)) {
      if (!bout) continue;
      if (bout.startsWith("@")) {
        const id = bout.slice(1).replace(/\.$/, "");
        if (profilPar(id)) {
          const a = h(`<button class="pt-mention" type="button">@${esc(id)}</button>`);
          a.addEventListener("click", () => montrer({ v: "profil", id }));
          frag.append(a);
          if (bout.endsWith(".") && id !== bout.slice(1)) frag.append(".");
          continue;
        }
      }
      if (bout.startsWith("#")) frag.append(h(`<span class="pt-hashtag">${esc(bout)}</span>`));
      else frag.append(document.createTextNode(bout));
    }
    return frag;
  }

  /* ---------- Navigation interne ---------- */
  let vue = { v: "accueil" };
  function montrer(v) { vue = v; rendre(); vueEl.scrollTop = 0; el.querySelector(".pt-phone").scrollIntoView({ block: "nearest", behavior: "smooth" }); }

  function retour(texte, v) {
    const b = h(`<button class="pt-retour" type="button">${ico("left")} ${T(texte)}</button>`);
    b.addEventListener("click", () => montrer(v));
    return b;
  }

  function vignette(p, pub) {
    const a = h(`<button class="pt-vignette" type="button" aria-label="Publication de ${esc(p.id)}, ${dLong(pub.date)}"></button>`);
    a.appendChild(photo(pub.image, pub.alt, pub.emoji, "carre"));
    a.addEventListener("click", () => montrer({ v: "pub", id: p.id, pub: pub.id }));
    return a;
  }

  function rendre() {
    vueEl.innerHTML = "";
    if (vue.v === "profil") return rendreProfil(vue.id);
    if (vue.v === "pub") return rendrePub(vue.id, vue.pub);
    rendreAccueil();
  }

  function rendreAccueil() {
    const liste = h(`<ul class="pt-comptes"></ul>`);
    for (const p of data.profils) {
      const li = h(`<li></li>`);
      const b = h(`<button class="pt-compte" type="button"></button>`);
      b.appendChild(avatar(p, "m"));
      b.appendChild(h(`<span class="pt-compte-txt"><strong>${esc(p.id)}</strong><span>${esc(p.nom)}</span><span class="pt-doux">${p.abonnes} abonnés</span></span>`));
      b.addEventListener("click", () => montrer({ v: "profil", id: p.id }));
      li.appendChild(b); liste.appendChild(li);
    }
    const recentes = data.profils.flatMap((p) => p.publications.map((pub) => ({ p, pub })))
      .sort((a, b) => b.pub.date.localeCompare(a.pub.date)).slice(0, 9);
    const grille = h(`<div class="pt-grille"></div>`);
    for (const { p, pub } of recentes) grille.appendChild(vignette(p, pub));
    vueEl.append(
      h(`<h3 class="pt-h">Explorer</h3>`),
      h(`<p class="pt-sous">Comptes à explorer</p>`), liste,
      h(`<p class="pt-sous">Publications récentes</p>`), grille,
    );
  }

  function rendreProfil(id) {
    const p = profilPar(id);
    if (!p) return;
    vueEl.append(retour("Explorer", { v: "accueil" }));
    const tete = h(`<header class="pt-tete-profil"></header>`);
    tete.appendChild(avatar(p, "g"));
    tete.appendChild(h(`<dl class="pt-stats">
      <div><dt>publications</dt><dd>${p.publications.length}</dd></div>
      <div><dt>abonnés</dt><dd>${p.abonnes}</dd></div>
      <div><dt>abonnements</dt><dd>${p.abonnements}</dd></div></dl>`));
    vueEl.appendChild(tete);
    const bio = h(`<div class="pt-bio"><p class="pt-bio-nom">${esc(p.id)}</p></div>`);
    for (const l of p.bio) bio.appendChild(h(`<p class="pt-bio-l">${T(l)}</p>`));
    vueEl.appendChild(bio);

    // Stories (épinglées puis récentes)
    const epinglees = p.stories.filter((s) => s.epinglee), autres = p.stories.filter((s) => !s.epinglee);
    const rangee = (titre, liste) => {
      if (!liste.length) return;
      const r = h(`<div class="pt-stories"></div>`);
      liste.forEach((story, i) => {
        const b = h(`<button class="pt-pastille" type="button" aria-label="Voir la story ${story.titre_une ? "« " + esc(story.titre_une) + " »" : "du " + dLong(story.date)}">
          <span class="pt-anneau"><span class="pt-rond ${story.fond}" aria-hidden="true">${story.capture_mail ? "✉️" : "★"}</span></span>
          <span class="pt-pastille-txt">${esc(story.titre_une || dCourt(story.date))}</span></button>`);
        b.addEventListener("click", () => ouvrirStories(p, liste, i));
        r.appendChild(b);
      });
      vueEl.append(h(`<p class="pt-sous petit">${titre}</p>`), r);
    };
    rangee("À la une", epinglees);
    rangee("Stories", autres);

    vueEl.appendChild(h(`<p class="pt-sous">Publications</p>`));
    const grille = h(`<div class="pt-grille"></div>`);
    for (const pub of p.publications) grille.appendChild(vignette(p, pub));
    vueEl.appendChild(grille);
  }

  function rendrePub(profilId, pubId) {
    const p = profilPar(profilId);
    const pub = p && p.publications.find((x) => x.id === pubId);
    if (!pub) return;
    vueEl.append(retour("Profil de " + p.id, { v: "profil", id: p.id }));
    const auteur = h(`<button class="pt-auteur-l" type="button"></button>`);
    auteur.appendChild(avatar(p, "s"));
    auteur.appendChild(h(`<span><strong>${esc(p.id)}</strong>${pub.lieu ? `<span class="pt-doux pt-lieu">${esc(pub.lieu)}</span>` : ""}</span>`));
    auteur.addEventListener("click", () => montrer({ v: "profil", id: p.id }));
    vueEl.appendChild(auteur);
    vueEl.appendChild(photo(pub.image, pub.alt, pub.emoji, "portrait"));
    vueEl.appendChild(h(`<p class="pt-likes">${ico("heart")} ${pub.likes} mentions « J’aime »</p>`));
    const legende = h(`<p class="pt-legende"><strong>${esc(p.id)} </strong></p>`);
    legende.appendChild(enrichi(pub.legende));
    vueEl.appendChild(legende);
    const coms = h(`<ul class="pt-coms"></ul>`);
    for (const c of pub.commentaires) {
      const li = h(`<li></li>`);
      const a = h(`<button class="pt-com-auteur" type="button">${esc(c.auteur)}</button> `);
      if (profilPar(c.auteur)) a.addEventListener("click", () => montrer({ v: "profil", id: c.auteur }));
      else a.disabled = true;
      li.appendChild(a);
      const sp = h(`<span></span>`); sp.appendChild(enrichi(c.texte)); li.appendChild(sp);
      coms.appendChild(li);
    }
    vueEl.appendChild(coms);
    vueEl.appendChild(h(`<p class="pt-date pt-doux">${dLong(pub.date)}</p>`));
    const infos = h(`<button class="btn small ghost pt-infos" type="button">${ico("info")} Infos de la photo</button>`);
    infos.addEventListener("click", () => ouvrirInfos(pub));
    vueEl.appendChild(infos);
  }

  /* ---------- Stories (fenêtre) ---------- */
  function ouvrirStories(p, liste, depart) {
    let i = depart;
    const contenu = h(`<div class="pt-story-wrap"></div>`);
    const dlg = fenetre(`Stories de ${p.nom}`, contenu, { icone: "photo", classe: "etroite pt-story-dlg" });
    function dessiner() {
      const s = liste[i];
      contenu.innerHTML = "";
      const barres = h(`<div class="pt-story-barres" aria-hidden="true"></div>`);
      liste.forEach((_, k) => barres.appendChild(h(`<span class="${k <= i ? "plein" : ""}"></span>`)));
      const story = h(`<div class="pt-story ${s.fond}"></div>`);
      if (s.capture_mail) story.appendChild(captureMail(data.capture_mail));
      story.appendChild(h(`<div class="pt-story-txt"><p class="pt-story-gros">${T(s.texte)}</p>${s.soustitre ? `<p class="pt-story-petit">${T(s.soustitre)}</p>` : ""}</div>`));
      const nav = h(`<div class="pt-story-nav">
        <button class="btn small ghost" type="button" ${i === 0 ? "disabled" : ""}>${ico("left")} Précédente</button>
        <span class="pt-doux">${i + 1} / ${liste.length}</span>
        <button class="btn small" type="button">${i === liste.length - 1 ? "Terminer" : "Suivante"} ${ico("right")}</button></div>`);
      const [prec, suiv] = nav.querySelectorAll("button");
      prec.addEventListener("click", () => { if (i > 0) { i--; dessiner(); } });
      suiv.addEventListener("click", () => { if (i === liste.length - 1) dlg.close(); else { i++; dessiner(); } });
      contenu.append(barres, h(`<p class="pt-story-tete"><strong>${esc(p.id)}</strong> <span class="pt-doux">· ${dLong(s.date)}</span></p>`), story, nav);
    }
    dessiner();
  }

  function captureMail(c) {
    return h(`<div class="pt-capture" role="group" aria-label="Capture d’écran partielle d’un e-mail">
      <div class="pt-cm-tete"><strong>${esc(c.expediteur)}</strong><span>${esc(c.sous_titre)}</span></div>
      <p class="pt-cm-objet">${T(c.objet)}</p>
      ${c.lignes.map((l) => `<p class="pt-cm-l">${T(l)}</p>`).join("")}
      <p class="pt-cm-evi">${T(c.mise_en_evidence)}</p>
      <p class="pt-cm-flou" aria-hidden="true">${T(c.suite_floutee)}</p></div>`);
  }

  /* ---------- Infos de la photo (fenêtre) ---------- */
  function ouvrirInfos(pub) {
    const m = pub.metadonnees || {};
    const contenu = h(`<div class="pt-infos-wrap"><p class="pt-doux">Ces informations sont enregistrées dans le fichier de la photo par l’appareil.</p><dl class="pt-infos"></dl><div class="pt-infos-carte"></div></div>`);
    const dl = contenu.querySelector(".pt-infos");
    const add = (nom, val) => { dl.appendChild(h(`<dt>${esc(nom)}</dt>`)); const dd = h(`<dd></dd>`); dd.append(val); dl.appendChild(dd); };
    add("Date de prise de vue", m.date_prise ? fmtHeure.format(new Date(m.date_prise)).replace(",", "") : "Inconnue");
    add("Appareil", m.appareil || "Inconnu");
    const zone = contenu.querySelector(".pt-infos-carte");
    if (m.position) {
      const coord = `${coordTxt(m.position.latitude, "N", "S")}, ${coordTxt(m.position.longitude, "E", "O")}`;
      const b = h(`<button class="btn small ghost" type="button">${ico("pinui")} Voir sur la carte de Montrive</button>`);
      b.addEventListener("click", () => { zone.innerHTML = ""; zone.appendChild(carte(m.position)); b.disabled = true; });
      const span = h(`<span><span class="pt-coord mono">${esc(coord)}</span> </span>`); span.appendChild(b);
      add("Position", span);
    } else add("Position", "Non enregistrée");
    fenetre("Infos de la photo", contenu, { icone: "photo", classe: "etroite" });
  }
  function coordTxt(v, pos, neg) { return `${Math.abs(v).toFixed(4).replace(".", ",")}° ${v >= 0 ? pos : neg}`; }
  function carte(position) {
    const c = D.partello.carte_fictive, b = c.bornes;
    const x = ((position.longitude - b.longitude_gauche) / (b.longitude_droite - b.longitude_gauche)) * 100;
    const y = ((b.latitude_haut - position.latitude) / (b.latitude_haut - b.latitude_bas)) * 100;
    const fig = h(`<figure class="pt-carte"><div class="pt-carte-cadre"><img src="${image("../img/carte-montrive.svg")}" alt="Carte fictive de Montrive"><span class="pt-epingle" style="left:${x}%;top:${y}%" role="img" aria-label="${position.zone ? "Zone : " + esc(position.zone) : "Position"}"></span></div><figcaption class="pt-doux">${T(c.description)}</figcaption></figure>`);
    // La carte est dans data/ via image(); corrige le chemin (carte au dossier assets/img/).
    fig.querySelector("img").src = image("carte-montrive.svg");
    return fig;
  }

  /* ---------- Fiche cible ---------- */
  function majBarre() {
    const faits = FICHE.champs.filter((c) => fiche[c.id] && fiche[c.id].ok).length;
    const total = FICHE.champs.length;
    barreFiche.innerHTML = "";
    const b = h(`<button class="pt-fiche-btn" type="button">${ico("case")}<span>Ma fiche cible</span><b>${faits} / ${total}</b></button>`);
    b.addEventListener("click", ouvrirFiche);
    barreFiche.appendChild(b);
    // Zone de fin : bouton « Terminer » quand la fiche est complète.
    finEl.innerHTML = "";
    if (faits >= total) {
      const t = h(`<button class="btn primary big" type="button">${ico("check")} Clore l’enquête OSINT</button>`);
      t.addEventListener("click", terminer);
      finEl.appendChild(h(`<p class="pt-fiche-ok">Fiche cible complète&nbsp;! ${fiche[FICHE.bonus.id] && fiche[FICHE.bonus.id].ok ? "Bonus trouvé aussi." : "Il reste le bonus, si vous voulez."}</p>`));
      finEl.appendChild(t);
    }
  }

  function ouvrirFiche() {
    const contenu = h(`<div class="fiche">
      <p class="fiche-intro">${T(FICHE.intro)}</p>
      <div class="fiche-liste"></div>
      <div class="fiche-bonus"></div>
    </div>`);
    const liste = contenu.querySelector(".fiche-liste");
    FICHE.champs.forEach((champ, i) => liste.appendChild(ligneChamp(champ, i + 1)));
    contenu.querySelector(".fiche-bonus").appendChild(ligneChamp(FICHE.bonus, "★", true));
    fenetre("Fiche cible", contenu, { icone: "case", surFermeture: majBarre });
  }

  function ligneChamp(champ, num, bonus) {
    const etat = fiche[champ.id] || {};
    const ligne = h(`<div class="fiche-champ ${etat.ok ? "ok" : ""} ${bonus ? "bonus" : ""}" data-id="${champ.id}">
      <label class="fiche-lib"><span class="fiche-num">${bonus ? ico("star") : num}</span>${T(champ.libelle)}</label>
      <div class="fiche-ligne">
        <input class="champ" type="text" autocomplete="off" spellcheck="false" placeholder="${esc(champ.exemple || "")}" value="${esc(etat.v || "")}" aria-label="${esc(champ.libelle)}">
        <span class="fiche-marque" aria-hidden="true">${etat.ok ? ico("check") : ""}</span>
      </div>
      <button class="fiche-indice-btn" type="button">${ico("hint")} Indice</button>
      <p class="fiche-indice" hidden>${T(champ.indice)}</p>
    </div>`);
    const input = ligne.querySelector("input"), marque = ligne.querySelector(".fiche-marque");
    const indiceBtn = ligne.querySelector(".fiche-indice-btn"), indice = ligne.querySelector(".fiche-indice");
    indiceBtn.addEventListener("click", () => { indice.hidden = !indice.hidden; indiceBtn.classList.toggle("ouvert", !indice.hidden); });

    function valider() {
      const v = input.value.trim();
      const e = fiche[champ.id] || (fiche[champ.id] = { v: "", ok: false, rate: false });
      e.v = v;
      if (!v) { e.ok = false; marque.innerHTML = ""; ligne.classList.remove("ok", "ko"); ctx.sauverData(); return; }
      const ok = champ.libre ? v.length >= 2 : controle(v, champ.ok);
      if (ok) {
        e.ok = true;
        marque.innerHTML = ico("check");
        ligne.classList.add("ok"); ligne.classList.remove("ko");
        if (!e.dejaOk) { e.dejaOk = true; etincelles(marque, 6); son("ok"); }
      } else {
        e.ok = false; e.rate = true;
        marque.innerHTML = "";
        ligne.classList.add("ko"); ligne.classList.remove("ok");
      }
      ctx.sauverData();
    }
    input.addEventListener("change", valider);
    input.addEventListener("blur", valider);
    return ligne;
  }

  function terminer() {
    // Score « du premier coup » : un point par champ trouvé sans erreur préalable.
    for (const champ of FICHE.champs) {
      if (champ.libre) continue;  // le champ réflexif n'est pas noté
      const e = fiche[champ.id] || {};
      ctx.marque(etape.notion, e.ok && !e.rate);
    }
    const b = fiche[FICHE.bonus.id];
    if (b && b.ok) ctx.marque(etape.notion, !b.rate);  // bonus : point supplémentaire s'il est trouvé
    son("gagne");
    ctx.termine(null, "Fiche cible bouclée. Le Collecteur a dressé exactement la même, uniquement avec ce que Robin montre au monde.");
  }

  // Restaure l'état « ok » des champs déjà validés au chargement.
  for (const c of [...FICHE.champs, FICHE.bonus]) {
    const e = fiche[c.id];
    if (e && e.v) { const ok = c.libre ? e.v.length >= 2 : controle(e.v, c.ok); e.ok = ok; }
  }

  rendre();
  majBarre();
  return el;
}
