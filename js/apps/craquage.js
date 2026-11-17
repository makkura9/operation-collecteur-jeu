// Dossier 3 — La fuite ArenaZone et l'attaque par dictionnaire.
// Trois temps : repérer le compte de Robin dans la fuite ; lancer l'attaque par mots de passe
// courants (les comptes faibles tombent) ; fabriquer un dictionnaire sur mesure pour viser Robin.

import { h, ico, T, esc, pluriel } from "../noyau/outils.js";
import { D } from "../noyau/donnees.js";
import { bulle, toast } from "../noyau/ui.js";
import { etincelles, confettis, son } from "../noyau/fx.js";
import { genererVariantes, suffixesDeDates, craquer } from "./mots-de-passe.js";

export function craquage(etape, ctx) {
  const fuite = D.fuiteArenazone, comptes = fuite.comptes, courants = D.motsDePasseCourants.mots;
  if (!ctx.data.perso) ctx.data.perso = { mots: "", dates: "" };
  let robinTrouve = false, courantFait = false;

  const el = h(`<div class="crk">
    <div class="crk-bulle"></div>

    <section class="carte sombre crk-sec">
      <h3>1 · ${ico("folder")} La fuite ArenaZone (2023)</h3>
      <p class="crk-p">Voici <b>${comptes.length}</b> comptes de la fuite : un pseudo, un e-mail et l’<b>empreinte</b> du mot de passe. Retrouvez le compte de Robin (son pseudo était dans votre fiche cible).</p>
      <input class="champ crk-filtre" type="search" placeholder="Filtrer : pseudo ou e-mail" autocomplete="off">
      <div class="crk-cadre"><table class="crk-table"><thead><tr><th>Pseudo</th><th>E-mail</th><th>Empreinte SHA-256</th></tr></thead><tbody></tbody></table></div>
    </section>

    <section class="carte sombre crk-sec">
      <h3>2 · ${ico("terminal")} Attaque par mots de passe courants</h3>
      <p class="crk-p">L’outil calcule l’empreinte de chaque mot d’une liste des mots de passe les plus utilisés, puis la compare à la fuite. <b>Les comptes faibles tombent en un instant.</b></p>
      <button class="btn couleur" type="button" id="crk-courants">${ico("play")} Lancer l’attaque</button>
      <p class="crk-progress mono" hidden></p>
      <div class="crk-res" id="crk-res-courants"></div>
    </section>

    <section class="carte sombre crk-sec crk-perso" hidden>
      <h3>3 · ${ico("key")} Dictionnaire sur mesure</h3>
      <p class="crk-p">Les mots courants n’ont pas eu Robin : son mot de passe est « personnel ». À vous de penser comme lui, à partir de votre fiche cible : un mot qui compte pour lui, suivi d’une date.</p>
      <label class="libelle" for="crk-mots">Mots liés à la cible <span class="crk-aide">(séparés par des virgules)</span></label>
      <textarea id="crk-mots" class="champ" placeholder="ex. : un prénom, un animal, un lieu…" spellcheck="false"></textarea>
      <label class="libelle" for="crk-dates">Dates et années qui comptent</label>
      <input id="crk-dates" class="champ mono" type="text" placeholder="jj.mm.aaaa ou aaaa" autocomplete="off" spellcheck="false">
      <p class="crk-dates-ign note" hidden></p>
      <div class="crk-perso-actions">
        <button class="btn couleur" type="button" id="crk-lancer">${ico("play")} Attaquer la fuite avec ce dictionnaire</button>
        <span class="crk-compte doux">Candidats : <b>0</b></span>
      </div>
      <p class="crk-progress mono" id="crk-progress2" hidden></p>
      <div class="crk-res" id="crk-res-perso"></div>
    </section>

    <div class="crk-fin"></div>
  </div>`);

  el.querySelector(".crk-bulle").appendChild(bulle(
    "Robin a donné un faux mot de passe au piège. Mais son mot de passe de jeu, lui, a fuité en 2023… et c’était le même partout.", "compacte"));

  /* ----- 1. Tableau de la fuite ----- */
  const tbody = el.querySelector(".crk-table tbody");
  const filtre = el.querySelector(".crk-filtre");
  function dessinerFuite() {
    const terme = filtre.value.trim().toLowerCase();
    tbody.innerHTML = "";
    for (const c of comptes) {
      if (terme && !(c.pseudo + " " + c.email).toLowerCase().includes(terme)) continue;
      const estRobin = c.email.includes("robin.dupont");
      const tr = h(`<tr class="${estRobin ? "crk-robin" : ""}">
        <td><button class="crk-pseudo" type="button">${esc(c.pseudo)}</button></td>
        <td class="crk-mail">${esc(c.email)}</td>
        <td class="crk-emp mono">${esc(c.empreinte)}</td></tr>`);
      tr.querySelector(".crk-pseudo").addEventListener("click", () => {
        if (estRobin) {
          if (!robinTrouve) { robinTrouve = true; son("ok"); }
          tr.classList.add("vu");
          etincelles(tr, 8);
          toast(`${ico("check")}<span>C’est bien le compte de Robin (${esc(c.pseudo)}).</span>`, "ok");
        } else {
          toast(`${ico("info")}<span>${esc(c.pseudo)} : pas Robin. Cherchez son pseudo de jeu.</span>`);
        }
      });
      tbody.appendChild(tr);
    }
  }
  filtre.addEventListener("input", dessinerFuite);
  dessinerFuite();

  /* ----- 2. Attaque par mots courants ----- */
  const progress1 = el.querySelector(".crk-sec:nth-of-type(2) .crk-progress");
  const res1 = el.querySelector("#crk-res-courants");
  el.querySelector("#crk-courants").addEventListener("click", async (e) => {
    e.target.disabled = true;
    progress1.hidden = false;
    const r = await craquer(courants, comptes, (f, t) => { progress1.textContent = `Calcul… ${f} / ${t} empreintes testées`; });
    progress1.hidden = true;
    courantFait = true;
    afficherResultat(res1, r, "mots de passe courants", false);
    el.querySelector(".crk-perso").hidden = false;
    el.querySelector(".crk-perso").scrollIntoView({ block: "nearest", behavior: "smooth" });
    e.target.disabled = false;
    e.target.innerHTML = `${ico("replay")} Relancer`;
  });

  /* ----- 3. Dictionnaire personnalisé ----- */
  const champMots = el.querySelector("#crk-mots"), champDates = el.querySelector("#crk-dates");
  const compte = el.querySelector(".crk-compte b"), ign = el.querySelector(".crk-dates-ign");
  const res2 = el.querySelector("#crk-res-perso"), progress2 = el.querySelector("#crk-progress2");
  champMots.value = ctx.data.perso.mots; champDates.value = ctx.data.perso.dates;
  const decouper = (t) => t.split(/[,\n;]+/).map((x) => x.trim()).filter(Boolean);
  function majCandidats() {
    ctx.data.perso = { mots: champMots.value, dates: champDates.value };
    ctx.sauverData();
    const cands = genererVariantes(decouper(champMots.value), { dates: decouper(champDates.value) });
    compte.textContent = cands.length;
    const nonComprises = suffixesDeDates(decouper(champDates.value)).ignorees;
    ign.hidden = nonComprises.length === 0;
    if (nonComprises.length) ign.textContent = `Non reconnu : ${nonComprises.join(", ")}. Écrivez en chiffres, ex. 31.12.1999 ou 1999.`;
    return cands;
  }
  champMots.addEventListener("input", majCandidats);
  champDates.addEventListener("input", majCandidats);
  if (champMots.value) majCandidats();

  el.querySelector("#crk-lancer").addEventListener("click", async (e) => {
    const cands = majCandidats();
    if (!cands.length) { toast(`${ico("info")}<span>Entrez d’abord quelques mots et une date.</span>`); return; }
    e.target.disabled = true;
    progress2.hidden = false;
    const r = await craquer(cands, comptes, (f, t) => { progress2.textContent = `Calcul… ${f} / ${t} candidats testés`; });
    progress2.hidden = true;
    e.target.disabled = false;
    const robin = r.trouves.find((t) => t.email.includes("robin.dupont"));
    afficherResultat(res2, r, "dictionnaire sur mesure", true);
    if (robin) {
      robinTrouve = true;
      son("gagne");
      if (!el.querySelector(".crk-fin .btn")) {
        const fin = el.querySelector(".crk-fin");
        fin.appendChild(h(`<div class="crk-trouve"><p>${ico("key")} <b>Mot de passe de Robin retrouvé :</b> <code>${esc(robin.motDePasse)}</code></p>
          <p class="note">C’est aussi votre code de sortie. Un mot de passe « personnel »… mais entièrement devinable à partir de ce qu’il publie.</p></div>`));
        const b = h(`<button class="btn primary big" type="button">${ico("check")} Clore cette pièce</button>`);
        b.addEventListener("click", terminer);
        fin.appendChild(b);
        confettis(60);
        fin.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    } else {
      toast(`${ico("info")}<span>Aucun compte de Robin trouvé. Pensez à son chat et à une année qui compte.</span>`);
    }
  });

  function afficherResultat(zone, r, nom, perso) {
    zone.innerHTML = "";
    zone.appendChild(h(`<p class="crk-res-essais">Dictionnaire « ${esc(nom)} » : <b>${r.essais}</b> essais contre ${comptes.length} comptes.</p>`));
    if (!r.trouves.length) { zone.appendChild(h(`<p class="note">Aucun mot de passe retrouvé avec ce dictionnaire.</p>`)); return; }
    const ul = h(`<ul class="crk-trouves"></ul>`);
    for (const t of r.trouves) {
      const estRobin = t.email.includes("robin.dupont");
      ul.appendChild(h(`<li class="${estRobin ? "robin" : ""}"><strong>${esc(t.pseudo)}</strong> <span class="doux">(${esc(t.email)})</span> → <code>${esc(t.motDePasse)}</code></li>`));
    }
    zone.appendChild(h(`<p class="crk-res-n">${pluriel(r.trouves.length, "mot de passe retrouvé", "mots de passe retrouvés")} :</p>`));
    zone.appendChild(ul);
    if (!perso && !r.trouves.some((t) => t.email.includes("robin.dupont"))) {
      zone.appendChild(h(`<p class="note crk-note-robin">${ico("bulb")} Les comptes faibles sont tombés… mais pas celui de Robin. Son mot de passe n’est pas « courant » : il faut viser plus juste (étape 3).</p>`));
    }
  }

  function terminer() {
    ctx.marque(etape.notion, courantFait);  // a compris l'attaque par dictionnaire
    ctx.marque(etape.notion, robinTrouve);  // a retrouvé le mot de passe de Robin
    ctx.termine(null, "Un seul mot de passe, réutilisé partout et devinable : c’est par là que le Collecteur est entré. La parade tient en deux mots : long et différent.");
  }

  return el;
}
