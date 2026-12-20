import { Link, usePage } from '@inertiajs/react';
import { Mail, MapPin, Phone } from 'lucide-react';
import {
    XIcon,
    FacebookIcon,
    LinkedinIcon,
    PinterestIcon,
    WhatsappIcon,
} from 'react-share';

//internal imports
import ImageWithFallback from '@/Core/Frontend/components/ImageWithFallback';
import { buildCategoryProductsUrl } from '@/Core/Frontend/utils/productLinks';

/** Shape of the `configuration` prop shared by `HandleInertiaRequests::share()`, sourced from the `configuration()` helper. */
interface ConfigurationPayload {
    configuration: {
        name: string | null;
        description: string | null;
        logo: string | null;
        email: string | null;
        phone: string | null;
        address: string | null;
        copyright: string | null;
    };
    categories: {
        id: number;
        name: string;
        slug: string;
    }[];
    products: {
        id: number;
        name: string;
        slug: string;
        image: string | null;
    }[];
}

function SectionHeading({ children }: { children: React.ReactNode }) {
    return (
        <h3 className="mb-5 text-xs font-semibold tracking-[0.14em] text-white uppercase">
            {children}
            <span className="mt-2.5 block h-px w-9 bg-gradient-to-r from-primary to-transparent" />
        </h3>
    );
}

function FooterLink({
    href,
    children,
}: {
    href: string;
    children: React.ReactNode;
}) {
    return (
        <Link
            href={href}
            className="group flex items-start gap-2.5 text-sm text-gray-300 transition-colors hover:text-primary"
        >
            <span className="mt-2.5 h-px w-2 shrink-0 bg-gray-600 transition-all duration-300 group-hover:w-4 group-hover:bg-primary" />
            <span className="min-w-0">{children}</span>
        </Link>
    );
}

/**
 * Social profile links. Static — no settings source is wired to these yet,
 * so they live alongside the only component that renders them.
 */
const SOCIAL_LINKS = [
    { href: 'facebook.com', label: 'Facebook', Icon: FacebookIcon },
    { href: 'x.com', label: 'X', Icon: XIcon },
    { href: 'linkedin.com', label: 'LinkedIn', Icon: LinkedinIcon },
    { href: 'pinterest.com', label: 'Pinterest', Icon: PinterestIcon },
    { href: 'wa.me', label: 'WhatsApp', Icon: WhatsappIcon },
] as const;

export function Footer() {
    const { configuration } = usePage<{
        configuration?: ConfigurationPayload;
    }>().props;

    const site = configuration?.configuration;
    const categories = configuration?.categories ?? [];
    const products = configuration?.products ?? [];
    const storeName = site?.name ?? 'Store';
    // WhatsApp's click-to-chat link needs the number in international format, digits only.
    const whatsappNumber = (site?.phone ?? '').replace(/\D/g, '');

    return (
        <footer className="relative isolate overflow-hidden bg-gray-950 text-gray-300">
            {/* Gradient field — the themeable gray scale easing into the amber
                primary's darkest stop, so it tracks data-theme-primary. */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-gray-950 via-gray-900 to-primary-950"
            />
            {/* Brand glow, top-left. */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-40 -left-32 -z-10 h-[26rem] w-[26rem] rounded-full bg-primary/25 blur-[130px]"
            />
            {/* Deeper counter-glow, bottom-right. */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-40 -bottom-44 -z-10 h-[32rem] w-[32rem] rounded-full bg-primary-700/30 blur-[150px]"
            />
            {/* Hairline that separates the footer from the light page above. */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent"
            />

            <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 xl:px-10">
                {/* 12 tracks only from `lg`, split evenly between the three columns. */}
                <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-x-6 lg:py-16 xl:gap-x-8">
                    {/* Brand + store details */}
                    <div className="min-w-0 sm:col-span-2 lg:col-span-4">
                        {/* Logo plate — a gradient hairline frame around a white card, with a
                            soft primary halo behind it that brightens on hover. */}
                        <Link
                            href="/"
                            aria-label="Home"
                            className="group relative inline-flex rounded-2xl bg-gradient-to-br from-primary/70 via-white/30 to-primary-700/60 p-px shadow-xl shadow-black/40 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-primary/25 focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950 focus-visible:outline-none"
                        >
                            <span
                                aria-hidden="true"
                                className="pointer-events-none absolute -inset-3 -z-10 rounded-3xl bg-primary/20 opacity-60 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
                            />
                            <span className="flex items-center rounded-[15px] bg-white px-6 py-4 sm:px-7 sm:py-5">
                                <ImageWithFallback
                                    src={
                                        site?.logo
                                            ? `/storage/${site.logo}`
                                            : undefined
                                    }
                                    alt={storeName}
                                    className="h-12 w-auto max-w-60 object-contain sm:h-14 sm:max-w-72"
                                />
                            </span>
                        </Link>

                        {site?.description && (
                            <p className="mt-6 max-w-md text-sm leading-relaxed text-gray-300">
                                {site.description}
                            </p>
                        )}

                        <ul className="mt-6 space-y-3.5 text-sm">
                            {site?.address && (
                                <li className="flex items-start gap-3">
                                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                                    <span className="min-w-0 text-gray-300">
                                        {site.address}
                                    </span>
                                </li>
                            )}
                            {site?.email && (
                                <li className="flex items-start gap-3">
                                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                                    <a
                                        href={`mailto:${site.email}`}
                                        className="min-w-0 break-all text-gray-300 transition-colors hover:text-primary"
                                    >
                                        {site.email}
                                    </a>
                                </li>
                            )}
                            {site?.phone && (
                                <li className="flex items-start gap-3">
                                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                                    <a
                                        href={`tel:${site.phone.replace(/\s/g, '')}`}
                                        className="min-w-0 text-gray-300 transition-colors hover:text-primary"
                                    >
                                        {site.phone}
                                    </a>
                                </li>
                            )}
                        </ul>
                    </div>

                    {/* Featured categories */}
                    {categories.length > 0 && (
                        <div className="min-w-0 lg:col-span-4">
                            <SectionHeading>Categories</SectionHeading>
                            <ul className="space-y-3">
                                {categories.map((category) => (
                                    <li key={category.id}>
                                        <FooterLink
                                            href={buildCategoryProductsUrl({
                                                categorySlug: category.slug,
                                            })}
                                        >
                                            {category.name}
                                        </FooterLink>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Featured products */}
                    {products.length > 0 && (
                        <div className="min-w-0 sm:col-span-2 lg:col-span-4">
                            <SectionHeading>Featured Products</SectionHeading>
                            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                                {products.map((product) => (
                                    <li key={product.id}>
                                        <Link
                                            href={`/products/${product.slug}`}
                                            className="group flex items-center gap-2.5 rounded-lg border border-white/5 bg-white/3 p-1.5 transition-colors hover:border-primary/40 hover:bg-white/7"
                                        >
                                            <span className="h-11 w-11 shrink-0 overflow-hidden rounded-md bg-primary/10">
                                                <ImageWithFallback
                                                    src={
                                                        product.image ??
                                                        undefined
                                                    }
                                                    alt={product.name}
                                                />
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="line-clamp-2 text-xs leading-snug font-medium wrap-anywhere text-gray-200 transition-colors group-hover:text-white">
                                                    {product.name}
                                                </span>
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>

                            <Link
                                href="/products"
                                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-gray-300 uppercase transition-colors hover:text-primary"
                            >
                                View all products
                                <span aria-hidden="true">&rarr;</span>
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            {/* Bottom bar — a distinct full-bleed strip (edge to edge, independent of
                the max-width content column) so it reads as the footer's base, not
                just a trailing row inside it. */}
            <div className="relative border-t border-white/10 bg-black/20">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/15 to-transparent"
                />

                <div className="mx-auto flex max-w-screen-2xl flex-col items-center gap-5 px-4 py-6 sm:flex-row sm:justify-between sm:gap-6 sm:px-6 xl:px-10">
                    <div className="order-2 flex flex-col items-center gap-2 text-xs tracking-wide text-gray-500 sm:order-1 sm:flex-row sm:gap-4">
                        <p className="text-center sm:text-left">
                            {site?.copyright}
                        </p>
                    </div>

                    <div className="order-1 flex items-center gap-3 sm:order-2">
                        <span className="hidden text-[11px] font-semibold tracking-[0.18em] text-gray-300 uppercase sm:inline-block">
                            Follow us
                        </span>
                        <ul className="flex flex-wrap items-center justify-center gap-2.5">
                            {SOCIAL_LINKS.map((link) => (
                                <li key={link.label}>
                                    <a
                                        href={
                                            link.label === 'WhatsApp'
                                                ? `https://wa.me/${whatsappNumber}`
                                                : `https://${link.href}`
                                        }
                                        aria-label={link.label}
                                        rel="noreferrer"
                                        target="_blank"
                                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-primary/25 bg-primary/10 text-primary shadow-sm shadow-black/20 transition-all duration-200 hover:-translate-y-1 hover:border-primary hover:bg-primary hover:text-white hover:shadow-lg hover:shadow-primary/40 focus-visible:-translate-y-1 focus-visible:border-primary focus-visible:bg-primary focus-visible:text-white focus-visible:shadow-lg focus-visible:ring-2 focus-visible:shadow-primary/40 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950 focus-visible:outline-none sm:h-11 sm:w-11"
                                    >
                                        {/* iconFillColor + currentColor let the badge's own text color — this footer's primary theme, not each platform's brand color — drive the glyph. */}
                                        <link.Icon
                                            size={30}
                                            round
                                            bgStyle={{
                                                fill: 'transparent',
                                            }}
                                            iconFillColor="currentColor"
                                            className="h-5 w-5 sm:h-7 sm:w-7"
                                        />
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </footer>
    );
}
