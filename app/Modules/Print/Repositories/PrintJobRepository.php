<?php

namespace App\Modules\Print\Repositories;

use App\Modules\Order\Models\Order;
use App\Modules\Print\Enums\PrintKind;
use App\Modules\Print\Enums\PrintStatus;
use App\Modules\Print\Models\PrintJob;
use Illuminate\Database\Eloquent\Collection;

class PrintJobRepository
{
    /**
     * Jobs that still need printing, oldest first.
     *
     * @return Collection<int, PrintJob>
     */
    public function open(): Collection
    {
        return PrintJob::query()
            ->open()
            ->live()
            ->oldest('id')
            ->get();
    }

    /**
     * Kitchen tickets printed or marked done today, newest first.
     *
     * @return Collection<int, PrintJob>
     */
    public function recentlyPrinted(int $limit = 5): Collection
    {
        return PrintJob::query()
            ->where('print_status', PrintStatus::Printed)
            ->where('kind', PrintKind::Kitchen)
            ->where('printed_at', '>=', today())
            ->live()
            ->latest('printed_at')
            ->latest('id')
            ->limit($limit)
            ->get();
    }

    public function openCount(): int
    {
        return PrintJob::query()->open()->live()->count();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): PrintJob
    {
        return PrintJob::create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(PrintJob $printJob, array $data): bool
    {
        return $printJob->update($data);
    }

    /**
     * Close the order's open jobs of the given kinds without printing them.
     *
     * @param  list<PrintKind>  $kinds
     */
    public function dismissOpen(Order $order, array $kinds): int
    {
        return PrintJob::query()
            ->where('order_id', $order->id)
            ->whereIn('kind', $kinds)
            ->open()
            ->update(['print_status' => PrintStatus::Dismissed]);
    }
}
