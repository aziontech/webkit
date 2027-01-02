#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
# Rubik and Roboto Mono from the repository's assets/fonts.
FONTS="${FONTS:-$ROOT/../../../assets/fonts}"
mkdir -p "$ROOT/preview"
docker run --rm -e DPI="${DPI:-60}" --memory 3g -v "$ROOT/out:/in:ro" -v "$ROOT/preview:/out" -v "$FONTS:/usr/share/fonts/azion:ro" azion-office-render bash -c '
  fc-cache -f >/dev/null
  cd /tmp && for f in "$@"; do
    soffice --headless --convert-to pdf --outdir /out "/in/$f" >/dev/null 2>&1
    base="${f%.*}"
    rm -f /out/"$base"-*.png
    pdftoppm -png -r "$DPI" "/out/$base.pdf" "/out/$base"
  done
  chmod -R a+rw /out' _ "$@"
ls "$ROOT/preview"
