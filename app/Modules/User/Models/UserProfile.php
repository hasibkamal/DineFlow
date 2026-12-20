<?php

namespace App\Modules\User\Models;

use App\Models\User;
use App\Modules\User\Database\Factories\UserProfileFactory;
use App\Modules\User\Enums\UserStatus;
use App\Modules\User\Enums\UserType;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'user_id',
    'customer_id',
    'company_id',
    'vendor_id',
    'designation',
    'code',
    'alternative_email',
    'alternative_phone',
    'dob',
    'blood_group',
    'nid',
    'passport',
    'birth_certificate',
    'tin',
    'photo',
    'address',
    'post_code',
    'division',
    'city',
    'area',
    'zone',
    'country',
    'preferred_language',
    'last_login_at',
    'last_login_ip',
    'remarks',
    // Audit columns added by the defaultFields() macro
    'status',
    'is_archive',
    'created_by',
    'updated_by',
    'deleted_by',
    // NOTE: 'type', 'name', 'email', 'phone', 'email_verified_at',
    // 'phone_verified_at' live on the users table — NOT on user_profiles.
])]
class UserProfile extends Model
{
    use HasFactory, SoftDeletes;

    protected static function booted(): void
    {
        bootModel(static::class);
    }

    protected function casts(): array
    {
        return [
            'status' => UserStatus::class,
            'is_archive' => 'boolean',
            'dob' => 'date:Y-m-d',
            'last_login_at' => 'datetime',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
            'deleted_at' => 'datetime',
        ];
    }

    protected static function newFactory(): UserProfileFactory
    {
        return UserProfileFactory::new();
    }

    /**
     * The user this profile belongs to.
     * Always eager-load: UserProfile::with('user')->...
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // ---------- Scopes ----------

    public function scopeType(Builder $query, UserType $type): Builder
    {
        return $query->whereHas('user', fn (Builder $q) => $q->where('type', $type));
    }

    /**
     * Search across user_profiles and the related users table.
     */
    public function scopeSearch(Builder $query, string $search): Builder
    {
        return $query->where(function (Builder $q) use ($search) {
            $q->where('alternative_email', 'like', "%{$search}%")
                ->orWhere('alternative_phone', 'like', "%{$search}%")
                ->orWhereHas('user', function (Builder $u) use ($search) {
                    $u->where('email', 'like', "%{$search}%")
                        ->orWhere('name', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%");
                });
        });
    }

    public function scopeByCountry(Builder $query, string $country): Builder
    {
        return $query->where('country', $country);
    }

    public function scopeByCity(Builder $query, string $city): Builder
    {
        return $query->where('city', $city);
    }

    public function scopeWithoutArchived(Builder $query): Builder
    {
        return $query->where('is_archive', 0);
    }
}
