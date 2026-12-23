<?php

namespace App\Modules\Dashboard\Services;

use App\Modules\Dashboard\DTOs\CoreDashboardDTO;
use App\Modules\Dashboard\Repositories\DashboardRepository;
use Carbon\CarbonInterface;

class CoreDashboardService
{
    public function __construct(private DashboardRepository $repository) {}

    /**
     * The dashboard, with the sales of the given period (both days included).
     */
    public function getDashboard(CarbonInterface $from, CarbonInterface $to): CoreDashboardDTO
    {
        $stats = $this->repository->getCoreStats();

        return new CoreDashboardDTO(
            products: $stats['products'],
            catalog: $stats['catalog'],
            recentProducts: $this->repository->getCoreRecentProducts(),
            sales: $this->repository->getSalesStats($from, $to, now()),
        );
    }
}
