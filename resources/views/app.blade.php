<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
    <meta name="theme-color" content="#0b2614">
    <meta name="format-detection" content="telephone=no">
    <link rel="icon" href="/favicon.ico" sizes="48x48">
    <link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png">
    <link rel="manifest" href="/site.webmanifest">
    @php($seo = $page['props']['seo'] ?? null)
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/Pages/{$page['component']}.tsx"])
    @inertiaHead
    @if (empty($__inertiaSsrResponse))
        {{-- Fallback tags when the SSR server is not running, so crawlers still get a title and description. --}}
        <title>{{ $seo['title'] ?? config('app.name') }}</title>
        @if (! empty($seo['description']))<meta name="description" content="{{ $seo['description'] }}">@endif
        @if (! empty($seo['canonical']))<link rel="canonical" href="{{ $seo['canonical'] }}">@endif
        @if (! empty($seo['noindex']))<meta name="robots" content="noindex, nofollow">@endif
    @endif
</head>
<body class="antialiased">
    @inertia
</body>
</html>
