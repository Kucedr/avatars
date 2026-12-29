#!/usr/bin/env bash
# Downloads square (1:1) animated DiceBear avatars for every NAME x STYLE, then builds dicebear.html.
# Same name = same avatar (the name is the seed). Re-running skips files already downloaded.
# Artwork licenses vary per style; each SVG carries its own license in <metadata>.
set -euo pipefail
cd "$(dirname "$0")"

STYLES=(blobs cats clay constellation critters dogs gaze gaze-3d glass initial-face landscape loops
        moods pixelbot planets shapes sprouts squircles thumbs voxel-art voxel-bot waves)
NAMES=(Aaliyah Aiden Akira Alejandro Alice Amara Amir Ana Anika Arjun Aurora Ava Bella Benjamin
       Caleb Camila Carlos Chen Chloe Dante Daniel Diego Elena Eli Elif Emma Ethan Fatima Felix Freya
       Gabriel Grace Hana Harald Harper Hugo Ibrahim Isabella Ivan Jack Jade Javier Kai Kenji Layla
       Leah Leo Liam Lina Luca Lucas Luna Maya Mateo Mia Milo Mohammed Nadia Naomi Nia Noah Nora
       Oliver Olivia Omar Oscar Priya Quinn Rafael Ravi Riley Rosa Ruby Sakura Samuel Sara Sebastian
       Sofia Sophie Stella Theo Thiago Uma Valentina Victor Violet Wei William Xavier Yara Yuki Yusuf
       Zara Zoe Zion Ada Enzo Ines Kofi Lars Mei Nico)

for s in "${STYLES[@]}"; do mkdir -p "avatars/$s"; for n in "${NAMES[@]}"; do echo "$s $n"; done; done |
  xargs -P 8 -n 2 sh -c '[ -s "avatars/$0/$1.svg" ] ||
    curl -sfS --retry 3 -o "avatars/$0/$1.svg" "https://api.dicebear.com/11.x/$0/svg?seed=$1&animation=true"'

{
  echo '<!doctype html><meta charset="utf-8"><title>DiceBear avatars</title><style>
body{font:14px system-ui,sans-serif;margin:0;background:#f4f4f5;color:#18181b}
nav{position:sticky;top:0;background:#fff;padding:10px 16px;display:flex;flex-wrap:wrap;gap:8px;border-bottom:1px solid #e4e4e7}
nav a{color:inherit;text-decoration:none;padding:4px 10px;border-radius:99px;background:#f4f4f5}
h2{margin:24px 16px 8px;text-transform:capitalize}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:12px;padding:0 16px}
figure{margin:0;text-align:center}
img{width:100%;aspect-ratio:1;display:block;border-radius:16px;background:#fff}
figcaption{margin-top:4px;color:#52525b}
</style><nav><a href="index.html">&larr; Original avatars</a>'
  for s in "${STYLES[@]}"; do echo "<a href=\"#$s\">$s</a>"; done
  echo '</nav>'
  for s in "${STYLES[@]}"; do
    echo "<h2 id=\"$s\">${s//-/ }</h2><div class=\"grid\">"
    for n in "${NAMES[@]}"; do
      echo "<figure><img src=\"avatars/$s/$n.svg\" alt=\"$n\" loading=\"lazy\"><figcaption>$n</figcaption></figure>"
    done
    echo '</div>'
  done
} > dicebear.html

expected=$(( ${#STYLES[@]} * ${#NAMES[@]} ))
got=0; for s in "${STYLES[@]}"; do got=$(( got + $(find "avatars/$s" -name '*.svg' -size +0 | wc -l) )); done
echo "$got / $expected DiceBear avatars in avatars/<style>/<name>.svg, gallery: dicebear.html"
[ "$got" -eq "$expected" ]
