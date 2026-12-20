<?php

namespace App\Models;

use App\Modules\Auth\Database\Factories\UserFactory;
use App\Modules\Notification\Events\SendResetPasswordNotification;
use App\Modules\Notification\Events\SendVerificationNotification;
use App\Modules\User\Enums\UserType;
use App\Modules\User\Models\UserProfile;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Fortify\TwoFactorAuthenticatable;
use Laravel\Sanctum\HasApiTokens;
use Spatie\Permission\Traits\HasRoles;

#[Fillable([
    'type',
    'name',
    'email',
    'phone',
    'password',
    'last_login_at',
])]
#[Hidden([
    'password',
    'remember_token',
    'two_factor_secret',
    'two_factor_recovery_codes',
])]
class User extends Authenticatable implements MustVerifyEmail
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens;

    use HasFactory;
    use HasRoles;
    use Notifiable;
    use TwoFactorAuthenticatable;

    /**
     * Create a new factory instance for the model.
     */
    protected static function newFactory(): UserFactory
    {
        return UserFactory::new();
    }

    /**
     * Attribute casting definitions.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'type' => UserType::class,
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
            'last_login_at' => 'datetime',
        ];
    }

    /**
     * Called by the password broker once Fortify's forgot-password route has
     * issued a reset token; the Notification module delivers the reset link.
     *
     * @param  string  $token
     */
    public function sendPasswordResetNotification($token): void
    {
        SendResetPasswordNotification::dispatch($this, $token);
    }

    /**
     * Called by Laravel's built-in Registered listener when a user signs up,
     * and by Fortify's "resend verification email" route; the Notification
     * module delivers the signed verification link.
     */
    public function sendEmailVerificationNotification(): void
    {
        SendVerificationNotification::dispatch($this);
    }

    public function type(): UserType
    {
        return $this->type;
    }

    /**
     * The profile record for this user.
     */
    public function profile(): HasOne
    {
        return $this->hasOne(UserProfile::class);
    }
}
