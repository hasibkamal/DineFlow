<?php

namespace App\Modules\Order\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Modules\CMS\Services\StaffMenuService;
use App\Modules\Order\Http\Requests\Frontend\PlaceRoundRequest;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Services\OrderService;
use App\Modules\Order\Services\StaffRoundService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The staff order history, and the rounds the tables screen sends to the kitchen.
 */
class OrderController extends Controller
{
    public function __construct(
        private OrderService $service,
        private StaffRoundService $rounds,
        private StaffMenuService $menu,
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('create', Order::class);

        return Inertia::render('Order/Frontend/orders/Index', [
            'staff' => ['name' => $request->user()->name],
            'tables' => $this->menu->tables(),
            'categories' => $this->menu->categories(),
            'items' => $this->menu->items(),
            'rounds' => $this->rounds->recentRounds(),
        ]);
    }

    /**
     * Send the items to the kitchen as a new round of the table's order.
     */
    public function store(PlaceRoundRequest $request): RedirectResponse
    {
        $this->authorize('create', Order::class);

        $this->service->placeRound(
            $request->validated('table_number'),
            $request->validated('lines'),
            $request->user(),
        );

        return back();
    }
}
