<?php

namespace App\Modules\Product\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Modules\Product\Enums\ProductStatus;
use App\Modules\Product\Http\Resources\Admin\ProductCategoryResource;
use App\Modules\Product\Http\Resources\Admin\ProductResource;
use App\Modules\Product\Models\Product;
use App\Modules\Product\Repositories\ProductCategoryRepository;
use App\Modules\Product\Repositories\ProductRepository;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    /**
     * Sortable columns for the frontend listing. Whitelisted to avoid
     * arbitrary column names reaching orderBy() from user input.
     */
    private const array SORTABLE_COLUMNS = ['sort_order', 'name', 'created_at'];

    public function __construct(
        private ProductRepository $repository,
        private ProductCategoryRepository $categoryRepository,
    ) {}

    /**
     * Display a paginated, filterable listing of active products.
     */
    public function index(Request $request): Response
    {
        $search = $request->query('search');
        $categorySlug = $request->query('category') ?: null;

        $categoryId = $categorySlug ? $this->categoryRepository->findBySlug($categorySlug)?->id : null;
        $perPage = (int) $request->query('per_page', 12);
        $sortBy = $request->query('sort_by', 'sort_order');
        $sortDirection = $request->query('sort_direction', 'asc');

        if (! in_array($sortBy, self::SORTABLE_COLUMNS, true)) {
            $sortBy = 'sort_order';
        }

        if (! in_array($sortDirection, ['asc', 'desc'], true)) {
            $sortDirection = 'asc';
        }

        $products = $this->repository->paginate(
            perPage: $perPage,
            sortBy: $sortBy,
            sortDirection: $sortDirection,
            search: $search,
            status: ProductStatus::Active->value,
            categoryId: $categoryId,
        );

        $products->through(fn (Product $product) => (new ProductResource($product))->resolve());
        $products->withQueryString();

        return Inertia::render('Product/Frontend/products/Index', [
            'products' => $products,
            'filters' => [
                'search' => $search,
                'category' => $categorySlug,
                'sort_by' => $sortBy,
                'sort_direction' => $sortDirection,
            ],
            'categories' => ProductCategoryResource::collection($this->categoryRepository->all())->resolve(),
        ]);
    }

    /**
     * Display a single product.
     */
    public function show(Product $product): Response
    {
        // Only active products are shown to frontend users
        if ($product->status !== ProductStatus::Active) {
            abort(404);
        }

        $product->load('category');

        $related = $this->repository->getRelated($product, limit: 6);

        return Inertia::render('Product/Frontend/products/Show', [
            'product' => (new ProductResource($product))->resolve(),
            'related' => ProductResource::collection($related)->resolve(),
        ]);
    }
}
