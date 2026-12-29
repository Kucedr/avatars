#!/usr/bin/env bash
# Downloads square (1:1) animated DiceBear avatars for every NAME x STYLE, then builds dicebear.html.
# Same name = same avatar (the name is the seed). Re-running skips files already downloaded.
# Artwork licenses vary per style; each SVG carries its own license in <metadata>.
set -euo pipefail
cd "$(dirname "$0")"

STYLES=(cats dogs sprouts voxel-bot gaze moods)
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

node generate.mjs --dicebear-only

expected=$(( ${#STYLES[@]} * ${#NAMES[@]} ))
got=0; for s in "${STYLES[@]}"; do got=$(( got + $(find "avatars/$s" -name '*.svg' -size +0 | wc -l) )); done
echo "$got / $expected DiceBear avatars in avatars/<style>/<name>.svg, gallery: dicebear.html"
[ "$got" -eq "$expected" ]
