<?php

namespace App\Modules\Print\Policies;

use App\Models\User;
use App\Modules\Order\Enums\OrderPermission;
use App\Modules\Print\Models\PrintJob;

/**
 * Tickets are printed for orders, so printing follows the order permissions: whoever sees the
 * orders sees the print requests, whoever edits orders prints their tickets.
 */
class PrintJobPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can(OrderPermission::OrderView->value);
    }

    /**
     * Send a new ticket for an order to the printer.
     */
    public function create(User $user): bool
    {
        return $user->can(OrderPermission::OrderEdit->value);
    }

    /**
     * Print the ticket again, or mark it done.
     */
    public function update(User $user, PrintJob $printJob): bool
    {
        return $user->can(OrderPermission::OrderEdit->value);
    }
}
