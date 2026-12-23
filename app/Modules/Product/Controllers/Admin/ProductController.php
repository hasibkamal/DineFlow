<?php

namespace App\Modules\Product\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Modules\Product\DTOs\ProductDTO;
use App\Modules\Product\Enums\ProductStatus;
use App\Modules\Product\Http\Requests\Admin\ReorderProductsRequest;
use App\Modules\Product\Http\Requests\Admin\StoreProductRequest;
use App\Modules\Product\Http\Requests\Admin\UpdateProductRequest;
use App\Modules\Product\Http\Resources\Admin\ProductCategoryResource;
use App\Modules\Product\Http\Resources\Admin\ProductResource;
use App\Modules\Product\Models\Product;
use App\Modules\Product\Repositories\ProductCategoryRepository;
use App\Modules\Product\Repositories\ProductRepository;
use App\Modules\Product\Services\ProductService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function __construct(
        private ProductService $service,
        private ProductRepository $repository,
        private ProductCategoryRepository $categoryRepository,
    ) {
        // Middleware is already registered at route level
    }

    /**
     * Display a listing of products.
     */
    /**
     * Save a category's product order after a product was dragged to a new place.
     */
    public function reorder(ReorderProductsRequest $request): RedirectResponse
    {
        $this->repository->reorder(
            $request->integer('category_id'),
            array_map(intval(...), $request->validated('ids')),
        );

        return back();
    }

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Product::class);

        $perPage = $request->query('per_page', 60);
        $search = $request->query('search');
        $status = $request->query('status');
        $category = $request->query('category');
        $sortBy = $request->query('sort_by', 'sort_order');
        $sortDirection = $request->query('sort_direction', 'asc');

        $products = $this->repository->paginate(
            perPage: (int) $perPage,
            sortBy: $sortBy,
            sortDirection: $sortDirection,
            search: $search,
            status: $status,
            categoryId: $category ? (int) $category : null,
        );

        $products->through(fn (Product $product) => (new ProductResource($product))->resolve());

        return Inertia::render('Product/Admin/products/Index', [
            'products' => $products,
            'stats' => $this->repository->stats(
                search: $search,
                categoryId: $category ? (int) $category : null,
            ),
            'categoryCounts' => $this->repository->countsByCategory(),
            'filters' => [
                'search' => $search,
                'status' => $status,
                'category' => $category,
                'sort_by' => $sortBy,
                'sort_direction' => $sortDirection,
            ],
            ...$this->classificationProps(),
        ]);
    }

    /**
     * Show the form for creating a new product.
     */
    public function create(): Response
    {
        $this->authorize('create', Product::class);

        return Inertia::render('Product/Admin/products/Create', [
            ...$this->classificationProps(),
            ...$this->configProps(),
        ]);
    }

    /**
     * Store a newly created product in database.
     */
    public function store(StoreProductRequest $request): RedirectResponse
    {
        $this->authorize('create', Product::class);

        $product = $this->service->create(
            ProductDTO::fromArray($request->safe()->except(['image'])),
            $request->file('image'),
        );

        return redirect()->route('admin.products.index', ['category' => $product->category_id])
            ->with('success', 'Product created successfully');
    }

    /**
     * Display the specified product.
     */
    public function show(Product $product): Response
    {
        $this->authorize('view', $product);

        $product->load('category');

        return Inertia::render('Product/Admin/products/Show', [
            'product' => (new ProductResource($product))->resolve(),
        ]);
    }

    /**
     * Show the form for editing the specified product.
     */
    public function edit(Product $product): Response
    {
        $this->authorize('update', $product);

        return Inertia::render('Product/Admin/products/Edit', [
            'product' => (new ProductResource($product))->resolve(),
            ...$this->classificationProps(),
            ...$this->configProps(),
        ]);
    }

    /**
     * Update the specified product in database.
     */
    public function update(UpdateProductRequest $request, Product $product): RedirectResponse
    {
        $this->authorize('update', $product);

        $this->service->update(
            $product,
            ProductDTO::fromArray($request->safe()->except(['image'])),
            $request->file('image'),
        );

        return redirect()->route('admin.products.index', ['category' => $product->category_id])
            ->with('success', 'Product updated successfully');
    }

    /**
     * Delete the specified product (soft delete).
     */
    public function destroy(Product $product): RedirectResponse
    {
        $this->authorize('delete', $product);

        $this->service->delete($product);

        return redirect()->route('admin.products.index')
            ->with('success', 'Product deleted successfully');
    }

    /**
     * Show the product on the staff menu, or hide it.
     */
    public function toggleActive(Product $product): RedirectResponse
    {
        $this->authorize('update', $product);

        $this->service->toggleActive($product);

        return back()->with('success', $product->status === ProductStatus::Active
            ? 'Product is now on the menu'
            : 'Product is now hidden from the menu');
    }

    /**
     * Category options for the create/edit form's classification dropdown.
     *
     * @return array<string, mixed>
     */
    private function classificationProps(): array
    {
        return [
            'categories' => ProductCategoryResource::collection($this->categoryRepository->all(activeOnly: false))->resolve(),
        ];
    }

    /**
     * Enum-driven select options for the product form dropdowns.
     *
     * @return array<string, list<array{value: string, label: string}>>
     */
    private function configProps(): array
    {
        return [
            'statuses' => ProductStatus::options(),
        ];
    }
}
