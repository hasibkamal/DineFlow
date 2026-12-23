<?php

namespace App\Modules\Product\Repositories;

use App\Modules\Product\Enums\ProductStatus;
use App\Modules\Product\Models\Product;
use Illuminate\Contracts\Pagination\Paginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class ProductRepository
{
    /**
     * Columns the product lists may be sorted by; anything else falls back to `id`.
     */
    public const SORTABLE_COLUMNS = ['id', 'name', 'sort_order', 'status', 'created_at'];

    /**
     * Get paginated products with filters.
     */
    public function paginate(
        int $perPage = 15,
        string $sortBy = 'id',
        string $sortDirection = 'desc',
        ?string $search = null,
        ?string $status = null,
        ?int $categoryId = null,
    ): Paginator {
        $sortBy = in_array($sortBy, self::SORTABLE_COLUMNS, true) ? $sortBy : 'id';
        $sortDirection = strtolower($sortDirection) === 'asc' ? 'asc' : 'desc';
        $query = $this->applyFilters($search, $status, $categoryId);

        return $query
            ->with('category')
            // Products without a sort order go after the ordered ones in either direction.
            ->when($sortBy === 'sort_order', fn (Builder $q) => $q->orderByRaw('sort_order IS NULL'))
            ->orderBy($sortBy, $sortDirection)
            ->paginate($perPage);
    }

    /**
     * Put a category's products in the given order. Products missing from the list (such as one
     * added meanwhile) keep their order after the listed ones.
     *
     * @param  list<int>  $ids
     */
    public function reorder(int $categoryId, array $ids): void
    {
        DB::transaction(function () use ($categoryId, $ids): void {
            $position = array_flip($ids);
            $ordered = Product::query()
                ->withoutArchived()
                ->where('category_id', $categoryId)
                ->orderByRaw('sort_order IS NULL')
                ->orderBy('sort_order')
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->sortBy(fn (Product $product, int $index): int => $position[$product->id] ?? count($ids) + $index)
                ->values();

            foreach ($ordered as $index => $product) {
                if ($product->sort_order !== $index + 1) {
                    $product->update(['sort_order' => $index + 1]);
                }
            }
        });
    }

    /**
     * How many products each category has, archived ones left out.
     *
     * @return array<int, int> Product count keyed by category id.
     */
    public function countsByCategory(): array
    {
        return Product::query()
            ->withoutArchived()
            ->whereNotNull('category_id')
            ->selectRaw('category_id, COUNT(*) as count')
            ->groupBy('category_id')
            ->pluck('count', 'category_id')
            ->map(fn ($count) => (int) $count)
            ->all();
    }

    /**
     * @return array<string, int> Product count keyed by every {@see ProductStatus} value.
     */
    public function stats(
        ?string $search = null,
        ?int $categoryId = null,
    ): array {
        $counts = $this->applyFilters(
            search: $search,
            status: null,
            categoryId: $categoryId,
        )
            ->selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status');

        return collect(ProductStatus::cases())
            ->mapWithKeys(fn (ProductStatus $status) => [
                $status->value => (int) ($counts[$status->value] ?? 0),
            ])
            ->all();
    }

    /**
     * Find product by ID.
     */
    public function find(int $id): ?Product
    {
        return Product::find($id);
    }

    /**
     * Get all non-archived products. Used to populate simple product pickers.
     */
    public function all(): Collection
    {
        return Product::query()
            ->withoutArchived()
            ->orderBy('name')
            ->get(['id', 'name']);
    }

    /**
     * Find product by slug.
     */
    public function findBySlug(string $slug): ?Product
    {
        return Product::where('slug', $slug)->first();
    }

    /**
     * Create a new product.
     */
    public function create(array $data): Product
    {
        return Product::create($data);
    }

    /**
     * Update a product.
     */
    public function update(Product $product, array $data): bool
    {
        return $product->update($data);
    }

    /**
     * Delete a product.
     */
    public function delete(Product $product): bool
    {
        return (bool) $product->delete();
    }

    /**
     * Force delete a product.
     */
    public function forceDelete(Product $product): bool
    {
        return $product->forceDelete();
    }

    /**
     * Restore a soft-deleted product.
     */
    public function restore(Product $product): bool
    {
        return $product->restore();
    }

    /**
     * Other active products from the same category, in menu order.
     */
    public function getRelated(Product $product, int $limit = 6): Collection
    {
        return Product::active()
            ->withoutArchived()
            ->where('id', '!=', $product->id)
            ->where('category_id', $product->category_id)
            ->with('category')
            ->orderByRaw('sort_order IS NULL')
            ->orderBy('sort_order')
            ->limit($limit)
            ->get();
    }

    /**
     * Apply common filters to query.
     */
    private function applyFilters(
        ?string $search = null,
        ?string $status = null,
        ?int $categoryId = null,
    ): Builder {
        $query = Product::query()->withoutArchived();

        if ($search) {
            $query->search($search);
        }

        // Hidden covers every product the staff menu does not show, including ones with no status.
        if ($status === ProductStatus::Hidden->value) {
            $query->where(fn (Builder $q) => $q->whereNull('status')->orWhere('status', '!=', ProductStatus::Active->value));
        } elseif ($status) {
            $query->status($status);
        }

        if ($categoryId) {
            $query->byCategory($categoryId);
        }

        return $query;
    }
}
