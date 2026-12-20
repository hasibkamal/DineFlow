<?php

namespace App\Modules\Order\Enums;

enum OrderStatus: string
{
    case Pending = 'pending';
    case Prepare = 'prepare';
    case Completed = 'completed';
    case CancelRequest = 'cancel-request';
    case Canceled = 'canceled';

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Pending',
            self::Prepare => 'Preparing',
            self::Completed => 'Completed',
            self::CancelRequest => 'Cancel requested',
            self::Canceled => 'Canceled',
        };
    }

    /**
     * Statuses of an order that is still running, so its table counts as occupied.
     *
     * @return list<self>
     */
    public static function open(): array
    {
        return [self::Pending, self::Prepare, self::CancelRequest];
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(
            static fn (self $case) => ['value' => $case->value, 'label' => $case->label()],
            self::cases(),
        );
    }

    /**
     * @return array<int, string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
