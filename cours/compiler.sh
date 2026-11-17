#!/usr/bin/env bash
# Compile les deux versions du support de cours (LuaLaTeX requis) :
#   synthese.pdf              version complète (corrigé, révisions)
#   synthese-a-completer.pdf  version élève, mots clés à compléter
set -euo pipefail
cd "$(dirname "$0")"
lualatex -interaction=nonstopmode -halt-on-error synthese.tex > /dev/null
lualatex -interaction=nonstopmode -halt-on-error --jobname=synthese-a-completer "\def\ACOMPLETER{}\input{synthese}" > /dev/null
rm -f ./*.aux ./*.log ./*.out
echo "OK : synthese.pdf et synthese-a-completer.pdf"
