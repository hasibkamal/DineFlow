<?php

namespace App\Modules\Auth\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Modules\Auth\DTOs\RoleDTO;
use App\Modules\Auth\Http\Requests\Admin\StoreRoleRequest;
use App\Modules\Auth\Http\Requests\Admin\UpdateRoleRequest;
use App\Modules\Auth\Http\Resources\RoleResource;
use App\Modules\Auth\Services\RoleService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;

class RoleController extends Controller
{
    public function __construct(private RoleService $service) {}

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Role::class);

        // A restricted actor (Company/Vendor Admin, Admin) is forced onto their
        // own role type, regardless of any '?type=' they pass; only an
        // unrestricted actor (Super Admin/Developer, or a raw 'role.view'
        // holder with no type-scoped role of their own) can filter freely.
        $type = $this->service->visibleRoleType($request->user()) ?? $request->query('type');

        $roles = $this->service->getPaginatedRoles(
            perPage: (int) $request->query('per_page', 15),
            sortBy: $request->query('sort_by', 'id'),
            sortDirection: $request->query('sort_direction', 'desc'),
            search: $request->query('search'),
            type: $type,
        );

        $roles->through(fn (Role $role) => (new RoleResource($role))->resolve());

        return Inertia::render('Auth/Admin/roles/Index', [
            'roles' => $roles,
            'filters' => [
                ...$request->only(['search', 'sort_by', 'sort_direction']),
                'type' => $type,
            ],
            'types' => $this->service->visibleTypeOptions($request->user()),
        ]);
    }

    public function create(Request $request): Response
    {
        $this->authorize('viewAny', Role::class);

        return Inertia::render('Auth/Admin/roles/Create', [
            'types' => $this->service->visibleTypeOptions($request->user()),
        ]);
    }

    public function store(StoreRoleRequest $request): RedirectResponse
    {
        $this->authorize('create', Role::class);

        $dto = RoleDTO::fromArray($request->validated());
        $this->service->createRole($dto);

        return redirect()->route('admin.roles.index')
            ->with('success', 'Role created successfully.');
    }

    public function show(Role $role): Response
    {
        $this->authorize('view', $role);

        return Inertia::render('Auth/Admin/roles/Show', [
            'role' => (new RoleResource($role->load('permissions')->loadCount('permissions')))->resolve(),
        ]);
    }

    public function edit(Request $request, Role $role): Response
    {
        $this->authorize('view', $role);

        return Inertia::render('Auth/Admin/roles/Edit', [
            'role' => (new RoleResource($role))->resolve(),
            'types' => $this->service->visibleTypeOptions($request->user()),
        ]);
    }

    public function update(UpdateRoleRequest $request, Role $role): RedirectResponse
    {
        $this->authorize('update', $role);

        $dto = RoleDTO::fromArray($request->validated());
        $this->service->updateRole($role, $dto);

        return redirect()->route('admin.roles.index')
            ->with('success', 'Role updated successfully.');
    }

    public function destroy(Role $role): RedirectResponse
    {
        $this->authorize('delete', $role);

        $this->service->deleteRole($role);

        return redirect()->route('admin.roles.index')
            ->with('success', 'Role deleted successfully.');
    }
}
