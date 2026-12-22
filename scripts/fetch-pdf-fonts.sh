#!/usr/bin/env bash
# Refreshes the web fonts used by the worksheet PDF export.
#
# The PDF embeds real fonts so text is selectable and searchable. Latin families
# are subsetted to a practical European range; the Chinese font is subsetted to
# the characters used in worksheet copy plus a few common admissions terms.
#
# Usage:  bash scripts/fetch-pdf-fonts.sh
# Needs:  curl, python3 with fonttools (`pip install fonttools`)
#
# After adding new Chinese characters to src/data/worksheets.ts, add them to
# CJK_TEXT below, re-run this script, and run `bun test tests`.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/public/fonts"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

UA="curl/7.68" # receives TrueType files rather than WOFF2
LATIN_RANGES="U+0020-007E,U+00A0-00FF,U+2010-2027,U+2030-205E,U+20AC,U+2122"
CJK_TEXT="中国大陆香港澳门高考牛津剑桥大学申请截止日期考试考点内地国际课程录取本科英国成绩、。《》（）：；！？"

mkdir -p "$OUT"

fetch_css() {
  curl -sS -A "$UA" "$1"
}

# --- Latin families ---
fetch_css "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&display=swap" > "$TMP/dm.css"
fetch_css "https://fonts.googleapis.com/css2?family=Source+Serif+4:wght@600;700&display=swap" > "$TMP/ss.css"

subset_family() {
  local css="$1" prefix="$2" weight="$3"
  local url
  url="$(grep -A6 "font-weight: $weight" "$css" | grep -o 'https://[^)]*' | head -1)"
  curl -sS -o "$TMP/$prefix-$weight.ttf" "$url"
  python3 -m fontTools.subset "$TMP/$prefix-$weight.ttf" \
    --unicodes="$LATIN_RANGES" \
    --layout-features='*' --no-hinting \
    --name-IDs='1,2,3,4,6' \
    --output-file="$OUT/$prefix-$weight.ttf"
}

for w in 400 500 700; do subset_family "$TMP/dm.css" dmsans "$w"; done
for w in 600 700; do subset_family "$TMP/ss.css" sourceserif "$w"; done

# --- Chinese subset ---
curl -sS -A "$UA" --get \
  --data-urlencode "family=Noto Sans SC:wght@400;700" \
  --data-urlencode "text=$CJK_TEXT" \
  "https://fonts.googleapis.com/css2" > "$TMP/ns.css"
for w in 400 700; do
  url="$(grep -A6 "font-weight: $w" "$TMP/ns.css" | grep -o 'https://[^)]*' | head -1)"
  curl -sS -o "$OUT/notosanssc-$w.ttf" "$url"
done

# --- Coverage metadata used by tests/worksheetPdf.test.ts ---
python3 - "$OUT" <<'PY'
import glob, json, os, sys
from fontTools.ttLib import TTFont

out = sys.argv[1]
coverage = {
    'note': 'Codepoints covered by the bundled PDF fonts. Regenerate with scripts/fetch-pdf-fonts.sh when worksheet text gains new characters.',
    'fonts': {},
}
for path in sorted(glob.glob(os.path.join(out, '*.ttf'))):
    font = TTFont(path)
    coverage['fonts'][os.path.basename(path)] = sorted(font.getBestCmap().keys())
    print(f"{os.path.basename(path)}: {os.path.getsize(path)} bytes, {len(font.getBestCmap())} codepoints")

with open(os.path.join(out, 'coverage.json'), 'w', encoding='utf-8') as handle:
    json.dump(coverage, handle, ensure_ascii=False)
PY
