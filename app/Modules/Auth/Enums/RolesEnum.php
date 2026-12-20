<?php

namespace App\Modules\Auth\Enums;

use App\Modules\User\Enums\UserType;

/**
 * Application roles enumeration.
 *
 * Centralized role definitions for the entire ERP application, grouped by
 * the {@see UserType} they belong to. Case values are the exact strings
 * stored in `roles.name`; since the "Sales Manager"/"Sales Executive"/
 * "Accounts Officer" titles are shared by Core staff and Vendor portal
 * users, the Vendor-side cases are prefixed to stay unique — Spatie
 * resolves roles by name + guard only, ignoring the `type` column.
 */
enum RolesEnum: string
{
    // Core roles
    case SuperAdmin = 'Super Admin';
    case Developer = 'Developer';
    case Admin = 'Admin';

    /**
     * Get all available role values.
     *
     * @return array<int, string>
     */
    public static function allValues(): array
    {
        return array_map(static fn (self $case) => $case->value, self::cases());
    }

    /**
     * Get the roles belonging to a given user type.
     *
     * @return array<int, self>
     */
    public static function forType(UserType $type): array
    {
        return array_values(array_filter(
            self::cases(),
            static fn (self $case) => $case->type() === $type,
        ));
    }

    /**
     * The user type this role belongs to.
     */
    public function type(): UserType
    {
        return match ($this) {
            self::SuperAdmin => UserType::Core,
            self::Developer => UserType::Core,
            self::Admin => UserType::Core,
        };
    }
}
