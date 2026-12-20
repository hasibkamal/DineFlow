<?php

namespace App\Modules\Order\Services;

use App\Modules\Order\Enums\OrderStatus;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Order\Models\OrderRound;
use Illuminate\Database\Eloquent\Builder;

/**
 * The rounds sent to the kitchen, as the staff ordering screens show them.
 */
class StaffRoundService
{
    /**
     * How many recent rounds the order history shows, besides those of running orders.
     */
    private const int HISTORY_LIMIT = 200;

    /**
     * Every round of a running order: what the tables board and the table's "Ordered" tab show.
     *
     * @return list<array<string, mixed>>
     */
    public function openRounds(): array
    {
        return $this->rounds(
            fn (Builder $order) => $order->whereIn('order_status', OrderStatus::open()),
        );
    }

    /**
     * Rounds of running orders plus the rest of today's, newest first: the order history.
     *
     * @return list<array<string, mixed>>
     */
    public function recentRounds(): array
    {
        return $this->rounds(
            fn (Builder $order) => $order->where(
                fn (Builder $query) => $query->whereIn('order_status', OrderStatus::open())
                    ->orWhere('orders.created_at', '>=', today())
            ),
        );
    }

    /**
     * @param  callable(Builder): mixed  $orderScope
     * @return list<array<string, mixed>>
     */
    private function rounds(callable $orderScope): array
    {
        return OrderRound::query()
            ->whereHas('order', fn (Builder $order) => $orderScope($order->withoutArchived()))
            ->with(['order:id,tracking_number,order_status', 'user:id,name', 'items.product:id,name,name_ja'])
            ->latest('id')
            ->limit(self::HISTORY_LIMIT)
            ->get()
            ->map(fn (OrderRound $round) => [
                'id' => $round->id,
                'order_id' => $round->order_id,
                'order_no' => $round->order->tracking_number,
                'open' => in_array($round->order->order_status, OrderStatus::open(), true),
                'table' => $round->table_number,
                'at' => $round->created_at?->toIso8601String(),
                'staff' => $round->user?->name,
                'is_printed' => $round->is_printed,
                'lines' => $round->items->map(fn (OrderItem $item) => [
                    'id' => $item->id,
                    'product_id' => $item->product_id,
                    'name' => $item->product?->name,
                    'name_ja' => $item->product?->name_ja,
                    'price' => (float) $item->price,
                    'qty' => (int) $item->quantity,
                ])->values()->all(),
            ])
            ->values()
            ->all();
    }
}
