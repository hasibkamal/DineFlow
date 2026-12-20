<?php

namespace App\Modules\Product\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Modules\Product\Http\Resources\Admin\ProductResource;
use App\Modules\Product\Models\Product;
use App\Modules\Product\Repositories\ProductRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductApiController extends Controller
{
    public function __construct(
        private ProductRepository $repository,
    ) {
        $this->middleware('auth:sanctum');
    }

    /**
     * Display a listing of published products.
     */
    public function index(Request $request): JsonResponse
    {
        $perPage = $request->query('per_page', 15);
        $search = $request->query('search');
        $categoryId = $request->query('category');

        $products = $this->repository->paginate(
            perPage: (int) $perPage,
            search: $search,
            categoryId: $categoryId ? (int) $categoryId : null,
        );

        return response()->json(ProductResource::collection($products));
    }

    /**
     * Display a single product.
     */
    public function show(Product $product): JsonResponse
    {
        return response()->json(new ProductResource($product));
    }
}
