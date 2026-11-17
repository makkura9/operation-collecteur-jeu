// Fonctions de (dé)chiffrement du dossier 4. On ne décale que les lettres A–Z (majuscules) ;
// espaces et ponctuation sont conservés. En Vigenère, la clé n'avance que sur les lettres.
// Porté de la première version.

const A = 65;

export function majuscules(texte) {
  return texte.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();
}

export function cesar(texte, decalage) {
  const d = ((decalage % 26) + 26) % 26;
  let out = "";
  for (const c of texte) {
    const code = c.charCodeAt(0);
    out += (code >= A && code <= A + 25) ? String.fromCharCode(((code - A + d) % 26) + A) : c;
  }
  return out;
}

export function tousLesDecalages(texte) {
  const liste = [];
  for (let d = 1; d <= 25; d++) liste.push({ decalage: d, texte: cesar(texte, d) });
  return liste;
}

export function vigenere(texte, cle, sens = -1) {
  const k = majuscules(cle).replace(/[^A-Z]/g, "");
  if (!k) return texte;
  let i = 0, out = "";
  for (const c of texte) {
    const code = c.charCodeAt(0);
    if (code >= A && code <= A + 25) {
      const d = (k.charCodeAt(i % k.length) - A) * sens;
      out += String.fromCharCode((((code - A + d) % 26) + 26) % 26 + A);
      i++;
    } else out += c;
  }
  return out;
}

export function base64Decode(texte) {
  const binaire = atob(texte.replace(/\s+/g, ""));
  const octets = Uint8Array.from(binaire, (c) => c.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: false }).decode(octets);
}

export function base64Encode(texte) {
  const octets = new TextEncoder().encode(texte);
  let binaire = "";
  for (const o of octets) binaire += String.fromCharCode(o);
  return btoa(binaire);
}

export function frequences(texte) {
  const maj = majuscules(texte);
  const compte = {};
  let total = 0;
  for (const c of maj) if (c >= "A" && c <= "Z") { compte[c] = (compte[c] || 0) + 1; total++; }
  const liste = [];
  for (let i = 0; i < 26; i++) {
    const l = String.fromCharCode(A + i);
    liste.push({ lettre: l, nombre: compte[l] || 0, pourcentage: total ? (compte[l] || 0) / total * 100 : 0 });
  }
  return { total, liste };
}

export const FREQUENCES_FR = {
  E: 15.0, A: 8.1, S: 8.0, I: 7.3, T: 7.2, N: 7.1, R: 6.6, U: 6.3, L: 5.5, O: 5.4,
  D: 3.7, C: 3.3, P: 3.0, M: 3.0, V: 1.6, Q: 1.3, F: 1.1, B: 0.9, G: 0.9, H: 0.9,
  J: 0.3, X: 0.4, Y: 0.3, Z: 0.1, K: 0.05, W: 0.04,
};
