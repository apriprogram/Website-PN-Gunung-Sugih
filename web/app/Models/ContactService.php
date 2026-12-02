<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Layanan kontak, mis. pengaduan dan WhatsApp (tabel `call_service`).
 *
 * @property int $id
 * @property string $name
 * @property string|null $desc
 * @property string|null $phone
 */
class ContactService extends Model
{
    protected $table = 'call_service';

    public $timestamps = false;

    protected $fillable = ['name', 'desc', 'phone', 'date_post', 'last_update'];

    protected function casts(): array
    {
        return [
            'date_post' => 'datetime',
            'last_update' => 'datetime',
        ];
    }

    /** Nomor dalam format internasional untuk tautan WhatsApp (08xx → 628xx). */
    public function whatsappNumber(): ?string
    {
        $digits = preg_replace('/\D+/', '', (string) $this->phone) ?? '';
        if ($digits === '') {
            return null;
        }

        return str_starts_with($digits, '0') ? '62'.substr($digits, 1) : $digits;
    }
}
