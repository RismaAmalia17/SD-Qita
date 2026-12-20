#!/usr/bin/env bash
set -e

PORT_TARGET="${PORT:-8000}"

# Petakan variabel otomatis MySQL Railway ke variabel standar Laravel jika DB_* belum diisi manual
export DB_CONNECTION="${DB_CONNECTION:-mysql}"
export DB_HOST="${DB_HOST:-${MYSQLHOST:-127.0.0.1}}"
export DB_PORT="${DB_PORT:-${MYSQLPORT:-3306}}"
export DB_DATABASE="${DB_DATABASE:-${MYSQLDATABASE:-sd_qita_db}}"
export DB_USERNAME="${DB_USERNAME:-${MYSQLUSER:-root}}"
export DB_PASSWORD="${DB_PASSWORD:-${MYSQLPASSWORD:-}}"

# Konfigurasi Apache VirtualHost & Listen port dinamis (mendukung IPv4 & IPv6 Railway Private Networking)
echo "Listen ${PORT_TARGET}" > /etc/apache2/ports.conf
cat <<EOF > /etc/apache2/sites-available/000-default.conf
<VirtualHost *:${PORT_TARGET}>
    ServerAdmin webmaster@localhost
    DocumentRoot /var/www/html/public

    <Directory /var/www/html/public>
        Options Indexes FollowSymLinks
        AllowOverride All
        Require all granted
    </Directory>

    ErrorLog \${APACHE_LOG_DIR}/error.log
    CustomLog \${APACHE_LOG_DIR}/access.log combined
</VirtualHost>
EOF

# Pastikan direktori tulis Laravel selalu siap (termasuk jika volume dipasang pada /var/www/html/storage/app)
mkdir -p storage/app/bukti-pengeluaran storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache

# Pastikan Laravel membaca environment variable langsung dari Railway secara real-time (hindari config:cache karena env() dipakai di service/middleware)
php artisan config:clear || true
php artisan route:clear || true

exec apache2-foreground
