<?php

namespace App\Modules\Auth\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Modules\Auth\Http\Resources\RoleResource;
use App\Modules\Auth\Services\RoleService;
use Illuminate\Http\JsonResponse;

class RoleApiController extends Controller
{
    public function __construct(
        private RoleService $service,
    ) {}

    public function index(): JsonResponse
    {
        return response()->json(RoleResource::collection($this->service->getAllRoles()));
    }
}
