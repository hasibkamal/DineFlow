import { Search, SlidersHorizontal } from 'lucide-react';

import { Input } from '@/Core/Frontend/components/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Core/Frontend/components/select';
import type {
    ProductCategory,
    ProductFilters,
} from '@/Modules/Product/frontend/types/products/product';

interface ProductListFiltersProps {
    filters: ProductFilters;
    categories: ProductCategory[];
    activeFilterCount: number;
    onSearch: (search: string) => void;
    onFilterChange: (key: 'category', value: string) => void;
    onClear: () => void;
}

/** Radix `SelectItem` values must be non-empty, so "All …" uses a sentinel. */
const ALL_VALUE = 'all';

const labelClassName =
    'mb-1.5 block text-[11px] font-semibold tracking-wider text-muted-foreground uppercase';

const FilterSelect = ({
    label,
    allLabel,
    value,
    options,
    onChange,
}: {
    label: string;
    allLabel: string;
    value: string | null | undefined;
    options: { id: number; slug: string; name: string }[];
    onChange: (value: string) => void;
}) => (
    <div>
        <label className={labelClassName}>{label}</label>
        <Select
            value={value ? value : ALL_VALUE}
            onValueChange={(next) => onChange(next === ALL_VALUE ? '' : next)}
        >
            <SelectTrigger className="w-full cursor-pointer bg-card">
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value={ALL_VALUE} className="cursor-pointer">
                    {allLabel}
                </SelectItem>
                {options.map((option) => (
                    <SelectItem
                        key={option.id}
                        value={option.slug}
                        className="cursor-pointer"
                    >
                        {option.name}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    </div>
);

const ProductListFilters = ({
    filters,
    categories,
    activeFilterCount,
    onSearch,
    onFilterChange,
    onClear,
}: ProductListFiltersProps) => {
    return (
        <div className="divide-y divide-border/60">
            <div className="flex items-center justify-between gap-2 px-4 py-3">
                <span className="flex items-center gap-2 text-sm font-bold tracking-wide text-foreground uppercase">
                    <SlidersHorizontal className="h-4 w-4 text-primary" />
                    Filters
                </span>
                {activeFilterCount > 0 && (
                    <button
                        type="button"
                        onClick={onClear}
                        className="cursor-pointer rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary/20"
                    >
                        Clear all ({activeFilterCount})
                    </button>
                )}
            </div>

            <div className="p-4">
                <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder="Search products..."
                        defaultValue={filters.search ?? ''}
                        onChange={(e) => onSearch(e.target.value)}
                        className="h-9 rounded-md pl-9 text-sm"
                    />
                </div>
            </div>

            <div className="space-y-4 p-4">
                <FilterSelect
                    label="Category"
                    allLabel="All Categories"
                    value={filters.category}
                    options={categories}
                    onChange={(value) => onFilterChange('category', value)}
                />
            </div>
        </div>
    );
};

export default ProductListFilters;
