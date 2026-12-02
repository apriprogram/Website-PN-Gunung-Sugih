#!/usr/bin/env bash
#
# Membuat ZIP siap unggah aplikasi web/ (PN Gunung Sugih) untuk hosting cPanel.
#
# Isi ZIP (satu folder induk pngs-web-<tanggal>/):
#   app, bootstrap (tanpa cache), config, database (tanpa migrations), lang, public (dengan build/ hasil
#   npm run build, tanpa hot), resources/views, routes, vendor (composer --no-dev), artisan, composer.json/lock,
#   dan kerangka storage/ kosong.
# Tidak ikut: .env*, node_modules, tests, docs, scripts, resources/js|css (sudah di-build), isi storage
#   (logs, sessions, cache, views, testing), bootstrap/cache/config.php dkk., public/hot.
#
# Pemakaian (dari folder web/):
#   bash scripts/build-deploy-zip.sh [-o FOLDER_HASIL] [--skip-npm] [--offline] [--keep-staging]
#
#   -o DIR          folder hasil ZIP (default: web/deploy)
#   --skip-npm      lewati `npx tsc --noEmit` + `npm run build` (pakai public/build yang sudah ada)
#   --offline       composer dilarang mengakses jaringan (butuh vendor/ lokal yang sudah lengkap)
#   --keep-staging  jangan hapus folder staging sementara (untuk diperiksa)
#
# Variabel lingkungan opsional: PHP_BIN, COMPOSER_BIN, NPM_BIN, SEVENZIP_BIN.
# Skrip tidak mengunggah apa pun dan tidak menyentuh .env / database.

set -euo pipefail

WEB_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT_DIR="$WEB_DIR/deploy"
SKIP_NPM=0
OFFLINE=0
KEEP_STAGING=0

while [ $# -gt 0 ]; do
    case "$1" in
        -o) OUT_DIR="${2:?Folder hasil wajib diisi setelah -o}"; shift 2 ;;
        --skip-npm) SKIP_NPM=1; shift ;;
        --offline) OFFLINE=1; shift ;;
        --keep-staging) KEEP_STAGING=1; shift ;;
        -h|--help) awk 'NR > 1 && /^#/ { sub(/^# ?/, ""); print; next } NR > 1 { exit }' "$0"; exit 0 ;;
        *) echo "Opsi tidak dikenal: $1 (lihat --help)" >&2; exit 2 ;;
    esac
done

PHP_BIN="${PHP_BIN:-php}"
COMPOSER_BIN="${COMPOSER_BIN:-composer}"
NPM_BIN="${NPM_BIN:-npm}"

STAMP="$(date +%Y%m%d-%H%M)"
NAME="pngs-web-$STAMP"
mkdir -p "$OUT_DIR"
OUT_DIR="$(cd "$OUT_DIR" && pwd)"
ZIP="$OUT_DIR/$NAME.zip"
STAGING="$(mktemp -d "${TMPDIR:-/tmp}/pngs-deploy.XXXXXX")"
STAGE="$STAGING/$NAME"

step() { printf '\n==> %s\n' "$*"; }
fail() { printf '\nGAGAL: %s\n' "$*" >&2; exit 1; }

cleanup() {
    if [ "$KEEP_STAGING" -eq 1 ]; then
        echo "Folder staging disimpan: $STAGING"
    else
        rm -rf "$STAGING"
    fi
}
trap cleanup EXIT

# Path untuk program Windows (7z.exe) bila dijalankan dari Git Bash.
native_path() {
    if command -v cygpath >/dev/null 2>&1; then cygpath -w "$1"; else printf '%s' "$1"; fi
}

find_7z() {
    local candidate
    for candidate in "${SEVENZIP_BIN:-}" 7z 7za 7zz "/c/Program Files/7-Zip/7z.exe" "/c/Program Files (x86)/7-Zip/7z.exe"; do
        [ -n "$candidate" ] || continue
        if command -v "$candidate" >/dev/null 2>&1; then command -v "$candidate"; return 0; fi
        if [ -x "$candidate" ]; then printf '%s' "$candidate"; return 0; fi
    done
    return 1
}

# Daftar file di ZIP (tanpa entri folder), satu path per baris, pemisah '/'.
list_zip_files() {
    if [ -n "$SEVENZIP" ]; then
        "$SEVENZIP" l -slt -ba "$(native_path "$ZIP")" | tr -d '\r' \
            | awk '/^Path = / { path = substr($0, 8) } /^Folder = / { if ($3 == "-") { gsub(/\\/, "/", path); print path } }'
    else
        unzip -Z1 "$ZIP" | grep -v '/$'
    fi
}

step "Memeriksa prasyarat"
command -v "$PHP_BIN" >/dev/null 2>&1 || fail "PHP tidak ditemukan (atur PHP_BIN)."
"$PHP_BIN" -r 'exit(version_compare(PHP_VERSION, "8.2.0", ">=") ? 0 : 1);' || fail "Butuh PHP >= 8.2."
command -v "$COMPOSER_BIN" >/dev/null 2>&1 || fail "Composer tidak ditemukan (atur COMPOSER_BIN)."
[ -f "$WEB_DIR/composer.lock" ] || fail "composer.lock tidak ada."
SEVENZIP="$(find_7z || true)"
if [ -z "$SEVENZIP" ]; then
    command -v zip >/dev/null 2>&1 && command -v unzip >/dev/null 2>&1 || fail "Butuh 7-Zip (7z) atau zip + unzip."
fi
echo "PHP      : $("$PHP_BIN" -r 'echo PHP_VERSION;')"
echo "Pengarsip: ${SEVENZIP:-zip}"
echo "Hasil    : $ZIP"

if [ "$SKIP_NPM" -eq 0 ]; then
    step "Cek TypeScript & build aset (npm run build)"
    [ -d "$WEB_DIR/node_modules" ] || fail "node_modules tidak ada. Jalankan 'npm ci' dulu."
    (cd "$WEB_DIR" && npx tsc --noEmit && "$NPM_BIN" run build)
else
    step "Lewati npm run build (--skip-npm), memakai public/build yang ada"
fi
[ -f "$WEB_DIR/public/build/manifest.json" ] || fail "public/build/manifest.json tidak ada. Jalankan npm run build."

step "Menyalin file aplikasi ke staging"
mkdir -p "$STAGE"
(
    cd "$WEB_DIR"
    items=(app bootstrap config database lang public resources/views routes artisan composer.json composer.lock)
    [ -d vendor ] && items+=(vendor)
    tar -cf - \
        --exclude='.env' --exclude='.env.*' \
        --exclude='bootstrap/cache/*.php' \
        --exclude='database/migrations' --exclude='database/*.sqlite' \
        --exclude='public/hot' --exclude='public/storage' \
        --exclude='*.log' --exclude='.DS_Store' --exclude='Thumbs.db' \
        "${items[@]}"
) | tar -C "$STAGE" -xf -

# Kerangka storage/ kosong (folder harus ada & bisa ditulis di server).
for dir in storage/app/private storage/app/public storage/framework/cache/data storage/framework/sessions \
    storage/framework/views storage/logs; do
    mkdir -p "$STAGE/$dir"
    printf '*\n!.gitignore\n' > "$STAGE/$dir/.gitignore"
done
mkdir -p "$STAGE/bootstrap/cache"
printf '*\n!.gitignore\n' > "$STAGE/bootstrap/cache/.gitignore"

step "composer install --no-dev --optimize-autoloader"
composer_args=(install --no-dev --optimize-autoloader --no-interaction --no-progress --prefer-dist)
if [ "$OFFLINE" -eq 1 ]; then
    [ -d "$STAGE/vendor" ] || fail "--offline butuh vendor/ lokal."
    export COMPOSER_DISABLE_NETWORK=1
fi
(cd "$STAGE" && "$COMPOSER_BIN" "${composer_args[@]}")

step "Memeriksa isi staging"
for forbidden in .env node_modules tests docs public/hot vendor/phpunit vendor/laravel/pail vendor/laravel/sail \
    vendor/mockery bootstrap/cache/config.php bootstrap/cache/routes-v7.php database/migrations; do
    [ ! -e "$STAGE/$forbidden" ] || fail "$forbidden tidak boleh ikut."
done
for required in artisan public/index.php public/.htaccess public/build/manifest.json vendor/autoload.php \
    resources/views/app.blade.php; do
    [ -e "$STAGE/$required" ] || fail "$required tidak ada di staging."
done
# Aplikasi bisa di-boot & semua rute/controller termuat tanpa paket dev (tanpa .env, tanpa koneksi DB).
(cd "$STAGE" && APP_ENV=production APP_KEY="base64:$("$PHP_BIN" -r 'echo base64_encode(random_bytes(32));')" \
    "$PHP_BIN" artisan route:list --no-ansi >/dev/null) || fail "artisan route:list gagal di staging."
rm -f "$STAGE"/bootstrap/cache/{config,routes-v7,events}.php
rm -rf "$STAGE"/storage/logs/*.log "$STAGE"/storage/framework/views/*.php

step "Membuat ZIP"
rm -f "$ZIP"
if [ -n "$SEVENZIP" ]; then
    (cd "$STAGING" && "$SEVENZIP" a -tzip -mx=7 -bso0 -bsp0 "$(native_path "$ZIP")" "$NAME")
else
    (cd "$STAGING" && zip -qr -9 "$ZIP" "$NAME")
fi

step "Menguji ZIP"
if [ -n "$SEVENZIP" ]; then
    "$SEVENZIP" t -bso0 -bsp0 "$(native_path "$ZIP")" || fail "7z t gagal."
else
    unzip -tq "$ZIP" || fail "unzip -t gagal."
fi
ENTRIES="$(list_zip_files)"
bad="$(grep -E "(^|/)\.env$|^$NAME/\.env\.|^$NAME/(node_modules|tests|docs|scripts)(/|$)|^$NAME/public/hot$|^$NAME/storage/(logs|framework/(sessions|cache|views))/.*[^/]$|^$NAME/storage/framework/testing(/|$)|^$NAME/vendor/(phpunit|mockery)(/|$)|^$NAME/database/migrations(/|$)" \
    <<<"$ENTRIES" | grep -vE '/\.gitignore$' || true)"
[ -z "$bad" ] || fail "File terlarang ada di ZIP:
$bad"
for required in artisan public/index.php public/.htaccess public/build/manifest.json vendor/autoload.php; do
    grep -qxF "$NAME/$required" <<<"$ENTRIES" || fail "$required tidak ada di ZIP."
done

if command -v sha256sum >/dev/null 2>&1; then
    (cd "$OUT_DIR" && sha256sum "$NAME.zip" > "$NAME.zip.sha256")
else
    (cd "$OUT_DIR" && shasum -a 256 "$NAME.zip" > "$NAME.zip.sha256")
fi

step "Selesai"
echo "ZIP      : $ZIP ($(du -h "$ZIP" | cut -f1), $(wc -l <<<"$ENTRIES" | tr -d ' ') file)"
echo "SHA-256  : $(cut -d' ' -f1 "$ZIP.sha256")"
echo "Langkah berikutnya: lihat web/docs/DEPLOY.md bagian 'Unggah & ekstrak'."
