<?php

namespace App\Modules\Order\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Modules\Order\Enums\CancelReason;
use App\Modules\Order\Enums\ListPeriod;
use App\Modules\Order\Enums\OrderType;
use App\Modules\Order\Http\Requests\Admin\StoreUberSalesRequest;
use App\Modules\Order\Http\Resources\Admin\OrderResource;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Repositories\OrderRepository;
use App\Modules\Order\Services\OrderService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Transactions: every completed order with its payment split, and the Uber sales entered by hand.
 */
class TransactionController extends Controller
{
    public function __construct(
        private OrderService $service,
        private OrderRepository $repository,
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Order::class);

        $period = $request->query('period', ListPeriod::Last7Days->value);
        [$from, $to] = ListPeriod::rangeOf($period, $request->query('from'), $request->query('to'));
        $channel = in_array($request->query('channel'), [OrderType::Restaurant->value, OrderType::Uber->value], true)
            ? $request->query('channel')
            : null;
        $search = $request->query('search');
        $sortBy = $request->query('sort_by', 'paid_at');
        $sortDirection = $request->query('sort_direction', 'desc');

        $transactions = $this->repository->transactions(
            perPage: min(max((int) $request->query('per_page', 20), 1), 500),
            sortBy: $sortBy,
            sortDirection: $sortDirection,
            search: $search,
            from: $from,
            to: $to,
            channel: $channel,
        );
        $transactions->through(fn (Order $order) => (new OrderResource($order))->resolve());

        return Inertia::render('Order/Admin/transactions/Index', [
            'transactions' => $transactions,
            'totals' => $this->repository->transactionTotals($from, $to, $channel),
            'filters' => [
                'search' => $search,
                'period' => $period,
                'from' => $from,
                'to' => $to,
                'channel' => $channel,
                'sort_by' => $sortBy,
                'sort_direction' => $sortDirection,
            ],
            'cancelReasons' => CancelReason::options(),
            'canAddUberSales' => $request->user()->can('addUberSales', Order::class),
        ]);
    }

    /**
     * Add a day's Uber sales as a completed order.
     */
    public function storeUberSales(StoreUberSalesRequest $request): RedirectResponse
    {
        $this->authorize('addUberSales', Order::class);

        $this->service->addUberSales($request->validated('date'), $request->amounts(), $request->user());

        return back()->with('success', 'Uber sales added');
    }
}
