#!/bin/bash
# zapisuje adres podglądu i wypycha odcinek: narzedzia/zapisz_podglad.sh <g> <adres> "<opis commita>"
set -e; cd "$(dirname "$0")/.."
python3 - "$1" "$2" <<'P'
import json,sys
p='atlas3d/podglady.json'; d=json.load(open(p)); d[sys.argv[1]+'_film']=sys.argv[2]; open(p,'w').write(json.dumps(d,ensure_ascii=False,indent=1)+'\n')
P
git add -A; git commit -qm "$3

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01YFDAx3363ZnHR5mXZwci3a"
git push -q origin HEAD:ccr-e6738a31-caxsen HEAD:ccr-7b6ca922-09lp81 && git status -sb | head -3
