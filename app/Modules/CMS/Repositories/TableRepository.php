<?php

namespace App\Modules\CMS\Repositories;

use App\Modules\CMS\Models\Table;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

class TableRepository
{
    /**
     * Columns the admin list may be sorted by.
     */
    public const SORTABLE_COLUMNS = ['number', 'status', 'created_at'];

    public function paginate(
        int $perPage = 15,
        string $sortBy = 'number',
        string $sortDirection = 'asc',
        ?string $search = null,
        ?string $status = null,
    ): LengthAwarePaginator {
        $sortBy = in_array($sortBy, self::SORTABLE_COLUMNS, true) ? $sortBy : 'number';
        $sortDirection = strtolower($sortDirection) === 'desc' ? 'desc' : 'asc';

        return Table::query()
            ->withoutArchived()
            ->when($search, fn ($query) => $query->search($search))
            ->when($status, fn ($query) => $query->where('status', $status))
            ->when(
                $sortBy === 'number',
                fn ($query) => $query->orderByNumber($sortDirection),
                fn ($query) => $query->orderBy($sortBy, $sortDirection),
            )
            ->orderByDesc('created_at')
            ->paginate($perPage);
    }

    /**
     * Active, non-archived tables ordered by number.
     */
    public function getActive(): Collection
    {
        return Table::active()->withoutArchived()->orderByNumber()->get();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Table
    {
        return Table::create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Table $table, array $data): bool
    {
        return $table->update($data);
    }

    public function delete(Table $table): bool
    {
        return (bool) $table->delete();
    }

    public function forceDelete(Table $table): bool
    {
        return (bool) $table->forceDelete();
    }

    public function restore(Table $table): bool
    {
        return (bool) $table->restore();
    }
}
