<?php

namespace App\Modules\Dashboard\Services;

use App\Modules\Dashboard\DTOs\CoreDashboardDTO;
use App\Modules\Dashboard\Repositories\DashboardRepository;

class CoreDashboardService
{
    public function __construct(private DashboardRepository $repository) {}

    public function getDashboard(): CoreDashboardDTO
    {
        $stats = $this->repository->getCoreStats();

        return new CoreDashboardDTO(
            products: $stats['products'],
            catalog: $stats['catalog'],
            recentProducts: $this->repository->getCoreRecentProducts(),
            sales: $this->repository->getSalesStats(now()),
        );
    }
}
