<?php

declare(strict_types=1);

namespace Tests\Feature\Admin\System;

use App\Models\ContactService;
use Tests\TestCase;

class ContactServiceTest extends TestCase
{
    public function test_index_lists_services_with_whatsapp_link(): void
    {
        $this->actingAsAdmin();
        ContactService::query()->create(['name' => 'Layanan Pengaduan', 'phone' => '082181361433']);

        $this->get(route('admin.contact-services.index', ['q' => 'Pengaduan']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('admin/system/contact-services/index')
                ->where('services.data.0.name', 'Layanan Pengaduan')
                ->where('services.data.0.whatsappNumber', '6282181361433')
                ->where('services.data.0.whatsappUrl', 'https://wa.me/6282181361433'));
    }

    public function test_show_returns_json(): void
    {
        $this->actingAsAdmin();
        $service = ContactService::query()->create(['name' => 'WhatsApp', 'desc' => 'Layanan chat', 'phone' => '+6281234567']);

        $this->getJson(route('admin.contact-services.show', $service))
            ->assertOk()
            ->assertJsonPath('data.description', 'Layanan chat')
            ->assertJsonPath('data.whatsappNumber', '6281234567');
    }

    public function test_store_strips_spaces_and_fills_dates(): void
    {
        $this->actingAsAdmin();

        $this->post(route('admin.contact-services.store'), ['name' => 'Pengaduan', 'desc' => '', 'phone' => '0821 8136-1433'])
            ->assertRedirect(route('admin.contact-services.index'));

        $service = ContactService::query()->where('name', 'Pengaduan')->firstOrFail();
        $this->assertSame('082181361433', $service->phone);
        $this->assertNull($service->desc);
        $this->assertNotNull($service->date_post);
        $this->assertNotNull($service->last_update);
        $this->assertDatabaseHas('activity_records', ['model_name' => 'call_service', 'model_id' => $service->id]);
    }

    public function test_store_validates_phone(): void
    {
        $this->actingAsAdmin();

        $this->post(route('admin.contact-services.store'), ['name' => '', 'phone' => '0812-ABC'])
            ->assertSessionHasErrors(['name', 'phone']);

        $this->post(route('admin.contact-services.store'), ['name' => 'X', 'phone' => '62+812345'])
            ->assertSessionHasErrors(['phone']);
    }

    public function test_update_and_destroy(): void
    {
        $this->actingAsAdmin();
        $service = ContactService::query()->create(['name' => 'Lama', 'phone' => '0811111111', 'date_post' => now()->subYear()]);

        $this->put(route('admin.contact-services.update', $service), ['name' => 'Baru', 'phone' => '+62 812 0000 111'])
            ->assertRedirect(route('admin.contact-services.index'));
        $service->refresh();
        $this->assertSame('Baru', $service->name);
        $this->assertSame('+628120000111', $service->phone);
        $this->assertTrue($service->last_update->isToday());
        $this->assertFalse($service->date_post->isToday());

        $this->delete(route('admin.contact-services.destroy', $service))->assertRedirect();
        $this->assertDatabaseMissing('call_service', ['id' => $service->id]);
    }

    public function test_emoji_is_rejected_and_search_is_safe(): void
    {
        $this->actingAsAdmin();
        ContactService::query()->create(['name' => 'WhatsApp', 'phone' => '082181361433']);

        $this->post(route('admin.contact-services.store'), ['name' => "Pengaduan \u{1F600}", 'desc' => "Cepat \u{1F680}", 'phone' => '0812345678'])
            ->assertStatus(302)
            ->assertSessionHasErrors(['name', 'desc']);

        $this->get(route('admin.contact-services.index', ['q' => "\u{1F600}"]))->assertOk();
        $this->get(route('admin.contact-services.index', ['q' => "WhatsApp \u{1F600}"]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->where('services.data.0.name', 'WhatsApp'));
    }
}
