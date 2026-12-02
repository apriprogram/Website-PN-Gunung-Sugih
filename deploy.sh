#!/bin/bash
# Dipanggil oleh .cpanel.yml. Tidak menghapus data, tidak menjalankan migrasi.
PHP=/opt/cpanel/ea-php82/root/usr/bin/php
APP=/home/pngs/pngs-app/web
LOG=/home/pngs/pngs-app-deploy.log
export COMPOSER_HOME=/home/pngs/.composer
date > "$LOG"
for h in https://github.com https://codeload.github.com https://api.github.com https://repo.packagist.org; do
  echo "$h -> $(curl -s -o /dev/null -w '%{http_code} %{ssl_verify_result}' "$h" 2>&1) err=$?" >> "$LOG"
done
ssh -T git@github.com >> "$LOG" 2>&1
C=/home/pngs/bin/composer.phar
cd "$APP" || exit 1
COMPOSER_PREFER_SOURCE=0 $PHP "$C" config --global github-protocols https >> "$LOG" 2>&1
$PHP "$C" install --no-dev --prefer-source --optimize-autoloader --no-interaction >> "$LOG" 2>&1
$PHP artisan optimize:clear >> "$LOG" 2>&1
$PHP artisan config:cache >> "$LOG" 2>&1
$PHP artisan route:cache >> "$LOG" 2>&1
$PHP artisan view:cache >> "$LOG" 2>&1
echo SELESAI >> "$LOG"
