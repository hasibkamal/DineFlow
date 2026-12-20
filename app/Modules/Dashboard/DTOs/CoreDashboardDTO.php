<?php

namespace App\Modules\Dashboard\DTOs;

readonly class CoreDashboardDTO
{
    public function __construct(
        /** @var array{total: int, active: int, hidden: int} */
        public array $products,

        /** @var array{categories: int} */
        public array $catalog,

        /** @var array<int, array{id: int, name: string, category: ?string, image: ?string, status: ?string, created_at: ?string}> */
        public array $recentProducts,

        /** @var array<string, mixed> Today's sales and floor activity, see DashboardRepository::getSalesStats(). */
        public array $sales = [],
    ) {}

    /**
     * @return array<string, array<mixed>>
     */
    public function toArray(): array
    {
        return [
            'products' => $this->products,
            'catalog' => $this->catalog,
            'recent_products' => $this->recentProducts,
            'sales' => $this->sales,
        ];
    }
}
