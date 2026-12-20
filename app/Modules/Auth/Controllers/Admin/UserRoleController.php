<?php

namespace App\Modules\Auth\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Auth\Http\Requests\Admin\UpdateUserRolesRequest;
use App\Modules\Auth\Http\Resources\PermissionResource;
use App\Modules\Auth\Http\Resources\RoleResource;
use App\Modules\Auth\Http\Resources\UserResource;
use App\Modules\Auth\Services\RoleService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserRoleController extends Controller
{
    public function __construct(private RoleService $service) {}

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', User::class);

        $users = $this->service->getPaginatedUsersWithRoles(
            actor: $request->user(),
            perPage: (int) $request->query('per_page', 15),
            sortBy: $request->query('sort_by', 'id'),
            sortDirection: $request->query('sort_direction', 'desc'),
            search: $request->query('search'),
        );

        $users->through(fn (User $user) => (new UserResource($user))->resolve());

        return Inertia::render('Auth/Admin/user-roles/Index', [
            'users' => $users,
            'filters' => $request->only(['search', 'sort_by', 'sort_direction']),
            'roles' => RoleResource::collection($this->service->assignableRoles($request->user()))->resolve(),
        ]);
    }

    public function show(User $user): Response
    {
        $this->authorize('view', $user);

        $user->load('roles.permissions');

        return Inertia::render('Auth/Admin/user-roles/Show', [
            'user' => [
                ...(new UserResource($user))->resolve(),
                // Permissions only ever flow to a user through its roles (role_has_permissions) —
                // this app has no concept of assigning a permission directly to a user.
                'permissions' => PermissionResource::collection($user->getPermissionsViaRoles())->resolve(),
            ],
        ]);
    }

    public function edit(Request $request, User $user): Response
    {
        $this->authorize('assignRoles', $user);

        return Inertia::render('Auth/Admin/user-roles/Edit', [
            'user' => (new UserResource($user->load('roles')))->resolve(),
            'roles' => RoleResource::collection($this->service->assignableRolesFor($request->user(), $user))->resolve(),
        ]);
    }

    public function update(UpdateUserRolesRequest $request, User $user): RedirectResponse
    {
        $this->authorize('assign', User::class);

        $this->service->syncUserRoles($request->user(), $user, $request->validated('roles') ?? []);

        return redirect()->route('admin.user-roles.index')
            ->with('success', 'Roles updated successfully.');
    }
}
