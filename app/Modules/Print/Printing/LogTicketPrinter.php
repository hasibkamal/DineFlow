<?php

namespace App\Modules\Print\Printing;

use App\Modules\Print\Models\PrintJob;
use Illuminate\Support\Facades\Log;

/**
 * The default printer: writes each ticket to the log. Bind another `TicketPrinter` in
 * `PrintServiceProvider` to drive a real receipt printer.
 */
class LogTicketPrinter implements TicketPrinter
{
    public function __construct(private TicketText $text) {}

    public function print(PrintJob $printJob): void
    {
        Log::info("Print job {$printJob->id}, {$printJob->copies} cop".($printJob->copies === 1 ? 'y' : 'ies').":\n".$this->text->render($printJob));
    }
}
