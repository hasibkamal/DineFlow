<?php

namespace App\Modules\Auth\DTOs;

use App\Modules\User\Enums\UserType;

/**
 * Describes which users and role type an actor may assign roles to, as
 * resolved by RolePolicy::assignmentScopeFor().
 *
 * `unrestricted` covers Super Admin / Developer (any user, any role type).
 * Otherwise `userType` (and, where relevant, `companyId`/`vendorId`) narrow
 * the actor to a single user type and, for Company/Vendor Admins, a single
 * owning company or vendor.
 */
readonly class RoleAssignmentScopeDTO
{
    public function __construct(
        public bool $unrestricted,
        public ?UserType $userType = null,
        public ?int $companyId = null,
        public ?int $vendorId = null,
    ) {}
}
