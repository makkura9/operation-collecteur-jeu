// Dossier 4 — les trois outils de déchiffrement : décodeur Base64, roue de César, Vigenère.
// Le texte des brouillons vient de data/chiffrement.json. On ne donne jamais la solution :
// les outils aident à lire, c'est au binôme de reconnaître le français.

import { h, ico, T, esc, melanger } from "../noyau/outils.js";
import { D } from "../noyau/donnees.js";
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
export function cesar_app(etape, ctx) {
  const data = D.chiffrement.cesar;
  const el = h(`<div class="cr">
    <div class="cr-bulle"></div>
    <div class="cr-outil">
      <p class="cr-consigne">Le message est en <b>${data.nombre_fragments} fragments</b>. Chargez le vôtre par votre numéro de binôme (ou collez un texte), puis lisez les 25 décalages&nbsp;: cherchez la ligne en français.</p>
      <div class="cr-ligne-frag">
        <label class="libelle" for="cz-num">Numéro de binôme</label>
        <input id="cz-num" class="champ cr-num" type="number" min="1" max="${data.fragments.length}" value="1">
        <button class="btn couleur small" type="button" id="cz-charger">Charger mon fragment</button>
      </div>
      <p class="cr-info" id="cz-info"></p>
      <label class="libelle" for="cz-in">Texte chiffré</label>
      <textarea id="cz-in" class="champ mono cr-aire" spellcheck="false"></textarea>
      <p class="cr-sous-titre">Les 25 décalages</p>
      <p class="note">Cliquez la ligne qui donne du français : c’est le bon décalage.</p>
      <div class="cr-decalages" id="cz-dec"></div>
    </div>
    <div class="cr-fin"></div>
  </div>`);
  el.querySelector(".cr-bulle").appendChild(bulle("25 décalages possibles, pas un de plus. On les essaie tous : c’est la force brute. La classe remettra ensuite les fragments dans l’ordre.", "compacte"));
  const num = el.querySelector("#cz-num"), inp = el.querySelector("#cz-in"), info = el.querySelector("#cz-info"), decEl = el.querySelector("#cz-dec"), fin = el.querySelector(".cr-fin");
  let charge = false;

  el.querySelector("#cz-charger").addEventListener("click", () => {
    const n = parseInt(num.value, 10);
    const frag = data.fragments.find((f) => f.numero === n);
    if (!frag) { info.textContent = `Numéro inconnu (1 à ${data.fragments.length}).`; return; }
    inp.value = frag.chiffre;
    info.textContent = frag.copie_de ? `Fragment ${n} (copie de contrôle du fragment ${frag.copie_de}).` : `Fragment ${n} chargé. Trouvez le bon décalage ci-dessous.`;
    afficher();
    if (!charge) { charge = true; montrerFin(); }
  });

  function afficher() {
    const texte = majuscules(inp.value);
    decEl.innerHTML = "";
    if (!texte.trim()) return;
    for (const { decalage, texte: res } of tousLesDecalages(texte)) {
      const ligne = h(`<button class="cr-dec-ligne" type="button"><span class="cr-dec-n">+${decalage}</span><span class="cr-dec-t mono">${esc(res)}</span></button>`);
      ligne.addEventListener("click", () => {
        decEl.querySelectorAll(".cr-dec-ligne").forEach((l) => l.classList.remove("choisi"));
        ligne.classList.add("choisi");
        son("clic");
      });
      decEl.appendChild(ligne);
    }
  }
  inp.addEventListener("input", afficher);

  function montrerFin() {
    fin.innerHTML = "";
    const b = h(`<button class="btn primary big" type="button">${ico("check")} J’ai déchiffré mon fragment ${ico("next")}</button>`);
    b.addEventListener("click", () => ctx.termine(true, "Chaque fragment déchiffré est un morceau du message. Mis bout à bout, ils donnent la clé du dernier message — chiffré, lui, en Vigenère."));
    fin.appendChild(b);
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
        <span class="fq-barres"><span class="fq-texte" style="width:${(l.pourcentage / maximum) * 100}%"></span><span class="fq-ref" style="width:${((FREQUENCES_FR[l.lettre] || 0) / maximum) * 100}%"></span></span>
        <span class="fq-val">${l.nombre ? l.pourcentage.toFixed(1) + " %" : "—"}</span></div>`).join("");
  }
  el.querySelector(".cr-bonus").addEventListener("toggle", majFreq);
  return el;
}

// Noms attendus par le registre.
export { cesar_app as cesar, vigenere_app as vigenere };
