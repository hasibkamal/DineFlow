<?php

namespace App\Modules\Order\Models;

use App\Models\User;
use App\Modules\Order\Database\Factories\OrderRoundFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * A batch of items added to an order in one go; its items reference it through `round_id`.
 */
#[Fillable([
    'user_id',
    'order_id',
    'table_number',
    'is_printed',
    'status',
    'is_archive',
    'created_by',
    'updated_by',
    'deleted_by',
])]
class OrderRound extends Model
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
            'is_printed' => 'boolean',
            'is_archive' => 'boolean',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
            'deleted_at' => 'datetime',
        ];
    }

    protected static function newFactory(): OrderRoundFactory
    {
        return OrderRoundFactory::new();
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class, 'round_id');
    }
}
