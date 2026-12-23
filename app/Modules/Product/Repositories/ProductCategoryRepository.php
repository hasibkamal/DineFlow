<?php

namespace App\Modules\Product\Repositories;

use App\Modules\Product\Models\ProductCategory;
use Illuminate\Contracts\Pagination\Paginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class ProductCategoryRepository
{
    public function paginate(
        int $perPage = 15,
        string $sortBy = 'id',
        string $sortDirection = 'desc',
        ?string $search = null,
        ?bool $active = null,
    ): Paginator {
        $query = $this->applyFilters($search, $active);

        return $query
            ->withCount(['products' => fn ($products) => $products->withoutArchived()])
            ->orderBy($sortBy, $sortDirection)
            ->orderBy('id')
            ->paginate($perPage);
    }

    public function all(bool $activeOnly = true): Collection
    {
        $query = ProductCategory::query()->withoutArchived();
        if ($activeOnly) {
            $query->active();
        }

        return $query->sorted()->get();
    }

    /**
     * Move the category one place up or down the menu, renumbering every category 1, 2, 3...
     */
    public function move(ProductCategory $category, string $direction): void
    {
        DB::transaction(function () use ($category, $direction): void {
            $ordered = ProductCategory::query()->withoutArchived()->orderBy('sort_order')->orderBy('id')->get()->values();
            $from = $ordered->search(fn (ProductCategory $c) => $c->is($category));

            if ($from === false) {
                return;
            }

            $to = $direction === 'up' ? $from - 1 : $from + 1;

            if ($to < 0 || $to >= $ordered->count()) {
                return;
            }

            $items = $ordered->all();
            [$items[$from], $items[$to]] = [$items[$to], $items[$from]];

            foreach ($items as $position => $item) {
                if ($item->sort_order !== $position + 1) {
                    $item->update(['sort_order' => $position + 1]);
                }
            }
        });
    }

    /**
     * Put the categories in the given order. Categories missing from the list (such as one
     * added meanwhile) keep their order after the listed ones.
     *
     * @param  list<int>  $ids
     */
    public function reorder(array $ids): void
    {
        DB::transaction(function () use ($ids): void {
            $position = array_flip($ids);
            $ordered = ProductCategory::query()
                ->withoutArchived()
                ->orderBy('sort_order')
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->sortBy(fn (ProductCategory $category, int $index): int => $position[$category->id] ?? count($ids) + $index)
                ->values();

            foreach ($ordered as $index => $category) {
                if ($category->sort_order !== $index + 1) {
                    $category->update(['sort_order' => $index + 1]);
                }
            }
        });
    }

    public function find(int $id): ?ProductCategory
    {
        return ProductCategory::find($id);
    }

    public function findBySlug(string $slug): ?ProductCategory
    {
        return ProductCategory::where('slug', $slug)->first();
    }

    public function create(array $data): ProductCategory
    {
        return ProductCategory::create($data);
    }

    /**
     * The sort order that puts a category after every other one.
     */
    public function nextSortOrder(): int
    {
        return (int) ProductCategory::query()->withoutArchived()->max('sort_order') + 1;
    }

    public function update(ProductCategory $category, array $data): bool
    {
        return $category->update($data);
    }

    public function delete(ProductCategory $category): bool
    {
        return (bool) $category->delete();
    }

    private function applyFilters(?string $search = null, ?bool $active = null): Builder
    {
        $query = ProductCategory::query()->withoutArchived();

        if ($search) {
            $query->where('name', 'like', "%{$search}%");
        }

        if ($active !== null) {
            $query->where('status', $active ? 'active' : 'inactive');
        }

        return $query;
    }
}
