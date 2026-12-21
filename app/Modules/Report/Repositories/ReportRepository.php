<?php

namespace App\Modules\Report\Repositories;

use App\Modules\Order\Enums\OrderStatus;
use App\Modules\Order\Enums\OrderType;
use App\Modules\Order\Models\Order;
use App\Modules\Product\Models\Product;
use App\Modules\Product\Models\ProductCategory;
use App\Modules\Report\Models\DailyClose;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Sales figures for the reports, read from completed orders.
 *
 * An order counts on the day it was paid, or, for orders completed before payments were
 * recorded, the day it was ordered — the same rule the transactions list uses.
 */
class ReportRepository
{
    private const string SALE_DATE = 'COALESCE(o.paid_at, o.order_date)';

    /**
     * Items sold in the period, one row per item and price, and per day when `$byDay` is set.
     * Uber sales are a daily total without items, so they never appear here.
     *
     * @return list<array{product_id: ?int, name: string, name_ja: ?string, category_id: ?int, category: string, price: int, quantity: int, total: int, day?: string}>
     */
    public function itemSales(?string $from, ?string $to, ?int $categoryId = null, ?int $productId = null, bool $byDay = false): array
    {
        $query = $this->completedOrders($from, $to)
            ->join('order_items as i', 'i.order_id', '=', 'o.id')
            ->leftJoin('products as p', 'p.id', '=', 'i.product_id')
            ->leftJoin('product_categories as c', 'c.id', '=', 'p.category_id')
            ->whereNull('i.deleted_at')
            ->where('i.quantity', '>', 0)
            ->when($categoryId, fn (Builder $query, int $categoryId) => $query->where('p.category_id', $categoryId))
            ->when($productId, fn (Builder $query, int $productId) => $query->where('i.product_id', $productId))
            ->select('i.product_id')
            ->selectRaw('MAX(p.name) as name, MAX(p.name_ja) as name_ja, MAX(p.category_id) as category_id, MAX(c.name) as category')
            ->selectRaw('i.price + 0 as price, SUM(i.quantity) as quantity, SUM(i.quantity * i.price) as total')
            ->groupBy('i.product_id')
            ->groupByRaw('i.price + 0');

        if ($byDay) {
            $query->selectRaw('DATE('.self::SALE_DATE.') as day')->groupByRaw('DATE('.self::SALE_DATE.')');
        }

        return $query->get()
            ->map(fn (object $row): array => [
                'product_id' => $row->product_id === null ? null : (int) $row->product_id,
                'name' => $row->name ?? 'Removed product',
                'name_ja' => $row->name_ja,
                'category_id' => $row->category_id === null ? null : (int) $row->category_id,
                'category' => $row->category ?? '',
                'price' => (int) round((float) $row->price),
                'quantity' => (int) round((float) $row->quantity),
                'total' => (int) round((float) $row->total),
                ...($byDay ? ['day' => (string) $row->day] : []),
            ])
            ->all();
    }

    /**
     * Sales per day in the period, newest first: orders, restaurant and Uber sales, and the
     * amount per payment method. Days without sales are left out.
     *
     * @return list<array{day: string, orders: int, restaurant: int, uber: int, cash: int, card: int, paypay: int, total: int}>
     */
    public function dailySales(?string $from, ?string $to): array
    {
        return $this->completedOrders($from, $to)
            ->selectRaw('DATE('.self::SALE_DATE.') as day, COUNT(*) as orders')
            ->selectRaw('COALESCE(SUM(o.total_amount), 0) as total')
            ->selectRaw('COALESCE(SUM(CASE WHEN o.order_type = ? THEN o.total_amount ELSE 0 END), 0) as uber', [OrderType::Uber->value])
            ->selectRaw('COALESCE(SUM(o.cash_amount), 0) as cash, COALESCE(SUM(o.card_amount), 0) as card, COALESCE(SUM(o.paypay_amount), 0) as paypay')
            ->groupByRaw('DATE('.self::SALE_DATE.')')
            ->orderByDesc('day')
            ->get()
            ->map(function (object $row): array {
                $total = (int) round((float) $row->total);
                $uber = (int) round((float) $row->uber);

                return [
                    'day' => (string) $row->day,
                    'orders' => (int) $row->orders,
                    'restaurant' => $total - $uber,
                    'uber' => $uber,
                    'cash' => (int) round((float) $row->cash),
                    'card' => (int) round((float) $row->card),
                    'paypay' => (int) round((float) $row->paypay),
                    'total' => $total,
                ];
            })
            ->all();
    }

    /**
     * One day's sales, with zeros when nothing was sold.
     *
     * @return array{day: string, orders: int, restaurant: int, uber: int, cash: int, card: int, paypay: int, total: int}
     */
    public function daySales(string $date): array
    {
        return $this->dailySales($date, $date)[0] ?? [
            'day' => $date,
            'orders' => 0,
            'restaurant' => 0,
            'uber' => 0,
            'cash' => 0,
            'card' => 0,
            'paypay' => 0,
            'total' => 0,
        ];
    }

    /**
     * Orders still running: they are not in the day's sales yet.
     */
    public function openOrdersCount(): int
    {
        return Order::query()
            ->withoutArchived()
            ->whereIn('order_status', array_map(fn (OrderStatus $status) => $status->value, OrderStatus::open()))
            ->count();
    }

    public function closeOf(string $date): ?DailyClose
    {
        return DailyClose::query()->with('closer:id,name')->whereDate('business_date', $date)->first();
    }

    /**
     * Save the day's close, replacing an earlier close of the same day.
     *
     * @param  array<string, mixed>  $attributes
     */
    public function saveClose(string $date, array $attributes): DailyClose
    {
        $close = DailyClose::query()->withTrashed()->whereDate('business_date', $date)->first()
            ?? new DailyClose(['business_date' => $date]);

        $close->fill($attributes);
        $close->deleted_at = null;
        $close->save();

        return $close->load('closer:id,name');
    }

    /**
     * Categories and items for the report filters, in menu order.
     *
     * @return array{categories: list<array{id: int, name: string}>, products: list<array{id: int, name: string, category_id: ?int}>}
     */
    public function filterOptions(): array
    {
        return [
            'categories' => ProductCategory::query()
                ->orderBy('sort_order')->orderBy('name')
                ->get(['id', 'name'])
                ->map(fn (ProductCategory $category): array => ['id' => $category->id, 'name' => $category->name])
                ->all(),
            'products' => Product::query()
                ->orderBy('name')
                ->get(['id', 'name', 'category_id'])
                ->map(fn (Product $product): array => [
                    'id' => $product->id,
                    'name' => $product->name,
                    'category_id' => $product->category_id,
                ])
                ->all(),
        ];
    }

    /**
     * Completed orders whose sale date falls in the period (either end may be open).
     */
    private function completedOrders(?string $from, ?string $to): Builder
    {
        return DB::table('orders as o')
            ->whereNull('o.deleted_at')
            ->where('o.is_archive', false)
            ->where('o.order_status', OrderStatus::Completed->value)
            ->when($from, fn (Builder $query, string $from) => $query->whereRaw(self::SALE_DATE.' >= ?', [Carbon::parse($from)->startOfDay()]))
            ->when($to, fn (Builder $query, string $to) => $query->whereRaw(self::SALE_DATE.' <= ?', [Carbon::parse($to)->endOfDay()]));
    }
}
