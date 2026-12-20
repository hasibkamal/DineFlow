<?php

namespace App\Modules\User\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Modules\User\Http\Resources\Admin\UserProfileResource;
use App\Modules\User\Models\UserProfile;
use App\Modules\User\Repositories\UserProfileRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserProfileApiController extends Controller
{
    public function __construct(
        private UserProfileRepository $repository,
    ) {
        $this->middleware('auth:sanctum');
    }

    /**
     * Display a listing of published users.
     */
    public function index(Request $request): JsonResponse
    {
        $perPage = $request->query('per_page', 15);
        $search = $request->query('search');
        $categoryId = $request->query('category');

        $users = $this->repository->paginate(
            perPage: (int) $perPage,
            search: $search,
            categoryId: $categoryId ? (int) $categoryId : null,
        );

        return response()->json(UserProfileResource::collection($users));
    }

    /**
     * Display a single user.
     */
    public function show(UserProfile $user): JsonResponse
    {
        return response()->json(new UserProfileResource($user));
    }
}
