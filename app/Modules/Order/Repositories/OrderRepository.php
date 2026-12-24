<?php

namespace App\Modules\Order\Repositories;

use App\Models\User;
use App\Modules\Order\Enums\OrderStatus;
use App\Modules\Order\Enums\OrderType;
use App\Modules\Order\Models\Order;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class OrderRepository
{
    /**
     * Columns the admin list may be sorted by; anything else falls back to `id`.
     */
    public const SORTABLE_COLUMNS = [
        'id', 'tracking_number', 'table_number', 'total_amount', 'payment_status', 'order_status', 'order_date',
        'paid_at', 'payment_method', 'cancel_reason', 'user_id', 'items_quantity', 'created_at',
    ];

    /**
     * The admin order list. `pending` covers every open order (pending, preparing and cancel requested),
     * as the pending orders list shows cancel requests flagged among them. The period filter reads
     * `paid_at` for completed orders (the order date when it has none) and `order_date` for the rest.
     */
    public function paginate(
        int $perPage = 15,
        string $sortBy = 'id',
        string $sortDirection = 'desc',
        ?string $search = null,
        ?string $orderStatus = null,
        ?string $paymentStatus = null,
        ?string $from = null,
        ?string $to = null,
        ?int $staffId = null,
    ): LengthAwarePaginator {
        $sortBy = in_array($sortBy, self::SORTABLE_COLUMNS, true) ? $sortBy : 'id';
        $sortDirection = strtolower($sortDirection) === 'asc' ? 'asc' : 'desc';
        $dateColumn = $orderStatus === OrderStatus::Completed->value ? DB::raw('COALESCE(paid_at, order_date)') : 'order_date';

        return $this->applyFilters($search, $orderStatus, $paymentStatus)
            ->when($from, fn (Builder $query) => $query->where($dateColumn, '>=', Carbon::parse($from)->startOfDay()))
            ->when($to, fn (Builder $query) => $query->where($dateColumn, '<=', Carbon::parse($to)->endOfDay()))
            ->when($staffId, fn (Builder $query) => $query->where('user_id', $staffId))
            ->with($this->detailRelations())
            ->withSum('items as items_quantity', 'quantity')
            ->orderBy($sortBy, $sortDirection)
            ->orderBy('id', $sortDirection)
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * Columns the transactions list may be sorted by; anything else falls back to `paid_at`.
     */
    public const TRANSACTION_SORTABLE_COLUMNS = [
        'tracking_number', 'paid_at', 'order_type', 'cash_amount', 'card_amount', 'paypay_amount', 'total_amount',
    ];

    /**
     * The transactions list: completed orders paid in the period, restaurant (dine-in and
     * take-out), Uber or both, searchable by order ID.
     */
    public function transactions(
        int $perPage = 20,
        string $sortBy = 'paid_at',
        string $sortDirection = 'desc',
        ?string $search = null,
        ?string $from = null,
        ?string $to = null,
        ?string $channel = null,
    ): LengthAwarePaginator {
        $sortBy = in_array($sortBy, self::TRANSACTION_SORTABLE_COLUMNS, true) ? $sortBy : 'paid_at';
        $sortDirection = strtolower($sortDirection) === 'asc' ? 'asc' : 'desc';

        return $this->transactionQuery($from, $to, $channel)
            ->when($search, fn (Builder $query, string $search) => $query->where('tracking_number', 'like', "%{$search}%"))
            ->with($this->detailRelations())
            ->when($sortBy === 'paid_at', fn (Builder $query) => $query->orderBy(DB::raw('COALESCE(paid_at, order_date)'), $sortDirection))
            ->unless($sortBy === 'paid_at', fn (Builder $query) => $query->orderBy($sortBy, $sortDirection))
            ->orderBy('id', $sortDirection)
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * Sales over the transactions filter (search aside): the total and the amount per payment method.
     *
     * @return array{total: int, cash: int, card: int, paypay: int}
     */
    public function transactionTotals(?string $from = null, ?string $to = null, ?string $channel = null): array
    {
        $sums = $this->transactionQuery($from, $to, $channel)
            ->selectRaw('COALESCE(SUM(total_amount), 0) as total, COALESCE(SUM(cash_amount), 0) as cash')
            ->selectRaw('COALESCE(SUM(card_amount), 0) as card, COALESCE(SUM(paypay_amount), 0) as paypay')
            ->toBase()
            ->first();

        return [
            'total' => (int) round((float) $sums->total),
            'cash' => (int) round((float) $sums->cash),
            'card' => (int) round((float) $sums->card),
            'paypay' => (int) round((float) $sums->paypay),
        ];
    }

    /**
     * Completed orders paid (or, for orders completed before payments were recorded, ordered) in the period.
     * The channel is `uber`, `restaurant` (everything else) or null for both.
     */
    private function transactionQuery(?string $from, ?string $to, ?string $channel): Builder
    {
        $date = DB::raw('COALESCE(paid_at, order_date)');

        return Order::query()
            ->withoutArchived()
            ->where('order_status', OrderStatus::Completed->value)
            ->when($from, fn (Builder $query) => $query->where($date, '>=', Carbon::parse($from)->startOfDay()))
            ->when($to, fn (Builder $query) => $query->where($date, '<=', Carbon::parse($to)->endOfDay()))
            ->when($channel === OrderType::Uber->value, fn (Builder $query) => $query->where('order_type', OrderType::Uber->value))
            ->when($channel === OrderType::Restaurant->value, fn (Builder $query) => $query->where(
                fn (Builder $query) => $query->where('order_type', '!=', OrderType::Uber->value)->orWhereNull('order_type'),
            ));
    }

    /**
     * Staff who opened at least one order, for the completed orders staff filter.
     *
     * @return list<array{id: int, name: string}>
     */
    public function staffWithOrders(): array
    {
        return User::query()
            ->whereIn('id', Order::query()->withoutArchived()->whereNotNull('user_id')->select('user_id'))
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn (User $user): array => ['id' => $user->id, 'name' => $user->name])
            ->all();
    }

    /**
     * @return array<string, int> Order count keyed by every {@see OrderStatus} value.
     */
    public function stats(?string $search = null, ?string $paymentStatus = null): array
    {
        $counts = $this->applyFilters($search, null, $paymentStatus)
            ->selectRaw('order_status, COUNT(*) as count')
            ->groupBy('order_status')
            ->pluck('count', 'order_status');

        return collect(OrderStatus::cases())
            ->mapWithKeys(fn (OrderStatus $status) => [$status->value => (int) ($counts[$status->value] ?? 0)])
            ->all();
    }

    /**
     * The table's running order, if any.
     */
    public function findOpenForTable(string $tableNumber): ?Order
    {
        return Order::query()
            ->withoutArchived()
            ->where('table_number', $tableNumber)
            ->whereIn('order_status', OrderStatus::open())
            ->latest('id')
            ->first();
    }

    /**
     * The given orders with everything the order details panel shows.
     *
     * @param  list<int>  $ids
     * @return Collection<int, Order>
     */
    public function findWithDetails(array $ids): Collection
    {
        return Order::query()->whereKey($ids)->with($this->detailRelations())->get();
    }

    /**
     * Load everything the order detail page shows.
     */
    public function loadDetails(Order $order): Order
    {
        return $order->load($this->detailRelations());
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Order $order, array $data): bool
    {
        return $order->update($data);
    }

    public function delete(Order $order): bool
    {
        return (bool) $order->delete();
    }

    public function forceDelete(Order $order): bool
    {
        return (bool) $order->forceDelete();
    }

    public function restore(Order $order): bool
    {
        return (bool) $order->restore();
    }

    /**
     * The running (open) orders' total and start time for each table number.
     *
     * @return array<string, array{amount: float, since: string}>
     */
    public function openTotalsByTable(): array
    {
        return Order::query()
            ->withoutArchived()
            ->whereIn('order_status', OrderStatus::open())
            ->whereNotNull('table_number')
            ->selectRaw('table_number, SUM(total_amount) as amount, MIN(created_at) as since')
            ->groupBy('table_number')
            ->get()
            ->mapWithKeys(fn (Order $order): array => [
                $order->table_number => [
                    'amount' => round((float) $order->getAttribute('amount'), 2),
                    'since' => Carbon::parse($order->getAttribute('since'))->toIso8601String(),
                ],
            ])
            ->all();
    }

    /**
     * What the order details panel, the tickets and the bill need.
     *
     * @return array<int|string, mixed>
     */
    private function detailRelations(): array
    {
        return [
            'user:id,name',
            'rounds' => fn ($query) => $query->orderBy('id'),
            'rounds.user:id,name',
            'items' => fn ($query) => $query->orderBy('id'),
            'items.product:id,name,name_ja,image',
        ];
    }

    private function applyFilters(?string $search, ?string $orderStatus, ?string $paymentStatus): Builder
    {
        return Order::query()
            ->withoutArchived()
            ->when($search, fn (Builder $query) => $query->search($search))
            ->when($orderStatus === OrderStatus::Pending->value, fn (Builder $query) => $query->whereIn('order_status', OrderStatus::open()))
            ->when($orderStatus && $orderStatus !== OrderStatus::Pending->value, fn (Builder $query) => $query->where('order_status', $orderStatus))
            ->when($paymentStatus, fn (Builder $query) => $query->where('payment_status', $paymentStatus));
    }
}
