#!/bin/bash
# Dipanggil oleh .cpanel.yml. Tidak menghapus data, tidak menjalankan migrasi.
PHP=/opt/cpanel/ea-php82/root/usr/bin/php
APP=/home/pngs/pngs-app/web
LOG=/home/pngs/pngs-app-deploy.log
export COMPOSER_HOME=/home/pngs/.composer
date > "$LOG"
C=""
for p in /usr/local/bin/composer.phar /opt/cpanel/composer/bin/composer.phar /home/pngs/bin/composer.phar; do
  [ -f "$p" ] && C="$p" && break
done
if [ -z "$C" ]; then
  mkdir -p /home/pngs/bin
  curl -sSL https://getcomposer.org/download/latest-stable/composer.phar -o /home/pngs/bin/composer.phar
  C=/home/pngs/bin/composer.phar
fi
echo "composer = $C" >> "$LOG"
cd "$APP" || exit 1
$PHP "$C" install --no-dev --optimize-autoloader --no-interaction >> "$LOG" 2>&1
$PHP artisan optimize:clear >> "$LOG" 2>&1
$PHP artisan config:cache >> "$LOG" 2>&1
$PHP artisan route:cache >> "$LOG" 2>&1
$PHP artisan view:cache >> "$LOG" 2>&1
echo SELESAI >> "$LOG"
