// Les mini-jeux génériques, partagés par les dossiers (qcm, pick, sort, match, order).
// Portés et adaptés de « Requête Express ». Chaque activité reçoit (etape, ctx) et renvoie un
// élément à insérer dans l'étape. Elle communique avec le moteur par :
//   ctx.marque(notion, ok)   compte une réponse (juste du premier coup, ou non)
//   ctx.termine(ok, html)    termine l'étape et affiche l'explication dans la barre de retour
//   ctx.indice(html)         Iris glisse un indice (compté, pour ne pas le donner d'emblée)

import { h, ico, T, melanger, secouer, auHasard } from "../noyau/outils.js";
import { etincelles, son } from "../noyau/fx.js";

const A = {};

function miniRetour(el, ok, html) {
  el.className = "mini-fb " + (ok ? "ok" : "ko");
  el.innerHTML = `${ico(ok ? "check" : "x")}<span>${html}</span>`;
}

/* ================= QCM : une seule bonne réponse ================= */
A.qcm = function (etape, ctx) {
  const el = h(`<div class="act act-qcm"><div class="opts${etape.code ? " code" : ""}"></div></div>`);
  const boite = el.firstElementChild;
  const options = melanger(etape.options);
  let fait = false;
  options.forEach((o) => {
    const b = h(`<button class="opt" type="button"><span class="opt-t">${T(o.t)}</span><span class="opt-m" aria-hidden="true"></span></button>`);
    b.addEventListener("click", () => {
      if (fait) return;
      fait = true;
      Array.prototype.forEach.call(boite.children, (c, i) => {
        c.disabled = true;
        if (options[i].ok) { c.classList.add("is-ok"); c.querySelector(".opt-m").innerHTML = ico("check"); }
      });
      if (!o.ok) { b.classList.add("is-ko"); b.querySelector(".opt-m").innerHTML = ico("x"); secouer(b); son("ko"); }
      else { etincelles(b); son("ok"); }
      ctx.marque(etape.notion, o.ok);
      ctx.termine(o.ok, (o.fb ? T(o.fb) + " " : "") + T(etape.fb || ""));
    });
    boite.appendChild(b);
  });
  return el;
};

/* ================= PICK : trouver toutes les bonnes réponses ================= */
A.pick = function (etape, ctx) {
  const besoin = etape.options.filter((o) => o.ok).length;
  let trouves = 0, faux = 0;
  const el = h(`<div class="act act-pick">
    <p class="count"><b>0</b> / ${besoin} trouvés</p>
    <div class="chips"></div><p class="mini-fb" aria-live="polite"></p></div>`);
  const count = el.querySelector(".count b"), chips = el.querySelector(".chips"), fb = el.querySelector(".mini-fb");
  melanger(etape.options).forEach((o) => {
    const b = h(`<button class="chip" type="button">${T(o.t)}</button>`);
    b.addEventListener("click", () => {
      b.disabled = true;
      if (o.ok) {
        trouves++;
        b.classList.add("is-ok");
        count.textContent = trouves;
        etincelles(b, 8); son("ok");
        miniRetour(fb, true, `<b>${T(o.t)}.</b> ${T(o.fb || "")}`);
        if (trouves === besoin) {
          chips.classList.add("done");
          Array.prototype.forEach.call(chips.children, (c) => { c.disabled = true; });
          for (let i = 0; i < besoin; i++) ctx.marque(etape.notion, i >= faux);
          ctx.termine(faux === 0, T(etape.fb || ""));
        }
      } else {
        faux++;
        b.classList.add("is-ko");
        secouer(b); son("ko");
        miniRetour(fb, false, `<b>${T(o.t)} ?</b> ${T(o.fb || "Non.")}`);
      }
    });
    chips.appendChild(b);
  });
  return el;
};

/* ================= SORT : classer des cartes (boutons ou glisser) ================= */
A.sort = function (etape, ctx) {
  const cartes = etape.fixed ? etape.cards.slice() : melanger(etape.cards);
  const cats = etape.cats, n = cats.length;
  let i = 0, occupe = false, carteEl = null;
  const bacs = {};
  const el = h(`<div class="act act-sort n${n}">
    <div class="deck"><p class="count"></p><div class="stack"></div></div>
    <div class="cats"></div>
    <p class="mini-fb" aria-live="polite"></p>
    <button class="btn small next-card" type="button" hidden>Compris ${ico("next")}</button>
    <div class="recap" hidden></div></div>`);
  const stack = el.querySelector(".stack"), count = el.querySelector(".count"), fb = el.querySelector(".mini-fb");
  const catsEl = el.querySelector(".cats"), suivantBtn = el.querySelector(".next-card"), recap = el.querySelector(".recap");
  const dirs = n === 2 ? ["left", "right"] : ["left", "up", "right"];

  cats.forEach((c, k) => {
    bacs[c.id] = [];
    const b = h(`<button class="cat" type="button" data-cat="${c.id}">${T(c.label)}</button>`);
    b.addEventListener("click", () => choisir(k));
    catsEl.appendChild(b);
  });
  if (n === 2) el.appendChild(h('<p class="swipe-hint">Astuce : on peut aussi faire glisser la carte.</p>'));

  function montrer() {
    count.textContent = `Carte ${i + 1} / ${cartes.length}`;
    stack.innerHTML = "";
    carteEl = h(`<div class="scard"><p>${T(cartes[i].t)}</p></div>`);
    stack.appendChild(carteEl);
    stack.classList.toggle("last", i === cartes.length - 1);
    if (n === 2) activerGlisser(carteEl);
  }

  function choisir(k) {
    if (occupe) return;
    occupe = true;
    const c = cartes[i], ok = c.cat === cats[k].id;
    const bon = cats.find((x) => x.id === c.cat), bonIdx = cats.indexOf(bon);
    bacs[c.cat].push({ t: c.t, ok });
    ctx.marque(c.notion || etape.notion, ok);
    carteEl.style.transform = "";
    if (ok) {
      carteEl.classList.add("is-ok", "fly-" + dirs[k]);
      etincelles(catsEl.children[k], 6); son("ok");
      miniRetour(fb, true, T(c.fb || "Exact !"));
      setTimeout(suivant, 480);
    } else {
      carteEl.classList.add("is-ko");
      secouer(carteEl); son("ko");
      catsEl.children[k].classList.add("is-ko");
      catsEl.children[bonIdx].classList.add("is-ok");
      miniRetour(fb, false, `C’était <b>${T(bon.label)}</b>. ${T(c.fb || "")}`);
      catsEl.classList.add("locked");
      suivantBtn.hidden = false;
      suivantBtn.focus({ preventScroll: true });
    }
  }

  function suivant() {
    Array.prototype.forEach.call(catsEl.children, (b) => b.classList.remove("is-ok", "is-ko"));
    catsEl.classList.remove("locked");
    suivantBtn.hidden = true;
    i++;
    occupe = false;
    if (i < cartes.length) montrer(); else finir();
  }
  suivantBtn.addEventListener("click", suivant);

  function finir() {
    occupe = true;
    el.querySelector(".deck").hidden = true;
    catsEl.hidden = true;
    fb.hidden = true;
    const hint = el.querySelector(".swipe-hint");
    if (hint) hint.hidden = true;
    recap.innerHTML = cats.map((c) =>
      `<div class="bin"><h4>${T(c.label)}</h4><ul>${bacs[c.id].map((x) =>
        `<li class="${x.ok ? "" : "missed"}">${T(x.t)}</li>`).join("")}</ul></div>`).join("");
    recap.hidden = false;
    ctx.termine(null, T(etape.fb || ""));
  }

  function activerGlisser(carte) {
    let x0 = 0, dx = 0, actif = false;
    carte.addEventListener("pointerdown", (e) => {
      if (occupe) return;
      actif = true; x0 = e.clientX; dx = 0;
      carte.classList.add("drag");
      try { carte.setPointerCapture(e.pointerId); } catch (err) { /* relâché */ }
    });
    carte.addEventListener("pointermove", (e) => {
      if (!actif) return;
      dx = e.clientX - x0;
      carte.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
      catsEl.children[0].classList.toggle("aim", dx < -40);
      catsEl.children[1].classList.toggle("aim", dx > 40);
    });
    const relacher = () => {
      if (!actif) return;
      actif = false;
      carte.classList.remove("drag");
      catsEl.children[0].classList.remove("aim");
      catsEl.children[1].classList.remove("aim");
      if (Math.abs(dx) > 80) choisir(dx < 0 ? 0 : 1);
      else carte.style.transform = "";
    };
    carte.addEventListener("pointerup", relacher);
    carte.addEventListener("pointercancel", relacher);
  }

  montrer();
  return el;
};

/* ================= MATCH : relier des paires ================= */
A.match = function (etape, ctx) {
  const pairs = etape.pairs, gauche = melanger(pairs), droite = melanger(pairs);
  let sel = null, faits = 0;
  const rate = {};
  const el = h(`<div class="act act-match"><div class="cols"><div class="col col-a"></div><div class="col col-b"></div></div>
    <p class="mini-fb" aria-live="polite"></p></div>`);
  const fb = el.querySelector(".mini-fb");

  function ajouter(col, p, cote) {
    const b = h(`<button class="m-item" type="button"><span class="m-tag" hidden></span><span>${T(cote === "a" ? p.a : p.b)}</span></button>`);
    b.addEventListener("click", () => toucher({ cote, p, b }));
    el.querySelector(col).appendChild(b);
  }
  gauche.forEach((p) => ajouter(".col-a", p, "a"));
  droite.forEach((p) => ajouter(".col-b", p, "b"));

  function toucher(x) {
    if (!sel || sel.cote === x.cote) {
      if (sel) sel.b.classList.remove("sel");
      if (sel && sel.b === x.b) { sel = null; return; }
      sel = x; x.b.classList.add("sel"); son("clic");
      return;
    }
    const a = sel.cote === "a" ? sel : x, b = sel.cote === "a" ? x : sel;
    sel.b.classList.remove("sel");
    sel = null;
    if (a.p === b.p) {
      const idx = pairs.indexOf(a.p);
      [a.b, b.b].forEach((btn) => { btn.disabled = true; btn.classList.add("matched", "k" + (idx % 4)); });
      const tag = b.b.querySelector(".m-tag");
      tag.textContent = a.p.a;
      tag.hidden = false;
      etincelles(b.b, 8); son("ok");
      ctx.marque(a.p.notion || etape.notion, !rate[idx]);
      miniRetour(fb, true, `<b>${T(a.p.a)}</b> : ${T(a.p.b.charAt(0).toLowerCase() + a.p.b.slice(1))}.`);
      faits++;
      if (faits === pairs.length) ctx.termine(null, T(etape.fb || ""));
    } else {
      rate[pairs.indexOf(a.p)] = true;
      secouer(a.b); secouer(b.b); son("ko");
      miniRetour(fb, false, "Ces deux-là ne vont pas ensemble. Essayez encore&nbsp;!");
    }
  }
  return el;
};

/* ================= ORDER : remettre des étapes dans l'ordre ================= */
A.order = function (etape, ctx) {
  const items = etape.steps.map((t, i) => ({ t, i }));
  let pool = melanger(items);
  if (pool.every((x, i) => x.i === i)) pool.reverse();
  let k = 0, rateCourant = false;
  const el = h(`<div class="act act-order"><ol class="o-done"></ol><div class="o-pool"></div>
    <p class="mini-fb info" aria-live="polite">Touchez l’étape qui vient en premier.</p></div>`);
  const doneEl = el.querySelector(".o-done"), poolEl = el.querySelector(".o-pool"), fb = el.querySelector(".mini-fb");

  pool.forEach((x) => {
    const b = h(`<button class="opt" type="button"><span class="opt-t">${T(x.t)}</span></button>`);
    b.addEventListener("click", () => {
      if (x.i === k) {
        b.remove();
        doneEl.appendChild(h(`<li><span class="o-n">${k + 1}</span><span>${T(x.t)}</span></li>`));
        etincelles(doneEl.lastElementChild, 6); son("ok");
        ctx.marque(etape.notion, !rateCourant);
        rateCourant = false;
        k++;
        if (k === items.length) { poolEl.hidden = true; fb.hidden = true; ctx.termine(null, T(etape.fb || "")); }
        else { fb.className = "mini-fb info"; fb.textContent = k === items.length - 1 ? "Et la dernière ?" : "Et ensuite ?"; }
      } else {
        rateCourant = true;
        secouer(b); son("ko");
        miniRetour(fb, false, "Pas encore celle-ci : il se passe autre chose avant.");
      }
    });
    poolEl.appendChild(b);
  });
  return el;
};

export { A as activites };
