<?php

namespace App\Modules\Order\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Modules\Order\DTOs\OrderDTO;
use App\Modules\Order\Enums\OrderStatus;
use App\Modules\Order\Enums\PaymentMethod;
use App\Modules\Order\Enums\PaymentStatus;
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
        $sortBy = $request->query('sort_by', 'id');
        $sortDirection = $request->query('sort_direction', 'desc');

        $orders = $this->repository->paginate(
            perPage: (int) $request->query('per_page', 15),
            sortBy: $sortBy,
            sortDirection: $sortDirection,
            search: $search,
            orderStatus: $orderStatus,
            paymentStatus: $paymentStatus,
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
            ],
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

        return redirect()->route('admin.orders.index')
            ->with('success', 'Order deleted successfully');
    }

    /**
     * Flag the order for printing.
     */
    public function requestPrint(Order $order): RedirectResponse
    {
        $this->authorize('requestPrint', $order);

        $this->service->requestPrint($order);

        return back()->with('success', 'Print requested');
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
        ];
    }
}
