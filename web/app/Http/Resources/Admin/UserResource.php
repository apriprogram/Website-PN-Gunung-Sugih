<?php

declare(strict_types=1);

namespace App\Http\Resources\Admin;

use App\Models\LoginRecord;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Carbon;
use Throwable;

/** @mixin User */
class UserResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id_user,
            'username' => $this->username,
            'email' => $this->email,
            'fullName' => $this->full_name,
            'name' => $this->displayName(),
            'status' => (int) $this->status,
            'photo' => $this->photoUrl(),
            'photoFile' => $this->foto,
            // `last_login` wajib terisi di tabel lama (diisi saat akun dibuat), jadi akun yang belum
            // pernah login dikenali dari tidak adanya riwayat di `login_record`.
            'lastLogin' => $this->neverLoggedIn() ? null : $this->last_login?->toIso8601String(),
            'isSelf' => $request->user()?->getAuthIdentifier() === $this->id_user,
            'activitiesCount' => $this->whenCounted('activities'),
            'loginHistory' => $this->whenLoaded('loginRecords', fn (): array => $this->loginRecords
                ->map(static fn (LoginRecord $record): array => [
                    'id' => $record->id,
                    'ip' => $record->id_address,
                    'userAgent' => $record->user_agent,
                    'at' => self::parseLegacyDate($record->created_at),
                ])
                ->values()
                ->all()),
        ];
    }

    private function neverLoggedIn(): bool
    {
        if ($this->resource->relationLoaded('loginRecords')) {
            return $this->resource->getRelation('loginRecords')->isEmpty();
        }

        $count = $this->resource->getAttribute('login_count');

        return $count !== null && (int) $count === 0;
    }

    /** `login_record.created_at` bertipe varchar. */
    private static function parseLegacyDate(?string $value): ?string
    {
        if ($value === null || trim($value) === '') {
            return null;
        }

        try {
            return Carbon::parse($value)->toIso8601String();
        } catch (Throwable) {
            return null;
        }
    }
}
