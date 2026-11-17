// Composants d'interface partagés : boîtes de dialogue, grande fenêtre de consultation,
// messages brefs, lecteur audio des briefings, bulle d'Iris, photos, QR code.

import { h, T, ico, esc, reduit } from "./outils.js";
import { RACINE, image } from "./donnees.js";
import { son } from "./fx.js";

/* ---------- Boîte de dialogue (confirmation, QR code, indice…) ---------- */
export function modale(html, { classe = "", surFermeture = null } = {}) {
  const d = h(`<dialog class="modal ${classe}"><div class="modal-in">${html}</div></dialog>`);
  document.body.appendChild(d);
  d.addEventListener("close", () => { son("ferme"); d.remove(); if (surFermeture) surFermeture(); });
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => d.close()));
  if (d.showModal) d.showModal(); else d.setAttribute("open", "");
  son("pop");
  return d;
}

/**
 * Grande fenêtre de consultation : une pièce à conviction (Partello, site de l'agence, message…)
 * s'ouvre par-dessus l'étape en cours, sans la quitter.
 */
export function fenetre(titre, contenu, { icone = "folder", classe = "", surFermeture = null } = {}) {
  const d = h(`<dialog class="fenetre ${classe}" aria-label="${esc(titre)}"><div class="fenetre-in">
    <div class="fenetre-tete"><h2>${ico(icone)}<span>${T(titre)}</span></h2>
    <button class="icon-btn" type="button" data-close aria-label="Fermer la fenêtre">${ico("x")}</button></div>
    <div class="fenetre-corps"></div></div></dialog>`);
  d.querySelector(".fenetre-corps").appendChild(contenu);
  document.body.appendChild(d);
  d.addEventListener("close", () => { son("ferme"); d.remove(); if (surFermeture) surFermeture(); });
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.querySelector("[data-close]").addEventListener("click", () => d.close());
  if (d.showModal) d.showModal(); else d.setAttribute("open", "");
  son("pop");
  return d;
}

/* ---------- Message bref ---------- */
let toastCourant = null;
export function toast(html, type = "") {
  if (toastCourant) toastCourant.remove();
  const t = h(`<div class="toast ${type}" role="status">${type === "ok" ? ico("check") : type === "ko" ? ico("x") : ""}<span>${html}</span></div>`);
  // Dans une fenêtre ouverte (dialog), le message doit s'afficher au-dessus d'elle.
  const hote = document.querySelector("dialog[open]:last-of-type") || document.body;
  hote.appendChild(t);
  toastCourant = t;
  if (!type) son("notif");
  setTimeout(() => { t.classList.add("sort"); setTimeout(() => t.remove(), 320); }, 3200);
  return t;
}

/* ---------- Bulle d'Iris ---------- */
export function bulle(html, classe = "") {
  return h(`<div class="bubble ${classe}"><span class="bubble-iris">${ico("iris")}</span><div>${html}</div></div>`);
}

/* ---------- Photo avec repli : si le fichier manque, un cadre sobre montre sa description ---------- */
export function cliche(fichier, alt, classe = "") {
  const cadre = h(`<div class="cliche ${classe}"></div>`);
  const img = document.createElement("img");
  img.src = image(fichier);
  img.alt = alt || "";
  img.loading = "lazy";
  img.decoding = "async";
  img.addEventListener("error", () => {
    cadre.classList.add("manquante");
    cadre.textContent = alt || "";
    if (alt) { cadre.setAttribute("role", "img"); cadre.setAttribute("aria-label", alt); }
  });
  cadre.appendChild(img);
  return cadre;
}

/* ---------- Lecteur audio (briefings de la Commandante Keller) ---------- */
const mmss = (s) => {
  if (!Number.isFinite(s)) return "–:––";
  const m = Math.floor(s / 60), r = Math.floor(s % 60);
  return `${m}:${String(r).padStart(2, "0")}`;
};

let lecteurActif = null;   // un seul enregistrement à la fois

/**
 * Lecteur maison (lecture/pause, barre de progression, durée).
 * Renvoie { el, arreter } ; `arreter` est à appeler en quittant l'écran.
 */
export function lecteurAudio(fichier, { etiquette = "Écouter l'enregistrement", surFin = null } = {}) {
  const el = h(`<div class="lecteur">
    <button class="lecteur-btn" type="button" aria-label="${esc(etiquette)}">${ico("play")}</button>
    <div class="lecteur-ondes" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="lecteur-piste" role="slider" tabindex="0" aria-label="Position dans l'enregistrement" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i><b></b></i></div>
    <span class="lecteur-temps">0:00 / –:––</span></div>`);
  const son = new Audio();
  son.preload = "metadata";
  son.src = `${RACINE}assets/audio/${fichier}`;
  const bouton = el.querySelector(".lecteur-btn"), piste = el.querySelector(".lecteur-piste");
  const barre = el.querySelector(".lecteur-piste b"), temps = el.querySelector(".lecteur-temps");

  function maj() {
    const d = son.duration, t = son.currentTime || 0;
    const p = Number.isFinite(d) && d > 0 ? (t / d) * 100 : 0;
    barre.style.width = p + "%";
    piste.setAttribute("aria-valuenow", String(Math.round(p)));
    temps.textContent = `${mmss(t)} / ${mmss(d)}`;
  }
  function etat(joue) {
    el.classList.toggle("joue", joue);
    bouton.innerHTML = ico(joue ? "pause" : "play");
    bouton.setAttribute("aria-label", joue ? "Mettre en pause" : etiquette);
  }
  bouton.addEventListener("click", () => {
    if (son.paused) {
      if (lecteurActif && lecteurActif !== son) lecteurActif.pause();
      lecteurActif = son;
      son.play().catch(() => { temps.textContent = "Audio indisponible"; });
    } else son.pause();
  });
  son.addEventListener("play", () => etat(true));
  son.addEventListener("pause", () => etat(false));
  son.addEventListener("ended", () => { etat(false); if (surFin) surFin(); });
  son.addEventListener("timeupdate", maj);
  son.addEventListener("loadedmetadata", maj);
  son.addEventListener("durationchange", maj);
  son.addEventListener("error", () => {
    el.classList.add("indisponible");
    temps.textContent = "Audio indisponible";
    bouton.disabled = true;
  });

  // Déplacement dans l'enregistrement : clic, glissé ou touches fléchées.
  function allerA(clientX) {
    const r = piste.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
    if (Number.isFinite(son.duration)) { son.currentTime = p * son.duration; maj(); }
  }
  let glisse = false;
  piste.addEventListener("pointerdown", (e) => { glisse = true; try { piste.setPointerCapture(e.pointerId); } catch (err) { /* sans importance */ } allerA(e.clientX); });
  piste.addEventListener("pointermove", (e) => { if (glisse) allerA(e.clientX); });
  piste.addEventListener("pointerup", () => { glisse = false; });
  piste.addEventListener("pointercancel", () => { glisse = false; });
  piste.addEventListener("keydown", (e) => {
    if (!Number.isFinite(son.duration)) return;
    if (e.key === "ArrowRight") { son.currentTime = Math.min(son.duration, son.currentTime + 5); e.preventDefault(); }
    if (e.key === "ArrowLeft") { son.currentTime = Math.max(0, son.currentTime - 5); e.preventDefault(); }
  });

  return { el, arreter: () => { son.pause(); if (lecteurActif === son) lecteurActif = null; } };
}

/* ---------- QR code en SVG (net à l'impression) ---------- */
export function qrSvg(texte, classe = "") {
  if (!window.qrcode) return "";
  const qr = window.qrcode(0, "M");
  qr.addData(texte);
  qr.make();
  const n = qr.getModuleCount(), q = 2, taille = n + q * 2;
  let d = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c + q} ${r + q}h1v1h-1z`;
  return `<svg class="qr ${classe}" viewBox="0 0 ${taille} ${taille}" role="img" aria-label="QR code vers ${esc(texte)}" shape-rendering="crispEdges">` +
    `<rect width="${taille}" height="${taille}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}

/** Adresse publique du site (sans le # ni index.html) : pour le lien et le QR code. */
export function adresseSite() {
  const l = window.location;
  return l.origin + l.pathname.replace(/index\.html$/, "");
}

/** Compteur animé : fait défiler un nombre de `de` à `a` dans un élément. */
export function compter(el, de, a, duree = 600) {
  if (reduit || de === a) { el.textContent = String(a); return; }
  const debut = performance.now();
  (function image(maintenant) {
    const t = Math.min(1, (maintenant - debut) / duree);
    el.textContent = String(Math.round(de + (a - de) * (1 - Math.pow(1 - t, 3))));
    if (t < 1 && el.isConnected) requestAnimationFrame(image);
  })(debut);
}
