#!/bin/sh
main() {
  cd "$(dirname "$0")/.." || return 1
  if ! command -v rsvg-convert >/dev/null 2>&1; then
    apk add --no-cache rsvg-convert >/dev/null 2>&1 || apk add --no-cache librsvg >/dev/null 2>&1
  fi
  if ! command -v magick >/dev/null 2>&1 && ! command -v convert >/dev/null 2>&1; then
    apk add --no-cache imagemagick >/dev/null 2>&1
  fi
  if ! command -v rsvg-convert >/dev/null 2>&1; then echo "rsvg-convert is not available. Run: apk add rsvg-convert"; return 1; fi
  IM=magick
  command -v magick >/dev/null 2>&1 || IM=convert
  T=/tmp/ss-icons
  mkdir -p "$T" public

  S=public/favicon.svg
  sed -e 's/ rx="116"//g' -e 's|<g id="art">|<g id="art" transform="translate(256 256) scale(0.78) translate(-256 -256)">|' "$S" > "$T/maskable.svg"
  sed -e 's/ rx="116"//g' -e 's|<g id="art">|<g id="art" transform="translate(256 256) scale(0.9) translate(-256 -256)">|' "$S" > "$T/apple.svg"

  rsvg-convert -w 192 -h 192 "$S" -o public/icon-192.png
  rsvg-convert -w 512 -h 512 "$S" -o public/icon-512.png
  rsvg-convert -w 512 -h 512 "$T/maskable.svg" -o public/icon-maskable-512.png
  rsvg-convert -w 180 -h 180 "$T/apple.svg" -o public/apple-touch-icon.png
  for n in 16 32 48; do rsvg-convert -w $n -h $n "$S" -o "$T/f$n.png"; done
  $IM "$T/f16.png" "$T/f32.png" "$T/f48.png" public/favicon.ico

  for f in favicon.svg favicon.ico icon-192.png icon-512.png icon-maskable-512.png apple-touch-icon.png; do
    if [ -s "public/$f" ]; then echo "ok  public/$f"; else echo "MISSING public/$f"; fi
  done
}
main "$@"
