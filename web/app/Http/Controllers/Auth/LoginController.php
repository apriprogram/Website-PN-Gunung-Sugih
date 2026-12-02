<?php

declare(strict_types=1);

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Support\AdminSession;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;

class LoginController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('auth/login');
    }

    /**
     * Setelah login dipakai kunjungan penuh (Inertia::location), bukan navigasi SPA: halaman login hanya
     * memuat peta rute publik (config/ziggy.php grup 'site'), jadi panel admin harus dimuat ulang agar
     * peta rute admin ikut terkirim.
     */
    public function store(LoginRequest $request): SymfonyResponse
    {
        $request->authenticate();
        $request->session()->regenerate();
        AdminSession::remember($request, $request->user());
        $request->session()->flash('success', 'Selamat datang kembali.');

        return Inertia::location(redirect()->intended(route('admin.dashboard'))->getTargetUrl());
    }

    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login')->with('success', 'Anda sudah keluar.');
    }
}
