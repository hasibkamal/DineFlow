<?php

namespace App\Modules\Order\Policies;

use App\Models\User;
use App\Modules\Order\Enums\OrderPermission;
use App\Modules\Order\Models\Order;
use App\Modules\User\Enums\UserType;

class OrderPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can(OrderPermission::OrderView->value);
    }

    public function view(User $user, Order $order): bool
    {
        return $user->can(OrderPermission::OrderView->value);
    }

    /**
     * Admin and staff users both take orders on the staff ordering screen.
     */
    public function create(User $user): bool
    {
        return in_array($user->type, [UserType::Admin, UserType::Staff], true);
    }

    public function update(User $user, Order $order): bool
    {
        return $user->can(OrderPermission::OrderEdit->value);
    }

    public function delete(User $user, Order $order): bool
    {
        return $user->can(OrderPermission::OrderDelete->value);
    }

    public function restore(User $user, Order $order): bool
    {
        return $user->can(OrderPermission::OrderDelete->value);
    }

    public function forceDelete(User $user, Order $order): bool
    {
        return $user->can(OrderPermission::OrderDelete->value);
    }

    public function requestPrint(User $user, Order $order): bool
    {
        return $user->can(OrderPermission::OrderEdit->value);
    }

    /**
     * Enter a day's Uber sales on the transactions page.
     */
    public function addUberSales(User $user): bool
    {
        return $user->can(OrderPermission::OrderEdit->value);
    }
}
