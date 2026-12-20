<?php

namespace App\Modules\Order\Observers;

use App\Modules\Order\Models\Order;

class OrderObserver
{
    /**
     * Fill in the tracking number and date when the creator leaves them blank.
     */
    public function creating(Order $order): void
    {
        if (blank($order->tracking_number)) {
            $order->tracking_number = generateTrackingNumber('ORD');
        }

        $order->order_date ??= now();
    }
}
