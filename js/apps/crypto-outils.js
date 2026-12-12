// Dossier 4 — les trois outils de déchiffrement : décodeur Base64, roue de César, Vigenère.
// Le texte des brouillons vient de data/chiffrement.json. On ne donne jamais la solution :
// les outils aident à lire, c'est à l'élève de reconnaître le français.

import { h, ico, T, esc, melanger, appliquerStyles } from "../noyau/outils.js";
import { D } from "../noyau/donnees.js";
import { controle } from "../noyau/codes.js";
import { bulle, toast } from "../noyau/ui.js";
import { etincelles, son } from "../noyau/fx.js";
import { cesar, tousLesDecalages, vigenere, majuscules, base64Decode, base64Encode, frequences, FREQUENCES_FR } from "./crypto.js";

/* ================= Décodeur Base64 ================= */
export function base64(etape, ctx) {
  const d = D.chiffrement.base64;
  const el = h(`<div class="cr">
    <div class="cr-bulle"></div>
    <div class="cr-outil">
      <label class="libelle" for="b64-in">Texte à décoder</label>
      <textarea id="b64-in" class="champ mono cr-aire" spellcheck="false"></textarea>
      <div class="cr-boutons">
        <button class="btn couleur" type="button" id="b64-dec">${ico("key")} Décoder</button>
        <button class="btn ghost small" type="button" id="b64-charger">${ico("doc")} Charger le brouillon du Collecteur</button>
      </div>
      <label class="libelle" for="b64-out">Résultat</label>
      <output id="b64-out" class="cr-sortie" aria-live="polite"></output>
    </div>
    <div class="cr-fin"></div>
  </div>`);
  el.querySelector(".cr-bulle").appendChild(bulle("Base64 n’est pas un chiffrement : c’est une autre écriture. Chargez le brouillon et décodez-le — aucune clé nécessaire.", "compacte"));
  const inp = el.querySelector("#b64-in"), out = el.querySelector("#b64-out"), fin = el.querySelector(".cr-fin");
  let lu = false;
  const decoder = () => {
    try {
      const texte = base64Decode(inp.value);
      out.textContent = texte;
      out.classList.remove("vide");
      if (/kenzo/i.test(texte) && !lu) {
        lu = true; son("ok");
        fin.innerHTML = "";
        const b = h(`<button class="btn primary big" type="button">${ico("check")} Message lu, continuer ${ico("next")}</button>`);
        b.addEventListener("click", () => { ctx.marque(etape.notion, true); ctx.termine(true, "Vous l’avez lu en un clic : Base64 ne protège rien. Le Collecteur l’a compris — ses messages suivants sont, eux, vraiment chiffrés."); });
        fin.appendChild(b);
        etincelles(out, 8);
      }
    } catch (e) { out.textContent = "(Ce texte n’est pas du Base64 valide.)"; }
  };
  el.querySelector("#b64-dec").addEventListener("click", decoder);
  el.querySelector("#b64-charger").addEventListener("click", () => { inp.value = d.chiffre; out.textContent = ""; toast(`${ico("doc")}<span>Brouillon chargé. À vous de décoder.</span>`); });
  return el;
}

/* ================= Roue de César ================= */
// Empreintes de contrôle du texte clair de chaque fragment (jamais le texte lui-même) : on vérifie
// que la ligne cliquée est bien la bonne, sans que la réponse soit lisible dans le code du site.
const CONTROLE_CESAR = {
  1: "5ee42fe06667ddca8984723307039501fef9c2a18fc7475cdcb86277530bbfbd",
  2: "64c53486711b0f4b78f7a58dc147925053e7e30f035111436e103a9603bbb1c9",
  3: "a4dd7f7f2ab7aac08d285fb9c30d62cbb0ac140dba8b73aa367d91425fd8c215",
  4: "69517e618f8120b5d0213788e51eb5e2f634985b5632f9c400fba8939ba37abc",
  5: "c2dec53528ce374e24537ce3c2497e623a9fc1cb817d21fee807debf7678e706",
  6: "5261b8ed63604041c126bea12157a544542e4a6446ecad71408de09b971c8ffc",
  7: "fe46706ef4f4533cb4e27d1ebfe36c4842eeeb63cebabfe885f4f4fe21b31074",
  8: "e4d278d76a95f0aa499d8b4afa12fdda2a0ca4f400228efd13a4f011dcbb2e5b",
  9: "7f8489175002c59652a0fd5d77e17f0cdd558921463cca655493aee1da2db2f3",
  10: "27d42846eabe8c7a6dff6fbdd2f36b1ffefc43bd91677cbdb8f29736e350bf1b",
  11: "800584825b9b6d17fd7a7370a95189ea0740ec3db3ae06aebf252446e709d8b5",
  12: "9686cbbe49e2bd16de2836d49930d660c1bfc2d1ffca48040e3ea1b10dcef328",
};

export function cesar_app(etape, ctx) {
  const data = D.chiffrement.cesar;
  const el = h(`<div class="cr">
    <div class="cr-bulle"></div>
    <div class="cr-outil">
      <p class="cr-consigne">Le message est en <b>${data.nombre_fragments} fragments</b>. Chargez le vôtre avec votre numéro, puis lisez les 25 décalages&nbsp;: cliquez la ligne écrite en français.</p>
      <div class="cr-ligne-frag">
        <label class="libelle" for="cz-num">Votre numéro</label>
        <input id="cz-num" class="champ cr-num" type="number" min="1" max="${data.fragments.length}" value="1">
        <button class="btn couleur small" type="button" id="cz-charger">Charger mon fragment</button>
      </div>
      <p class="cr-info" id="cz-info"></p>
      <label class="libelle" for="cz-in">Texte chiffré</label>
      <textarea id="cz-in" class="champ mono cr-aire" spellcheck="false" readonly placeholder="Chargez d’abord votre fragment."></textarea>
      <p class="cr-sous-titre">Les 25 décalages</p>
      <div class="cr-decalages" id="cz-dec"></div>
      <p class="mini-fb" id="cz-fb" aria-live="polite"></p>
    </div>
    <div class="cr-fin"></div>
  </div>`);
  el.querySelector(".cr-bulle").appendChild(bulle("25 décalages possibles, pas un de plus. On les essaie tous : c’est la force brute. La classe remettra ensuite les fragments dans l’ordre.", "compacte"));
  const num = el.querySelector("#cz-num"), inp = el.querySelector("#cz-in"), info = el.querySelector("#cz-info");
  const decEl = el.querySelector("#cz-dec"), fb = el.querySelector("#cz-fb"), fin = el.querySelector(".cr-fin");
  let reference = null, trouve = false, rate = false;

  el.querySelector("#cz-charger").addEventListener("click", () => {
    const n = parseInt(num.value, 10);
    const frag = data.fragments.find((f) => f.numero === n);
    if (!frag) { info.textContent = `Numéro inconnu (1 à ${data.fragments.length}).`; return; }
    reference = frag.copie_de || frag.numero;
    trouve = false; rate = false; fin.innerHTML = ""; fb.className = "mini-fb"; fb.textContent = "";
    inp.value = frag.chiffre;
    info.textContent = frag.copie_de ? `Fragment ${n} (copie de contrôle du fragment ${frag.copie_de}).` : `Fragment ${n} chargé. Trouvez le bon décalage ci-dessous.`;
    afficher();
  });

  function afficher() {
    const texte = majuscules(inp.value);
    decEl.innerHTML = "";
    if (!texte.trim()) return;
    for (const { decalage, texte: res } of tousLesDecalages(texte)) {
      const ligne = h(`<button class="cr-dec-ligne" type="button"><span class="cr-dec-n">+${decalage}</span><span class="cr-dec-t mono">${esc(res)}</span></button>`);
      ligne.addEventListener("click", () => choisir(ligne, res));
      decEl.appendChild(ligne);
    }
  }

  function choisir(ligne, texte) {
    if (trouve || !reference) return;
    if (controle(texte, CONTROLE_CESAR[reference])) {
      trouve = true;
      ligne.classList.add("ok");
      decEl.querySelectorAll(".cr-dec-ligne").forEach((l) => { if (l !== ligne) l.classList.add("estompe"); });
      etincelles(ligne, 10); son("ok");
      fb.className = "mini-fb ok";
      fb.innerHTML = `${ico("check")}<span><b>Fragment déchiffré !</b> Notez-le : la classe en aura besoin pour reconstituer le message.</span>`;
      const b = h(`<button class="btn primary big" type="button">${ico("check")} Continuer ${ico("next")}</button>`);
      b.addEventListener("click", () => {
        ctx.marque(etape.notion, !rate);
        ctx.termine(true, "Chaque fragment déchiffré est un morceau du message. Mis bout à bout, ils donnent la clé du dernier message — chiffré, lui, en Vigenère.");
      });
      fin.replaceChildren(b);
    } else {
      rate = true;
      ligne.classList.add("ko");
      setTimeout(() => ligne.classList.remove("ko"), 600);
      son("ko");
      fb.className = "mini-fb ko";
      fb.innerHTML = `${ico("x")}<span>Ce n’est pas du français lisible. Cherchez encore.</span>`;
    }
  }
  return el;
}

/* ================= Vigenère (+ analyseur de fréquences en bonus) ================= */
export function vigenere_app(etape, ctx) {
  const d = D.chiffrement.vigenere;
  const el = h(`<div class="cr">
    <div class="cr-bulle"></div>
    <div class="cr-outil">
      <label class="libelle" for="vg-in">Texte chiffré</label>
      <textarea id="vg-in" class="champ mono cr-aire" spellcheck="false"></textarea>
      <label class="libelle" for="vg-cle">Clé</label>
      <input id="vg-cle" class="champ mono cr-num-large" type="text" placeholder="le mot-clé" spellcheck="false">
      <div class="cr-boutons">
        <button class="btn ghost small" type="button" id="vg-charger">${ico("doc")} Charger le brouillon du Collecteur</button>
      </div>
      <label class="libelle" for="vg-out">Résultat</label>
      <output id="vg-out" class="cr-sortie" aria-live="polite"></output>
      <p class="cr-indice note">${ico("hint")} ${T(d.indice)}</p>
    </div>
    <details class="cr-bonus">
      <summary>${ico("bulb")} Bonus : pourquoi César se casse, et pas Vigenère ? (analyseur de fréquences)</summary>
      <div class="cr-freq" id="vg-freq"></div>
    </details>
    <div class="cr-fin"></div>
  </div>`);
  el.querySelector(".cr-bulle").appendChild(bulle("Vigenère utilise un mot-clé répété. La clé&nbsp;? Elle est cachée dans le message précédent, une fois ses fragments remis dans l’ordre.", "compacte"));
  const inp = el.querySelector("#vg-in"), cle = el.querySelector("#vg-cle"), out = el.querySelector("#vg-out"), fin = el.querySelector(".cr-fin");
  let reussi = false, rate = false;

  function dechiffrer() {
    const texte = vigenere(inp.value, cle.value, -1);
    out.textContent = texte;
    majFreq();
    if (/montrive/i.test(texte) && /gare/i.test(texte)) {
      if (!reussi) {
        reussi = true; son("gagne");
        out.classList.add("ok");
        etincelles(out, 12);
        fin.innerHTML = "";
        fin.appendChild(h(`<p class="cr-reussi">${ico("check")} Message déchiffré&nbsp;! Le Collecteur révèle où et quand il frappera.</p>`));
        const b = h(`<button class="btn primary big" type="button">${ico("check")} Continuer vers le code de sortie ${ico("next")}</button>`);
        b.addEventListener("click", () => { ctx.marque(etape.notion, !rate); ctx.termine(true, "Le lieu de l’attaque est votre code de sortie. Vigenère résiste mieux que César… mais pas à une clé laissée dans un autre message."); });
        fin.appendChild(b);
      }
    } else if (cle.value.length >= 4 && !reussi) {
      rate = true;  // a essayé une clé qui ne donne rien de lisible
    }
  }
  inp.addEventListener("input", dechiffrer);
  cle.addEventListener("input", dechiffrer);
  el.querySelector("#vg-charger").addEventListener("click", () => { inp.value = d.chiffre; dechiffrer(); toast(`${ico("doc")}<span>Brouillon chargé. Trouvez la clé&nbsp;!</span>`); });

  // Analyseur de fréquences (bonus)
  const freqEl = el.querySelector("#vg-freq");
  const maxFr = Math.max(...Object.values(FREQUENCES_FR));
  function majFreq() {
    if (!el.querySelector(".cr-bonus").open) return;
    const { total, liste } = frequences(inp.value);
    const maxTexte = Math.max(1, ...liste.map((l) => l.pourcentage));
    const maximum = Math.max(maxTexte, maxFr);
    freqEl.innerHTML = `<p class="note">Lettres comptées : <b>${total}</b>. En français, le E domine. Un César décale ce pic sans l’aplatir ; Vigenère, lui, « lisse » les fréquences.</p>` +
      liste.map((l) => `<div class="fq-l"><span class="fq-lettre">${l.lettre}</span>
        <span class="fq-barres"><span class="fq-texte" data-css="width:${(l.pourcentage / maximum) * 100}%"></span><span class="fq-ref" data-css="width:${((FREQUENCES_FR[l.lettre] || 0) / maximum) * 100}%"></span></span>
        <span class="fq-val">${l.nombre ? l.pourcentage.toFixed(1) + " %" : "—"}</span></div>`).join("");
    appliquerStyles(freqEl);
  }
  el.querySelector(".cr-bonus").addEventListener("toggle", majFreq);
  return el;
}

// Noms attendus par le registre.
export { cesar_app as cesar, vigenere_app as vigenere };
