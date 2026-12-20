<?php

namespace App\Modules\Product\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Modules\Product\Http\Resources\Admin\ProductCategoryResource;
use App\Modules\Product\Repositories\ProductCategoryRepository;
use Illuminate\Http\JsonResponse;

class ProductCategoryApiController extends Controller
{
    public function __construct(
        private ProductCategoryRepository $repository,
    ) {}

    public function index(): JsonResponse
    {
        $categories = $this->repository->all(activeOnly: true);

        return response()->json(ProductCategoryResource::collection($categories));
    }
}
