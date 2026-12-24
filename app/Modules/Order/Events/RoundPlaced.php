<?php

namespace App\Modules\Order\Events;

use App\Models\User;
use App\Modules\Order\Models\OrderRound;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

/**
 * A batch of items was sent to the kitchen for a table. Fired inside the order transaction,
 * so listeners' writes commit or roll back with the round.
 */
class RoundPlaced
{
    use Dispatchable, SerializesModels;

    public function __construct(
        public OrderRound $round,
        public User $staff,
    ) {}
}
