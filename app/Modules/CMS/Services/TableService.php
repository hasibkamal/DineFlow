<?php

namespace App\Modules\CMS\Services;

use App\Modules\CMS\DTOs\TableDTO;
use App\Modules\CMS\Enums\TableStatus;
use App\Modules\CMS\Models\Table;
use App\Modules\CMS\Repositories\TableRepository;

class TableService
{
    public function __construct(
        private TableRepository $repository,
    ) {}

    public function create(TableDTO $dto): Table
    {
        return $this->repository->create($dto->toArray());
    }

    public function update(Table $table, TableDTO $dto): Table
    {
        $this->repository->update($table, $dto->toArray());

        return $table->refresh();
    }

    public function delete(Table $table): bool
    {
        return $this->repository->delete($table);
    }

    public function forceDelete(Table $table): bool
    {
        return $this->repository->forceDelete($table);
    }

    public function restore(Table $table): bool
    {
        return $this->repository->restore($table);
    }

    public function toggleActive(Table $table): bool
    {
        return $this->repository->update($table, [
            'status' => $table->status === TableStatus::Active
                ? TableStatus::Inactive
                : TableStatus::Active,
        ]);
    }
}
