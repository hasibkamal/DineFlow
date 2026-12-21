<?php

namespace App\Modules\Order\Services;

use App\Models\User;
use App\Modules\CMS\Models\Configuration;
use App\Modules\Order\DTOs\OrderDTO;
use App\Modules\Order\Enums\OrderStatus;
use App\Modules\Order\Enums\OrderType;
use App\Modules\Order\Enums\PaymentMethod;
use App\Modules\Order\Enums\PaymentStatus;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderRound;
use App\Modules\Order\Repositories\OrderRepository;
use App\Modules\Product\Models\Product;
use Illuminate\Support\Carbon;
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
     * order (opening one if needed), prices the items from the menu and flags the order for printing when kitchen tickets print automatically.
     *
     * @param  list<array{product_id: int, quantity: int}>  $lines
     */
    public function placeRound(string $tableNumber, array $lines, User $staff): OrderRound
    {
        return DB::transaction(function () use ($tableNumber, $lines, $staff): OrderRound {
            $order = $this->repository->findOpenForTable($tableNumber) ?? Order::create([
                'user_id' => $staff->id,
                'table_number' => $tableNumber,
                'order_type' => $tableNumber === self::TAKEOUT_TABLE ? OrderType::Takeout->value : OrderType::Restaurant->value,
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
                'print_request' => $order->print_request || $this->printsKitchenTicketsAutomatically(),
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
     * A kitchen print also marks the printed rounds: every round, or only the given one.
     */
    public function requestPrint(Order $order, string $kind = 'bill', ?int $roundId = null): bool
    {
        return DB::transaction(function () use ($order, $kind, $roundId): bool {
            if ($kind === 'kitchen') {
                $order->rounds()
                    ->when($roundId, fn ($query) => $query->whereKey($roundId))
                    ->update(['is_printed' => true]);
            }

            return $this->repository->update($order, ['print_request' => true]);
        });
    }

    /**
     * Record the payment and complete the order. The amounts per method must add up to the total.
     * A first payment stamps `paid_at` and marks every round printed; changing it keeps both.
     *
     * @param  array{cash: int, card: int, paypay: int}  $amounts
     */
    public function takePayment(Order $order, array $amounts): Order
    {
        DB::transaction(function () use ($order, $amounts): void {
            $this->repository->update($order, [
                'cash_amount' => $amounts['cash'],
                'card_amount' => $amounts['card'],
                'paypay_amount' => $amounts['paypay'],
                'paid_amount' => array_sum($amounts),
                'payment_method' => $this->paymentMethodFor($amounts),
                'payment_status' => PaymentStatus::Paid,
                'order_status' => OrderStatus::Completed,
                'cancel_reason' => null,
                'paid_at' => $order->paid_at ?? now(),
            ]);

            $order->rounds()->update(['is_printed' => true]);
        });

        return $order->refresh();
    }

    /**
     * Undo the payment: the order goes back to the pending orders, unpaid.
     */
    public function markUnpaid(Order $order): Order
    {
        $this->repository->update($order, [
            'cash_amount' => null,
            'card_amount' => null,
            'paypay_amount' => null,
            'paid_amount' => null,
            'payment_method' => null,
            'payment_status' => PaymentStatus::Unpaid,
            'order_status' => OrderStatus::Pending,
            'paid_at' => null,
        ]);

        return $order->refresh();
    }

    /**
     * Cancel the whole order with a reason. It moves to the cancelled orders and leaves sales.
     */
    public function cancel(Order $order, string $reason): Order
    {
        $this->repository->update($order, [
            'order_status' => OrderStatus::Canceled,
            'cancel_reason' => $reason,
        ]);

        return $order->refresh();
    }

    /**
     * Turn down a staff cancel request: the order is pending again.
     */
    public function declineCancelRequest(Order $order): Order
    {
        $this->repository->update($order, ['order_status' => OrderStatus::Pending]);

        return $order->refresh();
    }

    /**
     * Change item quantities. A quantity of 0 removes the item, rounds left without
     * items are removed, and the order total is recalculated.
     *
     * @param  array<int, int>  $quantities  Quantity keyed by order item id.
     */
    public function updateQuantities(Order $order, array $quantities): Order
    {
        DB::transaction(function () use ($order, $quantities): void {
            foreach ($order->items()->whereKey(array_keys($quantities))->get() as $item) {
                $quantity = $quantities[$item->id];

                $quantity > 0
                    ? $item->update(['quantity' => (string) $quantity])
                    : $item->delete();
            }

            $order->rounds()->whereDoesntHave('items')->get()->each->delete();

            $this->repository->update($order, [
                'total_amount' => $order->items()->get()->sum(fn ($item) => $item->subtotal()),
            ]);
        });

        return $order->refresh();
    }

    /**
     * Record a day's Uber sales: a completed, paid order without table or items, stamped at
     * 21:00 on that day, with the amount per payment method.
     *
     * @param  array{cash: int, card: int, paypay: int}  $amounts
     */
    public function addUberSales(string $date, array $amounts, User $staff): Order
    {
        $at = Carbon::parse($date)->setTime(21, 0);
        $total = array_sum($amounts);

        return Order::create([
            'user_id' => $staff->id,
            'order_type' => OrderType::Uber->value,
            'table_number' => null,
            'total_amount' => $total,
            'paid_amount' => $total,
            'cash_amount' => $amounts['cash'],
            'card_amount' => $amounts['card'],
            'paypay_amount' => $amounts['paypay'],
            'payment_method' => $this->paymentMethodFor($amounts),
            'payment_status' => PaymentStatus::Paid,
            'order_status' => OrderStatus::Completed,
            'order_date' => $at,
            'paid_at' => $at,
        ]);
    }

    /**
     * The single method used, or mixed for more than one.
     *
     * @param  array{cash: int, card: int, paypay: int}  $amounts
     */
    private function paymentMethodFor(array $amounts): string
    {
        $used = array_keys(array_filter($amounts, fn (int $amount): bool => $amount > 0));

        return count($used) > 1 ? PaymentMethod::Mixed->value : ($used[0] ?? PaymentMethod::Cash->value);
    }

    /**
     * The "Print kitchen tickets automatically" setting; on when there are no settings yet.
     */
    private function printsKitchenTicketsAutomatically(): bool
    {
        return (bool) (Configuration::query()->value('auto_print_kitchen') ?? true);
    }
}
