<?php

namespace App\Modules\Report\Models;

use App\Models\User;
use App\Modules\Report\Database\Factories\DailyCloseFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * A day's close: the sales when it was closed and the cash counted in the drawer.
 */
#[Fillable([
    'business_date',
    'orders_count',
    'sales_total',
    'cash_total',
    'card_total',
    'paypay_total',
    'uber_total',
    'opening_cash',
    'expected_cash',
    'counted_cash',
    'difference',
    'cash_counts',
    'note',
    'closed_by',
    'closed_at',
    'status',
    'is_archive',
    'created_by',
    'updated_by',
])]
class DailyClose extends Model
{
    use HasFactory, SoftDeletes;

    protected static function booted(): void
    {
        bootModel(static::class);
    }

    protected function casts(): array
    {
        return [
            'business_date' => 'date',
            'orders_count' => 'integer',
            'sales_total' => 'integer',
            'cash_total' => 'integer',
            'card_total' => 'integer',
            'paypay_total' => 'integer',
            'uber_total' => 'integer',
            'opening_cash' => 'integer',
            'expected_cash' => 'integer',
            'counted_cash' => 'integer',
            'difference' => 'integer',
            'cash_counts' => 'array',
            'closed_at' => 'datetime',
            'is_archive' => 'boolean',
        ];
    }

    protected static function newFactory(): DailyCloseFactory
    {
        return DailyCloseFactory::new();
    }

    public function closer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'closed_by');
    }
}
