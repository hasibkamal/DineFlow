<?php

namespace App\Modules\Report\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Modules\Order\Enums\ListPeriod;
use App\Modules\Report\Repositories\ReportRepository;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The sales reports: item wise sales, item summary and daily sales. Each sends every row of the
 * period; the page searches, sorts, pages, downloads and prints them.
 */
class ReportController extends Controller
{
    public function __construct(
        private ReportRepository $repository,
    ) {}

    /**
     * Items sold per day.
     */
    public function itemSales(Request $request): Response
    {
        return $this->itemReport($request, 'Report/Admin/item-sales/Index', byDay: true);
    }

    /**
     * Items sold over the period, with each item's share of sales.
     */
    public function itemSummary(Request $request): Response
    {
        return $this->itemReport($request, 'Report/Admin/item-summary/Index', byDay: false);
    }

    /**
     * Sales per day: restaurant and Uber, and the amount per payment method.
     */
    public function dailySales(Request $request): Response
    {
        $this->authorize('viewSales');

        [$period, $from, $to] = $this->period($request);

        return Inertia::render('Report/Admin/daily-sales/Index', [
            'rows' => $this->repository->dailySales($from, $to),
            'filters' => ['period' => $period, 'from' => $from, 'to' => $to],
        ]);
    }

    private function itemReport(Request $request, string $page, bool $byDay): Response
    {
        $this->authorize('viewSales');

        [$period, $from, $to] = $this->period($request);
        $categoryId = $this->id($request->query('category'));
        $productId = $this->id($request->query('product'));

        return Inertia::render($page, [
            'rows' => $this->repository->itemSales($from, $to, $categoryId, $productId, $byDay),
            'filters' => [
                'period' => $period,
                'from' => $from,
                'to' => $to,
                'category' => $categoryId,
                'product' => $productId,
            ],
            ...$this->repository->filterOptions(),
        ]);
    }

    /**
     * The period from the query string (today unless picked) and the dates it covers.
     *
     * @return array{0: string, 1: ?string, 2: ?string}
     */
    private function period(Request $request): array
    {
        $period = ListPeriod::tryFrom((string) $request->query('period', ListPeriod::Today->value)) ?? ListPeriod::Today;
        [$from, $to] = $period->range($request->query('from'), $request->query('to'));

        return [$period->value, $from, $to];
    }

    private function id(mixed $value): ?int
    {
        return is_numeric($value) && (int) $value > 0 ? (int) $value : null;
    }
}
