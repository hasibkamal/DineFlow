<?php

namespace App\Modules\Product\Services;

use App\Modules\Product\DTOs\ProductCategoryDTO;
use App\Modules\Product\Enums\ProductCategoryStatus;
use App\Modules\Product\Models\ProductCategory;
use App\Modules\Product\Repositories\ProductCategoryRepository;
use Illuminate\Http\UploadedFile;

class ProductCategoryService
{
    public function __construct(
        private ProductCategoryRepository $repository,
    ) {}

    /**
     * A new category is active, goes to the end of the menu and stores its photo when given.
     */
    public function create(ProductCategoryDTO $dto, ?UploadedFile $image = null): ProductCategory
    {
        return $this->repository->create([
            ...$dto->toArray(),
            'image' => $image ? uploadFile($image, 'product_categories', $dto->name) : null,
            'status' => ProductCategoryStatus::Active,
            'sort_order' => $this->repository->nextSortOrder(),
        ]);
    }

    /**
     * Update the names, replacing the photo only when a new one is given.
     */
    public function update(ProductCategory $category, ProductCategoryDTO $dto, ?UploadedFile $image = null): ProductCategory
    {
        $this->repository->update($category, [
            ...$dto->toArray(),
            'image' => replaceFile($image, $category->image, 'product_categories', $dto->name),
        ]);

        return $category->refresh();
    }

    public function delete(ProductCategory $category): bool
    {
        return $this->repository->delete($category);
    }
}
