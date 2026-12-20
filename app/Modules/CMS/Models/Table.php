<?php

namespace App\Modules\CMS\Models;

use App\Models\User;
use App\Modules\CMS\Database\Factories\TableFactory;
use App\Modules\CMS\Enums\TableStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'number',
    'status',
    'is_archive',
    'created_by',
    'updated_by',
    'deleted_by',
])]
class Table extends Model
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
            'number' => 'string',
            'is_archive' => 'boolean',
            'status' => TableStatus::class,
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
            'deleted_at' => 'datetime',
        ];
    }

    protected static function newFactory(): TableFactory
    {
        return TableFactory::new();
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
        return $query->where('status', TableStatus::Active);
    }

    /**
     * Order table numbers naturally: 1 to 9, then 10 and 1A, rather than 1, 10, 1A, 2.
     */
    public function scopeOrderByNumber(Builder $query, string $direction = 'asc'): Builder
    {
        $direction = strtolower($direction) === 'desc' ? 'desc' : 'asc';

        return $query->orderByRaw("LENGTH(number) {$direction}")->orderBy('number', $direction);
    }

    /**
     * Match the table number.
     */
    public function scopeSearch(Builder $query, string $search): Builder
    {
        return $query->where('number', 'like', "%{$search}%");
    }

    public function scopeWithoutArchived(Builder $query): Builder
    {
        return $query->where('is_archive', 0);
    }
}
