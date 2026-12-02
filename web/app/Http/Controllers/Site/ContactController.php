<?php

declare(strict_types=1);

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

/** Hubungi Kami. Data kontak, layanan, dan media sosial sudah tersedia di prop bersama `site`. */
class ContactController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('site/contact/index');
    }
}
