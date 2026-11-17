// Dossier 3 — deux journaux en lecture : le kit de phishing (ce que Robin a tapé) et le journal
// de connexion (qui s'est connecté, quand, d'où). Chacun finit par une petite question d'Iris.

import { h, ico, T, esc, melanger } from "../noyau/outils.js";
import { D } from "../noyau/donnees.js";
import { bulle } from "../noyau/ui.js";
import { etincelles, son } from "../noyau/fx.js";

const fDH = new Intl.DateTimeFormat("fr-CH", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

function tableJournal(données, surLigne) {
  const cle = { "Date et heure": "date", "Horodatage": "date", "Adresse e-mail saisie": "email", "Mot de passe saisi": "motdepasse", "Service": "service", "Appareil": "appareil", "Lieu estimé": "lieu", "Résultat": "resultat" };
  const cadre = h(`<div class="jr-cadre"><table class="jr-table"><thead><tr>${données.colonnes.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody></tbody></table></div>`);
  const tb = cadre.querySelector("tbody");
  données.lignes.forEach((ligne, i) => {
    const tr = h(`<tr class="${ligne.suspecte ? "suspecte" : ""}"></tr>`);
    for (const col of données.colonnes) {
      if (col === "Date et heure" || col === "Horodatage") tr.appendChild(h(`<td class="jr-dh">${esc(fDH.format(new Date(ligne.date)).replace(",", " ·"))}</td>`));
      else if (col === "Mot de passe saisi") tr.appendChild(h(`<td><code class="jr-mdp">${esc(ligne.motdepasse)}</code></td>`));
      else tr.appendChild(h(`<td>${T(String(ligne[cle[col]] ?? ""))}</td>`));
    }
    if (surLigne) surLigne(tr, ligne, i);
    tb.appendChild(tr);
  });
  return cadre;
}

/* ---------- Le journal du kit de phishing ---------- */
export function kit(etape, ctx) {
  const d = D.kitPhishing;
  const el = h(`<div class="jr">
    <div class="jr-bulle"></div>
    <section class="carte sombre jr-bloc"><h3>${ico("terminal")} ${T(d.titre)}</h3><p class="jr-intro">${T(d.intro)}</p></section>
    <div class="jr-note"></div>
    <div class="jr-q"></div>
  </div>`);
  el.querySelector(".jr-bulle").appendChild(bulle("La police a saisi le serveur du Collecteur. Voici ce que la fausse page a <b>vraiment</b> reçu.", "compacte"));
  el.querySelector(".jr-bloc").appendChild(tableJournal(d));
  el.querySelector(".jr-note").appendChild(h(`<p class="note jr-remarque">${ico("bulb")} ${T(d.note)}</p>`));

  // Question : qu'a tapé Robin ?
  const q = el.querySelector(".jr-q");
  q.appendChild(h(`<h2 class="q q2">Qu’a réellement saisi Robin sur la fausse page&nbsp;?</h2>`));
  const opts = [
    { t: "« azerty123 » — un faux mot de passe, tapé par méfiance", ok: true },
    { t: "Son vrai mot de passe de messagerie", ok: false, fb: "Non : il a tapé un faux. C’est tout le mystère de ce dossier." },
    { t: "Son numéro de carte bancaire", ok: false, fb: "La page demandait un mot de passe, pas une carte." },
  ];
  q.appendChild(qcmLocal(opts, ctx, etape, "Robin a tapé un faux mot de passe. Pourtant, quelqu’un est entré dans sa messagerie. Comment ? C’est ce que révèle la fuite ArenaZone."));
  return el;
}

/* ---------- Le journal de connexion ---------- */
export function journal(etape, ctx) {
  const d = D.journalConnexion;
  const el = h(`<div class="jr">
    <div class="jr-bulle"></div>
    <section class="carte sombre jr-bloc"><h3>${ico("clock")} ${T(d.titre)}</h3><p class="jr-intro">${T(d.intro)}</p></section>
    <div class="jr-note"></div>
    <div class="jr-q"></div>
  </div>`);
  el.querySelector(".jr-bulle").appendChild(bulle("Comparez les appareils, les lieux et les heures. Une connexion détonne.", "compacte"));
  // La ligne « ordinateur inconnu » en pleine nuit est cliquable : la repérer fait partie du jeu.
  let repere = false, rate = false;
  const bloc = el.querySelector(".jr-bloc");
  bloc.appendChild(tableJournal(d, (tr, ligne) => {
    const suspect = ligne.appareil && ligne.appareil.toLowerCase().includes("inconnu");
    tr.classList.add("jr-clic");
    tr.tabIndex = 0; tr.setAttribute("role", "button");
    const choisir = () => {
      if (repere) return;
      if (suspect) {
        repere = true;
        tr.classList.add("jr-repere");
        son("ok");
        montrerQuestion();
      } else { rate = true; son("ko"); tr.classList.add("jr-faux"); setTimeout(() => tr.classList.remove("jr-faux"), 500); }
    };
    tr.addEventListener("click", choisir);
    tr.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choisir(); } });
  }));
  el.querySelector(".jr-note").appendChild(h(`<p class="note jr-remarque">${ico("bulb")} ${T(d.note)}</p>`));
  bloc.insertBefore(h(`<p class="jr-consigne">Cliquez la connexion qui vous paraît suspecte.</p>`), bloc.querySelector(".jr-cadre"));

  const q = el.querySelector(".jr-q");
  function montrerQuestion() {
    q.innerHTML = "";
    q.appendChild(h(`<h2 class="q q2">Deux services ont été ouverts cette nuit-là avec le mot de passe de Robin. Qu’en déduire&nbsp;?</h2>`));
    const opts = [
      { t: "Robin réutilisait le même mot de passe pour sa messagerie et son stockage", ok: true },
      { t: "Le Collecteur a deviné deux mots de passe différents la même nuit", ok: false, fb: "Improbable. Le plus simple : c’était le même mot de passe partout." },
      { t: "La messagerie a été piratée au hasard", ok: false, fb: "Non : la connexion a réussi du premier coup, avec le bon mot de passe." },
    ];
    q.appendChild(qcmLocal(opts, ctx, etape, "Un mot de passe réutilisé partout : une seule fuite, et tous les comptes tombent. D’où l’intérêt d’un mot de passe différent par site."));
    q.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
  return el;
}

/* ---------- Petit QCM réutilisé par les deux journaux ---------- */
function qcmLocal(options, ctx, etape, fbFinal) {
  const liste = melanger(options);
  const box = h(`<div class="opts"></div>`);
  let fait = false;
  liste.forEach((o) => {
    const b = h(`<button class="opt" type="button"><span class="opt-t">${T(o.t)}</span><span class="opt-m" aria-hidden="true"></span></button>`);
    b.addEventListener("click", () => {
      if (fait) return; fait = true;
      [...box.children].forEach((c, i) => { c.disabled = true; if (liste[i].ok) { c.classList.add("is-ok"); c.querySelector(".opt-m").innerHTML = ico("check"); } });
      if (!o.ok) { b.classList.add("is-ko"); b.querySelector(".opt-m").innerHTML = ico("x"); son("ko"); } else son("ok");
      ctx.marque(etape.notion, o.ok);
      ctx.termine(o.ok, (o.fb ? T(o.fb) + " " : "") + T(fbFinal));
    });
    box.appendChild(b);
  });
  return box;
}
