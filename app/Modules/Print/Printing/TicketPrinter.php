<?php

namespace App\Modules\Print\Printing;

use App\Modules\Print\Models\PrintJob;

/**
 * Sends a print job's ticket to a printer. Throw when the printer does not take it, so the
 * queue retries the job and finally marks it failed.
 */
interface TicketPrinter
{
    public function print(PrintJob $printJob): void;
}
