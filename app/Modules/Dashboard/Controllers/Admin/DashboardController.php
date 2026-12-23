<?php

namespace App\Modules\Dashboard\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Modules\Dashboard\Services\CoreDashboardService;
use App\Modules\Order\Enums\ListPeriod;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(private readonly CoreDashboardService $service) {}

    /**
     * The dashboard for the picked period (today unless another one is picked).
     */
    public function index(Request $request): Response
    {
        $this->authorize('viewCoreDashboard');

        $period = ListPeriod::tryFrom((string) $request->query('period', ListPeriod::Today->value)) ?? ListPeriod::Today;
        [$from, $to] = $period->range($request->query('from'), $request->query('to'));
        $from ??= $to ?? Carbon::today()->toDateString();
        $to ??= Carbon::today()->toDateString();

        if ($from > $to) {
            [$from, $to] = [$to, $from];
        }

        $dashboard = $this->service->getDashboard(Carbon::parse($from), Carbon::parse($to));

        return Inertia::render('Dashboard/Admin/core/Index', [
            'dashboard' => $dashboard->toArray(),
            'filters' => ['period' => $period->value, 'from' => $from, 'to' => $to],
        ]);
    }
}
