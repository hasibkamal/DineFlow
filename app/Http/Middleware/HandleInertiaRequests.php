<?php

namespace App\Http\Middleware;

use App\Models\User;
use App\Modules\Auth\Policies\RolePolicy;
use App\Modules\Order\Enums\OrderPermission;
use App\Modules\Order\Enums\OrderStatus;
use App\Modules\Order\Models\Order;
use App\Modules\Print\Repositories\PrintJobRepository;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default. The storefront category menu is skipped on
     * admin pages, which never show it.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user()?->loadMissing('profile');

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $user,
                'permissions' => $user ? $this->permissionsFor($user) : [],
                'roles' => $user ? $user->getRoleNames()->values()->all() : [],
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'categoryMenu' => fn () => $request->is('admin', 'admin/*') ? [] : categoryMenu(),
            'configuration' => configuration(),
            'adminCounts' => fn () => $this->adminCounts($request, $user),
        ];
    }

    /**
     * Permission names the user holds via their roles, plus a synthetic 'user-roles.access' flag
     * when RolePolicy::assignmentScopeFor() lets them manage someone's roles (it shows the User Roles menu).
     *
     * @return list<string>
     */
    private function permissionsFor(User $user): array
    {
        $permissions = $user->getPermissionsViaRoles()->pluck('name');

        if (app(RolePolicy::class)->assignmentScopeFor($user) !== null) {
            $permissions->push('user-roles.access');
        }

        return $permissions->values()->all();
    }

    /**
     * The order counts the admin sidebar shows as badges, only on admin pages and for users who see orders.
     *
     * @return array{pending: int, cancelRequests: int, printRequests: int}|null
     */
    private function adminCounts(Request $request, ?User $user): ?array
    {
        if (! $request->is('admin', 'admin/*') || ! $user?->can(OrderPermission::OrderView->value)) {
            return null;
        }

        $counts = Order::query()
            ->withoutArchived()
            ->whereIn('order_status', OrderStatus::open())
            ->selectRaw('order_status, COUNT(*) as count')
            ->groupBy('order_status')
            ->pluck('count', 'order_status');

        // Pending orders lists every open order, cancel requests included.
        return [
            'pending' => (int) $counts->sum(),
            'cancelRequests' => (int) ($counts[OrderStatus::CancelRequest->value] ?? 0),
            'printRequests' => app(PrintJobRepository::class)->openCount(),
        ];
    }
}
