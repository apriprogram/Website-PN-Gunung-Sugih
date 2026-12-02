#!/bin/bash
# Dipanggil oleh .cpanel.yml. Tidak menghapus data, tidak menjalankan migrasi.
# Folder vendor diunggah manual (server tidak bisa mengunduh dari api.github.com).
APP=/home/pngs/pngs-app/web
LOG=/home/pngs/pngs-app-deploy.log
PHP=""
for p in /opt/alt/php82/usr/bin/php /opt/cpanel/ea-php82/root/usr/bin/php /usr/local/bin/ea-php82 /usr/local/bin/php; do
  [ -x "$p" ] && PHP="$p" && break
done
date > "$LOG"
echo "php = $PHP" >> "$LOG"
$PHP -v >> "$LOG" 2>&1
cd "$APP" || exit 1
mkdir -p storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs bootstrap/cache
$PHP artisan package:discover >> "$LOG" 2>&1
$PHP artisan optimize:clear >> "$LOG" 2>&1
$PHP artisan config:cache >> "$LOG" 2>&1
$PHP artisan route:cache >> "$LOG" 2>&1
$PHP artisan view:cache >> "$LOG" 2>&1
$PHP artisan about --only=environment >> "$LOG" 2>&1
echo SELESAI >> "$LOG"
