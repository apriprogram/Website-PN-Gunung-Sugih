<?php

declare(strict_types=1);

namespace Tests\Feature\Admin\System;

use App\Models\IntegrityZone;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class IntegrityZoneTest extends TestCase
{
    public function test_index_lists_areas(): void
    {
        $this->actingAsAdmin();
        IntegrityZone::query()->create(['nama_kategori' => 'AREA I', 'deskripsi' => '<p>Manajemen <strong>perubahan</strong></p>']);

        $this->get(route('admin.integrity-zones.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('admin/system/integrity-zones/index')
                ->where('zones.0.name', 'AREA I')
                ->where('zones.0.excerpt', 'Manajemen perubahan'));
    }

    public function test_show_returns_json(): void
    {
        $this->actingAsAdmin();
        $zone = IntegrityZone::query()->create(['nama_kategori' => 'LKE ZI', 'deskripsi' => '<p>Isi</p>']);

        $this->getJson(route('admin.integrity-zones.show', $zone))->assertOk()->assertJsonPath('data.description', '<p>Isi</p>');
    }

    public function test_update_validates_and_saves(): void
    {
        $this->actingAsAdmin();
        $zone = IntegrityZone::query()->create(['nama_kategori' => 'AREA II', 'deskripsi' => '<p>Lama</p>']);

        $this->put(route('admin.integrity-zones.update', $zone), ['nama_kategori' => '', 'deskripsi' => '<p>x</p>'])
            ->assertSessionHasErrors(['nama_kategori']);

        $this->put(route('admin.integrity-zones.update', $zone), ['nama_kategori' => 'AREA II', 'deskripsi' => '<p><br></p>'])
            ->assertRedirect(route('admin.integrity-zones.index'));
        $this->assertDatabaseHas('zona_integritas', ['id' => $zone->id, 'deskripsi' => null]);

        $this->put(route('admin.integrity-zones.update', $zone), ['nama_kategori' => 'AREA II Penataan', 'deskripsi' => '<p>Baru</p>'])
            ->assertRedirect(route('admin.integrity-zones.index'));
        $this->assertDatabaseHas('zona_integritas', ['id' => $zone->id, 'nama_kategori' => 'AREA II Penataan', 'deskripsi' => '<p>Baru</p>']);
        $this->assertDatabaseHas('activity_records', ['model_name' => 'zona_integritas', 'model_id' => $zone->id]);
    }

    public function test_areas_cannot_be_created_or_deleted(): void
    {
        $this->assertFalse(Route::has('admin.integrity-zones.create'));
        $this->assertFalse(Route::has('admin.integrity-zones.store'));
        $this->assertFalse(Route::has('admin.integrity-zones.destroy'));
    }

    public function test_emoji_in_description_is_stored_as_html_entity(): void
    {
        $this->actingAsAdmin();
        $zone = IntegrityZone::query()->create(['nama_kategori' => 'AREA III', 'deskripsi' => '<p>Lama</p>']);

        $this->put(route('admin.integrity-zones.update', $zone), ['nama_kategori' => "AREA III \u{1F600}", 'deskripsi' => '<p>x</p>'])
            ->assertSessionHasErrors(['nama_kategori']);

        $this->put(route('admin.integrity-zones.update', $zone), ['nama_kategori' => 'AREA III', 'deskripsi' => "<p>Hebat \u{1F600} – é</p>"])
            ->assertRedirect(route('admin.integrity-zones.index'));

        $this->assertSame('<p>Hebat &#x1F600; – é</p>', $zone->refresh()->deskripsi);
    }
}
