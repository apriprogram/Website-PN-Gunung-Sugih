<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Support\ContentHtml;
use Tests\TestCase;

final class ContentHtmlSippUrlTest extends TestCase
{
    public function test_alamat_www_sipp_diarahkan_ke_host_sipp_yang_benar(): void
    {
        $this->assertSame(
            'https://sipp.pn-gunungsugih.go.id/list_perkara',
            ContentHtml::rewriteUrl('http://www.sipp.pn-gunungsugih.go.id/list_perkara'),
        );
    }

    public function test_alamat_sipp_yang_benar_tidak_diubah(): void
    {
        $this->assertSame(
            'https://sipp.pn-gunungsugih.go.id/list_jadwal_sidang',
            ContentHtml::rewriteUrl('https://sipp.pn-gunungsugih.go.id/list_jadwal_sidang'),
        );
    }
}
