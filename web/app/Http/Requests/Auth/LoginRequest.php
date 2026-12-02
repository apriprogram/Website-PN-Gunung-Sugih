<?php

declare(strict_types=1);

namespace App\Http\Requests\Auth;

use App\Models\LoginRecord;
use App\Models\User;
use App\Support\LegacyPassword;
use App\Support\LegacyText;
use Illuminate\Auth\Events\Lockout;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class LoginRequest extends FormRequest
{
    private const MAX_ATTEMPTS = 5;

    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return [
            'login' => ['required', 'string', 'max:100'],
            'password' => ['required', 'string', 'max:255'],
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'login' => 'email atau username',
            'password' => 'password',
        ];
    }

    /**
     * Login dengan email atau username. Hash SHA-1 lama diganti bcrypt setelah login berhasil.
     *
     * @throws ValidationException
     */
    public function authenticate(): void
    {
        $this->ensureIsNotRateLimited();

        $login = trim((string) $this->string('login'));
        $password = (string) $this->string('password');

        // tb_users ber-charset latin1: input di luar jangkauannya tidak mungkin cocok dan akan membuat query error.
        /** @var User|null $user */
        $user = LegacyText::fitsCharset($login, LegacyText::LATIN1)
            ? User::query()
                ->active()
                ->where(static fn ($q) => $q->where('email', $login)->orWhere('username', $login))
                ->first()
            : null;

        if ($user === null || ! LegacyPassword::matches($password, (string) $user->password)) {
            RateLimiter::hit($this->throttleKey());

            throw ValidationException::withMessages([
                'login' => 'Email/username atau password salah, atau akun tidak aktif.',
            ]);
        }

        RateLimiter::clear($this->throttleKey());

        $attributes = ['last_login' => now()];
        if (LegacyPassword::needsUpgrade((string) $user->password)) {
            $attributes['password'] = Hash::make($password);
        }
        $user->forceFill($attributes)->save();

        LoginRecord::query()->create([
            'user_id' => $user->id_user,
            'id_address' => $this->ip(),
            'user_agent' => Str::limit((string) $this->userAgent(), 250, ''),
            'created_at' => now()->toDateTimeString(),
        ]);

        Auth::login($user);
    }

    /** @throws ValidationException */
    private function ensureIsNotRateLimited(): void
    {
        if (! RateLimiter::tooManyAttempts($this->throttleKey(), self::MAX_ATTEMPTS)) {
            return;
        }

        event(new Lockout($this));

        $seconds = RateLimiter::availableIn($this->throttleKey());

        throw ValidationException::withMessages([
            'login' => "Terlalu banyak percobaan login. Coba lagi dalam {$seconds} detik.",
        ]);
    }

    private function throttleKey(): string
    {
        return Str::transliterate(Str::lower((string) $this->string('login')).'|'.$this->ip());
    }
}
