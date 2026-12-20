<?php

namespace App\Modules\CMS\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Modules\Dashboard\Enums\DashboardPermission;
use App\Modules\Order\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Staff settings: language, kitchen ticket, password and sign out.
 */
class SettingsController extends Controller
{
    public function index(Request $request): Response
    {
        $this->authorize('create', Order::class);

        return Inertia::render('CMS/Frontend/settings/Index', [
            'staff' => ['name' => $request->user()->name],
            'canAccessAdmin' => $request->user()->can(DashboardPermission::CoreView->value),
        ]);
    }
}
