<?php

namespace App\Modules\Auth\DTOs;

use App\Modules\User\Enums\UserType;

/**
 * Describes which users and role type an actor may assign roles to, as
 * resolved by RolePolicy::assignmentScopeFor().
 *
 * `unrestricted` covers Super Admin / Developer (any user, any role type).
 * Otherwise `userType` narrows the actor to a single user type; null means
 * every type (a Manager), still without Super Admin/Developer roles.
 */
readonly class RoleAssignmentScopeDTO
{
    public function __construct(
        public bool $unrestricted,
        public ?UserType $userType = null,
    ) {}
}
