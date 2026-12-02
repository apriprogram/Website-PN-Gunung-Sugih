<?php

/*
| Daftar rute yang dikirim ke browser lewat @routes (Ziggy).
| Halaman publik & login hanya menerima rute publik, agar peta rute panel admin tidak terbuka ke umum.
| Halaman panel admin (sudah login) menerima semua rute.
*/

return [
    'groups' => [
        'site' => [
            'home', 'news.*', 'announcements.*', 'pages.*', 'employees.*', 'gallery.*', 'videos.*', 'faq.*',
            'integrity-zone.*', 'contact.*', 'search', 'schedule.*', 'legacy.*', 'login', 'login.store',
        ],
        'admin' => ['*'],
    ],
];
