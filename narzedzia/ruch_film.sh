#!/bin/bash
# kontrola ruchu 11 scen w dwóch procesach: narzedzia/ruch_film.sh <film>
cd "$(dirname "$0")/.."; a=$(mktemp); b=$(mktemp)
timeout 115 node atlas3d/kontrola_ruchu_szybka.mjs "$1" 1,2,3,4,5,6 > "$a" 2>&1 & timeout 115 node atlas3d/kontrola_ruchu_szybka.mjs "$1" 7,8,9,10,11 > "$b" 2>&1 & wait
echo "scen bez uwag: $(cat "$a" "$b" | grep -c płynny)"; cat "$a" "$b" | grep -v płynny
