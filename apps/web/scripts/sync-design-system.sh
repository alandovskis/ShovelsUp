#!/usr/bin/env bash
# Copies the ShovelsUp brand stylesheet from the design system (https://github.com/landovskis/design-system) into
# static/css/design-system/ and records the commit it came from in REV. base.html loads it before main.css, and
# <html data-brand="shovelsup"> scopes it.
#
#   scripts/sync-design-system.sh [rev]    # default: the commit in static/css/design-system/REV
set -euo pipefail
cd "$(dirname "$0")/.."
dest=static/css/design-system
rev="${1:-$(cat "$dest/REV")}"
curl -fsSL "https://raw.githubusercontent.com/landovskis/design-system/$rev/styles/brands/shovelsup.css" -o "$dest/shovelsup.css"
echo "$rev" > "$dest/REV"
echo "shovelsup.css from design-system $rev"
