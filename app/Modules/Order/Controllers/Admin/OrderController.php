<?php

namespace App\Modules\Order\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Modules\Order\DTOs\OrderDTO;
use App\Modules\Order\Enums\CancelReason;
use App\Modules\Order\Enums\OrderStatus;
use App\Modules\Order\Enums\PaymentMethod;
use App\Modules\Order\Enums\PaymentStatus;
use App\Modules\Order\Http\Requests\Admin\CancelOrderRequest;
use App\Modules\Order\Http\Requests\Admin\PrintOrderRequest;
use App\Modules\Order\Http\Requests\Admin\TakeOrderPaymentRequest;
use App\Modules\Order\Http\Requests\Admin\UpdateOrderItemsRequest;
use App\Modules\Order\Http\Requests\Admin\UpdateOrderRequest;
use App\Modules\Order\Http\Resources\Admin\OrderResource;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Repositories\OrderRepository;
use App\Modules\Order\Services\OrderService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function __construct(
        private OrderService $service,
        private OrderRepository $repository,
    ) {}

    /**
     * Display a listing of orders.
     */
    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Order::class);

        $search = $request->query('search');
        $orderStatus = $request->query('order_status');
        $paymentStatus = $request->query('payment_status');
        [$defaultSort, $defaultDirection] = match ($orderStatus) {
            OrderStatus::Pending->value => ['order_date', 'asc'],
            OrderStatus::Completed->value => ['paid_at', 'desc'],
            default => ['order_date', 'desc'],
        };
        $sortBy = $request->query('sort_by', $defaultSort);
        $sortDirection = $request->query('sort_direction', $defaultDirection);
        $period = $request->query('period', $orderStatus === OrderStatus::Completed->value ? '7' : null);
        [$from, $to] = $this->periodRange($period, $this->dateQuery($request, 'from'), $this->dateQuery($request, 'to'));
        $staffId = $request->integer('staff') ?: null;

        $orders = $this->repository->paginate(
            perPage: min(max((int) $request->query('per_page', 20), 1), 500),
            sortBy: $sortBy,
            sortDirection: $sortDirection,
            search: $search,
            orderStatus: $orderStatus,
            paymentStatus: $paymentStatus,
            from: $from,
            to: $to,
            staffId: $staffId,
        );

        $orders->through(fn (Order $order) => (new OrderResource($order))->resolve());

        return Inertia::render('Order/Admin/orders/Index', [
            'orders' => $orders,
            'stats' => $this->repository->stats(search: $search, paymentStatus: $paymentStatus),
            'filters' => [
                'search' => $search,
                'order_status' => $orderStatus,
                'payment_status' => $paymentStatus,
                'sort_by' => $sortBy,
                'sort_direction' => $sortDirection,
                'period' => $period,
                'from' => $from,
                'to' => $to,
                'staff' => $staffId,
            ],
            'staff' => $this->repository->staffWithOrders(),
            ...$this->optionProps(),
        ]);
    }

    /**
     * Display the order with its rounds and items.
     */
    public function show(Order $order): Response
    {
        $this->authorize('view', $order);

        return Inertia::render('Order/Admin/orders/Show', [
            'order' => (new OrderResource($this->repository->loadDetails($order)))->resolve(),
            ...$this->optionProps(),
        ]);
    }

    /**
     * Show the form for updating the order's status and payment.
     */
    public function edit(Order $order): Response
    {
        $this->authorize('update', $order);

        return Inertia::render('Order/Admin/orders/Edit', [
            'order' => (new OrderResource($order))->resolve(),
            ...$this->optionProps(),
        ]);
    }

    public function update(UpdateOrderRequest $request, Order $order): RedirectResponse
    {
        $this->authorize('update', $order);

        $this->service->update($order, OrderDTO::fromArray($request->validated()));

        return back()->with('success', 'Order updated successfully');
    }

    /**
     * Delete the order (soft delete), with its rounds and items.
     */
    public function destroy(Order $order): RedirectResponse
    {
        $this->authorize('delete', $order);

        $this->service->delete($order);

        $previous = url()->previous();
        $fromList = parse_url($previous, PHP_URL_PATH) === parse_url(route('admin.orders.index'), PHP_URL_PATH);

        return redirect()->to($fromList ? $previous : route('admin.orders.index'))
            ->with('success', 'Order deleted successfully');
    }

    /**
     * Flag the order for printing.
     */
    public function requestPrint(PrintOrderRequest $request, Order $order): RedirectResponse
    {
        $this->authorize('requestPrint', $order);

        $this->service->requestPrint(
            $order,
            $request->validated('kind') ?? 'bill',
            $request->validated('round_id'),
        );

        return back();
    }

    /**
     * Take payment, or change the payment of a completed order.
     */
    public function takePayment(TakeOrderPaymentRequest $request, Order $order): RedirectResponse
    {
        $this->authorize('update', $order);

        $this->service->takePayment($order, $request->amounts());

        return back();
    }

    /**
     * Mark a completed order as unpaid: it goes back to the pending orders.
     */
    public function markUnpaid(Order $order): RedirectResponse
    {
        $this->authorize('update', $order);

        $this->service->markUnpaid($order);

        return back()->with('success', 'Moved back to pending orders');
    }

    /**
     * Cancel the whole order with a reason.
     */
    public function cancel(CancelOrderRequest $request, Order $order): RedirectResponse
    {
        $this->authorize('update', $order);

        $this->service->cancel($order, $request->validated('reason'));

        return back();
    }

    /**
     * Decline a staff cancel request.
     */
    public function declineCancelRequest(Order $order): RedirectResponse
    {
        $this->authorize('update', $order);

        $this->service->declineCancelRequest($order);

        return back()->with('success', 'Request declined');
    }

    /**
     * Save the quantities changed with Edit order.
     */
    public function updateItems(UpdateOrderItemsRequest $request, Order $order): RedirectResponse
    {
        $this->authorize('update', $order);

        $this->service->updateQuantities($order, $request->quantities());

        return back()->with('success', 'Order updated');
    }

    /**
     * The dates a list period covers, as Y-m-d: today, yesterday, the last 7, 15, 90 or
     * 180 days, this month, this year, or custom (the given from and to). No period: all dates.
     *
     * @return array{0: ?string, 1: ?string}
     */
    private function periodRange(?string $period, ?string $from, ?string $to): array
    {
        $today = today();

        return match ($period) {
            'today' => [$today->toDateString(), $today->toDateString()],
            'yesterday' => [$today->copy()->subDay()->toDateString(), $today->copy()->subDay()->toDateString()],
            '7', '15', '90', '180' => [$today->copy()->subDays((int) $period - 1)->toDateString(), $today->toDateString()],
            'month' => [$today->copy()->startOfMonth()->toDateString(), $today->toDateString()],
            'year' => [$today->copy()->startOfYear()->toDateString(), $today->toDateString()],
            'custom' => [$from, $to],
            default => [null, null],
        };
    }

    /**
     * A Y-m-d date from the query string, or null when missing or malformed.
     */
    private function dateQuery(Request $request, string $key): ?string
    {
        $value = $request->query($key);

        return is_string($value) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $value) ? $value : null;
    }

    /**
     * Enum-driven select options for the order filters and form.
     *
     * @return array<string, list<array{value: string, label: string}>>
     */
    private function optionProps(): array
    {
        return [
            'orderStatuses' => OrderStatus::options(),
            'paymentStatuses' => PaymentStatus::options(),
            'paymentMethods' => PaymentMethod::options(),
            'cancelReasons' => CancelReason::options(),
        ];
    }
}
