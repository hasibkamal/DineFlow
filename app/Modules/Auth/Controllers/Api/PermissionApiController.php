<?php

namespace App\Modules\Auth\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Modules\Auth\Services\PermissionService;
use Illuminate\Http\JsonResponse;

class PermissionApiController extends Controller
{
    public function __construct(
        private PermissionService $service,
    ) {}

    public function index(): JsonResponse
    {
        return response()->json($this->service->getPermissionsGroupedByModule());
    }
}
