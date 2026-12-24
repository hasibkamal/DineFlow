<?php

namespace App\Modules\Print\Models;

use App\Models\User;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Models\OrderRound;
use App\Modules\Print\Database\Factories\PrintJobFactory;
use App\Modules\Print\Enums\PrintKind;
use App\Modules\Print\Enums\PrintStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * One ticket sent to the printer: a kitchen ticket for a round (or the whole order), a guest bill,
 * a receipt or a cancel ticket. `SendPrintJob` prints it on the queue.
 */
#[Fillable([
    'order_id',
    'round_id',
    'user_id',
    'kind',
    'copies',
    'print_status',
    'attempts',
    'error',
    'printed_at',
    'status',
    'is_archive',
    'created_by',
    'updated_by',
    'deleted_by',
])]
class PrintJob extends Model
{
    use HasFactory, SoftDeletes;

    protected static function booted(): void
    {
        bootModel(static::class);
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'kind' => PrintKind::class,
            'print_status' => PrintStatus::class,
            'copies' => 'integer',
            'attempts' => 'integer',
            'printed_at' => 'datetime',
            'is_archive' => 'boolean',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
            'deleted_at' => 'datetime',
        ];
    }

    protected static function newFactory(): PrintJobFactory
    {
        return PrintJobFactory::new();
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function round(): BelongsTo
    {
        return $this->belongsTo(OrderRound::class, 'round_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Jobs whose order (and, for a one-round ticket, round) still exists: deleting an order or
     * removing a round's last item leaves nothing to print.
     */
    public function scopeLive(Builder $query): Builder
    {
        return $query->whereHas('order')
            ->where(fn (Builder $query) => $query->whereNull('round_id')->orWhereHas('round'));
    }

    /**
     * Jobs that still need printing.
     */
    public function scopeOpen(Builder $query): Builder
    {
        return $query->whereIn('print_status', PrintStatus::open());
    }
}
