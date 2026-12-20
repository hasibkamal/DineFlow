import { createInertiaApp } from '@inertiajs/react';
import type { ComponentType } from 'react';

import AdminLayout from '@/Core/Layouts/AdminLayout';
import AuthLayout from '@/Core/Layouts/AuthLayout';
import FrontendLayout from '@/Core/Layouts/FrontendLayout';
import { Toaster } from '@/Core/Shared/components/sonner';
import { TooltipProvider } from '@/Core/Shared/components/tooltip';
import { initializeTheme } from '@/Core/Shared/composables/useAppearance';

const appName = import.meta.env.VITE_APP_NAME ?? 'Website';

const pages = import.meta.glob<{ default: ComponentType<any> }>(
    './pages/**/*.tsx',
);

// Login/register/password-reset/2FA pages physically live in the
// Auth module but keep their original "auth/*" Inertia page
// names (see resolvePage below), so resolveLayout's prefix check keeps
// working unchanged.
const authPages = import.meta.glob<{ default: ComponentType<any> }>(
    './Modules/Auth/frontend/pages/**/*.tsx',
);

const modules = import.meta.glob<{ default: ComponentType<any> }>(
    './Modules/**/pages/**/*.tsx',
);

const resolveModulePath = (name: string): string => {
    const parts = name.split('/');

    if (parts.length < 3) {
        return `./Modules/${name}.tsx`;
    }

    const [module, section, ...page] = parts;

    // Normalize component path to match the filesystem:
    // Some modules might use lowercase 'admin' or original 'Admin'
    // The current filesystem shows lowercase 'admin' for Product module.
    const sectionLower = section.toLowerCase();

    // Check if the page part contains 'products' (from the error log)
    // The error was looking for Product/Admin/products/Index
    // But filesystem has resources/js/Modules/Product/admin/pages/products/Index.tsx
    return `./Modules/${module}/${sectionLower}/pages/${page.join('/')}.tsx`;
};

const resolvePage = async (name: string): Promise<ComponentType<any>> => {
    const modulePath = resolveModulePath(name);
    const authPagePath = `./Modules/Auth/frontend/pages/${name}.tsx`;
    const page =
        pages[`./pages/${name}.tsx`] ??
        authPages[authPagePath] ??
        modules[modulePath];

    if (!page) {
        console.error('Available pages:', Object.keys(pages));
        console.error('Available auth pages:', Object.keys(authPages));
        console.error('Available modules:', Object.keys(modules));

        throw new Error(
            `Inertia page "${name}" not found.\nExpected:\n- ./pages/${name}.tsx\n- ${modulePath}`,
        );
    }

    return (await page()).default;
};

const authLayoutPages = new Set([
    'auth/Login',
    'auth/Register',
    'auth/ForgotPassword',
    'auth/ResetPassword',
    'auth/ConfirmPassword',
    'auth/VerifyEmail',
]);

/** Full-screen pages that bring their own chrome, such as the staff ordering screen. */
const pagesWithoutLayout = new Set([
    'welcome',
    'CMS/Frontend/tables/Index',
    'CMS/Frontend/settings/Index',
    'Order/Frontend/orders/Index',
]);

const resolveLayout = (name: string) => {
    if (pagesWithoutLayout.has(name)) {
        return null;
    }

    if (authLayoutPages.has(name)) {
        return AuthLayout;
    }

    if (name.startsWith('auth/')) {
        return FrontendLayout;
    }

    // Storefront (frontend) module pages, e.g. "CMS/Frontend/home/Index".
    if (name.includes('/Frontend/')) {
        return FrontendLayout;
    }

    return AdminLayout;
};

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),

    resolve: resolvePage,

    layout: resolveLayout,

    strictMode: true,

    withApp: (app) => (
        <TooltipProvider delayDuration={0}>
            {app}
            <Toaster />
        </TooltipProvider>
    ),

    progress: {
        color: '#4B5563',
    },
});

initializeTheme();
