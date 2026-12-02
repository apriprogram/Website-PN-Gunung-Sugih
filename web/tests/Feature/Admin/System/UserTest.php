<?php

declare(strict_types=1);

namespace Tests\Feature\Admin\System;

use App\Http\Middleware\EnsureUserIsActive;
use App\Models\ActivityRecord;
use App\Models\LoginRecord;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class UserTest extends TestCase
{
    /** PNG 1×1 yang valid (tanpa butuh ekstensi GD). */
    private function fakePhoto(): UploadedFile
    {
        return UploadedFile::fake()->createWithContent(
            'foto.png',
            (string) base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='),
        );
    }

    public function test_index_lists_users_and_flags_never_logged_in(): void
    {
        $admin = $this->actingAsAdmin(['username' => 'admin-utama']);
        $this->createAdmin(['username' => 'staf-baru', 'status' => 0]);
        LoginRecord::query()->create(['user_id' => $admin->id_user, 'id_address' => '127.0.0.1', 'created_at' => now()->format('Y-m-d H:i:s')]);

        $this->get(route('admin.users.index', ['q' => 'staf']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('admin/system/users/index')
                ->has('users.data', 1)
                ->where('users.data.0.username', 'staf-baru')
                ->where('users.data.0.status', 0)
                ->where('users.data.0.lastLogin', null)
                ->where('counts.inactive', 1));

        $this->get(route('admin.users.index', ['q' => 'admin-utama']))
            ->assertInertia(fn ($page) => $page->where('users.data.0.isSelf', true)->whereNot('users.data.0.lastLogin', null));
    }

    public function test_show_returns_login_history_and_activity_count(): void
    {
        $this->actingAsAdmin();
        $user = $this->createAdmin(['username' => 'petugas']);
        foreach (range(1, 12) as $i) {
            LoginRecord::query()->create(['user_id' => $user->id_user, 'id_address' => "10.0.0.{$i}", 'user_agent' => 'Chrome', 'created_at' => now()->subMinutes(20 - $i)->format('Y-m-d H:i:s')]);
        }
        ActivityRecord::query()->create(['model_name' => 'post', 'model_id' => 1, 'user_id' => $user->id_user, 'activity' => 'publish post']);

        $this->getJson(route('admin.users.show', $user))
            ->assertOk()
            ->assertJsonPath('data.username', 'petugas')
            ->assertJsonPath('data.activitiesCount', 1)
            ->assertJsonCount(10, 'data.loginHistory')
            ->assertJsonPath('data.loginHistory.0.ip', '10.0.0.12')
            ->assertJsonMissingPath('data.password');
    }

    public function test_store_hashes_password_and_saves_photo(): void
    {
        Storage::fake('media');
        $this->actingAsAdmin();

        $this->post(route('admin.users.store'), [
            'full_name' => 'Staf Humas',
            'username' => 'staf_humas',
            'email' => 'Humas@PN-Gunungsugih.go.id',
            'status' => '1',
            'password' => 'rahasia-baru-1',
            'password_confirmation' => 'rahasia-baru-1',
            'foto' => $this->fakePhoto(),
        ])->assertRedirect(route('admin.users.index'));

        $user = User::query()->where('username', 'staf_humas')->firstOrFail();
        $this->assertSame('humas@pn-gunungsugih.go.id', $user->email);
        $this->assertSame(1, $user->privillage);
        $this->assertSame(1, $user->status);
        $this->assertTrue(Hash::check('rahasia-baru-1', $user->password));
        $this->assertStringStartsWith('$2y$', $user->password);
        $this->assertNotNull($user->foto);
        Storage::disk('media')->assertExists('users/'.$user->foto);
        $this->assertDatabaseHas('activity_records', ['model_name' => 'users', 'model_id' => $user->id_user]);
    }

    public function test_store_validates_required_password_and_unique_fields(): void
    {
        $this->actingAsAdmin();
        $this->createAdmin(['username' => 'sudah-ada', 'email' => 'ada@example.test']);

        $this->post(route('admin.users.store'), [
            'full_name' => '',
            'username' => 'sudah-ada',
            'email' => 'ADA@example.test',
            'status' => '1',
            'password' => '',
        ])->assertSessionHasErrors(['full_name', 'username', 'email', 'password']);

        $this->post(route('admin.users.store'), [
            'full_name' => 'X',
            'username' => 'pakai spasi',
            'email' => 'baru@example.test',
            'status' => '1',
            'password' => 'pendek',
            'password_confirmation' => 'beda',
        ])->assertSessionHasErrors(['username', 'password']);
    }

    public function test_update_keeps_password_when_left_blank(): void
    {
        $this->actingAsAdmin();
        $user = $this->createAdmin(['username' => 'lama']);
        $oldHash = $user->password;

        $this->put(route('admin.users.update', $user), [
            'full_name' => 'Nama Baru',
            'username' => 'lama',
            'email' => $user->email,
            'status' => '0',
            'password' => '',
            'password_confirmation' => '',
        ])->assertRedirect(route('admin.users.index'));

        $user->refresh();
        $this->assertSame('Nama Baru', $user->full_name);
        $this->assertSame(0, $user->status);
        $this->assertSame($oldHash, $user->password);

        $this->put(route('admin.users.update', $user), [
            'full_name' => 'Nama Baru',
            'username' => 'lama',
            'email' => $user->email,
            'status' => '1',
            'password' => 'password-baru-9',
            'password_confirmation' => 'password-baru-9',
        ])->assertRedirect(route('admin.users.index'));
        $this->assertTrue(Hash::check('password-baru-9', $user->refresh()->password));
    }

    public function test_cannot_deactivate_own_account(): void
    {
        $admin = $this->actingAsAdmin();

        $this->put(route('admin.users.update', $admin), [
            'full_name' => 'Admin',
            'username' => $admin->username,
            'email' => $admin->email,
            'status' => '0',
        ])->assertSessionHasErrors(['status']);

        $this->assertSame(1, $admin->refresh()->status);
    }

    public function test_cannot_delete_own_account(): void
    {
        $admin = $this->actingAsAdmin();

        $this->from(route('admin.users.index'))
            ->delete(route('admin.users.destroy', $admin))
            ->assertRedirect(route('admin.users.index'))
            ->assertSessionHas('error');

        $this->assertDatabaseHas('tb_users', ['id_user' => $admin->id_user]);
    }

    public function test_destroy_deletes_other_user(): void
    {
        $this->actingAsAdmin();
        $user = $this->createAdmin();

        $this->delete(route('admin.users.destroy', $user))->assertRedirect()->assertSessionHas('success');
        $this->assertDatabaseMissing('tb_users', ['id_user' => $user->id_user]);
    }

    public function test_cannot_change_own_status_even_when_inactive(): void
    {
        // Middleware sudah memutus sesi akun nonaktif; validasi tetap menolak sebagai lapisan kedua.
        $this->withoutMiddleware(EnsureUserIsActive::class);
        $admin = $this->actingAsAdmin(['status' => 0]);

        $this->put(route('admin.users.update', $admin), [
            'full_name' => 'Admin',
            'username' => $admin->username,
            'email' => $admin->email,
            'status' => '1',
        ])->assertSessionHasErrors(['status']);

        $this->assertSame(0, $admin->refresh()->status);
    }

    public function test_non_latin1_input_is_rejected_without_server_error(): void
    {
        $this->actingAsAdmin();
        $other = $this->createAdmin();

        $payload = [
            'full_name' => "Nama \u{1F600}",
            'username' => 'пользователь',
            'email' => 'тест@пример.рф',
            'status' => '1',
            'password' => 'rahasia-baru-1',
            'password_confirmation' => 'rahasia-baru-1',
        ];

        $this->post(route('admin.users.store'), $payload)
            ->assertStatus(302)
            ->assertSessionHasErrors(['full_name', 'username', 'email']);

        $this->put(route('admin.users.update', $other), $payload)
            ->assertStatus(302)
            ->assertSessionHasErrors(['full_name', 'username', 'email']);
    }

    public function test_search_with_non_latin1_term_does_not_fail(): void
    {
        $this->actingAsAdmin(['username' => 'admin-cari']);

        $this->get(route('admin.users.index', ['q' => "\u{1F600}"]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->where('filters.q', "\u{1F600}")->where('users.meta.total', 1));

        $this->get(route('admin.users.index', ['q' => "admin-cari \u{1F600} Ж"]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->where('users.data.0.username', 'admin-cari'));
    }

    public function test_changing_own_password_via_user_form_keeps_session(): void
    {
        $admin = $this->actingAsAdmin();
        $this->get(route('admin.users.index'))->assertOk();

        $this->put(route('admin.users.update', $admin), [
            'full_name' => 'Admin',
            'username' => $admin->username,
            'email' => $admin->email,
            'status' => '1',
            'password' => 'password-baru-77',
            'password_confirmation' => 'password-baru-77',
        ])->assertRedirect(route('admin.users.index'));

        // Di produksi guard memuat ulang user dari DB tiap request; actingAs() menyimpan objek lama,
        // jadi tiru dengan objek segar (hash baru). Tanpa AdminSession::remember() request ini ter-logout.
        $this->actingAs($admin->fresh());
        $this->get(route('admin.users.index'))->assertOk();
        $this->assertAuthenticatedAs($admin);
    }
}
