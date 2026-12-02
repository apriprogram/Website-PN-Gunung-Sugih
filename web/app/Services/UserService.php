<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Throwable;

/**
 * Menyimpan akun admin (tabel `tb_users`) dari form Pengguna maupun Profil.
 * Password selalu di-hash dengan Hash::make (bcrypt); `privillage` selalu 1.
 */
final class UserService
{
    public function __construct(private readonly MediaStorage $storage)
    {
    }

    /**
     * @param  array{username: string, email: string, full_name: string, status?: bool|int|string, password?: string|null}  $data
     */
    public function save(User $user, array $data, ?UploadedFile $photo = null): User
    {
        $user->fill([
            'username' => $data['username'],
            'email' => $data['email'],
            'full_name' => $data['full_name'],
            'privillage' => 1,
        ]);

        if (array_key_exists('status', $data)) {
            $user->status = filter_var($data['status'], FILTER_VALIDATE_BOOLEAN) ? 1 : 0;
        }

        if (($data['password'] ?? '') !== '') {
            $user->password = Hash::make((string) $data['password']);
        }

        if (! $user->exists) {
            // Kolom `last_login` NOT NULL di tabel lama; CMS lama juga mengisinya saat akun dibuat.
            $user->last_login = now();
        }

        $newPhoto = null;
        if ($photo !== null) {
            $newPhoto = $this->storage->store($photo, 'users', $data['username']);
            $user->foto = $newPhoto;
        }

        try {
            $user->save();
        } catch (Throwable $exception) {
            // File baru yang gagal disimpan ke database tidak perlu diarsipkan.
            $this->storage->delete('users', $newPhoto);

            throw $exception;
        }

        return $user;
    }
}
