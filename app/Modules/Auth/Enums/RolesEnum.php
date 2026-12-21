<?php

namespace App\Modules\Auth\Enums;

use App\Modules\User\Enums\UserType;

/**
 * Application roles, grouped by the {@see UserType} they belong to.
 *
 * Case values are the exact strings stored in `roles.name`. Super Admin,
 * Developer and Manager are admin roles; Staff is the staff role.
 */
enum RolesEnum: string
{
    // Admin roles
    case SuperAdmin = 'Super Admin';
    case Developer = 'Developer';
    case Manager = 'Manager';

    // Staff roles
    case Staff = 'Staff';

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
     * Roles that only Super Admin and Developer may give, and that the users list never changes.
     *
     * @return array<int, string>
     */
    public static function protectedValues(): array
    {
        return [self::SuperAdmin->value, self::Developer->value];
    }

    /**
     * The user type this role belongs to.
     */
    public function type(): UserType
    {
        return match ($this) {
            self::SuperAdmin, self::Developer, self::Manager => UserType::Admin,
            self::Staff => UserType::Staff,
        };
    }
}
