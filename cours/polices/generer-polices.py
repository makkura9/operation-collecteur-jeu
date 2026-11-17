# Génère les TTF statiques utilisés par synthese.tex à partir des polices
# variables du site (assets/fonts/*.woff2, licence SIL OFL 1.1).
#
#   pip install fonttools brotli
#   python3 cours/polices/generer-polices.py        (depuis la racine du dépôt)
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

SOURCE = "assets/fonts"
CIBLE = "cours/polices"


def generer(fichier, axes, sortie, famille):
    police = TTFont(f"{SOURCE}/{fichier}")
    if axes:
        police = instancer.instantiateVariableFont(police, axes, updateFontNames=False)
    police.flavor = None  # woff2 -> ttf
    noms = police["name"]
    for rec in list(noms.names):
        if rec.nameID in (1, 2, 4, 6, 16, 17, 25):
            noms.removeNames(nameID=rec.nameID)
    for pid, eid, lid in ((3, 1, 0x409), (1, 0, 0)):
        noms.setName(famille, 1, pid, eid, lid)
        noms.setName("Regular", 2, pid, eid, lid)
        noms.setName(famille, 4, pid, eid, lid)
        noms.setName(famille.replace(" ", "-"), 6, pid, eid, lid)
    police.save(f"{CIBLE}/{sortie}")
    print("ok", sortie)


# Titres : Bricolage Grotesque, graisse 800, largeur 84 % (comme font-stretch sur le site)
generer("bricolage-grotesque.woff2", {"wght": 800, "wdth": 84},
        "BricolageGrotesque-ExtraBold-Etroit.ttf", "Bricolage Grotesque OC Etroit ExtraBold")
# Texte : Lexend 400 et 600
generer("lexend.woff2", {"wght": 400}, "Lexend-Regular.ttf", "Lexend OC")
generer("lexend.woff2", {"wght": 600}, "Lexend-SemiBold.ttf", "Lexend OC SemiBold")
# Code : DM Mono 500 (déjà statique)
generer("dm-mono-500.woff2", None, "DMMono-Medium.ttf", "DM Mono OC Medium")
