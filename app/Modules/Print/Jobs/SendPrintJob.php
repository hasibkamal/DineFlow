<?php

namespace App\Modules\Print\Jobs;

use App\Modules\Print\Enums\PrintStatus;
use App\Modules\Print\Models\PrintJob;
use App\Modules\Print\Printing\TicketPrinter;
use App\Modules\Print\Services\PrintJobService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Throwable;

/**
 * Hands a print job's ticket to the printer. A printer that does not answer is tried three
 * times; after that the job is marked failed and stays under Print requests.
 */
class SendPrintJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    /**
     * @var list<int>
     */
    public array $backoff = [5, 15];

    public bool $deleteWhenMissingModels = true;

    public function __construct(public PrintJob $printJob) {}

    public function handle(TicketPrinter $printer, PrintJobService $printJobs): void
    {
        if ($this->printJob->print_status !== PrintStatus::Queued) {
            return;
        }

        // The order was deleted, or the round lost its last item: there is nothing to print.
        if (! PrintJob::query()->whereKey($this->printJob->id)->live()->exists()) {
            $printJobs->dismiss($this->printJob);

            return;
        }

        $this->printJob->increment('attempts');

        $printer->print($this->printJob);

        $printJobs->markPrinted($this->printJob);
    }

    public function failed(?Throwable $exception): void
    {
        app(PrintJobService::class)->markFailed($this->printJob, $exception?->getMessage() ?: 'The printer did not respond.');
    }
}
