<?php

declare(strict_types=1);

namespace Tests\Feature\Auth;

use App\Models\LoginRecord;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class LoginTest extends TestCase
{
    public function test_guest_is_redirected_from_admin_to_login(): void
    {
        $this->get('/admin')->assertRedirect('/admin/login');
    }

    public function test_login_page_renders(): void
    {
        $this->get('/admin/login')->assertOk()->assertInertia(fn ($page) => $page->component('auth/login'));
    }

    public function test_legacy_sha1_password_logs_in_and_is_upgraded_to_bcrypt(): void
    {
        $user = $this->createAdmin(['email' => 'lama@example.test', 'password' => sha1('Rahasia123!')]);

        $this->post('/admin/login', ['login' => 'lama@example.test', 'password' => 'Rahasia123!'])
            ->assertRedirect(route('admin.dashboard'));

        $this->assertAuthenticatedAs($user);
        $fresh = User::query()->findOrFail($user->id_user);
        $this->assertStringStartsWith('$2y$', $fresh->password);
        $this->assertTrue(Hash::check('Rahasia123!', $fresh->password));
        $this->assertTrue(LoginRecord::query()->where('user_id', $user->id_user)->exists());
    }

    public function test_inertia_login_forces_full_page_visit_to_load_admin_routes(): void
    {
        $this->createAdmin(['email' => 'spa@example.test']);

        $this->withHeaders(['X-Inertia' => 'true'])
            ->post('/admin/login', ['login' => 'spa@example.test', 'password' => 'rahasia-123'])
            ->assertStatus(409)
            ->assertHeader('X-Inertia-Location', route('admin.dashboard'));
    }

    public function test_login_with_username_works(): void
    {
        $user = $this->createAdmin(['username' => 'operator']);

        $this->post('/admin/login', ['login' => 'operator', 'password' => 'rahasia-123'])
            ->assertRedirect(route('admin.dashboard'));

        $this->assertAuthenticatedAs($user);
    }

    public function test_wrong_password_and_inactive_account_are_rejected(): void
    {
        $this->createAdmin(['email' => 'aktif@example.test']);
        $this->createAdmin(['email' => 'nonaktif@example.test', 'status' => 0]);

        $this->post('/admin/login', ['login' => 'aktif@example.test', 'password' => 'salah'])->assertSessionHasErrors('login');
        $this->post('/admin/login', ['login' => 'nonaktif@example.test', 'password' => 'rahasia-123'])->assertSessionHasErrors('login');
        $this->assertGuest();
    }

    public function test_dashboard_renders_for_admin(): void
    {
        $this->actingAsAdmin();

        $this->get('/admin')->assertOk()->assertInertia(fn ($page) => $page->component('admin/dashboard')->has('stats')->has('visitors'));
    }
}
