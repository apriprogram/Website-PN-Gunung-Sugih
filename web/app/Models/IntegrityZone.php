<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

/**
 * Area Zona Integritas (tabel `zona_integritas`): AREA I–VI, LKE ZI, Inovasi Pengadilan.
 * Tabel `tb_kategori_zona` adalah salinan lama yang tidak dipakai.
 *
 * @property int $id
 * @property string $nama_kategori
 * @property string|null $deskripsi
 */
class IntegrityZone extends Model
{
    protected $table = 'zona_integritas';

    public $timestamps = false;

    protected $fillable = ['nama_kategori', 'deskripsi'];

    public function slug(): string
    {
        return Str::slug($this->nama_kategori) ?: 'area';
    }
}
