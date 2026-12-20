import { Link } from '@inertiajs/react';
import { AlignJustify, ChevronRightIcon, ChevronLeftIcon } from 'lucide-react';
import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import type { Category } from '@/Core/Frontend/types';
import { buildCategoryProductsUrl } from '@/Core/Frontend/utils/productLinks';
import type { HomeProduct } from '@/Modules/CMS/frontend/types/home/home';

type CategoryWithProducts = Category & { products?: HomeProduct[] };

interface CategorySidebarProps {
    categories: Category[];
    categoryError?: string | null;
}

const SLIDER_SIZE = 3;

const getInitialShow = () => {
    if (typeof window === 'undefined') {
        return 13;
    }

    if (window.innerWidth >= 1536) {
        return 17;
    }

    if (window.innerWidth >= 1280) {
        return 15;
    }

    if (window.innerWidth >= 1024) {
        return 12;
    }

    if (window.innerWidth >= 900) {
        return 11;
    }

    return 9;
};

const CategorySidebar = ({
    categories,
    categoryError,
}: CategorySidebarProps) => {
    // Seed with the same SSR-safe value the server renders (window is
    // undefined there); the real viewport-based value is applied after
    // mount below, avoiding a hydration mismatch on the item count.
    const [initialShow, setInitialShow] = useState(13);
    const [expandedPanel, setExpandedPanel] = useState(false);
    const [expandedPanelStyle, setExpandedPanelStyle] = useState({
        top: 0,
        left: 0,
        width: 0,
        maxHeight: 0,
    });
    const [hoveredCat, setHoveredCat] = useState<CategoryWithProducts | null>(
        null,
    );
    const [flyoutStyle, setFlyoutStyle] = useState({
        top: 0,
        left: 0,
        maxHeight: 0,
        minHeight: 0,
    });
    const [sliderPage, setSliderPage] = useState(0);
    const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const sidebarRef = useRef<HTMLDivElement>(null);
    const expandedPanelRef = useRef<HTMLDivElement>(null);
    const flyoutRef = useRef<HTMLDivElement>(null);
    const hoveredElRef = useRef<HTMLElement | null>(null);
    const hoveredFromExtraPanelRef = useRef(false);

    const cancelClose = useCallback(() => {
        if (closeTimer.current) {
            clearTimeout(closeTimer.current);
        }
    }, []);

    const scheduleClose = useCallback(() => {
        closeTimer.current = setTimeout(() => {
            hoveredElRef.current = null;
            setHoveredCat(null);
        }, 150);
    }, []);

    useEffect(
        () => () => {
            if (closeTimer.current) {
                clearTimeout(closeTimer.current);
            }
        },
        [],
    );

    useEffect(() => {
        const onResize = () => setInitialShow(getInitialShow());
        // Correct the SSR-safe default to the real viewport now that we're
        // mounted on the client — this runs after hydration, so it's a
        // normal post-mount update rather than a hydration mismatch.
        onResize();
        window.addEventListener('resize', onResize);

        return () => window.removeEventListener('resize', onResize);
    }, []);

    useEffect(() => {
        if (!expandedPanel) {
            return;
        }

        const onClickOutside = (e: MouseEvent) => {
            const target = e.target as Node;
            const isInside =
                sidebarRef.current?.contains(target) ||
                expandedPanelRef.current?.contains(target) ||
                flyoutRef.current?.contains(target);

            if (!isInside) {
                setExpandedPanel(false);
                hoveredElRef.current = null;
                setHoveredCat(null);
            }
        };

        document.addEventListener('mousedown', onClickOutside);

        return () => document.removeEventListener('mousedown', onClickOutside);
    }, [expandedPanel]);

    const computeFlyoutPosition = useCallback(
        (el: HTMLElement, fromExtraPanel: boolean) => {
            const itemRect = el.getBoundingClientRect();
            const containerEl = fromExtraPanel
                ? expandedPanelRef.current
                : sidebarRef.current;
            const containerRect = containerEl?.getBoundingClientRect();
            const containerTop = containerRect?.top ?? itemRect.top;
            const maxHeight = window.innerHeight - containerTop - 8;
            // Anchor the flyout to the container's top and make it at least as tall as
            // the category column. Otherwise a short panel (few products) for an
            // item low in the list leaves a vertical dead zone — moving the cursor
            // right from the item lands below the panel and it closes before reaching.
            const minHeight = Math.min(containerRect?.height ?? 0, maxHeight);
            setFlyoutStyle({
                top: containerTop,
                left: itemRect.right,
                maxHeight,
                minHeight,
            });
        },
        [],
    );

    const computeExpandedPanelPosition = useCallback(() => {
        const rect = sidebarRef.current?.getBoundingClientRect();

        if (rect) {
            setExpandedPanelStyle({
                top: rect.top,
                left: rect.right,
                width: rect.width,
                maxHeight: window.innerHeight - rect.top - 8,
            });
        }
    }, []);

    // Reposition open menus on scroll instead of closing them, so they keep
    // tracking their trigger item as the page scrolls rather than vanishing.
    useEffect(() => {
        const onScroll = () => {
            if (hoveredElRef.current) {
                computeFlyoutPosition(
                    hoveredElRef.current,
                    hoveredFromExtraPanelRef.current,
                );
            }

            if (expandedPanel) {
                computeExpandedPanelPosition();
            }
        };

        window.addEventListener('scroll', onScroll, { passive: true });

        return () => window.removeEventListener('scroll', onScroll);
    }, [computeFlyoutPosition, computeExpandedPanelPosition, expandedPanel]);

    const handleCatEnter = useCallback(
        (
            cat: CategoryWithProducts,
            el: HTMLElement,
            fromExtraPanel = false,
        ) => {
            cancelClose();

            if (hoveredCat?.id === cat.id) {
                return;
            }

            hoveredElRef.current = el;
            hoveredFromExtraPanelRef.current = fromExtraPanel;
            computeFlyoutPosition(el, fromExtraPanel);
            setHoveredCat(cat);
            setSliderPage(0);
        },
        [cancelClose, hoveredCat, computeFlyoutPosition],
    );

    const handleToggleExpandedPanel = () => {
        if (expandedPanel) {
            setExpandedPanel(false);
            hoveredElRef.current = null;
            setHoveredCat(null);
        } else {
            computeExpandedPanelPosition();
            setExpandedPanel(true);
        }
    };

    const catName = (cat: Category) =>
        String(cat.name ?? '') || String(cat.name);

    const hotKeywords =
        ((hoveredCat as Record<string, unknown>)?.hotKeywords as string[]) ??
        [];
    const products = hoveredCat?.products ?? [];
    const totalPages = Math.max(1, Math.ceil(products.length / SLIDER_SIZE));
    const visibleProducts = products.slice(
        sliderPage * SLIDER_SIZE,
        (sliderPage + 1) * SLIDER_SIZE,
    );

    const renderCategoryItem = (cat: Category, fromExtraPanel = false) => {
        const name = catName(cat);
        const hasProducts =
            ((cat as CategoryWithProducts).products?.length ?? 0) > 0;

        return (
            <li key={cat.id}>
                <div
                    onMouseEnter={(e) =>
                        hasProducts
                            ? handleCatEnter(
                                  cat,
                                  e.currentTarget,
                                  fromExtraPanel,
                              )
                            : cancelClose()
                    }
                    className={`flex cursor-pointer items-center justify-between px-4 py-1.5 text-[12.5px] leading-snug transition-colors ${
                        hoveredCat?.id === cat.id
                            ? 'bg-gray-50 text-primary'
                            : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'
                    }`}
                >
                    <Link
                        href={buildCategoryProductsUrl({
                            categorySlug: cat.slug,
                        })}
                        className="flex-1 truncate"
                    >
                        {name}
                    </Link>
                    {hasProducts && (
                        <ChevronRightIcon className="ml-1 h-3 w-3 shrink-0 text-gray-400" />
                    )}
                </div>
            </li>
        );
    };

    const flyout = hoveredCat ? (
        <div
            ref={flyoutRef}
            style={{
                position: 'fixed',
                top: flyoutStyle.top,
                left: flyoutStyle.left,
                maxHeight: flyoutStyle.maxHeight,
                minHeight: flyoutStyle.minHeight,
                // Below the sticky Header's z-40 so the header stays on top
                // whenever the flyout scrolls up underneath it.
                zIndex: 30,
            }}
            className="flex w-150 flex-col overflow-y-auto rounded-r-sm border border-gray-200 bg-white shadow-xl [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-200 hover:[&::-webkit-scrollbar-thumb]:bg-gray-300"
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
        >
            {/* Category heading */}
            <div className="shrink-0 px-5 pt-4 pb-2">
                <h3 className="mb-3 text-[13px] font-bold text-gray-900">
                    {catName(hoveredCat)}
                </h3>
            </div>

            {/* Bottom block — pinned to the bottom of the panel via mt-auto */}
            <div className="mt-auto shrink-0">
                {/* Product slider */}
                {products.length > 0 && (
                    <>
                        <div className="mx-5 border-t border-gray-100" />
                        <div className="px-3 pt-3 pb-2">
                            <div className="flex items-center gap-1">
                                <button
                                    onClick={() =>
                                        setSliderPage((p) => Math.max(0, p - 1))
                                    }
                                    disabled={sliderPage === 0}
                                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-gray-200 text-gray-400 transition-colors hover:text-gray-600 disabled:opacity-30"
                                    aria-label="Previous"
                                >
                                    <ChevronLeftIcon className="h-3.5 w-3.5" />
                                </button>

                                <div className="grid min-w-0 flex-1 grid-cols-3 gap-3">
                                    {visibleProducts.map((product) => (
                                        <Link
                                            key={product.id}
                                            href={`/products/${product.slug}`}
                                            title={String(product.title ?? '')}
                                            className="group/card flex min-w-0 flex-col items-center text-center"
                                        >
                                            <div className="mb-1.5 flex h-14 w-14 items-center justify-center">
                                                <img
                                                    src={product.image}
                                                    alt={product.title}
                                                    className="max-h-full max-w-full object-contain"
                                                    onError={(e) => {
                                                        (
                                                            e.currentTarget as HTMLImageElement
                                                        ).src =
                                                            '/placeholder.png';
                                                    }}
                                                />
                                            </div>
                                            <p className="line-clamp-2 w-full text-[11px] leading-snug wrap-anywhere text-gray-600 group-hover/card:text-primary">
                                                {String(product.title ?? '')}
                                            </p>
                                        </Link>
                                    ))}
                                </div>

                                <button
                                    onClick={() =>
                                        setSliderPage((p) =>
                                            Math.min(totalPages - 1, p + 1),
                                        )
                                    }
                                    disabled={sliderPage >= totalPages - 1}
                                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-gray-200 text-gray-400 transition-colors hover:text-gray-600 disabled:opacity-30"
                                    aria-label="Next"
                                >
                                    <ChevronRightIcon className="h-3.5 w-3.5" />
                                </button>
                            </div>

                            {totalPages > 1 && (
                                <div className="mt-2.5 flex justify-center gap-1.5">
                                    {Array.from({ length: totalPages }).map(
                                        (_, i) => (
                                            <button
                                                key={i}
                                                onClick={() => setSliderPage(i)}
                                                className={`rounded-full transition-all ${
                                                    i === sliderPage
                                                        ? 'h-1.5 w-3.5 bg-primary'
                                                        : 'h-1.5 w-1.5 bg-gray-300 hover:bg-gray-400'
                                                }`}
                                                aria-label={`Page ${i + 1}`}
                                            />
                                        ),
                                    )}
                                </div>
                            )}
                        </div>
                    </>
                )}

                {/* Hot keywords */}
                {hotKeywords.length > 0 && (
                    <>
                        <div className="border-t border-gray-100" />
                        <div className="px-5 py-2.5 text-[11.5px] leading-snug text-gray-500">
                            <span className="font-semibold text-gray-700">
                                Hot Products :{' '}
                            </span>
                            {hotKeywords.map((kw, i) => (
                                <span key={kw}>
                                    <Link
                                        href={`/search?title=${encodeURIComponent(kw)}`}
                                        className="hover:text-primary hover:underline"
                                    >
                                        {kw}
                                    </Link>
                                    {i < hotKeywords.length - 1 && (
                                        <span className="mx-1.5 text-gray-300">
                                            ·
                                        </span>
                                    )}
                                </span>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    ) : null;

    const extraPanel =
        expandedPanel && categories.length > initialShow
            ? createPortal(
                  <div
                      ref={expandedPanelRef}
                      style={{
                          position: 'fixed',
                          top: expandedPanelStyle.top,
                          left: expandedPanelStyle.left,
                          width: expandedPanelStyle.width,
                          maxHeight: expandedPanelStyle.maxHeight,
                          // Below the flyout and the sticky Header's z-40.
                          zIndex: 29,
                      }}
                      className="overflow-y-auto border border-l-0 border-gray-200 bg-white shadow-xl [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-200 hover:[&::-webkit-scrollbar-thumb]:bg-gray-300"
                      onMouseEnter={cancelClose}
                      onMouseLeave={scheduleClose}
                  >
                      <ul>
                          {categories
                              .slice(initialShow)
                              .map((cat) => renderCategoryItem(cat, true))}
                      </ul>
                  </div>,
                  document.body,
              )
            : null;

    return (
        <div
            ref={sidebarRef}
            className="flex h-full flex-col px-1.5"
            onMouseLeave={scheduleClose}
        >
            <div className="flex items-center gap-2 border-b border-gray-100 px-4 py-4">
                <AlignJustify className="h-3.75 w-3.75 shrink-0 text-gray-800" />
                <span className="text-[14px] leading-tight font-bold text-gray-900">
                    Categories
                </span>
            </div>

            {categoryError ? (
                <p className="px-4 py-2 text-xs text-red-500">
                    {categoryError}
                </p>
            ) : (
                <>
                    <ul className="flex-1">
                        {categories
                            .slice(0, initialShow)
                            .map((cat) => renderCategoryItem(cat, false))}
                    </ul>

                    {categories.length > initialShow && (
                        <button
                            onClick={handleToggleExpandedPanel}
                            className="px-4 py-3.5 text-left text-[12.5px] font-medium text-primary hover:underline"
                        >
                            {expandedPanel
                                ? 'Less Categories'
                                : 'More Categories >'}
                        </button>
                    )}
                </>
            )}

            {flyout && createPortal(flyout, document.body)}
            {extraPanel}
        </div>
    );
};

export default CategorySidebar;
