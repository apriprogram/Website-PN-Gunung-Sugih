<?php

/*
 * Proxy tepercaya (dibaca middleware bawaan Illuminate\Http\Middleware\TrustProxies).
 *
 * TRUSTED_PROXIES kosong (default, lokal) = tidak ada proxy yang dipercaya; IP & skema diambil langsung dari koneksi.
 * Produksi di belakang Cloudflare: TRUSTED_PROXIES=cloudflare, agar $request->ip() (throttle login, log login,
 * statistik pengunjung) berisi IP pengunjung, bukan IP Cloudflare, dan HTTPS terdeteksi dari X-Forwarded-Proto.
 * Boleh digabung dengan IP/CIDR lain, dipisah koma: "cloudflare,127.0.0.1". Jangan memakai "*" bila server
 * asal dapat diakses langsung tanpa Cloudflare (header X-Forwarded-For bisa dipalsukan).
 * Header yang dipercaya hanya X-Forwarded-For & X-Forwarded-Proto (diatur di bootstrap/app.php).
 */

// Rentang IP Cloudflare (https://www.cloudflare.com/ips/). Cocokkan lagi dengan daftar resmi sebelum go-live.
$cloudflare = [
    '173.245.48.0/20', '103.21.244.0/22', '103.22.200.0/22', '103.31.4.0/22', '141.101.64.0/18',
    '108.162.192.0/18', '190.93.240.0/20', '188.114.96.0/20', '197.234.240.0/22', '198.41.128.0/17',
    '162.158.0.0/15', '104.16.0.0/13', '104.24.0.0/14', '172.64.0.0/13', '131.0.72.0/22',
    '2400:cb00::/32', '2606:4700::/32', '2803:f800::/32', '2405:b500::/32', '2405:8100::/32',
    '2a06:98c0::/29', '2c0f:f248::/32',
];

$proxies = [];
foreach (array_filter(array_map('trim', explode(',', (string) env('TRUSTED_PROXIES', '')))) as $proxy) {
    array_push($proxies, ...(strtolower($proxy) === 'cloudflare' ? $cloudflare : [$proxy]));
}

return [
    'proxies' => match (true) {
        $proxies === [] => null,
        in_array('*', $proxies, true) => '*',
        default => array_values(array_unique($proxies)),
    },
];
