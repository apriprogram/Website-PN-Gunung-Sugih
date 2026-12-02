<?php

declare(strict_types=1);

namespace Tests\Feature\Admin\System;

use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    public function test_edit_shows_own_profile(): void
    {
        $admin = $this->actingAsAdmin(['full_name' => 'Admin Profil']);

        $this->get(route('admin.profile.edit'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('admin/system/profile/edit')
                ->where('profile.id', $admin->id_user)
                ->where('profile.fullName', 'Admin Profil')
                ->where('profile.activitiesCount', 0));
    }

    public function test_update_profile_validates_and_saves(): void
    {
        $admin = $this->actingAsAdmin();
        $other = $this->createAdmin(['username' => 'dipakai']);

        $this->put(route('admin.profile.update'), ['full_name' => '', 'username' => 'dipakai', 'email' => 'bukan-email'])
            ->assertSessionHasErrors(['full_name', 'username', 'email']);

        $this->put(route('admin.profile.update'), ['full_name' => 'Nama Saya', 'username' => 'nama-saya', 'email' => 'saya@example.test'])
            ->assertRedirect(route('admin.profile.edit'));

        $admin->refresh();
        $this->assertSame('Nama Saya', $admin->full_name);
        $this->assertSame('nama-saya', $admin->username);
        $this->assertSame(1, $admin->status);
        $this->assertSame('dipakai', $other->refresh()->username);
    }

    public function test_change_password_requires_current_password(): void
    {
        $admin = $this->actingAsAdmin();

        $this->put(route('admin.profile.password'), [
            'current_password' => 'salah-sekali',
            'password' => 'password-baru-123',
            'password_confirmation' => 'password-baru-123',
        ])->assertSessionHasErrors(['current_password']);
        $this->assertTrue(Hash::check('rahasia-123', $admin->refresh()->password));

        $this->put(route('admin.profile.password'), [
            'current_password' => 'rahasia-123',
            'password' => 'pendek',
            'password_confirmation' => 'lain',
        ])->assertSessionHasErrors(['password']);
    }

    public function test_change_password_succeeds_with_current_password(): void
    {
        $admin = $this->actingAsAdmin();

        $this->put(route('admin.profile.password'), [
            'current_password' => 'rahasia-123',
            'password' => 'password-baru-123',
            'password_confirmation' => 'password-baru-123',
        ])->assertRedirect(route('admin.profile.edit'))->assertSessionHasNoErrors();

        $this->assertTrue(Hash::check('password-baru-123', $admin->refresh()->password));
        $this->assertDatabaseHas('activity_records', ['model_name' => 'users', 'model_id' => $admin->id_user]);
    }

    public function test_password_change_keeps_current_session(): void
    {
        $admin = $this->actingAsAdmin();
        $this->get(route('admin.profile.edit'))->assertOk();

        $this->put(route('admin.profile.password'), [
            'current_password' => 'rahasia-123',
            'password' => 'password-baru-123',
            'password_confirmation' => 'password-baru-123',
        ])->assertRedirect(route('admin.profile.edit'));

        $this->get(route('admin.profile.edit'))->assertOk();
        $this->assertAuthenticatedAs($admin);
    }

    public function test_profile_rejects_non_latin1_input(): void
    {
        $admin = $this->actingAsAdmin();

        $this->put(route('admin.profile.update'), ['full_name' => 'Ἀθήνα', 'username' => 'ユーザー', 'email' => "a\u{1F600}@example.test"])
            ->assertStatus(302)
            ->assertSessionHasErrors(['full_name', 'username', 'email']);

        $this->assertSame('Admin Test', $admin->refresh()->full_name);
    }
}
