<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Models\User;
use App\Support\AdminSession;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * Akhiri sesi admin bila akun sudah dinonaktifkan (`tb_users.status = 0`) atau password-nya diganti
 * sejak login. Status hanya dicek saat login, jadi tanpa middleware ini akses yang dicabut masih
 * berlaku sampai sesi kedaluwarsa.
 */
class EnsureUserIsActive
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user instanceof User && (! $user->isActive() || ! AdminSession::isValid($request, $user))) {
            $message = $user->isActive()
                ? 'Password akun Anda telah diubah. Silakan masuk kembali.'
                : 'Akun Anda dinonaktifkan. Hubungi administrator.';

            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            if ($request->expectsJson() && ! $request->header('X-Inertia')) {
                return response()->json(['message' => $message], 401);
            }

            return redirect()->route('login')->with('error', $message);
        }

        return $next($request);
    }
}
