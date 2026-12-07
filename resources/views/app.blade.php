<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <title>{{ config('app.name') }}</title>

        {{-- Pick the theme before the page paints, so dark mode does not flash white first. --}}
        <script>
            {
                const theme = localStorage.getItem('theme')
                    ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
                document.documentElement.classList.toggle('dark', theme === 'dark');
            }
        </script>

        @fonts
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.jsx'])
    </head>
    <body class="bg-paper text-ink antialiased">
        {{-- React mounts here (resources/js/app.jsx). --}}
        <div id="app"></div>
    </body>
</html>
