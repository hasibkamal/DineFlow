<?php

namespace App\Modules\Order\Models;

use App\Models\User;
use App\Modules\Order\Database\Factories\OrderFactory;
use App\Modules\Order\Enums\OrderStatus;
use App\Modules\Order\Enums\PaymentStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'tracking_number',
    'user_id',
    'order_type',
    'table_number',
    'total_amount',
    'paid_amount',
    'payment_method',
    'card_amount',
    'cash_amount',
    'paypay_amount',
    'payment_status',
    'order_status',
    'cancel_reason',
    'order_date',
    'paid_at',
    'print_request',
    'status',
    'is_archive',
    'created_by',
    'updated_by',
    'deleted_by',
])]
class Order extends Model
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
            'total_amount' => 'decimal:2',
            'paid_amount' => 'decimal:2',
            'card_amount' => 'decimal:2',
            'cash_amount' => 'decimal:2',
            'paypay_amount' => 'decimal:2',
            'payment_status' => PaymentStatus::class,
            'order_status' => OrderStatus::class,
            'order_date' => 'datetime',
            'paid_at' => 'datetime',
            'print_request' => 'boolean',
            'is_archive' => 'boolean',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
            'deleted_at' => 'datetime',
        ];
    }

    protected static function newFactory(): OrderFactory
    {
        return OrderFactory::new();
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function rounds(): HasMany
    {
        return $this->hasMany(OrderRound::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    /**
     * Match the tracking number, table number or the staff member's name.
     */
    public function scopeSearch(Builder $query, string $search): Builder
    {
        return $query->where(function (Builder $q) use ($search) {
            $q->where('tracking_number', 'like', "%{$search}%")
                ->orWhere('table_number', 'like', "%{$search}%")
                ->orWhereHas('user', fn (Builder $user) => $user->where('name', 'like', "%{$search}%"));
        });
    }

    public function scopeWithoutArchived(Builder $query): Builder
    {
        return $query->where('is_archive', 0);
    }
}
