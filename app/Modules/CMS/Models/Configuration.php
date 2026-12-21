<?php

namespace App\Modules\CMS\Models;

use App\Models\User;
use App\Modules\CMS\Database\Factories\ConfigurationFactory;
use App\Modules\CMS\Enums\ConfigurationStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'restaurant_name',
    'logo',
    'registration_number',
    'receipt_footer',
    'receipt_credit',
    'tax_dine_in',
    'tax_takeout',
    'paper_width',
    'auto_print_kitchen',
    'auto_print_receipt',
    'kitchen_prices',
    'status',
    'is_archive',
    'created_by',
    'updated_by',
])]
class Configuration extends Model
{
    use HasFactory, SoftDeletes;

    protected static function booted(): void
    {
        bootModel(static::class);
    }

    protected function casts(): array
    {
        return [
            'is_archive' => 'boolean',
            'tax_dine_in' => 'integer',
            'tax_takeout' => 'integer',
            'paper_width' => 'integer',
            'auto_print_kitchen' => 'boolean',
            'auto_print_receipt' => 'boolean',
            'kitchen_prices' => 'boolean',
            'status' => ConfigurationStatus::class,
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
            'deleted_at' => 'datetime',
        ];
    }

    protected static function newFactory(): ConfigurationFactory
    {
        return ConfigurationFactory::new();
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('status', ConfigurationStatus::Active);
    }

    public function scopeWithoutArchived(Builder $query): Builder
    {
        return $query->where('is_archive', 0);
    }

    protected function logo(): Attribute
    {
        return Attribute::make(
            get: fn (?string $value) => $value
                ? ltrim($value, '/')
                : null,
        );
    }
}
