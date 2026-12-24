<?php

namespace App\Modules\Print\Enums;

/**
 * Where a print job is: waiting for someone to print it, queued for the printer, printed,
 * failed after its retries, or dismissed because the order was paid or cancelled first.
 */
enum PrintStatus: string
{
    case Waiting = 'waiting';
    case Queued = 'queued';
    case Printed = 'printed';
    case Failed = 'failed';
    case Dismissed = 'dismissed';

    public function label(): string
    {
        return match ($this) {
            self::Waiting => 'Waiting',
            self::Queued => 'Sending',
            self::Printed => 'Printed',
            self::Failed => 'Not printed',
            self::Dismissed => 'Dismissed',
        };
    }

    /**
     * Statuses of a job that still needs printing, shown under Print requests.
     *
     * @return list<self>
     */
    public static function open(): array
    {
        return [self::Waiting, self::Queued, self::Failed];
    }
}
