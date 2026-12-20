<?php

namespace App\Modules\Dashboard\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Modules\Dashboard\Services\CoreDashboardService;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(private readonly CoreDashboardService $service) {}

    public function index(): Response
    {
        $this->authorize('viewCoreDashboard');

        $dashboard = $this->service->getDashboard();

        return Inertia::render('Dashboard/Admin/core/Index', [
            'dashboard' => $dashboard->toArray(),
        ]);
    }
}
