// Dossier 6 — Dénouement : débloqué quand la frise est reconstituée. Récit (audio + texte),
// recrutement de Kenzo, signaux d'alerte à repérer, loi, et si l'on est victime.

import { h, ico, T, esc, melanger } from "../noyau/outils.js";
import { D } from "../noyau/donnees.js";
import { lecteurAudio, cliche, bulle } from "../noyau/ui.js";
import { etincelles, son } from "../noyau/fx.js";
import { compteARebours, friseReussie } from "./synthese-commun.js";

export function denouement(etape, ctx) {
  const d = D.synthese.denouement;
  const el = h(`<div class="syn deno-app"><div class="syn-rebours"></div></div>`);
  el.querySelector(".syn-rebours").appendChild(compteARebours());

  if (!friseReussie()) {
    el.appendChild(h(`<div class="deno-verrou carte sombre"><div class="verrou-cadenas" data-css="--c:var(--c)">${ico("padlock")}</div>
      <h2>Dénouement verrouillé</h2><p>${T(d.verrou)}</p>
      <a class="btn couleur" href="#/d/synthese/frise">Aller à la frise ${ico("next")}</a></div>`));
    return el;
  }

  // Image + récit audio
  el.appendChild(cliche(d.image, d.image_alt, "deno-image"));
  const { el: lecteurEl, arreter } = lecteurAudio(d.audio, { etiquette: "Écouter le dénouement" });
  const recit = h(`<section class="carte sombre deno-recit"><h2>${ico("headset")} Message de la Commandante Keller</h2></section>`);
  recit.appendChild(lecteurEl);
  const txt = h(`<div class="deno-texte"></div>`);
  for (const p of d.texte) txt.appendChild(h(`<p>${T(p)}</p>`));
  recit.appendChild(txt);
  recit.appendChild(h(`<p class="note">${ico("info")} ${T(d.note_fiction)}</p>`));
  el.appendChild(recit);

  // Recrutement de Kenzo
  el.appendChild(blocRecrutement(D.kenzo, d.signaux));

  // Chasse aux signaux (pick) : elle doit être terminée pour passer à la suite.
  const fin = h(`<div class="deno-fin"><p class="note deno-fin-attente">${ico("padlock")} Repérez tous les signaux d’alerte pour passer à la suite.</p></div>`);
  const suite = h(`<button class="btn primary big" type="button" hidden>${ico("next")} Passer aux réflexes</button>`);
  suite.addEventListener("click", () => ctx.termine(null, T(d.fin)));
  fin.appendChild(suite);
  el.appendChild(chasseSignaux(d.signaux, etape, ctx, () => {
    fin.querySelector(".deno-fin-attente").hidden = true;
    suite.hidden = false;
  }));

  // Loi + victime + dernier message
  el.appendChild(blocInfos(d));
  el.appendChild(blocDernier(d.dernier_message));

  el.appendChild(fin);

  // Arrête l'audio en quittant l'étape.
  if (ctx.auNettoyage) ctx.auNettoyage(arreter);
  return el;
}

function blocRecrutement(kenzo, signaux) {
  const nomSignal = {};
  for (const s of signaux.liste) nomSignal[s.id] = s.nom;
  const badge = (id) => (id ? `<span class="signal">${esc("⚠ " + nomSignal[id])}</span>` : "");
  const fil = h(`<div class="deno-fil" role="group" aria-label="Conversation de recrutement de Kenzo"></div>`);
  fil.appendChild(h(`<div class="deno-story${kenzo.story.signal ? " avec-signal" : ""}"><small>Story de ${esc(kenzo.story.auteur)}</small><span>${T(kenzo.story.texte)}</span>${badge(kenzo.story.signal)}</div>`));
  for (const m of kenzo.messages) {
    const envoyee = m.auteur === "kenzo";
    fil.appendChild(h(`<div class="deno-bulle ${envoyee ? "envoyee" : "recue"}${m.signal ? " avec-signal" : ""}"><span class="deno-auteur">${esc(kenzo.auteurs[m.auteur])}</span><span>${T(m.texte)}</span>${badge(m.signal)}</div>`));
  }
  const bouton = h(`<button class="btn small ghost" type="button" aria-pressed="false">${ico("warn")} Montrer les signaux d’alerte</button>`);
  bouton.addEventListener("click", () => { const v = fil.classList.toggle("signaux-visibles"); bouton.setAttribute("aria-pressed", String(v)); bouton.innerHTML = `${ico("warn")} ${v ? "Masquer" : "Montrer"} les signaux d’alerte`; });
  const sec = h(`<section class="carte sombre deno-recrut"><h2>${T(kenzo.titre)}</h2></section>`);
  const g = h(`<div class="deno-recrut-grille"></div>`);
  const col = h(`<div></div>`);
  col.append(h(`<p class="deno-contexte">${T(kenzo.contexte)}</p>`), fil, h(`<p class="deno-apres">${T(kenzo.apres)}</p>`), bouton);
  g.append(cliche(kenzo.image, kenzo.image_alt, "deno-portrait"), col);
  sec.append(g);
  return sec;
}

function chasseSignaux(signaux, etape, ctx, surFini) {
  const sec = h(`<section class="carte sombre"><h2>${ico("loupe")} ${T(signaux.titre)}</h2><p class="syn-consigne">${T(signaux.consigne)} Trouvez-les tous (plus deux intrus).</p></section>`);
  const options = signaux.liste.map((s) => ({ t: s.nom, ok: true, fb: s.texte }))
    .concat([{ t: "Une offre affichée publiquement", ok: false, fb: "Être public n’est pas en soi un signal : c’est le contenu qui alerte." },
      { t: "Un message bien orthographié", ok: false, fb: "Les escrocs écrivent parfois sans fautes : ce n’est pas un critère." }]);
  const besoin = options.filter((o) => o.ok).length;
  let trouves = 0, faux = 0;
  const comp = h(`<p class="count"><b>0</b> / ${besoin} signaux repérés</p>`);
  const chips = h(`<div class="chips"></div>`);
  const fb = h(`<p class="mini-fb" aria-live="polite"></p>`);
  melanger(options).forEach((o) => {
    const b = h(`<button class="chip" type="button">${T(o.t)}</button>`);
    b.addEventListener("click", () => {
      b.disabled = true;
      if (o.ok) {
        trouves++; b.classList.add("is-ok"); comp.querySelector("b").textContent = trouves; etincelles(b, 8); son("ok");
        fb.className = "mini-fb ok"; fb.innerHTML = `${ico("check")}<span><b>${T(o.t)}.</b> ${T(o.fb)}</span>`;
        if (trouves === besoin) {
          for (let i = 0; i < besoin; i++) ctx.marque(etape.notion, i >= faux);
          chips.classList.add("done");
          chips.querySelectorAll("button").forEach((x) => { x.disabled = true; });
          son("gagne");
          if (surFini) surFini();
        }
      } else { faux++; b.classList.add("is-ko"); son("ko"); fb.className = "mini-fb ko"; fb.innerHTML = `${ico("x")}<span>${T(o.fb)}</span>`; }
    });
    chips.appendChild(b);
  });
  sec.append(comp, chips, fb);
  return sec;
}

function blocInfos(d) {
  const sec = h(`<div class="deno-infos"></div>`);
  sec.appendChild(h(`<section class="carte sombre"><h2>${ico("warn")} ${T(d.signaux.titre)}</h2><ul class="deno-liste">${d.signaux.liste.map((s) => `<li><strong>${T(s.nom)} :</strong> ${T(s.texte)}</li>`).join("")}</ul></section>`));
  sec.appendChild(h(`<section class="carte sombre"><h2>${ico("info")} ${T(d.loi.titre)}</h2>${d.loi.points.map((p) => `<p>${T(p)}</p>`).join("")}</section>`));
  sec.appendChild(h(`<section class="carte sombre"><h2>${ico("shield")} ${T(d.victime.titre)}</h2><ol class="deno-etapes">${d.victime.etapes.map((e) => `<li>${T(e)}</li>`).join("")}</ol></section>`));
  return sec;
}

function blocDernier(m) {
  const sec = h(`<section class="carte sombre deno-dernier"><h2>${ico("tirelire")} ${T(m.titre)}</h2></section>`);
  const g = h(`<div class="deno-dernier-grille"></div>`);
  g.append(cliche(m.image, m.image_alt, "deno-tirelire"), h(`<blockquote><p>${T("« " + m.texte + " »")}</p><footer>${esc(m.signature)}</footer></blockquote>`));
  sec.appendChild(g);
  return sec;
}
