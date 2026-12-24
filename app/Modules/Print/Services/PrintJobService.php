<?php

namespace App\Modules\Print\Services;

use App\Models\User;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderRound;
use App\Modules\Print\Enums\PrintKind;
use App\Modules\Print\Enums\PrintStatus;
use App\Modules\Print\Jobs\SendPrintJob;
use App\Modules\Print\Models\PrintJob;
use App\Modules\Print\Repositories\PrintJobRepository;
use Illuminate\Support\Facades\DB;

/**
 * Every ticket the restaurant prints goes through here: it is stored as a print job and
 * dispatched to the queue, where `SendPrintJob` hands it to the printer.
 */
class PrintJobService
{
    public function __construct(
        private PrintJobRepository $repository,
    ) {}

    /**
     * Store a print job and, unless `$send` is false, queue it for the printer. A job that isn't
     * sent waits under Print requests until someone prints it or marks it done.
     */
    public function request(Order $order, PrintKind $kind, ?int $roundId = null, int $copies = 1, ?User $user = null, bool $send = true): PrintJob
    {
        $printJob = $this->repository->create([
            'order_id' => $order->id,
            'round_id' => $roundId,
            'user_id' => $user?->id,
            'kind' => $kind,
            'copies' => $copies,
            'print_status' => PrintStatus::Waiting,
        ]);

        if ($send) {
            $this->send($printJob);
        }

        return $printJob;
    }

    /**
     * Queue the job for the printer, once the surrounding transaction (if any) has committed.
     */
    public function send(PrintJob $printJob): void
    {
        $this->repository->update($printJob, ['print_status' => PrintStatus::Queued, 'error' => null]);

        SendPrintJob::dispatch($printJob)->afterCommit();
    }

    /**
     * Print a job again: a job already on the queue is left alone (so it doesn't print twice),
     * a waiting or failed one is queued again, and a closed one is copied into a new job.
     */
    public function reprint(PrintJob $printJob, ?User $user = null): PrintJob
    {
        if ($printJob->print_status === PrintStatus::Queued) {
            return $printJob;
        }

        if (in_array($printJob->print_status, PrintStatus::open(), true)) {
            $this->send($printJob);

            return $printJob;
        }

        return $this->request($printJob->order, $printJob->kind, $printJob->round_id, $printJob->copies, $user);
    }

    /**
     * The ticket is out (or someone printed it another way): close the job, and for a kitchen
     * ticket mark its round, or every round of the order, as printed.
     */
    public function markPrinted(PrintJob $printJob): void
    {
        DB::transaction(function () use ($printJob): void {
            $this->repository->update($printJob, [
                'print_status' => PrintStatus::Printed,
                'printed_at' => now(),
                'error' => null,
            ]);

            if ($printJob->kind === PrintKind::Kitchen) {
                OrderRound::query()
                    ->where('order_id', $printJob->order_id)
                    ->when($printJob->round_id, fn ($query) => $query->whereKey($printJob->round_id))
                    ->update(['is_printed' => true]);
            }
        });
    }

    /**
     * The printer gave up on a queued job. A job closed in the meantime (marked done, dismissed)
     * keeps its status.
     */
    public function markFailed(PrintJob $printJob, string $error): void
    {
        if ($printJob->refresh()->print_status !== PrintStatus::Queued) {
            return;
        }

        $this->repository->update($printJob, [
            'print_status' => PrintStatus::Failed,
            'error' => mb_strimwidth($error, 0, 255),
        ]);
    }

    /**
     * Close a job without printing it.
     */
    public function dismiss(PrintJob $printJob): void
    {
        $this->repository->update($printJob, ['print_status' => PrintStatus::Dismissed]);
    }

    /**
     * Once an order is paid or cancelled its unprinted kitchen tickets and bills are no longer
     * needed. Cancel tickets and receipts still print.
     */
    public function dismissFor(Order $order): void
    {
        $this->repository->dismissOpen($order, [PrintKind::Kitchen, PrintKind::Bill]);
    }
}
