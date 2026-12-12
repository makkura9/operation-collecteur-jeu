// Petites fonctions utilitaires partagées par tout le site.

/** L'utilisateur a-t-il demandé de réduire les animations ? */
export const reduit = Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

/** L'appareil dispose-t-il d'un vrai survol (souris) ? Sinon, on adapte l'aperçu des liens. */
export const survol = Boolean(window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches);

/**
 * Typographie française, version sûre pour du code HTML : espaces insécables avant ? ! : ; »
 * et après «, apostrophes courbes (remplacées seulement entre deux lettres, donc sans effet
 * sur les attributs), pas de coupure dans « Wi-Fi » ni « e-mail ».
 */
export function typoHtml(s) {
  return String(s)
    .replace(/ ([?!:;»])/g, " $1")
    .replace(/« /g, "« ")
    .replace(/(\p{L})'(\p{L})/gu, "$1’$2")
    .replace(/\b(Wi|e)-(Fi|mail)\b/g, "$1-⁠$2");
}

/**
 * Typographie française complète, pour du texte brut uniquement : en plus, les nombres restent
 * soudés à leur unité (« 7 h 12 », « 14 300 CHF »).
 */
export function typo(s) {
  return typoHtml(s)
    .replace(/(\d) h (\d)/g, "$1 h $2")
    .replace(/(\d) (\d{3})(?!\d)/g, "$1 $2")
    .replace(/(\d) (h|CHF|%|°C|ans|francs)(?=[\s.,;:!?)]|$)/g, "$1 $2");
}

/** Échappe un texte pour l'insérer sans risque dans du HTML. */
export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/** Texte brut (venu des fichiers de données) → HTML sûr, avec la typographie française. */
export function T(s) {
  return esc(typo(s == null ? "" : s));
}

// Propriétés CSS autorisées dans un attribut data-css (posées via le CSSOM, compatible CSP stricte).
// Les variables personnalisées (--c, --ct, --marque…) ne peuvent rien exécuter ; on y ajoute
// quelques propriétés de mise en page à valeur calculée (jamais une saisie de l'élève).
const CSS_AUTORISEES = new Set(["width", "left", "top"]);

/**
 * Pose les styles déclarés en data-css="--c:#6C9BFF;width:40%" via le CSSOM.
 * Remplace les attributs data-css="" inline, interdits par une CSP sans 'unsafe-inline'.
 * À appeler sur toute racine dont le HTML a été posé par innerHTML.
 */
export function appliquerStyles(racine) {
  if (!racine || !racine.querySelectorAll) return racine;
  const cibles = racine.querySelectorAll("[data-css]");
  for (const el of cibles) {
    for (const regle of el.getAttribute("data-css").split(";")) {
      const i = regle.indexOf(":");
      if (i < 0) continue;
      const prop = regle.slice(0, i).trim();
      const val = regle.slice(i + 1).trim();
      if (prop.startsWith("--") || CSS_AUTORISEES.has(prop)) el.style.setProperty(prop, val);
    }
    el.removeAttribute("data-css");
  }
  return racine;
}

/** Crée un élément à partir d'une chaîne HTML écrite par nous. */
export function h(html) {
  const t = document.createElement("template");
  t.innerHTML = typoHtml(html.trim());
  appliquerStyles(t.content);
  return t.content.firstElementChild;
}

/** Crée un élément : creer("p", { class:"x", texte:"Bonjour", onclick:fn }, [enfants]). */
export function creer(balise, props = {}, enfants = []) {
  const el = document.createElement(balise);
  for (const [cle, val] of Object.entries(props)) {
    if (val === undefined || val === null || val === false) continue;
    if (cle === "texte") el.textContent = val;
    else if (cle === "html") { el.innerHTML = val; appliquerStyles(el); }
    else if (cle.startsWith("on") && typeof val === "function") el.addEventListener(cle.slice(2), val);
    else el.setAttribute(cle, val === true ? "" : val);
  }
  for (const enfant of [].concat(enfants)) if (enfant != null) el.append(enfant);
  return el;
}

/** Crée un élément SVG (bon espace de noms). */
export function creerSVG(balise, props = {}, enfants = []) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", balise);
  for (const [cle, val] of Object.entries(props)) {
    if (val === undefined || val === null || val === false) continue;
    el.setAttribute(cle, val === true ? "" : val);
  }
  for (const enfant of [].concat(enfants)) if (enfant != null) el.append(enfant);
  return el;
}

/** Icône de la bibliothèque (voir le <svg class="sprite"> dans index.html). */
export function ico(id, cls = "") {
  return `<svg class="ico ${cls}" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><use href="#i-${id}"/></svg>`;
}

/** Mélange une liste (Fisher-Yates) et renvoie une copie. */
export function melanger(liste) {
  const a = liste.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function auHasard(liste) {
  return liste[Math.floor(Math.random() * liste.length)];
}

export function borner(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function attendre(ms) {
  return new Promise((r) => setTimeout(r, reduit ? Math.min(ms, 30) : ms));
}

/** Comparaison tolérante : minuscules, sans accents, espaces réduits. */
export function simplifier(s) {
  return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim().replace(/\s+/g, " ");
}

/** « 1 message », « 3 messages ». */
export function pluriel(n, mot, motPluriel) {
  return `${n} ${n > 1 ? motPluriel || mot + "s" : mot}`;
}

/* ---------- Dates (les récits sont datés ; tout est affiché à la suisse romande) ---------- */

const fmt = (options) => new Intl.DateTimeFormat("fr-CH", options);
const fJour = fmt({ day: "numeric", month: "long", year: "numeric" });
const fJourCourt = fmt({ day: "numeric", month: "short" });
const fJourSemaine = fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
const fHeure = fmt({ hour: "2-digit", minute: "2-digit" });

function versDate(iso) {
  return new Date(iso.length <= 10 ? iso + "T12:00:00" : iso);
}
export const dateLongue = (iso) => fJour.format(versDate(iso));
export const dateCourte = (iso) => fJourCourt.format(versDate(iso));
export const dateSemaine = (iso) => fJourSemaine.format(versDate(iso));
export const heure = (iso) => fHeure.format(versDate(iso)).replace(":", " h ");
export const dateHeure = (iso) => `${dateLongue(iso)}, ${heure(iso)}`;

/** Étoiles obtenues pour un score (1 à 3 dès que le dossier est clos). */
export function etoilesPour(gagnes, total) {
  const p = total ? gagnes / total : 0;
  return p >= 0.85 ? 3 : p >= 0.6 ? 2 : 1;
}

export function etoilesHtml(n, max = 3) {
  let out = `<span class="stars" role="img" aria-label="${n} étoile${n > 1 ? "s" : ""} sur ${max}">`;
  for (let i = 0; i < max; i++) out += ico("star", "star" + (i < n ? "" : " off"));
  return out + "</span>";
}

/** Relance une animation CSS portée par une classe (secousse, rebond…). */
export function rejouer(el, classe) {
  if (!el) return;
  el.classList.remove(classe);
  void el.offsetWidth;
  el.classList.add(classe);
}

export function secouer(el) {
  rejouer(el, "shake");
}

/** Fait défiler jusqu'à un élément s'il n'est pas entièrement visible. */
export function montrer(el, bloc = "nearest") {
  if (!el || !el.isConnected) return;
  const r = el.getBoundingClientRect();
  if (r.top < 70 || r.bottom > window.innerHeight - 10) {
    el.scrollIntoView({ block: bloc, behavior: reduit ? "auto" : "smooth" });
  }
}
