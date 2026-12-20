<?php

namespace App\Modules\Order\Services;

use App\Models\User;
use App\Modules\Order\DTOs\OrderDTO;
use App\Modules\Order\Enums\OrderStatus;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderRound;
use App\Modules\Order\Repositories\OrderRepository;
use App\Modules\Product\Models\Product;
use Illuminate\Support\Facades\DB;

class OrderService
{
    /**
     * The pseudo table the staff screen uses for takeaway orders.
     */
    public const TAKEOUT_TABLE = 'Take Out';

    public function __construct(
        private OrderRepository $repository,
    ) {}

    /**
     * Send a batch of items to the kitchen for a table: adds a round to the table's running
     * order (opening one if needed), prices the items from the menu and flags the order for printing.
     *
     * @param  list<array{product_id: int, quantity: int}>  $lines
     */
    public function placeRound(string $tableNumber, array $lines, User $staff): OrderRound
    {
        return DB::transaction(function () use ($tableNumber, $lines, $staff): OrderRound {
            $order = $this->repository->findOpenForTable($tableNumber) ?? Order::create([
                'user_id' => $staff->id,
                'table_number' => $tableNumber,
                'order_type' => $tableNumber === self::TAKEOUT_TABLE ? 'takeout' : 'restaurant',
                'order_status' => OrderStatus::Pending,
            ]);

            $round = $order->rounds()->create([
                'user_id' => $staff->id,
                'table_number' => $tableNumber,
            ]);

            $prices = Product::query()->whereIn('id', array_column($lines, 'product_id'))->pluck('price', 'id');

            foreach ($lines as $line) {
                $round->items()->create([
                    'user_id' => $staff->id,
                    'order_id' => $order->id,
                    'product_id' => $line['product_id'],
                    'price' => $prices[$line['product_id']] ?? '0.00',
                    'quantity' => (string) $line['quantity'],
                ]);
            }

            $order->update([
                'total_amount' => $order->items()->get()->sum(fn ($item) => $item->subtotal()),
                'print_request' => true,
            ]);

            return $round;
        });
    }

    /**
     * Update the order's status, payment and table.
     */
    public function update(Order $order, OrderDTO $dto): Order
    {
        $this->repository->update($order, $dto->toArray());

        return $order->refresh();
    }

    /**
     * Soft delete the order together with its rounds and items.
     */
    public function delete(Order $order): bool
    {
        return DB::transaction(function () use ($order): bool {
            $order->items->each->delete();
            $order->rounds->each->delete();

            return $this->repository->delete($order);
        });
    }

    /**
     * Permanently delete the order together with its rounds and items.
     */
    public function forceDelete(Order $order): bool
    {
        return DB::transaction(function () use ($order): bool {
            $order->items()->withTrashed()->forceDelete();
            $order->rounds()->withTrashed()->forceDelete();

            return $this->repository->forceDelete($order);
        });
    }

    public function restore(Order $order): bool
    {
        return $this->repository->restore($order);
    }

    /**
     * Ask for the order to be printed (picked up by the printing client).
     */
    public function requestPrint(Order $order): bool
    {
        return $this->repository->update($order, ['print_request' => true]);
    }
}
