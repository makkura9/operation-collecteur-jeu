// Effets visuels et sonores : fond « réseau », étincelles, confettis, petits sons.
// Les sons sont fabriqués par le navigateur (aucun fichier) et coupés par défaut : en classe,
// douze ordinateurs qui bipent, c'est beaucoup. Le bouton haut-parleur du QG les active.

import { reduit, h, auHasard } from "./outils.js";
import { Etat } from "./etat.js";

const COULEURS = ["#FFD23F", "#3DD6C6", "#6C9BFF", "#B197FF", "#FF85B0", "#FFA940", "#45D4F5"];

/* ---------- Fond animé : des nœuds reliés, parcourus par des paquets ---------- */
export function fond(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  let w = 0, hauteur = 0, dpr = 1, noeuds = [], paquets = [], raf = 0, dernier = 0, attente = 0;
  const LIEN = 150;

  function dimensionner() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; hauteur = window.innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(hauteur * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.max(16, Math.min(54, Math.round((w * hauteur) / 26000)));
    noeuds = [];
    for (let i = 0; i < n; i++) {
      noeuds.push({
        x: Math.random() * w, y: Math.random() * hauteur,
        vx: (Math.random() - 0.5) * 0.16, vy: (Math.random() - 0.5) * 0.16,
        r: 1.4 + Math.random() * 1.8,
      });
    }
    paquets = [];
    dessiner(0);
  }

  function dessiner(dt) {
    ctx.clearRect(0, 0, w, hauteur);
    for (const a of noeuds) {
      a.x += a.vx * dt; a.y += a.vy * dt;
      if (a.x < -20) a.x = w + 20; else if (a.x > w + 20) a.x = -20;
      if (a.y < -20) a.y = hauteur + 20; else if (a.y > hauteur + 20) a.y = -20;
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < noeuds.length; i++) {
      const a = noeuds[i];
      for (let j = i + 1; j < noeuds.length; j++) {
        const b = noeuds[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LIEN) {
          ctx.strokeStyle = `rgba(150,180,255,${(0.16 * (1 - d / LIEN)).toFixed(3)})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    ctx.fillStyle = "rgba(190,206,255,0.42)";
    for (const a of noeuds) { ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.283); ctx.fill(); }
    for (let i = paquets.length - 1; i >= 0; i--) {
      const p = paquets[i];
      p.t += dt / p.duree;
      if (p.t >= 1) { paquets.splice(i, 1); continue; }
      ctx.globalAlpha = Math.sin(p.t * Math.PI);
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.a.x + (p.b.x - p.a.x) * p.t, p.a.y + (p.b.y - p.a.y) * p.t, 2.6, 0, 6.283);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function lancerPaquet() {
    for (let essais = 0; essais < 12; essais++) {
      const a = auHasard(noeuds), b = auHasard(noeuds);
      if (a === b) continue;
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < LIEN && d > 40) { paquets.push({ a, b, t: 0, duree: 700 + d * 6, c: auHasard(COULEURS) }); return; }
    }
  }

  function image(maintenant) {
    const dt = Math.min(maintenant - dernier, 50); dernier = maintenant;
    attente += dt;
    if (attente > 520) { attente = 0; lancerPaquet(); }
    dessiner(dt);
    raf = requestAnimationFrame(image);
  }

  const demarrer = () => { if (!raf && !reduit) { dernier = performance.now(); raf = requestAnimationFrame(image); } };
  const arreter = () => { cancelAnimationFrame(raf); raf = 0; };

  let minuteur;
  window.addEventListener("resize", () => { clearTimeout(minuteur); minuteur = setTimeout(dimensionner, 150); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) arreter(); else demarrer(); });
  dimensionner();
  demarrer();
}

/* ---------- Étincelles autour d'une bonne réponse ---------- */
export function etincelles(el, n = 10) {
  if (reduit || !el || !el.isConnected) return;
  const r = el.getBoundingClientRect();
  const couche = h('<div class="burst" aria-hidden="true"></div>');
  couche.style.left = r.left + r.width / 2 + "px";
  couche.style.top = r.top + r.height / 2 + "px";
  for (let i = 0; i < n; i++) {
    const angle = (i / n) * 6.283 + Math.random() * 0.5;
    const distance = Math.min(Math.max(r.width, r.height) * 0.35, 150) + 26 + Math.random() * 34;
    const s = document.createElement("i");
    s.style.setProperty("--dx", (Math.cos(angle) * distance).toFixed(1) + "px");
    s.style.setProperty("--dy", (Math.sin(angle) * distance * 0.7).toFixed(1) + "px");
    s.style.background = COULEURS[i % COULEURS.length];
    if (i % 3 === 0) s.style.borderRadius = "2px";
    couche.appendChild(s);
  }
  document.body.appendChild(couche);
  setTimeout(() => couche.remove(), 800);
}

/* ---------- Confettis (dossier clos, certificat) ---------- */
export function confettis(quantite = 110) {
  if (reduit) return;
  const c = document.createElement("canvas");
  c.className = "confetti";
  c.setAttribute("aria-hidden", "true");
  document.body.appendChild(c);
  const ctx = c.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth, hauteur = window.innerHeight;
  c.width = w * dpr; c.height = hauteur * dpr;
  ctx.scale(dpr, dpr);
  const morceaux = [];
  for (let i = 0; i < quantite; i++) {
    const cote = i % 2 ? 1 : -1;
    morceaux.push({
      x: w / 2 + cote * (w * 0.5 + 10), y: hauteur * 0.72,
      vx: -cote * (4 + Math.random() * (w / 90 + 6)), vy: -(9 + Math.random() * 12),
      s: 5 + Math.random() * 6, rot: Math.random() * 6.283, vr: (Math.random() - 0.5) * 0.4,
      c: COULEURS[i % COULEURS.length], vie: 0,
    });
  }
  let dernier = performance.now();
  (function image(maintenant) {
    const dt = Math.min((maintenant - dernier) / 16.7, 3); dernier = maintenant;
    ctx.clearRect(0, 0, w, hauteur);
    let vivant = false;
    for (const p of morceaux) {
      p.vie += dt;
      p.vy += 0.34 * dt; p.vx *= Math.pow(0.985, dt);
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.y < hauteur + 30) vivant = true;
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, 1 - p.vie / 190);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66);
      ctx.restore();
    }
    if (vivant && morceaux[0].vie < 200) requestAnimationFrame(image); else c.remove();
  })(dernier);
}

/* ---------- Sons de l'interface ----------
   Fabriqués par le navigateur (aucun fichier), actifs par défaut ; le bouton haut-parleur les
   coupe (accueil, QG, dossier, étape, bilan). Le volume reste discret : 12 postes dans une salle. */
let audioCtx = null;
let dernierGrosSon = 0;   // pour ne pas empiler le « changement d'écran » sur un son important

function note(frequence, debut, duree, type = "sine", volume = 0.12) {
  const t0 = audioCtx.currentTime + debut;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequence, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duree);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start(t0);
  osc.stop(t0 + duree + 0.02);
}

/** Une note qui glisse d'une fréquence à l'autre (effets « pop », « souffle »…). */
function glisse(f1, f2, debut, duree, type = "sine", volume = 0.08) {
  const t0 = audioCtx.currentTime + debut;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f1, t0);
  osc.frequency.exponentialRampToValueAtTime(f2, t0 + duree);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duree);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start(t0);
  osc.stop(t0 + duree + 0.02);
}

const PARTITIONS = {
  // Interface
  clic: () => { note(1320, 0, 0.035, "triangle", 0.05); },
  page: () => { glisse(260, 620, 0, 0.16, "sine", 0.05); },
  pop: () => { glisse(420, 880, 0, 0.09, "sine", 0.09); },
  ferme: () => { glisse(760, 360, 0, 0.09, "sine", 0.07); },
  notif: () => { note(988, 0, 0.09, "sine", 0.07); note(1319, 0.08, 0.14, "sine", 0.07); },
  blip: () => { note(1047, 0, 0.07, "sine", 0.07); note(1568, 0.06, 0.1, "sine", 0.05); },
  // Réponses
  ok: () => { note(660, 0, 0.12); note(990, 0.09, 0.18); },
  ko: () => { note(220, 0, 0.16, "triangle"); note(175, 0.1, 0.22, "triangle"); },
  // Bilans d'étape et grands moments
  succes: () => { [523, 659, 784].forEach((f, i) => note(f, i * 0.08, 0.18, "sine", 0.1)); },
  mid: () => { note(523, 0, 0.14, "sine", 0.09); note(587, 0.11, 0.2, "sine", 0.09); },
  rate: () => { note(330, 0, 0.14, "triangle", 0.1); note(262, 0.12, 0.24, "triangle", 0.1); },
  tampon: () => { note(90, 0, 0.2, "sawtooth", 0.2); note(60, 0.02, 0.26, "square", 0.12); },
  gagne: () => { [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.1, 0.22)); },
  ouvre: () => { note(330, 0, 0.1, "triangle"); note(440, 0.08, 0.1, "triangle"); note(660, 0.16, 0.25, "triangle"); },
};
const PETITS = new Set(["clic", "page", "pop", "ferme", "notif", "blip"]);

/** Joue un petit son (si les sons sont actifs). « page » s'efface derrière un son important. */
export function son(nom) {
  if (!Etat.son || !PARTITIONS[nom]) return;
  const maintenant = performance.now();
  if (nom === "page" && maintenant - dernierGrosSon < 350) return;
  if (!PETITS.has(nom)) dernierGrosSon = maintenant;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    PARTITIONS[nom]();
  } catch (erreur) { /* pas de son sur cet appareil : sans importance */ }
}

/* Un « clic » discret pour tout élément d'interface activé (souris, doigt ou clavier). Les
   éléments qui jouent déjà leur propre son de réponse (bonne / mauvaise) sont exclus. */
const CLIQUABLES = 'button, a[href], [role="button"], summary, select, input[type="checkbox"], input[type="radio"], label.quiz-opt, label.fiche-reseau';
const DEJA_SONORES = '.opt, .chip, .cat, .scan-chip, .histo-ligne, .jr-clic, .cr-dec-ligne, .m-item, .refl, .frise-boutons, .ligne-cliquable, [data-son="0"]';

export function activerSonsInterface() {
  document.addEventListener("click", (e) => {
    const cible = e.target.closest && e.target.closest(CLIQUABLES);
    if (!cible || cible.closest(DEJA_SONORES)) return;
    if (cible.disabled || cible.getAttribute("aria-disabled") === "true") return;
    son("clic");
  }, true);
}
