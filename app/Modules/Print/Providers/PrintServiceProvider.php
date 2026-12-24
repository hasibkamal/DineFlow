<?php

namespace App\Modules\Print\Providers;

use App\Modules\Order\Events\OrderCanceled;
use App\Modules\Order\Events\OrderPaid;
use App\Modules\Order\Events\RoundPlaced;
use App\Modules\Print\Listeners\DismissOrderTickets;
use App\Modules\Print\Listeners\QueueKitchenTicket;
use App\Modules\Print\Models\PrintJob;
use App\Modules\Print\Policies\PrintJobPolicy;
use App\Modules\Print\Printing\LogTicketPrinter;
use App\Modules\Print\Printing\TicketPrinter;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class PrintServiceProvider extends ServiceProvider
{
    /**
     * Order events and the print listeners that react to them.
     *
     * @var array<class-string, array<int, class-string>>
     */
    public const LISTEN = [
        RoundPlaced::class => [
            QueueKitchenTicket::class,
        ],
        OrderPaid::class => [
            DismissOrderTickets::class,
        ],
        OrderCanceled::class => [
            DismissOrderTickets::class,
        ],
    ];

    /**
     * Register services.
     */
    public function register(): void
    {
        // The printer driver: swap LogTicketPrinter for a real one to print on paper.
        $this->app->bind(TicketPrinter::class, LogTicketPrinter::class);
    }

    /**
     * Bootstrap services.
     */
    public function boot(): void
    {
        $this->loadMigrationsFrom(__DIR__.'/../Database/migrations');
        $this->loadRoutesFrom(__DIR__.'/../Routes/admin.php');

        Gate::policy(PrintJob::class, PrintJobPolicy::class);

        foreach (self::LISTEN as $event => $listeners) {
            foreach ($listeners as $listener) {
                Event::listen($event, $listener);
            }
        }
    }
}
