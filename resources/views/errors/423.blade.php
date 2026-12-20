<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ __('Account Suspended') }} - {{ config('app.name', 'Website') }}</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        primary: {
                            50: '#eef3fc',
                            100: '#d9e4f8',
                            200: '#b6cbf1',
                            300: '#84a7e6',
                            400: '#3a6fd0',
                            500: '#0245ae',
                            600: '#01328a',
                            700: '#002a79',
                            800: '#00215f',
                            900: '#001a4b',
                            950: '#000f2e',
                        },
                    }
                }
            }
        }
    </script>
</head>
<body class="antialiased bg-gray-50 text-gray-900 font-sans">
    <div class="relative min-h-screen flex flex-col justify-center items-center px-6 py-12 lg:px-8 overflow-hidden">
        <!-- Background decorative elements -->
        <div class="absolute -top-24 -left-24 w-96 h-96 bg-primary-100 rounded-full blur-3xl opacity-50"></div>
        <div class="absolute -bottom-24 -right-24 w-96 h-96 bg-primary-200 rounded-full blur-3xl opacity-50"></div>

        <div class="relative z-10 w-full max-w-md text-center">
            <div class="mb-8 flex justify-center">
                <div class="p-4 bg-white rounded-2xl shadow-xl shadow-primary-100/50 border border-primary-50">
                    <svg class="h-12 w-12 text-red-600" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                    </svg>
                </div>
            </div>

            <div class="relative z-10">
                <h2 class="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl mb-4">
                    {{ __('Account Suspended') }}
                </h2>
                <p class="text-lg leading-7 text-gray-600 mb-10">
                    {{ (isset($exception) && $exception->getMessage() && !str_contains($exception->getMessage(), 'App\\Modules')) ? __($exception->getMessage()) : __('Your account has been suspended. Please contact support.') }}
                </p>

                <div class="flex flex-col sm:flex-row gap-4 justify-center">
                    <a href="{{ route('cms.index') }}" class="inline-flex items-center justify-center rounded-xl bg-primary-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-primary-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 transition-all duration-200">
                        Back to Home
                    </a>
                </div>
            </div>
        </div>

        <footer class="absolute bottom-8 text-sm text-gray-400">
            &copy; {{ date('Y') }} {{ config('app.name', 'Website') }}. All rights reserved.
        </footer>
    </div>
</body>
</html>
