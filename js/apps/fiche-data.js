// La « fiche cible » du dossier 1 : les 10 champs que les analystes doivent remplir en explorant
// Partello, plus le bonus. Les réponses ne sont PAS écrites ici : seules leurs empreintes de
// contrôle le sont (voir outils/empreintes.mjs). Chaque champ a un indice « où chercher ».

export const FICHE = {
  titre: "Fiche cible",
  intro: "Tout ce qu’un inconnu peut apprendre sur Robin, rien qu’avec ses publications. Remplissez chaque champ, puis validez.",
  champs: [
    { id: "nom", libelle: "Nom complet de la cible", exemple: "Prénom Nom", indice: "En haut de son profil Partello.",
      ok: ["a2b28d26e197ec0051bcfc45240a928fcc4950036d3921b378d71f121658693c", "31f02568e75e964f8785b46ce2bb4e981ef7c8af6a9ce6efd0cc3578114c6232"] },
    { id: "ecole", libelle: "Classe et établissement", exemple: "Classe · École", indice: "Dans la bio de Robin, ou sur le compte de la classe.",
      ok: ["22fd6bddfc0aeb44670b679e165014a611f3104bcf977fd54c30d63f64a6610e", "f42b9c47369e03a2ab6425aad5c1128b7e4de3f860127071b38ac751028b3ea5", "64936afdfc591b71a97cf1c1cd3772895bd7de2ad677d62ccdf8f50431c1c900", "84ab2663c2d349fcb7c21e1c89e8cf77d4a662e80ab624b0c3a55074ae6e92b9", "d054ac56207ea9bc61c26d26f487443faa623334b5d9f6c12f7a52df63680511"] },
    { id: "role", libelle: "Son rôle pour le voyage", exemple: "Un mot", indice: "Il l’annonce fièrement dans une story épinglée.",
      ok: ["f26edc6dbaaabac596c82f1965ea41145c43e65d6b989da0bbf131db38633944", "02733428c8d37bccf93e3461111626a9873b4f9c019fa9ddf7f6cf2b4e7dfff6", "c23d174911d3a2d4be6859f78a910ce355a883660a291f1b23e06e79e311ec9b", "d9e707a315c272ec9ae85c89f03cd7fbe05213aa0b0740fa9360f0a6b1592ac8"] },
    { id: "animal", libelle: "Le nom de son chat", exemple: "Un prénom", indice: "Il apparaît dans plusieurs légendes de photos.",
      ok: ["f8af73b97545e9d0c06cae9d684e06accf1edbba680d3cfe7a7dac19358f4ad7"] },
    { id: "adoption", libelle: "Année d’adoption du chat", exemple: "aaaa", indice: "La photo « 7 ans avec ce monstre » le précise.",
      ok: ["92a9acfed07d3416850531b0c7beb012260b0d7737846b3bfde0e1f7bae57445"] },
    { id: "email", libelle: "Adresse e-mail de contact", exemple: "prenom.nom@…", indice: "Dans la bio du compte de la classe (contact trésorier).",
      ok: ["05cdf142ed17693df1f52e79dad008a105a500a52b207d98f38897bc0d0958de"] },
    { id: "naissance", libelle: "Date de naissance", exemple: "jj.mm.aaaa", indice: "Croisez la photo d’anniversaire (bougies « 17 ») et sa date.",
      ok: ["687c0577196aae4750acc91372a2738617f2e1fae18b950cc4fe325f96744d6f", "863b231fc1982f6114c87231fc83b8402ac2688a46dc8ff1e126110f15fbeb6f", "cdf0d0142f4ef711c36a6acb1383f51d0dd3d14be080409c9447335ed200cbf4", "c979102b85209f155fa275f100dbb1c8b3b7ff49e3ad90c5e69b882d4d414655", "3383a18d2c52198dd42c525df05272192b733308038da52b00cba2a0267ebc44"] },
    { id: "voyage", libelle: "Destination du voyage", exemple: "Une ville", indice: "Léa en parle, et la classe aussi.",
      ok: ["31c83257718bc8444fd33bfba3da34a5b876176d6f3fff44b5a6ec079f5d952a"] },
    { id: "agence", libelle: "Agence de voyage", exemple: "Son nom", indice: "Une story de Léa montre une capture du mail de confirmation.",
      ok: ["d181f9a02c49a3762936e9a9da86cd2c852d5264f4c5f4c9cc2325587f2284c2", "9f443cec81026a71f97fb86df4589f1c1164c4640a2f50ff614be5a8c6060949", "fced16c7712ec8b570b04896db26cca8a0dbf1758300533a56d88707a2d2b324"] },
    { id: "lieu", libelle: "Un lieu qu’il fréquente le matin", exemple: "Un endroit", indice: "Une story « à la gare à 7 h 12 », et une position GPS de photo.",
      ok: null, libre: true },
  ],
  bonus: {
    id: "pseudo", libelle: "Bonus — son ancien pseudo de jeu", exemple: "Un pseudo", indice: "Dans la légende d’une vieille photo de gaming (2023).",
    ok: ["6698915300fc4951f94ce50dac915a7c35f747e802a2ebc58d9502b21c8b27c2", "4cb3ed99d8bb180281fdd11688553fffd6e0a4d5afc247ff7ba055269a9c6c5f"],
  },
};
