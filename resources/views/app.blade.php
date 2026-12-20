<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" data-theme-light="slate" data-theme-primary="navy" data-card-skin="bordered">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        {{-- Inline style to set the HTML background color based on our theme in app.css --}}
        <style>
            html {
                background-color: oklch(1 0 0);
            }
        </style>

        <link rel="icon" href="/favicon.ico" sizes="any">
        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">

        @fonts

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx'])
        <x-inertia::head>
            <title>{{ config('app.name', 'Website') }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased" data-layout="main-layout">
     
        <script>
            (function() {
                if (window.matchMedia('(min-width: 1280px)').matches) {
                    document.body.classList.add('is-sidebar-open');
                }
            })();
        </script>

        <x-inertia::app />
    </body>
</html>
