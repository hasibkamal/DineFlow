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
    'name',
    'description',
    'logo',
    'favicon',
    'website',
    'email',
    'phone',
    'address',
    'copyright',
    'facebook',
    'youtube',
    'twitter',
    'instagram',
    'linkedin',
    'pinterest',
    'google_plus',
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

    public function socialLinks(): array
    {
        return array_filter([
            'facebook' => $this->facebook,
            'youtube' => $this->youtube,
            'twitter' => $this->twitter,
            'instagram' => $this->instagram,
            'linkedin' => $this->linkedin,
            'pinterest' => $this->pinterest,
            'google_plus' => $this->google_plus,
        ]);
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

    protected function favicon(): Attribute
    {
        return Attribute::make(
            get: fn (?string $value) => $value
                ? ltrim($value, '/')
                : null,
        );
    }
}
