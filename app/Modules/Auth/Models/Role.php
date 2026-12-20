<?php

namespace App\Modules\Auth\Models;

use App\Modules\User\Enums\UserType;
use Illuminate\Database\Eloquent\Builder;
use Spatie\Permission\Models\Role as SpatieRole;

/**
 * Application Role model.
 *
 * Extends Spatie's base Role model with the application-specific `type`
 * column (core, company, customer, vendor), used to scope roles to a user type.
 *
 * @property UserType $type
 */
class Role extends SpatieRole
{
    /** @var array<string, string> */
    protected $casts = [
        'type' => UserType::class,
    ];

    /**
     * Scope a query to roles of the given type.
     */
    public function scopeOfType(Builder $query, UserType|string $type): Builder
    {
        return $query->where('type', $type instanceof UserType ? $type->value : $type);
    }
}
