<?php

namespace App\Modules\CMS\Policies;

use App\Models\User;
use App\Modules\CMS\Enums\CmsPermission;
use App\Modules\CMS\Models\Table;

class TablePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can(CmsPermission::TableView->value);
    }

    public function view(User $user, Table $table): bool
    {
        return $user->can(CmsPermission::TableView->value);
    }

    public function create(User $user): bool
    {
        return $user->can(CmsPermission::TableCreate->value);
    }

    public function update(User $user, Table $table): bool
    {
        return $user->can(CmsPermission::TableEdit->value);
    }

    public function delete(User $user, Table $table): bool
    {
        return $user->can(CmsPermission::TableDelete->value);
    }

    public function restore(User $user, Table $table): bool
    {
        return $user->can(CmsPermission::TableDelete->value);
    }

    public function forceDelete(User $user, Table $table): bool
    {
        return $user->can(CmsPermission::TableDelete->value);
    }

    public function toggleActive(User $user, Table $table): bool
    {
        return $user->can(CmsPermission::TableEdit->value);
    }
}
