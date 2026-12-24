<?php

namespace App\Modules\Print\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Modules\Order\Enums\CancelReason;
use App\Modules\Order\Http\Resources\Admin\OrderResource;
use App\Modules\Order\Models\Order;
use App\Modules\Order\Repositories\OrderRepository;
use App\Modules\Print\Enums\PrintKind;
use App\Modules\Print\Http\Requests\Admin\StorePrintJobRequest;
use App\Modules\Print\Http\Resources\Admin\PrintJobResource;
use App\Modules\Print\Models\PrintJob;
use App\Modules\Print\Repositories\PrintJobRepository;
use App\Modules\Print\Services\PrintJobService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Print requests: every ticket still waiting for the printer, with the tickets marked done today,
 * and the endpoint the order screens send their tickets to.
 */
class PrintJobController extends Controller
{
    public function __construct(
        private PrintJobService $service,
        private PrintJobRepository $repository,
        private OrderRepository $orders,
    ) {}

    public function index(): Response
    {
        $this->authorize('viewAny', PrintJob::class);

        $open = $this->repository->open();
        $recent = $this->repository->recentlyPrinted();

        return Inertia::render('Print/Admin/print-requests/Index', [
            'jobs' => PrintJobResource::collection($open)->resolve(),
            'recent' => PrintJobResource::collection($recent)->resolve(),
            'orders' => OrderResource::collection($this->orders->findWithDetails($open->merge($recent)->pluck('order_id')->unique()->values()->all()))->resolve(),
            'cancelReasons' => CancelReason::options(),
        ]);
    }

    /**
     * Queue a ticket for the order: a kitchen ticket (every round, or only the given one), a guest
     * bill, a receipt or a cancel ticket.
     */
    public function store(StorePrintJobRequest $request, Order $order): RedirectResponse
    {
        $this->authorize('create', PrintJob::class);

        $this->service->request(
            $order,
            PrintKind::from($request->validated('kind') ?? PrintKind::Bill->value),
            $request->validated('round_id'),
            (int) ($request->validated('copies') ?? 1),
            $request->user(),
        );

        return back();
    }

    /**
     * Send the ticket to the printer again; a ticket that was already done prints as a new job.
     */
    public function print(Request $request, PrintJob $printJob): RedirectResponse
    {
        $this->authorize('update', $printJob);

        $this->service->reprint($printJob, $request->user());

        return back()->with('success', 'Sent to the printer');
    }

    /**
     * The ticket was printed another way: take it off the list.
     */
    public function done(PrintJob $printJob): RedirectResponse
    {
        $this->authorize('update', $printJob);

        $this->service->markPrinted($printJob);

        return back()->with('success', 'Marked as printed');
    }
}
