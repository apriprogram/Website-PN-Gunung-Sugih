<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
        <meta name="theme-color" content="#120100">
        <link rel="icon" type="image/png" href="{{ asset('favicon.png') }}">
        @php($seo = $page['props']['seo'] ?? null)
        @if (is_array($seo))
            {{-- SEO dirender di server (crawler & pratinjau WhatsApp/Facebook tanpa JavaScript); atribut inertia="…" = head-key di SiteLayout. --}}
            <title inertia>{{ $seo['title'] }}</title>
            <meta inertia="description" name="description" content="{{ $seo['description'] }}">
            <link inertia="canonical" rel="canonical" href="{{ $seo['url'] }}">
            <meta inertia="og:site_name" property="og:site_name" content="{{ $seo['siteName'] }}">
            <meta inertia="og:locale" property="og:locale" content="id_ID">
            <meta inertia="og:type" property="og:type" content="{{ $seo['type'] }}">
            <meta inertia="og:title" property="og:title" content="{{ $seo['title'] }}">
            <meta inertia="og:description" property="og:description" content="{{ $seo['description'] }}">
            <meta inertia="og:url" property="og:url" content="{{ $seo['url'] }}">
            <meta inertia="og:image" property="og:image" content="{{ $seo['image'] }}">
            <meta inertia="twitter:card" name="twitter:card" content="summary_large_image">
            <meta inertia="twitter:title" name="twitter:title" content="{{ $seo['title'] }}">
            <meta inertia="twitter:description" name="twitter:description" content="{{ $seo['description'] }}">
            <meta inertia="twitter:image" name="twitter:image" content="{{ $seo['image'] }}">
            @if ($seo['publishedTime'])
                <meta inertia="article:published_time" property="article:published_time" content="{{ $seo['publishedTime'] }}">
            @endif
            @if ($seo['modifiedTime'])
                <meta inertia="article:modified_time" property="article:modified_time" content="{{ $seo['modifiedTime'] }}">
            @endif
            @if ($json = \App\Support\Seo::jsonLdScript($seo['jsonLd']))
                <script type="application/ld+json">{!! $json !!}</script>
            @endif
        @else
            <title inertia>{{ config('pngs.name') }}</title>
        @endif
        @routes(str_starts_with($page['component'], 'admin/') && auth()->check() ? 'admin' : 'site')
        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        @inertiaHead
    </head>
    <body>
        @inertia
    </body>
</html>
