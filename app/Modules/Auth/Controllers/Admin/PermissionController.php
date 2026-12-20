<?php

namespace App\Modules\Auth\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Modules\Auth\DTOs\PermissionDTO;
use App\Modules\Auth\Http\Requests\Admin\StorePermissionRequest;
use App\Modules\Auth\Http\Requests\Admin\UpdatePermissionRequest;
use App\Modules\Auth\Http\Resources\PermissionResource;
use App\Modules\Auth\Services\PermissionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;

class PermissionController extends Controller
{
    public function __construct(
        private PermissionService $service,
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Permission::class);

        $permissions = $this->service->getPaginatedPermissions(
            perPage: (int) $request->query('per_page', 15),
            sortBy: $request->query('sort_by', 'id'),
            sortDirection: $request->query('sort_direction', 'desc'),
            search: $request->query('search'),
        );

        $permissions->through(fn (Permission $permission) => (new PermissionResource($permission))->resolve());

        return Inertia::render('Auth/Admin/permissions/Index', [
            'permissions' => $permissions,
            'filters' => $request->only(['search', 'sort_by', 'sort_direction']),
            'guards' => $this->guardOptions(),
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Permission::class);

        return Inertia::render('Auth/Admin/permissions/Create', [
            'guards' => $this->guardOptions(),
        ]);
    }

    public function store(StorePermissionRequest $request): RedirectResponse
    {
        $this->authorize('create', Permission::class);

        $dto = PermissionDTO::fromArray($request->validated());
        $this->service->createPermission($dto);

        return redirect()->route('admin.permissions.index')
            ->with('success', 'Permission created successfully.');
    }

    public function show(Permission $permission): Response
    {
        $this->authorize('view', $permission);

        return Inertia::render('Auth/Admin/permissions/Show', [
            'permission' => (new PermissionResource($permission->load('roles')->loadCount('roles')))->resolve(),
        ]);
    }

    public function edit(Permission $permission): Response
    {
        $this->authorize('update', $permission);

        return Inertia::render('Auth/Admin/permissions/Edit', [
            'permission' => (new PermissionResource($permission))->resolve(),
            'guards' => $this->guardOptions(),
        ]);
    }

    public function update(UpdatePermissionRequest $request, Permission $permission): RedirectResponse
    {
        $this->authorize('update', $permission);

        $dto = PermissionDTO::fromArray($request->validated());
        $this->service->updatePermission($permission, $dto);

        return redirect()->route('admin.permissions.index')
            ->with('success', 'Permission updated successfully.');
    }

    public function destroy(Permission $permission): RedirectResponse
    {
        $this->authorize('delete', $permission);

        $this->service->deletePermission($permission);

        return redirect()->route('admin.permissions.index')
            ->with('success', 'Permission deleted successfully.');
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    private function guardOptions(): array
    {
        return array_map(
            static fn (string $guard) => ['value' => $guard, 'label' => ucfirst($guard)],
            array_keys(config('auth.guards')),
        );
    }
}
