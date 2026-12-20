<?php

namespace App\Modules\Product\Services;

use App\Modules\Product\DTOs\ProductDTO;
use App\Modules\Product\Enums\ProductStatus;
use App\Modules\Product\Models\Product;
use App\Modules\Product\Repositories\ProductRepository;
use Illuminate\Http\UploadedFile;

class ProductService
{
    public function __construct(
        private ProductRepository $repository,
    ) {}

    /**
     * Create a product, storing its photo when given.
     */
    public function create(ProductDTO $dto, ?UploadedFile $image = null): Product
    {
        return $this->repository->create([
            ...$dto->toArray(),
            'image' => $image ? uploadFile($image, 'products', $dto->name) : null,
        ]);
    }

    /**
     * Update a product, replacing its photo only when a new one is given.
     */
    public function update(Product $product, ProductDTO $dto, ?UploadedFile $image = null): Product
    {
        $this->repository->update($product, [
            ...$dto->toArray(),
            'image' => replaceFile($image, $product->image, 'products', $dto->name),
        ]);

        return $product->refresh();
    }

    /**
     * Delete a product.
     */
    public function delete(Product $product): bool
    {
        return $this->repository->delete($product);
    }

    /**
     * Permanently delete a product.
     */
    public function forceDelete(Product $product): bool
    {
        return $this->repository->forceDelete($product);
    }

    /**
     * Restore a soft-deleted product.
     */
    public function restore(Product $product): bool
    {
        return $this->repository->restore($product);
    }

    /**
     * Show a hidden product on the staff menu, or hide an active one.
     */
    public function toggleActive(Product $product): Product
    {
        $product->update([
            'status' => $product->status === ProductStatus::Active ? ProductStatus::Hidden : ProductStatus::Active,
        ]);

        return $product;
    }
}
