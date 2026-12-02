<?php

declare(strict_types=1);

namespace Tests\Feature\Admin\System;

use App\Models\Faq;
use Tests\TestCase;

class FaqTest extends TestCase
{
    public function test_index_filters_by_category_and_search(): void
    {
        $this->actingAsAdmin();
        Faq::query()->create(['pertanyaan' => 'Cara daftar gugatan perdata?', 'jawaban' => '<p>Lewat e-Court.</p>', 'kategori' => 'perdata']);
        Faq::query()->create(['pertanyaan' => 'Jadwal sidang pidana?', 'jawaban' => '<p>Lihat SIPP.</p>', 'kategori' => 'pidana']);

        $this->get(route('admin.faqs.index', ['kategori' => 'perdata', 'q' => 'gugatan']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('admin/system/faqs/index')
                ->has('faqs.data', 1)
                ->where('faqs.data.0.question', 'Cara daftar gugatan perdata?')
                ->where('faqs.data.0.categoryLabel', 'Perdata')
                ->where('counts.all', 2)
                ->where('counts.pidana', 1));
    }

    public function test_show_returns_json_with_answer_and_creator(): void
    {
        $admin = $this->actingAsAdmin(['full_name' => 'Petugas FAQ']);
        $faq = Faq::query()->create(['pertanyaan' => 'Apa itu prodeo?', 'jawaban' => '<p>Berperkara gratis.</p>', 'kategori' => 'umum', 'created_by' => $admin->id_user]);

        $this->getJson(route('admin.faqs.show', $faq))
            ->assertOk()
            ->assertJsonPath('data.answer', '<p>Berperkara gratis.</p>')
            ->assertJsonPath('data.creator', 'Petugas FAQ');
    }

    public function test_store_saves_creator_and_logs_activity(): void
    {
        $admin = $this->actingAsAdmin();

        $this->post(route('admin.faqs.store'), [
            'pertanyaan' => 'Bagaimana cara mengambil salinan putusan?',
            'kategori' => 'persidangan',
            'jawaban' => '<p>Ajukan ke PTSP.</p>',
        ])->assertRedirect(route('admin.faqs.index'));

        $this->assertDatabaseHas('faq', ['pertanyaan' => 'Bagaimana cara mengambil salinan putusan?', 'kategori' => 'persidangan', 'created_by' => $admin->id_user]);
        $this->assertDatabaseHas('activity_records', ['model_name' => 'faq', 'user_id' => $admin->id_user]);
    }

    public function test_store_validates_input(): void
    {
        $this->actingAsAdmin();

        $this->post(route('admin.faqs.store'), ['pertanyaan' => '', 'kategori' => 'lainnya', 'jawaban' => '<p><br></p>'])
            ->assertSessionHasErrors(['pertanyaan', 'kategori', 'jawaban']);
    }

    public function test_update_and_destroy(): void
    {
        $this->actingAsAdmin();
        $faq = Faq::query()->create(['pertanyaan' => 'Lama', 'jawaban' => '<p>Lama</p>', 'kategori' => 'umum']);

        $this->put(route('admin.faqs.update', $faq), ['pertanyaan' => 'Baru', 'kategori' => 'pidana', 'jawaban' => '<p>Baru</p>'])
            ->assertRedirect(route('admin.faqs.index'));
        $this->assertDatabaseHas('faq', ['id' => $faq->id, 'pertanyaan' => 'Baru', 'kategori' => 'pidana']);

        $this->delete(route('admin.faqs.destroy', $faq))->assertRedirect();
        $this->assertDatabaseMissing('faq', ['id' => $faq->id]);
    }
}
