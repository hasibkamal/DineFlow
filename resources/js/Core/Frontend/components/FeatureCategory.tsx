import React from 'react';
import CategoryNavigateButton from '@/Core/Frontend/components/CategoryNavigateButton';
import type { Category } from '@/Core/Frontend/types';

interface FeatureCategoryProps {
    categories?: Category[];
}

const FeatureCategory: React.FC<FeatureCategoryProps> = ({
    categories = [],
}) => {
    return (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-5">
            {categories
                .filter(
                    (category) =>
                        category.children && category.children.length > 0,
                )
                .slice(0, 10)
                .map((category, i) => {
                    return (
                        <li className="group" key={i + 1}>
                            <div className="flex h-full w-full transform cursor-pointer items-center justify-start rounded-2xl border border-border bg-card px-10 py-8 transition duration-200 ease-linear group-hover:border-primary/40 group-hover:shadow-md md:p-4">
                                <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-0">
                                    <div className="flex h-8.75 w-8.75 shrink-0 items-center justify-center">
                                        <img
                                            src={
                                                category.image ||
                                                '/placeholder.png'
                                            }
                                            alt={category.name}
                                            width={35}
                                            height={35}
                                            className="h-8.75 w-8.75 object-contain"
                                            onError={(e) => {
                                                const image =
                                                    e.currentTarget as HTMLImageElement;

                                                if (
                                                    !image.src.endsWith(
                                                        '/placeholder.png',
                                                    )
                                                ) {
                                                    image.src =
                                                        '/placeholder.png';
                                                }
                                            }}
                                        />
                                    </div>

                                    <CategoryNavigateButton
                                        category={{
                                            ...category,
                                            name: category.name,
                                            description: category.description,
                                        }}
                                    />
                                </div>
                            </div>
                        </li>
                    );
                })}
        </ul>
    );
};

export default FeatureCategory;
