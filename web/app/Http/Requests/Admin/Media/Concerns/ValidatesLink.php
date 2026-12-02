<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin\Media\Concerns;

/**
 * Tautan yang diketik admin (tombol slide, tautan foto galeri). Yang diterima:
 * http(s)://…, path situs ini yang diawali "/", placeholder lama "{url}/…", atau "#".
 * Domain tanpa skema (mis. "ecourt.mahkamahagung.go.id") otomatis diberi awalan https://.
 */
trait ValidatesLink
{
    private const LINK_PATTERN = '#^(\{url\}/|https?://[^\s/$.?\#][^\s]*$|/(?!/)|\#)#i';

    /** Domain tanpa skema: "nama.domain" di awal, opsional diikuti path/query. */
    private const BARE_DOMAIN = '#^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)+([/?\#:].*)?$#i';

    protected function normalizeLink(mixed $value): mixed
    {
        if (! is_string($value)) {
            return $value;
        }

        $link = trim($value);
        if ($link !== '' && preg_match(self::BARE_DOMAIN, $link) === 1) {
            return 'https://'.$link;
        }

        return $link;
    }

    /** @return list<string> */
    protected function linkRules(): array
    {
        return ['regex:'.self::LINK_PATTERN];
    }

    protected function linkMessage(): string
    {
        return ':attribute harus diawali https://, http://, "/" untuk halaman situs ini, atau "#". Contoh: https://ecourt.mahkamahagung.go.id atau /halaman/12.';
    }
}
