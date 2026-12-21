#!/usr/bin/env bash
# Copies the shared Forge stylesheet, the ShovelsUp brand stylesheet and the ShovelsUp typefaces from a release of the
# design system (https://github.com/landovskis/design-system/releases) into static/css/design-system/ and records the
# release tag in REV. base.html loads fonts/shovelsup.css, forge.css, shovelsup.css, then main.css, and
# <html data-brand="shovelsup" data-theme="light"> scopes them.
#
#   scripts/sync-design-system.sh [tag]    # default: the release in static/css/design-system/REV
set -euo pipefail
cd "$(dirname "$0")/.."
dest=static/css/design-system
rev="${1:-$(cat "$dest/REV")}"
mkdir -p "$dest/fonts/licenses"
fetch() {
  curl -fsSL "https://raw.githubusercontent.com/landovskis/design-system/$rev/styles/$1" -o "$dest/$2"
}
fetch forge.css forge.css
fetch brands/shovelsup.css shovelsup.css
fetch fonts/shovelsup.css fonts/shovelsup.css
for face in public-sans archivo; do
  fetch "fonts/$face.woff2" "fonts/$face.woff2"
  fetch "fonts/licenses/$face-OFL.txt" "fonts/licenses/$face-OFL.txt"
done
echo "$rev" > "$dest/REV"
echo "ShovelsUp styles and fonts from design-system $rev"
