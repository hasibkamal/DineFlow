<?php

namespace App\Modules\Print\Listeners;

use App\Modules\Order\Events\OrderCanceled;
use App\Modules\Order\Events\OrderPaid;
use App\Modules\Print\Services\PrintJobService;

/**
 * A paid or cancelled order no longer needs its unprinted kitchen tickets and bills.
 */
class DismissOrderTickets
{
    public function __construct(private PrintJobService $printJobs) {}

    public function handle(OrderPaid|OrderCanceled $event): void
    {
        $this->printJobs->dismissFor($event->order);
    }
}
