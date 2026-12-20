<?php

// app/Modules/CMS/Controllers/Api/ConfigurationApiController.php

namespace App\Modules\CMS\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Modules\CMS\Http\Resources\Admin\ConfigurationResource;
use App\Modules\CMS\Models\Configuration;
use App\Modules\CMS\Repositories\ConfigurationRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ConfigurationApiController extends Controller
{
    public function __construct(
        private ConfigurationRepository $repository,
    ) {
        $this->middleware('auth:sanctum');
    }

    public function index(Request $request): JsonResponse
    {
        $configurations = $this->repository->paginate(
            perPage: (int) $request->query('per_page', 15),
            group: $request->query('group'),
        );

        return response()->json(ConfigurationResource::collection($configurations));
    }

    public function show(Configuration $configuration): JsonResponse
    {
        return response()->json(new ConfigurationResource($configuration));
    }
}
