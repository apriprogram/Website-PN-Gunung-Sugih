<?php

declare(strict_types=1);

namespace Tests;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * Test memakai database `pngs_webpn_test` (struktur sama dengan pngs_webpn, tanpa data).
 * Setiap test dibungkus transaksi sehingga data test otomatis dibatalkan.
 */
abstract class TestCase extends BaseTestCase
{
    use DatabaseTransactions;

    protected function createAdmin(array $attributes = []): User
    {
        return User::query()->create([
            'username' => 'admin-'.Str::lower(Str::random(6)),
            'email' => Str::lower(Str::random(8)).'@example.test',
            'password' => Hash::make('rahasia-123'),
            'full_name' => 'Admin Test',
            'privillage' => 1,
            'status' => 1,
            'last_login' => now(),
            ...$attributes,
        ]);
    }

    protected function actingAsAdmin(array $attributes = []): User
    {
        $user = $this->createAdmin($attributes);
        $this->actingAs($user);

        return $user;
    }
}
