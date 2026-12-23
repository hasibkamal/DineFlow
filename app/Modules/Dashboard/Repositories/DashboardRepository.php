<?php

namespace App\Modules\Dashboard\Repositories;

use App\Modules\CMS\Models\Table;
use App\Modules\Order\Enums\OrderStatus;
use App\Modules\Order\Enums\OrderType;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Order\Models\OrderRound;
use App\Modules\Product\Enums\ProductStatus;
use App\Modules\Product\Models\Product;
use App\Modules\Product\Models\ProductCategory;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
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
     * When an order counts as sold: when it was paid, or when it was ordered if it was never paid.
     */
    private const SALE_TIME = 'COALESCE(paid_at, order_date)';

    /**
     * The sales of a period and what is happening on the floor, for the dashboard.
     *
     * Sales are completed orders, counted when they were paid. The period is compared with the
     * same weekday last week (one day) or the same number of days before (longer periods); a
     * period that ends today is compared up to the same time of day.
     *
     * @return array{
     *     total: int, orders: int, average: int, uber: int,
     *     payments: array{cash: int, card: int, paypay: int},
     *     compare: array{total: int, from: string, days: int},
     *     now: array{cancel_requests: int, print_requests: int, pending: int, unpaid: int, completed: int, canceled: int},
     *     tables: list<array{number: string, since: string|null, order_id: int|null}>,
     *     hours: list<array{hour: int, current: int, previous: int}>,
     *     best: list<array{product_id: int|null, name: string, name_ja: string|null, art: string|null, price: int, quantity: int, amount: int}>,
     *     days: list<array{date: string, restaurant: int, uber: int}>,
     *     months: array{year: int, current: list<int>, previous: list<int>},
     * }
     */
    public function getSalesStats(CarbonInterface $from, CarbonInterface $to, CarbonInterface $now): array
    {
        $now = CarbonImmutable::instance($now);
        $start = CarbonImmutable::instance($from)->startOfDay();
        $end = CarbonImmutable::instance($to)->startOfDay()->addDay();
        $days = max(1, (int) round($start->diffInDays($end)));
        $back = $days === 1 ? 7 : $days;
        $compareStart = $start->subDays($back);
        $compareEnd = ($end->isAfter($now) ? $now : $end)->subDays($back);

        $current = $this->salesTotals($start, $end);
        $previous = $this->salesTotals($compareStart, $compareEnd);

        return [
            ...$current,
            'average' => $current['orders'] > 0 ? (int) round($current['total'] / $current['orders']) : 0,
            'compare' => ['total' => $previous['total'], 'from' => $compareStart->toDateString(), 'days' => $days],
            'now' => $this->happeningNow(),
            'tables' => $this->tablesNow(),
            'hours' => $this->salesByHour($start, $end, $compareStart, $end->subDays($back)),
            'best' => $this->bestSellers($start, $end),
            'days' => $this->lastDays($now->startOfDay(), 10),
            'months' => $this->ordersByMonth($now->year),
        ];
    }

    /**
     * Completed, non-archived orders sold in [from, to).
     */
    private function sales(CarbonInterface $from, CarbonInterface $to): Builder
    {
        return Order::query()
            ->withoutArchived()
            ->where('order_status', OrderStatus::Completed)
            ->whereRaw(self::SALE_TIME.' >= ?', [$from])
            ->whereRaw(self::SALE_TIME.' < ?', [$to]);
    }

    /**
     * @return array{total: int, orders: int, uber: int, payments: array{cash: int, card: int, paypay: int}}
     */
    private function salesTotals(CarbonInterface $from, CarbonInterface $to): array
    {
        $row = $this->sales($from, $to)
            ->toBase()
            ->selectRaw('COUNT(*) as orders, COALESCE(SUM(total_amount), 0) as total')
            ->selectRaw('COALESCE(SUM(CASE WHEN order_type = ? THEN total_amount ELSE 0 END), 0) as uber', [OrderType::Uber->value])
            ->selectRaw('COALESCE(SUM(cash_amount), 0) as cash, COALESCE(SUM(card_amount), 0) as card, COALESCE(SUM(paypay_amount), 0) as paypay')
            ->first();

        return [
            'total' => $this->yen($row->total),
            'orders' => (int) $row->orders,
            'uber' => $this->yen($row->uber),
            'payments' => [
                'cash' => $this->yen($row->cash),
                'card' => $this->yen($row->card),
                'paypay' => $this->yen($row->paypay),
            ],
        ];
    }

    /**
     * Open orders (any day): cancel requests, rounds waiting to print, the open count and the amount not
     * paid yet; plus every completed and cancelled order.
     *
     * @return array{cancel_requests: int, print_requests: int, pending: int, unpaid: int, completed: int, canceled: int}
     */
    private function happeningNow(): array
    {
        $open = Order::query()->withoutArchived()->whereIn('order_status', OrderStatus::open());
        $counts = Order::query()
            ->withoutArchived()
            ->whereIn('order_status', [OrderStatus::Completed, OrderStatus::Canceled])
            ->toBase()
            ->selectRaw('order_status, COUNT(*) as count')
            ->groupBy('order_status')
            ->pluck('count', 'order_status');

        return [
            'cancel_requests' => (clone $open)->where('order_status', OrderStatus::CancelRequest)->count(),
            'print_requests' => OrderRound::query()
                ->where('is_printed', false)
                ->whereIn('order_id', (clone $open)->select('id'))
                ->count(),
            'pending' => (clone $open)->count(),
            'unpaid' => $this->yen((clone $open)->sum('total_amount')),
            'completed' => (int) ($counts[OrderStatus::Completed->value] ?? 0),
            'canceled' => (int) ($counts[OrderStatus::Canceled->value] ?? 0),
        ];
    }

    /**
     * Active tables in their natural order, with the oldest open order on each (null when empty).
     *
     * @return list<array{number: string, since: string|null, order_id: int|null}>
     */
    private function tablesNow(): array
    {
        $open = Order::query()
            ->withoutArchived()
            ->whereIn('order_status', OrderStatus::open())
            ->whereNotNull('table_number')
            ->orderBy('created_at')
            ->orderBy('id')
            ->get(['id', 'table_number', 'created_at'])
            ->unique('table_number')
            ->keyBy('table_number');

        return Table::active()
            ->withoutArchived()
            ->orderByNumber()
            ->pluck('number')
            ->map(fn (string $number): array => [
                'number' => $number,
                'since' => $open->get($number)?->created_at?->toIso8601String(),
                'order_id' => $open->get($number)?->id,
            ])
            ->values()
            ->all();
    }

    /**
     * Sales per hour in the period and in the whole compared days, from 11:00 to 23:00 and any other
     * hour that had sales.
     *
     * @return list<array{hour: int, current: int, previous: int}>
     */
    private function salesByHour(CarbonInterface $from, CarbonInterface $to, CarbonInterface $compareFrom, CarbonInterface $compareTo): array
    {
        $byHour = fn (CarbonInterface $from, CarbonInterface $to) => $this->sales($from, $to)
            ->toBase()
            ->selectRaw('HOUR('.self::SALE_TIME.') as hour, SUM(total_amount) as total')
            ->groupByRaw('HOUR('.self::SALE_TIME.')')
            ->pluck('total', 'hour');

        $current = $byHour($from, $to);
        $previous = $byHour($compareFrom, $compareTo);
        $hours = $current->keys()->merge($previous->keys())->merge([11, 23]);

        return collect(range($hours->min(), $hours->max()))
            ->map(fn (int $hour): array => [
                'hour' => $hour,
                'current' => $this->yen($current[$hour] ?? 0),
                'previous' => $this->yen($previous[$hour] ?? 0),
            ])
            ->all();
    }

    /**
     * The six items, per price, with the most sales in the period.
     *
     * @return list<array{product_id: int|null, name: string, name_ja: string|null, art: string|null, price: int, quantity: int, amount: int}>
     */
    private function bestSellers(CarbonInterface $from, CarbonInterface $to): array
    {
        $items = OrderItem::query()
            ->whereIn('order_id', $this->sales($from, $to)->select('id'))
            ->where('quantity', '>', 0)
            ->toBase()
            ->selectRaw('product_id, price + 0 as price, SUM(quantity) as quantity, SUM(quantity * price) as amount')
            ->groupBy('product_id')
            ->groupByRaw('price + 0')
            ->orderByDesc('amount')
            ->limit(6)
            ->get();

        $products = Product::query()
            ->whereIn('id', $items->pluck('product_id')->filter())
            ->get(['id', 'name', 'name_ja', 'art'])
            ->keyBy('id');

        return $items
            ->map(fn (object $item): array => [
                'product_id' => $item->product_id === null ? null : (int) $item->product_id,
                'name' => $products->get($item->product_id)?->name ?? 'Removed product',
                'name_ja' => $products->get($item->product_id)?->name_ja,
                'art' => $products->get($item->product_id)?->art,
                'price' => $this->yen($item->price),
                'quantity' => (int) round((float) $item->quantity),
                'amount' => $this->yen($item->amount),
            ])
            ->all();
    }

    /**
     * Restaurant and Uber sales for each of the given number of days, ending today.
     *
     * @return list<array{date: string, restaurant: int, uber: int}>
     */
    private function lastDays(CarbonImmutable $today, int $days): array
    {
        $from = $today->subDays($days - 1);
        $rows = $this->sales($from, $today->addDay())
            ->toBase()
            ->selectRaw('DATE('.self::SALE_TIME.') as day, SUM(total_amount) as total')
            ->selectRaw('SUM(CASE WHEN order_type = ? THEN total_amount ELSE 0 END) as uber', [OrderType::Uber->value])
            ->groupByRaw('DATE('.self::SALE_TIME.')')
            ->get()
            ->keyBy('day');

        return collect(range(0, $days - 1))
            ->map(function (int $offset) use ($from, $rows): array {
                $date = $from->addDays($offset)->toDateString();
                $row = $rows->get($date);
                $uber = $this->yen($row->uber ?? 0);

                return ['date' => $date, 'restaurant' => $this->yen($row->total ?? 0) - $uber, 'uber' => $uber];
            })
            ->all();
    }

    /**
     * Completed orders per month of this year and of last year.
     *
     * @return array{year: int, current: list<int>, previous: list<int>}
     */
    private function ordersByMonth(int $year): array
    {
        $months = function (int $year): array {
            $counts = $this->sales(CarbonImmutable::create($year), CarbonImmutable::create($year + 1))
                ->toBase()
                ->selectRaw('MONTH('.self::SALE_TIME.') as month, COUNT(*) as count')
                ->groupByRaw('MONTH('.self::SALE_TIME.')')
                ->pluck('count', 'month');

            return array_map(fn (int $month): int => (int) ($counts[$month] ?? 0), range(1, 12));
        };

        return ['year' => $year, 'current' => $months($year), 'previous' => $months($year - 1)];
    }

    private function yen(mixed $amount): int
    {
        return (int) round((float) $amount);
    }
}
