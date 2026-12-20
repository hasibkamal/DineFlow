import FeatureCategory from '@/Core/Frontend/components/FeatureCategory';
import type { Category } from '@/Core/Frontend/types';

import CategorySidebar from '@/Modules/CMS/frontend/components/home/CategorySidebar';
import FeaturedProducts from '@/Modules/CMS/frontend/components/home/FeaturedProducts';
import HighlightedCategoryProducts from '@/Modules/CMS/frontend/components/home/HighlightedCategoryProducts';
import HomeQuotation from '@/Modules/CMS/frontend/components/home/HomeQuotation';
import MobileServiceShortcuts from '@/Modules/CMS/frontend/components/home/MobileServiceShortcuts';
import ServiceAdd from '@/Modules/CMS/frontend/components/home/ServiceAdd';
import StickySidebar from '@/Modules/CMS/frontend/components/home/StickySidebar';
import YouMayLike from '@/Modules/CMS/frontend/components/home/YouMayLike';
import type { HomeProduct } from '@/Modules/CMS/frontend/types/home/home';

interface HomePageProps {
    categories?: Category[];
    featuredProducts?: HomeProduct[];
}

const HomePage = ({ categories, featuredProducts }: HomePageProps) => {
    return (
        <div className="min-h-screen bg-background">
            <StickySidebar />

            {/* ── Hero Header: 3-column layout ── */}
            <div className="bg-background">
                <div className="mx-auto max-w-screen-2xl px-3 py-5 sm:px-10">
                    <div className="flex w-full overflow-hidden rounded-xl">
                        {/* LEFT – Category Sidebar */}
                        <div className="hidden w-55 shrink-0 flex-col bg-white md:flex xl:w-57.5">
                            <CategorySidebar
                                categories={categories ?? []}
                                categoryError={null}
                            />
                        </div>

                        {/* CENTER */}
                        <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-white">
                            <div className="md:hidden">
                                <MobileServiceShortcuts />
                            </div>
                        </div>

                        {/* RIGHT – You May Like */}
                        <div className="hidden w-55 shrink-0 flex-col bg-white lg:flex xl:w-57.5">
                            <YouMayLike products={featuredProducts} />
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Featured Products ── */}
            <FeaturedProducts products={featuredProducts} />

            {/* ── Quotation Banner ── */}
            <HomeQuotation />

            {/* ── Service Add Banner ── */}
            <ServiceAdd />

            {/* ── Highlighted Category Products ── */}
            <HighlightedCategoryProducts categories={categories} />

            {/* ── Feature Categories ── */}
            <div className="border-y border-border/50 bg-muted/50 py-10 lg:pb-20">
                <div className="mx-auto max-w-screen-2xl px-3 sm:px-10">
                    <div className="mb-10 flex justify-center">
                        <div className="w-full text-center lg:w-2/5">
                            <h2 className="mb-2 text-xl font-semibold text-foreground lg:text-2xl">
                                Featured Categories
                            </h2>
                            <p className="text-base leading-6 text-muted-foreground">
                                Choose your necessary products from this feature
                                categories.
                            </p>
                        </div>
                    </div>
                    <FeatureCategory categories={categories} />
                </div>
            </div>
        </div>
    );
};

export default HomePage;
