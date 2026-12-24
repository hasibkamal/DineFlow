<?php

namespace App\Modules\Order\Events;

use App\Modules\Order\Models\Order;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

/**
 * The whole order was cancelled with a reason.
 */
class OrderCanceled
{
    use Dispatchable, SerializesModels;

    public function __construct(public Order $order) {}
}
