<?php

namespace App\Modules\Order\Repositories;

use App\Modules\Order\Enums\OrderStatus;
use App\Modules\Order\Models\Order;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;

class OrderRepository
{
    /**
     * Columns the admin list may be sorted by; anything else falls back to `id`.
     */
    public const SORTABLE_COLUMNS = [
        'id', 'tracking_number', 'table_number', 'total_amount', 'payment_status', 'order_status', 'order_date', 'created_at',
    ];

    public function paginate(
        int $perPage = 15,
        string $sortBy = 'id',
        string $sortDirection = 'desc',
        ?string $search = null,
        ?string $orderStatus = null,
        ?string $paymentStatus = null,
    ): LengthAwarePaginator {
        $sortBy = in_array($sortBy, self::SORTABLE_COLUMNS, true) ? $sortBy : 'id';
        $sortDirection = strtolower($sortDirection) === 'asc' ? 'asc' : 'desc';

        return $this->applyFilters($search, $orderStatus, $paymentStatus)
            ->with('user:id,name')
            ->withCount('items')
            ->orderBy($sortBy, $sortDirection)
            ->paginate($perPage);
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
     * Load everything the order detail page shows.
     */
    public function loadDetails(Order $order): Order
    {
        return $order->load([
            'user:id,name,email',
            'rounds' => fn ($query) => $query->orderBy('id'),
            'rounds.user:id,name',
            'items' => fn ($query) => $query->orderBy('id'),
            'items.product:id,name,image',
        ]);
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

    private function applyFilters(?string $search, ?string $orderStatus, ?string $paymentStatus): Builder
    {
        return Order::query()
            ->withoutArchived()
            ->when($search, fn (Builder $query) => $query->search($search))
            ->when($orderStatus, fn (Builder $query) => $query->where('order_status', $orderStatus))
            ->when($paymentStatus, fn (Builder $query) => $query->where('payment_status', $paymentStatus));
    }
}
