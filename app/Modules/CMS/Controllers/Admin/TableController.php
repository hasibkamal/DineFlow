<?php

namespace App\Modules\CMS\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Modules\CMS\DTOs\TableDTO;
use App\Modules\CMS\Http\Requests\Admin\StoreTableRequest;
use App\Modules\CMS\Http\Requests\Admin\UpdateTableRequest;
use App\Modules\CMS\Http\Resources\Admin\TableResource;
use App\Modules\CMS\Models\Table;
use App\Modules\CMS\Repositories\TableRepository;
use App\Modules\CMS\Services\TableService;
use App\Modules\Order\Repositories\OrderRepository;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TableController extends Controller
{
    public function __construct(
        private TableService $service,
        private TableRepository $repository,
        private OrderRepository $orders,
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Table::class);

        $search = $request->query('search');
        $status = $request->query('status');
        $sortBy = $request->query('sort_by', 'number');
        $sortDirection = $request->query('sort_direction', 'asc');

        $tables = $this->repository->paginate(
            perPage: (int) $request->query('per_page', 100),
            sortBy: $sortBy,
            sortDirection: $sortDirection,
            search: $search,
            status: $status,
        );

        $tables->through(fn (Table $table) => (new TableResource($table))->resolve());

        return Inertia::render('CMS/Admin/tables/Index', [
            'tables' => $tables,
            'occupancy' => (object) $this->orders->openTotalsByTable(),
            'filters' => [
                'search' => $search,
                'status' => $status,
                'sort_by' => $sortBy,
                'sort_direction' => $sortDirection,
            ],
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Table::class);

        return Inertia::render('CMS/Admin/tables/Create');
    }

    public function store(StoreTableRequest $request): RedirectResponse
    {
        $this->authorize('create', Table::class);

        $this->service->create(TableDTO::fromArray($request->validated()));

        return redirect()->route('admin.cms.tables.index')
            ->with('success', 'Table created successfully');
    }

    public function show(Table $table): Response
    {
        $this->authorize('view', $table);

        return Inertia::render('CMS/Admin/tables/Show', [
            'table' => (new TableResource($table))->resolve(),
        ]);
    }

    public function edit(Table $table): Response
    {
        $this->authorize('update', $table);

        return Inertia::render('CMS/Admin/tables/Edit', [
            'table' => (new TableResource($table))->resolve(),
        ]);
    }

    public function update(UpdateTableRequest $request, Table $table): RedirectResponse
    {
        $this->authorize('update', $table);

        $this->service->update($table, TableDTO::fromArray($request->validated()));

        return redirect()->route('admin.cms.tables.index')
            ->with('success', 'Table updated successfully');
    }

    public function destroy(Table $table): RedirectResponse
    {
        $this->authorize('delete', $table);

        $this->service->delete($table);

        return redirect()->route('admin.cms.tables.index')
            ->with('success', 'Table deleted successfully');
    }

    public function toggleActive(Table $table): RedirectResponse
    {
        $this->authorize('toggleActive', $table);

        $this->service->toggleActive($table);

        return back()->with('success', 'Table status updated');
    }
}
