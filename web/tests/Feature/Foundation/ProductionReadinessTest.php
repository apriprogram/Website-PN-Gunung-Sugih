<?php

declare(strict_types=1);

namespace Tests\Feature\Foundation;

use App\Providers\AppServiceProvider;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

/** Konfigurasi produksi (hosting cPanel di belakang Cloudflare) tanpa mengubah perilaku lokal. */
class ProductionReadinessTest extends TestCase
{
    private const CLOUDFLARE_IP = '173.245.48.10';

    public function test_no_proxy_is_trusted_when_trusted_proxies_is_empty(): void
    {
        $this->assertNull($this->configWithEnv('trustedproxy.php', ['TRUSTED_PROXIES' => null])['proxies']);
        $this->assertNull($this->configWithEnv('trustedproxy.php', ['TRUSTED_PROXIES' => ''])['proxies']);
    }

    public function test_cloudflare_keyword_expands_to_cloudflare_ranges(): void
    {
        $proxies = $this->configWithEnv('trustedproxy.php', ['TRUSTED_PROXIES' => 'cloudflare, 127.0.0.1'])['proxies'];

        $this->assertIsArray($proxies);
        $this->assertContains('173.245.48.0/20', $proxies);
        $this->assertContains('2606:4700::/32', $proxies);
        $this->assertContains('127.0.0.1', $proxies);
        $this->assertSame('*', $this->configWithEnv('trustedproxy.php', ['TRUSTED_PROXIES' => '*'])['proxies']);
    }

    public function test_request_through_cloudflare_uses_visitor_ip_and_https(): void
    {
        $this->trustCloudflare();

        $this->withServerVariables(['REMOTE_ADDR' => self::CLOUDFLARE_IP])
            ->withHeaders([
                'X-Forwarded-For' => '203.0.113.7',
                'X-Forwarded-Proto' => 'https',
                'X-Forwarded-Host' => 'situs-lain.example',
            ])
            ->getJson('/_uji-proxy')
            ->assertOk()
            ->assertJson([
                'ip' => '203.0.113.7',
                'secure' => true,
                'host' => parse_url((string) config('app.url'), PHP_URL_HOST),
            ]);
    }

    public function test_forwarded_headers_from_untrusted_source_are_ignored(): void
    {
        $this->trustCloudflare();

        $this->withServerVariables(['REMOTE_ADDR' => '198.51.100.20'])
            ->withHeaders(['X-Forwarded-For' => '203.0.113.7', 'X-Forwarded-Proto' => 'https'])
            ->getJson('/_uji-proxy')
            ->assertOk()
            ->assertJson(['ip' => '198.51.100.20', 'secure' => false]);
    }

    public function test_production_with_https_app_url_forces_https_and_allows_lazy_loading(): void
    {
        $this->bootProvider('production', 'https://pn-gunungsugih.go.id');

        $this->assertStringStartsWith('https://', url('/berita'));
        $this->assertFalse(Model::preventsLazyLoading());
    }

    public function test_https_is_not_forced_outside_production_or_without_https_app_url(): void
    {
        $this->bootProvider('production', 'http://pn-gunungsugih.go.id');
        $this->assertStringStartsWith('http://', url('/berita'));

        $this->bootProvider('local', 'https://pn-gunungsugih.go.id');
        $this->assertStringStartsWith('http://', url('/berita'));
        $this->assertTrue(Model::preventsLazyLoading());
    }

    public function test_session_cookie_is_secure_by_default_only_for_https_app_url(): void
    {
        $this->assertTrue($this->configWithEnv('session.php', ['SESSION_SECURE_COOKIE' => null, 'APP_URL' => 'https://pn-gunungsugih.go.id'])['secure']);
        $this->assertFalse($this->configWithEnv('session.php', ['SESSION_SECURE_COOKIE' => null, 'APP_URL' => 'http://localhost:8000'])['secure']);
        $this->assertFalse($this->configWithEnv('session.php', ['SESSION_SECURE_COOKIE' => 'false', 'APP_URL' => 'https://pn-gunungsugih.go.id'])['secure']);
        $this->assertTrue($this->configWithEnv('session.php', ['SESSION_SECURE_COOKIE' => 'true', 'APP_URL' => 'http://localhost:8000'])['secure']);
    }

    public function test_cache_and_session_default_to_file_because_legacy_database_has_no_tables_for_them(): void
    {
        $this->assertSame('file', $this->configWithEnv('cache.php', ['CACHE_STORE' => null])['default']);
        $this->assertSame('file', $this->configWithEnv('session.php', ['SESSION_DRIVER' => null])['driver']);
    }

    private function trustCloudflare(): void
    {
        config(['trustedproxy.proxies' => $this->configWithEnv('trustedproxy.php', ['TRUSTED_PROXIES' => 'cloudflare'])['proxies']]);

        Route::get('/_uji-proxy', fn (Request $request) => [
            'ip' => $request->ip(),
            'secure' => $request->isSecure(),
            'host' => $request->getHost(),
        ]);
    }

    private function bootProvider(string $environment, string $appUrl): void
    {
        $this->app['env'] = $environment;
        config(['app.url' => $appUrl]);
        $this->app['url']->forceScheme(null);

        (new AppServiceProvider($this->app))->boot();
    }

    /**
     * Muat file config dengan nilai env tertentu (null = tidak diisi), lalu kembalikan env semula.
     *
     * @param  array<string, string|null>  $env
     * @return array<string, mixed>
     */
    private function configWithEnv(string $file, array $env): array
    {
        $original = [];
        foreach ($env as $key => $value) {
            $original[$key] = [$_SERVER[$key] ?? null, $_ENV[$key] ?? null, getenv($key)];
            $this->setEnv($key, $value, $value, $value);
        }

        try {
            return require config_path($file);
        } finally {
            foreach ($original as $key => [$server, $envValue, $putenv]) {
                $this->setEnv($key, $server, $envValue, $putenv === false ? null : $putenv);
            }
        }
    }

    private function setEnv(string $key, ?string $server, ?string $env, ?string $putenv): void
    {
        if ($server === null) {
            unset($_SERVER[$key]);
        } else {
            $_SERVER[$key] = $server;
        }

        if ($env === null) {
            unset($_ENV[$key]);
        } else {
            $_ENV[$key] = $env;
        }

        putenv($putenv === null ? $key : "{$key}={$putenv}");
    }
}
