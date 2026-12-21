<?php

namespace App\Modules\User\Enums;

use App\Modules\Auth\Enums\RolesEnum;

/**
 * The two kinds of user: admins run the restaurant from the admin, staff take orders on the staff screen.
 */
enum UserType: string
{
    case Admin = 'admin';
    case Staff = 'staff';

    public function label(): string
    {
        return match ($this) {
            self::Admin => 'Admin',
            self::Staff => 'Staff',
        };
    }

    /**
     * The role a user of this type gets when added from the users list.
     */
    public function defaultRole(): RolesEnum
    {
        return match ($this) {
            self::Admin => RolesEnum::Manager,
            self::Staff => RolesEnum::Staff,
        };
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(
            static fn (self $case) => ['value' => $case->value, 'label' => $case->label()],
            self::cases(),
        );
    }
}
