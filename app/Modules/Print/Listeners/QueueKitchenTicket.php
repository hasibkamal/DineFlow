<?php

namespace App\Modules\Print\Listeners;

use App\Modules\CMS\Models\Configuration;
use App\Modules\Order\Events\RoundPlaced;
use App\Modules\Print\Enums\PrintKind;
use App\Modules\Print\Services\PrintJobService;

/**
 * Every round gets a kitchen ticket. It goes to the printer straight away when "Print kitchen
 * tickets automatically" is on (the default), otherwise it waits under Print requests.
 */
class QueueKitchenTicket
{
    public function __construct(private PrintJobService $printJobs) {}

    public function handle(RoundPlaced $event): void
    {
        $this->printJobs->request(
            $event->round->order,
            PrintKind::Kitchen,
            $event->round->id,
            user: $event->staff,
            send: (bool) (Configuration::query()->value('auto_print_kitchen') ?? true),
        );
    }
}
