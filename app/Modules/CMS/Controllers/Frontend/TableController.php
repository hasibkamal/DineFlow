<?php

namespace App\Modules\CMS\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Modules\CMS\Services\StaffMenuService;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Services\StaffRoundService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The staff tables board, and the order screen of the table picked from it.
 */
class TableController extends Controller
{
    public function __construct(
        private StaffMenuService $menu,
        private StaffRoundService $rounds,
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('create', Order::class);

        return Inertia::render('CMS/Frontend/tables/Index', [
            'staff' => ['name' => $request->user()->name],
            'current' => $request->filled('table') ? (string) $request->query('table') : null,
            'tables' => $this->menu->tables(),
            'categories' => $this->menu->categories(),
            'items' => $this->menu->items(),
            'rounds' => $this->rounds->openRounds(),
        ]);
    }
}
