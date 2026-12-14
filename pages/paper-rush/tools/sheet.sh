#!/bin/bash
# tools/sheet.sh <paper id> [out.png] [k]
# Renders every beat of one scene (at fraction k of the beat, default 0.95) into one contact sheet you can look at.
D="$(cd "$(dirname "$0")/.." && pwd)"; id="$1"; out="${2:-/tmp/rush_$1.png}"; k="${3:-0.95}"; tmp="$(mktemp -d)"
for b in 0 1 2 3; do
  google-chrome --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files --window-size=1120,700 \
    --virtual-time-budget=4000 --screenshot="$tmp/$b.png" "file://$D/dev.html?id=$id&beat=$b&k=$k" >/dev/null 2>&1 &
done; wait
python3 -I - "$tmp" "$out" <<'PY'
import sys
from PIL import Image
t,out=sys.argv[1],sys.argv[2]
ims=[Image.open(f"{t}/{b}.png") for b in range(4)]
W,H=ims[0].size; s=Image.new("RGB",(W*2,H*2))
for i,im in enumerate(ims): s.paste(im,((i%2)*W,(i//2)*H))
s.save(out); print(out)
PY
rm -rf "$tmp"
