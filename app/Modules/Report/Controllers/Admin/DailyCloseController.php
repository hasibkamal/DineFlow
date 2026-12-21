<?php

namespace App\Modules\Report\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Modules\Report\Enums\CashDenomination;
use App\Modules\Report\Http\Requests\Admin\StoreDailyCloseRequest;
use App\Modules\Report\Models\DailyClose;
use App\Modules\Report\Repositories\ReportRepository;
use App\Modules\Report\Services\DailyCloseService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The daily close: check the day's sales, count the cash in the drawer, compare and print.
 */
class DailyCloseController extends Controller
{
    /** The opening cash the design suggests when the day has not been closed before. */
    private const int DEFAULT_OPENING_CASH = 30000;

    public function __construct(
        private ReportRepository $repository,
        private DailyCloseService $service,
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('closeDay');

        $today = Carbon::today()->toDateString();
        $date = $this->date($request->query('date')) ?? $today;

        return Inertia::render('Report/Admin/daily-close/Index', [
            'date' => $date,
            'today' => $today,
            'sales' => $this->repository->daySales($date),
            'openOrders' => $date === $today ? $this->repository->openOrdersCount() : 0,
            'close' => $this->closeData($this->repository->closeOf($date)),
            'denominations' => CashDenomination::values(),
            'defaultOpeningCash' => self::DEFAULT_OPENING_CASH,
        ]);
    }

    public function store(StoreDailyCloseRequest $request): RedirectResponse
    {
        $date = $request->validated('date');

        $this->service->close(
            date: $date,
            openingCash: (int) $request->validated('opening_cash'),
            counts: (array) $request->validated('counts'),
            note: $request->validated('note'),
            closer: $request->user(),
        );

        return redirect()
            ->route('admin.reports.daily-close.index', ['date' => $date])
            ->with('success', 'Day closed');
    }

    /**
     * @return array<string, mixed>|null
     */
    private function closeData(?DailyClose $close): ?array
    {
        if ($close === null) {
            return null;
        }

        return [
            'id' => $close->id,
            'date' => $close->business_date->toDateString(),
            'orders' => $close->orders_count,
            'total' => $close->sales_total,
            'cash' => $close->cash_total,
            'card' => $close->card_total,
            'paypay' => $close->paypay_total,
            'uber' => $close->uber_total,
            'opening_cash' => $close->opening_cash,
            'expected_cash' => $close->expected_cash,
            'counted_cash' => $close->counted_cash,
            'difference' => $close->difference,
            'counts' => $close->cash_counts ?? [],
            'note' => $close->note,
            'closed_by' => $close->closer?->name,
            'closed_at' => $close->closed_at?->toIso8601String(),
        ];
    }

    private function date(mixed $value): ?string
    {
        if (! is_string($value) || ! preg_match('/^\d{4}-\d{2}-\d{2}$/', $value)) {
            return null;
        }

        $date = Carbon::createFromFormat('Y-m-d', $value)->startOfDay();

        return $date->isFuture() ? null : $date->toDateString();
    }
}
