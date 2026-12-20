<?php

namespace App\Modules\User\Policies;

use App\Models\User;
use App\Modules\User\Enums\UserPermission;
use App\Modules\User\Enums\UserType;
use App\Modules\User\Models\UserProfile;

class UserProfilePolicy
{
    public function viewAny(User $user): bool
    {
        if (! $user->can(UserPermission::UserViewAll->value) && ! $user->can(UserPermission::UserView->value)) {
            return false;
        }

        return $this->withinScope($user);
    }

    public function view(User $user, UserProfile $userProfile): bool
    {
        if (! $user->can(UserPermission::UserView->value)) {
            return false;
        }

        return $this->withinScope($user, $userProfile);
    }

    public function create(User $user): bool
    {
        return $user->can(UserPermission::UserCreate->value) && $this->withinScope($user);
    }

    public function update(User $user, UserProfile $userProfile): bool
    {
        return $user->can(UserPermission::UserEdit->value) && $this->withinScope($user, $userProfile);
    }

    public function delete(User $user, UserProfile $userProfile): bool
    {
        return $user->can(UserPermission::UserDelete->value) && $this->withinScope($user, $userProfile);
    }

    /**
     * Determine whether the user can bulk-delete user profiles.
     * Used for the index page's multi-select delete action, which has
     * no single model instance to authorize against.
     */
    public function deleteAny(User $user): bool
    {
        return $user->can(UserPermission::UserDelete->value) && $this->withinScope($user);
    }

    public function restore(User $user, UserProfile $userProfile): bool
    {
        return $user->can(UserPermission::UserDelete->value) && $this->withinScope($user, $userProfile);
    }

    public function forceDelete(User $user, UserProfile $userProfile): bool
    {
        return $user->can(UserPermission::UserDelete->value) && $this->withinScope($user, $userProfile);
    }

    /**
     * Determine whether the user can activate a user profile.
     */
    public function activate(User $user, UserProfile $userProfile): bool
    {
        return $user->can(UserPermission::UserEdit->value) && $this->withinScope($user, $userProfile);
    }

    /**
     * Determine whether the user can deactivate a user profile.
     */
    public function deactivate(User $user, UserProfile $userProfile): bool
    {
        return $user->can(UserPermission::UserEdit->value) && $this->withinScope($user, $userProfile);
    }

    /**
     * Determine whether the user can suspend a user profile.
     */
    public function suspend(User $user, UserProfile $userProfile): bool
    {
        return $user->can(UserPermission::UserEdit->value) && $this->withinScope($user, $userProfile);
    }

    /**
     * Resolve whether the actor's data scope covers user profiles.
     *
     * Only core users manage users; every other type has no management access.
     * Role-based authorization is enforced through permission checks.
     */
    private function withinScope(User $user, ?UserProfile $userProfile = null): bool
    {
        return $user->type === UserType::Core;
    }
}
