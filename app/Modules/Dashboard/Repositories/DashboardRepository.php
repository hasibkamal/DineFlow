<?php

namespace App\Modules\Dashboard\Repositories;

use App\Modules\CMS\Models\Table;
use App\Modules\Order\Enums\OrderStatus;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Product\Enums\ProductStatus;
use App\Modules\Product\Models\Product;
use App\Modules\Product\Models\ProductCategory;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;

class DashboardRepository
{
    // ──────────────────────────────────────────────────────────────────────────
    // Core dashboard
    // ──────────────────────────────────────────────────────────────────────────

    /**
     * Product counts by status (active / hidden) and the category count, excluding archived rows.
     *
     * @return array{
     *     products: array<string, int>,
     *     catalog: array{categories: int},
     * }
     */
    public function getCoreStats(): array
    {
        return [
            'products' => $this->aggregate(Product::query()->withoutArchived(), ProductStatus::cases()),
            'catalog' => [
                'categories' => ProductCategory::count(),
            ],
        ];
    }

    /**
     * Most recently added, non-archived products.
     *
     * @return array<int, array{id: int, name: string, category: ?string, image: ?string, status: ?string, created_at: ?string}>
     */
    public function getCoreRecentProducts(int $limit = 6): array
    {
        return Product::query()
            ->withoutArchived()
            ->with('category')
            ->latest()
            ->latest('id')
            ->limit($limit)
            ->get()
            ->map(fn (Product $product): array => [
                ...$this->recentItem($product),
                'category' => $product->category?->name,
            ])
            ->all();
    }

    /**
     * @return array{id: int, name: string, image: ?string, status: ?string, created_at: ?string}
     */
    private function recentItem(Model $item): array
    {
        return [
            'id' => $item->id,
            'name' => $item->name,
            'image' => $item->image ? Storage::url($item->image) : null,
            'status' => $item->status?->value,
            'created_at' => $item->created_at?->toISOString(),
        ];
    }

    /**
     * Per-status counts and their total.
     *
     * @param  array<int, \BackedEnum>  $statuses
     * @return array<string, int>
     */
    private function aggregate(Builder $query, array $statuses): array
    {
        $values = array_map(fn (\BackedEnum $status) => $status->value, $statuses);

        $counts = (clone $query)->whereIn('status', $values)
            ->selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status');

        $byStatus = array_combine($values, array_map(fn (string $value) => (int) ($counts[$value] ?? 0), $values));

        return [
            'total' => array_sum($byStatus),
            ...$byStatus,
        ];
    }

    // ──────────────────────────────────────────────────────────────────────────
    // Sales
    // ──────────────────────────────────────────────────────────────────────────

    /**
     * Today's sales and what is happening on the floor, for the dashboard: the
     * day's total against the same weekday last week, the payment split, order
     * counts, which tables are occupied, sales by hour, best sellers and the last
     * ten days. Cancelled and archived orders never count as sales.
     *
     * @return array{
     *     total: float, last_week: float, orders: int, average: float,
     *     payments: array{cash: float, card: float, paypay: float},
     *     now: array{cancel_requests: int, pending: int, unpaid: float, completed: int, canceled: int},
     *     tables: list<array{number: string, since: string|null}>,
     *     hours: list<array{hour: int, today: float, last_week: float}>,
     *     best: list<array{name: string, name_ja: string|null, art: string|null, quantity: int, amount: float}>,
     *     days: list<array{date: string, total: float}>,
     * }
     */
    public function getSalesStats(CarbonInterface $now): array
    {
        $today = CarbonImmutable::instance($now)->startOfDay();
        $lastWeek = $today->subWeek();

        $todayOrders = $this->ordersBetween($today, $today->endOfDay());
        $lastWeekOrders = $this->ordersBetween($lastWeek, $lastWeek->endOfDay());
        $sales = $todayOrders->where('order_status', '!=', OrderStatus::Canceled);
        $total = round((float) $sales->sum('total_amount'), 2);

        return [
            'total' => $total,
            'last_week' => round((float) $lastWeekOrders->where('order_status', '!=', OrderStatus::Canceled)->sum('total_amount'), 2),
            'orders' => $sales->count(),
            'average' => $sales->isEmpty() ? 0.0 : round($total / $sales->count(), 2),
            'payments' => [
                'cash' => round((float) $sales->sum('cash_amount'), 2),
                'card' => round((float) $sales->sum('card_amount'), 2),
                'paypay' => round((float) $sales->sum('paypay_amount'), 2),
            ],
            'now' => $this->happeningNow($todayOrders),
            'tables' => $this->tablesNow(),
            'hours' => $this->salesByHour($sales, $lastWeekOrders->where('order_status', '!=', OrderStatus::Canceled)),
            'best' => $this->bestSellers($sales->pluck('id')->all()),
            'days' => $this->lastDays($today, 10),
        ];
    }

    /**
     * @return Collection<int, Order>
     */
    private function ordersBetween(CarbonInterface $from, CarbonInterface $to): Collection
    {
        return Order::query()
            ->withoutArchived()
            ->whereBetween('created_at', [$from, $to])
            ->get(['id', 'order_status', 'payment_status', 'total_amount', 'cash_amount', 'card_amount', 'paypay_amount', 'created_at']);
    }

    /**
     * Open order counts (any day) plus today's completed and cancelled orders.
     *
     * @param  Collection<int, Order>  $todayOrders
     * @return array{cancel_requests: int, pending: int, unpaid: float, completed: int, canceled: int}
     */
    private function happeningNow(Collection $todayOrders): array
    {
        $open = Order::query()
            ->withoutArchived()
            ->whereIn('order_status', OrderStatus::open())
            ->get(['order_status', 'payment_status', 'total_amount']);

        return [
            'cancel_requests' => $open->where('order_status', OrderStatus::CancelRequest)->count(),
            'pending' => $open->count(),
            'unpaid' => round((float) $open->where('payment_status', '!=', 'paid')->sum('total_amount'), 2),
            'completed' => $todayOrders->where('order_status', OrderStatus::Completed)->count(),
            'canceled' => $todayOrders->where('order_status', OrderStatus::Canceled)->count(),
        ];
    }

    /**
     * Active tables in their natural order, with when the running order began (null when empty).
     *
     * @return list<array{number: string, since: string|null}>
     */
    private function tablesNow(): array
    {
        $since = Order::query()
            ->withoutArchived()
            ->whereIn('order_status', OrderStatus::open())
            ->whereNotNull('table_number')
            ->selectRaw('table_number, MIN(created_at) as since')
            ->groupBy('table_number')
            ->pluck('since', 'table_number');

        return Table::active()
            ->withoutArchived()
            ->orderByNumber()
            ->pluck('number')
            ->map(fn (string $number): array => [
                'number' => $number,
                'since' => isset($since[$number]) ? Carbon::parse($since[$number])->toIso8601String() : null,
            ])
            ->values()
            ->all();
    }

    /**
     * Sales per hour for the hours either day had orders (at least 11:00–22:00).
     *
     * @param  Collection<int, Order>  $today
     * @param  Collection<int, Order>  $lastWeek
     * @return list<array{hour: int, today: float, last_week: float}>
     */
    private function salesByHour(Collection $today, Collection $lastWeek): array
    {
        $byHour = fn (Collection $orders): Collection => $orders
            ->groupBy(fn (Order $order): int => (int) $order->created_at->format('G'))
            ->map(fn (Collection $group): float => round((float) $group->sum('total_amount'), 2));

        $todayByHour = $byHour($today);
        $lastWeekByHour = $byHour($lastWeek);
        $hours = $todayByHour->keys()->merge($lastWeekByHour->keys())->merge([11, 22]);

        return collect(range($hours->min(), $hours->max()))
            ->map(fn (int $hour): array => [
                'hour' => $hour,
                'today' => $todayByHour[$hour] ?? 0.0,
                'last_week' => $lastWeekByHour[$hour] ?? 0.0,
            ])
            ->all();
    }

    /**
     * The six items with the most sales across the given orders.
     *
     * @param  list<int>  $orderIds
     * @return list<array{name: string, name_ja: string|null, art: string|null, quantity: int, amount: float}>
     */
    private function bestSellers(array $orderIds): array
    {
        if ($orderIds === []) {
            return [];
        }

        return OrderItem::query()
            ->whereIn('order_id', $orderIds)
            ->with('product:id,name,name_ja,art')
            ->get(['id', 'product_id', 'price', 'quantity'])
            ->groupBy('product_id')
            ->map(fn (Collection $items): array => [
                'name' => (string) $items->first()->product?->name,
                'name_ja' => $items->first()->product?->name_ja,
                'art' => $items->first()->product?->art,
                'quantity' => (int) $items->sum(fn (OrderItem $item): int => (int) $item->quantity),
                'amount' => round($items->sum(fn (OrderItem $item): float => $item->subtotal()), 2),
            ])
            ->sortByDesc('amount')
            ->take(6)
            ->values()
            ->all();
    }

    /**
     * Daily sales for the given number of days, ending today.
     *
     * @return list<array{date: string, total: float}>
     */
    private function lastDays(CarbonInterface $today, int $days): array
    {
        $from = $today->subDays($days - 1);
        $totals = Order::query()
            ->withoutArchived()
            ->where('order_status', '!=', OrderStatus::Canceled)
            ->whereBetween('created_at', [$from, $today->endOfDay()])
            ->selectRaw('DATE(created_at) as day, SUM(total_amount) as total')
            ->groupBy('day')
            ->pluck('total', 'day');

        return collect(range(0, $days - 1))
            ->map(function (int $offset) use ($from, $totals): array {
                $date = $from->addDays($offset)->toDateString();

                return ['date' => $date, 'total' => round((float) ($totals[$date] ?? 0), 2)];
            })
            ->all();
    }
}
