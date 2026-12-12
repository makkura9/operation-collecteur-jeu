// Dossier 2 — MontriveMail : trier les 25 messages de Robin (légitime, phishing, arnaque) et
// justifier par un indice. On n'affiche jamais la bonne réponse : le message se valide quand la
// catégorie ET l'indice sont justes, sinon on invite à regarder l'adresse et le lien.

import { h, ico, T, esc, dateCourte, pluriel, appliquerStyles } from "../noyau/outils.js";
import { D } from "../noyau/donnees.js";
import { fenetre, toast } from "../noyau/ui.js";
import { etincelles, son } from "../noyau/fx.js";
import { creerLecteur, ouvrirPageDuLien } from "./mail.js";

export function messagerie(etape, ctx) {
  const mails = D.mails.mails, categories = D.mails.categories, indices = D.mails.indices;
  if (!ctx.data.classes) ctx.data.classes = {};
  const classes = ctx.data.classes;   // { id: { cat, ind, ok, rate } }

  const el = h(`<div class="mm-app-jeu">
    <div class="mm-barre-jeu"></div>
    <div class="mm-client">
      <div class="mm-bureau"><span class="mm-logo-jeu">MontriveMail</span><span class="mm-compte-jeu">robin.dupont@montrivemail.ch</span></div>
      <ul class="mm-liste-jeu"></ul>
    </div>
    <div class="mm-fin"></div>
  </div>`);
  const barre = el.querySelector(".mm-barre-jeu");
  const liste = el.querySelector(".mm-liste-jeu");
  const fin = el.querySelector(".mm-fin");

  const extrait = (m) => { const t = m.corps.find((p) => !p.startsWith("[[")) || ""; return t.length > 64 ? t.slice(0, 62) + "…" : t; };
  const nbOk = () => mails.filter((m) => classes[m.id] && classes[m.id].ok).length;

  function majBarre() {
    const ok = nbOk();
    barre.innerHTML = `<div class="mm-progress"><div class="mm-progress-txt">${ico("hook")} <b>${ok}</b> / ${mails.length} messages classés</div>
      <div class="mm-jauge"><span data-css="width:${Math.round(ok / mails.length * 100)}%"></span></div></div>`;
    appliquerStyles(barre);
    fin.innerHTML = "";
    if (ok >= mails.length) {
      const b = h(`<button class="btn primary big" type="button">${ico("check")} Clore le tri des messages</button>`);
      b.addEventListener("click", terminer);
      fin.append(h(`<p class="mm-fin-ok">Les 25 messages sont classés&nbsp;! Beau travail, analyste.</p>`), b);
    }
  }

  function dessinerListe() {
    liste.innerHTML = "";
    for (const m of mails) {
      const et = classes[m.id] || {};
      const badge = et.ok ? `<span class="mm-badge ${m.categorie}">${libelleCat(m.categorie, et)}</span>` : `<span class="mm-badge todo">à classer</span>`;
      const li = h(`<li></li>`);
      const b = h(`<button class="mm-ligne-jeu ${et.ok ? "classe" : ""}" type="button">
        <span class="mm-ligne-h"><strong>${esc(m.de.nom)}</strong><span class="mm-date-jeu">${dateCourte(m.date)}</span></span>
        <span class="mm-ligne-obj">${T(m.objet)}</span>
        <span class="mm-ligne-ex">${T(extrait(m))}</span>
        ${badge}</button>`);
      b.addEventListener("click", () => ouvrirMessage(m));
      li.appendChild(b);
      liste.appendChild(li);
    }
  }

  function libelleCat(catReelle, et) {
    // Montre la catégorie que l'élève a (bien) choisie, pas forcément la « vraie » officielle.
    const c = categories.find((x) => x.id === et.cat) || categories.find((x) => x.id === catReelle);
    return c ? c.texte : "classé";
  }

  function ouvrirMessage(mail) {
    const et = classes[mail.id] || (classes[mail.id] = { cat: "", ind: "", ok: false, rate: false });
    const contenu = h(`<div class="mm-lecture-jeu"></div>`);
    contenu.appendChild(creerLecteur(mail, { auClicLien: (lien) => ouvrirPageDuLien(lien) }));

    const panneau = h(`<div class="mm-classer ${et.ok ? "fige" : ""}">
      <p class="mm-classer-t">${ico("case")} ${et.ok ? "Message classé" : "Classez ce message"}</p>
      <p class="mm-classer-aide">Survolez les liens pour voir leur vraie adresse, puis choisissez.</p>
      <div class="mm-cats"></div>
      <label class="libelle" for="mm-ind">Indice principal</label>
      <select class="champ" id="mm-ind"></select>
      <div class="mm-classer-actions"></div>
      <p class="mm-verdict" role="status" aria-live="polite"></p>
    </div>`);
    const catsEl = panneau.querySelector(".mm-cats");
    categories.forEach((c) => {
      const b = h(`<button class="mm-cat ${c.id} ${et.cat === c.id ? "choisi" : ""}" type="button" data-cat="${c.id}"><b>${T(c.texte)}</b><span>${T(c.aide)}</span></button>`);
      b.addEventListener("click", () => { if (et.ok) return; et.cat = c.id; catsEl.querySelectorAll(".mm-cat").forEach((x) => x.classList.toggle("choisi", x.dataset.cat === c.id)); ctx.sauverData(); });
      catsEl.appendChild(b);
    });
    const sel = panneau.querySelector("#mm-ind");
    sel.appendChild(h(`<option value="">— Choisir un indice —</option>`));
    for (const ind of indices) sel.appendChild(h(`<option value="${ind.id}" ${et.ind === ind.id ? "selected" : ""}>${T(ind.texte)}</option>`));
    sel.disabled = et.ok;
    sel.addEventListener("change", () => { et.ind = sel.value; ctx.sauverData(); });

    const verdict = panneau.querySelector(".mm-verdict");
    const actions = panneau.querySelector(".mm-classer-actions");
    if (!et.ok) {
      const valider = h(`<button class="btn couleur" type="button">Classer ce message</button>`);
      valider.addEventListener("click", () => {
        if (!et.cat) { verdict.className = "mm-verdict ko"; verdict.textContent = "Choisissez d’abord une catégorie."; return; }
        if (!et.ind) { verdict.className = "mm-verdict ko"; verdict.textContent = "Choisissez l’indice qui justifie votre choix."; return; }
        const catOk = [mail.categorie].concat(mail.categories_acceptees || []).includes(et.cat);
        const indOk = mail.indices_valides.includes(et.ind);
        if (catOk && indOk) {
          et.ok = true; ctx.sauverData();
          son("ok"); etincelles(valider, 10);
          const reste = mails.filter((m) => !(classes[m.id] && classes[m.id].ok)).length;
          toast(`${ico("check")}<span>Message classé&nbsp;!${reste ? " Encore " + reste + "." : ""}</span>`, "ok");
          dessinerListe(); majBarre();
          dlg.close();
        } else {
          et.rate = true; ctx.sauverData();
          son("ko");
          verdict.className = "mm-verdict ko";
          verdict.textContent = !catOk
            ? "Pas tout à fait. Regardez l’adresse de l’expéditeur et la vraie adresse du lien avant de choisir la catégorie."
            : "La catégorie est bonne, mais l’indice choisi ne colle pas : cherchez ce qui trahit vraiment ce message.";
        }
      });
      actions.appendChild(valider);
    } else {
      panneau.querySelector(".mm-classer-aide").textContent = "";
      verdict.className = "mm-verdict ok";
      verdict.innerHTML = `${ico("check")} <span><b>Classé.</b> ${T(mail.explication)}</span>`;
    }

    contenu.appendChild(panneau);
    const dlg = fenetre(mail.objet, contenu, { icone: "mail", classe: "mm-fenetre" });
  }

  dessinerListe();
  majBarre();
  return el;

  function terminer() {
    for (const m of mails) {
      const et = classes[m.id] || {};
      ctx.marque(etape.notion, et.ok && !et.rate);
    }
    son("gagne");
    ctx.termine(null, "Vous avez démêlé le vrai du faux. Le piège qui a coûté cher à Robin est quelque part dans ce tri.");
  }
}
